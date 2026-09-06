// 可用操作（周制行动点版）
// 每周常规 AP 上限 14（寒假 8、高考周 0），操作消耗 AP
// mental/energy 不再直接作为行动消耗，保留作内部计算
export const actions = [
  {
    id: 'correct_homework',
    name: '批改作业',
    description: '认真批改学生作业，了解每个人的薄弱点。',
    icon: 'check',
    cost: { ap: 2 },
    effect: { classGrades: 1, insightExp: 1, teachingExp: 1 },
    category: '教学',
  },
  {
    id: 'talk_student',
    name: '找学生谈心',
    description: '和某位学生单独聊聊，了解对方的想法。',
    icon: 'chat',
    cost: { ap: 2 },
    effect: { studentMental: 5, insightExp: 2 },
    category: '关怀',
  },
  {
    id: 'observe',
    name: '观察学生',
    description: '在教室里转转，看看学生们的状态。',
    icon: 'eye',
    cost: { ap: 1 },
    effect: { insightExp: 2 },
    category: '关怀',
  },
  {
    id: 'call_parent',
    name: '联系家长',
    description: '给某位学生的家长打电话沟通情况。',
    icon: 'phone',
    cost: { ap: 2 },
    effect: { managementExp: 2, studentMental: -2, studentObedience: 3 },
    category: '管理',
  },
  {
    id: 'class_meeting',
    name: '班会/家长会',
    description: '开一次班会（学生）或家长会，提升班级凝聚力。',
    icon: 'users',
    cost: { ap: 3 },
    effect: { cohesion: 4, daysSinceDiscipline: 0, studentObedience: 1 },
    category: '管理',
    weeklyLimit: 1,
  },
];

export default { actions };
