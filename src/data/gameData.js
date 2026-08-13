// 游戏数据统一入口
// 各数据模块拆分到独立文件，这里汇总导出保持向后兼容
import subjects from './subjects.js'
import students from './students.js'
import openingScene from './opening.js'
import { timeSlots, actions } from './actions.js'
import { randomEvents, negativeEvents } from './events.js'
import endings from './endings.js'
// 周制行动点版
import storyFragments, { bridgeFragments } from './storyFragments.js'
import emergencyEvents, { emergencyTriggers } from './emergencyEvents.js'
import weekEvents, { getSeasonNote } from './weekEvents.js'

export default {
  subjects,
  students,
  openingScene,
  timeSlots,
  actions,
  randomEvents,
  negativeEvents,
  endings,
  // 周制行动点版
  storyFragments,
  emergencyEvents,
  emergencyTriggers,
  bridgeFragments,
  weekEvents,
  getSeasonNote
}
