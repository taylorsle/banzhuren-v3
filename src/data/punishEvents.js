// ═══════════════════════════════════════════════════════════════
// 惩罚性事件（punishEvents）— 14 条完整文案
// 格式对齐 src/data/events.js 的 negativeEvents
// 涉及学生用 {{role:xx}} 角色锚占位，involvedStudents: [] 由引擎替换
// 数值单项绝对值 ≤5，aftermath 以注释形式写在事件对象上方
// ═══════════════════════════════════════════════════════════════

export const punishEvents = [

  // ═══════════════════════════════════════════════════
  // 1. punish_sleep_spread 趴桌传染
  // 触发：W3-10，cohesion < 55 且连续 2 周未开班会
  // requiredRoles: ['坐在最后排的', '自习课最吵的']
  // aftermath：选①则 2 周后被点名学生上课更沉默（隐性恶化）；选②50% 概率发现家庭/睡眠问题
  // ═══════════════════════════════════════════════════
  {
    id: 'punish_sleep_spread',
    topics: ['discipline', 'atmosphere'],
    moodHint: 'negative',
    title: '趴桌传染',
    description:
      '第三节课你走进教室，后排倒了一片。{{role:坐在最后排的}}趴在桌上，胳膊枕着半张脸。旁边{{role:自习课最吵的}}本来在翻书，看了一眼也慢慢趴了下去。你站在门口，前排几个学生回过头，眼神躲闪。',
    condition: (state) =>
      state.weekIndex >= 3 && state.weekIndex <= 10 &&
      state.cohesion < 55 &&
      (state.daysSinceDiscipline || 0) >= 2,
    involvedStudents: [],
    choices: [
      {
        text: '当面点名提醒，令其站立听讲以阻断困意蔓延',
        result:
          '你点了名，{{role:坐在最后排的}}磨蹭着站起来，脸涨红。教室安静了几秒，但你能看见有人偷偷翻白眼——觉得你小题大做。站了一节课，下半节再没趴过，但也没抬过头。',
        effect: { cohesion: -2, studentMental: -3, management: 2 },
      },
      {
        text: '下课后单独叫到走廊，细致了解夜间作息与身体状况',
        result:
          '下课后你把{{role:坐在最后排的}}叫到走廊。一开始不说话，后来嘟囔了一句"晚上睡不着"。你追问了两句，眼圈红了但没再开口。你让先回去，打算过两天再找。',
        effect: { insightExp: 3, studentMental: 2, management: -1 },
      },
      {
        text: '调整座位至讲台前侧，便于重点关注其听课状态',
        result:
          '你没多说什么，直接调了座位。{{role:坐在最后排的}}搬到第一排后确实不趴了，但整个人缩着，上课连笔记都不怎么记。后排少了个人，倒是安静了不少——安静得有点不对。',
        effect: { cohesion: -1, studentMental: -2, studentObedience: 3 },
      },
    ],
  },

  // ═══════════════════════════════════════════════════
  // 2. punish_clique_wall 小团体划界
  // 触发：W4-12，insightExp < 30（洞察力低才会"突然发现"）
  // requiredRoles: ['朋友最多的', '朋友最少的']
  // aftermath：选①被排挤者 2 周后心理 -3 且更难接近；选③50% 概率小团体转为暗地排挤
  // ═══════════════════════════════════════════════════
  {
    id: 'punish_clique_wall',
    topics: ['atmosphere', 'mental_health'],
    moodHint: 'negative',
    title: '小团体划界',
    description:
      '课间操回来你注意到一件事：{{role:朋友最多的}}周围围了四五个人，说说笑笑。{{role:朋友最少的}}坐在角落，桌上摊着书，但没翻页。你走近时那几个人同时安静了半拍——不是尴尬，是默契。',
    condition: (state) =>
      state.weekIndex >= 4 && state.weekIndex <= 12 &&
      (state.insightExp || 0) < 30,
    involvedStudents: [],
    choices: [
      {
        text: '班会讲授集体协作与包容相处，不作指名道姓',
        result:
          '你在班会上说了几句"班级是一个整体"之类的话。说得不算生硬，但{{role:朋友最少的}}全程低着头。散会后你看见那群人交换了个眼神，嘴角的弧度说不清是嘲笑还是无所谓。',
        effect: { cohesion: -1, studentMental: -2, insightExp: 1 },
      },
      {
        text: '约谈两组学生代表，深入摸排日常人际隔阂症结',
        result:
          '你先找了{{role:朋友最多的}}，说"没有啊老师我们挺好的"。又找{{role:朋友最少的}}，说"没事"。两个人都说没事，但你看得出来，至少有一个在撒谎。你花了整整一个下午，线索还是模糊的。',
        effect: { insightExp: 3, cohesion: -2, management: -1 },
      },
      {
        text: '重新编排班级座次，通过跨组合作任务促进交流融合',
        result:
          '你调了座位，把两个圈子的人打散重排，还安排了小组作业。{{role:朋友最多的}}表面上配合，但你路过时听见低声说了句"老师真会折腾"。新座位维持住了表面太平，暗地里谁也没跟谁多说话。',
        effect: { cohesion: 2, studentMental: -1, studentObedience: 1 },
      },
    ],
  },

  // ═══════════════════════════════════════════════════
  // 3. punish_parent_nightcall 凌晨来电
  // 触发：W2-10 随机，概率随 studentMental 低于 60 而升高
  // requiredRoles: ['家长最难沟通的']
  // aftermath：选②则该家长 2 周后在家长群阴阳怪气（接 punish_parent_report 前置）
  // ═══════════════════════════════════════════════════
  {
    id: 'punish_parent_nightcall',
    topics: ['parent', 'mental_health'],
    moodHint: 'negative',
    title: '凌晨来电',
    description:
      '凌晨一点手机亮了。{{role:家长最难沟通的}}的家长打来的，声音压得很低，说孩子最近打电话回家老哭，问是不是学校出了什么事。你听了半天也没听出具体的事，但对方显然已经焦虑了很久。',
    condition: (state) =>
      state.weekIndex >= 2 && state.weekIndex <= 10 &&
      (state.students || []).some((s) => (s.stats?.mental || 50) < 60),
    involvedStudents: [],
    choices: [
      {
        text: '耐心安抚家长焦虑，承诺本周在校重点跟进观察',
        result:
          '你花二十分钟把家长的情绪稳住了，答应这周重点观察。挂了电话看时间，两点十分。第二天早读你站在教室门口，脑袋嗡嗡的，备的课全忘了顺序。',
        effect: { managementExp: 2, mental: -5, energy: -3 },
      },
      {
        text: '理性宣讲在校寄宿规章，说明统一看管的客观边界',
        result:
          '你解释了住校管理规定，说会留意但不能保证每天都单独关注。家长沉默了几秒，说了句"那好吧"。语气不冷不热，电话那头的呼吸声停顿了很久才挂。',
        effect: { studentObedience: 1, managementExp: 1, cohesion: -2 },
      },
      {
        text: '建议家长周末来校面谈，以便系统沟通家庭教育配合',
        result:
          '你跟家长约了周六来学校。那一个小时的谈话比电话有用得多——孩子最近确实家里出了点事，家长自己也没处理好。你记了几条，打算下周找孩子聊聊。',
        effect: { insightExp: 3, managementExp: 2, mental: -2 },
      },
    ],
  },

  // ═══════════════════════════════════════════════════
  // 4. punish_copy_chain 作业链条
  // 触发：W5-10，距上次管纪律 ≥2 周 + 本事件仅在批改作业操作后触发
  // requiredRoles: ['学霸']（被抄源头）+ 无名群像（抄的人）
  // aftermath：选①学霸 2 周后出现"不再帮人也不交作业"消极态；选③成绩短期 -2 但学风 tag 转正
  // ═══════════════════════════════════════════════════
  {
    id: 'punish_copy_chain',
    topics: ['discipline', 'homework'],
    moodHint: 'negative',
    title: '作业链条',
    description:
      '你批改作业时越改越不对劲。十几个人的解题步骤一模一样，连标点符号的错法都相同。翻到最后发现源头——{{role:学霸}}的作业本干干净净，步骤规范，但明显被人"借"走了。',
    condition: (state) =>
      state.weekIndex >= 5 && state.weekIndex <= 10 &&
      (state.daysSinceDiscipline || 0) >= 2,
    requiredAction: ['correct_homework'],
    involvedStudents: [],
    choices: [
      {
        text: '找作业提供者谈话，强调出借作业不利于他人真正掌握',
        result:
          '你把{{role:学霸}}叫来，问知不知道作业被抄了。{{role:学霸}}愣了一下，说"他们要借我也不好意思拒绝"。你没批评，但让以后注意。{{role:学霸}}点头走了，背影有点僵。后来交作业开始遮着写了。',
        effect: { classGrades: -2, cohesion: -2, studentMental: -1 },
      },
      {
        text: '严肃批评抄袭学生并责令重做，重申独立完成作业的红线',
        result:
          '你把抄作业的几个叫来训了一顿，让他们重交。{{role:学霸}}那本你没动。第二天你看见{{role:学霸}}收作业时犹豫了一下，没再递出去。但你知道——下次别人换种方式借，还是会给。',
        effect: { classGrades: -1, cohesion: -1, studentObedience: 2 },
      },
      {
        text: '宣布全班重新完成此日作业，从源头整肃学术自律风气',
        result:
          '你站在讲台上说"今天的作业所有人重交一遍"，没解释原因。教室里一片哀嚎，但没人敢顶嘴。{{role:学霸}}低着头在写，抄的人也在写。你知道这招得罪了所有人，但抄作业的风气确实刹住了。',
        effect: { cohesion: -3, classGrades: 1, studentObedience: 3 },
      },
    ],
  },

  // ═══════════════════════════════════════════════════
  // 5. punish_top_student_cliff 学霸断崖
  // 触发：W12-25，某次考试后随机锚定学霸
  // requiredRoles: ['学霸']
  // aftermath：选①且心理跌破阈值 → 2 周后触发 punish_exam_anxiety 个体版
  // ═══════════════════════════════════════════════════
  {
    id: 'punish_top_student_cliff',
    topics: ['grades', 'mental_health'],
    moodHint: 'negative',
    title: '学霸断崖',
    description:
      '月考成绩贴出来，{{role:学霸}}从年级前五掉到了三十名开外。你没找，{{role:学霸}}自己来了——站在办公室门口，手里攥着卷子，指节发白。说"老师我想跟你聊聊"，声音比平时低了八度。',
    condition: (state) =>
      state.weekIndex >= 12 && state.weekIndex <= 25 &&
      (state.examCount || 0) >= 2,
    involvedStudents: [],
    choices: [
      {
        text: '约其面谈，寄语他尽快找回排头兵的担当与定力',
        result:
          '你让{{role:学霸}}坐下，直说"你在这个班的位置别人替不了，不能垮"。听完没说话，攥着卷子点了下头就走了。之后一周确实拼了命在学，但你路过教室时看见{{role:学霸}}对着卷子发呆，手在抖。',
        effect: { classGrades: 2, studentMental: -4, management: 1 },
      },
      {
        text: '引导放下排名包袱，优先调适睡眠节奏与应试心态',
        result:
          '你没聊成绩，问最近睡得好不好。{{role:学霸}}愣了一下，说不太好。你让这周先别熬夜刷题，把节奏调回来。答应了，但眼神里还是拧着——你看得出来不习惯"不拼"。',
        effect: { studentMental: 3, classGrades: -1, insightExp: 2 },
      },
      {
        text: '联络家长同步动态，提醒家庭协同做好生活托底',
        result:
          '你给家长打了电话，家长第一反应是"是不是早恋了"。你解释了半天，家长最后说"回家我们说说"。你挂了电话，手里的笔记上记着"言行不一"四个字。',
        effect: { classGrades: 1, studentMental: -2, managementExp: 1 },
      },
    ],
  },

  // ═══════════════════════════════════════════════════
  // 6. punish_teacher_clash 顶撞任课老师
  // 触发：W11-25 随机，obedience 低时概率升高
  // requiredRoles: ['最叛逆的']
  // aftermath：选③则 2 周后该科班级平均分 -3（同事"不管你们班了"）
  // ═══════════════════════════════════════════════════
  {
    id: 'punish_teacher_clash',
    topics: ['discipline', 'relationship'],
    moodHint: 'negative',
    title: '顶撞任课老师',
    description:
      '物理老师气冲冲推门进来找你，说{{role:最叛逆的}}上课当面顶了他一句"你讲的方法根本不对"。物理老师摔了下教案本："你们班的学生我管不了了，你自己处理。"教室那头还安静着，不知道听没听见。',
    condition: (state) =>
      state.weekIndex >= 11 && state.weekIndex <= 25 &&
      (state.students || []).some((s) => (s.stats?.obedience || 50) < 50),
    involvedStudents: [],
    choices: [
      {
        text: '责令该生先向任课老师致歉，恪守尊师重道的基本规范',
        result:
          '你把{{role:最叛逆的}}叫来，让去物理组道歉。磨蹭了半天去了，回来时脸拉得很长。物理老师后来跟你点了头，算是过了。但从那以后{{role:最叛逆的}}上物理课再没举过手，作业也只写最低限度。',
        effect: { studentObedience: 3, studentMental: -2, cohesion: -1 },
      },
      {
        text: '分头向双方客观测算问题，居中寻求教学相长的平衡点',
        result:
          '你先跟物理老师说"{{role:最叛逆的}}确实不对，但您的方法学生接受不了也是事实"。又跟{{role:最叛逆的}}说"老师讲得不好你私下提，不能当面顶"。两边都没完全满意，你夹在中间，两头都得罪了一点。',
        effect: { cohesion: -2, managementExp: 2, studentObedience: -1 },
      },
      {
        text: '现场维护学生探讨积极性，课后私下与任课老师协商教学法',
        result:
          '你当着学生的面说"老师的方法可能确实有问题"。学生看你的眼神亮了一下。但你随后去找物理老师时，对方脸一沉："以后你们班的课你自己来上。"你再解释也没用，关系裂了条缝。',
        effect: { studentMental: 2, cohesion: 2, managementExp: -1 },
      },
    ],
  },

  // ═══════════════════════════════════════════════════
  // 7. punish_parent_report 被家长举报
  // 触发：W11-25，若此前有过家长冲突未善后则定向触发
  // requiredRoles: ['家长最难沟通的']
  // aftermath：选③成功 → 该家长转为坚定支持者；失败 → 家长群公开对线
  // ═══════════════════════════════════════════════════
  {
    id: 'punish_parent_report',
    topics: ['parent', 'relationship'],
    moodHint: 'negative',
    title: '被家长举报',
    description:
      '年级组长把你叫去，说有家长匿名举报你"管理方式简单粗暴，体罚学生"。你脑子嗡了一下——你从没体罚过任何人。组长递过来一张纸，上面写了三条"罪状"，每条都含糊得没法反驳，但组合在一起听着很严重。',
    condition: (state) =>
      state.weekIndex >= 11 && state.weekIndex <= 25 &&
      (state.eventHistory || []).includes('punish_parent_nightcall'),
    involvedStudents: [],
    choices: [
      {
        text: '配合上级要求呈递情况说明与自查反思，平息争议',
        result:
          '你花了半天写了一份整改报告，措辞诚恳，虽然你也不知道自己在整改什么。组长收下了，说"以后注意方式方法"。回到教室，几个学生交换了个眼神，没人正面看你。',
        effect: { cohesion: -3, managementExp: 2, mental: -3 },
      },
      {
        text: '汇总考勤与教学台账自证清白，依规据实向上级说明',
        result:
          '你翻出值班记录、学生考勤、聊天截图，整理了一份完整的材料递上去。证据很清楚——所谓的"体罚"根本不存在。但组长看完只说了句"知道了"，眉头皱了一下，没再多问。',
        effect: { managementExp: 3, mental: -4, energy: -3 },
      },
      {
        text: '主动约请反映情况的家长面谈，当面消除信息壁垒与误解',
        result:
          '你通过组长约了那位家长。对方来了之后你才发现是{{role:家长最难沟通的}}——就是之前凌晨打电话那位。你把情况摊开说，对方沉默了很久，最后说"可能是我太急了"。话说到这份上，关系反而松动了。',
        effect: { cohesion: 1, managementExp: 4, insightExp: 2, mental: -2 },
      },
    ],
  },

  // ═══════════════════════════════════════════════════
  // 8. punish_first_love 早恋风波
  // 触发：W11-25 随机
  // requiredRoles: ['最安静的', '朋友最多的']
  // aftermath：选①50% 概率 2 周后转入地下且成绩同步 -3；选②未处理则下次考试排名各降一档
  // ═══════════════════════════════════════════════════
  {
    id: 'punish_first_love',
    topics: ['discipline', 'mental_health'],
    moodHint: 'negative',
    title: '早恋风波',
    description:
      '有学生塞了张纸条到你手里就跑了。展开一看，上面写着两个名字——{{role:最安静的}}和{{role:朋友最多的}}。你回忆了一下，最近确实看见他俩总走在一起，课间也凑得很近。纸条没署名，但你认出了字迹，是隔壁组的。',
    condition: (state) =>
      state.weekIndex >= 11 && state.weekIndex <= 25,
    involvedStudents: [],
    choices: [
      {
        text: '第一时间通报双方家长，协同采取针对性防范措施',
        result:
          '你分别打了两个电话。{{role:最安静的}}的家长很激动，说回家好好管教；{{role:朋友最多的}}的家长倒淡定，说"孩子大了管不了"。第二天两人都没来上课，回来之后坐得远了，但眼神还往一块飘。',
        effect: { studentObedience: 2, studentMental: -4, cohesion: -3 },
      },
      {
        text: '暂不干预表面交往，将重点聚焦在成绩监控上',
        result:
          '你把纸条夹回了本子里。接下来两周两人确实没影响上课，成绩也没掉。但这不是解决了，只是还没爆发。你给自己记了一笔，等成绩一掉就出手。',
        effect: { classGrades: -1, insightExp: 1, cohesion: 1 },
      },
      {
        text: '分别约谈两位当事人，引导正确看待青春期情感与高考主次',
        result:
          '你先找了{{role:最安静的}}，说"老师不反对交朋友，但现在不是时候"。{{role:最安静的}}低头不说话。又找{{role:朋友最多的}}，反应大一些："老师你是不是也觉得早恋丢人？"你解释了半天，也不知道听进去没有。',
        effect: { insightExp: 2, studentMental: -1, management: -1 },
      },
    ],
  },

  // ═══════════════════════════════════════════════════
  // 9. punish_exam_anxiety 考前低气压
  // 触发：考试周 -1 周，classGrades 排名低于年级前 40% 时概率大幅升高
  // requiredRoles: ['最敏感的']（群体事件锚）
  // aftermath：选②则考试周随机 1 名学生发挥失常；选③未覆盖到的学生考试后心理 -2
  // ═══════════════════════════════════════════════════
  {
    id: 'punish_exam_anxiety',
    topics: ['mental_health', 'grades'],
    moodHint: 'negative',
    title: '考前低气压',
    description:
      '离月考还有一周，教室里的空气像被拧紧了。课间没人说话，午休全趴着假睡，{{role:最敏感的}}连着三天上课时咬指甲，指头都红了。你站在后窗看了一圈，没一个人抬头——不是在专注，是在回避。',
    condition: (state) =>
      (state.examCount || 0) >= 1 &&
      (state.classGrades || 65) < 60 &&
      [8, 18, 30, 35].includes(state.weekIndex),
    involvedStudents: [],
    choices: [
      {
        text: '召开考前心理疏导班会，带领全班学习科学解压技巧',
        result:
          '你用了一节自习课讲减压方法，带大家做了几分钟呼吸练习。有人配合，有人偷笑，{{role:最敏感的}}倒是一直跟着做。班会结束后教室气氛松了一点，但备考时间少了一节，你自己也清楚。',
        effect: { studentMental: 3, classGrades: -1, cohesion: 2 },
      },
      {
        text: '开展决战动员讲话，激发全体同学迎难而上的应试斗志',
        result:
          '你站在讲台上说了一番鼓舞士气的话。大部分人听完确实提了神，但你注意到{{role:最敏感的}}脸色更白了。散会后{{role:最敏感的}}一个人坐在位子上，手在抖。你走过去想安慰，抬头挤了个笑，说"老师我没事"。',
        effect: { classGrades: 2, studentMental: -3, studentObedience: 2 },
      },
      {
        text: '筛选焦虑明显的核心学生，逐一开展心理建设与情绪抚平',
        result:
          '你花了一下午找了五六个状态最差的学生逐个聊。每个人都说了"谢谢老师"，你也确实安心了一些。但班里还剩四十多个人你没顾上，他们的低气压你没碰着。',
        effect: { studentMental: 2, insightExp: 2, cohesion: -1 },
      },
    ],
  },

  // ═══════════════════════════════════════════════════
  // 10. punish_dorm_latenight 宿舍夜谈会
  // 触发：W11-25 随机，cohesion 高于 70 反而容易触发（反直觉设计）
  // requiredRoles: ['坐在最后排的']（住校生群像锚）
  // aftermath：选②则 2 周后升级为"宿舍夜聊+白天趴桌"组合恶化
  // ═══════════════════════════════════════════════════
  {
    id: 'punish_dorm_latenight',
    topics: ['discipline', 'atmosphere'],
    moodHint: 'negative',
    title: '宿舍夜谈会',
    description:
      '宿管老师堵在你办公室门口，脸拉得老长。说你们班几个住校生连着三天熄灯后不睡，聊天聊到一两点，查寝敲了门安静五分钟又开始了。他把名单往桌上一拍："你们班的事我管不了了，你自己处理。"',
    condition: (state) =>
      state.weekIndex >= 11 && state.weekIndex <= 25 &&
      state.cohesion > 70,
    involvedStudents: [],
    choices: [
      {
        text: '严格执行宿舍作息考核，依照量化条例从严扣分',
        result:
          '你在班上宣布了扣分决定，被点名的几个人脸色不好看。{{role:坐在最后排的}}嘟囔了一句"聊个天也犯法"，被你瞪了回去。之后宿舍确实安静了，但你走过走廊时感觉几道目光钉在背上——不像尊重，更像疏远。',
        effect: { cohesion: -3, studentObedience: 4, studentMental: -1 },
      },
      {
        text: '课后进行口头训诫提醒，倡导自觉维护集体作息',
        result:
          '你把几个人叫来说了几句"注意休息"，他们满口答应。宿管老师听说你只是口头教育，脸色更差了。这种处理方式治标不治本，过两天大概率还会犯。',
        effect: { cohesion: 1, studentObedience: -2, management: -1 },
      },
      {
        text: '与宿管协同商榷熄灯过渡机制，优化寄宿人性化管理',
        result:
          '你去找宿管，说能不能给十五分钟熄灯前聊天时间。宿管不同意，你磨了半天，最后谈成"熄灯后给五分钟安静过渡"。方案不完美，但你跟宿管的关系缓和了，学生那边也觉得你帮他们说了话。',
        effect: { cohesion: 2, studentObedience: 1, managementExp: 2, management: -1 },
      },
    ],
  },

  // ═══════════════════════════════════════════════════
  // 11. punish_class_slump 集体摆烂
  // 触发：W26-33，二模/三模后若成绩未达预期
  // requiredRoles: ['数学困难户']（中等生群像锚）
  // aftermath：选③则 2 周后判定：凝聚力 >60 则带动成功全班 +3，否则被带动者被嘲笑"卷王"
  // ═══════════════════════════════════════════════════
  {
    id: 'punish_class_slump',
    topics: ['atmosphere', 'grades'],
    moodHint: 'negative',
    title: '集体摆烂',
    description:
      '二模成绩贴出来，全班平均分比一模掉了十分。你走进教室想说说成绩，没人抬头看你。{{role:数学困难户}}趴在桌上翻着卷子，嘴里嘟囔了一句反正也就这样了。周围几个人跟着附和，声音不大，但教室里弥漫着一股认命的气味。',
    condition: (state) =>
      state.weekIndex >= 26 && state.weekIndex <= 33 &&
      (state.classGrades || 65) < 55,
    involvedStudents: [],
    choices: [
      {
        text: '全面提升强化训练强度，增加专项测试抓严抓实',
        result:
          '你宣布每天多一套卷子，晚自习加测半小时。教室里一片沉默，没人反对——但也没人动。你在走廊巡视时看见有人对着空卷子发呆，笔都没拿起来，眼神是空的。',
        effect: { studentObedience: 4, studentMental: -4, classGrades: 1 },
      },
      {
        text: '适度下调阶段性指标，主抓核心基础分以求稳扎稳打',
        result:
          '你在班会上说"咱们不追高分了，先把保底分数拿到"。话出口的瞬间教室安静了一秒——这话听着像认输。但紧绷的气氛确实松了些，{{role:数学困难户}}抬起头来，眼神里有一点"也许还行"的东西。',
        effect: { studentMental: 2, classGrades: -2, cohesion: 1 },
      },
      {
        text: '选拔潜质骨干重点突击，力图以点带面重振班级士气',
        result:
          '你挑了四五个成绩还有上升空间的学生，单独给他们开小灶。他们确实提了劲，但教室里的气氛变了——被选中的开始被人叫"卷王"，没被选到的更躺平了。你没想到分化来得这么快。',
        effect: { classGrades: 2, cohesion: -3, studentMental: -1 },
      },
    ],
  },

  // ═══════════════════════════════════════════════════
  // 12. punish_partial_subject 瘸腿科目爆发
  // 触发：W26-35，锚定偏科型学生
  // requiredRoles: ['数学困难户']
  // aftermath：选②则高考结算时该生总分按"短板效应"额外 -1 档
  // ═══════════════════════════════════════════════════
  {
    id: 'punish_partial_subject',
    topics: ['grades'],
    moodHint: 'negative',
    title: '瘸腿科目爆发',
    description:
      '数学老师拿着成绩单来找你，指着{{role:数学困难户}}那一行："满分一百五十分，考了三十八。其他科目都还行，就这一科，拉了总分五十分。"{{role:数学困难户}}站在办公室门口，听见这话，脸一下白了。',
    condition: (state) =>
      state.weekIndex >= 26 && state.weekIndex <= 35 &&
      (state.examCount || 0) >= 3,
    involvedStudents: [],
    choices: [
      {
        text: '制定重点补弱计划，协调各科课余时间专项攻克数学',
        result:
          '你跟数学老师商量，每天给{{role:数学困难户}}加一小时数学辅导。咬着牙跟了一周，数学确实提了点，但其他科目的作业开始交不上了。{{role:数学困难户}}跟你说"老师我分身乏术"，你说"先补最弱的"。',
        effect: { classGrades: 2, studentMental: -2, studentObedience: 1 },
      },
      {
        text: '优化应试得分策略，将主要精力放在优势科目的总分最大化上',
        result:
          '你跟{{role:数学困难户}}说"数学能提多少提多少，把精力放在你擅长的科目上"。听完愣了一下，然后点头。之后数学课直接开始做别的科目的题，数学老师找你抗议过两次，你帮着挡了。赌的是总分。',
        effect: { classGrades: -1, studentMental: 1, management: -1 },
      },
      {
        text: '与数学老师专门研判学情，量身定制基础题抓分方案',
        result:
          '你去找数学老师，说"这孩子基础太差，常规补法可能适得其反，能不能换个思路"。数学老师犹豫了一下，说试试只抓基础题。方案定了，但执行起来要看学生配合度——以及你和数学老师的关系能撑多久。',
        effect: { classGrades: 1, insightExp: 2, managementExp: 1, management: -1 },
      },
    ],
  },

  // ═══════════════════════════════════════════════════
  // 13. punish_quiet_student 安静的学生
  // 触发：W26-40
  // 【用户确认】：低洞察时加兜底提示——给一句模糊提醒让玩家有机会补救
  // requiredRoles: ['最安静的']
  // aftermath：选①失败 → 2 周后该生彻底关闭，后续所有谈心动作效果减半；选②延迟处理期间心理每周 -1
  // ═══════════════════════════════════════════════════
  {
    id: 'punish_quiet_student',
    topics: ['mental_health'],
    moodHint: 'negative',
    title: '安静的学生',
    description:
      '说不清从什么时候开始，{{role:最安静的}}变得更安静了。不是那种"本来话就不多"的安静，是整个人缩成一团的那种。上课不抬头，下课不走动，你叫名字，{{role:最安静的}}抬头看你，眼神空的。你问了同桌，同桌说最近连饭都不怎么吃了。',
    // 低洞察兜底：insightExp < 50 时给模糊提醒
    condition: (state) =>
      state.weekIndex >= 26 && state.weekIndex <= 40 &&
      (state.insightExp || 0) >= 50,
    fallbackHint: '你路过教室扫了一眼，说不上哪里不对。',
    involvedStudents: [],
    choices: [
      {
        text: '走近轻声关切近况，主动询问是否遇到实际困难',
        result:
          '你走到{{role:最安静的}}旁边蹲下来问了一句。{{role:最安静的}}身体明显僵了一下，然后说"还好"。你追问了两句，开始摇头，眼泪掉下来了——但没有哭出声。你递了张纸巾，接过去攥在手里，什么都没再说。',
        effect: { insightExp: 3, studentMental: -2, cohesion: 1 },
      },
      {
        text: '找其同桌侧面询问，多维度掌握其近期生活起居',
        result:
          '你没直接找{{role:最安静的}}，先拉了同桌出来问。同桌说"最近好像家里出了点事，但不说"。你让同桌帮忙多照看着，打算过两天再找合适的机会。但你知道"过两天"这种事，拖一拖可能就拖没了。',
        effect: { insightExp: 2, studentMental: -1, management: -1 },
      },
      {
        text: '联络校心理咨询室教师，启动专业化心理关怀机制',
        result:
          '你联系了学校心理老师，约了{{role:最安静的}}去聊聊。{{role:最安静的}}被叫出去的时候全班都看了过来，低着头走得很快。后来心理老师跟你说"孩子确实有状况，建议家长带去看看"。你的手在桌面上停了几秒才收回。',
        effect: { insightExp: 4, studentMental: 2, cohesion: -1 },
      },
    ],
  },

  // ═══════════════════════════════════════════════════
  // 14. punish_self_burnout 你也快撑不住了
  // 触发：W30-38，班级心理持续低迷 ≥2 周 + 任一核心数值 <45
  // 【用户确认】：保持 AP -2 原方案
  // involvedStudents: [] （玩家自身事件，无学生）
  // aftermath：选①连续两次 → 强制"病假一周"（AP 减半 2 周，惩罚最重路径）
  // ═══════════════════════════════════════════════════
  {
    id: 'punish_self_burnout',
    topics: ['teacher_self'],
    moodHint: 'negative',
    title: '你也快撑不住了',
    description:
      '早读铃响了第三遍你才从办公桌上抬起头。桌上摊着昨晚没批完的卷子，杯子里的水凉透了。你站起来的时候眼前黑了一瞬，扶着桌子缓了几秒才恢复。走廊里学生的读书声传进来，很远，像隔了一层水。',
    condition: (state) =>
      state.weekIndex >= 30 && state.weekIndex <= 38 &&
      (state.burnoutWeeks || 0) >= 2 &&
      ((state.students || []).some((s) => (s.stats?.mental || 50) < 45) ||
       (state.cohesion || 50) < 45),
    involvedStudents: [],
    choices: [
      {
        text: '保持常态咬牙顶上，按老班主任的标准克服身体疲劳',
        result:
          '你洗了把脸，又坐回了办公桌前。卷子继续批，课继续上。学生看你的脸色发灰，有人小声问了句"老师你没事吧"，你摆摆手说没事。你确实撑过来了——但这周后面几天你整个人都是靠惯性在转。',
        // AP -2：下周一刷新 AP 时扣减 2 点
        // 引擎需实现 nextWeekApPenalty 机制
        effect: { managementExp: 4, mental: -3, energy: -3, apPenalty: 2 },
      },
      {
        text: '向年级组据实请假一天休整，为后续带班调蓄精力',
        result:
          '你跟年级组长请了一天假。搭班老师替你顶了一天的课，回来后你听说那天班里不太安分——有人自习课跑出去打球，有人作业没交。但你在家里睡了一整天，确实缓过来了。',
        effect: { mental: 3, cohesion: -2, energy: 2 },
      },
      {
        text: '联络搭班任课老师协调分工，互助分担自习值班压力',
        result:
          '你找了搭班老师，说最近实在撑不住，看能不能帮忙分担一点。对方犹豫了一下——你看得出来不太情愿——但最后还是答应了帮你盯两天自习。你松了口气，但也知道这份人情迟早要还。',
        effect: { energy: 2, managementExp: 1, mental: 1, management: -1 },
      },
    ],
  },
];
