// 结局分类（实际判定逻辑在gameState.js的checkEnding中）
export default [
  {
    id: "ending_elite",
    name: "桃李满天下",
    type: "best",
    description: "全班发挥出色，多人考入顶尖学府。你成为了传说中的名师。",
    condition: "全班平均分 > 600，凝聚力 > 80"
  },
  {
    id: "ending_warm",
    name: "温暖的回忆",
    type: "good",
    description: "也许成绩不是最好的，但这一年成为了所有人最珍贵的回忆。",
    condition: "凝聚力 > 90"
  },
  {
    id: "ending_growth",
    name: "各自的成长",
    type: "normal",
    description: "每个人都找到了自己的方向，走向了不同的未来。",
    condition: "完成全部剧情"
  },
  {
    id: "ending_burnout",
    name: "心力交瘁",
    type: "bad",
    description: "你耗尽了自己的精力，却没能改变什么。",
    condition: "精神力或体力长期低于20"
  },
  {
    id: "ending_chaos",
    name: "失控的班级",
    type: "bad",
    description: "班级彻底失控，你被调离了岗位。",
    condition: "班级凝聚力 < 20"
  }
]
