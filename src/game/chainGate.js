// 链式事件门控层（第二版返工底本 + 修补3：no_main_filter 兜底）
// 作用：确保不在 mainStudents 中的学生，其个人事件不被触发
// 原则：没被抽中就是不触发，不替换、不走通用文本
// 门控只有两级：放行（class_wide / in_main）或阻断（student_not_in_main）
// 无亲和降级 / fallback 文本

import { WEAVE_MATRIX } from '../data/tagLibrary.js';

/**
 * 判断一个周/链式事件是否允许触发
 * @param {Object} event - 事件对象，含 involvedStudents 字段
 * @param {number[]} mainStudents - 本局主要学生 id 列表
 * @returns {Object} { allowed: boolean, reason: string }
 *
 * 判定逻辑（只有两级）：
 * 0. mainStudents 为空 → 兜底放行（修补3：no_main_filter）
 * 1. involvedStudents 为空 → 班级群像事件，放行 (class_wide)
 * 2. involvedStudents 全部在 mainStudents 中 → 放行 (in_main)
 * 3. involvedStudents 中包含不在 mainStudents 中的学生：
 *    - 若事件是个人事件（只涉及 1 名深池学生）→ 阻断 (student_not_in_main)
 *    - 若事件涉及多人且有至少 1 名 main 学生、其余非 main 只是背景出现
 *      → 放行但标记 (partial_main，叙事层注意不要给非 main 太多戏份)
 *    - 若涉及多人但无一人在 main 中 → 阻断 (student_not_in_main)
 */
export function gateWeekEvent(event, mainStudents) {
  // 修补3：空 mainStudents 兜底放行（老存档 / 异常情况）
  if (!mainStudents || mainStudents.length === 0) {
    return { allowed: true, reason: 'no_main_filter' };
  }

  const involved = event.involvedStudents || [];
  const mainSet = new Set(mainStudents);

  // L1：空列表 = 班级群像事件，直接放行
  if (involved.length === 0) {
    return { allowed: true, reason: 'class_wide' };
  }

  // 区分哪些在 main 中，哪些不在
  const inMain = involved.filter((id) => mainSet.has(id));
  const skipped = involved.filter((id) => !mainSet.has(id));

  // L2：全部在 main 中 → 精确匹配放行
  if (skipped.length === 0) {
    return { allowed: true, reason: 'in_main' };
  }

  // 没有一个在 main 中 → 全部阻断
  if (inMain.length === 0) {
    return { allowed: false, reason: 'student_not_in_main' };
  }

  // 混合情况：部分在 main、部分不在
  // 这是"多学生事件"的场景——非 main 学生在事件中只是背景出现
  // 放行，但标记 partial_main，叙事层应弱化非 main 学生的戏份
  return { allowed: true, reason: 'partial_main', skippedStudents: skipped };
}

/**
 * 解析事件文本中的 {{role:xx}} 角色锚为真实学生姓名
 * @param {string} text - 含占位符的文本
 * @param {Object} roleAnchors - 角色锚 → studentId 映射
 * @param {Object} studentsMap - studentId → 学生对象(含name字段)
 * @returns {string} 解析后的文本
 */
export function resolveRoleAnchors(text, roleAnchors, studentsMap) {
  if (!text) return text;
  return text.replace(/\{\{role:([^}]+)\}\}/g, (match, anchorName) => {
    const studentId = roleAnchors[anchorName];
    if (studentId && studentsMap[studentId]) {
      return studentsMap[studentId].name;
    }
    return match;
  });
}

/**
 * 计算两个学生之间的交织值（从矩阵读取）
 * @param {number} a - 学生id
 * @param {number} b - 学生id
 * @returns {number} 0 / 0.10 / 0.25
 */
export function getWeave(a, b) {
  if (!WEAVE_MATRIX[a] || WEAVE_MATRIX[a][b - 1] === undefined) return 0;
  return WEAVE_MATRIX[a][b - 1];
}
