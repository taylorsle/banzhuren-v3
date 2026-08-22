// 班主任模拟器·周剧情片段库
// 6个状态字段 × 4-5档位 × 2-3个备选片段 = 共约78个片段
// 每周从最高优先级的字段中选 top 4 片段，组合成本周剧情
// 字段值档位：critical(0-20) | low(21-40) | mid(41-60) | good(61-80) | great(81-100)
// disciplineLevel 4档: chaos(0-25) | loose(26-50) | orderly(51-75) | strict(76-100)
// avgMentalHealth 4档: crisis(0-25) | low(26-45) | normal(46-70) | good(71-100)
// avgTrust 4档: distant(0-25) | polite(26-50) | trust(51-75) | deep(76-100)

export const storyFragments = {
  // ============= 1. cohesion 班级凝聚力 (5档) =============
  cohesion: {
    critical: [
      {
        id: 'coh_critical_1',

        mood: 'negative',
        text: '课间教室里传来争吵声，两个学生因为座位问题差点动手。其他同学冷眼旁观，没有人上前劝。',
      },
      {
        id: 'coh_critical_2',

        mood: 'negative',
        text: '午饭时间到了，几个小团体各自围着桌子，几乎没人跟班里的"边缘人"说话。你站在教室门口，看着这种割裂的局面，心情有些沉重。',
      },
      {
        id: 'coh_critical_3',

        mood: 'negative',
        text: '今天体育课自由活动，本该是大家放松的时间，结果好几个学生独自坐在教室里不愿出去。班级里弥漫着一种说不清的疏离感。',
      },
    ],
    low: [
      {
        id: 'coh_low_1',

        mood: 'negative',
        text: '课间教室里异常安静，每个人都低着头看手机或发呆，缺少互动。',
      },
      {
        id: 'coh_low_2',

        mood: 'negative',
        text: '走廊里看见几个学生结伴走，但跟班里其他人几乎不打招呼。各过各的，互不相干。',
      },
      {
        id: 'coh_low_3',

        mood: 'negative',
        text: '今天的值日表贴出来，没人主动认领，最后只能你一个个点名。大家都有些敷衍。',
      },
    ],
    mid: [
      {
        id: 'coh_mid_1',

        mood: 'neutral',
        text: '班级运转正常，没什么特别氛围，也没什么特别问题。',
      },
      {
        id: 'coh_mid_2',

        mood: 'neutral',
        text: '课间有学生聊天、有学生做题、有学生趴着休息。各干各的，相安无事。',
      },
      {
        id: 'coh_mid_3',

        mood: 'neutral',
        text: '今天走廊里学生见到你会点头问好，但也就仅此而已，不远不近。',
      },
    ],
    good: [
      {
        id: 'coh_good_1',

        mood: 'positive',
        text: '课间有学生自发组织讨论数学题，几个人围着黑板比划，气氛挺不错。',
      },
      {
        id: 'coh_good_2',

        mood: 'positive',
        text: '今天有个学生主动帮你把作业本搬到办公室，跑了一趟气喘吁吁的，笑得很开心。',
      },
      {
        id: 'coh_good_3',

        mood: 'positive',
        text: '走廊里经过时，听见学生们在讨论周末要不要一起去看电影，这种自然的同学情挺让人欣慰的。',
      },
    ],
    great: [
      {
        id: 'coh_great_1',

        mood: 'positive',
        text: '今天有个学生感冒发烧，几个同学主动帮他抄笔记、买药，照顾得无微不至。班级像个小集体了。',
      },
      {
        id: 'coh_great_2',

        mood: 'positive',
        text: '课间你经过教室，听见有学生在给后进生讲题，没老师安排，自发的。互帮互助成了习惯。',
      },
      {
        id: 'coh_great_3',

        mood: 'positive',
        text: '今天的值日，五六个学生抢着擦黑板、扫地，笑着说"今天我来得早我来"。这种氛围，真好。',
      },
    ],
  },

  // ============= 2. classGrades 班级平均分 (5档) =============
  classGrades: {
    critical: [
      {
        id: 'cg_critical_1',

        mood: 'negative',
        text: '随堂测验结果出来，你看了一眼分数，眉头紧锁——全班平均分惨不忍睹，比年级其他班差了快二十分。',
      },
      {
        id: 'cg_critical_2',

        mood: 'negative',
        text: '这次小测，全班只有三个人及格。你把试卷收上来的时候，手都微微发凉。',
      },
    ],
    low: [
      {
        id: 'cg_low_1',

        mood: 'negative',
        text: '这次测验成绩不太理想，及格率刚过一半。你看着成绩单，叹了口气。',
      },
      {
        id: 'cg_low_2',

        mood: 'negative',
        text: '小测结果出来，中等生也有一批没考好，整体在年级中处于中下游。',
      },
    ],
    mid: [
      {
        id: 'cg_low_3',

        mood: 'negative',
        text: '今天的小测成绩平稳，不上不下，班级在年级的位置也没有变化。',
      },
      {
        id: 'cg_mid_1',

        mood: 'neutral',
        text: '随堂测验的结果出来，整体正常，没什么惊喜也没什么意外。',
      },
      {
        id: 'cg_mid_2',

        mood: 'neutral',
        text: '今天批改了上次的测验卷，班级平均分跟上次持平，维持在中游水平。',
      },
    ],
    good: [
      {
        id: 'cg_good_1',

        mood: 'positive',
        text: '最近几次测验，班级平均分有所上升，年级排名也前进了一位。有几个学生的进步很明显。',
      },
      {
        id: 'cg_good_2',

        mood: 'positive',
        text: '这次小测整体不错，及格率上去了，连几个后进生都有进步。办公室里你心情舒畅。',
      },
    ],
    great: [
      {
        id: 'cg_great_1',

        mood: 'positive',
        text: '最近几次测验班级排名年级前列，物理和数学都拿了年级第一。教研会上你被校长点名表扬。',
      },
      {
        id: 'cg_great_2',

        mood: 'positive',
        text: '这几次小测班级平均分创新高，年级前十里咱们班占了六个。你看着成绩单，忍不住在办公室笑出了声。',
      },
    ],
  },

  // ============= 3. studyEnthusiasm 学习热情 (5档) =============
  studyEnthusiasm: {
    critical: [
      {
        id: 'se_critical_1',

        mood: 'negative',
        text: '上课铃响了两分钟，趴着睡的学生还有四五个。讲台上的声音被外面的蝉鸣盖过去一半。',
      },
      {
        id: 'se_critical_2',

        mood: 'negative',
        text: '今天自习课，好几个学生明目张胆地掏出手机刷视频，连遮掩都懒得遮掩了。',
      },
      {
        id: 'se_critical_3',

        mood: 'negative',
        text: '课代表把作业收上来一看，空白的比写了的还多。你站在讲台上，一时不知道该说什么。',
      },
    ],
    low: [
      {
        id: 'se_low_1',

        mood: 'negative',
        text: '教室里弥漫着一种疲惫感，自习课有三分之一的学生在发呆，真正在学习的不到一半。',
      },
      {
        id: 'se_low_2',

        mood: 'negative',
        text: '上课的时候，学生虽然都坐在座位上，但眼神涣散的多，专注的少。',
      },
      {
        id: 'se_low_3',

        mood: 'negative',
        text: '今天的早读，声音稀稀拉拉的，连领读的课代表都提不起劲。',
      },
    ],
    mid: [
      {
        id: 'se_mid_1',

        mood: 'neutral',
        text: '学生正常学习，作业按时交，自习课有人在做题有人在看课外书，不好不坏。',
      },
      {
        id: 'se_mid_2',

        mood: 'neutral',
        text: '今天的早读，读书声稀稀拉拉但也不算太差，听写的时候大多数人能跟上。',
      },
      {
        id: 'se_mid_3',

        mood: 'neutral',
        text: '课堂上学生基本能跟上进度，但主动举手回答问题的还是那几个熟悉的面孔。',
      },
    ],
    good: [
      {
        id: 'se_good_1',

        mood: 'positive',
        text: '自习课你从后门看了一眼，绝大多数学生都在低头做题，整间教室只有翻书和笔尖划过纸面的声音。',
      },
      {
        id: 'se_good_2',

        mood: 'positive',
        text: '今天的早读声音比前两周洪亮多了，课代表反映作业完成率也明显上升。',
      },
      {
        id: 'se_good_3',

        mood: 'positive',
        text: '上课的时候举手的人多了，连平时不爱说话的学生也开始主动回答问题。',
      },
    ],
    great: [
      {
        id: 'se_great_1',

        mood: 'positive',
        text: '课间你从走廊过，看见教室里一半的学生在讨论题目，连上厕所的人都少了，紧迫感很强。',
      },
      {
        id: 'se_great_2',

        mood: 'positive',
        text: '今天晚自习结束，还有七八个学生留在教室里加练，值日生催了三遍才走。',
      },
      {
        id: 'se_great_3',

        mood: 'positive',
        text: '走廊里贴着学生自己写的"倒计时 X 天"，有人在上面用红笔又划掉了几天。冲刺的氛围已经起来了。',
      },
    ],
  },

  // ============= 4. disciplineLevel 纪律状况 (4档) =============
  disciplineLevel: {
    chaos: [
      {
        id: 'dl_chaos_1',

        mood: 'negative',
        text: '上课铃响了两分钟，教室里还像菜市场，有人在聊天，有人在扔东西，有人在补昨天的作业。',
      },
      {
        id: 'dl_chaos_2',

        mood: 'negative',
        text: '今天在走廊里看到两个学生推搡，围了一圈看热闹的，没人上去劝。',
      },
    ],
    loose: [
      {
        id: 'dl_loose_1',

        mood: 'negative',
        text: '自习课传纸条的现象又出现了，前后排递来递去。',
      },
      {
        id: 'dl_loose_2',

        mood: 'negative',
        text: '今天的课，有几个学生在底下小声说话，被你点名一次才安静下来，过五分钟又开始。',
      },
      {
        id: 'dl_loose_3',

        mood: 'negative',
        text: '上课的时候，有人偷偷拿出手机看了一下又塞回去，以为没人看见。',
      },
    ],
    orderly: [
      {
        id: 'dl_orderly_1',

        mood: 'neutral',
        text: '今天课堂秩序井然，回答问题时举手规范，课间休息也安安静静的。',
      },
      {
        id: 'dl_orderly_2',

        mood: 'neutral',
        text: '今天的自习课没人交头接耳，作业的写作业的写题，整个教室很有秩序。',
      },
      {
        id: 'dl_orderly_3',

        mood: 'neutral',
        text: '你从后门悄悄看了一眼，自习课纪律很好，几乎没人开小差。',
      },
    ],
    strict: [
      {
        id: 'dl_strict_1',

        mood: 'positive',
        text: '今天你临时调课，班里没有一个学生发出异议，自习课也是该干嘛干嘛，没人管也秩序井然。',
      },
      {
        id: 'dl_strict_2',

        mood: 'positive',
        text: '你刚从走廊经过，看见课代表已经把作业整整齐齐码好放在讲台上了。不用催、不用管，班里已经有这个氛围了。',
      },
    ],
  },

  // ============= 5. avgMentalHealth 心理健康 (4档) =============
  avgMentalHealth: {
    crisis: [
      {
        id: 'mh_crisis_1',

        mood: 'negative',
        text: '你注意到几个学生眼圈发黑，坐在座位上一脸疲惫，看上去很久没睡好的样子。',
      },
      {
        id: 'mh_crisis_2',

        mood: 'negative',
        text: '今天早操，有两个学生请了病假去看医生，班里请假的人明显比平时多。',
      },
      {
        id: 'mh_crisis_3',

        mood: 'negative',
        text: '最近好几个学生跟你说"睡不着""吃不下饭"，你能感觉到班里弥漫着一种压抑的情绪。',
      },
    ],
    low: [
      {
        id: 'mh_low_1',

        mood: 'negative',
        text: '课间你经过，看见几个学生趴在桌上，看着心事重重的样子，似乎有什么东西压在心上。',
      },
      {
        id: 'mh_low_2',

        mood: 'negative',
        text: '今天有学生主动找你，说最近总提不起劲，做什么都觉得累。你心里咯噔一下。',
      },
      {
        id: 'mh_low_3',

        mood: 'negative',
        text: '今天的课堂上，有几个学生明显心不在焉，眼神飘忽，作业也写得潦草。',
      },
    ],
    normal: [
      {
        id: 'mh_normal_1',

        mood: 'neutral',
        text: '学生精神状态整体尚可，课间有说有笑，自习课也能集中注意力。',
      },
      {
        id: 'mh_normal_2',

        mood: 'neutral',
        text: '今天看见几个学生课间在走廊晒太阳聊天，看起来情绪还不错。',
      },
      {
        id: 'mh_normal_3',

        mood: 'neutral',
        text: '早上学生到教室的时候，大多能笑着跟同学打招呼，气氛不算压抑。',
      },
    ],
    good: [
      {
        id: 'mh_good_1',

        mood: 'positive',
        text: '今天课间操的时候，队伍里有学生主动给旁边的人递水、有说有笑，整个班的精神面貌不错。',
      },
      {
        id: 'mh_good_2',

        mood: 'positive',
        text: '早读的时候你看了一眼，学生的眼睛都挺亮，没有萎靡不振的样子。',
      },
      {
        id: 'mh_good_3',

        mood: 'positive',
        text: '最近学生精神状态整体不错，下课还能听到有人在唱歌、开玩笑。',
      },
    ],
  },

  // ============= 6. avgTrust 信任度 (4档) =============
  avgTrust: {
    distant: [
      {
        id: 'tr_distant_1',

        mood: 'negative',
        text: '今天你走进教室，本来在聊天的几个学生立刻安静下来，有人甚至往后退了半步。',
      },
      {
        id: 'tr_distant_2',

        mood: 'negative',
        text: '走廊上遇到学生，对方只是匆匆点个头就加快脚步走开了，跟你说话像躲瘟神一样。',
      },
      {
        id: 'tr_distant_3',

        mood: 'negative',
        text: '今天你去班里转，问学生"最近怎么样"，几个人都是"还行""没事"，再问就沉默了。',
      },
    ],
    polite: [
      {
        id: 'tr_polite_1',

        mood: 'neutral',
        text: '走廊上遇到学生，对方会停下来礼貌地问好，但也就是问好而已，不会多聊。',
      },
      {
        id: 'tr_polite_2',

        mood: 'neutral',
        text: '课间你去教室，学生跟你打招呼时语气客气但保持着距离，不会主动找你说话。',
      },
    ],
    trust: [
      {
        id: 'tr_trust_1',

        mood: 'positive',
        text: '今天有学生主动来办公室找你，说想跟你聊聊最近家里的一些事。这是他第一次主动开口。',
      },
      {
        id: 'tr_trust_2',

        mood: 'positive',
        text: '课间你刚进教室，就有学生凑过来问问题，问题问完还不走，又闲聊了几句。',
      },
      {
        id: 'tr_trust_3',

        mood: 'positive',
        text: '今天在走廊上遇到一个学生，对方主动跟你说"老师，谢谢你上次跟我说的那些话"。',
      },
    ],
    deep: [
      {
        id: 'tr_deep_1',

        mood: 'positive',
        text: '今天有个学生跑来办公室，红着眼眶说"老师我能不能跟您说点事"，坐下来聊了半小时，走的时候明显轻松了。',
      },
      {
        id: 'tr_deep_2',

        mood: 'positive',
        text: '最近有几个学生愿意跟你说心里话——跟父母说不出口的、对未来的迷茫、对自己的怀疑，他们愿意跟你讲。',
      },
      {
        id: 'tr_deep_3',

        mood: 'positive',
        text: '今天有学生来办公室门口站了好一会儿，进来后说"老师，我不知道该不该说，但想跟您聊聊"，你感觉到了信任的重量。',
      },
    ],
  },
};

// 桥梁片段：当两个看似矛盾的片段同时入选时插入，让叙事连贯
// 当前实现了 2 个：信任+心理危机、成绩好+热情低
export const bridgeFragments = [
  {
    id: 'bridge_trust_mh_crisis',

    mood: 'negative',
    text: '——只是他们愿意跟你说，并不代表他们自己就能扛过去。这份信任本身，也是一种负担。',
    matchFields: ['avgTrust', 'avgMentalHealth'],
    matchTiers: [
      ['deep', 'trust'],
      ['crisis', 'low'],
    ],
  },
  {
    id: 'bridge_grades_enthusiasm',

    mood: 'neutral',
    text: '——成绩单好看，但这种好看，是用疲惫换来的。',
    matchFields: ['classGrades', 'studyEnthusiasm'],
    matchTiers: [
      ['great', 'good'],
      ['critical', 'low'],
    ],
  },
];

export default storyFragments;
