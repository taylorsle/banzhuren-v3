// 导演系统（Week Director）
// 每周事件预规划：基调判定、事件预算、topic去重、氛围对齐
// 纯增量模块，不修改现有事件数据结构和触发逻辑

import GameData from '../data/gameData.js';
import { pactRequestEvents } from '../data/pactSystem.js';
import { chainTriggerEvents } from '../data/chainEvents.js';
import { discoveryChainEvents } from '../data/discoveryEvents.js';
import { gateWeekEvent } from './chainGate.js';

// 考试周
const EXAM_WEEKS = [4, 9, 14, 19, 26, 31, 36, 40];
const VACATION_WEEKS = [20, 21];

// 负面事件池构建（与gameState.js中_buildEventPool一致）
const ALL_ACTION_IDS = ['correct_homework', 'talk_student', 'observe', 'call_parent', 'class_meeting'];
function _buildEventPool(eventList) {
  const pool = {};
  for (const aid of ALL_ACTION_IDS) pool[aid] = [];
  for (const evt of eventList || []) {
    if (evt.requiredAction && evt.requiredAction.length > 0) {
      for (const aid of evt.requiredAction) {
        if (pool[aid]) pool[aid].push(evt);
      }
    } else {
      for (const aid of ALL_ACTION_IDS) pool[aid].push(evt);
    }
  }
  return pool;
}

// 解析 randomStudent / randomTwoStudents
function _resolveRandomStudents(event, students) {
  if (event.randomTwoStudents && students && students.length >= 2) {
    const shuffled = [...students].sort(() => Math.random() - 0.5);
    const s1 = shuffled[0].id;
    let s2 = shuffled[1].id;
    if (s2 === s1) s2 = shuffled[2]?.id || s1;
    return { ...event, involvedStudents: [s1, s2] };
  }
  if (event.randomStudent && students && students.length > 0) {
    const sid = students[Math.floor(Math.random() * students.length)].id;
    return { ...event, involvedStudents: [sid] };
  }
  return event;
}

// mood 兼容性判定
function isMoodCompatible(eventMood, weekMood) {
  if (weekMood === 'neutral') return true;
  if (!eventMood || eventMood === 'neutral') return true;
  if (weekMood === 'positive' && eventMood === 'negative') return false;
  if (weekMood === 'negative' && eventMood === 'positive') return false;
  if (weekMood === 'tense' && eventMood === 'positive') return false;
  return true;
}

// 片段 mood 兼容性
function isFragmentMoodCompatible(fragment, moodBias) {
  const fragMood = fragment.mood || 'neutral';
  if (fragMood === 'neutral') return true;
  if (moodBias === 'positive' && fragMood === 'negative') return false;
  if (moodBias === 'negative' && fragMood === 'positive') return false;
  if (moodBias === 'tense' && fragMood === 'positive') return false;
  return true;
}

/**
 * 导演预计算：在 advanceWeek 开头调用
 * @param {Object} state - 当前游戏状态（已经过步骤0-4结算）
 * @param {number} settledWeek - 正在结算的周次
 * @param {Object} context - { calculateStateFields, shouldTriggerEmergency }
 * @returns {Object} weekSchedule
 */
export function directWeek(state, settledWeek, context = {}) {
  const { calculateStateFields, shouldTriggerEmergency } = context;

  // Step 1: 收集计划内事件的 topics
  const scheduledTopics = collectScheduledTopics(state, settledWeek);

  // Step 2: 确定 mood
  const mood = determineMood(state, settledWeek, scheduledTopics, calculateStateFields);

  // Step 3: 计算随机事件预算
  const randomBudget = calculateBudget(settledWeek, scheduledTopics);

  // Step 4: 在预算内选择随机事件
  const picks = selectRandomEvents(state, settledWeek, scheduledTopics, mood, randomBudget, shouldTriggerEmergency);

  // Step 5: 汇总
  const allTopics = new Set([
    ...scheduledTopics,
    ...(picks.seasonalPick?.topics || []),
    ...(picks.officePick?.topics || []),
    ...(picks.negativePick?.topics || []),
    ...(picks.emergencyPick?.topics || []),
  ]);

  return {
    week: settledWeek,
    mood,
    scheduledTopics,
    randomBudget,
    ...picks,
    allTopics,
    fragmentMoodBias: mood,
  };
}

function collectScheduledTopics(state, settledWeek) {
  const topics = [];

  // 计划内周事件
  const weekEvents = GameData.weekEvents || {};
  if (weekEvents[settledWeek]) {
    topics.push(...(weekEvents[settledWeek].topics || ['schedule']));
  }

  // 约定请求事件
  const pactReq = pactRequestEvents[settledWeek];
  if (pactReq && !state.eventHistory.includes(pactReq.id)) {
    topics.push(...(pactReq.topics || ['pact']));
  }

  // 链式触发事件
  Object.values(chainTriggerEvents).forEach((trigger) => {
    if (
      trigger.triggerWeek === settledWeek &&
      !state.eventHistory.includes(trigger.id) &&
      (!trigger.condition || trigger.condition(state))
    ) {
      topics.push(...(trigger.topics || ['chain']));
    }
  });

  // 深度对话发现场景（与链式触发同构，计入计划内 topic 以压低当周随机事件预算）
  Object.values(discoveryChainEvents).forEach((trigger) => {
    if (
      trigger.triggerWeek === settledWeek &&
      !state.eventHistory.includes(trigger.id) &&
      (!trigger.condition || trigger.condition(state))
    ) {
      topics.push(...(trigger.topics || ['discovery']));
    }
  });

  // 突发事件余波
  (state.pendingAftermaths || [])
    .filter((am) => am.triggerWeek === settledWeek)
    .forEach((am) => {
      topics.push(...(am.topics || ['aftermath']));
    });

  // 考试
  if (EXAM_WEEKS.includes(settledWeek)) topics.push('grades');

  return topics;
}

function determineMood(state, settledWeek, scheduledTopics, calculateStateFields) {
  // 硬覆盖
  if (settledWeek === 40) return 'tense';
  if (EXAM_WEEKS.includes(settledWeek)) return 'tense';
  if (VACATION_WEEKS.includes(settledWeek)) return 'neutral';

  // 层1：数值趋势（40%）
  let numericScore = 0;
  if (calculateStateFields) {
    const fields = calculateStateFields(state);
    const lastFields = state.lastWeekFields || {};

    if (fields.cohesion > (lastFields.cohesion || 50) + 10) numericScore += 0.5;
    if (fields.cohesion < (lastFields.cohesion || 50) - 10) numericScore -= 0.5;
    if (fields.classGrades > (lastFields.classGrades || 65) + 5) numericScore += 0.5;
    if (fields.classGrades < (lastFields.classGrades || 65) - 5) numericScore -= 0.5;
    if (fields.avgMentalHealth < 30) numericScore -= 1;
    if (fields.avgMentalHealth > 70) numericScore += 0.5;
  }

  // 层2：已排事件情绪（40%）
  let eventEmotionScore = 0;
  if (pactRequestEvents[settledWeek] && !state.eventHistory.includes(pactRequestEvents[settledWeek].id)) {
    eventEmotionScore += 0.5;
  }
  const chainCount = Object.values(chainTriggerEvents).filter(
    (t) => t.triggerWeek === settledWeek && !state.eventHistory.includes(t.id)
  ).length;
  eventEmotionScore += chainCount * 0.3;
  const aftermathCount = (state.pendingAftermaths || []).filter((am) => am.triggerWeek === settledWeek).length;
  eventEmotionScore += aftermathCount * 0.2;

  // 层3：随机扰动（20%）
  const randomPerturbation = (Math.random() - 0.5) * 1;

  const totalScore = numericScore * 0.4 + eventEmotionScore * 0.4 + randomPerturbation * 0.2;

  if (totalScore > 0.6) return 'positive';
  if (totalScore < -0.4) return 'negative';
  if (totalScore < -0.1 && scheduledTopics.length >= 2) return 'tense';
  return 'neutral';
}

function calculateBudget(settledWeek, scheduledTopics) {
  let budget = 2;
  const scheduledCount = scheduledTopics.length;
  if (scheduledCount >= 3) budget = 0;
  else if (scheduledCount >= 2) budget = 1;
  if (EXAM_WEEKS.includes(settledWeek)) budget = Math.min(budget, settledWeek === 40 ? 0 : 1);
  if (VACATION_WEEKS.includes(settledWeek)) budget = 0;
  if (settledWeek === 40) budget = 0;
  return Math.max(0, budget);
}

function selectRandomEvents(state, settledWeek, scheduledTopics, mood, budget, shouldTriggerEmergency) {
  const result = { seasonalPick: null, officePick: null, negativePick: null, emergencyPick: null };
  if (budget <= 0) return result;

  const usedTopics = new Set(scheduledTopics);
  let remaining = budget;
  const students = GameData.students || state.students || [];

  // 4a. 季节事件
  if (remaining > 0) {
    const pool = getSeasonalCandidates(state, settledWeek);
    const picked = pickWithConstraints(state, pool, usedTopics, mood, students);
    if (picked) {
      result.seasonalPick = picked;
      (picked.topics || []).forEach((t) => usedTopics.add(t));
      remaining--;
    }
  }

  // 4b. 办公事件
  if (remaining > 0) {
    const pool = GameData.officeEvents || [];
    const picked = pickWithConstraints(state, pool, usedTopics, mood, students);
    if (picked) {
      result.officePick = picked;
      (picked.topics || []).forEach((t) => usedTopics.add(t));
      remaining--;
    }
  }

  // 4c. 负面事件池
  if (remaining > 0 && (state.daysSinceDiscipline || 0) >= 5 && (state.cohesion || 50) < 60) {
    const negPool = _buildEventPool(GameData.negativeEvents || []);
    const negCandidates = [];
    ALL_ACTION_IDS.forEach((aid) => {
      (negPool[aid] || []).forEach((e) => {
        if (!negCandidates.some((x) => x.id === e.id)) negCandidates.push(e);
      });
    });
    const picked = pickWithConstraints(state, negCandidates, usedTopics, mood, students);
    if (picked) {
      result.negativePick = picked;
      (picked.topics || []).forEach((t) => usedTopics.add(t));
      remaining--;
    }
  }

  // 4d. 突发事件（不做topic去重——概率+冷却已足够限制频率，topic去重会过度过滤）
  if (remaining >= 0 && shouldTriggerEmergency) {
    try {
      const decision = shouldTriggerEmergency(state, settledWeek);
      if (decision) {
        // 合并普通突发事件 + 惩罚事件
        const pool = [
          ...(GameData.emergencyEvents || []),
          ...(GameData.punishEvents || []),
        ];
        const lastAction = state.lastWeekAction || null;
        // 突发事件只过滤：历史、条件、门控、requiredAction
        const candidates = pool.filter((e) => {
          if (state.eventHistory.includes(e.id)) return false;
          if (e.condition && !e.condition(state)) return false;
          if (e.requiredAction && (!lastAction || !e.requiredAction.includes(lastAction))) return false;
          try {
            const gate = gateWeekEvent(e, state.mainStudents);
            if (!gate.allowed) return false;
          } catch {
            // gateWeekEvent 不可用时不阻止
          }
          return true;
        });
        if (candidates.length > 0) {
          const picked = candidates[Math.floor(Math.random() * candidates.length)];
          result.emergencyPick = _resolveRandomStudents(picked, students);
        }
      }
    } catch (e) {
      // 突发事件判定失败不影响其他事件
    }
  }

  return result;
}

function getSeasonalCandidates(state, settledWeek) {
  const week = settledWeek;
  let season;
  if (week <= 12) season = 'autumn';
  else if (week <= 22) season = 'winter';
  else if (week <= 34) season = 'spring';
  else season = 'summer';

  return (GameData.seasonalEvents || []).filter((e) => e.season === season);
}

function pickWithConstraints(state, pool, usedTopics, mood, students) {
  const candidates = (pool || []).filter((e) => {
    if (state.eventHistory.includes(e.id)) return false;
    if (e.condition && !e.condition(state)) return false;
    // gateWeekEvent 门控
    try {
      const gate = gateWeekEvent(e, state.mainStudents);
      if (!gate.allowed) return false;
    } catch {
      // gateWeekEvent 不可用时不阻止
    }
    // topic 去重
    const eventTopics = e.topics || [];
    if (eventTopics.some((t) => usedTopics.has(t))) return false;
    return true;
  });

  if (candidates.length === 0) return null;

  // mood 兼容优先（软约束）
  const moodCompatible = candidates.filter((e) => isMoodCompatible(e.moodHint || 'neutral', mood));
  const finalPool = moodCompatible.length > 0 ? moodCompatible : candidates;

  const picked = finalPool[Math.floor(Math.random() * finalPool.length)];
  return _resolveRandomStudents(picked, students);
}

export { isFragmentMoodCompatible };
