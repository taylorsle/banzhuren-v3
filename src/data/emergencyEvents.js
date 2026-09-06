// 班主任模拟器·突发事件池
// 每周结算时按概率 + 前置条件触发
// 条件函数 condition(state) 返回 true 时该事件可选
// 事件包含 choices，玩家选择后执行 effect
// effect 字段约定：
//   - 数字字段：cohesion, classGrades, avgMentalHealth 等
//   - studentsApply: 对满足条件的学生应用效果，{ mental: ±N, grades: ±N, obedience: ±N }
//   - trustMap: { studentId: ±N }

export const emergencyEvents = [
  // ============= 纪律类 =============
  {
    id: 'emerg_dispute_1',
    topics: ["discipline","relationship"],
    moodHint: 'negative',
    title: '学生起冲突',
    description: '课间两个学生因为借橡皮的事吵了起来，动静越来越大，眼看就要动手。',
    condition: (s) => s.cohesion < 40 && (s.daysSinceDiscipline || 0) >= 7,
    category: 'discipline',
    choices: [
      {
        text: '将两人带至办公室分别谈话，引导换位思考并互致歉意',
        result: '你把两人分开，先单独问清楚原委，再让他们面对面道歉。两个人低着头不说话，但气氛缓和下来了。',
        effect: { cohesion: 2, managementExp: 1 },
        aftermath: {
          weeksLater: 2,
          text: '两周前吵架的两个学生这几天和好了，课间看到他们一起去接水，虽然还有点别扭，但至少说话了。',
        },
      },
      {
        text: '委托班长在走廊协助调停，自己在旁观察事态走向',
        result: '班长把两人叫到走廊谈了几分钟，回来时虽然还僵着脸，但至少没再起冲突。',
        effect: { cohesion: 1, classGrades: 0 },
        aftermath: {
          weeksLater: 2,
          text: '两周前吵架的两个学生还是不怎么说话，但也没再起冲突。班长说他们私下已经道过歉了，就是拉不下脸。',
        },
      },
      {
        text: '借此事当堂警示全体同学，强化人际交往规则意识',
        result: '你把事情在班上说了，希望其他学生引以为戒。短期看班级安静了，但有几个学生私下议论你"小题大做"。',
        effect: { cohesion: -1, managementExp: 2, daysSinceDiscipline: 0 },
        aftermath: {
          weeksLater: 2,
          text: '两周前被你当众批评的两个学生表面上老实了，但你注意到他们下课各走各的，班里的气氛也有点僵。',
        },
      },
    ],
  },
  {
    id: 'emerg_phone_1',
    topics: ["discipline"],
    moodHint: 'negative',
    title: '手机事件',
    description: '今天巡堂时你发现后排有学生在用手机打游戏，没收时他态度很抵触。',
    condition: (s) => s.weekIndex >= 4 && (s.daysSinceDiscipline || 0) >= 5,
    category: 'discipline',
    choices: [
      {
        text: '依校规暂管电子设备，通知家长到校依规交接',
        result: '你按学校规定暂扣手机，通知家长来取。家长电话里说了声"麻烦老师了"，学生脸色不太好看但没说什么。',
        effect: { managementExp: 1, cohesion: -1, studentsApply: { mental: -2 } },
        aftermath: {
          weeksLater: 2,
          text: '被没收手机的那个学生最近上课老实多了，但看你的眼神总带着点躲。他家长后来又打过一次电话，说孩子回家话变少了。',
        },
      },
      {
        text: '课后单独面谈了解家庭背景，暂还手机促其自省',
        result: '课后你找他单独聊了聊，他说父母最近总吵架，回家也不想回去。你没再多说，只是把手机还给了他。',
        effect: { insightExp: 2, trustMap: {}, studentsApply: { mental: 1 } },
        aftermath: {
          weeksLater: 2,
          text: '上次跟你聊过家里事的那个学生这两周状态稳了些，上课没再摸手机。有次交作业时他夹了张纸条："谢谢老师没告诉我爸。"',
        },
      },
      {
        text: '责令其每日到校主动交由班主任保管，放学归还',
        result: '你没有当场没收，让他在放学前把手机交到办公室保管，明天再还。他犹豫了一下，答应了。',
        effect: { managementExp: 1, cohesion: 1 },
        aftermath: {
          weeksLater: 2,
          text: '那个学生后来每天放学都主动把手机交到办公室，早上再拿走。坚持了一周多，他自己说"其实不带也没什么"。',
        },
      },
    ],
  },

  // ============= 心理危机类 =============
  {
    id: 'emerg_cry_class',
    topics: ["mental_health"],
    moodHint: 'negative',
    title: '课上突然哭泣',
    description: '正在上课时，靠窗的一个女生突然趴在桌上哭了起来，怎么也止不住。',
    condition: (s) => {
      const avgMh = s.students.reduce((sum, st) => sum + st.stats.mental, 0) / s.students.length;
      return avgMh < 40;
    },
    category: 'psych',
    choices: [
      {
        text: '安排课代表陪同其至办公室平复，保障课堂正常进行',
        result: '你让课代表陪她去办公室，给她倒了杯热水。下午她回来的时候眼睛还有点红，但情绪已经稳定了。',
        effect: { cohesion: 1, studentsApply: { mental: 2 } },
        aftermath: {
          weeksLater: 2,
          text: '上次课上哭的那个女生这两周没再出事，课代表说她偶尔还是会发呆，但至少能跟上课程了。',
        },
      },
      {
        text: '课后单独倾听心声，提供情绪支持与实质疏导',
        result: '下课后你找她单独聊了聊，家里出了一些事。你没给建议，只是听她说。临走时她说"谢谢老师"。',
        effect: { insightExp: 3, trustMap: {}, studentsApply: { mental: 4 } },
        aftermath: {
          weeksLater: 2,
          text: '上次跟你聊过的那个女生这周交作业时本子里夹了颗糖，没有纸条。她上课开始主动抬头看黑板了。',
        },
      },
      {
        text: '维持既定授课进度，嘱咐其余同学专心听课',
        result: '你犹豫了一下，决定先把这节课上完。下课去看她的时候，她已经自己擦干眼泪装作没事了。',
        effect: { classGrades: 0, studentsApply: { mental: -3 } },
        aftermath: {
          weeksLater: 2,
          text: '上次课上哭的女生后来请了两天假。回来后她更沉默了，上课一直低着头，你不确定她有没有听进去。',
        },
      },
    ],
  },
  {
    id: 'emerg_school_refusal',
    topics: ["mental_health"],
    moodHint: 'negative',
    title: '拒绝上学',
    description: '今天有个学生没来上学，班主任打家长电话，家长说孩子在家不肯出门，已经两天了。',
    condition: (s) => {
      return s.students.some((st) => st.stats.mental < 30);
    },
    category: 'psych',
    choices: [
      {
        text: '晚间开展针对性家访，协同家长共同了解孩子心结',
        result: '你下班后去了他家，跟他和父母都聊了聊，没有说教，只是了解情况。第二天他来了学校。',
        effect: { trustMap: {}, studentsApply: { mental: 5 } },
        aftermath: {
          weeksLater: 2,
          text: '你去家访过的那个学生这周到勤了，虽然还是不怎么说话，但每天都来了。他妈妈给你发了条短信："谢谢老师。"',
        },
      },
      {
        text: '建议家长寻求医学专业支持，先期保障身心健康',
        result: '你建议家长带孩子先去医院看看，必要时接受专业帮助。学校的事可以后面再说。',
        effect: { managementExp: 1, studentsApply: { mental: 1 } },
        aftermath: {
          weeksLater: 2,
          text: '家长带孩子去了医院，说是焦虑状态，开了假条。这周他开始断断续续来学校了，戴着帽子坐在最后一排。',
        },
      },
      {
        text: '协调同班好友上门看望，借由同伴温情予以陪伴',
        result: '你让他的好朋友周末去他家陪陪他，希望同龄人的陪伴能让他好受点。',
        effect: { cohesion: 2, studentsApply: { mental: 2 } },
        aftermath: {
          weeksLater: 2,
          text: '去看过他的同学说他情绪好多了，这周已经来上学了，虽然课间还是一个人坐着，但至少愿意跟人点头了。',
        },
      },
    ],
  },

  // ============= 考前焦虑类 =============
  {
    id: 'emerg_pre_exam_anxiety',
    topics: ["grades","mental_health"],
    moodHint: 'tense',
    title: '考前焦虑蔓延',
    description: '下周就是月考，班里弥漫着紧张气氛，好几个学生跟你说"睡不着""脑子里全是考试"。',
    condition: (s) => {
      // 考试周前一周
      const examPreWeeks = [3, 8, 13, 18, 25, 30, 35, 39];
      return examPreWeeks.includes(s.weekIndex);
    },
    category: 'exam',
    choices: [
      {
        text: '召开专题心理疏导班会，普及科学接纳考前情绪的理念',
        result: '你用一节班会课跟大家聊了聊"怎么面对考试焦虑"，不是打鸡血，而是承认紧张是正常的。',
        effect: { cohesion: 3, studentsApply: { mental: 2 } },
        aftermath: {
          weeksLater: 1,
          text: '上周开过考前后，班里的紧张气氛缓和了些。虽然还有人熬夜，但至少没人再跟你说"睡不着"了。',
        },
      },
      {
        text: '筛选高焦虑学生进行一对一疏导，化解过度求成心理',
        result: '你私下找了三四个压力特别大的学生聊了聊，让他们明白一次考试说明不了什么。',
        effect: { insightExp: 2, trustMap: {}, studentsApply: { mental: 3 } },
        aftermath: {
          weeksLater: 1,
          text: '你找过的那几个学生这周状态稳了些，有一个还主动来问题目。其他人看在眼里，似乎也没那么慌了。',
        },
      },
      {
        text: '弹性削减考前课业量，确保学生获得充裕睡眠储备',
        result: '你把本周的作业减了三分之一，希望他们能有时间睡个好觉。',
        effect: { studentsApply: { mental: 3, grades: -1 } },
        aftermath: {
          weeksLater: 1,
          text: '作业减了之后，班里的精神头好了些，但你也注意到有几个人开始松懈，晚自习交头接耳的多了。',
        },
      },
    ],
  },

  // ============= 学霸压力类 =============
  {
    id: 'emerg_top_student_break',
    topics: ["mental_health","grades"],
    moodHint: 'negative',
    title: '学霸崩溃',
    description: '林墨白今天突然来找你，眼睛红红的。她说"我是不是考不到第一了"。',
    condition: (s) => {
      const top = s.students.find((st) => st.id === 1);
      return top && top.stats.grades > 90 && top.stats.mental < 50;
    },
    involvedStudents: [1],
    category: 'psych',
    choices: [
      {
        text: '深入探讨对胜负与容错的认知，引导与自我和解',
        result: '你没有否认她的感受，而是温和地跟她聊了聊"完美主义"这件事。临走时她说"我会想一想的"。',
        effect: { trustMap: { 1: 3 }, studentsApply: { mental: 4 } },
        aftermath: {
          weeksLater: 2,
          text: '林墨白这两周状态回升了，你注意到她不再每道题都反复检查，做题速度快了些。有次下课她主动问了你一道超纲题。',
        },
      },
      {
        text: '引导以发展眼光看待单次位次，明确长期积累的意义',
        result: '你直接告诉她，一次考试的排名不能定义她的价值。她点点头，没说什么就走了，希望她能听进去。',
        effect: { trustMap: { 1: 1 }, studentsApply: { mental: 2 } },
        aftermath: {
          weeksLater: 2,
          text: '林墨白还是老样子，话不多，题照刷。但你感觉她握笔的手没那么紧了，也许你的话她听进去了一点。',
        },
      },
      {
        text: '建议本周适当放慢刷题节奏，通过文体活动调整神经紧张',
        result: '你建议她这周不要再刷题了，去散散步、听听音乐。她犹豫了一下，点头答应了。',
        effect: { trustMap: { 1: 2 }, studentsApply: { mental: 3, grades: -1 } },
        aftermath: {
          weeksLater: 2,
          text: '林墨白听了你的话，这周明显放松了些，课间偶尔会趴在桌上休息。小测成绩掉了两分，但她整个人没那么绷着了。',
        },
      },
    ],
  },

  // ============= 家校类 =============
  {
    id: 'emerg_parent_visit',
    topics: ["family"],
    moodHint: 'negative',
    title: '家长来闹',
    description: '今天一位家长怒气冲冲地来办公室，说孩子回家哭诉"老师针对他"，要求你给个说法。',
    condition: (s) => {
      // 最近联系过家长且凝聚力低
      return s.cohesion < 50 && s.weekIndex >= 5;
    },
    category: 'family',
    choices: [
      {
        text: '倾听家长诉求并表明跟进意愿，诚恳消除沟通盲区',
        result: '你没有急着辩解，而是先承认了跟家长沟通不够。家长情绪缓和下来后，你们一起分析了孩子的情况。',
        effect: { cohesion: 2, managementExp: 2 },
        aftermath: {
          weeksLater: 3,
          text: '上周来闹的家长后来又找过你一次，这次态度平和了很多，说孩子回家说了老师的好话。你们约了定期沟通。',
        },
      },
      {
        text: '摆出学生近期亮点稳控情绪，预约下周系统深谈',
        result: '你跟家长说"今天时间紧，约下周一详谈"，同时把学生最近的进步点列给他看。家长走的时候脸色好多了。',
        effect: { cohesion: 1, managementExp: 1 },
        aftermath: {
          weeksLater: 3,
          text: '你和那位家长详谈了一次，把孩子的进步和问题都摆出来。他没再闹，但也没完全信服，走的时候说"再看看"。',
        },
      },
      {
        text: '出示日常作业与量化依据，客观明晰学校管理的事实准则',
        result: '你拿出最近的作业、试卷，一条条说明情况。家长虽然嘴上不服，但也找不到反驳的，临走时态度软了下来。',
        effect: { managementExp: 2, cohesion: -1 },
        aftermath: {
          weeksLater: 3,
          text: '那位家长没再来找过你，但你听说他在家长群里说过几句怪话。那个学生看你的眼神也更复杂了。',
        },
      },
    ],
  },
  {
    id: 'emerg_parent_thanks',
    topics: ["family"],
    moodHint: 'positive',
    title: '家长的感谢',
    description: '今天放学后一位家长特意来学校，给你送了一袋水果，说是孩子最近变化很大，谢谢你的关心。',
    condition: (s) => s.weekIndex >= 4,
    category: 'family',
    autoResolve: true,
    choices: [
      {
        text: '婉拒心意礼品，重申履行教书育人职责的本职原则',
        result: '你婉拒了水果，跟家长聊了聊孩子在学校的近况。家长握着你的手说"遇到你是孩子的福气"，你心里暖暖的。',
        effect: { cohesion: 1, managementExp: 1 },
      },
      {
        text: '顺应心意收下并分与组内教师共享，增进集体氛围',
        result: '你收下水果带回了办公室，跟大家分了。几个老师起哄"又收到学生家长的礼了"，你笑着说"这是心意"。',
        effect: { cohesion: 1, managementExp: 0 },
      },
    ],
  },

  // ============= 日常小事类 =============
  {
    id: 'emerg_paper_note',
    topics: ["relationship"],
    moodHint: 'neutral',
    title: '传纸条',
    description: '课间你从地上捡到一张小纸条，打开一看是两个学生在讨论"放学去不去买奶茶"，旁边还有几个小表情。',
    condition: () => true,
    category: 'daily',
    autoResolve: true,
    choices: [
      {
        text: '将纸条原样放回桌面，通过默契眼神予以暗示',
        result: '你把纸条原样放回那个学生的桌角，下节课看见他偷偷拿起来塞进口袋，冲你笑了笑。你也笑了笑。',
        effect: { cohesion: 1 },
        aftermath: {
          weeksLater: 1,
          text: '上次传纸条的学生这节课递纸条时特意看了你一眼，见你没反应，偷偷笑了。纸条内容倒是正经了——在问题目。',
        },
      },
      {
        text: '课堂现场宣读条上内容，借此提振全班专注精神',
        result: '你上课时把纸条内容念了，班里哄堂大笑。两个学生脸涨得通红，但气氛倒是活跃了。',
        effect: { cohesion: 2, managementExp: -1 },
        aftermath: {
          weeksLater: 1,
          text: '被你念过纸条的两个学生这几天见你就低头，但班里传纸条的风气倒是收敛了不少。',
        },
      },
    ],
  },
  {
    id: 'emerg_smart_answer',
    topics: ["discipline"],
    moodHint: 'neutral',
    title: '课堂接话茬',
    description: '今天讲一道题的时候，孙浩宇突然插嘴说"老师，这个题其实有更简单的解法"，引来全班的笑声。',
    condition: (s) => s.students.some((st) => st.id === 12),
    involvedStudents: [12],
    category: 'daily',
    autoResolve: true,
    choices: [
      {
        text: '请其登台向全体同学板书讲解另类解法',
        result: '你笑着说"那你上来给大家讲讲"，他愣了一下，扭扭捏捏上台了，还真把那个解法说清楚了。班里响起掌声。',
        effect: { classGrades: 1, cohesion: 2, studentsApply: { mental: 2 } },
        aftermath: {
          weeksLater: 2,
          text: '孙浩宇自从上台讲过题后，上课接话茬少了，举手多了。虽然有时候答案还是错的，但至少是正经在听课。',
        },
      },
      {
        text: '幽默回应其创新想法，邀请课后赴办公室深入切磋',
        result: '你半开玩笑地回应"有想法下课来办公室，咱们私下交流"，全班都笑了，他也不好意思地挠挠头坐下了。',
        effect: { cohesion: 1, managementExp: 1 },
      },
      {
        text: '手势示意暂缓发散，聚焦既定教案继续推进',
        result: '你抬了抬手示意他下课再说，他识趣地闭嘴了，但接下来的课他明显心不在焉。',
        effect: { classGrades: 0, studentsApply: { mental: -1 } },
        aftermath: {
          weeksLater: 2,
          text: '孙浩宇这两周上课安分了些，但也不怎么抬头了。你有点后悔当时没让他把话说完。',
        },
      },
    ],
  },
  {
    id: 'emerg_help_carry',
    topics: [],
    moodHint: 'positive',
    title: '帮忙搬作业',
    description: '今天下午你要把一摞作业本从一楼搬到三楼办公室，路过的几个学生看见了，二话不说就接过来了。',
    condition: (s) => s.weekIndex >= 3,
    category: 'daily',
    autoResolve: true,
    choices: [
      {
        text: '欣然感谢学生协助分担劳动，肯定其班级主人翁意识',
        result: '你笑着道了谢，看着他们把作业本搬走。这种被学生主动帮助的感觉，比任何评语都让你觉得值。',
        effect: { cohesion: 2 },
      },
      {
        text: '坚持自行搬运作业，催促学生抓紧时间回班预习',
        result: '你说"不用不用，你们快回去上课"，学生这才作罢，但一路上还在回头看。',
        effect: { cohesion: 1 },
      },
    ],
  },
  {
    id: 'emerg_lunch_together',
    topics: ["relationship"],
    moodHint: 'positive',
    title: '午饭邀请',
    description: '今天中午，你拿着饭盒刚坐下，几个学生就端着饭凑过来问"老师我们能坐这儿吗"。',
    condition: (s) => s.cohesion >= 50,
    category: 'daily',
    autoResolve: true,
    choices: [
      {
        text: '热情招手同桌共餐，在轻松氛围中交流日常',
        result: '一桌人边吃边聊，从今天食堂的肉菜聊到放假想去哪儿玩。你发现，吃饭时的学生比课堂上更可爱。',
        effect: { cohesion: 3 },
      },
      {
        text: '微笑示意给予学生自主聚餐空间，自己另寻餐位',
        result: '你摆摆手说"你们年轻人聊吧，我听着"，几个学生只好坐到别桌去了，但临走时还在笑。',
        effect: { cohesion: 1 },
      },
    ],
  },
  {
    id: 'emerg_silent_student',
    topics: ["mental_health"],
    moodHint: 'neutral',
    title: '角落里沉默的学生',
    description: '你发现最近有一个学生几乎不跟任何人说话，每天都是一个人来、一个人走。',
    condition: (s) => {
      return s.students.some((st) => {
        const trust = s.trustMap[st.id] || 0;
        return st.stats.mental < 50 && trust < 30;
      });
    },
    category: 'psych',
    choices: [
      {
        text: '借日常收发作业等事务，自然与其展开日常寒暄',
        result:
          '你借着发作业的机会跟他/她聊了几句，没有直接问怎么了，只是聊了些日常。对方回了几句话，没那么拒人千里了。',
        effect: { studentsApply: { mental: 1 } },
        aftermath: {
          weeksLater: 2,
          text: '你搭过话的那个学生这周开始偶尔跟同桌说几句话了，虽然还是独来独往，但至少没那么封闭了。',
        },
      },
      {
        text: '保持远端日常观察，摸清其内在行为规律后再行干预',
        result: '你决定先观察一段时间，不贸然接近。也许只是暂时的状态，过几天就自己好了。',
        effect: { insightExp: 1 },
        aftermath: {
          weeksLater: 2,
          text: '你观察了两周，那个学生还是老样子。你不确定该不该再靠近一点，也许他只是需要更多时间。',
        },
      },
    ],
  },

  // ============= 季节类（占位，后续按月扩展）=============
  {
    id: 'emerg_first_snow',
    topics: [],
    moodHint: 'positive',
    title: '初雪',
    description: '今天早上推开窗，发现外面下雪了。班里学生明显心不在焉，都想出去看雪。',
    condition: (s) => {
      return s.weekIndex >= 13 && s.weekIndex <= 17; // 12月降温季
    },
    category: 'season',
    autoResolve: true,
    choices: [
      {
        text: '顺应天时准允课间外出赏雪五分钟，释放学习压力',
        result: '你大手一挥"都出去看五分钟再回来"，教室里一阵欢呼。学生们跑下楼，在雪地里又蹦又跳。',
        effect: { cohesion: 4, studentsApply: { mental: 2 } },
      },
      {
        text: '组织全班在窗前静赏雪景，借由自然之美调适心情',
        result: '你让大家围在窗边，安静地看了五分钟雪。没人说话，但所有人脸上都有一种难以言说的柔软。',
        effect: { cohesion: 3, studentsApply: { mental: 1 } },
      },
      {
        text: '引导全班排除窗外干扰，全力聚焦教室内既定课业',
        result: '你压下心里"让他们去看看吧"的念头，决定还是正常上课。下课的时候，雪已经停了。',
        effect: { cohesion: -1, studentsApply: { mental: -1 } },
      },
    ],
  },

  // ============= 教学/学习相关 =============
  {
    id: 'emerg_exam_breakthrough',
    topics: ["grades"],
    moodHint: 'positive',
    title: '学生的突破',
    description: '今天有个学生拿着试卷来办公室，兴奋地说"老师我及格了！这是我高中第一次及格！"',
    condition: (s) => {
      return s.students.some((st) => st.stats.grades < 50 && (s.trustMap[st.id] || 0) >= 30);
    },
    category: 'study',
    autoResolve: true,
    choices: [
      {
        text: '高度肯定其阶段性付出，鼓励巩固成果再接再厉',
        result: '你认真地说"你付出了多少努力，我都看在眼里。这个成绩你值得。"学生红着眼眶说"老师我会的"。',
        effect: { studentsApply: { grades: 1, mental: 3 } },
        aftermath: {
          weeksLater: 2,
          text: '上次及格的那个学生这两周听课特别认真，作业也按时交。虽然小测成绩还不稳定，但那股劲在。',
        },
      },
      {
        text: '肯定进步的同时提出更高目标，警惕产生懈怠情绪',
        result: '你点头说"不错，但下次要争取更高分"。学生点头说"老师我知道了"，表情有点复杂地走了。',
        effect: { studentsApply: { grades: 1 } },
        aftermath: {
          weeksLater: 2,
          text: '那个学生后来又来找过你一次，问下次考试的范围。你感觉他不是三分钟热度，是真的想跟上。',
        },
      },
    ],
  },
  {
    id: 'emerg_class_dirt',
    topics: ["discipline"],
    moodHint: 'neutral',
    title: '教室脏乱',
    description: '今天你巡班的时候发现教室地上全是废纸屑，垃圾桶倒了没人扶。',
    condition: (s) => s.cohesion < 50,
    category: 'discipline',
    choices: [
      {
        text: '暂停授课带头清扫整理，以身作则树立劳动观念',
        result: '你把课停下，拿起扫帚开始扫地。学生们愣了一下，纷纷起身帮忙。十分钟后，教室焕然一新。',
        effect: { cohesion: 3, daysSinceDiscipline: 0 },
        aftermath: {
          weeksLater: 1,
          text: '自从你亲自带大家打扫后，教室干净了一周。今天你发现值日生主动把垃圾桶倒了，还在讲台上放了盆绿植。',
        },
      },
      {
        text: '督促当日值日生立即整改重扫，强化岗位责任担当',
        result: '你批评了今天的值日生，让他们重做一遍。值日生低着头不说话，其他人也都默默低下了头。',
        effect: { managementExp: 1, cohesion: -1, daysSinceDiscipline: 0 },
        aftermath: {
          weeksLater: 1,
          text: '被批评的值日生这周倒是认真做了，但其他学生该扔还是扔。你意识到光批评一个人没用。',
        },
      },
    ],
  },
  {
    id: 'emerg_lost_textbook',
    topics: [],
    moodHint: 'neutral',
    title: '找不到的课本',
    description: '上课前有个学生说课本找不到了，急得快哭了，说这本是借来的，要赔钱。',
    condition: () => true,
    category: 'daily',
    autoResolve: true,
    // 随机指定一名涉及学生，效果只作用于该学生
    randomStudent: true,
    choices: [
      {
        text: '协助其在教室内外逐处排查翻找',
        // 结果不确定：约 70% 找到，30% 没找到
        resolve: () =>
          Math.random() < 0.7
            ? {
                result: '你帮他一起找，最后在桌洞深处找到了。学生长舒一口气，红着脸说"老师对不起"。',
                effect: { studentMental: 2 },
              }
            : {
                result:
                  '你们把教室翻了一圈——讲台、图书角、后排储物柜都看了，没有。学生站在座位旁边，手攥着校服下摆，小声说："老师，要不……我先跟同桌合看吧。"你点点头，说明天陪他去图书馆再问一问。',
                effect: { studentMental: -2 },
              },
      },
      {
        text: '提供教师备用教材暂用，安抚其紧迫情绪',
        result: '你说"没事，老师这儿有本备用的，你先用着"。他接过课本，轻声说"谢谢老师"。',
        effect: { studentMental: 1 },
      },
    ],
  },
  // ============= 课堂日常类（从旧版课堂事件迁移）=============
  {
    id: 'emerg_class_sleep',
    topics: ["health"],
    moodHint: 'neutral',
    title: '后排有人睡着了',
    description: '晚自习你在班里坐班，余光瞥见张昊天趴在桌上，眼睛闭着，嘴角还挂着丝口水。',
    condition: (s) => s.students.some((st) => st.id === 10),
    involvedStudents: [10],
    category: 'daily',
    autoResolve: true,
    choices: [
      {
        text: '走上前轻叩桌面提醒，促其打起精神',
        result: '你走过去敲了敲桌子，张昊天猛地抬头，一脸懵。周围有人偷笑。他揉了揉眼睛，强打精神坐直了。',
        effect: { trust: { 10: 1 }, studentMental: -1 },
      },
      {
        text: '暂不予干涉，允许其借自习时间补充极度亏欠的睡眠',
        result: '你假装没看见。张昊天睡了大半节晚自习，下课时才被陈浩然推醒。',
        effect: { classGrades: -1 },
        aftermath: {
          weeksLater: 2,
          text: '后来你留意了一下，张昊天晚自习趴下的次数少了一些。有次早读他来得比谁都早，趴在桌上补觉，铃声一响就自己坐直了——那孩子心里其实有数。',
        },
      },
      {
        text: '点名请其起立解析试题，借答题激活思维',
        result: '"张昊天，这道题你来说。"他迷迷糊糊站起来，看了半天黑板，一个字说不出。你让他先坐下醒醒神。',
        effect: { trust: { 10: -1 }, studentMental: -2 },
      },
    ],
  },
  {
    id: 'emerg_class_confused',
    topics: ["grades"],
    moodHint: 'neutral',
    title: '这道题没人懂',
    description: '批改作业时你发现，最后一道大题全班有一半人空着或写错了。赵一鸣的本子上画了好几个问号。',
    condition: () => true,
    involvedStudents: [6],
    category: 'study',
    autoResolve: true,
    choices: [
      {
        text: '重新推敲教学路径，次日针对共性难点开展二次剖析',
        result:
          '你重新理了一遍思路，从最基础的地方讲起。这次有几个人点头了，赵一鸣也开始动笔。虽然多花了十分钟，但你觉得值。',
        effect: { classGrades: 2, teachingExp: 2 },
        aftermath: {
          weeksLater: 1,
          text: '你重新讲过的那道题，这周小测里出了类似的，大部分人都做对了。赵一鸣的本子上写满了笔记。',
        },
      },
      {
        text: '鼓励存疑同学课后赴办公室单独答疑辅导',
        result: '"不懂的来办公室问我。"下课铃响后，赵一鸣犹豫了一下，还是抱着本子上来了。',
        effect: { classGrades: 1, trust: { 6: 2 } },
        aftermath: {
          weeksLater: 1,
          text: '赵一鸣后来又来问了两次题，每次都抱着本子，问得很细。你能感觉到他在努力。',
        },
      },
      {
        text: '请代表性同学说明卡壳环节，借学情摸排精准对症',
        result: '你点了赵一鸣，他站起来支支吾吾说不清楚。你叹了口气，让另一个同学讲了一遍。',
        effect: { trust: { 6: -2 }, studentMental: -3 },
        aftermath: {
          weeksLater: 1,
          text: '赵一鸣这周上课更沉默了，你点名他也不抬头。你后来想找他聊聊，他躲着你走了。',
        },
      },
    ],
  },
  {
    id: 'emerg_good_question',
    topics: ["grades"],
    moodHint: 'positive',
    title: '有人问了个好问题',
    description: '课间周子轩拿着练习册来找你："老师，如果换个条件呢？"他问的角度很刁钻，但确实有道理。',
    condition: (s) => s.students.some((st) => st.id === 4),
    involvedStudents: [4],
    category: 'study',
    autoResolve: true,
    choices: [
      {
        text: '现场顺势拓展思路，带引有余力的同学深入探究',
        result:
          '你顺着他的思路往下推，旁边几个围过来听的同学也听入神了。虽然超纲了几分钟，但你能感觉到有些人眼睛亮了。',
        effect: { classGrades: 1, teachingExp: 2, trust: { 4: 3 }, studentMental: 2 },
        aftermath: {
          weeksLater: 2,
          text: '周子轩这两周上课明显认真了，虽然偶尔还在草稿纸上画东西，但你讲题时他会抬头听。',
        },
      },
      {
        text: '明确指出该设问超纲，引导把宝贵精力锁定高考核心考点',
        result: '"这个高考不考，不用深究。"周子轩撇了撇嘴，转身走了。后来你注意到他那节课没再抬头。',
        effect: { trust: { 4: -2 }, studentMental: -2 },
        aftermath: {
          weeksLater: 2,
          text: '周子轩后来没再问过问题，上课要么趴着要么在草稿纸上画。你有点后悔那句"高考不考"。',
        },
      },
      {
        text: '肯定其探究价值，布置为课后延伸思考课题',
        result: '"这个问题很好，你先想想，下次咱们讨论。"周子轩似乎挺满意，回去后还在草稿纸上画。',
        effect: { trust: { 4: 2 }, classGrades: 1 },
        aftermath: {
          weeksLater: 2,
          text: '周子轩下次课真的带来了他的"研究成果"，写了满满一页纸。你看了看，虽然歪了点，但思路是对的。',
        },
      },
    ],
  },
  {
    id: 'emerg_distracted',
    topics: [],
    moodHint: 'neutral',
    title: '有人走神了',
    description:
      '晚自习你在班里走动，发现沈知夏盯着窗外发呆，练习册摊开但半天没翻页。你叫了她一声，她像被吓到一样回过神。',
    condition: (s) => s.students.some((st) => st.id === 5),
    involvedStudents: [5],
    category: 'daily',
    autoResolve: true,
    choices: [
      {
        text: '走近轻声提示回归课堂，引导聚焦眼下习题',
        result: '"沈知夏，回神了。"她脸一红，赶紧坐直。你注意到她练习册上写了几行不像解题过程的字，她迅速遮住了。',
        effect: { trust: { 5: 1 }, studentMental: -1 },
        aftermath: {
          weeksLater: 2,
          text: '沈知夏这两周晚自习没再发呆，但你注意到她练习册上偶尔会出现几行不像解题的字，她发现你在看就立刻遮住。',
        },
      },
      {
        text: '关切询问其精神状态，关心是否存在心事困扰',
        result: '她站起来，茫然地看了看你，摇了摇头又低下头。你让她坐下，她一直沉默到晚自习结束。',
        effect: { trust: { 5: -2 }, studentMental: -3 },
        aftermath: {
          weeksLater: 2,
          text: '沈知夏后来上你的课总低着头，你叫她她也只是摇头。你感觉她在刻意跟你保持距离。',
        },
      },
      {
        text: '保持巡查步伐不做打扰，留出自我调整注意力空间',
        result: '你没打断她。沈知夏又发了一会儿呆，才慢慢把注意力拉回来。',
        effect: { classGrades: -1 },
      },
    ],
  },
  {
    id: 'emerg_class_yawn',
    topics: ["health"],
    moodHint: 'neutral',
    title: '一片哈欠声',
    description: '下午第一节课，你经过教室门口，里面哈欠声此起彼伏。陈浩然撑着下巴在钓鱼，孙浩宇在偷偷掐自己提神。',
    condition: () => true,
    involvedStudents: [2, 12],
    category: 'daily',
    autoResolve: true,
    choices: [
      {
        text: '穿插生动趣味见闻，借活跃氛围消除午后沉闷',
        result: '你靠在门框上讲了个冷笑话。几个人笑了，气氛活络了些。"行了，精神了吧？继续。"',
        effect: { cohesion: 2, studentMental: 3 },
      },
      {
        text: '统一号召起立伸展肢体一分钟，物理驱散困顿',
        result: '"都站起来，伸个懒腰。"教室里一阵椅子响。活动完坐下，状态好了不少。',
        effect: { classGrades: 1, studentMental: 2 },
      },
      {
        text: '叩门警示提升警醒度，严肃强调高考关键知识点的含金量',
        result: '你拍了拍门："精神点！这道题高考必考。"几个人哆嗦了一下，但没过多久又蔫了。',
        effect: { studentMental: -2 },
      },
    ],
  },
  {
    id: 'emerg_chen_haoran_wrist',
    topics: ["health"],
    moodHint: 'neutral',
    title: '陈浩然的护腕',
    description:
      '陈浩然手腕上缠着运动护腕，写作业的时候不太方便，但他一直在认真写。你注意到他额头上有汗，像是刚训练完赶过来的。',
    condition: (s) => s.students.some((st) => st.id === 2),
    involvedStudents: [2],
    category: 'daily',
    choices: [
      {
        text: '下课主动询问伤情并叮嘱科学防护',
        result: '下课你叫住他，他挠头说训练时扭了一下，没事。你让他注意点，他嘿嘿笑了，说"谢谢老师"。',
        effect: { trust: { 2: 3 }, studentMental: 2 },
        aftermath: {
          weeksLater: 2,
          text: '陈浩然的手腕好了，护腕摘了。他交作业时冲你笑了一下，虽然字还是歪歪扭扭，但都写完了。',
        },
      },
      {
        text: '讲课节奏特意放缓，留出足够板书记录时间',
        result: '你没说什么，但讲题的时候特意放慢了些，多给了点记笔记的时间。陈浩然抬头看了你一眼。',
        effect: { classGrades: 1, trust: { 2: 1 } },
        aftermath: {
          weeksLater: 2,
          text: '陈浩然后来上课没再因为手腕皱眉，笔记记得比以前多了。他大概知道你在照顾他，虽然嘴上没说。',
        },
      },
    ],
  },
  {
    id: 'emerg_lin_mobai_fast',
    topics: ["grades"],
    moodHint: 'positive',
    title: '学霸已经做完了',
    description:
      '你布置了一套课堂练习，其他人还在埋头算，林墨白已经放下笔，安静地坐着看你。她的本子上写满了工整的过程。',
    condition: (s) => s.students.some((st) => st.id === 1),
    involvedStudents: [1],
    category: 'study',
    autoResolve: true,
    choices: [
      {
        text: '递上一道高阶思维拓展题，持续激发深层潜能',
        result: '你在练习册角落写了道拓展题，朝林墨白抬了抬下巴。她眼睛亮了一下，开始动笔。',
        effect: { trust: { 1: 2 }, teachingExp: 1 },
      },
      {
        text: '邀请她作为小助手协助巡视同桌的学习卡点',
        result: '你让林墨白看看何梦瑶有没有卡住。她犹豫了一下，还是凑过去了。',
        effect: { trust: { 1: 1, 11: 1 }, cohesion: 1 },
      },
      {
        text: '给予其自主规划课内时间的空间，静候大部队完成',
        result: '林墨白安静地等着，拿出其他科目的卷子开始看。',
        effect: {},
      },
    ],
  },

  {
    id: 'emerg_class_reunion_request',
    topics: ["future"],
    moodHint: 'positive',
    title: '毕业后的约定',
    description: '你无意间听到几个学生在讨论"高考完大家一定要回来看老师"，有人起哄说"老师你别哭啊"。',
    condition: (s) => s.weekIndex >= 30,
    category: 'daily',
    choices: [
      {
        text: '静默回避不做打扰，将师生情谊珍藏于心',
        result: '你假装没听见，但转身的时候忍不住擦了一下眼角。这帮孩子，原来已经把你放在心里了。',
        effect: { cohesion: 2, mental: 5 },
      },
      {
        text: '坦然走入学生之间互动打趣，融入师生共同的话题',
        result: '你走进去跟他们打趣"老师才不会哭呢"，几个学生起哄说"到时候看"。笑声在走廊里回荡。',
        effect: { cohesion: 3, mental: 3 },
      },
    ],
  },

{
  id: 'emerg_health_1',
  topics: ['身体突发', '晕倒', '疲劳'],
  moodHint: 'negative',
  title: '早读骚动',
  description: '—— 教室 · 早读 ——\n赵一鸣读书的声音越来越低，忽然书砸在桌上，人往旁边一歪。班里炸开。你冲过去，他额头一层冷汗，眼睛还睁着，气音说，"我没事"。',
  condition: (s) => s.weekIndex >= 12,
  category: 'health',
  choices: [
    { text: '亲自护送至医务室并通报家长，安排离校彻底休整', result: '医务室说是睡眠不足加没吃早饭。他爸来接，在门口说，"老师，他天天熬过十二点"。你查晚自习考勤，上周他全勤。', effect: { studentMental: +2, cohesion: +2, classGrades: -1 }, aftermath: { weeksLater: 2, text: '赵一鸣回来放了一箱牛奶在你桌上，"老师，我现在十一点前睡"。名次掉一点，他倒稳了些。' } },
    { text: '委托体育老师送医并通联家长，自己留班稳定教学大局', result: '班里继续读书，可一半人的眼神往门口飘。下午他回来说没事，远远冲你摆手。晚自习，他又摊开一套新卷子。', effect: { cohesion: +1, classGrades: +1, studentMental: -1 } },
    { text: '提供高糖饮品协助平复，勉励高三学子顽强克服考验', result: '他点头回座位继续读，声音发飘。第三节课，他出去吐了一次。几个学生看你，你没接那个眼神，后来一直没敢接。', effect: { studentMental: -3, cohesion: -2 } }
  ]
},

{
  id: 'emerg_academic_1',
  topics: ['成绩断崖', '集体考砸', '学科'],
  moodHint: 'negative',
  title: '物理成绩单',
  description: '—— 办公室 · 物理考后 ——\n物理老师把成绩单拍在你桌上，没坐。"班均六十一，比平行班低十。"你扫一眼，中段大面积塌方，最高分只有八十三。他说这内容讲过两遍。',
  condition: (s) => s.classGrades <= 55,
  category: 'academic',
  choices: [
    { text: '会同物理老师梳理核心题型错因，统筹补设一节专项补偿课', result: '筛出一半错题卡在同一个模型上。补偿课只讲这一类，下课有人围着问。下周小测，班均拉回来七分。', effect: { classGrades: +3, cohesion: +1, studentMental: -1 }, aftermath: { weeksLater: 2, text: '物理老师在课上说，"这个班开始问问题了"。语气还是平，但下课多留了两分钟。' } },
    { text: '组织安排物理教师进班指导，自己在场协同主持强调', result: '他讲了十分钟，语气冲，半个班低头。课后有人去问题，多数没动。态度传达到位，效果两说。', effect: { classGrades: +1, studentMental: -1 } },
    { text: '借班会全员通报成绩滑坡，责成全体撰写书面学业反思', result: '教室安静得能听见风扇。反思全交了，字迹雷同。物理老师听说后过来讲，"别逼太紧"。下次考试，班均又掉两分。', effect: { classGrades: -2, studentMental: -3, cohesion: -2 } }
  ]
},

{
  id: 'emerg_relationship_1',
  topics: ['好友闹翻', '冷战', '同伴关系'],
  moodHint: 'negative',
  title: '裂成两半',
  description: '—— 教室 · 课间 ——\n第三排那两个总黏在一起的女生，今天一句话没说。一个把椅子挪开半米，另一个把窗户摔上。苏晚晴过去劝，两边都不给脸。班里有人小声猜该站哪边。',
  condition: (s) => s.cohesion <= 60,
  category: 'relationship',
  choices: [
    { text: '隔离聆听各自心声诉求，不做是非评判以缓和情绪', result: '一个哭着讲完，一个只说"你去问她"。你没传话。第二天两人还是不说话，但椅子挪回来了。苏晚晴跟你汇报，"至少不瞪了"。', effect: { cohesion: +2, studentMental: +1 } },
    { text: '召集双方同场开诚布公当面沟通，促成现场和解道歉', result: '沉默两分钟，然后抢着说，你按住这边那边又起。最后你判各道歉。两人齐声"对不起"，平得像念稿。全班都看出没解决。', effect: { cohesion: -1, studentMental: -1 } },
    { text: '暂不主动干预人际摩擦，给同伴关系留出自然磨合期', result: '一周后两人各自拉了几个人，传纸条分阵营，值日都开始分不开。苏晚晴来问你怎么办。', effect: { cohesion: -3, studentMental: -1 }, aftermath: { weeksLater: 1, text: '班里安静地分成两拨，搞活动时一拨喊好，另一拨就沉默。' } }
  ]
},

{
  id: 'emerg_mental_1',
  topics: ['持续低落', '自我封闭', '重点关注'],
  moodHint: 'negative',
  title: '安静的一周',
  description: '—— 教室 · 这几天 ——\n何梦瑶已经一周没跟任何人说话了。不是平时那种安静，是别人跟她讲话也不接。值日不做，作业交一半，课间就坐着盯一页书，不翻。',
  condition: (s) => s.avgTrust <= 45,
  category: 'mental',
  choices: [
    { text: '悄悄递上一张关怀便笺，表明老师一直在旁守望与支持', result: '纸条没回。两天后收上来的作业里多了一行小字，"谢谢老师"。她还是不说话，但上课开始抬头看黑板了。', effect: { studentMental: +3, cohesion: +1 }, aftermath: { weeksLater: 2, text: '何梦瑶开始回应别人的点头，偶尔在走廊问一句题。慢，但在往前走。' } },
    { text: '委托临近温和同学静默陪伴，提供无压力的同伴氛围', result: '那个同学在她旁边坐了三天，没多话，递过一次糖。第四天，何梦瑶把糖纸收进了笔袋。', effect: { studentMental: +2, cohesion: +1 } },
    { text: '当堂点名问询近况，正面督促其找回日常参与度', result: '她站起来，目光在教室里扫了一圈，"没怎么"。声音平得像一条线。之后作业干脆不交了。你这才明白，是把她的角落晒到太阳底下了。', effect: { studentMental: -3, cohesion: -2 } }
  ]
},

{
  id: 'emerg_family_1',
  topics: ['家庭变故', '家长来电', '出国'],
  moodHint: 'negative',
  title: '家里来的电话',
  description: '—— 办公室 · 下午 ——\n黄诗琪妈妈打来电话，先请你保密，再说她和爸爸决定分开，高考完就送孩子出国。"先别告诉她，高三了。"挂了电话，黄诗琪抱着作业站在办公室外，不知站了多久。',
  condition: (s) => s.weekIndex >= 18,
  category: 'family',
  choices: [
    { text: '亲切接纳其进办公室就坐，闭口不提家庭纷扰给予空间', result: '她坐了十分钟没说话，走时说"老师，我没事"。第二天她照常八卦，只是出国话题再不接了。', effect: { studentMental: +1, cohesion: +1 } },
    { text: '试探性确认其所获知的信息，适时给予心理托底', result: '她顿了顿，"听到一点"。你说大人的事还没定。她说"我知道"。那天晚自习她的台灯熄得最晚，第二天照样说笑，嗓子哑了。', effect: { studentMental: +1 } },
    { text: '严格遵循家长嘱托恪守保密，以常态举止应对', result: '两周后黄诗琪忽然问，"老师，你是不是知道什么"。你顿了一秒，她点头，"懂了"。当天下午她在教室收拾东西，苏晚晴来报，她说要回家几天。', effect: { studentMental: -3, cohesion: -1 }, aftermath: { weeksLater: 1, text: '黄诗琪三天后回来，照样说笑，只是不再提家里。' } }
  ]
},

{
  id: 'emerg_discipline_2',
  topics: ['集体违纪', '逃自习', '纪律'],
  moodHint: 'negative',
  title: '空掉的后两排',
  description: '—— 教室 · 晚自习 ——\n晚自习开始二十分钟，你推门，后两排空着，六个人。班长记的是"去厕所"，可没人回来过。操场方向传来压着的哄笑，混着拍球声。',
  condition: (s) => s.disciplineLevel <= 55,
  category: 'discipline',
  choices: [
    { text: '前往操场整队督促回班，将纪律面谈统筹安排至次日', result: '六个人排队回来，孙浩宇路过你身边嬉皮笑脸，"老师，我们的错"。你说"明天算账"。第二天逐个谈，都说坐不住，你给他们匀了一小时打球。', effect: { cohesion: +2, studentMental: +1 } },
    { text: '静立于班级门前守候，给违纪学生留出自省归位的过程', result: '四十分钟后六个人溜回来，看到你站着，僵住。你只说"回座位"。这次过了，可下周又有人"上厕所"不回来。', effect: { studentMental: +1, classGrades: -1 } },
    { text: '立即督促全部归位并依规体罚反思，责成限期递交检查', result: '六个人在走廊站到熄灯，路过的都看。检讨全交了，字迹雷同。那周自习很静，静得有点赌气。后几排开始不交作业。', effect: { cohesion: -3, studentMental: -2, classGrades: -1 }, aftermath: { weeksLater: 1, text: '逃的人没了，可你推门进去，班里总要先静一秒，才有声音。' } }
  ]
},

{
  id: 'emerg_health_2',
  topics: ['换季流感', '集体病假', '班级节奏'],
  moodHint: 'negative',
  title: '十一张假条',
  description: '—— 教室 · 周一早 ——\n你的桌上一早摞了十一张假条，全是发烧。教室里几个戴口罩的趴着，年级主任打电话问情况，语气急。黑板上的倒计时数字没擦。',
  condition: (s) => s.weekIndex >= 26 && s.weekIndex <= 36,
  category: 'health',
  choices: [
    { text: '保持室内空气流通并放缓教学步调，安排患病学生居家康复', result: '科任被你逐个谈下来，进度停两天，作业收一半。有家长发消息感谢，年级主任提醒"注意节奏"。你把计划自己改了。', effect: { studentMental: +2, cohesion: +1, classGrades: -1 } },
    { text: '患病人员转介医务室观察，教室内维持既定教学进度', result: '班里分成两半，医务室惦记落课，教室惦记下一个是不是自己。三天后出勤稳住，可人心这几天一直悬着。', effect: { classGrades: +1, studentMental: -1 } },
    { text: '鼓舞全员发扬拼搏精神坚守阵地，强调高考前夕课时不容耽搁', result: '第二天又多五个戴口罩的，其中一个烧到三十八度五，硬撑着坐。第三天那人在课上倒下，家长赶到学校。', effect: { studentMental: -3, classGrades: -2, cohesion: -2 } }
  ]
},

{
  id: 'emerg_relationship_2',
  topics: ['跨班冲突', '打架', '对外摩擦'],
  moodHint: 'negative',
  title: '抢场',
  description: '—— 操场 · 课间 ——\n张昊天和隔壁班一个学生被几个人拉开，两边衣领都揪着。起因是一块球场。你赶到时他先松的手，对面还在骂。隔壁班班主任站在那头，看你。',
  condition: (s) => s.daysSinceDiscipline >= 6,
  category: 'relationship',
  choices: [
    { text: '先行带回本班学生并向对方班主任致歉，课后详核缘由', result: '张昊天一路没说话。你问，他说"他们先来抢场"。你说场可以谈，手不能动。他沉默一会儿，"行"。隔壁班那边也算下了台阶。', effect: { cohesion: +1, studentMental: +1 }, aftermath: { weeksLater: 1, text: '隔壁班主任在走廊冲你点头。球场后来定了分时段，是两边学生自己谈的。' } },
    { text: '双方现场互致歉意平息争端，当场化解操场冲突', result: '两人面对面说了"对不起"，谁也不看谁。事按住了，可下次体育课，两边隔着球场互相打量。体育老师来问，要不要分开上。', effect: { cohesion: -1, studentMental: -1 } },
    { text: '现场同对方班主任据理力争，全力护卫本班学生利益', result: '你说自己学生先被推，对面笑了。两班学生看着两个班主任对峙。张昊天拉你袖子，"老师，算了"。一下午他没看你。', effect: { cohesion: -1, studentMental: -2 } }
  ]
}

];

// 概率修正规则（按周结算时叠加）
export const emergencyTriggers = {
  baseChance: 0.04, // 基础概率（原0.06下调，小事件改自动处理后弹窗频率降低）
  cohesionLow: 0.05, // cohesion < 30 +5%（原0.06）
  mentalHealthLow: 0.05, // avgMentalHealth < 30 +5%（原0.06）
  examPreWeek: 0.04, // 考试周前一周 +4%（原0.05）
  weeksWithoutEventBonus: 0.025, // 连续3周无事件起，每周+2.5%（原0.03），上限10%
  hasWeekEventPenalty: 0.04, // 当周有固定周事件时 -4%
  forceOnWeek1: false, // W1 不强制触发（开学已有足够内容）
  skipOnVacation: true, // 寒假周不触发
  skipOnGaokao: true, // 高考周不触发
};

export default emergencyEvents;
