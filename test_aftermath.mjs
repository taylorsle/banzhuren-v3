// 快速测试余波系统
import { GameState } from './src/game/gameState.js';
import { emergencyEvents } from './src/data/emergencyEvents.js';

let state = GameState.getInitialState();
console.log('Initial pendingAftermaths:', state.pendingAftermaths);

// 模拟一个突发事件选择（学生起冲突，选"分别谈话"）
const disputeEvent = emergencyEvents.find(e => e.id === 'emerg_dispute_1');
console.log('\nEvent:', disputeEvent.title);
console.log('Choice 1 has aftermath:', !!disputeEvent.choices[0].aftermath);
console.log('Aftermath:', JSON.stringify(disputeEvent.choices[0].aftermath, null, 2));

// 模拟事件选择
state.currentEvent = disputeEvent;
state.weekIndex = 3;
state = GameState.handleEventChoice(state, 0);
console.log('\nAfter choice, pendingAftermaths:', JSON.stringify(state.pendingAftermaths, null, 2));

// 推进到第5周（aftermath.triggerWeek = 3 + 2 = 5）
state.weekIndex = 4;
state.phase = 'playing';
state.actionPoints = 14;
state = GameState.advanceWeek(state);
console.log('\nAfter advancing to W5, narration queue length:', state.weekNarration?.length);
const aftermathItems = (state.weekNarration || []).filter(n => n.id?.includes('am_'));
console.log('Aftermath items in narration:', aftermathItems.length);
aftermathItems.forEach(item => {
  console.log(' -', item.text?.substring(0, 60) || item.kind);
});
console.log('\nPendingAftermaths after trigger:', state.pendingAftermaths);
