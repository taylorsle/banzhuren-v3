// 学生信息解锁系统
// 每个学生有多个解锁等级，控制显示的信息粒度
import TalkData from '../data/talkData.js'

export default {
  // 解锁等级定义
  levels: {
    0: { name: '陌生', desc: '只知道名字和座位' },
    1: { name: '印象', desc: '有了模糊的第一印象' },
    2: { name: '熟悉', desc: '了解了一些基本性格' },
    3: { name: '了解', desc: '比较清楚对方的性格和情况' },
    4: { name: '深入', desc: '知道了一些背景和心事' },
    5: { name: '知心', desc: '对方愿意对你敞开心扉' }
  },

  // 每个学生的外观描述（肉眼可见，初始解锁）
  appearances: {
    1: '总是低着头写字，很安静的样子，戴着一副细框眼镜。',
    2: '个子很高，皮肤是健康的小麦色，总穿着运动服。',
    3: '梳着整齐的马尾，坐得笔直，看起来很干练。',
    4: '头发有点乱，总是一副没睡醒的样子，上课爱睡觉。',
    5: '留着长发，总是安安静静的，喜欢看课外书。',
    6: '穿着很朴素，总是在埋头做题，很少抬头。',
    7: '打扮得很时髦，指甲涂得很漂亮，经常照镜子。',
    8: '中等个子，长相普通，总是坐在座位上不太说话。',
    9: '个子小小的，眼睛圆圆的，看起来很乖巧。',
    10: '个子很高，表情冷冷的，身上有股不好惹的气质。',
    11: '总是看着窗外，眼神很淡，给人一种距离感。',
    12: '总是在笑，话很多，喜欢跟周围的人打闹。'
  },

  // 每个等级解锁的内容（按学生定制）
  // level 1: 模糊印象（一句话描述）
  // level 2: 1个最明显的性格标签 + 大致成绩水平
  // level 3: 2-3个性格标签 + 心理状态大致判断
  // level 4: 性格描述 + 家庭背景 + 详细属性
  // level 5: 隐藏心结/秘密

  // 模糊印象（level 1）
  firstImpressions: {
    1: '感觉挺安静的，不太爱说话。',
    2: '看起来很阳光，应该是体育生吧。',
    3: '感觉很负责任的样子，应该是班干部。',
    4: '看起来不太好管，有点吊儿郎当的。',
    5: '文文静静的，像是喜欢读书的样子。',
    6: '感觉很老实，学习应该挺努力的。',
    7: '看起来家境不错，挺爱打扮的。',
    8: '印象不深，好像没什么存在感。',
    9: '看起来很乖的样子，应该挺听话的。',
    10: '看起来不太好接近，有点凶。',
    11: '感觉挺神秘的，总是一个人待着。',
    12: '挺活泼的，话很多的样子。'
  },

  // 基础标签（level 2，只显示1个最明显的）
  primaryTags: {
    1: '学习好',
    2: '体育生',
    3: '班长',
    4: '爱睡觉',
    5: '爱看书',
    6: '很努力',
    7: '爱打扮',
    8: '没存在感',
    9: '很听话',
    10: '叛逆',
    11: '独来独往',
    12: '话多'
  },

  // 成绩大致水平（level 2 解锁）
  gradeLevels: {
    1: '成绩很好',
    2: '成绩较差',
    3: '成绩优秀',
    4: '成绩中等偏下',
    5: '成绩中等偏上',
    6: '成绩中等',
    7: '成绩较差',
    8: '成绩中等',
    9: '成绩较好',
    10: '成绩差',
    11: '成绩中等偏上',
    12: '成绩中等偏下'
  },

  // 心理状态大致判断（level 3 解锁）
  mentalJudgements: {
    1: '看起来压力有点大',
    2: '心态挺好的',
    3: '好像总是很焦虑',
    4: '看起来没心没肺的',
    5: '感觉有点敏感',
    6: '好像有点自卑',
    7: '看起来没什么烦恼',
    8: '心态还行',
    9: '感觉有点脆弱',
    10: '看不太出来',
    11: '感觉有心事',
    12: '看起来挺乐观的'
  },

  // 获取学生当前解锁等级
  getUnlockLevel(studentId, interactionCount, trust, insightLevel) {
    // 基础等级由互动次数决定
    let level = 0;
    if (interactionCount >= 1) level = 1;
    if (interactionCount >= 3) level = 2;
    if (interactionCount >= 5) level = 3;

    // 好感度提升解锁上限
    if (trust >= 60 && level < 4) level = 4;
    if (trust >= 80 && level < 5) level = 5;

    // 洞察等级可以让等级+1（最多+1）
    if (insightLevel >= 3 && level > 0 && level < 5) {
      level = Math.min(5, level + 1);
    }

    return level;
  },

  // 获取学生显示信息
  getStudentDisplayInfo(student, unlockLevel, trust) {
    const info = {
      name: student.name,
      seat: student.seat,
      gender: student.gender,
      appearance: this.appearances[student.id],
      unlockLevel: unlockLevel,
      unlockName: this.levels[unlockLevel].name,
      unlockDesc: this.levels[unlockLevel].desc,
      // 以下根据等级逐步解锁
      impression: unlockLevel >= 1 ? this.firstImpressions[student.id] : null,
      primaryTag: unlockLevel >= 2 ? this.primaryTags[student.id] : null,
      gradeLevel: unlockLevel >= 2 ? this.gradeLevels[student.id] : null,
      tags: unlockLevel >= 3 ? student.tags.slice(0, 2) : (unlockLevel >= 2 ? [this.primaryTags[student.id]] : []),
      mentalJudgement: unlockLevel >= 3 ? this.mentalJudgements[student.id] : null,
      showMentalBar: unlockLevel >= 3,
      showGradeBar: unlockLevel >= 2,
      personality: unlockLevel >= 4 ? student.personality : null,
      background: unlockLevel >= 4 ? student.background : null,
      showFullStats: unlockLevel >= 4,
      hiddenTrauma: unlockLevel >= 5 ? student.hidden.trauma : null,
      hiddenSecret: unlockLevel >= 5 ? student.hidden.secret : null,
      // 好感度显示
      showTrust: unlockLevel >= 2,
      trustLevel: unlockLevel >= 2 ? TalkData.getTrustLevel(trust) : null
    };

    return info;
  },

  // 特质转变规则：根据学生当前属性状态，返回更新后的 tags
  // 满足条件时，原有负面特质会被正面特质替换
  traitTransformations: {
    // 聪明但懒 → 自律学霸（成绩提升 + 服从提升）
    '聪明但懒': {
      to: '自律学霸',
      condition: (s) => s.stats.grades >= 75 && s.stats.obedience >= 60,
      removeTags: ['聪明但懒', '游戏宅']
    },
    // 叛逆 → 懂事（服从提升 + 好感提升）
    '叛逆': {
      to: '懂事',
      condition: (s) => s.stats.obedience >= 55 && (window.__currentTrust || 0) >= 50,
      removeTags: ['叛逆', '打架']
    },
    // 自卑 → 自信（心理状态提升）
    '自卑': {
      to: '自信',
      condition: (s) => s.stats.mental >= 65,
      removeTags: ['自卑']
    },
    // 成绩吊车尾 → 努力型（成绩提升）
    '成绩吊车尾': {
      to: '努力型',
      condition: (s) => s.stats.grades >= 55,
      removeTags: ['成绩吊车尾']
    },
    // 敏感 → 坚强（心理状态提升）
    '敏感': {
      to: '坚强',
      condition: (s) => s.stats.mental >= 75,
      removeTags: ['敏感']
    },
    // 爱哭 → 独立（心理状态提升 + 服从提升）
    '爱哭': {
      to: '独立',
      condition: (s) => s.stats.mental >= 70 && s.stats.obedience >= 85,
      removeTags: ['爱哭', '依赖心强']
    },
    // 透明人 → 活跃（好感提升）
    '透明人': {
      to: '活跃',
      condition: (s) => (window.__currentTrust || 0) >= 60,
      removeTags: ['透明人']
    },
    // 娇气 → 懂事（服从提升）
    '娇气': {
      to: '懂事',
      condition: (s) => s.stats.obedience >= 75,
      removeTags: ['娇气']
    }
  },

  // 检查并应用特质转变，返回 { changed, oldTags, newTags, transformDesc } 或 null
  checkTraitTransformation(student, trust) {
    if (!student || !student.tags) return null;
    window.__currentTrust = trust;
    for (const oldTag of student.tags) {
      const rule = this.traitTransformations[oldTag];
      if (rule && rule.condition(student)) {
        const newTags = student.tags.filter(t => !rule.removeTags.includes(t));
        if (!newTags.includes(rule.to)) {
          newTags.push(rule.to);
        }
        return {
          changed: true,
          oldTag: oldTag,
          newTag: rule.to,
          oldTags: [...student.tags],
          newTags: newTags,
          transformDesc: `${student.name}发生了转变：「${oldTag}」→「${rule.to}」`
        };
      }
    }
    delete window.__currentTrust;
    return null;
  },

  // 应用特质转变到状态（在交互结束后调用）
  // targetStudentIds: 可选，限定只检查指定学生（如谈心对象）；不传则检查全班（如班会/事件后）
  applyTraitTransformations(state, targetStudentIds) {
    const newState = { ...state };
    const transforms = [];
    const targetSet = targetStudentIds ? new Set(targetStudentIds) : null;
    newState.students = state.students.map(s => {
      // 如果指定了目标学生，只检查目标学生；否则检查全班
      if (targetSet && !targetSet.has(s.id)) return s;
      const trust = state.trustMap[s.id] || 20;
      const result = this.checkTraitTransformation(s, trust);
      if (result && result.changed) {
        transforms.push(result.transformDesc);
        return { ...s, tags: result.newTags };
      }
      return s;
    });
    return { state: newState, transforms };
  },

  // 观察操作：随机解锁1-2个学生的信息
  observeStudents(state) {
    const { students, studentInteractions, trustMap, insight } = state;
    const newState = { ...state };
    const newInteractions = { ...studentInteractions };
    const results = [];

    // 选择1-2个当前解锁等级最低的学生
    const studentLevels = students.map(s => {
      const interactions = newInteractions[s.id] || 0;
      const trust = trustMap[s.id] || 20;
      const level = this.getUnlockLevel(s.id, interactions, trust, insight);
      return { id: s.id, level: level, interactions: interactions };
    });

    // 按解锁等级排序，优先解锁等级低的
    studentLevels.sort((a, b) => a.level - b.level);

    // 随机选1-2个（洞察等级越高，选的越多）
    const count = insight >= 5 ? 2 : 1;
    const candidates = studentLevels.filter(s => s.level < 5).slice(0, count + 2);
    const selected = [];
    for (let i = 0; i < count && candidates.length > 0; i++) {
      const idx = Math.floor(Math.random() * candidates.length);
      selected.push(candidates.splice(idx, 1)[0]);
    }

    // 给选中的学生增加互动次数（模拟"观察到了一些东西"）
    selected.forEach(s => {
      const current = newInteractions[s.id] || 0;
      newInteractions[s.id] = current + 1;
      const student = students.find(st => st.id === s.id);
      if (student) {
        results.push({
          name: student.name,
          id: s.id,
          newLevel: this.getUnlockLevel(s.id, newInteractions[s.id], trustMap[s.id] || 20, insight),
          insight: this.firstImpressions[s.id] || '有了一些新的了解'
        });
      }
    });

    newState.studentInteractions = newInteractions;
    newState.observeResults = results;

    return newState;
  }
};
