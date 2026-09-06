// 写后验证：
// A. acorn 可解析（语法正确）
// B. 把新旧文件的“选项 text 字面量”挖空后，其余内容必须逐字符相同（证明只改了选项 text）
// C. 每个新选项文本 === 工单新文本
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { parse } from 'acorn';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(__dirname, 'src', 'data');
const BAK = path.join(__dirname, 'backup_before_rewrite');
const FILES = ['events.js','punishEvents.js','emergencyEvents.js','officeEvents.js','seasonalEvents.js',
  'chainEvents.js','discoveryEvents.js','weekEvents.js','pactSystem.js'];
const LETTERS = 'ABCDEFGH';

// 工单新文本
const rewrite = new Map();
const rt = fs.readFileSync(path.join(__dirname, 'rewrite_source.txt'), 'utf8');
for (const raw of rt.split(/\r?\n/)) {
  const m = raw.match(/^(\d+)-([A-Z])\s*[：:]\s*(.*?)\s*→\s*(.*?)\s*$/);
  if (m) rewrite.set(`${m[1]}-${m[2]}`, m[4]);
}

// 复用 sources 顺序得到编号
const imp = (f) => import(pathToFileURL(path.join(DATA, f)).href + '?t=' + Date.now());
const mods = await Promise.all(FILES.map(imp));
const [eventsMod, punishMod, emergencyMod, officeMod, seasonalMod,
  chainMod, discoveryMod, weekMod, pactMod] = mods;
const sources = [
  ['events.js', eventsMod.randomEvents], ['events.js', eventsMod.negativeEvents],
  ['events.js', eventsMod.earlyReadEvents], ['events.js', eventsMod.eveningStudyEvents],
  ['punishEvents.js', punishMod.punishEvents], ['emergencyEvents.js', emergencyMod.default],
  ['officeEvents.js', officeMod.officeEvents], ['seasonalEvents.js', seasonalMod.seasonalEvents],
  ['chainEvents.js', chainMod.chainTriggerEvents], ['chainEvents.js', chainMod.chainFollowupEvents],
  ['discoveryEvents.js', discoveryMod.default], ['weekEvents.js', weekMod.default],
  ['pactSystem.js', pactMod.pactRequestEvents], ['pactSystem.js', pactMod.pactFollowupEvents],
];
const isEv = (o) => o && typeof o === 'object' && !Array.isArray(o) &&
  ((Array.isArray(o.choices) && o.choices.some((c) => c && typeof c.text === 'string')) ||
   (o.choice && Array.isArray(o.choice.options) && o.choice.options.some((c) => c && typeof c.text === 'string')));
function collect(node, out, mk) {
  if (Array.isArray(node)) { node.forEach((x) => collect(x, out, mk)); return; }
  if (node && typeof node === 'object') {
    if (isEv(node)) { out.push({ ev: node, mk }); return; }
    for (const [k, v] of Object.entries(node)) if (typeof v !== 'function') collect(v, out, k);
  }
}
const keyToTag = new Map(); let no = 0;
for (const [file, root] of sources) {
  const evs = []; collect(root, evs);
  for (const { ev, mk } of evs) {
    no++; const tag = ev.id || `key=${mk}`;
    const opts = Array.isArray(ev.choices) ? ev.choices : ev.choice.options;
    opts.forEach((c, i) => { if (c && typeof c.text === 'string') keyToTag.set(`${file}::${tag}::${LETTERS[i]||i}`, `${no}-${LETTERS[i]||i}`); });
  }
}

function propKeyName(key) { return key.type === 'Identifier' ? key.name : key.type === 'Literal' ? String(key.value) : undefined; }
function optionLits(ast) {
  const out = [];
  const walk = (n, enc) => {
    if (!n || typeof n.type !== 'string') return;
    if (n.type === 'Property') { walk(n.key, enc); walk(n.value, propKeyName(n.key)); return; }
    if (n.type === 'ObjectExpression') {
      const gp = (name) => n.properties.find((p) => p.type === 'Property' && propKeyName(p.key) === name);
      let arr = null;
      const cp = gp('choices'); if (cp && cp.value.type === 'ArrayExpression') arr = cp.value;
      const chp = gp('choice');
      if (!arr && chp && chp.value.type === 'ObjectExpression') {
        const op = chp.value.properties.find((p) => p.type === 'Property' && propKeyName(p.key) === 'options');
        if (op && op.value.type === 'ArrayExpression') arr = op.value;
      }
      if (arr) {
        const idp = gp('id'); const tag = idp && idp.value.type === 'Literal' ? String(idp.value.value) : `key=${enc}`;
        arr.elements.forEach((el, i) => {
          if (!el || el.type !== 'ObjectExpression') return;
          const tp = el.properties.find((p) => p.type === 'Property' && propKeyName(p.key) === 'text');
          if (tp) out.push({ tag, letter: LETTERS[i] || String(i), start: tp.value.start, end: tp.value.end, value: tp.value.value });
        });
      }
    }
    for (const c of Object.values(n)) {
      if (Array.isArray(c)) c.forEach((x) => walk(x, enc));
      else if (c && typeof c.type === 'string') walk(c, enc);
    }
  };
  walk(ast, undefined);
  return out;
}
// 把选项区间挖成相同占位符，其余保留
function blankOut(src, lits) {
  let out = src;
  for (const l of [...lits].sort((a, b) => b.start - a.start)) out = out.slice(0, l.start) + '§OPT§' + out.slice(l.end);
  return out;
}

let fail = 0, checked = 0;
for (const file of FILES) {
  const oldSrc = fs.readFileSync(path.join(BAK, file), 'utf8');
  const newSrc = fs.readFileSync(path.join(DATA, file), 'utf8');
  let oldAst, newAst;
  try { oldAst = parse(oldSrc, { sourceType: 'module', ecmaVersion: 'latest' }); }
  catch (e) { console.log(`❌ 备份文件语法错误 ${file}: ${e.message}`); fail++; continue; }
  try { newAst = parse(newSrc, { sourceType: 'module', ecmaVersion: 'latest' }); }
  catch (e) { console.log(`❌ 回填后语法错误 ${file}: ${e.message}`); fail++; continue; }

  const oldLits = optionLits(oldAst), newLits = optionLits(newAst);
  if (oldLits.length !== newLits.length) { console.log(`❌ ${file} 选项数变化 ${oldLits.length}→${newLits.length}`); fail++; continue; }

  // B. 挖空后逐字符相同
  const b1 = blankOut(oldSrc, oldLits), b2 = blankOut(newSrc, newLits);
  if (b1 !== b2) {
    // 找第一处差异
    let i = 0; while (i < b1.length && i < b2.length && b1[i] === b2[i]) i++;
    console.log(`❌ ${file} 除选项外存在改动，首个差异 @${i}:\n   旧: ${b1.slice(i, i + 60)}\n   新: ${b2.slice(i, i + 60)}`);
    fail++; continue;
  }

  // C. 新文本 === 工单，且数量与顺序对齐
  for (let i = 0; i < newLits.length; i++) {
    const nl = newLits[i], ol = oldLits[i];
    const key = keyToTag.get(`${file}::${nl.tag}::${nl.letter}`);
    if (!key) { console.log(`❌ ${file} 无法映射编号 ${nl.tag} ${nl.letter}`); fail++; continue; }
    const want = rewrite.get(key);
    checked++;
    if (want == null) { console.log(`❌ ${key} 工单无新文本`); fail++; }
    else if (nl.value !== want) { console.log(`❌ ${key} 回填文本与工单不符\n   文件:${nl.value}\n   工单:${want}`); fail++; }
    if (ol.tag !== nl.tag || ol.letter !== nl.letter) { console.log(`❌ ${file} 选项顺序/归属错位 @${i}`); fail++; }
  }
  console.log(`✅ ${file}: 语法OK / 非选项内容零改动 / ${newLits.length} 条选项文本核对一致`);
}
console.log(`\n共核对 ${checked} 条，问题 ${fail} 个。`);
process.exit(fail ? 1 : 0);
