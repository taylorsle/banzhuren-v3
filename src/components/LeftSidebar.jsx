// 左侧边栏组件（UI改版）
import React from 'react';
import Icons from './icons.jsx';
import UnlockSystem from '../game/unlockSystem.js';
import { getBgStudent } from '../game/bgInteraction.js';
import MilestoneCard from './MilestoneCard.jsx';

function LeftSidebar({ gameState, onStudentClick, selectedStudentId }) {
  const weekIndex = gameState.weekIndex || 1;
  const actionPoints = gameState.actionPoints || 0;
  const maxAP = gameState.maxActionPoints || 14;
  const cohesion = Math.round(gameState.cohesion || 50);
  const isExamWeek = [4, 9, 14, 19, 26, 31, 36, 40].includes(weekIndex);
  const isWinterBreak = [20, 21].includes(weekIndex);
  const weekLabel = weekIndex === 40 ? '高考周' : isWinterBreak ? '寒假' : isExamWeek ? '考试周' : '教学周';

  // 背景板学生（44人）合成视图；旧存档缺字段时兜底全量名册
  const bgIds = Array.isArray(gameState.backgroundStudents) && gameState.backgroundStudents.length > 0
    ? gameState.backgroundStudents
    : [];
  const bgStudents = bgIds
    .map((id) => {
      const b = getBgStudent(id);
      return b ? { ...b, isBackground: true } : null;
    })
    .filter(Boolean);
  // 本局主线学生 id 集合（pickAtNewGame 抽取结果）
  const mainStarIds = new Set(gameState.mainStudents || []);

  return (
    <aside className="sidebar-left">
      {/* 班级状态总览卡 */}
      <div className="class-status-card">
        <div className="status-header">
          <div className="status-week">
            第{weekIndex}周
            <small>高三学年</small>
          </div>
          <div className="status-month">
            {gameState.month}月
            <strong>{weekLabel}</strong>
          </div>
        </div>

        {/* AP 条 */}
        <div className="ap-section">
          <div className="ap-label-row">
            <span>本周行动点</span>
            <span className="ap-num">{actionPoints} / {maxAP}</span>
          </div>
          <div className="ap-track">
            <div className="ap-fill" style={{ width: `${(actionPoints / maxAP) * 100}%` }}></div>
          </div>
          <div className="ap-hint">
            已用 {maxAP - actionPoints} 点
            {gameState.classMeetingThisWeek && <span style={{ color: 'var(--accent-gold)', marginLeft: 8 }}>· 本周已开班会</span>}
            {gameState.examCount > 0 && <span style={{ marginLeft: 8 }}>· 已考{gameState.examCount}次</span>}
          </div>
          {gameState.burnoutRisk && (
            <div style={{ fontSize: 11, color: 'var(--accent-red)', marginTop: 4 }}>
              ⚠ 心力交瘁：班级心理持续低迷，已累计 {gameState.burnoutWeeks} 周
            </div>
          )}
        </div>

        {/* 能力三列 */}
        <div className="abilities-row">
          <div className="ability-chip">
            <div className="ability-chip-icon" style={{ color: 'var(--accent-blue)' }}>
              {Icons.book}
            </div>
            <div className="ability-chip-name">教学</div>
            <div className="ability-chip-level">Lv.{gameState.teaching}</div>
          </div>
          <div className="ability-chip">
            <div className="ability-chip-icon" style={{ color: 'var(--accent-red)' }}>
              {Icons.heart}
            </div>
            <div className="ability-chip-name">洞察</div>
            <div className="ability-chip-level">Lv.{gameState.insight}</div>
          </div>
          <div className="ability-chip">
            <div className="ability-chip-icon" style={{ color: 'var(--accent-gold)' }}>
              {Icons.award}
            </div>
            <div className="ability-chip-name">管理</div>
            <div className="ability-chip-level">Lv.{gameState.management}</div>
          </div>
        </div>

        {/* 凝聚力 */}
        <div className="cohesion-row">
          <span className="label">凝聚力</span>
          <div className="cohesion-bar">
            <div className="cohesion-fill" style={{ width: `${cohesion}%` }}></div>
          </div>
          <span className="cohesion-num">{cohesion}</span>
        </div>
      </div>

      {/* 路线2-D：下一次大考的阶段目标与实时进度 */}
      <MilestoneCard gameState={gameState} />

      {/* 学生名册夹（全班：12 主要学生 + 44 背景板同学） */}
      <div className="roll-book">
        <div className="roll-book-header">
          <span className="roll-book-title">学生名册</span>
          <span className="roll-book-count">{gameState.students.length + bgStudents.length} 人</span>
        </div>
        <div className="roll-book-list">
          {/* 分组：主要学生 */}
          <div style={{ fontSize: 10, color: 'var(--accent-gold)', padding: '6px 8px 2px', letterSpacing: 1 }}>
            主要学生
          </div>
          {gameState.students.map((student) => {
            const interactions = gameState.studentInteractions[student.id] || 0;
            const trust = gameState.trustMap[student.id] || 20;
            const info = UnlockSystem.getStudentDisplayInfo(
              student,
              UnlockSystem.getUnlockLevel(student.id, interactions, trust, gameState.insight),
              trust
            );
            const isMainStar = mainStarIds.has(student.id);

            return (
              <div
                key={student.id}
                className={`student-row ${selectedStudentId === student.id ? 'active' : ''}`}
                onClick={() => onStudentClick(student.id)}
                title={info.unlockDesc}
              >
                <div className="student-avatar">
                  {info.unlockLevel >= 1 ? student.name.charAt(0) : '?'}
                </div>
                <div className="student-info">
                  <div className="student-name">
                    {student.name}
                    {isMainStar && (
                      <span title="本局主线学生" style={{ marginLeft: 4, fontSize: 11, color: 'var(--accent-gold)' }}>★</span>
                    )}
                  </div>
                  <div className="student-tagline">
                    {info.unlockLevel >= 1 ? info.impression : '尚未了解'}
                  </div>
                </div>
                {info.showGradeBar && (
                  <span className="student-grade-badge">{Math.round(student.stats.grades)}</span>
                )}
                {!info.showGradeBar && info.unlockLevel >= 1 && (
                  <span className="student-grade-badge" style={{ background: 'transparent', color: 'var(--text-faint)' }}>
                    {info.gradeLevel}
                  </span>
                )}
              </div>
            );
          })}
          {/* 分组：班级同学（背景板，可轻量交互） */}
          <div style={{ fontSize: 10, color: 'var(--text-faint)', padding: '10px 8px 2px', letterSpacing: 1 }}>
            班级同学
          </div>
          {bgStudents.map((bg) => (
            <div
              key={bg.id}
              className={`student-row ${selectedStudentId === bg.id ? 'active' : ''}`}
              onClick={() => onStudentClick(bg.id)}
              title={`${bg.archetype} · ${bg.seatZone}`}
            >
              <div className="student-avatar" style={{ opacity: 0.85 }}>
                {bg.name.charAt(0)}
              </div>
              <div className="student-info">
                <div className="student-name">{bg.name}</div>
                <div className="student-tagline">{bg.archetype} · {(bg.traitTags || []).slice(0, 2).join('·')}</div>
              </div>
              <span className="student-grade-badge" style={{ background: 'transparent', color: 'var(--text-faint)' }}>
                {bg.gradeBand}
              </span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}

export default LeftSidebar;
