// 办公室随机访客事件：在 advanceWeek 中新增"办公时段"阶段触发（12% 概率）
// 三类访客 + 条件化权重：teacher_visit / leader_talk / parent_visit
// 不消耗 AP，作为周间插曲
// effect 字段对照同 seasonalEvents.js（设计文档 → 实际代码）

export const officeEvents = [
  // ===== 同事串门（teacher_visit） =====
  {
    id: 'evt_office_teacher_complain',
    type: 'teacher_visit',
    title: '同事来吐槽学生',
    topics: [],
    moodHint: 'neutral',
    condition: null,
    description:
      '没课的时候，隔壁班王老师端着水杯晃悠进来，往你桌上一靠就开始说"我们班那几个男生啊……"。从上课说话说到不交作业，越说越来劲。\n\n你一边改作业一边"嗯""嗯"地应着。最后她一摆手："算了不说了，越说越生气，回去上课了。"',
    involvedStudents: [],
    choices: [
      {
        text: '放下案头工作倾听交流，共同探讨班级常规管理策略',
        result:
          '你放下红笔跟她聊了几句。她说她班上周子轩上课接话茬，你分享了点自己的经验。聊完她心情好了不少，你也有点收获。',
        effect: { mental: 1, managementExp: 1, energy: -1 },
      },
      {
        text: '维持手头批阅作业进度，礼貌性简要附和',
        result: '你继续改作业，偶尔"嗯"一声。她说了一会儿觉得没意思，悻悻地走了。作业倒是改完了一摞。',
        effect: { mental: -1 },
      },
      {
        text: '借故离室回避人情是非，专心投入个人事务',
        result: '你说"我去趟厕所"，起身就走了。回来的时候她已经走了。办公室安静了，但好像少了点什么。',
        effect: { mental: -1 },
      },
    ],
  },
  {
    id: 'evt_office_teacher_borrow',
    type: 'teacher_visit',
    title: '同事来借东西',
    topics: [],
    moodHint: 'neutral',
    condition: null,
    description:
      '"你班多余的粉笔还有吗？我们班用完了。"王老师站在你桌前，手里空着。你想了想，上回借她的红笔好像还没还。\n\n她又补一句："你那个 U 盘在吗？我拷个课件。"',
    involvedStudents: [],
    choices: [
      {
        text: '借出所需物品，顺带幽默提醒归还前次所借文具',
        result:
          '你把粉笔和U盘递给她，笑着说"上次那支红笔还没还我呢"。她拍了一下脑门："哎呀忘了！明天还你。"两个人都笑了。',
        effect: { mental: 1, managementExp: 1 },
      },
      {
        text: '慷慨出借办公用品，对过往借物略过不提',
        result: '你把东西借给她，没提红笔的事。她道了谢就走了。小事一桩，就是那支红笔大概回不来了。',
        effect: {},
      },
      {
        text: '言明手头物资紧俏，委婉谢绝借调请求',
        result:
          '你说"粉笔也不多了，U盘刚借走了"。她"哦"了一声走了，脸上的表情不太好读。你继续改作业，心里有点过意不去。',
        effect: { mental: -1 },
      },
    ],
  },
  // ===== 领导找谈话（leader_talk） =====
  {
    id: 'evt_office_leader_grade',
    type: 'leader_talk',
    title: '年级主任谈成绩',
    topics: ['grades'],
    moodHint: 'tense',
    condition: (s) => {
      // 至少考过一次试，且上周班级考试平均分下降时触发
      const lastWeek = s.lastWeekFields || {};
      return (s.examCount || 0) >= 1 && lastWeek.classGrades !== undefined && s.classGrades < lastWeek.classGrades;
    },
    description:
      '主任在门口喊"小X，来我办公室一下"。桌上摊着这次月考的成绩表，他指着你们班的平均分说"你们班这次数学怎么回事？比平行班低了三分"。\n\n你解释原因，他听不进去，只说"下次必须赶上来"。',
    involvedStudents: [],
    choices: [
      {
        text: '坦诚领受年级指示，着手重构教学方案并跟进薄弱学生',
        result:
          '你点头认了，没多辩解。回去之后重新梳理了教学计划，圈了几个薄弱学生准备找时间谈心。压力是大了点，但方向清楚了。',
        effect: { mental: -2, managementExp: 2, classGrades: 1, energy: -1 },
      },
      {
        text: '积极应承领导要求，维持既定方案按部就班推进',
        result: '你连声说"是是是，我一定抓"。从主任办公室出来松了口气，但心里清楚该抓的还没抓。下周再说吧。',
        effect: { mental: -2, managementExp: 1 },
      },
      {
        text: '据实向上级陈述试题信效度与学情实际，阐明客观评判依据',
        result: '你说"这次题确实难，平行班也降了"。主任脸一沉："别人降是别人的事，你班降是你的事。"谈话不欢而散。',
        effect: { mental: -3, managementExp: 1 },
      },
    ],
  },
  {
    id: 'evt_office_leader_check',
    type: 'leader_talk',
    title: '教学检查提醒',
    topics: [],
    moodHint: 'neutral',
    condition: (s) => [9, 10, 19, 20, 29, 30].includes(s.weekIndex),
    description:
      '教导主任过来，表情严肃："下周教育局要来检查教案，你们都准备好了吗？听课笔记都写了吗？不够的赶紧补。"\n\n说完又去下一个办公室。办公室里一片唉声叹气，但还是得连夜补。',
    involvedStudents: [],
    choices: [
      {
        text: '连夜全面查漏补缺，规范完善教案与听课业务档案',
        result: '你加班到十点，把教案和听课笔记都补齐了。累是累了点，但翻看的时候发现自己确实有些地方该调整了。',
        effect: { energy: -2, teachingExp: 1, mental: -1 },
      },
      {
        text: '针对核心框架进行要点充实，达成检查基本标准',
        result: '你翻了翻之前的教案，补了几个空缺的地方。够不够用心里没底，但至少不是空白。检查的时候再看吧。',
        effect: { energy: -1, mental: -1 },
      },
      {
        text: '优先处置眼前紧急要务，把案头资料顺延至检查前集中整理',
        result: '你一直拖着，直到检查前一天才急了。熬到凌晨两点才补完，第二天上课脑子都是糊的。',
        effect: { energy: -3, mental: -2, teachingExp: 1 },
      },
    ],
  },
  // ===== 家长来访（parent_visit） =====
  {
    id: 'evt_office_parent_gift',
    type: 'parent_visit',
    title: '家长送礼',
    topics: ['family'],
    moodHint: 'neutral',
    condition: (s) =>
      s.lastWeekHadCallParent ||
      (s.lastWeekFields &&
        s.lastWeekFields.classGrades !== undefined &&
        s.classGrades > s.lastWeekFields.classGrades + 2),
    description:
      '家长临走时把一袋东西往你桌上一放，说"老师辛苦了，一点小意思"。你说"不行不行，这个不能收"，家长说"就是点水果，您别嫌弃"。\n\n两个人来回推搡半天，袋子里露出一盒茶叶的边。',
    randomStudent: true,
    choices: [
      {
        text: '严辞谢绝物质礼品，诚挚领受心意并重申全力育人承诺',
        result:
          '你把袋子塞回家长手里，认真说"心意我领了，东西真不能收。您家孩子我会继续盯着的"。家长愣了一下，然后笑了，连声说谢谢。',
        effect: { trustInvolved: 2, mental: 1, managementExp: 1 },
      },
      {
        text: '酌情留存生鲜消耗品而退还贵重礼品，寻机以学生物资形式对等回馈',
        result:
          '你留下水果退了茶叶，家长千恩万谢地走了。你看着那袋水果，心里不太踏实——明天找个机会给学生买点文具还回去吧。',
        effect: { trustInvolved: 1, mental: -1 },
      },
      {
        text: '顺应家长盛情收存礼品，免于推搡尴尬',
        result:
          '你没再推辞，收下了。家长走后你看着那盒茶叶，总觉得心里不太舒服。以后在班里看那个学生的时候，总觉得多了点什么。',
        effect: { mental: -2, trustInvolved: -1 },
      },
    ],
  },
  {
    id: 'evt_office_parent_complaint',
    type: 'parent_visit',
    title: '家长反映情况语气冲',
    topics: ['family', 'relationship'],
    moodHint: 'negative',
    condition: (s) => {
      // 某学生 mental 持续低 2 周以上
      return (s.students || []).some((st) => (st.stats?.mental || 0) < 40);
    },
    description:
      '家长一进门语气就冲："老师，我家孩子说有人欺负他，是怎么回事？"你先安抚情绪，再了解情况，问下来跟孩子说的出入不小。\n\n家长还在气头上，坐着你对面，手指点着桌面。',
    randomStudent: true,
    choices: [
      {
        text: '详尽倾听家长诉求，预约多方到校开展现场事实查证与调解',
        result:
          '你耐心听家长说完，然后说"情况我了解了，但我得先跟孩子和对方都聊聊，咱们下周约个时间当面说"。家长虽然还急，但看你态度认真，勉强答应了。',
        effect: { trustInvolved: 2, managementExp: 2, energy: -2, mental: -1 },
      },
      {
        text: '客观反馈校方掌握情况，建议家长返家同孩子作进一步核实',
        result: '你把了解到的情况跟家长说了，建议他回去再跟孩子确认一下。家长走了，但表情还是半信半疑。',
        effect: { trustInvolved: 1, mental: -1 },
      },
      {
        text: '明确提醒陈述可能存在主观认知偏差，劝导家长理性冷静',
        result: '你说"孩子说的事有时候跟实际有出入，您别太着急"。家长脸一沉："您意思是我家孩子说谎？"气氛一下僵了。',
        effect: { trustInvolved: -2, mental: -1 },
      },
    ],
  },
  {
    id: 'evt_office_parent_thanks',
    type: 'parent_visit',
    title: '家长来道谢',
    topics: ['family'],
    moodHint: 'positive',
    condition: (s) => {
      // 至少考过一次试，且某学生上次考试进步明显（简化：学生成绩 > 75）
      return (s.examCount || 0) >= 1 && (s.students || []).some((st) => (st.stats?.grades || 0) > 75);
    },
    description:
      '考试成绩出来了，孩子进步很大。家长特意来学校，站在办公室门口说"谢谢您对我们家孩子的关心"，说得你心里暖暖的。\n\n旁边改作业的同事抬头看了你一眼，笑了笑。',
    randomStudent: true,
    choices: [
      {
        text: '谦逊感谢肯定，借机与家长交流下一阶段学科提分要点',
        result:
          '你说"主要是孩子自己努力"，然后趁机跟家长说了几条接下来的建议。家长连连点头，记在手机里。旁边同事小声说"你可真耐心"。',
        effect: { mental: 2, trustInvolved: 2, teachingExp: 1 },
      },
      {
        text: '简要礼貌应答并送别家长，维系得体的家校礼节',
        result: '你笑着说"应该的"，客气了几句就送家长走了。心里暖暖的，虽然没多说什么。',
        effect: { mental: 1 },
      },
      {
        text: '申明立德树人乃分内职责，劝请家长不必专程来校奔波',
        result:
          '你说"这是我应该做的，不用专门跑一趟"。家长愣了一下，笑着说"那就不打扰了"。走的时候脚步比来的时候快了些。',
        effect: { trustInvolved: -1 },
      },
    ],
  },
];

export default { officeEvents };
