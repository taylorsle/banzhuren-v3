// 独立校验：统计所有 choices/options 数组总长度 vs 含 text 的选项数，找出被跳过或缺 text 的选项
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(__dirname, 'src', 'data');
const imp = (f) => import(pathToFileURL(path.join(DATA, f)).href);

const mods = await Promise.all(
  ['events.js','punishEvents.js','emergencyEvents.js','officeEvents.js','seasonalEvents.js',
   'chainEvents.js','discoveryEvents.js','weekEvents.js','pactSystem.js'].map(imp)
);
const [eventsMod, punishMod, emergencyMod, officeMod, seasonalMod,
  chainMod, discoveryMod, weekMod, pactMod] = mods;

const roots = [
  eventsMod.randomEvents, eventsMod.negativeEvents, eventsMod.earlyReadEvents, eventsMod.eveningStudyEvents,
  punishMod.punishEvents, emergencyMod.default, officeMod.officeEvents, seasonalMod.seasonalEvents,
  chainMod.chainTriggerEvents, chainMod.chainFollowupEvents, discoveryMod.default, weekMod.default,
  pactMod.pactRequestEvents, pactMod.pactFollowupEvents,
];

let arraySlots = 0, withText = 0, missing = [];
function walk(node, trail) {
  if (Array.isArray(node)) { node.forEach((n,i)=>walk(n, trail)); return; }
  if (node && typeof node === 'object') {
    for (const key of ['choices','options']) {
      if (Array.isArray(node[key])) {
        node[key].forEach((c, i) => {
          arraySlots++;
          if (c && typeof c.text === 'string') withText++;
          else missing.push(`${trail}.${key}[${i}]`);
        });
      }
    }
    // choice: { options }
    if (node.choice && Array.isArray(node.choice.options)) { /* 已在上面 options 分支统计 */ }
    for (const [k,v] of Object.entries(node)) {
      if (typeof v === 'function') continue;
      if (k === 'choices' || k === 'options') continue;
      walk(v, `${trail}.${k}`);
    }
  }
}
roots.forEach((r,i)=>walk(r, `root${i}`));

console.log('选项数组槽位总数:', arraySlots);
console.log('其中含 text 的选项:', withText);
console.log('缺 text / 被跳过:', missing.length);
if (missing.length) console.log(missing.slice(0,30).join('\n'));
