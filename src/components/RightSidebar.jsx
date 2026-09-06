// 右侧操作面板组件（UI改版）
import React from 'react';
import GameData from '../data/gameData.js';
import Icons from './icons.jsx';

function RightSidebar({ gameState, onAction, disabled }) {
  const allActions = GameData.actions;

  // 按类别分组
  const categories = {};
  allActions.forEach((action) => {
    if (!categories[action.category]) categories[action.category] = [];
    categories[action.category].push(action);
  });
  const categoryOrder = ['教学', '关怀', '管理'];
  const categoryIcons = { 教学: 'book', 关怀: 'heart', 管理: 'users' };

  // 行动门禁：必须与引擎 gameState._canAffordAction 保持同步
  // （AP / 班会每周一次 / 寒假 W20-21 仅联系家长 / 高考周 W40 全禁），
  // 否则会出现“按钮能点、引擎却静默拒绝、AP 也不扣”的情况
  const getBlockReason = (action) => {
    const ap = gameState.actionPoints || 0;
    const cost = action.cost?.ap || 0;
    if (gameState.weekIndex === 40) return '高考周，本周行动已结束';
    if ([20, 21].includes(gameState.weekIndex) && action.id !== 'call_parent') return '寒假期间只能联系家长';
    if (action.id === 'class_meeting' && gameState.classMeetingThisWeek) return '本周已开过班会';
    if (cost > 0 && ap < cost) return 'AP 不足';
    return null;
  };
  const canAfford = (action) => !getBlockReason(action);

  const isVacation = [20, 21].includes(gameState.weekIndex);
  const isGaokao = gameState.weekIndex === 40;
  const apExhausted = (gameState.actionPoints || 0) === 0;
  const weekIndex = gameState.weekIndex || 1;

  return (
    <aside className="sidebar-right">
      {/* 周进度卡片 */}
      <div className="week-progress-card">
        <div className="week-progress-icon">{Icons.calendar}</div>
        <div className="week-progress-info">
          <div className="week-progress-label">当前进度</div>
          <div className="week-progress-value">
            第 {weekIndex} 周
            <small>
              ·{' '}
              {isGaokao
                ? '高考周'
                : isVacation
                  ? '寒假'
                  : apExhausted
                    ? 'AP 已用尽'
                    : `剩 ${gameState.actionPoints} AP`}
            </small>
          </div>
        </div>
      </div>

      {/* 操作分类卡片 */}
      {categoryOrder.map(
        (category) =>
          categories[category] && (
            <div key={category} className="action-card">
              <div className="action-card-header">
                <span className="action-card-icon">{Icons[categoryIcons[category]]}</span>
                <span className="action-card-title">{category}</span>
              </div>
              <div className="action-card-body">
                {categories[category].map((action) => {
                  const affordable = canAfford(action);
                  const costAp = action.cost?.ap || 0;
                  const blockReason = getBlockReason(action);
                  return (
                    <button
                      key={action.id}
                      className="action-item"
                      onClick={() => onAction(action.id)}
                      disabled={disabled || !affordable}
                      title={blockReason || action.description}
                    >
                      <span className="action-item-icon">{Icons[action.icon] || Icons.book}</span>
                      <div className="action-item-body">
                        <div className="action-item-name">
                          {action.name}
                          {action.id === 'class_meeting' && <span className="action-item-limited">每周1次</span>}
                        </div>
                        <div className="action-item-desc">{action.description}</div>
                      </div>
                      {costAp > 0 && <span className="action-item-cost">AP -{costAp}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )
      )}
    </aside>
  );
}

export default RightSidebar;
