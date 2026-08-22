// 开局集成钩子：在 GameState.getInitialState() 末尾调用
// 将抽取结果注入 state，不修改现有 state 结构
// 不修改 gameState.js 中的任何已有逻辑
// 教学种子由 pickMainStudents 内部处理（totalGames===0 时返回 [3,7,9]）

import { pickMainStudents } from './randomPick.js';
import backgroundStudents from '../data/backgroundStudents.js';

// 跨局历史存档 key
const CROSS_HISTORY_KEY = 'cls_cross_history_v1';

/**
 * 读取跨局历史（lastPlayedMap + totalGames）
 */
function loadCrossGameHistory() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { lastPlayedMap: {}, totalGames: 0 };
    }
    const raw = window.localStorage.getItem(CROSS_HISTORY_KEY);
    if (!raw) return { lastPlayedMap: {}, totalGames: 0 };
    return JSON.parse(raw);
  } catch (e) {
    return { lastPlayedMap: {}, totalGames: 0 };
  }
}

/**
 * 保存跨局历史
 */
function saveCrossGameHistory(history) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(CROSS_HISTORY_KEY, JSON.stringify(history));
  } catch (e) {
    // 静默失败，不影响游戏
  }
}

/**
 * 获取背景板学生名册（44人固定名册）
 */
function getBackgroundStudents() {
  return backgroundStudents || [];
}

/**
 * 生成唯一种子
 */
function generateSeed() {
  return Math.floor(Math.random() * 2 ** 31);
}

/**
 * 开局集成入口
 * 在 state 上新增 5 个字段（不修改已有字段结构）：
 *   - mainStudents: number[]       本局主要学生 id 列表
 *   - roleAnchors: Record<string, number>  角色锚 → 学生 id 映射
 *   - pickMeta: object              抽取元数据（供调试和 QC）
 *   - backgroundStudents: string[]  背景板学生 id 列表
 *   - notebook: Array               记事本条目数组
 *
 * @param {Object} state - 初始 state 对象（直接在上面加字段）
 * @param {Object} opts - 可选参数 { seed }
 * @returns {Object} 修改后的 state
 */
export function wirePickAtNewGame(state, opts = {}) {
  // 1. 读跨局历史
  const crossHistory = loadCrossGameHistory();

  // 2. 生成种子
  const seed = opts.seed !== undefined ? opts.seed : generateSeed();

  // 3. 抽取主要学生（教学种子由 pickMainStudents 内部处理）
  const pickResult = pickMainStudents(seed, crossHistory);

  // 4. 注入 state
  state.mainStudents = pickResult.mainIds;
  state.roleAnchors = pickResult.roleAnchors;
  state.pickMeta = pickResult.meta;

  // 5. 背景板学生（44人id列表）
  const bgList = getBackgroundStudents();
  state.backgroundStudents = Array.isArray(bgList) ? bgList.map((bg) => bg.id || bg) : [];

  // 6. 记事本初始化（P0 骨架：空数组）
  state.notebook = [];

  // 7. 更新跨局历史
  const newHistory = {
    lastPlayedMap: { ...crossHistory.lastPlayedMap },
    totalGames: (crossHistory.totalGames || 0) + 1,
  };
  for (const id of pickResult.mainIds) {
    newHistory.lastPlayedMap[id] = newHistory.totalGames;
  }
  saveCrossGameHistory(newHistory);

  return state;
}
