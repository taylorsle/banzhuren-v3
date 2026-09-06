// ============================================================
// 路线2-D · 大考短期目标（里程碑）：把 40 周切成 8 个「冲刺单元」
// ------------------------------------------------------------
// 8 次大考天然是 8 个短期锚点。每次考前给玩家 2~3 个「跳一跳够得着」
// 的具体目标（均分进步 / 本科上线人数 / 托住一名关键生），左栏实时显示
// 进度，考后逐条对账并给阶段反馈——用短期牵引消解 25 周后的「巡航感」。
//
// 目标定值全部基于当前真实水平（上次成绩 / 当前估算），不拍脑袋；
// 考前进度用稳定估算（grades×7.2，与考试同量级），考后结算用真实 results。
// 纯函数模块，不依赖 gameState，避免循环依赖。
// ============================================================

export const EXAM_WEEKS = { 1: 4, 2: 9, 3: 14, 4: 19, 5: 26, 6: 31, 7: 36, 8: 40 };
export const EXAM_NAMES = {
  1: '第一次月考',
  2: '期中考试',
  3: '第二次月考',
  4: '期末考试',
  5: '一模',
  6: '二模',
  7: '三模',
  8: '高考',
};
export const BENKE_LINE = 450; // 本科线（总分 750）

const MAIN_IDS = Array.from({ length: 12 }, (_, i) => i + 1);
const clampPct = (v) => Math.max(0, Math.min(1, v));

// 学生能力值(0-100) → 高考总分估算（与考试结果同量级，仅用于考前进度预览）
export function estimateTotal(student) {
  return Math.round((student?.stats?.grades || 0) * 7.2);
}

export function estimateClass(state) {
  const main = (state.students || []).filter((s) => MAIN_IDS.includes(s.id));
  const totals = main.map(estimateTotal);
  const avg = totals.length ? Math.round(totals.reduce((a, b) => a + b, 0) / totals.length) : 0;
  const pass = totals.filter((t) => t >= BENKE_LINE).length;
  return { avg, pass, totals };
}

function countPass(results) {
  if (!results || !Array.isArray(results.rankings)) return 0;
  return results.rankings.filter((r) => (r.total || 0) >= BENKE_LINE).length;
}

// 12 名主线学生口径的本科上线数（与考前 estimateClass、左栏目标卡同口径，
// 不用含背景板的全班 results.passCount，避免目标永远大幅超额）
function mainPassCount(results) {
  if (!results || !Array.isArray(results.rankings)) return 0;
  return results.rankings.filter((r) => MAIN_IDS.includes(r.id) && (r.total || 0) >= BENKE_LINE).length;
}

function totalOf(results, sid) {
  const row = results && Array.isArray(results.rankings) && results.rankings.find((r) => r.id === sid);
  return row ? row.total : null;
}

// 选一名「关键生」：优先上次退步最大者，其次离本科线一步之遥的临界生，最后兜底当前最弱
function pickKeyStudent(state, prev) {
  const students = (state.students || []).filter((s) => MAIN_IDS.includes(s.id));
  if (prev && Array.isArray(prev.topFallers) && prev.topFallers.length) {
    const f = prev.topFallers[0];
    const s = students.find((x) => x.id === f.id);
    if (s) return { sid: s.id, name: s.name, baseTotal: totalOf(prev, s.id) ?? estimateTotal(s), reason: '上次退步明显' };
  }
  const cands = students
    .map((s) => ({ s, t: estimateTotal(s) }))
    .filter((x) => x.t >= 380 && x.t < BENKE_LINE)
    .sort((a, b) => b.t - a.t);
  if (cands.length) {
    return { sid: cands[0].s.id, name: cands[0].s.name, baseTotal: cands[0].t, reason: '离本科线一步之遥' };
  }
  const all = students.map((s) => ({ s, t: estimateTotal(s) })).sort((a, b) => a.t - b.t);
  if (all.length) {
    return { sid: all[0].s.id, name: all[0].s.name, baseTotal: all[0].t, reason: '目前最需要托底' };
  }
  return null;
}

function keyGoal(ks, verb) {
  return { id: 'key', type: 'keyStudent', metric: 'key', label: `${verb}：${ks.name}`, target: ks, base: ks.baseTotal, reason: ks.reason };
}

/**
 * 为即将到来的第 examIndex 次考试规划阶段目标。
 * 调用时机：getInitialState（规划首考）、saveExamResult（规划下一考）。
 */
export function planMilestone(state, examIndex) {
  const examName = EXAM_NAMES[examIndex] || `第${examIndex}次考试`;
  const examWeek = EXAM_WEEKS[examIndex] || 0;
  const hist = state.examHistory || [];
  const prev = hist.length ? hist[hist.length - 1] : null;
  const goals = [];
  const isGaokao = examIndex === 8;

  if (!prev) {
    // 首考：以当前估算为「正常发挥线」，温和起步
    const est = estimateClass(state);
    goals.push({
      id: 'reachAvg', type: 'reachAvg', metric: 'avg',
      label: `班级均分考到 ${est.avg} 分左右（正常发挥线）`, target: est.avg,
    });
    goals.push({
      id: 'pass', type: 'passCount', metric: 'pass',
      label: `重点生本科上线不少于 ${Math.max(1, est.pass)} 人`, target: Math.max(1, est.pass),
    });
    const ks = pickKeyStudent(state, null);
    if (ks) goals.push(keyGoal(ks, '首考先稳住，别掉队'));
  } else {
    const prevAvg = prev.averageScore || 0;
    const prevPass = mainPassCount(prev);
    if (isGaokao) {
      // 高考不再要求强行拔高，守住已有水平，减少崩盘
      goals.push({
        id: 'reachAvg', type: 'reachAvg', metric: 'avg',
        label: `高考班级均分守住 ${prevAvg} 分`, target: prevAvg, base: prevAvg,
      });
    } else {
      const step = examIndex >= 7 ? 6 : 8; // 越临近高考，单阶进步空间越小
      goals.push({
        id: 'avgGain', type: 'avgGain', metric: 'avg',
        label: `班级均分较上次提升 ${step} 分（上次 ${prevAvg}）`, target: prevAvg + step, base: prevAvg,
      });
    }
    const passTarget = Math.min(12, (prevPass || 0) + 1);
    goals.push({
      id: 'pass', type: 'passCount', metric: 'pass',
      label: `重点生本科上线达到 ${passTarget} 人（上次 ${prevPass || 0}）`, target: passTarget, base: prevPass || 0,
    });
    const ks = pickKeyStudent(state, prev);
    if (ks) goals.push(keyGoal(ks, isGaokao ? '扶TA一把跨过本科线' : '托住关键生，别再下滑'));
  }

  return { examIndex, examName, examWeek, plannedAtWeek: state.weekIndex || 1, goals };
}

function evaluateGoal(g, results) {
  const avg = results.averageScore || 0;
  const pass = mainPassCount(results);
  let done = false;
  let actual = '';
  let note = '';

  if (g.metric === 'avg') {
    actual = `${avg} 分`;
    done = avg >= g.target;
    note = done ? '达到目标' : `距目标还差 ${g.target - avg} 分`;
  } else if (g.metric === 'pass') {
    actual = `${pass} 人`;
    done = pass >= g.target;
    note = done ? '达到目标' : `还差 ${g.target - pass} 人`;
  } else if (g.metric === 'key') {
    const row = (results.rankings || []).find((x) => x.id === g.target.sid);
    const total = row ? row.total : null;
    const rc = row && row.rankChange;
    actual =
      total == null
        ? '未找到成绩'
        : `${total} 分${rc != null ? (rc > 0 ? `（进步 ${rc} 名）` : rc < 0 ? `（退步 ${-rc} 名）` : '（名次持平）') : ''}`;
    if (g.label.includes('跨过本科线')) {
      done = total != null && total >= BENKE_LINE;
    } else {
      // 托底：不退步即成功；没有名次变化数据时，用「不低于基线 15 分」兜底
      done = row ? (rc != null ? rc >= 0 : total != null && total >= (g.base || 0) - 15) : false;
    }
    note = done ? '托住了' : '仍需重点关注';
  }
  return { ...g, done, actual, note };
}

function verdictOf(achieved, total, examIndex) {
  if (achieved >= total) {
    return examIndex === 8
      ? { tone: 'great', title: '高考目标全部达成', text: '你定下的每一个目标都在高考答卷上兑现了，这一年没有遗憾。' }
      : { tone: 'great', title: '阶段目标全部达成', text: '这一阶段的努力结结实实落在了成绩上，班级士气正盛，乘胜追击。' };
  }
  if (achieved * 2 >= total) {
    return { tone: 'ok', title: '阶段目标基本达成', text: '主要目标拿下来了，没达成的部分正是下一阶段要补的短板。' };
  }
  return { tone: 'warn', title: '阶段目标多数落空', text: '这一阶段节奏出了问题，先别急着赶进度，和学生一起把漏洞补上。' };
}

/**
 * 考后对账：把考前目标与真实成绩逐条核对。
 * @returns 带 goals[*].done/actual/note、achieved/total、verdict 的结算对象
 */
export function evaluateMilestone(milestone, results) {
  if (!milestone) return null;
  const goals = milestone.goals.map((g) => evaluateGoal(g, results));
  const achieved = goals.filter((g) => g.done).length;
  return {
    ...milestone,
    goals,
    achieved,
    total: goals.length,
    verdict: verdictOf(achieved, goals.length, milestone.examIndex),
  };
}

/**
 * 考前实时进度（左栏目标卡用）：用当前稳定估算填每个目标的 current/percent。
 */
export function milestoneProgress(state) {
  const ms = state.milestone;
  if (!ms) return null;
  const est = estimateClass(state);
  const weekIndex = state.weekIndex || 1;
  const weeksLeft = Math.max(0, (ms.examWeek || 0) - weekIndex);
  const goals = ms.goals.map((g) => {
    if (g.metric === 'avg') return { ...g, current: est.avg, percent: clampPct(est.avg / Math.max(1, g.target)) };
    if (g.metric === 'pass') return { ...g, current: est.pass, percent: clampPct(est.pass / Math.max(1, g.target)) };
    const s = (state.students || []).find((x) => x.id === g.target.sid);
    const t = s ? estimateTotal(s) : 0;
    const denom = g.label.includes('跨过本科线') ? BENKE_LINE : Math.max(1, g.base || BENKE_LINE);
    return { ...g, current: t, percent: clampPct(t / denom) };
  });
  return { ...ms, goals, weeksLeft };
}
