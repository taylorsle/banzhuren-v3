// 选项文本回填脚本（AST 版）：用 acorn 精确定位每个“选项 text 字面量”节点并替换
// 三方校验：AST 原文 === 运行时数据原文；工单编号齐全；无多余条目
// 用法：node backfill_choices.mjs          (dry-run)
//      node backfill_choices.mjs --write  (写盘)
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { parse } from 'acorn';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(__dirname, 'src', 'data');
const WRITE = process.argv.includes('--write');
const imp = (f) => import(pathToFileURL(path.join(DATA, f)).href);

const [eventsMod, punishMod, emergencyMod, officeMod, seasonalMod,
  chainMod, discoveryMod, weekMod, pactMod] = await Promise.all(
  ['events.js','punishEvents.js','emergencyEvents.js','officeEvents.js','seasonalEvents.js',
   'chainEvents.js','discoveryEvents.js','weekEvents.js','pactSystem.js'].map(imp)
);

// 与 extract_choices.mjs 一致的来源顺序（决定全局编号），[文件, 标签, 根节点]
const sources = [
  ['events.js', 'randomEvents', eventsMod.randomEvents],
  ['events.js', 'negativeEvents', eventsMod.negativeEvents],
  ['events.js', 'earlyReadEvents', eventsMod.earlyReadEvents],
  ['events.js', 'eveningStudyEvents', eventsMod.eveningStudyEvents],
  ['punishEvents.js', 'punishEvents', punishMod.punishEvents],
  ['emergencyEvents.js', 'emergencyEvents', emergencyMod.default],
  ['officeEvents.js', 'officeEvents', officeMod.officeEvents],
  ['seasonalEvents.js', 'seasonalEvents', seasonalMod.seasonalEvents],
  ['chainEvents.js', 'chainTriggerEvents', chainMod.chainTriggerEvents],
  ['chainEvents.js', 'chainFollowupEvents', chainMod.chainFollowupEvents],
  ['discoveryEvents.js', 'discoveryChainEvents', discoveryMod.default],
  ['weekEvents.js', 'weekEvents', weekMod.default],
  ['pactSystem.js', 'pactRequestEvents', pactMod.pactRequestEvents],
  ['pactSystem.js', 'pactFollowupEvents', pactMod.pactFollowupEvents],
];
const FILES = [...new Set(sources.map((s) => s[0]))];
const LETTERS = 'ABCDEFGH';

function isEventObj(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return false;
  const a = Array.isArray(o.choices) && o.choices.some((c) => c && typeof c.text === 'string');
  const b = o.choice && Array.isArray(o.choice.options) && o.choice.options.some((c) => c && typeof c.text === 'string');
  return a || b;
}
// 遍历数据，记录 map key
function collect(node, out, mapKey) {
  if (Array.isArray(node)) { node.forEach((x) => collect(x, out, mapKey)); return; }
  if (node && typeof node === 'object') {
    if (isEventObj(node)) { out.push({ ev: node, mapKey }); return; }
    for (const [k, v] of Object.entries(node)) if (typeof v !== 'function') collect(v, out, k);
  }
}

// 1) 运行时数据：tag -> 全局编号 no；以及 (no,letter)->数据原文
const tagToNo = new Map();
const dataOld = new Map();
let eventNo = 0; const dataTotal = { events: 0, options: 0 };
for (const [file, , root] of sources) {
  const evs = []; collect(root, evs);
  for (const { ev, mapKey } of evs) {
    eventNo += 1; dataTotal.events += 1;
    const tag = ev.id || `key=${mapKey}`;
    tagToNo.set(`${file}::${tag}`, eventNo);
    const opts = Array.isArray(ev.choices) ? ev.choices : ev.choice.options;
    opts.forEach((c, i) => {
      if (!c || typeof c.text !== 'string') return;
      dataTotal.options += 1;
      dataOld.set(`${eventNo}-${LETTERS[i] || i + 1}`, c.text);
    });
  }
}

// 2) 解析工单
const rewriteTxt = fs.readFileSync(path.join(__dirname, 'rewrite_source.txt'), 'utf8');
const rewrite = new Map();
for (const raw of rewriteTxt.split(/\r?\n/)) {
  const m = raw.match(/^(\d+)-([A-Z])\s*[：:]\s*(.*?)\s*→\s*(.*?)\s*$/);
  if (m) rewrite.set(`${m[1]}-${m[2]}`, { userOld: m[3], neu: m[4] });
}

// 3) AST：遍历，按物理顺序提取每个选项 text 字面量节点
function propKeyName(key) {
  if (!key) return undefined;
  if (key.type === 'Identifier') return key.name;
  if (key.type === 'Literal') return String(key.value);
  return undefined;
}
function extractOptionNodes(ast, file) {
  const found = [];
  const walk = (node, enclosingKey) => {
    if (!node || typeof node.type !== 'string') return;
    let nextKey = enclosingKey;
    if (node.type === 'Property') {
      const k = propKeyName(node.key);
      walk(node.key, enclosingKey);
      walk(node.value, k);
      return;
    }
    if (node.type === 'ObjectExpression') {
      const getProp = (name) => node.properties.find((p) => p.type === 'Property' && propKeyName(p.key) === name);
      let optArr = null;
      const choicesP = getProp('choices');
      if (choicesP && choicesP.value.type === 'ArrayExpression') optArr = choicesP.value;
          const choiceP = getProp('choice');
      if (!optArr && choiceP && choiceP.value.type === 'ObjectExpression') {
        const op = choiceP.value.properties.find((p) => p.type === 'Property' && propKeyName(p.key) === 'options');
        if (op && op.value.type === 'ArrayExpression') optArr = op.value;
      }
      if (optArr) {
        // 事件标识：自身 id，否则用外层 Property 的 key
        const idP = getProp('id');
        const tag = idP && idP.value.type === 'Literal' ? String(idP.value.value) : `key=${enclosingKey}`;
        optArr.elements.forEach((el, i) => {
          if (!el || el.type !== 'ObjectExpression') return;
          const tP = el.properties.find((p) => p.type === 'Property' && propKeyName(p.key) === 'text');
          if (!tP) return;
          const lit = tP.value;
          found.push({
            tag, letter: LETTERS[i] || String(i + 1),
            litType: lit.type, start: lit.start, end: lit.end,
            raw: lit.raw, value: lit.value,
          });
        });
        // 不 return：事件内不再含嵌套事件（本数据结构如此），但继续遍历无害
      }
    }
    for (const child of Object.values(node)) {
      if (Array.isArray(child)) child.forEach((c) => walk(c, enclosingKey));
      else if (child && typeof child.type === 'string') walk(child, enclosingKey);
    }
  };
  walk(ast, undefined);
  return found;
}
function escapeFor(text, q) {
  let t = text.replace(/\\/g, '\\\\');
  if (q === "'") t = t.replace(/'/g, "\\'");
  else if (q === '"') t = t.replace(/"/g, '\\"');
  return t;
}
const norm = (s) => (s ?? '').replace(/\s+/g, '').trim();

const problems = [];
const plan = {};
let astTotal = 0;
for (const file of FILES) {
  const src = fs.readFileSync(path.join(DATA, file), 'utf8');
  const ast = parse(src, { sourceType: 'module', ecmaVersion: 'latest', locations: false });
  const nodes = extractOptionNodes(ast, file);
  plan[file] = { src, nodes };
  for (const n of nodes) {
    astTotal += 1;
    const no = tagToNo.get(`${file}::${n.tag}`);
    if (!no) { problems.push(`[找不到事件编号] ${file} :: ${n.tag}`); continue; }
    const key = `${no}-${n.letter}`;
    n.key = key;
    // 三方校验 1：AST 原文 === 数据原文
    const dOld = dataOld.get(key);
    if (dOld === undefined) { problems.push(`[数据无此选项] ${key} (${n.tag})`); continue; }
    if (n.litType !== 'Literal' || typeof n.value !== 'string') { problems.push(`[text 非静态字符串] ${key} 类型=${n.litType}`); continue; }
    if (n.value !== dOld) problems.push(`[AST≠数据] ${key}\n      AST:${n.value}\n      数据:${dOld}`);
    const rw = rewrite.get(key);
    if (!rw) { problems.push(`[缺新文本] ${key}`); continue; }
    n.neu = rw.neu;
    if (!rw.neu) problems.push(`[新文本空] ${key}`);
    if (/[\r\n]/.test(rw.neu)) problems.push(`[新文本含换行] ${key}`);
    if (norm(rw.userOld) !== norm(dOld)) problems.push(`[工单原文≠数据] ${key}\n      数据:${dOld}\n      工单:${rw.userOld}`);
  }
}
// 缺失/多余
for (const key of dataOld.keys()) if (!rewrite.has(key)) problems.push(`[工单缺条] ${key}`);
for (const key of rewrite.keys()) if (!dataOld.has(key)) problems.push(`[工单多余] ${key}`);

// 4) 生成替换结果（从后往前）
const summary = [];
for (const file of FILES) {
  const { src, nodes } = plan[file];
  let out = src; let replaced = 0;
  for (const n of [...nodes].filter((x) => x.neu).sort((a, b) => b.start - a.start)) {
    const q = src[n.start];
    out = out.slice(0, n.start) + q + escapeFor(n.neu, q) + q + out.slice(n.end);
    replaced += 1;
  }
  plan[file].out = out;
  summary.push({ file, astOptions: nodes.length, willReplace: replaced });
}

console.log('运行时数据选项:', dataTotal.options, '| AST 提取选项:', astTotal, '| 工单条目:', rewrite.size);
console.table(summary);
if (problems.length) {
  console.log(`\n❌ ${problems.length} 个问题：`);
  console.log(problems.slice(0, 80).join('\n'));
  if (problems.length > 80) console.log(`……另有 ${problems.length - 80} 条`);
} else {
  console.log('✅ 三方校验全部通过：AST/数据/工单一一对应，可安全写盘。');
}
if (!WRITE) {
  console.log('\n(dry-run，未写盘。加 --write 执行)');
} else {
  if (problems.length) { console.log('\n存在问题，已阻止写盘。'); process.exit(1); }
  for (const file of FILES) {
    fs.writeFileSync(path.join(DATA, file), plan[file].out, 'utf8');
    console.log('已写回:', file);
  }
}
