// 游戏状态管理
import GameData from '../data/gameData.js';
import TalkData from '../data/talkData.js';
import UnlockSystem from './unlockSystem.js';
import {
  pactRequestEvents,
  createPact,
  checkPactsAfterExam,
  applyPactChoiceEffect,
  getOngoingPactEffects,
} from '../data/pactSystem.js';
import {
  chainTriggerEvents,
  chainFollowupEvents,
  createChainState,
  checkChainEvents,
  applyChainChoice,
} from '../data/chainEvents.js';
import { wirePickAtNewGame } from './pickAtNewGame.js';
import {
  isBgStudent,
  getBgStudent,
  getBgOpening,
  getBgTopics,
  getBgResponse,
  getBgClosing,
  getBgCallDialog,
} from './bgInteraction.js';
import { gateWeekEvent, resolveRoleAnchors } from './chainGate.js';
import { directWeek, isFragmentMoodCompatible } from './weekDirector.js';
import { discoveryChainEvents } from '../data/discoveryEvents.js';
import bgStudentsData from '../data/backgroundStudents.js';
import { planMilestone, evaluateMilestone } from './milestones.js';
import { buildBondRipple, rippleNarration } from './relationRipple.js';

// 唯一ID生成器，避免同一毫秒内 Date.now() 重复导致 React key 冲突
let _idCounter = 0;
function _uid(prefix) {
  return `${prefix}_${Date.now()}_${++_idCounter}`;
}

// ── 数据结构优化工具 ──
// eventHistory 转 Set（O(1) 查找，替代 Array.includes 的 O(n)）
function _evtSet(state) {
  return new Set(state.eventHistory || []);
}

// 学生 id → 学生对象的 Map（O(1) 查找，替代 Array.find 的 O(n)）
function _studentMap(state) {
  const m = new Map();
  (state.students || []).forEach((s) => m.set(s.id, s));
  return m;
}

// storyLog 最大条目数，超出后保留最新的条目，防止长时间游戏卡顿
const MAX_STORY_LOG = 300;

function _applyDeepTalkEffect(state, studentId, effect) {
  let ns = state;
  if (!effect) return ns;
  if (effect.trust) {
    const tm = { ...(ns.trustMap || {}) };
    Object.keys(effect.trust).forEach((sid) => {
      const id = parseInt(sid);
      const maxTrust = getTrustMax(id);
      tm[id] = Math.max(0, Math.min(maxTrust, (tm[id] || 0) + effect.trust[sid]));
    });
    ns = { ...ns, trustMap: tm };
  }
  if (effect.studentMental !== undefined) {
    ns = {
      ...ns,
      students: ns.students.map((s) =>
        s.id !== studentId
          ? s
          : {
              ...s,
              stats: { ...s.stats, mental: Math.max(0, Math.min(100, s.stats.mental + effect.studentMental)) },
            }
      ),
    };
  }
  if (effect.classGrades !== undefined) {
    ns = { ...ns, classGrades: Math.max(0, Math.min(100, (ns.classGrades || 65) + effect.classGrades)) };
  }
  return ns;
}
function _trimLog(log) {
  if (log.length > MAX_STORY_LOG) {
    return log.slice(log.length - MAX_STORY_LOG);
  }
  return log;
}

// 获取学生信任上限（不同性格上限不同）
function getTrustMax(studentId) {
  const student = GameData.students.find((s) => s.id === studentId);
  return student?.trustMax || 100;
}

// 预计算：每个操作对应的事件池
// 通用事件（无 requiredAction）会出现在所有操作的池中
// 有 requiredAction 的事件只出现在指定操作的池中
// 分别构建普通事件池和负面事件池，触发逻辑独立
const ALL_ACTION_IDS = ['correct_homework', 'talk_student', 'observe', 'call_parent', 'class_meeting'];

function _buildEventPool(eventList) {
  const pool = {};
  for (const aid of ALL_ACTION_IDS) pool[aid] = [];
  for (const evt of eventList) {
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
const _randomEventPool = _buildEventPool(GameData.randomEvents || []);
const _negativeEventPool = _buildEventPool(GameData.negativeEvents || []);

// 早读/晚自习专属事件池（独立于常规操作后事件池）
// 在 observeClass 中 20% 概率 roll，先于常规 10% 事件判定
const _earlyReadEventPool = (GameData.earlyReadEvents || []).filter((e) => true);
const _eveningStudyEventPool = (GameData.eveningStudyEvents || []).filter((e) => true);

// 季节事件池 & 办公室访客事件池（advanceWeek 中触发）
const _seasonalEventPool = GameData.seasonalEvents || [];
const _officeEventPool = GameData.officeEvents || [];

// 从早读/晚自习专属池中随机选一个可用事件
function _pickTimeSlotEvent(state, pool) {
  const history = _evtSet(state);
  const available = pool.filter((e) => !history.has(e.id) && (!e.condition || e.condition(state)));
  if (available.length === 0) return null;
  return _resolveRandomStudents(available[Math.floor(Math.random() * available.length)]);
}

// 解析 randomStudent / randomTwoStudents 标记，返回带具体 involvedStudents 的事件副本
function _resolveRandomStudents(event) {
  if (event.randomTwoStudents && GameData.students && GameData.students.length >= 2) {
    const shuffled = [...GameData.students].sort(() => Math.random() - 0.5);
    const s1 = shuffled[0].id;
    let s2 = shuffled[1].id;
    if (s2 === s1) s2 = shuffled[2]?.id || s1;
    return { ...event, involvedStudents: [s1, s2] };
  }
  if (event.randomStudent && GameData.students && GameData.students.length > 0) {
    const sid = GameData.students[Math.floor(Math.random() * GameData.students.length)].id;
    return { ...event, involvedStudents: [sid] };
  }
  return event;
}

// 解析事件中的 {{role:xx}} 角色锚占位符，替换为学生姓名
// 同时处理双锚去重（两个锚不解析到同一学生）和兜底（锚未命中时从主要学生中补）
function _resolveEventAnchors(event, state) {
  if (!event || typeof event.description !== 'string') return event;
  if (!event.description.includes('{{role:')) return event;

  const mainIds = state.mainStudents || [];
  if (mainIds.length === 0) return event;

  // 收集文本中所有 role 锚名（保持出现顺序）
  const anchorNames = [];
  const anchorSet = new Set();
  const collectFrom = (text) => {
    if (!text || typeof text !== 'string') return;
    const re = /\{\{role:([^}]+)\}\}/g;
    let m;
    while ((m = re.exec(text)) !== null) {
      if (!anchorSet.has(m[1])) {
        anchorSet.add(m[1]);
        anchorNames.push(m[1]);
      }
    }
  };
  collectFrom(event.description);
  (event.choices || []).forEach((c) => {
    collectFrom(c.text);
    collectFrom(c.result);
  });

  // 逐个锚分配学生，去重
  const roleAnchors = state.roleAnchors || {};
  const assigned = new Set();
  const anchorToStudent = {};

  for (const name of anchorNames) {
    let sid = roleAnchors[name];
    // 首选：roleAnchors 映射且未被占用
    if (sid && mainIds.includes(sid) && !assigned.has(sid)) {
      anchorToStudent[name] = sid;
      assigned.add(sid);
      continue;
    }
    // 兜底：从主要学生中挑一个未分配的
    const available = mainIds.filter((id) => !assigned.has(id));
    if (available.length > 0) {
      // 优先选和锚 pivot 匹配的，否则随机
      const picked = available[Math.floor(Math.random() * available.length)];
      anchorToStudent[name] = picked;
      assigned.add(picked);
    } else if (sid) {
      // 所有主要学生都已分配，允许重复（极端情况）
      anchorToStudent[name] = sid;
    }
  }

  // 构建 studentsMap
  const studentsMap = {};
  (state.students || []).forEach((s) => { studentsMap[s.id] = s; });

  // 替换文本
  const resolveText = (text) => resolveRoleAnchors(text, anchorToStudent, studentsMap);
  const resolved = {
    ...event,
    description: resolveText(event.description),
    choices: (event.choices || []).map((c) => ({
      ...c,
      text: resolveText(c.text),
      result: resolveText(c.result),
    })),
    involvedStudents: [...assigned],
  };

  return resolved;
}

// 从季节事件池中按当前周所属季节筛选并随机选一个
function _pickSeasonalEvent(state) {
  const week = state.weekIndex || 1;
  // 季节划分：秋 1-12 / 冬 13-22 / 春 23-34 / 夏 35-40
  let season;
  if (week <= 12) season = 'autumn';
  else if (week <= 22) season = 'winter';
  else if (week <= 34) season = 'spring';
  else season = 'summer';

  const history = _evtSet(state);
  const available = _seasonalEventPool.filter((e) => {
    if (e.season !== season) return false;
    if (history.has(e.id)) return false;
    if (e.condition && !e.condition(state)) return false;
    return true;
  });
  if (available.length === 0) return null;
  const picked = available[Math.floor(Math.random() * available.length)];
  return _resolveRandomStudents(picked);
}

// 从办公室访客事件池中按条件化权重选一个
function _pickOfficeEvent(state) {
  // 三类访客 + 条件化概率
  const types = [
    { type: 'teacher_visit', weight: 5 },
    { type: 'leader_talk', weight: 3 },
    { type: 'parent_visit', weight: 4 },
  ];
  // 条件加成：上周班级成绩下降 → leader_talk 概率提升
  const lastWeek = state.lastWeekFields || {};
  if (lastWeek.classGrades !== undefined && state.classGrades < lastWeek.classGrades) {
    types[1].weight = 8;
  }
  // 条件加成：纪律冷却较短 → leader_talk 概率提升
  if ((state.daysSinceDiscipline || 0) < 3) {
    types[1].weight = Math.max(types[1].weight, 6);
  }
  // 条件加成：某学生 mental 持续低 → parent_visit 概率提升
  const hasLowMentalStudent = (state.students || []).some((st) => (st.stats?.mental || 0) < 40);
  if (hasLowMentalStudent) {
    types[2].weight = 7;
  }
  // 条件加成：上周联系过家长 → parent_visit 回访
  if (state.lastWeekHadCallParent) {
    types[2].weight = Math.max(types[2].weight, 6);
  }

  // 归一化权重，按类型分组筛选可用事件
  const totalWeight = types.reduce((sum, t) => sum + t.weight, 0);
  let roll = Math.random() * totalWeight;
  let selectedType = types[0].type;
  for (const t of types) {
    roll -= t.weight;
    if (roll <= 0) {
      selectedType = t.type;
      break;
    }
  }

  // 从选中类型的可用事件中随机抽一个
  const history = _evtSet(state);
  const candidates = _officeEventPool.filter((e) => {
    if (e.type !== selectedType) return false;
    if (history.has(e.id)) return false;
    if (e.condition && !e.condition(state)) return false;
    return true;
  });
  // 如果选中类型没有可用事件，尝试其他类型
  if (candidates.length === 0) {
    const allAvailable = _officeEventPool.filter(
      (e) => !history.has(e.id) && (!e.condition || e.condition(state))
    );
    if (allAvailable.length === 0) return null;
    return _resolveRandomStudents(allAvailable[Math.floor(Math.random() * allAvailable.length)]);
  }
  return _resolveRandomStudents(candidates[Math.floor(Math.random() * candidates.length)]);
}

// 从指定操作的事件池中随机选一个可用事件
function _pickEvent(state, pool, actionId) {
  const candidates = pool[actionId] || [];
  const history = _evtSet(state);
  const available = candidates.filter(
    (e) => !history.has(e.id) && (!e.condition || e.condition(state))
  );
  if (available.length === 0) return null;
  return _resolveRandomStudents(available[Math.floor(Math.random() * available.length)]);
}

// 统一事件查找池：随机事件 + 紧急事件 + 链式触发/后续事件
// 用于谈心"追问"按 id 反查事件（标题 / involvedStudents），
// 使链式事件（如润喉糖 chain_throat_lozenge）与紧急事件也能被命中
function _getAllEvents() {
  return [
    ...(GameData.randomEvents || []),
    ...(GameData.emergencyEvents || []),
    ...Object.values(chainTriggerEvents || {}),
    ...Object.values(chainFollowupEvents || {}),
    ...Object.values(discoveryChainEvents || {}),
  ];
}

// 深度对话发现：effect.discoverSecret = { studentId, key }
// 写入 discoveredSecrets[studentId]（secretKey 数组，供 talkData.getAvailableTopics 注入深度话题）
function _applyDiscoverSecret(s, effect) {
  const disc = effect && effect.discoverSecret;
  if (!disc || !disc.key) return false;
  const sid = parseInt(disc.studentId, 10);
  if (isNaN(sid)) return false;
  const cur = { ...(s.discoveredSecrets || {}) };
  const arr = Array.isArray(cur[sid]) ? [...cur[sid]] : [];
  if (!arr.includes(disc.key)) arr.push(disc.key);
  cur[sid] = arr;
  s.discoveredSecrets = cur;
  return true;
}

// ============================================================
// 周制行动点版 - 核心辅助函数
// ============================================================

// 值域裁剪
function _clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

// 班级成绩增益软阻尼（数值R3）：82 分以下全额收益，越高收益越薄，趋近 100 时归零
function _dampCgGain(current, gain) {
  if (gain <= 0) return gain;
  const SOFT = 82;
  if (current <= SOFT) return gain;
  return gain * Math.max(0, (100 - current) / (100 - SOFT));
}

// 计算班级 6 个状态字段（周剧情生成的输入）
// 返回：{ cohesion, classGrades, avgMentalHealth, studyEnthusiasm, disciplineLevel, avgTrust, lastWeekGrades }
function _calculateStateFields(state) {
  const students = state.students || [];
  // 1. 班级平均心理健康（已有字段：cohesion, classGrades）
  const avgMentalHealth =
    students.length > 0 ? students.reduce((sum, s) => sum + (s.stats?.mental ?? 0), 0) / students.length : 60;

  // 2. 学习热情：成绩 + 心理 + 趋势加权
  const lastWeekGrades = state.lastWeekFields?.classGrades ?? state.classGrades;
  const gradeDelta = state.classGrades - lastWeekGrades;
  const trendBonus = gradeDelta >= 0 ? 15 : -10;
  const studyEnthusiasm = _clamp(state.classGrades * 0.4 + avgMentalHealth * 0.4 + trendBonus * 0.2, 0, 100);

  // 3. 纪律状况：obedience 均值 + daysSinceDiscipline
  const avgObedience =
    students.length > 0 ? students.reduce((sum, s) => sum + (s.stats?.obedience ?? 60), 0) / students.length : 60;
  const disciplinePenalty = _clamp((state.daysSinceDiscipline || 0) * 5, 0, 50);
  const disciplineLevel = _clamp(avgObedience * 0.6 + (100 - disciplinePenalty) * 0.4, 0, 100);

  // 4. 信任度均值
  const trustMap = state.trustMap || {};
  const trustValues = Object.values(trustMap);
  const avgTrust = trustValues.length > 0 ? trustValues.reduce((sum, v) => sum + (v || 0), 0) / trustValues.length : 20;

  return {
    cohesion: state.cohesion || 50,
    classGrades: state.classGrades || 65,
    avgMentalHealth: _clamp(avgMentalHealth, 0, 100),
    studyEnthusiasm,
    disciplineLevel,
    avgTrust,
    lastWeekGrades,
  };
}

// 字段 → 档位 ID 映射
function _fieldToTier(field, value) {
  if (field === 'disciplineLevel') {
    if (value < 26) return 'chaos';
    if (value < 51) return 'loose';
    if (value < 76) return 'orderly';
    return 'strict';
  }
  if (field === 'avgMentalHealth' || field === 'avgTrust') {
    if (value < 26) return field === 'avgMentalHealth' ? 'crisis' : 'distant';
    if (value < 46) return field === 'avgMentalHealth' ? 'low' : 'distant';
    if (value < 71) return field === 'avgMentalHealth' ? 'normal' : 'polite';
    if (value < 76) return field === 'avgMentalHealth' ? 'good' : 'trust';
    return field === 'avgMentalHealth' ? 'good' : 'deep';
  }
  // 5档：critical | low | mid | good | great
  if (value < 21) return 'critical';
  if (value < 41) return 'low';
  if (value < 61) return 'mid';
  if (value < 81) return 'good';
  return 'great';
}

// 字段优先级（用于同档位时排序）
const _FIELD_PRIORITY = [
  'avgMentalHealth',
  'cohesion',
  'studyEnthusiasm',
  'disciplineLevel',
  'classGrades',
  'avgTrust',
];

// 选 top 4 片段：极端值优先 + 变化方向优先 + 字段优先级
function _selectFragments(state, fields) {
  const fragments = GameData.storyFragments;
  const lastWeek = state.lastWeekFields;
  // 计算每个字段的"优先级分数"：档位越极端分数越高
  const candidates = [];
  for (const field of _FIELD_PRIORITY) {
    const value = fields[field] ?? 50;
    const tier = _fieldToTier(field, value);
    const pool = fragments[field]?.[tier];
    if (!pool || pool.length === 0) continue;
    // 基础分：5档字段中，离 50 越远分数越高（0→4, 100→4）
    const distanceScore = Math.abs(value - 50) / 12.5; // 0~4
    // 变化方向加分：与上周相比变化 >10 点
    let changeBonus = 0;
    if (lastWeek && lastWeek[field] !== undefined) {
      const delta = Math.abs(value - lastWeek[field]);
      if (delta > 10) changeBonus = 1.5;
      if (delta > 20) changeBonus = 3;
    }
    // 极端值（最高/最低档）额外加分
    const isExtreme =
      tier === 'critical' || tier === 'great' || tier === 'chaos' || tier === 'crisis' || tier === 'deep';
    const extremeBonus = isExtreme ? 2 : 0;
    const totalScore = distanceScore + changeBonus + extremeBonus;
    candidates.push({ field, tier, value, score: totalScore, pool });
  }
  // 按分数降序，取 top 4
  candidates.sort((a, b) => b.score - a.score);
  return candidates.slice(0, 4);
}

// 互斥规则：检测并处理矛盾的片段组合
function _resolveConflicts(selected) {
  if (selected.length < 2) return selected;
  const conflictPairs = [
    {
      check: (a, b) =>
        a.field === 'cohesion' &&
        a.tier === 'great' &&
        b.field === 'studyEnthusiasm' &&
        (b.tier === 'critical' || b.tier === 'low'),
      action: 'demote', // 优先级低的降级
    },
    {
      check: (a, b) =>
        a.field === 'disciplineLevel' &&
        a.tier === 'strict' &&
        b.field === 'cohesion' &&
        (b.tier === 'critical' || b.tier === 'low'),
      action: 'demoteDiscipline',
    },
  ];
  const result = [...selected];
  for (const pair of conflictPairs) {
    for (let i = 0; i < result.length; i++) {
      for (let j = i + 1; j < result.length; j++) {
        if (pair.check(result[i], result[j]) || pair.check(result[j], result[i])) {
          // 找到优先级低的，替换为 mid 档
          const lower =
            _FIELD_PRIORITY.indexOf(result[i].field) > _FIELD_PRIORITY.indexOf(result[j].field) ? result[i] : result[j];
          const midTier = _fieldToTier(lower.field, 50);
          const midPool = GameData.storyFragments[lower.field]?.[midTier];
          if (midPool) {
            const idx = result.indexOf(lower);
            result[idx] = { ...lower, tier: midTier, pool: midPool };
          }
        }
      }
    }
  }
  return result;
}

// 叙事顺序：纪律/氛围 → 学习 → 心理/信任
const _NARRATIVE_ORDER = [
  'disciplineLevel',
  'cohesion',
  'studyEnthusiasm',
  'classGrades',
  'avgMentalHealth',
  'avgTrust',
];
function _sortByNarrativeOrder(selected) {
  return [...selected].sort((a, b) => _NARRATIVE_ORDER.indexOf(a.field) - _NARRATIVE_ORDER.indexOf(b.field));
}

// 选桥梁片段：当两个矛盾字段同时入选时插入
function _pickBridgeFragment(selected) {
  if (!GameData.bridgeFragments) return null;
  for (const bridge of GameData.bridgeFragments) {
    const { matchFields, matchTiers } = bridge;
    const matched = matchFields.every((f, i) => {
      const sel = selected.find((s) => s.field === f);
      return sel && matchTiers[i].includes(sel.tier);
    });
    if (matched) return bridge;
  }
  return null;
}

// 周剧情生成主入口：返回 { story: 拼接好的文本, emergency: 突发事件或 null }
function _generateWeekStory(state, weekSchedule) {
  const fields = _calculateStateFields(state);
  let selected = _selectFragments(state, fields);
  selected = _resolveConflicts(selected);
  selected = _sortByNarrativeOrder(selected);

  const moodBias = weekSchedule?.fragmentMoodBias || 'neutral';

  // 每个字段随机抽一个片段，拼接（导演层：mood 过滤）
  const fragments = selected
    .map((sel) => {
      let pool = sel.pool;
      // mood 过滤（软约束）：极端档位不滤，确保真实性
      const isExtreme = ['critical', 'crisis', 'chaos', 'distant'].includes(sel.tier);
      if (moodBias !== 'neutral' && !isExtreme && pool.length > 1) {
        const compatible = pool.filter((f) => isFragmentMoodCompatible(f, moodBias));
        if (compatible.length > 0) pool = compatible;
      }
      const item = pool[Math.floor(Math.random() * pool.length)];
      return item;
    })
    .filter(Boolean);

  let story = fragments.map((f) => f.text).join('\n');

  // 桥梁片段
  const bridge = _pickBridgeFragment(selected);
  if (bridge) {
    story += '\n\n——' + bridge.text;
  }

  return {
    story,
    fields,
    selected,
  };
}

// 周叙事预警：根据班级状态收集 bad-ending 路上的缓冲提示文本
function _collectWeekWarnings(state, fields) {
  const warnings = [];
  const f = fields || _calculateStateFields(state);

  // 班级凝聚力过低
  if ((f.cohesion || 0) < 30) {
    warnings.push('班里气氛有些散，课间少了打闹声，走廊里三三两两各自走。凝聚力已经偏低，需要注意。');
  }
  // 班级平均心理健康过低
  if ((f.avgMentalHealth || 0) < 40) {
    warnings.push('几个学生的状态不太对劲，眼神发空，作业也潦草了许多。班级心理整体低迷，持续下去有风险。');
  }
  // 班级成绩过低
  if ((f.classGrades || 0) < 40) {
    warnings.push('这次周测的均分又掉了，基础题丢分严重。成绩持续下滑，该想办法了。');
  }
  // 平均信任度过低
  if ((f.avgTrust || 0) < 20) {
    warnings.push('找学生谈话时，他们总是敷衍几句就找借口离开。信任关系还没建立起来，需要多花心思。');
  }
  // 心力交瘁风险
  if (state.burnoutRisk) {
    warnings.push(
      '最近总觉得力不从心，批改作业时走神，找学生谈话也提不起精神。班级心理低迷已经持续数周，再不改善可能扛不住。'
    );
  }

  return warnings;
}

// 突发事件触发判定 + 事件选取
function _shouldTriggerEmergency(state, settledWeek) {
  const trig = GameData.emergencyTriggers;
  if (!trig) return null;

  // W1 强制触发
  if (trig.forceOnWeek1 && state.weekIndex === 1) {
    return { reason: 'week1', force: true };
  }
  // 寒假周/高考周不触发
  const vacationWeeks = [20, 21];
  const gaokaoWeek = 40;
  if (
    (trig.skipOnVacation && vacationWeeks.includes(settledWeek)) ||
    (trig.skipOnGaokao && settledWeek === gaokaoWeek)
  ) {
    return null;
  }

  // 冷却：近3周内触发过突发事件，不再触发（原2周）
  if ((state.weeksSinceLastEmergency || 99) < 3) {
    return null;
  }

  // 概率累加
  let chance = trig.baseChance;
  const fields = _calculateStateFields(state);
  if (fields.cohesion < 30) chance += trig.cohesionLow;
  if (fields.avgMentalHealth < 30) chance += trig.mentalHealthLow;
  const examPreWeeks = [3, 8, 13, 18, 25, 30, 35, 39];
  if (examPreWeeks.includes(settledWeek)) chance += trig.examPreWeek;

  // 连续无突发事件：从第3周起每周+2.5%，上限10%
  const dryWeeks = state.weeksSinceLastEmergency || 0;
  if (dryWeeks >= 3) {
    chance += Math.min(trig.weeksWithoutEventBonus * (dryWeeks - 2), 0.10);
  }

  // 当周有固定周事件（周叙事/链式/约定），降低概率避免内容堆叠
  const weekEvents = GameData.weekEvents || {};
  const chainTriggerWeeks = [3, 5]; // 链式事件触发周
  const pactTriggerWeeks = [2]; // 约定请求周
  if (
    trig.hasWeekEventPenalty &&
    (weekEvents[settledWeek] || chainTriggerWeeks.includes(settledWeek) || pactTriggerWeeks.includes(settledWeek))
  ) {
    chance -= trig.hasWeekEventPenalty;
  }

  chance = Math.max(0, chance);

  if (Math.random() < chance) {
    return { reason: 'probability', chance };
  }
  return null;
}

function _pickEmergencyEvent(state) {
  // 合并普通突发事件 + 惩罚事件
  const events = [
    ...(GameData.emergencyEvents || []),
    ...(GameData.punishEvents || []),
  ];
  // 过滤：未触发过 + 前置条件通过 + requiredAction 匹配
  const history = _evtSet(state);
  const lastAction = state.lastWeekAction || null;
  const available = events.filter((e) => {
    if (history.has(e.id)) return false;
    if (e.condition && !e.condition(state)) return false;
    if (e.requiredAction && (!lastAction || !e.requiredAction.includes(lastAction))) return false;
    return true;
  });
  if (available.length === 0) return null;
  const event = available[Math.floor(Math.random() * available.length)];
  // 先解析 randomStudent，再解析 role 锚
  let resolved = _resolveRandomStudents(event);
  resolved = _resolveEventAnchors(resolved, state);
  return resolved;
}

// 自动处理突发事件：根据班级状态选择选项，直接应用效果，返回叙事条目
// 用于日常小事（传纸条、初雪、走神等），不弹窗打断玩家
function _autoResolveEmergency(state, event) {
  let s = { ...state };

  // 根据班级状态决定选项：
  // - 正面事件 + 班级状态好（凝聚力≥50 且 心理≥45）→ 选项0（宽松/积极）
  // - 其他情况 → 选项1（中庸/稳妥）
  // - 永远不自动选选项2（严厉/负面）
  const fields = _calculateStateFields(s);
  let choiceIndex = 1;
  if (
    event.moodHint === 'positive' &&
    fields.cohesion >= 50 &&
    fields.avgMentalHealth >= 45
  ) {
    choiceIndex = 0;
  }
  // 负面日常事件（如上课睡觉）：班级纪律好时选0（温和提醒），否则选1
  if (event.moodHint === 'negative' && (s.daysSinceDiscipline || 0) >= 5) {
    choiceIndex = 0;
  }

  const choice = event.choices[choiceIndex] || event.choices[0];
  const effect = choice.effect || {};

  // 应用效果（与 handleEventChoice 同构，仅覆盖自动处理事件用到的字段）
  if (effect.cohesion) s.cohesion = _clamp(s.cohesion + effect.cohesion, 0, 100);
  if (effect.classGrades) s.classGrades = _clamp(s.classGrades + effect.classGrades, 0, 100);
  if (effect.mental) s.mental = _clamp(s.mental + effect.mental, 0, s.maxMental || 100);
  if (effect.energy) s.energy = _clamp(s.energy + effect.energy, 0, s.maxEnergy || 100);
  if (effect.management) s.management = Math.min(10, s.management + effect.management);

  // studentMental：只影响 involvedStudents，空数组=全班
  if (effect.studentMental) {
    const involvedIds = event.involvedStudents || [];
    const applyAll = involvedIds.length === 0;
    const involvedSet = new Set(involvedIds);
    s.students = s.students.map((st) => {
      if (!applyAll && !involvedSet.has(st.id)) return st;
      return { ...st, stats: { ...st.stats, mental: _clamp((st.stats.mental || 50) + effect.studentMental, 0, 100) } };
    });
  }

  // studentMentalMap：定向心态，只影响指定学生（个人线专用，避免全班心态漂移）
  if (effect.studentMentalMap) {
    const deltas = effect.studentMentalMap;
    s.students = s.students.map((st) => {
      const d = deltas[st.id];
      if (d === undefined) return st;
      return { ...st, stats: { ...st.stats, mental: _clamp((st.stats.mental || 50) + d, 0, 100) } };
    });
  }

  // studentObedience：服从度变化，作用于 involvedStudents，空数组=全班
  // （与 handleEventChoice 中的 studentObedience 语义一致）
  if (effect.studentObedience) {
    const involvedIds = event.involvedStudents || [];
    const applyAll = involvedIds.length === 0;
    const involvedSet = new Set(involvedIds);
    s.students = s.students.map((st) => {
      if (!applyAll && !involvedSet.has(st.id)) return st;
      return { ...st, stats: { ...st.stats, obedience: _clamp((st.stats.obedience || 50) + effect.studentObedience, 0, 100) } };
    });
  }

  // studentsApply：全班心理/成绩/服从变化
  if (effect.studentsApply) {
    s.students = s.students.map((st) => {
      const ns = { ...st.stats };
      if (effect.studentsApply.mental) ns.mental = _clamp((ns.mental || 50) + effect.studentsApply.mental, 0, 100);
      if (effect.studentsApply.grades) ns.grades = _clamp((ns.grades || 50) + effect.studentsApply.grades, 0, 100);
      if (effect.studentsApply.obedience) ns.obedience = _clamp((ns.obedience || 50) + effect.studentsApply.obedience, 0, 100);
      return { ...st, stats: ns };
    });
  }

  // trust / trustMap：特定学生信任度（上限按学生性格 getTrustMax，与 handleEventChoice 口径一致）
  if (effect.trust) {
    const tm = { ...s.trustMap };
    Object.keys(effect.trust).forEach((sid) => {
      const id = parseInt(sid);
      const maxTrust = getTrustMax(id);
      tm[id] = _clamp((tm[id] || 0) + effect.trust[sid], 0, maxTrust);
    });
    s.trustMap = tm;
  }
  if (effect.trustMap) {
    const tm = { ...s.trustMap };
    Object.keys(effect.trustMap).forEach((sid) => {
      const id = parseInt(sid);
      const maxTrust = getTrustMax(id);
      tm[id] = _clamp((tm[id] || 0) + effect.trustMap[sid], 0, maxTrust);
    });
    s.trustMap = tm;
  }

  // trustInvolved：信任度变化应用于所有 involvedStudents（上限按学生性格）
  if (effect.trustInvolved) {
    const involvedIds = event.involvedStudents || [];
    if (involvedIds.length > 0) {
      const tm = { ...s.trustMap };
      involvedIds.forEach((sid) => {
        const maxTrust = getTrustMax(sid);
        tm[sid] = _clamp((tm[sid] || 0) + effect.trustInvolved, 0, maxTrust);
      });
      s.trustMap = tm;
    }
  }

  // 经验值
  if (effect.teachingExp) {
    s.teachingExp = (s.teachingExp || 0) + effect.teachingExp;
    while (s.teachingExp >= 45) { s.teachingExp -= 45; s.teaching = Math.min(10, (s.teaching || 1) + 1); }
  }
  if (effect.insightExp) {
    s.insightExp = (s.insightExp || 0) + effect.insightExp;
    while (s.insightExp >= 45) { s.insightExp -= 45; s.insight = Math.min(10, (s.insight || 1) + 1); }
  }
  if (effect.managementExp) {
    s.managementExp = (s.managementExp || 0) + effect.managementExp;
    while (s.managementExp >= 45) { s.managementExp -= 45; s.management = Math.min(10, (s.management || 1) + 1); }
  }

  // 纪律冷却
  if (effect.daysSinceDiscipline !== undefined) {
    s.daysSinceDiscipline = effect.daysSinceDiscipline;
  }

  // 下周 AP 惩罚
  if (effect.apPenalty) {
    s.nextWeekApPenalty = (s.nextWeekApPenalty || 0) + effect.apPenalty;
  }

  // 深度对话发现：记录学生秘密（供谈心深度话题注入）
  if (effect.discoverSecret) {
    _applyDiscoverSecret(s, effect);
  }

  // 链式事件：创建/延续/结束（与 handleEventChoice 同构，防未来 autoResolve 事件使用）
  if (effect.setChain) {
    const newChain = createChainState(s, effect.setChain);
    s.chainStates = [...(s.chainStates || []), newChain];
  }
  if (effect.continueChain || effect.endChain) {
    s.chainStates = applyChainChoice(s, effect);
  }

  // 余波
  if (choice.aftermath) {
    const am = choice.aftermath;
    const triggerWeek = (s.weekIndex || 1) + (am.weeksLater || 2);
    const entry = {
      id: _uid('aftermath'),
      triggerWeek,
      sourceEvent: event.id,
      sourceChoice: choice.text,
    };
    if (am.text) entry.text = am.text;
    if (am.segs) entry.segs = am.segs;
    if (am.choice) entry.choice = am.choice;
    if (am.involvedStudents) entry.involvedStudents = am.involvedStudents;
    s.pendingAftermaths = [...(s.pendingAftermaths || []), entry];
  }

  // 涉及学生互动次数
  if (event.involvedStudents && event.involvedStudents.length > 0) {
    const ni = { ...s.studentInteractions };
    event.involvedStudents.forEach((sid) => { ni[sid] = (ni[sid] || 0) + 1; });
    s.studentInteractions = ni;
  }

  // 构建叙事条目（描述 → 你的选择 → 结果）
  const narrationItems = [
    { kind: 'story', id: _uid('auto_evt'), type: 'narrator', text: `【${event.title}】\n\n${event.description}` },
    { kind: 'story', id: _uid('auto_evt'), type: 'dialogue', speaker: '你', speakerType: 'self', text: choice.text },
    { kind: 'story', id: _uid('auto_evt'), type: 'narrator', text: choice.result || '' },
  ].filter((item) => item.text);

  return { state: s, narrationItems };
}

// AP 检查：当前操作是否可用
function _canAffordAction(state, action) {
  if (!action || !action.cost) return false;
  // 高考周（W40）禁用所有操作
  if (state.weekIndex === 40) return false;
  const cost = action.cost;
  // AP 检查
  if (cost.ap > 0 && (state.actionPoints || 0) < cost.ap) return false;
  // 周限制检查
  if (action.weeklyLimit) {
    if (action.id === 'class_meeting' && state.classMeetingThisWeek) return false;
  }
  // 寒假周限制：仅联系家长
  if ([20, 21].includes(state.weekIndex)) {
    if (action.id !== 'call_parent') return false;
  }
  return true;
}

// ============ 结局尾声演出（Kimi 剧情 moduleB） ============
// 每个主结局的尾声 segs，checkEnding 返回时挂到 ending.epilogue 上
const ENDING_EPILOGUES = {
  ending_elite: [
    { type: 'scene', text: '—— 学校礼堂 · 毕业典礼 ——' },
    {
      type: 'narrator',
      text: '毕业典礼在学校的礼堂举行。台上挂着横幅，校长在讲话，你在台下第三排坐着，手里攥着一份毕业名册。你的班今年考得很好——年级前十占了四个，一本上线率全校第一。校长讲话时点了你的名，你站起来朝台下点了点头，掌声响了几秒。',
    },
    {
      type: 'narrator',
      text: '典礼结束后，你在教学楼走廊遇到了林墨白。她手里拿着一张录取通知书——中文系。你有些意外，她看到了你的表情，低声说：「我想清楚了。」她顿了顿，「谢谢老师没有逼我学理科。」你想起那些你没收过她的小说草稿又悄悄还回去的日子。她鞠了一个躬，很短，很认真，然后转身走了。',
    },
    {
      type: 'narrator',
      text: '校门口，苏晚晴在等你。她手里拿着一束向日葵——不是家长送的那种，是她自己买的。「老师，」她说，「我考上了第一志愿。」她的声音很平静，但你看到她眼角有一滴泪。「这束花送给您。这一年……谢谢您。」你接过花，向日葵的花瓣蹭到了你的下巴，有点痒。',
    },
    {
      type: 'narrator',
      text: '多年以后，你在教师节收到了来自天南海北的明信片。有人读了研，有人出了国，有人回了小城当了老师。孙浩宇每年都发一条语音，内容永远是「老师节日快乐」加一段不着调的笑话。你把明信片贴在办公室的墙上，一年又一年，墙渐渐满了。',
    },
    {
      type: 'narrator',
      text: '你偶尔会想起那个九月的早晨，阳光穿过梧桐树，你站在校门口，深吸了一口气。那一年很长，但现在回头看，又好像很短。',
    },
  ],
  ending_warm: [
    { type: 'scene', text: '—— 教室 · 高考后第三天 ——' },
    {
      type: 'narrator',
      text: '高考结束第三天，你回教室收拾东西。推开门时愣了一下——黑板上画满了东西。有人画了倒计时牌从100写到1，有人画了你批作业的简笔画，旁边配了句话「班主任的生无可恋脸」。角落里有人写了一行小字：高三（7）班，在此一程。',
    },
    {
      type: 'narrator',
      text: '你的讲桌抽屉里塞着一张折了很多次的纸。打开来，是一张全班合影——不是毕业照那种正式的，是某天晚自习课间偷拍的。你在讲台上低头改卷子，下面的人各种姿势：孙浩宇在做鬼脸，苏晚晴在制止他，张昊天趴着睡觉但嘴角有一丝笑。你完全不记得这张照片是什么时候拍的。',
    },
    {
      type: 'narrator',
      text: '成绩不算顶尖，但每个人都有了去处。有人上了一本，有人去了二本，有人复读，有人走了专科。没有一个完美的结局，但每个人都在往前走。你在班级群里发了一条消息：「不管去了哪里，别忘了你们是高三（7）班的人。」下面跟了一串回复，有人发红包，有人发表情包，有人只回了两个字「不会」。你猜那是张昊天。',
    },
    {
      type: 'narrator',
      text: '你把那张合影夹在了备课本里。后来很多年，换了教室，换了年级，换了学校，那张照片一直跟着你。照片里的那些脸已经有些模糊了，但那个晚自习的灯光、粉笔灰的味道、远处隐约的读书声，记得很清楚。那一年不完美，但很暖。这大概就够了。',
    },
  ],
  ending_growth: [
    { type: 'scene', text: '—— 校门口 · 高考后 ——' },
    {
      type: 'narrator',
      text: '高考结束那天下午，你在校门口站了很久。学生三三两两地走，有人笑着挥手，有人低着头走，有人回头看了好几眼。你没有喊住任何人。',
    },
    {
      type: 'narrator',
      text: '周子轩是最后走的几个之一。他背着书包，手里拎着一个纸箱——里面是他的笔记本电脑和那半年来做游戏的所有草稿。走到校门口，他停下来，把箱子放在地上，转身看着你。「老师，」他说，「我决定复读了。」你看着他。他没有笑，也没有平时的刺。「不是因为我没考好，」他说，「是因为我想清楚了，我要考计算机。」他弯腰拎起箱子，「游戏我不会放弃，但我得先把路走通。」他转身走了，走了几步又回头：「demo我发你邮箱了，记得玩。」',
    },
    {
      type: 'narrator',
      text: '你后来听说，赵一鸣去了一所普通本科，但大一就开始跟着教授做课题。他在朋友圈发过一张实验室的照片，配文是「老师，我好像找到方法了」。你知道那个「老师」不是说你，但你还是点了个赞。',
    },
    {
      type: 'narrator',
      text: '何梦瑶考得不算好，但她没有再转学。她在出分那天给你发了一条消息：「老师，我决定留下来。」你回了一个「好」字。你知道对她来说，留下来本身就是一种胜利。',
    },
    {
      type: 'narrator',
      text: '不是所有人都考上了理想的学校，但每个人都比一年前更清楚自己是谁、要去哪里。这大概就是高三的意义——不在于分数，在于你终于开始认识自己。你靠在校门口的石柱上，看着最后几个背影消失在路口。夕阳把影子拉得很长。',
    },
  ],
  ending_burnout: [
    { type: 'scene', text: '—— 办公室 · 学期末 ——' },
    {
      type: 'narrator',
      text: '办公桌上堆着没改完的卷子、没交的总结报告、下学期的教学计划草稿。你坐在椅子里，盯着天花板发呆。桌上的茶凉了，你没动。窗外是六月的光，但你只觉得冷。',
    },
    {
      type: 'narrator',
      text: '这一年你太累了。你把所有的精力都给了这个班——每一份卷子都批到深夜，每一个学生的问题都想跟进，每一次班费、家长群、年级会、教研活动你都亲力亲为。你以为投入越多结果越好，但到头来，成绩没有质变，你的身体先垮了。嗓子长期沙哑，后背疼了三个月没去看，失眠到要靠褪黑素。',
    },
    {
      type: 'narrator',
      text: '更让你疲惫的是那些没做到的事。张昊天最后还是跟父亲爆发了一次冲突，你介入了但没能改变什么。刘诗雨在考前一个月状态崩了，你安慰了她但你自己的精神也快撑不住了。你帮了很多人，但你自己，没有人帮。',
    },
    {
      type: 'narrator',
      text: '学期结束那天，李主任在走廊碰到你，拍了拍你的肩：「辛苦了，这段时间大家都看在眼里。下学期……要不要歇一歇？」你张了张嘴，想说什么，最后只说了一个「嗯」。你回到办公室，在桌上趴了很久。窗外蝉鸣不止。你想起了李主任第一天说的那句话——「成绩很重要，但人更重要。」你没忘，只是忘了那个人也包括你自己。',
    },
  ],
  ending_growth_burnout: [
    { type: 'scene', text: '—— 教室 · 高考后第三天 ——' },
    { type: 'narrator', text: '高考结束第三天，你回教室收拾东西。教室已经被打扫过了，桌椅排得整整齐齐，黑板擦得干干净净——干净得什么都没留下。没有人来，也没有留言。你在讲台上站了一会儿，发现这一年的记忆里，竟然找不出几个具体的画面。' },
    { type: 'narrator', text: '不是没有过机会。有人上课睡觉的时候，有人在走廊发呆的时候，有人的成绩一路往下掉的时候——你都看见了。你总是想着明天再谈，下周再说。可班里那股气就是这样散掉的：早读的声音一天比一天小，课间的打闹慢慢没了，后来连吵架都少了。没有爆发，只有一点一点地凉下去。' },
    { type: 'narrator', text: '出分那天不算灾难。大部分人都有学上，分数不高不低，就像这个班一整年的样子。学生们是三三两两走的，没有告别，也没有人哭。有个学生在校门口看见你，犹豫了一下，最后只是点了点头。' },
    { type: 'narrator', text: '学期末的行政会上，主任照例念了一串数字，你的班在中间，不好不坏，没人多看一眼。散会后你一个人走回办公室，忽然觉得很累——不是身体累，是一种说不上来的空。你想，要是当初多管一次，哪怕就一次，会不会不一样。窗外的梧桐树沙沙地响。这个问题没有答案。' },
  ],
  ending_chaos: [
    { type: 'scene', text: '—— 教室 · 高考前一周 ——' },
    {
      type: 'narrator',
      text: '教室里弥漫着一种诡异的气氛。倒计时牌上的数字已经没有人在看了。后排的几个座位空着——有人请假不来了，有人来了也不听课。张昊天已经三天没出现了，你打了电话没人接。前排还有几个学生在低头做题，但他们的脸上不是专注，是恐惧——不是怕考不好，是怕这个班散了。',
    },
    {
      type: 'narrator',
      text: '这学期出了太多事。一次月考后的成绩公开引发了班里几组人的对立，有人在群里互相嘲讽。苏晚晴在班委工作中跟几个人起了冲突，她来找你说「我不想当班长了」，你没能处理好，她就真的不干了。纪律一天比一天差，你管了几次，没用。后来你也不太管了。',
    },
    {
      type: 'narrator',
      text: '高考那天，你的班有两个人缺考。一个是张昊天，一个是何梦瑶。你站在校门口，看着那些还愿意来考试的学生走进去，心里说不出什么滋味。孙浩宇经过你身边时停了一下，想说什么，最后只说了句「老师再见」。',
    },
    {
      type: 'narrator',
      text: '成绩出来后，你班的平均分是年级倒数第三。校长找你谈了话，没有批评，但那比批评更难受。你回到办公室，看着墙上那张开学时拍的全班合影——那时候所有人都还在。你盯着那些脸看了很久，想不起来是从哪一天开始，事情就滑向了不可控的方向。也许一开始就有什么你没注意到。也许你注意到了，但选择了忽略。窗外的梧桐树又绿了。你把合影从墙上取下来，放进了抽屉最里面。',
    },
  ],
  ending_elite_burnout: [
    { type: 'scene', text: '—— 医院病房 · 高考后第二天 ——' },
    {
      type: 'narrator',
      text: '高考结束的第二天，你在病房里醒来。窗帘拉着，床头柜上摆着一束没署名的向日葵。手机压在枕头底下，震动了一夜——家长群里刷了几百条消息，全是感谢和录取喜讯。你一条一条往上翻，翻到凌晨那条：「老师，我考上XX了！」后面跟着一排烟花表情。你放下手机，盯着天花板。',
    },
    {
      type: 'narrator',
      text: '护士进来量体温，说你血压还是偏高，叮嘱多躺几天。你点头，问她今天几号。她说出日子——正好是毕业典礼那天。礼堂里这会儿应该在放校歌。你闭上眼，听见走廊尽头有人推着餐车经过，轮子碾过地面，咕噜咕噜的。',
    },
    {
      type: 'narrator',
      text: '下午，苏晚晴发来一条消息，没头没尾：「老师，我们拍了张合影，回头给您看。」配图是礼堂门口，一群人挤在一起，中间空着一个位置——那是留给你的。你看了很久，把手机扣在胸口，没有回。',
    },
    {
      type: 'narrator',
      text: '住院第五天，你终于能下床走动。窗外的操场上有学生在打球，笑声隔着玻璃传进来，闷闷的。你把那束向日葵插进床头的水杯里，花瓣有些蔫了。护士说可以换个花瓶，你说不用，就这样。',
    },
  ],
  ending_warm_burnout: [
    { type: 'scene', text: '—— 空教室 · 毕业晚会的第二天 ——' },
    {
      type: 'narrator',
      text: '毕业晚会散场后，教室空了。黑板上还留着昨晚的涂鸦——有人画了你的简笔画，旁边写着「班主任辛苦了」。粉笔灰落在讲台上，没人擦。你在讲台边站了一会儿，忽然觉得腿有点软，扶着桌子坐下来。',
    },
    {
      type: 'narrator',
      text: '学生们的消息陆续发来：「老师到家了」「老师早点睡」「老师你昨晚脸色不太好」。你一条条看完，回了句「都早点休息」，然后靠在椅背上。教室里很安静，安静得能听见自己心跳。你想起昨晚他们抱着你哭的样子——那是真的舍不得，你知道。',
    },
    {
      type: 'narrator',
      text: '第二天，你请了长假。李主任在电话里说「好好休息，班里有我们」，语气放得很轻。你挂了电话，把手机调成静音，在出租屋里睡了一天一夜。醒来时窗外是傍晚，橙红色的光铺满地板。',
    },
    {
      type: 'narrator',
      text: '半个月后，你收到一张明信片。是全班凑钱印的，正面是那张晚自习偷拍的合影，背面挤满了字——有人写「老师多喝热水」，有人写「别改卷子改到半夜了」，孙浩宇的字最大，写着「老师，我们想你了」。你把明信片贴在冰箱上，看了很久。',
    },
  ],
  ending_chaos_burnout: [
    { type: 'scene', text: '—— 医院病房 · 学期末 ——' },
    {
      type: 'narrator',
      text: '你躺在医院的病床上，盯着天花板。窗帘拉了一半，外面的光照进来，在地板上投下一道斜影。手机放在床头柜上，屏幕亮着——是家长群，没人说话。这条线静悄悄的，静得反常。',
    },
    {
      type: 'narrator',
      text: '护士进来换药，随口问了句「老师教什么的」。你说数学。她说「哦，数学好，我孩子数学就不好」。你笑了笑，没接话。她把帘子拉上，脚步声走远了。',
    },
    {
      type: 'narrator',
      text: '有人敲门。你以为是护士，进来的却是李主任。他拎着一袋水果放在床头，说「班里的事你别操心了，有我在」。你点头。他坐了一会儿，说了句「这一年，辛苦你了」，然后走了。水果袋子里是橘子，你剥了一个，酸得皱眉头。',
    },
    {
      type: 'narrator',
      text: '出院那天，你回学校收拾东西。办公室的钥匙还挂在钥匙串上，你站在门口，没有进去。走廊那头传来上课铃声，熟悉得让你站了很久。后来你把钥匙放在窗台上，转身走了。身后没有人喊你。',
    },
  ],
};

// ============ 高考后收尾事件（Kimi 剧情 moduleB） ============
// 高考最后一科结束后、结局判定前播放的交互收尾
const AFTER_GAOKAO_EVENT = {
  id: 'evt_after_exam_waiting',
  title: '考后的傍晚',
  segs: [
    { type: 'scene', text: '—— 校园 · 高考最后一科结束 ——' },
    {
      type: 'narrator',
      text: '最后一科交卷铃响的时候，你正坐在办公室里，手里拿着一杯凉透了的茶。你听到远处教学楼传来的欢呼声——不是整齐的那种，是零零散散的、被压抑了太久之后释放出来的喊叫声。',
    },
    {
      type: 'narrator',
      text: '学生们陆续从考场出来。有人在走廊上把草稿纸撕成碎片往天上扔，有人三三两两勾着肩膀往外走，有人在打电话，声音又哭又笑。你走到教学楼下面，看到孙浩宇坐在花坛边上，手机举在面前，眼泪鼻涕糊了一脸，嘴里说着「妈我考完了」。黄诗琪站在旁边递纸巾，自己也在吸鼻子。',
    },
    {
      type: 'narrator',
      text: '你看到了周子轩——他靠在走廊柱子上，耳机塞着，面无表情地刷手机。看到你时，他摘下一只耳机，嘴角动了一下：「老师，游戏demo我今晚发你。」说完又戴上了。你没拦他。',
    },
    {
      type: 'narrator',
      text: '天色暗下来了，校园里的人越来越少。出分还要等两周。这两周，是最难熬的——考完了，但一切还没结束。',
    },
  ],
  choice: {
    prompt: '考完了，出分还有两周。这段时间你怎么安排？',
    options: [
      {
        text: '建个群，让他们随时找你聊，但不主动催',
        result:
          '你在班级群里说了一句「考完了就好好休息，有事随时找我」，没有组织任何活动。群里安静了两天，然后开始有人发表情包、晒吃的、约出去玩。你没管，也没删。让他们松一口气吧。偶尔有人在群里问「老师你觉得我能上XX线吗」，你只回「等分出来再说，先别想」。',
        effect: { cohesion: 2, studentMental: 3 },
      },
      {
        text: '组织一次班级聚餐，正式告别',
        result:
          '你约了全班在出分前吃了一顿饭。不是大饭店，就是学校对面的小馆子，拼了几张桌子。孙浩宇喝了半瓶可乐就开始哭，说舍不得大家。张昊天全程没怎么说话，但走的时候跟你碰了个杯——用可乐。苏晚晴最后站起来说了一句「谢谢老师」，声音很稳，但你注意到她的手在抖。这顿饭吃了三个小时，散场时天都黑了。',
        effect: { cohesion: 5, mental: 3 },
      },
      {
        text: '什么都不安排，把时间留给他们自己',
        result:
          '你没有组织任何活动。你猜他们有自己的告别方式——不需要老师参与的那种。后来的确如此：有人在教室的黑板上写了每个人的名字，有人在操场上拍了合影，有人在晚自习的座位下藏了纸条。你只是在出分前一天，一个人去教室坐了一会儿。桌上的书都清走了，干干净净的，像从来没有人坐过。',
        effect: { mental: 3 },
      },
    ],
  },
};

export default {
  // 初始状态
  // opts.skipNewGameHooks: true 时跳过开局钩子（wirePickAtNewGame）。
  // 仅限 loadGame 字段兜底使用——读档不应触发"新开局"副作用
  // （跨局 totalGames+1、lastPlayedMap 覆盖、重抽一套无关的主要学生）
  getInitialState(opts = {}) {
    const state = {
      // 时间系统（周制行动点版）
      weekIndex: 1, // 当前周次（1-40）
      month: 9, // 当前月份（叙事用）
      day: 1, // 当前日期（叙事用，每月1日重置）
      weekday: 1, // 1-7 对应周一到周日
      timeSlotIndex: 0, // 保留兼容（周制下无实际意义）
      absoluteDay: 1, // 绝对天数（考试调度用），从1开始

      // 班主任信息（开场可自定义姓名/任教学科；classCategory 随学科 li/wen 联动）
      playerName: '叶无忧',
      playerSubject: 'math',
      classCategory: 'li', // li=物化生组合 / wen=政史地组合

      // 班主任资源（mental/energy 保留作内部计算，前端只显示 AP）
      mental: 100,
      maxMental: 100,
      energy: 100,
      maxEnergy: 100,

      // ====== 行动点（AP）系统 - 周制行动点版核心 ======
      actionPoints: 14, // 当前剩余 AP
      maxActionPoints: 14, // 本周 AP 上限
      burnoutWeeks: 0, // 班级心理低迷累计周数
      teacherLowMentalWeeks: 0, // 老师精神低迷累计周数（<30）
      burnoutRisk: false, // 是否触发心力交瘁结局（低迷累计 ≥3 周）
      nextWeekApPenalty: 0, // 下周 AP 扣减（burnout 硬扛等惩罚）

      // 班主任能力
      teaching: 1, // 教学能力
      insight: 1, // 心理洞察
      management: 1, // 管理能力

      // 班级
      cohesion: 50, // 班级凝聚力
      classGrades: 65, // 班级平均成绩
      daysSinceDiscipline: 0, // 距离上次"管纪律"（观察/班会）的周数
      disciplineWarning: false, // 是否已经警告过纪律问题
      hundredDaysOathDone: false, // 百日誓师是否已触发
      lastClassDone: false, // 最后一课是否已触发
      recentTeachCount: 0, // 近期上课次数（周制下逐步弱化）

      // 学生数据（深拷贝）
      students: JSON.parse(JSON.stringify(GameData.students)),

      // 学生好感度（每个学生对班主任的信任度）
      trustMap: {
        1: 20,
        2: 20,
        3: 35,
        4: 15,
        5: 20,
        6: 20,
        7: 15,
        8: 20,
        9: 30,
        10: 10,
        11: 10,
        12: 25,
      },

      // 与每个学生的互动次数（影响信息解锁等级）
      studentInteractions: {
        1: 0,
        2: 0,
        3: 0,
        4: 0,
        5: 0,
        6: 0,
        7: 0,
        8: 0,
        9: 0,
        10: 0,
        11: 0,
        12: 0,
      },

      // 观察结果（用于显示观察到了什么）
      observeResults: null,

      // 谈心状态
      talkState: null, // null 或 { studentId, step, opening, currentTopic, response, closing, effect }

      // 联系家长状态
      callParentState: null, // null 或 { step: 'select' | 'call', studentId: null, dialog: [], effect: null }

      // 游戏进度
      phase: 'opening', // opening | playing | event | exam | talk | call_parent | ending
      openingIndex: 0,
      storyLog: [], // 已显示的剧情
      currentChoices: null,

      // 事件
      currentEvent: null,
      eventHistory: [],
      eventHistoryDays: [], // 每个事件发生时的 day 值，与 eventHistory 一一对应
      eventHistoryStudents: [], // 每个事件实例的 involvedStudents（用于 randomStudent 事件回溯）

      // 考试
      examCount: 0,

      // 结局
      ending: null,

      // 资源耗尽提示标记（避免重复弹出提示）
      lowMentalWarned: false,
      lowEnergyWarned: false,

      // 教学进度：每个学科已讲授到第几个课题（按进度线顺序）
      teachingProgress: {},
      // 近期教学记录：最近一次授课的课题信息，供测验/作业联动
      // { topic, subject, subjectName, day, timeSlotName }
      recentTeaching: null,
      // 最近一次考试的日期，供班会等联动
      lastExamDay: null,

      // 考试历史记录：每次月考的完整成绩数据
      // [{ examIndex, examName, day, results: [{ id, name, scores:{...}, total, classRank, gradeRank }], stats: {...} }]
      examHistory: [],

      // 属性经验值累积（每累积5点经验升1级属性）
      teachingExp: 0,
      insightExp: 0,
      managementExp: 0,

      // 已完成打字动画的剧情条目ID列表（读档时跳过动画）
      displayedStoryIds: [],

      // ===== 激励演讲 Buff 系统 =====
      // 每个学生的活跃 buff：{ studentId: { themeKey, startDay, duration, tier, gradeBoostPerDay, comedownPenalty } }
      speechBuffs: {},
      // 每个学生的回落期：{ studentId: { penalty, startDay, resolved } }
      speechComedowns: {},
      // 本学期演讲次数（考试为分界，考试后重置）
      speechCountThisSemester: 0,
      // 上次演讲的 absoluteDay
      lastSpeechAbsoluteDay: null,

      // ===== 发展路径系统 =====
      // 每个学生的发展路径状态
      developmentPaths: (function () {
        var paths = {};
        for (var i = 1; i <= 12; i++) {
          paths[i] = {
            path: 'undecided',
            stage: 'exploring',
            pathTalkCount: 0,
            leaningPath: null,
            decidedDay: null,
            exploredPaths: [],
            lastPathTalkDay: null,
          };
        }
        return paths;
      })(),

      // 谈心历史记录（话题探索追踪）
      talkHistory: {},

      // ====== 周制行动点版 - 状态派生字段与历史 ======
      // 上周班级状态快照（用于周剧情生成的变化方向检测）
      // 字段：{ cohesion, classGrades, avgMentalHealth, studyEnthusiasm, disciplineLevel, avgTrust }
      lastWeekFields: null,
      // 上周是否触发了突发事件（用于冷却）
      lastWeekHadEmergency: false,
      // 连续多少周没有突发事件（用于递增概率）
      weeksSinceLastEmergency: 0,
      // 上周是否触发了季节事件 / 天气事件（防连续触发）
      lastWeekHadSeasonalEvent: false,
      lastWeekHadWeatherEvent: false,
      // 本周是否联系过家长（办公室访客事件条件用）
      calledParentThisWeek: false,
      lastWeekHadCallParent: false,
      // 本周是否已开过班会（每周限 1 次）
      classMeetingThisWeek: false,
      // 缓存的周剧情（已生成但未展示）
      pendingWeekStory: null,
      // 缓存的本周突发事件（已触发但未展示/选择）
      pendingEmergency: null,

      // ====== 周叙事队列系统 ======
      // 叙事队列（advanceWeek 生成，逐条推入 storyLog）
      weekNarration: null, // null 或 []（队列数组）
      weekNarrationIndex: 0, // 当前推到队列第几条
      weekChoices: null, // null 或 { type:'choice', text, options:[{text}] }（内联选项挂起）
      weekChoiceOptions: null, // null 或原始选项数组（含 effect/result，供 handleWeekChoice 取用）
      weekChoiceInvolvedStudents: null, // 周叙事选项关联的 involvedStudents（供 trustInvolved 使用）
      weekPendingEvent: false, // 叙事播完后是否有延后的突发事件
      weekPendingExam: false, // 叙事播完后是否有延后的考试

      // ====== 约定系统（Pact System） ======
      activePacts: [], // 活跃约定列表
      reviewingPactId: null, // 当前正在后续事件中处理的约定ID
      pendingPactEvent: null, // 考试后待触发的约定后续事件
      chainStates: [], // 链式持续交互事件状态
      pendingAftermaths: [], // 突发事件余波（几周后在周叙事中触发）
      // 已发现的秘密：{ studentId: [secretKey, ...] } 由链式/紧急事件的 discoverSecret 效果写入
      discoveredSecrets: {},
      // 深度对话中产生的全局 flag（影响后续链式事件）
      deepTalkFlags: {},
      // 已聊完的深度对话：{ studentId: [secretKey, ...] }
      completedDeepTalks: {},
    };
    // 开局钩子：只在真正开新局时执行（App/DevPanel 的 getInitialState() 默认调用），
    // loadGame 兜底走 skipNewGameHooks 分支，避免读档污染跨局历史
    if (!opts.skipNewGameHooks) {
      wirePickAtNewGame(state);
      state.milestoneHistory = [];
      state.milestone = planMilestone(state, 1);
    }
    return state;
  },

  // 获取玩家任教学科信息
  getPlayerSubjectInfo(state) {
    const subjectId = state.playerSubject || 'chinese';
    return GameData.subjects[subjectId] || GameData.subjects.chinese;
  },

  // ============================================================
  // 周制行动点版 - 核心方法
  // ============================================================

  // 周结算：每周结束时按 10 步流程执行
  // 返回处理后的状态

  // ============ 深度对话（多轮谈心） ============
  startDeepTalk(state, secretKey) {
    if (state.phase !== 'talk' || !state.talkState) return state;
    if (state.talkState.step !== 'topics') return state;

    const talk = TalkData.getDeepTalk
      ? TalkData.getDeepTalk(secretKey)
      : TalkData.deepTalks && TalkData.deepTalks[secretKey];
    if (!talk || !talk.dialog || !talk.dialog[0]) return state;

    const firstRound = talk.dialog[0];
    return {
      ...state,
      talkState: {
        ...state.talkState,
        step: 'deep_talk',
        currentTopic: 'deep_' + secretKey,
        deepTalk: {
          secretKey: secretKey,
          dialogIndex: 0,
          branchFlags: {},
          currentRound: firstRound,
          history: [],
          endNarrator: null,
        },
      },
    };
  },

  advanceDeepTalk(state, optionIndex) {
    if (state.phase !== 'talk' || !state.talkState) return state;
    if (state.talkState.step !== 'deep_talk') return state;

    const dt = state.talkState.deepTalk;
    if (!dt || !dt.currentRound) return state;
    const options = dt.currentRound.options || [];
    if (optionIndex < 0 || optionIndex >= options.length) return state;

    const chosen = options[optionIndex];
    let ns = { ...state };

    // 1. 应用本选项效果（trust / studentMental / classGrades，单次 ≤±5）
    ns = _applyDeepTalkEffect(ns, ns.talkState.studentId, chosen.effect);

    // 2. 记录分支 flag（影响后续轮次的 condition）
    const branchFlags = { ...dt.branchFlags };
    if (chosen.flag) branchFlags[chosen.flag] = true;

    // 3. 记录全局 flag（影响后续链式事件，如 promised_to_show）
    const deepTalkFlags = { ...(ns.deepTalkFlags || {}) };
    if (chosen.setFlag) {
      const sid = ns.talkState.studentId;
      const arr = Array.isArray(deepTalkFlags[sid]) ? [...deepTalkFlags[sid]] : [];
      if (!arr.includes(chosen.setFlag)) arr.push(chosen.setFlag);
      deepTalkFlags[sid] = arr;
    }

    // 4. 追加对话历史（学生台词 + 旁白 + 玩家选择）
    const student = ns.students.find((s) => s.id === ns.talkState.studentId);
    const sname = student ? student.name : '学生';
    const history = [
      ...dt.history,
      { type: 'student', text: dt.currentRound.student },
      ...(dt.currentRound.narrator ? [{ type: 'narrator', text: dt.currentRound.narrator }] : []),
      { type: 'self', speaker: '你', text: chosen.text },
    ];

    // 5. 判断是否结束（next === -1）
    if (chosen.next === -1) {
      return {
        ...ns,
        deepTalkFlags,
        talkState: {
          ...ns.talkState,
          step: 'deep_closing',
          deepTalk: {
            ...dt,
            branchFlags,
            history,
            endNarrator: chosen.endNarrator || '谈话结束了。',
          },
        },
      };
    }

    // 6. 跳到下一轮
    const talk = TalkData.deepTalks && TalkData.deepTalks[dt.secretKey];
    const nextRound = talk && talk.dialog[chosen.next];
    if (!nextRound) {
      // 兜底：目标轮次不存在则结束
      return {
        ...ns,
        deepTalkFlags,
        talkState: {
          ...ns.talkState,
          step: 'deep_closing',
          deepTalk: { ...dt, branchFlags, history, endNarrator: chosen.endNarrator || '谈话结束了。' },
        },
      };
    }

    return {
      ...ns,
      deepTalkFlags,
      talkState: {
        ...ns.talkState,
        deepTalk: {
          ...dt,
          dialogIndex: chosen.next,
          branchFlags,
          currentRound: nextRound,
          history,
        },
      },
    };
  },

  endDeepTalk(state) {
    if (state.phase !== 'talk' || !state.talkState) return state;
    if (state.talkState.step !== 'deep_closing') return state;

    const { studentId, currentTopic, deepTalk } = state.talkState;
    const newState = { ...state };
    const secretKey = deepTalk ? deepTalk.secretKey : null;

    // 互动次数 +1
    const cur = newState.studentInteractions[studentId] || 0;
    newState.studentInteractions = { ...newState.studentInteractions, [studentId]: cur + 1 };

    // 写入谈心历史
    const absDay = newState.absoluteDay || newState.day;
    if (!newState.talkHistory) newState.talkHistory = {};
    if (!newState.talkHistory[studentId]) {
      newState.talkHistory[studentId] = {
        _meta: { totalTalks: 0, lastTalkDay: null, lastTalkTopicId: null, evolvedTopics: [], pathTalkCount: 0 },
      };
    }
    if (!newState.talkHistory[studentId]._meta) {
      newState.talkHistory[studentId]._meta = {
        totalTalks: 0,
        lastTalkDay: null,
        lastTalkTopicId: null,
        evolvedTopics: [],
        pathTalkCount: 0,
      };
    }
    const meta = newState.talkHistory[studentId]._meta;
    meta.totalTalks++;
    meta.lastTalkDay = absDay;
    meta.lastTalkTopicId = currentTopic;
    if (currentTopic) {
      if (!newState.talkHistory[studentId][currentTopic]) {
        newState.talkHistory[studentId][currentTopic] = {
          timesExplored: 0,
          lastExploredDay: null,
          deepestResponseIndex: -1,
          evolvedTo: null,
          pathLinked: false,
        };
      }
      newState.talkHistory[studentId][currentTopic].timesExplored++;
      newState.talkHistory[studentId][currentTopic].lastExploredDay = absDay;
    }

    // 标记该深度对话已完成（从谈心列表移除，onceOnly:false 可由后续剧情再解锁）
    if (secretKey) {
      const comp = { ...(newState.completedDeepTalks || {}) };
      const arr = Array.isArray(comp[studentId]) ? [...comp[studentId]] : [];
      if (!arr.includes(secretKey)) arr.push(secretKey);
      comp[studentId] = arr;
      newState.completedDeepTalks = comp;
    }

    // 洞察经验 +1
    newState.insightExp = (newState.insightExp || 0) + 1;
    if (newState.insightExp >= 45) {
      newState.insightExp -= 45;
      newState.insight = Math.min(10, newState.insight + 1);
      newState.storyLog = _trimLog([
        ...newState.storyLog,
        {
          id: _uid('insight_up'),
          type: 'system',
          text: '【洞察能力提升】与学生的深入交流让你更善于察觉他们内心的波动。',
        },
      ]);
    }

    // 谈心记录写入主对话日志
    const student = newState.students.find((s) => s.id === studentId);
    const sname = student ? student.name : '学生';
    const logEntries = [{ id: _uid('deep_talk_start'), type: 'system', text: `【深度谈心】与${sname}深入聊了聊。` }];
    // 路线2-D 关系涟漪：本次深谈显著走近该生时，沿班级关系网带动其羁绊同学
    {
      const _before = (state.talkState && state.talkState._trustBefore) || 0;
      const _gain = (newState.trustMap[studentId] || 0) - _before;
      const _ripple = buildBondRipple(newState, studentId, _gain);
      if (_ripple.changed) {
        newState.trustMap = _ripple.trustMap;
        newState.students = _ripple.students;
      }
      if (_gain >= 6) {
        const _txt = rippleNarration(sname, _ripple);
        if (_txt) logEntries.push({ id: _uid('bond_ripple'), type: 'system', text: `【关系涟漪】${_txt}` });
      }
    }
    if (deepTalk && deepTalk.history) {
      deepTalk.history.forEach((h) => {
        logEntries.push({
          id: _uid('deep_talk_hist'),
          type: h.type === 'self' ? 'dialogue' : h.type === 'student' ? 'dialogue' : 'narrator',
          speaker: h.type === 'self' ? '你' : h.type === 'student' ? sname : null,
          speakerType: h.type === 'self' ? 'self' : h.type === 'student' ? 'student' : null,
          text: h.text,
        });
      });
    }
    if (deepTalk && deepTalk.endNarrator) {
      logEntries.push({ id: _uid('deep_talk_end'), type: 'narrator', text: deepTalk.endNarrator });
    }
    newState.storyLog = _trimLog([...newState.storyLog, ...logEntries]);

    // 谈心结束，回到游戏
    newState.phase = 'playing';
    newState.talkState = null;
    return newState;
  },

  advanceWeek(state) {
    let newState = { ...state };

    // 事件历史 Set（本函数内多次查找，用 Set O(1) 替代 Array.includes O(n)）
    const _history = _evtSet(newState);

    // 步骤 0：冻结当前状态快照（用于下周的对比）
    const currentFields = _calculateStateFields(newState);

    // 步骤 1：AP 清零
    newState.actionPoints = 0;

    // 步骤 1.5：约定持续效果（少作业 → 成绩成长放缓、心理衰减放缓）
    const pactEffects = getOngoingPactEffects(newState);
    const homeworkLoad = pactEffects.homeworkLoad || null;
    const pactGradePenalty = homeworkLoad === 'reduced' ? 0.5 : homeworkLoad === 'minimal' ? 1.0 : 0;
    const pactMentalBonus = homeworkLoad === 'reduced' ? 0.3 : homeworkLoad === 'minimal' ? 0.5 : 0;

    // 步骤 2：教学自动结算（每周自动一次，不消耗 AP）
    // 公式：classGrades += 0.1 + teaching * 0.12 - 少作业成长惩罚（第二轮成长改制：压低被动成长，拉开主动运营差距）
    // 数值R3：约定惩罚设下限 -0.5；增益过软封顶线 82 后按剩余空间阻尼衰减
    // 数值R4：快照系统性漂移前成绩，供步骤3e后"周净变化不低于-0.6"总闸收口
    const cgBeforeSystematic = newState.classGrades;
    let teachingDelta = 0.1 + (newState.teaching || 1) * 0.12 - pactGradePenalty;
    teachingDelta = Math.max(-0.5, teachingDelta); // R3-3 约定惩罚下限
    teachingDelta = _dampCgGain(newState.classGrades, teachingDelta);
    newState.classGrades = _clamp(newState.classGrades + teachingDelta, 0, 100);
    newState.teachingExp = (newState.teachingExp || 0) + 2;
    // 教学经验升级（统一 45 经验升级）
    while (newState.teachingExp >= 45) {
      newState.teachingExp -= 45;
      newState.teaching = Math.min(10, (newState.teaching || 1) + 1);
      newState.storyLog = _trimLog([
        ...newState.storyLog,
        {
          id: _uid('teach_up'),
          type: 'system',
          text: '【教学能力提升】',
        },
      ]);
    }

    // 步骤 3：学生状态自然变化
    // 3a. 所有学生 mental -= 0.3（少作业约定可抵消部分衰减）
    // 3b. 所有学生 grades += 0.3
    // 3c. 若 cohesion < 30，额外 mental -= 0.5
    const extraMentalDecay = newState.cohesion < 30 ? 0.5 : 0;
    newState.students = newState.students.map((s) => ({
      ...s,
      stats: {
        ...s.stats,
        mental: _clamp(s.stats.mental - 0.3 - extraMentalDecay + pactMentalBonus, 0, 100),
        grades: _clamp(s.stats.grades + 0.05 + (newState.teaching || 1) * 0.045, 0, 100),
      },
    }));
    // 3d. 班级凝聚力自然衰减：连续 7 周未管纪律时，每周 -0.3
    if ((newState.daysSinceDiscipline || 0) >= 7) {
      newState.cohesion = _clamp(newState.cohesion - 0.3, 0, 100);
    }
    // 3e. 数值R3：班级成绩高位维持损耗——超过 86 的部分每周折损
    const CG_MAINTAIN_FLOOR = 86;
    const CG_MAINTAIN_K = 0.15; // 数值R4：0.5 → 0.15
    if (newState.classGrades > CG_MAINTAIN_FLOOR) {
      newState.classGrades -= (newState.classGrades - CG_MAINTAIN_FLOOR) * CG_MAINTAIN_K;
    }
    // 数值R4：系统性漂移总闸——被动结算+约定惩罚+高位损耗合计，单周净降幅不低于 0.6
    // （只罩系统性路径；事件/选项的离散 classGrades 效果走其他结算路径，不经过此收口）
    newState.classGrades = Math.max(_clamp(newState.classGrades, 0, 100), cgBeforeSystematic - 0.6);

    // 步骤 4：Buff 结算（按 absoluteDay 计算，逻辑保留）
    // 简化处理：使用原 advanceTime 中的 buff 日结算逻辑（每日一次改为每周一次）
    // 这里仅做一次：活跃 buff 持续 +1（视为过了 7 天）
    if (newState.speechBuffs && Object.keys(newState.speechBuffs).length > 0) {
      const activeBuffs = { ...newState.speechBuffs };
      const activeComedowns = { ...(newState.speechComedowns || {}) };
      for (const [sid, buff] of Object.entries(activeBuffs)) {
        const daysSinceStart = (buff.weekBoostCount || 0) + 1;
        buff.weekBoostCount = daysSinceStart;
        // 简化：buff 持续 4 周
        if (daysSinceStart >= 4) {
          delete activeBuffs[sid];
        }
      }
      newState.speechBuffs = activeBuffs;
    }

    // 记录正在结算的周次（步骤 8 会把 weekIndex 推进到下一周）
    // settledWeek 是"即将进入/正在展示"的周数 = 当前weekIndex + 1
    // 例如：第1周结束点推进 → settledWeek=2 → 展示第2周的叙事和事件，然后进入第2周
    const settledWeek = (newState.weekIndex || 1) + 1;

    // ===== 导演层：预规划本周事件（基调/预算/topic去重） =====
    let weekSchedule = null;
    try {
      weekSchedule = directWeek(newState, settledWeek, {
        calculateStateFields: _calculateStateFields,
        shouldTriggerEmergency: _shouldTriggerEmergency,
      });
    } catch (e) {
      console.warn('WeekDirector failed, falling back to legacy:', e);
      weekSchedule = null;
    }

    // 步骤 5：周剧情生成（拆分为可逐条推进的叙事队列，不再一次性塞入 storyLog）
    const storyResult = _generateWeekStory(newState, weekSchedule);
    // 保存状态快照
    newState.lastWeekFields = {
      cohesion: newState.cohesion,
      classGrades: newState.classGrades,
      avgMentalHealth: storyResult.fields.avgMentalHealth,
      studyEnthusiasm: storyResult.fields.studyEnthusiasm,
      disciplineLevel: storyResult.fields.disciplineLevel,
      avgTrust: storyResult.fields.avgTrust,
    };

    // ===== 组装本周叙事队列 =====
    // 队列元素：{kind:'story', id, type, text, speaker?, speakerType?} 或 {kind:'choice', id, prompt, options}
    const narration = [];

    // 5a. 周标题
    narration.push({
      kind: 'story',
      id: _uid('wk_head'),
      type: 'scene',
      text: `—— 第 ${settledWeek} 周 ——`,
    });

    // 5b. 季节笔记
    const seasonNote = GameData.getSeasonNote ? GameData.getSeasonNote(settledWeek) : null;
    if (seasonNote) {
      narration.push({ kind: 'story', id: _uid('wk_season'), type: 'narrator', text: seasonNote });
    }

    // 5c. 计划内周事件（按大纲阶段填充的关键周）
    const scheduled = GameData.weekEvents ? GameData.weekEvents[settledWeek] : null;
    if (scheduled && scheduled.segs) {
      scheduled.segs.forEach((seg) => {
        narration.push({ kind: 'story', id: _uid('wk_evt'), ...seg });
      });
      // 事件自带内联选项：segs 播完后出现，仿开场剧情的循序渐进交互
      if (scheduled.choice) {
        narration.push({
          kind: 'choice',
          id: _uid('wk_choice'),
          prompt: scheduled.choice.prompt,
          options: scheduled.choice.options,
        });
      }
    }

    // 5c2. 约定请求事件（学生主动提出让步请求，可创建约定）
    const pactReq = pactRequestEvents[settledWeek];
    if (pactReq && !_history.has(pactReq.id)) {
      // 记录到历史，避免重复触发
      newState.eventHistory = [...newState.eventHistory, pactReq.id];
      newState.eventHistoryDays = [...(newState.eventHistoryDays || []), newState.absoluteDay || newState.day];
      newState.eventHistoryStudents = [...(newState.eventHistoryStudents || []), pactReq.involvedStudents || []];
      pactReq.segs.forEach((seg) => {
        narration.push({ kind: 'story', id: _uid('pact_req'), ...seg });
      });
      if (pactReq.choice) {
        narration.push({
          kind: 'choice',
          id: _uid('pact_req_choice'),
          prompt: pactReq.choice.prompt,
          options: pactReq.choice.options,
        });
      }
    }

    // 5c3. 链式持续交互事件（触发 + 验证）
    // 5c3a. 触发事件（第一次选择）
    Object.values(chainTriggerEvents).forEach((trigger) => {
      if (trigger.triggerWeek !== settledWeek) return;
      if (_history.has(trigger.id)) return;
      if (trigger.condition && !trigger.condition(newState)) return;
      // P0门控：非主要学生的个人事件不触发
      const gate = gateWeekEvent(trigger, newState.mainStudents);
      if (!gate.allowed) return;
      newState.eventHistory = [...newState.eventHistory, trigger.id];
      newState.eventHistoryDays = [...(newState.eventHistoryDays || []), newState.absoluteDay || newState.day];
      newState.eventHistoryStudents = [...(newState.eventHistoryStudents || []), trigger.involvedStudents || []];
      trigger.segs.forEach((seg) => {
        narration.push({ kind: 'story', id: _uid('chain_trig'), ...seg });
      });
      if (trigger.choice) {
        narration.push({
          kind: 'choice',
          id: _uid('chain_trig_choice'),
          prompt: trigger.choice.prompt,
          options: trigger.choice.options,
        });
      }
    });
    // 5c3a2. 深度对话发现场景（discoveryEvents，与链式触发同构）
    // 挂在 5c3a 之后执行以错开优先级：同一周内链式事件先入叙事队列
    Object.values(discoveryChainEvents).forEach((trigger) => {
      if (trigger.triggerWeek !== settledWeek) return;
      if (_history.has(trigger.id)) return;
      if (trigger.condition && !trigger.condition(newState)) return;
      // P0门控：非主要学生的个人事件不触发
      const gate = gateWeekEvent(trigger, newState.mainStudents);
      if (!gate.allowed) return;
      newState.eventHistory = [...newState.eventHistory, trigger.id];
      newState.eventHistoryDays = [...(newState.eventHistoryDays || []), newState.absoluteDay || newState.day];
      newState.eventHistoryStudents = [...(newState.eventHistoryStudents || []), trigger.involvedStudents || []];
      trigger.segs.forEach((seg) => {
        narration.push({ kind: 'story', id: _uid('discover_trig'), ...seg });
      });
      if (trigger.choice) {
        narration.push({
          kind: 'choice',
          id: _uid('discover_trig_choice'),
          prompt: trigger.choice.prompt,
          options: trigger.choice.options,
          involvedStudents: trigger.involvedStudents || null,
        });
      }
    });
    // 5c3b. 验证事件（检查是否有链式事件到了验证周）
    const chainResult = checkChainEvents(newState, settledWeek);
    if (chainResult.updatedChains) {
      newState.chainStates = chainResult.updatedChains;
    }
    if (chainResult.followup) {
      const fu = chainResult.followup;
      fu.segs.forEach((seg) => {
        narration.push({ kind: 'story', id: _uid('chain_fu'), ...seg });
      });
      if (fu.choice) {
        narration.push({
          kind: 'choice',
          id: _uid('chain_fu_choice'),
          prompt: fu.choice.prompt,
          options: fu.choice.options,
        });
      }
    }

    // 5c3c. 突发事件余波（几周前的突发事件产生后续）
    const dueAftermaths = (newState.pendingAftermaths || []).filter((am) => am.triggerWeek === settledWeek);
    if (dueAftermaths.length > 0) {
      newState.pendingAftermaths = (newState.pendingAftermaths || []).filter((am) => am.triggerWeek !== settledWeek);
      dueAftermaths.forEach((am) => {
        if (am.segs) {
          am.segs.forEach((seg) => {
            narration.push({ kind: 'story', id: _uid('am_seg'), ...seg });
          });
        } else if (am.text) {
          narration.push({ kind: 'story', id: _uid('am_text'), type: 'narrator', text: am.text });
        }
        if (am.choice) {
          narration.push({
            kind: 'choice',
            id: _uid('am_choice'),
            prompt: am.choice.prompt || '你怎么处理？',
            options: am.choice.options,
            involvedStudents: am.involvedStudents || null,
          });
        }
      });
    }

    // 5c4. 负面事件池接线：长期不管纪律且凝聚力偏低时，从负面事件池抽取事件压入叙事队列
    // 导演层：优先使用 weekSchedule.negativePick（已做 topic 去重和门控）
    const negEvent = weekSchedule?.negativePick || null;
    if (negEvent) {
      newState.eventHistory = [...newState.eventHistory, negEvent.id];
      newState.eventHistoryDays = [...(newState.eventHistoryDays || []), newState.absoluteDay || newState.day];
      newState.eventHistoryStudents = [...(newState.eventHistoryStudents || []), negEvent.involvedStudents || []];
      narration.push({ kind: 'story', id: _uid('neg_evt'), type: 'narrator', text: negEvent.description });
      if (negEvent.choices) {
        narration.push({
          kind: 'choice',
          id: _uid('neg_choice'),
          prompt: negEvent.title,
          options: negEvent.choices,
        });
      }
    } else if (!weekSchedule && (newState.daysSinceDiscipline || 0) >= 5 && (newState.cohesion || 50) < 60) {
      // 回退：导演层不可用时走旧逻辑
      const negCandidates = [];
      ALL_ACTION_IDS.forEach((aid) => {
        (_negativeEventPool[aid] || []).forEach((e) => {
          if (!negCandidates.some((x) => x.id === e.id)) negCandidates.push(e);
        });
      });
      const negAvailable = negCandidates.filter(
        (e) =>
          !_history.has(e.id) &&
          (!e.condition || e.condition(newState)) &&
          gateWeekEvent(e, newState.mainStudents).allowed
      );
      if (negAvailable.length > 0) {
        const legacyNegEvent = negAvailable[Math.floor(Math.random() * negAvailable.length)];
        newState.eventHistory = [...newState.eventHistory, legacyNegEvent.id];
        newState.eventHistoryDays = [...(newState.eventHistoryDays || []), newState.absoluteDay || newState.day];
        newState.eventHistoryStudents = [...(newState.eventHistoryStudents || []), legacyNegEvent.involvedStudents || []];
        narration.push({ kind: 'story', id: _uid('neg_evt'), type: 'narrator', text: legacyNegEvent.description });
        if (legacyNegEvent.choices) {
          narration.push({
            kind: 'choice',
            id: _uid('neg_choice'),
            prompt: legacyNegEvent.title,
            options: legacyNegEvent.choices,
          });
        }
      }
    }

    // 5d. 状态驱动的氛围片段（本周观察），每条单独成段，逐条推进
    if (storyResult.selected && storyResult.selected.length > 0) {
      const fragMoodBias = weekSchedule?.fragmentMoodBias || 'neutral';
      storyResult.selected.forEach((sel, idx) => {
        let pool = sel.pool || [];
        if (pool.length === 0) return;
        // 导演层：mood 过滤（极端档位不滤）
        const isExtreme = ['critical', 'crisis', 'chaos', 'distant'].includes(sel.tier);
        if (fragMoodBias !== 'neutral' && !isExtreme && pool.length > 1) {
          const compatible = pool.filter((f) => isFragmentMoodCompatible(f, fragMoodBias));
          if (compatible.length > 0) pool = compatible;
        }
        const frag = pool[Math.floor(Math.random() * pool.length)];
        if (frag && frag.text) {
          narration.push({
            kind: 'story',
            id: _uid('wk_frag'),
            type: 'narrator',
            text: idx === 0 ? `【本周观察】${frag.text}` : frag.text,
          });
        }
      });
    }

    // 5e. 阶段预警（走向 bad ending 路上的缓冲提示）
    const warnings = _collectWeekWarnings(newState, storyResult.fields);
    warnings.forEach((w) => {
      narration.push({ kind: 'story', id: _uid('wk_warn'), type: 'narrator', text: w });
    });

    // 步骤 5f：季节/天气事件检查
    // 导演层：优先使用 weekSchedule.seasonalPick；导演层不可用时回退到 15% 概率
    let hadSeasonalEvent = false;
    let hadWeatherEvent = false;
    let seasonalEvent = weekSchedule?.seasonalPick || null;
    if (!weekSchedule && settledWeek >= 2 && Math.random() < 0.15) {
      seasonalEvent = _pickSeasonalEvent(newState);
    }
    if (seasonalEvent) {
      hadSeasonalEvent = true;
      if (seasonalEvent.weather) hadWeatherEvent = true;
      // 记录到事件历史
      if (!_history.has(seasonalEvent.id)) {
        newState.eventHistory = [...newState.eventHistory, seasonalEvent.id];
        newState.eventHistoryDays = [...(newState.eventHistoryDays || []), newState.absoluteDay || newState.day];
        newState.eventHistoryStudents = [
          ...(newState.eventHistoryStudents || []),
          seasonalEvent.involvedStudents || [],
        ];
      }
      // 季节事件推入叙事队列（描述段 + 选项）
      narration.push({
        kind: 'story',
        id: _uid('season_evt'),
        type: 'narrator',
        text: `【${seasonalEvent.title}】\n\n${seasonalEvent.description}`,
      });
      if (seasonalEvent.choices) {
        narration.push({
          kind: 'choice',
          id: _uid('season_choice'),
          prompt: seasonalEvent.title,
          options: seasonalEvent.choices,
          involvedStudents: seasonalEvent.involvedStudents || [],
        });
      }
    }
    newState.lastWeekHadSeasonalEvent = hadSeasonalEvent;
    newState.lastWeekHadWeatherEvent = hadWeatherEvent;

    // 步骤 5g：办公室随机访客事件
    // 导演层：优先使用 weekSchedule.officePick；导演层不可用时回退到 12% 概率
    let officeEvent = weekSchedule?.officePick || null;
    if (!weekSchedule && settledWeek >= 2 && Math.random() < 0.12) {
      officeEvent = _pickOfficeEvent(newState);
    }
    if (officeEvent) {
        // 记录到事件历史
        if (!_history.has(officeEvent.id)) {
          newState.eventHistory = [...newState.eventHistory, officeEvent.id];
          newState.eventHistoryDays = [...(newState.eventHistoryDays || []), newState.absoluteDay || newState.day];
          newState.eventHistoryStudents = [
            ...(newState.eventHistoryStudents || []),
            officeEvent.involvedStudents || [],
          ];
        }
        // 办公室事件推入叙事队列
        narration.push({
          kind: 'story',
          id: _uid('office_evt'),
          type: 'narrator',
          text: `【${officeEvent.title || '办公室'}】\n\n${officeEvent.description}`,
        });
        if (officeEvent.choices) {
          narration.push({
            kind: 'choice',
            id: _uid('office_choice'),
            prompt: officeEvent.title || '办公室',
            options: officeEvent.choices,
            involvedStudents: officeEvent.involvedStudents || [],
          });
        }
    }

    // 步骤 6：突发事件判定（延后到叙事播完后弹出 EventModal）
    // 导演层：优先使用 weekSchedule.emergencyPick；导演层不可用时回退到旧逻辑
    let hadEmergency = false;
    let pendingEvent = null;
    let emergEvent = weekSchedule?.emergencyPick || null;
    if (!weekSchedule) {
      const emergencyDecision = _shouldTriggerEmergency(newState, settledWeek);
      if (emergencyDecision) {
        emergEvent = _pickEmergencyEvent(newState);
      }
    }
    // 导演层选取的事件需要解析角色锚（_pickEmergencyEvent 已内部解析）
    if (emergEvent && weekSchedule) {
      emergEvent = _resolveEventAnchors(emergEvent, newState);
    }
    if (emergEvent) {
      // P0门控：非主要学生的个人突发事件不触发
      const gate = gateWeekEvent(emergEvent, newState.mainStudents);
      if (gate.allowed) {
        hadEmergency = true;
        // 记录到历史
        if (!_history.has(emergEvent.id)) {
          newState.eventHistory = [...newState.eventHistory, emergEvent.id];
          newState.eventHistoryDays = [...(newState.eventHistoryDays || []), newState.absoluteDay];
          newState.eventHistoryStudents = [...(newState.eventHistoryStudents || []), emergEvent.involvedStudents || []];
        }

        // 自动处理事件：根据班级状态选择选项，直接应用效果，不弹窗
        if (emergEvent.autoResolve && emergEvent.choices && emergEvent.choices.length >= 2) {
          const autoResult = _autoResolveEmergency(newState, emergEvent);
          newState = autoResult.state;
          // 将事件文本插入周叙事队列（在考试叙事之前）
          narration.push(...autoResult.narrationItems);
        } else {
          pendingEvent = emergEvent;
        }
      }
    }
    newState.lastWeekHadEmergency = hadEmergency;
    newState.weeksSinceLastEmergency = hadEmergency ? 0 : (state.weeksSinceLastEmergency || 0) + 1;

    // 步骤 7：考试检查（延后到叙事播完后弹出考试结算）
    const examInfo = this.getExamScheduleForWeek(settledWeek);
    let pendingExam = false;
    if (examInfo) {
      newState.examCount = (newState.examCount || 0) + 1;
      newState.lastExamDay = newState.day;
      newState.speechCountThisSemester = 0;
      newState.speechBuffs = {};
      newState.speechComedowns = {};
      newState.currentExamInfo = examInfo;
      pendingExam = true;
      // 考试叙事作为队列末尾的一条
      const examNarr = this._getExamNarrative(newState.examCount, examInfo);
      narration.push({ kind: 'story', id: _uid('exam_announce'), type: 'narrator', text: examNarr });
    }

    // 步骤 8：周推进（weekIndex++, absoluteDay += 7）
    newState.weekIndex = (newState.weekIndex || 1) + 1;
    newState.absoluteDay = (newState.absoluteDay || 1) + 7;
    newState.day = this._calculateDayForWeek(newState.weekIndex, newState.month);

    // AP 重置：常规 14 / 寒假 8 / 高考周 0
    if (newState.weekIndex === 40) {
      newState.maxActionPoints = 0;
    } else if ([20, 21].includes(newState.weekIndex)) {
      newState.maxActionPoints = 8;
    } else {
      newState.maxActionPoints = 14;
    }
    newState.actionPoints = Math.max(0, newState.maxActionPoints - (newState.nextWeekApPenalty || 0));
    newState.nextWeekApPenalty = 0; // 惩罚只持续一周
    newState.classMeetingThisWeek = false;
    newState.lastWeekHadCallParent = newState.calledParentThisWeek || false;
    newState.calledParentThisWeek = false;
    newState.daysSinceDiscipline = (newState.daysSinceDiscipline || 0) + 1;
    newState.weekday = 1;
    newState.timeSlotIndex = 0;

    // 步骤 9：Burnout 判定（班级平均心理 < 45 连续 3 周，或老师精神 < 30 连续 2 周）
    const avgMentalHealth =
      newState.students.reduce((sum, s) => sum + (s.stats.mental || 0), 0) / newState.students.length;
    if (avgMentalHealth < 45) {
      newState.burnoutWeeks = (newState.burnoutWeeks || 0) + 1;
    } else if (avgMentalHealth >= 55) {
      newState.burnoutWeeks = 0;
    }
    // 老师精神连续低迷追踪
    if ((newState.mental || 100) < 30) {
      newState.teacherLowMentalWeeks = (newState.teacherLowMentalWeeks || 0) + 1;
    } else {
      newState.teacherLowMentalWeeks = 0;
    }
    newState.burnoutRisk = newState.burnoutWeeks >= 3 || newState.teacherLowMentalWeeks >= 2;

    // 步骤 10：结局检查（高考后）—— 若本周有考试则延后到考试结算后再判（避免跳过高考）
    if (!pendingExam && (newState.weekIndex > 40 || (newState.examCount && newState.examCount >= 8))) {
      const ending = this.checkEnding(newState);
      if (ending) {
        newState.phase = 'ending';
        newState.ending = ending;
      }
    }

    // 月份更新（叙事用）
    newState.month = this._weekToMonth(newState.weekIndex);

    // ===== 决定推进后的相位 =====
    // 有叙事队列 → 进入 week_narrating，逐条推进；突发事件/考试/结局等队列播完后再触发
    newState.weekNarration = narration;
    newState.weekNarrationIndex = 0;
    newState.weekChoices = null;
    newState.weekChoiceOptions = null;
    newState.weekPendingEvent = !!pendingEvent;
    newState.weekPendingExam = pendingExam;
    if (pendingEvent) newState.currentEvent = pendingEvent;

    if (newState.phase !== 'ending') {
      if (narration.length > 0) {
        newState.phase = 'week_narrating';
        // 立即推入第一条，让玩家看到本周开场（其余点击继续逐条展开）
        newState = this._pushNextNarration(newState);
      } else if (newState.weekPendingEvent) {
        newState.phase = 'event';
      } else if (newState.weekPendingExam) {
        newState.phase = 'exam';
      } else {
        newState.phase = 'playing';
      }
    }

    return newState;
  },

  // 把队列中下一条非选项叙事推入 storyLog；遇到选项则挂起（weekChoices）
  _pushNextNarration(state) {
    const s = { ...state };
    const queue = s.weekNarration || [];
    let i = s.weekNarrationIndex || 0;
    while (i < queue.length) {
      const item = queue[i];
      if (item.kind === 'choice') {
        // 挂起内联选项，等待玩家选择
        s.weekChoices = { type: 'choice', text: item.prompt, options: item.options.map((o) => ({ text: o.text })) };
        s.weekChoiceOptions = item.options;
        s.weekChoiceInvolvedStudents = item.involvedStudents || [];
        s.weekNarrationIndex = i + 1; // 选项本身已消费，选择后从下一条继续
        return s;
      }
      // story 段落推入日志
      const logItem = { id: item.id || _uid('wk_seg'), type: item.type || 'narrator', text: item.text || '' };
      if (item.speaker) logItem.speaker = item.speaker;
      if (item.speakerType) logItem.speakerType = item.speakerType;
      s.storyLog = _trimLog([...s.storyLog, logItem]);
      i++;
    }
    s.weekNarrationIndex = i;
    return s;
  },

  // 玩家点击屏幕继续：推进下一条叙事；队列播完后转入延后的 突发/考试/结局/playing
  advanceWeekNarration(state) {
    if (state.phase !== 'week_narrating') return state;
    // 选项挂起中：不自动推进，等玩家选
    if (state.weekChoices) return state;

    let s = { ...state };
    const queue = s.weekNarration || [];
    if ((s.weekNarrationIndex || 0) >= queue.length) {
      // 队列已播完 → 转入延后相位
      s.weekNarration = [];
      s.weekNarrationIndex = 0;
      s.weekChoices = null;
      s.weekChoiceOptions = null;
      s.weekChoiceInvolvedStudents = null;
      if (s.weekPendingEvent) {
        s.weekPendingEvent = false;
        s.phase = 'event';
      } else if (s.weekPendingExam) {
        s.weekPendingExam = false;
        s.phase = 'exam';
      } else {
        s.phase = 'playing';
      }
      return s;
    }
    s = this._pushNextNarration(s);
    return s;
  },

  // 处理本周叙事中的内联选项（仿开场剧情选择）
  handleWeekChoice(state, choiceIndex) {
    if (!state.weekChoices || !state.weekChoiceOptions) return state;
    const options = state.weekChoiceOptions;
    const choice = options[choiceIndex];
    if (!choice) return state;

    const newState = { ...state };
    const effect = choice.effect || {};

    // 选项文本进日志（玩家说的话）
    newState.storyLog = _trimLog([
      ...newState.storyLog,
      {
        id: _uid('wk_choice_self'),
        type: 'dialogue',
        speaker: '你',
        speakerType: 'self',
        text: choice.text.replace(/[「」]/g, ''),
      },
    ]);

    // 应用效果（与 handleEventChoice 同构，单次不超过 ±5）
    if (effect.cohesion) newState.cohesion = _clamp(newState.cohesion + effect.cohesion, 0, 100);
    if (effect.classGrades) newState.classGrades = _clamp(newState.classGrades + effect.classGrades, 0, 100);
    if (effect.mental) newState.mental = _clamp(newState.mental + effect.mental, 0, newState.maxMental);
    if (effect.energy) newState.energy = _clamp(newState.energy + effect.energy, 0, newState.maxEnergy);
    if (effect.management) newState.management = Math.min(10, newState.management + effect.management);
    if (effect.studentMental) {
      newState.students = newState.students.map((s) => ({
        ...s,
        stats: { ...s.stats, mental: _clamp(s.stats.mental + effect.studentMental, 0, 100) },
      }));
    }
    // 定向心态：只影响指定学生（个人线专用，避免全班心态漂移）
    if (effect.studentMentalMap) {
      const deltas = effect.studentMentalMap;
      newState.students = newState.students.map((s) => {
        const d = deltas[s.id];
        if (d === undefined) return s;
        return { ...s, stats: { ...s.stats, mental: _clamp(s.stats.mental + d, 0, 100) } };
      });
    }
    if (effect.obedience) {
      newState.students = newState.students.map((s) => ({
        ...s,
        stats: { ...s.stats, obedience: _clamp(s.stats.obedience + effect.obedience, 0, 100) },
      }));
    }
    if (effect.trust) {
      const tm = { ...newState.trustMap };
      Object.keys(effect.trust).forEach((sid) => {
        const id = parseInt(sid);
        const maxTrust = getTrustMax(id); // 上限按学生性格，与 handleEventChoice 口径一致
        tm[id] = _clamp((tm[id] || 0) + effect.trust[sid], 0, maxTrust);
      });
      newState.trustMap = tm;
    }
    if (effect.trustMap) {
      const tm = { ...newState.trustMap };
      Object.keys(effect.trustMap).forEach((sid) => {
        const id = parseInt(sid);
        const maxTrust = getTrustMax(id);
        tm[id] = _clamp((tm[id] || 0) + effect.trustMap[sid], 0, maxTrust);
      });
      newState.trustMap = tm;
    }
    if (effect.studentsApply) {
      newState.students = newState.students.map((s) => {
        const newStats = { ...s.stats };
        if (effect.studentsApply.mental)
          newStats.mental = _clamp(newStats.mental + effect.studentsApply.mental, 0, 100);
        if (effect.studentsApply.grades)
          newStats.grades = _clamp(newStats.grades + effect.studentsApply.grades, 0, 100);
        if (effect.studentsApply.obedience)
          newStats.obedience = _clamp(newStats.obedience + effect.studentsApply.obedience, 0, 100);
        return { ...s, stats: newStats };
      });
    }

    // 约定系统：创建约定
    if (effect.createPact) {
      const newPact = createPact(newState, effect.createPact);
      newState.activePacts = [...(newState.activePacts || []), newPact];
    }

    // 链式事件：创建/延续/结束
    if (effect.setChain) {
      const newChain = createChainState(newState, effect.setChain);
      newState.chainStates = [...(newState.chainStates || []), newChain];
    }
    if (effect.continueChain || effect.endChain) {
      newState.chainStates = applyChainChoice(newState, effect);
    }

    // 深度对话发现：记录学生秘密（供谈心深度话题注入）
    if (effect.discoverSecret) {
      _applyDiscoverSecret(newState, effect);
    }

    // 经验值（周事件选项也可能给经验）
    if (effect.insightExp) {
      newState.insightExp = (newState.insightExp || 0) + effect.insightExp;
      while (newState.insightExp >= 45) {
        newState.insightExp -= 45;
        newState.insight = Math.min(10, newState.insight + 1);
      }
    }
    // 教学经验（季节/办公室事件选项可能给教学经验）
    if (effect.teachingExp) {
      newState.teachingExp = (newState.teachingExp || 0) + effect.teachingExp;
      while (newState.teachingExp >= 45) {
        newState.teachingExp -= 45;
        newState.teaching = Math.min(10, (newState.teaching || 1) + 1);
      }
    }
    // 管理经验（季节/办公室事件选项可能给管理经验）
    if (effect.managementExp) {
      newState.managementExp = (newState.managementExp || 0) + effect.managementExp;
      while (newState.managementExp >= 45) {
        newState.managementExp -= 45;
        newState.management = Math.min(10, (newState.management || 1) + 1);
      }
    }
    // 学生服从度变化（周事件选项，作用于全班，与 handleEventChoice 中的 studentObedience 语义一致）
    if (effect.studentObedience) {
      newState.students = newState.students.map((s) => ({
        ...s,
        stats: { ...s.stats, obedience: _clamp((s.stats.obedience || 0) + effect.studentObedience, 0, 100) },
      }));
    }
    // 涉及学生的信任度变化（trustInvolved，季节/办公室事件通过周叙事触发时使用 involvedStudents）
    if (effect.trustInvolved) {
      const involvedIds = newState.weekChoiceInvolvedStudents || [];
      if (involvedIds.length > 0) {
        const newTrustMap = { ...newState.trustMap };
        involvedIds.forEach((sid) => {
          const maxTrust = getTrustMax(sid);
          newTrustMap[sid] = Math.max(0, Math.min(maxTrust, (newTrustMap[sid] || 0) + effect.trustInvolved));
        });
        newState.trustMap = newTrustMap;
      }
    }
    // 纪律冷却重置
    if (effect.daysSinceDiscipline !== undefined) {
      newState.daysSinceDiscipline = effect.daysSinceDiscipline;
    }

    // 结果文本进日志
    if (choice.result) {
      newState.storyLog = _trimLog([
        ...newState.storyLog,
        {
          id: _uid('wk_choice_result'),
          type: 'narrator',
          text: choice.result,
        },
      ]);
    }

    // 清除选项挂起，等玩家点击继续推进下一条
    newState.weekChoices = null;
    newState.weekChoiceOptions = null;
    newState.weekChoiceInvolvedStudents = null;
    return newState;
  },

  // 根据周序号获取考试信息（替代原 getExamScheduleForDay）
  getExamScheduleForWeek(weekIndex) {
    // 考试周映射：W4/W9/W14/W19/W26/W31/W36/W40
    const examMap = {
      4: { day: 28, name: '第一次月考', type: 'monthly' },
      9: { day: 63, name: '期中考试', type: 'midterm' },
      14: { day: 98, name: '第二次月考', type: 'monthly' },
      19: { day: 133, name: '期末考试', type: 'final' },
      26: { day: 182, name: '一模', type: 'mock' },
      31: { day: 217, name: '二模', type: 'mock' },
      36: { day: 252, name: '三模', type: 'mock' },
      40: { day: 280, name: '高考', type: 'gaokao' },
    };
    return examMap[weekIndex] || null;
  },

  // 周序号 → 月份
  _weekToMonth(weekIndex) {
    if (weekIndex <= 4) return 9;
    if (weekIndex <= 8) return 10;
    if (weekIndex <= 12) return 11;
    if (weekIndex <= 16) return 12;
    if (weekIndex <= 19) return 1;
    if (weekIndex <= 21) return 2; // 寒假
    if (weekIndex <= 24) return 2;
    if (weekIndex <= 28) return 3;
    if (weekIndex <= 32) return 4;
    if (weekIndex <= 36) return 5;
    return 6;
  },

  // 根据周序号和月份计算 day
  _calculateDayForWeek(weekIndex, month) {
    // 简化：每月按 4 周算，每月第 1 周 day=1
    const weekInMonth = ((weekIndex - 1) % 4) + 1;
    return (weekInMonth - 1) * 7 + 1;
  },

  // 考试叙事文本
  _getExamNarrative(examCount, examInfo) {
    const examNarratives = {
      1: `年级组长在办公室递来一沓试卷："明天全校统一月考，各班做好准备。"\n\n你接过试卷袋，心里默默盘算——这是孩子们开学以来的第一次正式考试。\n\n不管结果如何，这都是一次重要的摸底。`,
      2: `期中考试的通知贴在了公告栏上。\n\n这一次考试范围比月考大得多，涵盖了半个学期的内容。年级组要求各班做好考前动员。`,
      3: `第二次月考如期而至。\n\n和上一次相比，你对学生们的了解加深了不少。`,
      4: `期末考试的钟声即将敲响。\n\n这是上学期的收官之战，也是对整个学期教学成果的检验。`,
      5: `一模来了。\n\n高三下学期，第一次模拟考试。所有人都知道，一模的成绩最接近高考水平。`,
      6: `二模紧随其后。\n\n距离高考只剩不到一百天。二模的意义在于查缺补漏。`,
      7: `三模，最后一次模拟考试。\n\n距离高考只有一个月了。三模通常偏简单，目的是给学生建立信心。`,
      8: `高考。\n\n十二年的寒窗苦读，浓缩在这两天。\n\n你站在校门口，看着学生们一个个走进考场。能做的都做了。剩下的，交给他们自己。`,
    };
    return examNarratives[examCount] || `${examInfo.name}到了。`;
  },

  // 周制行动点版 - 主操作入口
  // 替代原 performAction 的 AP 版本
  performWeeklyAction(state, actionId) {
    const action = GameData.actions.find((a) => a.id === actionId);
    if (!action) return state;
    // AP / 周限制检查
    if (!_canAffordAction(state, action)) return state;

    const newState = { ...state };

    // 扣除 AP
    const apCost = action.cost?.ap || 0;
    newState.actionPoints = Math.max(0, (newState.actionPoints || 0) - apCost);

    // 数值R3：按分类累计 AP 消耗（供结局过程门控，如 elite 需累计教学投入）
    if (!newState.actionStatTotal) newState.actionStatTotal = { 教学: 0, 关怀: 0, 管理: 0 };
    newState.actionStatTotal[action.category] = (newState.actionStatTotal[action.category] || 0) + apCost;

    // 记录本周最后执行的操作（供 requiredAction 事件判定）
    newState.lastWeekAction = actionId;

    // 应用效果
    const effect = action.effect || {};
    // 谈心/联系家长/观察：效果由 endTalk / endCallParent / observeClass 对目标学生结算，
    // 这里不重复执行 studentMental / studentObedience / insightExp 分支（避免作用域错误 + 洞察双算）
    const isSpecialFlow = actionId === 'talk_student' || actionId === 'call_parent' || actionId === 'observe';
    if (effect.apGain) {
      newState.actionPoints = Math.min(newState.maxActionPoints || 14, newState.actionPoints + effect.apGain);
    }
    // 数值R3：行动带来的成绩增益走软封顶阻尼
    if (effect.classGrades)
      newState.classGrades = _clamp(
        newState.classGrades + _dampCgGain(newState.classGrades, effect.classGrades),
        0,
        100
      );
    if (effect.cohesion) newState.cohesion = _clamp(newState.cohesion + effect.cohesion, 0, 100);
    if (effect.studentMental && !isSpecialFlow) {
      newState.students = newState.students.map((s) => ({
        ...s,
        stats: { ...s.stats, mental: _clamp(s.stats.mental + effect.studentMental, 0, 100) },
      }));
    }
    if (effect.studentObedience && !isSpecialFlow) {
      newState.students = newState.students.map((s) => ({
        ...s,
        stats: { ...s.stats, obedience: _clamp(s.stats.obedience + effect.studentObedience, 0, 100) },
      }));
    }
    if (effect.mental) newState.mental = _clamp(newState.mental + effect.mental, 0, newState.maxMental);
    if (effect.energy) newState.energy = _clamp(newState.energy + effect.energy, 0, newState.maxEnergy);

    // 经验值
    if (effect.teachingExp) {
      newState.teachingExp = (newState.teachingExp || 0) + effect.teachingExp;
      while (newState.teachingExp >= 45) {
        newState.teachingExp -= 45;
        newState.teaching = Math.min(10, (newState.teaching || 1) + 1);
        newState.storyLog = _trimLog([
          ...newState.storyLog,
          { id: _uid('teach_up'), type: 'system', text: '【教学能力提升】' },
        ]);
      }
    }
    if (effect.insightExp && !isSpecialFlow) {
      newState.insightExp = (newState.insightExp || 0) + effect.insightExp;
      while (newState.insightExp >= 45) {
        newState.insightExp -= 45;
        newState.insight = Math.min(10, (newState.insight || 1) + 1);
        newState.storyLog = _trimLog([
          ...newState.storyLog,
          { id: _uid('insight_up'), type: 'system', text: '【洞察能力提升】' },
        ]);
      }
    }
    // 联系家长的管理经验由 endCallParent 统一结算，此处不重复加
    if (effect.managementExp && actionId !== 'call_parent') {
      newState.managementExp = (newState.managementExp || 0) + effect.managementExp;
      while (newState.managementExp >= 45) {
        newState.managementExp -= 45;
        newState.management = Math.min(10, (newState.management || 1) + 1);
        newState.storyLog = _trimLog([
          ...newState.storyLog,
          { id: _uid('mgmt_up'), type: 'system', text: '【管理能力提升】' },
        ]);
      }
    }
    // 观察 / 班会算"管纪律"
    if (actionId === 'observe' || actionId === 'class_meeting') {
      newState.daysSinceDiscipline = 0;
      newState.disciplineWarning = false;
    }
    // 班会限 1 次
    if (actionId === 'class_meeting') {
      newState.classMeetingThisWeek = true;
    }

    // 为"直接结算"类操作（批改作业）生成操作叙事
    // 班会不走这里——它走 startClassMeeting → handleClassMeetingTheme 的主题选择流程，避免重复叙事
    if (actionId === 'correct_homework') {
      const narrative = this.generateActionNarrative(newState, actionId);
      if (narrative) {
        newState.storyLog = _trimLog([
          ...newState.storyLog,
          {
            id: _uid('action_' + actionId),
            type: 'narrator',
            text: narrative,
          },
        ]);
      }
    }

    // 批改作业随机触发事件（~10%，接通随机事件池）
    if (actionId === 'correct_homework' && Math.random() < 0.1) {
      const event = _pickEvent(newState, _randomEventPool, 'correct_homework');
      if (event) {
        newState.currentEvent = event;
        newState.phase = 'event';
        return newState;
      }
    }

    return newState;
  },

  // 学生类型分类（用于作业影响）
  _studentType(id) {
    const diligent = [1, 3, 6, 8, 9]; // 自觉型
    const lazy = [2, 7, 10]; // 放纵型
    if (diligent.includes(id)) return 'diligent';
    if (lazy.includes(id)) return 'lazy';
    return 'middle';
  },

  // 每月天数（高三学年：9月~次年6月）
  daysInMonth: {
    9: 30,
    10: 31,
    11: 30,
    12: 31,
    1: 31,
    2: 28,
    3: 31,
    4: 30,
    5: 31,
    6: 30,
    7: 31,
    8: 31,
  },

  // 月份顺序（高三学年从9月开始，跨年到次年6月）
  monthOrder: [9, 10, 11, 12, 1, 2, 3, 4, 5, 6],

  // 获取当前月份的天数
  getDaysInMonth(month) {
    return this.daysInMonth[month] || 30;
  },
  // 生成操作剧情描述
  generateActionNarrative(state, actionId) {
    const students = state.students;
    const topStudent = students.reduce((a, b) => (a.stats.grades > b.stats.grades ? a : b));
    const bottomStudent = students.reduce((a, b) => (a.stats.grades < b.stats.grades ? a : b));
    const randomStudent = students[Math.floor(Math.random() * students.length)];
    const randomStudent2 = students[Math.floor(Math.random() * students.length)];
    const _ta = (s) => (s.gender === '女' ? '她' : '他');
    const randomTa = _ta(randomStudent);

    switch (actionId) {
      case 'class_meeting': {
        const lowCohesion = state.cohesion < 40;
        let theme;
        if (lowCohesion) {
          theme = {
            name: '班级建设',
            text: '你让大家自由发言，说说对班级的建议和期望。一开始没人敢说话，后来渐渐活跃起来。',
            effect: '有人提议搞学习小组，有人建议多组织集体活动，气氛很热烈。',
          };
        } else {
          theme = {
            name: '励志动员',
            text: '你站在讲台上，给大家讲了几个往届学长学姐的故事——有人从年级两百名冲进前五十，有人咬牙坚持最后三个月逆袭成功。',
            effect: '教室里的气氛渐渐热烈起来，不少学生的眼睛里燃起了斗志。',
          };
        }
        return `班会课开始了。你关上教室门，转过身面对全班。\n\n「今天的班会主题是——${theme.name}。」\n\n${theme.text}\n\n${theme.effect}\n\n下课铃响的时候，你感觉和学生们之间的距离好像又近了一点。`;
      }

      case 'correct_homework': {
        const findings = [
          `${topStudent.name}的作业一如既往地工整，每道题都写得清清楚楚。${bottomStudent.name}的作业本上大片空白，显然是不会做。`,
          `你发现${randomStudent.name}和${randomStudent2.name}的作业错得一模一样，连错误的步骤都完全相同——明显是抄的。`,
          `有几道题全班错得都很集中，看来这个知识点你讲得还不够清楚，下次课得再强调一下。`,
          `${randomStudent.name}的作业进步很大，字迹比以前工整多了，正确率也提高了不少。你在${randomTa}的本子上写了一句「继续加油」。`,
        ];
        const finding = findings[Math.floor(Math.random() * findings.length)];
        return `办公室里很安静，只有笔尖划过纸面的沙沙声。\n\n你一本一本地批改着学生的作业，红笔在纸上游走。有的作业赏心悦目，有的则让人头疼。你一边改一边在旁边的本子上记下普遍存在的问题，准备下次课集中讲解。\n\n${finding}\n\n改完最后一本，你揉了揉有些发酸的眼睛，把作业本按学号整理好。`;
      }

      default:
        return null;
    }
  },

  // 开始谈心（打开学生选择列表）
  startTalk(state) {
    if (state.phase !== 'playing') return state;

    return {
      ...state,
      phase: 'talk',
      talkState: {
        step: 'select', // select | opening | topics | response | closing
        studentId: null,
        opening: null,
        currentTopic: null,
        response: null,
        closing: null,
        effect: null,
      },
    };
  },

  // 选择谈心学生
  selectTalkStudent(state, studentId) {
    if (state.phase !== 'talk' || !state.talkState) return state;

    // 背景板学生：走轻量谈心分支（无个人线，文案由 bgInteraction 生成）
    if (isBgStudent(studentId)) {
      const bg = getBgStudent(studentId);
      if (!bg) return state;
      const trust = state.trustMap[studentId] || 20;
      return {
        ...state,
        talkState: {
          ...state.talkState,
          step: 'opening',
          studentId: studentId,
          opening: getBgOpening(bg, trust),
          _trustBefore: state.trustMap[studentId] || 0,
        },
      };
    }

    const student = state.students.find((s) => s.id === studentId);
    if (!student) return state;

    const trust = state.trustMap[studentId] || 20;
    const opening = TalkData.getOpening(studentId, trust, student.stats.mental);

    return {
      ...state,
      talkState: {
        ...state.talkState,
        step: 'opening',
        studentId: studentId,
        opening: opening,
        _trustBefore: state.trustMap[studentId] || 0,
      },
    };
  },

  // 谈心结束语（背景板走轻量文案，主要学生走 TalkData）
  _getTalkClosing(state) {
    const { studentId, effect } = state.talkState;
    if (isBgStudent(studentId)) {
      return getBgClosing(getBgStudent(studentId), effect || {});
    }
    return TalkData.getClosing(studentId, effect || {});
  },

  // 谈心继续（从开场到话题选择）
  advanceTalk(state) {
    if (state.phase !== 'talk' || !state.talkState) return state;

    const { step } = state.talkState;

    if (step === 'opening') {
      return {
        ...state,
        talkState: {
          ...state.talkState,
          step: 'topics',
        },
      };
    }

    if (step === 'response') {
      // 如果有路径选项，先进入选项阶段；否则直接进入结束
      if (state.talkState._pathOptions && state.talkState._pathOptions.length > 0) {
        return {
          ...state,
          talkState: {
            ...state.talkState,
            step: 'options',
          },
        };
      }
      const closing = this._getTalkClosing(state);
      return {
        ...state,
        talkState: {
          ...state.talkState,
          step: 'closing',
          closing: closing,
        },
      };
    }

    if (step === 'options') {
      // 从选项阶段到结束（选项已被选择）
      const closing = this._getTalkClosing(state);
      return {
        ...state,
        talkState: {
          ...state.talkState,
          step: 'closing',
          closing: closing,
        },
      };
    }

    return state;
  },

  // 选择路径选项
  selectPathOption(state, optionIndex) {
    if (state.phase !== 'talk' || !state.talkState) return state;
    if (state.talkState.step !== 'options') return state;

    const options = state.talkState._pathOptions;
    if (!options || optionIndex < 0 || optionIndex >= options.length) return state;

    const chosenOption = options[optionIndex];

    // 合并选项的额外效果到已有 effect
    const updatedEffect = { ...(state.talkState.effect || {}) };
    if (chosenOption.effects) {
      Object.keys(chosenOption.effects).forEach((key) => {
        updatedEffect[key] = (updatedEffect[key] || 0) + chosenOption.effects[key];
      });
    }

    return {
      ...state,
      talkState: {
        ...state.talkState,
        _chosenOption: chosenOption,
        effect: updatedEffect,
      },
    };
  },

  // 选择谈心话题
  selectTalkTopic(state, topicId) {
    if (state.phase !== 'talk' || !state.talkState) return state;
    if (state.talkState.step !== 'topics') return state;

    const { studentId } = state.talkState;
    const trust = state.trustMap[studentId] || 20;

    // 背景板学生：轻量话题回应（不进 TalkData 主链路，无事件/路径话题）
    if (isBgStudent(studentId)) {
      const bg = getBgStudent(studentId);
      const result = bg ? getBgResponse(bg, topicId) : null;
      if (!result) return state;
      return {
        ...state,
        talkState: {
          ...state.talkState,
          step: 'response',
          currentTopic: topicId,
          response: result,
          effect: result.response.effect,
          _pathOptions: null,
          _chosenOption: null,
        },
      };
    }

    // 如果是事件话题，传递事件名称用于对话定制
    let eventTitle = null;
    if (topicId.startsWith('event_')) {
      const eventId = topicId.replace(/^event_/, '');
      const evt = _getAllEvents().find((e) => e.id === eventId);
      eventTitle = evt ? evt.title : null;
    }

    // 获取发展路径和谈心历史
    const devPath = (state.developmentPaths && state.developmentPaths[studentId]) || {
      path: 'undecided',
      stage: 'exploring',
      pathTalkCount: 0,
      leaningPath: null,
    };
    const talkHist = (state.talkHistory && state.talkHistory[studentId]) || null;

    const result = TalkData.getResponse(studentId, topicId, trust, {
      eventTitle,
      developmentPath: devPath,
      talkHistory: talkHist,
    });
    if (!result) return state;

    // 替换学科占位符
    const subjectInfo = this.getPlayerSubjectInfo(state);
    let playerLine = result.playerLine || '';
    playerLine = playerLine.replace(/__SUBJECT__/g, subjectInfo.name);
    const modifiedResult = { ...result, playerLine };

    return {
      ...state,
      talkState: {
        ...state.talkState,
        step: 'response',
        currentTopic: topicId,
        response: modifiedResult,
        effect: result.response.effect,
        // 存储选项列表供后续路径选择使用
        _pathOptions: result.options || null,
        _chosenOption: null,
      },
    };
  },

  // 结束谈心
  endTalk(state) {
    if (state.phase !== 'talk' || !state.talkState) return state;

    const { studentId, effect } = state.talkState;
    let newState = { ...state };

    // 增加互动次数
    const currentInteractions = newState.studentInteractions[studentId] || 0;
    newState.studentInteractions = {
      ...newState.studentInteractions,
      [studentId]: currentInteractions + 1,
    };

    // ===== 写入谈心历史 (v3) =====
    const currentTopicId = state.talkState.currentTopic;
    const currentAbsDay = newState.absoluteDay || newState.day;
    if (!newState.talkHistory) newState.talkHistory = {};
    if (!newState.talkHistory[studentId]) {
      newState.talkHistory[studentId] = {
        _meta: { totalTalks: 0, lastTalkDay: null, lastTalkTopicId: null, evolvedTopics: [], pathTalkCount: 0 },
      };
    }
    // 兜底：旧存档的 talkHistory 条目可能缺少 _meta 字段
    if (!newState.talkHistory[studentId]._meta) {
      newState.talkHistory[studentId]._meta = {
        totalTalks: 0,
        lastTalkDay: null,
        lastTalkTopicId: null,
        evolvedTopics: [],
        pathTalkCount: 0,
      };
    }
    const thMeta = newState.talkHistory[studentId]._meta;
    thMeta.totalTalks++;
    thMeta.lastTalkDay = currentAbsDay;
    thMeta.lastTalkTopicId = currentTopicId;

    if (currentTopicId) {
      if (!newState.talkHistory[studentId][currentTopicId]) {
        newState.talkHistory[studentId][currentTopicId] = {
          timesExplored: 0,
          lastExploredDay: null,
          deepestResponseIndex: -1,
          evolvedTo: null,
          pathLinked: false,
        };
      }
      const topicRec = newState.talkHistory[studentId][currentTopicId];
      topicRec.timesExplored++;
      topicRec.lastExploredDay = currentAbsDay;
      // 记录最深触达的回应索引
      const respIdx = state.talkState.response ? state.talkState.response._responseIndex || 0 : 0;
      topicRec.deepestResponseIndex = Math.max(topicRec.deepestResponseIndex, respIdx);
    }

    // ===== 处理路径效果 (pathEffect) =====
    const chosenOption = state.talkState._chosenOption;
    if (chosenOption && chosenOption.pathEffect) {
      if (!newState.developmentPaths) newState.developmentPaths = {};
      if (!newState.developmentPaths[studentId]) {
        newState.developmentPaths[studentId] = {
          path: 'undecided',
          stage: 'exploring',
          pathTalkCount: 0,
          leaningPath: null,
          decidedDay: null,
          exploredPaths: [],
          lastPathTalkDay: null,
        };
      }
      const pd = newState.developmentPaths[studentId];
      pd.pathTalkCount++;
      pd.lastPathTalkDay = currentAbsDay;
      // 标记话题为路径关联
      if (newState.talkHistory[studentId] && newState.talkHistory[studentId][currentTopicId]) {
        newState.talkHistory[studentId][currentTopicId].pathLinked = true;
      }
      // 记录探索过的路径
      if (!pd.exploredPaths.includes(chosenOption.pathEffect)) {
        pd.exploredPaths.push(chosenOption.pathEffect);
      }
      // 更新倾向
      if (pd.stage === 'exploring' && pd.pathTalkCount >= 3) {
        pd.stage = 'leaning';
        pd.leaningPath = chosenOption.pathEffect;
      } else if (pd.stage === 'exploring') {
        pd.leaningPath = chosenOption.pathEffect;
      }
      // commitPath: 确认路径
      if (chosenOption.commitPath && pd.stage !== 'final') {
        const oldPath = pd.path;
        pd.path = chosenOption.pathEffect;
        pd.stage = 'committed';
        pd.decidedDay = currentAbsDay;
        pd.leaningPath = chosenOption.pathEffect;
        // 叙事日志
        const student = newState.students.find((s) => s.id === studentId);
        const sname = student ? student.name : '学生';
        const pathNames = {
          gaokao: '普通高考',
          competition: '学科竞赛',
          sports_recommendation: '体育保送',
          art_exam: '艺考/文科方向',
          study_abroad: '出国留学',
          vocational: '职业教育',
        };
        newState.storyLog = _trimLog([
          ...newState.storyLog,
          {
            id: _uid('path_commit'),
            type: 'system',
            text:
              '【方向确定】' +
              sname +
              '决定走' +
              (pathNames[chosenOption.pathEffect] || chosenOption.pathEffect) +
              '的方向。',
          },
        ]);
      }
      // 更新 talkHistory._meta.pathTalkCount
      if (newState.talkHistory[studentId]) {
        if (!newState.talkHistory[studentId]._meta) {
          newState.talkHistory[studentId]._meta = {
            totalTalks: 0,
            lastTalkDay: null,
            lastTalkTopicId: null,
            evolvedTopics: [],
            pathTalkCount: 0,
          };
        }
        newState.talkHistory[studentId]._meta.pathTalkCount = pd.pathTalkCount;
      }
    }

    // 应用效果
    if (effect) {
      // 更新好感度
      if (effect.trust) {
        const currentTrust = newState.trustMap[studentId] || 20;
        const maxTrust = getTrustMax(studentId);
        newState.trustMap = {
          ...newState.trustMap,
          [studentId]: Math.max(0, Math.min(maxTrust, currentTrust + effect.trust)),
        };
      }

      // 更新学生心理状态
      if (effect.mental) {
        newState.students = newState.students.map((s) => {
          if (s.id !== studentId) return s;
          return {
            ...s,
            stats: {
              ...s.stats,
              mental: Math.max(0, Math.min(100, s.stats.mental + effect.mental)),
            },
          };
        });
      }

      // 更新学生成绩
      if (effect.grades) {
        newState.students = newState.students.map((s) => {
          if (s.id !== studentId) return s;
          return {
            ...s,
            stats: {
              ...s.stats,
              grades: Math.max(0, Math.min(100, s.stats.grades + effect.grades)),
            },
          };
        });
        // 更新班级平均成绩（轻微）
        newState.classGrades = Math.min(100, newState.classGrades + effect.grades * 0.05);
      }
    }

    // ===== 谈心中断回落机制 =====
    // 如果该学生正处于演讲回落期，谈心可以拉回状态
    const comedowns = { ...(newState.speechComedowns || {}) };
    if (comedowns[studentId] && !comedowns[studentId].resolved) {
      const cd = comedowns[studentId];
      // 恢复部分心理值（补偿回落扣减的一半）
      const recovery = Math.ceil(cd.penalty / 2);
      newState.students = newState.students.map((s) => {
        if (s.id !== studentId) return s;
        return {
          ...s,
          stats: {
            ...s.stats,
            mental: Math.min(100, s.stats.mental + recovery),
          },
        };
      });
      comedowns[studentId] = { ...cd, resolved: true };
      newState.speechComedowns = comedowns;
      const student = newState.students.find((s) => s.id === studentId);
      if (student) {
        newState.storyLog = _trimLog([
          ...newState.storyLog,
          {
            id: _uid('comedown_interrupt'),
            type: 'system',
            text: `【鸡血续命】你的谈心把${student.name}从回落期拉了回来。${student.gender === '女' ? '她' : '他'}的状态明显好了一些。`,
          },
        ]);
      }
    }

    // 洞察经验累积（每次谈心 +1 经验）
    newState.insightExp = (newState.insightExp || 0) + 1;
    if (newState.insightExp >= 45) {
      newState.insightExp -= 45;
      newState.insight = Math.min(10, newState.insight + 1);
      newState.storyLog = _trimLog([
        ...newState.storyLog,
        {
          id: _uid('insight_up'),
          type: 'system',
          text: '【洞察能力提升】与学生的深入交流让你更善于察觉他们内心的波动。',
        },
      ]);
    }

    // 将谈心对话记录写入主对话记录
    // 背景板学生不在 state.students 中，从数据源取姓名
    const student = isBgStudent(studentId)
      ? getBgStudent(studentId)
      : newState.students.find((s) => s.id === studentId);
    const studentName = student ? student.name : '学生';
    const talkLogEntries = [];

    // 谈心开始标记
    talkLogEntries.push({
      id: _uid('talk_start'),
      type: 'narrator',
      text: `你找${studentName}谈了谈心……`,
    });

    // 开场白（旁白 + 学生台词）
    if (state.talkState.opening) {
      if (state.talkState.opening.text) {
        talkLogEntries.push({
          id: _uid('talk_opening_narrator'),
          type: 'narrator',
          text: state.talkState.opening.text,
        });
      }
      if (state.talkState.opening.studentLine) {
        talkLogEntries.push({
          id: _uid('talk_opening_student'),
          type: 'dialogue',
          speaker: studentName,
          speakerType: 'student',
          text: state.talkState.opening.studentLine,
        });
      }
    }

    // 对话主体（玩家台词 + 反应 + 学生回应）
    if (state.talkState.response) {
      if (state.talkState.response.playerLine) {
        talkLogEntries.push({
          id: _uid('talk_response_player'),
          type: 'dialogue',
          speaker: '你',
          speakerType: 'self',
          text: state.talkState.response.playerLine,
        });
      }
      if (state.talkState.response.response && state.talkState.response.response.reaction) {
        talkLogEntries.push({
          id: _uid('talk_response_reaction'),
          type: 'narrator',
          text: state.talkState.response.response.reaction,
        });
      }
      if (state.talkState.response.response && state.talkState.response.response.studentLine) {
        talkLogEntries.push({
          id: _uid('talk_response_student'),
          type: 'dialogue',
          speaker: studentName,
          speakerType: 'student',
          text: state.talkState.response.response.studentLine,
        });
      }
    }

    // 结束语（旁白）
    if (state.talkState.closing) {
      talkLogEntries.push({
        id: _uid('talk_closing'),
        type: 'narrator',
        text: state.talkState.closing,
      });
    }

    // 谈心总结
    talkLogEntries.push({
      id: _uid('talk_summary'),
      type: 'narrator',
      text: `这次谈心让你对${studentName}有了更深的了解。`,
    });

    // 路线2-D 关系涟漪：普通谈心显著走近该生时，沿班级关系网带动其羁绊同学
    {
      const _before = (state.talkState && state.talkState._trustBefore) || 0;
      const _gain = (newState.trustMap[studentId] || 0) - _before;
      const _ripple = buildBondRipple(newState, studentId, _gain);
      if (_ripple.changed) {
        newState.trustMap = _ripple.trustMap;
        newState.students = _ripple.students;
      }
      if (_gain >= 6) {
        const _txt = rippleNarration(studentName, _ripple);
        if (_txt) talkLogEntries.push({ id: _uid('bond_ripple'), type: 'system', text: `【关系涟漪】${_txt}` });
      }
    }
    newState.storyLog = _trimLog([...newState.storyLog, ...talkLogEntries]);

    // 随机触发事件（10%概率，比普通操作低）
    if (Math.random() < 0.1 && newState.phase === 'talk') {
      const event = _pickEvent(newState, _randomEventPool, 'talk_student');
      if (event) {
        newState.currentEvent = event;
        newState.phase = 'event';
        newState.talkState = null;
        return newState;
      }
    }

    // 检查特质转变 —— 只检查本次谈心的对象，不扫描全班
    const traitResult = UnlockSystem.applyTraitTransformations(newState, [studentId]);
    if (traitResult.transforms.length > 0) {
      newState = traitResult.state;
      // 洞察等级≥3才能察觉学生的特质变化
      if ((newState.insight || 1) >= 3) {
        newState.storyLog = _trimLog([
          ...newState.storyLog,
          {
            id: _uid('trait'),
            type: 'system',
            text: `【学生成长】\n${traitResult.transforms.join('\n')}`,
          },
        ]);
      }
    }

    // 谈心结束，回到游戏
    newState.phase = 'playing';

    newState.talkState = null;
    return newState;
  },

  // 取消谈心
  cancelTalk(state) {
    if (state.phase !== 'talk') return state;
    return {
      ...state,
      phase: 'playing',
      talkState: null,
    };
  },

  // ========== 联系家长流程 ==========
  // 开始联系家长（打开学生选择列表）
  startCallParent(state) {
    if (state.phase !== 'playing') return state;

    return {
      ...state,
      phase: 'call_parent',
      callParentState: {
        step: 'select',
        studentId: null,
      },
    };
  },

  // 选择要联系家长的学生
  selectCallParentStudent(state, studentId) {
    if (state.phase !== 'call_parent' || !state.callParentState) return state;

    const student = state.students.find((s) => s.id === studentId);

    // 背景板学生：轻量通话（短对话 + 轻量反馈，不读 stats，无随机事件触发）
    if (!student && isBgStudent(studentId)) {
      const bg = getBgStudent(studentId);
      if (!bg) return state;
      const { dialogLines, effect } = getBgCallDialog(bg);
      return {
        ...state,
        callParentState: {
          step: 'call',
          studentId,
          dialogLines,
          dialogIndex: 0,
          effect,
        },
      };
    }

    if (!student) return state;

    const trust = state.trustMap[studentId] || 20;
    const grades = student.stats.grades;
    const obedience = student.stats.obedience;

    // 对话变体池，每种学生类型 3 套，随机抽取
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    let dialogLines = [];
    let effect = { managementExp: 2, trust: 0, mental: 0, grades: 0 };

    if (grades >= 85) {
      // 学霸家长 — 3 套变体
      const variants = [
        [
          { speaker: '你', text: `您好，请问是${student.name}的家长吗？我是高三（7）班的班主任。` },
          { speaker: '家长', text: '啊老师您好！是不是孩子在学校出什么事了？' },
          {
            speaker: '你',
            text: `您别担心，不是坏事。${student.name}最近表现很好，学习成绩一直很稳定，我特意打电话来表扬一下。`,
          },
          { speaker: '家长', text: '哎呀谢谢老师！这孩子从小就不用我们操心，就是太要强了，我们也怕__TA__压力太大。' },
          { speaker: '你', text: '您说得对，__TA__确实对自己要求很高。您平时也多和__TA__聊聊，别让__TA__绷得太紧了。' },
          { speaker: '家长', text: '好的好的，谢谢老师关心！我们一定注意。' },
        ],
        [
          { speaker: '你', text: `您好，是${student.name}的家长吧？我是班主任，想跟您聊聊孩子最近的情况。` },
          { speaker: '家长', text: '老师好！是不是__TA__最近状态有什么变化？' },
          {
            speaker: '你',
            text: `${student.name}成绩一直名列前茅，但我注意到__TA__有时候会给自己太大压力。想提醒您在家也多关注__TA__的情绪。`,
          },
          { speaker: '家长', text: '是的，__TA__经常学到很晚，我们说__TA__也不听。老师您说的话__TA__比较能听进去。' },
          { speaker: '你', text: '那我找机会跟__TA__聊聊。优秀很重要，但健康快乐才是第一位的。' },
          { speaker: '家长', text: '老师您说得太对了！有您这样的班主任，我们真的很放心。' },
        ],
        [
          { speaker: '你', text: `${student.name}家长您好，我是班主任。今天打电话主要是反馈一下孩子近期的学习情况。` },
          { speaker: '家长', text: '老师好，__TA__最近怎么样？有没有什么需要我们配合的？' },
          {
            speaker: '你',
            text: `${student.name}在班上一直是标杆，成绩稳、态度认真。不过高三节奏紧，我怕__TA__把自己逼太紧，反而影响发挥。`,
          },
          { speaker: '家长', text: '嗯，__TA__最近确实话变少了，吃饭也不太积极。我们也不知道怎么帮__TA__。' },
          {
            speaker: '你',
            text: '您不用太焦虑，周末带__TA__出去放松一下就好。学习上的事交给我，咱们各自守好自己的阵地。',
          },
          { speaker: '家长', text: '好的老师，有您这番话我就踏实多了。' },
        ],
      ];
      dialogLines = pick(variants);
      effect = { managementExp: 2, trust: 3, mental: 2, grades: 1 };
    } else if (grades <= 45) {
      // 学渣家长 — 3 套变体
      const variants = [
        [
          { speaker: '你', text: `您好，请问是${student.name}的家长吗？我是高三（7）班的班主任。` },
          { speaker: '家长', text: '啊……老师您好，是不是这孩子又闯什么祸了？' },
          {
            speaker: '你',
            text: `倒也不是闯祸，就是${student.name}最近的学习状态不太好，成绩下滑得比较厉害，我想和您沟通一下。`,
          },
          { speaker: '家长', text: '唉老师，实话说，这孩子我们也管不了。说__TA__两句就顶嘴，根本听不进去。' },
          { speaker: '你', text: '您别急，高三压力大，孩子也需要时间适应。我们一起配合，慢慢引导，总会有进步的。' },
          { speaker: '家长', text: '……好吧老师，麻烦您多费心了。我们在家也尽量说说__TA__。' },
        ],
        [
          { speaker: '你', text: `${student.name}家长您好，我是班主任。想和您聊聊孩子最近的学习情况。` },
          { speaker: '家长', text: '老师……是不是成绩又退步了？我们也头疼得很。' },
          {
            speaker: '你',
            text: `成绩确实不太理想，但我更担心的是${student.name}的状态。__TA__最近上课经常走神，感觉心里有事。`,
          },
          { speaker: '家长', text: '最近家里确实有点事……可能影响了__TA__。老师，是我不够关注孩子。' },
          {
            speaker: '你',
            text: '您不用自责，高三的孩子本来就敏感。我这边多关注__TA__，您在家尽量少给__TA__压力，多鼓励。',
          },
          { speaker: '家长', text: '好，我记住了。谢谢老师，您辛苦了。' },
        ],
        [
          { speaker: '你', text: `您好，我是${student.name}的班主任，方便聊几分钟吗？` },
          { speaker: '家长', text: '老师好，您说。是不是这孩子在学校又偷懒了？' },
          {
            speaker: '你',
            text: `也不能说偷懒，${student.name}其实不笨，就是还没找到适合自己的学习方法。我想和家长商量一下，怎么帮__TA__建立信心。`,
          },
          { speaker: '家长', text: '老师您说吧，需要我们做什么？我们文化不高，辅导不了__TA__。' },
          {
            speaker: '你',
            text: '不需要您辅导功课，您能做的就是多关心__TA__的生活、少拿成绩说事。孩子心态好了，成绩自然会上来。',
          },
          { speaker: '家长', text: '行，老师说得有道理。我们试试。' },
        ],
      ];
      dialogLines = pick(variants);
      effect = { managementExp: 3, trust: -2, mental: -1, grades: 1 };
    } else if (obedience <= 40) {
      // 调皮学生家长 — 3 套变体
      const variants = [
        [
          { speaker: '你', text: `您好，请问是${student.name}的家长吗？我是高三（7）班的班主任。` },
          { speaker: '家长', text: '老师好！是不是这孩子又违反纪律了？您直接说，我回家收拾__TA__！' },
          {
            speaker: '你',
            text: `您先别激动。${student.name}其实很聪明，就是心思没完全放在学习上。我觉得如果引导得当，__TA__的潜力很大。`,
          },
          { speaker: '家长', text: '潜力？老师您别安慰我了，这孩子从小就让人头疼。' },
          {
            speaker: '你',
            text: '不是安慰，是真心话。__TA__反应快、动手能力强，只是还没找到学习的动力。我们一起想办法。',
          },
          { speaker: '家长', text: '……行，老师，您这么说我就放心了。我们一定配合。' },
        ],
        [
          { speaker: '你', text: `${student.name}家长您好，我是班主任。有些情况想跟您交流一下。` },
          { speaker: '家长', text: '老师您好！这孩子又给您添麻烦了吧？我早就跟__TA__说过，再不好好读书别回家了。' },
          {
            speaker: '你',
            text: `其实${student.name}最近有一些闪光点——上周课堂讨论__TA__发言很有见地，同学们都很惊讶。我想和您商量怎么把这个劲头保持下去。`,
          },
          { speaker: '家长', text: '真的？那孩子从来没跟我说过。老师，您觉得__TA__真能学好吗？' },
          {
            speaker: '你',
            text: '能的，关键是要让__TA__自己也相信。您在家试试少批评、多肯定，我在学校也帮__TA__找存在感。',
          },
          { speaker: '家长', text: '好，我听您的。以前确实批评太多了。' },
        ],
        [
          { speaker: '你', text: `您好，是${student.name}家长吗？我是新来的班主任，想跟您简单聊聊孩子。` },
          { speaker: '家长', text: '老师好，这孩子是不是让您操心了？我接到电话就猜到不是什么好事。' },
          {
            speaker: '你',
            text: `也不算坏事。${student.name}性格活泼，在班里人缘不错。就是上课有时候坐不住，我想了解一下__TA__在家的状态。`,
          },
          {
            speaker: '家长',
            text: '在家也一样，坐不住，一会儿摸摸这一会儿摸摸那。我和__TA__爸/妈都上班，没人管__TA__。',
          },
          {
            speaker: '你',
            text: '那我理解了。建议你们每天哪怕抽十五分钟陪__TA__聊聊学校的事，__TA__会感受到被关注的。',
          },
          { speaker: '家长', text: '行，老师，我们尽量安排。谢谢您这么上心。' },
        ],
      ];
      dialogLines = pick(variants);
      effect = { managementExp: 3, trust: 2, mental: 1, grades: 1 };
    } else {
      // 普通学生家长 — 3 套变体
      const variants = [
        [
          { speaker: '你', text: `您好，请问是${student.name}的家长吗？我是高三（7）班的班主任。` },
          { speaker: '家长', text: '老师您好！请问有什么事吗？' },
          {
            speaker: '你',
            text: `没什么特别的事，就是想和您聊聊${student.name}最近的情况。__TA__整体表现还不错，就是还有一些可以提升的空间。`,
          },
          { speaker: '家长', text: '哎呀老师您太负责了！我们平时工作忙，也顾不上__TA__，全靠老师了。' },
          { speaker: '你', text: '您客气了，这是我应该做的。您在家也多和孩子聊聊，高三这一年，心理状态很重要。' },
          { speaker: '家长', text: '好的好的，谢谢您提醒！我们一定注意。' },
        ],
        [
          { speaker: '你', text: `${student.name}家长您好，我是班主任。打扰您几分钟，想反馈一下孩子近况。` },
          { speaker: '家长', text: '老师好！__TA__最近在学校怎么样？没出什么问题吧？' },
          {
            speaker: '你',
            text: `没有大问题，${student.name}一直挺省心的。我就是想告诉您，__TA__最近在课堂上的参与度有所提高，值得鼓励。`,
          },
          { speaker: '家长', text: '是吗？那太好了！__TA__回家也不怎么说学校的事，我们也不太了解。' },
          {
            speaker: '你',
            text: '高三的孩子不太愿意跟家长倾诉，很正常。您可以偶尔问问__TA__有没有什么烦心事，不用太刻意。',
          },
          { speaker: '家长', text: '好，谢谢老师。有您这么细心，我们放心多了。' },
        ],
        [
          { speaker: '你', text: `您好，请问是${student.name}家长吗？我是高三（7）班班主任。` },
          { speaker: '家长', text: '老师好，有什么事您直说。' },
          {
            speaker: '你',
            text: `${student.name}这个孩子性格比较稳，成绩中等偏上。今天打电话主要是想了解一下，__TA__在家里的作息和情绪怎么样？`,
          },
          { speaker: '家长', text: '还行吧，每天按时回家，就是话不多，问__TA__什么都不太说。' },
          {
            speaker: '你',
            text: '高三阶段很多孩子都会这样，不一定是坏事。只要作息规律、情绪没有明显波动，就不用太担心。',
          },
          { speaker: '家长', text: '好的，听您这么一说我就放心了。有事随时打电话。' },
        ],
      ];
      dialogLines = pick(variants);
      effect = { managementExp: 2, trust: 2, mental: 1, grades: 0 };
    }

    // 根据学生性别替换代词占位符
    const ta = student.gender === '女' ? '她' : '他';
    dialogLines = dialogLines.map((line) => ({
      ...line,
      text: line.text.replace(/__TA__/g, ta),
    }));

    return {
      ...state,
      callParentState: {
        step: 'call',
        studentId,
        dialogLines,
        dialogIndex: 0,
        effect,
      },
    };
  },

  // 推进通话对话
  advanceCallParent(state) {
    if (state.phase !== 'call_parent' || !state.callParentState) return state;
    if (state.callParentState.step !== 'call') return state;

    const { dialogLines, dialogIndex } = state.callParentState;
    if (dialogIndex < dialogLines.length - 1) {
      return {
        ...state,
        callParentState: {
          ...state.callParentState,
          dialogIndex: dialogIndex + 1,
        },
      };
    }

    // 对话结束，应用效果
    return this.endCallParent(state);
  },

  // 结束联系家长
  endCallParent(state) {
    if (state.phase !== 'call_parent' || !state.callParentState) return state;

    const { studentId, effect } = state.callParentState;
    const newState = { ...state };

    // 应用效果
    if (effect.trust) {
      const currentTrust = newState.trustMap[studentId] || 20;
      const maxTrust = getTrustMax(studentId);
      newState.trustMap = {
        ...newState.trustMap,
        [studentId]: Math.max(0, Math.min(maxTrust, currentTrust + effect.trust)),
      };
    }
    // 增加互动次数
    const currentInteractions = newState.studentInteractions[studentId] || 0;
    newState.studentInteractions = {
      ...newState.studentInteractions,
      [studentId]: currentInteractions + 1,
    };
    if (effect.mental) {
      newState.students = newState.students.map((s) => {
        if (s.id !== studentId) return s;
        return {
          ...s,
          stats: {
            ...s.stats,
            mental: Math.max(0, Math.min(100, s.stats.mental + effect.mental)),
          },
        };
      });
    }
    if (effect.grades) {
      newState.students = newState.students.map((s) => {
        if (s.id !== studentId) return s;
        return {
          ...s,
          stats: {
            ...s.stats,
            grades: Math.max(0, Math.min(100, s.stats.grades + effect.grades)),
          },
        };
      });
    }
    // 管理经验累积（联系家长 +managementExp 经验）
    if (effect.managementExp) {
      newState.managementExp = (newState.managementExp || 0) + effect.managementExp;
      while (newState.managementExp >= 45) {
        newState.managementExp -= 45;
        newState.management = Math.min(10, newState.management + 1);
        newState.storyLog = _trimLog([
          ...newState.storyLog,
          {
            id: _uid('management_up'),
            type: 'system',
            text: '【管理能力提升】与家长沟通的经验让你更懂得家校协作的艺术。',
          },
        ]);
      }
    }

    // 将通话对话记录写入主对话记录
    // 背景板学生不在 state.students 中，从数据源取姓名
    const student = isBgStudent(studentId)
      ? getBgStudent(studentId)
      : newState.students.find((s) => s.id === studentId);
    const dialogLines = newState.callParentState.dialogLines || [];

    // 通话开始标记
    const callLogEntries = [
      {
        id: _uid('call_start'),
        type: 'narrator',
        text: `📞 你拨通了${student ? student.name : '学生'}家长的电话……`,
      },
    ];

    // 逐条写入对话
    dialogLines.forEach((line, idx) => {
      const speakerType = line.speaker === '你' ? 'self' : 'parent';
      callLogEntries.push({
        id: _uid('call_dialog') + '_' + idx,
        type: 'dialogue',
        speaker: line.speaker === '你' ? '你' : `${student.name}家长`,
        speakerType: speakerType,
        text: line.text,
      });
    });

    // 通话结束标记
    callLogEntries.push({
      id: _uid('call_end'),
      type: 'narrator',
      text: `你挂了电话，在笔记本上记下了和${student.name}家长的沟通要点。\n\n家校沟通是个细活，急不得。`,
    });

    newState.storyLog = _trimLog([...newState.storyLog, ...callLogEntries]);

    // 联系家长随机触发事件（~10%，接通随机事件池）
    if (Math.random() < 0.1) {
      const event = _pickEvent(newState, _randomEventPool, 'call_parent');
      if (event) {
        newState.currentEvent = event;
        newState.phase = 'event';
        newState.callParentState = null;
        return newState;
      }
    }

    newState.phase = 'playing';
    newState.callParentState = null;
    newState.calledParentThisWeek = true;
    return newState;
  },

  // 取消联系家长
  cancelCallParent(state) {
    if (state.phase !== 'call_parent') return state;
    return {
      ...state,
      phase: 'playing',
      callParentState: null,
    };
  },

  // 观察班级
  observeClass(state) {
    if (state.phase !== 'playing') return state;

    let newState = { ...state };
    const _history = _evtSet(newState);

    // 调用解锁系统进行观察
    newState = UnlockSystem.observeStudents(newState);

    // 洞察经验累积（观察学生 +2 经验）
    newState.insightExp = (newState.insightExp || 0) + 2;
    if (newState.insightExp >= 45) {
      newState.insightExp -= 45;
      newState.insight = Math.min(10, newState.insight + 1);
      newState.storyLog = _trimLog([
        ...newState.storyLog,
        {
          id: _uid('insight_up'),
          type: 'system',
          text: '【洞察能力提升】持续的观察让你更善于发现学生们的细微变化。',
        },
      ]);
    }

    // 添加到剧情日志
    const results = newState.observeResults || [];
    let logText = '你站在讲台旁，默默观察着教室里的学生们。\n\n';
    if (results.length > 0) {
      results.forEach((r) => {
        logText += `· 你注意到了${r.name}——${r.insight}\n`;
      });
    } else {
      logText += '今天似乎没什么特别的发现。';
    }

    newState.storyLog = _trimLog([
      ...newState.storyLog,
      {
        id: _uid('observe'),
        type: 'narrator',
        text: logText,
      },
    ]);

    // 随机触发事件
    // 1) 先 roll 早读/晚自习专属事件池（20% 概率），先于常规事件判定
    if (Math.random() < 0.2) {
      // 根据周区间决定先查哪个池：晚自习事件通常在 W3+，早读事件在 W2+
      // 两池都查，合并候选后随机抽
      const tsPool = [];
      const week = newState.weekIndex || 1;
      if (week >= 2) {
        _earlyReadEventPool.forEach((e) => {
          if (!_history.has(e.id) && (!e.condition || e.condition(newState))) tsPool.push(e);
        });
      }
      if (week >= 3) {
        _eveningStudyEventPool.forEach((e) => {
          if (!_history.has(e.id) && (!e.condition || e.condition(newState))) tsPool.push(e);
        });
      }
      if (tsPool.length > 0) {
        const event = _resolveRandomStudents(tsPool[Math.floor(Math.random() * tsPool.length)]);
        if (event) {
          // 记录事件历史
          if (!_history.has(event.id)) {
            newState.eventHistory = [...newState.eventHistory, event.id];
            newState.eventHistoryDays = [...(newState.eventHistoryDays || []), newState.absoluteDay || newState.day];
            newState.eventHistoryStudents = [...(newState.eventHistoryStudents || []), event.involvedStudents || []];
          }
          newState.currentEvent = event;
          newState.phase = 'event';
          return newState;
        }
      }
    }
    // 2) 未命中专属池 → 走常规操作后事件（10%）
    if (Math.random() < 0.1) {
      const event = _pickEvent(newState, _randomEventPool, 'observe');
      if (event) {
        newState.currentEvent = event;
        newState.phase = 'event';
        return newState;
      }
    }

    // 观察结束，回到游戏
    return newState;
  },

  // 处理事件选择
  handleEventChoice(state, choiceIndex) {
    if (!state.currentEvent) return state;

    const choice = state.currentEvent.choices[choiceIndex];
    if (!choice) return state;

    // 支持概率分支：choice.resolve(state) 返回 { result, effect } 覆盖静态值
    // 用于"陪他在教室找"这类结果不确定的选择
    let resultText = choice.result;
    let effect = choice.effect;
    if (typeof choice.resolve === 'function') {
      const resolved = choice.resolve(state) || {};
      if (resolved.result) resultText = resolved.result;
      if (resolved.effect) effect = { ...choice.effect, ...resolved.effect };
    }

    let newState = { ...state };

    if (effect.management) {
      newState.management = Math.min(10, newState.management + effect.management);
    }
    if (effect.cohesion) {
      newState.cohesion = Math.max(0, Math.min(100, newState.cohesion + effect.cohesion));
    }
    if (effect.studentMental) {
      // 如果事件指定了涉及的学生，只影响这些学生；否则影响全班
      const involvedIds = state.currentEvent.involvedStudents || [];
      const applyToAll = involvedIds.length === 0;
      const involvedSet = new Set(involvedIds);
      newState.students = newState.students.map((s) => {
        if (!applyToAll && !involvedSet.has(s.id)) return s;
        return {
          ...s,
          stats: {
            ...s.stats,
            mental: Math.max(0, Math.min(100, s.stats.mental + effect.studentMental)),
          },
        };
      });
    }
    if (effect.studentMentalMap) {
      // 定向心态：只影响指定学生（个人线专用，避免全班心态漂移）
      const deltas = effect.studentMentalMap;
      newState.students = newState.students.map((s) => {
        const d = deltas[s.id];
        if (d === undefined) return s;
        return {
          ...s,
          stats: {
            ...s.stats,
            mental: Math.max(0, Math.min(100, (s.stats.mental || 0) + d)),
          },
        };
      });
    }
    if (effect.classGrades) {
      newState.classGrades = Math.min(100, Math.max(0, newState.classGrades + effect.classGrades));
    }
    // 处理学生服从度变化（作用于 involvedStudents，空数组=全班）
    if (effect.studentObedience) {
      const involvedIds = state.currentEvent.involvedStudents || [];
      const applyToAll = involvedIds.length === 0;
      const involvedSet = new Set(involvedIds);
      newState.students = newState.students.map((s) => {
        if (!applyToAll && !involvedSet.has(s.id)) return s;
        return {
          ...s,
          stats: {
            ...s.stats,
            obedience: Math.max(0, Math.min(100, (s.stats.obedience || 0) + effect.studentObedience)),
          },
        };
      });
    }
    // 处理涉及学生的信任度变化（trustInvolved 应用于所有 involvedStudents）
    if (effect.trustInvolved) {
      const involvedIds = state.currentEvent.involvedStudents || [];
      if (involvedIds.length > 0) {
        const newTrustMap = { ...newState.trustMap };
        involvedIds.forEach((sid) => {
          const maxTrust = getTrustMax(sid);
          newTrustMap[sid] = Math.max(0, Math.min(maxTrust, (newTrustMap[sid] || 0) + effect.trustInvolved));
        });
        newState.trustMap = newTrustMap;
      }
    }
    // 处理对老师精神/体力的影响
    if (effect.mental) {
      newState.mental = Math.max(0, Math.min(100, newState.mental + effect.mental));
    }
    if (effect.energy) {
      newState.energy = Math.max(0, Math.min(100, newState.energy + effect.energy));
    }
    // 处理对特定学生的信任度影响
    if (effect.trust) {
      const newTrustMap = { ...newState.trustMap };
      Object.keys(effect.trust).forEach((sid) => {
        const id = parseInt(sid);
        const delta = effect.trust[sid];
        const maxTrust = getTrustMax(id);
        newTrustMap[id] = Math.max(0, Math.min(maxTrust, (newTrustMap[id] || 0) + delta));
      });
      newState.trustMap = newTrustMap;
    }
    // 兼容 trustMap 字段（emergencyEvents 使用）
    if (effect.trustMap) {
      const newTrustMap = { ...newState.trustMap };
      Object.keys(effect.trustMap).forEach((sid) => {
        const id = parseInt(sid);
        const delta = effect.trustMap[sid];
        const maxTrust = getTrustMax(id);
        newTrustMap[id] = Math.max(0, Math.min(maxTrust, (newTrustMap[id] || 0) + delta));
      });
      newState.trustMap = newTrustMap;
    }
    // 处理 studentsApply：对全班学生应用心理/成绩/服从变化
    if (effect.studentsApply) {
      newState.students = newState.students.map((s) => {
        const newStats = { ...s.stats };
        if (effect.studentsApply.mental) {
          newStats.mental = Math.max(0, Math.min(100, newStats.mental + effect.studentsApply.mental));
        }
        if (effect.studentsApply.grades) {
          newStats.grades = Math.max(0, Math.min(100, newStats.grades + effect.studentsApply.grades));
        }
        if (effect.studentsApply.obedience) {
          newStats.obedience = Math.max(0, Math.min(100, newStats.obedience + effect.studentsApply.obedience));
        }
        return { ...s, stats: newStats };
      });
    }
    // 经验值系统：事件效果中的经验走累积系统（45经验升1级），不再直接加属性等级
    if (effect.teachingExp) {
      newState.teachingExp = (newState.teachingExp || 0) + effect.teachingExp;
      while (newState.teachingExp >= 45) {
        newState.teachingExp -= 45;
        newState.teaching = Math.min(10, newState.teaching + 1);
        newState.storyLog = _trimLog([
          ...newState.storyLog,
          {
            id: _uid('evt_teaching_up'),
            type: 'system',
            text: '【教学能力提升】这次事件的处理让你积累了宝贵的教学经验。',
          },
        ]);
      }
    }
    if (effect.insightExp) {
      newState.insightExp = (newState.insightExp || 0) + effect.insightExp;
      while (newState.insightExp >= 45) {
        newState.insightExp -= 45;
        newState.insight = Math.min(10, newState.insight + 1);
        newState.storyLog = _trimLog([
          ...newState.storyLog,
          {
            id: _uid('evt_insight_up'),
            type: 'system',
            text: '【洞察能力提升】这次事件让你对学生们的内心有了更深的理解。',
          },
        ]);
      }
    }
    if (effect.managementExp) {
      newState.managementExp = (newState.managementExp || 0) + effect.managementExp;
      while (newState.managementExp >= 45) {
        newState.managementExp -= 45;
        newState.management = Math.min(10, newState.management + 1);
        newState.storyLog = _trimLog([
          ...newState.storyLog,
          {
            id: _uid('evt_management_up'),
            type: 'system',
            text: '【管理能力提升】这次事件的处理让你的班级管理经验更加丰富。',
          },
        ]);
      }
    }
    if (effect.insightGain) {
      // 将 insightGain 转换为洞察经验（乘以5让事件奖励有感知，但不直接加等级）
      const expAmount = effect.insightGain * 5;
      newState.insightExp = (newState.insightExp || 0) + expAmount;
      while (newState.insightExp >= 45) {
        newState.insightExp -= 45;
        newState.insight = Math.min(10, newState.insight + 1);
        newState.storyLog = _trimLog([
          ...newState.storyLog,
          {
            id: _uid('evt_insight_up'),
            type: 'system',
            text: '【洞察能力提升】这次事件让你对学生们的内心有了更深的理解。',
          },
        ]);
      }
    }

    // 纪律冷却重置（突发事件中"重置纪律冷却"效果）
    if (effect.daysSinceDiscipline !== undefined) {
      newState.daysSinceDiscipline = effect.daysSinceDiscipline;
    }

    // 下周 AP 惩罚（如 burnout 事件硬扛选项）
    if (effect.apPenalty) {
      newState.nextWeekApPenalty = (newState.nextWeekApPenalty || 0) + effect.apPenalty;
    }

    // 约定系统：创建约定 / 延续约定 / 终止约定
    if (effect.createPact) {
      const newPact = createPact(newState, effect.createPact);
      newState.activePacts = [...(newState.activePacts || []), newPact];
    }
    if (effect.continuePact || effect.endPact) {
      newState.activePacts = applyPactChoiceEffect(newState, effect);
      newState.reviewingPactId = null;
    }

    // 链式事件：创建/延续/结束
    if (effect.setChain) {
      const newChain = createChainState(newState, effect.setChain);
      newState.chainStates = [...(newState.chainStates || []), newChain];
    }
    if (effect.continueChain || effect.endChain) {
      newState.chainStates = applyChainChoice(newState, effect);
    }

    // 深度对话发现：记录学生秘密（供谈心深度话题注入）
    if (effect.discoverSecret) {
      _applyDiscoverSecret(newState, effect);
    }
    // 记录事件及其发生日期（使用 absoluteDay 避免跨月计算错误）
    // 紧急事件已在 advanceWeek 步骤6 记录，此处仅记录未被提前登记的事件
    if (!newState.eventHistory.includes(state.currentEvent.id)) {
      newState.eventHistory = [...newState.eventHistory, state.currentEvent.id];
      newState.eventHistoryDays = [...(newState.eventHistoryDays || []), newState.absoluteDay || newState.day];
      newState.eventHistoryStudents = [
        ...(newState.eventHistoryStudents || []),
        state.currentEvent.involvedStudents || [],
      ];
    }

    // 突发事件余波：选择后记录，几周后在周叙事中触发后续
    if (choice.aftermath) {
      const am = choice.aftermath;
      const triggerWeek = (newState.weekIndex || 1) + (am.weeksLater || 2);
      const entry = {
        id: _uid('aftermath'),
        triggerWeek,
        sourceEvent: state.currentEvent.id,
        sourceChoice: choice.text,
      };
      if (am.text) {
        entry.text = am.text;
      }
      if (am.segs) {
        entry.segs = am.segs;
      }
      if (am.choice) {
        entry.choice = am.choice;
      }
      if (am.involvedStudents) {
        entry.involvedStudents = am.involvedStudents;
      }
      newState.pendingAftermaths = [...(newState.pendingAftermaths || []), entry];
    }

    // 事件中涉及的学生增加互动次数，同步解锁信息
    if (state.currentEvent.involvedStudents && state.currentEvent.involvedStudents.length > 0) {
      const newInteractions = { ...newState.studentInteractions };
      state.currentEvent.involvedStudents.forEach((sid) => {
        newInteractions[sid] = (newInteractions[sid] || 0) + 1;
      });
      newState.studentInteractions = newInteractions;
    }

    // 添加完整事件过程到剧情日志（描述 → 选择 → 结果）
    const eventLogEntries = [
      {
        id: _uid('event_scene') + '_0',
        type: 'narrator',
        text: `【${state.currentEvent.title}】\n\n${state.currentEvent.description}`,
      },
      {
        id: _uid('event_scene') + '_1',
        type: 'dialogue',
        speaker: '你',
        speakerType: 'self',
        text: choice.text,
      },
      {
        id: _uid('event_scene') + '_2',
        type: 'narrator',
        text: resultText,
      },
    ];
    newState.storyLog = _trimLog([...newState.storyLog, ...eventLogEntries]);

    // 事件结束后检查特质转变 —— 只检查受影响的学生
    // 如果事件指定了 involvedStudents，只检查这些学生；否则（involvedStudents 为空）检查全班
    const affectedIds =
      state.currentEvent.involvedStudents && state.currentEvent.involvedStudents.length > 0
        ? state.currentEvent.involvedStudents
        : null;
    if (affectedIds === null || affectedIds.length > 0) {
      const traitResult = UnlockSystem.applyTraitTransformations(newState, affectedIds);
      if (traitResult.transforms.length > 0) {
        newState = traitResult.state;
        // 洞察等级≥3才能察觉学生的特质变化
        if ((newState.insight || 1) >= 3) {
          newState.storyLog = _trimLog([
            ...newState.storyLog,
            {
              id: _uid('trait'),
              type: 'system',
              text: `【学生成长】\n${traitResult.transforms.join('\n')}`,
            },
          ]);
        }
      }
    }

    newState.currentEvent = null;
    // 周叙事延后：事件结束后检查是否有等待触发的考试
    if (newState.weekPendingExam) {
      newState.weekPendingExam = false;
      newState.phase = 'exam';
    } else if (newState.pendingEndingAfterEvent) {
      // 高考后的约定 followup 等挂起事件先播出，播完在此补判结局，
      // 避免关闭考试弹窗时结局直接顶掉未播剧情（P0-4）
      newState.pendingEndingAfterEvent = false;
      const delayedEnding = this.checkEnding(newState);
      if (delayedEnding) {
        newState.phase = 'ending';
        newState.ending = delayedEnding;
      } else {
        newState.phase = 'playing';
      }
    } else {
      newState.phase = 'playing';
    }

    return newState;
  },

  // ========== 班会主题选择流程 ==========
  // 班会主题选项
  classMeetingThemes: [
    {
      key: 'exam_mindset',
      name: '考后心态调整',
      text: '你没有讲大道理，而是和大家聊起了最近的考试——有人欢喜有人愁，但一次考试说明不了什么，关键是找到问题、调整状态。',
      effect: '几个考得不如意的同学抬起头，眼眶微红，但眼神里多了些坚定。',
    },
    {
      key: 'class_building',
      name: '班级建设',
      text: '你让大家自由发言，说说对班级的建议和期望。一开始没人敢说话，后来渐渐活跃起来。',
      effect: '有人提议搞学习小组，有人建议多组织集体活动，气氛很热烈。',
    },
    {
      key: 'discipline',
      name: '纪律整顿',
      text: '你严肃地谈到了最近班级里出现的一些问题：上课迟到、自习说话、作业不交。',
      effect: '被点到的几个学生低着头，其他人也坐得笔直。',
    },
    {
      key: 'gratitude',
      name: '感恩与成长',
      text: '你让每个人写下三个感激的人或事，然后轮流分享。教室里起初安静得只剩笔尖声，后来有人开始笑着说。',
      effect: '有人在纸条上写了"谢谢同桌每天帮我带水"，有人写了"谢谢老师没有放弃我"。你读完这些纸条，眼眶也有些发热。',
    },
    // ===== 激励演讲主题（触发差异化 Buff 系统）=====
    {
      key: 'speech_charge',
      name: '激励演讲：拼搏冲刺',
      text: '你站在讲台上，声音铿锵有力：「同学们，高考就是一场战役！往年有多少学长学姐从年级两百名冲进前五十，有多少人咬牙坚持最后三个月逆袭成功。现在不拼，更待何时？」',
      effect: '__SPEECH__',
      isSpeech: true,
    },
    {
      key: 'speech_own_path',
      name: '激励演讲：每个人都有自己的路',
      text: '你没有站在讲台上，而是坐在课桌边，和大家聊了起来：「你们有没有发现，我们总在和别人比。比成绩、比排名、比谁更努力。但其实，每个人的时区不一样。有人大器晚成，有人少年得志，关键是找到自己的节奏。」',
      effect: '__SPEECH__',
      isSpeech: true,
    },
    {
      key: 'speech_no_limits',
      name: '激励演讲：别给自己设限',
      text: '你在黑板上写下一个大大的"限"字，然后划掉它：「你们有没有对自己说过"我就这样了"、"我不行"、"我天生就不是学习的料"？今天我想告诉你们——永远不要给自己设限。你比你以为的要强大得多。」',
      effect: '__SPEECH__',
      isSpeech: true,
    },
  ],

  // 激励演讲差异化效果配置
  // tier: A=能被点燃, B=部分触动, C=基本无效
  // duration: buff 持续天数（仅 A/B 档）; mentalDelta: 心理值即时变化
  // gradeBoostPerDay: 每天成绩提升（仅 A/B 档活跃期间）
  // comedownPenalty: buff 到期后回落期心理值扣减（仅 A 档）
  // reaction: 叙事反馈文本
  speechEffects: {
    speech_charge: {
      1: { tier: 'C', mentalDelta: 0, reaction: '林墨白面无表情地听着，内心 OS：道理我都懂。' },
      2: {
        tier: 'B',
        duration: 3,
        mentalDelta: 0,
        gradeBoostPerDay: 1,
        comedownPenalty: 0,
        reaction: '陈浩然的眼睛亮了一下——"拼搏""不认输"这些词让他想起了球场上的自己。',
      },
      3: {
        tier: 'C',
        mentalDelta: -2,
        reaction: '苏晚晴表面微笑点头，但你注意到她的肩膀又绷紧了一点。再喊"加油"等于给她肩上再加一块砖。',
      },
      4: { tier: 'C', mentalDelta: 0, reaction: '周子轩小声嘀咕了一句什么，然后趴着睡了。' },
      5: {
        tier: 'B',
        duration: 3,
        mentalDelta: 3,
        gradeBoostPerDay: 1,
        comedownPenalty: 0,
        reaction: '沈知夏的眼眶有些红，但你分不清是被感动还是在想自己的矛盾。',
      },
      6: {
        tier: 'A',
        duration: 5,
        mentalDelta: 5,
        gradeBoostPerDay: 2,
        comedownPenalty: 3,
        reaction: '赵一鸣听得格外认真，像是抓住了救命稻草——"努力的人不会被辜负"，他太需要这句话了。',
      },
      7: { tier: 'C', mentalDelta: 0, reaction: '黄诗琪偷偷照了照镜子，这故事好像在讲别人的世界。' },
      8: {
        tier: 'A',
        duration: 5,
        mentalDelta: 0,
        gradeBoostPerDay: 2,
        comedownPenalty: 5,
        reaction: '王博文的眼睛里似乎多了些光——他一直缺的，也许就是这样一句"你可以的"。',
      },
      9: {
        tier: 'C',
        mentalDelta: -2,
        reaction: '刘诗雨激动到哭了，但你感觉她的情绪消耗大于补充——与其说是被激励，不如说是被刺激。',
      },
      10: {
        tier: 'C',
        mentalDelta: 0,
        reaction: '张昊天坐在那里一动不动，眼神越来越冷。家庭暴力让他对一切权威发言天然抵触。',
      },
      11: { tier: 'C', mentalDelta: 0, reaction: '何梦瑶面无表情地看着窗外，经历让她对一切表面热情保持距离。' },
      12: {
        tier: 'A',
        duration: 4,
        mentalDelta: 0,
        gradeBoostPerDay: 2,
        comedownPenalty: 2,
        reaction: '孙浩宇难得没开玩笑，认真听了一会儿。也许"拼搏"这个词真的戳中了他心里那个想要认真起来的自己。',
      },
    },
    speech_own_path: {
      1: {
        tier: 'C',
        mentalDelta: 0,
        reaction: '林墨白依然沉默。她从来没觉得自己需要找什么路——她的路一直很清楚，只是标准太高。',
      },
      2: { tier: 'C', mentalDelta: 0, reaction: '陈浩然打了个哈欠，这种心灵鸡汤和他的球场世界没什么关系。' },
      3: {
        tier: 'C',
        mentalDelta: 0,
        reaction: '苏晚晴微微点头，但你知道"自己的路"这种话对一个把所有责任都扛在肩上的人来说，太奢侈了。',
      },
      4: { tier: 'C', mentalDelta: 0, reaction: '周子轩嘴角上扬，小声说了一句"又来画饼了"。' },
      5: {
        tier: 'B',
        duration: 3,
        mentalDelta: 3,
        gradeBoostPerDay: 1,
        comedownPenalty: 0,
        reaction: '沈知夏听得很入神——"自己的路"这几个字让她想到了自己的文学梦，眼眶微红。',
      },
      6: {
        tier: 'A',
        duration: 5,
        mentalDelta: 3,
        gradeBoostPerDay: 2,
        comedownPenalty: 3,
        reaction: '赵一鸣若有所思。也许"自己的节奏"这句话比"拼命冲刺"更适合他。',
      },
      7: {
        tier: 'C',
        mentalDelta: 0,
        reaction: '黄诗琪面无表情地转着笔，出国的事已经安排好了，"自己的路"对她来说是个伪命题。',
      },
      8: {
        tier: 'A',
        duration: 5,
        mentalDelta: 2,
        gradeBoostPerDay: 2,
        comedownPenalty: 5,
        reaction: '王博文听得很认真。他第一次觉得"没有目标"也许不是什么丢人的事。',
      },
      9: {
        tier: 'B',
        duration: 2,
        mentalDelta: 2,
        gradeBoostPerDay: 1,
        comedownPenalty: 0,
        reaction: '刘诗雨的眼泪又落了下来，但这次不是因为压力——"不必和别人比"让她如释重负。',
      },
      10: { tier: 'C', mentalDelta: 0, reaction: '张昊天觉得这种论调太软弱了。在他看来，不拼就是认输。' },
      11: { tier: 'C', mentalDelta: 0, reaction: '何梦瑶依旧面无表情。深层创伤不是口号能治愈的。' },
      12: { tier: 'C', mentalDelta: 0, reaction: '孙浩宇挠了挠头——他的问题不是找不到路，是静不下来。' },
    },
    speech_no_limits: {
      1: {
        tier: 'C',
        mentalDelta: 0,
        reaction: '林墨白微微皱眉——她从来没给自己设限，恰恰相反，她给自己定的标准太高了。',
      },
      2: {
        tier: 'C',
        mentalDelta: 0,
        reaction: '陈浩然无所谓地耸了耸肩，他从没觉得自己有什么"限"——只是对学习提不起劲而已。',
      },
      3: { tier: 'C', mentalDelta: -1, reaction: '苏晚晴苦笑了一下。她的"限"不是自己设的，是别人替她设的。' },
      4: { tier: 'C', mentalDelta: 0, reaction: '周子轩趴着没抬头，在他看来这种话和朋友圈里的鸡汤文没什么区别。' },
      5: {
        tier: 'B',
        duration: 3,
        mentalDelta: 2,
        gradeBoostPerDay: 1,
        comedownPenalty: 0,
        reaction: '沈知夏想了想自己的理科成绩，叹了口气，但也有了一丝"也许我可以试试"的念头。',
      },
      6: {
        tier: 'B',
        duration: 3,
        mentalDelta: 3,
        gradeBoostPerDay: 1,
        comedownPenalty: 0,
        reaction: '赵一鸣抬起头来。"别给自己设限"——他一直觉得自己不行，也许该换个想法？',
      },
      7: { tier: 'C', mentalDelta: 0, reaction: '黄诗琪和同桌传起了纸条，这种话题对她来说太遥远了。' },
      8: {
        tier: 'A',
        duration: 5,
        mentalDelta: 2,
        gradeBoostPerDay: 2,
        comedownPenalty: 5,
        reaction: '王博文第一次觉得，自己也许不只是个"透明人"。他的眼中多了一种从未有过的光芒。',
      },
      9: {
        tier: 'B',
        duration: 2,
        mentalDelta: 1,
        gradeBoostPerDay: 1,
        comedownPenalty: 0,
        reaction: '刘诗雨咬着嘴唇，"不设限"对她来说有点难——但至少，她试着相信了一秒钟。',
      },
      10: { tier: 'C', mentalDelta: 0, reaction: '张昊天冷笑了一声。在他的世界里，"限"是别人用拳头画的。' },
      11: { tier: 'C', mentalDelta: 0, reaction: '何梦瑶低着头，手指无意识地摩挲着笔帽。' },
      12: {
        tier: 'A',
        duration: 4,
        mentalDelta: 0,
        gradeBoostPerDay: 2,
        comedownPenalty: 2,
        reaction:
          '孙浩宇难得地安静了一整节课。也许"别给自己设限"正好戳中了他——他知道自己聪明，只是一直没用在对的地方。',
      },
    },
  },

  // 开始班会（进入主题选择）
  startClassMeeting(state) {
    if (state.phase !== 'playing') return state;
    return {
      ...state,
      phase: 'class_meeting',
      classMeetingTheme: null,
    };
  },

  // 选择班会主题 → 生成叙事并写入日志
  handleClassMeetingTheme(state, themeKey) {
    const theme = this.classMeetingThemes.find((t) => t.key === themeKey);
    if (!theme) return state;

    const newState = { ...state };

    const meetingLogs = [];

    if (theme.isSpeech) {
      // ===== 激励演讲：差异化 Buff 系统 =====
      const effects = this.speechEffects[themeKey];
      if (!effects) {
        // 无配置则按普通班会处理
        newState.cohesion = Math.max(0, Math.min(100, newState.cohesion + 5));
        newState.students = newState.students.map((s) => ({
          ...s,
          stats: { ...s.stats, mental: Math.max(0, Math.min(100, s.stats.mental + 3)) },
        }));
      } else {
        // 演讲次数衰减：第2次效果减半，第3次起无效
        const speechCount = newState.speechCountThisSemester || 0;
        const isDecayed = speechCount >= 2; // 第3次及以后无效
        const isHalfEffect = speechCount === 1; // 第2次效果减半

        // 凝聚力照加
        newState.cohesion = Math.max(0, Math.min(100, newState.cohesion + 5));

        // 初始化 buff 和 comedown 追踪
        const buffs = { ...(newState.speechBuffs || {}) };
        const curDay = newState.absoluteDay || newState.day;

        const reactions = [];

        newState.students = newState.students.map((s) => {
          const eff = effects[s.id];
          if (!eff) return s;

          // 应用即时心理值变化
          let mentalDelta = eff.mentalDelta || 0;
          if (isHalfEffect) mentalDelta = Math.round(mentalDelta / 2);
          if (isDecayed) mentalDelta = 0; // 无效时不产生心理变化

          const newMental = Math.max(0, Math.min(100, s.stats.mental + mentalDelta));

          // 给 A/B 档学生添加 buff（如果演讲未衰减且该学生有 duration）
          if (!isDecayed && eff.tier !== 'C' && eff.duration) {
            let duration = eff.duration;
            if (isHalfEffect) duration = Math.max(1, Math.ceil(duration / 2));
            const gradeBoost = isHalfEffect ? Math.ceil((eff.gradeBoostPerDay || 0) / 2) : eff.gradeBoostPerDay || 0;
            const penalty = eff.comedownPenalty || 0;

            buffs[s.id] = {
              themeKey: themeKey,
              startDay: curDay,
              duration: duration,
              tier: eff.tier,
              gradeBoostPerDay: gradeBoost,
              comedownPenalty: penalty,
            };
          }

          // 收集叙事反应
          if (eff.reaction) reactions.push(eff.reaction);

          return {
            ...s,
            stats: { ...s.stats, mental: newMental },
          };
        });

        newState.speechBuffs = buffs;
        newState.speechCountThisSemester = (newState.speechCountThisSemester || 0) + 1;
        newState.lastSpeechAbsoluteDay = curDay;

        // 苏晚晴特殊联动：演讲后主动来找班主任说"我会更努力的"
        if (themeKey === 'speech_charge') {
          const suEffect = effects[3]; // 苏晚晴 id=3
          if (suEffect) {
            reactions.push('');
            reactions.push(
              '下课后，苏晚晴主动来到你办公室，微笑着说："老师您说得对，我会更努力的。"但你注意到，她眼底的黑眼圈又重了一点。'
            );
            // 2天后触发"过度疲劳"debuff
            const comedowns = { ...(newState.speechComedowns || {}) };
            comedowns[3] = { penalty: 3, startDay: curDay + 2, isFatigue: true };
            newState.speechComedowns = comedowns;
          }
        }

        // 衰减提示
        let decayNote = '';
        if (isDecayed) {
          decayNote = '\n\n你注意到学生们对演讲的反应明显冷淡了——鸡汤喝多了，也就免疫了。';
        } else if (isHalfEffect) {
          decayNote = '\n\n和上次相比，学生们的反应没那么强烈了。同样的话讲第二遍，效果自然打折。';
        }

        // 写入班会日志
        meetingLogs.push({
          id: _uid('meeting_start'),
          type: 'narrator',
          text: `班会课开始了。你关上教室门，转过身面对全班。\n\n「今天的班会主题是——${theme.name}。」`,
        });
        meetingLogs.push({
          id: _uid('meeting_content'),
          type: 'narrator',
          text: theme.text,
        });

        // 每个学生的即时反应（不直接告诉玩家 buff 持续几天）
        const reactionText = reactions.join('\n');
        meetingLogs.push({
          id: _uid('meeting_reactions'),
          type: 'narrator',
          text: `你环顾教室，看到了每个人的反应：\n\n${reactionText}${decayNote}\n\n下课铃响的时候，教室里安静了几秒。`,
        });
      }
    } else {
      // ===== 普通班会：平铺效果 =====
      newState.cohesion = Math.max(0, Math.min(100, newState.cohesion + 5));
      newState.students = newState.students.map((s) => ({
        ...s,
        stats: {
          ...s.stats,
          mental: Math.max(0, Math.min(100, s.stats.mental + 3)),
        },
      }));

      meetingLogs.push({
        id: _uid('meeting_start'),
        type: 'narrator',
        text: `班会课开始了。你关上教室门，转过身面对全班。\n\n「今天的班会主题是——${theme.name}。」`,
      });
      meetingLogs.push({
        id: _uid('meeting_content'),
        type: 'narrator',
        text: theme.text,
      });
      meetingLogs.push({
        id: _uid('meeting_end'),
        type: 'narrator',
        text: `${theme.effect}\n\n下课铃响的时候，你感觉和学生们之间的距离好像又近了一点。`,
      });
    }

    newState.storyLog = _trimLog([...newState.storyLog, ...meetingLogs]);

    // 随机触发事件（20%概率）
    if (Math.random() < 0.2 && newState.phase !== 'ending') {
      const event = _pickEvent(newState, _randomEventPool, 'class_meeting');
      if (event) {
        newState.currentEvent = event;
        newState.phase = 'event';
        return newState;
      }
    }

    newState.phase = 'playing';
    newState.classMeetingTheme = null;
    return newState;
  },

  // 设置玩家姓名
  setPlayerName(state, name) {
    const trimmed = (name || '').trim();
    const finalName = trimmed || '叶无忧';
    return { ...state, playerName: finalName };
  },

  // 设置玩家任教学科
  setPlayerSubject(state, subjectId) {
    if (!GameData.subjects[subjectId]) {
      subjectId = 'chinese';
    }
    // 班级组合随任教学科联动：文科(wen) → 政史地组合，理科(li) → 物化生组合
    const classCategory = GameData.subjects[subjectId]?.category === 'wen' ? 'wen' : 'li';
    return { ...state, playerSubject: subjectId, classCategory };
  },

  // 处理开场剧情选择
  handleOpeningChoice(state, choiceIndex) {
    const currentScene = GameData.openingScene[state.openingIndex];
    if (!currentScene || currentScene.type !== 'choice') return state;

    const choice = currentScene.options[choiceIndex];
    if (!choice) return state;

    const newState = { ...state };
    const effect = choice.effect;

    if (effect.teaching) newState.teaching = Math.min(10, newState.teaching + effect.teaching);
    if (effect.insight) newState.insight = Math.min(10, newState.insight + effect.insight);
    if (effect.management) newState.management = Math.min(10, newState.management + effect.management);
    if (effect.cohesion) newState.cohesion = Math.max(0, Math.min(100, newState.cohesion + effect.cohesion));

    // 添加选择到日志
    newState.storyLog = _trimLog([
      ...newState.storyLog,
      {
        id: `choice_${state.openingIndex}`,
        type: 'dialogue',
        speaker: '你',
        speakerType: 'self',
        text: choice.text.replace(/[「」]/g, ''),
      },
    ]);

    // 根据选择跳转到对应的差异化剧情
    const sceneId = currentScene.id;
    let targetIndex = state.openingIndex + 1; // 默认下一条

    if (sceneId === 'intro_12_choice') {
      // 李主任回应：三个选项对应三种不同的回应
      const responseIds = ['intro_13_confident', 'intro_13_inquire', 'intro_13_students'];
      const targetId = responseIds[choiceIndex] || responseIds[0];
      const found = GameData.openingScene.findIndex((s) => s.id === targetId);
      if (found >= 0) targetIndex = found;
    } else if (sceneId === 'intro_24_choice') {
      // 进教室方式：三种不同的反应
      const responseIds = ['intro_25_smile', 'intro_25_serious', 'intro_25_knock'];
      const targetId = responseIds[choiceIndex] || responseIds[0];
      const found = GameData.openingScene.findIndex((s) => s.id === targetId);
      if (found >= 0) targetIndex = found;
    } else if (sceneId === 'intro_37_choice') {
      // 第一次见面做什么：三种不同的结果
      const responseIds = ['intro_38_callroll', 'intro_38_rules', 'intro_38_introduce'];
      const targetId = responseIds[choiceIndex] || responseIds[0];
      const found = GameData.openingScene.findIndex((s) => s.id === targetId);
      if (found >= 0) targetIndex = found;
    }

    newState.openingIndex = targetIndex;
    newState.currentChoices = null;

    return newState;
  },

  // 推进开场剧情
  advanceOpening(state) {
    const scenes = GameData.openingScene;

    if (state.openingIndex >= scenes.length) {
      // 开场结束，根据洞察等级和互动情况初始化学生解锁状态
      let newState = { ...state, phase: 'playing' };
      newState = this.initializeStudentKnowledge(newState);
      return newState;
    }

    const currentScene = scenes[state.openingIndex];
    const newState = { ...state };

    if (
      currentScene.type === 'choice' ||
      currentScene.type === 'name_input' ||
      currentScene.type === 'subject_choice'
    ) {
      newState.currentChoices = currentScene;
    } else {
      // 替换文本中的占位符
      let sceneText = currentScene.text || '';
      const surname = (newState.playerName || '叶').charAt(0);
      const subjectInfo = this.getPlayerSubjectInfo(newState);
      sceneText = sceneText.replace(/__PLAYER_NAME__/g, newState.playerName || '叶无忧');
      sceneText = sceneText.replace(/__PLAYER_SURNAME__/g, surname);
      sceneText = sceneText.replace(/__SUBJECT__/g, subjectInfo.name);
      const sceneToLog = { ...currentScene, text: sceneText };
      // 添加到剧情日志
      newState.storyLog = _trimLog([...newState.storyLog, sceneToLog]);
      // 分支汇合：如果当前是分支场景（id 含 _ 后缀如 _confident/_smile/_callroll），
      // 播放后跳过同组其他分支，直接到汇合点
      let nextIdx = state.openingIndex + 1;
      const m = currentScene.id.match(/^(intro_\d+)_(\w+)$/);
      if (m) {
        const groupPrefix = m[1]; // 如 intro_13 / intro_25 / intro_38
        // 向后跳过所有同前缀的分支，到第一个非该前缀的场景
        while (nextIdx < scenes.length && scenes[nextIdx].id && scenes[nextIdx].id.indexOf(groupPrefix + '_') === 0) {
          nextIdx++;
        }
      }
      newState.openingIndex = nextIdx;
    }

    return newState;
  },

  // 开场结束时初始化学生认知（根据开场中的接触，部分学生有初始印象）
  initializeStudentKnowledge(state) {
    const newState = { ...state };
    const newInteractions = { ...state.studentInteractions };

    // 开场中提到的几个学生（林墨白、陈浩然、苏晚晴）获得1次互动（解锁模糊印象）
    // 对应 intro_33, intro_34, intro_35 中描述的学生
    const mentionedStudents = [1, 2, 3]; // 林墨白、陈浩然、苏晚晴
    mentionedStudents.forEach((id) => {
      newInteractions[id] = Math.max(newInteractions[id] || 0, 1);
    });

    // 如果玩家选择了"让大家做自我介绍"，则所有学生+1互动
    // 这个需要从选择历史判断，简化处理：如果洞察等级高（选择了了解学生的选项），多解锁几个
    if (state.insight >= 2) {
      // 洞察等级高的话，开场时能观察到更多学生
      [5, 6, 10, 12].forEach((id) => {
        newInteractions[id] = Math.max(newInteractions[id] || 0, 1);
      });
    }

    newState.studentInteractions = newInteractions;
    return newState;
  },

  // 考试日程表（按学年天数排列，开学为第1天）
  // 高三学年约300天，安排7次考试：
  examSchedule: [
    { day: 28, name: '第一次月考', type: 'monthly' }, // 第4周
    { day: 63, name: '期中考试', type: 'midterm' }, // 第9周
    { day: 98, name: '第二次月考', type: 'monthly' }, // 第14周
    { day: 133, name: '期末考试', type: 'final' }, // 第19周
    { day: 182, name: '一模', type: 'mock' }, // 第26周（下学期初）
    { day: 217, name: '二模', type: 'mock' }, // 第31周
    { day: 252, name: '三模', type: 'mock' }, // 第36周
    { day: 280, name: '高考', type: 'gaokao' }, // 第40周
  ],

  // 获取某天是否有考试安排（absoluteDay: 从开学起的绝对天数）
  getExamScheduleForDay(absoluteDay) {
    return this.examSchedule.find((e) => e.day === absoluteDay) || null;
  },

  // 考试名称列表
  getExamName(examCount) {
    if (examCount >= 1 && examCount <= this.examSchedule.length) {
      return this.examSchedule[examCount - 1].name;
    }
    return `第${examCount}次考试`;
  },

  // 获取学生近期触发的事件（用于谈心选项差异化，仅返回最近 7 天内的事件）
  getStudentRecentEvents(state, studentId) {
    const events = [];
    // 统一事件查找池：随机事件 + 紧急事件 + 链式触发/后续事件
    const allEvents = _getAllEvents();
    const eventDays = state.eventHistoryDays || [];
    // 使用 absoluteDay 避免跨月计算错误（旧存档可能用 day，做兼容处理）
    const currentAbsDay = state.absoluteDay || state.day || 0;
    // 从历史事件中倒序找涉及该学生的近期事件，最多返回 2 个
    for (let i = state.eventHistory.length - 1; i >= 0 && events.length < 2; i--) {
      const eid = state.eventHistory[i];
      const evtDay = eventDays[i];
      // 只保留最近 7 天内的事件，旧事件不再作为谈话题
      if (evtDay !== undefined && currentAbsDay - evtDay > 7) continue;
      const evt = allEvents.find((e) => e.id === eid);
      // 优先使用事件实例存储的 involvedStudents（randomStudent 事件回溯），
      // 其次使用事件定义中的静态 involvedStudents
      const evtStudents =
        (state.eventHistoryStudents && state.eventHistoryStudents[i]) || (evt && evt.involvedStudents) || [];
      if (evt && evtStudents.includes(studentId)) {
        events.push(evt);
      }
    }
    return events;
  },

  // 月考计算（各科分数制）
  calculateExamResults(state) {
    const examCount = state.examCount || 1;
    const examName = this.getExamName(examCount);
    // 根据班级类别选择科目组合（'wen'=政史地 / 'li'=物化生）
    const isWen = state.classCategory === 'wen';
    const activeSubjects = isWen
      ? ['chinese', 'math', 'english', 'politics', 'history', 'geography']
      : ['chinese', 'math', 'english', 'physics', 'chemistry', 'biology'];
    // 各科满分
    const fullScores = isWen
      ? { chinese: 150, math: 150, english: 150, politics: 100, history: 100, geography: 100 }
      : { chinese: 150, math: 150, english: 150, physics: 100, chemistry: 100, biology: 100 };
    // 每个学生的学科偏科系数（基于人设定制，按 student.id 索引）
    // 值含义：相对于自身 baseGrade 的偏移比例（如 +0.18 = 该科比自身平均高 18%）
    // 同时包含理综和文综偏科数据，按 classCategory 选用
    const SUBJECT_BIAS_BY_ID = {
      1: {
        chinese: -0.1,
        math: 0.05,
        english: 0.03,
        physics: 0.02,
        chemistry: 0.0,
        biology: -0.02,
        politics: -0.05,
        history: -0.02,
        geography: -0.03,
      }, // 林墨白：逻辑强、语文作文扣分
      2: {
        chinese: -0.08,
        math: -0.15,
        english: -0.12,
        physics: -0.05,
        chemistry: -0.03,
        biology: 0.18,
        politics: -0.08,
        history: -0.05,
        geography: -0.03,
      }, // 陈浩然：体育生，生物有兴趣
      3: {
        chinese: 0.06,
        math: -0.02,
        english: 0.06,
        physics: -0.12,
        chemistry: 0.02,
        biology: 0.02,
        politics: 0.1,
        history: 0.12,
        geography: 0.08,
      }, // 苏晚晴：文科思维，物理弱
      4: {
        chinese: -0.1,
        math: 0.18,
        english: -0.12,
        physics: 0.15,
        chemistry: 0.05,
        biology: -0.05,
        politics: -0.08,
        history: -0.1,
        geography: -0.05,
      }, // 周子轩：聪明但懒，理科好文科差
      5: {
        chinese: 0.22,
        math: -0.18,
        english: 0.18,
        physics: -0.15,
        chemistry: -0.05,
        biology: -0.03,
        politics: 0.15,
        history: 0.2,
        geography: 0.1,
      }, // 沈知夏：文艺偏科严重
      6: {
        chinese: -0.02,
        math: 0.02,
        english: -0.15,
        physics: 0.02,
        chemistry: 0.12,
        biology: 0.1,
        politics: -0.03,
        history: -0.05,
        geography: -0.02,
      }, // 赵一鸣：理科努力型，英语差
      7: {
        chinese: -0.02,
        math: -0.05,
        english: 0.2,
        physics: -0.12,
        chemistry: -0.1,
        biology: -0.03,
        politics: 0.05,
        history: 0.08,
        geography: 0.03,
      }, // 黄诗琪：出国英语好，理科弱
      8: {
        chinese: 0.02,
        math: 0.0,
        english: 0.02,
        physics: -0.01,
        chemistry: 0.01,
        biology: 0.0,
        politics: 0.0,
        history: 0.01,
        geography: 0.0,
      }, // 王博文：均匀平庸
      9: {
        chinese: 0.1,
        math: -0.12,
        english: 0.12,
        physics: -0.15,
        chemistry: -0.03,
        biology: 0.02,
        politics: 0.08,
        history: 0.1,
        geography: 0.06,
      }, // 刘诗雨：文科好理科弱
      10: {
        chinese: -0.12,
        math: -0.05,
        english: -0.15,
        physics: 0.22,
        chemistry: 0.1,
        biology: 0.05,
        politics: -0.12,
        history: -0.1,
        geography: -0.08,
      }, // 张昊天：动手强文科不碰
      11: {
        chinese: 0.1,
        math: -0.06,
        english: 0.06,
        physics: -0.02,
        chemistry: 0.02,
        biology: 0.0,
        politics: 0.06,
        history: 0.08,
        geography: 0.04,
      }, // 何梦瑶：文科共鸣，成绩波动
      12: {
        chinese: -0.03,
        math: 0.02,
        english: 0.15,
        physics: -0.1,
        chemistry: -0.08,
        biology: -0.03,
        politics: 0.02,
        history: 0.0,
        geography: -0.02,
      }, // 孙浩宇：外向英语好
    };

    const getSubjectBias = (student) => {
      const fallback = isWen
        ? { chinese: 0, math: 0, english: 0, politics: 0, history: 0, geography: 0 }
        : { chinese: 0, math: 0, english: 0, physics: 0, chemistry: 0, biology: 0 };
      return SUBJECT_BIAS_BY_ID[student.id] || fallback;
    };

    // 各科得分率参数：floor=保底(差生也能拿的最低比例) adjust=偏移 ceil=天花板
    // 语文/政治/历史保底高(主观题写了就有分)但天花板低；数学/物理保底低(不会就是不会)但天花板高
    const SUBJECT_PARAMS = {
      chinese:   { floor: 0.52, adjust: -0.02, ceil: 0.88 },
      math:      { floor: 0.18, adjust: 0.0,   ceil: 0.97 },
      english:   { floor: 0.25, adjust: -0.03, ceil: 0.92 },
      physics:   { floor: 0.20, adjust: -0.02, ceil: 0.95 },
      chemistry: { floor: 0.25, adjust: -0.01, ceil: 0.95 },
      biology:   { floor: 0.32, adjust: 0.0,   ceil: 0.92 },
      politics:  { floor: 0.46, adjust: 0.0,   ceil: 0.88 },
      history:   { floor: 0.44, adjust: 0.0,   ceil: 0.88 },
      geography: { floor: 0.42, adjust: 0.0,   ceil: 0.90 },
    };
    const SCI_SUBJECTS = ['math', 'physics', 'chemistry', 'biology'];

    // 合并深池学生和背景板学生，背景板学生按 gradeBand 生成基础成绩
    const bgGradeRanges = {
      优: [75, 95],
      良: [55, 75],
      中: [40, 60],
      差: [10, 30],
    };
    const bgIds = state.backgroundStudents || [];
    // 背景板成绩耦合班级状态：35% 班级成绩 + 65% 平均心理（实测 avgMental 区分度更高）
    const classState = 0.35 * state.classGrades + 0.65 * _calculateStateFields(state).avgMentalHealth;
    const bgCoef = Math.max(0.68, Math.min(1.25, 0.72 + (classState / 100) * 0.48));
    const bgStudentObjs = bgIds
      .map((bgId) => {
        const bg = (bgStudentsData || []).find((b) => b.id === bgId);
        if (!bg) return null;
        const [lo, hi] = bgGradeRanges[bg.gradeBand] || [50, 65];
        const grades = Math.round((lo + Math.random() * (hi - lo)) * bgCoef);
        return { id: bg.id, name: bg.name, stats: { grades } };
      })
      .filter(Boolean);

    const allStudents = [...state.students, ...bgStudentObjs];

    const results = allStudents
      .map((student) => {
        const baseGrade = student.stats.grades; // 0-100 总分基础
        const classBonus = (state.classGrades - 65) * 0.3;
        const bias = getSubjectBias(student);
        const isBg = String(student.id).startsWith('bg_');
        const scores = {};
        let total = 0;
        activeSubjects.forEach((subj) => {
          const full = fullScores[subj];
          // 非线性映射：将 grades(0-100) 映射到得分率
          // 普通高中水平：平均约450分(60%)，优等生600+，差生250-350
          const g = baseGrade / 100;
          const baseRatio = 0.34 + g * 0.32 + g * g * 0.28;
          const biasFactor = bias[subj]; // 偏科系数
          const randomFactor = (Math.random() - 0.5) * 0.12; // ±6% 随机波动
          // 背景板学生理科额外偏低（普通高中理科及格率低）
          const sciPenalty = isBg && SCI_SUBJECTS.includes(subj) ? -0.05 : 0;
          const sp = SUBJECT_PARAMS[subj];
          const ratio = Math.max(
            sp.floor,
            Math.min(sp.ceil, baseRatio + biasFactor + sp.adjust + randomFactor + classBonus / 300 + sciPenalty)
          );
          const score = Math.round(full * ratio);
          scores[subj] = score;
          total += score;
        });
        return {
          id: student.id,
          name: student.name,
          scores: scores,
          total: total,
        };
      })
      .sort((a, b) => b.total - a.total);

    // 计算班级排名（严格按总分排序，不会倒挂）
    results.forEach((r, i) => {
      r.classRank = i + 1;
    });

    // 年级排名：按总分比例映射到年级777人，高分→前列，低分→后列
    const GRADE_TOTAL = 777;
    const maxTotal = results[0]?.total || 750;
    const minTotal = results[results.length - 1]?.total || 200;
    const totalRange = maxTotal - minTotal || 1;
    results.forEach((r) => {
      // normalized: 1=最高分, 0=最低分
      const normalized = (r.total - minTotal) / totalRange;
      // 最高分→年级1~15名，最低分→年级680~770名
      const baseRank = 1 + (1 - normalized) * (GRADE_TOTAL - 90) + Math.random() * 15;
      r.gradeRank = Math.max(1, Math.min(GRADE_TOTAL, Math.round(baseRank)));
    });
    // 确保排名严格单调（高分=好排名，不倒挂）
    results.sort((a, b) => b.total - a.total);
    let prevRank = 0;
    results.forEach((r) => {
      if (r.gradeRank <= prevRank) r.gradeRank = prevRank + 1;
      prevRank = r.gradeRank;
    });

    // 后处理：避免所有科目最高分集中在同一人
    const subjectKeys = activeSubjects;
    const maxHolders = {};
    subjectKeys.forEach((subj) => {
      let maxIdx = 0;
      results.forEach((r, i) => {
        if (r.scores[subj] > results[maxIdx].scores[subj]) maxIdx = i;
      });
      maxHolders[subj] = maxIdx;
    });
    const holderCounts = {};
    Object.values(maxHolders).forEach((idx) => {
      holderCounts[idx] = (holderCounts[idx] || 0) + 1;
    });
    const dominantEntry = Object.entries(holderCounts).find(([_, c]) => c >= 5);
    if (dominantEntry) {
      const domIdx = parseInt(dominantEntry[0]);
      // 找到该学生有负偏科的科目，随机把最高分让给有正偏科的第二名
      const subjectsToRedist = subjectKeys.filter((s) => (SUBJECT_BIAS_BY_ID[results[domIdx].id] || {})[s] < 0);
      const shuffle = subjectsToRedist.sort(() => Math.random() - 0.5).slice(0, 2);
      shuffle.forEach((subj) => {
        let secondIdx = -1,
          secondScore = -1;
        results.forEach((r, i) => {
          if (i !== domIdx && r.scores[subj] > secondScore) {
            secondScore = r.scores[subj];
            secondIdx = i;
          }
        });
        if (secondIdx >= 0) {
          const boost = Math.floor(Math.random() * 5) + 1;
          const full = fullScores[subj];
          const newScore = Math.min(full, results[domIdx].scores[subj] + boost);
          results[secondIdx].total += newScore - results[secondIdx].scores[subj];
          results[secondIdx].scores[subj] = newScore;
        }
      });
      // 重新排序（总分可能变化）
      results.sort((a, b) => b.total - a.total);
      results.forEach((r, i) => {
        r.classRank = i + 1;
      });
      // 年级排名按分数比例重算
      const newMax = results[0]?.total || 750;
      const newMin = results[results.length - 1]?.total || 200;
      const newRange = newMax - newMin || 1;
      results.forEach((r) => {
        const normalized = (r.total - newMin) / newRange;
        r.gradeRank = Math.max(1, Math.min(GRADE_TOTAL, Math.round(1 + (1 - normalized) * (GRADE_TOTAL - 90) + Math.random() * 15)));
      });
      results.sort((a, b) => b.total - a.total);
      let newPrev = 0;
      results.forEach((r) => {
        if (r.gradeRank <= newPrev) r.gradeRank = newPrev + 1;
        newPrev = r.gradeRank;
      });
    }

    // 班级统计
    const subjects = activeSubjects;
    const stats = { averageScore: 0, topScore: 0, passCount: 0, subjectStats: {} };
    stats.averageScore = Math.round(results.reduce((s, r) => s + r.total, 0) / results.length);
    stats.topScore = results[0]?.total || 0;
    stats.passCount = results.filter((r) => r.total >= 450).length;
    subjects.forEach((subj) => {
      const full = fullScores[subj];
      const passLine = full * 0.6;
      const scores = results.map((r) => r.scores[subj]);
      const avg = Math.round(scores.reduce((s, v) => s + v, 0) / scores.length);
      const max = Math.max(...scores);
      const passRate = Math.round((scores.filter((v) => v >= passLine).length / scores.length) * 100);
      stats.subjectStats[subj] = { average: avg, max: max, passRate: passRate, full: full };
    });

    // 与上次考试对比，计算进退步
    const lastExam = state.examHistory && state.examHistory[state.examHistory.length - 1];
    if (lastExam && lastExam.rankings) {
      const lastRankMap = {};
      lastExam.rankings.forEach((r) => {
        lastRankMap[r.id] = r.gradeRank;
      });
      results.forEach((r) => {
        const prev = lastRankMap[r.id];
        if (prev != null) {
          r.rankChange = prev - r.gradeRank; // 正数=进步，负数=退步（按年级排名）
        } else {
          r.rankChange = null;
        }
      });
    } else {
      results.forEach((r) => {
        r.rankChange = null;
      });
    }

    // 计算进步/退步最大的3人
    const withChange = results.filter((r) => r.rankChange != null);
    const topMovers = [...withChange].sort((a, b) => b.rankChange - a.rankChange).slice(0, 3);
    const topFallers = [...withChange].sort((a, b) => a.rankChange - b.rankChange).slice(0, 3);

    return {
      examIndex: examCount,
      examName: examName,
      day: state.day,
      rankings: results,
      averageScore: stats.averageScore,
      topScore: stats.topScore,
      passCount: stats.passCount,
      subjectStats: stats.subjectStats,
      topMovers: topMovers,
      topFallers: topFallers,
      isFirstExam: !lastExam,
    };
  },

  // 保存考试结果到历史记录，并写入主页面剧情日志
  saveExamResult(state, results) {
    const newState = { ...state };
    newState.examHistory = [...(state.examHistory || []), results];

    // 构建考试摘要写入 storyLog
    const examName = results.examName || `第${results.examIndex}次考试`;
    const logEntries = [];

    // 考试标题
    logEntries.push({
      id: _uid('exam_report_title'),
      type: 'system',
      text: `📋 ${examName}成绩报告`,
    });

    // 班级概览
    logEntries.push({
      id: _uid('exam_report_overview'),
      type: 'narrator',
      text: `班级平均分：${results.averageScore} 分 | 最高分：${results.topScore} 分 | 本科上线：${results.passCount} 人`,
    });

    // 成绩排名表（前5名 + 关键数据）
    if (results.rankings && results.rankings.length > 0) {
      const subjectLabels = {
        chinese: '语文',
        math: '数学',
        english: '英语',
        physics: '物理',
        chemistry: '化学',
        biology: '生物',
      };

      let rankText = '【班级排名】\n';
      const topN = results.rankings.slice(0, 5);
      topN.forEach((s, i) => {
        const change =
          s.rankChange != null
            ? s.rankChange > 0
              ? ` ↑${s.rankChange}`
              : s.rankChange < 0
                ? ` ↓${Math.abs(s.rankChange)}`
                : ''
            : '';
        rankText += `${i + 1}. ${s.name} ${s.total}分（年级第${s.gradeRank}）${change}\n`;
      });

      // 如果人数超过5，补充后续学生简略信息
      if (results.rankings.length > 5) {
        rankText += `——\n`;
        results.rankings.slice(5).forEach((s, i) => {
          const change =
            s.rankChange != null
              ? s.rankChange > 0
                ? ` ↑${s.rankChange}`
                : s.rankChange < 0
                  ? ` ↓${Math.abs(s.rankChange)}`
                  : ''
              : '';
          rankText += `${i + 6}. ${s.name} ${s.total}分${change}\n`;
        });
      }

      logEntries.push({
        id: _uid('exam_report_ranking'),
        type: 'narrator',
        text: rankText.trim(),
      });
    }

    // 进退步亮点
    if (!results.isFirstExam) {
      const highlights = [];
      if (results.topMovers && results.topMovers.length > 0) {
        const moversText = results.topMovers.map((s) => `${s.name}(↑${s.rankChange})`).join('、');
        highlights.push(`进步最大：${moversText}`);
      }
      if (results.topFallers && results.topFallers.length > 0) {
        const fallersText = results.topFallers.map((s) => `${s.name}(↓${Math.abs(s.rankChange)})`).join('、');
        highlights.push(`退步明显：${fallersText}`);
      }
      if (highlights.length > 0) {
        logEntries.push({
          id: _uid('exam_report_movers'),
          type: 'narrator',
          text: highlights.join('\n'),
        });
      }
    }

    // 各科平均
    if (results.subjectStats) {
      const subjectLabels = {
        chinese: '语文',
        math: '数学',
        english: '英语',
        physics: '物理',
        chemistry: '化学',
        biology: '生物',
      };
      const parts = Object.entries(results.subjectStats).map(([key, val]) => {
        const label = subjectLabels[key] || key;
        return `${label} ${val.average}分`;
      });
      if (parts.length > 0) {
        logEntries.push({
          id: _uid('exam_report_subjects'),
          type: 'narrator',
          text: `【各科均分】${parts.join(' | ')}`,
        });
      }
    }

    // 结尾
    logEntries.push({
      id: _uid('exam_report_end'),
      type: 'narrator',
      text: `你在成绩单上仔细标注了需要重点关注的同学，合上了成绩册。`,
    });

    // ===== 考试结果反哺班级状态 =====
    // 现实逻辑：考试结果会影响学生士气、学习氛围，进而影响后续学习状态
    const actualAvg = results.averageScore; // 实际平均分（满分750）
    // 根据当前 classGrades 推算预期平均分：与考试计分同源的非线性映射，封顶 0.86
    const gE = newState.classGrades / 100;
    const rawRatio = 0.34 + gE * 0.32 + gE * gE * 0.28 + (newState.classGrades - 65) * 0.001;
    const expectedRatio = Math.min(0.86, rawRatio);
    // 语文/英语等科目 adjust 偏移合计约 -22.5 分
    const expectedAvg = 750 * expectedRatio - 22.5;
    const diff = actualAvg - expectedAvg; // 正=超预期，负=低于预期

    let feedbackText = '';
    let gradeDelta = 0;
    let cohesionDelta = 0;
    let mentalDelta = 0;

    if (diff >= 30) {
      // 大幅超预期：士气大振，学习氛围高涨
      gradeDelta = 2;
      cohesionDelta = 2;
      mentalDelta = 3;
      feedbackText =
        '\n\n这次考试大家普遍发挥出色，远超预期。教室里洋溢着兴奋的气氛，连平时最不自信的同学眼里都闪着光。照这个势头下去，未来可期。';
    } else if (diff >= 10) {
      // 小幅超预期：考得不错，信心提升
      gradeDelta = 1;
      cohesionDelta = 1;
      mentalDelta = 1;
      feedbackText = '\n\n成绩比预想的要好一些。你在班会上表扬了进步明显的同学，大家的学习劲头更足了。';
    } else if (diff > -10) {
      // 符合预期：正常发挥，不骄不馁
      gradeDelta = 0;
      cohesionDelta = 0;
      mentalDelta = 0;
      feedbackText = '\n\n成绩和预期差不多，属于正常发挥。你提醒大家不要松懈，继续按部就班复习。';
    } else if (diff > -30) {
      // 小幅低于预期：考砸了，士气低落
      gradeDelta = -1;
      cohesionDelta = 0;
      mentalDelta = -2;
      feedbackText =
        '\n\n这次考试成绩不太理想，不少同学耷拉着脑袋。你没有批评大家，而是和他们一起分析了错题——一次失利不算什么，重要的是找到问题。';
    } else {
      // 大幅低于预期：严重失利，需要反思
      gradeDelta = -2;
      cohesionDelta = -1;
      mentalDelta = -3;
      feedbackText =
        '\n\n成绩出来的那一刻，教室里一片死寂。分数比预想的低了太多，你看着成绩单，眉头紧锁——是教学方法出了问题，还是大家心态崩了？接下来必须调整了。';
    }

    // 应用变化
    if (gradeDelta !== 0) {
      newState.classGrades = Math.max(0, Math.min(100, newState.classGrades + gradeDelta));
    }
    if (cohesionDelta !== 0) {
      newState.cohesion = Math.max(0, Math.min(100, newState.cohesion + cohesionDelta));
    }
    if (mentalDelta !== 0) {
      newState.students = newState.students.map((s) => ({
        ...s,
        stats: {
          ...s.stats,
          mental: Math.max(0, Math.min(100, s.stats.mental + mentalDelta)),
        },
      }));
    }

    if (feedbackText) {
      logEntries.push({
        id: _uid('exam_feedback'),
        type: 'narrator',
        text: feedbackText.trim(),
      });
    }

    // ===== 如果是高考，加入查分报喜消息 =====
    if (results.examIndex === 8 && results.rankings) {
      logEntries.push({
        id: _uid('score_day'),
        type: 'system',
        text: '——— 两周后 · 出分日 ———',
      });
      logEntries.push({
        id: _uid('score_day_narr'),
        type: 'narrator',
        text: '出分那天，你的手机从早响到晚。消息一条接一条地进来——',
      });

      // 为每个学生生成报喜消息，根据他们的分数和人设
      const studentMessages = [];
      results.rankings.forEach((s) => {
        const student = GameData.students.find((st) => st.id === s.id);
        if (!student) return;
        let msg = '';
        const score = s.total;
        const name = s.name;

        // 根据人设和分数生成不同语气的消息
        switch (s.id) {
          case 1: // 林墨白 学霸
            msg =
              score > 670
                ? `${name}：老师，${score}分。谢谢您。`
                : `${name}：老师，我考了${score}分，不太理想，让您失望了。`;
            break;
          case 2: // 陈浩然 体育生
            msg = `${name}：老师！！！我文化分过线了！！！体育也过了！！！我能上体大了！！！`;
            break;
          case 3: // 苏晚晴 班长
            msg = `${name}：老师，我考了${score}分，应该能去第一志愿了。这一年谢谢您，您辛苦了。`;
            break;
          case 4: // 周子轩 游戏宅
            msg =
              score > 550
                ? `${name}：老师，${score}，比我估的高。还行吧。（其实他偷偷开心了一晚上）`
                : `${name}：老师，${score}，能上个本科就行。`;
            break;
          case 5: // 沈知夏 文艺少女
            msg = `${name}：老师，我考了${score}分，应该能去我想去的那个中文系了。真的谢谢您。`;
            break;
          case 6: // 赵一鸣 努力型
            msg =
              score > 500
                ? `${name}：老师！我考了${score}分！我真的做到了！谢谢您一直鼓励我！`
                : `${name}：老师，我考了${score}分，虽然不是很好，但我尽力了。谢谢您。`;
            break;
          case 7: // 黄诗琪 富家女
            msg = `${name}：老师～我考了${score}分！我妈说要送我出国，不过我还是想留在国内～谢啦老师！`;
            break;
          case 8: // 王博文 透明人
            msg = `${name}：老师，我是王博文。我考了${score}分，能上二本了。谢谢您这一年的照顾。`;
            break;
          case 9: // 刘诗雨 乖乖女
            msg = `${name}：老师呜呜呜我考了${score}分！比我估的高了三十分！谢谢您老师呜呜呜`;
            break;
          case 10: // 张昊天 叛逆
            msg =
              score > 450
                ? `${name}：老师，我${score}，过线了。谢了。（你知道他说出这句话有多难）`
                : `${name}：老师，我考了${score}，准备去当兵了。这一年麻烦您了。`;
            break;
          case 11: // 何梦瑶 转学生
            msg = `${name}：老师，我考了${score}分。这一年，谢谢您。`;
            break;
          case 12: // 孙浩宇 开心果
            msg = `${name}：老师！！！我数学居然及格了！！！总分${score}！！！我有学上了！！！今晚开黑吗老师我带你！`;
            break;
          default:
            msg = `${name}：老师，我考了${score}分，谢谢您。`;
        }
        studentMessages.push(msg);
      });

      logEntries.push({
        id: _uid('score_messages'),
        type: 'narrator',
        text: studentMessages.join('\n'),
      });

      logEntries.push({
        id: _uid('score_end'),
        type: 'narrator',
        text: '你一条一条地回，回着回着，眼眶就湿了。\n\n这一年，真的结束了。',
      });
    }

    newState.storyLog = _trimLog([...newState.storyLog, ...logEntries]);

    // ===== 约定系统：考试后检查约定是否到期 =====
    // 路线2-D：考前阶段目标对账 + 为下一考规划新目标
    if (newState.milestone) {
      const msVerdict = evaluateMilestone(newState.milestone, results);
      newState.lastMilestoneResult = msVerdict;
      newState.milestoneHistory = [...(newState.milestoneHistory || []), msVerdict];
      newState.storyLog = _trimLog([
        ...newState.storyLog,
        {
          id: _uid('ms_verdict'),
          type: 'system',
          text: `【阶段目标】${msVerdict.achieved}/${msVerdict.total} 达成 · ${msVerdict.verdict.title}`,
        },
      ]);
    }
    newState.milestone = results.examIndex < 8 ? planMilestone(newState, results.examIndex + 1) : null;
    const pactCheck = checkPactsAfterExam(newState, results);
    if (pactCheck.updatedPacts) {
      newState.activePacts = pactCheck.updatedPacts;
    }
    if (pactCheck.followupEvent) {
      newState.reviewingPactId = pactCheck.reviewingPactId;
      newState.currentEvent = pactCheck.followupEvent;
      newState.phase = 'event';
      // 记录到事件历史
      if (!newState.eventHistory.includes(pactCheck.followupEvent.id)) {
        newState.eventHistory = [...newState.eventHistory, pactCheck.followupEvent.id];
        newState.eventHistoryDays = [...(newState.eventHistoryDays || []), newState.absoluteDay || newState.day];
        newState.eventHistoryStudents = [
          ...(newState.eventHistoryStudents || []),
          pactCheck.followupEvent.involvedStudents || [],
        ];
      }
    }

    return newState;
  },

  // 检查结局（在高考结束后调用）
  checkEnding(state) {
    // 高考结束后判定结局
    if (state.examCount >= 8) {
      // 获取高考实际成绩（最后一次考试）
      const gaokaoResult =
        state.examHistory && state.examHistory.length > 0 ? state.examHistory[state.examHistory.length - 1] : null;

      // 将高考平均分（满分750）映射到0-100分制
      // 300分=0（基本没学），750分=100（满分）
      let gaokaoScore = 65;
      if (gaokaoResult && gaokaoResult.averageScore) {
        gaokaoScore = Math.max(0, Math.min(100, (gaokaoResult.averageScore - 300) / 4.5));
      }

      // 综合分：30%平时状态 + 70%高考实际成绩
      const finalScore = state.classGrades * 0.3 + gaokaoScore * 0.7;
      const cohesion = state.cohesion;
      // 周制行动点版：burnout 判定用 burnoutRisk（班级 avgMental 连续 3 周 < 45，或老师 mental 连续 2 周 < 30）
      const isBurnout = state.burnoutRisk === true;

      // ===== 第一步：判定主结局维度（成绩+凝聚力，阈值来自120局实测标定表）=====
      // 数值R3/R4：elite 过程门控——累计教学投入 ≥ 260AP；finalScore 线 59 → 58
      const TEACH_AP_GATE = 260;
      const teachAp = (state.actionStatTotal && state.actionStatTotal['教学']) || 0;
      let mainEnding;
      if (finalScore >= 58 && cohesion >= 75 && teachAp >= TEACH_AP_GATE) mainEnding = 'elite';
      else if (cohesion >= 78 && finalScore >= 52) mainEnding = 'warm';
      else if (finalScore < 48 || cohesion < 25) mainEnding = 'chaos';
      else mainEnding = 'growth';

      // ===== 第二步：根据是否燃尽，组合不同结局文本 =====
      const endings = {
        elite: {
          normal: {
            id: 'ending_elite',
            name: '桃李满天下',
            type: 'best',
            description:
              '全班发挥出色，多人考入顶尖学府。你站在毕业典礼的讲台上，看着台下一张张笑脸，知道这一年的辛苦都值了。你成为了传说中的名师。',
          },
          burnout: {
            id: 'ending_elite_burnout',
            name: '桃李满天下·燃尽',
            type: 'bittersweet',
            description:
              '孩子们考得都很好，多人考入了理想的大学。但你没有出现在毕业典礼上——高考结束的第二天，你就因为过度劳累住进了医院。看着家长群里满屏的感谢，你躺在病床上笑了笑。这一切，值得吗？也许吧。',
          },
        },
        warm: {
          normal: {
            id: 'ending_warm',
            name: '温暖的回忆',
            type: 'good',
            description:
              '也许成绩不是最好的，但这一年成为了所有人最珍贵的回忆。毕业晚会上大家哭成一团，约定每年都要回来看你。很多年后，你还会收到他们的消息。',
          },
          burnout: {
            id: 'ending_warm_burnout',
            name: '温暖的回忆·燃尽',
            type: 'bittersweet',
            description:
              '这一年，你把所有的爱和精力都给了学生。他们都很爱你，毕业时抱着你哭。但你知道自己撑不住了——长期的熬夜和焦虑让你的身体发出了警报。送走他们之后，你申请了长假。',
          },
        },
        growth: {
          normal: {
            id: 'ending_growth',
            name: '各自的成长',
            type: 'normal',
            description:
              '每个人都找到了自己的方向，走向了不同的未来。有人考去了远方，有人留在家乡。不是所有人都考进了名校，但这一年他们都长大了。你也是。',
          },
          burnout: {
            id: 'ending_burnout',
            name: '心力交瘁',
            type: 'bittersweet',
            description:
              '这一年你没使过多少劲，日子一天天滑过去。孩子们的精气神肉眼可见地垮了下去——早读越来越静，笑也越来越少。出分那天不算灾难，大部分人都有学上，可谁也没能往前多走一步。你坐在空教室里，头一次觉得，当班主任原来这么耗人。',
          },
        },
        chaos: {
          normal: {
            id: 'ending_chaos',
            name: '失控的班级',
            type: 'bad',
            description:
              '班级彻底失控，你被调离了岗位。最后那几个月，教室里乱成一锅粥，高考成绩自然惨不忍睹。你收拾东西离开办公室的时候，没有学生来送你。这是一次失败的教育经历。',
          },
          burnout: {
            id: 'ending_chaos_burnout',
            name: '满盘皆输',
            type: 'bad',
            description:
              '你累垮了，班级也没管好。高考成绩一塌糊涂，还有几个学生连专科线都没上。你躺在医院里看着天花板，想不通这一年到底是为了什么。也许你从一开始就不适合当班主任。',
          },
        },
      };

      const ending = endings[mainEnding][isBurnout ? 'burnout' : 'normal'];
      // 结局尾声演出：燃尽走各主结局专属尾声（elite/warm/growth/chaos 各有燃尽版），
      // 无专属时回退通用 ending_burnout，避免"结局卡说住院、尾声演典礼"的冲突
      let epilogueKey = `ending_${mainEnding}`;
      if (isBurnout) {
        const burnoutKey = `ending_${mainEnding}_burnout`;
        epilogueKey = ENDING_EPILOGUES[burnoutKey] ? burnoutKey : 'ending_burnout';
      }
      return {
        ...ending,
        prelude: (AFTER_GAOKAO_EVENT && AFTER_GAOKAO_EVENT.segs) || [],
        preludeChoice: (AFTER_GAOKAO_EVENT && AFTER_GAOKAO_EVENT.choice) || null,
        epilogue: ENDING_EPILOGUES[epilogueKey] || [],
      };
    }

    // 日常极端状态预警（不直接结局，返回 null）
    return null;
  },

  // 存档
  saveGame(state, slot = 0) {
    const saveData = {
      ...state,
      savedAt: new Date().toISOString(),
      version: '1.0',
    };
    try {
      localStorage.setItem(`teacher_sim_save_${slot}`, JSON.stringify(saveData));
      return true;
    } catch (err) {
      // 配额写满 / 隐私模式 / localStorage 被禁用时，不能让异常冒泡导致整页白屏
      console.error('[saveGame] 写入存档失败：', err);
      return false;
    }
  },

  // 读档
  loadGame(slot = 0) {
    const data = localStorage.getItem(`teacher_sim_save_${slot}`);
    if (!data) return null;
    try {
      const save = JSON.parse(data);
      // 用初始状态作为兜底，补齐旧版本存档可能缺失的字段
      // skipNewGameHooks：读档兜底必须是"纯净" initial——
      // 不执行抽取系统钩子（否则每次读档 totalGames+1 并重抽主要学生）
      const initial = this.getInitialState({ skipNewGameHooks: true });
      // 兼容旧存档：如果没有 absoluteDay，根据 day/month 推算
      const savedAbsoluteDay =
        save.absoluteDay ||
        (() => {
          const monthDays = { 9: 30, 10: 31, 11: 30, 12: 31, 1: 31, 2: 28, 3: 31, 4: 30, 5: 31, 6: 30 };
          const monthOrder = [9, 10, 11, 12, 1, 2, 3, 4, 5, 6];
          let abs = 0;
          const m = save.month || 9;
          const d = save.day || 1;
          for (const mo of monthOrder) {
            if (mo === m) {
              abs += d;
              break;
            }
            abs += monthDays[mo] || 30;
          }
          return abs;
        })();
      // 兼容旧存档：根据 absoluteDay 推算 weekIndex
      const computedWeekIndex = save.weekIndex || Math.floor((savedAbsoluteDay - 1) / 7) + 1;
      const merged = {
        ...initial,
        ...save,
        weekIndex: computedWeekIndex,
        absoluteDay: savedAbsoluteDay,
        // 确保对象类字段也被合并（浅合并一层）
        trustMap: { ...initial.trustMap, ...(save.trustMap || {}) },
        studentInteractions: { ...initial.studentInteractions, ...(save.studentInteractions || {}) },
        teachingProgress: { ...initial.teachingProgress, ...(save.teachingProgress || {}) },
        examHistory: save.examHistory || [],
        displayedStoryIds: save.displayedStoryIds || [],
        // 抽取系统字段：一律以存档为准；早于抽取系统的旧存档缺失时用安全空值兜底
        // （消费方均有 || [] / || {} 防御，chainGate 对空 mainStudents 兜底放行）
        // 绝不在读档路径重抽，避免拿到与本局无关的主要学生
        mainStudents: save.mainStudents || [],
        roleAnchors: save.roleAnchors || {},
        pickMeta: save.pickMeta || null,
        backgroundStudents: save.backgroundStudents || [],
        notebook: save.notebook || [],
      };
      // 兼容旧存档：如果没有 displayedStoryIds，自动收集 storyLog 中的 ID
      if (merged.displayedStoryIds.length === 0 && save.storyLog && save.storyLog.length > 0) {
        merged.displayedStoryIds = save.storyLog.filter((item) => item.id).map((item) => item.id);
      }
      // 兼容旧存档：确保 talkHistory 每个学生的 _meta 字段存在
      if (merged.talkHistory) {
        const _defaultMeta = {
          totalTalks: 0,
          lastTalkDay: null,
          lastTalkTopicId: null,
          evolvedTopics: [],
          pathTalkCount: 0,
        };
        Object.keys(merged.talkHistory).forEach((sid) => {
          if (typeof merged.talkHistory[sid] === 'object' && !merged.talkHistory[sid]._meta) {
            merged.talkHistory[sid]._meta = { ..._defaultMeta };
          }
        });
      }
      // 兼容旧存档：daysSinceDiscipline 是按天递增，迁移到按周（仅旧版日制存档无 weekIndex 时迁移）
      if (save.absoluteDay && !save.weekIndex && !save._migratedToWeekly) {
        merged.daysSinceDiscipline = Math.floor((save.daysSinceDiscipline || 0) / 7);
        merged._migratedToWeekly = true;
      }
      return merged;
    } catch (e) {
      return null;
    }
  },

  // 获取所有存档
  getAllSaves() {
    const saves = [];
    for (let i = 0; i < 5; i++) {
      const data = localStorage.getItem(`teacher_sim_save_${i}`);
      if (data) {
        try {
          const save = JSON.parse(data);
          saves.push({
            slot: i,
            day: save.day,
            savedAt: save.savedAt,
            cohesion: save.cohesion,
            classGrades: save.classGrades,
          });
        } catch (e) {
          saves.push({ slot: i, empty: true });
        }
      } else {
        saves.push({ slot: i, empty: true });
      }
    }
    return saves;
  },
  // ========== 游戏总结（结束游戏） ==========
  generateSummary(state) {
    const students = GameData.students;
    const trustMap = state.trustMap || {};
    const interactions = state.studentInteractions || {};
    const examHistory = state.examHistory || [];

    // 1. 计算总天数
    const totalDays = state.day - 1; // 已经过去的完整天数

    // 2. 统计互动次数
    const interactionEntries = students
      .map((s) => ({
        name: s.name,
        count: interactions[s.id] || 0,
        trust: trustMap[s.id] || 0,
      }))
      .sort((a, b) => b.count - a.count);

    const totalInteractions = interactionEntries.reduce((sum, e) => sum + e.count, 0);
    const topInteracted = interactionEntries.filter((e) => e.count > 0).slice(0, 3);

    // 3. 考试统计
    const examCount = examHistory.length;
    let avgScoreTrend = '尚无数据';
    if (examHistory.length >= 2) {
      const firstAvg = examHistory[0].rankings
        ? examHistory[0].rankings.reduce((s, r) => s + r.total, 0) / examHistory[0].rankings.length
        : 0;
      const lastAvg = examHistory[examHistory.length - 1].rankings
        ? examHistory[examHistory.length - 1].rankings.reduce((s, r) => s + r.total, 0) /
          examHistory[examHistory.length - 1].rankings.length
        : 0;
      const diff = Math.round(lastAvg - firstAvg);
      avgScoreTrend =
        diff > 0 ? `班级均分上升 ${diff} 分` : diff < 0 ? `班级均分下降 ${Math.abs(diff)} 分` : '班级均分持平';
    } else if (examHistory.length === 1) {
      const onlyAvg = examHistory[0].rankings
        ? Math.round(examHistory[0].rankings.reduce((s, r) => s + r.total, 0) / examHistory[0].rankings.length)
        : 0;
      avgScoreTrend = `班级均分 ${onlyAvg} 分（仅1次考试）`;
    }

    // 4. 能力成长
    const abilityGrowth = {
      teaching: state.teaching || 1,
      insight: state.insight || 1,
      management: state.management || 1,
    };

    // 5. 班级状态
    const cohesion = state.cohesion || 50;
    const classGrades = state.classGrades || 65;

    // 6. 信任度分布
    const trustHigh = interactionEntries.filter((e) => e.trust >= 60).length;
    const trustMid = interactionEntries.filter((e) => e.trust >= 30 && e.trust < 60).length;
    const trustLow = interactionEntries.filter((e) => e.trust < 30).length;

    // 7. 生成评语
    let title = '';
    let description = '';

    if (totalDays <= 3) {
      title = '初来乍到';
      description = `你在高三（7）班度过了 ${totalDays} 天。虽然时间不长，但每一天的选择都在悄然播种。也许下次，你可以多和学生们聊聊——他们会给你意想不到的回应。`;
    } else if (totalDays <= 14) {
      if (totalInteractions >= 8) {
        title = '春风化雨';
        description = `${totalDays} 天的时光里，你与学生们建立了 ${totalInteractions} 次对话。你正在成为他们信赖的人。${avgScoreTrend !== '尚无数据' ? avgScoreTrend + '，' : ''}班级凝聚力为 ${cohesion}。继续走下去，你会看到改变。`;
      } else {
        title = '摸着石头过河';
        description = `${totalDays} 天的班主任生涯，你进行了 ${totalInteractions} 次互动。高三的时间很紧，但你已经迈出了第一步。${avgScoreTrend !== '尚无数据' ? avgScoreTrend + '。' : ''}也许下一轮，可以尝试更多地走近学生。`;
      }
    } else if (totalDays <= 60) {
      if (cohesion >= 60 && totalInteractions >= 15) {
        title = '良师益友';
        description = `${totalDays} 天的朝夕相处，你赢得了学生们的信任——${trustHigh} 名学生与你建立了深厚关系。${avgScoreTrend}，班级凝聚力达到 ${cohesion}。你不仅是一位老师，更是他们的朋友。`;
      } else if (cohesion < 40) {
        title = '艰难前行';
        description = `${totalDays} 天的管理之路并不平坦。班级凝聚力 ${cohesion}，${avgScoreTrend}。但每一个教育者都会经历这样的阶段——重要的是你从未放弃。`;
      } else {
        title = '稳步前进';
        description = `${totalDays} 天的坚守，班级凝聚力 ${cohesion}，${avgScoreTrend}。你在教学（${abilityGrowth.teaching}）、洞察（${abilityGrowth.insight}）、管理（${abilityGrowth.management}）三个维度都在成长。高三的路还长，但方向是对的。`;
      }
    } else {
      if (cohesion >= 70 && totalInteractions >= 30) {
        title = '桃李满天下';
        description = `${totalDays} 天——你几乎走完了整个高三学年。${trustHigh} 名学生与你建立了深厚信任，${avgScoreTrend}。你改变了这个班级的轨迹，也改变了自己。这段旅程，值得铭记。`;
      } else {
        title = '岁月如歌';
        description = `${totalDays} 天的班主任生涯即将落幕。班级凝聚力 ${cohesion}，${avgScoreTrend}。你与 ${topInteracted.length} 名学生建立了特别的联系。教育的意义，往往不在当下显现，而在多年以后回响。`;
      }
    }

    return {
      title,
      description,
      stats: {
        totalDays,
        totalInteractions,
        topInteracted,
        examCount,
        avgScoreTrend,
        abilityGrowth,
        cohesion,
        classGrades,
        trustDistribution: { high: trustHigh, mid: trustMid, low: trustLow },
      },
    };
  },
};
