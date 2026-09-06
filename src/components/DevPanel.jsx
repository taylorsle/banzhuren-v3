import React, { useState, useEffect } from 'react';
import GameState from '../game/gameState.js';

/**
 * 开发者调试面板
 * 快捷键 Ctrl+Shift+D 切换显示
 * 仅开发环境使用，玩家不可见
 */
function DevPanel({ gameState, setGameState, onClose }) {
  const [weekInput, setWeekInput] = useState(gameState.weekIndex || 1);
  const [log, setLog] = useState([]);

  const addLog = (msg) => {
    setLog((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 20));
  };

  // 跳到指定周
  const jumpToWeek = () => {
    const w = parseInt(weekInput, 10);
    if (isNaN(w) || w < 1 || w > 40) {
      addLog('周数无效（1-40）');
      return;
    }
    setGameState((prev) => {
      const next = { ...prev, weekIndex: w, actionPoints: prev.maxActionPoints || 14 };
      addLog(`跳到第${w}周`);
      return next;
    });
  };

  // 推进N周
  const advanceWeeks = (n) => {
    setGameState((prev) => {
      let next = prev;
      for (let i = 0; i < n; i++) {
        next = GameState.advanceWeek(next);
      }
      addLog(`推进${n}周，当前第${next.weekIndex}周`);
      return next;
    });
  };

  // 填满AP
  const fillAP = () => {
    setGameState((prev) => {
      addLog(`AP填满：${prev.actionPoints} → ${prev.maxActionPoints || 14}`);
      return { ...prev, actionPoints: prev.maxActionPoints || 14 };
    });
  };

  // 修改属性
  const setStat = (key, value) => {
    const v = parseInt(value, 10);
    if (isNaN(v)) return;
    setGameState((prev) => {
      addLog(`${key}: ${prev[key]} → ${v}`);
      return { ...prev, [key]: v };
    });
  };

  // 重置游戏
  const resetGame = () => {
    setGameState(GameState.getInitialState());
    addLog('游戏已重置（新开局）');
  };

  // 触发考试（跳到下一考试周）
  const nextExam = () => {
    const examWeeks = [4, 9, 14, 19, 26, 31, 36, 40];
    const next = examWeeks.find((w) => w > gameState.weekIndex);
    if (next) {
      setWeekInput(next);
      setGameState((prev) => ({ ...prev, weekIndex: next, actionPoints: prev.maxActionPoints || 14 }));
      addLog(`跳到考试周：第${next}周`);
    } else {
      addLog('已经没有更多考试了');
    }
  };

  // 【路线2测试】跳过开场，直接进入第1周可操作状态（看左栏阶段目标卡）
  const enterPlaying = () => {
    setGameState(() => {
      const s = GameState.getInitialState();
      return { ...s, phase: 'playing', weekIndex: 1, actionPoints: s.maxActionPoints || 14, currentChoices: null, weekChoices: null };
    });
    addLog('测试：进入第1周 playing');
  };

  // 【路线2测试】用纯函数自动推进到下一次考试相位（App 会自动弹出成绩窗，含阶段目标对账）
  const fastToExam = () => {
    setGameState((prev) => {
      let s = prev.phase === 'opening' || !prev.milestone ? GameState.getInitialState() : { ...prev };
      s.phase = 'playing';
      let guard = 0;
      while (guard++ < 600) {
        if (s.phase === 'exam') break;
        if (s.phase === 'playing') { s = GameState.advanceWeek(s); continue; }
        if (s.phase === 'week_narrating' || s.phase === 'narration') {
          if (s.weekChoices && s.weekChoiceOptions && s.weekChoiceOptions.length) { s = GameState.handleWeekChoice(s, 0); continue; }
          s = GameState.advanceWeekNarration(s); continue;
        }
        if (s.phase === 'event') {
          const ch = s.currentEvent && s.currentEvent.choices;
          s = ch && ch.length ? GameState.handleEventChoice(s, 0) : { ...s, phase: 'playing' };
          continue;
        }
        s = { ...s, phase: 'playing' };
      }
      addLog(`测试：快进到考试（第${s.weekIndex}周, phase=${s.phase}）`);
      return s;
    });
  };

  const stats = [
    { key: 'cohesion', label: '凝聚力' },
    { key: 'classGrades', label: '班级成绩' },
    { key: 'avgMentalHealth', label: '心理健康' },
    { key: 'disciplineLevel', label: '纪律' },
    { key: 'avgTrust', label: '信任度' },
    { key: 'studyEnthusiasm', label: '学习热情' },
  ];

  const studentNames = { 1: '林墨白', 2: '陈浩然', 3: '苏晚晴', 4: '周子轩', 5: '沈知夏', 6: '赵一鸣', 7: '黄诗琪', 8: '王博文', 9: '刘诗雨', 10: '张昊天', 11: '何梦瑶', 12: '孙浩宇' };

  return (
    <div
      style={{
        position: 'fixed',
        top: 40,
        right: 10,
        width: 320,
        maxHeight: '85vh',
        overflowY: 'auto',
        background: '#1e1e1e',
        color: '#d4d4d4',
        border: '1px solid #444',
        borderRadius: 8,
        padding: 12,
        zIndex: 99999,
        fontSize: 12,
        fontFamily: 'Consolas, monospace',
        boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <span style={{ color: '#4ec9b0', fontWeight: 'bold' }}>Dev Panel</span>
        <button onClick={onClose} style={{ background: '#444', color: '#fff', border: 'none', borderRadius: 4, padding: '2px 8px', cursor: 'pointer' }}>
          ✕
        </button>
      </div>

      {/* 周次控制 */}
      <div style={{ marginBottom: 10, padding: 8, background: '#2d2d2d', borderRadius: 4 }}>
        <div style={{ color: '#569cd6', marginBottom: 6 }}>周次控制</div>
        <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>
          <input
            type="number"
            min="1"
            max="40"
            value={weekInput}
            onChange={(e) => setWeekInput(e.target.value)}
            style={{ width: 60, background: '#3c3c3c', color: '#fff', border: '1px solid #555', borderRadius: 3, padding: '2px 4px' }}
          />
          <button onClick={jumpToWeek} style={btnStyle}>
            跳转
          </button>
          <button onClick={nextExam} style={btnStyle}>
            下一考试
          </button>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          <button onClick={enterPlaying} style={{ ...btnStyle, color: '#9cdcfe' }}>
            进教学周
          </button>
          <button onClick={fastToExam} style={{ ...btnStyle, color: '#c586c0' }}>
            一键到考试
          </button>
          <button onClick={() => advanceWeeks(1)} style={btnStyle}>
            +1周
          </button>
          <button onClick={() => advanceWeeks(5)} style={btnStyle}>
            +5周
          </button>
          <button onClick={fillAP} style={btnStyle}>
            满AP
          </button>
          <button onClick={resetGame} style={{ ...btnStyle, color: '#f44747' }}>
            重置
          </button>
        </div>
      </div>

      {/* 属性修改 */}
      <div style={{ marginBottom: 10, padding: 8, background: '#2d2d2d', borderRadius: 4 }}>
        <div style={{ color: '#569cd6', marginBottom: 6 }}>班级属性</div>
        {stats.map((s) => (
          <div key={s.key} style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 3 }}>
            <span style={{ width: 70, color: '#9cdcfe' }}>{s.label}</span>
            <span style={{ width: 30, color: '#ce9178' }}>{Math.round(gameState[s.key] || 0)}</span>
            <button onClick={() => setStat(s.key, (gameState[s.key] || 50) - 10)} style={smallBtnStyle}>
              -10
            </button>
            <button onClick={() => setStat(s.key, (gameState[s.key] || 50) + 10)} style={smallBtnStyle}>
              +10
            </button>
            <input
              type="range"
              min="0"
              max="100"
              value={Math.round(gameState[s.key] || 0)}
              onChange={(e) => setStat(s.key, e.target.value)}
              style={{ flex: 1, height: 4 }}
            />
          </div>
        ))}
      </div>

      {/* 当前状态 */}
      <div style={{ marginBottom: 10, padding: 8, background: '#2d2d2d', borderRadius: 4 }}>
        <div style={{ color: '#569cd6', marginBottom: 4 }}>当前状态</div>
        <div>第 {gameState.weekIndex} 周 · AP {gameState.actionPoints}/{gameState.maxActionPoints || 14}</div>
        <div>考试次数：{gameState.examCount || 0}</div>
        <div>主要学生：{(gameState.mainStudents || []).map((id) => studentNames[id] || id).join('、') || '无'}</div>
        <div>事件历史：{gameState.eventHistory?.length || 0} 条</div>
      </div>

      {/* 日志 */}
      {log.length > 0 && (
        <div style={{ padding: 8, background: '#2d2d2d', borderRadius: 4 }}>
          <div style={{ color: '#569cd6', marginBottom: 4 }}>操作日志</div>
          {log.map((l, i) => (
            <div key={i} style={{ color: '#858585', marginBottom: 2 }}>
              {l}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const btnStyle = {
  background: '#3c3c3c',
  color: '#d4d4d4',
  border: '1px solid #555',
  borderRadius: 3,
  padding: '3px 8px',
  cursor: 'pointer',
  fontSize: 11,
};

const smallBtnStyle = {
  ...btnStyle,
  padding: '1px 5px',
  fontSize: 10,
};

export default DevPanel;
