// 背景板学生交互模块 —— 全班花名册合成视图 + 轻量谈心/联系家长
// 数据源：src/data/backgroundStudents.js（44人）
// 设计约束：
//   - 不修改 state.students（深池12人结构），背景板以"合成视图"进入 UI
//   - 轻量交互复用谈心步骤机（opening → topics → response → closing），
//     效果结算只写 trustMap / studentInteractions，不动周制行动点主逻辑
//   - 文案按 archetype（8类原型）从模板池生成，轻量、无个人线

import backgroundStudents from '../data/backgroundStudents.js';

// 判断是否背景板学生 id（bg_xx 字符串；深池学生为数字 1-12）
export function isBgStudent(id) {
  return typeof id === 'string' && id.startsWith('bg_');
}

// 取背景板数据条目
export function getBgStudent(id) {
  return (backgroundStudents || []).find((b) => b.id === id) || null;
}

/**
 * 合成完整花名册：深池12人（主要学生）+ 背景板44人
 * bg 条目带 isBackground 标记，UI 据此走轻量渲染分支
 * 兜底：旧存档缺 backgroundStudents 字段时返回全量44人，保证名册完整
 */
export function buildFullRoster(state) {
  const main = state && Array.isArray(state.students) ? state.students : [];
  const bgIds = state && Array.isArray(state.backgroundStudents) ? state.backgroundStudents : [];
  let bgList = bgIds
    .map((id) => {
      const b = getBgStudent(id);
      return b ? { ...b, isBackground: true } : null;
    })
    .filter(Boolean);
  if (bgList.length === 0 && (backgroundStudents || []).length > 0) {
    bgList = (backgroundStudents || []).map((b) => ({ ...b, isBackground: true }));
  }
  return [...main, ...bgList];
}

// 在花名册中找学生（主要或背景板），找不到返回 null
export function findRosterStudent(state, id) {
  return buildFullRoster(state).find((s) => s.id === id) || null;
}

// ========== 轻量谈心 ==========

// 背景板学生的固定三个轻量话题（不进 TalkData.getAvailableTopics 主链路）
const BG_TOPICS = [
  { id: 'bg_study', name: '聊聊学习', type: 'tag' },
  { id: 'bg_mood', name: '最近状态', type: 'tag' },
  { id: 'bg_daily', name: '班级日常', type: 'tag' },
];

export function getBgTopics() {
  return BG_TOPICS.map((t) => ({ ...t }));
}

const _pickOne = (arr) => arr[Math.floor(Math.random() * arr.length)];

// 开场白：narrator 文案 + 学生第一句，按 archetype 分池
const BG_OPENINGS = {
  '学霸型': {
    text: '你把{name}叫到走廊上。{ta}抱着练习册，站姿笔直。',
    studentLine: '老师您找我？是不是上次那道题我又扣分了……',
  },
  '体育型': {
    text: '{name}小跑着过来，额头上还带着操场的汗气。',
    studentLine: '老师！我刚跑完两组折返，您说，我听着呢。',
  },
  '文艺型': {
    text: '{name}合上手里的书，安静地跟你走到窗边。',
    studentLine: '老师好。……是有什么事吗？',
  },
  '社交型': {
    text: '{name}一路跟同学打着招呼走过来，笑呵呵的。',
    studentLine: '老师找我聊天呀？来来来，我正有好多话想汇报呢。',
  },
  '叛逆型': {
    text: '{name}慢吞吞地挪过来，手插在兜里，眼神有些防备。',
    studentLine: '……老师，这次又不是我惹事吧？',
  },
  '沉默型': {
    text: '你在座位旁轻轻拍了拍{name}，{ta}愣了一下才站起来。',
    studentLine: '……老师。好的。',
  },
  '乐天型': {
    text: '{name}蹦蹦跳跳地过来，脸上没什么愁事。',
    studentLine: '老师好呀！今天天气不错，您说是不是？',
  },
  '边缘型': {
    text: '你叫了两次名字，{name}才从角落里抬起头，有些意外地指了指自己。',
    studentLine: '……叫我？哦、哦，来了。',
  },
};

export function getBgOpening(bg, trust) {
  const tpl = BG_OPENINGS[bg.archetype] || BG_OPENINGS['沉默型'];
  const ta = bg.gender === '女' ? '她' : '他';
  return {
    text: tpl.text.replace(/\{name\}/g, bg.name).replace(/\{ta\}/g, ta),
    studentLine: _pickOne([tpl.studentLine]),
  };
}

// 回应池：每个话题 × archetype 基调生成 playerLine / reaction / studentLine
// effect 保持轻量（|trust|≤2，mental≤3），避免干扰主要学生的个人线数值
const BG_RESPONSES = {
  bg_study: [
    {
      playerLine: '最近课听得怎么样？有没有哪科觉得吃力？',
      reaction: '你随口问起功课，语气放得很平。',
      studentLineFn: (bg, ta) =>
        `「${_pickOne(['还行吧，跟着大部队走', '数学有点跟不上，其他还好', '就那样，该背的都在背'])}。」${bg.name}${_pickOne(['挠了挠头', '想了想', '顿了顿'])}，${_pickOne(['「谢谢老师关心。」', '「我会再加把劲的。」', '「反正尽力就是了。」'])}`,
    },
    {
      playerLine: '上次考试的成绩你自己怎么看？',
      reaction: `${'ta'}把成绩单的事想了几秒。`,
      studentLineFn: (bg, ta) =>
        `「${_pickOne(['比想象中差一点，下次补回来', '正常发挥吧', '嗯……有几道题不该错。'])}」`,
    },
  ],
  bg_mood: [
    {
      playerLine: '最近睡得好吗？看你上课状态还不错。',
      reaction: '提到作息，学生明显放松了一些。',
      studentLineFn: (bg, ta) =>
        `「${_pickOne(['还好，就是偶尔熬夜', '还行，我妈天天盯着我睡觉', '凑合，高三嘛。'])}」`,
    },
    {
      playerLine: '有什么烦心事可以跟我说，别都憋着。',
      reaction: `${'ta'}犹豫了一下，还是摇摇头笑了。`,
      studentLineFn: (bg, ta) => `「没、没什么大事。谢谢老师。」`,
    },
  ],
  bg_daily: [
    {
      playerLine: '班里最近气氛怎么样？同学们相处得还融洽吗？',
      reaction: '说起班级，话匣子稍微打开了一点。',
      studentLineFn: (bg, ta) =>
        `「挺好的呀，${_pickOne(['下课大家都在传着讲题', '就是后排有点吵，不过习惯了', '大家都在刷题，挺齐心的。'])}」`,
    },
    {
      playerLine: '食堂新出的菜尝过吗？学习之余也要照顾好自己。',
      reaction: '这种闲聊让谈话变得轻松起来。',
      studentLineFn: (bg, ta) =>
        `「哈哈，${_pickOne(['吃过吃过，比上学期强', '老师您也太接地气了吧', '还行，就是排队太长。'])}」`,
    },
  ],
};

export function getBgResponse(bg, topicId) {
  const pool = BG_RESPONSES[topicId];
  if (!pool) return null;
  const r = _pickOne(pool);
  const ta = bg.gender === '女' ? '她' : '他';
  // 轻量效果：信任小幅波动，心理微暖；不动成绩主链路（避免误调 classGrades）
  const effect = {
    trust: _pickOne([1, 2, 2]),
    mental: _pickOne([0, 1, 2]),
    grades: 0,
  };
  return {
    playerLine: r.playerLine,
    response: {
      reaction: r.reaction.replace(/\{ta\}/g, ta),
      studentLine:
        typeof r.studentLineFn === 'function' ? r.studentLineFn(bg, ta) : r.studentLine,
      effect,
    },
    options: null,
    _responseIndex: 0,
  };
}

// 结束语
export function getBgClosing(bg, effect) {
  const trustDelta = (effect && effect.trust) || 0;
  if (trustDelta >= 2) return `${bg.name}离开的时候脚步轻快了不少，回头看了一眼你的办公室门。`;
  if (trustDelta <= 0) return `${bg.name}点点头走了，谈话很短，但总归是多认识了一个学生。`;
  return `这次简短的谈话就这样结束了。${bg.name}朝你挥挥手回了教室。`;
}

// ========== 轻量联系家长 ==========

// 短通话（4条），按 gradeBand 给出不同基调的家长反馈，纯文案、轻量结算
export function getBgCallDialog(bg) {
  const band = bg.gradeBand || '中';
  const pools = {
    优: [
      { speaker: '你', text: `您好，是${bg.name}的家长吗？我是班主任，做个例行沟通。` },
      { speaker: '家长', text: '老师您好！我们家孩子给您添麻烦了吧？' },
      { speaker: '你', text: '没有没有，孩子成绩稳定、态度认真，特意报个平安，请您放心。' },
      { speaker: '家长', text: '哎呀那就好那就好，多谢老师惦记着！' },
    ],
    差: [
      { speaker: '你', text: `您好，是${bg.name}的家长吗？我是班主任，聊几句孩子的情况。` },
      { speaker: '家长', text: '老师您说……这孩子是不又落后了？' },
      { speaker: '你', text: '基础确实薄弱一些，但孩子态度不算差。咱们两边一起盯，慢慢补。' },
      { speaker: '家长', text: '行行行，老师您费心，我们回家也说说__TA__。' },
    ],
  };
  const midPool = [
    [
      { speaker: '你', text: `您好，是${bg.name}的家长吗？我是班主任，简单反馈下近况。` },
      { speaker: '家长', text: '老师好！孩子最近怎么样？' },
      { speaker: '你', text: '整体平稳，上课能跟上，就是还需要再抓一抓。家里也多留意作息。' },
      { speaker: '家长', text: '明白明白，辛苦老师了，我们会配合的。' },
    ],
    [
      { speaker: '你', text: `您好，我是${bg.name}的班主任。孩子在校表现还算踏实，特此告知。` },
      { speaker: '家长', text: '哎哟，第一次接到老师的表扬电话，谢谢老师！' },
      { speaker: '你', text: '高三关键期，咱们家校两头一起鼓劲，孩子会更有底气。' },
      { speaker: '家长', text: '一定一定，老师您也注意休息！' },
    ],
  ];
  let dialogLines;
  if (band === '优') dialogLines = pools['优'];
  else if (band === '差') dialogLines = pools['差'];
  else dialogLines = _pickOne(midPool);

  // 性别代词占位符替换（与主流程 selectCallParentStudent 一致）
  const ta = bg.gender === '女' ? '她' : '他';
  dialogLines = dialogLines.map((line) => ({
    ...line,
    text: line.text.replace(/__TA__/g, ta),
  }));

  // 轻量效果：管理经验少量 + 微幅信任，不碰成绩/心理主链路
  return {
    dialogLines,
    effect: { managementExp: 1, trust: 1, mental: 0, grades: 0 },
  };
}
