// 主应用组件（周制行动点版）
import React, { useState, useCallback, useRef } from 'react';
import GameState from '../game/gameState.js';
import GameData from '../data/gameData.js';
import UnlockSystem from '../game/unlockSystem.js';
import Icons from './icons.jsx';
import LeftSidebar from './LeftSidebar.jsx';
import RightSidebar from './RightSidebar.jsx';
import StoryArea from './StoryArea.jsx';
import {
  StudentModal,
  SaveModal,
  EventModal,
  ClassMeetingModal,
  ExamResultModal,
  OpeningScreen,
  Toast,
  SummaryModal,
} from './Modals.jsx';
import { TalkStudentSelectModal, TalkDialogModal } from './TalkModal.jsx';
import { CallParentSelectModal, CallParentDialogModal } from './CallParentModal.jsx';
import { buildFullRoster, findRosterStudent, isBgStudent } from '../game/bgInteraction.js';
import { evaluateMilestone } from '../game/milestones.js';

// 开发者面板仅在开发环境按需加载，生产构建直接剔除
const DevPanel = import.meta.env.DEV ? React.lazy(() => import('./DevPanel.jsx')) : null;

function App() {
  const [gameState, setGameState] = useState(GameState.getInitialState());
  const [showOpening, setShowOpening] = useState(true);
  const [selectedStudentId, setSelectedStudentId] = useState(null);

  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveModalMode, setSaveModalMode] = useState('save');
  const [examResults, setExamResults] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const [showSummary, setShowSummary] = useState(false);
  const [devPanelOpen, setDevPanelOpen] = useState(false);
  const storyAreaRef = useRef(null);
  const [displayedStoryIds, setDisplayedStoryIds] = useState([]);

  // 开发者面板快捷键：Ctrl+Shift+D（仅开发环境注册）
  React.useEffect(() => {
    if (!import.meta.env.DEV) return;
    const handler = (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'D' || e.key === 'd')) {
        e.preventDefault();
        setDevPanelOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // 显示提示
  const showToast = useCallback((msg) => {
    setToastMessage(msg);
  }, []);

  // 推进开场剧情
  const advanceOpeningScene = useCallback(() => {
    setGameState((prev) => {
      if (prev.phase !== 'opening') return prev;
      const next = GameState.advanceOpening(prev);
      return next;
    });
  }, []);

  // 开始游戏
  const handleStartGame = useCallback((playerName, subjectId) => {
    setGameState((prev) => {
      let next = { ...prev };
      next = GameState.setPlayerName(next, playerName);
      next = GameState.setPlayerSubject(next, subjectId);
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

  // 处理开场选择
  const handleOpeningChoice = useCallback((choiceIndex) => {
    setGameState((prev) => {
      let next = GameState.handleOpeningChoice(prev, choiceIndex);
      if (next.phase === 'opening' && next.openingIndex < GameData.openingScene.length) {
        next = GameState.advanceOpening(next);
      }
      return next;
    });
  }, []);

  // 处理姓名输入提交
  const handleNameSubmit = useCallback((name) => {
    setGameState((prev) => {
      let next = GameState.setPlayerName(prev, name);
      next.openingIndex++;
      next.currentChoices = null;
      if (next.phase === 'opening' && next.openingIndex < GameData.openingScene.length) {
        next = GameState.advanceOpening(next);
      }
      return next;
    });
  }, []);

  // 处理学科选择
  const handleSubjectSelect = useCallback((subjectId) => {
    setGameState((prev) => {
      let next = GameState.setPlayerSubject(prev, subjectId);
      next.openingIndex++;
      next.currentChoices = null;
      if (next.phase === 'opening' && next.openingIndex < GameData.openingScene.length) {
        next = GameState.advanceOpening(next);
      }
      return next;
    });
  }, []);

  // 打字完成后：记录已显示的剧情ID
  const handleTypingComplete = useCallback(() => {
    const lastItem = gameState.storyLog[gameState.storyLog.length - 1];
    if (lastItem && lastItem.id) {
      setDisplayedStoryIds((prev) => (prev.includes(lastItem.id) ? prev : [...prev, lastItem.id]));
    }
  }, [gameState.storyLog]);

  // 兜底：无论通过哪条路径进入考试相位（含开发面板快进），都确保成绩弹窗能弹出
  React.useEffect(() => {
    if (gameState.phase === 'exam' && !examResults) {
      setExamResults(GameState.calculateExamResults(gameState));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState.phase]);

  // 点击剧情区继续（开场剧情 / 周叙事推进）
  const handleStoryClick = useCallback(() => {
    if (gameState.phase === 'opening' && !gameState.currentChoices) {
      advanceOpeningScene();
    } else if (gameState.phase === 'week_narrating' && !gameState.weekChoices) {
      // 周叙事模式：点击推进下一条叙事
      setGameState((prev) => {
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
    setGameState((prev) => GameState.handleWeekChoice(prev, choiceIndex));
  }, []);

  // ========== 周制行动点版 - 主操作入口 ==========
  // 执行每周操作
  const handleAction = useCallback(
    (actionId) => {
      if (gameState.phase !== 'playing') return;

      const action = GameData.actions.find((a) => a.id === actionId);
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
        setGameState((prev) => {
          const withAp = GameState.performWeeklyAction(prev, actionId);
          return GameState.startTalk(withAp);
        });
        return;
      }
      if (actionId === 'call_parent') {
        setGameState((prev) => {
          const withAp = GameState.performWeeklyAction(prev, actionId);
          return GameState.startCallParent(withAp);
        });
        return;
      }
      if (actionId === 'observe') {
        setGameState((prev) => {
          const withAp = GameState.performWeeklyAction(prev, actionId);
          return GameState.observeClass(withAp);
        });
        return;
      }
      if (actionId === 'class_meeting') {
        setGameState((prev) => GameState.startClassMeeting(GameState.performWeeklyAction(prev, actionId)));
        return;
      }

      // 其他操作（批改作业）：直接扣 AP + 应用效果
      setGameState((prev) => GameState.performWeeklyAction(prev, actionId));
    },
    [gameState.phase, gameState.actionPoints, gameState.classMeetingThisWeek, showToast]
  );

  // ========== 推进到下周（从中央区域触发） ==========
  const handleAdvanceWeek = useCallback(() => {
    if (gameState.phase !== 'playing') return;
    setGameState((prev) => GameState.advanceWeek(prev));
  }, [gameState.phase]);

  // ========== 谈心流程 ==========
  const handleTalkStudentSelect = useCallback((studentId) => {
    setGameState((prev) => GameState.selectTalkStudent(prev, studentId));
  }, []);

  const handleTalkContinue = useCallback(() => {
    setGameState((prev) => GameState.advanceTalk(prev));
  }, []);

  const handleTalkTopicSelect = useCallback((topicId) => {
    setGameState((prev) => {
      // 深度话题检测：topicId 形如 'deep_<secretKey>'
      if (topicId && topicId.startsWith('deep_')) {
        const secretKey = topicId.substring(5);
        return GameState.startDeepTalk(prev, secretKey);
      }
      return GameState.selectTalkTopic(prev, topicId);
    });
  }, []);

  const handlePathOptionSelect = useCallback((optionIndex) => {
    setGameState((prev) => {
      let next = GameState.selectPathOption(prev, optionIndex);
      next = GameState.advanceTalk(next);
      return next;
    });
  }, []);

  // 深度对话：选择选项后推进
  const handleDeepTalkOptionSelect = useCallback((optionIndex) => {
    setGameState((prev) => GameState.advanceDeepTalk(prev, optionIndex));
  }, []);

  const handleTalkEnd = useCallback(() => {
    setGameState((prev) => {
      // 深度对话结束（deep_closing 阶段）
      if (prev.talkState && prev.talkState.step === 'deep_closing') {
        const next = GameState.endDeepTalk(prev);
        if (next.phase === 'exam') {
          const results = GameState.calculateExamResults(next);
          setExamResults(results);
        }
        return next;
      }
      // 普通谈心结束
      const next = GameState.endTalk(prev);
      if (next.phase === 'exam') {
        const results = GameState.calculateExamResults(next);
        setExamResults(results);
      }
      return next;
    });
  }, []);

  const handleTalkCancel = useCallback(() => {
    // 取消谈心不退还 AP（已经消耗）
    setGameState((prev) => GameState.cancelTalk(prev));
  }, []);

  // ========== 联系家长流程 ==========
  const handleCallParentStudentSelect = useCallback((studentId) => {
    setGameState((prev) => GameState.selectCallParentStudent(prev, studentId));
  }, []);

  const handleCallParentContinue = useCallback(() => {
    setGameState((prev) => GameState.advanceCallParent(prev));
  }, []);

  const handleCallParentEnd = useCallback(() => {
    setGameState((prev) => {
      const next = GameState.endCallParent(prev);
      if (next.phase === 'exam') {
        const results = GameState.calculateExamResults(next);
        setExamResults(results);
      }
      return next;
    });
  }, []);

  const handleCallParentCancel = useCallback(() => {
    setGameState((prev) => GameState.cancelCallParent(prev));
  }, []);

  // 处理事件选择
  const handleEventChoice = useCallback((choiceIndex) => {
    setGameState((prev) => {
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
    setGameState((prev) => GameState.handleClassMeetingTheme(prev, themeKey));
  }, []);

  // 关闭考试结果
  const handleCloseExam = useCallback(() => {
    setGameState((prev) => {
      let next = { ...prev, phase: 'playing' };
      if (examResults) {
        next = GameState.saveExamResult(next, examResults);
      }
      // 高考结束后判定结局
      if (next.examCount >= 8) {
        // 若考试结算挂起了未播事件（如约定 followup，saveExamResult 已把 phase 置为 'event'），
        // 先让事件播出并标记，事件处理完再补判结局，避免结局直接顶掉剧情（P0-4）
        const hasPendingEvent = !!(next.currentEvent || next.weekChoices);
        if (hasPendingEvent) {
          next.pendingEndingAfterEvent = true;
        } else {
          const ending = GameState.checkEnding(next);
          if (ending) {
            next.phase = 'ending';
            next.ending = ending;
          }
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
  const handleSave = useCallback(
    (slot) => {
      const allDisplayed = [
        ...displayedStoryIds,
        ...gameState.storyLog.filter((item) => item.id).map((item) => item.id),
      ];
      const uniqueDisplayed = [...new Set(allDisplayed)];
      const saved = GameState.saveGame({ ...gameState, displayedStoryIds: uniqueDisplayed }, slot);
      if (saved) {
        showToast(`已保存到存档位 ${slot + 1}`);
        setShowSaveModal(false);
      } else {
        showToast('存档失败：存储空间可能已满，请删除旧存档后重试');
      }
    },
    [gameState, displayedStoryIds, showToast]
  );

  // 读档
  const handleLoad = useCallback(
    (slot) => {
      const loaded = GameState.loadGame(slot);
      if (loaded) {
        let ids = loaded.displayedStoryIds || [];
        if (ids.length === 0 && loaded.storyLog && loaded.storyLog.length > 0) {
          ids = loaded.storyLog.filter((item) => item.id).map((item) => item.id);
        }
        setDisplayedStoryIds(ids);
        setGameState(loaded);
        setShowOpening(false);
        showToast(`已读取存档 ${slot + 1}`);
        setShowSaveModal(false);
      }
    },
    [showToast]
  );

  // 打开存档/读档
  const openSaveModal = useCallback((mode) => {
    setSaveModalMode(mode);
    setShowSaveModal(true);
  }, []);

  // 结束游戏 / 查看总结（二次确认，防止误触）
  const handleShowSummary = useCallback(() => {
    if (window.confirm('确定要结束本学期并查看班级总结吗？')) {
      setShowSummary(true);
    }
  }, []);

  const handleSummaryRestart = useCallback(() => {
    setShowSummary(false);
    setDisplayedStoryIds([]);
    setGameState(GameState.getInitialState());
    setShowOpening(true);
  }, []);

  // 全班花名册（12 主要学生 + 44 背景板同学），供交互选择列表与学生详情使用
  const fullRoster = buildFullRoster(gameState);

  const selectedStudent = findRosterStudent(gameState, selectedStudentId);

  return (
    <div className="app-container">
      {/* 开场画面 */}
      {showOpening && <OpeningScreen onStart={handleStartGame} />}

      {/* 结局画面 */}
      {gameState.phase === 'ending' && gameState.ending && (
        <div className="ending-screen">
          <div className="ending-title">—— 结局 ——</div>
          {(gameState.ending.prelude || []).map((seg, i) =>
            seg.type === 'scene' ? (
              <div key={`p${i}`} className="ending-scene">
                {seg.text}
              </div>
            ) : (
              <p key={`p${i}`} className="ending-seg">
                {seg.text}
              </p>
            )
          )}
          <div className="ending-name">{gameState.ending.name}</div>
          <div className="ending-description">{gameState.ending.description}</div>
          {(gameState.ending.epilogue || []).map((seg, i) =>
            seg.type === 'scene' ? (
              <div key={`e${i}`} className="ending-scene">
                {seg.text}
              </div>
            ) : (
              <p key={`e${i}`} className="ending-seg">
                {seg.text}
              </p>
            )
          )}
          <button
            className="opening-btn"
            onClick={() => {
              setDisplayedStoryIds([]);
              setGameState(GameState.getInitialState());
              setShowOpening(true);
            }}
          >
            重新开始
          </button>
        </div>
      )}

      {/* 顶部标题栏 */}
      <header className="top-bar">
        <div className="top-bar-left">
          <span className="game-title">班主任模拟器</span>
          <span className="game-subtitle">高三 · 那一年</span>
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
        <LeftSidebar gameState={gameState} onStudentClick={handleStudentClick} selectedStudentId={selectedStudentId} />

        {/* 中间剧情区 */}
        <div
          onClick={handleStoryClick}
          style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
        >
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
          >
            {/* 谈心 - 学生选择弹窗（挂载进 main-area，回归纸内滑出设计） */}
            {gameState.phase === 'talk' && gameState.talkState && gameState.talkState.step === 'select' && (
              <TalkStudentSelectModal
                students={fullRoster}
                trustMap={gameState.trustMap}
                interactionMap={gameState.studentInteractions}
                insightLevel={gameState.insight}
                onSelect={handleTalkStudentSelect}
                onClose={handleTalkCancel}
              />
            )}

            {/* 谈心 - 对话弹窗 */}
            {gameState.phase === 'talk' &&
              gameState.talkState &&
              gameState.talkState.step !== 'select' &&
              (() => {
                const s = findRosterStudent(gameState, gameState.talkState.studentId);
                if (!s) return null;
                const t = gameState.trustMap[gameState.talkState.studentId] || 20;
                const inter = gameState.studentInteractions[gameState.talkState.studentId] || 0;
                // 背景板学生不走 UnlockSystem（字段结构不兼容），标签留空走轻量话题
                const unlockLevel = isBgStudent(s.id)
                  ? 0
                  : UnlockSystem.getUnlockLevel(s.id, inter, t, gameState.insight);
                const info = isBgStudent(s.id)
                  ? { tags: [] }
                  : UnlockSystem.getStudentDisplayInfo(s, unlockLevel, t);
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
                    discoveredSecrets={gameState.discoveredSecrets || {}}
                    completedDeepTalks={gameState.completedDeepTalks || {}}
                    onDeepTalkOptionSelect={handleDeepTalkOptionSelect}
                  />
                );
              })()}

            {/* 联系家长 - 学生选择弹窗 */}
            {gameState.phase === 'call_parent' &&
              gameState.callParentState &&
              gameState.callParentState.step === 'select' && (
                <CallParentSelectModal
                  students={fullRoster}
                  trustMap={gameState.trustMap}
                  interactionMap={gameState.studentInteractions}
                  insightLevel={gameState.insight}
                  onSelect={handleCallParentStudentSelect}
                  onClose={handleCallParentCancel}
                />
              )}

            {/* 联系家长 - 通话弹窗 */}
            {gameState.phase === 'call_parent' &&
              gameState.callParentState &&
              gameState.callParentState.step === 'call' && (
                <CallParentDialogModal
                  student={findRosterStudent(gameState, gameState.callParentState.studentId)}
                  callState={gameState.callParentState}
                  onContinue={handleCallParentContinue}
                  onEnd={handleCallParentEnd}
                />
              )}
          </StoryArea>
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

      {/* 事件弹窗 */}
      {gameState.phase === 'event' && gameState.currentEvent && (
        <EventModal event={gameState.currentEvent} onChoice={handleEventChoice} />
      )}

      {/* 班会主题选择弹窗 */}
      {gameState.phase === 'class_meeting' && (
        <ClassMeetingModal themes={GameState.classMeetingThemes} onSelect={handleClassMeetingTheme} />
      )}

      {/* 月考结果弹窗 */}
      {examResults && (
        <ExamResultModal
          results={examResults}
          examCount={gameState.examCount}
          classCategory={gameState.classCategory}
          onClose={handleCloseExam}
          milestone={gameState.milestone ? evaluateMilestone(gameState.milestone, examResults) : null}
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
      <Toast message={toastMessage} onClose={() => setToastMessage('')} />

      {/* 开发者面板（Ctrl+Shift+D，仅开发环境） */}
      {import.meta.env.DEV && devPanelOpen && DevPanel && (
        <React.Suspense fallback={null}>
          <DevPanel gameState={gameState} setGameState={setGameState} onClose={() => setDevPanelOpen(false)} />
        </React.Suspense>
      )}
    </div>
  );
}

export default App;
