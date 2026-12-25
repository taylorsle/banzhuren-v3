// 无头全流程冒烟：40 周 × 5 策略 × 3 种子（完整走完谈心与家校通话子流程）
// 任何运行时异常、未达结局、考试次数缺失或状态机停滞都会以非零退出码失败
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

const root = pathToFileURL(process.cwd() + '/src/').href;
const GS = (await import(root + 'game/gameState.js')).default;
const TalkData = (await import(root + 'data/talkData.js')).default;
const { isBgStudent, getBgTopics } = await import(root + 'game/bgInteraction.js');
const GameData = (await import(root + 'data/gameData.js')).default;

const ACTIONS = ['correct_homework', 'talk_student', 'observe', 'call_parent', 'class_meeting'];
const AP_COST = Object.fromEntries(GameData.actions.map((a) => [a.id, a.cost?.ap || 0]));
const MAX_STEPS = 30000;

function pick(arr, rnd) { return arr[Math.floor(rnd() * arr.length)]; }

function getTalkTopics(st, studentId) {
  if (isBgStudent(studentId)) return getBgTopics() || [];
  const stu = st.students.find((s) => s.id === studentId);
  if (!stu) return [];
  return (
    TalkData.getAvailableTopics({
      studentId: stu.id,
      trust: st.trustMap[stu.id] || 20,
      insightLevel: st.insight || 1,
      unlockLevel: 3,
      studentTags: stu.tags || [],
      recentEvents: [],
      day: st.day || st.weekIndex || 1,
      talkHistory: st.talkHistory || {},
      developmentPath: (st.developmentPaths && st.developmentPaths[stu.id]) || {
        path: 'undecided',
        stage: 'exploring',
        pathTalkCount: 0,
        leaningPath: null,
        exploredPaths: [],
      },
      absoluteDay: st.absoluteDay || st.day || 1,
      discoveredSecrets: st.discoveredSecrets || {},
      completedDeepTalks: st.completedDeepTalks || {},
    }) || []
  );
}

function run(seed, strategy) {
  let s = Math.sin(seed) * 10000;
  const rnd = () => { s = Math.sin(s) * 10000; return s - Math.floor(s); };
  const errors = [];
  let st = GS.getInitialState();
  const phaseSeen = new Set();
  let steps = 0, maxWeek = 0, examCount = 0, eventCount = 0, weekChoiceCount = 0, talksCompleted = 0, blockedActions = 0;
  const blockedWeeks = new Set();

  const guard = (label, fn) => {
    try { return fn(); } catch (e) {
      errors.push(`${label}: ${e && e.message} @ ${(e && e.stack || '').split('\n')[1] || ''}`);
      return null;
    }
  };

  // AP 与周次在真实操作中会持续变化（子流程对话约数步内结束并扣 AP），连续 60 步不变即判定死循环
  let lastApWeekSig = '';
  let sameApWeekSteps = 0;
  while (steps++ < MAX_STEPS) {
    const sig = `${st.weekIndex}:${st.actionPoints}:${st.examCount}`;
    if (sig === lastApWeekSig) {
      sameApWeekSteps++;
      if (sameApWeekSteps > 60) {
        errors.push(`流程死循环（连续60步周次/AP/考试数未变：${sig}，phase=${st.phase}）`);
        break;
      }
    } else {
      sameApWeekSteps = 0;
      lastApWeekSig = sig;
    }
    const ph = st.phase || 'playing';
    phaseSeen.add(ph);
    if (ph === 'ending') break;

    if (ph === 'opening') {
      const cc = st.currentChoices;
      if (cc && cc.type === 'choice') {
        const nx = guard('handleOpeningChoice', () => GS.handleOpeningChoice(st, Math.floor(rnd() * cc.options.length)));
        if (!nx) break;
        st = nx;
        if (st.phase === 'opening' && st.openingIndex < 999) {
          const n2 = guard('advanceOpening(choice后)', () => GS.advanceOpening(st));
          if (n2) st = n2;
        }
        continue;
      }
      if (cc && cc.type === 'name_input') {
        let nx = guard('setPlayerName', () => GS.setPlayerName(st, '测试老师')) || st;
        nx = { ...nx, openingIndex: (nx.openingIndex || 0) + 1, currentChoices: null };
        const n2 = guard('advanceOpening(name后)', () => GS.advanceOpening(nx));
        if (n2) st = n2;
        continue;
      }
      if (cc && cc.type === 'subject_choice') {
        const subs = ['math', 'chinese', 'physics', 'history'];
        let nx = guard('setPlayerSubject', () => GS.setPlayerSubject(st, pick(subs, rnd))) || st;
        nx = { ...nx, openingIndex: (nx.openingIndex || 0) + 1, currentChoices: null };
        const n2 = guard('advanceOpening(subject后)', () => GS.advanceOpening(nx));
        if (n2) st = n2;
        continue;
      }
      const nx = guard('advanceOpening', () => GS.advanceOpening(st));
      if (nx) st = nx;
      continue;
    }

    if (ph === 'playing') {
      const ap = st.actionPoints || 0;
      // 与 RightSidebar getBlockReason 完全同步的可用性过滤，保证玩家点得到的按钮才会被测试点击
      const affordable = ACTIONS.filter((aid) => {
        if (st.weekIndex === 40) return false;
        if ([20, 21].includes(st.weekIndex) && aid !== 'call_parent') return false;
        if (aid === 'class_meeting' && st.classMeetingThisWeek) return false;
        if (ap < (AP_COST[aid] || 0)) return false;
        return true;
      });
      if (affordable.length > 0 && strategy !== 'idle') {
        let aid;
        if (strategy === 'elite') {
          if (affordable.includes('class_meeting') && !st.classMeetingThisWeek) aid = 'class_meeting';
          else aid = affordable.includes('correct_homework') ? 'correct_homework' : affordable[0];
        } else if (strategy === 'teach') {
          if (affordable.includes('correct_homework') && rnd() < 0.7) aid = 'correct_homework';
          else if (affordable.includes('observe')) aid = 'observe';
          else aid = pick(affordable, rnd);
        } else if (strategy === 'social') {
          if (affordable.includes('talk_student') && rnd() < 0.6) aid = 'talk_student';
          else if (affordable.includes('call_parent')) aid = 'call_parent';
          else aid = pick(affordable, rnd);
        } else {
          aid = pick(affordable, rnd);
        }
        const beforeAp = st.actionPoints;
        // 与 App.jsx handleAction 完全一致的行动编排：特殊行动需显式进入对应子流程入口
        const nx = guard('actionFlow:' + aid, () => {
          const withAp = GS.performWeeklyAction(st, aid);
          if (aid === 'talk_student') return GS.startTalk(withAp);
          if (aid === 'call_parent') return GS.startCallParent(withAp);
          if (aid === 'observe') return GS.observeClass(withAp);
          if (aid === 'class_meeting') return GS.startClassMeeting(withAp);
          return withAp;
        });
        if (!nx) break;
        st = nx;
        // 引擎周门禁拒绝（AP 未扣且仍在 playing）→ 记录并推进本周
        if (st.actionPoints === beforeAp && st.phase === 'playing') {
          blockedActions++;
          blockedWeeks.add(st.weekIndex);
          const nw = guard('advanceWeek(行动被周门禁拒绝)', () => GS.advanceWeek(st));
          if (nw) st = nw;
        }
        continue;
      }
      const before = st.weekIndex || 0;
      const nx = guard('advanceWeek', () => GS.advanceWeek(st));
      if (!nx) break;
      st = nx;
      maxWeek = Math.max(maxWeek, st.weekIndex || 0);
      if ((st.weekIndex || 0) === before) {
        errors.push(`advanceWeek 未推进周（停在 W${before}, phase=${st.phase}）`);
        break;
      }
      continue;
    }

    if (ph === 'talk') {
      if (!st.talkState || st.talkState.step === 'select') {
        const sid = pick(st.students, rnd).id;
        st = guard('selectTalkStudent', () => GS.selectTalkStudent(st, sid)) || st;
        continue;
      }
      const step = st.talkState.step;
      if (step === 'opening') {
        st = guard('advanceTalk(opening)', () => GS.advanceTalk(st)) || st;
      } else if (step === 'topics') {
        const topics = getTalkTopics(st, st.talkState.studentId);
        const topic = topics.find((t) => t && t.id && !String(t.id).startsWith('deep_'));
        if (topic) st = guard('selectTalkTopic', () => GS.selectTalkTopic(st, topic.id)) || st;
        else st = guard('cancelTalk(无可选普通话题)', () => GS.cancelTalk(st)) || st;
      } else if (step === 'response') {
        st = guard('advanceTalk(response)', () => GS.advanceTalk(st)) || st;
      } else if (step === 'options') {
        let nx = st;
        if (!nx.talkState._chosenOption) nx = guard('selectPathOption', () => GS.selectPathOption(nx, 0)) || nx;
        st = guard('advanceTalk(options)', () => GS.advanceTalk(nx)) || nx;
      } else if (step === 'closing') {
        st = guard('endTalk', () => GS.endTalk(st)) || st;
        talksCompleted++;
      } else if (step === 'deep_talk') {
        st = guard('advanceDeepTalk', () => GS.advanceDeepTalk(st, 0)) || st;
      } else if (step === 'deep_closing') {
        st = guard('endDeepTalk', () => GS.endDeepTalk(st)) || st;
      } else {
        errors.push(`未知 talkState.step="${step}" (W${st.weekIndex})`);
        break;
      }
      continue;
    }

    if (ph === 'call_parent') {
      if (!st.callParentState || st.callParentState.step === 'select') {
        const sid = pick(st.students, rnd).id;
        st = guard('selectCallParentStudent', () => GS.selectCallParentStudent(st, sid)) || st;
      } else {
        st = guard('advanceCallParent', () => GS.advanceCallParent(st)) || st;
      }
      continue;
    }

    if (ph === 'class_meeting') {
      // classMeetingThemes 是数组元素含 key 字段（与 ClassMeetingModal 一致），不能用 Object.keys 拿索引
      const themes = Array.isArray(GS.classMeetingThemes) ? GS.classMeetingThemes.map((t) => t.key) : [];
      if (themes.length) st = guard('handleClassMeetingTheme', () => GS.handleClassMeetingTheme(st, pick(themes, rnd))) || st;
      else st = { ...st, phase: 'playing' };
      continue;
    }

    if (ph === 'week_narrating' || ph === 'narration') {
      if (st.weekChoices && st.weekChoiceOptions && st.weekChoiceOptions.length) {
        const nx = guard('handleWeekChoice', () => GS.handleWeekChoice(st, Math.floor(rnd() * st.weekChoiceOptions.length)));
        if (!nx) break;
        st = nx;
        weekChoiceCount++;
        continue;
      }
      if (st.weekChoices && !st.weekChoiceOptions) {
        errors.push(`weekChoices 存在但 weekChoiceOptions 丢失（W${st.weekIndex}）`);
        break;
      }
      const nx = guard('advanceWeekNarration', () => GS.advanceWeekNarration(st));
      if (!nx) break;
      st = nx;
      if (st.phase === 'exam') {
        const res = guard('calculateExamResults', () => GS.calculateExamResults(st));
        if (res) {
          st = guard('saveExamResult', () => GS.saveExamResult(st, res)) || st;
          examCount++;
        }
        if (st.phase === 'exam') st = { ...st, phase: 'playing' };
      }
      continue;
    }

    if (ph === 'event') {
      const ch = st.currentEvent && st.currentEvent.choices;
      if (ch && ch.length) {
        const nx = guard('handleEventChoice', () => GS.handleEventChoice(st, Math.floor(rnd() * ch.length)));
        if (!nx) break;
        st = nx;
        eventCount++;
        continue;
      }
      errors.push(`phase=event 但无 choices（event id=${st.currentEvent && st.currentEvent.id}）`);
      break;
    }

    if (ph === 'exam') {
      const res = guard('calculateExamResults', () => GS.calculateExamResults(st));
      if (res) {
        st = guard('saveExamResult', () => GS.saveExamResult(st, res)) || st;
        examCount++;
      }
      if (st.phase === 'exam') st = { ...st, phase: 'playing' };
      continue;
    }

    errors.push(`未知 phase="${ph}"，冒烟中止（W${st.weekIndex}）`);
    break;
  }

  const reachedEnding = st.phase === 'ending';
  if (!reachedEnding) {
    errors.push(`未到达结局（终局 phase=${st.phase}, W${st.weekIndex}, steps=${steps}）`);
  }

  let endingId = null;
  if (st.phase === 'ending') endingId = (st.ending && (st.ending.id || st.ending.key)) || 'unknown';
  else {
    try { const e = GS.checkEnding(st); if (e) endingId = '(可达)' + (e.id || e.key); } catch (e) { errors.push('checkEnding: ' + e.message); }
  }

  return {
    seed, strategy, steps, maxWeek, endingId, examCount, eventCount, weekChoiceCount, talksCompleted,
    blockedActions, blockedWeeks: [...blockedWeeks].sort((a, b) => a - b),
    phaseSeen: [...phaseSeen], errors, finalWeek: st.weekIndex, reachedEnding,
    mainStudents: (st.mainStudents || []).length,
    totalMainPool: 12,
  };
}

const results = [];
for (const [i, strategy] of ['balanced', 'teach', 'social', 'idle', 'elite'].entries()) {
  for (const seed of [1 + i, 101 + i, 1001 + i]) {
    const r = run(seed, strategy);
    results.push(r);
    const flag = r.errors.length ? '❌' : (r.endingId && r.reachedEnding ? '✅' : '⚠️');
    console.log(
      `${flag} seed=${r.seed} 策略=${r.strategy} 步数=${r.steps} 终局W=${r.finalWeek} 结局=${r.endingId || '(未达)'}` +
      ` 考试=${r.examCount} 弹窗事件=${r.eventCount} 叙事选择=${r.weekChoiceCount} 谈心完成=${r.talksCompleted}` +
      ` 本局主线=${r.mainStudents}/12 无效行动=${r.blockedActions}${r.blockedWeeks.length ? '@W[' + r.blockedWeeks.join(',') + ']' : ''}` +
      ` phase=[${r.phaseSeen}]`
    );
    r.errors.slice(0, 6).forEach((e) => console.log('     ⚠ ' + e));
  }
}

const totalErr = results.reduce((s, r) => s + r.errors.length, 0);
const reachedCount = results.filter((r) => r.reachedEnding).length;
const examShort = results.filter((r) => r.examCount !== 8);
const socialNoTalk = results.filter((r) => r.strategy === 'social' && r.talksCompleted === 0);
const em = {};
for (const r of results) for (const e of r.errors) { const k = e.split(':')[0]; em[k] = (em[k] || 0) + 1; }

console.log('\n>>> 总异常数: ' + totalErr);
console.log('>>> 达成结局: ' + reachedCount + '/' + results.length);
console.log('>>> 考试次数非 8 的局数: ' + examShort.length + (examShort.length ? ` (${examShort.map((r) => `${r.strategy}#${r.seed}:${r.examCount}`).join(', ')})` : ''));
console.log('>>> social 策略零谈心局数: ' + socialNoTalk.length);
console.log('>>> 异常分类: ' + JSON.stringify(em));

// 硬失败门禁：任何一项不达标都以非零退出码结束，供 CI 拦截
const failed = totalErr > 0 || reachedCount !== results.length || examShort.length > 0 || socialNoTalk.length > 0;
if (failed) {
  console.error('❌ smoke.mjs 门禁未通过（exitCode=1）');
  process.exitCode = 1;
} else {
  console.log('✅ smoke.mjs 门禁通过（exitCode=0）');
}
