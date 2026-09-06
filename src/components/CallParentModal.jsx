// 联系家长弹窗组件（UI改版）
import React from 'react';
import UnlockSystem from '../game/unlockSystem.js';
import Icons from './icons.jsx';
import { isBgStudent } from '../game/bgInteraction.js';

// 选择学生面板
function CallParentSelectModal({ students, trustMap, interactionMap, insightLevel, onSelect, onClose }) {
  const getUnlockLevel = (student) => {
    const interactions = interactionMap[student.id] || 0;
    const trust = trustMap[student.id] || 20;
    return UnlockSystem.getUnlockLevel(student.id, interactions, trust, insightLevel);
  };

  const getDisplayInfo = (student) => {
    const unlockLevel = getUnlockLevel(student);
    const trust = trustMap[student.id] || 20;
    return UnlockSystem.getStudentDisplayInfo(student, unlockLevel, trust);
  };

  return (
    <div className="dialogue-panel-overlay">
      <div className="dialogue-panel">
        <div className="dialogue-panel-header">
          <div className="dialogue-panel-avatar" style={{ background: 'var(--accent-blue)' }}>
            {Icons.phone}
          </div>
          <div className="dialogue-panel-title">
            <div className="dialogue-panel-name">联系家长</div>
            <div className="dialogue-panel-sub">选择一位学生 · 消耗 AP 2</div>
          </div>
          <button className="dialogue-panel-close" onClick={onClose}>
            {Icons.close}
          </button>
        </div>

        <div className="dialogue-panel-body" style={{ paddingTop: 12 }}>
          <div className="panel-dialogue-narrator" style={{ marginTop: 0 }}>
            你想给哪位学生的家长打电话？
          </div>
          <div className="student-select-grid">
            {students.map((student) => {
              // 背景板学生：轻量卡片，不走 UnlockSystem（其字段结构不兼容）
              if (isBgStudent(student.id)) {
                return (
                  <div key={student.id} className="student-select-card" onClick={() => onSelect(student.id)}>
                    <div className="student-avatar" style={{ opacity: 0.85 }}>
                      {student.name.charAt(0)}
                    </div>
                    <div className="student-select-info">
                      <div className="student-select-name">{student.name}</div>
                      <div className="student-select-desc">
                        {(student.traitTags || []).slice(0, 2).join(' · ') || '同学'}
                      </div>
                    </div>
                  </div>
                );
              }

              const info = getDisplayInfo(student);
              const unlockLevel = getUnlockLevel(student);
              return (
                <div key={student.id} className="student-select-card" onClick={() => onSelect(student.id)}>
                  <div className="student-avatar">
                    {unlockLevel >= 1 ? student.name.charAt(0) : '?'}
                  </div>
                  <div className="student-select-info">
                    <div className="student-select-name">{student.name}</div>
                    <div className="student-select-desc">
                      {info.tags && info.tags.length > 0 ? info.tags.slice(0, 2).join(' · ') : '不太了解'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="dialogue-panel-footer">
          <button className="panel-end-btn" onClick={onClose}>取消</button>
          <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>{students.length} 位学生可选</span>
        </div>
      </div>
    </div>
  );
}

// 通话对话面板
function CallParentDialogModal({ student, callState, onContinue, onEnd }) {
  if (!student || !callState || callState.step !== 'call') return null;

  const { dialogLines, dialogIndex } = callState;
  const isLast = dialogIndex >= dialogLines.length - 1;

  return (
    <div className="dialogue-panel-overlay">
      <div className="dialogue-panel">
        {/* 头部 */}
        <div className="dialogue-panel-header">
          <div className="dialogue-panel-avatar" style={{ background: 'var(--accent-blue)' }}>
            {Icons.phone}
          </div>
          <div className="dialogue-panel-title">
            <div className="dialogue-panel-name">通话中 · {student.name}的家长</div>
            <div className="dialogue-panel-sub">电话沟通中</div>
          </div>
          <button className="dialogue-panel-close" onClick={onEnd}>
            {Icons.close}
          </button>
        </div>

        {/* 内容区 */}
        <div className="dialogue-panel-body">
          <div className="call-status">
            <div className="call-status-dot"></div>
            <span className="call-status-text">通话进行中 · {dialogIndex + 1} / {dialogLines.length}</span>
          </div>

          {dialogLines.slice(0, dialogIndex + 1).map((line, i) => {
            const isSelf = line.speaker === '你';
            return (
              <div key={i} className={`panel-dialogue ${isSelf ? 'self' : 'student'}`}>
                <div className="panel-dialogue-bubble">
                  <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 2 }}>{line.speaker}</div>
                  {line.text}
                </div>
              </div>
            );
          })}
        </div>

        {/* 底部 */}
        <div className="dialogue-panel-footer">
          <button className="panel-end-btn" onClick={onEnd}>挂断</button>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div className="dialogue-dots">
              {dialogLines.map((_, i) => (
                <div key={i} className={`dialogue-dot ${i <= dialogIndex ? 'active' : ''}`}></div>
              ))}
            </div>
            <button className="panel-continue-btn" onClick={onContinue}>
              {isLast ? '结束通话' : '继续'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export { CallParentSelectModal, CallParentDialogModal };
