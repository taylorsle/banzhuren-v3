// 左侧边栏组件
import React, { useState } from 'react'
import Icons from './icons.jsx'
import UnlockSystem from '../game/unlockSystem.js'

function LeftSidebar({ gameState, onStudentClick, selectedStudentId }) {

  return (
    <aside className="sidebar-left">
      {/* 时间显示（周制行动点版） */}
      <div className="sidebar-section">
        <div className="section-title">时间</div>
        <div className="time-display">
          <div className="time-date">第{gameState.weekIndex || 1}周 · {gameState.month}月</div>
          <div className="time-period">高三学年</div>
          <div className="time-weekday">
            {gameState.weekIndex === 40 ? '高考周' :
             [20, 21].includes(gameState.weekIndex) ? '寒假' : '教学周'}
            {gameState.examCount > 0 ? ` · 已考${gameState.examCount}次` : ''}
          </div>
        </div>
      </div>

      {/* 行动点（AP）系统 */}
      <div className="sidebar-section">
        <div className="section-title">行动点（AP）</div>
        <div className="status-bar">
          <div className="status-label">
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '14px', height: '14px', color: 'var(--accent-gold)' }}>
                {Icons.award}
              </span>
              本周 AP
            </span>
            <span>{gameState.actionPoints || 0}/{gameState.maxActionPoints || 14}</span>
          </div>
          <div className="status-track">
            <div
              className="status-fill ap"
              style={{ width: `${((gameState.actionPoints || 0) / (gameState.maxActionPoints || 14)) * 100}%` }}
            ></div>
          </div>
        </div>
        {gameState.classMeetingThisWeek && (
          <div style={{ fontSize: '11px', color: 'var(--accent-green)', marginTop: '4px' }}>
            本周已开班会
          </div>
        )}
        {gameState.burnoutRisk ? (
          <div style={{ fontSize: '11px', color: 'var(--accent-red, #c0392b)', marginTop: '4px' }}>
            ⚠️ 心力交瘁：班级心理持续低迷，已累计 {gameState.burnoutWeeks} 周
          </div>
        ) : ((gameState.burnoutWeeks || 0) >= 2 ? (
          <div style={{ fontSize: '11px', color: '#e67e22', marginTop: '4px' }}>
            最近几周班里状态不太好，你也觉得有点撑不住
          </div>
        ) : null)}
      </div>

      {/* 三项能力 */}
      <div className="sidebar-section">
        <div className="section-title">能力等级</div>
        <div className="ability-list">
          <div className="ability-item">
            <div className="ability-icon" style={{ color: 'var(--accent-blue)' }}>
              {Icons.book}
            </div>
            <div className="ability-info">
              <div className="ability-name">教学能力</div>
              <div className="ability-level">
                <div className="ability-dots">
                  {[...Array(10)].map((_, i) => (
                    <div
                      key={i}
                      className={`ability-dot ${i < gameState.teaching ? 'filled' : ''}`}
                    ></div>
                  ))}
                </div>
                <span className="ability-lv">Lv.{gameState.teaching}</span>
              </div>
            </div>
          </div>
          <div className="ability-item">
            <div className="ability-icon" style={{ color: 'var(--accent-red)' }}>
              {Icons.heart}
            </div>
            <div className="ability-info">
              <div className="ability-name">心理洞察</div>
              <div className="ability-level">
                <div className="ability-dots">
                  {[...Array(10)].map((_, i) => (
                    <div
                      key={i}
                      className={`ability-dot ${i < gameState.insight ? 'filled' : ''}`}
                    ></div>
                  ))}
                </div>
                <span className="ability-lv">Lv.{gameState.insight}</span>
              </div>
            </div>
          </div>
          <div className="ability-item">
            <div className="ability-icon" style={{ color: 'var(--accent-gold)' }}>
              {Icons.award}
            </div>
            <div className="ability-info">
              <div className="ability-name">管理能力</div>
              <div className="ability-level">
                <div className="ability-dots">
                  {[...Array(10)].map((_, i) => (
                    <div
                      key={i}
                      className={`ability-dot ${i < gameState.management ? 'filled' : ''}`}
                    ></div>
                  ))}
                </div>
                <span className="ability-lv">Lv.{gameState.management}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 班级凝聚力 */}
      <div className="sidebar-section">
        <div className="section-title">班级凝聚力</div>
        <div className="cohesion-display">
          <div className="cohesion-value">{Math.round(gameState.cohesion)}</div>
          <div className="cohesion-label">班级凝聚力指数</div>
          <div className="cohesion-bar">
            <div
              className="cohesion-fill"
              style={{ width: `${gameState.cohesion}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* 学生名单 */}
      <div className="sidebar-section">
        <div className="section-title">
          学生名单
          <span style={{
            fontSize: '10px',
            color: 'var(--text-faint)',
            fontWeight: 'normal',
            marginLeft: 'auto'
          }}>
            点击查看档案
          </span>
        </div>
        <div className="student-list">
          {gameState.students.map(student => {
            const interactions = gameState.studentInteractions[student.id] || 0;
            const trust = gameState.trustMap[student.id] || 20;
            const info = UnlockSystem.getStudentDisplayInfo(
              student,
              UnlockSystem.getUnlockLevel(student.id, interactions, trust, gameState.insight),
              trust
            );

            return (
              <div
                key={student.id}
                className={`student-item ${selectedStudentId === student.id ? 'active' : ''}`}
                onClick={() => onStudentClick(student.id)}
                title={info.unlockDesc}
              >
                <div className="student-avatar">
                  {info.unlockLevel >= 1 ? student.name.charAt(0) : '?'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="student-name">{student.name}</div>
                  {info.unlockLevel >= 1 && (
                    <div className="student-impression">{info.impression}</div>
                  )}
                  {info.unlockLevel === 0 && (
                    <div className="student-impression unknown">尚未了解</div>
                  )}
                </div>
                {info.showGradeBar && (
                  <span className="student-grade">{Math.round(student.stats.grades)}</span>
                )}
                {!info.showGradeBar && info.unlockLevel >= 1 && (
                  <span className="student-grade unknown">{info.gradeLevel}</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

export default LeftSidebar
