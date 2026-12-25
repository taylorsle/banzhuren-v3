// 修复有效性的运行时断言：P0-1 / P0-2 / P0-3 / P0-4
// 用法：node verify_fixes.mjs
import { pathToFileURL } from 'node:url';
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
};
globalThis.window = globalThis;
globalThis.alert = () => {};

const base = pathToFileURL(process.cwd() + '/src/').href;
const GS = (await import(base + 'game/gameState.js')).default;
const { punishEvents } = await import(base + 'data/punishEvents.js');

let pass = 0;
const ok = (name, cond, extra = '') => {
  if (cond) {
    pass++;
    console.log(`✓ ${name} ${extra}`);
  } else {
    console.error(`✗ ${name} ${extra}`);
    process.exitCode = 1;
  }
};

// ---------- P0-2：惩罚事件的服从度效果不再丢失 ----------
{
  let st = GS.getInitialState();
  const ev = punishEvents.find((e) => e.id === 'punish_sleep_spread');
  const idx = ev.choices.findIndex((c) => c.effect && c.effect.studentObedience > 0);
  ok('P0-2 该惩罚选项确实带 studentObedience', idx >= 0 && ev.choices[idx].effect.studentObedience === 3);
  st.currentEvent = ev;
  const before = st.students.map((s) => s.stats.obedience);
  st = GS.handleEventChoice(st, idx);
  const after = st.students.map((s) => s.stats.obedience);
  const allUp = after.every((v, i) => v === Math.min(100, before[i] + 3));
  ok('P0-2 handleEventChoice 后全班 obedience +3（效果生效，不再静默丢失）', allUp, `例：${before[0]}→${after[0]}`);
}

// ---------- P0-3：存档写入抛异常时不白屏、返回 false ----------
{
  const orig = globalThis.localStorage.setItem;
  globalThis.localStorage.setItem = () => {
    throw new Error('QuotaExceededError');
  };
  let threw = false;
  let ret;
  try {
    ret = GS.saveGame(GS.getInitialState(), 9);
  } catch (e) {
    threw = true;
  }
  globalThis.localStorage.setItem = orig;
  ok('P0-3 setItem 抛错时 saveGame 不向上抛异常', !threw);
  ok('P0-3 setItem 抛错时 saveGame 返回 false', ret === false);
}

// ---------- P0-4：高考后挂起事件先播、播完补判结局 ----------
{
  let st = GS.getInitialState();
  st.examCount = 8;
  st.weekIndex = 40;
  st.phase = 'event';
  st.pendingEndingAfterEvent = true;
  st.currentEvent = {
    id: '__pact_fu',
    title: '约定达成',
    description: 'd',
    choices: [{ text: 'a', result: 'b', effect: { cohesion: 1 } }],
  };
  const out = GS.handleEventChoice(st, 0);
  ok('P0-4 挂起事件播完后补判进入 ending', out.phase === 'ending' && !!out.ending, `phase=${out.phase}`);
  ok('P0-4 补判后挂起标记被清除', out.pendingEndingAfterEvent === false);
}

// ---------- P0-1：引擎寒假门禁（UI 已在 RightSidebar 同步） ----------
{
  let st = GS.getInitialState();
  st.weekIndex = 20;
  st.actionPoints = 8;
  const apBefore = st.actionPoints;
  const rejected = GS.performWeeklyAction(st, 'correct_homework');
  ok('P0-1 寒假 W20 批改作业被引擎拒绝（AP 不扣）', rejected.actionPoints === apBefore);
  const allowed = GS.performWeeklyAction(st, 'call_parent');
  ok('P0-1 寒假 W20 联系家长放行（扣 AP）', allowed.actionPoints === apBefore - 2, `AP ${apBefore}→${allowed.actionPoints}`);

  let g = GS.getInitialState();
  g.weekIndex = 40;
  g.actionPoints = 14;
  const gBefore = g.actionPoints;
  const gRej = GS.performWeeklyAction(g, 'call_parent');
  ok('P0-1 高考周 W40 全部行动禁用', gRej.actionPoints === gBefore && gRej.phase !== 'call_parent');
}

// ---------- 回归：事件池 requiredAction 键合法，原 'talk' 死事件可被谈心真实抽中并正常结算 ----------
{
  const { default: GameData } = await import(base + 'data/gameData.js');
  const { default: TalkData } = await import(base + 'data/talkData.js');
  const validActionIds = new Set(GameData.actions.map((a) => a.id));
  const allPools = [
    ['randomEvents', GameData.randomEvents || []],
    ['negativeEvents', GameData.negativeEvents || []],
    ['emergencyEvents', GameData.emergencyEvents || []],
    ['punishEvents', GameData.punishEvents || []],
    ['weekEvents', GameData.weekEvents || []],
  ];
  const badKeys = [];
  for (const [poolName, rawList] of allPools) {
    const list = Array.isArray(rawList) ? rawList : Object.values(rawList || {}).flat();
    for (const ev of list) {
      if (Array.isArray(ev.requiredAction)) {
        for (const aid of ev.requiredAction) {
          if (!validActionIds.has(aid)) badKeys.push(`${poolName}:${ev.id}->${aid}`);
        }
      }
    }
  }
  ok('事件池 requiredAction 不含未注册的遗留键', badKeys.length === 0, badKeys.join(', '));

  // 与 UI（TalkModal.jsx）一致的真实谈心步骤，验证 endTalk 内的引擎抽取链路
  const runOneRealTalk = (initState, studentId) => {
    let s = { ...initState, phase: 'playing' };
    s = GS.startTalk(s);
    s = GS.selectTalkStudent(s, studentId);
    s = GS.advanceTalk(s); // opening -> topics
    const stu = s.students.find((x) => x.id === studentId);
    const topics = TalkData.getAvailableTopics({
      studentId: stu.id,
      trust: s.trustMap[stu.id] || 20,
      insightLevel: s.insight || 1,
      unlockLevel: 1,
      studentTags: stu.tags || [],
      recentEvents: [],
      day: s.day || 1,
      talkHistory: s.talkHistory || {},
      developmentPath: (s.developmentPaths && s.developmentPaths[stu.id]) || {
        path: 'undecided',
        stage: 'exploring',
        pathTalkCount: 0,
        leaningPath: null,
        exploredPaths: [],
      },
      absoluteDay: s.absoluteDay || s.day || 1,
      discoveredSecrets: s.discoveredSecrets || {},
      completedDeepTalks: s.completedDeepTalks || {},
    });
    if (topics && topics.length > 0) {
      s = GS.selectTalkTopic(s, topics[0].id);
      s = GS.advanceTalk(s); // response -> options | closing
      if (s.talkState && s.talkState.step === 'options') {
        s = GS.selectPathOption(s, 0);
        s = GS.advanceTalk(s);
      }
    }
    return GS.endTalk(s);
  };

  // 原来只写 ['talk'] 而进不了任何事件池的 4 个死事件
  const formerlyDeadIds = ['event_16', 'event_19', 'event_20', 'event_30'];
  const talkPoolAllIds = (GameData.randomEvents || [])
    .filter(
      (e) =>
        !Array.isArray(e.requiredAction) ||
        e.requiredAction.length === 0 ||
        e.requiredAction.includes('talk_student')
    )
    .map((e) => e.id);

  for (const targetId of formerlyDeadIds) {
    const target = (GameData.randomEvents || []).find((e) => e.id === targetId);
    let st = GS.getInitialState();
    st.weekIndex = 5;
    st.actionPoints = 14;
    st.eventHistory = talkPoolAllIds.filter((id) => id !== targetId);
    const origRandom = Math.random;
    let drawn = null;
    let drawErr = '';
    try {
      Math.random = () => 0;
      drawn = runOneRealTalk(st, 1);
    } catch (e) {
      drawErr = (e && e.message) || String(e);
    } finally {
      Math.random = origRandom;
    }
    ok(
      `谈心真实抽取链路可命中原死事件 ${targetId}（${target ? target.title : '缺失'}）`,
      !!drawn && drawn.phase === 'event' && !!drawn.currentEvent && drawn.currentEvent.id === targetId,
      drawErr || (drawn ? `phase=${drawn.phase}, event=${drawn.currentEvent && drawn.currentEvent.id}` : 'null')
    );

    if (drawn && drawn.currentEvent && drawn.currentEvent.id === targetId) {
      let allChoicesOk = true;
      const failDetail = [];
      for (let ci = 0; ci < target.choices.length; ci++) {
        try {
          const after = GS.handleEventChoice({ ...drawn }, ci);
          if (!after || after.currentEvent || after.phase === 'event') {
            allChoicesOk = false;
            failDetail.push(`#${ci}未退出event(${after && after.phase})`);
          }
        } catch (e) {
          allChoicesOk = false;
          failDetail.push(`#${ci}抛错:${e.message}`);
        }
      }
      ok(`原死事件 ${targetId} 全部 ${target.choices.length} 个选项结算正常`, allChoicesOk, failDetail.join('; '));
    }
  }
}

console.log(`\n通过 ${pass} 项断言；exitCode=${process.exitCode || 0}`);
