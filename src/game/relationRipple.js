// ============================================================
// 路线2-D · 关系驱动的班级经营：关系涟漪（纯函数，不写状态）
// ------------------------------------------------------------
// 设计意图：当你一次有质量的深谈/谈心真正「走近」了某个学生（信任净增
// 达到阈值），这份转变会沿班级关系网（WEAVE_MATRIX）向其羁绊同学传导：
//   - 关系网中心（如苏晚晴连 6 人）被转化，能一次撬动一圈，是高杠杆点；
//   - 独来独往的孤立点（林墨白、周子轩）没有边，只能被你单独走近。
// 只做正向传导（不搞「连坐」式惩罚），传导量刻意克制，避免数值通胀。
// ============================================================

import { WEAVE_MATRIX } from '../data/tagLibrary.js';

// 源学生本次信任净增达到该值，才足以带动周围（过滤掉 +1/+2 的微弱互动）
export const RIPPLE_MIN_TRUST_GAIN = 6;
// 同伴次级信任 = 净增 × (边权/0.25) × 该系数
const PEER_TRUST_RATIO = 0.4;
// 单次单名同伴信任传导上限
const PEER_TRUST_CAP = 4;
// 强 / 弱羁绊同伴的心理感染
const PEER_MENTAL_STRONG = 2;
const PEER_MENTAL_WEAK = 1;
const STRONG_WEIGHT = 0.25;

const clamp100 = (v) => Math.max(0, Math.min(100, v));

function studentName(state, sid) {
  const s = (state.students || []).find((x) => x.id === sid);
  return s ? s.name : `学生${sid}`;
}

// 取某学生的全部羁绊同学：[{sid, weight:'strong'|'weak'}]
export function getPeers(sid) {
  const row = WEAVE_MATRIX[sid];
  if (!row) return [];
  const out = [];
  for (let pid = 1; pid <= 12; pid++) {
    const w = row[pid - 1] || 0;
    if (w > 0) out.push({ sid: pid, weight: w });
  }
  return out;
}

/**
 * 计算一次「走近」对关系网的涟漪（不修改入参）。
 * @param {object} state 谈心/深谈结束时的最终态
 * @param {number} sourceSid 被走近的学生 id
 * @param {number} trustGain 该生本次信任净增（after-before）
 * @returns {{changed:boolean, isolated:boolean, trustMap?:object, students?:array, ripples:array}}
 */
export function buildBondRipple(state, sourceSid, trustGain) {
  const peers = getPeers(sourceSid);
  const isolated = peers.length === 0;
  const gain = Number(trustGain) || 0;

  // 微弱互动 / 孤立点：不产生传导
  if (gain < RIPPLE_MIN_TRUST_GAIN || peers.length === 0) {
    return { changed: false, isolated, ripples: [] };
  }

  const trustMap = { ...(state.trustMap || {}) };
  const students = (state.students || []).map((s) => ({ ...s, stats: { ...s.stats } }));
  const ripples = [];

  peers.forEach((p) => {
    const strength = p.weight / STRONG_WEIGHT; // 强=1，弱=0.4
    let td = Math.round(gain * strength * PEER_TRUST_RATIO);
    td = Math.max(0, Math.min(PEER_TRUST_CAP, td));
    const md = p.weight >= STRONG_WEIGHT ? PEER_MENTAL_STRONG : PEER_MENTAL_WEAK;
    if (td <= 0 && md <= 0) return;

    trustMap[p.sid] = clamp100((trustMap[p.sid] || 0) + td);
    const st = students.find((x) => x.id === p.sid);
    if (st) st.stats.mental = clamp100((st.stats.mental || 0) + md);

    ripples.push({
      sid: p.sid,
      name: studentName(state, p.sid),
      weight: p.weight,
      trustDelta: td,
      mentalDelta: md,
    });
  });

  return { changed: ripples.length > 0, isolated, trustMap, students, ripples };
}

// 生成一条让玩家感知「带动了一圈」的叙事；无可讲时返回 null
export function rippleNarration(sourceName, ripple) {
  if (!ripple) return null;
  if (!ripple.changed) {
    // 只有当这次走近本身足够深（达到阈值）但该生孤立时，才提示「只能单独攻克」
    if (ripple.isolated) {
      return `${sourceName}在班里几乎没有走得近的朋友，这份改变暂时只属于你们两个人——TA 只能由你一点点单独焐热。`;
    }
    return null;
  }
  const names = ripple.ripples.map((r) => r.name);
  const strongCount = ripple.ripples.filter((r) => r.weight >= STRONG_WEIGHT).length;
  const shown = names.slice(0, 3).join('、');
  if (strongCount >= 2) {
    return `${sourceName}状态的转变，${shown}都看在眼里——和 TA 走得近的同学神情也跟着轻松了些，一小圈人被一起带动了。`;
  }
  return `${sourceName}的变化悄悄影响了周围：${shown}的状态也有了一丝松动。`;
}
