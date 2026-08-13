// 学生数据 - 12名高三学生
// trustMax: 信任上限，不同性格的学生能与老师建立的信任深度不同
//   100 - 容易亲近、尊重老师的学生
//   85  - 有自己想法但能建立良好关系
//   70  - 性格戒备、难以完全敞开心扉
export default [
  {
    id: 1,
    name: "林墨白",
    gender: "女",
    seat: "第一排·靠窗",
    tags: ["学霸", "沉默寡言", "完美主义"],
    personality: "表面冷淡，内心敏感，对自己要求极高，不允许失败。",
    background: "出身教师家庭，母亲是语文老师，从小接受严格教育。初中时曾因一次考试失利而崩溃过。",
    stats: { grades: 95, mental: 70, obedience: 85, potential: 80 },
    trustMax: 100,
    hidden: { trauma: "考试焦虑", secret: "偷偷在写小说" }
  },
  {
    id: 2,
    name: "陈浩然",
    gender: "男",
    seat: "最后一排·靠门",
    tags: ["体育生", "阳光", "成绩吊车尾"],
    personality: "开朗热情，讲义气，但缺乏耐心，坐不住。对学习提不起兴趣。",
    background: "校篮球队队长，体育特长保送名额的有力竞争者，但文化成绩是硬伤。",
    stats: { grades: 35, mental: 90, obedience: 55, potential: 60 },
    trustMax: 85,
    hidden: { trauma: "害怕让父亲失望", secret: "其实很喜欢画画" }
  },
  {
    id: 3,
    name: "苏晚晴",
    gender: "女",
    seat: "第三排·中间",
    tags: ["班长", "热心", "压力大"],
    personality: "责任心极强，事事追求完美，习惯把所有压力扛在自己身上。",
    background: "从高一开始就是班长，老师眼中的得力助手。最近因为模考成绩下滑而焦虑。",
    stats: { grades: 88, mental: 55, obedience: 95, potential: 85 },
    trustMax: 100,
    hidden: { trauma: "害怕辜负期待", secret: "偷偷喜欢着隔壁班的男生" }
  },
  {
    id: 4,
    name: "周子轩",
    gender: "男",
    seat: "第二排·中间",
    tags: ["聪明但懒", "游戏宅", "毒舌"],
    personality: "智商很高，但缺乏学习动力，上课睡觉、作业抄答案。嘴上不饶人，其实心地不坏。",
    background: "父母常年在外做生意，跟着奶奶长大。初中时拿过奥数一等奖，后来就荒废了。",
    stats: { grades: 62, mental: 80, obedience: 40, potential: 95 },
    trustMax: 70,
    hidden: { trauma: "感觉被父母抛弃", secret: "在做独立游戏开发" }
  },
  {
    id: 5,
    name: "沈知夏",
    gender: "女",
    seat: "第四排·靠窗",
    tags: ["文艺少女", "敏感", "偏科"],
    personality: "温柔细腻，多愁善感，语文和英语极好，但数学物理一塌糊涂。",
    background: "父亲是大学中文系教授，从小耳濡目染。梦想是成为作家，但家人希望她学理科。",
    stats: { grades: 72, mental: 65, obedience: 75, potential: 78 },
    trustMax: 85,
    hidden: { trauma: "家庭期望与自我的冲突", secret: "在网上发表小说，有不少读者" }
  },
  {
    id: 6,
    name: "赵一鸣",
    gender: "男",
    seat: "第三排·靠门",
    tags: ["努力型", "内向", "自卑"],
    personality: "非常勤奋刻苦，但成绩总是上不去，因此越来越不自信。很少说话。",
    background: "农村出身，靠自己的努力考进重点高中。总觉得自己比不上城里的同学。",
    stats: { grades: 68, mental: 45, obedience: 90, potential: 70 },
    trustMax: 100,
    hidden: { trauma: "自卑心理", secret: "每天学到凌晨两点" }
  },
  {
    id: 7,
    name: "黄诗琪",
    gender: "女",
    seat: "第二排·靠门",
    tags: ["富家女", "公主病", "八卦"],
    personality: "家境优渥，有点娇生惯养，喜欢八卦和打扮。但本质不坏，关键时刻很仗义。",
    background: "父亲是企业家，母亲全职太太。家里已经安排好了出国读书的后路。",
    stats: { grades: 58, mental: 85, obedience: 60, potential: 55 },
    trustMax: 85,
    hidden: { trauma: "父母关系不和", secret: "其实不想出国" }
  },
  {
    id: 8,
    name: "王博文",
    gender: "男",
    seat: "第四排·中间",
    tags: ["老实人", "中等生", "透明人"],
    personality: "性格温和，没什么存在感，成绩不上不下。几乎从不惹麻烦。",
    background: "普通工薪家庭，父母对他期望不高也不低。他自己也没什么特别的目标。",
    stats: { grades: 70, mental: 75, obedience: 80, potential: 65 },
    trustMax: 100,
    hidden: { trauma: "没有自我", secret: "偷偷崇拜着班长苏晚晴" }
  },
  {
    id: 9,
    name: "刘诗雨",
    gender: "女",
    seat: "第一排·中间",
    tags: ["乖乖女", "爱哭", "依赖心强"],
    personality: "听话懂事，但心理比较脆弱，遇到挫折容易哭。很依赖老师和家长。",
    background: "独生女，从小被保护得很好。第一次住校，很不适应。",
    stats: { grades: 82, mental: 40, obedience: 92, potential: 75 },
    trustMax: 100,
    hidden: { trauma: "分离焦虑", secret: "偷偷养了一只仓鼠在宿舍" }
  },
  {
    id: 10,
    name: "张昊天",
    gender: "男",
    seat: "最后一排·中间",
    tags: ["叛逆", "打架", "讲义气"],
    personality: "桀骜不驯，经常违反纪律，是老师们头疼的对象。但对兄弟很讲义气。",
    background: "父母离异，跟着父亲生活。父亲脾气暴躁，经常打骂他。初中时曾被学校记过。",
    stats: { grades: 40, mental: 60, obedience: 25, potential: 72 },
    trustMax: 70,
    hidden: { trauma: "家庭暴力", secret: "在照顾邻居家的流浪猫" }
  },
  {
    id: 11,
    name: "何梦瑶",
    gender: "女",
    seat: "第五排·靠窗",
    tags: ["转学生", "神秘", "独来独往"],
    personality: "刚转来不久，总是独来独往，没人了解她的过去。看起来很成熟。",
    background: "从外地转学过来，原因不明。成绩忽上忽下，不稳定。",
    stats: { grades: 75, mental: 50, obedience: 70, potential: 82 },
    trustMax: 70,
    hidden: { trauma: "校园霸凌阴影", secret: "之前的学校出过事才转学的" }
  },
  {
    id: 12,
    name: "孙浩宇",
    gender: "男",
    seat: "第五排·靠门",
    tags: ["开心果", "话痨", "小聪明"],
    personality: "班级里的活宝，爱讲笑话，总能逗大家开心。有点小聪明但不用在正道上。",
    background: "家里开小卖部的，从小就会来事儿。成绩不好不坏，老师又爱又恨。",
    stats: { grades: 60, mental: 92, obedience: 50, potential: 68 },
    trustMax: 85,
    hidden: { trauma: "害怕被忽视", secret: "其实是为了引起注意才搞笑" }
  }
]
