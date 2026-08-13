// 联系家长弹窗组件
import React, { useState, useEffect } from 'react'
import UnlockSystem from '../game/unlockSystem.js'
import Icons from './icons.jsx'

// 选择学生弹窗（用于联系家长）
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
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">联系家长 - 选择学生</span>
          <button className="modal-close" onClick={onClose}>
            {Icons.close}
          </button>
        </div>
        <div className="modal-body">
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
            你想给哪位学生的家长打电话？
          </div>
          <div className="student-list">
            {students.map(student => {
              const info = getDisplayInfo(student);
              const unlockLevel = getUnlockLevel(student);
              return (
                <div
                  key={student.id}
                  className="student-list-item"
                  onClick={() => onSelect(student.id)}
                >
                  <div className="student-avatar">{student.name.charAt(0)}</div>
                  <div className="student-info">
                    <div className="student-name">{student.name}</div>
                    <div className="student-desc">
                      {info.tags && info.tags.length > 0 ? info.tags.slice(0, 2).join(' · ') : '不太了解'}
                    </div>
                  </div>
                  <div className="student-arrow">{Icons.chevronRight}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// 通话对话弹窗
function CallParentDialogModal({ student, callState, onContinue, onEnd }) {
  if (!student || !callState || callState.step !== 'call') return null;

  const { dialogLines, dialogIndex } = callState;
  const currentLine = dialogLines[dialogIndex];
  const isLast = dialogIndex >= dialogLines.length - 1;

  const speakerClass = currentLine.speaker === '你' ? 'self' :
                      currentLine.speaker === '家长' ? 'teacher' : 'student';

  return (
    <div className="modal-overlay">
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">通话中 · {student.name}的家长</span>
          <button className="modal-close" onClick={onEnd}>
            {Icons.close}
          </button>
        </div>
        <div className="modal-body">
          {/* 通话状态指示 */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            padding: '12px',
            background: 'var(--bg-paper-dark)',
            borderRadius: '8px',
            marginBottom: '16px'
          }}>
            <div style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: '#e74c3c',
              animation: 'blink 1.5s infinite'
            }}></div>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              通话进行中...
            </span>
          </div>

          {/* 对话内容 */}
          <div className="talk-dialog-content">
            <div className={`story-paragraph story-dialogue ${speakerClass}`}>
              <span className="dialogue-speaker">{currentLine.speaker}：</span>
              <span className="dialogue-text">{currentLine.text}</span>
            </div>
          </div>

          {/* 进度指示 */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '4px',
            marginTop: '16px'
          }}>
            {dialogLines.map((_, i) => (
              <div
                key={i}
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: i <= dialogIndex ? 'var(--accent-blue)' : 'var(--bg-paper-dark)'
                }}
              ></div>
            ))}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-primary" onClick={onContinue}>
            {isLast ? '结束通话' : '继续'}
          </button>
        </div>
      </div>
    </div>
  );
}

export { CallParentSelectModal, CallParentDialogModal }
