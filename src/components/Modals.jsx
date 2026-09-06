// 弹窗组件集合
import React from 'react';
import UnlockSystem from '../game/unlockSystem.js';
import Icons from './icons.jsx';
import GameState from '../game/gameState.js';
import { isBgStudent } from '../game/bgInteraction.js';

// 学生详情弹窗
function StudentModal({ student, insightLevel, trust, interactions, examHistory, onClose }) {
  if (!student) return null;

  // 背景板学生：轻量档案（无 stats/hidden/tags 深池字段，不走 UnlockSystem）
  if (isBgStudent(student.id)) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <span className="modal-title">学生档案</span>
            <button className="modal-close" onClick={onClose}>
              {Icons.close}
            </button>
          </div>
          <div className="modal-body">
            <div className="student-detail-info">
              <div className="student-detail-avatar">{student.name.charAt(0)}</div>
              <div className="student-detail-basic">
                <div className="student-detail-name">{student.name}</div>
                <div className="student-detail-seat">
                  {student.seatZone || '教室'} · {student.gender}生
                </div>
              </div>
            </div>
            <div className="detail-section">
              <div className="detail-section-title">基本印象</div>
              <div className="detail-section-content">
                {student.archetype}，成绩{student.gradeBand}等，年级排名大约{student.rankRange}。
              </div>
            </div>
            {(student.traitTags || []).length > 0 && (
              <div className="detail-section">
                <div className="detail-section-title">性格标签</div>
                <div className="detail-section-content">
                  <div className="student-tags">
                    {student.traitTags.map((tag, i) => (
                      <span key={i} className="student-tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
            {student.relatedDeepId && student.relationType && student.relationType !== '无' && (
              <div className="detail-section">
                <div className="detail-section-title">人际关系</div>
                <div className="detail-section-content">和班里某位主要学生是「{student.relationType}」关系。</div>
              </div>
            )}
            <div
              style={{
                fontSize: '11px',
                color: 'var(--text-faint)',
                marginTop: '8px',
                fontStyle: 'italic',
                textAlign: 'center',
              }}
            >
              这是一位普通的班级同学，可以通过谈心、联系家长做简单了解。
            </div>
          </div>
        </div>
      </div>
    );
  }

  const unlockLevel = UnlockSystem.getUnlockLevel(student.id, interactions, trust, insightLevel);
  const info = UnlockSystem.getStudentDisplayInfo(student, unlockLevel, trust);

  const renderUnknown = (text) => <span style={{ color: 'var(--text-faint)', fontStyle: 'italic' }}>{text}</span>;

  const renderStatBar = (label, value, color, showValue) => (
    <div className="stat-bar-item">
      <span className="stat-bar-label">{label}</span>
      <div className="stat-bar-track">
        {showValue ? (
          <div
            className="stat-bar-fill"
            style={{ width: `${value}%`, background: color || 'var(--accent-blue)' }}
          ></div>
        ) : (
          <div className="stat-bar-fill unknown" style={{ width: '100%', background: 'var(--bg-paper-dark)' }}></div>
        )}
      </div>
      <span className="stat-bar-value">{showValue ? Math.round(value) : '???'}</span>
    </div>
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">学生档案</span>
          <button className="modal-close" onClick={onClose}>
            {Icons.close}
          </button>
        </div>
        <div className="modal-body">
          {/* 基本信息 */}
          <div className="student-detail-info">
            <div className="student-detail-avatar">{student.name.charAt(0)}</div>
            <div className="student-detail-basic">
              <div className="student-detail-name">{student.name}</div>
              <div className="student-detail-seat">
                {student.seat} · {student.gender}生
              </div>
              <div
                style={{
                  fontSize: '11px',
                  color: 'var(--accent-gold)',
                  marginTop: '4px',
                  fontFamily: "'Noto Sans SC', sans-serif",
                }}
              >
                了解程度：{info.unlockName}（Lv.{unlockLevel}）
              </div>
            </div>
          </div>

          {/* 外观印象 */}
          <div className="detail-section">
            <div className="detail-section-title">外观印象</div>
            <div className="detail-section-content">{info.appearance}</div>
          </div>

          {/* 性格标签 */}
          <div className="detail-section">
            <div className="detail-section-title">性格标签</div>
            <div className="detail-section-content">
              {info.tags && info.tags.length > 0 ? (
                <div className="student-tags">
                  {info.tags.map((tag, i) => (
                    <span key={i} className="student-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              ) : (
                renderUnknown('尚不了解...')
              )}
              {unlockLevel < 3 && unlockLevel > 0 && (
                <div
                  style={{
                    fontSize: '11px',
                    color: 'var(--text-faint)',
                    marginTop: '8px',
                    fontStyle: 'italic',
                  }}
                >
                  多互动了解更多...
                </div>
              )}
            </div>
          </div>

          {/* 能力评估 */}
          <div className="detail-section">
            <div className="detail-section-title">能力评估</div>
            <div className="stat-bars">
              {renderStatBar('学业成绩', student.stats.grades, 'var(--accent-blue)', info.showGradeBar)}
              {renderStatBar('心理状态', student.stats.mental, 'var(--mental-color)', info.showMentalBar)}
              {renderStatBar('服从度', student.stats.obedience, 'var(--accent-gold)', info.showFullStats)}
              {renderStatBar('潜力值', student.stats.potential, 'var(--accent-green)', info.showFullStats)}
            </div>
            {!info.showGradeBar && (
              <div
                style={{
                  fontSize: '11px',
                  color: 'var(--text-faint)',
                  marginTop: '8px',
                  fontStyle: 'italic',
                  textAlign: 'center',
                }}
              >
                多接触才能了解学生的真实情况...
              </div>
            )}
          </div>

          {/* 历次考试成绩 */}
          <div className="detail-section">
            <div className="detail-section-title">考试成绩</div>
            {examHistory && examHistory.length > 0 ? (
              <div className="student-exam-history">
                {examHistory.map((exam, idx) => {
                  const record = exam.rankings && exam.rankings.find((r) => r.id === student.id);
                  if (!record) return null;
                  return (
                    <div key={idx} className="exam-history-item">
                      <div className="exam-history-header">
                        <span className="exam-history-name">{exam.examName}</span>
                        <span className="exam-history-rank">班级第{record.classRank}名</span>
                      </div>
                      <div className="exam-history-scores">
                        <span>
                          <em>语</em>
                          {record.scores.chinese}
                        </span>
                        <span>
                          <em>数</em>
                          {record.scores.math}
                        </span>
                        <span>
                          <em>英</em>
                          {record.scores.english}
                        </span>
                        <span>
                          <em>物</em>
                          {record.scores.physics}
                        </span>
                        <span>
                          <em>化</em>
                          {record.scores.chemistry}
                        </span>
                        <span>
                          <em>生</em>
                          {record.scores.biology}
                        </span>
                        <span className="total-score">
                          <em>总</em>
                          {record.total}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                style={{
                  fontSize: '12px',
                  color: 'var(--text-faint)',
                  fontStyle: 'italic',
                  textAlign: 'center',
                  padding: '16px 0',
                }}
              >
                尚无考试成绩
              </div>
            )}
          </div>

          {/* 好感度 */}
          {info.showTrust && (
            <div className="detail-section">
              <div className="detail-section-title">信任程度</div>
              <div className="detail-section-content">
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ color: 'var(--accent-gold)', fontWeight: 500 }}>{info.trustLevel.label}</span>
                  <div
                    style={{
                      flex: 1,
                      height: '6px',
                      background: 'var(--bg-paper-dark)',
                      borderRadius: '3px',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        height: '100%',
                        width: `${trust}%`,
                        background: 'var(--accent-gold)',
                        borderRadius: '3px',
                      }}
                    ></div>
                  </div>
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>
                  {info.trustLevel.desc}
                </div>
              </div>
            </div>
          )}

          {/* 性格描述 */}
          {info.personality ? (
            <div className="detail-section">
              <div className="detail-section-title">性格观察</div>
              <div className="detail-section-content">{info.personality}</div>
            </div>
          ) : unlockLevel >= 2 ? (
            <div className="detail-section">
              <div className="detail-section-title">性格观察</div>
              <div className="detail-section-content">{renderUnknown('了解还不够深入...')}</div>
            </div>
          ) : null}

          {/* 家庭背景 */}
          {info.background ? (
            <div className="detail-section">
              <div className="detail-section-title">家庭背景</div>
              <div className="detail-section-content">{info.background}</div>
            </div>
          ) : unlockLevel >= 3 ? (
            <div className="detail-section">
              <div className="detail-section-title">家庭背景</div>
              <div className="detail-section-content">{renderUnknown('尚未了解其家庭情况...')}</div>
            </div>
          ) : null}

          {/* 隐藏信息 */}
          {info.hiddenTrauma || info.hiddenSecret ? (
            <div className="detail-section">
              <div className="detail-section-title" style={{ color: 'var(--accent-red)' }}>
                内心深处
              </div>
              <div className="detail-section-content">
                {info.hiddenTrauma && (
                  <p>
                    <strong>心结：</strong>
                    {info.hiddenTrauma}
                  </p>
                )}
                {info.hiddenSecret && (
                  <p style={{ marginTop: '8px' }}>
                    <strong>秘密：</strong>
                    {info.hiddenSecret}
                  </p>
                )}
              </div>
            </div>
          ) : unlockLevel >= 4 ? (
            <div className="detail-section">
              <div className="detail-section-title" style={{ color: 'var(--accent-red)' }}>
                内心深处
              </div>
              <div className="detail-section-content">{renderUnknown('对方还没有完全敞开心扉...')}</div>
            </div>
          ) : null}

          {/* 互动记录提示 */}
          <div
            style={{
              marginTop: '16px',
              paddingTop: '12px',
              borderTop: '1px dashed var(--border-light)',
              fontSize: '11px',
              color: 'var(--text-faint)',
              textAlign: 'center',
              fontFamily: "'Noto Sans SC', sans-serif",
            }}
          >
            已互动 {interactions} 次 · 继续谈心和观察可以了解更多
          </div>
        </div>
      </div>
    </div>
  );
}

// 存档/读档弹窗
function SaveModal({ mode, onClose, onSave, onLoad }) {
  const [saves, setSaves] = React.useState([]);

  React.useEffect(() => {
    setSaves(GameState.getAllSaves());
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const handleSlotClick = (slot) => {
    if (mode === 'save') {
      onSave(slot);
      setSaves(GameState.getAllSaves());
    } else {
      if (!saves[slot].empty) {
        onLoad(slot);
      }
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">{mode === 'save' ? '保存游戏' : '读取存档'}</span>
          <button className="modal-close" onClick={onClose}>
            {Icons.close}
          </button>
        </div>
        <div className="modal-body">
          <div className="save-slot-list">
            {saves.map((save, index) => (
              <div
                key={index}
                className={`save-slot ${save.empty ? 'empty' : ''}`}
                onClick={() => handleSlotClick(index)}
              >
                {save.empty ? (
                  <span>存档位 {index + 1} - 空</span>
                ) : (
                  <>
                    <div className="save-slot-info">
                      <span className="save-slot-day">第 {save.day} 天</span>
                      <span className="save-slot-date">{formatDate(save.savedAt)}</span>
                    </div>
                    <div className="save-slot-detail">
                      班级凝聚力: {Math.round(save.cohesion || 0)} · 学业水平: {Math.round(save.classGrades || 0)}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// 事件弹窗
function EventModal({ event, onChoice }) {
  if (!event) return null;

  return (
    <div className="modal-overlay event-modal">
      <div className="modal-content">
        <div className="modal-header">
          <span className="modal-title">突发事件</span>
        </div>
        <div className="modal-body">
          <div className="event-title">—— {event.title} ——</div>
          <div className="event-description">{event.description}</div>
          <div className="event-choices">
            {event.choices.map((choice, index) => (
              <button key={index} className="event-choice-btn" onClick={() => onChoice(index)}>
                {choice.text}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// 月考结果弹窗
function ExamResultModal({ results, examCount, classCategory, onClose, milestone }) {
  if (!results) return null;

  const examName = results.examName || `第${examCount}次考试`;
  // 根据班级类别选择科目标签（'wen'=政史地 / 'li'=物化生）
  const isWen = classCategory === 'wen';
  const subjectLabels = isWen
    ? [
        { key: 'chinese', label: '语文', full: 150 },
        { key: 'math', label: '数学', full: 150 },
        { key: 'english', label: '英语', full: 150 },
        { key: 'politics', label: '政治', full: 100 },
        { key: 'history', label: '历史', full: 100 },
        { key: 'geography', label: '地理', full: 100 },
      ]
    : [
        { key: 'chinese', label: '语文', full: 150 },
        { key: 'math', label: '数学', full: 150 },
        { key: 'english', label: '英语', full: 150 },
        { key: 'physics', label: '物理', full: 100 },
        { key: 'chemistry', label: '化学', full: 100 },
        { key: 'biology', label: '生物', full: 100 },
      ];

  const renderRankChange = (change) => {
    if (change == null) return <span className="rank-change none">—</span>;
    if (change > 0) return <span className="rank-change up">↑{change}</span>;
    if (change < 0) return <span className="rank-change down">↓{Math.abs(change)}</span>;
    return <span className="rank-change none">—</span>;
  };

  return (
    <div className="modal-overlay exam-result-modal">
      <div className="modal-content exam-result-content">
        <div className="modal-header">
          <span className="modal-title">考试成绩</span>
          <button
            className="modal-close"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
          >
            {Icons.close}
          </button>
        </div>
        <div className="modal-body">
          <div className="exam-result-title">{examName}</div>
          <div className="exam-result-subtitle">
            高三（7）班 · {classCategory === 'wen' ? '政史地组合' : '物化生组合'}
          </div>

          {/* 班级统计概览 */}
          <div className="exam-stats">
            <div className="exam-stat-item">
              <div className="exam-stat-value">{results.averageScore}</div>
              <div className="exam-stat-label">班级平均分</div>
            </div>
            <div className="exam-stat-item">
              <div className="exam-stat-value">{results.topScore}</div>
              <div className="exam-stat-label">最高分</div>
            </div>
            <div className="exam-stat-item">
              <div className="exam-stat-value">{results.passCount}</div>
              <div className="exam-stat-label">本科上线人数</div>
            </div>
          </div>

          {/* 路线2-D：考前阶段目标对账 */}
          {milestone && Array.isArray(milestone.goals) && (
            <div className={`milestone-report tone-${(milestone.verdict && milestone.verdict.tone) || 'ok'}`}>
              <div className="milestone-report-head">
                <span className="milestone-report-score">
                  🎯 阶段目标对账 · {milestone.achieved}/{milestone.total} 达成
                </span>
                <span className="milestone-report-title">{milestone.verdict && milestone.verdict.title}</span>
              </div>
              <div className="milestone-report-goals">
                {milestone.goals.map((g, i) => (
                  <div key={i} className={`ms-goal-row${g.done ? ' done' : ' miss'}`}>
                    <span className="ms-goal-mark">{g.done ? '✓' : '×'}</span>
                    <span className="ms-goal-label">{g.label}</span>
                    <span className="ms-goal-actual">{g.actual}</span>
                  </div>
                ))}
              </div>
              <div className="milestone-report-text">{milestone.verdict && milestone.verdict.text}</div>
            </div>
          )}

          {/* 成绩表格 */}
          <div className="exam-table-wrapper">
            <table className="exam-table">
              <thead>
                <tr>
                  <th className="col-rank">排名</th>
                  <th className="col-name">姓名</th>
                  {subjectLabels.map((s) => (
                    <th key={s.key} className="col-subject">
                      {s.label}
                    </th>
                  ))}
                  <th className="col-total">总分</th>
                  <th className="col-grade-rank">年级排名</th>
                  {!results.isFirstExam && <th className="col-change">进退步</th>}
                </tr>
              </thead>
              <tbody>
                {results.rankings.map((student, index) => (
                  <tr key={student.id} className={index < 3 ? 'top-student' : ''}>
                    <td className="col-rank">
                      <span className={`exam-rank ${index < 3 ? 'top' + (index + 1) : ''}`}>{index + 1}</span>
                    </td>
                    <td className="col-name">{student.name}</td>
                    {subjectLabels.map((s) => (
                      <td key={s.key} className="col-subject">
                        {student.scores[s.key]}
                      </td>
                    ))}
                    <td className="col-total">{student.total}</td>
                    <td className="col-grade-rank">{student.gradeRank}</td>
                    {!results.isFirstExam && <td className="col-change">{renderRankChange(student.rankChange)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 进退步最大 */}
          {!results.isFirstExam && results.topMovers && results.topMovers.length > 0 && (
            <div className="exam-movers">
              <div className="exam-movers-section">
                <div className="exam-movers-title">进步最大</div>
                <div className="exam-movers-list">
                  {results.topMovers.map((s) => (
                    <span key={s.id} className="mover-item up">
                      {s.name} ↑{s.rankChange}
                    </span>
                  ))}
                </div>
              </div>
              <div className="exam-movers-section">
                <div className="exam-movers-title">退步最大</div>
                <div className="exam-movers-list">
                  {results.topFallers.map((s) => (
                    <span key={s.id} className="mover-item down">
                      {s.name} ↓{Math.abs(s.rankChange)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 各科统计 */}
          {results.subjectStats && (
            <div className="exam-subject-stats">
              <div className="exam-section-title">各科统计</div>
              <div className="subject-stats-grid">
                {subjectLabels.map((s) => {
                  const stat = results.subjectStats[s.key] || {};
                  return (
                    <div key={s.key} className="subject-stat-card">
                      <div className="subject-stat-name">{s.label}</div>
                      <div className="subject-stat-row">
                        <span>平均分</span>
                        <span className="subject-stat-value">{stat.average}</span>
                      </div>
                      <div className="subject-stat-row">
                        <span>最高分</span>
                        <span className="subject-stat-value">{stat.max}</span>
                      </div>
                      <div className="subject-stat-row">
                        <span>及格率</span>
                        <span className="subject-stat-value">{stat.passRate}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              style={{
                padding: '10px 30px',
                fontSize: '16px',
                background: 'var(--accent)',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
              }}
            >
              确认
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// 开场画面
function OpeningScreen({ onStart }) {
  const handleStart = () => {
    onStart('叶无忧', 'math', 'li');
  };

  return (
    <div className="opening-screen">
      <div className="opening-title">班主任模拟器</div>
      <div className="opening-subtitle">高三·那一年</div>
      <div className="opening-divider"></div>
      <div
        style={{
          width: '380px',
          background: 'var(--bg-paper)',
          borderRadius: '10px',
          padding: '24px 28px',
          marginTop: '8px',
          border: '1px solid var(--border-color)',
        }}
      >
        <div style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.9, textAlign: 'center' }}>
          你将扮演明川一中高三（7）班的新任班主任
          <br />
          姓名与任教学科，将在进入游戏后由你决定
        </div>
      </div>
      <button className="opening-btn" onClick={handleStart} style={{ marginTop: '28px' }}>
        开始游戏
      </button>
    </div>
  );
}

// Toast 通知
function Toast({ message, onClose }) {
  React.useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [message]);

  if (!message) return null;

  return <div className="toast">{message}</div>;
}

// 游戏总结弹窗
function SummaryModal({ summary, onRestart, onClose }) {
  const { title, description, stats } = summary;

  const trustLabels = ['高信任 (≥60)', '中信任 (30-59)', '低信任 (<30)'];
  const trustValues = [stats.trustDistribution.high, stats.trustDistribution.mid, stats.trustDistribution.low];
  const trustColors = ['#5b8c5a', '#c9953c', '#a0522d'];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content summary-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">本轮总结</span>
          <button className="modal-close" onClick={onClose}>
            {Icons.close}
          </button>
        </div>
        <div className="modal-body summary-body">
          {/* 标题与评语 */}
          <div className="summary-header">
            <div className="summary-title">{title}</div>
            <div className="summary-desc">{description}</div>
          </div>

          {/* 核心数据卡片 */}
          <div className="summary-stats-grid">
            <div className="summary-stat-card">
              <div className="summary-stat-value">{stats.totalDays}</div>
              <div className="summary-stat-label">经历天数</div>
            </div>
            <div className="summary-stat-card">
              <div className="summary-stat-value">{stats.totalInteractions}</div>
              <div className="summary-stat-label">谈心次数</div>
            </div>
            <div className="summary-stat-card">
              <div className="summary-stat-value">{stats.examCount}</div>
              <div className="summary-stat-label">考试次数</div>
            </div>
            <div className="summary-stat-card">
              <div className="summary-stat-value">{stats.cohesion}</div>
              <div className="summary-stat-label">班级凝聚力</div>
            </div>
          </div>

          {/* 成绩趋势 */}
          <div className="summary-section">
            <div className="summary-section-title">成绩表现</div>
            <div className="summary-trend">{stats.avgScoreTrend}</div>
          </div>

          {/* 能力成长 */}
          <div className="summary-section">
            <div className="summary-section-title">班主任能力成长</div>
            <div className="summary-ability-row">
              <span className="summary-ability-label">教学能力</span>
              <div className="summary-ability-bar">
                <div
                  className="summary-ability-fill"
                  style={{ width: `${stats.abilityGrowth.teaching * 10}%`, background: '#5b8c5a' }}
                ></div>
              </div>
              <span className="summary-ability-value">{stats.abilityGrowth.teaching}</span>
            </div>
            <div className="summary-ability-row">
              <span className="summary-ability-label">心理洞察</span>
              <div className="summary-ability-bar">
                <div
                  className="summary-ability-fill"
                  style={{ width: `${stats.abilityGrowth.insight * 10}%`, background: '#c9953c' }}
                ></div>
              </div>
              <span className="summary-ability-value">{stats.abilityGrowth.insight}</span>
            </div>
            <div className="summary-ability-row">
              <span className="summary-ability-label">管理能力</span>
              <div className="summary-ability-bar">
                <div
                  className="summary-ability-fill"
                  style={{ width: `${stats.abilityGrowth.management * 10}%`, background: '#a0522d' }}
                ></div>
              </div>
              <span className="summary-ability-value">{stats.abilityGrowth.management}</span>
            </div>
          </div>

          {/* 信任度分布 */}
          <div className="summary-section">
            <div className="summary-section-title">学生信任度分布</div>
            <div className="summary-trust-bars">
              {trustLabels.map((label, i) => (
                <div className="summary-trust-row" key={i}>
                  <span className="summary-trust-label">{label}</span>
                  <div className="summary-trust-bar-track">
                    <div
                      className="summary-trust-bar-fill"
                      style={{
                        width: `${
                          stats.trustDistribution.high + stats.trustDistribution.mid + stats.trustDistribution.low > 0
                            ? (trustValues[i] / 12) * 100
                            : 0
                        }%`,
                        background: trustColors[i],
                      }}
                    ></div>
                  </div>
                  <span className="summary-trust-count">{trustValues[i]}人</span>
                </div>
              ))}
            </div>
          </div>

          {/* 最亲密的学生 */}
          {stats.topInteracted.length > 0 && (
            <div className="summary-section">
              <div className="summary-section-title">与你最近的学生</div>
              <div className="summary-top-students">
                {stats.topInteracted.map((s, i) => (
                  <div className="summary-student-chip" key={i}>
                    <span className="summary-student-name">{s.name}</span>
                    <span className="summary-student-detail">
                      互动 {s.count} 次 · 好感 {s.trust}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 操作按钮 */}
          <div className="summary-actions">
            <button className="summary-btn-restart" onClick={onRestart}>
              重新开始
            </button>
            <button className="summary-btn-close" onClick={onClose}>
              继续游戏
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// 班会主题选择弹窗
function ClassMeetingModal({ themes, onSelect }) {
  const regularThemes = themes.filter((t) => !t.isSpeech);
  const speechThemes = themes.filter((t) => t.isSpeech);

  return (
    <div className="modal-overlay event-modal">
      <div className="modal-content">
        <div className="modal-header">
          <span className="modal-title">班会</span>
        </div>
        <div className="modal-body">
          <div className="event-title">—— 选择班会主题 ——</div>
          <div className="event-description">
            你走进教室，决定利用这节班会课和同学们聊聊。今天的班会，你想围绕什么主题展开？
          </div>
          <div className="event-choices">
            {regularThemes.map((theme) => (
              <button key={theme.key} className="event-choice-btn" onClick={() => onSelect(theme.key)}>
                {theme.name}
              </button>
            ))}
          </div>
          {speechThemes.length > 0 && (
            <div style={{ marginTop: '16px', borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: '12px' }}>
              <div style={{ fontSize: '0.85em', color: 'var(--text-muted)', marginBottom: '8px', textAlign: 'center' }}>
                —— 激励演讲（对不同学生效果不同，多次使用效果递减）——
              </div>
              <div className="event-choices">
                {speechThemes.map((theme) => (
                  <button
                    key={theme.key}
                    className="event-choice-btn"
                    style={{
                      background: 'linear-gradient(135deg, rgba(255,165,0,0.2), rgba(255,100,50,0.15))',
                      borderColor: 'rgba(255,165,0,0.4)',
                    }}
                    onClick={() => onSelect(theme.key)}
                  >
                    {theme.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export { StudentModal, SaveModal, EventModal, ClassMeetingModal, ExamResultModal, OpeningScreen, Toast, SummaryModal };
