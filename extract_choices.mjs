// 选项文本提取脚本：从 9 个事件数据文件中提取所有玩家选项，生成给 Gemini 的改写工单
// 兼容两种结构：choices: [...] 与 choice: { prompt, options: [...] }
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA = path.join(__dirname, 'src', 'data');

const imp = (f) => import(pathToFileURL(path.join(DATA, f)).href);

const [
  eventsMod, punishMod, emergencyMod, officeMod, seasonalMod,
  chainMod, discoveryMod, weekMod, pactMod,
] = await Promise.all([
  imp('events.js'),
  imp('punishEvents.js'),
  imp('emergencyEvents.js'),
  imp('officeEvents.js'),
  imp('seasonalEvents.js'),
  imp('chainEvents.js'),
  imp('discoveryEvents.js'),
  imp('weekEvents.js'),
  imp('pactSystem.js'),
]);

// [来源标签, 数据根节点]
const sources = [
  ['events.js', 'randomEvents 操作后随机事件', eventsMod.randomEvents],
  ['events.js', 'negativeEvents 负面事件', eventsMod.negativeEvents],
  ['events.js', 'earlyReadEvents 早读事件', eventsMod.earlyReadEvents],
  ['events.js', 'eveningStudyEvents 晚自习事件', eventsMod.eveningStudyEvents],
  ['punishEvents.js', 'punishEvents 惩罚性事件', punishMod.punishEvents],
  ['emergencyEvents.js', 'emergencyEvents 紧急事件', emergencyMod.default],
  ['officeEvents.js', 'officeEvents 办公室访客', officeMod.officeEvents],
  ['seasonalEvents.js', 'seasonalEvents 季节事件', seasonalMod.seasonalEvents],
  ['chainEvents.js', 'chainTriggerEvents 链式触发', chainMod.chainTriggerEvents],
  ['chainEvents.js', 'chainFollowupEvents 链式后续', chainMod.chainFollowupEvents],
  ['discoveryEvents.js', 'discoveryChainEvents 发现场景', discoveryMod.default],
  ['weekEvents.js', 'weekEvents 计划内周事件', weekMod.default],
  ['pactSystem.js', 'pactRequestEvents 约定请求', pactMod.pactRequestEvents],
  ['pactSystem.js', 'pactFollowupEvents 约定后续', pactMod.pactFollowupEvents],
];

// 判断一个对象是否为“事件节点”（带玩家选项）
function isEvent(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return false;
  const a = Array.isArray(o.choices) && o.choices.some((c) => c && typeof c.text === 'string');
  const b = o.choice && Array.isArray(o.choice.options) && o.choice.options.some((c) => c && typeof c.text === 'string');
  return a || b;
}

// 递归收集事件节点（保持出现顺序），mapKey 记录对象 map 的键
function collect(node, out, mapKey) {
  if (Array.isArray(node)) {
    node.forEach((item) => collect(item, out));
    return;
  }
  if (node && typeof node === 'object') {
    if (isEvent(node)) {
      out.push({ node, mapKey });
      return; // 事件内部不再下钻（选项不是事件）
    }
    for (const [k, v] of Object.entries(node)) {
      if (typeof v === 'function') continue;
      collect(v, out, typeof node === 'object' && !Array.isArray(node) ? k : mapKey);
    }
  }
}

// 提取情境文本：优先 description，否则拼 segs
function contextOf(o) {
  if (typeof o.description === 'string') return o.description.trim();
  if (Array.isArray(o.segs)) {
    return o.segs
      .filter((s) => s && typeof s.text === 'string')
      .map((s) => (s.type === 'scene' ? `〔场景〕${s.text}` : s.text))
      .join('\n')
      .trim();
  }
  return '（无情境描述）';
}

// 把 effect 压成一行可读文本，仅用于判断选项倾向
function fmtEffect(eff) {
  if (eff == null) return '无';
  if (typeof eff !== 'object') return String(eff);
  const parts = [];
  for (const [k, v] of Object.entries(eff)) {
    if (typeof v === 'number') parts.push(`${k} ${v > 0 ? '+' : ''}${v}`);
    else if (v && typeof v === 'object') {
      const sub = Object.entries(v)
        .map(([kk, vv]) => (typeof vv === 'number' ? `${kk}${vv > 0 ? '+' : ''}${vv}` : `${kk}:${JSON.stringify(vv)}`))
        .join(', ');
      parts.push(`${k}{${sub}}`);
    } else {
      parts.push(`${k}: ${JSON.stringify(v)}`);
    }
  }
  return parts.length ? parts.join(' / ') : '无';
}

const LETTERS = 'ABCDEFGH';
let eventNo = 0;
let optionNo = 0;
const stats = [];
const sections = [];

for (const [file, groupLabel, root] of sources) {
  const found = [];
  collect(root, found);
  if (found.length === 0) continue;

  let groupOptions = 0;
  const lines = [];
  for (const { node: ev, mapKey } of found) {
    eventNo += 1;
    const opts = Array.isArray(ev.choices) ? ev.choices : ev.choice.options;
    const prompt = ev.choice && ev.choice.prompt ? ev.choice.prompt : '';
    const ident = ev.id || (mapKey ? `key=${mapKey}` : `#${eventNo}`);
    const title = ev.title || '（无标题）';

    lines.push(`### ${eventNo}. 〔${ident}〕${title}`);
    lines.push('');
    lines.push('**情境：**');
    lines.push('> ' + contextOf(ev).replace(/\n+/g, '\n> '));
    lines.push('');
    if (prompt) {
      lines.push(`**提问：** ${prompt}`);
      lines.push('');
    }
    lines.push('**选项：**');
    opts.forEach((c, i) => {
      if (!c || typeof c.text !== 'string') return;
      optionNo += 1;
      groupOptions += 1;
      const letter = LETTERS[i] || i + 1;
      lines.push(`- **${letter}. 原文：** ${c.text.replace(/\n/g, ' ')}`);
      if (c.result) lines.push(`  - 后果（仅供理解倾向，**不要改**）：${String(c.result).replace(/\n/g, ' ')}`);
      lines.push(`  - 数值（仅供判断好坏，**不要改**）：${fmtEffect(c.effect)}`);
      lines.push(`  - **改写为：** `);
    });
    lines.push('');
    lines.push('---');
    lines.push('');
  }
  stats.push({ file, groupLabel, events: found.length, options: groupOptions });
  sections.push({ file, groupLabel, body: lines.join('\n') });
}

// 按文件合并大节
const fileOrder = [...new Set(stats.map((s) => s.file))];
const bodyParts = [];
for (const file of fileOrder) {
  const groups = sections.filter((s) => s.file === file);
  bodyParts.push(`## 📄 ${file}`);
  for (const g of groups) {
    const st = stats.find((s) => s.file === file && s.groupLabel === g.groupLabel);
    bodyParts.push(`### 模块：${g.groupLabel}（${st.events} 个事件 / ${st.options} 个选项）`);
    bodyParts.push(g.body);
  }
}

const header = `# 玩家选项文本「中性化包装」改写工单

> 本文件由脚本从游戏数据文件自动提取，**只需要改写每个选项的「改写为：」一行**，其余内容（情境 / 后果 / 数值 / id）一律不要改动。

## 一、改写目标

现在部分选项的描述**直接暴露了负面动机**（如"当众批评""施压""认怂""别管她"），玩家一眼就能认出"这是坏选项"，出于"我要当好老师"的心理根本不会选，导致这些选项对应的后果叙事永远触达不到。

改写目标：**把每个选项都包装成听起来合理、中性、甚至都像是"为学生好/为班级好"的选择，让玩家在点下去之前无法分辨哪个是好、哪个是坏。** 选择后的真实后果由 result 文本揭示，选项本身只负责描述"做什么"，不负责评价"这么做是好是坏"。

## 二、四种包装手法

1. **用教育理念包装惩罚**：把"罚他"改写成"严格要求 / 杀一儆百 / 为了班级风气"。
   - 例："当众点名批评，让站起来" → "当场提醒一下，免得其他人跟着学"
2. **用管理效率包装冷漠**：把"不想管"改写成"先顾大局 / 稍后再处理 / 按优先级来"。
   - 例："先继续上课，让别的同学别管她" → "先把这节课讲完，下课再单独问她"
3. **用"为你好"包装施压**：把"压榨/控制"改写成"信任你 / 需要你顶上去 / 培养你"。
   - 例："约谈施压，你得稳住大局" → "找他谈谈，班级现在需要他顶上去"
4. **删除自我评价词**：选项只写行动，不写玩家视角的褒贬（"认怂""甩锅""装样子"这类词不能出现在选项里）。
   - 例："向领导认怂，写整改说明" → "写一份情况说明交上去，先把这事平了"

## 三、硬性约束

- **只改选项 text（即"改写为"那一行）**，情境、后果 result、数值 effect、事件 id 全部保持原样。
- 改写后长度与原文相近（建议 ±30% 以内），保持"老师的行动/一句话"的白描风格，不要写心理活动。
- **必须保留 \`{{role:xx}}\` 占位符原样不动**（如 \`{{role:坐在最后排的}}\`）。
- 选项之间风格要拉开但都要中性：不能三个选项读起来一个圣人、一个坏人、一个路人。
- 选项里**不得出现**任何数值、属性名（cohesion/mental/trust 等）或"（好）（坏）（直接同意）"之类的元注释——原文里带这类括号注释的，改写时一并去掉。
- 对话可以保留「」引号；不要新增 emoji。
- 如果某个原文已经足够中性、无需修改，"改写为"处直接原样抄回即可。

## 四、回传格式

按本文件编号逐条给出：\`事件号 + 选项字母：原文 → 改写\`，或直接在本文件每个"改写为："后补全文案回传均可。

## 五、工作量统计

| 来源文件 | 模块 | 事件数 | 选项数 |
|---|---|---:|---:|
${stats.map((s) => `| ${s.file} | ${s.groupLabel} | ${s.events} | ${s.options} |`).join('\n')}
| **合计** | — | **${stats.reduce((a, s) => a + s.events, 0)}** | **${optionNo}** |

---

`;

const out = header + bodyParts.join('\n');
const outPath = path.join(__dirname, '选项文本改写工单.md');
fs.writeFileSync(outPath, out, 'utf8');

console.log('事件总数:', eventNo);
console.log('选项总数:', optionNo);
console.table(stats);
console.log('已写出:', outPath);
