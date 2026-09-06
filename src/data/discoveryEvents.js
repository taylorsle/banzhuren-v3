// ============================================================================
// discoveryEvents — 深度对话发现场景（链式触发事件）
//
// 为以下学生的深度对话提供"发现"入口：
//   已有 deepTalks 但缺发现场景的 6 名学生：
//     林墨白(1) perfectionism / 沈知夏(5) writing_poetry / 赵一鸣(6) burnout
//     陈浩然(2) wrist_injury / 张昊天(10) stray_cat / 何梦瑶(11) transfer_secret
//   新增 deepTalks 的 5 名学生：
//     苏晚晴(3) leadership_burnout / 黄诗琪(7) refuses_abroad / 王博文(8) invisible
//     刘诗雨(9) separation_anxiety / 孙浩宇(12) class_clown_mask
//
// 格式：chainTriggerEvents，effect 含 discoverSecret: { studentId, key }
// 设计原则：真实克制、只写老师可观察到的、单次数值变化不超过±5
// ============================================================================

export const discoveryChainEvents = {
  // ========== 1. 林墨白（id 1）—— perfectionism：完美主义崩溃 ==========
  // W6 第一次月考后，办公室发现她在手背上掐出月牙印
  linmobai_perfectionism: {
    id: 'chain_linmobai_perfectionism',
    type: 'linmobai_perfectionism',
    triggerWeek: 6,
    condition: (state) => (state.examCount || 0) >= 1,
    involvedStudents: [1],
    title: '月牙印',
    segs: [
      { type: 'scene', text: '—— 办公室 · 月考后周一下午 ——' },
      {
        type: 'narrator',
        text: '林墨白来交月考分析表。你接过表的时候，注意到她右手手背上有四个红色的月牙印，排得很整齐——是指甲掐出来的。她发现你在看，很快把手缩到袖子里。',
      },
      { type: 'narrator', text: '月考她考了年级第三。但她的表情不像是考了第三该有的样子。' },
    ],
    choice: {
      prompt: '你怎么处理？',
      options: [
        {
          text: '留意并关切询问其手部异样缘由',
          result:
            '她愣了一下，下意识攥紧了拳头。「没事……不小心划的。」她低着头，声音比平时还小。你没追问，但她在办公室多站了两秒，像是在等你说点什么。',
          effect: { trustMap: { 1: 2 }, discoverSecret: { studentId: 1, key: 'perfectionism' } },
        },
        {
          text: '卷面批注预约面谈，为其预留缓冲与沟通台阶',
          result:
            '她看到批语的时候，手指捏着纸角，捏了好几秒。第二天早读前，她在你办公室门口站了一会儿，最后敲门进来了。',
          effect: { trustMap: { 1: 3 }, discoverSecret: { studentId: 1, key: 'perfectionism' } },
        },
        {
          text: '肯定既有出色位次，启发其辩证看待成绩起伏',
          result:
            '她的肩膀缩了一下，嘴角动了动，像是想说什么，最后只说了句「还可以更好」。她走的时候，手一直缩在袖子里。',
          effect: { trustMap: { 1: -1 }, studentMental: -2, discoverSecret: { studentId: 1, key: 'perfectionism' } },
        },
      ],
    },
  },

  // ========== 2. 陈浩然（id 2）—— wrist_injury：手腕伤势 ==========
  // W10 体育课后，发现他右手腕缠着绷带，但他用左手写字
  chenhaoran_wrist: {
    id: 'chain_chenhaoran_wrist',
    type: 'chenhaoran_wrist',
    triggerWeek: 10,
    condition: null,
    involvedStudents: [2],
    title: '缠着绷带的手腕',
    segs: [
      { type: 'scene', text: '—— 教室 · 体育课后 ——' },
      {
        type: 'narrator',
        text: '体育课结束，你路过教室时看到陈浩然在座位上换衣服。他的右手腕缠着一圈绷带，缠得不专业，但缠了好几层。你进来的时候他很快拉下袖子，但动作比平时慢了半拍。',
      },
      { type: 'narrator', text: '你想起上周篮球训练赛，他中途下场过一次，说是"扭了一下"。' },
    ],
    choice: {
      prompt: '你怎么做？',
      options: [
        {
          text: '严肃查验其手腕绑扎情况，评估实际损伤程度',
          result:
            '他犹豫了一下，还是伸出了手。绷带解开，手腕外侧有一块淤青，不像是扭伤——更像是磕的。他看你表情变了，赶紧说"打球撞的"。你不确定是不是真的。',
          effect: { trustMap: { 2: 2 }, discoverSecret: { studentId: 2, key: 'wrist_injury' } },
        },
        {
          text: '询问是否系训练赛旧疾，督促其及时就医治疗',
          result:
            '他挠了挠头，笑了一下：「没事儿老师，过两天就好了。」但他说"过两天就好了"的时候，手指不自觉地转了一下手腕——疼的。',
          effect: { trustMap: { 2: 1 }, discoverSecret: { studentId: 2, key: 'wrist_injury' } },
        },
        {
          text: '不当面追问，课后向体育专业教师核查实际伤情',
          result:
            '体育老师说："上次训练赛他确实中途下来了，说是手腕旧伤。但他不让说，说怕影响保送评估。"体育老师顿了一下。"他爸对他挺严的。"',
          effect: { insightExp: 3, discoverSecret: { studentId: 2, key: 'wrist_injury' } },
        },
      ],
    },
  },

  // ========== 3. 沈知夏（id 5）—— writing_poetry：练习册上写小说 ==========
  // W8 巡堂时发现她练习册空白处密密麻麻写着小字
  shenzhixia_writing: {
    id: 'chain_shenzhixia_writing',
    type: 'shenzhixia_writing',
    triggerWeek: 8,
    condition: null,
    involvedStudents: [5],
    title: '练习册上的秘密',
    segs: [
      { type: 'scene', text: '—— 教室 · 晚自习巡堂 ——' },
      {
        type: 'narrator',
        text: '晚自习巡堂时，你走到沈知夏旁边。她低着头在看数学练习册——但练习册的空白处写满了密密麻麻的小字，不是解题过程，像是某种段落。你走近时她飞快地翻了一页，但已经来不及了。',
      },
      { type: 'narrator', text: '你瞥到的几个字是："她站在天台上，风把裙摆吹成一面旗。"然后是一行被划掉的句子。' },
    ],
    choice: {
      prompt: '你怎么反应？',
      options: [
        {
          text: '叩桌提示回归数学，给其自律收整留出体面',
          result:
            '她抬头看你，脸一下子白了。你只是点了点练习册，意思是"先做数学"。她飞快地点头，把练习册翻到正确的那页。但你走开的时候，她用笔在那些字上面涂了好几层。',
          effect: { trustMap: { 5: 1 }, discoverSecret: { studentId: 5, key: 'writing_poetry' } },
        },
        {
          text: '顺畅巡视而过，课后再行查验作业实质状况',
          result:
            '你没停，继续往前走。但第二天收作业时，你特意翻了翻她的练习册——那些小字已经被涂黑了，但还能看出痕迹。笔迹很认真，不像是随手写的。',
          effect: { insightExp: 2, discoverSecret: { studentId: 5, key: 'writing_poetry' } },
        },
        {
          text: '课后约至办公室谈心，深入了解其文稿创作动机',
          result:
            '她来的时候手一直攥着校服下摆。你问她在写什么，她沉默了好久，说了一句"就是……写着玩的"。声音很轻，像是在等你说"以后别写了"。',
          effect: { trustMap: { 5: 2 }, discoverSecret: { studentId: 5, key: 'writing_poetry' } },
        },
      ],
    },
  },

  // ========== 4. 赵一鸣（id 6）—— burnout：努力型崩溃 ==========
  // W9 早读发现他在打瞌睡，桌上摊着做了大半的卷子，日期写的是昨天
  zhaoyiming_burnout: {
    id: 'chain_zhaoyiming_burnout',
    type: 'zhaoyiming_burnout',
    triggerWeek: 9,
    condition: null,
    involvedStudents: [6],
    title: '凌晨的卷子',
    segs: [
      { type: 'scene', text: '—— 教室 · 早读 ——' },
      {
        type: 'narrator',
        text: '早读课，全班在背书。你走到第三排靠门的位置，赵一鸣的头一点一点的，眼皮在打架。他桌上摊着一张物理卷子，写到了最后一题——卷头写着日期，是昨天的。角落里还有一张英语卷子，也是昨天的，已经做完了。',
      },
      {
        type: 'narrator',
        text: '你想起他上周期中考试又退了五名。成绩单发下去那天，他把试卷叠得很整齐，放进书包最里层。',
      },
    ],
    choice: {
      prompt: '你怎么处理？',
      options: [
        {
          text: '拍肩唤醒并令其移步后排站读，以防早读持续萎靡',
          result:
            '他猛地站起来，椅子刮出一声尖响，全班都回头看。他的脸涨得通红，拿着书站到教室后面。你注意到他站着的时候还在微微晃——不是不想站直，是真的很困。',
          effect: { management: 1, trustMap: { 6: -1 }, discoverSecret: { studentId: 6, key: 'burnout' } },
        },
        {
          text: '唤至走廊平和摸底作息，叮嘱规律作息之重',
          result:
            '他站在走廊里，双手垂着，像个犯错误的小孩。你说"几点睡的"，他顿了一下说"十二点多"。但他的黑眼圈比"十二点多"该有的要深。你没拆穿，只是说"早点睡"。',
          effect: { trustMap: { 6: 2 }, discoverSecret: { studentId: 6, key: 'burnout' } },
        },
        {
          text: '暂收夜间试卷，课后当面剖析疲劳战术的得与失',
          result:
            '你把卷子收走了。他愣了一下，张了张嘴，什么也没说。课后他来办公室，站在你桌前，低着头。你翻开卷子给他看——最后一题的解题过程写了一半，思路是对的，但写到一半明显撑不住了，字迹从工整变成潦草。',
          effect: { trustMap: { 6: 3 }, discoverSecret: { studentId: 6, key: 'burnout' } },
        },
      ],
    },
  },

  // ========== 5. 张昊天（id 10）—— stray_cat：喂流浪猫 ==========
  // W14 晚自习巡堂发现他不在教室，后门找到他在喂猫
  zhanghaotian_cat: {
    id: 'chain_zhanghaotian_cat',
    type: 'zhanghaotian_cat',
    triggerWeek: 14,
    condition: null,
    involvedStudents: [10],
    title: '晚自习失踪',
    segs: [
      { type: 'scene', text: '—— 教学楼后门 · 晚自习 ——' },
      {
        type: 'narrator',
        text: '晚自习巡堂，最后一排中间空着——张昊天不在。你在走廊找了一圈，最后在教学楼后门看到他蹲在花坛边。一只橘猫正在他手边吃东西。他从口袋里掏出猫粮，倒在地上，动作很轻。',
      },
      {
        type: 'narrator',
        text: '橘猫看见你，竖起耳朵。张昊天也回头了，脸上的表情从柔软一瞬间切回了那副惯常的无所谓。',
      },
    ],
    choice: {
      prompt: '你怎么反应？',
      options: [
        {
          text: '平静以猫咪长势搭话，打破防备对立壁垒',
          result:
            '他愣了一下，显然没想到你会这么说。"……还行。"他站起来，拍了拍裤子上的灰。嘴角动了一下，像是想笑又忍住了。橘猫在他脚边蹭了蹭，才慢悠悠地走了。',
          effect: { trustMap: { 10: 3 }, discoverSecret: { studentId: 10, key: 'stray_cat' } },
        },
        {
          text: '就事论事核查擅离职守原由，严肃考勤常规',
          result:
            '"上厕所。"他面不改色。你看了看花坛边的猫粮残渣，又看看他。他沉默了两秒，补了一句："顺带喂了个猫。"语气里带着一种"你爱怎么处分怎么处分"的劲。',
          effect: { trustMap: { 10: 1 }, discoverSecret: { studentId: 10, key: 'stray_cat' } },
        },
        {
          text: '暂不现场问责，以静制动观察其后续日常举动',
          result:
            '你走了。第二天早读，你发现他桌上多了一包没拆的猫粮——像是放在那儿的。你没收了，他看了你一眼，什么也没说。但晚自习他又溜出去了。',
          effect: { trustMap: { 10: -1 }, management: 1, discoverSecret: { studentId: 10, key: 'stray_cat' } },
        },
      ],
    },
  },

  // ========== 6. 何梦瑶（id 11）—— transfer_secret：转学秘密 ==========
  // W16 午休发现她盯着手机脸色发白
  hemengyao_phone: {
    id: 'chain_hemengyao_phone',
    type: 'hemengyao_phone',
    triggerWeek: 16,
    condition: null,
    involvedStudents: [11],
    title: '午休的手机',
    segs: [
      { type: 'scene', text: '—— 教室 · 午休 ——' },
      {
        type: 'narrator',
        text: '午休时间，教室里大部分人在趴着睡。你从前门看了一眼，何梦瑶坐在座位上，低着头看手机。她的脸色很白，手指在屏幕上停着，像是在看什么让她不知道该怎么回复的消息。',
      },
      {
        type: 'narrator',
        text: '你走近的时候，她飞快地把手机扣在桌上，抬头看你。她的嘴唇抿得很紧，眼眶有一圈红——不是刚哭过，是在忍。',
      },
    ],
    choice: {
      prompt: '你怎么做？',
      options: [
        {
          text: '提醒午休保持熄屏安静，督促规范设备使用',
          result:
            '她点了点头，把手机塞进桌兜。声音很轻地说了句"对不起"。你走了，但回头看了一眼——她的手在桌兜里攥着手机，指节发白。',
          effect: { management: 1, discoverSecret: { studentId: 11, key: 'transfer_secret' } },
        },
        {
          text: '关切询问身体健康状况，探查异常神色诱因',
          result:
            '她愣了一下，像是在想要不要说实话。最后说了一句"没事，就是没睡好"。你注意到她说完之后，手指无意识地碰了一下手机屏幕——又亮了。你瞥到一行字，是某条社交平台的消息通知。',
          effect: { trustMap: { 11: 2 }, discoverSecret: { studentId: 11, key: 'transfer_secret' } },
        },
        {
          text: '午间暂不惊扰，留待下午在办公室开展专项疏导',
          result:
            '下午她来了，坐在你对面，双手放在膝盖上。你说"中午看到你看手机，脸色不太好"。她沉默了很久，说了一句"老师，有些事我不知道该跟谁说"。',
          effect: { trustMap: { 11: 3 }, discoverSecret: { studentId: 11, key: 'transfer_secret' } },
        },
      ],
    },
  },

  // ========== 7. 苏晚晴（id 3）—— leadership_burnout：班长崩溃 ==========
  // W8 月考后，频繁出错
  suwanqing_burnout: {
    id: 'chain_suwanqing_burnout',
    type: 'suwanqing_burnout',
    triggerWeek: 8,
    condition: (state) => (state.examCount || 0) >= 1,
    involvedStudents: [3],
    title: '频频出错',
    segs: [
      { type: 'scene', text: '—— 教室 · 周三早读 ——' },
      {
        type: 'narrator',
        text: '早读收作业，苏晚晴像往常一样记名单。你路过时扫了一眼——她把王博文的名字写成了"王博闻"，又把刘诗雨的学号记错了。她自己没发现。',
      },
      {
        type: 'narrator',
        text: '这已经是这周第三次了。周一她忘了收英语作业，周二班会流程少了一个环节。她的黑眼圈不是化妆能遮住的了。',
      },
    ],
    choice: {
      prompt: '你怎么处理？',
      options: [
        {
          text: '课后叫至办公室谈心，关怀其近期疲惫与心理承载',
          result:
            '她来了，坐得笔直，双手放在膝盖上。"老师，我没事的，月考成绩确实不太理想，我会调整的。"她说得很快，像是背好的台词。但你看到她的指甲在掌心掐出了印子。',
          effect: { trustMap: { 3: 2 }, discoverSecret: { studentId: 3, key: 'leadership_burnout' } },
        },
        {
          text: '班会调整班务分工机制，分流工作以减轻班长重负',
          result:
            '你在班会上宣布了调整。苏晚晴愣了一下——她的嘴角动了一下，像是想说什么，最后只是点了点头。下课后她来问你"老师是不是觉得我做得不好"，声音很稳，但手指在搓袖口。',
          effect: { trustMap: { 3: 1 }, cohesion: 2, discoverSecret: { studentId: 3, key: 'leadership_burnout' } },
        },
        {
          text: '默默代为修正登记差错，维持班务表面运转',
          result:
            '你拿起笔，把她写错的名字改了过来。她看到了，脸红了一下，小声说了句"对不起"。但第二天，她又把张昊天的名字漏了。你意识到这不是粗心的问题。',
          effect: { discoverSecret: { studentId: 3, key: 'leadership_burnout' } },
        },
      ],
    },
  },

  // ========== 8. 黄诗琪（id 7）—— refuses_abroad：不愿出国 ==========
  // W10 走廊听到她和母亲打电话争吵
  huangshiqi_abroad: {
    id: 'chain_huangshiqi_abroad',
    type: 'huangshiqi_abroad',
    triggerWeek: 10,
    condition: null,
    involvedStudents: [7],
    title: '走廊里的电话',
    segs: [
      { type: 'scene', text: '—— 走廊 · 课间 ——' },
      {
        type: 'narrator',
        text: '课间你去接水，走到走廊拐角时听到一个声音——是黄诗琪。她靠在窗边打电话，声音压得很低，但你能听清几个词："……我不去……你凭什么替我决定……他根本不管……"然后是一声很重的吸气声。',
      },
      {
        type: 'narrator',
        text: '她挂了电话，攥着手机站了几秒。你走过去的时候，她已经挂上了那副惯常的无所谓表情，拨了一下头发。"老师，怎么了？"语气跟刚才判若两人。',
      },
    ],
    choice: {
      prompt: '你怎么反应？',
      options: [
        {
          text: '坦陈偶遇通话碎片，提供开诚布公的对话入口',
          result:
            '她的表情僵了一瞬，随即恢复了。"没什么，就是我妈催我办签证。"她耸了耸肩，嘴角带着一丝刺。但她的另一只手在校服口袋里攥着什么。',
          effect: { trustMap: { 7: 2 }, discoverSecret: { studentId: 7, key: 'refuses_abroad' } },
        },
        {
          text: '敏锐关照其低落情绪，表明随时倾听支持的立场',
          result:
            '她看了你一眼，像是在判断你是不是认真的。最后说了一句"谢谢老师"，语气比平时少了那股刺。她走了之后，你看到窗台上留了一道指甲划过的痕迹。',
          effect: { trustMap: { 7: 3 }, studentMental: 1, discoverSecret: { studentId: 7, key: 'refuses_abroad' } },
        },
        {
          text: '避谈家庭私事，提醒按时归班专注听讲',
          result:
            '她"哦"了一声，转身走了。走了两步又停下来，回头看了你一眼，嘴唇动了动，最后什么也没说。那天下午她上课格外安静，没有跟旁边的人说话。',
          effect: { discoverSecret: { studentId: 7, key: 'refuses_abroad' } },
        },
      ],
    },
  },

  // ========== 9. 王博文（id 8）—— invisible：透明人 ==========
  // W12 作业本写错名字 + 课堂提问僵住
  wangbowen_invisible: {
    id: 'chain_wangbowen_invisible',
    type: 'wangbowen_invisible',
    triggerWeek: 12,
    condition: null,
    involvedStudents: [8],
    title: '写错的名字',
    segs: [
      { type: 'scene', text: '—— 办公室 · 批改作业 ——' },
      {
        type: 'narrator',
        text: '你在批改物理作业，翻到一本字迹工整的——选做题都做了，思路很清楚。但名字栏写的是"苏晚晴"。你翻了翻学号，是王博文的。',
      },
      {
        type: 'narrator',
        text: '你想起昨天上课提问，点到他的时候，他站起来，嘴唇动了动，什么也没说出来。你让他坐下了。后来你看了一眼他的卷子——那道题他写了正确答案，只是没说出口。',
      },
    ],
    choice: {
      prompt: '你怎么处理？',
      options: [
        {
          text: '课后单独退还作业，委婉提醒其端正署名细节',
          result:
            '他接过去看到名字栏，脸一下子红了。"啊……对不起老师，我写错了。"他的声音很小，手指搓着裤缝。你没追问，但他在办公室站了好一会儿才走。',
          effect: { trustMap: { 8: 2 }, discoverSecret: { studentId: 8, key: 'invisible' } },
        },
        {
          text: '协助扶正署名并批注褒奖，给予无声认可',
          result:
            '第二天发作业时，他翻开本子看到那行字，愣了很久。他抬头看了你一眼，嘴唇动了动，像是想说什么，最后只是低下头。但那天的课，他坐得比平时直了一些。',
          effect: { trustMap: { 8: 3 }, studentMental: 2, discoverSecret: { studentId: 8, key: 'invisible' } },
        },
        {
          text: '课堂再次创造发言契机，耐心等候其完整作答',
          result:
            '你在课上又点了他。他站起来，沉默了五秒。你等着，没催。最后他说了——声音很小，但答案是对的。坐下的时候，他的手在发抖，但嘴角有一点点不易察觉的弧度。',
          effect: { trustMap: { 8: 3 }, cohesion: 1, discoverSecret: { studentId: 8, key: 'invisible' } },
        },
      ],
    },
  },

  // ========== 10. 刘诗雨（id 9）—— separation_anxiety：偷养仓鼠 ==========
  // W6 宿舍检查发现仓鼠笼
  liushiyu_hamster: {
    id: 'chain_liushiyu_hamster',
    type: 'liushiyu_hamster',
    triggerWeek: 6,
    condition: null,
    involvedStudents: [9],
    title: '宿舍检查',
    segs: [
      { type: 'scene', text: '—— 女生宿舍 · 周四晚检查 ——' },
      {
        type: 'narrator',
        text: '宿舍例行检查，你走进刘诗雨的房间。其他床铺都整洁，只有她的床底下传来一阵细微的窸窣声。你弯腰看了一眼——一个鞋盒，戳了几个洞，里面垫着碎纸。打开来，是一只圆滚滚的仓鼠，正在跑轮上跑。',
      },
      { type: 'narrator', text: '她站在你身后，看到你打开鞋盒，整个人开始发抖。"老师……对不起……"声音已经带了哭腔。' },
    ],
    choice: {
      prompt: '你怎么处理？',
      options: [
        {
          text: '安抚其惊慌情绪，坐下耐心倾听违规寄养始末',
          result:
            '她坐在床边，双手绞在一起，眼泪一颗一颗地掉。你把鞋盒盖好，放在桌上。"它叫什么名字？""团子。"她说的时候，声音碎了一下。',
          effect: { trustMap: { 9: 3 }, studentMental: 2, discoverSecret: { studentId: 9, key: 'separation_anxiety' } },
        },
        {
          text: '阐明寄宿纪律公约，要求明确认识安全规范',
          result:
            '她点头点得很急，眼泪同时掉了下来。"我知道……对不起……你别告诉我妈，求你了。"她说了两遍"求你了"。你意识到这件事对她来说不只是违规那么简单。',
          effect: { trustMap: { 9: 1 }, discoverSecret: { studentId: 9, key: 'separation_anxiety' } },
        },
        {
          text: '暂收违规宠物保障卫生，通知次日赴办公室面商处置',
          result:
            '她看着你把鞋盒拿走，整个人像是被抽空了。她没再说话，也没再哭，只是呆呆地站着。第二天她来办公室的时候，眼睛肿了一圈。',
          effect: {
            trustMap: { 9: -1 },
            studentMental: -2,
            discoverSecret: { studentId: 9, key: 'separation_anxiety' },
          },
        },
      ],
    },
  },

  // ========== 11. 孙浩宇（id 12）—— class_clown_mask：开心果的孤独 ==========
  // W14 放学后发现他一个人坐在教室
  sunhaoyu_alone: {
    id: 'chain_sunhaoyu_alone',
    type: 'sunhaoyu_alone',
    triggerWeek: 14,
    condition: null,
    involvedStudents: [12],
    title: '空教室',
    segs: [
      { type: 'scene', text: '—— 教室 · 放学后 ——' },
      {
        type: 'narrator',
        text: '放学后你回教室拿东西，灯还亮着。孙浩宇一个人坐在最后一排靠门的位置，双手搁在桌上，一动不动。没有手机，没有书，就那么坐着。他的表情跟平时判若两人——没有笑，没有闹，脸上什么表情都没有。',
      },
      {
        type: 'narrator',
        text: '你推门的声音让他回过头来。他看到是你，脸上"唰"地浮起一个笑："哟，老师还没走呢！"——笑来得很快，快到像是条件反射。',
      },
    ],
    choice: {
      prompt: '你怎么反应？',
      options: [
        {
          text: '直指其疲惫伪装，表达对真实自我的接纳与关照',
          result:
            '他的笑僵在脸上。沉默了三四秒，他低下头，手指在桌面上划了一下。"老师你今天怎么这么……"他没说完。那个"笑"还没完全垮掉，但底下已经空了。',
          effect: { trustMap: { 12: 4 }, studentMental: 1, discoverSecret: { studentId: 12, key: 'class_clown_mask' } },
        },
        {
          text: '关切询问未归寝原由，了解是否存在现实困扰',
          result:
            '"在思考人生！——开玩笑的。"他站起来伸了个懒腰，动作比平时夸张了一倍。但你说"不回宿舍"的时候，他停了一拍。"就是……不太想回去。"这次没有笑。',
          effect: { trustMap: { 12: 2 }, discoverSecret: { studentId: 12, key: 'class_clown_mask' } },
        },
        {
          text: '引导卸下嬉笑防线，诚挚探问内心遭遇的难处',
          result:
            '他的笑卡了一下，像是齿轮咬错了。然后他搓了搓脸，再放下来的时候，笑没了。"老师，你怎么突然这样啊。"他说这话的时候声音很低，不像平时那个大嗓门的孙浩宇。',
          effect: { trustMap: { 12: 3 }, discoverSecret: { studentId: 12, key: 'class_clown_mask' } },
        },
      ],
    },
  },
};

export default discoveryChainEvents;
