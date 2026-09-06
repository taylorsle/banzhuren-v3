// 临时：无头全流程冒烟（40 周 × 多策略），捕获运行时异常
import { pathToFileURL } from 'node:url';

// --- 环境 mock ---
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
  key: (i) => [...store.keys()][i] ?? null,
  get length() { return store.size; },
};
globalThis.window = globalThis;
globalThis.alert = () => {};

const GS = (await import(pathToFileURL(process.cwd() + '/src/game/gameState.js').href)).default;

const ACTIONS = ['correct_homework', 'talk_student', 'observe', 'call_parent', 'class_meeting'];

function pick(arr, rnd) { return arr[Math.floor(rnd() * arr.length)]; }

function run(seed, strategy) {
  let s = Math.sin(seed) * 10000;
  const rnd = () => { s = Math.sin(s) * 10000; return s - Math.floor(s); };
  const errors = [];
  let st = GS.getInitialState();
  const phaseSeen = new Set();
  const endings = [];
  const weeksWithNoContent = [];
  let steps = 0, maxWeek = 0, examCount = 0, eventCount = 0, chainCount = 0, blockedActions = 0, lastBlockedWeek = -1;
  const blockedWeeks = new Set();

  const guard = (label, fn) => {
    try { return fn(); } catch (e) { errors.push(`${label}: ${e && e.message} @ ${(e && e.stack || '').split('\n')[1] || ''}`); return null; }
  };

  while (steps++ < 8000) {
    const ph = st.phase || 'playing';
    phaseSeen.add(ph);
    if (ph === 'ending') break;

    if (ph === 'opening') {
      // 复现 App.jsx：choice→handleOpeningChoice；name/subject→setter + openingIndex++ 再 advanceOpening
      const cc = st.currentChoices;
      if (cc && cc.type === 'choice') {
        const nx = guard('handleOpeningChoice', () => GS.handleOpeningChoice(st, Math.floor(rnd() * cc.options.length)));
        if (!nx) break;
        st = nx;
        if (st.phase === 'opening' && st.openingIndex < 999) { const n2 = guard('advanceOpening(choice后)', () => GS.advanceOpening(st)); if (n2) st = n2; }
        continue;
      }
      if (cc && cc.type === 'name_input') {
        let nx = guard('setPlayerName', () => GS.setPlayerName(st, '测试老师')) || st;
        nx = { ...nx, openingIndex: (nx.openingIndex || 0) + 1, currentChoices: null };
        const n2 = guard('advanceOpening(name后)', () => GS.advanceOpening(nx)); if (!n2) break; st = n2; continue;
      }
      if (cc && cc.type === 'subject_choice') {
        const subs = ['math', 'chinese', 'physics', 'history'];
        let nx = guard('setPlayerSubject', () => GS.setPlayerSubject(st, pick(subs, rnd))) || st;
        nx = { ...nx, openingIndex: (nx.openingIndex || 0) + 1, currentChoices: null };
        const n2 = guard('advanceOpening(subject后)', () => GS.advanceOpening(nx)); if (!n2) break; st = n2; continue;
      }
      const nx = guard('advanceOpening', () => GS.advanceOpening(st));
      if (!nx) break; st = nx; continue;
    }

    if (ph === 'playing') {
      if ((st.actionPoints || 0) > 0 && strategy !== 'idle') {
        // 混合策略：偏教学 / 偏谈心 / 均衡
        let aid;
        if (strategy === 'elite') {
          // 冲 elite：班会拉凝聚力（每周1次）+ 其余全教学，AP 不足时降级观察
          if (!st.classMeetingThisWeek && (st.actionPoints || 0) >= 3) aid = 'class_meeting';
          else if ((st.actionPoints || 0) >= 2) aid = 'correct_homework';
          else aid = 'observe';
        } else if (strategy === 'teach') aid = rnd() < 0.7 ? 'correct_homework' : 'observe';
        else if (strategy === 'social') aid = rnd() < 0.6 ? 'talk_student' : 'call_parent';
        else aid = pick(ACTIONS, rnd);
        const beforeAp = st.actionPoints;
        const nx = guard('performWeeklyAction:' + aid, () => GS.performWeeklyAction(st, aid));
        if (!nx) break;
        st = nx;
        // 行动被门禁静默拒绝（AP 未扣）→ 记录一次，并模拟玩家点"结束本周"避免死循环
        if (st.actionPoints === beforeAp) {
          blockedActions++;
          if (lastBlockedWeek !== st.weekIndex) { blockedWeeks.add(st.weekIndex); lastBlockedWeek = st.weekIndex; }
          if (st.phase === 'playing') { const nw = guard('advanceWeek(行动被拒后)', () => GS.advanceWeek(st)); if (nw && nw.weekIndex !== st.weekIndex) { st = nw; maxWeek = Math.max(maxWeek, st.weekIndex || 0); } }
        }
        if (st.phase === 'talk' && GS.cancelTalk) st = guard('cancelTalk', () => GS.cancelTalk(st)) || st;
        if (st.phase === 'call_parent' && GS.cancelCallParent) st = guard('cancelCallParent', () => GS.cancelCallParent(st)) || st;
        if (st.phase === 'class_meeting' && GS.handleClassMeetingTheme) {
          const themes = GS.classMeetingThemes ? Object.keys(GS.classMeetingThemes) : [];
          if (themes.length) st = guard('handleClassMeetingTheme', () => GS.handleClassMeetingTheme(st, pick(themes, rnd))) || st;
        }
        continue;
      }
      const before = st.weekIndex || 0;
      const nx = guard('advanceWeek', () => GS.advanceWeek(st));
      if (!nx) break;
      st = nx;
      maxWeek = Math.max(maxWeek, st.weekIndex || 0);
      if ((st.weekIndex || 0) === before) { errors.push(`advanceWeek 未推进周（停在 W${before}, phase=${st.phase}）`); break; }
      continue;
    }

    if (ph === 'week_narrating' || ph === 'narration') {
      // weekChoices 是对象 {type,text,options}；真选项数组在 weekChoiceOptions
      if (st.weekChoices && st.weekChoiceOptions && st.weekChoiceOptions.length) {
        const nx = guard('handleWeekChoice', () => GS.handleWeekChoice(st, Math.floor(rnd() * st.weekChoiceOptions.length)));
        if (!nx) break; st = nx; continue;
      }
      if (st.weekChoices && !st.weekChoiceOptions) {
        errors.push(`weekChoices 存在但 weekChoiceOptions 丢失（W${st.weekIndex}）`);
        break;
      }
      const nx = guard('advanceWeekNarration', () => GS.advanceWeekNarration(st));
      if (!nx) break; st = nx;
      if (st.phase === 'exam') {
        const res = guard('calculateExamResults', () => GS.calculateExamResults(st));
        if (res) { st = guard('saveExamResult', () => GS.saveExamResult(st, res)) || st; examCount++; }
        st = { ...st, phase: 'playing' };
      }
      continue;
    }

    if (ph === 'event') {
      const ch = st.currentEvent && st.currentEvent.choices;
      eventCount++;
      if (ch && ch.length) {
        const nx = guard('handleEventChoice', () => GS.handleEventChoice(st, Math.floor(rnd() * ch.length)));
        if (!nx) break; st = nx; continue;
      }
      errors.push(`phase=event 但无 choices（event id=${st.currentEvent && st.currentEvent.id}）`);
      break;
    }

    if (ph === 'exam') {
      const res = guard('calculateExamResults', () => GS.calculateExamResults(st));
      if (res) { st = guard('saveExamResult', () => GS.saveExamResult(st, res)) || st; examCount++; }
      st = { ...st, phase: 'playing' };
      continue;
    }

    if (ph === 'talk') { st = guard('cancelTalk', () => GS.cancelTalk(st)) || st; continue; }
    if (ph === 'call_parent') { st = guard('cancelCallParent', () => GS.cancelCallParent(st)) || st; continue; }

    // 未知 phase
    errors.push(`未知 phase="${ph}"，冒烟中止（W${st.weekIndex}）`);
    break;
  }

  // 结局判定
  let endingId = null;
  if (st.phase === 'ending') endingId = (st.ending && (st.ending.id || st.ending.key)) || 'unknown';
  else {
    try { const e = GS.checkEnding(st); if (e) endingId = '(可达)' + (e.id || e.key); } catch (e) { errors.push('checkEnding: ' + e.message); }
  }

  return { seed, strategy, steps, maxWeek, endingId, examCount, eventCount, blockedActions, blockedWeeks: [...blockedWeeks], phaseSeen: [...phaseSeen], errors, finalWeek: st.weekIndex, mainStudents: (st.mainStudents || []).length, students: (st.students || []).length, trustAvg: st.trustMap ? Object.values(st.trustMap).reduce((a, b) => a + b, 0) / Math.max(1, Object.values(st.trustMap).length) : 0 };
}

const results = [];
for (const [i, strategy] of ['balanced', 'teach', 'social', 'idle', 'elite'].entries()) {
  for (const seed of [1 + i, 101 + i, 1001 + i]) {
    const r = run(seed, strategy);
    results.push(r);
    const flag = r.errors.length ? '❌' : (r.endingId ? '✅' : '⚠️');
    console.log(`${flag} seed=${r.seed} 策略=${r.strategy} 步数=${r.steps} 终局W=${r.finalWeek} 结局=${r.endingId || '(未达)'} 考试=${r.examCount} 事件=${r.eventCount} 主学生=${r.mainStudents}/${r.students} 无效行动=${r.blockedActions}${r.blockedWeeks.length ? '@W[' + r.blockedWeeks.join(',') + ']' : ''} phase=[${r.phaseSeen}]`);
    r.errors.slice(0, 6).forEach((e) => console.log('     ⚠ ' + e));
  }
}
const totalErr = results.reduce((s, r) => s + r.errors.length, 0);
console.log('\n>>> 总异常数: ' + totalErr);
console.log('>>> 达成结局: ' + results.filter((r) => r.phaseSeen.includes('ending')).length + '/' + results.length);
const em = {};
for (const r of results) for (const e of r.errors) { const k = e.split(':')[0]; em[k] = (em[k] || 0) + 1; }
console.log('>>> 异常分类: ' + JSON.stringify(em));
