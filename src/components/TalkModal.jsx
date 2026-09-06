// 谈心系统组件（UI改版）
import React from 'react';
import UnlockSystem from '../game/unlockSystem.js';
import TalkData from '../data/talkData.js';
import Icons from './icons.jsx';
import { isBgStudent, getBgTopics } from '../game/bgInteraction.js';

// 学生选择列表面板
function TalkStudentSelectModal({ students, trustMap, interactionMap, insightLevel, onSelect, onClose }) {
  return (
    <div className="dialogue-panel-overlay">
      <div className="dialogue-panel">
        <div className="dialogue-panel-header">
          <div className="dialogue-panel-avatar">{Icons.chat}</div>
          <div className="dialogue-panel-title">
            <div className="dialogue-panel-name">找学生谈心</div>
            <div className="dialogue-panel-sub">选择一位学生 · 消耗 AP 2</div>
          </div>
          <button className="dialogue-panel-close" onClick={onClose}>
            {Icons.close}
          </button>
        </div>

        <div className="dialogue-panel-body" style={{ paddingTop: 12 }}>
          <div className="panel-dialogue-narrator" style={{ marginTop: 0 }}>
            你想找哪位同学谈心？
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
                      <div className="student-select-name">
                        {student.name}
                        <span style={{ fontSize: 10, color: 'var(--text-faint)', fontWeight: 'normal', marginLeft: 6 }}>
                          同学
                        </span>
                      </div>
                      <div className="student-select-desc">
                        {student.archetype} · {(student.traitTags || []).slice(0, 2).join('·')}
                      </div>
                    </div>
                  </div>
                );
              }

              const trust = trustMap[student.id] || 20;
              const interactions = interactionMap[student.id] || 0;
              const unlockLevel = UnlockSystem.getUnlockLevel(student.id, interactions, trust, insightLevel);
              const info = UnlockSystem.getStudentDisplayInfo(student, unlockLevel, trust);

              return (
                <div key={student.id} className="student-select-card" onClick={() => onSelect(student.id)}>
                  <div className="student-avatar">
                    {unlockLevel >= 1 ? student.name.charAt(0) : '?'}
                  </div>
                  <div className="student-select-info">
                    <div className="student-select-name">
                      {student.name}
                      <span style={{ fontSize: 10, color: 'var(--text-faint)', fontWeight: 'normal', marginLeft: 6 }}>
                        {info.unlockName}
                      </span>
                    </div>
                    <div className="student-select-desc">
                      {unlockLevel >= 1 ? info.impression : '尚未了解...'}
                    </div>
                    {info.tags && info.tags.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
                        {info.tags.map((tag, i) => (
                          <span key={i} className="student-tag" style={{ fontSize: 10 }}>
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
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

// 谈心对话面板
function TalkDialogModal({
  student,
  trust,
  insightLevel,
  unlockLevel,
  studentTags,
  recentEvents,
  day,
  talkState,
  onTopicSelect,
  onEnd,
  onContinue,
  onPathOptionSelect,
  developmentPath,
  talkHistory,
  absoluteDay,
  discoveredSecrets,
  completedDeepTalks,
  onDeepTalkOptionSelect,
}) {
  if (!student) return null;

  const { step, opening, currentTopic, response, closing } = talkState;
  const pathOptions = talkState._pathOptions || null;

  // 背景板学生：固定三个轻量话题；主要学生走 TalkData 主链路
  const availableTopics = isBgStudent(student.id)
    ? getBgTopics()
    : TalkData.getAvailableTopics({
    studentId: student.id,
    trust: trust,
    insightLevel: insightLevel,
    unlockLevel: unlockLevel,
    studentTags: studentTags || [],
    recentEvents: recentEvents || [],
    day: day || 1,
    talkHistory: talkHistory || {},
    developmentPath: developmentPath || {
      path: 'undecided',
      stage: 'exploring',
      pathTalkCount: 0,
      leaningPath: null,
      exploredPaths: [],
    },
    absoluteDay: absoluteDay || day || 1,
    discoveredSecrets: discoveredSecrets || {},
    completedDeepTalks: completedDeepTalks || {},
  });

  return (
    <div className="dialogue-panel-overlay">
      <div className="dialogue-panel">
        {/* 头部 */}
        <div className="dialogue-panel-header">
          <div className="dialogue-panel-avatar">{student.name.charAt(0)}</div>
          <div className="dialogue-panel-title">
            <div className="dialogue-panel-name">与 {student.name} 谈心</div>
            <div className="dialogue-panel-sub">{student.seat || student.seatZone || '教室'} · 一对一谈心</div>
          </div>
          <button className="dialogue-panel-close" onClick={onEnd}>
            {Icons.close}
          </button>
        </div>

        {/* 内容区 */}
        <div className="dialogue-panel-body">
          {/* 开场 */}
          {step === 'opening' && opening && (
            <>
              <div className="panel-dialogue-narrator">{opening.text}</div>
              <div className="panel-dialogue student">
                <div className="panel-dialogue-bubble">
                  <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 2 }}>{student.name}</div>
                  {opening.studentLine}
                </div>
              </div>
            </>
          )}

          {/* 话题选择 */}
          {step === 'topics' && (
            <>
              <div className="panel-dialogue-narrator">你想和 {student.name} 聊些什么？</div>
              <div className="topic-grid">
                {availableTopics.map((topic) => (
                  <button key={topic.id} className="topic-btn" onClick={() => onTopicSelect(topic.id)}>
                    {topic.type === 'special' && <span className="topic-badge special">专属</span>}
                    {topic.type === 'event' && <span className="topic-badge event">事件</span>}
                    {topic.type === 'tag' && <span className="topic-badge tag">洞察</span>}
                    {topic.type === 'path' && <span className="topic-badge path">方向</span>}
                    {topic.type === 'path_guide' && (
                      <span className="topic-badge" style={{ background: 'rgba(196,154,74,0.15)', color: 'var(--accent-gold)', borderColor: 'var(--accent-gold)' }}>引导</span>
                    )}
                    {topic.name}
                  </button>
                ))}
              </div>
              {availableTopics.length < 6 && (
                <div style={{ fontSize: 11, color: 'var(--text-faint)', textAlign: 'center', marginTop: 8, fontStyle: 'italic' }}>
                  更多话题将随着信任度和洞察等级提升而解锁...
                </div>
              )}
            </>
          )}

          {/* 对话回应 */}
          {step === 'response' && response && (
            <>
              <div className="panel-dialogue self">
                <div className="panel-dialogue-bubble">
                  <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 2 }}>你</div>
                  {response.playerLine}
                </div>
              </div>
              <div className="panel-dialogue-narrator">{response.response.reaction}</div>
              <div className="panel-dialogue student">
                <div className="panel-dialogue-bubble">
                  <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 2 }}>{student.name}</div>
                  {response.response.studentLine}
                </div>
              </div>
              {response.response.effect && (
                <div className="effect-feedback">
                  {getEffectDescription(response.response.effect, student)}
                </div>
              )}
            </>
          )}

          {/* 路径选项阶段 */}
          {step === 'options' && pathOptions && pathOptions.length > 0 && (
            <>
              <div className="panel-dialogue-narrator">你的回应——</div>
              <div className="topic-grid">
                {pathOptions.map((opt, idx) => (
                  <button
                    key={idx}
                    className="topic-btn"
                    style={opt.commitPath ? { borderColor: 'var(--accent-gold)', borderWidth: 2 } : undefined}
                    onClick={() => onPathOptionSelect && onPathOptionSelect(idx)}
                  >
                    {opt.commitPath && <span className="topic-badge" style={{ background: 'rgba(196,154,74,0.15)', color: 'var(--accent-gold)', borderColor: 'var(--accent-gold)' }}>确认方向</span>}
                    {opt.text}
                  </button>
                ))}
              </div>
            </>
          )}

          {/* 深度对话进行中 */}
          {step === 'deep_talk' && talkState.deepTalk && talkState.deepTalk.currentRound && (
            <>
              {talkState.deepTalk.history && talkState.deepTalk.history.length > 0 && (
                <div style={{ maxHeight: 180, overflowY: 'auto', marginBottom: 12, padding: 8, background: 'rgba(168,144,96,0.05)', borderRadius: 4 }}>
                  {talkState.deepTalk.history.map((h, idx) => {
                    if (h.type === 'narrator') return <div key={idx} className="panel-dialogue-narrator" style={{ fontSize: 12, marginBottom: 4 }}>{h.text}</div>;
                    if (h.type === 'self') return (
                      <div key={idx} className="panel-dialogue self" style={{ marginBottom: 6 }}>
                        <div className="panel-dialogue-bubble" style={{ padding: '6px 10px', fontSize: 13 }}>
                          <div style={{ fontSize: 10, opacity: 0.7, marginBottom: 1 }}>你</div>{h.text}
                        </div>
                      </div>
                    );
                    return (
                      <div key={idx} className="panel-dialogue student" style={{ marginBottom: 6 }}>
                        <div className="panel-dialogue-bubble" style={{ padding: '6px 10px', fontSize: 13 }}>
                          <div style={{ fontSize: 10, opacity: 0.7, marginBottom: 1 }}>{student.name}</div>{h.text}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              {talkState.deepTalk.currentRound.narrator && (
                <div className="panel-dialogue-narrator">{talkState.deepTalk.currentRound.narrator}</div>
              )}
              <div className="panel-dialogue student">
                <div className="panel-dialogue-bubble">
                  <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 2 }}>{student.name}</div>
                  {talkState.deepTalk.currentRound.student}
                </div>
              </div>
              <div className="topic-grid" style={{ marginTop: 12 }}>
                {talkState.deepTalk.currentRound.options.map((opt, idx) => (
                  <button key={idx} className="topic-btn" onClick={() => onDeepTalkOptionSelect && onDeepTalkOptionSelect(idx)}>
                    {opt.text}
                  </button>
                ))}
              </div>
            </>
          )}

          {/* 深度对话结束 */}
          {step === 'deep_closing' && talkState.deepTalk && (
            <>
              {talkState.deepTalk.history && talkState.deepTalk.history.length > 0 && (
                <div style={{ maxHeight: 200, overflowY: 'auto', marginBottom: 12, padding: 8, background: 'rgba(168,144,96,0.05)', borderRadius: 4 }}>
                  {talkState.deepTalk.history.map((h, idx) => {
                    if (h.type === 'narrator') return <div key={idx} className="panel-dialogue-narrator" style={{ fontSize: 12, marginBottom: 4 }}>{h.text}</div>;
                    if (h.type === 'self') return (
                      <div key={idx} className="panel-dialogue self" style={{ marginBottom: 6 }}>
                        <div className="panel-dialogue-bubble" style={{ padding: '6px 10px', fontSize: 13 }}>
                          <div style={{ fontSize: 10, opacity: 0.7, marginBottom: 1 }}>你</div>{h.text}
                        </div>
                      </div>
                    );
                    return (
                      <div key={idx} className="panel-dialogue student" style={{ marginBottom: 6 }}>
                        <div className="panel-dialogue-bubble" style={{ padding: '6px 10px', fontSize: 13 }}>
                          <div style={{ fontSize: 10, opacity: 0.7, marginBottom: 1 }}>{student.name}</div>{h.text}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              <div className="panel-dialogue-narrator" style={{ textAlign: 'center' }}>
                {talkState.deepTalk.endNarrator || '谈话结束了。'}
              </div>
            </>
          )}

          {/* 结束 */}
          {step === 'closing' && (
            <div className="panel-dialogue-narrator" style={{ textAlign: 'center' }}>{closing}</div>
          )}
        </div>

        {/* 底部操作 */}
        <div className="dialogue-panel-footer">
          <button className="panel-end-btn" onClick={onEnd}>
            {step === 'deep_closing' || step === 'closing' ? '结束谈话' : '结束谈心'}
          </button>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {(step === 'opening' || step === 'response') && (
              <button className="panel-continue-btn" onClick={onContinue}>
                {step === 'opening' ? '选择话题' : pathOptions ? '选择回应' : '继续'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function getEffectDescription(effect, student) {
  const parts = [];
  const ta = student && student.gender === '女' ? '她' : '他';

  if (effect.trust > 8) parts.push('你感觉你们之间的距离明显拉近了。');
  else if (effect.trust > 3) parts.push(`你感觉${ta}对你更亲近了一些。`);
  else if (effect.trust > 0) parts.push(`${ta}对你的态度似乎柔和了一点。`);
  else if (effect.trust < -8) parts.push(`你能感觉到${ta}对你产生了明显的抵触。`);
  else if (effect.trust < -3) parts.push(`${ta}看你的眼神里多了一丝疏离。`);
  else if (effect.trust < 0) parts.push(`${ta}似乎有点不太高兴。`);

  if (effect.mental > 8) parts.push(`${ta}看起来心情好了很多。`);
  else if (effect.mental > 3) parts.push(`${ta}的神情舒展了一些。`);
  else if (effect.mental > 0) parts.push(`你感觉${ta}的心情稍微好了一点。`);
  else if (effect.mental < -8) parts.push(`${ta}的情绪明显低落了下去。`);
  else if (effect.mental < -3) parts.push(`${ta}看起来有些难过。`);
  else if (effect.mental < 0) parts.push(`${ta}的表情黯淡了一些。`);

  if (effect.grades > 5) parts.push(`你觉得这次谈话对${ta}的学习应该会有帮助。`);
  else if (effect.grades > 0) parts.push(`${ta}似乎在学习上有所领悟。`);

  if (parts.length === 0) parts.push('谈话结束了。');
  return parts.join(' ');
}

export { TalkStudentSelectModal, TalkDialogModal, getEffectDescription };
