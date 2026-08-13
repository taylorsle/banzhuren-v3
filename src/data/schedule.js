// 课表数据
// 一天11个时段：早读 + 上午1-4节 + 下午1-4节 + 晚自习1-2
// 时段类型：
//   'reading'        早读（班主任看班）
//   'math'           数学课（你上课）
//   'other'          其他课（你在办公室）
//   'evening'        晚自习（班主任看班）
//   'meeting'        班会
//   'exam'           考试（考试日替换整天）

export const SLOT_NAMES = [
  '早读',
  '上午第一节', '上午第二节', '上午第三节', '上午第四节',
  '下午第一节', '下午第二节', '下午第三节', '下午第四节',
  '晚自习一', '晚自习二'
];

export const SLOT_PERIODS = [
  '早读', '上午', '上午', '上午', '上午',
  '下午', '下午', '下午', '下午',
  '晚上', '晚上'
];

// 周一到周五的课表（A周B周相同）
const WEEKDAY_SCHEDULE = [
  // 周一：上午第2节数学，下午第1节数学，下午第4节班会
  ['reading', 'other', 'math', 'other', 'other', 'math', 'other', 'other', 'meeting', 'evening', 'evening'],
  // 周二：上午第1节数学，下午第2节数学
  ['reading', 'math', 'other', 'other', 'other', 'other', 'math', 'other', 'other', 'evening', 'evening'],
  // 周三：上午第3节数学，下午第1节数学
  ['reading', 'other', 'other', 'math', 'other', 'math', 'other', 'other', 'other', 'evening', 'evening'],
  // 周四：上午第2节数学，下午第2节数学
  ['reading', 'other', 'math', 'other', 'other', 'other', 'math', 'other', 'other', 'evening', 'evening'],
  // 周五：上午第1节数学，下午第1节数学
  ['reading', 'math', 'other', 'other', 'other', 'math', 'other', 'other', 'other', 'evening', 'evening'],
];

// A周周末课表（每天1节数学）
const WEEKEND_SCHEDULE = [
  // 周六：上午第2节数学
  ['reading', 'other', 'math', 'other', 'other', 'other', 'other', 'other', 'other', 'evening', 'evening'],
  // 周日：上午第3节数学
  ['reading', 'other', 'other', 'math', 'other', 'other', 'other', 'other', 'other', 'evening', 'evening'],
];

// 获取某天的课表
// weekType: 'A' or 'B'
// dayOfWeek: 1-7 (周一到周日)
export function getDaySchedule(weekType, dayOfWeek) {
  if (dayOfWeek >= 1 && dayOfWeek <= 5) {
    return WEEKDAY_SCHEDULE[dayOfWeek - 1];
  }
  // 周六=6, 周日=7
  if (weekType === 'A') {
    return WEEKEND_SCHEDULE[dayOfWeek - 6];
  }
  // B周周末休息
  return null;
}

// 判断当前是A周还是B周
// 以"教学周"计算，每2周一个循环
export function getWeekType(absoluteDay) {
  // absoluteDay从1开始（9月1日）
  // 第1周（1-7天）= A周，第2周（8-14天）= B周，以此类推
  const weekIndex = Math.floor((absoluteDay - 1) / 7);
  return weekIndex % 2 === 0 ? 'A' : 'B';
}

// 获取某天是星期几（1-7）
export function getDayOfWeek(absoluteDay) {
  // absoluteDay=1是9月1日，假设9月1日是周一
  return ((absoluteDay - 1) % 7) + 1;
}

// 获取某天的教学周数（从1开始）
export function getWeekNumber(absoluteDay) {
  return Math.floor((absoluteDay - 1) / 7) + 1;
}

// 时段操作权限
// 返回该时段玩家可以做什么
export function getSlotActions(slotType) {
  switch (slotType) {
    case 'reading':
      return { canAct: true, actions: ['observe', 'talk_student', 'rest'] };
    case 'math':
      return { canAct: false }; // 上课，自动
    case 'other':
      return { canAct: true, actions: ['correct_homework', 'talk_student', 'call_parent', 'observe', 'rest'] };
    case 'evening':
      return { canAct: true, actions: ['correct_homework', 'talk_student', 'observe', 'rest'] };
    case 'meeting':
      return { canAct: false }; // 班会，自动
    case 'exam':
      return { canAct: false }; // 考试，自动
    default:
      return { canAct: true, actions: [] };
  }
}

export default {
  SLOT_NAMES,
  SLOT_PERIODS,
  getDaySchedule,
  getWeekType,
  getDayOfWeek,
  getWeekNumber,
  getSlotActions,
};
