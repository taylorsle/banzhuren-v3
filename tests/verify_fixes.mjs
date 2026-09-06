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

console.log(`\n通过 ${pass} 项断言；exitCode=${process.exitCode || 0}`);
