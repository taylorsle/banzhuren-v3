// 开场剧情
export default [
  {
    id: "intro_name_input",
    type: "name_input",
    text: "请先输入你的姓名：",
    defaultName: "叶无忧"
  },
  {
    id: "intro_subject_choice",
    type: "subject_choice",
    text: "请选择你任教的学科："
  },
  {
    id: "intro_1",
    type: "narrator",
    text: "九月一日，星期一。清晨的阳光穿过梧桐树的枝叶，在柏油路上投下斑驳的光影。"
  },
  {
    id: "intro_2",
    type: "narrator",
    text: "你站在「明川市第一中学」的校门前，深吸了一口气。"
  },
  {
    id: "intro_3",
    type: "narrator",
    text: "作为一名刚毕业的师范生，你被分配到这所省重点高中，担任高三（7）班的班主任。"
  },
  {
    id: "intro_4",
    type: "narrator",
    text: "高三……这是一个承载着无数梦想与压力的字眼。而你，将成为这四十多名学生这一年里最重要的人。"
  },
  {
    id: "intro_5",
    type: "narrator",
    text: "你整理了一下衬衫领口，迈步走进了校园。"
  },
  {
    id: "intro_6",
    type: "scene",
    text: "—— 行政楼 · 年级主任办公室 ——"
  },
  {
    id: "intro_7",
    type: "dialogue",
    speaker: "李主任",
    speakerType: "teacher",
    text: "来了？坐吧。"
  },
  {
    id: "intro_8",
    type: "narrator",
    text: "办公桌后面坐着一位五十岁上下的男人，头发已经有些花白，戴着一副金丝眼镜，目光锐利。"
  },
  {
    id: "intro_9",
    type: "dialogue",
    speaker: "李主任",
    speakerType: "teacher",
    text: "我是高三年级主任李国华。欢迎你加入明川一中。"
  },
  {
    id: "intro_10",
    type: "dialogue",
    speaker: "李主任",
    speakerType: "teacher",
    text: "你是教__SUBJECT__的__PLAYER_SURNAME__老师吧？你的简历我看过，不错，年轻有为。高三（7）班正好缺个__SUBJECT__老师，你来了正好补上。"
  },
  {
    id: "intro_11",
    type: "dialogue",
    speaker: "李主任",
    speakerType: "teacher",
    text: "高三（7）班……说实话，这个班情况有点复杂。上学期换了两个班主任，学生情绪不太稳定。"
  },
  {
    id: "intro_12",
    type: "dialogue",
    speaker: "李主任",
    speakerType: "teacher",
    text: "班里有几个尖子生是冲清北的苗子，但也有几个让所有老师都头疼的主儿。你要有心理准备。"
  },
  {
    id: "intro_12_choice",
    type: "choice",
    text: "你怎么回应？",
    options: [
      { text: "「请主任放心，我会全力以赴的。」", effect: { teaching: 0, insight: 0, management: 1, cohesion: 0 } },
      { text: "「请问这个班主要的问题是什么？」", effect: { teaching: 0, insight: 1, management: 0, cohesion: 0 } },
      { text: "「我想先了解一下学生的情况。」", effect: { teaching: 0, insight: 2, management: 0, cohesion: 0 } }
    ]
  },
  {
    id: "intro_13_confident",
    type: "dialogue",
    speaker: "李主任",
    speakerType: "teacher",
    text: "好，有干劲是好事。不过我提醒你——光有热情不够，高三的学生比你想的复杂。"
  },
  {
    id: "intro_13_inquire",
    type: "dialogue",
    speaker: "李主任",
    speakerType: "teacher",
    text: "嗯，问题是多方面的。有几个学生底子差、纪律也松，但最关键的是——人心散了。你去了就知道了。"
  },
  {
    id: "intro_13_students",
    type: "dialogue",
    speaker: "李主任",
    speakerType: "teacher",
    text: "想了解学生是好事。不过我得说——名册上的只是数字，真正的学生，要你自己去认识。"
  },
  {
    id: "intro_14",
    type: "dialogue",
    speaker: "李主任",
    speakerType: "teacher",
    text: "你的办公室在三楼302，和其他几位高三班主任在一起。课表和学生名册都已经放在你桌上了，你去看看吧。"
  },
  {
    id: "intro_15",
    type: "dialogue",
    speaker: "李主任",
    speakerType: "teacher",
    text: "第一节课是八点的早读，你先去教室和同学们见个面吧。记住——"
  },
  {
    id: "intro_16",
    type: "dialogue",
    speaker: "李主任",
    speakerType: "teacher",
    text: "高三这一年，成绩很重要，但……人更重要。"
  },
  {
    id: "intro_17",
    type: "narrator",
    text: "李主任说完这句话，镜片后的目光似乎柔和了一瞬。"
  },
  {
    id: "intro_18",
    type: "scene",
    text: "—— 教学楼 · 三楼走廊 ——"
  },
  {
    id: "intro_19",
    type: "narrator",
    text: "你捧着学生名册，沿着走廊向高三（7）班的教室走去。"
  },
  {
    id: "intro_20",
    type: "narrator",
    text: "早读的铃声还没响，但每个教室里都已经传出了朗朗的读书声。空气中弥漫着粉笔灰和青春混合的味道。"
  },
  {
    id: "intro_21",
    type: "narrator",
    text: "走到7班门口，你停下脚步，深吸一口气。"
  },
  {
    id: "intro_22",
    type: "narrator",
    text: "透过门上的玻璃窗，你能看到教室里三三两两坐着的学生。有的在埋头看书，有的在交头接耳，还有的趴在桌上补觉。"
  },
  {
    id: "intro_23",
    type: "narrator",
    text: "这就是你未来一年要朝夕相处的学生们。"
  },
  {
    id: "intro_24_choice",
    type: "choice",
    text: "你推开门，走进了教室。",
    options: [
      { text: "面带微笑，走上讲台", effect: { teaching: 0, insight: 0, management: 0, cohesion: 1 } },
      { text: "表情严肃，先扫视全班", effect: { teaching: 0, insight: 0, management: 2, cohesion: -1 } },
      { text: "轻轻敲了敲门，引起注意", effect: { teaching: 0, insight: 1, management: 1, cohesion: 0 } }
    ]
  },
  {
    id: "intro_25_smile",
    type: "narrator",
    text: "你脸上带着温和的笑容走上讲台，教室里的声音渐渐小了下去，气氛比预想的要轻松一些。"
  },
  {
    id: "intro_25_serious",
    type: "narrator",
    text: "你表情严肃地扫视了一圈，教室里瞬间安静下来，交头接耳的声音戛然而止。几个学生不自觉地坐直了身子。"
  },
  {
    id: "intro_25_knock",
    type: "narrator",
    text: "你轻轻敲了敲门，教室里的声音渐渐小了下去。学生们转过头看向你，目光里带着几分好奇。"
  },
  {
    id: "intro_26",
    type: "narrator",
    text: "你将手中的名册放在讲桌上，深吸一口气，迎向那些或好奇、或漠然、或审视的目光。"
  },
  {
    id: "intro_27",
    type: "dialogue",
    speaker: "你",
    speakerType: "self",
    text: "同学们早上好。我是你们的新班主任，从今天起，将由我来带领大家走完高三这一年。"
  },
  {
    id: "intro_28",
    type: "dialogue",
    speaker: "你",
    speakerType: "self",
    text: "我叫__PLAYER_NAME__，是你们的__SUBJECT__老师兼班主任。"
  },
  {
    id: "intro_29",
    type: "narrator",
    text: "你在黑板上写下了自己的名字。粉笔与黑板摩擦，发出熟悉的「沙沙」声。"
  },
  {
    id: "intro_30",
    type: "dialogue",
    speaker: "你",
    speakerType: "self",
    text: "接下来的一年，希望我们能一起努力，不留遗憾。"
  },
  {
    id: "intro_31",
    type: "narrator",
    text: "台下响起了稀稀拉拉的掌声。"
  },
  {
    id: "intro_32",
    type: "narrator",
    text: "你注意到——"
  },
  {
    id: "intro_33",
    type: "narrator",
    text: "第一排靠窗的女生低着头，笔尖在笔记本上快速写着什么，似乎完全没在听。"
  },
  {
    id: "intro_34",
    type: "narrator",
    text: "最后一排靠门的男生趴在桌上睡觉，校服盖在头上。"
  },
  {
    id: "intro_35",
    type: "narrator",
    text: "第三排中间的女生坐得笔直，目光专注地看着你，手里还拿着一个小本子在记录什么。"
  },
  {
    id: "intro_36",
    type: "narrator",
    text: "还有几个学生在下面小声议论着什么，时不时瞟你一眼。"
  },
  {
    id: "intro_37_choice",
    type: "choice",
    text: "第一次见面，你想先做什么？",
    options: [
      { text: "点名认识一下全班同学", effect: { teaching: 1, insight: 1, management: 0, cohesion: 1 } },
      { text: "先立规矩，说明班级纪律", effect: { teaching: 0, insight: 0, management: 2, cohesion: -1 } },
      { text: "让大家做自我介绍", effect: { teaching: 0, insight: 1, management: 0, cohesion: 2 } }
    ]
  },
  {
    id: "intro_38_callroll",
    type: "narrator",
    text: "你拿起讲台上的名册，开始一个一个地点名。每点到一个名字，就抬头看一眼对应的学生，努力把名字和脸对上。学生们的回答有响亮的，有细声细气的，也有懒洋洋的。点名结束，早读的铃声适时响起。"
  },
  {
    id: "intro_38_rules",
    type: "narrator",
    text: "你清了清嗓子，开始说明班级纪律——迟到、旷课、作业、自习课纪律……一条一条讲得很清楚。教室里很安静，不少学生低着头，不知道在想什么。规矩说完，早读的铃声适时响起。"
  },
  {
    id: "intro_38_introduce",
    type: "narrator",
    text: "你让大家轮流做个简单的自我介绍。一开始还有些拘谨，后来渐渐活跃起来，有人说爱好，有人说理想，也有人只说了名字就坐下了。教室里的气氛轻松了不少。轮完一圈，早读的铃声适时响起。"
  },
  {
    id: "intro_39",
    type: "narrator",
    text: "你拿起讲台上的__SUBJECT__课本，翻到第一页。"
  },
  {
    id: "intro_40",
    type: "narrator",
    text: "高三的第一天，就这样开始了。"
  },
  {
    id: "intro_end",
    type: "system",
    text: "【开场剧情结束】\n\n你已经正式成为高三（7）班的班主任。\n接下来，你可以通过右侧的操作面板来安排每天的工作。\n记住——你的每一个选择，都可能改变这些学生的命运。"
  }
]
