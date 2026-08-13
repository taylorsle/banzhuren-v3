// 主应用组件（周制行动点版）
import React, { useState, useEffect, useCallback, useRef } from 'react'
import GameState from '../game/gameState.js'
import GameData from '../data/gameData.js'
import UnlockSystem from '../game/unlockSystem.js'
import Icons from './icons.jsx'
import LeftSidebar from './LeftSidebar.jsx'
import RightSidebar from './RightSidebar.jsx'
import StoryArea from './StoryArea.jsx'
import {
  StudentModal, SaveModal, EventModal, ClassMeetingModal,
  ExamResultModal, OpeningScreen, Toast, SummaryModal
} from './Modals.jsx'
import { TalkStudentSelectModal, TalkDialogModal } from './TalkModal.jsx'
import { CallParentSelectModal, CallParentDialogModal } from './CallParentModal.jsx'

function App() {
  const [gameState, setGameState] = useState(GameState.getInitialState());
  const [showOpening, setShowOpening] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState(null);

  // 调试：自动关闭考试弹窗（考试弹窗关闭按钮有bug，临时方案）
  useEffect(() => {
    if (gameState.phase === 'exam') {
      setTimeout(() => {
        setGameState(prev => {
          let next = { ...prev, phase: 'playing' };
          if (examResults) {
            next = GameState.saveExamResult(next, examResults);
          }
          if (next.examCount >= 8) {
            const ending = GameState.checkEnding(next);
            if (ending) {
              next.phase = 'ending';
              next.ending = ending;
            }
          }
          return next;
        });
        setExamResults(null);
      }, 3000);
    }
  }, [gameState.phase]);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveModalMode, setSaveModalMode] = useState('save');
  const [examResults, setExamResults] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const [showSummary, setShowSummary] = useState(false);
  const storyAreaRef = useRef(null);
  const [displayedStoryIds, setDisplayedStoryIds] = useState([]);

  // 显示提示
  const showToast = useCallback((msg) => {
    setToastMessage(msg);
  }, []);

  // 开始游戏
  const handleStartGame = useCallback((playerName, subjectId, classCategory) => {
    var div = document.createElement('div');
    div.style.cssText = 'position:fixed;top:60px;left:0;z-index:99999;background:green;color:white;padding:10px;';
    div.textContent = 'handleStartGame CALLED';
    document.body.appendChild(div);
    setGameState(prev => {
      let next = { ...prev };
      next = GameState.setPlayerName(next, playerName);
      next = GameState.setPlayerSubject(next, subjectId);
      next.classCategory = classCategory || 'li';
      // 重置周制状态
      next.weekIndex = 1;
      next.actionPoints = next.maxActionPoints || 14;
      next.burnoutWeeks = 0;
      next.burnoutRisk = false;
      return next;
    });
    setShowOpening(false);
    setTimeout(() => {
      advanceOpeningScene();
    }, 300);
  }, []);

  // 推进开场剧情
  const advanceOpeningScene = useCallback(() => {
    setGameState(prev => {
      if (prev.phase !== 'opening') return prev;
      const next = GameState.advanceOpening(prev);
      return next;
    });
  }, []);

  // 处理开场选择
  const handleOpeningChoice = useCallback((choiceIndex) => {
    setGameState(prev => {
      let next = GameState.handleOpeningChoice(prev, choiceIndex);
      if (next.phase === 'opening' && next.openingIndex < GameData.openingScene.length) {
        const scene = GameData.openingScene[next.openingIndex];
        if (scene && scene.type !== 'choice' && scene.type !== 'name_input' && scene.type !== 'subject_choice') {
          next = GameState.advanceOpening(next);
        }
      }
      return next;
    });
  }, []);

  // 处理姓名输入提交
  const handleNameSubmit = useCallback((name) => {
    setGameState(prev => {
      let next = GameState.setPlayerName(prev, name);
      next.openingIndex++;
      next.currentChoices = null;
      if (next.phase === 'opening' && next.openingIndex < GameData.openingScene.length) {
        const scene = GameData.openingScene[next.openingIndex];
        if (scene && scene.type !== 'choice' && scene.type !== 'name_input' && scene.type !== 'subject_choice') {
          next = GameState.advanceOpening(next);
        }
      }
      return next;
    });
  }, []);

  // 处理学科选择
  const handleSubjectSelect = useCallback((subjectId) => {
    setGameState(prev => {
      let next = GameState.setPlayerSubject(prev, subjectId);
      next.openingIndex++;
      next.currentChoices = null;
      if (next.phase === 'opening' && next.openingIndex < GameData.openingScene.length) {
        const scene = GameData.openingScene[next.openingIndex];
        if (scene && scene.type !== 'choice' && scene.type !== 'name_input' && scene.type !== 'subject_choice') {
          next = GameState.advanceOpening(next);
        }
      }
      return next;
    });
  }, []);

  // 打字完成后：记录已显示的剧情ID
  const handleTypingComplete = useCallback(() => {
    const lastItem = gameState.storyLog[gameState.storyLog.length - 1];
    if (lastItem && lastItem.id) {
      setDisplayedStoryIds(prev => prev.includes(lastItem.id) ? prev : [...prev, lastItem.id]);
    }
  }, [gameState.storyLog]);

  // 点击剧情区继续（开场剧情 / 周叙事推进）
  const handleStoryClick = useCallback(() => {
    if (gameState.phase === 'opening' && !gameState.currentChoices) {
      advanceOpeningScene();
    } else if (gameState.phase === 'week_narrating' && !gameState.weekChoices) {
      // 周叙事模式：点击推进下一条叙事
      setGameState(prev => {
        const next = GameState.advanceWeekNarration(prev);
        // 叙事队列播完后可能转入考试
        if (next.phase === 'exam') {
          const examRes = GameState.calculateExamResults(next);
          setExamResults(examRes);
        }
        return next;
      });
    }
  }, [gameState.phase, gameState.currentChoices, gameState.weekChoices, advanceOpeningScene]);

  // 处理周叙事中的内联选项
  const handleWeekChoice = useCallback((choiceIndex) => {
    var div = document.createElement('div');
    div.style.cssText = 'position:fixed;top:160px;left:0;z-index:99999;background:cyan;color:black;padding:10px;';
    div.textContent = 'HANDLE_WEEK_CHOICE_CALLED, index=' + choiceIndex;
    document.body.appendChild(div);
    setGameState(prev => GameState.handleWeekChoice(prev, choiceIndex));
  }, []);

  // ========== 周制行动点版 - 主操作入口 ==========
  // 执行每周操作
  const handleAction = useCallback((actionId) => {
    if (gameState.phase !== 'playing') return;

    const action = GameData.actions.find(a => a.id === actionId);
    if (!action) return;

    // AP 检查
    const ap = gameState.actionPoints || 0;
    const cost = action.cost?.ap || 0;
    if (cost > 0 && ap < cost) {
      showToast('AP 不足！');
      return;
    }
    // 班会限 1 次
    if (action.id === 'class_meeting' && gameState.classMeetingThisWeek) {
      showToast('本周已开过班会');
      return;
    }

    // 谈心/联系家长/观察：扣 AP + 走原有特殊流程
    if (actionId === 'talk_student') {
      setGameState(prev => {
        const withAp = GameState.performWeeklyAction(prev, actionId);
        return GameState.startTalk(withAp);
      });
      return;
    }
    if (actionId === 'call_parent') {
      setGameState(prev => {
        const withAp = GameState.performWeeklyAction(prev, actionId);
        return GameState.startCallParent(withAp);
      });
      return;
    }
    if (actionId === 'observe') {
      setGameState(prev => {
        const withAp = GameState.performWeeklyAction(prev, actionId);
        return GameState.observeClass(withAp);
      });
      return;
    }

    // 其他操作（批改作业、班会）：直接扣 AP + 应用效果
    setGameState(prev => GameState.performWeeklyAction(prev, actionId));
  }, [gameState.phase, gameState.actionPoints, gameState.classMeetingThisWeek, showToast]);

  // ========== 推进到下周（从中央区域触发） ==========
  const handleAdvanceWeek = useCallback(() => {
    if (gameState.phase !== 'playing') return;
    try {
      setGameState(prev => {
        const next = GameState.advanceWeek(prev);
        var div = document.createElement('div');
        div.style.cssText = 'position:fixed;top:0;left:0;z-index:99999;background:green;color:white;padding:10px;max-width:100%;white-space:pre-wrap;';
        div.textContent = 'ADVANCE_WEEK_RESULT: phase=' + next.phase + ', week=' + next.weekIndex + ', storyLogLen=' + (next.storyLog?.length || 0);
        document.body.appendChild(div);
        return next;
      });
    } catch (e) {
      var div = document.createElement('div');
      div.style.cssText = 'position:fixed;top:0;left:0;z-index:99999;background:red;color:white;padding:10px;max-width:100%;';
      div.textContent = 'ADVANCE_WEEK_ERROR: ' + e.message;
      document.body.appendChild(div);
    }
  }, [gameState.phase]);

  // ========== 谈心流程 ==========
  const handleTalkStudentSelect = useCallback((studentId) => {
    setGameState(prev => GameState.selectTalkStudent(prev, studentId));
  }, []);

  const handleTalkContinue = useCallback(() => {
    setGameState(prev => GameState.advanceTalk(prev));
  }, []);

  const handleTalkTopicSelect = useCallback((topicId) => {
    setGameState(prev => GameState.selectTalkTopic(prev, topicId));
  }, []);

  const handlePathOptionSelect = useCallback((optionIndex) => {
    setGameState(prev => {
      let next = GameState.selectPathOption(prev, optionIndex);
      next = GameState.advanceTalk(next);
      return next;
    });
  }, []);

  const handleTalkEnd = useCallback(() => {
    setGameState(prev => {
      let next = GameState.endTalk(prev);
      if (next.phase === 'exam') {
        const results = GameState.calculateExamResults(next);
        setExamResults(results);
      }
      return next;
    });
  }, []);

  const handleTalkCancel = useCallback(() => {
    // 取消谈心不退还 AP（已经消耗）
    setGameState(prev => GameState.cancelTalk(prev));
  }, []);

  // ========== 联系家长流程 ==========
  const handleCallParentStudentSelect = useCallback((studentId) => {
    setGameState(prev => GameState.selectCallParentStudent(prev, studentId));
  }, []);

  const handleCallParentContinue = useCallback(() => {
    setGameState(prev => GameState.advanceCallParent(prev));
  }, []);

  const handleCallParentEnd = useCallback(() => {
    setGameState(prev => {
      let next = GameState.endCallParent(prev);
      if (next.phase === 'exam') {
        const results = GameState.calculateExamResults(next);
        setExamResults(results);
      }
      return next;
    });
  }, []);

  const handleCallParentCancel = useCallback(() => {
    setGameState(prev => GameState.cancelCallParent(prev));
  }, []);

  // 处理事件选择
  const handleEventChoice = useCallback((choiceIndex) => {
    setGameState(prev => {
      const next = GameState.handleEventChoice(prev, choiceIndex);
      // 周叙事延后：事件结束后可能转入考试
      if (next.phase === 'exam') {
        const examRes = GameState.calculateExamResults(next);
        setExamResults(examRes);
      }
      return next;
    });
  }, []);

  // 处理班会主题选择
  const handleClassMeetingTheme = useCallback((themeKey) => {
    setGameState(prev => GameState.handleClassMeetingTheme(prev, themeKey));
  }, []);

  // 关闭考试结果
  const handleCloseExam = useCallback(() => {
    var div = document.createElement('div');
    div.style.cssText = 'position:fixed;top:200px;left:0;z-index:99999;background:lime;color:black;padding:10px;';
    div.textContent = 'HANDLE_CLOSE_EXAM_CALLED';
    document.body.appendChild(div);
    setGameState(prev => {
      let next = { ...prev, phase: 'playing' };
      if (examResults) {
        next = GameState.saveExamResult(next, examResults);
      }
      // 高考结束后判定结局
      if (next.examCount >= 8) {
        const ending = GameState.checkEnding(next);
        if (ending) {
          next.phase = 'ending';
          next.ending = ending;
        }
      }
      return next;
    });
    setExamResults(null);
  }, [examResults]);

  // 学生详情
  const handleStudentClick = useCallback((studentId) => {
    setSelectedStudentId(studentId);
  }, []);

  const handleCloseStudentModal = useCallback(() => {
    setSelectedStudentId(null);
  }, []);

  // 存档
  const handleSave = useCallback((slot) => {
    const allDisplayed = [
      ...displayedStoryIds,
      ...gameState.storyLog.filter(item => item.id).map(item => item.id)
    ];
    const uniqueDisplayed = [...new Set(allDisplayed)];
    GameState.saveGame({ ...gameState, displayedStoryIds: uniqueDisplayed }, slot);
    showToast(`已保存到存档位 ${slot + 1}`);
    setShowSaveModal(false);
  }, [gameState, displayedStoryIds, showToast]);

  // 读档
  const handleLoad = useCallback((slot) => {
    const loaded = GameState.loadGame(slot);
    if (loaded) {
      let ids = loaded.displayedStoryIds || [];
      if (ids.length === 0 && loaded.storyLog && loaded.storyLog.length > 0) {
        ids = loaded.storyLog.filter(item => item.id).map(item => item.id);
      }
      setDisplayedStoryIds(ids);
      setGameState(loaded);
      setShowOpening(false);
      showToast(`已读取存档 ${slot + 1}`);
      setShowSaveModal(false);
    }
  }, [showToast]);

  // 打开存档/读档
  const openSaveModal = useCallback((mode) => {
    setSaveModalMode(mode);
    setShowSaveModal(true);
  }, []);

  // 结束游戏 / 查看总结
  const handleShowSummary = useCallback(() => {
    setShowSummary(true);
  }, []);

  const handleSummaryRestart = useCallback(() => {
    setShowSummary(false);
    setDisplayedStoryIds([]);
    setGameState(GameState.getInitialState());
    setShowOpening(true);
  }, []);

  const selectedStudent = gameState.students.find(s => s.id === selectedStudentId);
  const isApExhausted = (gameState.actionPoints || 0) === 0 && gameState.phase === 'playing';

  return (
    <div className="app-container">
      {/* 调试信息 */}
      <div style={{ position: 'fixed', top: '40px', left: '0', zIndex: 99999, background: 'yellow', color: 'black', padding: '5px', fontSize: '12px' }}>
        PHASE: {gameState.phase} | SHOW_OPENING: {String(showOpening)} | WEEK: {gameState.weekIndex}
        <button onClick={() => {
          var div = document.createElement('div');
          div.style.cssText = 'position:fixed;top:80px;left:0;z-index:99999;background:purple;color:white;padding:10px;';
          div.textContent = 'DEBUG BUTTON CLICKED';
          document.body.appendChild(div);
          handleAdvanceWeek();
        }} style={{ marginLeft: '10px', padding: '2px 8px' }}>调试推进</button>
      </div>
      {/* 开场画面 */}
      {showOpening && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'blue', zIndex: 99997, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '30px' }}>
          TEST OPENING SCREEN
          <button onClick={(e) => {
            e.stopPropagation();
            var div = document.createElement('div');
            div.style.cssText = 'position:fixed;top:60px;left:0;z-index:99999;background:green;color:white;padding:10px;';
            div.textContent = 'BUTTON CLICKED';
            document.body.appendChild(div);
            handleStartGame('叶无忧', 'math', 'li');
          }} style={{ marginLeft: '20px', padding: '10px 20px', fontSize: '20px' }}>开始游戏</button>
        </div>
      )}

      {/* 结局画面 */}
      {gameState.phase === 'ending' && gameState.ending && (
        <div className="ending-screen">
          <div className="ending-title">—— 结局 ——</div>
          <div className="ending-name">{gameState.ending.name}</div>
          <div className="ending-description">{gameState.ending.description}</div>
          <button className="opening-btn" onClick={() => {
            setDisplayedStoryIds([]);
            setGameState(GameState.getInitialState());
            setShowOpening(true);
          }}>
            重新开始
          </button>
        </div>
      )}

      {/* 顶部标题栏 */}
      <header className="top-bar">
        <div className="top-bar-left">
          <span className="game-title">班主任模拟器</span>
          <span className="game-subtitle">高三·那一年（周制版）</span>
        </div>
        <div className="top-bar-right">
          <button className="top-btn" onClick={() => openSaveModal('save')}>
            {Icons.save}
            存档
          </button>
          <button className="top-btn" onClick={() => openSaveModal('load')}>
            {Icons.folder}
            读档
          </button>
          <button className="top-btn top-btn-exit" onClick={handleShowSummary}>
            {Icons.close}
            结束
          </button>
        </div>
      </header>

      {/* 主体内容 */}
      <div className="main-content">
        {/* 左侧边栏 */}
        <LeftSidebar
          gameState={gameState}
          onStudentClick={handleStudentClick}
          selectedStudentId={selectedStudentId}
        />

        {/* 中间剧情区 */}
        <div onClick={handleStoryClick} style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <StoryArea
            storyLog={gameState.storyLog}
            currentChoices={gameState.phase === 'opening' ? gameState.currentChoices : null}
            weekChoices={gameState.phase === 'week_narrating' ? gameState.weekChoices : null}
            onChoice={handleOpeningChoice}
            onWeekChoice={handleWeekChoice}
            onNameSubmit={handleNameSubmit}
            onSubjectSelect={handleSubjectSelect}
            onContinue={handleTypingComplete}
            phase={gameState.phase}
            onAdvanceWeek={handleAdvanceWeek}
            weekIndex={gameState.weekIndex}
            actionPoints={gameState.actionPoints}
            displayedIds={displayedStoryIds}
          />
        </div>

        {/* 右侧边栏 */}
        <RightSidebar
          gameState={gameState}
          onAction={handleAction}
          onAdvanceWeek={handleAdvanceWeek}
          disabled={gameState.phase !== 'playing'}
        />
      </div>

      {/* 学生详情弹窗 */}
      {selectedStudent && (
        <StudentModal
          student={selectedStudent}
          insightLevel={gameState.insight}
          trust={gameState.trustMap[selectedStudent.id] || 20}
          interactions={gameState.studentInteractions[selectedStudent.id] || 0}
          examHistory={gameState.examHistory || []}
          onClose={handleCloseStudentModal}
        />
      )}

      {/* 存档/读档弹窗 */}
      {showSaveModal && (
        <SaveModal
          mode={saveModalMode}
          onClose={() => setShowSaveModal(false)}
          onSave={handleSave}
          onLoad={handleLoad}
        />
      )}

      {/* 谈心 - 学生选择弹窗 */}
      {gameState.phase === 'talk' && gameState.talkState && gameState.talkState.step === 'select' && (
        <TalkStudentSelectModal
          students={gameState.students}
          trustMap={gameState.trustMap}
          interactionMap={gameState.studentInteractions}
          insightLevel={gameState.insight}
          onSelect={handleTalkStudentSelect}
          onClose={handleTalkCancel}
        />
      )}

      {/* 谈心 - 对话弹窗 */}
      {gameState.phase === 'talk' && gameState.talkState && gameState.talkState.step !== 'select' && (
        (() => {
          const s = gameState.students.find(s => s.id === gameState.talkState.studentId);
          const t = gameState.trustMap[gameState.talkState.studentId] || 20;
          const inter = gameState.studentInteractions[gameState.talkState.studentId] || 0;
          const unlockLevel = UnlockSystem.getUnlockLevel(s.id, inter, t, gameState.insight);
          const info = UnlockSystem.getStudentDisplayInfo(s, unlockLevel, t);
          const recentEvents = GameState.getStudentRecentEvents(gameState, s.id);
          return (
            <TalkDialogModal
              student={s}
              trust={t}
              insightLevel={gameState.insight}
              unlockLevel={unlockLevel}
              studentTags={info.tags || []}
              recentEvents={recentEvents}
              day={gameState.weekIndex || 1}
              talkState={gameState.talkState}
              onTopicSelect={handleTalkTopicSelect}
              onEnd={handleTalkEnd}
              onContinue={handleTalkContinue}
              onPathOptionSelect={handlePathOptionSelect}
              developmentPath={(gameState.developmentPaths && gameState.developmentPaths[s.id]) || null}
              talkHistory={(gameState.talkHistory && gameState.talkHistory[s.id]) || null}
              absoluteDay={gameState.absoluteDay || 1}
            />
          );
        })()
      )}

      {/* 事件弹窗 */}
      {gameState.phase === 'event' && gameState.currentEvent && (
        <EventModal
          event={gameState.currentEvent}
          onChoice={handleEventChoice}
        />
      )}

      {/* 班会主题选择弹窗 */}
      {gameState.phase === 'class_meeting' && (
        <ClassMeetingModal
          themes={GameState.classMeetingThemes}
          onSelect={handleClassMeetingTheme}
        />
      )}

      {/* 联系家长 - 学生选择弹窗 */}
      {gameState.phase === 'call_parent' && gameState.callParentState && gameState.callParentState.step === 'select' && (
        <CallParentSelectModal
          students={gameState.students}
          trustMap={gameState.trustMap}
          interactionMap={gameState.studentInteractions}
          insightLevel={gameState.insight}
          onSelect={handleCallParentStudentSelect}
          onClose={handleCallParentCancel}
        />
      )}

      {/* 联系家长 - 通话弹窗 */}
      {gameState.phase === 'call_parent' && gameState.callParentState && gameState.callParentState.step === 'call' && (
        <CallParentDialogModal
          student={gameState.students.find(s => s.id === gameState.callParentState.studentId)}
          callState={gameState.callParentState}
          onContinue={handleCallParentContinue}
          onEnd={handleCallParentEnd}
        />
      )}

      {/* 月考结果弹窗 */}
      {examResults && (
        <ExamResultModal
          results={examResults}
          examCount={gameState.examCount}
          onClose={handleCloseExam}
        />
      )}

      {/* 游戏总结弹窗 */}
      {showSummary && (
        <SummaryModal
          summary={GameState.generateSummary(gameState)}
          onRestart={handleSummaryRestart}
          onClose={() => setShowSummary(false)}
        />
      )}

      {/* Toast 通知 */}
      <Toast
        message={toastMessage}
        onClose={() => setToastMessage('')}
      />
    </div>
  );
}

export default App
