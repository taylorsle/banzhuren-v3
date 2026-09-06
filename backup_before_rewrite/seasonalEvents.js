// 季节/天气事件：在 advanceWeek 中按季节检查阶段触发（15% 概率）
// 独立于 performWeeklyAction 的操作后事件，不消耗 AP
// 字段结构对齐 events.js：id/title/description/choices/effect
// effect 字段对照（设计文档 → 实际代码）：
//   mood + fatigue → studentMental（mood 同号，fatigue 反号合并）
//   obedience → studentObedience（作用于 involvedStudents，空数组=全班）
//   study → classGrades
//   trust → trustInvolved（作用于 involvedStudents）
//   mental/energy/managementExp/teachingExp/insightExp/daysSinceDiscipline → 直接映射

export const seasonalEvents = [
  {
    id: 'evt_season_autumn_sleepy',
    title: '秋困来袭',
    topics: ['health'],
    moodHint: 'neutral',
    season: 'autumn',
    weather: false,
    condition: (s) => s.weekIndex >= 3 && s.weekIndex <= 10 && !s.lastWeekHadSeasonalEvent,
    description:
      '下午第一节课。走进教室，一半人在揉眼睛，有人头一点一点的，同桌用胳膊肘碰他才猛地抬起头。后排几个男生干脆趴着，叫起来的时候一脸懵。\n\n窗外阳光正好，暖洋洋地照在靠窗那排，像专门催人睡觉的。',
    involvedStudents: [],
    choices: [
      {
        text: '让大家站起来活动两分钟再继续',
        result:
          '你拍了拍手说"全体起立，伸个懒腰"。教室里一阵桌椅响动，有人打哈欠有人揉腰。两分钟后坐下，眼神清醒了不少。',
        effect: { studentMental: 3, energy: -1 },
      },
      {
        text: '点名几个趴着的回答问题',
        result: '你点了后排趴着的几个，他们站起来一脸懵。答不上来，但至少清醒了。有人小声嘀咕"又被抓了"。',
        effect: { studentObedience: 1, studentMental: -2 },
      },
      {
        text: '不管，继续讲',
        result: '你继续讲题，后排趴着的人越来越多。讲到一半发现前排也有人开始走神了，窗外的阳光照得人昏昏欲睡。',
        effect: { classGrades: -2, studentMental: -1 },
      },
    ],
  },
  {
    id: 'evt_season_autumn_window',
    title: '窗户开关之争',
    topics: ['relationship'],
    moodHint: 'neutral',
    season: 'autumn',
    weather: false,
    condition: (s) => s.weekIndex >= 4 && s.weekIndex <= 11,
    description:
      '靠窗的同学觉得风吹着冷，把窗户拉上一半；靠里的同学闷得脸通红，又把窗户推开。两个人没说话，但手在窗框上来回较劲。\n\n走廊的风从后门灌进来，最后一排的同学频繁拉门，发出"咔嗒咔嗒"的声音。',
    randomTwoStudents: true,
    choices: [
      {
        text: '开一条缝，定个规矩：窗户开一半，嫌冷的加件校服',
        result: '你走过去把窗户定在开一半的位置，说"就这么着，嫌冷的自己加衣服"。两人都没再动，算是默认了。',
        effect: { studentMental: 1, studentObedience: 1, managementExp: 1 },
      },
      {
        text: '窗户全关，开门通风',
        result:
          '你把窗户全关了，打开前后门通风。风从走廊灌进来，靠门的同学缩了缩脖子。闷是解决了，但没多久又开始犯困。',
        effect: {},
      },
      {
        text: '随他们去',
        result: '你没管。两人继续无声地较劲，窗户开开关关折腾了一整节课。下课后靠窗那个摔了一下课本，脸不太好看。',
        effect: { studentMental: -1, studentObedience: -1 },
      },
    ],
  },
  {
    id: 'evt_season_winter_snow',
    title: '初雪兴奋',
    topics: [],
    moodHint: 'positive',
    season: 'winter',
    weather: true,
    condition: (s) => s.weekIndex >= 13 && s.weekIndex <= 18 && !s.lastWeekHadWeatherEvent,
    description:
      '早读课就有人趴在窗边看雪。下课铃一响，全冲到走廊上，有人跑出去又浑身是雪跑回来，头发眉毛都是白的。\n\n上课了半天人才到齐，迟到的三个进门还带着一身寒气，脸上倒是笑嘻嘻的。',
    randomStudent: true,
    choices: [
      {
        text: '让大家看两分钟雪再上课，约法三章：下课才能出去',
        result:
          '你说"看两分钟，看够了就收心"。教室里安静了片刻，然后有人说"老师真够意思"。两分钟后真的转回来了，上课反而认真。',
        effect: { studentMental: 2, studentObedience: 1, energy: -1 },
      },
      {
        text: '严格考勤，迟到的站后面',
        result: '你板着脸记了迟到，让三个人站后面。教室安静了，但气氛沉闷，好几个人偷偷往窗外瞟。',
        effect: { studentObedience: 2, studentMental: -2, trustInvolved: -1 },
      },
      {
        text: '当没看见，照常讲',
        result:
          '你开始讲题，但底下没几个人在听。有人拿笔在草稿纸上画雪花，有人趴着看窗外。一节课下来讲了什么自己都没底。',
        effect: { studentObedience: -2, classGrades: -1 },
      },
    ],
  },
  {
    id: 'evt_season_winter_heater',
    title: '暖气闷热',
    topics: ['health'],
    moodHint: 'neutral',
    season: 'winter',
    weather: false,
    condition: (s) => s.weekIndex >= 14 && s.weekIndex <= 21,
    description:
      '暖气太足，门窗紧闭，教室里空气浑浊，靠暖气那排学生脸通红。有人偷偷在桌子底下搓暖手宝，有人把校服外套脱了搭在椅背上。\n\n后排有人打哈欠，一个接一个，像传染似的。',
    involvedStudents: [],
    choices: [
      {
        text: '课间开窗通风五分钟，上课再关',
        result:
          '你让大家课间把窗户打开透透气。冷风灌进来，好几个人缩脖子，但通风后确实清醒了不少。上课关窗，状态好多了。',
        effect: { studentMental: 3, energy: -1 },
      },
      {
        text: '让大家脱外套别捂着',
        result:
          '你说"嫌热就脱外套，别硬捂着"。几个学生脱了校服外套，靠暖气那排脸色好了一些。小事一桩，但确实舒服了点。',
        effect: { studentMental: 1, studentObedience: 1 },
      },
      {
        text: '忍着，别开窗怕着凉',
        result: '你没让开窗。教室里越来越闷，后排打哈欠的越来越多。第二节课有人趴下了，你叫起来的时候他一脸迷糊。',
        effect: { studentMental: -2, classGrades: -1 },
      },
    ],
  },
  {
    id: 'evt_season_spring_drowsy',
    title: '春困',
    topics: ['health'],
    moodHint: 'neutral',
    season: 'spring',
    weather: false,
    condition: (s) => s.weekIndex >= 23 && s.weekIndex <= 30,
    description:
      '天气一暖，上课睡觉的人突然多了。下午的课，有人头一低就睡着了，叫起来的时候还迷茫地四处看。\n\n课间趴在桌上补觉的人比冬天还多，走廊里反而比教室安静。',
    involvedStudents: [],
    choices: [
      {
        text: '调整下午第一节课节奏，先提问热身再讲新课',
        result: '你改变策略，下午第一节课先提问几个简单的，把气氛带起来再讲新内容。效果不错，睡觉的人少了。',
        effect: { classGrades: 1, studentMental: 1, energy: -1, teachingExp: 1 },
      },
      {
        text: '困的自觉站起来听课',
        result: '你说"困的自己站起来"。几个学生磨蹭着站起来了，站着确实清醒了，但脸上不太好看。',
        effect: { studentObedience: 1, studentMental: -2 },
      },
      {
        text: '讲重点，睡就睡吧',
        result: '你继续讲你的，底下睡倒一片。讲完重点才发现清醒的人不到一半，讲的那些等于白讲。',
        effect: { classGrades: -2, studentObedience: -1 },
      },
    ],
  },
  {
    id: 'evt_season_spring_pollen',
    title: '柳絮过敏',
    topics: ['health'],
    moodHint: 'negative',
    season: 'spring',
    weather: true,
    condition: (s) => s.weekIndex >= 27 && s.weekIndex <= 32 && !s.lastWeekHadWeatherEvent,
    description:
      '这几天柳絮梧桐絮满天飞。有人不停打喷嚏、揉眼睛，戴口罩上课的人一下多了好几个。\n\n不开窗空气又闷又热，开了窗过敏的更难受，靠窗的同学把校服蒙在头上挡絮。',
    randomStudent: true,
    choices: [
      {
        text: '让过敏严重的坐到离窗远的位置，窗户蒙层纱',
        result:
          '你调整了座位，把过敏最严重的那个换到离窗最远的位置，又找了块旧窗帘布蒙在窗纱上。那学生鼻子红红的，小声说了句"谢谢老师"。',
        effect: { studentMental: 1, trustInvolved: 2, managementExp: 1, energy: -1 },
      },
      {
        text: '关窗，开风扇',
        result: '你关上窗户打开风扇。过敏的学生好了一些，但教室里闷热，有人开始犯困。风扇"呼呼"转着，讲课得提高嗓门。',
        effect: { studentMental: 0 },
      },
      {
        text: '没办法，忍忍就过去了',
        result: '你说了句"过几天就好了"。过敏的学生低着头没说话，一节课打了十几个喷嚏。下课的时候你看他眼睛都揉红了。',
        effect: { studentMental: -2, trustInvolved: -1 },
      },
    ],
  },
  {
    id: 'evt_season_summer_heat',
    title: '高温烦躁',
    topics: ['health'],
    moodHint: 'negative',
    season: 'summer',
    weather: true,
    condition: (s) => s.weekIndex >= 36 && s.weekIndex <= 39 && !s.lastWeekHadWeatherEvent,
    description:
      '风扇呼呼转着还是热。有人把课本折起来当扇子扇，额头出汗，试卷边角被汗浸湿。\n\n有人不停喝水，一节课去两三次厕所，回来的时候脸红红的。',
    involvedStudents: [],
    choices: [
      {
        text: '把课调到相对凉快的时段，备些藿香正气水',
        result:
          '你跟其他老师协调了一下，把数学课换到上午第一节。又在办公室备了藿香正气水。学生听说后有人笑着说"老师想得真周到"。',
        effect: { studentMental: 2, classGrades: 1, energy: -1, managementExp: 1 },
      },
      {
        text: '允许上课喝水、扇扇子',
        result: '你说"热就喝水扇扇子，别影响别人就行"。教室里此起彼伏的扇子声，虽然略显松散，但至少没人中暑。',
        effect: { studentMental: 1, studentObedience: -1 },
      },
      {
        text: '忍一忍，最后阶段了',
        result:
          '你继续讲题。底下有人拿书当扇子，有人不停擦汗。一节课下来你自己也热得够呛，讲的内容学生吸收了多少心里没底。',
        effect: { studentMental: -2, classGrades: -1 },
      },
    ],
  },
];

export default { seasonalEvents };
