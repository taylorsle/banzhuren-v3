// 结局分类（实际判定逻辑在 gameState.js 的 checkEnding 中）
// 判定口径（与 checkEnding 保持一致）：
//   综合分 finalScore = classGrades × 0.3 + 高考映射分 × 0.7
//   高考映射分 = (平均分 - 300) / 4.5，钳制在 0~100
//   燃尽标记 isBurnout = state.burnoutRisk === true（班级 avgMental 连续 3 周 < 45 或老师 mental 连续 2 周 < 30）
// 主结局维度（自上而下命中）：
//   elite : finalScore > 62 且 cohesion > 70
//   warm  : cohesion > 80（未命中 elite 时）
//   growth: finalScore > 44（未命中 elite/warm 时）
//   chaos : cohesion < 20（未命中前三档时，即 finalScore ≤ 44）
//   growth: 其余情况兜底（finalScore ≤ 44 且 cohesion ≥ 20）
// 每个主结局再按 isBurnout 拆分为 normal / burnout 两套文本。
export default [
  {
    id: 'ending_elite',
    name: '桃李满天下',
    type: 'best',
    description:
      '全班发挥出色，多人考入顶尖学府。你站在毕业典礼的讲台上，看着台下一张张笑脸，知道这一年的辛苦都值了。你成为了传说中的名师。',
    condition: '综合分 > 62 且 凝聚力 > 70（未燃尽）',
  },
  {
    id: 'ending_elite_burnout',
    name: '桃李满天下·燃尽',
    type: 'bittersweet',
    description:
      '孩子们考得都很好，多人考入了理想的大学。但你没有出现在毕业典礼上——高考结束的第二天，你就因为过度劳累住进了医院。看着家长群里满屏的感谢，你躺在病床上笑了笑。这一切，值得吗？也许吧。',
    condition: '综合分 > 62 且 凝聚力 > 70，且 burnoutRisk 为真',
  },
  {
    id: 'ending_warm',
    name: '温暖的回忆',
    type: 'good',
    description:
      '也许成绩不是最好的，但这一年成为了所有人最珍贵的回忆。毕业晚会上大家哭成一团，约定每年都要回来看你。很多年后，你还会收到他们的消息。',
    condition: '凝聚力 > 80（未命中精英线，未燃尽）',
  },
  {
    id: 'ending_warm_burnout',
    name: '温暖的回忆·燃尽',
    type: 'bittersweet',
    description:
      '这一年，你把所有的爱和精力都给了学生。他们都很爱你，毕业时抱着你哭。但你知道自己撑不住了——长期的熬夜和焦虑让你的身体发出了警报。送走他们之后，你申请了长假。',
    condition: '凝聚力 > 80，且 burnoutRisk 为真',
  },
  {
    id: 'ending_growth',
    name: '各自的成长',
    type: 'normal',
    description:
      '每个人都找到了自己的方向，走向了不同的未来。有人考去了远方，有人留在家乡。不是所有人都考进了名校，但这一年他们都长大了。你也是。',
    condition: '成长线：综合分 > 44，或综合分 ≤ 44 且凝聚力 ≥ 20（未燃尽）',
  },
  {
    id: 'ending_burnout',
    name: '心力交瘁',
    type: 'bittersweet',
    description:
      '你拼尽了全力，孩子们也算正常发挥，大部分人都有学上。但你知道自己油尽灯枯了。这一年你瘦了十斤，失眠了无数个夜晚，最后连笑都觉得累。教育这条路，你可能需要歇一歇了。',
    condition: '成长线：综合分 > 44，或综合分 ≤ 44 且凝聚力 ≥ 20，且 burnoutRisk 为真',
  },
  {
    id: 'ending_chaos',
    name: '失控的班级',
    type: 'bad',
    description:
      '班级彻底失控，你被调离了岗位。最后那几个月，教室里乱成一锅粥，高考成绩自然惨不忍睹。你收拾东西离开办公室的时候，没有学生来送你。这是一次失败的教育经历。',
    condition: '凝聚力 < 20 且 综合分 ≤ 44（未燃尽）',
  },
  {
    id: 'ending_chaos_burnout',
    name: '满盘皆输',
    type: 'bad',
    description:
      '你累垮了，班级也没管好。高考成绩一塌糊涂，还有几个学生连专科线都没上。你躺在医院里看着天花板，想不通这一年到底是为了什么。也许你从一开始就不适合当班主任。',
    condition: '凝聚力 < 20 且 综合分 ≤ 44，且 burnoutRisk 为真',
  },
];
