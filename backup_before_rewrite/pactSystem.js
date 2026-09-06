// 班主任模拟器·约定系统（Pact System）
// 机制：学生提出让步请求 → 老师可无条件同意/有条件约定/拒绝 → 约定在未来考试后验证 → 触发后续事件 → 可链式延续
// 设计原则：真实克制、条件可量化（分数/排名）、后续选项有好有坏有中性、约定可延续可终止

// ============ 约定请求事件（按周触发） ============
// 每个请求事件结构与 weekEvents 一致：{ week, title, segs, choice }
// 选项的 effect 中可包含 createPact 字段来创建约定
export const pactRequestEvents = {
  // 第一次月考前2周（W2）：学生请求少布置作业
  2: {
    id: 'pact_req_homework',
  topics: ['homework'],
    title: '作业的请求',
    segs: [
      { type: 'scene', text: '—— 办公室 · 下午 ——' },
      {
        type: 'narrator',
        text: '下午没课的时候，苏晚晴和几个女生一起来了办公室。苏晚晴是班长，说话比较有分寸，她站在你桌前，有点犹豫地开了口。',
      },
      { type: 'dialogue', speaker: '苏晚晴', speakerType: 'student', text: '老师……我们想跟您商量个事。' },
      { type: 'narrator', text: '你放下笔，示意她说下去。' },
      {
        type: 'dialogue',
        speaker: '苏晚晴',
        speakerType: 'student',
        text: '就是……最近各科作业都挺多的，大家每天写到很晚。您这门课我们知道重要，但能不能……平时的作业稍微少一点？我们保证上课认真听。',
      },
      {
        type: 'narrator',
        text: '她身后的几个女生互相看了看，没人敢接话。你知道这不是苏晚晴一个人的想法——最近批改作业时已经能看出来，有几个学生开始抄答案了。',
      },
    ],
    choice: {
      prompt: '你怎么回应？',
      options: [
        {
          text: '「行，作业减一半。」（直接同意）',
          result:
            '苏晚晴眼睛亮了一下，连声道谢。几个女生走出办公室时脚步都轻了不少。消息很快传开，那天晚自习教室里的气氛明显轻松了一些。',
          effect: {
            cohesion: 3,
            studentsApply: { mental: 3 },
            createPact: {
              type: 'homework_reduction',
              subtype: 'unconditional',
              description: '已同意减少作业量（无附加条件）',
              targetExamIndex: null,
              condition: null,
              ongoingEffect: { homeworkLoad: 'reduced' },
            },
          },
        },
        {
          text: '「可以减，但第一次月考，班级平均分得稳住450以上。」（同意但讲条件）',
          result:
            '苏晚晴想了想，认真地点了点头：「行，老师，我们努力。」她回去后跟全班说了这个约定，那天之后你能感觉到，教室里多了一股较劲的劲头——不是被逼的，是他们自己答应的事。',
          effect: {
            cohesion: 2,
            studentsApply: { mental: 2 },
            createPact: {
              type: 'homework_reduction',
              subtype: 'conditional',
              description: '减少作业量，约定第一次月考班级平均分≥450',
              targetExamIndex: 1,
              condition: { type: 'average_score', operator: '>=', value: 450 },
              ongoingEffect: { homeworkLoad: 'reduced' },
            },
          },
        },
        {
          text: '「高三了还想着少做作业？这个思想有问题。」（不同意，训斥）',
          result:
            '苏晚晴的脸一下子红了，低下头没再说话。几个女生默默退出了办公室。那天晚自习你去教室转，发现气氛有点闷，几个学生抬头看了你一眼又赶紧低下。',
          effect: {
            cohesion: -3,
            studentsApply: { mental: -3 },
            studentObedience: 3,
          },
        },
      ],
    },
  },
};

// ============ 约定后续事件（考试验证后触发） ============
// key: `${pactType}_${fulfilled ? 'fulfilled' : 'broken'}`
export const pactFollowupEvents = {
  // 少布置作业·约定达成
  homework_reduction_fulfilled: {
    id: 'pact_followup_homework_fulfilled',
    title: '约定达成',
    description: '月考成绩出来了，班级平均分450以上——你们的约定，学生们做到了。',
    choices: [
      {
        text: '「说到做到，作业继续保持这个量。」（继续维持约定）',
        result:
          '你在班会上提了一句：「上次说的事，你们做到了，我也说到做到。」教室里有人小声欢呼了一下。作业量继续维持在减少后的水平，学生们的劲头还在。',
        effect: {
          cohesion: 3,
          studentsApply: { mental: 3 },
          continuePact: { nextExamIndex: 2 },
        },
      },
      {
        text: '「考得不错，作业再减一点，下次期中稳住就行。」（加码，给更多自由）',
        result:
          '学生们没想到你会主动再减，反应比上次还大。孙浩宇当场说了句「老师万岁」，被苏晚晴瞪了一眼才收住。但你也在观察——自由给多了，会不会飘？',
        effect: {
          cohesion: 5,
          studentsApply: { mental: 4 },
          continuePact: { nextExamIndex: 2, tighten: false, homeworkLoad: 'minimal' },
        },
      },
      {
        text: '「考得好是你们自己努力，作业恢复正常量吧。」（兑现后结束约定）',
        result:
          '你没有多说什么，只是把作业量恢复了正常。有几个学生小声抱怨了两句，但也没再说什么——约定结束了，大家都明白。',
        effect: {
          studentsApply: { mental: -1 },
          endPact: true,
        },
      },
    ],
  },

  // 少布置作业·约定未达成
  homework_reduction_broken: {
    id: 'pact_followup_homework_broken',
    title: '约定没达成',
    description: '月考成绩出来了，班级平均分没到450。你们的约定，学生们没做到。',
    choices: [
      {
        text: '「说好的事没做到，作业恢复原来的量。」（按约定加回作业）',
        result:
          '你在班会上平静地说了这件事，没有训斥，只是把作业量恢复了。学生们没人反驳——是他们自己没做到。教室里安静了好几天。',
        effect: {
          studentsApply: { mental: -3 },
          studentObedience: 2,
          endPact: true,
        },
      },
      {
        text: '「这次题确实偏难，我看了排名，不算差。再给你们一次机会，期中见。」（归因题目难，继续约定）',
        result:
          '你翻了年级排名，发现虽然均分没到450，但年级排名其实没退步——这次题确实难。你把这个分析跟学生说了，他们松了口气，也更服你了。约定延续到期中考试。',
        effect: {
          cohesion: 2,
          studentsApply: { mental: 2 },
          trustMap: { 3: 3 },
          continuePact: { nextExamIndex: 2 },
        },
      },
      {
        text: '「没考好是有原因的，我相信你们，作业不减也不加，再看一次。」（继续相信，维持现状）',
        result:
          '你没有提约定的事，也没有加作业。有几个学生反而有点不安——他们以为你会发火。这种"不骂但也不松"的态度，比训斥更让他们心里记挂。',
        effect: {
          studentsApply: { mental: 1 },
          continuePact: { nextExamIndex: 2, conditionOverride: { type: 'average_score', operator: '>=', value: 445 } },
        },
      },
      {
        text: '「算了，作业就这样吧，考多少算多少。」（彻底放任）',
        result:
          '你摆摆手说算了。学生们愣了一下，然后有人露出了松了口气的表情。但你心里清楚——放任的代价，会在后面慢慢显现。',
        effect: {
          cohesion: -2,
          studentsApply: { mental: 2, obedience: -3 },
          endPact: true,
          ongoingEffect: { homeworkLoad: 'minimal' },
        },
      },
    ],
  },
};

// ============ 约定系统核心函数 ============

// 创建约定（返回新的pact对象）
export function createPact(state, pactData) {
  return {
    id: `pact_${pactData.type}_${Date.now()}`,
    type: pactData.type,
    subtype: pactData.subtype || 'conditional',
    description: pactData.description,
    targetExamIndex: pactData.targetExamIndex,
    condition: pactData.condition,
    startWeek: state.weekIndex,
    // 无条件约定（targetExamIndex 为 null）创建即视为已生效的持续约定，避免在考试后因 targetExamIndex 不匹配而永不结算
    status: pactData.subtype === 'unconditional' || !pactData.condition ? 'continued' : 'active',
    ongoingEffect: pactData.ongoingEffect || null,
    history: [{ week: state.weekIndex, action: 'created' }],
  };
}

// 考试后检查所有约定，返回 { updatedPacts, followupEvent }
// followupEvent 为需要触发的后续事件（如果有约定到期需要验证）
export function checkPactsAfterExam(state, examResult) {
  const examIndex = examResult.examIndex;
  const pacts = state.activePacts || [];
  let followupEvent = null;
  let reviewingPactId = null;

  const updatedPacts = pacts.map((pact) => {
    if (pact.status !== 'active') return pact;
    if (pact.targetExamIndex !== examIndex) return pact;

    // 无条件约定（如直接同意减作业）不需要验证
    if (pact.subtype === 'unconditional' || !pact.condition) {
      return {
        ...pact,
        status: 'continued',
        history: [...pact.history, { week: state.weekIndex, action: 'exam_passed_no_condition' }],
      };
    }

    // 验证条件
    const fulfilled = _evaluateCondition(pact.condition, examResult);
    const status = fulfilled ? 'pending_review_fulfilled' : 'pending_review_broken';

    // 只触发第一个需要验证的约定（避免一次考试弹多个后续事件）
    if (!followupEvent) {
      const eventKey = `${pact.type}_${fulfilled ? 'fulfilled' : 'broken'}`;
      followupEvent = pactFollowupEvents[eventKey] || null;
      reviewingPactId = pact.id;
    }

    return {
      ...pact,
      status,
      history: [
        ...pact.history,
        { week: state.weekIndex, action: fulfilled ? 'condition_fulfilled' : 'condition_broken' },
      ],
    };
  });

  return { updatedPacts, followupEvent, reviewingPactId };
}

// 评估约定条件是否达成
function _evaluateCondition(condition, examResult) {
  if (!condition) return true;

  switch (condition.type) {
    case 'average_score': {
      const avg = examResult.averageScore || 0;
      return _compare(avg, condition.operator, condition.value);
    }
    case 'grade_rank': {
      // 班级年级排名（需要examResult中有gradeRank，取平均或班级排名）
      // 目前examResult.rankings中每个学生有gradeRank，取班级平均排名
      const rankings = examResult.rankings || [];
      if (rankings.length === 0) return false;
      const avgGradeRank = rankings.reduce((s, r) => s + (r.gradeRank || 999), 0) / rankings.length;
      return _compare(avgGradeRank, condition.operator, condition.value);
    }
    case 'pass_count': {
      return _compare(examResult.passCount || 0, condition.operator, condition.value);
    }
    default:
      return false;
  }
}

function _compare(value, operator, target) {
  switch (operator) {
    case '>=':
      return value >= target;
    case '<=':
      return value <= target;
    case '>':
      return value > target;
    case '<':
      return value < target;
    case '==':
      return value === target;
    default:
      return false;
  }
}

// 处理后续事件选项中的约定操作（continuePact / endPact）
// 返回更新后的pacts数组
export function applyPactChoiceEffect(state, effect) {
  let pacts = [...(state.activePacts || [])];
  const reviewingId = state.reviewingPactId;

  if (effect.endPact && reviewingId) {
    pacts = pacts.map((p) =>
      p.id === reviewingId
        ? { ...p, status: 'ended', history: [...p.history, { week: state.weekIndex, action: 'ended_by_choice' }] }
        : p
    );
  }

  if (effect.continuePact && reviewingId) {
    pacts = pacts.map((p) => {
      if (p.id !== reviewingId) return p;
      const nextCondition = effect.continuePact.conditionOverride || p.condition;
      return {
        ...p,
        status: 'active',
        targetExamIndex: effect.continuePact.nextExamIndex,
        condition: nextCondition,
        ongoingEffect: effect.continuePact.homeworkLoad
          ? { ...(p.ongoingEffect || {}), homeworkLoad: effect.continuePact.homeworkLoad }
          : p.ongoingEffect,
        history: [
          ...p.history,
          { week: state.weekIndex, action: 'continued', nextExam: effect.continuePact.nextExamIndex },
        ],
      };
    });
  }

  return pacts;
}

// 获取当前所有活跃约定的持续效果汇总
export function getOngoingPactEffects(state) {
  const pacts = state.activePacts || [];
  const effects = {};
  pacts.forEach((p) => {
    if (p.status !== 'active' && p.status !== 'continued') return;
    if (p.ongoingEffect) {
      Object.keys(p.ongoingEffect).forEach((key) => {
        effects[key] = p.ongoingEffect[key];
      });
    }
  });
  return effects;
}
