// 路线2-D · 阶段目标卡（左栏）：把下一次大考的短期目标与实时进度常驻显示
import React from 'react';
import { milestoneProgress } from '../game/milestones.js';

function MilestoneCard({ gameState }) {
  const mp = milestoneProgress(gameState);
  // 开场叙事 / 结局页不显示；没有规划目标（如旧存档首考之前）也不渲染
  if (!mp || !Array.isArray(mp.goals) || mp.goals.length === 0) return null;
  if (gameState.phase === 'opening' || gameState.phase === 'ending') return null;

  const urgent = mp.weeksLeft <= 1;

  return (
    <div className="milestone-card">
      <div className="milestone-head">
        <span className="milestone-title">🎯 阶段目标 · {mp.examName}</span>
        <span className={`milestone-countdown${urgent ? ' urgent' : ''}`}>
          {mp.weeksLeft > 0 ? `还有 ${mp.weeksLeft} 周` : '本周开考'}
        </span>
      </div>
      <div className="milestone-goals">
        {mp.goals.map((g, i) => {
          const pct = Math.round((g.percent || 0) * 100);
          const isKey = g.metric === 'key';
          const rightText = isKey
            ? `现约 ${g.current} 分`
            : `${g.current} / ${g.target}${g.metric === 'pass' ? '人' : '分'}`;
          return (
            <div className="milestone-goal" key={g.id || i}>
              <div className="milestone-goal-label" title={g.reason ? `（${g.reason}）` : ''}>
                {g.label}
              </div>
              <div className="milestone-goal-track">
                <div
                  className={`milestone-goal-fill${pct >= 100 ? ' reached' : ''}`}
                  style={{ width: `${Math.max(5, Math.min(100, pct))}%` }}
                />
              </div>
              <div className="milestone-goal-num">{rightText}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default MilestoneCard;
