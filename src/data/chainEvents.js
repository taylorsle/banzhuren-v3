// 班主任模拟器·链式持续交互事件系统（Chain Events）
// 机制：触发周事件 → 第一次选择记录状态 → 验证周自动检查条件 → 后续事件 → 可再延续一次
// 与约定系统(pactSystem)的区别：约定系统基于考试成绩验证，链式事件基于周数+班级状态验证
// 设计原则：真实克制、只写老师能观察到的、单次数值变化不超过±5、不写内心独白

// ============ 链式事件触发（第一次选择，在周叙事队列中呈现） ============
export const chainTriggerEvents = {
  // 润喉糖：W3 触发
  throat_lozenge: {
    id: 'chain_throat_lozenge',
    topics: ["relationship"],
    type: 'throat_lozenge',
    triggerWeek: 3,
    condition: null,
    involvedStudents: [8],
    title: '讲台上的润喉糖',
    segs: [
      { type: 'scene', text: '—— 教室 · 周三早读前 ——' },
      {
        type: 'narrator',
        text: '你夹着课本走进教室，讲台上多了一样东西——一盒没拆封的润喉糖，压着张对折的纸条。展开来三个字，写得很工整："多喝水。"没署名。',
      },
      { type: 'narrator', text: '教室里读书声照旧，没人往这边看。你把纸条翻过来，背面也是空白的。' },
    ],
    choice: {
      prompt: '你怎么处理？',
      options: [
        {
          text: '将润喉糖收纳进抽屉，不动声色继续授课',
          result:
            '你把润喉糖放进了抽屉。下午连着两节课，讲到第二节嗓子有些发紧，你摸出那盒糖剥了一片含上，没停，接着讲。前排有个女生抬了下头，又低下去了。',
          effect: {
            setChain: { type: 'throat_lozenge', firstChoice: 'silent_accept', checkWeek: 5 },
          },
        },
        {
          text: '班会课上当众展示致意，用轻松玩笑化解距离',
          result:
            '班会上你举着那盒糖晃了晃，笑着问谁放的。没人应声，但有几个人在低头憋笑。你把糖揣进兜里：「那我不客气了。」教室里的气氛松快了不少。',
          effect: {
            cohesion: 2,
            setChain: { type: 'throat_lozenge', firstChoice: 'public_joke', checkWeek: 5 },
          },
        },
        {
          text: '维持原样陈设于讲台，不予触碰或表态',
          result:
            '你没动那盒糖。它在讲台上放了一整天，粉笔灰落在包装盒上。第二天早上你再来，糖不见了，讲台擦得干干净净。',
          effect: {
            setChain: { type: 'throat_lozenge', firstChoice: 'ignored', checkWeek: 5 },
          },
        },
      ],
    },
  },

  // 错题本：W5 触发（W4 第一次月考后）
  mistake_book: {
    id: 'chain_mistake_book',
    topics: ["grades"],
    type: 'mistake_book',
    triggerWeek: 5,
    condition: (state) => (state.examCount || 0) >= 1,
    title: '错题本',
    segs: [
      { type: 'scene', text: '—— 办公室 · 年级组会 ——' },
      {
        type: 'narrator',
        text: '年级组会上，隔壁班的李老师翻着成绩单说："我让他们每周整理错题本，这周收上来看了下，还是有点效果的。"旁边几个老师点头附和。你没接话，但回去的路上想了想。',
      },
    ],
    choice: {
      prompt: '你怎么打算？',
      options: [
        {
          text: '全面推行错题本归纳制度，定于每周五定期调阅督导',
          result:
            '你在班会上宣布了错题本制度，每周五收齐检查。有人皱了皱眉，但没人说什么。那天晚自习，你看见好几个人的桌上多了一个新本子。',
          effect: {
            studentsApply: { mental: -2 },
            setChain: { type: 'mistake_book', firstChoice: 'forced', checkWeek: 8 },
          },
        },
        {
          text: '倡导自主建立错题归纳，以自愿为主并辅以随机抽检',
          result:
            '你说"建议准备一个错题本，我会偶尔抽查"。下面反应平平，几个人点了点头，更多人面无表情。你也不确定有多少人真的会去做。',
          effect: {
            studentsApply: { mental: -1 },
            setChain: { type: 'mistake_book', firstChoice: 'voluntary', checkWeek: 8 },
          },
        },
        {
          text: '坚持本班现有复习节奏，不盲目套用外班做法',
          result: '你想了想，把这事放下了。隔壁班的方法未必适合自己班，与其照搬不如把现有的作业批改和试卷分析做扎实。',
          effect: {
            insightExp: 2,
            setChain: { type: 'mistake_book', firstChoice: 'skipped', checkWeek: 8 },
          },
        },
      ],
    },
  },
  zhang_haotian_stray_cat: {
    id: 'chain_zhang_haotian_stray_cat',
    topics: ["mental_health","family"],
    type: 'zhang_haotian_stray_cat',
    triggerWeek: 14,
    condition: null,
    involvedStudents: [10],
    title: '叛逆外壳下的柔软',
    segs: [
      { type: 'scene', text: '—— 教学楼后方·器材室旁 —— 周三晚自习 ——' },
      {
        type: 'narrator',
        text: '晚自习巡查时，你发现张昊天的座位又空了。这已经是这周第二次了。你问同桌，同桌摇头说不知道。你沿着走廊往后门走，远远看见教学楼后面器材室的墙角蹲着个影子。',
      },
      {
        type: 'narrator',
        text: '你走近了几步。张昊天蹲在地上，校服袖子卷到手肘，正把半根火腿肠掰碎了往地上撒。一只橘猫从墙根的纸箱里探出头，警惕地看了你一眼，又缩回去了。',
      },
      {
        type: 'narrator',
        text: '张昊天还没发现你。他低声说了句什么，猫耳朵动了一下，又探出头来，叼走一块肠。他的嘴角有一个很小的弧度——你从没在教室里见过这个表情。',
      },
    ],
    choice: {
      prompt: '张昊天还在喂猫，没注意到你。你怎么办？',
      options: [
        {
          text: '假意咳嗽发出提醒，示意其时间已到该回班',
          result:
            '你咳了一声。张昊天猛地站起来，下意识把火腿肠藏到身后，脸上的柔软瞬间收了起来，换成你熟悉的那副无所谓的表情。「看什么，没见过喂猫啊。」他梗着脖子说。你没有立刻发火，只是说了一句「晚自习还没结束」。他撇了撇嘴，把猫食放在纸箱旁，跟着你往回走。路上谁都没说话，但你能感觉到他一直在观察你的反应。',
          effect: {
            trust: { 10: 2 },
            setChain: { type: 'zhang_haotian_stray_cat', firstChoice: 'opt1', checkWeek: 18 },
          },
        },
        {
          text: '暂不惊动其个人空间，转身离开等待其自主归宿',
          result:
            '你退回走廊拐角，站了一会儿，等他自己回去。五分钟后他从前门溜进教室，猫腰窜到最后一排，以为没人注意。你没当场叫他，但他坐下时抬头看了一眼后窗——你正好站在那里。你们对视了一秒，他迅速别开了眼。你知道他心里在打鼓。',
          effect: {
            trust: { 10: 1 },
            insightExp: 1,
            setChain: { type: 'zhang_haotian_stray_cat', firstChoice: 'opt2', checkWeek: 18 },
          },
        },
        {
          text: '走上前并肩蹲下察看幼猫，同他平视交流喂养细节',
          result:
            '你走过去蹲下来。张昊天僵住了，嘴唇动了一下没说出话。你看了看纸箱里的橘猫——瘦，但毛色还行，旁边放着个塑料碗，里面是水。「你搭的？」你问。他没说话，点了一下头。「猫不能只吃火腿肠，」你说，「明天我带点猫粮放办公室，你来拿。」他愣了好几秒，喉咙里嗯了一声，声音小得几乎听不见。',
          effect: {
            trust: { 10: 4 },
            cohesion: 1,
            setChain: { type: 'zhang_haotian_stray_cat', firstChoice: 'opt3', checkWeek: 18 },
          },
        },
      ],
    },
  },
  he_mengyao_past_shadow: {
    id: 'chain_he_mengyao_past_shadow',
    topics: ["mental_health","relationship"],
    type: 'he_mengyao_past_shadow',
    triggerWeek: 16,
    condition: null,
    involvedStudents: [11],
    title: '转学秘密',
    segs: [
      { type: 'scene', text: '—— 教室 · 周二午休 ——' },
      {
        type: 'narrator',
        text: '午休时你路过教室，看见何梦瑶坐在座位上，盯着手机屏幕，脸色发白。旁边的同学都趴着睡了，没人注意到她。',
      },
      {
        type: 'narrator',
        text: '你走过去，她猛地把手机扣在桌上，抬头看你时眼神里闪过一丝惊恐——很快被压下去，换成了她惯常的冷淡。「没事。」她说，声音比平时低。你没追问，在她旁边的空位坐了一会儿，假装看窗。余光里，她把手机翻过来又看了一眼，然后删掉了什么东西，关了机。',
      },
      { type: 'narrator', text: '下午第一节课，你注意到她右手一直在桌下攥着校服下摆，指节发白。整节课她没翻一页书。' },
    ],
    choice: {
      prompt: '何梦瑶的状态明显不对，你怎么处理？',
      options: [
        {
          text: '课间行至桌旁俯身询问，给予关怀窗口',
          result:
            '下课铃响，你在她桌边停下，弯腰轻声问：「还好吗？」她抬头看了你一眼，嘴唇动了动，最后摇了摇头。「没事。」和上次一样的两个字，但这次声音在发抖。你直起身，说了一句「我在办公室」就走了。你走到走廊时回头，她正把脸埋进手臂里，肩膀很轻地抖了一下。',
          effect: {
            trust: { 11: 2 },
            setChain: { type: 'he_mengyao_past_shadow', firstChoice: 'opt1', checkWeek: 19 },
          },
        },
        {
          text: '不做直接追问，委托班长在同龄人维度暗中予以照应',
          result:
            '你没有直接找何梦瑶，而是把苏晚晴叫到办公室，说何梦瑶最近状态不太好，让你留意一下。苏晚晴点头答应了。当天晚自习，你看到苏晚晴主动坐到了何梦瑶旁边，两人没怎么说话，但苏晚晴递了瓶水过去。何梦瑶接了。',
          effect: {
            trust: { 11: 1, 3: 2 },
            cohesion: 2,
            setChain: { type: 'he_mengyao_past_shadow', firstChoice: 'opt2', checkWeek: 19 },
          },
        },
        {
          text: '维持常态不做过激干预，给予其自主整理内心的空间',
          result:
            '你决定暂时不打扰她。下午她请了假提前走了，说明天会正常来。第二天她确实来了，脸色恢复了平常的冷淡，像什么都没发生。但你知道，有些东西不会因为没人问就消失。',
          effect: {
            mental: 1,
            trust: { 11: -1 },
            setChain: { type: 'he_mengyao_past_shadow', firstChoice: 'opt3', checkWeek: 19 },
          },
        },
      ],
    },
  },
  zhou_zixuan_indie_game: {
    id: 'chain_zhou_zixuan_indie_game',
    topics: ["future"],
    type: 'zhou_zixuan_indie_game',
    triggerWeek: 22,
    condition: null,
    involvedStudents: [4],
    title: '独立游戏梦想',
    segs: [
      { type: 'scene', text: '—— 教室 · 晚自习 ——' },
      {
        type: 'narrator',
        text: '晚自习巡堂，你走到周子轩桌边。他趴在桌上写写画画，面前摊着的不是卷子，是一本草稿本。你走近了他才发现，手忙脚乱地想合起来，被你按住了。',
      },
      {
        type: 'narrator',
        text: '草稿本上画满了像素风格的小人、海底场景，还有密密麻麻的设定文字——角色属性、关卡设计、道具列表。角落里写着三个字：《深海回声》。',
      },
      {
        type: 'narrator',
        text: '「作业呢？」他没说话，从桌兜里摸出一张皱巴巴的数学卷子，选择题空了一半。你把草稿本收走了：「明天来办公室拿。」',
      },
    ],
    choice: {
      prompt: '周子轩在偷偷做独立游戏。你怎么处理？',
      options: [
        {
          text: '归还设定手稿，就事论事提醒晚自习遵守自修纪律',
          result:
            '第二天他来拿草稿本时，表情防备，像是准备好了挨训。你把本子递过去，只说了一句：「本子拿走，晚自习别画了。」他愣了一下，接过本子，嘴上习惯性地怼了一句「知道了，啰嗦」，但语气明显松了。走到门口时他停了一下，回头看了你一眼，又走了。你没提游戏的事，但你知道他心里在想——你是看见了还是没看见。',
          effect: {
            trust: { 4: 2 },
            classGrades: 1,
            setChain: { type: 'zhou_zixuan_indie_game', firstChoice: 'opt1', checkWeek: 24 },
            discoverSecret: { studentId: 4, key: 'indie_game' },
          },
        },
        {
          text: '约请到办公室面谈，平心静气了解该项目的具体构思',
          result:
            '你让他坐下，把草稿本翻到画满设定的那页：「这个画了多久了？」他靠在椅子上，下巴一抬，像是在等你的下文——大概以为你要说「不务正业」。你没说。他沉默了几秒，忽然开口了：「半年了。一个水下探索的解谜游戏，我自己写代码，自己画美术，在家用电脑做。」语速比平时快，眼睛难得地亮了一下，然后又暗下去。他大概也意识到了自己在说什么，补了一句：「反正高考也考不好，不如做点想做的。」',
          effect: {
            trust: { 4: 3 },
            insightExp: 2,
            setChain: { type: 'zhou_zixuan_indie_game', firstChoice: 'opt2', checkWeek: 24 },
            discoverSecret: { studentId: 4, key: 'indie_game' },
          },
        },
        {
          text: '递还文稿，鼓励将梦想储备留待高考通关之后再展宏图',
          result:
            '第二天他来拿草稿本，你把本子递给他，说了一句：「画得不错，但高考完有的是时间做。」他愣了一下，接过本子，嘴张了张，最后什么都没说，转身走了。走到门口时他低声说了句「知道了」，声音小得像怕被你听见。',
          effect: {
            trust: { 4: 4 },
            classGrades: -1,
            cohesion: 1,
            setChain: { type: 'zhou_zixuan_indie_game', firstChoice: 'opt3', checkWeek: 24 },
            discoverSecret: { studentId: 4, key: 'indie_game' },
          },
        },
      ],
    },
  },
  zhao_yiming_burnout: {
    id: 'chain_zhao_yiming_burnout',
    topics: ["mental_health","health"],
    type: 'zhao_yiming_burnout',
    triggerWeek: 11,
    condition: null,
    involvedStudents: [6],
    title: '凌晨两点的灯',
    segs: [
      { type: 'scene', text: '—— 教室 · 周五下午 ——' },
      {
        type: 'narrator',
        text: '周五月考成绩出来了。赵一鸣的名次又退了三名。你在成绩单上看到他的数学比上次低了八分，英语也掉了。他拿到卷子的时候，你看得很清楚——他没有看分数，只是把卷子对折，对折，再对折，塞进了桌兜最里面。',
      },
      {
        type: 'narrator',
        text: '放学后，教室里人走得差不多了。你回来拿东西，发现他还坐在座位上，面前摊着错题本，笔尖抵在纸上，一个字没写。你走近时才看到，他的本子上有一小块水渍，已经干了，纸面微微皱起。',
      },
      {
        type: 'narrator',
        text: '他注意到你，迅速把本子翻了一页。「老师，我就走。」他站起来，动作有点僵。你看到他眼底下的青黑色比半个月前深了不少，嘴唇干裂起皮。',
      },
    ],
    choice: {
      prompt: '赵一鸣成绩退步、状态差，你怎么介入？',
      options: [
        {
          text: '邀其坐下面谈，请他自主复盘对本次考试起伏的认知',
          result:
            '你拉了把椅子坐在他对面，说：「别急，坐下来聊聊。」他犹豫了一下，重新坐下，手放在膝盖上，手指无意识地搓着校服裤缝。「你自己怎么看这次成绩？」你问。他张了张嘴，声音很闷：「我觉得我……已经够努力了。」说完这句，他喉咙动了一下，像是有什么东西卡在那里。你没接话，等着。他低下头：「但就是上不去。我不知道哪里出了问题。」教室很安静，窗外传来其他班学生打篮球的声音。',
          effect: {
            trust: { 6: 3 },
            insightExp: 1,
            setChain: { type: 'zhao_yiming_burnout', firstChoice: 'opt1', checkWeek: 15 },
            discoverSecret: { studentId: 6, key: 'burnout' },
          },
        },
        {
          text: '直奔起居核心，全面核实其近期夜间入眠与作息真实数据',
          result:
            '你没有绕弯子，直接问：「你最近几点睡？」他的目光闪了一下，手指停住了。「十一点……十一点多吧。」他说。你没出声，只是看着他。沉默了大概五秒，他的肩膀塌了一点。「……两点。」声音小得几乎听不见。「有时候两点半。」你把水杯推过去，让他喝口水。他接了，手有点抖。你没发火，也没讲道理，只是说了一句：「明天来办公室，我帮你看看时间怎么安排。」',
          effect: {
            trust: { 6: 4 },
            setChain: { type: 'zhao_yiming_burnout', firstChoice: 'opt2', checkWeek: 15 },
            discoverSecret: { studentId: 6, key: 'burnout' },
          },
        },
        {
          text: '拍其肩膀缓释压力，劝导切勿过度紧绷并催其早些就寝',
          result:
            '你走过去拍了拍他的肩膀。他整个人缩了一下——不是怕你，是条件反射，像是被人触碰时会本能地紧张。「别把自己逼太紧，」你说，「回去好好睡一觉，下周我们再想办法。」他点了点头，收拾书包走了。走到门口时回头看了你一眼，嘴唇动了动，没说出口。你知道他想说什么，大概是「谢谢」，大概是「对不起」，大概都有。',
          effect: {
            trust: { 6: 2 },
            mental: 2,
            setChain: { type: 'zhao_yiming_burnout', firstChoice: 'opt3', checkWeek: 15 },
            discoverSecret: { studentId: 6, key: 'burnout' },
          },
        },
      ],
    },
  },
  // ========== 以下 8 条为学生个人线（Kimi 剧情，2026-08-15 录入）==========
  lin_mobai_novel: {
    id: 'chain_lin_mobai_novel',
    topics: ["future","mental_health"],
    type: 'lin_mobai_novel',
    triggerWeek: 7,
    condition: null,
    involvedStudents: [1],
    title: '深蓝色笔记本',
    segs: [
      { type: 'scene', text: '—— 教室 · 晚自习 ——' },
      {
        type: 'narrator',
        text: '晚自习巡查时，你经过林墨白身边。她桌上的数学卷子摊开着，但笔尖正落在一本深蓝色笔记本上，写得飞快。你瞥了一眼——不是公式，是一段密密麻麻的文字。',
      },
      {
        type: 'narrator',
        text: '她察觉到你的目光，手指一颤，迅速合上笔记本压在卷子下面。抬头看你时表情平淡，但耳尖微微泛红。',
      },
    ],
    choice: {
      prompt: '你怎么处理这件事？',
      options: [
        {
          text: '轻叩课桌低语指引，提示收束文思后转入数学演算',
          result:
            '她愣了一下，点了点头。你走开后她翻开数学卷子做题，但笔记本被放在了桌角——没藏进抽屉。第二天周记里她多写了一句：“谢谢老师没有拿走它。”',
          effect: {
            trust: { 1: 3 },
            studentMentalMap: { 1: 2 },
            setChain: { type: 'lin_mobai_novel', firstChoice: 'opt1', checkWeek: 13 },
          },
        },
        {
          text: '立于桌旁静候其合拢收纳，强调晚自习应遵循做题主线',
          result: '她把笔记本塞进抽屉，拿起笔开始做数学。动作很快，但做错的题比平时多。晚自习结束她走得比平时快。',
          effect: { classGrades: -1, setChain: { type: 'lin_mobai_novel', firstChoice: 'opt2', checkWeek: 13 } },
        },
        {
          text: '当面明确自修纪律，强调自习时间必须专款专用',
          result:
            '她没辩解，低头把笔记本推进抽屉。整节晚自习没再动笔，卷子空白一直留着。第二天早读她换了座位，离窗户更远了。',
          effect: {
            trust: { 1: -3 },
            studentMentalMap: { 1: -2 },
            setChain: { type: 'lin_mobai_novel', firstChoice: 'opt3', checkWeek: 13 },
          },
        },
      ],
    },
  },
  chen_haoran_art: {
    id: 'chain_chen_haoran_art',
    topics: ["future"],
    type: 'chen_haoran_art',
    triggerWeek: 10,
    condition: null,
    involvedStudents: [2],
    title: '画纸上的篮球场',
    segs: [
      { type: 'scene', text: '—— 教室 · 午休 ——' },
      {
        type: 'narrator',
        text: '午休时教室大半人趴着睡。你推门进来拿东西，看到陈浩然座位上还坐着，低头在本子上画着什么。他画得很专注，没注意到你。',
      },
      {
        type: 'narrator',
        text: '你走近几步，看清本子上画的是篮球场——一个扣篮的瞬间，线条潦草但动感很强。旁边页角还画了一排小人，像是在做战术跑位。',
      },
      { type: 'narrator', text: '脚步声让他回过神，他飞快把本子合上塞进桌肚，咧嘴笑了一下：“老师，我没睡觉。”' },
    ],
    choice: {
      prompt: '你看到了他画的东西，怎么接话？',
      options: [
        {
          text: '指着桌兜画本肯定其造型功底，邀请适时呈递完整作品鉴赏',
          result:
            '他愣了一下，挠了挠后脑勺：“就瞎画的。”但语气里藏不住一点高兴。下午体育课他跑过来问你：“老师你真想看？”你点头，他把本子递过来时手有点犹豫。',
          effect: {
            trust: { 2: 3 },
            cohesion: 2,
            setChain: { type: 'chen_haoran_art', firstChoice: 'opt1', checkWeek: 16 },
          },
        },
        {
          text: '微笑规劝午休应保障精力充沛，避免过度消耗心神',
          result: '他“嗷”了一声，趴到桌上假装睡觉。但你看他翻来覆去的样子，大概没睡着。那本子一直压在他胳膊底下。',
          effect: { setChain: { type: 'chen_haoran_art', firstChoice: 'opt2', checkWeek: 16 } },
        },
        {
          text: '严肃提醒其正视文化课成绩现状，明确当前主要矛盾',
          result:
            '他的笑僵在脸上，“哦”了一声就没再说话。下午体育课他打球时特别卖力，但回教室后你再没见他把那个本子拿出来过。',
          effect: {
            trust: { 2: -3 },
            studentMentalMap: { 2: -1 },
            setChain: { type: 'chen_haoran_art', firstChoice: 'opt3', checkWeek: 16 },
          },
        },
      ],
    },
  },
  shen_zhixia_voice: {
    id: 'chain_shen_zhixia_voice',
    topics: ["future","mental_health"],
    type: 'shen_zhixia_voice',
    triggerWeek: 13,
    condition: null,
    involvedStudents: [5],
    title: '范文与数学卷',
    segs: [
      { type: 'scene', text: '—— 教室 · 语文课 ——' },
      {
        type: 'narrator',
        text: '你把这次作文当范文在课上念了。沈知夏写的是冬天早读时教室里的光线变化，没有华丽辞藻，但有一种安静的精准。念到一半时教室安静下来，黄诗琪回头看了她一眼。',
      },
      {
        type: 'narrator',
        text: '下课后她来交作业，你顺手翻了翻这次的数学小测——62分，选择题错了大半。她看到你翻到那张卷子，脚步顿了一下，把作业放到讲台上就走了。',
      },
    ],
    choice: {
      prompt: '作文和数学的反差摆在你面前，你怎么做？',
      options: [
        {
          text: '约其面谈先赞赏其写作才情，建立信任后再触及学科发展',
          result:
            '她坐在你对面，手指绞着校服下摆。你说她的作文里“光线从窗户斜进来照在课桌上”那句写得特别好。她咬了咬嘴唇，小声说：“谢谢老师……其实我在网上也写东西。”你问她写的什么，她犹豫了一下说“小说，发在论坛上的”。',
          effect: {
            trust: { 5: 3 },
            studentMentalMap: { 5: 2 },
            setChain: { type: 'shen_zhixia_voice', firstChoice: 'opt1', checkWeek: 17 },
          },
        },
        {
          text: '围绕数学短板直入主题，督促抓紧补齐偏科盲点',
          result:
            '她点了点头说“我知道”。你帮她列了几个要补的知识点，她记在本子上，态度很认真。但你说话时她眼神偶尔飘向窗外，手指无意识地在桌面上划着什么。',
          effect: { classGrades: 1, setChain: { type: 'shen_zhixia_voice', firstChoice: 'opt2', checkWeek: 17 } },
        },
        {
          text: '严肃指明确立均衡发展意识，单科出彩不可替代总分考量',
          result:
            '她的肩膀缩了一下，轻声说“我知道了，老师”。然后就没再说话。你让她回去好好看看错题，她点头走了。那天晚自习她的数学卷子做了，但作文草稿本被塞进了书包最里层。',
          effect: {
            trust: { 5: -2 },
            studentMentalMap: { 5: -1 },
            setChain: { type: 'shen_zhixia_voice', firstChoice: 'opt3', checkWeek: 17 },
          },
        },
      ],
    },
  },
  su_wanqing_burden: {
    id: 'chain_su_wanqing_burden',
    topics: ["mental_health"],
    type: 'su_wanqing_burden',
    triggerWeek: 15,
    condition: null,
    involvedStudents: [3],
    title: '班长也是人',
    segs: [
      { type: 'scene', text: '—— 教室 · 课间操时间 ——' },
      {
        type: 'narrator',
        text: '课间操时间，教室里只剩几个人。你回来时看到苏晚晴趴在桌上，旁边散落着几份没发完的通知单和一个计算器。她脸色发白，额头上有一层薄汗。',
      },
      {
        type: 'narrator',
        text: '你叫了她两声，她抬起头，眼神有点散。她说“没事，就是有点头晕”，然后低头继续整理通知单。手在发抖，通知单捏了好几次才拿稳。',
      },
    ],
    choice: {
      prompt: '她这个状态，你怎么处理？',
      options: [
        {
          text: '接过未发通知单全权分发，督促其前往医务室休整',
          result:
            '她犹豫了一下：“还有三份没发……”你说“我来发”。她张了张嘴想说什么，最后只说了句“谢谢老师”，拿起水杯慢慢走出了教室。下午她回来时脸色好了些，但看你的眼神里多了一点不自在。',
          effect: {
            trust: { 3: 3 },
            studentMentalMap: { 3: 2 },
            setChain: { type: 'su_wanqing_burden', firstChoice: 'opt1', checkWeek: 22 },
          },
        },
        {
          text: '关切叮嘱保重身体，保留其履行班务的职责范畴',
          result:
            '她说“好的老师，休息一下就好”。但你走开后她还是把通知单一份份发完了。回来时脸色更白了，下午第一节课她一直撑着，但你注意到她笔记只记了半页。',
          effect: {
            studentMentalMap: { 3: -1 },
            setChain: { type: 'su_wanqing_burden', firstChoice: 'opt2', checkWeek: 22 },
          },
        },
        {
          text: '班会公开表彰其尽职担当，号召全员向班长看齐',
          result:
            '她坐在下面听完，嘴角动了动像是想笑，但你看到她握笔的手紧了一下。第二天她来得更早了，课间还在帮人登记作业本。你听到她对刘诗雨说“没事，我不累”。',
          effect: {
            trust: { 3: -1 },
            studentMentalMap: { 3: -3 },
            setChain: { type: 'su_wanqing_burden', firstChoice: 'opt3', checkWeek: 22 },
          },
        },
      ],
    },
  },
  liu_shiyu_soft: {
    id: 'chain_liu_shiyu_soft',
    topics: ["mental_health","relationship"],
    type: 'liu_shiyu_soft',
    triggerWeek: 18,
    condition: null,
    involvedStudents: [9],
    title: '仓鼠',
    segs: [
      { type: 'scene', text: '—— 宿舍楼 · 晚查寝 ——' },
      {
        type: 'narrator',
        text: '晚查寝时你走到刘诗雨的宿舍门口，听到里面有窸窸窣窣的声音。推门进去，她正蹲在床边，手里捧着一个小塑料盒。盒子里铺了木屑，一只仓鼠正缩在角落。',
      },
      {
        type: 'narrator',
        text: '她看到你时整个人僵住了，眼眶一下子红了：“老师，我……”她把盒子往身后藏，声音开始发抖，“我知道宿舍不能养，我就是……想家的时候看看它。”',
      },
    ],
    choice: {
      prompt: '宿舍里养宠物是违规的，但她在发抖，你怎么做？',
      options: [
        {
          text: '蹲下察看宠物安抚慌乱情绪，提议共同商议寄养变通方案',
          result:
            '她没想到你会蹲下来，愣了好几秒。你看了看盒子里的仓鼠——一只奶茶色的小家伙，正啃着瓜子。你说：“宿舍确实不能养，但我可以帮你先寄养在传达室，你想看的时候随时去看。”她点了点头，眼泪掉了下来，但嘴角有一个很小的弧度。',
          effect: {
            trust: { 9: 4 },
            studentMentalMap: { 9: 3 },
            setChain: { type: 'liu_shiyu_soft', firstChoice: 'opt1', checkWeek: 23 },
          },
        },
        {
          text: '体谅其思家心切，同时依规责令次日限期清退带回',
          result:
            '她“嗯”了一声，把盒子放到桌上。你走的时候她小声说了句“谢谢老师没扣分”。但第二天她上课时眼睛肿了，一整天都没怎么说话。',
          effect: {
            studentMentalMap: { 9: -1 },
            setChain: { type: 'liu_shiyu_soft', firstChoice: 'opt2', checkWeek: 23 },
          },
        },
        {
          text: '严肃指出备考关键期违规养宠的弊端，要求立即清除处理',
          result:
            '她低着头没说话，眼泪啪嗒啪嗒掉在盒子上。旁边室友帮腔说“老师，就一只小的……”你没再说什么就走了。第二天仓鼠不见了，她说是让同学带回去了。但那之后她晚自习经常发呆，卷子上的空白越来越多。',
          effect: {
            trust: { 9: -3 },
            studentMentalMap: { 9: -3 },
            setChain: { type: 'liu_shiyu_soft', firstChoice: 'opt3', checkWeek: 23 },
          },
        },
      ],
    },
  },
  huang_shiqi_stay: {
    id: 'chain_huang_shiqi_stay',
    topics: ["family","future"],
    type: 'huang_shiqi_stay',
    triggerWeek: 22,
    condition: null,
    involvedStudents: [7],
    title: '传单',
    segs: [
      { type: 'scene', text: '—— 教室 · 课间 ——' },
      {
        type: 'narrator',
        text: '黄诗琪今天格外话多，拉着刘诗雨聊一个明星的八卦，声音大得半个教室都听得到。你注意到她桌上摊着一张出国的宣传单，被压在课本底下露出一个角。',
      },
      {
        type: 'narrator',
        text: '上课铃响了，她收东西时宣传单掉了出来。孙浩宇眼尖喊了一句“诗琪你要出国啊？”教室安静了一秒。她脸一僵，随即笑着怼回去：“关你什么事。”然后弯腰把传单塞进了书包最里面。',
      },
    ],
    choice: {
      prompt: '宣传单的事，你管不管？',
      options: [
        {
          text: '课后私下征询其个人意愿，探寻其对出国规划的真实想法',
          result:
            '她靠着走廊栏杆，手里转着一颗糖。你说“出国的事，你自己怎么想的？”她没看你，盯着操场看了半天，说了句“我妈安排的”。你等她继续说，她剥开糖塞进嘴里：“老师，其实我……算了，没什么。”她笑了一下就回教室了，但那天下午她没再跟人八卦。',
          effect: {
            trust: { 7: 3 },
            studentMentalMap: { 7: 2 },
            setChain: { type: 'huang_shiqi_stay', firstChoice: 'opt1', checkWeek: 26 },
          },
        },
        {
          text: '课堂常规提醒收心备考，对传单琐事不予过度探查',
          result:
            '她“知道啦”应了一声，继续在底下偷摸跟刘诗雨传纸条。但你看她传纸条的内容不再是八卦——她画了个笑脸，旁边写了“没事”两个字。',
          effect: { setChain: { type: 'huang_shiqi_stay', firstChoice: 'opt2', checkWeek: 26 } },
        },
        {
          text: '顺应话题肯定开阔眼界的价值，表达正面祝愿',
          result:
            '她愣了一下，然后笑得格外灿烂：“是吧？我也觉得。”那天下午她拉着几个人聊了一通出国的各种好处，说得头头是道。但你注意到她说话时一直在撕纸条，手没停过。',
          effect: {
            trust: { 7: -3 },
            studentMentalMap: { 7: -2 },
            setChain: { type: 'huang_shiqi_stay', firstChoice: 'opt3', checkWeek: 26 },
          },
        },
      ],
    },
  },
  wang_bowen_light: {
    id: 'chain_wang_bowen_light',
    topics: ["mental_health"],
    type: 'wang_bowen_light',
    triggerWeek: 23,
    condition: null,
    involvedStudents: [8],
    title: '举手',
    segs: [
      { type: 'scene', text: '—— 教室 · 班会课 ——' },
      {
        type: 'narrator',
        text: '班会上你让苏晚晴组织讨论下阶段的复习计划。她分了几个小组让大家推选组长。讨论到第三组时没人接，苏晚晴站在过道里有点尴尬，手里的笔在记录本上戳了又戳。',
      },
      {
        type: 'narrator',
        text: '你看到后排角落里王博文举了一下手——很低，只到耳朵的高度，而且马上又缩回去了半截。苏晚晴没注意到，正准备自己兼着。你清了清嗓子，朝那个方向看了一眼。',
      },
    ],
    choice: {
      prompt: '王博文举了手但没人注意到，你怎么办？',
      options: [
        {
          text: '捕捉其微小动作当场点名提请，鼓励承担重任',
          result:
            '他猛地抬头，脸一下子红了。站起来时椅子蹭了一下地板，声音很响。他说话声音很小，但条理是清楚的——他说第三组的人数学偏弱，可以每天轮流讲一道错题。苏晚晴在本子上记了下来，抬头看了他一眼。他坐下来后一直低着头，但手没有再缩。',
          effect: {
            trust: { 8: 4 },
            cohesion: 2,
            setChain: { type: 'wang_bowen_light', firstChoice: 'opt1', checkWeek: 27 },
          },
        },
        {
          text: '顺应班干部统筹推进，不直接干涉人员推选',
          result:
            '苏晚晴最终让另一个同学当了组长。王博文放下手，拿起笔开始记笔记，和平时一样安静。你不确定他有没有失望——他的表情看不出什么。',
          effect: { setChain: { type: 'wang_bowen_light', firstChoice: 'opt2', checkWeek: 27 } },
        },
        {
          text: '依据全盘考量直接钦定骨干接任，确保小组推进效率',
          result:
            '王博文的手完全放下了。他低头翻课本，翻了好几页但目光没落在字上。那节课后半段他一直很安静，比平时的安静更沉一些。下课铃响时他第一个站起来去了厕所。',
          effect: {
            trust: { 8: -3 },
            studentMentalMap: { 8: -1 },
            setChain: { type: 'wang_bowen_light', firstChoice: 'opt3', checkWeek: 27 },
          },
        },
      ],
    },
  },
  sun_haoyu_silence: {
    id: 'chain_sun_haoyu_silence',
    topics: ["mental_health","family"],
    type: 'sun_haoyu_silence',
    triggerWeek: 25,
    condition: null,
    involvedStudents: [12],
    title: '沉默',
    segs: [
      { type: 'scene', text: '—— 教室 · 上午第二节课 ——' },
      {
        type: 'narrator',
        text: '今天不太对劲。孙浩宇整节课没接一句话茬，也没跟前后排打闹。他坐在那儿翻课本，但翻得很慢，目光也不在字上。',
      },
      {
        type: 'narrator',
        text: '课间时他没像往常一样蹿出去，而是趴在桌上。刘诗雨经过时碰了他一下问“你怎么了”，他抬起头笑了一下：“没事，昨晚没睡好。”然后又趴下了。你注意到他笑的时候眼睛没在笑。',
      },
    ],
    choice: {
      prompt: '这个平时闹腾的人突然安静了，你管不管？',
      options: [
        {
          text: '课后移步其身旁坐下，以平等姿态关怀其近期生活状态',
          result:
            '他没想到你会坐下，往后缩了缩：“挺好的啊老师，咋了？”你看着他没说话。他撑了几秒钟，笑容慢慢淡了：“老师，其实……”他停了一下，“我给我爸打电话，他说忙着呢，没说两句就挂了。”说完又赶紧补了一句，“没事没事，就随便说说。”',
          effect: {
            trust: { 12: 3 },
            studentMentalMap: { 12: 2 },
            setChain: { type: 'sun_haoyu_silence', firstChoice: 'opt1', checkWeek: 28 },
          },
        },
        {
          text: '课堂正常抽点其起立答题，以常规学习活动带动专注',
          result:
            '他站起来答了，答案是对的，但说话语气跟平时完全不一样——没有玩笑，没有多余的废话。坐下后他继续翻课本，安静得不像他自己。',
          effect: { classGrades: 1, setChain: { type: 'sun_haoyu_silence', firstChoice: 'opt2', checkWeek: 28 } },
        },
        {
          text: '借随和调侃打破沉闷，试图以轻松口吻唤回活跃劲头',
          result:
            '旁边几个同学笑了起来。他跟着咧了一下嘴：“老师你可真逗。”但说完就又趴下了。那天剩下的时间他没再跟任何人说话，放学时背着书包走得很快。',
          effect: {
            trust: { 12: -3 },
            studentMentalMap: { 12: -2 },
            setChain: { type: 'sun_haoyu_silence', firstChoice: 'opt3', checkWeek: 28 },
          },
        },
      ],
    },
  },
};

// ============ 链式事件后续（验证后触发） ============
// key 规则：
//   第一次验证(stage 1)：${type}_${branch}_s1  （branch: dared/silent 或 ok/failed）
//   第二次验证(stage 2)：${type}_${secondChoice}_${branch}_s2
export const chainFollowupEvents = {
  // ========== 润喉糖 W5 验证 ==========

  // 有人来开口
  throat_lozenge_dared_s1: {
    id: 'chain_throat_dared_s1',
    title: '办公室门口',
    segs: [
      { type: 'scene', text: '—— 办公室 · 晚自习前 ——' },
      { type: 'narrator', text: '晚自习前，班长在办公室门口探了下头，手里攥着张纸。你示意她进来。' },
      { type: 'dialogue', speaker: '班长', speakerType: 'student', text: '老师，那个……大家托我来问个事。' },
      { type: 'narrator', text: '她顿了顿，像是在措辞。' },
      {
        type: 'dialogue',
        speaker: '班长',
        speakerType: 'student',
        text: '就是……晚自习能不能提前十分钟下？最近大家睡得晚，最后十分钟都在走神，效率也不高。',
      },
    ],
    choice: {
      prompt: '你怎么回应？',
      options: [
        {
          text: '准许晚自习提前十分钟结束，以此换取更高的专注效率',
          result:
            '班长明显松了口气，说了声"谢谢老师"，回去的时候脚步都快了。第二天你特意留到晚自习结束，发现没人提前收拾东西，铃一响才齐刷刷站起来。',
          effect: {
            cohesion: 3,
            continueChain: { secondChoice: 'agreed_early', nextCheckWeek: 7 },
          },
        },
        {
          text: '准予弹性调整放学时段，挂钩以全场无杂音为达标前提',
          result: '班长认真地点了点头。那天晚自习你从走廊经过，教室里确实安静，只有翻书声。',
          effect: {
            cohesion: 1,
            studentsApply: { obedience: 2 },
            continueChain: { secondChoice: 'conditional_early', nextCheckWeek: 7 },
          },
        },
        {
          text: '表示该建议须统筹考量，暂维持原定作息日程',
          result: '班长"哦"了一声，没再说什么，轻轻带上门走了。后来几天你注意到，她见了你比以前更客气，但也更远了。',
          effect: {
            trustMap: { 3: -1 },
            endChain: true,
          },
        },
      ],
    },
  },

  // 没人来
  throat_lozenge_silent_s1: {
    id: 'chain_throat_silent_s1',
    title: '安静的走廊',
    segs: [
      { type: 'scene', text: '—— 走廊 · 课间 ——' },
      {
        type: 'narrator',
        text: '一周过去了，没人来提任何事。办公室门口安安静静的。走廊里学生见了你，问好的声音都短了一截，说完就加快脚步。',
      },
    ],
    choice: {
      prompt: '你打算怎么做？',
      options: [
        {
          text: '截住班长主动询问，鼓励大家坦陈近期对教学管理的诉求',
          result: '班长愣了一下，想了想说"也没什么……就是作业有点多"。她没敢看你。你让她回去再想想，有什么随时来说。',
          effect: {
            trustMap: { 3: 2 },
            continueChain: { secondChoice: 'reached_out', nextCheckWeek: 7 },
          },
        },
        {
          text: '主动微调本周作业配比，减少一套练习以缓解负担',
          result:
            '你在课上说"这周作业少一张卷子"。教室里安静了一秒，然后有人小声说了句"谢谢老师"。你没接话，但能感觉到气氛松了一点。',
          effect: {
            cohesion: 2,
            studentsApply: { mental: 1 },
            continueChain: { secondChoice: 'kindness', nextCheckWeek: 7 },
          },
        },
        {
          text: '保持既定管理节奏不变，继续按部就班推进',
          result: '你没再想这件事。只是后来去教室，学生的声音好像越来越小了。',
          effect: {
            trustMap: { 3: -2 },
            endChain: true,
          },
        },
      ],
    },
  },

  // ========== 润喉糖 W7 再验证 ==========

  // A. 答应了提前放学 → 验证是否守规矩
  throat_lozenge_agreed_early_ok_s2: {
    id: 'chain_throat_agreed_ok_s2',
    title: '提前十分钟',
    segs: [
      { type: 'scene', text: '—— 教室 · 晚自习 ——' },
      {
        type: 'narrator',
        text: '提前放学实行了两周，没人迟到，也没人提前收拾东西。有天你提前到教室，发现铃响之前所有人都在座位上看书，安静得很。',
      },
    ],
    choice: {
      prompt: '你心想——',
      options: [
        {
          text: '默许成效并继续保持该弹性机制，巩固守信氛围',
          result: '你没再多说什么。提前十分钟的默契就这么保持了下来，师生之间好像多了点什么。',
          effect: {
            cohesion: 2,
            endChain: true,
          },
        },
        {
          text: '顺水推舟跟进全班复习节奏，借良好势头巩固学风',
          result: '你在班会上提了句"时间自己安排好，有问题随时来问"。几个人点了点头。你翻了翻最近的作业，质量没降。',
          effect: {
            classGrades: 1,
            insightExp: 1,
            endChain: true,
          },
        },
      ],
    },
  },
  throat_lozenge_agreed_early_failed_s2: {
    id: 'chain_throat_agreed_failed_s2',
    title: '提前十分钟',
    segs: [
      { type: 'scene', text: '—— 教室 · 晚自习 ——' },
      {
        type: 'narrator',
        text: '提前放学没几天，就有人开始提前两分钟收拾书包，后来变成五分钟。有天晚自习还没结束，后排已经有人在小声商量等下去哪买宵夜。',
      },
    ],
    choice: {
      prompt: '你怎么处理？',
      options: [
        {
          text: '依约废除提前放学特许，全面恢复统一作息规程',
          result: '你在班会上宣布了决定，没人敢反驳。教室里安静了好几天，但你能感觉到有人在背后撇嘴。',
          effect: {
            studentsApply: { obedience: 2 },
            cohesion: -2,
            endChain: true,
          },
        },
        {
          text: '严肃警告早退浮躁苗头，明确最后维持试行期的底线',
          result: '你没取消，但把话撂下了。第二天就没人敢提前动了，不过那股子默契也淡了。',
          effect: {
            studentsApply: { obedience: 3 },
            cohesion: -1,
            endChain: true,
          },
        },
      ],
    },
  },

  // B. 讲条件（自习别吵）→ 验证条件是否达成
  throat_lozenge_conditional_early_ok_s2: {
    id: 'chain_throat_cond_ok_s2',
    title: '晚自习',
    segs: [
      { type: 'scene', text: '—— 走廊 · 晚自习 ——' },
      {
        type: 'narrator',
        text: '一周下来，晚自习确实安静了不少。你从走廊经过，只听见翻书和写字的声音，连咳嗽都压着。',
      },
    ],
    choice: {
      prompt: '你心想——',
      options: [
        {
          text: '履行承诺兑现弹性放学，肯定全班兑现约定的表现',
          result: '你在班上说了一句"这周表现不错"，没多解释。学生们听懂了，教室里有几个人悄悄交换了个眼神。',
          effect: {
            cohesion: 2,
            studentsApply: { obedience: 1 },
            endChain: true,
          },
        },
        {
          text: '表彰守纪成果，提出暂缓一周以防冲刺松懈',
          result: '你决定再观察一周。没人抱怨，教室里依旧安静。',
          effect: {
            studentsApply: { obedience: 2 },
            endChain: true,
          },
        },
      ],
    },
  },
  throat_lozenge_conditional_early_failed_s2: {
    id: 'chain_throat_cond_failed_s2',
    title: '晚自习',
    segs: [
      { type: 'scene', text: '—— 走廊 · 晚自习 ——' },
      {
        type: 'narrator',
        text: '第三天晚自习就有人在后排说话，声音不大，但你在走廊听得清清楚楚。你在门口站了一会儿，说话声停了，但没过多久又起来了。',
      },
    ],
    choice: {
      prompt: '你怎么处理？',
      options: [
        {
          text: '依约终止提前放学试点，按原定时间严格作息',
          result: '你推开门说了一句，教室里瞬间安静。没人看你，但每个人都坐直了。',
          effect: {
            studentsApply: { obedience: 2 },
            cohesion: -1,
            endChain: true,
          },
        },
        {
          text: '宽限一周观察考核期，勉励全班珍惜改善机会',
          result: '你没当场发作，只在门口说了这么一句。第二天晚自习安静了许多，但你不确定能持续多久。',
          effect: {
            cohesion: 1,
            endChain: true,
          },
        },
      ],
    },
  },

  // C. 主动找班长聊 / 释放善意 → 验证学生是否开始愿意开口
  throat_lozenge_reached_out_ok_s2: {
    id: 'chain_throat_reach_ok_s2',
    title: '小事',
    segs: [
      { type: 'scene', text: '—— 教室 · 课间 ——' },
      { type: 'narrator', text: '这周一下课，一个女生磨磨蹭蹭走到讲台前，手指绞着校服下摆。' },
      {
        type: 'dialogue',
        speaker: '女生',
        speakerType: 'student',
        text: '老师，教室后排的灯有点闪……眼睛不舒服，能不能找人修一下？',
      },
      { type: 'narrator', text: '事情很小，但她是主动来的。' },
    ],
    choice: {
      prompt: '你怎么回应？',
      options: [
        {
          text: '立即报请总务部门下午修缮灯管，保障学习硬件环境',
          result: '女生松了口气，说了声谢谢老师，转身跑了。第二天灯修好了，后排的学生抬头看了看灯，又看了看你。',
          effect: {
            cohesion: 2,
            endChain: true,
          },
        },
        {
          text: '及时落实报修，同时鼓励往后遇事即时反映',
          result: '女生点了点头。后来几天你留意到，来办公室问问题的人多了一两个。',
          effect: {
            cohesion: 1,
            trustMap: { 3: 1 },
            endChain: true,
          },
        },
      ],
    },
  },
  throat_lozenge_reached_out_failed_s2: {
    id: 'chain_throat_reach_failed_s2',
    title: '安静',
    segs: [
      { type: 'scene', text: '—— 教室 ——' },
      {
        type: 'narrator',
        text: '又过了一周，还是没人来。你站在讲台上，下面安安静静的，每个人都在看书，但你总觉得少了点什么。',
      },
    ],
    choice: {
      prompt: '你心想——',
      options: [
        {
          text: '借班会契机重申沟通渠道，鼓励课后随时找老师交流',
          result: '你在班会末尾轻描淡写地提了一句。几个人抬头看了你一眼，没什么表情。你知道这种事急不来。',
          effect: {
            cohesion: 1,
            endChain: true,
          },
        },
        {
          text: '保持从容从长计议，遵循师生互信构建的客观周期',
          result: '你没再提。润喉糖的事就这么过去了，像很多高中里的小事一样，没有下文，但你记得那盒糖。',
          effect: {
            endChain: true,
          },
        },
      ],
    },
  },

  // D. 释放善意（少布置一张卷子）→ 验证善意是否被回应
  throat_lozenge_kindness_ok_s2: {
    id: 'chain_throat_kindness_ok_s2',
    title: '一张纸条',
    segs: [
      { type: 'scene', text: '—— 办公室 · 课间 ——' },
      {
        type: 'narrator',
        text: '这周你少布置了一张卷子。第二天讲台上多了张纸条，压在粉笔盒下面。展开来还是那三个字的笔迹，这次写的是："老师，谢谢您少布置作业。"',
      },
      {
        type: 'narrator',
        text: '没有署名。你抬头扫了一眼教室，没人往这边看，但前排有两个女生交换了下眼神，又飞快低下头。',
      },
    ],
    choice: {
      prompt: '你怎么回应？',
      options: [
        {
          text: '课上平淡致谢来信，以默契互动开启交流通道',
          result:
            '你在讲题间隙说了句"纸条我看到了，谢谢"。教室里安静了一秒，有人偷偷笑了一下。你知道，话匣子开了一条缝。',
          effect: {
            cohesion: 2,
            endChain: true,
          },
        },
        {
          text: '妥善收存学生心意字条，继续低调专注教学本职',
          result: '你把纸条夹进教案里，什么也没说。有些感谢，不回应也是一种回应。',
          effect: {
            cohesion: 1,
            endChain: true,
          },
        },
        {
          text: '顺势倡导直面沟通，鼓励学生多提出建设性意见',
          result: '你补了一句。没人当场接话，但那天课间，有个学生磨蹭到讲台前，问了一道题。',
          effect: {
            cohesion: 2,
            trustMap: { 3: 1 },
            endChain: true,
          },
        },
      ],
    },
  },
  throat_lozenge_kindness_failed_s2: {
    id: 'chain_throat_kindness_failed_s2',
    title: '没有回应',
    segs: [
      { type: 'scene', text: '—— 教室 · 课间 ——' },
      {
        type: 'narrator',
        text: '你少布置了一张卷子，教室里安静了一下，也只是安静了一下。第二天讲台上什么都没有，和往常一样。',
      },
      {
        type: 'narrator',
        text: '那盒润喉糖之后再没有出现过。早读时你扫过讲台，粉笔盒压得整整齐齐，抽屉里也没有新纸条。',
      },
    ],
    choice: {
      prompt: '你心想——',
      options: [
        {
          text: '尊重自然节奏，按既定轨道扎实推进日常教学',
          result: '你没再提。照常上课，照常改作业，把这件事轻轻放下了。',
          effect: {
            endChain: true,
          },
        },
        {
          text: '开辟书面信箱互动渠道，欢迎大家随时投递意见',
          result: '你留了一句话。第二天讲台上还是空的，但几天后，你抽屉里多了一封没署名的信，写了点无关紧要的小事。',
          effect: {
            cohesion: 1,
            endChain: true,
          },
        },
        {
          text: '细查班级运转台账，检视教学关怀环节是否留有疏漏',
          result: '你翻了一遍班级日志，没看出什么。也许"少布置一张卷子"并不是他们想要的。',
          effect: {
            insightExp: 1,
            endChain: true,
          },
        },
      ],
    },
  },

  // ========== 错题本 W8 验证 ==========

  // 执行没走样
  mistake_book_ok_s1: {
    id: 'chain_mistake_ok_s1',
    title: '错题本',
    segs: [
      { type: 'scene', text: '—— 办公室 · 周五 ——' },
      {
        type: 'narrator',
        text: '周五收本子，大部分人记得工整，有人还按题型分了栏。一个学生交本子时补了句："老师，受力分析我记了三道差不多的，好像找到规律了。"',
      },
    ],
    choice: {
      prompt: '你怎么打算？',
      options: [
        {
          text: '肯定当前规范成效，调减检查频次以赋予更多自主权',
          result: '你翻了一圈，整体质量超出预期。宣布检查频率降低后，教室里明显松了口气，但没人抱怨——东西确实在做。',
          effect: {
            studentsApply: { mental: 2 },
            endChain: true,
          },
        },
        {
          text: '安排优异代表登台试讲，推广优秀错题复盘范式',
          result: '几个人抬头看了你一眼，有人面露难色，但也有人跃跃欲试。',
          effect: {
            cohesion: 1,
            studentsApply: { mental: -1 },
            continueChain: { secondChoice: 'student_teach', nextCheckWeek: 12 },
          },
        },
      ],
    },
  },

  // 执行走样
  mistake_book_failed_s1: {
    id: 'chain_mistake_failed_s1',
    title: '错题本',
    segs: [
      { type: 'scene', text: '—— 教室 · 周五 ——' },
      {
        type: 'narrator',
        text: '你突击收了本子。一半是前一天晚上补的，字迹潦草。有两本错题一模一样，连错的地方都一样。底下有人小声嘀咕："老师，作业都写不完，真没时间再抄一遍错题……"',
      },
    ],
    choice: {
      prompt: '你怎么处理？',
      options: [
        {
          text: '实事求是中止该机制，减轻无谓的案头抄写负荷',
          result:
            '你把本子发回去，直接宣布停止。有人意外地抬头看你，大概没想到你会认。教室里安静了几秒，然后有人小声说了句"谢谢老师"。',
          effect: {
            studentsApply: { mental: 3 },
            trustMap: { 3: 1 },
            endChain: true,
          },
        },
        {
          text: '调适策略收缩范围，仅针对核心瘸腿科目精准整理',
          result: '你想了想，全科目确实不现实。你让他们只整理最差的那一科，有人点头，有人没说话。',
          effect: {
            studentsApply: { mental: 2 },
            continueChain: { secondChoice: 'reduced_scope', nextCheckWeek: 12 },
          },
        },
        {
          text: '严抓执行落实度，要求限期保质保量补齐错题记录',
          result: '教室里的气氛一下子冷了。没人再说话，但你能感觉到几道目光压在桌面上。',
          effect: {
            studentsApply: { obedience: 2, mental: -3 },
            cohesion: -3,
            continueChain: { secondChoice: 'strict', nextCheckWeek: 12 },
          },
        },
      ],
    },
  },

  // ========== 错题本 W12 再验证（期中考试后） ==========

  // A. 让学生上台讲
  mistake_book_student_teach_ok_s2: {
    id: 'chain_mistake_teach_ok_s2',
    title: '讲题',
    segs: [
      { type: 'scene', text: '—— 教室 · 期中后 ——' },
      {
        type: 'narrator',
        text: '期中考试后翻成绩，几个上台讲过错题的学生，同类题型确实没再错。但你也注意到，有个女生上台时紧张得声音发抖，之后再也没主动交过错题本。',
      },
    ],
    choice: {
      prompt: '你怎么打算？',
      options: [
        {
          text: '改为自愿报名机制，重在保护学生的积极性与自信心',
          result: '你改了规矩，讲题变成自愿报名。上台的人少了，但讲的人都准备得认真，底下也有人听。',
          effect: {
            cohesion: 1,
            studentsApply: { mental: 1 },
            endChain: true,
          },
        },
        {
          text: '坚持全员轮流登台制度，借助实战磨砺心理素质',
          result: '你没改规矩。几次之后，上台的人确实不那么紧张了，但那个女生始终没再举手。',
          effect: {
            classGrades: 1,
            studentsApply: { mental: -1 },
            endChain: true,
          },
        },
      ],
    },
  },
  mistake_book_student_teach_failed_s2: {
    id: 'chain_mistake_teach_failed_s2',
    title: '讲题',
    segs: [
      { type: 'scene', text: '—— 教室 · 期中后 ——' },
      {
        type: 'narrator',
        text: '上台讲题慢慢变成了走形式，讲的人照着本子念，底下没人听。有学生在周记里写"浪费时间，不如自己做题"。',
      },
    ],
    choice: {
      prompt: '你怎么处理？',
      options: [
        {
          text: '叫停走过场的集中展示，退回自主查漏补缺模式',
          result: '你宣布讲题取消，教室里明显松了口气。错题本还在做，但不再有人上台。',
          effect: {
            studentsApply: { mental: 1 },
            endChain: true,
          },
        },
        {
          text: '下沉为四人小组内部研讨，提升微观层面的互动实效',
          result: '你把讲题改成了四人小组讨论，声音小了，但参与的人多了。',
          effect: {
            cohesion: 1,
            endChain: true,
          },
        },
      ],
    },
  },

  // B. 缩到薄弱科目
  mistake_book_reduced_scope_ok_s2: {
    id: 'chain_mistake_reduced_ok_s2',
    title: '错题本',
    segs: [
      { type: 'scene', text: '—— 办公室 · 期中后 ——' },
      {
        type: 'narrator',
        text: '只做薄弱科目后，质量明显好了。你翻了几本，有人开始写错误原因和解题思路，不只是抄题了。',
      },
    ],
    choice: {
      prompt: '你心想——',
      options: [
        {
          text: '固化此单科聚焦方案，保持稳定运转直至高考',
          result: '你没再调整。错题本制度就这么定了下来，不完美，但在运转。',
          effect: {
            classGrades: 1,
            endChain: true,
          },
        },
        {
          text: '指明梯度推进规划，待弱科见效后再行拓展',
          result: '你给学生留了个盼头。几个人点了点头，把本子收好了。',
          effect: {
            studentsApply: { mental: 1 },
            endChain: true,
          },
        },
      ],
    },
  },
  mistake_book_reduced_scope_failed_s2: {
    id: 'chain_mistake_reduced_failed_s2',
    title: '错题本',
    segs: [
      { type: 'scene', text: '—— 办公室 · 期中后 ——' },
      { type: 'narrator', text: '缩到一科还是有人抄。你翻开一本，和同桌的错处、笔迹、甚至涂改的位置都一模一样。' },
    ],
    choice: {
      prompt: '你怎么处理？',
      options: [
        {
          text: '默许抄录形式，寄望于动笔过手亦能留下些许痕迹',
          result: '你没再追究。抄的人至少过了一遍手，总比不做强。',
          effect: {
            classGrades: 1,
            studentsApply: { mental: 1 },
            cohesion: -1,
            endChain: true,
          },
        },
        {
          text: '全面取缔形式化本册，引导直面老师开展课后当面答疑',
          result: '你彻底停了错题本，改成课间和晚自习答疑。来问问题的人比你预想的多。',
          effect: {
            studentsApply: { mental: 2 },
            endChain: true,
          },
        },
      ],
    },
  },

  // C. 严查到底
  mistake_book_strict_ok_s2: {
    id: 'chain_mistake_strict_ok_s2',
    title: '错题本',
    segs: [
      { type: 'scene', text: '—— 教室 · 期中后 ——' },
      { type: 'narrator', text: '严打了两周，没人敢不交。错题本都工工整整，但你去教室转，发现上课抬头看你的人少了。' },
    ],
    choice: {
      prompt: '你心想——',
      options: [
        {
          text: '坚持规范核查底线，同时畅通个案求助渠道',
          result: '你在班上补了一句。没人接话，但那天晚自习后，有个学生磨蹭到最后来问了一道题。',
          effect: {
            studentsApply: { obedience: 1 },
            cohesion: -1,
            endChain: true,
          },
        },
        {
          text: '顺应考试节奏转换节点，下调核查频率释放减负信号',
          result: '你降低了频率，学生的脸色好了些。错题本还在做，质量没降。',
          effect: {
            studentsApply: { mental: 2 },
            cohesion: 1,
            endChain: true,
          },
        },
      ],
    },
  },
  mistake_book_strict_failed_s2: {
    id: 'chain_mistake_strict_failed_s2',
    title: '错题本',
    segs: [
      { type: 'scene', text: '—— 办公室 · 期中后 ——' },
      {
        type: 'narrator',
        text: '期中成绩出来，分数没涨，班级氛围倒闷了不少。有个学生在周记里写"每天光抄错题就抄到十二点，根本没时间做题"。',
      },
    ],
    choice: {
      prompt: '你怎么处理？',
      options: [
        {
          text: '坦承机制推进急躁，果断叫停错题作业以释放复习空间',
          result: '你在班上承认了。教室里安静了几秒，然后有人长长出了口气。',
          effect: {
            studentsApply: { mental: 3 },
            cohesion: 1,
            endChain: true,
          },
        },
        {
          text: '强调权责自负原则，将选择权交由学生个人承担',
          result: '你撂下这句话走了。后来交本子的人少了一半，但成绩也没见涨。',
          effect: {
            studentsApply: { obedience: 1, mental: -2 },
            cohesion: -2,
            endChain: true,
          },
        },
      ],
    },
  },
  zhang_haotian_stray_cat_ok_s1: {
    id: 'chain_zhang_haotian_stray_cat_ok_s1',
    title: '叛逆外壳下的柔软',
    segs: [
      { type: 'scene', text: '—— 教室 · 周一早读 ——' },
      {
        type: 'narrator',
        text: '周一早读，张昊天迟到了十五分钟。他推门进来时，你注意到他走路有点别扭——左脚落地时会顿一下。校服领子立着，但领口下面隐约能看到一块青紫色的痕迹。他没有看任何人，径直走到最后一排坐下，把书包往桌上一甩，趴下了。',
      },
      { type: 'narrator', text: '你走过去，在他桌边站了一会儿。他没有抬头。你闻到一股淡淡的药膏味——跌打损伤的那种。' },
      {
        type: 'narrator',
        text: '你在他桌边多站了一会儿。他始终没抬头，但握笔的手收紧了一下，指节发白。你知道他在等你先开口——或者等你走开。',
      },
    ],
    choice: {
      prompt: '张昊天身上的伤——你怎么处理？',
      options: [
        {
          text: '课间叫至办公室闭门谈话，直接查核伤情成因',
          result:
            '课间你把他叫到办公室，关上门。他靠在墙边，双手插兜，一副你随便问的表情。「脖子上的伤，怎么回事？」你问。他低头看了一眼领口，拉了拉校服：「打球撞的。」「张昊天。」你语气没变。沉默了大概十秒，他的肩膀塌了一点。不是认输，更像是累了。「我爸喝多了。」他说，声音很平，像在说别人的事。你把水杯推过去，他没接。办公室里安静了很久，窗外传来下课铃的声音。',
          effect: { trust: { 10: 3 }, insightExp: 1, endChain: true },
        },
        {
          text: '协调校医以例行体检为由核验伤情，转交对症跌打药膏',
          result:
            '你没有直接找他，而是让校医以「例行体检」的名义看看他。校医后来跟你说，左肋有淤青，不像是打球撞的。你谢了校医，心里有了底。下午你找了个理由让张昊天来办公室拿资料，顺便递给他一管药膏：「校医让转交的。」他接过去的时候手顿了一下，攥紧了，什么也没说就走了。但那天晚自习他没趴着，破天荒地做了二十分钟题。',
          effect: { trust: { 10: 2 }, studentMental: 1, endChain: true },
        },
        {
          text: '在其桌上留下关照便笺，静默表达坚实后盾的意愿',
          result:
            '你在他桌上放了一张纸条，写了六个字：「有事可以找我。」下午回来，纸条还在原位，没有回应。你以为石沉大海了。但第二天早读，你发现他座位上多了一杯热水——他来得很早，比你都早。你没有问，他也没有提。有些东西，不用说。',
          effect: { trust: { 10: 3 }, mental: 2, endChain: true },
        },
      ],
    },
  },
  he_mengyao_past_shadow_ok_s1: {
    id: 'chain_he_mengyao_past_shadow_ok_s1',
    title: '转学秘密',
    segs: [
      { type: 'scene', text: '—— 教室 · 午休 ——' },
      {
        type: 'narrator',
        text: '这周何梦瑶的状态又差了。午休时她没趴下，手机关了机塞在笔袋最里层，但她的手一直搁在拉链上，拉开一点，又推回去，反反复复。桌上摊着英语卷子，同一道完形填空她盯了十五分钟，笔尖没落过纸。',
      },
      {
        type: 'narrator',
        text: '下午体育课她请了假，留在教室。你路过时看见她坐在最后一排靠窗的位置，脸朝着窗外，校服袖子被她攥得皱成一团。你叫她名字，她肩膀猛地一缩，转过来时眼眶有点红，很快别开了脸。「老师，我没事。」声音比上次更哑。',
      },
    ],
    choice: {
      prompt: '何梦瑶的状态在持续变差，你怎么处理？',
      options: [
        {
          text: '引导至办公室闭门倾听，耐心等候其主动倾诉前情',
          result:
            '下课后你把她叫到办公室，倒了一杯温水放在她面前，没有急着问。她双手捧着杯子，盯着水面看了很久。办公室里只剩挂钟走针的声音。沉默了大概五分钟，她开口了，声音很轻：「老师，之前那个学校……有人在传我的照片。」她停了一下，「不是那种照片，是偷拍的，上课打瞌睡的那种，配了很难听的话。」她攥紧了杯子，「我以为换了个学校就没事了，可她们找到了我的新号。」你没有打断她。她说完，整个人像是被抽空了，肩膀慢慢塌下来。你递了张纸巾过去，她没接，但也没再别开脸。',
          effect: { trust: { 11: 4 }, studentMental: 2, endChain: true },
        },
        {
          text: '嘱托班长不着痕迹近距离陪伴，借同伴支持渡过难关',
          result:
            '你没有直接找她，而是把苏晚晴叫来，说何梦瑶这周状态不好，让你多留意，但别刻意。苏晚晴点头答应了。那天晚自习，你看到苏晚晴主动坐到了何梦瑶旁边，没说话，只是把自己的笔记推过去给她看。何梦瑶愣了一下，接了。两个人就这样安静地坐了一整节自习。临走时苏晚晴说了句「明天一起吃早饭」，何梦瑶没回答，但点了一下头。',
          effect: { trust: { 11: 2, 3: 2 }, cohesion: 2, endChain: true },
        },
        {
          text: '整理材料上报年级组，依托校际正规渠道协调解决骚扰',
          result:
            '你把情况整理了一下，报给了年级组长，说明有外校学生持续骚扰本班学生，申请通过学校层面协调处理。年级组长很重视，当天就联系了对方学校的德育处。何梦瑶知道后，表情很复杂——有松了一口气，也有点不安。「老师，会不会闹大……」「程序上的事交给我们，」你说，「你只管安心上课。」她咬了咬嘴唇，点了点头。那天下午她的手机一次都没拿出来过。',
          effect: { trust: { 11: 3 }, studentMental: 1, endChain: true },
        },
      ],
    },
  },
  zhou_zixuan_indie_game_ok_s1: {
    id: 'chain_zhou_zixuan_indie_game_ok_s1',
    title: '独立游戏梦想',
    segs: [
      { type: 'scene', text: '—— 办公室 · 开学第一周 ——' },
      {
        type: 'narrator',
        text: '寒假结束，新学期开学。周子轩的寒假作业照例只交了一半，但这次多了一样东西——一个U盘，压在作业本下面。你插上电脑，里面是《深海回声》的第一个可玩版本。像素风格，一个潜水员在深海里游动，收集发光的碎片。操作很简陋，但氛围感出奇地好。',
      },
      {
        type: 'narrator',
        text: '你玩了五分钟，潜水员被一个巨大的暗影吞掉了，屏幕变黑，浮出一行字：「有些黑暗不是用来战胜的，是用来穿过的。」',
      },
      {
        type: 'narrator',
        text: '你把U盘拔出来之前，又扫了一眼桌上那张摸底考成绩单——他的数学比上学期末掉了十四分。他站在你办公桌对面，手插在校服口袋里，目光在U盘和你之间来回瞟，嘴唇抿得很紧。你能看出来，他自己也心里没底。',
      },
    ],
    choice: {
      prompt: '周子轩给了你他的游戏demo，成绩也有波动。你怎么跟他谈？',
      options: [
        {
          text: '客观评析软件制作水平，同时严肃督促其交代数学学业',
          result:
            '你把U盘还给他，开门见山：「游戏我玩了，氛围感不错，但你的数学卷子做得很烂。」他缩了一下脖子，大概以为你要没收U盘。你没动他的东西，只是把卷子拍在桌上：「选择题空了四道，大题最后两道连过程都没写。你写代码的时候比这认真多了吧。」他没反驳，低头看着卷子，嘴角抿了一下。「游戏我不拦你，但分数你得自己交代。」你说。他点了点头，把卷子收走了。那天晚自习，他破天荒地做了整整一节数学卷子。',
          effect: { trust: { 4: 2 }, classGrades: 2, endChain: true },
        },
        {
          text: '肯定其技术开发能力，同时深入探讨家庭长辈的期许与矛盾',
          result:
            '你问了一句：「寒假做的？不错。但你奶奶知道你在做这个吗？」他的表情一下子僵了。沉默了一会儿，他说：「她说了，不务正业。」声音比平时低了八度。你没接话，等着。他又说：「她说我爸妈不管我，她管不了我，让我自生自灭。」你看着他的侧脸，第一次注意到他下颌线绷得很紧——那不是无所谓，是在硬撑。「你奶奶是担心你，」你说，「方式不对，但出发点是对的。」他没说话，但攥着U盘的手松了一些。',
          effect: { trust: { 4: 3 }, studentMental: 2, endChain: true },
        },
        {
          text: '递还介质并寄语保持专注，将评价留给学生自我领会',
          result:
            '你把U盘还给他，只说了一句「继续保持」。他显然没料到你会这么说，手里捏着U盘，站在原地愣了两秒。「就这？」他问，语气里带着点不信。「就这。」你说。他嘴角抽了一下，像是想笑又忍住了，转身走了。你知道，对周子轩这种把刺竖在外头的学生，最好的方式不是管，是让他知道你看见了，但不评判。至于成绩——你自己心里记着，下周开始上课多点他回答问题就行了。',
          effect: { trust: { 4: 2 }, classGrades: 1, endChain: true },
        },
      ],
    },
  },
  zhao_yiming_burnout_ok_s1: {
    id: 'chain_zhao_yiming_burnout_ok_s1',
    title: '凌晨两点的灯',
    segs: [
      { type: 'scene', text: '—— 教室 · 早读 ——' },
      {
        type: 'narrator',
        text: '早读铃响了两分钟，赵一鸣的座位还空着。你正要打电话给宿管，前门被推开了——他站在门口，脸色灰白，眼底的青黑色比半个月前更深，校服领子歪着，书包只挎了一边肩膀。他往座位走的时候脚步虚浮，手扶了一下课桌才站稳。',
      },
      {
        type: 'narrator',
        text: '第一节数学课，你讲函数图像的平移变换。讲到一半，你注意到后排的赵一鸣一直在点头——不是在听，是撑不住。他的眼皮一次次合上，又一次次撑开，笔尖在本子上拖出一道歪歪扭扭的线。你停了几秒看着他。他似乎察觉到了，猛地坐直，可不到一分钟，脑袋又一点一点沉下去，最后整个人趴在了桌上，肩膀微微起伏——是睡着了。',
      },
      {
        type: 'narrator',
        text: '你没有立刻叫醒他。旁边的孙浩宇犹豫着推了他一下，他没动。你又等了半分钟，走过去轻轻拍了拍他的胳膊。他抬起头，眼神涣散，额头上压出一道红印，嘴唇干裂起皮。「老师……」他声音发飘，显然还没完全醒，「我没睡，我就是……」后半句没说下去。你注意到他桌上没有早饭的痕迹——他大概又没吃。',
      },
    ],
    choice: {
      prompt: '赵一鸣上课撑不住趴下了，明显是长期睡眠不足加上没吃早饭。等下课你怎么跟他谈？',
      options: [
        {
          text: '指出透支身体的危害，明确责成调整过度熬夜的伪勤奋',
          result:
            '下课你把他叫到办公室，让他先喝了杯热水。他捧着杯子，手有点抖。「你的身体在替你喊停。」你说。他垂着眼，不说话。「凌晨两点睡，不吃早饭，你觉得是在努力，其实是在把自己烧干。」他没有反驳，也没有点头。你换了个说法：「你的错题本我看过，做得很认真。但你犯困的时候做的那些题，第二天全忘了——等于白做。」他的手攥紧了杯子。你站起来前说了一句：「从今天开始，十二点之前必须关灯。做不完的作业，我给你减。」他终于抬起头，眼眶是红的，但没有哭。',
          effect: { trust: { 6: 4 }, studentMental: 3, endChain: true },
        },
        {
          text: '携手科学统筹时间账本，将晚间低效耗时重构至白天高效期',
          result:
            '你拿了一张白纸，跟他一起算时间账：六点起床，七点到校，十二节课加自习，晚十点回宿舍。你把每个时段的学习效率标了出来——上午高、下午中、晚自习后期低。「你凌晨两点做的题，效率不到白天的三分之一。」你画了个圈，「把这两个小时挪到下午大课间，效果好三倍，还能多睡两小时。」他看着那张表，沉默了很久，最后说了一句：「老师，我怕睡早了做不完……」「做不完是作业的问题，不是你的问题。」你说。他点了点头，把那张表叠好，放进了口袋里。',
          effect: { trust: { 6: 3 }, classGrades: 2, studentMental: 2, endChain: true },
        },
        {
          text: '深入剖析盲目苦熬与方法对路的核心差异，解开死结',
          result:
            '你坐在他对面，没有先提作息的事。「赵一鸣，」你说，「你是不是觉得，自己已经很努力了，但成绩就是不动？」他的肩膀抖了一下，没有抬头。「我见过很多学生，」你说，「有些人真不努力，成绩差，那叫活该。但有些人拼了命，分数就是不动——这不叫你不行，这叫方法错了。」他终于开口，声音很哑：「那怎么改？」「这个我们慢慢来，」你说，「但第一条，活着才有资格谈努力。你把自己累垮了，谁来考你的试？」他嘴唇动了一下，嘴角有一个很小的弧度，算不上笑，但不是之前那种绷着的表情了。',
          effect: { trust: { 6: 3 }, mental: 2, endChain: true },
        },
      ],
    },
  },
  // ========== 以下 8 条为学生个人线第二幕（Kimi 剧情，2026-08-15 录入）==========
  lin_mobai_novel_ok_s1: {
    id: 'chain_lin_mobai_novel_ok_s1',
    title: '深蓝色笔记本',
    segs: [
      { type: 'scene', text: '—— 教室 · 月考前一天 ——' },
      {
        type: 'narrator',
        text: '明天月考。林墨白从下午开始就反复翻看同一页笔记，手指无意识地抠着笔杆。课间没出去，坐在座位上发呆，水杯盖拧开又拧上了三次。',
      },
      {
        type: 'narrator',
        text: '你走过去，她抬头看你，嘴唇动了动没出声。桌上摊着一张去年月考卷，分数那栏被涂改液盖掉了。',
      },
    ],
    choice: {
      prompt: '考前一天，你怎么办？',
      options: [
        {
          text: '避开大考压力话题，转而与其探讨文学手稿中的精彩转折',
          result:
            '她沉默几秒，从抽屉拿出深蓝色笔记本翻到一页递给你。你认真看了两分钟，说“这个转折很自然”。她抿了抿嘴没笑，但肩膀松了下来。那天晚自习她做错的题恢复到了正常水平。',
          effect: { trust: { 1: 4 }, studentMentalMap: { 1: 3 }, endChain: true },
        },
        {
          text: '轻拍肩膀给予常态鼓励，宽慰其轻装上阵发挥正常水平',
          result:
            '她点了点头，但你走开后她又开始反复翻那页笔记。月考成绩还是班里第一，但看到分数时没什么表情，只是把卷子叠好收起来。',
          effect: { endChain: true },
        },
        {
          text: '班级公开树立榜样标杆，号召全员学习其刻苦规范',
          result:
            '她低着头没吭声，握笔的手指发白。第二天考试她提前十五分钟交卷，成绩掉了八名。办公室里她站在你面前说“对不起”，然后就不说话了。',
          effect: { trust: { 1: -4 }, studentMentalMap: { 1: -3 }, endChain: true },
        },
      ],
    },
  },
  chen_haoran_art_ok_s1: {
    id: 'chain_chen_haoran_art_ok_s1',
    title: '画纸上的篮球场',
    segs: [
      { type: 'scene', text: '—— 办公室 · 下午 ——' },
      {
        type: 'narrator',
        text: '陈浩然的父亲来了。一个身材魁梧的男人，穿着洗得发白的夹克，坐在你对面时局促地搓着手：“老师，他是不是又不听话了？”',
      },
      {
        type: 'narrator',
        text: '你正要回答，陈浩然站在办公桌旁边低着头。他父亲一眼瞥到他校服口袋里露出一角的画本，伸手就抽了出来，翻开看了两页，脸色沉了下来。',
      },
    ],
    choice: {
      prompt: '他父亲盯着画本，你怎么做？',
      options: [
        {
          text: '接过画本向家长展示战术图谱，肯定其专项才华的实用价值',
          result:
            '你把画本翻到战术跑位那页：“他画篮球战术比有些教练画得还清楚。”他父亲张了张嘴，看了看儿子又看了看你，最后把画本放回桌上。陈浩然始终没抬头，但你看到他攥着的拳头松开了。',
          effect: { trust: { 2: 4 }, cohesion: 2, endChain: true },
        },
        {
          text: '主动转移现场焦点，将交谈重心引导至文化课复习保障上',
          result:
            '你说“先聊成绩的事吧”，把他父亲的注意力引开了。陈浩然趁机把画本塞回口袋。谈话结束后他走到门口，回头看了你一眼，嘴动了动，最后什么也没说。',
          effect: { endChain: true },
        },
        {
          text: '尊重家庭自主管教空间，由家长自行与孩子沟通定位',
          result:
            '他父亲把画本摔在桌上：“整天画这些有啥用！”陈浩然站在那里一动不动，脸上没有表情。他父亲走后，他把画本捡起来，撕了那几页塞进垃圾桶。',
          effect: { trust: { 2: -4 }, studentMentalMap: { 2: -3 }, endChain: true },
        },
      ],
    },
  },
  shen_zhixia_voice_ok_s1: {
    id: 'chain_shen_zhixia_voice_ok_s1',
    title: '范文与数学卷',
    segs: [
      { type: 'scene', text: '—— 办公室 · 中午 ——' },
      {
        type: 'narrator',
        text: '沈知夏来交周记，你翻开看了一眼。这周她写得很短，只有几行，最后一句是“我爸说写东西不能当饭吃”。字迹比平时用力，有几个字的笔划压得很重。',
      },
      {
        type: 'narrator',
        text: '她站在桌边等你看完，眼眶有点红但没有哭。她开口时声音很轻：“老师，我爸让我把网上的小说删了。”',
      },
    ],
    choice: {
      prompt: '她说父亲要她删掉小说，你怎么回应？',
      options: [
        {
          text: '倾听学生本人的内心抉择，再商讨家校沟通的解决路径',
          result:
            '她沉默了很久，然后说：“我不想删，但我不想让我爸生气。”你说：“先别急着删，我跟你爸聊聊？”她摇头：“不用了老师，我自己能处理。”她走的时候脚步比来时轻了一些，下午你看到她在课间偷偷打开手机，打了一段字又关掉了。',
          effect: { trust: { 5: 4 }, studentMentalMap: { 5: 3 }, endChain: true },
        },
        {
          text: '阐明家长苦心，引导现阶段将主力精力汇聚至统考复习',
          result:
            '她低下头，“嗯”了一声。你不确定她听进去了还是只是不想争辩。她走后你翻了翻她交的周记，最后一行被涂改液盖住了，隐约能看出原来写的是“可是我做不到”。',
          effect: { endChain: true },
        },
        {
          text: '从现实升学角度理性点拨，建议权衡轻重缓急',
          result:
            '她愣了一下，然后笑了笑：“老师说得对。”那个笑很淡，你几乎看不出表情变化。她走了之后你才发现，她把周记本留在了桌上——以前她都是自己收走的。',
          effect: { trust: { 5: -3 }, studentMentalMap: { 5: -2 }, endChain: true },
        },
      ],
    },
  },
  su_wanqing_burden_ok_s1: {
    id: 'chain_su_wanqing_burden_ok_s1',
    title: '班长也是人',
    segs: [
      { type: 'scene', text: '—— 办公室 · 放学后 ——' },
      {
        type: 'narrator',
        text: '放学后苏晚晴来交班务日志。你注意到她把日志放在桌上就往后退了一步，像是怕多待一秒就会被你留下来说话。她比上学期末瘦了一点，校服领口空了一圈。',
      },
      {
        type: 'narrator',
        text: '你翻开日志，最后一页的字迹比前面潦草了很多，有几处涂改。她站在桌边等你过目，手指无意识地揪着校服袖口。',
      },
    ],
    choice: {
      prompt: '你想跟她说什么？',
      options: [
        {
          text: '暂放公务日志，由衷关切其身心承载力与睡眠状况',
          result:
            '她没想到你会问这个，愣了几秒。然后低下头说：“还行……就是有时候躺着想事情。”你说：“班长也是人，扛不住的时候可以说。”她没接话，但点了点头。走到门口时她停了一下，回头说了句“老师，那个……谢谢”，声音很轻。',
          effect: { trust: { 3: 4 }, studentMentalMap: { 3: 3 }, endChain: true },
        },
        {
          text: '审核无误后批准早归休息，避免无谓占用其课余精力',
          result:
            '她说了句“好的老师”就走了。脚步声在走廊里渐渐远了。你看着日志上潦草的字迹，想叫住她再说点什么，但最后没开口。',
          effect: { endChain: true },
        },
        {
          text: '肯定其事务处理的日益严谨，勉励其继续做好标杆表率',
          result:
            '她“嗯”了一声，嘴角勉强扯了一下。第二天她在课间又多揽了一个收餐费的活。你听黄诗琪小声跟刘诗雨嘀咕：“班长是不是又瘦了？”',
          effect: { studentMentalMap: { 3: -2 }, trust: { 3: -1 }, endChain: true },
        },
      ],
    },
  },

  // ========== 刘诗雨（id:9）仓鼠 验证 W23 ==========
  liu_shiyu_soft_ok_s1: {
    id: 'chain_liu_shiyu_soft_ok_s1',
    title: '仓鼠',
    segs: [
      { type: 'scene', text: '—— 教室 · 课间 ——' },
      {
        type: 'narrator',
        text: '课间你路过刘诗雨座位，看到她正趴在桌上，肩膀一抖一抖的。旁边的黄诗琪在递纸巾，小声说着什么。你停下脚步，刘诗雨感觉到你在看她，抬起头擦了擦眼睛：“老师，我没事。”',
      },
      {
        type: 'narrator',
        text: '她鼻子红红的，桌上摊着一张数学卷子，最后一道大题还是空的。黄诗琪看了你一眼，用口型说了句“又想家了”。',
      },
    ],
    choice: {
      prompt: '她又哭了，你怎么做？',
      options: [
        {
          text: '搬椅落座静默陪伴，提供稳定的情绪依靠与安全感',
          result:
            '你坐下来，什么都没说。她低着头擦了一会儿眼泪，然后小声说：“老师，我妈今天给我打电话，说家里暖气坏了，突然就……”她没说完，但你懂了。你在她旁边坐了大概五分钟，直到她自己拿起笔开始做那道空着的大题。',
          effect: { trust: { 9: 4 }, studentMentalMap: { 9: 3 }, endChain: true },
        },
        {
          text: '拍肩安慰思家情绪，勉励其坚持克服阶段性困难',
          result:
            '她点了点头，“嗯”了一声。黄诗琪看了你一眼没说话。刘诗雨擦干眼泪拿起了笔，但那道大题她算了两遍都没算对，最后在卷子上画了个问号。',
          effect: { endChain: true },
        },
        {
          text: '提醒维护青年学子坚强面貌，注意公共场合仪态',
          result:
            '她赶紧擦了擦眼睛，低下头不说话了。黄诗琪瞪了你一眼——你不确定她是不是故意的。那之后刘诗雨再没在教室里哭过，但你发现她开始咬指甲了，十个指甲啃得坑坑洼洼。',
          effect: { trust: { 9: -4 }, studentMentalMap: { 9: -3 }, endChain: true },
        },
      ],
    },
  },

  // ========== 黄诗琪（id:7）传单 验证 W26 ==========
  huang_shiqi_stay_ok_s1: {
    id: 'chain_huang_shiqi_stay_ok_s1',
    title: '传单',
    segs: [
      { type: 'scene', text: '—— 走廊 · 放学后 ——' },
      {
        type: 'narrator',
        text: '放学后你在走廊尽头的窗边看到黄诗琪一个人站着，手里攥着手机，屏幕亮着但你离得远看不清。她听到脚步声回头，飞快地把手机塞进口袋：“老师，你也没走啊？”语气比平时轻了很多。',
      },
      {
        type: 'narrator',
        text: '她靠着窗台，手里无意识地撕着一张纸条，已经撕成了碎末。你走近时她把手攥了起来，纸屑藏在掌心里。',
      },
    ],
    choice: {
      prompt: '她一个人待着，你要不要说什么？',
      options: [
        {
          text: '驻足身侧静候其自主开口，不施加心理压迫',
          result:
            '沉默了大概一分钟。她先说话了，声音闷闷的：“老师，我爸妈昨晚吵架了，摔了东西。”你“嗯”了一声，没追问。她又沉默了一会儿说：“我其实不想走。”这次声音更轻了，像是说给自己听。你没接话，但她的肩膀慢慢松了下来。',
          effect: { trust: { 7: 4 }, studentMentalMap: { 7: 3 }, endChain: true },
        },
        {
          text: '劝导早些返舍休息，避免独处滋生消极心绪',
          result:
            '她“嗯”了一声，站直了身体。走了两步又回头：“老师，我没事啊。”语气恢复了平时的样子，但那个笑容比平时快了很多，也收得很快。',
          effect: { endChain: true },
        },
        {
          text: '建议既定规划既已明确便安心向前，无需徒增烦恼',
          result:
            '她嘴角抽了一下：“行吧。”然后头也不回地走了。第二天她来得格外早，化了一点淡妆——以前她不化妆的。课上她跟孙浩宇聊了一整节课的出国购物清单，笑得比谁都大声。',
          effect: { trust: { 7: -3 }, studentMentalMap: { 7: -3 }, endChain: true },
        },
      ],
    },
  },

  // ========== 王博文（id:8）举手 验证 W27 ==========
  wang_bowen_light_ok_s1: {
    id: 'chain_wang_bowen_light_ok_s1',
    title: '举手',
    segs: [
      { type: 'scene', text: '—— 教室 · 晚自习 ——' },
      {
        type: 'narrator',
        text: '晚自习时你巡到王博文那桌，看到他桌上除了作业还摊着一个小本子。你走近看了一眼——上面记着班里每个组员的错题进度，字迹工整，还用不同颜色的笔做了标记。',
      },
      {
        type: 'narrator',
        text: '他注意到你在看，赶紧要把本子合上。“老师，我就是……随便记记。”他的声音很小，但不像上次那么慌了。',
      },
    ],
    choice: {
      prompt: '他在默默做事，你怎么回应？',
      options: [
        {
          text: '认可其错题台账管理方法，建议推广给全班组长借鉴',
          result:
            '他愣了一下，然后小声说“行”。第二天他把本子整理了一遍，在课间递给了苏晚晴。苏晚晴翻了两页，抬头看了他一眼说“谢谢”。他“嗯”了一声就回了座位，但你看到他坐下时嘴角弯了一下。',
          effect: { trust: { 8: 3 }, cohesion: 3, endChain: true },
        },
        {
          text: '点头赞许其踏实作风，鼓励继续做好组内服务',
          result:
            '他说了句“好的老师”，然后把本子收进了抽屉。后来你还是从苏晚晴那里听到，他一直在帮第三组整理错题——但没跟别人提过。',
          effect: { trust: { 8: 1 }, endChain: true },
        },
        {
          text: '提醒统筹兼顾，晚自习首要任务仍应聚焦个人题型攻坚',
          result:
            '他“哦”了一声，把本子塞进书包。之后几天他还是安静地坐在角落，但桌上只剩课本和试卷了。你路过时他抬头看了你一眼，又很快低下去了。',
          effect: { trust: { 8: -3 }, studentMentalMap: { 8: -2 }, endChain: true },
        },
      ],
    },
  },

  // ========== 孙浩宇（id:12）沉默 验证 W28 ==========
  sun_haoyu_silence_ok_s1: {
    id: 'chain_sun_haoyu_silence_ok_s1',
    title: '沉默',
    segs: [
      { type: 'scene', text: '—— 操场 · 体育课 ——' },
      {
        type: 'narrator',
        text: '体育课你在操场边站了一会儿。孙浩宇在打篮球，跟平时一样闹，进了球还冲陈浩然比了个手势。但你注意到他休息时一个人走到场边喝水，没有像往常一样凑到人群里。',
      },
      {
        type: 'narrator',
        text: '他坐在看台阶上，把水杯放在膝盖上，盯着操场发了一会儿呆。然后掏出手机看了一眼，又放回口袋。表情说不上低落，但确实不像平时那个一刻不停说话的孙浩宇。',
      },
    ],
    choice: {
      prompt: '他独处的样子让你想跟他说点什么？',
      options: [
        {
          text: '坐于身旁点破其迎合包袱，接纳其真实的安静自我',
          result:
            '他扭头看你，愣了一下。你接着说：“你知道吧，你不说话的时候，大家也不会觉得你不在。”他没接话，低头拧水瓶盖子。拧了好一会儿，他才开口：“老师，你是第一个跟我说这种话的。”他的声音很轻，没有一点平时贫嘴的影子。',
          effect: { trust: { 12: 4 }, studentMentalMap: { 12: 3 }, endChain: true },
        },
        {
          text: '借球场上的出色表现自然搭话，维系平等交流',
          result:
            '他咧嘴一笑：“那是，手感来了挡不住。”然后站起来拍拍裤子跑了回去。你看他跑回去的样子跟平时没什么两样，但刚才独坐的那几分钟像是没发生过。',
          effect: { endChain: true },
        },
        {
          text: '以老朋友方式亲切打趣，试图化解其独处的沉闷感',
          result:
            '他“嗨”了一声，跳起来：“老师你这话说的，我那叫蓄力！”然后跑回球场大声嚷嚷起来。但你走开时回头看了一眼——他又停下了动作，站在三分线外没动。',
          effect: { trust: { 12: -3 }, studentMentalMap: { 12: -2 }, endChain: true },
        },
      ],
    },
  },
};

// ============ 核心函数 ============

// 创建链式事件状态
export function createChainState(state, chainData) {
  return {
    id: `chain_${chainData.type}_${Date.now()}`,
    type: chainData.type,
    firstChoice: chainData.firstChoice,
    secondChoice: null,
    stage: 1,
    checkWeek: chainData.checkWeek,
    status: 'active', // active | checking | ended
    branch: null,
    history: [{ week: state.weekIndex, action: 'created', choice: chainData.firstChoice }],
  };
}

// 评估链式事件的分支（dared/silent 或 ok/failed）
function _evaluateChainBranch(chain, state) {
  const students = state.students || [];
  const avgMental =
    students.length > 0 ? students.reduce((s, st) => s + (st.stats?.mental || 0), 0) / students.length : 60;
  const avgObedience =
    students.length > 0 ? students.reduce((s, st) => s + (st.stats?.obedience || 0), 0) / students.length : 60;
  const cohesion = state.cohesion || 50;

  if (chain.type === 'throat_lozenge') {
    if (chain.stage === 1) {
      // W5：学生敢不敢来开口，取决于第一次选择和班级凝聚力
      switch (chain.firstChoice) {
        case 'silent_accept':
          return cohesion >= 55 ? 'dared' : 'silent';
        case 'public_joke':
          return cohesion >= 45 ? 'dared' : 'silent';
        case 'ignored':
          return cohesion >= 70 ? 'dared' : 'silent';
        default:
          return 'silent';
      }
    }
    if (chain.stage === 2) {
      // W7：根据第二次选择验证不同内容
      switch (chain.secondChoice) {
        case 'agreed_early':
          return avgObedience >= 55 ? 'ok' : 'failed';
        case 'conditional_early':
          return avgObedience >= 50 ? 'ok' : 'failed';
        case 'reached_out':
          return cohesion >= 50 ? 'ok' : 'failed';
        case 'kindness':
          return cohesion >= 45 ? 'ok' : 'failed';
        default:
          return 'failed';
      }
    }
  }

  if (chain.type === 'mistake_book') {
    if (chain.stage === 1) {
      // W8：执行是否走样
      switch (chain.firstChoice) {
        case 'forced':
          return avgMental >= 48 ? 'ok' : 'failed';
        case 'voluntary':
          return avgMental >= 55 && cohesion >= 48 ? 'ok' : 'failed';
        case 'skipped':
          return null; // 不推行，不验证
        default:
          return 'failed';
      }
    }
    if (chain.stage === 2) {
      // W12：期中后再验证
      switch (chain.secondChoice) {
        case 'student_teach':
          return cohesion >= 50 ? 'ok' : 'failed';
        case 'reduced_scope':
          return avgMental >= 45 ? 'ok' : 'failed';
        case 'strict':
          return avgMental >= 40 ? 'ok' : 'failed';
        default:
          return 'failed';
      }
    }
  }

  if (
    [
      'zhang_haotian_stray_cat',
      'he_mengyao_past_shadow',
      'zhou_zixuan_indie_game',
      'zhao_yiming_burnout',
      'lin_mobai_novel',
      'chen_haoran_art',
      'shen_zhixia_voice',
      'su_wanqing_burden',
      'liu_shiyu_soft',
      'huang_shiqi_stay',
      'wang_bowen_light',
      'sun_haoyu_silence',
    ].includes(chain.type)
  ) {
    // 个人线（Kimi 剧情）：单一 followup，固定走 ok 分支
    return 'ok';
  }

  return null;
}

// 检查链式事件是否到了验证周，返回 { updatedChains, followup }
// followup 为需要推入叙事队列的后续事件（segs + choice），options 已注入 _chainId
export function checkChainEvents(state, settledWeek) {
  const chains = state.chainStates || [];
  let followup = null;
  let updatedChains = chains;

  for (let i = 0; i < chains.length; i++) {
    const chain = chains[i];
    if (chain.status !== 'active') continue;
    if (chain.checkWeek !== settledWeek) continue;

    const branch = _evaluateChainBranch(chain, state);

    // 不需要验证（如错题本选了"不推行"），直接结束
    if (!branch) {
      updatedChains = updatedChains.map((c, idx) =>
        idx === i
          ? { ...c, status: 'ended', history: [...c.history, { week: settledWeek, action: 'ended_no_check' }] }
          : c
      );
      continue;
    }

    // 查找后续事件
    let eventKey;
    if (chain.stage === 1) {
      eventKey = `${chain.type}_${branch}_s1`;
    } else {
      eventKey = `${chain.type}_${chain.secondChoice}_${branch}_s2`;
    }
    const event = chainFollowupEvents[eventKey];

    if (event) {
      // 给 options 注入 _chainId，供 handleWeekChoice 定位
      followup = {
        ...event,
        choice: {
          ...event.choice,
          options: event.choice.options.map((opt) => ({
            ...opt,
            effect: { ...opt.effect, _chainId: chain.id },
          })),
        },
      };
      updatedChains = updatedChains.map((c, idx) =>
        idx === i
          ? {
              ...c,
              status: 'checking',
              branch,
              history: [...c.history, { week: settledWeek, action: 'checking', branch }],
            }
          : c
      );
      break; // 一周只触发一个链式后续事件
    }
  }

  return { updatedChains, followup };
}

// 处理后续事件选项中的链式操作（continueChain / endChain）
export function applyChainChoice(state, effect) {
  let chains = [...(state.chainStates || [])];
  const targetId = effect._chainId;

  if (effect.endChain && targetId) {
    chains = chains.map((c) =>
      c.id === targetId
        ? { ...c, status: 'ended', history: [...c.history, { week: state.weekIndex, action: 'ended_by_choice' }] }
        : c
    );
  }

  if (effect.continueChain && targetId) {
    chains = chains.map((c) => {
      if (c.id !== targetId) return c;
      return {
        ...c,
        status: 'active',
        stage: c.stage + 1,
        secondChoice: effect.continueChain.secondChoice || c.secondChoice,
        checkWeek: effect.continueChain.nextCheckWeek,
        branch: null,
        history: [
          ...c.history,
          {
            week: state.weekIndex,
            action: 'continued',
            secondChoice: effect.continueChain.secondChoice,
            nextCheck: effect.continueChain.nextCheckWeek,
          },
        ],
      };
    });
  }

  return chains;
}
