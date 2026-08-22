// 谈心系统数据 - 每个学生的独特对话
// 每个学生有多个开场（根据好感度/心理状态变化），多个话题选项，每个选项有独特回应和效果
import GameData from './gameData.js';
import deepTalksData from './deepTalksData.js';

// 学生对话数据
export default {
  // 通用话题类型定义（基础话题）
  topicTypes: {
    study: { id: 'study', name: '问问最近的学习状态', unlock: 'always' },
    encourage: { id: 'encourage', name: '鼓励一下', unlock: 'always' },
    criticize: { id: 'criticize', name: '严肃批评最近的表现', unlock: 'always' },
    life: { id: 'life', name: '聊聊生活/家里的事', unlock: 'trust_40' },
    subjectAdvice: { id: 'subjectAdvice', name: '针对弱势科目给出建议', unlock: 'insight_3' },
    future: { id: 'future', name: '聊聊未来规划', unlock: 'trust_60' },
  },

  // 每个学生的专属话题定义（基于人设，按解锁条件显示）
  // 每个学生至少 2-3 个专属话题
  specialTopics: {
    // 1. 林墨白 - 学霸、沉默寡言、完美主义
    1: [
      { id: 'exam_anxiety', name: '聊聊考试压力', unlock: 'always' },
      { id: 'math_competition', name: '聊聊数学竞赛', unlock: 'insight_3' },
      { id: 'novel', name: '聊聊你写的东西', unlock: 'trust_70' },
    ],
    // 2. 陈浩然 - 体育生、阳光、成绩吊车尾
    2: [
      { id: 'basketball', name: '聊聊篮球队的事', unlock: 'always' },
      { id: 'father_expect', name: '聊聊你和爸爸的关系', unlock: 'trust_50' },
      { id: 'sports_art', name: '聊聊你画画的事', unlock: 'trust_70' },
    ],
    // 3. 苏晚晴 - 班长、热心、压力大
    3: [
      { id: 'class_work', name: '聊聊班长工作', unlock: 'always' },
      { id: 'pressure', name: '聊聊你最近的压力', unlock: 'trust_40' },
      { id: 'secret_crush', name: '聊聊感情的事', unlock: 'trust_70' },
    ],
    // 4. 周子轩 - 聪明但懒、游戏宅、毒舌
    4: [
      { id: 'olympiad_math', name: '聊聊以前的奥数经历', unlock: 'always' },
      { id: 'games', name: '聊聊你做的游戏', unlock: 'trust_50' },
      { id: 'parents', name: '聊聊你爸妈', unlock: 'trust_60' },
    ],
    // 5. 沈知夏 - 文艺少女、内向、喜欢写作
    5: [
      { id: 'literature', name: '聊聊喜欢的书', unlock: 'always' },
      { id: 'writing', name: '聊聊你写的文章', unlock: 'trust_40' },
      { id: 'family_secret', name: '聊聊你家里的事', unlock: 'trust_60' },
    ],
    // 6. 赵一鸣 - 努力型、内向、自卑
    6: [
      { id: 'study_method', name: '聊聊学习方法', unlock: 'always' },
      { id: 'family_expect', name: '聊聊家里对你的期望', unlock: 'trust_50' },
      { id: 'physics_competition', name: '聊聊物理竞赛', unlock: 'insight_3' },
    ],
    // 7. 黄诗琪 - 富家女、娇气、八卦
    7: [
      { id: 'hobbies', name: '聊聊你的爱好', unlock: 'always' },
      { id: 'family_business', name: '聊聊你家里的生意', unlock: 'trust_50' },
      { id: 'future_plan', name: '聊聊你以后想做什么', unlock: 'trust_60' },
    ],
    // 8. 王博文 - 老实人、中等生、透明人
    8: [
      { id: 'daily_life', name: '聊聊平时喜欢做什么', unlock: 'always' },
      { id: 'hometown', name: '聊聊你的老家', unlock: 'trust_50' },
      { id: 'encourage_confidence', name: '帮你建立自信', unlock: 'trust_40' },
    ],
    // 9. 刘诗雨 - 乖巧、爱哭、想家
    9: [
      { id: 'dorm_life', name: '聊聊宿舍生活', unlock: 'always' },
      { id: 'homesick', name: '聊聊你想家的事', unlock: 'trust_30' },
      { id: 'hobbies_9', name: '聊聊你喜欢的东西', unlock: 'trust_40' },
    ],
    // 10. 张昊天 - 叛逆、冷漠、讲义气
    10: [
      { id: 'cool_stuff', name: '聊聊你平时都玩什么', unlock: 'always' },
      { id: 'brothers', name: '聊聊你的兄弟们', unlock: 'trust_40' },
      { id: 'family_conflict', name: '聊聊你和家里的关系', unlock: 'trust_60' },
    ],
    // 11. 何梦瑶 - 转学生、神秘、独来独往
    11: [
      { id: 'music', name: '聊聊你喜欢的音乐', unlock: 'always' },
      { id: 'dreams', name: '聊聊你的梦想', unlock: 'trust_60' },
      { id: 'past', name: '聊聊你的过去', unlock: 'trust_70' },
    ],
    // 12. 孙浩宇 - 活泼、话多、爱捣蛋
    12: [
      { id: 'fun_stuff', name: '聊聊最近有什么好玩的', unlock: 'always' },
      { id: 'class_clown', name: '聊聊你在班里的朋友', unlock: 'trust_30' },
      { id: 'serious_talk', name: '认真聊聊你的未来', unlock: 'trust_50' },
    ],
  },

  // 检查话题是否解锁（通用话题）
  isTopicUnlocked(topicId, trust, insightLevel) {
    const topic = this.topicTypes[topicId];
    if (!topic) return false;
    return this._checkUnlockCondition(topic.unlock, trust, insightLevel);
  },

  // 通用解锁条件检查
  _checkUnlockCondition(condition, trust, insightLevel) {
    if (!condition || condition === 'always') return true;
    if (typeof condition === 'string' && condition.startsWith('trust_')) {
      const threshold = parseInt(condition.replace('trust_', ''), 10);
      return trust >= threshold;
    }
    if (typeof condition === 'string' && condition.startsWith('insight_')) {
      const threshold = parseInt(condition.replace('insight_', ''), 10);
      return insightLevel >= threshold;
    }
    return true;
  },

  // 动态获取可用话题列表 (v3: 支持路径话题 + 演进)
  // 参数：studentId, trust, insightLevel, unlockLevel, studentTags, recentEvents, day, talkHistory, developmentPath, absoluteDay
  getAvailableTopics(options) {
    const {
      studentId,
      trust,
      insightLevel,
      unlockLevel,
      studentTags,
      recentEvents,
      day,
      talkHistory,
      developmentPath,
      absoluteDay,
      discoveredSecrets,
      completedDeepTalks,
    } = options;
    const topics = [];
    const studentData = this.students[studentId];
    if (!studentData) return topics;
    const devPath = developmentPath || {
      path: 'undecided',
      stage: 'exploring',
      pathTalkCount: 0,
      leaningPath: null,
      exploredPaths: [],
    };
    const tHist = talkHistory || {};

    // ===== 深度对话话题注入（发现秘密后，谈心列表出现专属深度话题）=====
    // discoveredSecrets: { studentId: [secretKey, ...] }；completedDeepTalks: { studentId: [secretKey,...] }
    const discSecrets = discoveredSecrets || {};
    const doneTalks = completedDeepTalks || {};
    const mySecrets = Array.isArray(discSecrets[studentId]) ? discSecrets[studentId] : [];
    const myDone = Array.isArray(doneTalks[studentId]) ? doneTalks[studentId] : [];
    mySecrets.forEach((secretKey) => {
      // 已聊完的不再显示（onceOnly:false 的可由后续剧情再次解锁，届时会从 completedDeepTalks 移除）
      if (myDone.includes(secretKey)) return;
      const talk = deepTalksData[secretKey];
      if (!talk) return;
      // 校验 prerequisite 一致（防止脏数据）
      if (talk.prerequisite && talk.prerequisite.discoveredSecret !== secretKey) return;
      topics.push({
        id: 'deep_' + secretKey,
        name: talk.triggerText || talk.title || '关于上次的事……',
        type: 'deep',
        secretKey: secretKey,
        locked: false,
      });
    });

    // 基础话题（前 2 天只显示最基础的 3 个）
    const baseTopicIds =
      day <= 2
        ? ['study', 'encourage', 'criticize']
        : ['study', 'encourage', 'criticize', 'life', 'subjectAdvice', 'future'];

    baseTopicIds.forEach((tid) => {
      const topic = this.topicTypes[tid];
      if (!topic) return;
      // 敏感/内向学生不显示"批评"选项（解锁了敏感标签后）
      if (tid === 'criticize' && this._hasSensitiveTag(studentTags)) return;
      if (this._checkUnlockCondition(topic.unlock, trust, insightLevel)) {
        topics.push({
          id: tid,
          name: topic.name,
          type: 'general',
          locked: false,
        });
      }
    });

    // 标签触发的话题
    if (studentTags && studentTags.length > 0) {
      // 数学薄弱 → 增加数学建议
      if (this._hasMathWeakTag(studentTags) && insightLevel >= 2) {
        topics.push({
          id: 'math_advice',
          name: '针对数学给点建议',
          type: 'tag',
          locked: false,
        });
      }
      // 家庭问题 → 增加聊聊家里的事
      if (this._hasFamilyIssueTag(studentTags) && trust >= 40) {
        topics.push({
          id: 'family_talk',
          name: '聊聊家里的事',
          type: 'tag',
          locked: false,
        });
      }
    }

    // 近期事件触发的话题
    if (recentEvents && recentEvents.length > 0) {
      recentEvents.forEach((evt) => {
        if (evt.title && evt.id) {
          topics.push({
            id: 'event_' + evt.id,
            name: '问问' + this._shortenEventTitle(evt.title),
            type: 'event',
            eventId: evt.id,
            locked: false,
          });
        }
      });
    }

    // 学生专属话题
    const special = this.specialTopics[studentId] || [];
    let hasSpecialTopic = false;
    special.forEach((st) => {
      if (!this._checkUnlockCondition(st.unlock, trust, insightLevel)) return;
      // 检查 requiresTag
      if (st.requiresTag && !this._hasTag(studentTags, st.requiresTag)) return;
      hasSpecialTopic = true;
      topics.push({
        id: st.id,
        name: st.name,
        type: 'special',
        locked: false,
      });
    });

    // 保底：如果没有专属话题解锁，强制显示第一个专属话题（确保差异化体验）
    if (!hasSpecialTopic && special.length > 0) {
      topics.push({
        id: special[0].id,
        name: special[0].name,
        type: 'special',
        locked: false,
      });
    }

    // ===== 路径话题注入 (v3) =====
    const pathData = this.pathTopics[studentId];
    if (pathData && pathData.topics) {
      Object.keys(pathData.topics).forEach((tid) => {
        const pt = pathData.topics[tid];
        if (!this._isPathTopicUnlocked(pt, devPath, trust, insightLevel)) return;
        // Stage 4 只在 committed 后显示
        if (pt.stage === 4 && devPath.stage !== 'committed' && devPath.stage !== 'final') return;
        // 时间窗口检查：超过 deadline 的路径不显示 S1-S3
        if (pt.stage && pt.stage < 4 && this.pathDeadlines[pt.path]) {
          const curDay = absoluteDay || day || 1;
          if (curDay > this.pathDeadlines[pt.path]) return;
        }
        // 话题演进检查：前一个 stage 需要探索过至少 2 次才显示下一个 stage
        if (pt.stage && pt.stage > 1) {
          const prevStageId = tid.replace(/_s\d$/, '_s' + (pt.stage - 1));
          const prevRec = tHist[prevStageId];
          if (!prevRec || prevRec.timesExplored < 2) return;
        }
        // 已聊透的话题（探索 >= 6 次）不再显示，除非是 S4 跟进
        const topicRec = tHist[tid];
        if (topicRec && topicRec.timesExplored >= 6 && pt.stage !== 4) return;
        // 检查是否与已有话题重复
        if (topics.some((t) => t.id === tid)) return;
        topics.push({
          id: tid,
          name: pt.name,
          type: 'path',
          pathRelated: true,
          pathStage: pt.stage,
          locked: false,
        });
      });
    }

    // ===== 通用路径引导话题 =====
    if (devPath.path === 'undecided' && devPath.pathTalkCount >= 2 && trust >= 50) {
      if (!topics.some((t) => t.id === 'path_guide_generic')) {
        topics.push({
          id: 'path_guide_generic',
          name: '帮他/她理清未来方向',
          type: 'path_guide',
          pathRelated: true,
          locked: false,
        });
      }
    }
    if (devPath.path === 'undecided' && trust >= 80) {
      if (!topics.some((t) => t.id === 'path_guide_deep')) {
        topics.push({
          id: 'path_guide_deep',
          name: '你觉得以后想做什么？',
          type: 'path_guide',
          pathRelated: true,
          locked: false,
        });
      }
    }

    // 基础话题的演进标记
    topics.forEach((t) => {
      const rec = tHist[t.id];
      if (rec && rec.timesExplored >= 4) {
        t.evolved = true; // 标记已深入探索
      }
    });

    // 去重（按 id）
    const seen = {};
    return topics.filter((t) => {
      if (seen[t.id]) return false;
      seen[t.id] = true;
      return true;
    });
  },

  _hasSensitiveTag(tags) {
    if (!tags || tags.length === 0) return false;
    const sensitiveKeywords = ['敏感', '内向', '沉默寡言', '爱哭', '完美主义', '压力大'];
    return tags.some((t) => sensitiveKeywords.some((k) => t.indexOf(k) >= 0));
  },

  _hasMathWeakTag(tags) {
    if (!tags || tags.length === 0) return false;
    const mathWeakKeywords = ['数学差', '数学不好', '偏科', '成绩吊车尾', '数学薄弱'];
    return tags.some((t) => mathWeakKeywords.some((k) => t.indexOf(k) >= 0));
  },

  _hasFamilyIssueTag(tags) {
    if (!tags || tags.length === 0) return false;
    const familyKeywords = ['家庭', '父母', '家里', '单亲', '留守'];
    return tags.some((t) => familyKeywords.some((k) => t.indexOf(k) >= 0));
  },

  _hasTag(tags, targetTag) {
    if (!tags || tags.length === 0) return false;
    return tags.some((t) => t === targetTag || t.indexOf(targetTag) >= 0 || targetTag.indexOf(t) >= 0);
  },

  _shortenEventTitle(title) {
    if (!title) return '那件事';
    if (title.length > 6) return title.slice(0, 6) + '的事';
    return title + '的事';
  },

  // 学生好感度等级描述
  trustLevels: [
    { min: 0, max: 20, label: '抵触', desc: '对你有戒心' },
    { min: 21, max: 40, label: '客气', desc: '表面礼貌，保持距离' },
    { min: 41, max: 60, label: '尊重', desc: '认可你是负责任的老师' },
    { min: 61, max: 80, label: '信任', desc: '遇到问题会主动找你' },
    { min: 81, max: 100, label: '亲近', desc: '把你当值得尊敬的长辈' },
  ],

  // 获取好感度等级
  getTrustLevel(trust) {
    for (let i = this.trustLevels.length - 1; i >= 0; i--) {
      if (trust >= this.trustLevels[i].min) {
        return this.trustLevels[i];
      }
    }
    return this.trustLevels[0];
  },

  // 每个学生的谈心数据
  students: {
    // 1. 林墨白 - 学霸、沉默寡言、完美主义
    1: {
      openings: [
        {
          condition: 'low_trust',
          text: '你走到林墨白桌边时，她正低头写着什么。听到你的声音，她微微抬起头，眼神里带着一丝戒备。',
          studentLine: '……老师，有什么事吗？',
          tone: '冷淡',
        },
        {
          condition: 'mid_trust',
          text: '林墨白正看着窗外发呆，注意到你走过来，她合上了手里的笔记本，转过身来。',
          studentLine: '老师，您找我？',
          tone: '平静',
        },
        {
          condition: 'high_trust',
          text: '看到你走过来，林墨白的嘴角微微动了一下，像是一个极淡的微笑。她把笔放下，认真地看着你。',
          studentLine: '老师，您来了。坐吗？',
          tone: '柔和',
        },
      ],
      topics: {
        study: {
          playerLine: '最近学习状态怎么样？有什么困难吗？',
          responses: [
            {
              studentLine: '……还好。没什么困难。',
              reaction: '她的回答很简短，手指无意识地摩挲着笔杆，似乎不想多谈。',
              effect: { trust: 0, mental: 1, grades: 0 },
            },
            {
              studentLine: '还行吧，就是……最近做题有点粗心。',
              reaction: '她垂下眼，声音很轻。你注意到她眼下有淡淡的黑眼圈。',
              effect: { trust: 2, mental: 0, grades: 1 },
            },
            {
              studentLine: '……上次模考，数学最后一道大题没做出来。',
              reaction: '她的声音有些发紧，握着笔的手微微用力。你能感觉到她对自己的苛责。',
              effect: { trust: 5, mental: -2, grades: 2 },
            },
          ],
        },
        encourage: {
          playerLine: '老师相信你的能力，不要给自己太大压力。',
          responses: [
            {
              studentLine: '……谢谢老师。',
              reaction: '她礼貌地点了点头，但你看得出来，这些话她并没有真正听进去。',
              effect: { trust: 1, mental: 1, grades: 0 },
            },
            {
              studentLine: '可是……不够的。还差得远。',
              reaction: '她摇了摇头，眼神里是你熟悉的那种近乎偏执的认真。',
              effect: { trust: 2, mental: -1, grades: 1 },
            },
            {
              studentLine: '……嗯。',
              reaction: '她沉默了很久，才轻轻应了一声。你看到她的眼眶似乎红了一下，又很快被她压了下去。',
              effect: { trust: 6, mental: 4, grades: 0 },
            },
          ],
        },
        criticize: {
          playerLine: '你最近的状态有点不对劲，这样下去可不行。',
          responses: [
            {
              studentLine: '……我知道了。',
              reaction: '她的脸色瞬间变得苍白，低下头紧紧咬着嘴唇，什么也没解释。',
              effect: { trust: -5, mental: -8, grades: 2 },
            },
            {
              studentLine: '对不起，老师。我会调整的。',
              reaction: '她的声音有些发抖，手攥得很紧。你突然觉得自己是不是说重了。',
              effect: { trust: -3, mental: -5, grades: 3 },
            },
            {
              studentLine: '……',
              reaction: '她什么也没说，只是低着头。你看到一滴眼泪落在了她的手背上，很快被她擦掉了。',
              effect: { trust: -8, mental: -12, grades: 1 },
            },
          ],
        },
        life: {
          playerLine: '除了学习，平时有什么爱好吗？',
          responses: [
            {
              studentLine: '……没什么特别的。就是看书。',
              reaction: '她的眼神闪烁了一下，似乎在隐藏什么。',
              effect: { trust: 2, mental: 2, grades: 0 },
            },
            {
              studentLine: '……偶尔会写一点东西。',
              reaction: '她的脸红了一下，声音小得几乎听不见。你意识到这是她难得愿意分享的私事。',
              effect: { trust: 8, mental: 5, grades: 0 },
            },
            {
              studentLine: '我在写一本小说……不过还没写完，也不知道写得好不好。',
              reaction: '她低着头，手指绞着衣角，像是在等待你的评判。你能感觉到这份信任的重量。',
              effect: { trust: 15, mental: 8, grades: 0 },
            },
          ],
        },
        subjectAdvice: {
          playerLine: '你的__SUBJECT__最近有点波动，要不要聊聊？',
          responses: [
            {
              studentLine: '……我知道。我会补的。',
              reaction: '她的语气里带着一丝不易察觉的烦躁，似乎不喜欢被指出弱点。',
              effect: { trust: -1, mental: -1, grades: 2 },
            },
            {
              studentLine: '电磁感应那部分……我总是搞不太清楚。',
              reaction: '她犹豫了一下，还是说了出来。看得出来，承认自己的不足对她来说很不容易。',
              effect: { trust: 5, mental: 1, grades: 5 },
            },
            {
              studentLine: '老师，您能帮我看看这道题吗？我想了很久都没想通。',
              reaction: '她从笔记本里翻出一张草稿纸，上面写满了密密麻麻的演算。你惊讶于她居然会主动求助。',
              effect: { trust: 10, mental: 3, grades: 8 },
            },
          ],
        },
      },
      // 结束语
      closings: {
        positive: '谈话结束时，她对你轻轻点了点头，比平时多了一丝温度。',
        neutral: '她礼貌地说了声"老师再见"，就又低下头去看书了。',
        negative: '她沉默着，直到你离开都没有再说一句话。',
      },
    },

    // 2. 陈浩然 - 体育生、阳光、成绩吊车尾
    2: {
      openings: [
        {
          condition: 'low_trust',
          text: '陈浩然正趴在桌上补觉，你敲了敲他的桌子，他猛地抬起头，睡眼惺忪。',
          studentLine: '啊？老师！我没睡！我在……在思考问题！',
          tone: '慌张',
        },
        {
          condition: 'mid_trust',
          text: '陈浩然看到你走过来，挠了挠头，露出一个有点不好意思的笑容。',
          studentLine: '嘿，老师！您找我？不会是我又犯啥错了吧？',
          tone: '爽朗',
        },
        {
          condition: 'high_trust',
          text: '远远看到你，陈浩然就挥起了手，脸上是灿烂的笑容。',
          studentLine: '老师老师！快过来坐！正好我有道题想问问您！',
          tone: '热情',
        },
      ],
      topics: {
        study: {
          playerLine: '最近学习怎么样？能跟上吗？',
          responses: [
            {
              studentLine: '嗨，就那样呗……反正我也不是读书的料。',
              reaction: '他挠了挠头，笑得有些勉强。你能听出他语气里的自我放弃。',
              effect: { trust: 1, mental: 0, grades: 0 },
            },
            {
              studentLine: '英语那些单词我是真记不住啊老师！数学也跟听天书似的！',
              reaction: '他一脸苦大仇深的表情，倒不是装的——他是真的学不进去。',
              effect: { trust: 3, mental: 1, grades: 1 },
            },
            {
              studentLine: '说真的老师，我最近有在认真学！就是……就是基础太差了，补起来好难。',
              reaction: '他的表情难得地认真，你能看出他确实努力过，只是收效甚微。',
              effect: { trust: 5, mental: 2, grades: 2 },
            },
          ],
        },
        encourage: {
          playerLine: '老师相信你只要肯努力，一定能赶上来的。',
          responses: [
            {
              studentLine: '真的假的？老师您别安慰我了，我自己啥水平我知道。',
              reaction: '他哈哈笑了两声，但你看得出来，他其实挺开心的。',
              effect: { trust: 3, mental: 4, grades: 1 },
            },
            {
              studentLine: '……谢谢老师。其实我爸也老这么说，但我总觉得他是在骗我。',
              reaction: '他挠了挠后脑勺，笑容里多了点真诚。',
              effect: { trust: 6, mental: 5, grades: 2 },
            },
            {
              studentLine: '老师您真这么觉得？那我……那我再试试！',
              reaction: '他的眼睛亮了起来，像是被点燃了什么。你突然觉得，也许他只是太久没人真正相信过他了。',
              effect: { trust: 10, mental: 8, grades: 4 },
            },
          ],
        },
        criticize: {
          playerLine: '你看看你最近的作业，这个态度可不行啊。',
          responses: [
            {
              studentLine: '嘿嘿，老师我错了……下次一定改！',
              reaction: '他嬉皮笑脸地认错，但你知道，他大概转头就忘了。',
              effect: { trust: -2, mental: -1, grades: 1 },
            },
            {
              studentLine: '……我知道了老师。',
              reaction: '他收起了笑容，低下头，手指抠着桌角。你知道他听进去了，但能坚持多久就不好说了。',
              effect: { trust: -1, mental: -3, grades: 3 },
            },
            {
              studentLine: '可是我真的学不会啊……越学越觉得自己笨。',
              reaction: '他的声音低了下去，没了平时的嬉皮笑脸。你意识到，他不是不想学，是怕了。',
              effect: { trust: -3, mental: -6, grades: 1 },
            },
          ],
        },
        life: {
          playerLine: '最近篮球队训练怎么样？',
          responses: [
            {
              studentLine: '还行吧！我们队今年冲冠军有戏！',
              reaction: '一提到篮球，他整个人都精神了，眼睛都在发光。',
              effect: { trust: 4, mental: 5, grades: 0 },
            },
            {
              studentLine: '教练说我是保送的种子选手……但我怕文化成绩过不了。',
              reaction: '他的笑容黯淡了一些，挠了挠头。这是他第一次在你面前表现出焦虑。',
              effect: { trust: 8, mental: 2, grades: 3 },
            },
            {
              studentLine: '其实……我不是特别想走体育保送。我喜欢画画，但我爸说那是不务正业。',
              reaction: '他的声音很小，像是在说什么见不得人的秘密。说完他紧张地看着你，怕你笑话他。',
              effect: { trust: 15, mental: 6, grades: 0 },
            },
          ],
        },
        subjectAdvice: {
          playerLine: '你的__SUBJECT__是老大难，我给你提点建议？',
          responses: [
            {
              studentLine: '别别别老师！一提到英语我头都大了！',
              reaction: '他夸张地抱住头，一副生无可恋的表情。',
              effect: { trust: 0, mental: -2, grades: 1 },
            },
            {
              studentLine: '行吧老师……您说，我尽量听。',
              reaction: '他虽然一脸不情愿，但还是坐直了身体，摆出了听的架势。',
              effect: { trust: 3, mental: 0, grades: 4 },
            },
            {
              studentLine: '老师您要是能用篮球术语讲英语，我说不定就能听懂了！',
              reaction: '他开了个玩笑，但你从他的眼神里看出来——他是真的想学好，只是找不到方法。',
              effect: { trust: 8, mental: 3, grades: 6 },
            },
          ],
        },
      },
      closings: {
        positive: '临走时他冲你露出一个大大的笑容，比阳光还灿烂。',
        neutral: '他挥了挥手，就又跑去和同学打闹了。',
        negative: '他耷拉着脑袋，没精打采地说了声"老师再见"。',
      },
    },

    // 3. 苏晚晴 - 班长、热心、压力大
    3: {
      openings: [
        {
          condition: 'low_trust',
          text: '苏晚晴正在整理作业本，看到你过来，立刻站起身，态度恭敬。',
          studentLine: '老师好！您找我有什么事吗？是班级里出什么问题了吗？',
          tone: '恭敬',
        },
        {
          condition: 'mid_trust',
          text: '苏晚晴看到你，放下了手里的事情，露出一个得体的微笑。',
          studentLine: '老师，您来了。坐吧，我给您倒杯水？',
          tone: '亲切',
        },
        {
          condition: 'high_trust',
          text: '看到你走过来，苏晚晴的眼神亮了一下，但很快又被疲惫覆盖。她放下笔，揉了揉太阳穴。',
          studentLine: '老师……您来了。正好，我有些事想跟您说。',
          tone: '疲惫',
        },
      ],
      topics: {
        study: {
          playerLine: '最近学习怎么样？作为班长，压力一定很大吧？',
          responses: [
            {
              studentLine: '还好的老师，我能应付。班级里的事情也都在正常运转。',
              reaction: '她的回答滴水不漏，标准的班长式回答。但你注意到她眼下的青黑。',
              effect: { trust: 0, mental: 0, grades: 0 },
            },
            {
              studentLine: '……最近模考成绩有点下滑，我正在调整。应该很快就能赶上来。',
              reaction: '她的语气有些勉强，手不自觉地攥紧了笔。',
              effect: { trust: 3, mental: -1, grades: 1 },
            },
            {
              studentLine: '说实话老师……我有点慌。最近总是睡不好，一闭眼就是考试的事。',
              reaction: '她的声音低了下去，这是她第一次在你面前表现出脆弱。',
              effect: { trust: 8, mental: -3, grades: 1 },
            },
          ],
        },
        encourage: {
          playerLine: '你已经做得很好了，不要什么事都扛在自己身上。',
          responses: [
            {
              studentLine: '谢谢老师的关心，我没事的。作为班长，这是我应该做的。',
              reaction: '她礼貌地笑了笑，但你感觉得到，她并没有真正放下。',
              effect: { trust: 2, mental: 2, grades: 0 },
            },
            {
              studentLine: '……真的吗？我总觉得……我还不够好。',
              reaction: '她的眼神有一瞬间的动摇，但很快又恢复了平静。',
              effect: { trust: 5, mental: 4, grades: 0 },
            },
            {
              studentLine: '……',
              reaction: '她突然沉默了，眼眶红了。过了好一会儿，她才低声说了句"谢谢老师"，声音带着哽咽。',
              effect: { trust: 12, mental: 8, grades: 0 },
            },
          ],
        },
        criticize: {
          playerLine: '你最近的状态不对，作为班长这样怎么行？',
          responses: [
            {
              studentLine: '对不起老师，我会调整的。请您放心。',
              reaction: '她立刻站直了身体，表情严肃，但你看到她的手指在微微颤抖。',
              effect: { trust: -4, mental: -6, grades: 2 },
            },
            {
              studentLine: '……是我失职了。我会反省的。',
              reaction: '她低下头，声音很轻。你突然觉得自己是不是太严厉了——她已经够累了。',
              effect: { trust: -6, mental: -10, grades: 1 },
            },
            {
              studentLine: '对不起……对不起老师……',
              reaction: '她的眼泪突然就掉了下来，一边哭一边道歉。你慌了，没想到她的反应会这么大。',
              effect: { trust: -10, mental: -15, grades: 0 },
            },
          ],
        },
        life: {
          playerLine: '除了学习和班级工作，平时有什么放松的方式吗？',
          responses: [
            {
              studentLine: '放松？还好吧，听听歌什么的。时间安排得挺满的。',
              reaction: '她想了想，给出了一个很"正确"的回答。你感觉她并没有说实话。',
              effect: { trust: 2, mental: 2, grades: 0 },
            },
            {
              studentLine: '其实……我挺喜欢看漫画的，但我妈说影响学习，不让我看。',
              reaction: '她吐了吐舌头，露出了一个少见的、属于她这个年纪的调皮表情。',
              effect: { trust: 8, mental: 6, grades: 0 },
            },
            {
              studentLine: '老师，我跟您说个秘密……您别告诉别人好吗？',
              reaction: '她犹豫了很久，终于鼓起勇气跟你说了隔壁班那个男生的事。说完她的脸涨得通红，不敢看你。',
              effect: { trust: 18, mental: 10, grades: 0 },
            },
          ],
        },
        subjectAdvice: {
          playerLine: '你的__SUBJECT__最近有点瓶颈，我们来分析一下？',
          responses: [
            {
              studentLine: '好的老师，我也正想找您请教呢。',
              reaction: '她立刻拿出笔记本，坐得笔直，一副认真听讲的样子。',
              effect: { trust: 2, mental: 1, grades: 4 },
            },
            {
              studentLine: '我最近在物理的电磁学部分遇到了点麻烦……总是找不到思路。',
              reaction: '她翻开错题本，上面整整齐齐地记录着每一道错题和分析。你惊叹于她的认真。',
              effect: { trust: 5, mental: 2, grades: 7 },
            },
            {
              studentLine: '老师，其实我……我有点害怕。我怕我考不上理想的大学，怕让所有人失望。',
              reaction: '谈着谈着，她突然说出了心里话。你意识到，她来找你问题是假，想找人说说话才是真。',
              effect: { trust: 12, mental: 5, grades: 5 },
            },
          ],
        },
      },
      closings: {
        positive: '她送你到门口，脸上的笑容比平时真切了许多。',
        neutral: '她礼貌地说了声"老师慢走"，就又投入到了工作中。',
        negative: '她低着头，说了声"我知道了"，肩膀微微颤抖。',
      },
    },

    // 4. 周子轩 - 聪明但懒、游戏宅、毒舌
    4: {
      openings: [
        {
          condition: 'low_trust',
          text: '周子轩正趴在桌上睡觉，你敲了敲桌子，他慢悠悠地抬起头，一脸不耐烦。',
          studentLine: '啊……老师啊。又怎么了？',
          tone: '不耐烦',
        },
        {
          condition: 'mid_trust',
          text: '周子轩看到你走过来，挑了挑眉，慢悠悠地把手里的练习册翻到正面，笔尖在指间转了一圈。',
          studentLine: '哟，老师大驾光临。又要训我了？',
          tone: '调侃',
        },
        {
          condition: 'high_trust',
          text: '看到你走过来，周子轩居然把手里转着的笔停了下来，坐直了身体。',
          studentLine: '老师，您来啦？正好，我有道题想请教——真的，别用那种眼神看我。',
          tone: '少见地认真',
        },
      ],
      topics: {
        study: {
          playerLine: '最近学习状态怎么样？',
          responses: [
            {
              studentLine: '就那样呗。反正我学不学都那样。',
              reaction: '他懒洋洋地靠在椅背上，一副无所谓的样子。',
              effect: { trust: 0, mental: 0, grades: 0 },
            },
            {
              studentLine: '还行吧，那些东西看看就会了，没必要花太多时间。',
              reaction: '他说得轻描淡写，但你知道他不是在吹牛——他是真的聪明。',
              effect: { trust: 2, mental: 1, grades: 1 },
            },
            {
              studentLine: '说真的老师，我觉得高中这些东西……有点太简单了，学起来没什么意思。',
              reaction: '他的语气里带着一丝百无聊赖。你意识到，他不是学不会，是觉得太简单了所以没动力。',
              effect: { trust: 5, mental: 2, grades: 2 },
            },
          ],
        },
        encourage: {
          playerLine: '你其实很有天赋，要是肯努力，前途不可限量。',
          responses: [
            {
              studentLine: '得了吧老师，这话我听多了。天赋又不能当饭吃。',
              reaction: '他嗤笑了一声，但你注意到他的耳朵尖红了一下。',
              effect: { trust: 2, mental: 2, grades: 1 },
            },
            {
              studentLine: '……您真这么觉得？',
              reaction: '他的表情有一瞬间的动摇，但很快又恢复了那副吊儿郎当的样子。',
              effect: { trust: 5, mental: 3, grades: 2 },
            },
            {
              studentLine: '……行吧，那我就稍微努力一下，给您个面子。',
              reaction: '他别过脸，声音有点不自然。你差点笑出来——这别扭的家伙。',
              effect: { trust: 10, mental: 5, grades: 5 },
            },
          ],
        },
        criticize: {
          playerLine: '你看看你这成绩，对得起自己的脑子吗？',
          responses: [
            {
              studentLine: '脑子是我的，对不对得起关您什么事？',
              reaction: '他翻了个白眼，语气很冲。你感觉得到他的抵触。',
              effect: { trust: -5, mental: -2, grades: 1 },
            },
            {
              studentLine: '……知道了知道了，我学还不行吗。',
              reaction: '他不耐烦地摆了摆手，但你看得出来，他并没有真的往心里去。',
              effect: { trust: -3, mental: -3, grades: 2 },
            },
            {
              studentLine: '您以为我不想学吗？……算了，跟您说也没用。',
              reaction: '他的语气突然沉了下去，眼神里闪过一丝你看不懂的情绪。然后他就闭上嘴，什么也不肯说了。',
              effect: { trust: -6, mental: -5, grades: 1 },
            },
          ],
        },
        life: {
          playerLine: '听说你对计算机挺感兴趣的？',
          responses: [
            {
              studentLine: '嗯……还行吧，随便玩玩。',
              reaction: '他的眼神闪烁了一下，似乎没想到你会知道这个。',
              effect: { trust: 4, mental: 3, grades: 0 },
            },
            {
              studentLine: '我在做一个独立游戏……不过还很粗糙，没什么好说的。',
              reaction: '他难得地露出了有点不好意思的表情，挠了挠头。',
              effect: { trust: 10, mental: 6, grades: 0 },
            },
            {
              studentLine: '老师您知道吗，我做的那个游戏……其实是想给我奶奶玩的。她一个人在家太孤单了。',
              reaction: '他的声音低了下去，眼神变得很温柔。这是你从未见过的他的另一面。',
              effect: { trust: 18, mental: 10, grades: 0 },
            },
          ],
        },
        subjectAdvice: {
          playerLine: '你的__SUBJECT__其实很有潜力，要不要试试拔高题？',
          responses: [
            {
              studentLine: '竞赛？没意思，太卷了。',
              reaction: '他撇了撇嘴，一副兴趣缺缺的样子。',
              effect: { trust: 0, mental: 0, grades: 2 },
            },
            {
              studentLine: '哦？竞赛题？我倒是没试过，拿来看看？',
              reaction: '他挑了挑眉，终于来了点兴趣。你知道，他就是吃"挑战"这一套。',
              effect: { trust: 5, mental: 3, grades: 6 },
            },
            {
              studentLine: '行，那我试试。要是做出来了，老师您得给我点奖励——就请我喝瓶可乐吧。',
              reaction: '他露出一个狡黠的笑容。你无奈地摇了摇头，但心里知道，他真的会认真去做。',
              effect: { trust: 12, mental: 5, grades: 10 },
            },
          ],
        },
      },
      closings: {
        positive: '他难得地对你说了声"谢啦老师"，虽然声音很小，但你听到了。',
        neutral: '他挥了挥手，就又低下头转着笔，假装在看练习册了。',
        negative: '他冷哼一声，转过头去，摆明了不想再跟你说话。',
      },
    },

    // 5. 沈知夏 - 文艺少女、敏感、偏科
    5: {
      openings: [
        {
          condition: 'low_trust',
          text: '沈知夏正捧着一本课外书看得入神，听到你的声音，吓了一跳，连忙把书塞进抽屉。',
          studentLine: '老、老师好！我……我没看闲书！我在看语文素材！',
          tone: '慌张',
        },
        {
          condition: 'mid_trust',
          text: '沈知夏看到你走过来，微微红了脸，把手里的书轻轻合上。',
          studentLine: '老师好……您找我吗？',
          tone: '温柔',
        },
        {
          condition: 'high_trust',
          text: '看到你走过来，沈知夏的眼睛亮了亮，主动把手里的书递过来给你看封面。',
          studentLine: '老师！您看，我最近在读这本，写得真好！',
          tone: '欣喜',
        },
      ],
      topics: {
        study: {
          playerLine: '最近学习怎么样？__SUBJECT__这科有没有什么困难？',
          responses: [
            {
              studentLine: '还、还好……我会努力的。',
              reaction: '她的声音很小，头埋得低低的。你知道她偏科严重，但她似乎不愿意多谈。',
              effect: { trust: 1, mental: -1, grades: 0 },
            },
            {
              studentLine: '物理和数学……我真的尽力了，但就是学不好。我是不是太笨了？',
              reaction: '她的眼圈有点红，手指绞着衣角。你能感觉到她的挫败感。',
              effect: { trust: 4, mental: -3, grades: 1 },
            },
            {
              studentLine: '老师，我有时候会想……我是不是应该学文科？但我爸妈说理科才有前途。',
              reaction: '她抬起头看着你，眼神里充满了迷茫和无助。',
              effect: { trust: 8, mental: -1, grades: 1 },
            },
          ],
        },
        encourage: {
          playerLine: '你的文笔很好，这是很珍贵的天赋。不要妄自菲薄。',
          responses: [
            {
              studentLine: '真、真的吗？谢谢老师……',
              reaction: '她的脸一下子红了，低下头，但嘴角忍不住往上扬。',
              effect: { trust: 5, mental: 5, grades: 0 },
            },
            {
              studentLine: '可是……写东西又不能当饭吃。我爸妈说那是不务正业。',
              reaction: '她的眼神黯淡了下去，声音越来越小。',
              effect: { trust: 7, mental: 2, grades: 0 },
            },
            {
              studentLine: '……老师，您是第一个这么说的人。',
              reaction: '她的眼眶红了，眼泪在眼眶里打转。她努力忍着，不让眼泪掉下来。',
              effect: { trust: 15, mental: 8, grades: 0 },
            },
          ],
        },
        criticize: {
          playerLine: '你最近的__SUBJECT__作业质量下降了，这样下去可不行。',
          responses: [
            {
              studentLine: '对、对不起老师……我会改的。',
              reaction: '她吓得一哆嗦，头埋得更低了，声音小得像蚊子叫。',
              effect: { trust: -3, mental: -5, grades: 1 },
            },
            {
              studentLine: '我知道了……我会努力补的。',
              reaction: '她的眼眶红红的，眼泪在眼眶里打转，但强忍着没掉下来。',
              effect: { trust: -5, mental: -8, grades: 2 },
            },
            {
              studentLine: '……',
              reaction: '她什么也没说，眼泪就那样掉了下来。你突然觉得自己是不是太凶了。',
              effect: { trust: -8, mental: -12, grades: 1 },
            },
          ],
        },
        life: {
          playerLine: '最近在读什么书？可以给我推荐推荐吗？',
          responses: [
            {
              studentLine: '啊……就是一些散文而已，没什么特别的。',
              reaction: '她有点紧张地看了你一眼，似乎不太愿意分享。',
              effect: { trust: 2, mental: 2, grades: 0 },
            },
            {
              studentLine: '我最近在看《小王子》的原版……虽然是童话，但每次看都有不一样的感受。',
              reaction: '一提到书，她的眼睛就亮了起来，话也多了起来。',
              effect: { trust: 8, mental: 6, grades: 0 },
            },
            {
              studentLine: '老师，其实……我自己也在写一点东西。您、您要不要看看？',
              reaction: '她红着脸，从书包里掏出一个厚厚的笔记本，封面上写着秀气的字。她的手在抖，像是在交出什么珍宝。',
              effect: { trust: 18, mental: 10, grades: 0 },
            },
          ],
        },
        subjectAdvice: {
          playerLine: '你的__SUBJECT__我们从基础开始补，慢慢来，好不好？',
          responses: [
            {
              studentLine: '好、好的老师……麻烦您了。',
              reaction: '她乖乖地点了点头，拿出了数学书，虽然表情有点害怕，但还是很配合。',
              effect: { trust: 3, mental: 1, grades: 3 },
            },
            {
              studentLine: '老师您讲得比我之前的老师清楚多了……原来我不是学不会啊。',
              reaction: '她的眼睛亮了起来，像是发现了新大陆。你第一次在她脸上看到对理科的信心。',
              effect: { trust: 8, mental: 5, grades: 6 },
            },
            {
              studentLine: '老师，谢谢您愿意花时间教我……我以前以为自己真的很笨。',
              reaction: '她的眼眶红了，但这次是感动的。你知道，她开始相信自己了。',
              effect: { trust: 14, mental: 8, grades: 8 },
            },
          ],
        },
      },
      closings: {
        positive: '她目送你离开，脸上带着淡淡的、温柔的笑容。',
        neutral: '她轻轻说了声"老师再见"，就又低下头去看书了。',
        negative: '她低着头，肩膀微微颤抖，你走了很远都没敢抬头。',
      },
    },

    // 6. 赵一鸣 - 努力型、内向、自卑
    6: {
      openings: [
        {
          condition: 'low_trust',
          text: '赵一鸣正埋头做题，看到你走过来，立刻站了起来，紧张得手足无措。',
          studentLine: '老、老师好！您、您找我？',
          tone: '紧张',
        },
        {
          condition: 'mid_trust',
          text: '赵一鸣看到你，停下了笔，有点局促地笑了笑。',
          studentLine: '老师好……您有什么事吗？',
          tone: '拘谨',
        },
        {
          condition: 'high_trust',
          text: '看到你走过来，赵一鸣露出了一个腼腆但真诚的笑容，主动搬了把椅子过来。',
          studentLine: '老师，您坐！正好我有道题想问问您……可以吗？',
          tone: '信赖',
        },
      ],
      topics: {
        study: {
          playerLine: '最近学习怎么样？有没有什么困难？',
          responses: [
            {
              studentLine: '还、还好！我会继续努力的！',
              reaction: '他的回答很公式化，你感觉他只是在说"正确的话"，而不是真心话。',
              effect: { trust: 1, mental: 0, grades: 0 },
            },
            {
              studentLine: '……我已经很努力了，但成绩还是上不去。是不是我真的很笨？',
              reaction: '他的声音越来越小，头也越埋越低。你能感受到他深深的自我怀疑。',
              effect: { trust: 5, mental: -3, grades: 1 },
            },
            {
              studentLine: '老师，我每天学到凌晨两点，可是……可是还是赶不上别人。我是不是不适合读书？',
              reaction: '他的眼眶红了，声音带着哽咽。你突然意识到，这个孩子承受着多大的压力。',
              effect: { trust: 10, mental: -5, grades: 1 },
            },
          ],
        },
        encourage: {
          playerLine: '努力本身就是一种天赋，你已经很棒了。',
          responses: [
            {
              studentLine: '谢、谢谢老师……',
              reaction: '他的脸红了，头埋得更低了，但你能感觉到他的开心。',
              effect: { trust: 4, mental: 5, grades: 1 },
            },
            {
              studentLine: '真的吗？可是……我还是比不上那些聪明的同学。',
              reaction: '他抬起头看了你一眼，又很快低下头去。你能看出他的不自信。',
              effect: { trust: 7, mental: 6, grades: 2 },
            },
            {
              studentLine: '……谢谢老师。长这么大，您是第一个说我有天赋的人。',
              reaction: '他的眼泪突然就掉了下来，一边擦一边道歉，"对不起老师，我不是故意的……"',
              effect: { trust: 15, mental: 12, grades: 3 },
            },
          ],
        },
        criticize: {
          playerLine: '你的学习方法可能有问题，不能光靠死记硬背。',
          responses: [
            {
              studentLine: '对、对不起老师……我会改的。',
              reaction: '他的脸瞬间白了，紧张得手指都在抖。',
              effect: { trust: -4, mental: -6, grades: 1 },
            },
            {
              studentLine: '我知道了……可是我不知道该怎么改。',
              reaction: '他的声音里带着哭腔，眼神里满是无助。',
              effect: { trust: -5, mental: -8, grades: 1 },
            },
            {
              studentLine: '……对不起，让您失望了。',
              reaction: '他的头埋得很低，肩膀微微颤抖。你突然很后悔说这些话——他已经够努力了。',
              effect: { trust: -8, mental: -12, grades: 0 },
            },
          ],
        },
        life: {
          playerLine: '平时除了学习，有什么喜欢做的事吗？',
          responses: [
            {
              studentLine: '没、没有……我大部分时间都在学习。',
              reaction: '他有点不好意思地挠了挠头，似乎觉得"不学习"是一件错事。',
              effect: { trust: 2, mental: 2, grades: 0 },
            },
            {
              studentLine: '其实……我挺喜欢跑步的。心情不好的时候，去操场跑几圈就好了。',
              reaction: '他露出了一个腼腆的笑容，这是你第一次看到他说起某件事时眼睛发亮的样子。',
              effect: { trust: 8, mental: 6, grades: 0 },
            },
            {
              studentLine: '老师，我跟您说个事……我家是农村的，我爸妈供我读书不容易。我怕我考不好，对不起他们。',
              reaction: '他的声音很低，带着浓重的鼻音。这是他第一次跟人说起这些。',
              effect: { trust: 16, mental: 8, grades: 0 },
            },
          ],
        },
        subjectAdvice: {
          playerLine: '你的__SUBJECT__单词记不住，我教你一个方法试试？',
          responses: [
            {
              studentLine: '好、好的老师！我一定认真学！',
              reaction: '他立刻拿出笔记本，坐得笔直，一副要把你说的每一个字都记下来的架势。',
              effect: { trust: 3, mental: 2, grades: 4 },
            },
            {
              studentLine: '原来是这样……我之前都是死记硬背，难怪记不住。',
              reaction: '他的眼睛亮了起来，像是打开了新世界的大门。',
              effect: { trust: 7, mental: 5, grades: 7 },
            },
            {
              studentLine: '老师，谢谢您……原来不是我笨，是方法不对。我、我真的太开心了。',
              reaction: '他的眼眶又红了，但这次是因为高兴。你第一次在他脸上看到"我能行"的表情。',
              effect: { trust: 14, mental: 10, grades: 10 },
            },
          ],
        },
      },
      closings: {
        positive: '他一直目送你离开，脸上带着感激的笑容。',
        neutral: '他说了声"老师再见"，就又低下头去做题了。',
        negative: '他低着头，手指紧紧攥着衣角，半天说不出一句话。',
      },
    },

    // 7. 黄诗琪 - 富家女、娇气、八卦
    7: {
      openings: [
        {
          condition: 'low_trust',
          text: '黄诗琪正在补妆，看到你走过来，慢悠悠地把镜子收了起来，翻了个白眼。',
          studentLine: '老师~ 又怎么了呀？我可没犯什么事哦。',
          tone: '敷衍',
        },
        {
          condition: 'mid_trust',
          text: '黄诗琪看到你，眼睛亮了一下，赶紧把手里的小镜子塞进了桌洞。',
          studentLine: '老师老师！您找我？是不是有什么八卦？',
          tone: '好奇',
        },
        {
          condition: 'high_trust',
          text: '看到你走过来，黄诗琪立刻招手让你过去，脸上是藏不住的兴奋。',
          studentLine: '老师您来得正好！我有超级大八卦要跟您说！',
          tone: '兴奋',
        },
      ],
      topics: {
        study: {
          playerLine: '最近学习怎么样？马上要高三了，可得上点心啊。',
          responses: [
            {
              studentLine: '哎呀老师~ 学习什么的无所谓啦，反正我家里已经安排好出国了。',
              reaction: '她满不在乎地摆了摆手，一副"学习跟我没关系"的样子。',
              effect: { trust: 0, mental: 0, grades: 0 },
            },
            {
              studentLine: '其实……我不是很想出国。但我爸妈都已经安排好了，我也没办法。',
              reaction: '她的语气突然低落了下来，拨弄着自己的指甲。',
              effect: { trust: 5, mental: -2, grades: 1 },
            },
            {
              studentLine: '老师，您说……如果我高考考得好，是不是就可以不用出国了？',
              reaction: '她的眼神里带着一丝期待，又带着一丝不确定。你第一次看到她认真的样子。',
              effect: { trust: 10, mental: 2, grades: 3 },
            },
          ],
        },
        encourage: {
          playerLine: '你其实很聪明，要是把心思放在学习上，一定没问题的。',
          responses: [
            {
              studentLine: '哎呀老师~ 您别夸我了，我会骄傲的~',
              reaction: '她嘴上说着谦虚的话，但表情明显很得意。',
              effect: { trust: 3, mental: 3, grades: 1 },
            },
            {
              studentLine: '……真的吗？我爸妈总说我除了花钱什么都不会。',
              reaction: '她的笑容淡了一些，眼神里闪过一丝受伤。',
              effect: { trust: 7, mental: 5, grades: 2 },
            },
            {
              studentLine: '老师您是第一个说我聪明的人……我以为所有人都觉得我就是个娇生惯养的大小姐。',
              reaction: '她的眼眶有点红，但很快又笑了起来，"哎呀不说这个了！老师我们聊点别的嘛~"',
              effect: { trust: 12, mental: 8, grades: 4 },
            },
          ],
        },
        criticize: {
          playerLine: '你看看你，整天打扮得花枝招展的，心思都不在学习上。',
          responses: [
            {
              studentLine: '老师您怎么这么说话呀~ 打扮怎么了，又不影响别人。',
              reaction: '她翻了个白眼，明显不服气。',
              effect: { trust: -4, mental: -2, grades: 1 },
            },
            {
              studentLine: '……知道了，我以后注意。',
              reaction: '她的脸色沉了下来，语气也冷了不少。你感觉她被伤到了。',
              effect: { trust: -6, mental: -5, grades: 1 },
            },
            {
              studentLine: '你以为我想这样吗？……算了，跟你说也没用。',
              reaction: '她的声音突然变得很冷，转过头去不再看你。你感觉自己说错话了。',
              effect: { trust: -10, mental: -8, grades: 0 },
            },
          ],
        },
        life: {
          playerLine: '你平时都喜欢做什么呀？',
          responses: [
            {
              studentLine: '逛街呀~ 做美甲呀~ 看剧呀~ 女孩子不都喜欢这些嘛。',
              reaction: '她掰着手指头数，一副理所当然的样子。',
              effect: { trust: 3, mental: 3, grades: 0 },
            },
            {
              studentLine: '其实我挺喜欢画画的……不过我妈说学艺术没前途，不让我学。',
              reaction: '她的语气有点失落，低头看着自己涂得很漂亮的指甲。',
              effect: { trust: 8, mental: 4, grades: 0 },
            },
            {
              studentLine: '老师我跟您说个秘密……我爸妈其实早就离婚了，他们只是在我面前演戏而已。',
              reaction: '她的声音很轻，眼睛看着窗外，像是在说别人的故事。你能感觉到她笑容背后的孤独。',
              effect: { trust: 16, mental: 6, grades: 0 },
            },
          ],
        },
        subjectAdvice: {
          playerLine: '你的__SUBJECT__其实底子不错，要不要再努努力？',
          responses: [
            {
              studentLine: '英语？我英语本来就不错啊~ 毕竟以后要出国的嘛。',
              reaction: '她得意地扬了扬下巴，对自己的英语还挺自信的。',
              effect: { trust: 1, mental: 1, grades: 2 },
            },
            {
              studentLine: '老师您是说……我可以靠英语考个好大学？不用出国？',
              reaction: '她的眼睛亮了起来，像是突然找到了方向。',
              effect: { trust: 7, mental: 4, grades: 5 },
            },
            {
              studentLine: '行！那我就好好学英语！老师您可得帮我！我要考给我爸妈看看！',
              reaction: '她的表情前所未有的认真，你第一次看到她眼里有了"目标"这种东西。',
              effect: { trust: 14, mental: 8, grades: 8 },
            },
          ],
        },
      },
      closings: {
        positive: '她冲你眨了眨眼，笑着说"老师下次再聊哦~"',
        neutral: '她挥了挥手，就又转过头去跟同桌聊天了。',
        negative: '她冷哼一声，转过头去，明显不想再理你。',
      },
    },

    // 8. 王博文 - 老实人、中等生、透明人
    8: {
      openings: [
        {
          condition: 'low_trust',
          text: '王博文正在看书，看到你走过来，愣了一下，似乎没想到你会找他。',
          studentLine: '啊……老师好。您找我？',
          tone: '惊讶',
        },
        {
          condition: 'mid_trust',
          text: '王博文看到你，露出一个温和的笑容，放下了手里的书。',
          studentLine: '老师好，您坐。',
          tone: '温和',
        },
        {
          condition: 'high_trust',
          text: '看到你走过来，王博文的脸上露出了开心的笑容，连忙给你搬椅子。',
          studentLine: '老师！您来了！快坐快坐！',
          tone: '开心',
        },
      ],
      topics: {
        study: {
          playerLine: '最近学习怎么样？有什么需要帮助的吗？',
          responses: [
            {
              studentLine: '啊……还好吧，就那样。没什么问题。',
              reaction: '他的回答很普通，普通到你几乎记不住。这就是他——班级里最没有存在感的人。',
              effect: { trust: 1, mental: 1, grades: 0 },
            },
            {
              studentLine: '还行……就是感觉有点迷茫，不知道自己将来想做什么。',
              reaction: '他挠了挠头，笑得有些不好意思。你意识到，他其实也有自己的烦恼，只是没人问过他。',
              effect: { trust: 5, mental: 2, grades: 1 },
            },
            {
              studentLine: '老师，您说……像我这样没什么特长的人，将来能做什么呢？',
              reaction: '他的眼神里带着迷茫和不安。这是他第一次对别人说出心里的困惑。',
              effect: { trust: 10, mental: 0, grades: 1 },
            },
          ],
        },
        encourage: {
          playerLine: '你很踏实，这是很宝贵的品质。不要小看自己。',
          responses: [
            {
              studentLine: '谢谢老师……踏实有什么用啊，又不能当饭吃。',
              reaction: '他苦笑了一下，语气里带着自我否定。',
              effect: { trust: 3, mental: 3, grades: 1 },
            },
            {
              studentLine: '真的吗？可是……我什么都做不好，也什么都不会。',
              reaction: '他的语气里带着不自信，但你能感觉到，他其实很想被肯定。',
              effect: { trust: 7, mental: 5, grades: 2 },
            },
            {
              studentLine: '……谢谢老师。长这么大，还是第一次有人这么说我。',
              reaction: '他的眼眶红了，低下头去。你能感觉到，这个孩子太需要被看见了。',
              effect: { trust: 14, mental: 10, grades: 2 },
            },
          ],
        },
        criticize: {
          playerLine: '你最近有点松懈啊，这样下去可不行。',
          responses: [
            {
              studentLine: '啊……对不起老师，我会注意的。',
              reaction: '他立刻低下头，态度很诚恳。但你感觉他并没有真正听进去——他只是习惯了听话。',
              effect: { trust: -2, mental: -3, grades: 2 },
            },
            {
              studentLine: '我知道了……可是我不知道该往哪个方向努力。',
              reaction: '他的语气里带着迷茫。你意识到，他不是不努力，是不知道为什么努力。',
              effect: { trust: -3, mental: -5, grades: 1 },
            },
            {
              studentLine: '对不起……让您失望了。反正我也一直都是这样，没什么存在感。',
              reaction: '他的声音很低，带着深深的自我否定。你突然很后悔——他已经够自卑了。',
              effect: { trust: -7, mental: -10, grades: 1 },
            },
          ],
        },
        life: {
          playerLine: '平时有什么兴趣爱好吗？',
          responses: [
            {
              studentLine: '没什么特别的……就是看看书，听听歌。',
              reaction: '他的回答很普通，像他这个人一样，没有什么特点。',
              effect: { trust: 2, mental: 2, grades: 0 },
            },
            {
              studentLine: '其实……我挺喜欢班长的。不过您别告诉别人！',
              reaction: '他的脸一下子红了，紧张地看着你。你没想到，他居然也有这样的小心思。',
              effect: { trust: 10, mental: 5, grades: 0 },
            },
            {
              studentLine: '老师，我跟您说个事……我想考军校。但我不敢跟我爸妈说，他们肯定不同意。',
              reaction: '他的眼神里难得地有了光。你第一次看到，这个"透明人"居然也有这么坚定的一面。',
              effect: { trust: 16, mental: 8, grades: 3 },
            },
          ],
        },
        subjectAdvice: {
          playerLine: '你的各科都比较平均，__SUBJECT__这科我们来看看怎么提分最快？',
          responses: [
            {
              studentLine: '好的老师，您说怎么学我就怎么学。',
              reaction: '他乖乖地点头，一如既往地听话。',
              effect: { trust: 2, mental: 1, grades: 3 },
            },
            {
              studentLine: '老师，您觉得我……真的能考上本科吗？',
              reaction: '他的眼神里带着不确定，但也带着一丝期待。',
              effect: { trust: 6, mental: 4, grades: 5 },
            },
            {
              studentLine: '谢谢老师……我第一次觉得，也许我也能做到。',
              reaction: '他的眼睛亮了起来，脸上是你从未见过的、充满希望的表情。',
              effect: { trust: 12, mental: 8, grades: 7 },
            },
          ],
        },
      },
      closings: {
        positive: '他看着你离开的背影，脸上带着感激的笑容。',
        neutral: '他说了声"老师再见"，就又低下头去看书了。',
        negative: '他低着头，说了声"我知道了"，声音小得几乎听不见。',
      },
    },

    // 9. 刘诗雨 - 乖乖女、爱哭、依赖心强
    9: {
      openings: [
        {
          condition: 'low_trust',
          text: '刘诗雨正在做作业，看到你走过来，立刻坐直了身体，眼睛亮晶晶地看着你。',
          studentLine: '老师好！您找我吗？',
          tone: '乖巧',
        },
        {
          condition: 'mid_trust',
          text: '刘诗雨看到你，立刻露出了开心的笑容，像是看到了亲人一样。',
          studentLine: '老师！您来了！',
          tone: '开心',
        },
        {
          condition: 'high_trust',
          text: '一看到你，刘诗雨的眼眶就红了，跑过来拉住你的手。',
          studentLine: '老师……您可来了，我正想找您呢。',
          tone: '依赖',
        },
      ],
      topics: {
        study: {
          playerLine: '最近学习怎么样？还适应吗？',
          responses: [
            {
              studentLine: '嗯！还好的老师！我有在认真学！',
              reaction: '她用力点头，一副很努力的样子。但你注意到她的眼睛有点红。',
              effect: { trust: 2, mental: 1, grades: 1 },
            },
            {
              studentLine: '还行……就是有时候会想家，学不进去。',
              reaction: '她的声音低了下去，手指绞着衣角。',
              effect: { trust: 5, mental: -1, grades: 0 },
            },
            {
              studentLine: '老师……我晚上经常睡不着，一闭眼就想我妈。白天上课就犯困，怎么办啊？',
              reaction: '她说着说着，眼泪就掉了下来。你连忙安慰她。',
              effect: { trust: 10, mental: -4, grades: 0 },
            },
          ],
        },
        encourage: {
          playerLine: '你已经很勇敢了，再坚持一下，好不好？',
          responses: [
            {
              studentLine: '嗯！谢谢老师！我会加油的！',
              reaction: '她用力点头，脸上露出了笑容，虽然眼眶还是红的。',
              effect: { trust: 5, mental: 6, grades: 1 },
            },
            {
              studentLine: '真的吗……我觉得我好没用啊，别人都能适应，就我不行。',
              reaction: '她的眼泪又掉了下来，一边哭一边说自己没用。',
              effect: { trust: 8, mental: 4, grades: 0 },
            },
            {
              studentLine: '老师……您能抱抱我吗？就一下下。',
              reaction: '她红着眼睛看着你，像一只受伤的小动物。你心一软，轻轻抱了抱她。她在你怀里哭得更凶了。',
              effect: { trust: 16, mental: 12, grades: 0 },
            },
          ],
        },
        criticize: {
          playerLine: '你最近作业错误率有点高，是不是没认真做？',
          responses: [
            {
              studentLine: '对、对不起老师！我下次一定认真做！',
              reaction: '她的眼泪一下子就涌了上来，吓得你赶紧说"没事没事"。',
              effect: { trust: -3, mental: -6, grades: 1 },
            },
            {
              studentLine: '呜……对不起……我晚上睡不着，白天就……呜……',
              reaction: '她一边哭一边解释，话都说不清楚了。你有点哭笑不得。',
              effect: { trust: -4, mental: -8, grades: 0 },
            },
            {
              studentLine: '对、对不起……我是不是很没用……',
              reaction: '她哭得更凶了，肩膀一抽一抽的。你后悔极了——早知道她这么爱哭，就不说了。',
              effect: { trust: -6, mental: -12, grades: 0 },
            },
          ],
        },
        life: {
          playerLine: '宿舍住得还习惯吗？和室友相处得怎么样？',
          responses: [
            {
              studentLine: '嗯！室友们都很好！就是……我还是有点想家。',
              reaction: '她的声音越来越小，头也低了下去。',
              effect: { trust: 4, mental: 2, grades: 0 },
            },
            {
              studentLine: '老师我跟您说……我在宿舍偷偷养了一只小仓鼠！您别告诉宿管阿姨好不好？',
              reaction: '她的眼睛亮了起来，紧张又兴奋地看着你。你没想到这个乖乖女居然会违反宿舍规定。',
              effect: { trust: 10, mental: 6, grades: 0 },
            },
            {
              studentLine: '老师，其实我……我有点怕我爸妈不来接我。他们说很忙，可能家长会都来不了。',
              reaction: '她说着说着又哭了，"我已经一个月没见过他们了……"',
              effect: { trust: 15, mental: 2, grades: 0 },
            },
          ],
        },
        subjectAdvice: {
          playerLine: '你的__SUBJECT__我们慢慢来，不急，好不好？',
          responses: [
            {
              studentLine: '好的老师！我一定好好学！',
              reaction: '她用力点头，拿出了笔记本，坐得笔直。',
              effect: { trust: 3, mental: 2, grades: 3 },
            },
            {
              studentLine: '老师您讲得好清楚啊！比我之前的老师讲得好多了！',
              reaction: '她的眼睛亮晶晶的，一脸崇拜地看着你。你被她看得有点不好意思。',
              effect: { trust: 8, mental: 5, grades: 6 },
            },
            {
              studentLine: '老师，您真好……要是您是我姐姐就好了。',
              reaction: '她的脸红红的，小声说道。你心里一暖——这个孩子，是真的把你当成依靠了。',
              effect: { trust: 15, mental: 8, grades: 8 },
            },
          ],
        },
      },
      closings: {
        positive: '她依依不舍地跟你挥手，说"老师您要常来看我哦"。',
        neutral: '她乖乖地说了声"老师再见"，就又低下头去做题了。',
        negative: '她低着头哭，肩膀一抽一抽的，半天说不出话。',
      },
    },

    // 10. 张昊天 - 叛逆、打架、讲义气
    10: {
      openings: [
        {
          condition: 'low_trust',
          text: '张昊天正趴在桌上睡觉，你敲了敲桌子，他抬起头，眼神里带着明显的不耐烦和敌意。',
          studentLine: '干嘛？又要训我？',
          tone: '抵触',
        },
        {
          condition: 'mid_trust',
          text: '张昊天看到你走过来，挑了挑眉，虽然还是一副吊儿郎当的样子，但没那么抵触了。',
          studentLine: '哟，老师。今天又想教育我什么？',
          tone: '调侃',
        },
        {
          condition: 'high_trust',
          text: '看到你走过来，张昊天居然坐直了身体，还挠了挠头，有点不好意思的样子。',
          studentLine: '老、老师……您找我？',
          tone: '少见地拘谨',
        },
      ],
      topics: {
        study: {
          playerLine: '最近学习怎么样？',
          responses: [
            {
              studentLine: '就那样。学不学都一样，反正我也不是读书的料。',
              reaction: '他嗤笑了一声，语气里满是无所谓。但你看得出来，这只是他的保护色。',
              effect: { trust: 0, mental: 0, grades: 0 },
            },
            {
              studentLine: '还行吧……偶尔听两句。反正听了也听不懂。',
              reaction: '他的语气有点自嘲。你意识到，他不是不想学，是基础太差，跟不上了。',
              effect: { trust: 3, mental: 1, grades: 1 },
            },
            {
              studentLine: '……其实我也想学好。但我基础太差了，不知道从哪开始。',
              reaction: '他的声音很低，头转向窗外，不让你看到他的表情。你知道，这是他难得的示弱。',
              effect: { trust: 8, mental: 0, grades: 2 },
            },
          ],
        },
        encourage: {
          playerLine: '你其实人不坏，只是没用对地方。',
          responses: [
            {
              studentLine: '得了吧老师，别来这套。我什么样我自己知道。',
              reaction: '他翻了个白眼，但你注意到他的耳朵尖红了一下。',
              effect: { trust: 2, mental: 3, grades: 0 },
            },
            {
              studentLine: '……您真这么觉得？',
              reaction: '他转过头来看着你，眼神里带着一丝不确定。这是他第一次认真看你。',
              effect: { trust: 6, mental: 5, grades: 1 },
            },
            {
              studentLine: '……行吧。那我就试试，给您个面子。',
              reaction: '他别过脸，声音有点不自然。你差点笑出来——还挺别扭。',
              effect: { trust: 12, mental: 8, grades: 3 },
            },
          ],
        },
        criticize: {
          playerLine: '你最近又跟人打架了？这样下去是要被开除的。',
          responses: [
            {
              studentLine: '是他们先嘴贱的。打了就打了，随便你怎么处分。',
              reaction: '他梗着脖子，一副"我没错"的样子。你能感觉到他的倔强。',
              effect: { trust: -5, mental: -3, grades: 0 },
            },
            {
              studentLine: '他们说我们班的坏话，我忍不了。',
              reaction: '他的语气很硬，但你听出来了——他是为了班级。这个你以为最不爱班级的人，反而最护着班级。',
              effect: { trust: -2, mental: -2, grades: 0 },
            },
            {
              studentLine: '……你以为我想这样吗？我不还手，他们只会变本加厉。',
              reaction: '他的声音突然沉了下去，眼神里闪过一丝你看不懂的情绪。然后他就闭上嘴，什么也不肯说了。',
              effect: { trust: -6, mental: -6, grades: 0 },
            },
          ],
        },
        life: {
          playerLine: '平时放学了都做什么？',
          responses: [
            {
              studentLine: '没什么，瞎晃悠。',
              reaction: '他的回答很简短，明显不想多谈自己的生活。',
              effect: { trust: 2, mental: 1, grades: 0 },
            },
            {
              studentLine: '……喂猫。学校后面巷子里有几只流浪猫，我常去喂。',
              reaction: '他的声音很小，有点不好意思。你没想到这个"问题学生"居然还有这么温柔的一面。',
              effect: { trust: 10, mental: 5, grades: 0 },
            },
            {
              studentLine: '老师，我跟您说个事……您别告诉别人。我爸……他经常打我。',
              reaction:
                '他的声音很低，头埋得很深。你看到他的手背上有一道旧伤疤。你突然明白了他为什么总是像只刺猬一样。',
              effect: { trust: 18, mental: 2, grades: 0 },
            },
          ],
        },
        subjectAdvice: {
          playerLine: '你的__SUBJECT__其实有底子，要不要从基础开始补？',
          responses: [
            {
              studentLine: '算了吧老师，我不是读书的料。',
              reaction: '他摆了摆手，一副兴趣缺缺的样子。',
              effect: { trust: 0, mental: 0, grades: 1 },
            },
            {
              studentLine: '……真的能补上来吗？我基础很差的。',
              reaction: '他的语气里带着一丝不确定，但你能听出来，他动心了。',
              effect: { trust: 6, mental: 2, grades: 4 },
            },
            {
              studentLine: '行。那我就试试。要是我学不会，您可别笑我。',
              reaction: '他别过脸，声音有点别扭。但你知道，他是认真的。',
              effect: { trust: 14, mental: 6, grades: 8 },
            },
          ],
        },
      },
      closings: {
        positive: '他看着你离开的背影，嘴角微微上扬了一下——如果没看错的话，那是一个笑容。',
        neutral: '他挥了挥手，就又转过头去看窗外了。',
        negative: '他冷哼一声，趴在桌上，摆明了不想再理你。',
      },
    },

    // 11. 何梦瑶 - 转学生、神秘、独来独往
    11: {
      openings: [
        {
          condition: 'low_trust',
          text: '何梦瑶正看着窗外发呆，听到你的声音，才慢慢转过头来。她的眼神很平静，平静得让人看不透。',
          studentLine: '……老师，有事吗？',
          tone: '疏离',
        },
        {
          condition: 'mid_trust',
          text: '何梦瑶看到你，点了点头，算是打招呼。她话不多，但你能感觉到她没有之前那么排斥了。',
          studentLine: '老师好。',
          tone: '平静',
        },
        {
          condition: 'high_trust',
          text: '看到你走过来，何梦瑶的眼神里闪过一丝光亮，她主动朝你挪了挪位置，给你腾出地方。',
          studentLine: '老师，您来了。坐吧。',
          tone: '柔和',
        },
      ],
      topics: {
        study: {
          playerLine: '最近学习还适应吗？转学到新环境，肯定有很多不习惯吧？',
          responses: [
            {
              studentLine: '还好。没什么不习惯的。',
              reaction: '她的回答很简短，带着明显的距离感。你感觉她把自己封闭在一个壳里。',
              effect: { trust: 1, mental: 0, grades: 0 },
            },
            {
              studentLine: '……还行。就是进度跟之前的学校不太一样，有点跟不上。',
              reaction: '她的声音很轻，眼神飘向窗外。你能感觉到她在努力适应，但很吃力。',
              effect: { trust: 4, mental: -1, grades: 1 },
            },
            {
              studentLine: '……老师，您会不会觉得，我是个很奇怪的人？',
              reaction: '她突然转过头来看着你，眼神里带着一丝脆弱。这是她第一次主动对你敞开心扉。',
              effect: { trust: 9, mental: -2, grades: 1 },
            },
          ],
        },
        encourage: {
          playerLine: '你已经很努力了，慢慢来，不用急。',
          responses: [
            {
              studentLine: '……谢谢。',
              reaction: '她点了点头，表情没什么变化。但你注意到她的手指微微动了一下。',
              effect: { trust: 3, mental: 3, grades: 0 },
            },
            {
              studentLine: '……真的可以慢慢来吗？',
              reaction: '她的眼神里带着一丝不确定，像是在确认什么。',
              effect: { trust: 7, mental: 5, grades: 1 },
            },
            {
              studentLine: '……谢谢老师。很久没有人跟我说过这样的话了。',
              reaction: '她的眼眶微微泛红，但很快被她压了下去。她低下头，声音很轻，"真的……谢谢。"',
              effect: { trust: 14, mental: 8, grades: 1 },
            },
          ],
        },
        criticize: {
          playerLine: '你最近上课经常走神，这样可不行。',
          responses: [
            {
              studentLine: '……对不起。我会注意的。',
              reaction: '她低下头，声音很轻，没有任何辩解。但你感觉她并没有真正听进去。',
              effect: { trust: -4, mental: -4, grades: 1 },
            },
            {
              studentLine: '……我知道了。',
              reaction: '她的脸色变得更苍白了，手指紧紧攥着衣角。你感觉她似乎在害怕什么。',
              effect: { trust: -6, mental: -7, grades: 0 },
            },
            {
              studentLine: '……',
              reaction: '她突然沉默了，然后站起身，说了声"对不起"就跑出了教室。你愣在原地，不知道发生了什么。',
              effect: { trust: -10, mental: -10, grades: 0 },
            },
          ],
        },
        life: {
          playerLine: '新学校的生活还习惯吗？有没有交到朋友？',
          responses: [
            {
              studentLine: '还好。我一个人也挺好的。',
              reaction: '她的语气很平静，但你听出了一丝孤独。',
              effect: { trust: 3, mental: 1, grades: 0 },
            },
            {
              studentLine: '……我不太擅长和人打交道。以前的学校……也没什么朋友。',
              reaction: '她的声音很低，眼神里闪过一丝痛苦。你感觉她有什么难言之隐。',
              effect: { trust: 8, mental: 2, grades: 0 },
            },
            {
              studentLine: '老师……我转学，是因为之前的学校……有人欺负我。',
              reaction: '她的声音在发抖，眼泪终于掉了下来。"我以为换个学校就好了……可是我还是……还是很害怕。"',
              effect: { trust: 18, mental: -3, grades: 0 },
            },
          ],
        },
        subjectAdvice: {
          playerLine: '你的__SUBJECT__很好，要不要考虑参加学科竞赛？',
          responses: [
            {
              studentLine: '……不用了，我没兴趣。',
              reaction: '她摇了摇头，语气很平淡。你感觉她对什么都提不起兴趣。',
              effect: { trust: 0, mental: 0, grades: 1 },
            },
            {
              studentLine: '……真的可以吗？我英语……真的好吗？',
              reaction: '她的眼睛里闪过一丝光亮，但很快又黯淡了下去。',
              effect: { trust: 5, mental: 3, grades: 4 },
            },
            {
              studentLine: '……好。我试试。谢谢您，老师。',
              reaction: '她的嘴角微微上扬了一下——那是你第一次看到她笑。虽然很淡，但真的很美。',
              effect: { trust: 12, mental: 7, grades: 7 },
            },
          ],
        },
      },
      closings: {
        positive: '她目送你离开，嘴角带着一抹极淡的、温柔的笑意。',
        neutral: '她点了点头，就又转过头去看窗外了。',
        negative: '她低下头，沉默着，直到你离开都没有再说一句话。',
      },
    },

    // 12. 孙浩宇 - 开心果、话痨、小聪明
    12: {
      openings: [
        {
          condition: 'low_trust',
          text: '孙浩宇正在跟前后桌讲笑话，看到你走过来，立刻坐直了身体，假装在看书。',
          studentLine: '啊！老师好！我在学习呢！真的！',
          tone: '心虚',
        },
        {
          condition: 'mid_trust',
          text: '孙浩宇看到你，眼睛一亮，立刻招手让你过去。',
          studentLine: '老师老师！快过来！我跟您说个特别好笑的事！',
          tone: '兴奋',
        },
        {
          condition: 'high_trust',
          text: '看到你走过来，孙浩宇立刻凑了过来，脸上是藏不住的笑容。',
          studentLine: '老师您来了！正好我有个笑话要讲给您听！保证您笑到肚子疼！',
          tone: '亲昵',
        },
      ],
      topics: {
        study: {
          playerLine: '最近学习怎么样？别整天想着玩。',
          responses: [
            {
              studentLine: '哎呀老师~ 学习哪有快乐重要嘛~ 人生苦短，及时行乐！',
              reaction: '他嬉皮笑脸的，一副油盐不进的样子。',
              effect: { trust: 0, mental: 0, grades: 0 },
            },
            {
              studentLine: '害，我这成绩，不上不下的，再努力也没用。不如开开心心的。',
              reaction: '他嘴上说得轻松，但你注意到他的眼神暗了一下。',
              effect: { trust: 4, mental: 1, grades: 1 },
            },
            {
              studentLine: '其实……我也想学好的。但我就是坐不住，学一会儿就想玩。',
              reaction: '他难得地收起了笑容，挠了挠头，有点不好意思。',
              effect: { trust: 8, mental: 2, grades: 2 },
            },
          ],
        },
        encourage: {
          playerLine: '你其实很聪明，要是把小聪明用在学习上，肯定没问题。',
          responses: [
            {
              studentLine: '嘿嘿，老师您也觉得我聪明啊？我妈总说我是歪聪明。',
              reaction: '他得意地笑了，虽然嘴上谦虚，但表情明显很受用。',
              effect: { trust: 3, mental: 4, grades: 1 },
            },
            {
              studentLine: '……真的吗？可是我成绩一直都那样，我都怀疑我是不是真的笨。',
              reaction: '他的笑容淡了一些，难得地露出了认真的表情。',
              effect: { trust: 7, mental: 5, grades: 2 },
            },
            {
              studentLine: '老师，您是第一个说我聪明不是"歪聪明"的人……',
              reaction: '他挠了挠头，笑得有点不好意思。你第一次看到他不耍宝的样子。',
              effect: { trust: 12, mental: 8, grades: 4 },
            },
          ],
        },
        criticize: {
          playerLine: '你上课能不能安静点？整天影响其他同学学习。',
          responses: [
            {
              studentLine: '哎呀老师我错了！下次一定注意！保证不说话了！',
              reaction: '他立刻认错，态度诚恳。但你知道，他下次还敢。',
              effect: { trust: -2, mental: -2, grades: 1 },
            },
            {
              studentLine: '……知道了。',
              reaction: '他的笑容消失了，低下头，手指抠着桌角。你突然觉得自己是不是说重了。',
              effect: { trust: -5, mental: -6, grades: 1 },
            },
            {
              studentLine: '我不说话，谁还会注意到我啊……',
              reaction: '他的声音很小，小到你几乎听不见。你突然明白了——他搞笑，只是想被看见而已。',
              effect: { trust: -7, mental: -8, grades: 0 },
            },
          ],
        },
        life: {
          playerLine: '你平时都在哪儿找的那么多笑话啊？',
          responses: [
            {
              studentLine: '嘿嘿，天赋！我天生就幽默！',
              reaction: '他得意地扬了扬下巴，一副"我厉害吧"的表情。',
              effect: { trust: 3, mental: 4, grades: 0 },
            },
            {
              studentLine: '其实……我小时候特别胖，大家都嘲笑我。后来我发现，只要我先讲笑话，他们就不会笑我了。',
              reaction: '他的笑容有点苦涩，挠了挠头。你没想到这个开心果背后还有这样的故事。',
              effect: { trust: 10, mental: 2, grades: 0 },
            },
            {
              studentLine: '老师，我跟您说个秘密……我其实特别怕被忽略。所以我才整天搞笑，这样大家就会注意到我了。',
              reaction:
                '他的声音很低，没有了平时的嬉皮笑脸。你看着他，心里有点难受——这个总是逗别人笑的孩子，自己其实并不快乐。',
              effect: { trust: 16, mental: 4, grades: 0 },
            },
          ],
        },
        subjectAdvice: {
          playerLine: '你的__SUBJECT__其实很好，要不要试试往这个方向多发展？',
          responses: [
            {
              studentLine: '语文？我语文好吗？我以为我只是会耍嘴皮子呢。',
              reaction: '他挠了挠头，一脸惊讶的样子。',
              effect: { trust: 3, mental: 2, grades: 3 },
            },
            {
              studentLine: '真的假的？我语文真的好？那我以后是不是可以去说相声？',
              reaction: '他又开始贫了，但你能看出来，他其实挺开心的。',
              effect: { trust: 7, mental: 5, grades: 5 },
            },
            {
              studentLine: '老师，谢谢您……第一次有人觉得我"好"，不是因为我搞笑。',
              reaction: '他的表情难得地认真，眼睛里闪着光。你知道，他找到了一点方向感。',
              effect: { trust: 14, mental: 8, grades: 8 },
            },
          ],
        },
      },
      closings: {
        positive: '他冲你做了个鬼脸，笑着说"老师慢走~"。',
        neutral: '他挥了挥手，就又转过头去跟同桌聊天了。',
        negative: '他低着头，没了平时的嬉皮笑脸，安安静静的，反而让人不习惯。',
      },
    },
  },

  // 根据学生当前状态选择开场
  getOpening(studentId, trust, mental) {
    const studentData = this.students[studentId];
    if (!studentData) return null;

    let condition = 'low_trust';
    if (trust >= 60) condition = 'high_trust';
    else if (trust >= 30) condition = 'mid_trust';

    // 找到对应条件的开场
    const matching = studentData.openings.filter((o) => o.condition === condition);
    if (matching.length === 0) return studentData.openings[0];

    // 随机选一个
    return matching[Math.floor(Math.random() * matching.length)];
  },

  // 获取话题回应 (v3: 支持路径话题 + 演进深度 + 选项)
  getResponse(studentId, topicId, trust, options) {
    const studentData = this.students[studentId];
    if (!studentData) return null;

    const extraOpts = options || {};
    const devPath = extraOpts.developmentPath || { path: 'undecided', stage: 'exploring', pathTalkCount: 0 };
    const tHist = extraOpts.talkHistory || null;

    // 1. 检查路径话题
    const pathData = this.pathTopics[studentId];
    if (pathData && pathData.topics && pathData.topics[topicId]) {
      const pt = pathData.topics[topicId];
      const responses = pt.responses;
      // 使用 talkHistory 决定回应深度（演进）
      let index = 0;
      const topicRec = tHist ? tHist[topicId] : null;
      const explored = topicRec ? topicRec.timesExplored : 0;
      if (explored >= 4) index = Math.min(2, responses.length - 1);
      else if (explored >= 2) index = Math.min(1, responses.length - 1);
      else if (trust >= 60) index = Math.min(2, responses.length - 1);
      else if (trust >= 30) index = Math.min(1, responses.length - 1);
      // 小概率触发更深层
      if (index < responses.length - 1 && Math.random() < 0.15) index++;
      const chosenResp = responses[Math.min(index, responses.length - 1)];
      return {
        playerLine:
          pt.name.replace(/^聊聊|^关于|^确认|^支持|^做自己的|^如果|^怎么/g, '') +
          '——' +
          this._getPathPlayerLine(pt, studentId),
        response: chosenResp,
        options: pt.options || null,
        _responseIndex: index,
        _isPathTopic: true,
      };
    }

    // 2. 检查通用路径引导话题
    if (topicId === 'path_guide_generic' && this.pathGuideTopics['path_guide_generic']) {
      const pg = this.pathGuideTopics['path_guide_generic'];
      const responses = pg.responses;
      let index = 0;
      if (trust >= 70) index = Math.min(2, responses.length - 1);
      else if (trust >= 50) index = Math.min(1, responses.length - 1);
      return {
        playerLine: '我们来聊聊你以后想做什么吧。',
        response: responses[index],
        options: pg.options || null,
        _responseIndex: index,
        _isPathTopic: true,
      };
    }
    if (topicId === 'path_guide_deep' && this.pathGuideTopics['path_guide_deep']) {
      const pg = this.pathGuideTopics['path_guide_deep'];
      const responses = pg.responses;
      const index = Math.min(2, responses.length - 1);
      return {
        playerLine: '你有没有认真想过，以后想走什么样的路？',
        response: responses[index],
        options: pg.options || null,
        _responseIndex: index,
        _isPathTopic: true,
      };
    }

    // 3. 普通话题（原有逻辑 + 演进增强）
    const topic = studentData.topics[topicId];
    if (!topic) {
      return this._getGenericResponse(studentId, topicId, trust, options);
    }

    const responses = topic.responses;
    // v3: 使用 talkHistory 演进决定深度
    let index = 0;
    const topicRec = tHist ? tHist[topicId] : null;
    const explored = topicRec ? topicRec.timesExplored : 0;
    if (explored >= 4) index = Math.min(2, responses.length - 1);
    else if (explored >= 2) index = Math.min(1, responses.length - 1);
    else if (trust >= 60) index = Math.min(2, responses.length - 1);
    else if (trust >= 30) index = Math.min(1, responses.length - 1);
    if (index < responses.length - 1 && Math.random() < 0.2) index++;

    return {
      playerLine: topic.playerLine,
      response: responses[Math.min(index, responses.length - 1)],
      options: null,
      _responseIndex: index,
    };
  },

  // 路径话题的玩家开场白生成
  _getPathPlayerLine(pathTopic, studentId) {
    const prefixes = ['我想跟你聊聊', '我们来谈谈', '关于', '聊聊'];
    return pathTopic.name;
  },

  // ========== 每个学生专属话题的独特回应 ==========
  _specialTopicResponses: {
    // 1. 林墨白 - 学霸、沉默寡言、完美主义
    exam_anxiety: [
      {
        playerLine: '最近考试压力大不大？我看你一直在埋头做题。',
        responses: [
          {
            studentLine: '……还好。就是有时候怕考不好。',
            reaction: '她的声音很轻，手指无意识地转着笔。你看得出来，"还好"两个字背后压着不少东西。',
            effect: { trust: 3, mental: 1, grades: 1 },
          },
          {
            studentLine: '上次模考丢了十二分……都是不该丢的。',
            reaction: '她的语气平静，但你注意到她的指关节攥得发白。对自己的苛刻，已经成了习惯。',
            effect: { trust: 5, mental: -1, grades: 2 },
          },
          {
            studentLine: '老师……你说，如果高考失误了怎么办？',
            reaction: '她难得直视你的眼睛，眼神里有一种让人心疼的不安。这是她第一次主动向你寻求答案。',
            effect: { trust: 10, mental: 3, grades: 0 },
          },
        ],
      },
    ],
    math_competition: [
      {
        playerLine: '听说你数学很好，有没有考虑过参加竞赛？',
        responses: [
          {
            studentLine: '……想过，但我怕耽误正常课业。',
            reaction: '她的眼神闪了一下，显然这个话题触动了她。',
            effect: { trust: 2, mental: 1, grades: 1 },
          },
          {
            studentLine: '其实我偷偷做过竞赛题……有几道挺有意思的。',
            reaction: '她的嘴角微微上扬，这是你第一次看到她因为学习而露出纯粹的快乐。',
            effect: { trust: 6, mental: 3, grades: 3 },
          },
          {
            studentLine: '老师，如果您觉得我可以的话……我想试试。',
            reaction: '她的声音微微发颤，但眼神很坚定。你知道，这句话对她来说需要多大的勇气。',
            effect: { trust: 12, mental: 5, grades: 5 },
          },
        ],
      },
    ],
    novel: [
      {
        playerLine: '我听说你在写东西？能聊聊吗？',
        responses: [
          {
            studentLine: '……谁告诉你的？',
            reaction: '她瞬间警觉起来，下意识地把手伸进书包，似乎想藏什么。',
            effect: { trust: -1, mental: -2, grades: 0 },
          },
          {
            studentLine: '就……随便写的，不算小说。',
            reaction: '她红着脸，声音越来越小。但你看得出，那些密密麻麻的稿纸上，倾注了多少心血。',
            effect: { trust: 8, mental: 4, grades: 0 },
          },
          {
            studentLine: '老师……我写的是一个关于高中生的故事。主角也是一个很怕失败的人。',
            reaction: '她低着头，手指绞着衣角。你忽然明白——她写的不是别人，是她自己。',
            effect: { trust: 15, mental: 8, grades: 0 },
          },
        ],
      },
    ],
    // 2. 陈浩然 - 体育生、阳光、成绩吊车尾
    basketball: [
      {
        playerLine: '最近篮球队训练怎么样？',
        responses: [
          {
            studentLine: '还行！我们队今年有戏冲市赛前四！',
            reaction: '一提篮球，他整个人都活了过来，眼里全是光。',
            effect: { trust: 3, mental: 4, grades: 0 },
          },
          {
            studentLine: '教练说我进步很大，但……训练完太累了，上课老犯困。',
            reaction: '他挠了挠头，难得露出一丝为难的表情。你感觉到他在两头之间撕扯。',
            effect: { trust: 6, mental: 1, grades: 1 },
          },
          {
            studentLine: '老师，其实有时候我想……如果我不是体育生，会不会不一样？',
            reaction: '他的声音突然低了下来，没了平时的嘻嘻哈哈。你意识到，阳光外表下，也有他的迷茫。',
            effect: { trust: 12, mental: 5, grades: 0 },
          },
        ],
      },
    ],
    father_expect: [
      {
        playerLine: '你和你爸爸关系怎么样？',
        responses: [
          {
            studentLine: '还行吧……他忙，我练球，碰面不多。',
            reaction: '他说得很随意，但你隐约感觉到"碰面不多"后面有些别的意思。',
            effect: { trust: 2, mental: 0, grades: 0 },
          },
          {
            studentLine: '他希望我走体育保送……但我不想一辈子只打球。',
            reaction: '他的笑容淡了些，手指抠着桌面。这是父子之间没说出口的拉锯。',
            effect: { trust: 8, mental: 2, grades: 1 },
          },
          {
            studentLine: '老师……我爸从来没夸过我画画好。他觉得那是浪费时间。',
            reaction: '他的声音发紧，眼眶有点红。你忽然明白了那些偷偷画在练习册边角的画，对他意味着什么。',
            effect: { trust: 15, mental: 6, grades: 0 },
          },
        ],
      },
    ],
    sports_art: [
      {
        playerLine: '听说你喜欢画画？能让我看看吗？',
        responses: [
          {
            studentLine: '啊？谁说的？画得不好……',
            reaction: '他慌忙摆手，耳根发红，活像个被老师抓到小秘密的孩子。',
            effect: { trust: 2, mental: 2, grades: 0 },
          },
          {
            studentLine: '就……有时候训练完了，在本子上画两笔。',
            reaction: '他犹犹豫豫地从书包里掏出一个皱巴巴的速写本，上面画满了篮球队友的各种动态。线条很生动。',
            effect: { trust: 8, mental: 5, grades: 0 },
          },
          {
            studentLine: '老师你觉得……我有没有可能走美术这条路？',
            reaction: '他认真地看着你，眼睛里有一种你从未见过的期待。这个问题，他大概在心里藏了很久了。',
            effect: { trust: 14, mental: 8, grades: 0 },
          },
        ],
      },
    ],
    // 3. 苏晚晴 - 班长、热心、压力大
    class_work: [
      {
        playerLine: '班长的工作最近还顺利吗？',
        responses: [
          {
            studentLine: '还好的老师，该做的事都在做。',
            reaction: '她的回答滴水不漏，标准的班长式回答。但你注意到她眼底的疲惫。',
            effect: { trust: 1, mental: 0, grades: 0 },
          },
          {
            studentLine: '有几个同学不太配合纪律……但我能处理，老师您不用担心。',
            reaction: '她的语气里有一丝倔强，好像在说"我必须能处理"。',
            effect: { trust: 5, mental: 1, grades: 1 },
          },
          {
            studentLine: '老师……有时候我觉得好累。班上的事、学习的事，好像全都压在我一个人身上。',
            reaction: '她的声音开始发颤，眼圈红了。这是她第一次在你面前卸下"完美班长"的面具。',
            effect: { trust: 14, mental: 8, grades: 0 },
          },
        ],
      },
    ],
    pressure: [
      {
        playerLine: '最近感觉你压力挺大的？',
        responses: [
          {
            studentLine: '还好……高三嘛，大家都一样。',
            reaction: '她笑了笑，但那笑容怎么看都像是练习过的。',
            effect: { trust: 2, mental: 1, grades: 0 },
          },
          {
            studentLine: '我妈说如果我考不上985，就别说是她女儿……',
            reaction: '她说这话时语气出奇平静，但你的手不自觉地握紧了。',
            effect: { trust: 8, mental: -2, grades: 0 },
          },
          {
            studentLine: '老师……我好怕让所有人失望。',
            reaction: '她的眼泪终于落了下来，无声地。你递过去一张纸巾，安静地坐在旁边。',
            effect: { trust: 15, mental: 6, grades: 0 },
          },
        ],
      },
    ],
    secret_crush: [
      {
        playerLine: '你……最近有没有什么心事想聊聊？',
        responses: [
          {
            studentLine: '没有没有！老师您怎么突然问这个？',
            reaction: '她的脸瞬间涨红了，连忙摆手。但她的反应已经说明了一切。',
            effect: { trust: 1, mental: 1, grades: 0 },
          },
          {
            studentLine: '……好吧老师，我跟你说，但你千万别告诉别人。',
            reaction: '她压低声音，紧张地环顾四周。你点点头，表示会保密。',
            effect: { trust: 10, mental: 3, grades: 0 },
          },
          {
            studentLine: '就是隔壁班那个男生……我知道高三不该想这些，但我控制不住。',
            reaction: '她的脸红得像苹果，既害羞又释然。把秘密说出来，好像卸下了一个沉重的包袱。',
            effect: { trust: 18, mental: 10, grades: 0 },
          },
        ],
      },
    ],
    // 4. 周子轩 - 聪明但懒、游戏宅、毒舌
    olympiad_math: [
      {
        playerLine: '听说你以前学过奥数？',
        responses: [
          {
            studentLine: '小学的事了，早忘了。',
            reaction: '他耸了耸肩，但你感觉他在回避什么。',
            effect: { trust: 1, mental: 0, grades: 0 },
          },
          {
            studentLine: '嗯……那时候挺喜欢的，后来觉得没意思就不学了。',
            reaction: '他说"没意思"的时候，眼神却闪过一丝怀念。你猜事情没那么简单。',
            effect: { trust: 5, mental: 2, grades: 1 },
          },
          {
            studentLine: '其实是我爸不让我学了……他说奥数对升学没用。',
            reaction: '他的声音变得很平淡，像是在陈述别人的事。但你感觉到那种被否定的滋味，他到现在还记得。',
            effect: { trust: 12, mental: 5, grades: 2 },
          },
        ],
      },
    ],
    games: [
      {
        playerLine: '听说你在做游戏？能跟我讲讲吗？',
        responses: [
          {
            studentLine: '别告诉我妈，她会杀了我的。',
            reaction: '他条件反射般说了一句，然后自嘲地笑了笑。',
            effect: { trust: 3, mental: 2, grades: 0 },
          },
          {
            studentLine: '就一个小游戏……用Unity做的，还没做完。',
            reaction: '他打开手机给你看了几张截图，画面虽然粗糙但设计很有想法。他的眼睛在发光。',
            effect: { trust: 8, mental: 5, grades: 0 },
          },
          {
            studentLine: '老师，我做那个游戏……其实是想给我奶奶玩的。她一个人在家太无聊了。',
            reaction: '他的声音突然柔了下来，完全没有了平时的吊儿郎当。你看着他的侧脸，第一次觉得这个孩子比谁都温柔。',
            effect: { trust: 16, mental: 8, grades: 0 },
          },
        ],
      },
    ],
    parents: [
      {
        playerLine: '你爸妈平时管你严吗？',
        responses: [
          {
            studentLine: '严？他们根本不管我。',
            reaction: '他嗤笑了一声，但那笑容里有种说不出的苦涩。',
            effect: { trust: 2, mental: -1, grades: 0 },
          },
          {
            studentLine: '他们忙着挣钱，偶尔回来就检查成绩单。考好了没奖励，考差了要挨骂。',
            reaction: '他的语气很平淡，像在描述别人家的事。但这种平淡本身，就让人心酸。',
            effect: { trust: 8, mental: 3, grades: 0 },
          },
          {
            studentLine: '老师……你说，我是不是让他们很失望？',
            reaction: '他别过脸去，声音发哑。那个总是一脸不在乎的少年，此刻脆弱得像个孩子。',
            effect: { trust: 15, mental: 6, grades: 1 },
          },
        ],
      },
    ],
    // 5. 沈知夏 - 文艺少女、内向、喜欢写作
    literature: [
      {
        playerLine: '最近在读什么书？',
        responses: [
          {
            studentLine: '就……一些散文集。',
            reaction: '她紧张地看了你一眼，手指下意识地捂住了书包里的书。',
            effect: { trust: 1, mental: 1, grades: 0 },
          },
          {
            studentLine: '我最近在看《人间失格》……虽然有点沉重，但写得真好。',
            reaction: '她一说到书，整个人就放松了下来，话也多了起来。',
            effect: { trust: 6, mental: 4, grades: 0 },
          },
          {
            studentLine: '老师，我觉得好的文学作品……能让人觉得"原来不是只有我这样"。',
            reaction: '她的眼睛亮晶晶的，声音里带着一种超越年龄的感悟。你意识到，书籍是她最忠实的伙伴。',
            effect: { trust: 12, mental: 6, grades: 0 },
          },
        ],
      },
    ],
    writing: [
      {
        playerLine: '你自己也在写东西吗？',
        responses: [
          {
            studentLine: '嗯……就是一些随笔。',
            reaction: '她红着脸，低头看着桌面。',
            effect: { trust: 2, mental: 2, grades: 0 },
          },
          {
            studentLine: '我在写一个短篇集……每一篇都是关于一个普通女孩子的故事。',
            reaction: '她的声音变得柔和而专注，像沉浸在另一个世界里。',
            effect: { trust: 8, mental: 5, grades: 0 },
          },
          {
            studentLine: '老师，我想把我的文章投稿到校刊……但我不敢。',
            reaction: '她的手在发抖，但眼里有一种坚定的光。你知道，她需要的只是一点点勇气。',
            effect: { trust: 14, mental: 8, grades: 0 },
          },
        ],
      },
    ],
    family_secret: [
      {
        playerLine: '家里最近还好吗？',
        responses: [
          {
            studentLine: '还好的……',
            reaction: '她的声音越来越小，你感觉到她在刻意回避什么。',
            effect: { trust: 1, mental: -1, grades: 0 },
          },
          {
            studentLine: '我妈最近总跟我爸吵架……我不知道该怎么办。',
            reaction: '她的眼泪在眼眶里打转，手指紧紧攥着衣角。',
            effect: { trust: 8, mental: -3, grades: 0 },
          },
          {
            studentLine: '老师……他们可能要离婚了。我写的那些故事，其实都是在想，如果家还在就好了。',
            reaction: '她终于哭了出来，眼泪无声地滑落。你静静地坐在她旁边，什么话都没有说。',
            effect: { trust: 18, mental: 5, grades: 0 },
          },
        ],
      },
    ],
    // 6. 赵一鸣 - 努力型、内向、自卑
    study_method: [
      {
        playerLine: '你的学习方法一直很好，能分享一下吗？',
        responses: [
          {
            studentLine: '也没什么特别的……就是多做题多总结。',
            reaction: '他谦虚地说着，但你注意到他桌上的笔记本写得密密麻麻。',
            effect: { trust: 2, mental: 1, grades: 1 },
          },
          {
            studentLine: '其实我有个错题本，每科一本。我觉得把错题吃透比刷新题更有用。',
            reaction: '他说起学习方法来头头是道，眼神比平时亮了许多。',
            effect: { trust: 5, mental: 2, grades: 3 },
          },
          {
            studentLine: '老师……其实我最近感觉遇到了瓶颈，怎么刷题都提不上去。',
            reaction: '他难得地露出了苦恼的表情。你知道，对努力型学生来说，瓶颈比失败更折磨人。',
            effect: { trust: 10, mental: -1, grades: 2 },
          },
        ],
      },
    ],
    family_expect: [
      {
        playerLine: '家里对你的学习期望高吗？',
        responses: [
          {
            studentLine: '还行……他们说我尽力就好。',
            reaction: '他低下头，但你能感觉到"尽力就好"四个字背后，有着更沉重的东西。',
            effect: { trust: 2, mental: 0, grades: 0 },
          },
          {
            studentLine: '我爸妈都是普通工人……他们把所有希望都放在我身上了。',
            reaction: '他的声音微微发涩，手指攥紧了笔。',
            effect: { trust: 7, mental: -1, grades: 1 },
          },
          {
            studentLine: '老师……我好怕考不好。不是怕自己失望，是怕对不起他们。',
            reaction: '他的眼眶红了，声音哽咽。这个从来不在人前示弱的男孩子，此刻终于卸下了铠甲。',
            effect: { trust: 15, mental: 5, grades: 0 },
          },
        ],
      },
    ],
    physics_competition: [
      {
        playerLine: '你物理一直很好，有没有想过参加竞赛？',
        responses: [
          {
            studentLine: '想过……但我觉得自己还不够格。',
            reaction: '他认真地说着，你能看出他的自我要求很高。',
            effect: { trust: 2, mental: 1, grades: 1 },
          },
          {
            studentLine: '我最近在自学大学物理的一些内容……挺有意思的。',
            reaction: '他难得地露出了兴奋的表情，从书包里翻出一本厚厚的教材。',
            effect: { trust: 6, mental: 3, grades: 4 },
          },
          {
            studentLine: '老师，如果我参加竞赛拿到奖……是不是就能自主招生？我想试试。',
            reaction: '他的眼睛里有光，那是一种对未来的期待和野心。你为他感到高兴。',
            effect: { trust: 12, mental: 5, grades: 5 },
          },
        ],
      },
    ],
    // 7. 黄诗琪 - 富家女、娇气、八卦
    hobbies: [
      {
        playerLine: '平时除了学习，喜欢做什么？',
        responses: [
          {
            studentLine: '就……逛逛街、看看美妆视频什么的。',
            reaction: '她有些不好意思地笑了笑，似乎怕你觉得她不务正业。',
            effect: { trust: 2, mental: 2, grades: 0 },
          },
          {
            studentLine: '其实我特别喜欢化妆和穿搭！我在家经常给自己搭配。',
            reaction: '说到感兴趣的事，她整个人都活泼了起来，眼睛亮闪闪的。',
            effect: { trust: 5, mental: 4, grades: 0 },
          },
          {
            studentLine: '老师……我想以后学服装设计。但我爸说那是没出息的人才干的事。',
            reaction: '她的笑容消失了，取而代之的是一种不甘。你看到她不只是"爱美的富家女"那么简单。',
            effect: { trust: 12, mental: 5, grades: 0 },
          },
        ],
      },
    ],
    family_business: [
      {
        playerLine: '听说你家里做生意的？',
        responses: [
          {
            studentLine: '嗯，我爸开公司的。但跟我没什么关系。',
            reaction: '她语气平淡，甚至带着一丝疏离。',
            effect: { trust: 2, mental: 0, grades: 0 },
          },
          {
            studentLine: '他天天在外面应酬，一年到头见不了几次面。钱倒是给得大方。',
            reaction: '她冷笑了一下，但那笑容里有种让人心疼的酸楚。',
            effect: { trust: 7, mental: -1, grades: 0 },
          },
          {
            studentLine: '老师……其实我有时候觉得，我爸给钱是因为他不知道怎么爱我。',
            reaction: '她的声音很轻，像是在自言自语。你突然理解了那些名牌包和限量球鞋背后的孤独。',
            effect: { trust: 14, mental: 5, grades: 0 },
          },
        ],
      },
    ],
    future_plan: [
      {
        playerLine: '以后想做什么？有没有想过？',
        responses: [
          {
            studentLine: '我爸想让我学金融，以后接班。',
            reaction: '她说这话的时候，脸上没什么表情。',
            effect: { trust: 1, mental: 0, grades: 0 },
          },
          {
            studentLine: '但我不想接班……我想做点自己喜欢的事。',
            reaction: '她的声音带着一丝叛逆，但更多的是迷茫。',
            effect: { trust: 6, mental: 2, grades: 1 },
          },
          {
            studentLine: '老师，你说一个人应该怎么才能做自己想做的事？',
            reaction: '她看着你，眼神认真而恳切。在这个娇气的外表下，是一个渴望自由的灵魂。',
            effect: { trust: 12, mental: 6, grades: 0 },
          },
        ],
      },
    ],
    // 8. 王博文 - 老实人、中等生、透明人
    daily_life: [
      {
        playerLine: '平时喜欢做什么？',
        responses: [
          {
            studentLine: '……没什么特别的。',
            reaction: '他低着头，声音很轻。你感觉自己像在跟空气说话。',
            effect: { trust: 1, mental: 0, grades: 0 },
          },
          {
            studentLine: '有时候……会看看窗外的云。',
            reaction: '他难得地多说了一句，脸上浮起一丝不好意思的笑。你突然觉得，这个安静的孩子有着丰富的内心世界。',
            effect: { trust: 5, mental: 3, grades: 0 },
          },
          {
            studentLine: '老师……其实我喜欢养多肉。我阳台上有三十多盆。',
            reaction: '他的眼睛亮了一下，声音也大了些。这是他第一次主动告诉你一件关于自己的事。',
            effect: { trust: 12, mental: 6, grades: 0 },
          },
        ],
      },
    ],
    hometown: [
      {
        playerLine: '你是哪里人？老家在什么地方？',
        responses: [
          {
            studentLine: '乡下的……一个小村子。',
            reaction: '他说得很小声，好像怕被人听到似的。',
            effect: { trust: 2, mental: 0, grades: 0 },
          },
          {
            studentLine: '我奶奶还住在那边……每次放假我都想回去看她。',
            reaction: '提到奶奶，他的嘴角微微上扬。那是他最温暖的话题。',
            effect: { trust: 6, mental: 4, grades: 0 },
          },
          {
            studentLine: '老师……有时候我觉得自己跟这个城市格格不入。',
            reaction: '他的声音里有一种与年龄不符的沧桑。你意识到，"存在感低"不是性格，是自我保护。',
            effect: { trust: 14, mental: 5, grades: 0 },
          },
        ],
      },
    ],
    encourage_confidence: [
      {
        playerLine: '你知道吗，其实你比你自己认为的要好得多。',
        responses: [
          {
            studentLine: '……老师您在安慰我吧。',
            reaction: '他抬起头看了你一眼，又很快低下了头。但那一眼里有惊讶，也有欣喜。',
            effect: { trust: 4, mental: 4, grades: 1 },
          },
          {
            studentLine: '真的吗……我总觉得自己什么都做不好。',
            reaction: '他的声音发颤，眼眶微微泛红。你意识到，他太需要被看见了。',
            effect: { trust: 8, mental: 6, grades: 2 },
          },
          {
            studentLine: '老师……从来没有人跟我说过这种话。谢谢您。',
            reaction: '他的眼泪掉了下来，一边擦一边道歉。你轻轻拍了拍他的肩膀，什么都没说。有些话，不需要说。',
            effect: { trust: 16, mental: 10, grades: 3 },
          },
        ],
      },
    ],
    // 9. 刘诗雨 - 乖巧、爱哭、想家
    dorm_life: [
      {
        playerLine: '在宿舍住得还习惯吗？',
        responses: [
          {
            studentLine: '还好的……室友们都挺好的。',
            reaction: '她小声回答，嘴角带着礼貌性的微笑。但你看到她的眼圈有点红。',
            effect: { trust: 1, mental: 1, grades: 0 },
          },
          {
            studentLine: '就是晚上有点吵……我睡不着的时候会想家。',
            reaction: '她的声音越来越小，手指绞着袖子。',
            effect: { trust: 5, mental: -1, grades: 0 },
          },
          {
            studentLine: '老师……我其实到现在都还没完全习惯。每天晚上都会偷偷哭一会儿。',
            reaction: '她的眼泪又掉了下来，一边抹一边说"对不起老师我太没用了"。你的心揪了一下。',
            effect: { trust: 12, mental: 5, grades: 0 },
          },
        ],
      },
    ],
    homesick: [
      {
        playerLine: '是不是想家了？',
        responses: [
          {
            studentLine: '……嗯。',
            reaction: '她只说了一个字，眼泪就掉了下来。',
            effect: { trust: 4, mental: -2, grades: 0 },
          },
          {
            studentLine: '我想我妈做的红烧排骨……还有我家那只猫。',
            reaction: '她一边哭一边笑，说着那些琐碎又温暖的日常。',
            effect: { trust: 8, mental: 3, grades: 0 },
          },
          {
            studentLine: '老师……我周末能不能回家一趟？就一天也好。',
            reaction: '她用袖子擦着眼泪，像只迷路的小动物。你忽然觉得，有些坚强不该是这个年纪的孩子要承受的。',
            effect: { trust: 14, mental: 6, grades: 0 },
          },
        ],
      },
    ],
    hobbies_9: [
      {
        playerLine: '平时喜欢做什么？有什么爱好吗？',
        responses: [
          {
            studentLine: '我喜欢画画……还有做手工。',
            reaction: '她的声音虽然小，但说到喜欢的事情时，脸上有了神采。',
            effect: { trust: 3, mental: 3, grades: 0 },
          },
          {
            studentLine: '我给我妈织了一条围巾……虽然织得很丑。',
            reaction: '她害羞地笑了笑，眼睛弯弯的。',
            effect: { trust: 6, mental: 5, grades: 0 },
          },
          {
            studentLine: '老师，我想参加学校的手工社……但我怕耽误学习。',
            reaction: '她紧张地看着你，等你回答。你能感觉到，这个小小的爱好，是她在异乡唯一的慰藉。',
            effect: { trust: 10, mental: 6, grades: 1 },
          },
        ],
      },
    ],
    // 10. 张昊天 - 叛逆、冷漠、讲义气
    cool_stuff: [
      {
        playerLine: '平时都喜欢干什么？',
        responses: [
          {
            studentLine: '打游戏、打球。就那样。',
            reaction: '他的回答又短又冷，摆明了不想多聊。',
            effect: { trust: 1, mental: 0, grades: 0 },
          },
          {
            studentLine: '有时候骑摩托车出去兜风。别告诉我妈。',
            reaction: '他挑了挑眉，带着一点挑衅。但你注意到他说"别告诉我妈"时，嘴角有一丝笑意。',
            effect: { trust: 5, mental: 3, grades: 0 },
          },
          {
            studentLine: '其实我最近在学吉他……别笑我。',
            reaction: '他装作无所谓的样子，但耳朵尖有点红。那个叛逆少年的另一面，出人意料地柔软。',
            effect: { trust: 12, mental: 5, grades: 0 },
          },
        ],
      },
    ],
    brothers: [
      {
        playerLine: '你在学校的朋友多吗？',
        responses: [
          {
            studentLine: '有几个铁的。',
            reaction: '他简短地回答，但提到朋友时，表情柔和了些。',
            effect: { trust: 2, mental: 1, grades: 0 },
          },
          {
            studentLine: '大伟、阿飞他们，从小一起长大的。有事都互相照应。',
            reaction: '他说起兄弟们的时候，语气里有一种你不太熟悉的忠诚。',
            effect: { trust: 6, mental: 3, grades: 0 },
          },
          {
            studentLine: '老师，大伟他最近……算了，不说了。',
            reaction: '他欲言又止，眉头皱了起来。你感觉到，他的"义气"正在面临某种考验。',
            effect: { trust: 10, mental: 2, grades: 0 },
          },
        ],
      },
    ],
    family_conflict: [
      {
        playerLine: '和家里的关系……还好吗？',
        responses: [
          {
            studentLine: '凑合。',
            reaction: '一个字就堵死了话题。但你感觉到那个字背后的温度——冰的。',
            effect: { trust: 1, mental: -1, grades: 0 },
          },
          {
            studentLine: '他们觉得我是废物，我也懒得解释。',
            reaction: '他的声音很平静，但你听出了那种被放弃之后才有的冷漠。',
            effect: { trust: 7, mental: -2, grades: 0 },
          },
          {
            studentLine: '老师……其实我不是不想学好。是学好了也没人在乎。',
            reaction: '他转过头去，但声音发颤。那个总是一脸冷漠的少年，此刻脆弱得像一张纸。',
            effect: { trust: 16, mental: 6, grades: 2 },
          },
        ],
      },
    ],
    // 11. 何梦瑶 - 转学生、神秘、独来独往
    music: [
      {
        playerLine: '你好像经常戴耳机，喜欢听什么音乐？',
        responses: [
          {
            studentLine: '……各种都听。',
            reaction: '她的回答含糊而简短，像是习惯了不被人了解。',
            effect: { trust: 1, mental: 1, grades: 0 },
          },
          {
            studentLine: '我喜欢后摇和纯音乐……没有歌词的那种。',
            reaction: '她难得多说了一句，眼神飘向窗外。你感觉到音乐对她来说不只是爱好。',
            effect: { trust: 5, mental: 3, grades: 0 },
          },
          {
            studentLine: '有些时候……只有音乐能让我安静下来。不然脑子里太吵了。',
            reaction: '她的声音很轻，像是在自言自语。你不确定"太吵"指的是什么，但你没有追问。',
            effect: { trust: 12, mental: 5, grades: 0 },
          },
        ],
      },
    ],
    dreams: [
      {
        playerLine: '你有什么梦想吗？',
        responses: [
          {
            studentLine: '……没想过。',
            reaction: '她说得很淡，但眼神有一瞬间的波动。',
            effect: { trust: 1, mental: 0, grades: 0 },
          },
          {
            studentLine: '我想……去一个没人认识我的地方。',
            reaction: '她的声音很轻，像是在说一个不太敢承认的愿望。',
            effect: { trust: 6, mental: 3, grades: 0 },
          },
          {
            studentLine: '老师，我的梦想是当一名心理咨询师……因为我想理解人为什么会痛苦。',
            reaction:
              '她看着你的眼神异常认真，那种认真让你有些意外。你忽然觉得，这个神秘安静的女孩，比很多人都有深度。',
            effect: { trust: 14, mental: 6, grades: 0 },
          },
        ],
      },
    ],
    past: [
      {
        playerLine: '能跟我聊聊你的过去吗？你的转学……',
        responses: [
          {
            studentLine: '……没什么好说的。',
            reaction: '她瞬间关上了所有的窗户，表情冷得像冰。你知道自己触碰到了她的禁区。',
            effect: { trust: -2, mental: -2, grades: 0 },
          },
          {
            studentLine: '以前那个学校……有些事我不想再提了。',
            reaction: '她的手指攥紧了耳机线，指节发白。你能感觉到那些"不想提的事"至今仍在影响她。',
            effect: { trust: 8, mental: -1, grades: 0 },
          },
          {
            studentLine: '老师……我以前被人欺负过。很严重的那种。所以我才转学过来的。',
            reaction:
              '她的声音平静得可怕，但眼泪无声地滑落。你终于理解了她的沉默、她的耳机、她的疏离——那都是她的铠甲。',
            effect: { trust: 20, mental: 8, grades: 0 },
          },
        ],
      },
    ],
    // 12. 孙浩宇 - 活泼、话多、爱捣蛋
    fun_stuff: [
      {
        playerLine: '最近有什么好玩的事吗？',
        responses: [
          {
            studentLine: '有有有！老师我跟你说，昨天体育课……',
            reaction: '他手舞足蹈地讲了一个十分钟的段子，你差点笑出声。',
            effect: { trust: 3, mental: 4, grades: 0 },
          },
          {
            studentLine: '其实最近也没什么好玩的……都是些无聊的事。',
            reaction: '他难得地安静了下来，你突然意识到，他总是搞笑，也许是因为不知道怎么用别的方式被注意。',
            effect: { trust: 6, mental: 2, grades: 0 },
          },
          {
            studentLine: '老师，其实有时候我故意搞笑……是因为我怕安静下来没人理我。',
            reaction: '他的笑容消失了，取而代之的是一种少见的脆弱。你第一次看到了"开心果"的另一面。',
            effect: { trust: 14, mental: 5, grades: 0 },
          },
        ],
      },
    ],
    class_clown: [
      {
        playerLine: '你在班里朋友多吗？',
        responses: [
          {
            studentLine: '多！大家都喜欢跟我玩！',
            reaction: '他拍着胸脯说，笑容灿烂。但你注意到他说"玩"的时候，没提到"学习"。',
            effect: { trust: 2, mental: 2, grades: 0 },
          },
          {
            studentLine: '嘿，不过有几个学霸不太搭理我……觉得我太吵了。',
            reaction: '他耸了耸肩，但眼神里有一丝失落。',
            effect: { trust: 5, mental: 1, grades: 1 },
          },
          {
            studentLine: '老师……你说，大家是真的喜欢我，还是只是觉得我搞笑好玩？',
            reaction: '他的声音突然变得很认真，你第一次在他脸上看到这种表情。',
            effect: { trust: 12, mental: 4, grades: 0 },
          },
        ],
      },
    ],
    serious_talk: [
      {
        playerLine: '我们来认真聊聊你的未来吧。',
        responses: [
          {
            studentLine: '啊？未来？太遥远了吧老师！',
            reaction: '他夸张地摆着手，但你知道他在回避。',
            effect: { trust: 1, mental: 0, grades: 1 },
          },
          {
            studentLine: '好吧好吧……其实我也知道自己不能一直这样混下去。',
            reaction: '他收起了嬉皮笑脸，难得地坐直了身体。',
            effect: { trust: 6, mental: 2, grades: 3 },
          },
          {
            studentLine: '老师……其实我想当个综艺主持人。你觉得我行不行？',
            reaction:
              '他认真地看着你，眼神里有一种你从未见过的期待。你忽然觉得——也许他一直在搞笑，就是在练习他的天赋。',
            effect: { trust: 14, mental: 6, grades: 2 },
          },
        ],
      },
    ],
  },

  // 通用话题回应（专属/标签/事件话题无定制数据时使用）
  _getGenericResponse(studentId, topicId, trust, options) {
    const student = GameData && GameData.students ? GameData.students.find((s) => s.id === studentId) : null;
    const name = student ? student.name : '同学';
    const ta = student && student.gender === '女' ? '她' : '他';

    // 先检查专属话题回应库
    const specialArr = this._specialTopicResponses[topicId];
    if (specialArr && Array.isArray(specialArr) && specialArr.length > 0) {
      const entry = specialArr[0]; // 每个话题只有一组
      const responses = entry.responses;
      let index = 0;
      if (trust >= 60) index = 2;
      else if (trust >= 30) index = 1;
      // 小概率触发更深层回应
      if (index < responses.length - 1 && Math.random() < 0.2) {
        index++;
      }
      return {
        playerLine: entry.playerLine,
        response: responses[Math.min(index, responses.length - 1)],
      };
    }
    const responses = {
      // 标签触发话题
      math_advice: {
        playerLine: '你的数学基础有点薄弱，我帮你理一理思路吧。',
        response: {
          studentLine: '谢谢老师……我确实感觉数学越来越听不懂了。',
          reaction: ta + '低下了头，语气里带着一点不好意思，但眼神里有了一丝希望。',
          effect: { trust: 3, mental: 2, grades: 2 },
        },
      },
      family_talk: {
        playerLine: '听说你家里最近有些情况？如果愿意，可以和老师聊聊。',
        response: {
          studentLine: '……嗯，其实我也不知道该怎么说。',
          reaction: ta + '沉默了一会儿，似乎在犹豫要不要开口，最后轻轻点了点头。',
          effect: { trust: 5, mental: 1, grades: 0 },
        },
      },
      // 通用话题补充
      future: {
        playerLine: '以后想考什么学校？有什么目标吗？',
        response: {
          studentLine: '我……还没想好，有点迷茫。',
          reaction: ta + '攥了攥衣角，这个话题似乎让' + ta + '有些不安。',
          effect: { trust: 3, mental: 1, grades: 1 },
        },
      },
      subjectAdvice: {
        playerLine: '你的弱势科目可以多花点时间，我给你一些建议。',
        response: {
          studentLine: '好的老师，我会努力的。',
          reaction: ta + '认真地点了点头，似乎记下了你说的话。',
          effect: { trust: 2, mental: 0, grades: 2 },
        },
      },
      life: {
        playerLine: '最近生活上怎么样？有没有什么不开心的？',
        response: {
          studentLine: '还行吧，没什么特别的。',
          reaction: ta + '搪塞了一句，但看得出' + ta + '并没有完全在说真话。',
          effect: { trust: 2, mental: 1, grades: 0 },
        },
      },
    };
    // ===== 学生+事件专属谈心回复 =====
    const eventTalkSpecial = {
      // 1. 林墨白 + 班级文化墙（沉默的完美主义者，做了不说）
      '1_event_13': {
        playerLine: '文化墙的事辛苦你了，字写得很好看。',
        response: {
          studentLine: '……嗯。写完了。',
          reaction:
            '她没抬头，继续写作业，语气淡淡的。你注意到她指尖沾着墨渍，指甲缝里也有，像是反复擦写过很多次。你又说了句"辛苦了"，她才轻轻点了下头，嘴角动了动，像是想笑又忍住了。',
          effect: { trust: 2, mental: 0, grades: 0 },
        },
      },

      // 2. 陈浩然 + 作业风波（阳光大男孩，态度好但转头就忘）
      '2_event_2': {
        playerLine: '作业的事……你最近是不是训练太累了？',
        response: {
          studentLine: '哎呀老师！我错了！最近练球练太晚了，回去倒头就睡……我补！我明天肯定补！',
          reaction:
            '他挠着后脑勺嘿嘿笑，露出一口白牙。你瞥了眼他桌上摊着的护腕，这话你听过三次了。但他笑得太灿烂，你也没法真生气，只能摆摆手让他坐下。',
          effect: { trust: 1, mental: 1, grades: 0 },
        },
      },
      // 2. 陈浩然 + 运动会（这是他的主场，会发光）
      '2_event_9': {
        playerLine: '运动会报名的事，你怎么看？',
        response: {
          studentLine: '老师你放心！100米和4×100我包了！这次肯定给咱班拿第一！',
          reaction:
            '他眼睛一下亮了，"啪"地坐直了，刚才还趴在桌上的人瞬间精神了。你很少在教室里见他这副样子——大概只有聊到球的时候，他才会这样。',
          effect: { trust: 2, mental: 3, grades: 0 },
        },
      },
      // 2. 陈浩然 + 逃课（讲义气，不供出兄弟）
      '2_neg_skip_class': {
        playerLine: '翻围墙出去的事，你有什么要说的？',
        response: {
          studentLine: '……老师我错了。就是……就是一时糊涂。我下次不敢了。',
          reaction:
            '他低着头，声音闷闷的。你问他出去干嘛了，他支支吾吾说"就……转了转"，没看你眼睛，但也没提别人的名字。',
          effect: { trust: 1, mental: -1, grades: 0 },
        },
      },

      // 4. 周子轩 + 晚自习和沈知夏（毒舌淡定，但语气软了一点）
      '4_event_puppy_love': {
        playerLine: '那天晚自习下课后，看到你和沈知夏……',
        response: {
          studentLine: '哦。给她讲题。她数学太烂了，再不管她期末要挂。',
          reaction:
            '他转笔的手顿了一下，随即耸耸肩，还是那副无所谓的样子。但你注意到他说"她数学太烂"的时候，没有平时吐槽别人那股刺儿。',
          effect: { trust: 1, mental: 0, grades: 0 },
        },
      },
      // 4. 周子轩 + 和张昊天打架（嘴硬，知道自己嘴贱但不道歉）
      '4_neg_fight': {
        playerLine: '跟张昊天打架，怎么回事？',
        response: {
          studentLine: '他先动手的。不过我也没吃亏。',
          reaction:
            '他擦了擦嘴角，别过脸去。你问他吵什么，他撇撇嘴不吭声了。你看得出来他知道自己嘴贱了，但周子轩是不会说"我错了"的。',
          effect: { trust: 0, mental: -1, grades: 0 },
        },
      },

      // 5. 沈知夏 + 神秘纸条/她的散文（私密世界被撞见，又羞又急）
      '5_event_4': {
        playerLine: '你本子上写的那些文字……我无意中看到了，写得很好。',
        response: {
          studentLine: '老师！那个……您……您看到了？',
          reaction:
            '她脸一下红到脖子根，手忙脚乱把本子往抽屉里塞，声音都在抖。你说"写得很好"，她愣住了，抬头看了你一眼，又迅速低下头，小声说了句"……谢谢老师"。',
          effect: { trust: 4, mental: -1, grades: 0 },
        },
      },
      // 5. 沈知夏 + 和周子轩晚自习（敏感少女，又羞又急想解释）
      '5_event_puppy_love': {
        playerLine: '那天晚自习后看到你和周子轩一起……',
        response: {
          studentLine: '老师不是您想的那样！他……他就是给我讲数学题……我真的不会做……',
          reaction:
            '她一下慌了，连连摆手，声音越来越小，头埋得低低的。你注意到她耳朵尖全红了，手指绞着校服下摆，半天说不出一句完整的话。',
          effect: { trust: 0, mental: -2, grades: 0 },
        },
      },

      // 6. 赵一鸣 + 月考失利（努力却没回报，最害怕证明自己不行）
      '6_event_6': {
        playerLine: '这次月考……我看了你的卷子，不是不会，是太急了。',
        response: {
          studentLine: '……老师，我是不是真的不是读书的料？我每天都学到一两点……可是……',
          reaction:
            '他头埋得很低，声音闷闷的。你看到他眼底的红血丝，桌上的卷子比别人厚一倍。他说"我是不是不行"的时候，声音在发抖。',
          effect: { trust: 3, mental: 1, grades: 0 },
        },
      },

      // 7. 黄诗琪 + 宿舍矛盾（公主病，但拉不下脸）
      '7_event_8': {
        playerLine: '宿舍的事……和刘诗雨闹别扭了？',
        response: {
          studentLine: '老师，是她先……算了。其实也没多大事。我就是……有点受不了她动不动就哭。',
          reaction:
            '她撅着嘴，还想辩解两句，最后只是哼了一声。你看得出来她也觉得自己有点过了，但让黄诗琪道歉，比让她考不及格还难。',
          effect: { trust: 1, mental: 0, grades: 0 },
        },
      },
      // 7. 黄诗琪 + 考试作弊（怕家长，不是真坏）
      '7_neg_cheat': {
        playerLine: '小测藏小抄的事，你怎么解释？',
        response: {
          studentLine: '老师我……我就是怕考不好我妈说我……我再也不敢了，您别告诉我爸行不行……',
          reaction:
            '她眼圈一下红了，平时那股骄纵劲儿全没了，拉着你袖子小声求你。你问她怕什么，她咬着嘴唇不说话，眼泪在眼眶里打转。',
          effect: { trust: 0, mental: -2, grades: 0 },
        },
      },

      // 8. 王博文 + 润喉糖（透明人的笨拙关心，会害羞到爆炸）
      '8_event_chain_throat_lozenge': {
        playerLine: '讲台上的润喉糖……是你放的吧？谢谢你。',
        response: {
          studentLine: '啊！老师……那个……您、您嗓子哑了……我妈给我的，说、说挺好使的……我就……',
          reaction:
            '他脸腾地红了，说话磕磕巴巴，眼睛不知道往哪看，手在桌子底下攥成拳。你说谢谢，他头埋得更低了，但你看到他耳朵尖红透了。',
          effect: { trust: 5, mental: 2, grades: 0 },
        },
      },

      // 9. 刘诗雨 + 女生的眼泪（爱哭的小兔子，需要的是陪伴不是道理）
      '9_event_3': {
        playerLine: '那天看你在哭……是想家了吗？',
        response: {
          studentLine: '老师……呜……我就是……我就是想我妈了……',
          reaction:
            '她刚开口眼泪就掉下来了，一边擦一边说"我不想哭的"，越擦越多。你递了张纸巾，她接过去小声说谢谢，肩膀还一抽一抽的。',
          effect: { trust: 3, mental: 2, grades: 0 },
        },
      },
      // 9. 刘诗雨 + 宿舍矛盾（受了委屈只会憋着）
      '9_event_8': {
        playerLine: '和黄诗琪吵架了？她有没有欺负你？',
        response: {
          studentLine: '没有……她就是嫌我东西多……我已经尽量收好了……我不是故意的……',
          reaction:
            '她摇摇头，眼圈却红了。声音小小的，像是怕你也觉得是她的错。你安慰了两句，她点点头，但眼泪还是掉下来了。',
          effect: { trust: 2, mental: 0, grades: 0 },
        },
      },

      // 10. 张昊天 + 作业风波（不是不想写，是真不会）
      '10_event_2': {
        playerLine: '又没交作业。不会写还是不想写？',
        response: {
          studentLine: '……不会写。',
          reaction:
            '他靠在墙上，吐出两个字。你问他哪道不会，他愣了一下，随即又摆出那副无所谓的样子："都不会。"但你注意到他说这话时眼神飘了一下。',
          effect: { trust: 1, mental: 0, grades: 0 },
        },
      },
      // 10. 张昊天 + 打架事件（讲义气，不说原因）
      '10_event_5': {
        playerLine: '为什么跟隔壁班的打架？',
        response: {
          studentLine: '……他嘴贱。要处分就处分，我没什么好说的。',
          reaction:
            '他梗着脖子，拳头攥得指节发白。你问骂什么了，他咬紧牙不吭声，下颌线绷得很硬。那话明显戳到他了，但他一个字都不肯多说。',
          effect: { trust: 2, mental: -1, grades: 0 },
        },
      },
      // 10. 张昊天 + 逃课（全揽到自己身上，不供兄弟）
      '10_neg_skip_class': {
        playerLine: '翻围墙出去的事，谁的主意？',
        response: {
          studentLine: '我的主意。跟陈浩然没关系。要罚罚我。',
          reaction:
            '他面无表情，把事全揽了。你问出去干嘛，他说"转了转"，多一个字都没有。也不解释，也不求情，就那么站着等你发落。',
          effect: { trust: 3, mental: 0, grades: 0 },
        },
      },
      // 10. 张昊天 + 和周子轩打架（被戳到痛处，暴怒）
      '10_neg_fight': {
        playerLine: '跟周子轩动手，至于吗？',
        response: {
          studentLine: '……他嘴贱。下次他还说，我还打。',
          reaction:
            '他别过脸去，手在发抖——不是怕，是气的。嘴唇动了动像是想说什么，最后还是咽回去了，只剩腮帮子咬得紧紧的。',
          effect: { trust: 1, mental: -2, grades: 0 },
        },
      },

      // 11. 何梦瑶 + 转学生的秘密（关门，不要逼她）
      '11_event_10': {
        playerLine: '你刚转来不久……还适应吗？以前的学校……',
        response: {
          studentLine: '……老师，以前的事我不想说。',
          reaction:
            '她的表情一下就冷了，身体微微往后靠了靠，语气平静但坚决。门关上了。你没有再追问，她看了你一眼，眼神里似乎闪过一丝意外。',
          effect: { trust: 0, mental: -1, grades: 0 },
        },
      },

      // 12. 孙浩宇 + 课堂小插曲（用贫嘴化解一切）
      '12_event_1': {
        playerLine: '上课笑什么呢？说出来让大家也听听。',
        response: {
          studentLine: '老师我错了！我就是……看到窗外有只鸟长得特别像咱班班主任，没忍住！',
          reaction:
            '他一本正经地胡说八道，周围人都笑出了声。你瞪他一眼，他立刻举手做投降状："真错了真错了"，但嘴角还翘着。',
          effect: { trust: 1, mental: 2, grades: 0 },
        },
      },
      // 12. 孙浩宇 + 运动会报名（夸张哀嚎，但真需要他会上）
      '12_event_9': {
        playerLine: '运动会还差人，你报个800米？',
        response: {
          studentLine: '老师！800米会死人的！我上次跑800米吐了三班班主任一身！真的！那画面至今是我校园阴影！',
          reaction:
            '他夸张地哀嚎，扶着桌子做腿软状。你说"那算了找别人"，他反而愣了一下："哎别别别，我跑还不行吗，不就是800米嘛。"',
          effect: { trust: 1, mental: 2, grades: 0 },
        },
      },
      // 12. 孙浩宇 + 上课玩手机（秒怂+谄媚笑）
      '12_neg_phone': {
        playerLine: '手机拿出来。',
        response: {
          studentLine: '老师我错了！我就是看个时间！真的！您看现在十点二十——啊不对，我这就关机！',
          reaction:
            '他以迅雷不及掩耳之势把手机塞回抽屉，冲你露出一个谄媚的笑。你伸着手不说话，他磨磨蹭蹭掏出来，嘴里还在贫："老师您今天真好看，换发型了？"',
          effect: { trust: 0, mental: 0, grades: 0 },
        },
      },

      // 3. 苏晚晴 + 早恋传闻（完美班长被戳中私事，礼貌地把你挡回去）
      '3_event_7': {
        playerLine: '关于「早恋传闻」那件事……你还好吗？想和你聊聊。',
        response: {
          studentLine: '……老师。我知道分寸，不会影响学习的。您放心。',
          reaction:
            '她耳尖红了一瞬，但很快恢复了平静。没有看你，手指轻轻攥着校服下摆，语气礼貌而疏远——那是她的"班长面具"。你能感觉到她在客气地结束这个话题。',
          effect: { trust: 1, mental: -1, grades: 0 },
        },
      },
    };

    const specialKey = `${studentId}_${topicId}`;
    if (eventTalkSpecial[specialKey]) {
      return eventTalkSpecial[specialKey];
    }

    // 事件话题 —— 通用模板（没有专属回复的学生走这里）
    if (topicId.startsWith('event_') || topicId.startsWith('neg_')) {
      const eventTitle = (options && options.eventTitle) || '那件事';
      return {
        playerLine: `关于「${eventTitle}」那件事，你还好吗？`,
        response: {
          studentLine: `……嗯，没事了老师，谢谢关心。`,
          reaction: ta + '点了点头，神色平静了些。你问了一句，' + ta + '应了一句，话题也就过去了。',
          effect: { trust: 1, mental: 1, grades: 0 },
        },
      };
    }
    // 专属话题通用回应
    if (responses[topicId]) return responses[topicId];
    // 兜底：未知话题
    return {
      playerLine: '我想和你聊点事。',
      response: {
        studentLine: '……好的，老师您说。',
        reaction: ta + '抬起头看着你，等着你开口。',
        effect: { trust: 1, mental: 0, grades: 0 },
      },
    };
  },

  // ===== 发展路径话题数据 (v3) =====
  // 每个学生的路径话题，按阶段演进
  pathTopics: {
    // 1. 林墨白 - 竞赛 vs 高考
    1: {
      paths: ['competition', 'gaokao'],
      topics: {
        lmbr_competition_s1: {
          id: 'lmbr_competition_s1',
          name: '聊聊数学竞赛的事',
          stage: 1,
          path: 'competition',
          unlock: { trust: 40, insight: 3 },
          pathRelated: true,
          responses: [
            {
              studentLine: '……竞赛？我以前没怎么接触过。',
              reaction: '她的语气平淡，但你注意到她的笔尖停了一瞬。',
              effect: { trust: 1, mental: 0 },
            },
            {
              studentLine: '……数学老师跟我提过。但我不确定自己够不够格。',
              reaction: '她垂下眼，声音很轻。你能感觉到她内心的犹豫——这是她少有的不自信。',
              effect: { trust: 4, mental: -1 },
            },
            {
              studentLine: '……我看过几道竞赛题。很难，但是……很有意思。',
              reaction: '她说"很有意思"的时候，眼神里闪过一丝你从未见过的光芒。',
              effect: { trust: 7, mental: 2 },
            },
          ],
          options: [
            { text: '以你的能力，竞赛值得一试', pathEffect: 'competition', effects: { trust: 3, mental: 2 } },
            { text: '竞赛压力很大，你确定吗？', pathEffect: null, effects: { trust: 1, mental: -1 } },
            { text: '先不着急决定，慢慢了解', pathEffect: null, effects: { trust: 2, mental: 1 } },
          ],
        },
        lmbr_competition_s2: {
          id: 'lmbr_competition_s2',
          name: '竞赛和高考，怎么选？',
          stage: 2,
          path: 'competition',
          unlock: { trust: 50, insight: 4 },
          pathRelated: true,
          pathLocked: 'competition',
          responses: [
            {
              studentLine: '如果走竞赛的话……可能要停掉一部分高考科目的复习。',
              reaction: '她咬着嘴唇，手指在草稿纸上画着无意义的线条。这个选择让她很焦虑。',
              effect: { trust: 3, mental: -2 },
            },
            {
              studentLine: '我妈说，竞赛是赌博，考不上就全完了。',
              reaction: '她的声音有些发紧。你知道，她的压力不只来自自己，还有家庭。',
              effect: { trust: 6, mental: -3 },
            },
            {
              studentLine: '老师……其实我做竞赛题的时候，比做任何事情都专注。那种感觉……我不知道怎么说。',
              reaction: '她抬起头看着你，眼神里有一种你从未见过的东西——不是完美主义的焦虑，而是纯粹的、对知识的渴望。',
              effect: { trust: 10, mental: 4 },
            },
          ],
          options: [
            { text: '那种感觉就是答案，跟着它走', pathEffect: 'competition', effects: { trust: 5, mental: 3 } },
            { text: '你妈妈的担心也有道理，要慎重', pathEffect: 'gaokao', effects: { trust: 2, mental: -1 } },
            { text: '不管选哪条路，你都不会后悔的', pathEffect: null, effects: { trust: 4, mental: 2 } },
          ],
        },
        lmbr_competition_s3: {
          id: 'lmbr_competition_s3',
          name: '支持走竞赛方向',
          stage: 3,
          path: 'competition',
          unlock: { trust: 60 },
          pathRelated: true,
          pathLocked: 'competition',
          commitPrompt: true,
          responses: [
            {
              studentLine: '老师，我想好了……我要试试竞赛。',
              reaction: '她说这话的时候手在抖，但眼神很坚定。你第一次在她身上看到"勇敢"这两个字。',
              effect: { trust: 8, mental: 5 },
            },
            {
              studentLine: '如果考不上……您会怪我吗？',
              reaction: '她的声音很轻，像是在问你，也像是在问自己。',
              effect: { trust: 10, mental: 2 },
            },
            {
              studentLine: '谢谢您……如果没有您跟我说那些话，我可能永远不敢做这个决定。',
              reaction: '她低下头，但你看到她在笑——不是礼貌的笑，是那种发自内心的、释然的笑。',
              effect: { trust: 15, mental: 8 },
            },
          ],
          options: [
            {
              text: '我全力支持你走竞赛方向',
              pathEffect: 'competition',
              effects: { trust: 8, mental: 6 },
              commitPath: true,
            },
            { text: '现在回头走高考还来得及', pathEffect: 'gaokao', effects: { trust: -2, mental: -3 } },
            { text: '我尊重你的选择', pathEffect: null, effects: { trust: 5, mental: 3 } },
          ],
        },
        lmbr_competition_s4: {
          id: 'lmbr_competition_s4',
          name: '竞赛准备得怎么样了？',
          stage: 4,
          path: 'competition',
          unlock: { trust: 50 },
          pathRelated: true,
          pathLocked: 'competition',
          pathStage: 'committed',
          responses: [
            {
              studentLine: '集训很累……但是每天都在进步。那种感觉很好。',
              reaction: '她的黑眼圈比之前更深了，但眼神反而更亮了。你知道她找到了属于自己的战场。',
              effect: { trust: 3, mental: 2 },
            },
            {
              studentLine: '上次模拟赛考了第三名。老师说有希望进省队。',
              reaction: '她说这话的时候，嘴角微微上扬——这大概是林墨白版本的"开心到飞起"。',
              effect: { trust: 5, mental: 5 },
            },
            {
              studentLine: '有时候会想，如果当初选了高考……但现在不想了。',
              reaction: '她合上竞赛教材，对你露出了一个极淡但真诚的微笑。',
              effect: { trust: 8, mental: 4 },
            },
          ],
        },
        lmbr_gaokao_s1: {
          id: 'lmbr_gaokao_s1',
          name: '聊聊高考目标',
          stage: 1,
          path: 'gaokao',
          unlock: { trust: 40 },
          pathRelated: true,
          responses: [
            {
              studentLine: '……目标？清华吧。我妈说的。',
              reaction: '她的语气很平，像是在陈述一个事实，而不是一个梦想。',
              effect: { trust: 2, mental: -1 },
            },
            {
              studentLine: '其实我不想只因为"最稳"就选高考……但我也不确定自己有没有竞赛的天赋。',
              reaction: '她第一次在你面前表现出犹豫不决的样子。',
              effect: { trust: 5, mental: 0 },
            },
            {
              studentLine: '老师，如果我高考考好了，是不是就不用纠结了？',
              reaction: '她看着你的眼神里带着期待——她需要一个确定性的答案。',
              effect: { trust: 8, mental: 1 },
            },
          ],
          options: [
            { text: '高考是最稳的选择，你有实力', pathEffect: 'gaokao', effects: { trust: 3, mental: 1 } },
            { text: '但你也别放弃其他可能', pathEffect: null, effects: { trust: 2, mental: 2 } },
            { text: '你真正想去的是什么学校？', pathEffect: null, effects: { trust: 5, mental: 3 } },
          ],
        },
        lmbr_gaokao_s2: {
          id: 'lmbr_gaokao_s2',
          name: '高考冲刺的心态调整',
          stage: 2,
          path: 'gaokao',
          unlock: { trust: 55 },
          pathRelated: true,
          pathLocked: 'gaokao',
          responses: [
            {
              studentLine: '最近做模拟题总是不够细心……我是不是退步了？',
              reaction: '她的手指绞在一起，指甲都快掐进肉里。完美主义又在折磨她了。',
              effect: { trust: 3, mental: -3 },
            },
            {
              studentLine: '老师……如果我高考失误了，是不是就全完了？',
              reaction: '她的声音在颤抖。你意识到，她需要的不是学习建议，而是一个安全的出口。',
              effect: { trust: 8, mental: -2 },
            },
            {
              studentLine: '我写了那篇小说的结尾……女主最后没考上理想大学，但她找到了自己想写一辈子的故事。',
              reaction: '她红着脸把笔记本递给你。你突然明白——她把对自己的期许写进了故事里。',
              effect: { trust: 14, mental: 6 },
            },
          ],
          options: [
            { text: '高考不是唯一的路，你比考试重要', pathEffect: null, effects: { trust: 6, mental: 5 } },
            { text: '稳扎稳打，你有这个实力', pathEffect: 'gaokao', effects: { trust: 4, mental: 2 } },
            { text: '那篇小说写得真好', pathEffect: null, effects: { trust: 8, mental: 8 } },
          ],
        },
        lmbr_gaokao_s3: {
          id: 'lmbr_gaokao_s3',
          name: '确认走高考方向',
          stage: 3,
          path: 'gaokao',
          unlock: { trust: 60 },
          pathRelated: true,
          pathLocked: 'gaokao',
          commitPrompt: true,
          responses: [
            {
              studentLine: '老师，我想好了。我不走竞赛了，我要靠自己考上去。',
              reaction: '她说这话的时候异常平静，像是卸下了什么重担。',
              effect: { trust: 6, mental: 4 },
            },
            {
              studentLine: '也许我没有竞赛的天赋……但我知道自己能做什么。',
              reaction: '她第一次用这么确定的语气说话。你看到了一种新的林墨白——不再苛求完美，而是接受自己。',
              effect: { trust: 10, mental: 6 },
            },
            {
              studentLine: '谢谢您没有让我稀里糊涂就去做选择。',
              reaction: '她的嘴角弯了一下，然后又低头去看题了。但你知道，那一下是真的在笑。',
              effect: { trust: 12, mental: 8 },
            },
          ],
          options: [
            { text: '全力支持你冲刺高考', pathEffect: 'gaokao', effects: { trust: 8, mental: 5 }, commitPath: true },
            { text: '如果中途想改主意，随时可以', pathEffect: null, effects: { trust: 3, mental: 2 } },
          ],
        },
        lmbr_gaokao_s4: {
          id: 'lmbr_gaokao_s4',
          name: '高考冲刺进展',
          stage: 4,
          path: 'gaokao',
          unlock: { trust: 50 },
          pathRelated: true,
          pathLocked: 'gaokao',
          pathStage: 'committed',
          responses: [
            {
              studentLine: '模考稳定在全年级前五了。我觉得……我可以的。',
              reaction: '她说"我可以的"的时候，声音很小但很稳。你第一次在她身上看到真正的自信。',
              effect: { trust: 5, mental: 4 },
            },
            {
              studentLine: '最近不怎么失眠了。可能是因为我终于不害怕了。',
              reaction: '她合上练习册，对你露出了一个平静的微笑。',
              effect: { trust: 6, mental: 6 },
            },
            {
              studentLine: '那本小说……我决定高考完了再继续写。现在先全力以赴。',
              reaction: '她把笔记本小心地放进书包最里层，像是在存放一个约定。',
              effect: { trust: 8, mental: 5 },
            },
          ],
        },
      },
    },
    // 2. 陈浩然 - 体育保送 vs 高考
    2: {
      paths: ['sports_recommendation', 'gaokao'],
      topics: {
        chr_sports_s1: {
          id: 'chr_sports_s1',
          name: '聊聊保送名额的事',
          stage: 1,
          path: 'sports_recommendation',
          unlock: { trust: 40 },
          pathRelated: true,
          responses: [
            {
              studentLine: '保送？教练说我有戏，但文化课是硬伤啊。',
              reaction: '他挠了挠头，笑得有些无奈。你知道，他不是不想学，是真的学不进去。',
              effect: { trust: 3, mental: 0 },
            },
            {
              studentLine: '老师，保送的话文化课要多少分？我能过吗？',
              reaction: '他的眼神里第一次出现了认真的计算——他在评估自己。',
              effect: { trust: 6, mental: 1 },
            },
            {
              studentLine: '其实我爸一直想让我走体育这条路……但我有时候会想，如果我不是体育生呢？',
              reaction: '他难得地收起了笑容，眼神看向窗外操场。你感觉到他心里的矛盾。',
              effect: { trust: 10, mental: -1 },
            },
          ],
          options: [
            { text: '你的体育天赋不该被浪费', pathEffect: 'sports_recommendation', effects: { trust: 4, mental: 2 } },
            { text: '你有没有想过不走体育？', pathEffect: null, effects: { trust: 5, mental: 1 } },
            { text: '不管哪条路，文化课都不能放弃', pathEffect: null, effects: { trust: 3, mental: 1 } },
          ],
        },
        chr_sports_s2: {
          id: 'chr_sports_s2',
          name: '你真正想要的是什么？',
          stage: 2,
          path: 'sports_recommendation',
          unlock: { trust: 55 },
          pathRelated: true,
          pathLocked: 'sports_recommendation',
          responses: [
            {
              studentLine: '老师您知道吗……我其实挺喜欢画画的。但我爸说那不务正业。',
              reaction: '他的声音很小，像是说出了一直藏在心里的秘密。',
              effect: { trust: 8, mental: 3 },
            },
            {
              studentLine: '打篮球的时候我很快乐，但画画的时候……那种快乐不一样。更安静，但是更深。',
              reaction: '他说这话的时候，手里无意识地转着笔。你突然想起他秘密里那句"其实很喜欢画画"。',
              effect: { trust: 12, mental: 5 },
            },
            {
              studentLine: '但如果走体育保送，我爸会很高兴……他已经为我付出了太多了。',
              reaction: '他的笑容消失了。你第一次看到陈浩然不笑的样子——那是一张疲惫的、懂事的脸。',
              effect: { trust: 15, mental: -2 },
            },
          ],
          options: [
            { text: '保送能让你爸放心，但画画能让你快乐', pathEffect: null, effects: { trust: 5, mental: 3 } },
            {
              text: '走体育保送，画画可以当爱好',
              pathEffect: 'sports_recommendation',
              effects: { trust: 3, mental: -1 },
            },
            { text: '你爸会理解你的', pathEffect: null, effects: { trust: 6, mental: 4 } },
          ],
        },
        chr_sports_s3: {
          id: 'chr_sports_s3',
          name: '确认发展方向',
          stage: 3,
          path: 'sports_recommendation',
          unlock: { trust: 60 },
          pathRelated: true,
          pathLocked: 'sports_recommendation',
          commitPrompt: true,
          responses: [
            {
              studentLine: '老师，我决定了。走保送。',
              reaction: '他的声音很平静，但你看到他的手攥得很紧——这个决定并不轻松。',
              effect: { trust: 5, mental: 0 },
            },
            {
              studentLine: '我爸听到以后……哭了。他说对不起我，说没能给我更好的选择。',
              reaction: '他说这话的时候眼眶红了，但很快用手背抹了一把。',
              effect: { trust: 10, mental: 3 },
            },
            {
              studentLine: '画画的事……以后再说吧。至少现在我知道，有人会支持我画画。',
              reaction: '他看了你一眼，笑了。那个笑比平时所有的笑都真诚。',
              effect: { trust: 14, mental: 6 },
            },
          ],
          options: [
            {
              text: '保送这条路，我陪你走到底',
              pathEffect: 'sports_recommendation',
              effects: { trust: 8, mental: 4 },
              commitPath: true,
            },
            { text: '画画的事也不用放弃', pathEffect: null, effects: { trust: 5, mental: 5 } },
          ],
        },
        chr_sports_s4: {
          id: 'chr_sports_s4',
          name: '保送准备进展',
          stage: 4,
          path: 'sports_recommendation',
          pathRelated: true,
          pathLocked: 'sports_recommendation',
          pathStage: 'committed',
          responses: [
            {
              studentLine: '老师！省赛拿了第二！教练说稳了！',
              reaction: '他兴奋得差点把你抱起来，被你一巴掌拍开后笑得合不拢嘴。',
              effect: { trust: 5, mental: 8 },
            },
            {
              studentLine: '文化课我还在补……虽然头疼，但有目标就不一样了。',
              reaction: '他皱着眉翻着英语单词本，但那股认真劲让你差点没认出来。',
              effect: { trust: 4, mental: 3 },
            },
            {
              studentLine: '老师，等保送搞定了，您教我画画好不好？',
              reaction: '他的眼睛亮得像星星。你知道这个承诺比任何保送通知书都重要。',
              effect: { trust: 10, mental: 8 },
            },
          ],
        },
        chr_gaokao_s1: {
          id: 'chr_gaokao_s1',
          name: '如果不走体育呢？',
          stage: 1,
          path: 'gaokao',
          unlock: { trust: 50 },
          pathRelated: true,
          responses: [
            {
              studentLine: '不走体育？那我靠什么考大学？文化课那点分……',
              reaction: '他自嘲地笑了笑，但你听出了笑声背后的恐慌。',
              effect: { trust: 3, mental: -2 },
            },
            {
              studentLine: '老师您是认真的？您觉得我还能抢救一下？',
              reaction: '他的眼神里闪过一丝你从未见过的认真——好像有什么被点燃了。',
              effect: { trust: 8, mental: 3 },
            },
            {
              studentLine: '……如果我高考能考好，是不是就不用什么都听我爸的了？',
              reaction: '他的声音很轻。你突然意识到——这个大大咧咧的男孩，其实一直在为别人活着。',
              effect: { trust: 12, mental: 5 },
            },
          ],
          options: [
            { text: '你绝对可以，老师帮你补课', pathEffect: 'gaokao', effects: { trust: 6, mental: 4 } },
            { text: '这条路很辛苦，你想好了吗？', pathEffect: null, effects: { trust: 3, mental: 0 } },
            { text: '先试一个月看看效果', pathEffect: null, effects: { trust: 4, mental: 2 } },
          ],
        },
        chr_gaokao_s2: {
          id: 'chr_gaokao_s2',
          name: '补课计划',
          stage: 2,
          path: 'gaokao',
          unlock: { trust: 55 },
          pathRelated: true,
          pathLocked: 'gaokao',
          responses: [
            {
              studentLine: '老师您布置的题我做了……虽然错了一半。但至少没放弃。',
              reaction: '他不好意思地挠着头，但你能看到他练习册上密密麻麻的笔迹。',
              effect: { trust: 5, mental: 3 },
            },
            {
              studentLine: '篮球队的兄弟问我怎么不训练了……我说我在干一件更酷的事。',
              reaction: '他咧嘴笑了，那是一种全新的笑容——不是掩饰，是真的觉得自己在做一件有意义的事。',
              effect: { trust: 8, mental: 5 },
            },
            {
              studentLine: '老师，我上次小测英语及格了！及格了！我初中之后就没及格过！',
              reaction: '他激动得在教室里跳了起来，全班同学都看着他笑。你也被他的快乐感染了。',
              effect: { trust: 12, mental: 10 },
            },
          ],
          options: [
            { text: '看到没？你比你自己以为的强多了', pathEffect: 'gaokao', effects: { trust: 6, mental: 6 } },
            { text: '继续保持，别松懈', pathEffect: null, effects: { trust: 3, mental: 2 } },
            { text: '及格只是起点，你还能更好', pathEffect: null, effects: { trust: 4, mental: 3 } },
          ],
        },
      },
    },
    // 5. 沈知夏 - 艺考/文学 vs 文科高考
    5: {
      paths: ['art_exam', 'gaokao'],
      topics: {
        szx_art_s1: {
          id: 'szx_art_s1',
          name: '聊聊你的写作',
          stage: 1,
          path: 'art_exam',
          unlock: { trust: 45 },
          pathRelated: true,
          responses: [
            {
              studentLine: '我……就是随便写写。没什么特别的。',
              reaction: '她的手指绞着衣角，头埋得很低。但你知道——她的笔记本里藏着另一个世界。',
              effect: { trust: 2, mental: 1 },
            },
            {
              studentLine: '老师，您真的觉得我写得好吗？我爸说写东西是不务正业……',
              reaction: '她的声音越来越小，但你听出了那句话里的痛——不是不被认可，而是被最亲的人否定。',
              effect: { trust: 7, mental: -2 },
            },
            {
              studentLine: '我在网上发表了一些小说……有读者给我写信，说我的文字治愈了他们。',
              reaction:
                '她红着脸把手机递给你看，屏幕上是一封长长的读者来信。她的手在抖，但眼睛里有一种你从未见过的光。',
              effect: { trust: 15, mental: 6 },
            },
          ],
          options: [
            { text: '你的文字有力量，不要放弃', pathEffect: 'art_exam', effects: { trust: 6, mental: 5 } },
            { text: '写作可以当爱好，高考还是第一位', pathEffect: 'gaokao', effects: { trust: 2, mental: -2 } },
            { text: '你有没有想过走文学方向？', pathEffect: 'art_exam', effects: { trust: 5, mental: 3 } },
          ],
        },
        szx_art_s2: {
          id: 'szx_art_s2',
          name: '关于文理科的选择',
          stage: 2,
          path: 'art_exam',
          unlock: { trust: 55 },
          pathRelated: true,
          pathLocked: 'art_exam',
          responses: [
            {
              studentLine: '老师，我物理和数学真的学不好了……每次考试我都想哭。',
              reaction: '她的眼圈又红了，但这次她没有忍——这是进步。',
              effect: { trust: 5, mental: -2 },
            },
            {
              studentLine: '如果走文科的话……语文和英语我有信心。但我爸说"学文科没出路"。',
              reaction: '她咬着嘴唇，手指无意识地在桌面上写着什么。你凑近一看——是一句诗的开头。',
              effect: { trust: 8, mental: -1 },
            },
            {
              studentLine: '老师……如果我选了文科，是不是就等于承认自己理科不行了？是不是就等于认输了？',
              reaction: '她抬起头看着你，眼眶红红的，但眼神里有一种倔强——她不想认输，但她更想做自己。',
              effect: { trust: 12, mental: 2 },
            },
          ],
          options: [
            { text: '选择擅长的事不是认输，是聪明', pathEffect: 'art_exam', effects: { trust: 5, mental: 4 } },
            { text: '你爸说的不一定对，你要听自己的', pathEffect: 'art_exam', effects: { trust: 8, mental: 6 } },
            { text: '不管选什么，别放弃写作', pathEffect: null, effects: { trust: 6, mental: 5 } },
          ],
        },
        szx_art_s3: {
          id: 'szx_art_s3',
          name: '做自己的勇气',
          stage: 3,
          path: 'art_exam',
          unlock: { trust: 65 },
          pathRelated: true,
          pathLocked: 'art_exam',
          commitPrompt: true,
          responses: [
            {
              studentLine: '老师，我想好了。我要走文科……我想考中文系。',
              reaction: '她说这话的时候，眼泪已经在眼眶里打转，但她没有让它掉下来。你第一次看到沈知夏勇敢的样子。',
              effect: { trust: 8, mental: 5 },
            },
            {
              studentLine:
                '我跟爸爸说了……他很生气，摔了杯子。但后来他给我发了一条短信："爸爸不是不让你写，是怕你吃苦。"',
              reaction: '她把手机递给你看，短信的最后写着"你开心就好"。她终于没忍住，哭了出来——但是是笑着哭的。',
              effect: { trust: 15, mental: 10 },
            },
            {
              studentLine: '老师……谢谢您。如果不是您一直跟我说那些话，我可能一辈子都不敢做自己。',
              reaction: '她哭得稀里哗啦的，但嘴角是翘的。你伸手拍了拍她的肩膀，什么话都不需要说了。',
              effect: { trust: 18, mental: 12 },
            },
          ],
          options: [
            {
              text: '全力支持你走文学方向',
              pathEffect: 'art_exam',
              effects: { trust: 10, mental: 8 },
              commitPath: true,
            },
            { text: '你爸爸最终会理解的', pathEffect: null, effects: { trust: 6, mental: 5 } },
            { text: '这条路你一定会走得很漂亮', pathEffect: null, effects: { trust: 8, mental: 6 } },
          ],
        },
        szx_art_s4: {
          id: 'szx_art_s4',
          name: '文学方向准备进展',
          stage: 4,
          path: 'art_exam',
          pathRelated: true,
          pathLocked: 'art_exam',
          pathStage: 'committed',
          responses: [
            {
              studentLine: '老师，我语文模考全班第一了！而且是年级第三！',
              reaction: '她跑过来找你的时候，脸上是你从未见过的、毫无阴影的笑容。那个总是红着眼圈的姑娘，终于笑了。',
              effect: { trust: 6, mental: 8 },
            },
            {
              studentLine: '我把之前在网上写的小说整理了一下，准备投一个文学奖。',
              reaction: '她的眼神坚定而温柔，像是终于找到了自己在世界上的位置。',
              effect: { trust: 8, mental: 6 },
            },
            {
              studentLine: '老师……您知道吗？有读者给我写信说，"谢谢你没有放弃写作"。',
              reaction: '她笑着把信递给你看，眼角还有泪痕。"但其实是我要谢谢您——谢谢您没有让我放弃自己。"',
              effect: { trust: 15, mental: 12 },
            },
          ],
        },
      },
    },
    // 7. 黄诗琪 - 出国 vs 留下高考
    7: {
      paths: ['study_abroad', 'gaokao'],
      topics: {
        hsq_abroad_s1: {
          id: 'hsq_abroad_s1',
          name: '聊聊出国的事',
          stage: 1,
          path: 'study_abroad',
          unlock: { trust: 45 },
          pathRelated: true,
          responses: [
            {
              studentLine: '出国？反正我爸妈都安排好了，我有什么好说的。',
              reaction: '她的语气里带着赌气的味道，不像真的无所谓。',
              effect: { trust: 2, mental: -1 },
            },
            {
              studentLine: '老师您知道吗……其实我英语挺好的，出国念书也不是不行。但我就是不想听他们安排。',
              reaction: '她撇了撇嘴，但你能听出她的矛盾——她不是抗拒出国，是抗拒被安排。',
              effect: { trust: 7, mental: 0 },
            },
            {
              studentLine: '我有时候也会想……出去看看世界是什么样的。但我怕一个人。',
              reaction:
                '她的声音突然小了下去。你第一次在她身上看到"害怕"这种情绪——这个看似什么都不在乎的女孩，其实很孤独。',
              effect: { trust: 12, mental: -2 },
            },
          ],
          options: [
            { text: '出国不一定是坏事，也许能找到自己', pathEffect: 'study_abroad', effects: { trust: 5, mental: 3 } },
            { text: '你怕的不是出国，是离开朋友们吧', pathEffect: null, effects: { trust: 8, mental: 2 } },
            { text: '如果你不想去，可以不走', pathEffect: 'gaokao', effects: { trust: 6, mental: 4 } },
          ],
        },
        hsq_abroad_s2: {
          id: 'hsq_abroad_s2',
          name: '你真正不想走的原因是什么？',
          stage: 2,
          path: 'study_abroad',
          unlock: { trust: 60 },
          pathRelated: true,
          pathLocked: 'study_abroad',
          responses: [
            {
              studentLine: '其实……我不是不想出国。我是怕走了以后，就再也回不来了。',
              reaction: '她的声音很轻，眼睛看着窗外。你突然明白了——她怕的不是出国，而是失去现在拥有的一切。',
              effect: { trust: 8, mental: -2 },
            },
            {
              studentLine: '我爸妈离婚了以后，这个班是我唯一觉得有归属感的地方。',
              reaction: '她的眼圈红了，但没有哭。她拨弄着自己的指甲，假装很轻松。',
              effect: { trust: 14, mental: -3 },
            },
            {
              studentLine: '老师……如果我走了，您会记得我吗？',
              reaction: '她转过头来看着你，那双平时总是笑嘻嘻的眼睛里，盛满了孤独。',
              effect: { trust: 18, mental: 2 },
            },
          ],
          options: [
            { text: '你永远是我班上的学生，走到哪都是', pathEffect: null, effects: { trust: 10, mental: 8 } },
            {
              text: '出国不是离开，是带着这里的一切去远方',
              pathEffect: 'study_abroad',
              effects: { trust: 8, mental: 6 },
            },
            { text: '你可以自己决定', pathEffect: null, effects: { trust: 5, mental: 3 } },
          ],
        },
        hsq_abroad_s3: {
          id: 'hsq_abroad_s3',
          name: '关于出国的最终决定',
          stage: 3,
          path: 'study_abroad',
          unlock: { trust: 70 },
          pathRelated: true,
          commitPrompt: true,
          responses: [
            {
              studentLine: '老师，我想好了。我接受出国。但不是因为我爸妈安排——是因为我想去看看。',
              reaction: '她说话的时候嘴角带着笑，但眼泪也掉了下来。这是你第一次看到她又哭又笑的样子——那是释然。',
              effect: { trust: 10, mental: 8 },
            },
            {
              studentLine: '我跟爸爸说了，"我可以走，但我自己选学校"。他居然同意了。',
              reaction: '她笑得有点得意，又有点意外。这是她第一次在家庭关系中争取到了主动权。',
              effect: { trust: 12, mental: 6 },
            },
            {
              studentLine: '老师……我走之前，能再跟您聊一次吗？我想记住这种感觉。',
              reaction:
                '她的声音很温柔，像是在说一个约定。你知道，这个曾经用笑容掩饰孤独的女孩，终于学会了对自己诚实。',
              effect: { trust: 18, mental: 10 },
            },
          ],
          options: [
            {
              text: '我支持你的选择，一路顺风',
              pathEffect: 'study_abroad',
              effects: { trust: 10, mental: 8 },
              commitPath: true,
            },
            { text: '不管在哪，都要做自己', pathEffect: null, effects: { trust: 8, mental: 6 } },
            { text: '这里永远是你的家', pathEffect: null, effects: { trust: 8, mental: 10 } },
          ],
        },
        hsq_abroad_s4: {
          id: 'hsq_abroad_s4',
          name: '出国准备进展',
          stage: 4,
          path: 'study_abroad',
          pathRelated: true,
          pathLocked: 'study_abroad',
          pathStage: 'committed',
          responses: [
            {
              studentLine: '老师，我雅思考了 7.5！连我爸都吓了一跳！',
              reaction: '她得意地扬着成绩单，笑容里第一次没有伪装。',
              effect: { trust: 6, mental: 8 },
            },
            {
              studentLine: '我选了一个有文学课的专业……我爸没反对。',
              reaction: '她有点不好意思地吐了吐舌头，但眼神很坚定。',
              effect: { trust: 8, mental: 6 },
            },
            {
              studentLine: '老师，我走的那天您一定要来送我。不许不来。',
              reaction: '她佯装凶巴巴的样子，但眼圈已经红了。你知道这句话的分量。',
              effect: { trust: 15, mental: 8 },
            },
          ],
        },
        hsq_gaokao_s1: {
          id: 'hsq_gaokao_s1',
          name: '如果不出国呢？',
          stage: 1,
          path: 'gaokao',
          unlock: { trust: 50 },
          pathRelated: true,
          responses: [
            {
              studentLine: '不出国？那我爸会疯的。他已经跟所有人说了他女儿要出国。',
              reaction: '她的语气里带着一种你很少在她身上看到的东西——愤怒。',
              effect: { trust: 5, mental: -1 },
            },
            {
              studentLine: '老师……其实我不想走。我想留下来。但我不敢说。',
              reaction: '她的声音很轻，但每个字都咬得很清楚。这是她第一次说出自己的真实想法。',
              effect: { trust: 12, mental: 3 },
            },
            {
              studentLine: '如果我高考考得好……是不是就有理由留下来了？',
              reaction: '她的眼睛里有了光——不是平时那种八卦的兴奋，而是一种真正的、带着希望的渴望。',
              effect: { trust: 15, mental: 5 },
            },
          ],
          options: [
            { text: '留下来，我帮你备考', pathEffect: 'gaokao', effects: { trust: 8, mental: 6 } },
            { text: '你确定你爸能接受？', pathEffect: null, effects: { trust: 3, mental: -1 } },
            { text: '先别急着决定，好好想想', pathEffect: null, effects: { trust: 4, mental: 1 } },
          ],
        },
        hsq_gaokao_s2: {
          id: 'hsq_gaokao_s2',
          name: '怎么跟爸爸开口',
          stage: 2,
          path: 'gaokao',
          unlock: { trust: 60 },
          pathRelated: true,
          pathLocked: 'gaokao',
          responses: [
            {
              studentLine: '老师……我跟我爸说了。他摔门走了。',
              reaction: '她的眼睛红红的，但没有哭。她的下巴抬得很高，像是在用全部的力气撑住自己。',
              effect: { trust: 8, mental: -4 },
            },
            {
              studentLine: '后来我妈打电话来了……她说，"你想好了就去考吧，妈支持你"。',
              reaction: '她说到妈妈的时候，眼泪终于掉了下来。但那个泪里，有被理解的温暖。',
              effect: { trust: 14, mental: 6 },
            },
            {
              studentLine: '我爸三天没跟我说话。但今天早上……他给我做了一碗面。什么话都没说，就是端了一碗面过来。',
              reaction: '她笑着哭了。你知道那碗面意味着什么。',
              effect: { trust: 18, mental: 10 },
            },
          ],
          options: [
            { text: '你爸是爱你的，只是不会表达', pathEffect: null, effects: { trust: 6, mental: 6 } },
            { text: '你做得很勇敢', pathEffect: 'gaokao', effects: { trust: 8, mental: 5 } },
            { text: '接下来的路，我陪你走', pathEffect: null, effects: { trust: 10, mental: 8 } },
          ],
        },
        hsq_gaokao_s3: {
          id: 'hsq_gaokao_s3',
          name: '确定走高考方向',
          stage: 3,
          path: 'gaokao',
          unlock: { trust: 65 },
          pathRelated: true,
          pathLocked: 'gaokao',
          commitPrompt: true,
          responses: [
            {
              studentLine: '老师，我不走了。我要留下来，自己考。',
              reaction: '她说这话的时候，没有平时那种轻飘飘的语气。每个字都重得像是用全部力气说出来的。',
              effect: { trust: 8, mental: 6 },
            },
            {
              studentLine: '我英语底子好，语文也不差。数学嘛……有您帮我补，我不信考不上。',
              reaction: '她难得地露出了认真的表情。你第一次看到黄诗琪不嘻嘻哈哈的样子——那个样子，很好看。',
              effect: { trust: 12, mental: 8 },
            },
            {
              studentLine: '老师，谢谢您没有跟我说"听爸妈的话"。',
              reaction: '她冲你眨了眨眼，笑了——那个笑里没有伪装，没有掩饰，是真正的黄诗琪。',
              effect: { trust: 16, mental: 10 },
            },
          ],
          options: [
            { text: '全力支持你留下来高考', pathEffect: 'gaokao', effects: { trust: 10, mental: 8 }, commitPath: true },
            { text: '你做了正确的选择', pathEffect: null, effects: { trust: 6, mental: 5 } },
            { text: '接下来会很辛苦，但我陪你', pathEffect: null, effects: { trust: 8, mental: 6 } },
          ],
        },
        hsq_gaokao_s4: {
          id: 'hsq_gaokao_s4',
          name: '高考冲刺进展',
          stage: 4,
          path: 'gaokao',
          pathRelated: true,
          pathLocked: 'gaokao',
          pathStage: 'committed',
          responses: [
            {
              studentLine: '老师！我英语模考 135！全班最高！',
              reaction: '她举着卷子冲过来，声音大得整栋楼都听见了。你笑着摇了摇头——这才是黄诗琪。',
              effect: { trust: 6, mental: 8 },
            },
            {
              studentLine: '数学虽然还不太行……但至少及格了。以前我连及格都不敢想。',
              reaction: '她有点不好意思地吐了吐舌头，但你能看到她练习册上贴满了错题笔记。',
              effect: { trust: 5, mental: 5 },
            },
            {
              studentLine: '我爸昨天主动问我："志愿想报哪个学校？"……老师，他好像接受了。',
              reaction: '她说这话的时候，声音有点抖，但笑容很稳定。你知道这个选择终于落地了。',
              effect: { trust: 12, mental: 10 },
            },
          ],
        },
      },
    },
  },

  // 通用路径引导话题（所有学生共享）
  pathGuideTopics: {
    path_guide_generic: {
      id: 'path_guide_generic',
      name: '帮他/她理清未来方向',
      pathRelated: true,
      responses: [
        {
          studentLine: '未来？……没想过。走一步看一步呗。',
          reaction: '他/她的语气里带着迷茫，你意识到这个孩子需要有人帮他/她理清方向。',
          effect: { trust: 2, mental: 1 },
        },
        {
          studentLine: '老师，您说我以后做什么比较好？',
          reaction: '他/她抬起头认真地看着你——这是第一次主动向你寻求人生建议。',
          effect: { trust: 5, mental: 2 },
        },
        {
          studentLine: '其实我有时候会想……但想了又觉得，像我这样的人，能有什么选择呢。',
          reaction: '他/她的声音低了下去。你听出了那句话背后的含义——他/她不是没有想法，是不敢想。',
          effect: { trust: 8, mental: 3 },
        },
      ],
      options: [
        { text: '不用急，我们慢慢聊', pathEffect: null, effects: { trust: 2, mental: 2 } },
        { text: '你有什么感兴趣的方向吗？', pathEffect: null, effects: { trust: 3, mental: 1 } },
        { text: '不管你选什么，老师都会支持你', pathEffect: null, effects: { trust: 5, mental: 4 } },
      ],
    },
    path_guide_deep: {
      id: 'path_guide_deep',
      name: '你觉得以后想做什么？',
      pathRelated: true,
      responses: [
        {
          studentLine: '我……其实有过一些想法。但我不敢说出来，怕被笑。',
          reaction: '他/她的眼神闪烁，你能感觉到那扇紧闭的门后面藏着真正的梦想。',
          effect: { trust: 5, mental: 2 },
        },
        {
          studentLine: '老师，如果我说了，您不会觉得我在做梦吗？',
          reaction: '他/她小心翼翼地看着你，像是随时准备缩回去的蜗牛。',
          effect: { trust: 8, mental: 3 },
        },
        {
          studentLine: '……我想好了。虽然还不确定能不能做到，但我想试试。',
          reaction: '他/她的声音虽然很轻，但眼神里有了光。你知道，他/她终于准备好面对自己了。',
          effect: { trust: 12, mental: 6 },
        },
      ],
    },
  },

  // 路径时间窗口（超过此天数后路径自动锁定为 gaokao）
  pathDeadlines: {
    competition: 60,
    study_abroad: 100,
    sports_recommendation: 120,
    art_exam: 130,
    gaokao: 150,
    vocational: 150,
  },

  // 检查路径话题是否解锁
  _isPathTopicUnlocked(topic, devPath, trust, insightLevel) {
    // 基础解锁条件
    if (topic.unlock) {
      if (topic.unlock.trust && trust < topic.unlock.trust) return false;
      if (topic.unlock.insight && insightLevel < topic.unlock.insight) return false;
    }
    // pathLocked: 要求 leaningPath 或 path 匹配
    if (topic.pathLocked) {
      const currentLean = devPath.leaningPath;
      const currentPath = devPath.path;
      if (currentLean !== topic.pathLocked && currentPath !== topic.pathLocked) return false;
    }
    // pathStage: 'committed' 要求路径已确定
    if (topic.pathStage === 'committed') {
      if (devPath.stage !== 'committed' && devPath.stage !== 'final') return false;
    }
    return true;
  },

  // 获取结束语
  getClosing(studentId, effect) {
    const studentData = this.students[studentId];
    if (!studentData) return '';

    if (effect.trust > 5) return studentData.closings.positive;
    if (effect.trust < -3) return studentData.closings.negative;
    return studentData.closings.neutral;
  },

  // ===== 深度对话数据（多轮对话树）=====
  // 由 deepTalksData.js 提供，每个秘密对应一组多轮对话
  // 数据结构见 deepTalksData.js 顶部注释
  deepTalks: deepTalksData,

  // 按 secretKey 获取深度对话树
  getDeepTalk(secretKey) {
    return deepTalksData[secretKey] || null;
  },
};
