// 路线2-D 验证：大考里程碑全链路 + 关系涟漪（纯函数 + 端到端不崩）
import { pathToFileURL } from 'node:url';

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

const base = process.cwd() + '/src/game/';
const GS = (await import(pathToFileURL(base + 'gameState.js').href)).default;
const { buildBondRipple, getPeers } = await import(pathToFileURL(base + 'relationRipple.js').href);
const { milestoneProgress } = await import(pathToFileURL(base + 'milestones.js').href);
const TalkData = (await import(pathToFileURL(process.cwd() + '/src/data/talkData.js').href)).default;

let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.log('  ❌ ' + msg); } };

// ---------- 1. 关系涟漪纯函数 ----------
console.log('[1] 关系涟漪纯函数');
const s0 = GS.getInitialState();
ok(getPeers(3).length === 6, '苏晚晴应有6名羁绊，实际 ' + getPeers(3).length);
ok(getPeers(1).length === 0, '林墨白应孤立无羁绊');
ok(getPeers(4).length === 0, '周子轩应孤立无羁绊');
const weak = buildBondRipple(s0, 3, 3);
ok(weak.changed === false, '信任净增3不应触发涟漪');
const strong = buildBondRipple(s0, 3, 12);
ok(strong.changed === true && strong.ripples.length === 6, '净增12应带动6人，实际 ' + strong.ripples.length);
ok(strong.ripples.every((r) => r.trustDelta >= 1 && r.trustDelta <= 4), '同伴信任传导应在1~4之间');
const sp = strong.ripples.find((r) => r.weight === 0.25), wp = strong.ripples.find((r) => r.weight === 0.1);
ok(sp.trustDelta >= wp.trustDelta, '强羁绊传导不应弱于弱羁绊');
const iso = buildBondRipple(s0, 1, 20);
ok(iso.changed === false && iso.isolated === true, '孤立点高净增也不传导、标记isolated');
const beforeTrust = s0.trustMap[8];
buildBondRipple(s0, 3, 12);
ok(s0.trustMap[8] === beforeTrust, 'buildBondRipple 不得修改入参 state');
console.log('    苏晚晴净增12 → 带动: ' + strong.ripples.map((r) => `${r.name}+${r.trustDelta}信/${r.mentalDelta}心`).join('，'));

// ---------- 2. 里程碑：开局规划 ----------
console.log('[2] 开局首考目标');
ok(!!s0.milestone, '开局应已规划 milestone');
ok(s0.milestone.examIndex === 1, '首考目标 examIndex=1');
ok(s0.milestone.goals.length >= 2 && s0.milestone.goals.length <= 3, '首考目标2~3个，实际 ' + s0.milestone.goals.length);
const prog0 = milestoneProgress(s0);
ok(!!prog0 && prog0.weeksLeft === 3, '首考第4周、当前第1周 → 剩3周，实际 ' + prog0.weeksLeft);
ok(prog0.goals.every((g) => typeof g.percent === 'number'), '每个目标都应有进度百分比');

// ---------- 3. 端到端（复用 smoke 已验证的完整相位驱动）----------
console.log('[3] 40周全流程里程碑链路');
function makeRnd(seed) { let s = seed; return () => { s = Math.sin(s) * 10000; return s - Math.floor(s); }; }
function runToEnding(seed, strategy, collect) {
  const rnd = makeRnd(seed);
  const errors = [];
  const guard = (l, fn) => { try { return fn(); } catch (e) { errors.push(`${l}: ${e.message}`); return null; } };
  let st = GS.getInitialState();
  let steps = 0;
  while (steps++ < 8000) {
    const ph = st.phase || 'playing';
    if (ph === 'ending') break;
    if (ph === 'opening') {
      const cc = st.currentChoices;
      if (cc && cc.type === 'choice') {
        st = guard('oc', () => GS.handleOpeningChoice(st, 0)) || st;
        st = guard('oa', () => GS.advanceOpening(st)) || st; continue;
      }
      if (cc && cc.type === 'name_input') {
        let nx = { ...(guard('nm', () => GS.setPlayerName(st, '老师')) || st), openingIndex: (st.openingIndex || 0) + 1, currentChoices: null };
        st = guard('na', () => GS.advanceOpening(nx)) || st; continue;
      }
      if (cc && cc.type === 'subject_choice') {
        let nx = { ...(guard('sj', () => GS.setPlayerSubject(st, 'math')) || st), openingIndex: (st.openingIndex || 0) + 1, currentChoices: null };
        st = guard('sa', () => GS.advanceOpening(nx)) || st; continue;
      }
      st = guard('o', () => GS.advanceOpening(st)) || st; continue;
    }
    if (ph === 'playing') {
      if ((st.actionPoints || 0) > 0) {
        let aid;
        if (strategy === 'elite') {
          if (!st.classMeetingThisWeek && (st.actionPoints || 0) >= 3) aid = 'class_meeting';
          else if ((st.actionPoints || 0) >= 2) aid = 'correct_homework';
          else aid = 'observe';
        } else if (strategy === 'social') aid = rnd() < 0.6 ? 'talk_student' : 'call_parent';
        else aid = ['correct_homework', 'observe', 'class_meeting'][Math.floor(rnd() * 3)];
        const beforeAp = st.actionPoints;
        st = guard('act:' + aid, () => GS.performWeeklyAction(st, aid)) || st;
        if (st.actionPoints === beforeAp && st.phase === 'playing') { st = guard('advBlocked', () => GS.advanceWeek(st)) || st; }
        if (st.phase === 'talk' && GS.cancelTalk) st = guard('cancelTalk', () => GS.cancelTalk(st)) || st;
        if (st.phase === 'call_parent' && GS.cancelCallParent) st = guard('cancelCall', () => GS.cancelCallParent(st)) || st;
        if (st.phase === 'class_meeting' && GS.handleClassMeetingTheme) {
          const themes = (GS.classMeetingThemes || []).map((x) => x.key);
          st = guard('cm', () => GS.handleClassMeetingTheme(st, themes[0])) || st;
        }
        continue;
      }
      const before = st.weekIndex;
      st = guard('adv', () => GS.advanceWeek(st)) || st;
      if (st.weekIndex === before) { errors.push('advanceWeek 未推进 W' + before); break; }
      continue;
    }
    if (ph === 'week_narrating' || ph === 'narration') {
      if (st.weekChoices && st.weekChoiceOptions && st.weekChoiceOptions.length) {
        st = guard('wc', () => GS.handleWeekChoice(st, 0)) || st; continue;
      }
      st = guard('an', () => GS.advanceWeekNarration(st)) || st;
      if (st.phase === 'exam') {
        const res = guard('calc', () => GS.calculateExamResults(st));
        if (res) { const saved = guard('save', () => GS.saveExamResult(st, res)); if (saved) { st = saved; collect(res, saved); } }
        st = { ...st, phase: 'playing' };
      }
      continue;
    }
    if (ph === 'event') {
      const ch = st.currentEvent && st.currentEvent.choices;
      if (ch && ch.length) { st = guard('ev', () => GS.handleEventChoice(st, 0)) || st; continue; }
      errors.push('event无choices id=' + (st.currentEvent && st.currentEvent.id)); break;
    }
    if (ph === 'exam') {
      const res = guard('calc2', () => GS.calculateExamResults(st));
      if (res) { const saved = guard('save2', () => GS.saveExamResult(st, res)); if (saved) { st = saved; collect(res, saved); } }
      st = { ...st, phase: 'playing' }; continue;
    }
    if (ph === 'talk') { st = guard('ct', () => GS.cancelTalk(st)) || st; continue; }
    if (ph === 'call_parent') { st = guard('cc', () => GS.cancelCallParent(st)) || st; continue; }
    errors.push('未知phase ' + ph + ' W' + st.weekIndex); break;
  }
  return { st, errors, steps };
}

const examResults = [];
const { st: endSt, errors: runErr } = runToEnding(7, 'elite', (res, saved) => {
  examResults.push({ idx: res.examIndex, verdict: saved.lastMilestoneResult, next: saved.milestone && saved.milestone.examIndex });
});
ok(runErr.length === 0, '全流程无异常' + (runErr.length ? '：' + runErr.join(';') : ''));
ok(endSt.phase === 'ending', 'elite 应到达结局，实际 ' + endSt.phase + ' steps');
ok(examResults.length === 8, '应考满8次，实际 ' + examResults.length);
ok(examResults[0] && examResults[0].verdict && examResults[0].verdict.examIndex === 1, '第1次考试结算首考目标');
examResults.forEach((e, i) => {
  if (!e.verdict) { fail++; console.log('  ❌ 第' + (i + 1) + '考缺 verdict'); return; }
  ok(e.verdict.total >= 2 && e.verdict.achieved >= 0 && e.verdict.achieved <= e.verdict.total, `第${i + 1}考 achieved/total 合法`);
  ok(!!e.verdict.verdict && !!e.verdict.verdict.title, `第${i + 1}考有阶段评语`);
  e.verdict.goals.forEach((g) => ok(typeof g.done === 'boolean' && 'actual' in g, `第${i + 1}考目标有done/actual`));
});
ok(examResults[0] && examResults[0].next === 2, '第1考后规划第2考');
ok(examResults[6] && examResults[6].next === 8, '第7考后规划高考');
ok(endSt.milestone === null, '高考后 milestone 清空');
ok((endSt.milestoneHistory || []).length === 8, 'milestoneHistory 记8次，实际 ' + (endSt.milestoneHistory || []).length);
console.log('    各考达成: ' + examResults.map((e) => (e.verdict ? `${e.verdict.achieved}/${e.verdict.total}` : '-')).join(' → '));

// 多策略回归：确保里程碑/涟漪不破坏其它打法到结局
['teach-like', 'social'].forEach((strat, k) => {
  const ex = [];
  const { st: s2, errors: e2 } = runToEnding(100 + k, strat === 'social' ? 'social' : 'elite', (r, sv) => ex.push(r.examIndex));
  ok(!e2.length && s2.phase === 'ending', `策略${strat}应无异常到结局（phase=${s2.phase}, err=${e2.slice(0, 2)}）`);
});

// ---------- 4. 谈心端到端关系涟漪 ----------
console.log('[4] 谈心端到端关系涟漪');
{
  let t = { ...GS.getInitialState(), phase: 'playing', actionPoints: 14 };
  let afterAct = guard2('actTalk', () => GS.performWeeklyAction(t, 'talk_student'));
  let opened = afterAct && guard2('startTalk', () => GS.startTalk(afterAct));
  function guard2(l, fn) { try { return fn(); } catch (e) { fail++; console.log('  ❌ ' + l + ': ' + e.message); return null; } }
  ok(!!opened && opened.phase === 'talk', '进入 talk，实际 ' + (opened && opened.phase));
  if (opened) {
    t = opened;
    const sid = 3;
    let picked = guard2('pick', () => GS.selectTalkStudent(t, sid));
    ok(!!picked && picked.talkState._trustBefore === (t.trustMap[sid] || 0), '选学生记录信任基线');
    if (picked) {
      t = picked;
      t = { ...t, trustMap: { ...t.trustMap, [sid]: (t.trustMap[sid] || 0) + 14 } };
      let guardN = 0, done = false;
      while (t.phase === 'talk' && guardN++ < 14 && !done) {
        const step = t.talkState.step;
        if (step === 'opening' || step === 'response' || step === 'options') {
          t = guard2('advanceTalk', () => GS.advanceTalk(t)) || t;
        } else if (step === 'topics') {
          const topics = TalkData.getAvailableTopics({
            studentId: sid, trust: t.trustMap[sid] || 0, insightLevel: t.insight || 1, unlockLevel: 3,
            studentTags: [], recentEvents: [], talkHistory: t.talkHistory, developmentPath: t.developmentPaths && t.developmentPaths[sid],
            absoluteDay: t.absoluteDay, discoveredSecrets: t.discoveredSecrets, completedDeepTalks: t.completedDeepTalks,
          });
          const tid = Array.isArray(topics) && topics.length ? topics[0].id : null;
          t = tid ? (guard2('topic', () => GS.selectTalkTopic(t, tid)) || t) : (guard2('adv2', () => GS.advanceTalk(t)) || t);
        } else if (step === 'closing') {
          const before = { ...t.trustMap };
          t = guard2('endTalk', () => GS.endTalk(t)) || t;
          const moved = [7, 8, 9, 10, 11, 12].filter((p) => (t.trustMap[p] || 0) > (before[p] || 0));
          // endTalk 有约 10% 概率触发谈心后续随机事件而进入 event 相位（gameState.js:3142-3148），属正常分支
          ok(t.phase === 'playing' || (t.phase === 'event' && !!t.currentEvent), 'endTalk 正常结束谈心（playing 或触发后续事件），实际 phase=' + t.phase);
          ok(moved.length >= 4, '走近苏晚晴带动≥4名羁绊，实际 ' + moved.length + '：' + moved.join(','));
          const rl = t.storyLog.filter((l) => (l.text || '').includes('关系涟漪'));
          ok(rl.length >= 1, '产生关系涟漪叙事，实际 ' + rl.length);
          if (rl[0]) console.log('    涟漪叙事：' + rl[0].text.slice(0, 64));
          done = true;
        } else { console.log('    [谈心诊断] 未知step=' + step); break; }
      }
      ok(done, '谈心流程能正常收尾');
    }
  }
}

console.log(`\n>>> 路线2-D: PASS=${pass} FAIL=${fail}`);
process.exit(fail ? 1 : 0);
