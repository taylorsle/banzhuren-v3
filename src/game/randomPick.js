// 主要学生随机抽取核心算法（第二版返工底本 + 4项修补）
// 从 12 人深池中随机抽 N 人作为本局主要学生
// 设计目标：抽取的组合有剧情交织（weave>0 硬约束），尽量覆盖 pivot（软约束）
// 不修改 students.js / chainEvents.js / 任何已有数据文件

import { STUDENT_PIVOT_MAP, BASE_WEIGHTS, WEAVE_MATRIX, PICK_PARAMS, ROLE_ANCHOR_DEFS } from '../data/tagLibrary.js';

// 深池学生 id 列表
const DEEP_POOL_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

// 教学种子：首局固定出 [3,7,9] 苏晚晴/黄诗琪/刘诗雨
// 3 人全部互相有强交织（3↔9 0.25, 7↔9 0.25），覆盖 P1/P2/P3/P4/P5 硬 pivot
const TUTORIAL_SEED = [3, 7, 9];

// hub 学生：交织连接数 ≥4（3苏晚晴/7黄诗琪/9刘诗雨/12孙浩宇）
const HUB_STUDENTS = new Set([3, 7, 9, 12]);

// ========== 工具函数 ==========

// 简单种子随机数生成器（Mulberry32）
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 从权重数组中按 Efraimidis-Spirakis 不放回加权抽样取 top N
function weightedSampleNoReplace(weights, n, rng) {
  const keys = weights.map((w, i) => ({
    index: i,
    key: Math.pow(rng(), 1 / Math.max(w, 0.001)),
  }));
  keys.sort((a, b) => b.key - a.key);
  return keys.slice(0, n).map((k) => k.index);
}

// 获取某学生对已选集合的交织加成（max-only：只取最强 1 个连接）
function _weaveBonus(studentId, selectedIds) {
  if (selectedIds.length === 0) return 0;
  let maxVal = 0;
  const row = WEAVE_MATRIX[studentId];
  if (!row) return 0;
  for (const sid of selectedIds) {
    const v = row[sid - 1] || 0;
    if (v > maxVal) maxVal = v;
  }
  return Math.min(maxVal, PICK_PARAMS.weaveBonusCap);
}

// 计算一组学生的总交织值（所有两两之和）
export function totalWeave(studentIds) {
  let sum = 0;
  for (let i = 0; i < studentIds.length; i++) {
    for (let j = i + 1; j < studentIds.length; j++) {
      const row = WEAVE_MATRIX[studentIds[i]];
      if (row) sum += row[studentIds[j] - 1] || 0;
    }
  }
  return sum;
}

// 计算一组学生覆盖了哪些 pivot
export function coveredPivots(studentIds) {
  const pivots = new Set();
  for (const id of studentIds) {
    const pList = STUDENT_PIVOT_MAP[id] || [];
    for (const p of pList) pivots.add(p);
  }
  return Array.from(pivots);
}

// 从分布中抽取 N
function sampleN(rng) {
  const dist = PICK_PARAMS.nDistribution;
  const entries = Object.entries(dist).map(([n, p]) => ({ n: parseInt(n), p }));
  entries.sort((a, b) => a.n - b.n);
  const r = rng();
  let acc = 0;
  for (const { n, p } of entries) {
    acc += p;
    if (r < acc) return n;
  }
  return entries[entries.length - 1].n;
}

// ========== 核心抽取 ==========

/**
 * 抽取主要学生
 * @param {number} seed - 随机种子（整数），同一种子必出同一组合
 * @param {Object} crossGameHistory - 跨局历史 { lastPlayedMap: {}, totalGames: number }
 * @returns {Object} { mainIds, roleAnchors, meta }
 */
export function pickMainStudents(seed, crossGameHistory = null) {
  const rng = mulberry32(seed >>> 0);

  // 修补2：教学种子分支——首局直接返回固定 [3,7,9]
  const totalGames = crossGameHistory ? crossGameHistory.totalGames : 0;
  if (totalGames === 0) {
    const tutorialIds = [...TUTORIAL_SEED];
    const pivots = coveredPivots(tutorialIds);
    const tw = totalWeave(tutorialIds);
    return {
      mainIds: tutorialIds,
      roleAnchors: buildRoleAnchors(tutorialIds),
      meta: {
        N: 3,
        seed: seed >>> 0,
        swapRounds: 0,
        retryCount: 0,
        pivots,
        hardPivotCount: pivots.filter((p) => PICK_PARAMS.hardPivots.includes(p)).length,
        totalWeave: Math.round(tw * 100) / 100,
        tutorial: true,
      },
    };
  }

  // 1. 抽 N
  const N = sampleN(rng);

  // 2. 计算每人新鲜度
  const freshnessMap = {};
  for (const id of DEEP_POOL_IDS) {
    freshnessMap[id] = calcFreshness(id, crossGameHistory);
  }

  // 3. 执行一次完整抽样（含 weave 硬约束验证 + 重抽）
  const { selected, swapRounds, retryCount } = tryPickWithWeaveConstraint(N, freshnessMap, rng);

  // 4. 生成角色锚映射
  const roleAnchors = buildRoleAnchors(selected);

  // 5. 元数据
  const pivotList = coveredPivots(selected);
  const tw = totalWeave(selected);

  return {
    mainIds: selected.sort((a, b) => a - b),
    roleAnchors,
    meta: {
      N: selected.length,
      seed: seed >>> 0,
      swapRounds,
      retryCount,
      pivots: pivotList,
      hardPivotCount: pivotList.filter((p) => PICK_PARAMS.hardPivots.includes(p)).length,
      totalWeave: Math.round(tw * 100) / 100,
      tutorial: false,
    },
  };
}

// 尝试抽取 + weave 硬约束验证，最多重试 maxWeaveRetries 次
function tryPickWithWeaveConstraint(N, freshnessMap, rng) {
  const maxRetries = PICK_PARAMS.maxWeaveRetries;
  let bestWeave = -1;
  let bestSelection = [];

  for (let retry = 0; retry <= maxRetries; retry++) {
    // 执行加权抽样
    const sampled = runWeightedSampling(N, freshnessMap, rng);

    // swap 校验（pivot 软约束 + weave 不降低约束）
    const { selected, swapRounds } = swapForPivots(sampled, N, freshnessMap, rng);

    // 出场率平衡：postSwapBalance 主动把 hub 换成非 hub
    const balanced = postSwapBalance(selected, N, freshnessMap, rng);

    const tw = totalWeave(balanced);

    // 记录最优解
    if (tw > bestWeave) {
      bestWeave = tw;
      bestSelection = [...balanced];
    }

    // N=2：两人之间 weave 必须 ≥ n2MinWeave
    if (N === 2) {
      const pairWeave = tw;
      if (pairWeave >= PICK_PARAMS.n2MinWeave) {
        return { selected: balanced, swapRounds, retryCount: retry };
      }
    } else if (N >= 3) {
      // N≥3：weave > 0 硬约束
      if (tw > 0) {
        return { selected: balanced, swapRounds, retryCount: retry };
      }
    }
  }

  // 所有重试都不满足 → 对 N=2 做 weaveFixN2 兜底
  if (N === 2 && bestWeave < PICK_PARAMS.n2MinWeave) {
    const fixed = weaveFixN2(bestSelection, freshnessMap, rng);
    if (fixed) {
      return { selected: fixed, swapRounds: 0, retryCount: maxRetries };
    }
  }

  return { selected: bestSelection, swapRounds: 0, retryCount: maxRetries };
}

// 执行一次 Efraimidis-Spirakis 加权抽样（纯 base × freshness，不含 weaveBonus）
// 任务0.5修复：初始抽样只以 base×freshness 做纯随机抽样
// weave 只作为事后校验（weave>0 硬约束）和 swap 约束，不在抽样阶段给 hub 加权优势
function runWeightedSampling(N, freshnessMap, rng) {
  const remaining = [...DEEP_POOL_IDS];
  const selected = [];

  while (selected.length < N && remaining.length > 0) {
    const weights = remaining.map((id) => {
      const base = BASE_WEIGHTS[id] || 1;
      const fresh = freshnessMap[id] || 1;
      return base * fresh;
    });

    const subRng = mulberry32(Math.floor(rng() * 1e9));
    const idx = weightedSampleNoReplace(weights, 1, subRng)[0];

    selected.push(remaining[idx]);
    remaining.splice(idx, 1);
  }

  return selected;
}

// swap 校验：尽量补齐 pivot，但不得降低 weave
function swapForPivots(initialSelected, N, freshnessMap, rng) {
  const selected = [...initialSelected];
  let swapRounds = 0;
  const maxRounds = PICK_PARAMS.maxSwapRounds;

  const hardPivots = N === 2 ? ['P2', 'P3'] : PICK_PARAMS.hardPivots;
  const softMin = PICK_PARAMS.softPivotMin[N] || 0;

  for (let round = 0; round < maxRounds; round++) {
    const currentPivots = new Set(coveredPivots(selected));
    const currentWeave = totalWeave(selected);

    // 找出缺失的硬 pivot
    const missingHard = hardPivots.filter((p) => !currentPivots.has(p));

    // 软 pivot 缺失数
    const allPivots = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'];
    const softPivots = allPivots.filter((p) => !hardPivots.includes(p));
    const coveredSoft = softPivots.filter((p) => currentPivots.has(p));
    const needMoreSoft = coveredSoft.length < softMin;

    if (missingHard.length === 0 && !needMoreSoft) {
      break;
    }

    // 优先补硬 pivot
    let swapped = false;
    if (missingHard.length > 0) {
      swapped = trySwapOne(selected, missingHard[0], currentWeave, freshnessMap, rng);
    } else if (needMoreSoft) {
      const missingSoft = softPivots.filter((p) => !currentPivots.has(p));
      if (missingSoft.length > 0) {
        swapped = trySwapOne(selected, missingSoft[0], currentWeave, freshnessMap, rng);
      }
    }

    if (swapped) {
      swapRounds++;
    } else {
      break;
    }
  }

  return { selected, swapRounds };
}

// 尝试 swap 一个学生以补齐指定 pivot，同时保证 weave 不降低
// 任务0.5修复：加入随机性，收集所有可行候选后随机选（而非总是选最高分）
// 避免王博文等非hub学生被反复选中成为swap固定目标
function trySwapOne(selected, targetPivot, currentWeave, freshnessMap, rng) {
  const candidates = DEEP_POOL_IDS.filter((id) => {
    if (selected.includes(id)) return false;
    const pList = STUDENT_PIVOT_MAP[id] || [];
    return pList.includes(targetPivot);
  });

  if (candidates.length === 0) return false;

  const hardPivots = PICK_PARAMS.hardPivots;

  // 收集所有可行 swap（不降低 weave 的）
  const viable = [];

  for (const inId of candidates) {
    for (let outIdx = 0; outIdx < selected.length; outIdx++) {
      const outId = selected[outIdx];

      // 检查：swap 出去的学生携带的硬 pivot 是否有替补
      const outPivots = STUDENT_PIVOT_MAP[outId] || [];
      const outHardPivots = outPivots.filter((p) => hardPivots.includes(p));
      let canSwapOut = true;
      for (const hp of outHardPivots) {
        const hasBackup = selected.some((sid, idx) => {
          if (idx === outIdx) return false;
          const pList = STUDENT_PIVOT_MAP[sid] || [];
          return pList.includes(hp);
        });
        const inHasIt = (STUDENT_PIVOT_MAP[inId] || []).includes(hp);
        if (!hasBackup && !inHasIt) {
          canSwapOut = false;
          break;
        }
      }
      if (!canSwapOut) continue;

      // 计算 swap 后的 weave
      const newSelected = [...selected];
      newSelected[outIdx] = inId;
      const newWeave = totalWeave(newSelected);

      if (newWeave < currentWeave) continue;

      // 评分：weave 增益 + hub 惩罚（换出 hub 加分，换入 hub 减分）
      const weaveGain = newWeave - currentWeave;
      let hubScore = 0;
      if (HUB_STUDENTS.has(outId) && !HUB_STUDENTS.has(inId)) hubScore += 0.4;
      if (!HUB_STUDENTS.has(outId) && HUB_STUDENTS.has(inId)) hubScore -= 0.4;

      const score = hubScore + rng() * 0.01;
      viable.push({ outIdx, inId, score, fresh: freshnessMap[inId] || 1 });
    }
  }

  if (viable.length === 0) return false;

  // 任务0.5修复：按分数排序后，在 top 候选（分差 ≤ 0.2）中随机选
  // 避免每次都选同一个学生（如王博文），增加出场率均衡
  viable.sort((a, b) => b.score - a.score);
  const topScore = viable[0].score;
  const topCandidates = viable.filter((v) => v.score >= topScore - 0.2);
  const pick = topCandidates[Math.floor(rng() * topCandidates.length)];

  selected[pick.outIdx] = pick.inId;
  return true;
}

// 出场率平衡：主动把 hub 换成非 hub（如果不会破坏约束）
// 任务0.5修复加强：最多换 2 个 hub（原 1），允许 weave 最多下降 0.20（原 0.15）
// 替换候选优先选 freshness 高（近期出场少）的学生，并在 top 候选中随机选
function postSwapBalance(selected, N, freshnessMap, rng) {
  if (N <= 2) return selected; // N=2 不适用

  const result = [...selected];
  const currentWeave = totalWeave(result);
  const hardPivots = PICK_PARAMS.hardPivots;

  // 任务0.5修复：允许 weave 最多下降 0.20（原 0.15）

  let hubsReplaced = 0;
  const maxHubsToReplace = 2; // 任务0.5修复：最多换 2 个 hub（原 1）

  // 找出当前 hub 学生
  const hubInSet = result.filter((id) => HUB_STUDENTS.has(id));

  for (const hubId of hubInSet) {
    const weaveFloor = Math.max(0.05, currentWeave - (hubId === 3 ? 0.3 : 0.2));
    if (hubsReplaced >= maxHubsToReplace) break;

    const hubIdx = result.indexOf(hubId);
    if (hubIdx === -1) continue;

    // 候选替换者：非 hub、有一个与 hubId 相同的 pivot、未被选中
    const hubPivots = STUDENT_PIVOT_MAP[hubId] || [];
    const candidates = DEEP_POOL_IDS.filter((id) => {
      if (result.includes(id)) return false;
      if (HUB_STUDENTS.has(id)) return false;
      const pList = STUDENT_PIVOT_MAP[id] || [];
      return hubPivots.some((p) => pList.includes(p));
    });

    // 收集所有 viable 替换
    const viable = [];
    for (const cid of candidates) {
      // 检查硬 pivot 完整性
      const outHardPivots = hubPivots.filter((p) => hardPivots.includes(p));
      let canSwap = true;
      for (const hp of outHardPivots) {
        const hasBackup = result.some((sid, idx) => {
          if (idx === hubIdx) return false;
          const pList = STUDENT_PIVOT_MAP[sid] || [];
          return pList.includes(hp);
        });
        const cHasIt = (STUDENT_PIVOT_MAP[cid] || []).includes(hp);
        if (!hasBackup && !cHasIt) {
          canSwap = false;
          break;
        }
      }
      if (!canSwap) continue;

      const newSet = [...result];
      newSet[hubIdx] = cid;
      const newWeave = totalWeave(newSet);
      if (newWeave >= weaveFloor) {
        // 任务0.5修复：综合评分 = weave × 0.6 + freshness × 0.4（偏好近期未出场学生）
        const fresh = freshnessMap[cid] || 1;
        viable.push({ id: cid, weave: newWeave, fresh, score: newWeave * 0.6 + fresh * 0.4 });
      }
    }

    if (viable.length > 0) {
      // 任务0.5修复：在 top 候选中随机选，不总是选 weave 最高的
      viable.sort((a, b) => b.score - a.score);
      const topN = Math.min(3, viable.length);
      const pick = viable[Math.floor(rng() * topN)];
      result[hubIdx] = pick.id;
      hubsReplaced++;
    }
  }

  return result;
}

// N=2 weave<0.10 兜底：强制换入有连接的学生
function weaveFixN2(selected, freshnessMap, rng) {
  if (selected.length !== 2) return null;

  const [a, b] = selected;
  const pairWeave = WEAVE_MATRIX[a] ? WEAVE_MATRIX[a][b - 1] || 0 : 0;
  if (pairWeave >= PICK_PARAMS.n2MinWeave) return selected;

  // 找与 a 有交织的未选中学生
  const candidates = DEEP_POOL_IDS.filter((id) => {
    if (id === a) return false;
    const row = WEAVE_MATRIX[a];
    return row && (row[id - 1] || 0) >= PICK_PARAMS.n2MinWeave;
  });

  if (candidates.length === 0) return null;

  // 选权重最高的
  let best = candidates[0];
  let bestW = (BASE_WEIGHTS[best] || 1) * (freshnessMap[best] || 1);
  for (const c of candidates) {
    const w = (BASE_WEIGHTS[c] || 1) * (freshnessMap[c] || 1);
    if (w > bestW) {
      best = c;
      bestW = w;
    }
  }

  return [a, best];
}

// ========== 新鲜度计算 ==========

function calcFreshness(studentId, crossGameHistory) {
  if (!crossGameHistory || !crossGameHistory.lastPlayedMap) return 1;
  const lastPlayed = crossGameHistory.lastPlayedMap[studentId];
  if (lastPlayed === undefined) return 1;
  const totalGames = crossGameHistory.totalGames || 0;
  const gamesAgo = totalGames - lastPlayed;
  const alpha = PICK_PARAMS.freshnessAlpha;
  const cap = PICK_PARAMS.freshnessCap;
  let fresh = Math.min(1 + alpha * gamesAgo, cap);

  // 任务0.5修复：hub 学生上局刚出场 → 新鲜度打 0.85 折
  // 减少苏晚晴等 hub 学生连续出场，改善出场率均衡
  if (HUB_STUDENTS.has(studentId) && gamesAgo <= 1) {
    fresh *= 0.85;
  }

  return fresh;
}

// ========== 角色锚构建 ==========

function buildRoleAnchors(selectedIds) {
  const result = {};

  const pivotRep = {};
  const allPivots = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'];

  for (const pivot of allPivots) {
    const carriers = selectedIds.filter((id) => {
      const pList = STUDENT_PIVOT_MAP[id] || [];
      return pList.includes(pivot);
    });
    if (carriers.length > 0) {
      carriers.sort((a, b) => (BASE_WEIGHTS[b] || 1) - (BASE_WEIGHTS[a] || 1));
      pivotRep[pivot] = carriers[0];
    }
  }

  for (const [anchorName, pivot] of Object.entries(ROLE_ANCHOR_DEFS)) {
    if (pivotRep[pivot]) {
      result[anchorName] = pivotRep[pivot];
    }
  }

  return result;
}
