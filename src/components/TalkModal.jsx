// 谈心系统组件
import React from 'react'
import UnlockSystem from '../game/unlockSystem.js'
import TalkData from '../data/talkData.js'
import Icons from './icons.jsx'

// 学生选择列表弹窗
function TalkStudentSelectModal({ students, trustMap, interactionMap, insightLevel, onSelect, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={e => e.stopPropagation()}
        style={{ width: '560px' }}
      >
        <div className="modal-header">
          <span className="modal-title">找哪位同学谈心？</span>
          <button className="modal-close" onClick={onClose}>
            {Icons.close}
          </button>
        </div>
        <div className="modal-body">
          <div style={{
            fontSize: '12px',
            color: 'var(--text-muted)',
            marginBottom: '12px',
            fontFamily: "'Noto Sans SC', sans-serif",
            textAlign: 'center'
          }}>
            选择一位学生进行谈心 · 消耗行动点 2
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '8px',
            maxHeight: '420px',
            overflowY: 'auto',
            paddingRight: '4px'
          }}>
            {students.map(student => {
              const trust = trustMap[student.id] || 20;
              const interactions = interactionMap[student.id] || 0;
              const unlockLevel = UnlockSystem.getUnlockLevel(student.id, interactions, trust, insightLevel);
              const info = UnlockSystem.getStudentDisplayInfo(student, unlockLevel, trust);

              return (
                <div
                  key={student.id}
                  className="talk-student-card"
                  onClick={() => onSelect(student.id)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div className="student-avatar" style={{ width: '28px', height: '28px', fontSize: '12px' }}>
                      {unlockLevel >= 1 ? student.name.charAt(0) : '?'}
                    </div>
                    <span style={{
                      fontWeight: 500,
                      fontSize: '14px',
                      color: 'var(--text-ink)',
                      fontFamily: "'Noto Sans SC', sans-serif"
                    }}>
                      {student.name}
                    </span>
                    <span style={{
                      marginLeft: 'auto',
                      fontSize: '10px',
                      color: 'var(--text-faint)',
                      fontFamily: "'Noto Sans SC', sans-serif"
                    }}>
                      {info.unlockName}
                    </span>
                  </div>
                  <div style={{
                    fontSize: '11px',
                    color: 'var(--text-muted)',
                    fontFamily: "'Noto Sans SC', sans-serif",
                    lineHeight: 1.4
                  }}>
                    {unlockLevel >= 1 ? info.impression : '尚未了解...'}
                  </div>
                  {info.tags && info.tags.length > 0 && (
                    <div style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '4px'
                    }}>
                      {info.tags.map((tag, i) => (
                        <span key={i} className="student-tag">{tag}</span>
                      ))}
                    </div>
                  )}
                  {info.showMentalBar && (
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '10px',
                      color: 'var(--text-muted)',
                      fontFamily: "'Noto Sans SC', sans-serif"
                    }}>
                      <span>心理：</span>
                      <div style={{
                        flex: 1,
                        height: '4px',
                        background: 'var(--bg-paper-dark)',
                        borderRadius: '2px',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          height: '100%',
                          width: `${student.stats.mental}%`,
                          background: student.stats.mental > 60 ? 'var(--accent-green)' :
                                     student.stats.mental > 30 ? 'var(--accent-gold)' : 'var(--accent-red)',
                          borderRadius: '2px'
                        }}></div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// 谈心对话场景弹窗
function TalkDialogModal({ student, trust, insightLevel, unlockLevel, studentTags, recentEvents, day, talkState, onTopicSelect, onEnd, onContinue, onPathOptionSelect, developmentPath, talkHistory, absoluteDay, completedDeepTalks, onDeepTalkOptionSelect }) {
  if (!student) return null;

  // talkState: { step, opening, currentTopic, response, closing, _pathOptions }
  const { step, opening, currentTopic, response, closing } = talkState;
  const pathOptions = talkState._pathOptions || null;

  // 动态获取可用话题列表
  const availableTopics = TalkData.getAvailableTopics({
    studentId: student.id,
    trust: trust,
    insightLevel: insightLevel,
    unlockLevel: unlockLevel,
    studentTags: studentTags || [],
    recentEvents: recentEvents || [],
    day: day || 1,
    talkHistory: talkHistory || {},
    developmentPath: developmentPath || { path: 'undecided', stage: 'exploring', pathTalkCount: 0, leaningPath: null, exploredPaths: [] },
    absoluteDay: absoluteDay || day || 1
  });

  return (
    <div className="modal-overlay" style={{ background: 'rgba(58, 46, 31, 0.6)' }}>
      <div
        className="modal-content"
        style={{
          width: '600px',
          maxHeight: '85vh',
          background: 'var(--bg-paper)',
          backgroundImage: `
            repeating-linear-gradient(
              0deg,
              transparent,
              transparent 28px,
              rgba(168, 144, 96, 0.1) 28px,
              rgba(168, 144, 96, 0.1) 29px
            )
          `
        }}
      >
        <div className="modal-header" style={{ background: 'var(--bg-panel)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="student-avatar" style={{ width: '32px', height: '32px', fontSize: '14px' }}>
              {student.name.charAt(0)}
            </div>
            <span className="modal-title">{student.name}</span>
            <span style={{
              fontSize: '12px',
              color: 'var(--text-muted)',
              fontFamily: "'Noto Sans SC', sans-serif"
            }}>
              {student.seat}
            </span>
          </div>
          <button className="modal-close" onClick={onEnd}>
            {Icons.close}
          </button>
        </div>

        <div className="modal-body" style={{ padding: '24px 28px' }}>
          {/* 开场 */}
          {step === 'opening' && opening && (
            <div style={{ animation: 'fadeIn 0.5s ease' }}>
              <p className="story-narrator" style={{ marginBottom: '20px' }}>
                {opening.text}
              </p>
              <div className="story-dialogue student" style={{ marginBottom: '24px' }}>
                <span className="dialogue-speaker">{student.name}：</span>
                <span className="dialogue-text">{opening.studentLine}</span>
              </div>
              <div style={{
                textAlign: 'center',
                color: 'var(--text-faint)',
                fontSize: '12px',
                marginTop: '16px',
                animation: 'blink 2s infinite',
                cursor: 'pointer'
              }} onClick={onContinue}>
                点击继续...
              </div>
            </div>
          )}

          {/* 话题选择 */}
          {step === 'topics' && (
            <div style={{ animation: 'fadeIn 0.5s ease' }}>
              <div style={{
                fontSize: '14px',
                color: 'var(--text-ink)',
                marginBottom: '16px',
                textAlign: 'center',
                fontFamily: "'Noto Sans SC', sans-serif",
                fontWeight: 500
              }}>
                你想和{student.name}聊些什么？
              </div>
              <div className="event-choices">
                {availableTopics.map(topic => (
                  <button
                    key={topic.id}
                    className={`event-choice-btn topic-${topic.type}`}
                    onClick={() => onTopicSelect(topic.id)}
                  >
                    {topic.type === 'special' && <span className="topic-badge special">专属</span>}
                    {topic.type === 'event' && <span className="topic-badge event">事件</span>}
                    {topic.type === 'tag' && <span className="topic-badge tag">洞察</span>}
                    {topic.type === 'path' && <span className="topic-badge" style={{ background: 'rgba(91, 117, 83, 0.15)', color: 'var(--accent-green)', borderColor: 'var(--accent-green)' }}>方向</span>}
                    {topic.type === 'path_guide' && <span className="topic-badge" style={{ background: 'rgba(168, 144, 96, 0.15)', color: 'var(--accent-gold)', borderColor: 'var(--accent-gold)' }}>引导</span>}
                    {topic.evolved && <span style={{ marginLeft: '4px', fontSize: '10px', color: 'var(--text-faint)' }}>·已深入</span>}
                    {topic.name}
                  </button>
                ))}
                {availableTopics.length < 6 && (
                  <div style={{
                    fontSize: '11px',
                    color: 'var(--text-faint)',
                    textAlign: 'center',
                    marginTop: '8px',
                    fontStyle: 'italic',
                    fontFamily: "'Noto Sans SC', sans-serif"
                  }}>
                    更多话题将随着信任度和洞察等级提升而解锁...
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 对话回应 */}
          {step === 'response' && response && (
            <div style={{ animation: 'fadeIn 0.5s ease' }}>
              {/* 玩家的话 */}
              <div className="story-dialogue self" style={{ marginBottom: '20px' }}>
                <span className="dialogue-speaker">你：</span>
                <span className="dialogue-text">{response.playerLine}</span>
              </div>

              {/* 学生回应 */}
              <p className="story-narrator" style={{ marginBottom: '12px', fontSize: '14px' }}>
                {response.response.reaction}
              </p>
              <div className="story-dialogue student" style={{ marginBottom: '24px' }}>
                <span className="dialogue-speaker">{student.name}：</span>
                <span className="dialogue-text">{response.response.studentLine}</span>
              </div>

              {/* 模糊效果反馈 */}
              {response.response.effect && (
                <div style={{
                  padding: '12px 16px',
                  background: 'rgba(91, 117, 83, 0.06)',
                  borderLeft: '3px solid var(--accent-green)',
                  borderRadius: '0 4px 4px 0',
                  fontSize: '13px',
                  color: 'var(--text-ink-light)',
                  lineHeight: 1.8,
                  marginBottom: '20px'
                }}>
                  {getEffectDescription(response.response.effect, student)}
                </div>
              )}

              {/* 如果有路径选项，显示"继续选择"而非直接结束 */}
              {pathOptions && pathOptions.length > 0 ? (
                <div style={{
                  textAlign: 'center',
                  color: 'var(--text-faint)',
                  fontSize: '12px',
                  animation: 'blink 2s infinite',
                  cursor: 'pointer'
                }} onClick={onContinue}>
                  点击继续，选择你的回应...
                </div>
              ) : (
                <div style={{
                  textAlign: 'center',
                  color: 'var(--text-faint)',
                  fontSize: '12px',
                  animation: 'blink 2s infinite',
                  cursor: 'pointer'
                }} onClick={onContinue}>
                  点击继续...
                </div>
              )}
            </div>
          )}

          {/* 路径选项阶段 */}
          {step === 'options' && pathOptions && pathOptions.length > 0 && (
            <div style={{ animation: 'fadeIn 0.5s ease' }}>
              <div style={{
                fontSize: '14px',
                color: 'var(--text-ink)',
                marginBottom: '16px',
                textAlign: 'center',
                fontFamily: "'Noto Sans SC', sans-serif",
                fontWeight: 500
              }}>
                你的回应——
              </div>
              <div className="event-choices">
                {pathOptions.map((opt, idx) => (
                  <button
                    key={idx}
                    className="event-choice-btn"
                    style={{
                      borderColor: opt.pathEffect ? 'var(--accent-green)' : undefined,
                      borderWidth: opt.pathEffect ? '2px' : undefined
                    }}
                    onClick={() => onPathOptionSelect && onPathOptionSelect(idx)}
                  >
                    {opt.commitPath && <span className="topic-badge" style={{ background: 'rgba(91, 117, 83, 0.2)', color: 'var(--accent-green)', borderColor: 'var(--accent-green)', marginRight: '6px' }}>确认方向</span>}
                    {opt.text}
                  </button>
                ))}
              </div>
            </div>
          )}



          {/* 深度对话进行中 */}
          {step === 'deep_talk' && talkState.deepTalk && talkState.deepTalk.currentRound && (
            <div style={{ animation: 'fadeIn 0.5s ease' }}>
              {/* 对话历史 */}
              {talkState.deepTalk.history && talkState.deepTalk.history.length > 0 && (
                <div style={{
                  maxHeight: '200px',
                  overflowY: 'auto',
                  marginBottom: '16px',
                  padding: '8px 12px',
                  background: 'rgba(168, 144, 96, 0.05)',
                  borderRadius: '4px',
                  borderLeft: '2px solid rgba(168, 144, 96, 0.2)'
                }}>
                  {talkState.deepTalk.history.map((h, idx) => {
                    if (h.type === 'narrator') {
                      return <p key={idx} className="story-narrator" style={{ fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{h.text}</p>;
                    }
                    if (h.type === 'self') {
                      return <div key={idx} className="story-dialogue self" style={{ marginBottom: '8px' }}>
                        <span className="dialogue-speaker">你：</span>
                        <span className="dialogue-text" style={{ fontSize: '13px' }}>{h.text}</span>
                      </div>;
                    }
                    return <div key={idx} className="story-dialogue student" style={{ marginBottom: '8px' }}>
                      <span className="dialogue-speaker">{student.name}：</span>
                      <span className="dialogue-text" style={{ fontSize: '13px' }}>{h.text}</span>
                    </div>;
                  })}
                </div>
              )}

              {/* 当前轮次：旁白 */}
              {talkState.deepTalk.currentRound.narrator && (
                <p className="story-narrator" style={{ marginBottom: '12px', fontSize: '14px' }}>
                  {talkState.deepTalk.currentRound.narrator}
                </p>
              )}

              {/* 当前轮次：学生台词 */}
              <div className="story-dialogue student" style={{ marginBottom: '24px' }}>
                <span className="dialogue-speaker">{student.name}：</span>
                <span className="dialogue-text">{talkState.deepTalk.currentRound.student}</span>
              </div>

              {/* 选项 */}
              <div className="event-choices">
                {talkState.deepTalk.currentRound.options.map((opt, idx) => (
                  <button
                    key={idx}
                    className="event-choice-btn"
                    onClick={() => onDeepTalkOptionSelect && onDeepTalkOptionSelect(idx)}
                  >
                    {opt.text}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 深度对话结束 */}
          {step === 'deep_closing' && talkState.deepTalk && (
            <div style={{ animation: 'fadeIn 0.5s ease' }}>
              {/* 对话历史 */}
              {talkState.deepTalk.history && talkState.deepTalk.history.length > 0 && (
                <div style={{
                  maxHeight: '240px',
                  overflowY: 'auto',
                  marginBottom: '16px',
                  padding: '8px 12px',
                  background: 'rgba(168, 144, 96, 0.05)',
                  borderRadius: '4px',
                  borderLeft: '2px solid rgba(168, 144, 96, 0.2)'
                }}>
                  {talkState.deepTalk.history.map((h, idx) => {
                    if (h.type === 'narrator') {
                      return <p key={idx} className="story-narrator" style={{ fontSize: '12px', marginBottom: '6px', color: 'var(--text-muted)' }}>{h.text}</p>;
                    }
                    if (h.type === 'self') {
                      return <div key={idx} className="story-dialogue self" style={{ marginBottom: '8px' }}>
                        <span className="dialogue-speaker">你：</span>
                        <span className="dialogue-text" style={{ fontSize: '13px' }}>{h.text}</span>
                      </div>;
                    }
                    return <div key={idx} className="story-dialogue student" style={{ marginBottom: '8px' }}>
                      <span className="dialogue-speaker">{student.name}：</span>
                      <span className="dialogue-text" style={{ fontSize: '13px' }}>{h.text}</span>
                    </div>;
                  })}
                </div>
              )}

              {/* 结束旁白 */}
              <p className="story-narrator" style={{ marginBottom: '24px', textAlign: 'center' }}>
                {talkState.deepTalk.endNarrator || '谈话结束了。'}
              </p>

              <div style={{ textAlign: 'center' }}>
                <button
                  className="event-choice-btn"
                  style={{
                    maxWidth: '200px',
                    margin: '0 auto',
                    textAlign: 'center',
                    background: 'var(--accent-blue)',
                    color: 'white',
                    borderColor: 'var(--accent-blue)'
                  }}
                  onClick={onEnd}
                >
                  结束谈话
                </button>
              </div>
            </div>
          )}

          {/* 结束 */}
          {step === 'closing' && (
            <div style={{ animation: 'fadeIn 0.5s ease', textAlign: 'center' }}>
              <p className="story-narrator" style={{ marginBottom: '24px' }}>
                {closing}
              </p>
              <button
                className="event-choice-btn"
                style={{
                  maxWidth: '200px',
                  margin: '0 auto',
                  textAlign: 'center',
                  background: 'var(--accent-blue)',
                  color: 'white',
                  borderColor: 'var(--accent-blue)'
                }}
                onClick={onEnd}
              >
                结束谈话
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// 根据效果生成描述性反馈
function getEffectDescription(effect, student) {
  const parts = [];
  const ta = student && student.gender === '女' ? '她' : '他';

  if (effect.trust > 8) {
    parts.push('你感觉你们之间的距离明显拉近了。');
  } else if (effect.trust > 3) {
    parts.push(`你感觉${ta}对你更亲近了一些。`);
  } else if (effect.trust > 0) {
    parts.push(`${ta}对你的态度似乎柔和了一点。`);
  } else if (effect.trust < -8) {
    parts.push(`你能感觉到${ta}对你产生了明显的抵触。`);
  } else if (effect.trust < -3) {
    parts.push(`${ta}看你的眼神里多了一丝疏离。`);
  } else if (effect.trust < 0) {
    parts.push(`${ta}似乎有点不太高兴。`);
  }

  if (effect.mental > 8) {
    parts.push(`${ta}看起来心情好了很多。`);
  } else if (effect.mental > 3) {
    parts.push(`${ta}的神情舒展了一些。`);
  } else if (effect.mental > 0) {
    parts.push(`你感觉${ta}的心情稍微好了一点。`);
  } else if (effect.mental < -8) {
    parts.push(`${ta}的情绪明显低落了下去。`);
  } else if (effect.mental < -3) {
    parts.push(`${ta}看起来有些难过。`);
  } else if (effect.mental < 0) {
    parts.push(`${ta}的表情黯淡了一些。`);
  }

  if (effect.grades > 5) {
    parts.push(`你觉得这次谈话对${ta}的学习应该会有帮助。`);
  } else if (effect.grades > 0) {
    parts.push(`${ta}似乎在学习上有所领悟。`);
  }

  if (parts.length === 0) {
    parts.push('谈话结束了。');
  }

  return parts.join(' ');
}

export { TalkStudentSelectModal, TalkDialogModal, getEffectDescription }
