// 右侧操作面板组件（周制行动点版）
import React from 'react'
import GameData from '../data/gameData.js'
import GameState from '../game/gameState.js'
import Icons from './icons.jsx'

function RightSidebar({ gameState, onAction, onAdvanceWeek, disabled }) {
  const allActions = GameData.actions;

  // 周制下不再按 slot 过滤，全部操作都可用（受 AP 限制）
  const availableActions = allActions;

  // 按类别分组
  const categories = {};
  availableActions.forEach(action => {
    if (!categories[action.category]) categories[action.category] = [];
    categories[action.category].push(action);
  });
  const categoryOrder = ['教学', '关怀', '管理'];

  // AP 消耗 / 周限制检查
  const canAfford = (action) => {
    const ap = gameState.actionPoints || 0;
    const cost = action.cost?.ap || 0;
    if (cost > 0 && ap < cost) return false;
    // 班会每周限 1 次
    if (action.id === 'class_meeting' && gameState.classMeetingThisWeek) return false;
    return true;
  };

  const isVacation = [20, 21].includes(gameState.weekIndex);
  const isGaokao = gameState.weekIndex === 40;
  const apExhausted = (gameState.actionPoints || 0) === 0;

  return (
    <aside className="sidebar-right">
      {/* 当前状态卡片（周制） */}
      <div className="current-slot-card" style={{ borderLeftColor: isGaokao ? '#c0392b' : isVacation ? '#16a085' : '#2980b9' }}>
        <div className="slot-header">
          <span className="slot-icon">{isGaokao ? '🎓' : isVacation ? '🏖️' : '📅'}</span>
          <div>
            <div className="slot-name" style={{ color: isGaokao ? '#c0392b' : isVacation ? '#16a085' : '#2980b9' }}>
              第 {gameState.weekIndex || 1} 周
            </div>
            <div className="slot-time">
              {isGaokao ? '高考周' : isVacation ? '寒假' : '教学周'} · AP {gameState.actionPoints || 0}/{gameState.maxActionPoints || 14}
            </div>
          </div>
        </div>
        {apExhausted && !isGaokao && (
          <div className="slot-hint" style={{ color: '#e67e22' }}>
            本周精力已用完，可以推进到下周结算
          </div>
        )}
        {isGaokao && (
          <div className="slot-hint" style={{ color: '#c0392b' }}>
            高考周，AP=0，直接结算高考
          </div>
        )}
      </div>

      <div className="sidebar-section">
        <div className="section-title">本周操作</div>
        {availableActions.length === 0 ? (
          <div className="no-actions-hint">暂无可用操作</div>
        ) : (
          categoryOrder.map(category => (
            categories[category] && (
              <div key={category} className="action-category">
                <div className="action-category-title">{category}</div>
                {categories[category].map(action => {
                  const affordable = canAfford(action);
                  return (
                    <button
                      key={action.id}
                      className="action-btn"
                      onClick={() => onAction(action.id)}
                      disabled={disabled || !affordable}
                      title={!affordable ? 'AP 不足或已达本周上限' : action.description}
                    >
                      <div className="action-btn-header">
                        <span className="action-btn-icon">
                          {Icons[action.icon] || Icons.book}
                        </span>
                        <span className="action-btn-name">{action.name}</span>
                      </div>
                      <div className="action-btn-desc">{action.description}</div>
                      <div className="action-btn-cost">
                        {action.cost.ap > 0 && <span className="cost-item ap">AP -{action.cost.ap}</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            )
          ))
        )}
      </div>

      {/* 推进到下周提示（已移至中央区域） */}
      <div className="sidebar-section">
        <div style={{
          width: '100%',
          padding: '10px',
          background: apExhausted ? 'rgba(230, 126, 34, 0.12)' : 'rgba(41, 128, 185, 0.08)',
          border: '1px dashed ' + (apExhausted ? '#e67e22' : '#2980b9'),
          borderRadius: '6px',
          textAlign: 'center',
          fontSize: '12px',
          color: apExhausted ? '#e67e22' : 'var(--text-faint)'
        }}>
          {isGaokao
            ? '← 点击中央区域进入高考'
            : apExhausted
              ? '← AP 已用尽，点击中央区域推进到下周'
              : `还有 ${gameState.actionPoints} AP · 点击中央区域推进到下周`}
        </div>
      </div>
    </aside>
  );
}

export default RightSidebar
