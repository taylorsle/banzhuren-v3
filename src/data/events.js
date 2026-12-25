// 随机事件：操作后随机触发（批改作业、谈心、观察、联系家长、班会）
// requiredAction 指定在哪些操作后可能触发；不指定则所有操作后都可能触发
export const randomEvents = [
  {
    id: 'event_1',
    topics: ["discipline"],
    moodHint: 'neutral',
    title: '课堂小插曲',
    description:
      '上课时，后排传来一阵压不住的笑声。你停下板书回头看，孙浩宇正捂着嘴憋笑，眼睛往窗外瞟——窗台上落了只鸟，正歪着头啄玻璃。',
    requiredAction: ['observe'],
    involvedStudents: [12],
    choices: [
      {
        text: '请他站起来说说缘由，顺势活跃一下课堂气氛',
        result:
          '孙浩宇磨磨蹭蹭站起来，一本正经地说那鸟长得像数学符号。全班笑成一片，你也被气笑了。让他讲完坐下，课堂气氛反而松快了些。',
        effect: { cohesion: 2, insightExp: 1, studentMental: 1 },
      },
      {
        text: '眼神示意他收敛，按原节奏继续讲课',
        result: '你瞪了他一眼，没多纠缠，接着讲题。孙浩宇缩了缩脖子，安静了半节课，后半节又有点坐不住了。',
        effect: { management: 1, studentMental: -1 },
      },
      {
        text: '先不打断授课，下课再叫他到办公室谈',
        result:
          '下课后你把他叫到办公室。他嬉皮笑脸地认错，说就是看大家太困想提提神。你让他把心思放回课堂，他满口答应。',
        effect: { insightExp: 2, management: 1 },
      },
    ],
  },
  {
    id: 'event_2',
    topics: ["homework"],
    moodHint: 'neutral',
    title: '作业风波',
    description: '收作业的时候，你发现有好几个学生没交，其中包括陈浩然和张昊天。',
    requiredAction: ['correct_homework'],
    involvedStudents: [2, 10],
    choices: [
      {
        text: '分别找他们了解学情与未交作业的原因',
        result:
          '你没有急着批评，而是逐个了解原因。陈浩然确实训练太晚，张昊天是基础太差跟不上。你针对不同情况做了调整——允许陈浩然推迟一天交，给张昊天单独降低了作业难度。',
        effect: { insightExp: 3, studentMental: 2, management: 1 },
      },
      {
        text: '组建班级互助小组，安排骨干同学结对帮扶',
        result:
          "你在班里宣布了一个'互助学习小组'计划。陈浩然被安排和物理课代表搭档，张昊天则由林墨白带着梳理基础。几天后你发现，不仅作业交齐了，帮扶的同学也觉得教别人很有成就感。",
        effect: { cohesion: 3, insightExp: 2, classGrades: 1 },
      },
      {
        text: '宽限一天补交，提醒下不为例',
        result: '你给了他们一次机会，让他们明天补交。两人都有些意外，点头答应了。',
        effect: { cohesion: 2, management: -1, studentMental: 2 },
      },
      {
        text: '课后叫到办公室，逐一核实具体学业困难',
        result: '你把他们叫到办公室，了解到陈浩然是因为训练太累睡着了，张昊天则是根本不会做。',
        effect: { insightGain: 3, management: 0 },
      },
      {
        text: '让他们站着听课提神，严肃作业纪律',
        result: '你让没交作业的学生站着听课。陈浩然一脸无所谓，张昊天则是一副不服气的样子。',
        effect: { management: 1, studentMental: -3, cohesion: -2 },
      },
    ],
  },
  {
    id: 'event_3',
    topics: ["mental_health"],
    moodHint: 'negative',
    title: '女生的眼泪',
    description: '课间，你看到刘诗雨一个人躲在走廊拐角偷偷抹眼泪。',
    involvedStudents: [9],
    choices: [
      {
        text: '回办公室写张鼓励的便签，悄悄放在她桌上',
        result:
          "你回到办公室，在一张便签上写下'不管怎样，有人在关心你'，悄悄放在她的课桌上。下午你发现她偷偷把便条夹进了笔记本里。",
        effect: { studentMental: 3, insightExp: 1 },
      },
      {
        text: '托同桌好朋友陪她去操场散散步、排解情绪',
        result:
          '你悄悄叫来她最要好的同学，让两人一起去操场走走。后来她的好朋友告诉你，她是因为家里的事难过。你默默记在了心里。',
        effect: { cohesion: 2, insightExp: 1, studentMental: 2 },
      },
      {
        text: '让班长苏晚晴过去关照了解一下',
        result: '你叫来班长苏晚晴，让她去安慰一下。过了一会儿，两人有说有笑地回来了。',
        effect: { cohesion: 3, insightGain: 1 },
      },
      {
        text: '走上前去轻声询问情况',
        result: '你走过去，刘诗雨吓了一跳。在你的温柔询问下，她哽咽着说想家了，晚上睡不着。',
        effect: { insightGain: 2, studentMental: 3, cohesion: 1 },
      },
      {
        text: '先不走近打扰，留给她自我调整的空间',
        result: '你悄悄走开了。每个人都需要一点独处的时间。过了一会儿，她红着眼睛回来了。',
        effect: { insightGain: 0, studentMental: 1 },
      },
    ],
  },
  {
    id: 'event_4',
    topics: ["relationship"],
    moodHint: 'neutral',
    title: '神秘的纸条',
    description: '你在批改作业时，从沈知夏的作业本里掉出一张纸条，上面似乎写着什么。',
    requiredAction: ['correct_homework'],
    involvedStudents: [5],
    choices: [
      {
        text: '鼓励她发挥写作特长，推荐去校文学社投稿',
        result:
          '你告诉她学校有个文学社，还推荐她投稿校刊。她的眼睛一下子亮了，从此写作有了一个正式的出口，上课也更专注了。',
        effect: { insightExp: 2, studentMental: 3, cohesion: 1 },
      },
      {
        text: '找她探讨课外写作的兴趣与感悟',
        result: '你找沈知夏聊了聊，她有些惊讶，但很快眼睛亮了起来。你们聊了很久关于文学的话题。',
        effect: { insightExp: 3, studentMental: 3, cohesion: 2 },
      },
      {
        text: '私下沟通，肯定其才情的同时提醒分清主次',
        result:
          "你把沈知夏叫到走廊，轻声说：'有爱好是好事，但别让它在课本里太显眼。'她脸一红，点了点头，从此纸条再没出现在作业里。",
        effect: { management: 1, insightExp: 1, studentMental: 1 },
      },
      {
        text: '尊重个人隐私，原样夹回作业本中',
        result: '你没有看，直接夹回了作业本里。每个人都有自己的小秘密。',
        effect: { studentMental: 1, cohesion: 1 },
      },
      {
        text: '顺手拾起查看具体内容，以便掌握动向',
        result: '你犹豫了一下，还是捡了起来。上面写的是一段很美的散文片段，字迹清秀。看来是她自己写的。',
        effect: { insightGain: 2 },
      },
    ],
  },
  {
    id: 'event_5',
    topics: ["discipline","relationship"],
    moodHint: 'negative',
    title: '打架事件',
    description: '午休时，有学生来报告说张昊天和隔壁班的男生在操场打起来了。',
    involvedStudents: [10],
    choices: [
      {
        text: '先将涉事学生带到办公室，分开核实缘由',
        result: '你把两人叫到办公室，分别谈话。最后了解到是因为对方说了7班的坏话，张昊天才动手的。',
        effect: { insightGain: 2, cohesion: 1, management: 0 },
      },
      {
        text: '立即赶赴操场制止冲突，控制现场局面',
        result: '你赶到操场时，两人已经被拉开了。张昊天嘴角流血，但眼神倔强。问他原因，他死活不说。',
        effect: { management: 1, insightGain: 1, studentMental: -2 },
      },
      {
        text: '移交德育处按校纪校规规范处理',
        result: '你把事情上报给了德育处。张昊天被记了警告处分，他看你的眼神里多了一丝冷漠。',
        effect: { management: 2, studentMental: -5, cohesion: -3 },
      },
    ],
  },
  {
    id: 'event_6',
    topics: ["grades"],
    moodHint: 'negative',
    title: '月考失利',
    description: '第一次月考成绩出来了，赵一鸣的排名又下降了。你看到他一个人坐在座位上，盯着卷子发呆。',
    condition: (state) => (state.examCount || 0) >= 1,
    involvedStudents: [6],
    choices: [
      {
        text: '晚自习单独安排时间辅导，保护其自尊心',
        result:
          "每天晚自习后你留他多待二十分钟，针对性地补薄弱环节。他从一开始的拘谨，到后来主动问你问题。'老师，其实我一直想学好。'",
        effect: { insightExp: 2, studentMental: 3, teachingExp: 1 },
      },
      {
        text: '安排成绩优异的同学结对，课后互相提问答疑',
        result:
          '你悄悄安排林墨白和赵一鸣组成学习搭档，每天晚自习互相检查知识点。两周后赵一鸣的小测成绩有了明显进步，他的眼里重新有了光。',
        effect: { cohesion: 2, classGrades: 1, insightExp: 1 },
      },
      {
        text: '叫到办公室，逐题复盘卷面与知识盲区',
        result: '你把他叫到办公室，一道题一道题地帮他分析错因。他听得很认真，眼神里重新燃起了斗志。',
        effect: { insightGain: 2, studentMental: 2, management: 1 },
      },
      {
        text: '走到他身旁拍拍肩膀，给予鼓励',
        result: '你拍了拍他的肩膀，告诉他努力的人不会被辜负。他抬起头，眼睛红红的，但用力点了点头。',
        effect: { studentMental: 3, cohesion: 1, insightGain: 1 },
      },
      {
        text: '先不急于介入，让他自主平复情绪并整理思路',
        result: '你没有打扰他。每个人都需要时间来面对失败。过了一会儿，他重新拿起了笔。',
        effect: { studentMental: -1, insightGain: 0 },
      },
    ],
  },
  {
    id: 'event_7',
    topics: ["relationship"],
    moodHint: 'neutral',
    title: '早恋传闻',
    description: '你听到班里有人在传苏晚晴和隔壁班男生的绯闻，说得有鼻子有眼的。',
    involvedStudents: [3],
    choices: [
      {
        text: '召开一次青春期成长与相处的主题班会',
        result:
          "你组织了一次'青春与成长'主题班会，让同学们自由讨论对友情和懵懂感情的看法。气氛意外地坦诚，不少学生说出了自己的困惑。",
        effect: { cohesion: 3, studentMental: 2, insightExp: 1 },
      },
      {
        text: '联系对方班主任，同对方男生当面沟通提醒',
        result:
          '你约了隔壁班班主任，一起和那个男生聊了聊。对方很坦诚，说只是好朋友。你们约定好各自引导自己班的学生把握好分寸。',
        effect: { insightExp: 2, management: 1 },
      },
      {
        text: '借班会案例泛谈交往分寸，不作点名',
        result: '你在班会上讲了一个关于早恋的故事，没有点名。你看到苏晚晴的脸红了，但她很快又恢复了镇定。',
        effect: { management: 0, cohesion: 1, studentMental: 1 },
      },
      {
        text: '直接找苏晚晴谈心，核实情况并叮嘱学业优先',
        result:
          '你把苏晚晴叫到办公室，她的脸一下子红了。在你的追问下，她承认自己确实对那个男生有好感，但保证不会影响学习。',
        effect: { management: 1, insightGain: 2, studentMental: -2 },
      },
      {
        text: '暂时不挑破传闻，在日常教学中先观察动向',
        result: '你决定先观察几天。几天后你发现苏晚晴的学习状态没有受到影响，你松了一口气。',
        effect: { insightGain: 1, cohesion: 0 },
      },
    ],
  },
  {
    id: 'event_8',
    topics: ["relationship"],
    moodHint: 'negative',
    title: '宿舍矛盾',
    description: '生活老师反映，女生宿舍最近气氛有点紧张，好像有人闹别扭了。',
    involvedStudents: [7, 9],
    choices: [
      {
        text: '找双方分别面谈，协助调解生活习惯差异',
        result: '你分别找了黄诗琪和刘诗雨，了解到只是一些生活习惯上的小摩擦。在你的调解下，两人和好了。',
        effect: { insightGain: 2, cohesion: 2, studentMental: 2 },
      },
      {
        text: '委托班长苏晚晴协助了解并居中协调',
        result: '你让苏晚晴去了解一下情况。班长果然有一套，没过几天，宿舍的气氛就缓和了。',
        effect: { cohesion: 3, management: 1, insightGain: 1 },
      },
      {
        text: '召集全宿舍同学开个碰头会，开诚布公沟通',
        result: '你召集了整个宿舍的女生，让大家开诚布公地谈一谈。虽然一开始有点尴尬，但最后大家都说出了心里话。',
        effect: { cohesion: 2, studentMental: 1, management: -1 },
      },
    ],
  },
  {
    id: 'event_9',
    topics: [],
    moodHint: 'positive',
    title: '运动会报名',
    description: '运动会就要到了，体育委员来找你，说报名的人不多，尤其是男生项目，还差好几个。',
    involvedStudents: [2, 12],
    condition: (state) => state.weekIndex >= 5 && state.weekIndex <= 8,
    choices: [
      {
        text: '找陈浩然谈话，动员体育骨干发挥表率作用',
        result: '你找陈浩然谈话，让他发挥体育生的带头作用。他一口答应，还拉了好几个兄弟一起报名。',
        effect: { cohesion: 3, insightGain: 1, studentMental: 2 },
      },
      {
        text: '班会进行集体动员，强化班级集体荣誉感',
        result: '你在班会上做了动员，强调集体荣誉感。最后报名人数勉强够了，但不少人是被硬拉着报的。',
        effect: { cohesion: 2, management: 1, studentMental: -1 },
      },
      {
        text: '坚持自主意愿原则，报名不作硬性指标',
        result: '你决定尊重大家的意愿，不勉强。最后报名的人虽然不多，但都是真心想参加的。',
        effect: { cohesion: -1, studentMental: 2, management: -1 },
      },
    ],
  },
  {
    id: 'event_10',
    topics: ["mental_health","relationship"],
    moodHint: 'neutral',
    title: '转学生的秘密',
    description: '你在办公室整理资料时，无意中看到了何梦瑶的转学证明。上面的转学原因写得很模糊，似乎有什么隐情。',
    requiredAction: ['correct_homework', 'call_parent'],
    involvedStudents: [11],
    choices: [
      {
        text: '联络学校专职心理老师跟进支持',
        result:
          '你联系学校心理老师，请她在合适的时机主动跟何梦瑶聊聊天。心理老师反馈她内心有创伤但在慢慢愈合，建议你多给予正向肯定。',
        effect: { insightExp: 3, management: 1, studentMental: 1 },
      },
      {
        text: '嘱托班干部在日常多带她参与集体活动',
        result: '你悄悄嘱咐苏晚晴在日常中多带一带何梦瑶。几周后你发现她开始融入班级了，课间也会和同学聊天了。',
        effect: { cohesion: 2, insightExp: 1, studentMental: 2 },
      },
      {
        text: '尊重过往经历，不主动探听个人隐私',
        result: '你把转学证明放回了档案袋。每个人都有自己的过去，她不愿意说，你也不会勉强。',
        effect: { studentMental: 2, cohesion: 1, insightGain: 0 },
      },
      {
        text: '找她面对面交流，了解其生活适应情况',
        result: "你找何梦瑶谈话，问她转学的原因。她沉默了很久，最后只说了一句'过去的事，我不想再提了'。你没有再追问。",
        effect: { insightGain: 1, studentMental: -1, management: 0 },
      },
      {
        text: '致电原就读学校班主任了解档案背景',
        result: '你联系了她之前的班主任，了解到她之前因为被霸凌才转学的。你决定以后多关注她的心理状态。',
        effect: { insightExp: 3, management: 1, studentMental: -2 },
      },
    ],
  },
  {
    id: 'event_11',
    topics: ["family","homework"],
    moodHint: 'negative',
    title: '家长投诉作业太多',
    condition: (s) => {
      // 已有作业减少约定在生效时，不再触发家长投诉作业太多
      const pacts = s.activePacts || [];
      return !pacts.some((p) => p.type === 'homework_reduction' && p.status === 'active');
    },
    description: '一位家长打电话到学校教务处投诉，说孩子最近每天写作业到凌晨一点，认为老师布置的作业量不合理。',
    involvedStudents: [],
    choices: [
      {
        text: '在班内摸底各层次学生的实际作业时长',
        result:
          '你让科代表统计了全班同学的作业完成时间。结果显示大多数人能在十一点前完成，但基础薄弱的同学确实需要更久。你据此做了分层调整。',
        effect: { insightExp: 3, cohesion: 1, studentMental: 2 },
      },
      {
        text: '主动约请该家长面谈，解读复习规划与分层诉求',
        result:
          '你主动约家长面谈，详细解释了每项作业的设计思路，也听取了家长的焦虑。最后双方达成共识：可以按难度分层布置作业。',
        effect: { management: 2, insightExp: 2, studentMental: 1 },
      },
      {
        text: '向教务处汇报各科作业量核算与备课逻辑',
        result:
          '你拿着备课本和作业清单找到教务主任，逐一说明每项作业的目的和预计用时。主任理解后帮你回复了家长，但也建议你关注学生实际完成时间。',
        effect: { management: 2, teachingExp: 1 },
      },
      {
        text: '全面调减常规作业量，优先保障睡眠与身心健康',
        result: '你立刻减少了各科作业量。全班欢呼雀跃，但你也担心复习节奏会不会受影响。这是个需要平衡的问题。',
        effect: { cohesion: 2, studentMental: 3, classGrades: -1 },
      },
    ],
  },
  {
    id: 'event_12',
    topics: ["grades"],
    moodHint: 'neutral',
    title: '月考成绩波动',
    description: '第二次月考成绩出炉，班级整体排名下滑了两个位次。年级组长在办公室意味深长地看了你一眼。',
    condition: (state) => (state.examCount || 0) >= 2,
    involvedStudents: [],
    choices: [
      {
        text: '召集各科任课教师碰头研讨，排查弱势板块',
        result:
          '你约了各科老师一起分析试卷和答题情况。物理老师说实验题失分严重，英语老师反映阅读理解有进步。你整合出一份针对性复习计划。',
        effect: { teachingExp: 2, management: 1, insightExp: 2 },
      },
      {
        text: '淡化分数公开，私下逐个跟进退步明显的学生',
        result:
          '你没有在班里提排名的事，而是私下找退步明显的几个学生分别聊了聊。他们反而因为没有公开批评而感到被信任。',
        effect: { studentMental: 3, insightExp: 1, cohesion: 1 },
      },
      {
        text: '组织班级质量分析会，集体研判备考薄弱点',
        result:
          '你在班会上把成绩数据摆在桌面上，和全班一起分析薄弱环节。大家没有互相指责，而是认真讨论怎么改进学习方法。',
        effect: { cohesion: 2, insightExp: 1, classGrades: 1 },
      },
      {
        text: '强化薄弱考点专项训练，增加每日实战过关',
        result:
          '你决定增加薄弱科目的练习频次，每天多安排一套专项训练。短期内同学们叫苦不迭，但效果在下次测验中显现了出来。',
        effect: { classGrades: 2, studentMental: -2, management: 1 },
      },
    ],
  },
  {
    id: 'event_13',
    topics: [],
    moodHint: 'positive',
    title: '班级文化墙',
    description: "年级要求各班级打造一面'班级文化墙'，展示班级特色。班委们兴致勃勃地来找你商量方案。",
    involvedStudents: [3, 1],
    choices: [
      {
        text: '组织全班投票定夺文化墙主题与内容方向',
        result: "你发起了全班投票，最终选出了'致我们的高三'作为主题。每个人都写了一句话贴上去，那面墙变得很有温度。",
        effect: { cohesion: 3, studentMental: 3, insightExp: 1 },
      },
      {
        text: '亲自参与方案设计，与学生共同商定板面构思',
        result: '你和班委一起讨论了设计方案，还贡献了几个创意。同学们发现老师也有艺术细胞，师生关系更近了一步。',
        effect: { cohesion: 3, insightExp: 1, studentMental: 1 },
      },
      {
        text: '授权班委会全权策划实施，锻炼自主管理能力',
        result: '苏晚晴和林墨白牵头，带几个有美术功底的同学忙了一周。最终的文化墙创意十足，年级评比拿了二等奖。',
        effect: { cohesion: 4, studentMental: 2 },
      },
      {
        text: '简要张贴励志标语，以低时间成本完成年级要求',
        result: '你让班委贴了些照片和名言了事。文化墙评比得了倒数，几个班委有点失望。也许下次该多给他们一些空间。',
        effect: { cohesion: -2, studentMental: -1 },
      },
    ],
  },
  {
    id: 'event_power_outage',
    topics: [],
    moodHint: 'neutral',
    title: '晚自习停电了',
    description:
      '晚自习上到一半，灯突然灭了。教室里先是一片安静，然后七嘴八舌的声音响起来："怎么回事？""是不是跳闸了？""老师，还上不上啊？"已经有人开始窸窸窣窣收拾书包了。',
    involvedStudents: [],
    condition: (s) => s.absoluteDay > 30,
    choices: [
      {
        text: '评估剩余时长与安全情况，安排学生提前放学',
        result:
          '你看了看表，还差半小时就到放学时间了。"行了，今天提前下吧，路上注意安全。"教室里响起一片小声的欢呼，大家收拾东西的动作飞快。',
        effect: { cohesion: 2, studentMental: 3 },
      },
      {
        text: '维持教室内安静秩序，要求在位静坐等待供电',
        result:
          '你维持了一下秩序，让大家先在座位上坐好。等了十几分钟电才来，虽然没说话，但大家的心早就野了，剩下的半节课效率很低。',
        effect: { classGrades: -1 },
      },
      {
        text: '开启手机手电照明，提高声量继续推进讲题',
        result:
          '"都把手机拿出来，手电筒打开，我们把这道题讲完。"虽然条件简陋，屏幕的光星星点点，但你还是坚持把这道题讲完了。学生们虽然嘴上抱怨，但还是认真听了。',
        effect: { classGrades: 1, studentMental: -1 },
      },
    ],
  },
  {
    id: 'event_puppy_love',
    topics: ["relationship"],
    moodHint: 'neutral',
    title: '晚自习下课后',
    description:
      '下晚自习后，你走在回家的路上，远远看到教学楼前的树影下站着两个人。走近了才发现是周子轩和沈知夏，两个人挨得很近，周子轩手里还拿着一瓶奶茶，沈知夏低着头在笑。他们也看到你了，瞬间僵住。',
    involvedStudents: [4, 5],
    condition: (s) => {
      return s.absoluteDay > 60 && s.absoluteDay < 250 && s.insight >= 3;
    },
    choices: [
      {
        text: '次日分别找两人谈话，引导正确权衡高三精力分配',
        result:
          '你分别找两个人谈了话，没有批评，只是说"高三了，什么事重要你们自己清楚，别影响学习，老师也不多说"。两个人都红着脸点了点头。后来你发现他们成绩反而都进步了。',
        effect: { trust: { 4: 8, 5: 8 }, classGrades: 1 },
      },
      {
        text: '保持常态快步走过，给学生留出自觉收敛的空间',
        result:
          '你目不斜视地走了过去，就像什么都没看到。第二天上课，两个人都躲着你的目光，但听课明显认真了很多。有些事，不点破反而更好。',
        effect: { trust: { 4: 5, 5: 5 }, cohesion: 1 },
      },
      {
        text: '及时联络双方家长协同管教，并对座位做物理调离',
        result:
          '你给双方家长打了电话，还把他们的座位调开了。两个人上课都低着头，沈知夏还哭了一次。后来他们确实没再来往了，但成绩也掉了不少，看你的眼神总是躲躲闪闪的。',
        effect: { trust: { 4: -10, 5: -10 }, classGrades: -2, studentMental: -5, cohesion: -2 },
      },
    ],
  },

  // ===== 新增课堂小事件（12 个） =====
  // requiredAction 映射说明：设计文档用 'teach'，实际代码无此 action；
  // 'teach' 语义 = 课堂教学，映射到 correct_homework（批改作业）和 observe（观察学生）两个操作池
  // effect 字段对照（设计文档 → 实际代码）：
  //   mood + fatigue → studentMental（mood 同号，fatigue 反号合并）
  //   obedience → studentObedience（作用于 involvedStudents，空数组=全班）
  //   study → classGrades
  //   trust → trustInvolved（作用于 involvedStudents）
  {
    id: 'evt_class_note_pass',
    topics: ["discipline"],
    moodHint: 'neutral',
    title: '桌下传纸条',
    description:
      '你转身写板书，余光看见两只手从桌子底下飞快地交接了一个小纸团。接的人假装弯腰捡东西，顺手把纸团塞进袖口。\n\n等你转回来，两个人都端端正正地看着黑板，眼神却有点飘。',
    requiredAction: ['correct_homework', 'observe'],
    randomTwoStudents: true,
    choices: [
      {
        text: '走近叩击桌面暂存纸条，示意课后再来处理',
        result: '你走过去伸出手。那学生磨蹭了一下，把纸团放在你掌心。你没当场打开，说"下课来找我"。两个人都老实了。',
        effect: { studentObedience: 2, trustInvolved: -1, managementExp: 1 },
      },
      {
        text: '提请其中一人起立答题，以此提醒全班集中精力',
        result: '你点了其中一个人的名字回答问题。他站起来支支吾吾，旁边的憋着笑。纸条的事没挑明，但两个人都明白了。',
        effect: { studentObedience: 1, classGrades: -1 },
      },
      {
        text: '保持板书与讲解连贯，避免因枝节打断教学进程',
        result: '你继续讲题。纸条传完了一圈，接的人低头偷笑。后面有人开始模仿，教室后排暗潮涌动。',
        effect: { studentObedience: -2, classGrades: -1 },
      },
    ],
  },
  {
    id: 'evt_class_note_wrong',
    topics: ["discipline"],
    moodHint: 'neutral',
    title: '纸条传错人',
    description:
      '一个纸团扔偏了，落在了不相干的同学桌上。那人一脸懵地捡起来展开看，真正的收件人在旁边急得使眼色。\n\n周围几个人憋着笑，肩膀一抖一抖的。',
    requiredAction: ['correct_homework', 'observe'],
    randomTwoStudents: true,
    choices: [
      {
        text: '走过去收起纸团，平稳提醒课堂专属学习',
        result: '你走过去拿走了纸条，没看内容，说了句"上课不传东西"。那几个憋笑的立刻收了声。纸条你课后再处理。',
        effect: { studentObedience: 1, studentMental: 1, managementExp: 1 },
      },
      {
        text: '提声提醒并以严肃目光注视该区域',
        result: '你咳嗽了一声，目光扫过去。笑声立刻压住了，几个人低头看课本。纸条不知道什么时候被塞回兜里了。',
        effect: { studentObedience: 1 },
      },
      {
        text: '专注于讲授主线，将非教学事项留至课后',
        result: '你没理会。笑声渐渐大了起来，真正的收件人急得脸通红。课堂纪律松了半截，好在下课铃很快就响了。',
        effect: { studentObedience: -1, studentMental: 1 },
      },
    ],
  },
  {
    id: 'evt_class_sleep_book',
    topics: ["discipline"],
    moodHint: 'neutral',
    title: '用书挡脸睡',
    description:
      '一个学生把书立起来挡在面前，从讲台看像是在看书。你走下讲台巡视，走近了才发现他眼睛闭着，呼吸很匀。\n\n书立得太整齐了——认真看书的人书不会摆那么正。',
    requiredAction: ['correct_homework', 'observe'],
    randomStudent: true,
    choices: [
      {
        text: '轻拍肩膀提醒，建议去走廊洗把脸提神',
        result: '你轻轻拍了拍他肩膀。他猛地抬头，眼睛还是花的。你说"去洗把脸"。他红着脸出去了，回来的时候确实清醒了。',
        effect: { studentObedience: 1, trustInvolved: 1, studentMental: 2, energy: -1 },
      },
      {
        text: '叫其起立听讲片刻，借体位调整驱散困意',
        result: '你点了他的名字让他站着听。他磨蹭着站起来，一脸没睡醒的样子。站着确实清醒了，但脸上不太好看。',
        effect: { studentObedience: 2, studentMental: -2 },
      },
      {
        text: '收起立置的书本，当场纠正违规听讲姿态',
        result: '你一把拿走他立着的书，说"上课睡觉还用书挡着"。全班哄笑，他脸涨得通红，一整节课都没抬头。',
        effect: { studentObedience: 1, studentMental: -2, trustInvolved: -2 },
      },
    ],
  },
  {
    id: 'evt_class_stand_self',
    topics: [],
    moodHint: 'positive',
    title: '自觉站着听课',
    description:
      '后排有个学生主动站起来了，说自己太困站着清醒。站着站着还是打瞌睡，头低下去又猛地抬起来。\n\n旁边的人想笑又不敢笑，捂着嘴。',
    requiredAction: ['correct_homework', 'observe'],
    randomStudent: true,
    choices: [
      {
        text: '认可其自律态度，准许坐回原位听讲',
        result: '你说"态度不错，但坐着也能听，课间去洗把脸"。他愣了一下，笑了，坐下了。旁边的人也收了笑。',
        effect: { trustInvolved: 2, studentMental: 2 },
      },
      {
        text: '顺应其自我提神要求，准其保持站立听课',
        result: '你点了点头没说话。他继续站着，但眼皮越来越重。站了一节课，下课时腿都在抖。',
        effect: { studentObedience: 1, studentMental: -1 },
      },
      {
        text: '严肃申明自律不仅在形式，更在实际听课实效',
        result: '你随口说了句"困就回去睡别在这装"。他脸一僵，默默坐下了。后半节课一直低着头，没再抬头看过黑板。',
        effect: { trustInvolved: -2, studentMental: -2 },
      },
    ],
  },
  {
    id: 'evt_class_interject',
    topics: ["discipline"],
    moodHint: 'neutral',
    title: '接老师下半句',
    description:
      '你刚说"这道题的解法是——"，前排一个学生接"用排除法"。接对了，全班笑；他得意地晃了晃笔。\n\n这种学生平时就爱表现，接话接得倒也不算出格。',
    requiredAction: ['correct_homework', 'observe'],
    randomStudent: true,
    choices: [
      {
        text: '顺势请他走上讲台，向全班阐述解题推导',
        result: '你说"行，你来讲"。他站起来磕磕绊绊讲了一遍，虽然不太完整但方向对了。你补充了几句，全班听得更认真了。',
        effect: { classGrades: 1, studentMental: 1, teachingExp: 1 },
      },
      {
        text: '微笑认可其思路，提醒等老师讲完再发言',
        result: '你笑了一下说"思路对了，但下次等我说完"。他嘿嘿笑着坐下了，后面安静了不少。',
        effect: { studentMental: 1, studentObedience: 1 },
      },
      {
        text: '严肃申明课堂纪律，要求听完完整讲解再举手',
        result:
          '你板着脸说"老师没讲完不要插嘴"。他缩了缩脖子，后半节课再没出过声。旁边几个人也安静了，但气氛沉了不少。',
        effect: { studentObedience: 1, studentMental: -1, trustInvolved: -1 },
      },
    ],
  },
  {
    id: 'evt_class_point_mistake',
    topics: [],
    moodHint: 'positive',
    title: '学生指出板书错字',
    description:
      '你板书写错了一个字，下面马上有人喊"老师你写错了"。声音不大不小，全班都听见了。\n\n你低头看了一眼黑板，确实是写错了。',
    requiredAction: ['correct_homework', 'observe'],
    randomStudent: true,
    choices: [
      {
        text: '顺应指正当场修改，并向该生致谢',
        result: '你笑着说"哎呀写错了，谢谢提醒"，顺手改了过来。全班笑了一下，气氛反而轻松了。那个学生也挺高兴。',
        effect: { trustInvolved: 1, studentMental: 1, teachingExp: 1 },
      },
      {
        text: '静默擦除修正，保持授课节奏平稳推进',
        result: '你没说话，擦掉改了过来。全班安静了一秒，然后继续上课。没什么波澜。',
        effect: {},
      },
      {
        text: '借机引导大家辨析正误，检查全班听讲专注度',
        result:
          '你嘴硬说了句"我这是考你们呢"。下面有人小声嘀咕，那个指出来的学生撇了撇嘴。你看了他们一眼，教室安静了。',
        effect: { trustInvolved: -1, studentMental: -1 },
      },
    ],
  },
  {
    id: 'evt_class_throat_lozenge',
    topics: ["relationship"],
    moodHint: 'positive',
    title: '学生偷偷递润喉糖',
    description:
      '你讲课讲得嗓子哑了，不停清嗓子。下课铃响，你回到讲台收拾东西，发现讲桌角上放了两颗润喉糖，人已经走了。\n\n课代表路过说了一句"老师，XX 让我给你的"。',
    requiredAction: ['correct_homework', 'observe'],
    randomStudent: true,
    choices: [
      {
        text: '收下润喉糖，课间当面向学生道谢并叮嘱注意保暖',
        result: '你课间找到那个学生说了声谢谢。他挠挠头说"看您嗓子哑了"。你叮嘱他也注意身体，他笑得眼睛弯弯的。',
        effect: { trustInvolved: 2, mental: 2, studentMental: 1 },
      },
      {
        text: '默默收下这份心意，在后续学习中多加关照',
        result: '你把润喉糖放进口袋，心里暖暖的。没专门去说谢谢，但记住了这个学生。下次多关注关注他。',
        effect: { mental: 1, studentMental: 1 },
      },
      {
        text: '嘱托课代表物归原主，言明教师按规定不便收受',
        result: '你让课代表还回去，说"谢谢但老师不用"。课代表传了话，那个学生远远看了你一眼，表情有点落寞。',
        effect: { trustInvolved: -1, studentMental: -1 },
      },
    ],
  },
  {
    id: 'evt_class_water_loud',
    topics: ["discipline"],
    moodHint: 'neutral',
    title: '上课喝水出声',
    description:
      '全班安静做题的时候，后排传来"咕嘟咕嘟"的喝水声，特别明显。那学生仰着脖子喝水，盖子拧得吱吱响。\n\n你看他一眼，他赶紧盖上盖子低下头，耳朵红了。',
    requiredAction: ['correct_homework', 'observe'],
    randomStudent: true,
    choices: [
      {
        text: '走近轻声提醒，饮水注意轻声以保障做题环境',
        result: '你走过去小声说了句"渴了就喝，别出声"。他点点头，耳朵更红了。后面喝水都是悄悄的，没再出声。',
        effect: { studentObedience: 1, trustInvolved: 1, studentMental: 1 },
      },
      {
        text: '投以警示目光，不停顿继续讲授核心要点',
        result: '你瞪了他一眼，没说话。他立刻把水瓶塞进桌洞，一节课没再动过。',
        effect: { studentObedience: 1 },
      },
      {
        text: '当面提醒维护自习静音环境，如有生理急需可去室外',
        result: '你说"要喝出去喝，别影响别人"。全班抬头看，他脸一红站起来想走，你摆摆手让他坐下。气氛有点僵。',
        effect: { studentObedience: 1, studentMental: -2, trustInvolved: -1 },
      },
    ],
  },
  {
    id: 'evt_class_borrow_chain',
    topics: [],
    moodHint: 'neutral',
    title: '借文具连锁反应',
    description:
      '有人拍前面人的肩膀，递个眼神，用手比一比。前面的人从笔袋里摸出东西传过去，传着传着就传到了教室另一头。\n\n看起来每个人都在"帮忙"，其实半节课没听，链条上四五个人都分了神。',
    requiredAction: ['correct_homework', 'observe'],
    randomTwoStudents: true,
    choices: [
      {
        text: '暂停讲课注视传递，提醒课前务必备齐所需文具',
        result: '你停下不讲，看着他们传完。教室安静了，所有人都知道你在看。你说"文具课前备齐"，没人吭声。',
        effect: { studentObedience: 2, classGrades: 1, managementExp: 1 },
      },
      {
        text: '提问文具交接末端的学生，借机唤回全员注意力',
        result: '你点了链条最末端的人回答问题。他站起来一脸茫然，旁边的人偷偷比手势。你叹了口气让他坐下。',
        effect: { studentObedience: 1, classGrades: -1 },
      },
      {
        text: '专注课程核心进度，不因传物小动作分散大局精力',
        result: '你继续讲题。传文具的链条又持续了一会儿，好在下课铃快响了。但那几个人这节课等于没听。',
        effect: { studentObedience: -1, classGrades: -2 },
      },
    ],
  },
  {
    id: 'evt_class_pen_drop_space',
    topics: [],
    moodHint: 'neutral',
    title: '捡笔走神',
    description:
      '"啪嗒"一声，一支笔掉地上。那学生弯腰去捡，捡起来顺便看看桌洞里有什么，再顺便系个鞋带。\n\n磨磨蹭蹭半分钟才坐好，你这道题已经讲完了。',
    requiredAction: ['correct_homework', 'observe'],
    randomStudent: true,
    choices: [
      {
        text: '稍作停顿待其坐正，重新梳理关键解题步骤',
        result: '你等他坐好了，把刚讲的关键步骤又说了一遍。他有点不好意思，拿出笔记了下来。费了点时间但没白讲。',
        effect: { classGrades: 1, energy: -1, teachingExp: 1 },
      },
      {
        text: '继续推进后续题目，建议他课后借阅同桌笔记',
        result: '你没停，继续往下讲。他翻了翻同桌的笔记，但看没看懂不好说。后面做题的时候他确实卡了一下。',
        effect: { classGrades: -1 },
      },
      {
        text: '点名督促迅速就位，强调课堂分秒必争',
        result: '你说"捡个笔要半天，干什么呢"。他脸一红低下头，后面倒是坐得端正了，但情绪明显不对。',
        effect: { studentObedience: 1, studentMental: -1, trustInvolved: -1 },
      },
    ],
  },
  {
    id: 'evt_class_doodle',
    topics: [],
    moodHint: 'neutral',
    title: '草稿纸乱涂画',
    description:
      '你走下讲台巡视，一个学生的草稿纸上写满了东西——名字、歌词、涂鸦，还有反复写的一个字。看起来在做题，其实手没停过笔但没在算。\n\n他发现你站在旁边，赶紧把草稿纸翻到"正经"的一页。',
    requiredAction: ['correct_homework', 'observe'],
    randomStudent: true,
    choices: [
      {
        text: '走到桌旁轻声叮嘱，规范使用草稿纸以保持运算连贯',
        result: '你小声说了句"草稿纸也好好用，思路别断"。他点点头，把那页翻过去了。后面做题确实认真了些。',
        effect: { classGrades: 1, trustInvolved: 1, studentObedience: 1 },
      },
      {
        text: '叩击桌面提示注意力回归，随后继续巡视',
        result: '你敲了敲他的桌子，没说话。他缩了缩脖子，把涂鸦那页盖住了。你走开后他又偷偷看了一眼。',
        effect: { studentObedience: 1 },
      },
      {
        text: '举起草稿纸作正反面规范展示，强调规范计算习惯',
        result: '你拿起草稿纸举了一下说"看看，上课画这个"。全班哄笑，他脸通红，一整节课都趴着没抬头。',
        effect: { studentObedience: 1, studentMental: -2, trustInvolved: -2 },
      },
    ],
  },
  {
    id: 'evt_class_deskmate_cover',
    topics: ["discipline","relationship"],
    moodHint: 'neutral',
    title: '同桌打掩护',
    description:
      '一个学生趴着快睡着了，同桌用胳膊肘碰他，碰完立刻坐端正，假装什么都没发生。配合特别默契，一看就是惯犯。\n\n等你走过去，两个人都睁大眼睛看着你，眼神太"正常"了反而不正常。',
    requiredAction: ['correct_homework', 'observe'],
    randomTwoStudents: true,
    choices: [
      {
        text: '提醒趴卧的学生坐正，同时劝勉同桌应当督促进步',
        result:
          '你敲了敲趴着的那个的桌子，对同桌说"别老帮他打掩护"。两人都愣了一下，一个坐直了一个低下头。分寸拿捏得刚好。',
        effect: { studentObedience: 1, trustInvolved: 1, managementExp: 1 },
      },
      {
        text: '两人一并提醒，强调互帮互助应当重在共同专注',
        result: '你把两人都点了名。一个说"我没睡"，一个说"我也没帮他"。你看了他们一眼，两人都不说话了。',
        effect: { studentObedience: 1, studentMental: -1 },
      },
      {
        text: '暂不干预小动作，把关注点放在课堂整体推进上',
        result:
          '你看了他们一眼没说话。等你走过去后，同桌又碰了趴着的那个人。配合越来越默契，你回头的时候两人又坐得端端正正。',
        effect: { studentObedience: -2, classGrades: -1 },
      },
    ],
  }
,

{
  id: 'event_16',
  topics: ['成绩焦虑', '对答案'],
  moodHint: 'negative',
  title: '算分',
  description: '—— 教室 · 小测后 ——\n课间你路过，赵一鸣正拿红笔在小测卷边上一行行加减，算到第三遍。旁边有人问"几分"，他手一抖，笔尖戳破了纸。"没……还没算完。"',
  requiredAction: ['talk_student'],
  involvedStudents: [6],
  choices: [
    { text: '坐到他身旁，陪他把试卷翻回正面分析错题', result: '他算分的手停了。你说不急，他嗯了一声，开始看错题而不是算排名。', effect: { studentMental: +3, insightExp: +1 } },
    { text: '等他算完，顺带询问他对试题难度的整体感受', result: '他报了个分数，没抬头。情绪没崩也没好，就是惯性往前算。', effect: { studentMental: 0, classGrades: +1 } },
    { text: '提醒他把重心从分数核算转至错题根因剖析', result: '他点点头，把卷子收进抽屉。但晚自习你没看见他翻开过。', effect: { studentMental: -2, classGrades: -1 } }
  ]
},

{
  id: 'event_17',
  topics: ['手机', '电子设备', '副业'],
  moodHint: 'negative',
  title: '屏幕微光',
  description: '—— 教室 · 晚自习 ——\n你从后窗看进去，周子轩桌上摞着两本书挡着，手机屏的微光从书缝里漏出来。走近了才发现不是在查题——他在改一段代码。',
  requiredAction: ['correct_homework'],
  involvedStudents: [4],
  choices: [
    { text: '走近先了解其在钻研的内容，再依规暂收手机', result: '他顿了一下，含糊说"一个东西"。你说自习时间归自习，他没顶嘴，把手机递了过来。', effect: { studentObedience: +2, insightExp: +2 } },
    { text: '叩击桌面提醒收纳设备，给学生留出自控机会', result: '他缩了缩脖子把手机塞兜里。后半节老实了，但你知道没断根。', effect: { studentObedience: +1, studentMental: 0 } },
    { text: '依规暂收设备并重申纪律，明确晚自习专属备考功能', result: '他脸一沉，没说话。手机上交了，但接下来一周他交作业都带着股气。', effect: { studentObedience: +3, cohesion: -2, studentMental: -2 } }
  ]
},

{
  id: 'event_18',
  topics: ['同学矛盾', '小团体', '冷暴力'],
  moodHint: 'negative',
  title: '空着的座位',
  description: '—— 教室 · 课间 ——\n你注意到何梦瑶旁边的位置空了——原本坐那的女生这几天总往后面挪。何梦瑶低头写作业，像没察觉。走廊上几个女生捂着嘴笑，声音压得很低。',
  requiredAction: ['observe', 'talk_student'],
  involvedStudents: [11],
  choices: [
    { text: '借常规轮转契机微调座次，自然优化周边人员组合', result: '你没点破，把那几个女生拆到不同排。何梦瑶没抬头，但第二天她没再把椅子往墙边挪。', effect: { cohesion: +3, studentMental: +2 } },
    { text: '私下找涉及的几位同学沟通，强调同学间包容相处', result: '她们当面应得乖巧。散了之后何梦瑶那边安静了两天，又恢复原样。', effect: { cohesion: +1, studentMental: 0 } },
    { text: '当场提醒维护班级团结氛围，强调杜绝排他性行为', result: '教室瞬间安静。那几个女生脸涨红，何梦瑶反倒把头埋得更低。', effect: { cohesion: -3, studentMental: -3 } }
  ]
},

{
  id: 'event_19',
  topics: ['家庭', '家长来电', '期望'],
  moodHint: 'neutral',
  title: '一通电话',
  description: '—— 办公室 · 午间 ——\n陈浩然他爸打来电话，不是投诉，是问。"老师，浩然最近……还行吧？他回家不太说话。"电话那头顿了顿，"我怕我多问一句他又烦。"',
  requiredAction: ['talk_student'],
  involvedStudents: [2],
  choices: [
    { text: '客观反馈在校状态，建议家长多关注情绪少追问分数', result: '电话那头松了口气。当晚你找陈浩然随口聊两句球赛，他难得多说了几句。', effect: { cohesion: +2, insightExp: +2 } },
    { text: '简要回复目前整体平稳，宽慰家长无需过度焦虑', result: '他爸应了声"谢谢老师"挂了。陈浩然第二天没任何变化。', effect: { insightExp: 0, studentMental: 0 } },
    { text: '课后转告父亲的关切之情，鼓励他多与家人沟通', result: '他愣了一下，没接话。当天训练他一个人练到最晚，谁喊都不走。', effect: { studentMental: -2, cohesion: -1 } }
  ]
},

{
  id: 'event_20',
  topics: ['兴趣与学业', '梦想', '抉择'],
  moodHint: 'neutral',
  title: '抽屉里的稿子',
  description: '—— 教室 · 自习收作业 ——\n收作业时一张纸从沈知夏抽屉滑出来，是篇没写完的小说，边角卷了。她伸手要捡，又缩回去。你扫了一眼开头，文笔是真的好。"数理"那栏的作业本却还空着。',
  requiredAction: ['talk_student'],
  involvedStudents: [5],
  choices: [
    { text: '将手稿交还，就事论事确认数理作业的提交节点', result: '她红着脸说"明天"。第二天不仅交了，还在作业末尾夹了张纸条，写着"谢谢老师没念出来"。', effect: { studentMental: +3, classGrades: +1, insightExp: +2 } },
    { text: '递还文稿，适度提醒平衡好个人兴趣与学科任务', result: '她点点头收好。作业交了，但小说还是照写不误，只是藏得更深。', effect: { classGrades: +1, studentMental: 0 } },
    { text: '协助暂时封存文稿，建议备考阶段全力聚焦统考', result: '她没争，把作业本交了。之后一周她上课照常，可你看她眼神是空的。', effect: { studentMental: -4, classGrades: +1, cohesion: -1 } }
  ]
},

{
  id: 'event_21',
  topics: ['身体不适', '体育课', '冲动'],
  moodHint: 'negative',
  title: '着地那一下',
  description: '—— 操场 · 体育课 ——\n体育老师喊你别走。孙浩宇跳箱逞能，没助跑直接上，着地那一下脚踝一歪，整个人栽在垫子外。他撑着坐起来，龇牙还嘴硬"没事没事"，脸已经白了。',
  requiredAction: ['observe', 'talk_student'],
  involvedStudents: [12],
  choices: [
    { text: '立即护送至校医务室处置，提醒运动务必注重规程', result: '他瘸着腿被你架走，嘴上还在贫。第二天上课他脚踝绑着绷带，安分了不少。', effect: { studentMental: +1, studentObedience: +2 } },
    { text: '委托体育专业老师对症处理，自己返回班级照看教学', result: '体育老师给他冰敷了一下。他下午一瘸一拐还来上课，嘴硬说"小伤"。', effect: { studentMental: 0, studentObedience: +1 } },
    { text: '严肃告诫必须加强安全意识，避免非战斗性减员', result: '他不吭声了，低头揉脚踝。之后几天体育课他都站边上，不再碰器械。', effect: { studentMental: -3, cohesion: -1 } }
  ]
},

{
  id: 'event_22',
  topics: ['课堂', '质疑', '思辨'],
  moodHint: 'neutral',
  title: '黑板上那道题',
  description: '—— 教室 · 数学课 ——\n你刚写完板书，周子轩举手："老师这步有问题。"全班抬头。他站起来，三两句把你的推导挑了个缝——挑得还真在点子上。底下有人开始翻书对。',
  requiredAction: ['observe', 'talk_student'],
  involvedStudents: [4],
  choices: [
    { text: '坦然接纳指正，请他上台演示补充步骤', result: '他上去改完，回座时难得没毒舌。班里那股劲儿被带起来了，后半节课提问的人多了。', effect: { classGrades: +3, cohesion: +2, insightExp: +1 } },
    { text: '肯定其敏锐思考，按教案主线推进，将该点转入课后讨论', result: '他撇撇嘴坐下，没再反驳。讨论留到下节，劲散了一半。', effect: { classGrades: +1, insightExp: 0 } },
    { text: '维持当前黑板框架，示意其课后携带推导来办公室探讨', result: '他当堂没再说话，下课也没来。第二天他的作业开头写着"此题有误"，给你留了张纸条。', effect: { classGrades: -1, cohesion: -2 } }
  ]
},

{
  id: 'event_23',
  topics: ['自习纪律', '班级管理', '默契'],
  moodHint: 'negative',
  title: '自习那点动静',
  description: '—— 教室 · 晚自习 ——\n你站后门听了十分钟。自习纪律这周肉眼可见地松——不是谁带头闹，是大家默契地压低了声音各聊各的。值日的苏晚晴敲了两回桌子，没人真当回事。她回到座位，把值日牌转了个面。',
  requiredAction: ['class_meeting'],
  involvedStudents: [3],
  choices: [
    { text: '沉静立于讲台前侧，以目光巡视促成纪律自然归位', result: '你一出现，声音自己收了。苏晚晴抬头看了你一眼，把值日牌又转了回来。', effect: { studentObedience: +3, cohesion: +1, management: +2 } },
    { text: '找苏晚晴沟通交流，探讨优化班级值日管控制度', result: '她想了想说"我再试试"。纪律稳了两天，第三天又滑回去。', effect: { management: +1, studentMental: 0 } },
    { text: '推门入室严正喝止，迅速整肃晚自习自修秩序', result: '教室瞬间鸦雀无声。苏晚晴低下了头，值日牌再没拿起来过。', effect: { studentObedience: +4, cohesion: -3, studentMental: -2 } }
  ]
},


{
  id: 'event_24',
  topics: ['宿舍生活', '想家', '住校适应'],
  moodHint: 'negative',
  title: '熄灯后的五楼',
  description: '—— 女生宿舍 · 熄灯查寝 ——\n熄灯查寝，只有刘诗雨的床沿还亮着边。她坐在黑暗里，手机扣在腿上，见你来一缩。"老师，我马上睡。"枕头上一片洇湿的深色。',
  requiredAction: ['observe', 'talk_student'],
  involvedStudents: [9],
  choices: [
    { text: '暂允其通完家话平复心情，陪伴片刻后再督促就寝', result: '你点头。她蜷在楼道角打了三分钟，声音越压越低，最后是"妈，我去睡了"。回来说了声晚安。第二天眼睛有点肿，但能笑了。', effect: { studentMental: +3, insightExp: +2, studentObedience: -1 } },
    { text: '按查寝规程督促熄屏安歇，嘱托舍长夜间多加留意', result: '她乖乖收起手机躺下。寝室长后来跟你说，她翻了很久的身。上课没出错，只是目光偶尔停在窗户上。', effect: { studentObedience: +1, studentMental: -1 } },
    { text: '依寄宿守则收缴违规通讯工具，强调集体生活的独立性', result: '她不哭也不闹，把手机递过来，人站着没动。那晚她一句话没说。同寝的人说，她对着墙坐到很晚。', effect: { studentObedience: +2, studentMental: -3, cohesion: -1 } }
  ]
},

{
  id: 'event_25',
  topics: ['作业', '参考答案', '学习真实性'],
  moodHint: 'neutral',
  title: '完美的作业',
  description: '—— 办公室 · 批改作业 ——\n王博文的作业批起来最舒服：字迹工整，步骤齐全。可多翻几页，他好几道题的过程和你刚收进柜子的参考答案一字不差。连错别字都照抄了。',
  requiredAction: ['correct_homework', 'talk_student'],
  involvedStudents: [8],
  choices: [
    { text: '课后面谈退还作业，现场抽取一道类似题型请其独立解析', result: '他站在办公桌边做了十分钟，错两处。你圈出来，说这才是真的。他盯着红圈看了会儿，说"老师，我下次自己试试"。', effect: { insightExp: +3, classGrades: +1, cohesion: +1 } },
    { text: '卷面批注鼓励自主思考，暂不作过度追究', result: '下次作业依旧工整，答案的错字不再抄了，可难题空着。你不知道这算不算进步。', effect: { insightExp: +1, studentMental: -1 } },
    { text: '班级公开提醒学术诚信，严肃强调杜绝照抄参考解析', result: '班里静了一瞬，他头埋得快贴到胸口。从那以后作业开始迟交，有时干脆不交。你不知道他卡在哪了。', effect: { studentObedience: +1, studentMental: -3, cohesion: -1 } }
  ]
},

{
  id: 'event_26',
  topics: ['早恋苗头', '青春期情感'],
  moodHint: 'neutral',
  title: '车棚放学',
  description: '—— 车棚 · 放学 ——\n你下楼，看见苏晚晴在车棚边和隔壁班一个男生说话，中间隔着两辆自行车。她抱着卷子，说着什么，忽然笑了一下，又很快收住。男生走了，她又站了两秒才开锁。',
  requiredAction: ['observe'],
  involvedStudents: [3],
  choices: [
    { text: '视若寻常正常走过，次日按既定日程对接班务', result: '第二天你顺口问隔壁班值周的事，她答得自然。卷子照时送到。这页纸轻轻翻了过去。', effect: { studentMental: +2, insightExp: +2 } },
    { text: '随口询问人际交往情况，侧面了解社交动态', result: '她抱卷子的手紧了紧，"借过资料而已"。你没再追问。后来她绕开了隔壁班走廊，自习却多走了几次神。', effect: { insightExp: +1, studentMental: -1 } },
    { text: '当场借机提醒交往边界，强调冲刺阶段精力聚焦', result: '她低头听完，"老师，我知道了"。之后一周班务滴水不漏，只是笑没了。那个男生路过你们班窗口两次，都被你请走了。', effect: { studentObedience: +2, studentMental: -3, cohesion: -1 } }
  ]
},

{
  id: 'event_27',
  topics: ['情绪波动', '完美主义', '考试焦虑'],
  moodHint: 'negative',
  title: '橡皮擦破的洞',
  description: '—— 教室 · 随堂测 ——\n林墨白的笔停在选择题第三道。她把原答案擦掉重写，又擦，纸面越擦越薄，终于"刺啦"破了个洞。她盯着那个洞，五分钟没再落笔。',
  requiredAction: ['observe', 'talk_student'],
  involvedStudents: [1],
  choices: [
    { text: '走上前轻掩破损处，温和指引先跳过该题攻克后续', result: '她抬头看你，眼圈红着但没有泪，点头。后半张卷子开始动笔。下课她主动过来，"老师，那道题，我回头补上"。声音轻，但稳。', effect: { studentMental: +3, insightExp: +2 } },
    { text: '递上一张崭新答题卡，方便其重整书写卷面', result: '她接过去，"谢谢老师"。前半张重写，字迹稳。后半张没交，说今晚补。问题没解决，只是往后挪了挪。', effect: { studentMental: +1, insightExp: +1 } },
    { text: '依规按时收缴考卷，提醒考场时间管理要果断取舍', result: '她交了卷，那道题空着。第二天作业依旧完美，桌上多三张新练习卷。你想说点什么，没找到开口的位置。', effect: { studentMental: -2, classGrades: +1 } }
  ]
},

{
  id: 'event_28',
  topics: ['集体照', '班级事务', '归属感'],
  moodHint: 'neutral',
  title: '少一个人的合影',
  description: '—— 操场 · 拍集体照 ——\n学校拍报名用的班级合影。摄影师架好架子，何梦瑶站在队伍最边上，镜头一举，她往后退了一步。摄影师停了两次，全班都在等，有人小声嘀咕。',
  requiredAction: ['observe', 'talk_student'],
  involvedStudents: [11],
  choices: [
    { text: '让全班就地稍事休息，私下与她沟通拍照意愿', result: '你说不拍也行，单独补一张也行。她看了两眼架子，"我拍吧"。照片里她站在后排，笑得淡，但人在里面。', effect: { cohesion: +3, studentMental: +2, insightExp: +1 } },
    { text: '协调大家迅速按位排齐，提倡顾全集体进度抓紧成片', result: '她进了画面，眼睛没看镜头。照片洗出来，全班都在笑，只有她像隔着什么。发照片时，她把自己那张压进了包底。', effect: { cohesion: +1, studentMental: -2 } },
    { text: '催促进度保持队列整齐，强调集体协作的时间观念', result: '她归队拍了。此后班级活动她都自己往后退，也没人喊她。照片洗出来，只有她那一张，表情是空的。', effect: { cohesion: -2, studentMental: -3 } }
  ]
},

{
  id: 'event_29',
  topics: ['学习方法', '错题本', '无效努力'],
  moodHint: 'neutral',
  title: '三本错题本',
  description: '—— 教室 · 课间 ——\n赵一鸣桌上摞着三本厚厚的错题本，错题全抄，有的用双色笔。可这周小测，四道题和本子上的原题一模一样。你翻本子，那几页页角还是新的，没有复习痕迹。',
  requiredAction: ['correct_homework', 'talk_student'],
  involvedStudents: [6],
  choices: [
    { text: '坐到他身旁抽取一道错题，请他讲授解法以检验吸收率', result: '他讲到一半卡住，说不下去。你说，讲得出来才是真的会。从那以后本子薄了，开始盖住答案重做。这周小测，那四道题他对了一道。', effect: { classGrades: +2, studentMental: +2, insightExp: +1 } },
    { text: '传授结构化错题整理方法论，鼓励其自主摸索调适', result: '他把方法如获至宝抄进错题本。你发现，他连方法本身也抄了。努力还是努力，方向还是不清。', effect: { insightExp: +1, studentMental: -1 } },
    { text: '严肃提示学习要看实际转化，不能只停留在笔记形式上', result: '他捏着本子愣住，耳朵通红。那天晚自习他的台灯熄得最早，本子合着。班长说，他当晚一个字没写。', effect: { studentMental: -3, classGrades: -1 } }
  ]
},

{
  id: 'event_30',
  topics: ['科任教师', '课堂冲突', '师生关系'],
  moodHint: 'negative',
  title: '被请出教室',
  description: '—— 办公室走廊 · 第二节课 ——\n语文老师把张昊天推进办公室，"你来教他"。他站在门口低头不进来。门里留着语文老师的声音，"你问他，学这个有什么用"。他抿着嘴不吭声。',
  requiredAction: ['talk_student'],
  involvedStudents: [10],
  choices: [
    { text: '先让他洗脸冷静情绪，再心平气和了解课堂原委', result: '他半天说，"我就说了句有什么用"。你说有没有用可以谈，语气不行。他沉默一会儿，"行"。你带他回去道歉，他没说话，鞠了个躬。语文老师摆手让他回座位。', effect: { studentMental: +2, cohesion: +1, insightExp: +2 } },
    { text: '督促先向科任教师行礼致歉，待事态降温后再析理', result: '他盯了你两秒，走过去，声音很低，"老师，我错了"。语文老师脸色缓下来。可回教室后，他把语文作业压到最底下。事压住了，没解开。', effect: { studentObedience: +2, studentMental: -1 } },
    { text: '支持科任教师权威，要求立刻端正态度公开认错', result: '他抬眼看你，眼神比话冷。"行。"说完转身就走。语文老师回头说自己也在气头上。你这才发现，刚才是你们俩在一起对付一个学生。', effect: { studentObedience: +1, studentMental: -3, cohesion: -2 } }
  ]
}
];

// 早读看班专属事件池（observe 操作后 20% 概率 roll，先于常规事件判定）
export const earlyReadEvents = [
  {
    id: 'evt_early_late_copy',
    topics: ["homework","discipline"],
    moodHint: 'negative',
    title: '早读抄作业',
    timeSlot: 'early_read',
    description:
      '早读铃响后五分钟才陆续有人拿出课本。前排几个女生头凑在一起，笔飞快地动，桌上摊着两本练习册——一本抄一本。\n\n你走过去，其中一个赶紧把另一本塞进抽屉，假装在背单词，嘴皮子动得飞快却没出声。',
    randomTwoStudents: true,
    condition: (s) => s.weekIndex >= 3,
    choices: [
      {
        text: '暂收用于补抄的练习册，课下明确早读专注朗读的规矩',
        result:
          '你拿走了那本练习册，说"下课来找我"。两人对视一眼，脸红红的。下课后你跟她们谈了谈，她们答应以后早读好好读。',
        effect: { studentObedience: 2, trustInvolved: -1, managementExp: 1, energy: -1 },
      },
      {
        text: '叩击桌面提示迅速转入早读，不做过多枝节追究',
        result: '你敲了敲桌子，说"早读呢"。她们赶紧收起练习册，翻开课本。但抄作业的事没解决，明天大概还会这样。',
        effect: { studentObedience: 1, classGrades: -1 },
      },
      {
        text: '专注于早读整体巡堂，将个别作业问题留待课代表清查',
        result: '你没管。第二天早读，抄作业的人又多了几个。她们知道你不管，越来越明目张胆。',
        effect: { studentObedience: -2, classGrades: -1 },
      },
    ],
  },
  {
    id: 'evt_early_dark_morning',
    topics: [],
    moodHint: 'neutral',
    title: '冬早天黑',
    timeSlot: 'early_read',
    description:
      '早读时教室灯火通明，窗外一片漆黑。有人打着哈欠进教室，校服领子竖起来，走读生的头发上带着一层霜。\n\n有个学生进门搓着手说"老师早"，声音还哑着，显然没睡醒。',
    randomStudent: true,
    condition: (s) => s.weekIndex >= 13 && s.weekIndex <= 22,
    choices: [
      {
        text: '组织全体起立站读十分钟，通过肢体活动唤醒精力',
        result: '你说"全体起立，站着读十分钟"。教室里一阵桌椅响，站着读确实声音大了不少。十分钟后坐下，眼神清醒了些。',
        effect: { studentMental: 2, studentObedience: 1, energy: -1 },
      },
      {
        text: '提示放开嗓门放声朗读，用声浪驱散倦意',
        result: '你说"声音大点，还没睡醒呢"。读书声大了一些，但稀稀拉拉的。有人嘴皮子动不出声，有人偷偷打哈欠。',
        effect: { studentObedience: 1, studentMental: -1 },
      },
      {
        text: '不作严苛点名核查，保障寒冬晨读平稳开场',
        result: '你没管迟到和状态。教室里稀稀拉拉，读书声越来越小。有人趴着又睡着了。',
        effect: { studentObedience: -1, classGrades: -1 },
      },
    ],
  },
  {
    id: 'evt_early_read_quiet',
    topics: [],
    moodHint: 'neutral',
    title: '早读没声音',
    timeSlot: 'early_read',
    description:
      '早读课，教室里安安静静的。一半人嘴皮子动不出声，一半人干脆发呆。你站在前面看了一圈，没几个真在读的。\n\n值日班长喊了声"开始早读"，应者寥寥。',
    involvedStudents: [],
    condition: (s) => s.weekIndex >= 2 && s.weekIndex <= 6,
    choices: [
      {
        text: '走上讲台亲自带读十分钟，示范带起全班朗读声势',
        result:
          '你站到讲台上说"跟我读"。你读一句底下跟一句，声音渐渐大了起来。十分钟后你停下来，读书声自己延续下去了。',
        effect: { classGrades: 1, studentMental: 1, studentObedience: 1, energy: -1 },
      },
      {
        text: '选派朗读骨干分段领读，带动各组跟进参与',
        result: '你点了几个声音大的领读。他们站起来领着读，声音确实大了，但其他人还是嘴皮子动不出声。',
        effect: { studentObedience: 1, studentMental: -1 },
      },
      {
        text: '给学生自主诵读留出空间，按各自节奏自习记忆',
        result: '你站在前面看了一会儿，没管。教室里始终安静，有人偷偷看你，见你没反应就继续发呆。',
        effect: { classGrades: -1, studentObedience: -1 },
      },
    ],
  },
];

// 晚自习看班专属事件池（observe 操作后 20% 概率 roll，先于常规事件判定）
export const eveningStudyEvents = [
  {
    id: 'evt_evening_phone',
    topics: ["discipline"],
    moodHint: 'negative',
    title: '晚自习玩手机',
    timeSlot: 'evening_study',
    description:
      '晚自习安静得很，你从后门玻璃看进去，倒数第二排有个学生低着头，桌子底下泛着一块亮光。\n\n他同桌用胳膊肘碰了他一下，他手一抖把亮光捂住，身子坐直了，但耳朵尖红了。',
    randomStudent: true,
    condition: (s) => s.weekIndex >= 4,
    choices: [
      {
        text: '后门切入叩桌暂收手机，要求课后到办公室报到',
        result: '你从后门进去，走到他旁边敲了敲桌面。他手机还攥在手里，你伸出手。他磨蹭着交了上来，说"下课来找我"。',
        effect: { studentObedience: 2, trustInvolved: -1, managementExp: 1, daysSinceDiscipline: 0 },
      },
      {
        text: '保持站姿注视该座，给其自主收敛的窗口期',
        result: '你站在后门没进去。他发现你在看，赶紧把手机塞进桌洞，坐直了。这次收了，但你走后会不会再拿出来不好说。',
        effect: { studentObedience: 1, classGrades: -1 },
      },
      {
        text: '优先维持巡视整体威慑，不打乱整体自习进程',
        result: '你没管。那块亮光过一会儿又亮了，他大概觉得你没看见。晚自习玩手机的事可能会传开。',
        effect: { studentObedience: -2, classGrades: -1 },
      },
    ],
  },
  {
    id: 'evt_evening_snack',
    topics: [],
    moodHint: 'neutral',
    title: '晚自习偷吃',
    timeSlot: 'evening_study',
    description:
      '晚自习第二节课，从后排传来塑料袋窸窸窣窣的声音。你走过去，一个学生嘴边还沾着饼干渣，桌洞里露出半包饼干。\n\n他赶紧咽下去，一本正经地翻开书，但书拿反了。',
    randomStudent: true,
    condition: (s) => s.weekIndex >= 3,
    choices: [
      {
        text: '走近轻声提示尽快咽下收好，重申下不为例',
        result: '你弯下腰小声说"吃完这口收起来，下不为例"。他愣了一下，赶紧点头，把饼干塞进桌洞。给了台阶，他领了情。',
        effect: { studentMental: 1, studentObedience: 1, trustInvolved: 1 },
      },
      {
        text: '收取零食并令其移步后排食用，以整肃室内秩序',
        result: '你拿走了饼干让他站后面吃。他嚼着饼干站在教室后面，一脸不自在。纪律是立了，但有点小题大做。',
        effect: { studentObedience: 1, studentMental: -1 },
      },
      {
        text: '当场点明违规进食行为，强调晚自习专注氛围',
        result: '你说"XX，晚自习偷吃东西"。全班回头看，他嘴边还沾着渣。他脸涨得通红，一整晚都没抬头。',
        effect: { studentObedience: 1, studentMental: -2, trustInvolved: -2 },
      },
    ],
  },
  {
    id: 'evt_evening_question',
    topics: ["grades"],
    moodHint: 'positive',
    title: '晚自习堵着问问题',
    timeSlot: 'evening_study',
    description:
      '你刚坐下改作业，就有学生抱着卷子过来，后面还跟着两个。从一道大题问到小题，问着问着有人红了眼眶，说"这题我怎么都想不明白"。\n\n办公室里三个学生围着你，外头走廊还有人探头。',
    randomStudent: true,
    condition: (s) => [7, 8, 15, 16, 23, 24, 31, 32].includes(s.weekIndex),
    choices: [
      {
        text: '指导学生排队逐一梳理题型脉络，攻坚到底',
        result: '你让他们排好队，一个一个讲。讲完第三个已经快下课了，你嗓子都哑了，但他们出去的时候脸上都轻松了不少。',
        effect: { classGrades: 2, trustInvolved: 2, energy: -2, teachingExp: 1 },
      },
      {
        text: '提炼核心关键要点速解，余下共性问题并入次日课堂',
        result:
          '你挑重点讲了几道，说"剩下的明天课上统一说"。他们有点失望但还是走了。明天记得讲，不然他们会觉得你敷衍。',
        effect: { classGrades: 1, energy: -1 },
      },
      {
        text: '建议先独立钻研自修，把问题归纳后于答疑课集中解决',
        result: '你说"晚自习别出来，回教室自己想"。他们悻悻地走了。那个红了眼眶的回头看了一眼，你假装没看见。',
        effect: { classGrades: -1, studentMental: -1, trustInvolved: -1 },
      },
    ],
  },
];

// 负面事件：长期不管纪律时触发
export const negativeEvents = [
  {
    id: 'neg_skip_class',
    topics: ["discipline"],
    moodHint: 'negative',
    title: '有人逃课了',
    description:
      '下午第一节课，你发现陈浩然和张昊天的座位空着。问了同桌才知道，他们俩中午翻围墙出去上网了，到现在还没回来。',
    involvedStudents: [2, 10],
    choices: [
      {
        text: '办公室单独谈话严肃教育，责令补写深刻检讨',
        result:
          '你没有声张，把两人叫到办公室谈了很久。张昊天一开始还嘴硬，后来也低下头承认了错误。你让他们写了检讨，保证下不为例。',
        effect: { cohesion: -1, trust: { 2: 5, 10: 3 } },
      },
      {
        text: '让其在后排站立听课一节，以儆效尤并促其清醒',
        result:
          '你让两人在教室后面站了一节课。他们站是站了，但脸上满是不在乎的神情，其他同学也窃窃私语觉得老师管得太轻。',
        effect: { cohesion: -2 },
      },
      {
        text: '严格依照校规启动处分流程，并通知家长到校共管',
        result:
          '你把两人从网吧揪了回来，当着全班的面严厉批评，并且通知了家长。陈浩然低着头不敢说话，张昊天却一脸不服气的样子。',
        effect: { cohesion: -3, classGrades: -1, studentMental: -2 },
      },
    ],
  },
  {
    id: 'neg_fight',
    topics: ["discipline","relationship"],
    moodHint: 'negative',
    title: '班级打架',
    description: '课间有人跑来叫你，说张昊天和周子轩打起来了。你赶到教室时，两人正扭作一团，桌子都歪了。',
    involvedStudents: [10, 4],
    choices: [
      {
        text: '分别隔离谈话，详实查证冲突诱因并化解矛盾',
        result:
          '你把两人分开谈话，终于搞清楚——周子轩笑张昊天是"四肢发达头脑简单"，张昊天急了就动手。你让他们互相道歉，两人不情不愿地和好了。',
        effect: { cohesion: -1, insightExp: 2, trust: { 4: 3, 10: 3 } },
      },
      {
        text: '责任双方一律在办公室反思反省，压制冲动势头',
        result: '你把两人拉开，罚他们在办公室站了一下午。问原因谁都不肯说。你觉得自己像个判官，但清官难断家务事。',
        effect: { cohesion: -4, studentMental: -2 },
      },
      {
        text: '立即联系双方监护人到校，当面协商处置善后',
        result:
          '你通知了双方家长。张昊天爸爸来了就给了他一巴掌，周子轩妈妈则护着自己孩子。办公室里乱成一锅粥，你夹在中间头疼不已。',
        effect: { cohesion: -5, studentMental: -3, mental: -15 },
      },
    ],
  },
  {
    id: 'neg_homework',
    topics: ["homework"],
    moodHint: 'negative',
    title: '作业大面积不交',
    description: '课代表抱来作业，你数了数——居然有十几个人没交。问原因，有的说不会做，有的说忘了，有的干脆不说话。',
    requiredAction: ['correct_homework'],
    involvedStudents: [],
    choices: [
      {
        text: '调研各科总负荷与症结，合理微调本学科作业梯度',
        result:
          '你调查了一下，发现最近各科作业都堆在一起，学生确实做不完。你和其他老师沟通后调整了作业量，没交的同学补交就算了。',
        effect: { cohesion: 3, studentMental: 3, classGrades: -1 },
      },
      {
        text: '责成缺交人员限期抄写巩固，并通报家长督促完成',
        result:
          '你勃然大怒，让没交的人罚抄十遍，并且通知家长。教室里哀鸿遍野。那天晚上你接了七八个家长的电话，解释到嗓子哑。',
        effect: { cohesion: -5, classGrades: 1, mental: -20, energy: -10 },
      },
      {
        text: '本次予以弹性补交宽限，着重申明下阶段作业底线',
        result: '你没追究，只是提醒大家下次记得交。但第二周，没交作业的人更多了。',
        effect: { classGrades: -2, cohesion: -3 },
      },
    ],
  },
  {
    id: 'neg_cheat',
    topics: ["grades","discipline"],
    moodHint: 'negative',
    title: '小测作弊',
    description:
      '随堂小测时，你从黄诗琪的桌缝里看到一张折得很小的纸条。她抬头对上你的目光，脸色一下白了，手忙脚乱地把纸条往袖子里塞。',
    involvedStudents: [7],
    choices: [
      {
        text: '课后私下谈话核实原因，保护自尊的同时明确诚信底线',
        result: '下课后你把她叫到办公室。她一开始还嘴硬，后来红着眼圈承认是怕考不好被家里说。你没收了纸条，没有声张。',
        effect: { insightExp: 2, trust: { 7: 2 }, studentMental: -1 },
      },
      {
        text: '当场没收小抄并通报全班，坚决树立考风考纪',
        result: '你当众收了她的纸条，点名批评。她脸涨得通红，伏在桌上哭了半节课，下课都没抬头。',
        effect: { management: 2, studentMental: -4, cohesion: -2 },
      },
      {
        text: '考场暂不激化矛盾，留待整体验卷后再作针对性处理',
        result: '你走开了。这次小测她抄了个不错的分数，但你看得出来，她整节课都坐立不安。',
        effect: { classGrades: -1, studentMental: -2 },
      },
    ],
  },
  {
    id: 'neg_phone',
    topics: ["discipline"],
    moodHint: 'negative',
    title: '上课玩手机',
    description:
      '晚自习你在走廊巡视，透过窗户看见孙浩宇低着头，桌肚里亮着一小块屏幕。他时不时抬头瞄一眼门口，没发现你。',
    requiredAction: ['observe'],
    involvedStudents: [12],
    choices: [
      {
        text: '进班暂收通讯设备，通知课后到办公室领回核验',
        result:
          '你推门进去，他手忙脚乱地塞手机，被你的眼神定住。你伸出手，他磨磨蹭蹭交出来。下课后他追到办公室，好话说了一箩筐。',
        effect: { management: 2, studentMental: -1 },
      },
      {
        text: '当场予以纪律警示，收缴设备以严明自习纪律',
        result: '你当场点了他，让他把手机交上来并写了检讨。教室里安静了不少，但你能感觉到几道目光躲着你。',
        effect: { management: 3, cohesion: -2, studentMental: -2 },
      },
      {
        text: '暂时记录在册，课后单独沟通并提出自律期望',
        result: '你没当场点破，只在课后提醒了他一句。孙浩宇嘿嘿笑着保证没有下次，至于有没有，你也没把握。',
        effect: { insightExp: 1, trust: { 12: 2 } },
      },
    ],
  },


];

export default { randomEvents, negativeEvents, earlyReadEvents, eveningStudyEvents };
