// 打字机效果组件
import React, { useState, useEffect, useRef } from 'react'
import GameData from '../data/gameData.js'

function TypewriterText({ text, speed = 30, onComplete, className = '', skipAnimation = false }) {
  const [displayedText, setDisplayedText] = useState(skipAnimation ? (text || '') : '');
  const [isComplete, setIsComplete] = useState(skipAnimation);
  const indexRef = useRef(0);
  const onCompleteRef = useRef(onComplete);

  // 始终保持 onComplete 回调为最新引用，避免闭包过期
  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  useEffect(() => {
    // 读档恢复时跳过动画，直接显示全文（不调用 onComplete，避免触发父组件状态更新导致渲染循环）
    if (skipAnimation) {
      setDisplayedText(text || '');
      setIsComplete(true);
      return;
    }

    setDisplayedText('');
    setIsComplete(false);
    indexRef.current = 0;

    if (!text) {
      setIsComplete(true);
      onCompleteRef.current && onCompleteRef.current();
      return;
    }

    const timer = setInterval(() => {
      if (indexRef.current < text.length) {
        setDisplayedText(text.slice(0, indexRef.current + 1));
        indexRef.current++;
      } else {
        setIsComplete(true);
        clearInterval(timer);
        onCompleteRef.current && onCompleteRef.current();
      }
    }, speed);

    return () => clearInterval(timer);
  }, [text, speed]);

  // 点击跳过打字效果
  const handleClick = () => {
    if (!isComplete) {
      setDisplayedText(text);
      setIsComplete(true);
      onComplete && onComplete();
    }
  };

  return (
    <span className={className} onClick={handleClick} style={{ cursor: isComplete ? 'default' : 'pointer' }}>
      {displayedText}
      {!isComplete && <span className="typing-cursor"></span>}
    </span>
  );
}

// 剧情段落组件
function StoryParagraph({ item, onTypingComplete, skipAnimation = false }) {
  if (item.type === 'narrator') {
    return (
      <div className="story-paragraph">
        <p className="story-narrator">
          <TypewriterText
            text={item.text}
            speed={25}
            onComplete={onTypingComplete}
            skipAnimation={skipAnimation}
          />
        </p>
      </div>
    );
  }

  if (item.type === 'scene') {
    return (
      <div className="story-paragraph">
        <div className="story-scene">
          <TypewriterText
            text={item.text}
            speed={40}
            onComplete={onTypingComplete}
            skipAnimation={skipAnimation}
          />
        </div>
      </div>
    );
  }

  if (item.type === 'dialogue') {
    const speakerClass = item.speakerType === 'self' ? 'self' :
                        item.speakerType === 'teacher' ? 'teacher' :
                        item.speakerType === 'parent' ? 'parent' : 'student';
    return (
      <div className={`story-paragraph story-dialogue ${speakerClass}`}>
        <span className="dialogue-speaker">{item.speaker}：</span>
        <span className="dialogue-text">
          <TypewriterText
            text={item.text}
            speed={30}
            onComplete={onTypingComplete}
            skipAnimation={skipAnimation}
          />
        </span>
      </div>
    );
  }

  if (item.type === 'system') {
    return (
      <div className="story-paragraph">
        <div className="story-system">
          <TypewriterText
            text={item.text}
            speed={20}
            onComplete={onTypingComplete}
            skipAnimation={skipAnimation}
          />
        </div>
      </div>
    );
  }

  return null;
}

// 主剧情显示区
function StoryArea({ storyLog, currentChoices, weekChoices, onChoice, onWeekChoice, onContinue, isTyping, phase, onNameSubmit, onSubjectSelect, playerName, displayedIds, onAdvanceWeek, weekIndex, actionPoints }) {
  const bottomRef = useRef(null);
  const displayedSet = React.useMemo(() => new Set(displayedIds || []), [displayedIds]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'auto' });
  }, [storyLog.length, currentChoices, weekChoices, storyLog[storyLog.length - 1]?.id]);

  return (
    <div className="main-area">
      <div className="story-area">
        <div className="story-content">
          {storyLog.map((item, index) => (
            <StoryParagraph
              key={item.id || index}
              item={item}
              onTypingComplete={index === storyLog.length - 1 ? onContinue : null}
              skipAnimation={!!item.id && displayedSet.has(item.id)}
            />
          ))}

          {/* 选项区域 */}
          {currentChoices && currentChoices.type === 'choice' && (
            <div className="choices-area" style={{ animation: 'fadeIn 0.5s ease' }}>
              <div className="choices-prompt">{currentChoices.text}</div>
              <div className="choices-list">
                {currentChoices.options.map((option, index) => (
                  <button
                    key={index}
                    className="choice-btn"
                    onClick={() => onChoice(index)}
                  >
                    {option.text}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 姓名输入区域 */}
          {currentChoices && currentChoices.type === 'name_input' && (
            <div className="choices-area" style={{ animation: 'fadeIn 0.5s ease' }}>
              <div className="choices-prompt">{currentChoices.text}</div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '16px' }}>
                <input
                  id="player-name-input"
                  type="text"
                  className="name-input"
                  defaultValue={currentChoices.defaultName || '叶无忧'}
                  placeholder="请输入姓名"
                  maxLength={6}
                  style={{
                    padding: '10px 16px',
                    border: '1px solid var(--border-color)',
                    borderRadius: '6px',
                    fontSize: '15px',
                    fontFamily: 'inherit',
                    background: 'var(--bg-paper)',
                    color: 'var(--text-primary)',
                    width: '200px',
                    outline: 'none'
                  }}
                />
                <button
                  className="choice-btn"
                  style={{ margin: 0 }}
                  onClick={() => {
                    const input = document.getElementById('player-name-input');
                    const name = input ? input.value : '';
                    if (onNameSubmit) onNameSubmit(name);
                  }}
                >
                  确定
                </button>
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-faint)', marginTop: '8px', textAlign: 'center' }}>
                不输入则使用默认姓名「叶无忧」
              </div>
            </div>
          )}

          {/* 学科选择区域 */}
          {currentChoices && currentChoices.type === 'subject_choice' && (
            <div className="choices-area" style={{ animation: 'fadeIn 0.5s ease' }}>
              <div className="choices-prompt">{currentChoices.text}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
                  {Object.keys(GameData.subjects).filter(id => GameData.subjects[id].category === 'li').map(subjId => (
                    <button
                      key={subjId}
                      className="choice-btn"
                      style={{ margin: 0, fontSize: '13px', padding: '8px 16px' }}
                      onClick={() => onSubjectSelect && onSubjectSelect(subjId)}
                    >
                      {GameData.subjects[subjId].name}
                    </button>
                  ))}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-faint)', textAlign: 'center', margin: '4px 0' }}>—— 理科 ——</div>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
                  {Object.keys(GameData.subjects).filter(id => GameData.subjects[id].category === 'wen').map(subjId => (
                    <button
                      key={subjId}
                      className="choice-btn"
                      style={{ margin: 0, fontSize: '13px', padding: '8px 16px' }}
                      onClick={() => onSubjectSelect && onSubjectSelect(subjId)}
                    >
                      {GameData.subjects[subjId].name}
                    </button>
                  ))}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-faint)', textAlign: 'center', margin: '4px 0' }}>—— 文科 ——</div>
              </div>
            </div>
          )}

          {/* 周叙事中的内联选项 */}
          {weekChoices && weekChoices.type === 'choice' && (
            <div className="choices-area" style={{ animation: 'fadeIn 0.5s ease' }}>
              <div className="choices-prompt">{weekChoices.text}</div>
              <div className="choices-list">
                {weekChoices.options.map((option, index) => (
                  <button
                    key={index}
                    className="choice-btn"
                    onClick={() => onWeekChoice && onWeekChoice(index)}
                  >
                    {option.text}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 点击继续提示 - 开场剧情 */}
          {!currentChoices && phase === 'opening' && storyLog.length > 0 && (
            <div style={{
              textAlign: 'center',
              marginTop: '24px',
              color: 'var(--text-faint)',
              fontSize: '12px',
              animation: 'blink 2s infinite'
            }}>
              点击屏幕继续...
            </div>
          )}

          {/* 点击继续提示 - 周叙事模式 */}
          {!weekChoices && phase === 'week_narrating' && storyLog.length > 0 && (
            <div style={{
              textAlign: 'center',
              marginTop: '20px',
              color: 'var(--text-faint)',
              fontSize: '12px',
              animation: 'blink 2s infinite'
            }}>
              点击屏幕继续...
            </div>
          )}

          {/* 推进到下周 - 中央区域按钮（playing 阶段） */}
          {phase === 'playing' && (
            <div style={{
              textAlign: 'center',
              marginTop: '24px',
              marginBottom: '12px'
            }}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onAdvanceWeek && onAdvanceWeek();
                }}
                style={{
                  padding: '14px 48px',
                  background: weekIndex >= 40 ? '#c0392b' : 'linear-gradient(135deg, #2980b9, #2471a3)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '15px',
                  fontWeight: 'bold',
                  boxShadow: '0 2px 8px rgba(41, 128, 185, 0.3)',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-1px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              >
                {weekIndex >= 40 ? '进入高考 →' : '推进到下周 →'}
              </button>
              {actionPoints > 0 && weekIndex < 40 && (
                <div style={{ fontSize: '11px', color: 'var(--text-faint)', marginTop: '6px' }}>
                  本周还有 {actionPoints} AP 可用
                </div>
              )}
            </div>
          )}

          <div ref={bottomRef}></div>
        </div>
      </div>
    </div>
  );
}

export { TypewriterText, StoryParagraph }
export default StoryArea
