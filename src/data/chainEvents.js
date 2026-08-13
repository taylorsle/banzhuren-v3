// 班主任模拟器·链式持续交互事件系统（Chain Events）
// 机制：触发周事件 → 第一次选择记录状态 → 验证周自动检查条件 → 后续事件 → 可再延续一次
// 与约定系统(pactSystem)的区别：约定系统基于考试成绩验证，链式事件基于周数+班级状态验证
// 设计原则：真实克制、只写老师能观察到的、单次数值变化不超过±5、不写内心独白

// ============ 链式事件触发（第一次选择，在周叙事队列中呈现） ============
export const chainTriggerEvents = {
  // 润喉糖：W3 触发
  throat_lozenge: {
    id: 'chain_throat_lozenge',
    type: 'throat_lozenge',
    triggerWeek: 3,
    condition: null,
    involvedStudents: [8],
    title: '讲台上的润喉糖',
    segs: [
      { type: 'scene', text: '—— 教室 · 周三早读前 ——' },
      { type: 'narrator', text: '你夹着课本走进教室，讲台上多了一样东西——一盒没拆封的润喉糖，压着张对折的纸条。展开来三个字，写得很工整："多喝水。"没署名。' },
      { type: 'narrator', text: '教室里读书声照旧，没人往这边看。你把纸条翻过来，背面也是空白的。' }
    ],
    choice: {
      prompt: '你怎么处理？',
      options: [
        {
          text: '把糖收进抽屉，什么也没说。',
          result: '你把润喉糖放进了抽屉。下午连着两节课，讲到第二节嗓子有些发紧，你摸出那盒糖剥了一片含上，没停，接着讲。前排有个女生抬了下头，又低下去了。',
          effect: {
            setChain: { type: 'throat_lozenge', firstChoice: 'silent_accept', checkWeek: 5 }
          }
        },
        {
          text: '班会上拿起来晃了晃：「谁放的？我可不客气了啊。」',
          result: '班会上你举着那盒糖晃了晃，笑着问谁放的。没人应声，但有几个人在低头憋笑。你把糖揣进兜里：「那我不客气了。」教室里的气氛松快了不少。',
          effect: {
            cohesion: 2,
            setChain: { type: 'throat_lozenge', firstChoice: 'public_joke', checkWeek: 5 }
          }
        },
        {
          text: '没碰，原样放在讲台上。',
          result: '你没动那盒糖。它在讲台上放了一整天，粉笔灰落在包装盒上。第二天早上你再来，糖不见了，讲台擦得干干净净。',
          effect: {
            setChain: { type: 'throat_lozenge', firstChoice: 'ignored', checkWeek: 5 }
          }
        }
      ]
    }
  },

  // 错题本：W5 触发（W4 第一次月考后）
  mistake_book: {
    id: 'chain_mistake_book',
    type: 'mistake_book',
    triggerWeek: 5,
    condition: (state) => (state.examCount || 0) >= 1,
    title: '错题本',
    segs: [
      { type: 'scene', text: '—— 办公室 · 年级组会 ——' },
      { type: 'narrator', text: '年级组会上，隔壁班的李老师翻着成绩单说："我让他们每周整理错题本，这周收上来看了下，还是有点效果的。"旁边几个老师点头附和。你没接话，但回去的路上想了想。' }
    ],
    choice: {
      prompt: '你怎么打算？',
      options: [
        {
          text: '全班推行，每周五收上来检查。',
          result: '你在班会上宣布了错题本制度，每周五收齐检查。有人皱了皱眉，但没人说什么。那天晚自习，你看见好几个人的桌上多了一个新本子。',
          effect: {
            studentsApply: { mental: -2 },
            setChain: { type: 'mistake_book', firstChoice: 'forced', checkWeek: 8 }
          }
        },
        {
          text: '建议大家做，自愿为主，偶尔抽查。',
          result: '你说"建议准备一个错题本，我会偶尔抽查"。下面反应平平，几个人点了点头，更多人面无表情。你也不确定有多少人真的会去做。',
          effect: {
            studentsApply: { mental: -1 },
            setChain: { type: 'mistake_book', firstChoice: 'voluntary', checkWeek: 8 }
          }
        },
        {
          text: '每个班情况不一样，不跟风，按自己的节奏来。',
          result: '你想了想，把这事放下了。隔壁班的方法未必适合自己班，与其照搬不如把现有的作业批改和试卷分析做扎实。',
          effect: {
            insightExp: 2,
            setChain: { type: 'mistake_book', firstChoice: 'skipped', checkWeek: 8 }
          }
        }
      ]
    }
  },
  zhang_haotian_stray_cat: {
    id: 'chain_zhang_haotian_stray_cat',
    type: 'zhang_haotian_stray_cat',
    triggerWeek: 14,
    condition: null,
    involvedStudents: [10],
    title: '叛逆外壳下的柔软',
    segs: [{ type: 'scene', text: '—— 教学楼后方·器材室旁 —— 周三晚自习 ——' }, { type: 'narrator', text: '晚自习巡查时，你发现张昊天的座位又空了。这已经是这周第二次了。你问同桌，同桌摇头说不知道。你沿着走廊往后门走，远远看见教学楼后面器材室的墙角蹲着个影子。' }, { type: 'narrator', text: '你走近了几步。张昊天蹲在地上，校服袖子卷到手肘，正把半根火腿肠掰碎了往地上撒。一只橘猫从墙根的纸箱里探出头，警惕地看了你一眼，又缩回去了。' }, { type: 'narrator', text: '张昊天还没发现你。他低声说了句什么，猫耳朵动了一下，又探出头来，叼走一块肠。他的嘴角有一个很小的弧度——你从没在教室里见过这个表情。' }],
    choice: { prompt: '张昊天还在喂猫，没注意到你。你怎么办？', options: [{ text: '咳嗽一声，让他知道你看见了', result: '你咳了一声。张昊天猛地站起来，下意识把火腿肠藏到身后，脸上的柔软瞬间收了起来，换成你熟悉的那副无所谓的表情。「看什么，没见过喂猫啊。」他梗着脖子说。你没有立刻发火，只是说了一句「晚自习还没结束」。他撇了撇嘴，把猫食放在纸箱旁，跟着你往回走。路上谁都没说话，但你能感觉到他一直在观察你的反应。', effect: { trust: { 10: 2 }, setChain: { type: 'zhang_haotian_stray_cat', firstChoice: 'opt1', checkWeek: 18 } } }, { text: '悄悄走开，假装没看见', result: '你退回走廊拐角，站了一会儿，等他自己回去。五分钟后他从前门溜进教室，猫腰窜到最后一排，以为没人注意。你没当场叫他，但他坐下时抬头看了一眼后窗——你正好站在那里。你们对视了一秒，他迅速别开了眼。你知道他心里在打鼓。', effect: { trust: { 10: 1 }, insightExp: 1, setChain: { type: 'zhang_haotian_stray_cat', firstChoice: 'opt2', checkWeek: 18 } } }, { text: '走过去，蹲下来看了看那只猫', result: '你走过去蹲下来。张昊天僵住了，嘴唇动了一下没说出话。你看了看纸箱里的橘猫——瘦，但毛色还行，旁边放着个塑料碗，里面是水。「你搭的？」你问。他没说话，点了一下头。「猫不能只吃火腿肠，」你说，「明天我带点猫粮放办公室，你来拿。」他愣了好几秒，喉咙里嗯了一声，声音小得几乎听不见。', effect: { trust: { 10: 4 }, cohesion: 1, setChain: { type: 'zhang_haotian_stray_cat', firstChoice: 'opt3', checkWeek: 18 } } }] }
  },
  he_mengyao_past_shadow: {
    id: 'chain_he_mengyao_past_shadow',
    type: 'he_mengyao_past_shadow',
    triggerWeek: 16,
    condition: null,
    involvedStudents: [11],
    title: '转学秘密',
    segs: [{ type: 'scene', text: '—— 教室 · 周二午休 ——' }, { type: 'narrator', text: '午休时你路过教室，看见何梦瑶坐在座位上，盯着手机屏幕，脸色发白。旁边的同学都趴着睡了，没人注意到她。' }, { type: 'narrator', text: '你走过去，她猛地把手机扣在桌上，抬头看你时眼神里闪过一丝惊恐——很快被压下去，换成了她惯常的冷淡。「没事。」她说，声音比平时低。你没追问，在她旁边的空位坐了一会儿，假装看窗。余光里，她把手机翻过来又看了一眼，然后删掉了什么东西，关了机。' }, { type: 'narrator', text: '下午第一节课，你注意到她右手一直在桌下攥着校服下摆，指节发白。整节课她没翻一页书。' }],
    choice: { prompt: '何梦瑶的状态明显不对，你怎么处理？', options: [{ text: '下课后走到她桌边，轻声问一句「还好吗？」', result: '下课铃响，你在她桌边停下，弯腰轻声问：「还好吗？」她抬头看了你一眼，嘴唇动了动，最后摇了摇头。「没事。」和上次一样的两个字，但这次声音在发抖。你直起身，说了一句「我在办公室」就走了。你走到走廊时回头，她正把脸埋进手臂里，肩膀很轻地抖了一下。', effect: { trust: { 11: 2 }, setChain: { type: 'he_mengyao_past_shadow', firstChoice: 'opt1', checkWeek: 20 } } }, { text: '不问，但让班长苏晚晴留意一下她', result: '你没有直接找何梦瑶，而是把苏晚晴叫到办公室，说何梦瑶最近状态不太好，让你留意一下。苏晚晴点头答应了。当天晚自习，你看到苏晚晴主动坐到了何梦瑶旁边，两人没怎么说话，但苏晚晴递了瓶水过去。何梦瑶接了。', effect: { trust: { 11: 1, 3: 2 }, cohesion: 2, setChain: { type: 'he_mengyao_past_shadow', firstChoice: 'opt2', checkWeek: 20 } } }, { text: '什么也不做，给她空间自己消化', result: '你决定暂时不打扰她。下午她请了假提前走了，说明天会正常来。第二天她确实来了，脸色恢复了平常的冷淡，像什么都没发生。但你知道，有些东西不会因为没人问就消失。', effect: { mental: 1, trust: { 11: -1 }, setChain: { type: 'he_mengyao_past_shadow', firstChoice: 'opt3', checkWeek: 20 } } }] }
  },
  zhou_zixuan_indie_game: {
    id: 'chain_zhou_zixuan_indie_game',
    type: 'zhou_zixuan_indie_game',
    triggerWeek: 20,
    condition: null,
    involvedStudents: [4],
    title: '独立游戏梦想',
    segs: [{ type: 'scene', text: '—— 教室 · 晚自习 ——' }, { type: 'narrator', text: '晚自习收作业时，你走到周子轩桌边。他正低着头看笔记本电脑——屏幕上是密密麻麻的代码，黑底绿字，不是课件也不是习题。他反应很快，啪地合上屏幕，但慢了半拍，你还是看到了窗口标题里有个「game」的字样。' }, { type: 'narrator', text: '「写作业。」你说。他翻了个白眼，从桌兜里抽出一张皱巴巴的数学卷子摊开，上面的字龙飞凤舞。你拿走了他的电脑——「明天来办公室拿」。' }, { type: 'narrator', text: '回到办公室，你没忍住看了一眼他电脑里打开了什么。一个独立游戏的开发界面，角色建模还没完成，但场景已经有模有样了。文件夹里有一份文档，标题是《深海回声》——项目名。文档最后一行写着：「这个游戏要在高考前做出demo。」' }],
    choice: { prompt: '周子轩在偷偷做独立游戏。你怎么处理？', options: [{ text: '第二天把电脑还他，只说了一句「别在晚自习写代码」', result: '第二天他来拿电脑时，表情防备，像是准备好了挨训。你把电脑递过去，只说了一句：「电脑拿走，晚自习别写了。」他愣了一下，接过电脑，嘴上习惯性地怼了一句「知道了，啰嗦」，但语气明显松了。走到门口时他停了一下，回头看了你一眼，又走了。你没提游戏的事，但你知道他心里在想——你是看见了还是没看见。', effect: { trust: { 4: 2 }, classGrades: 1, setChain: { type: 'zhou_zixuan_indie_game', firstChoice: 'opt1', checkWeek: 24 } } }, { text: '把他叫来，问他这个游戏是什么', result: '你让他坐下，指着屏幕上的《深海回声》问：「这个做了多久了？」他靠在椅子上，下巴一抬，像是在等你的下文——大概以为你要说「不务正业」。你没说。他沉默了几秒，忽然开口了：「半年了。一个水下探索的解谜游戏，我自己写代码，自己画美术。」语速比平时快，眼睛难得地亮了一下，然后又暗下去。他大概也意识到了自己在说什么，补了一句：「反正高考也考不好，不如做点想做的。」', effect: { trust: { 4: 3 }, insightExp: 2, setChain: { type: 'zhou_zixuan_indie_game', firstChoice: 'opt2', checkWeek: 24 } } }, { text: '把电脑还他，附一张纸条：「高考完之前，每周给你两小时」', result: '你把电脑还给他，夹了一张纸条：「电脑还你。条件：晚自习不许碰，周末给你两小时做你的事。高考前demo的事，别告诉我你是在上课时间想的。」他看完纸条，脸上的表情很复杂——有意外，有警惕，还有一点说不清的东西。他把纸条折好，放进了钱包里。这是你第一次看到周子轩不毒舌的时刻。', effect: { trust: { 4: 4 }, classGrades: -1, cohesion: 1, setChain: { type: 'zhou_zixuan_indie_game', firstChoice: 'opt3', checkWeek: 24 } } }] }
  },
  zhao_yiming_burnout: {
    id: 'chain_zhao_yiming_burnout',
    type: 'zhao_yiming_burnout',
    triggerWeek: 11,
    condition: null,
    involvedStudents: [6],
    title: '凌晨两点的灯',
    segs: [{ type: 'scene', text: '—— 教室 · 周五下午 ——' }, { type: 'narrator', text: '周五月考成绩出来了。赵一鸣的名次又退了三名。你在成绩单上看到他的数学比上次低了八分，英语也掉了。他拿到卷子的时候，你看得很清楚——他没有看分数，只是把卷子对折，对折，再对折，塞进了桌兜最里面。' }, { type: 'narrator', text: '放学后，教室里人走得差不多了。你回来拿东西，发现他还坐在座位上，面前摊着错题本，笔尖抵在纸上，一个字没写。你走近时才看到，他的本子上有一小块水渍，已经干了，纸面微微皱起。' }, { type: 'narrator', text: '他注意到你，迅速把本子翻了一页。「老师，我就走。」他站起来，动作有点僵。你看到他眼底下的青黑色比半个月前深了不少，嘴唇干裂起皮。' }],
    choice: { prompt: '赵一鸣成绩退步、状态差，你怎么介入？', options: [{ text: '「别急，坐下来聊聊」，让他先说说自己怎么看这次成绩', result: '你拉了把椅子坐在他对面，说：「别急，坐下来聊聊。」他犹豫了一下，重新坐下，手放在膝盖上，手指无意识地搓着校服裤缝。「你自己怎么看这次成绩？」你问。他张了张嘴，声音很闷：「我觉得我……已经够努力了。」说完这句，他喉咙动了一下，像是有什么东西卡在那里。你没接话，等着。他低下头：「但就是上不去。我不知道哪里出了问题。」教室很安静，窗外传来其他班学生打篮球的声音。', effect: { trust: { 6: 3 }, insightExp: 1, setChain: { type: 'zhao_yiming_burnout', firstChoice: 'opt1', checkWeek: 15 } } }, { text: '「你最近几点睡？」，直接问他的作息', result: '你没有绕弯子，直接问：「你最近几点睡？」他的目光闪了一下，手指停住了。「十一点……十一点多吧。」他说。你没出声，只是看着他。沉默了大概五秒，他的肩膀塌了一点。「……两点。」声音小得几乎听不见。「有时候两点半。」你把水杯推过去，让他喝口水。他接了，手有点抖。你没发火，也没讲道理，只是说了一句：「明天来办公室，我帮你看看时间怎么安排。」', effect: { trust: { 6: 4 }, setChain: { type: 'zhao_yiming_burnout', firstChoice: 'opt2', checkWeek: 15 } } }, { text: '拍拍他肩膀，「别把自己逼太紧」，让他先回去休息', result: '你走过去拍了拍他的肩膀。他整个人缩了一下——不是怕你，是条件反射，像是被人触碰时会本能地紧张。「别把自己逼太紧，」你说，「回去好好睡一觉，下周我们再想办法。」他点了点头，收拾书包走了。走到门口时回头看了你一眼，嘴唇动了动，没说出口。你知道他想说什么，大概是「谢谢」，大概是「对不起」，大概都有。', effect: { trust: { 6: 2 }, mental: 2, setChain: { type: 'zhao_yiming_burnout', firstChoice: 'opt3', checkWeek: 15 } } }] }
  },
};

// ============ 链式事件后续（验证后触发） ============
// key 规则：
//   第一次验证(stage 1)：${type}_${branch}_s1  （branch: dared/silent 或 ok/failed）
//   第二次验证(stage 2)：${type}_${secondChoice}_${branch}_s2
export const chainFollowupEvents = {

  // ========== 润喉糖 W5 验证 ==========

  // 有人来开口
  throat_lozenge_dared_s1: {
    id: 'chain_throat_dared_s1',
    title: '办公室门口',
    segs: [
      { type: 'scene', text: '—— 办公室 · 晚自习前 ——' },
      { type: 'narrator', text: '晚自习前，班长在办公室门口探了下头，手里攥着张纸。你示意她进来。' },
      { type: 'dialogue', speaker: '班长', speakerType: 'student', text: '老师，那个……大家托我来问个事。' },
      { type: 'narrator', text: '她顿了顿，像是在措辞。' },
      { type: 'dialogue', speaker: '班长', speakerType: 'student', text: '就是……晚自习能不能提前十分钟下？最近大家睡得晚，最后十分钟都在走神，效率也不高。' }
    ],
    choice: {
      prompt: '你怎么回应？',
      options: [
        {
          text: '「行，以后晚自习提前十分钟。」',
          result: '班长明显松了口气，说了声"谢谢老师"，回去的时候脚步都快了。第二天你特意留到晚自习结束，发现没人提前收拾东西，铃一响才齐刷刷站起来。',
          effect: {
            cohesion: 3,
            continueChain: { secondChoice: 'agreed_early', nextCheckWeek: 7 }
          }
        },
        {
          text: '「行，但有个条件——这周自习别让我听见说话声。」',
          result: '班长认真地点了点头。那天晚自习你从走廊经过，教室里确实安静，只有翻书声。',
          effect: {
            cohesion: 1,
            studentsApply: { obedience: 2 },
            continueChain: { secondChoice: 'conditional_early', nextCheckWeek: 7 }
          }
        },
        {
          text: '「这事我得想想，先这么上着。」',
          result: '班长"哦"了一声，没再说什么，轻轻带上门走了。后来几天你注意到，她见了你比以前更客气，但也更远了。',
          effect: {
            trustMap: { 3: -1 },
            endChain: true
          }
        }
      ]
    }
  },

  // 没人来
  throat_lozenge_silent_s1: {
    id: 'chain_throat_silent_s1',
    title: '安静的走廊',
    segs: [
      { type: 'scene', text: '—— 走廊 · 课间 ——' },
      { type: 'narrator', text: '一周过去了，没人来提任何事。办公室门口安安静静的。走廊里学生见了你，问好的声音都短了一截，说完就加快脚步。' }
    ],
    choice: {
      prompt: '你打算怎么做？',
      options: [
        {
          text: '把班长叫住：「最近大家有没有什么想法？有就直说。」',
          result: '班长愣了一下，想了想说"也没什么……就是作业有点多"。她没敢看你。你让她回去再想想，有什么随时来说。',
          effect: {
            trustMap: { 3: 2 },
            continueChain: { secondChoice: 'reached_out', nextCheckWeek: 7 }
          }
        },
        {
          text: '这周作业少布置一张卷子。',
          result: '你在课上说"这周作业少一张卷子"。教室里安静了一秒，然后有人小声说了句"谢谢老师"。你没接话，但能感觉到气氛松了一点。',
          effect: {
            cohesion: 2,
            studentsApply: { mental: 1 },
            continueChain: { secondChoice: 'kindness', nextCheckWeek: 7 }
          }
        },
        {
          text: '不提，维持现状。',
          result: '你没再想这件事。只是后来去教室，学生的声音好像越来越小了。',
          effect: {
            trustMap: { 3: -2 },
            endChain: true
          }
        }
      ]
    }
  },

  // ========== 润喉糖 W7 再验证 ==========

  // A. 答应了提前放学 → 验证是否守规矩
  throat_lozenge_agreed_early_ok_s2: {
    id: 'chain_throat_agreed_ok_s2',
    title: '提前十分钟',
    segs: [
      { type: 'scene', text: '—— 教室 · 晚自习 ——' },
      { type: 'narrator', text: '提前放学实行了两周，没人迟到，也没人提前收拾东西。有天你提前到教室，发现铃响之前所有人都在座位上看书，安静得很。' }
    ],
    choice: {
      prompt: '你心想——',
      options: [
        {
          text: '不错，这帮孩子说到做到。',
          result: '你没再多说什么。提前十分钟的默契就这么保持了下来，师生之间好像多了点什么。',
          effect: {
            cohesion: 2,
            endChain: true
          }
        },
        {
          text: '趁机关心一下最近的复习进度。',
          result: '你在班会上提了句"时间自己安排好，有问题随时来问"。几个人点了点头。你翻了翻最近的作业，质量没降。',
          effect: {
            classGrades: 1,
            insightExp: 1,
            endChain: true
          }
        }
      ]
    }
  },
  throat_lozenge_agreed_early_failed_s2: {
    id: 'chain_throat_agreed_failed_s2',
    title: '提前十分钟',
    segs: [
      { type: 'scene', text: '—— 教室 · 晚自习 ——' },
      { type: 'narrator', text: '提前放学没几天，就有人开始提前两分钟收拾书包，后来变成五分钟。有天晚自习还没结束，后排已经有人在小声商量等下去哪买宵夜。' }
    ],
    choice: {
      prompt: '你怎么处理？',
      options: [
        {
          text: '「提前放学取消，恢复正常时间。」',
          result: '你在班会上宣布了决定，没人敢反驳。教室里安静了好几天，但你能感觉到有人在背后撇嘴。',
          effect: {
            studentsApply: { obedience: 2 },
            cohesion: -2,
            endChain: true
          }
        },
        {
          text: '「再让我发现提前收拾东西，以后都别提前了。」',
          result: '你没取消，但把话撂下了。第二天就没人敢提前动了，不过那股子默契也淡了。',
          effect: {
            studentsApply: { obedience: 3 },
            cohesion: -1,
            endChain: true
          }
        }
      ]
    }
  },

  // B. 讲条件（自习别吵）→ 验证条件是否达成
  throat_lozenge_conditional_early_ok_s2: {
    id: 'chain_throat_cond_ok_s2',
    title: '晚自习',
    segs: [
      { type: 'scene', text: '—— 走廊 · 晚自习 ——' },
      { type: 'narrator', text: '一周下来，晚自习确实安静了不少。你从走廊经过，只听见翻书和写字的声音，连咳嗽都压着。' }
    ],
    choice: {
      prompt: '你心想——',
      options: [
        {
          text: '「说到做到，提前放学继续。」',
          result: '你在班上说了一句"这周表现不错"，没多解释。学生们听懂了，教室里有几个人悄悄交换了个眼神。',
          effect: {
            cohesion: 2,
            studentsApply: { obedience: 1 },
            endChain: true
          }
        },
        {
          text: '「保持得不错，但提前放学先停一周，别松劲。」',
          result: '你决定再观察一周。没人抱怨，教室里依旧安静。',
          effect: {
            studentsApply: { obedience: 2 },
            endChain: true
          }
        }
      ]
    }
  },
  throat_lozenge_conditional_early_failed_s2: {
    id: 'chain_throat_cond_failed_s2',
    title: '晚自习',
    segs: [
      { type: 'scene', text: '—— 走廊 · 晚自习 ——' },
      { type: 'narrator', text: '第三天晚自习就有人在后排说话，声音不大，但你在走廊听得清清楚楚。你在门口站了一会儿，说话声停了，但没过多久又起来了。' }
    ],
    choice: {
      prompt: '你怎么处理？',
      options: [
        {
          text: '「说好的事没做到，提前放学取消。」',
          result: '你推开门说了一句，教室里瞬间安静。没人看你，但每个人都坐直了。',
          effect: {
            studentsApply: { obedience: 2 },
            cohesion: -1,
            endChain: true
          }
        },
        {
          text: '「再给你们一周，最后一次机会。」',
          result: '你没当场发作，只在门口说了这么一句。第二天晚自习安静了许多，但你不确定能持续多久。',
          effect: {
            cohesion: 1,
            endChain: true
          }
        }
      ]
    }
  },

  // C. 主动找班长聊 / 释放善意 → 验证学生是否开始愿意开口
  throat_lozenge_reached_out_ok_s2: {
    id: 'chain_throat_reach_ok_s2',
    title: '小事',
    segs: [
      { type: 'scene', text: '—— 教室 · 课间 ——' },
      { type: 'narrator', text: '这周一下课，一个女生磨磨蹭蹭走到讲台前，手指绞着校服下摆。' },
      { type: 'dialogue', speaker: '女生', speakerType: 'student', text: '老师，教室后排的灯有点闪……眼睛不舒服，能不能找人修一下？' },
      { type: 'narrator', text: '事情很小，但她是主动来的。' }
    ],
    choice: {
      prompt: '你怎么回应？',
      options: [
        {
          text: '「我下午就找人来修。」',
          result: '女生松了口气，说了声谢谢老师，转身跑了。第二天灯修好了，后排的学生抬头看了看灯，又看了看你。',
          effect: {
            cohesion: 2,
            endChain: true
          }
        },
        {
          text: '「以后有这种事直接来说，不用等。」',
          result: '女生点了点头。后来几天你留意到，来办公室问问题的人多了一两个。',
          effect: {
            cohesion: 1,
            trustMap: { 3: 1 },
            endChain: true
          }
        }
      ]
    }
  },
  throat_lozenge_reached_out_failed_s2: {
    id: 'chain_throat_reach_failed_s2',
    title: '安静',
    segs: [
      { type: 'scene', text: '—— 教室 ——' },
      { type: 'narrator', text: '又过了一周，还是没人来。你站在讲台上，下面安安静静的，每个人都在看书，但你总觉得少了点什么。' }
    ],
    choice: {
      prompt: '你心想——',
      options: [
        {
          text: '在班会上说一句「有问题随时来找我」。',
          result: '你在班会末尾轻描淡写地提了一句。几个人抬头看了你一眼，没什么表情。你知道这种事急不来。',
          effect: {
            cohesion: 1,
            endChain: true
          }
        },
        {
          text: '不着急，有些关系需要时间。',
          result: '你没再提。润喉糖的事就这么过去了，像很多高中里的小事一样，没有下文，但你记得那盒糖。',
          effect: {
            endChain: true
          }
        }
      ]
    }
  },

  // D. 释放善意（少布置一张卷子）→ 验证善意是否被回应
  throat_lozenge_kindness_ok_s2: {
    id: 'chain_throat_kindness_ok_s2',
    title: '一张纸条',
    segs: [
      { type: 'scene', text: '—— 办公室 · 课间 ——' },
      { type: 'narrator', text: '这周你少布置了一张卷子。第二天讲台上多了张纸条，压在粉笔盒下面。展开来还是那三个字的笔迹，这次写的是："老师，谢谢您少布置作业。"' },
      { type: 'narrator', text: '没有署名。你抬头扫了一眼教室，没人往这边看，但前排有两个女生交换了下眼神，又飞快低下头。' }
    ],
    choice: {
      prompt: '你怎么回应？',
      options: [
        {
          text: '在课上轻描淡写地提一句「谢谢你们的纸条」。',
          result: '你在讲题间隙说了句"纸条我看到了，谢谢"。教室里安静了一秒，有人偷偷笑了一下。你知道，话匣子开了一条缝。',
          effect: {
            cohesion: 2,
            endChain: true
          }
        },
        {
          text: '没声张，把纸条收了起来。',
          result: '你把纸条夹进教案里，什么也没说。有些感谢，不回应也是一种回应。',
          effect: {
            cohesion: 1,
            endChain: true
          }
        },
        {
          text: '借机再补一句「还有什么想法，可以直接来说」。',
          result: '你补了一句。没人当场接话，但那天课间，有个学生磨蹭到讲台前，问了一道题。',
          effect: {
            cohesion: 2,
            trustMap: { 3: 1 },
            endChain: true
          }
        }
      ]
    }
  },
  throat_lozenge_kindness_failed_s2: {
    id: 'chain_throat_kindness_failed_s2',
    title: '没有回应',
    segs: [
      { type: 'scene', text: '—— 教室 · 课间 ——' },
      { type: 'narrator', text: '你少布置了一张卷子，教室里安静了一下，也只是安静了一下。第二天讲台上什么都没有，和往常一样。' },
      { type: 'narrator', text: '那盒润喉糖之后再没有出现过。早读时你扫过讲台，粉笔盒压得整整齐齐，抽屉里也没有新纸条。' }
    ],
    choice: {
      prompt: '你心想——',
      options: [
        {
          text: '不着急，有些关系急不来。',
          result: '你没再提。照常上课，照常改作业，把这件事轻轻放下了。',
          effect: {
            endChain: true
          }
        },
        {
          text: '在班会上留一句「有什么想法都可以写纸条给我」。',
          result: '你留了一句话。第二天讲台上还是空的，但几天后，你抽屉里多了一封没署名的信，写了点无关紧要的小事。',
          effect: {
            cohesion: 1,
            endChain: true
          }
        },
        {
          text: '翻一翻这周的班级日志，看看是不是哪里做得不够。',
          result: '你翻了一遍班级日志，没看出什么。也许"少布置一张卷子"并不是他们想要的。',
          effect: {
            insightExp: 1,
            endChain: true
          }
        }
      ]
    }
  },

  // ========== 错题本 W8 验证 ==========

  // 执行没走样
  mistake_book_ok_s1: {
    id: 'chain_mistake_ok_s1',
    title: '错题本',
    segs: [
      { type: 'scene', text: '—— 办公室 · 周五 ——' },
      { type: 'narrator', text: '周五收本子，大部分人记得工整，有人还按题型分了栏。一个学生交本子时补了句："老师，受力分析我记了三道差不多的，好像找到规律了。"' }
    ],
    choice: {
      prompt: '你怎么打算？',
      options: [
        {
          text: '「不错，保持。检查改成两周一查。」',
          result: '你翻了一圈，整体质量超出预期。宣布检查频率降低后，教室里明显松了口气，但没人抱怨——东西确实在做。',
          effect: {
            studentsApply: { mental: 2 },
            endChain: true
          }
        },
        {
          text: '「下周期中复习，让做得好的同学上讲台讲一道。」',
          result: '几个人抬头看了你一眼，有人面露难色，但也有人跃跃欲试。',
          effect: {
            cohesion: 1,
            studentsApply: { mental: -1 },
            continueChain: { secondChoice: 'student_teach', nextCheckWeek: 12 }
          }
        }
      ]
    }
  },

  // 执行走样
  mistake_book_failed_s1: {
    id: 'chain_mistake_failed_s1',
    title: '错题本',
    segs: [
      { type: 'scene', text: '—— 教室 · 周五 ——' },
      { type: 'narrator', text: '你突击收了本子。一半是前一天晚上补的，字迹潦草。有两本错题一模一样，连错的地方都一样。底下有人小声嘀咕："老师，作业都写不完，真没时间再抄一遍错题……"' }
    ],
    choice: {
      prompt: '你怎么处理？',
      options: [
        {
          text: '「算了，这个方法对咱们班不适用，停了吧。」',
          result: '你把本子发回去，直接宣布停止。有人意外地抬头看你，大概没想到你会认。教室里安静了几秒，然后有人小声说了句"谢谢老师"。',
          effect: {
            studentsApply: { mental: 3 },
            trustMap: { 3: 1 },
            endChain: true
          }
        },
        {
          text: '「那就只做薄弱科目，不用每科都整理。」',
          result: '你想了想，全科目确实不现实。你让他们只整理最差的那一科，有人点头，有人没说话。',
          effect: {
            studentsApply: { mental: 2 },
            continueChain: { secondChoice: 'reduced_scope', nextCheckWeek: 12 }
          }
        },
        {
          text: '「没时间就挤时间。下周一没交的，留下来补完再走。」',
          result: '教室里的气氛一下子冷了。没人再说话，但你能感觉到几道目光压在桌面上。',
          effect: {
            studentsApply: { obedience: 2, mental: -3 },
            cohesion: -3,
            continueChain: { secondChoice: 'strict', nextCheckWeek: 12 }
          }
        }
      ]
    }
  },

  // ========== 错题本 W12 再验证（期中考试后） ==========

  // A. 让学生上台讲
  mistake_book_student_teach_ok_s2: {
    id: 'chain_mistake_teach_ok_s2',
    title: '讲题',
    segs: [
      { type: 'scene', text: '—— 教室 · 期中后 ——' },
      { type: 'narrator', text: '期中考试后翻成绩，几个上台讲过错题的学生，同类题型确实没再错。但你也注意到，有个女生上台时紧张得声音发抖，之后再也没主动交过错题本。' }
    ],
    choice: {
      prompt: '你怎么打算？',
      options: [
        {
          text: '以后只让自愿的人讲，不勉强。',
          result: '你改了规矩，讲题变成自愿报名。上台的人少了，但讲的人都准备得认真，底下也有人听。',
          effect: {
            cohesion: 1,
            studentsApply: { mental: 1 },
            endChain: true
          }
        },
        {
          text: '坚持下去，讲多了就不紧张了。',
          result: '你没改规矩。几次之后，上台的人确实不那么紧张了，但那个女生始终没再举手。',
          effect: {
            classGrades: 1,
            studentsApply: { mental: -1 },
            endChain: true
          }
        }
      ]
    }
  },
  mistake_book_student_teach_failed_s2: {
    id: 'chain_mistake_teach_failed_s2',
    title: '讲题',
    segs: [
      { type: 'scene', text: '—— 教室 · 期中后 ——' },
      { type: 'narrator', text: '上台讲题慢慢变成了走形式，讲的人照着本子念，底下没人听。有学生在周记里写"浪费时间，不如自己做题"。' }
    ],
    choice: {
      prompt: '你怎么处理？',
      options: [
        {
          text: '停掉这个环节，改回自己看。',
          result: '你宣布讲题取消，教室里明显松了口气。错题本还在做，但不再有人上台。',
          effect: {
            studentsApply: { mental: 1 },
            endChain: true
          }
        },
        {
          text: '改成小组内互相讲，不上台。',
          result: '你把讲题改成了四人小组讨论，声音小了，但参与的人多了。',
          effect: {
            cohesion: 1,
            endChain: true
          }
        }
      ]
    }
  },

  // B. 缩到薄弱科目
  mistake_book_reduced_scope_ok_s2: {
    id: 'chain_mistake_reduced_ok_s2',
    title: '错题本',
    segs: [
      { type: 'scene', text: '—— 办公室 · 期中后 ——' },
      { type: 'narrator', text: '只做薄弱科目后，质量明显好了。你翻了几本，有人开始写错误原因和解题思路，不只是抄题了。' }
    ],
    choice: {
      prompt: '你心想——',
      options: [
        {
          text: '「就这样，保持到高考。」',
          result: '你没再调整。错题本制度就这么定了下来，不完美，但在运转。',
          effect: {
            classGrades: 1,
            endChain: true
          }
        },
        {
          text: '「等这科提上来了，再加别的科目。」',
          result: '你给学生留了个盼头。几个人点了点头，把本子收好了。',
          effect: {
            studentsApply: { mental: 1 },
            endChain: true
          }
        }
      ]
    }
  },
  mistake_book_reduced_scope_failed_s2: {
    id: 'chain_mistake_reduced_failed_s2',
    title: '错题本',
    segs: [
      { type: 'scene', text: '—— 办公室 · 期中后 ——' },
      { type: 'narrator', text: '缩到一科还是有人抄。你翻开一本，和同桌的错处、笔迹、甚至涂改的位置都一模一样。' }
    ],
    choice: {
      prompt: '你怎么处理？',
      options: [
        {
          text: '「抄就抄吧，抄一遍也是一遍。」',
          result: '你没再追究。抄的人至少过了一遍手，总比不做强。',
          effect: {
            classGrades: 1,
            studentsApply: { mental: 1 },
            cohesion: -1,
            endChain: true
          }
        },
        {
          text: '「错题本停了，有问题直接来问我。」',
          result: '你彻底停了错题本，改成课间和晚自习答疑。来问问题的人比你预想的多。',
          effect: {
            studentsApply: { mental: 2 },
            endChain: true
          }
        }
      ]
    }
  },

  // C. 严查到底
  mistake_book_strict_ok_s2: {
    id: 'chain_mistake_strict_ok_s2',
    title: '错题本',
    segs: [
      { type: 'scene', text: '—— 教室 · 期中后 ——' },
      { type: 'narrator', text: '严打了两周，没人敢不交。错题本都工工整整，但你去教室转，发现上课抬头看你的人少了。' }
    ],
    choice: {
      prompt: '你心想——',
      options: [
        {
          text: '「检查不会松，但有困难可以来找我说。」',
          result: '你在班上补了一句。没人接话，但那天晚自习后，有个学生磨蹭到最后来问了一道题。',
          effect: {
            studentsApply: { obedience: 1 },
            cohesion: -1,
            endChain: true
          }
        },
        {
          text: '趁期中后松一口气，检查改成两周一次。',
          result: '你降低了频率，学生的脸色好了些。错题本还在做，质量没降。',
          effect: {
            studentsApply: { mental: 2 },
            cohesion: 1,
            endChain: true
          }
        }
      ]
    }
  },
  mistake_book_strict_failed_s2: {
    id: 'chain_mistake_strict_failed_s2',
    title: '错题本',
    segs: [
      { type: 'scene', text: '—— 办公室 · 期中后 ——' },
      { type: 'narrator', text: '期中成绩出来，分数没涨，班级氛围倒闷了不少。有个学生在周记里写"每天光抄错题就抄到十二点，根本没时间做题"。' }
    ],
    choice: {
      prompt: '你怎么处理？',
      options: [
        {
          text: '「是我急了，错题本先停。」',
          result: '你在班上承认了。教室里安静了几秒，然后有人长长出了口气。',
          effect: {
            studentsApply: { mental: 3 },
            cohesion: 1,
            endChain: true
          }
        },
        {
          text: '「不想做可以不做，但成绩自己负责。」',
          result: '你撂下这句话走了。后来交本子的人少了一半，但成绩也没见涨。',
          effect: {
            studentsApply: { obedience: 1, mental: -2 },
            cohesion: -2,
            endChain: true
          }
        }
      ]
    }
  },
  zhang_haotian_stray_cat_ok_s1: {
    id: 'chain_zhang_haotian_stray_cat_ok_s1',
    title: '叛逆外壳下的柔软',
    segs: [{ type: 'scene', text: '—— 教室 · 周一早读 ——' }, { type: 'narrator', text: '周一早读，张昊天迟到了十五分钟。他推门进来时，你注意到他走路有点别扭——左脚落地时会顿一下。校服领子立着，但领口下面隐约能看到一块青紫色的痕迹。他没有看任何人，径直走到最后一排坐下，把书包往桌上一甩，趴下了。' }, { type: 'narrator', text: '你走过去，在他桌边站了一会儿。他没有抬头。你闻到一股淡淡的药膏味——跌打损伤的那种。' }, { type: 'narrator', text: '你在他桌边多站了一会儿。他始终没抬头，但握笔的手收紧了一下，指节发白。你知道他在等你先开口——或者等你走开。' }],
    choice: { prompt: '张昊天身上的伤——你怎么处理？', options: [{ text: '课后把他叫到办公室，直接问他伤是怎么来的', result: '课间你把他叫到办公室，关上门。他靠在墙边，双手插兜，一副你随便问的表情。「脖子上的伤，怎么回事？」你问。他低头看了一眼领口，拉了拉校服：「打球撞的。」「张昊天。」你语气没变。沉默了大概十秒，他的肩膀塌了一点。不是认输，更像是累了。「我爸喝多了。」他说，声音很平，像在说别人的事。你把水杯推过去，他没接。办公室里安静了很久，窗外传来下课铃的声音。', effect: { trust: { 10: 3 }, insightExp: 1, endChain: true } }, { text: '不直接问，让校医去看看他', result: '你没有直接找他，而是让校医以「例行体检」的名义看看他。校医后来跟你说，左肋有淤青，不像是打球撞的。你谢了校医，心里有了底。下午你找了个理由让张昊天来办公室拿资料，顺便递给他一管药膏：「校医让转交的。」他接过去的时候手顿了一下，攥紧了，什么也没说就走了。但那天晚自习他没趴着，破天荒地做了二十分钟题。', effect: { trust: { 10: 2 }, studentMental: 1, endChain: true } }, { text: '什么都不说，只在他桌上放了一张纸条', result: '你在他桌上放了一张纸条，写了六个字：「有事可以找我。」下午回来，纸条还在原位，没有回应。你以为石沉大海了。但第二天早读，你发现他座位上多了一杯热水——他来得很早，比你都早。你没有问，他也没有提。有些东西，不用说。', effect: { trust: { 10: 3 }, mental: 2, endChain: true } }] }
  },
  he_mengyao_past_shadow_ok_s1: {
    id: 'chain_he_mengyao_past_shadow_ok_s1',
    title: '转学秘密',
    segs: [{ type: 'scene', text: '—— 教室 · 午休 ——' }, { type: 'narrator', text: '这周何梦瑶的状态又差了。午休时她没趴下，手机关了机塞在笔袋最里层，但她的手一直搁在拉链上，拉开一点，又推回去，反反复复。桌上摊着英语卷子，同一道完形填空她盯了十五分钟，笔尖没落过纸。' }, { type: 'narrator', text: '下午体育课她请了假，留在教室。你路过时看见她坐在最后一排靠窗的位置，脸朝着窗外，校服袖子被她攥得皱成一团。你叫她名字，她肩膀猛地一缩，转过来时眼眶有点红，很快别开了脸。「老师，我没事。」声音比上次更哑。' }],
    choice: { prompt: '何梦瑶的状态在持续变差，你怎么处理？', options: [{ text: '下课后把她叫到办公室，关上门等她自己说', result: '下课后你把她叫到办公室，倒了一杯温水放在她面前，没有急着问。她双手捧着杯子，盯着水面看了很久。办公室里只剩挂钟走针的声音。沉默了大概五分钟，她开口了，声音很轻：「老师，之前那个学校……有人在传我的照片。」她停了一下，「不是那种照片，是偷拍的，上课打瞌睡的那种，配了很难听的话。」她攥紧了杯子，「我以为换了个学校就没事了，可她们找到了我的新号。」你没有打断她。她说完，整个人像是被抽空了，肩膀慢慢塌下来。你递了张纸巾过去，她没接，但也没再别开脸。', effect: { trust: { 11: 4 }, studentMental: 2, endChain: true } }, { text: '不直接问，让苏晚晴这周多陪着她', result: '你没有直接找她，而是把苏晚晴叫来，说何梦瑶这周状态不好，让你多留意，但别刻意。苏晚晴点头答应了。那天晚自习，你看到苏晚晴主动坐到了何梦瑶旁边，没说话，只是把自己的笔记推过去给她看。何梦瑶愣了一下，接了。两个人就这样安静地坐了一整节自习。临走时苏晚晴说了句「明天一起吃早饭」，何梦瑶没回答，但点了一下头。', effect: { trust: { 11: 2, 3: 2 }, cohesion: 2, endChain: true } }, { text: '帮她报备年级组，走流程联系旧校处理', result: '你把情况整理了一下，报给了年级组长，说明有外校学生持续骚扰本班学生，申请通过学校层面协调处理。年级组长很重视，当天就联系了对方学校的德育处。何梦瑶知道后，表情很复杂——有松了一口气，也有点不安。「老师，会不会闹大……」「程序上的事交给我们，」你说，「你只管安心上课。」她咬了咬嘴唇，点了点头。那天下午她的手机一次都没拿出来过。', effect: { trust: { 11: 3 }, studentMental: 1, endChain: true } }] }
  },
  zhou_zixuan_indie_game_ok_s1: {
    id: 'chain_zhou_zixuan_indie_game_ok_s1',
    title: '独立游戏梦想',
    segs: [{ type: 'scene', text: '—— 办公室 · 开学第一周 ——' }, { type: 'narrator', text: '寒假结束，新学期开学。周子轩的寒假作业照例只交了一半，但这次多了一样东西——一个U盘，压在作业本下面。你插上电脑，里面是《深海回声》的第一个可玩版本。像素风格，一个潜水员在深海里游动，收集发光的碎片。操作很简陋，但氛围感出奇地好。' }, { type: 'narrator', text: '你玩了五分钟，潜水员被一个巨大的暗影吞掉了，屏幕变黑，浮出一行字：「有些黑暗不是用来战胜的，是用来穿过的。」' }, { type: 'narrator', text: '你把U盘拔出来之前，又扫了一眼桌上那张摸底考成绩单——他的数学比上学期末掉了十四分。他站在你办公桌对面，手插在校服口袋里，目光在U盘和你之间来回瞟，嘴唇抿得很紧。你能看出来，他自己也心里没底。' }],
    choice: { prompt: '周子轩给了你他的游戏demo，成绩也有波动。你怎么跟他谈？', options: [{ text: '「游戏不错，但你的数学卷子做得很烂」，就事论事', result: '你把U盘还给他，开门见山：「游戏我玩了，氛围感不错，但你的数学卷子做得很烂。」他缩了一下脖子，大概以为你要没收U盘。你没动他的东西，只是把卷子拍在桌上：「选择题空了四道，大题最后两道连过程都没写。你写代码的时候比这认真多了吧。」他没反驳，低头看着卷子，嘴角抿了一下。「游戏我不拦你，但分数你得自己交代。」你说。他点了点头，把卷子收走了。那天晚自习，他破天荒地做了整整一节数学卷子。', effect: { trust: { 4: 2 }, classGrades: 2, endChain: true } }, { text: '「寒假做的？不错。但你奶奶知道吗？」', result: '你问了一句：「寒假做的？不错。但你奶奶知道你在做这个吗？」他的表情一下子僵了。沉默了一会儿，他说：「她说了，不务正业。」声音比平时低了八度。你没接话，等着。他又说：「她说我爸妈不管我，她管不了我，让我自生自灭。」你看着他的侧脸，第一次注意到他下颌线绷得很紧——那不是无所谓，是在硬撑。「你奶奶是担心你，」你说，「方式不对，但出发点是对的。」他没说话，但攥着U盘的手松了一些。', effect: { trust: { 4: 3 }, studentMental: 2, endChain: true } }, { text: '什么都没说，把U盘还他，附一句「继续保持」', result: '你把U盘还给他，只说了一句「继续保持」。他显然没料到你会这么说，手里捏着U盘，站在原地愣了两秒。「就这？」他问，语气里带着点不信。「就这。」你说。他嘴角抽了一下，像是想笑又忍住了，转身走了。你知道，对周子轩这种信任上限只有70的学生，最好的方式不是管，是让他知道你看见了，但不评判。至于成绩——你自己心里记着，下周开始上课多点他回答问题就行了。', effect: { trust: { 4: 2 }, classGrades: 1, endChain: true } }] }
  },
  zhao_yiming_burnout_ok_s1: {
    id: 'chain_zhao_yiming_burnout_ok_s1',
    title: '凌晨两点的灯',
    segs: [{ type: 'scene', text: '—— 教室 · 早读 ——' }, { type: 'narrator', text: '早读铃响了两分钟，赵一鸣的座位还空着。你正要打电话给宿管，前门被推开了——他站在门口，脸色灰白，眼底的青黑色比半个月前更深，校服领子歪着，书包只挎了一边肩膀。他往座位走的时候脚步虚浮，手扶了一下课桌才站稳。' }, { type: 'narrator', text: '第一节数学课，你讲函数图像的平移变换。讲到一半，你注意到后排的赵一鸣一直在点头——不是在听，是撑不住。他的眼皮一次次合上，又一次次撑开，笔尖在本子上拖出一道歪歪扭扭的线。你停了几秒看着他。他似乎察觉到了，猛地坐直，可不到一分钟，脑袋又一点一点沉下去，最后整个人趴在了桌上，肩膀微微起伏——是睡着了。' }, { type: 'narrator', text: '你没有立刻叫醒他。旁边的孙浩宇犹豫着推了他一下，他没动。你又等了半分钟，走过去轻轻拍了拍他的胳膊。他抬起头，眼神涣散，额头上压出一道红印，嘴唇干裂起皮。「老师……」他声音发飘，显然还没完全醒，「我没睡，我就是……」后半句没说下去。你注意到他桌上没有早饭的痕迹——他大概又没吃。' }],
    choice: { prompt: '赵一鸣上课撑不住趴下了，明显是长期睡眠不足加上没吃早饭。等下课你怎么跟他谈？', options: [{ text: '「你的身体在替你喊停」，让他面对现实', result: '下课你把他叫到办公室，让他先喝了杯热水。他捧着杯子，手有点抖。「你的身体在替你喊停。」你说。他垂着眼，不说话。「凌晨两点睡，不吃早饭，你觉得是在努力，其实是在把自己烧干。」他没有反驳，也没有点头。你换了个说法：「你的错题本我看过，做得很认真。但你犯困的时候做的那些题，第二天全忘了——等于白做。」他的手攥紧了杯子。你站起来前说了一句：「从今天开始，十二点之前必须关灯。做不完的作业，我给你减。」他终于抬起头，眼眶是红的，但没有哭。', effect: { trust: { 6: 4 }, studentMental: 3, endChain: true } }, { text: '帮他列一个作息表，把凌晨学习挪到白天效率高的时段', result: '你拿了一张白纸，跟他一起算时间账：六点起床，七点到校，十二节课加自习，晚十点回宿舍。你把每个时段的学习效率标了出来——上午高、下午中、晚自习后期低。「你凌晨两点做的题，效率不到白天的三分之一。」你画了个圈，「把这两个小时挪到下午大课间，效果好三倍，还能多睡两小时。」他看着那张表，沉默了很久，最后说了一句：「老师，我怕睡早了做不完……」「做不完是作业的问题，不是你的问题。」你说。他点了点头，把那张表叠好，放进了口袋里。', effect: { trust: { 6: 3 }, classGrades: 2, studentMental: 2, endChain: true } }, { text: '先不谈作息，跟他聊聊「努力了但没结果」这件事', result: '你坐在他对面，没有先提作息的事。「赵一鸣，」你说，「你是不是觉得，自己已经很努力了，但成绩就是不动？」他的肩膀抖了一下，没有抬头。「我见过很多学生，」你说，「有些人真不努力，成绩差，那叫活该。但有些人拼了命，分数就是不动——这不叫你不行，这叫方法错了。」他终于开口，声音很哑：「那怎么改？」「这个我们慢慢来，」你说，「但第一条，活着才有资格谈努力。你把自己累垮了，谁来考你的试？」他嘴唇动了一下，嘴角有一个很小的弧度，算不上笑，但不是之前那种绷着的表情了。', effect: { trust: { 6: 3 }, mental: 2, endChain: true } }] }
  },
};

// ============ 核心函数 ============

// 创建链式事件状态
export function createChainState(state, chainData) {
  return {
    id: `chain_${chainData.type}_${Date.now()}`,
    type: chainData.type,
    firstChoice: chainData.firstChoice,
    secondChoice: null,
    stage: 1,
    checkWeek: chainData.checkWeek,
    status: 'active',  // active | checking | ended
    branch: null,
    history: [{ week: state.weekIndex, action: 'created', choice: chainData.firstChoice }]
  };
}

// 评估链式事件的分支（dared/silent 或 ok/failed）
function _evaluateChainBranch(chain, state) {
  const students = state.students || [];
  const avgMental = students.length > 0
    ? students.reduce((s, st) => s + (st.stats?.mental || 0), 0) / students.length
    : 60;
  const avgObedience = students.length > 0
    ? students.reduce((s, st) => s + (st.stats?.obedience || 0), 0) / students.length
    : 60;
  const cohesion = state.cohesion || 50;

  if (chain.type === 'throat_lozenge') {
    if (chain.stage === 1) {
      // W5：学生敢不敢来开口，取决于第一次选择和班级凝聚力
      switch (chain.firstChoice) {
        case 'silent_accept': return cohesion >= 55 ? 'dared' : 'silent';
        case 'public_joke':  return cohesion >= 45 ? 'dared' : 'silent';
        case 'ignored':      return cohesion >= 70 ? 'dared' : 'silent';
        default: return 'silent';
      }
    }
    if (chain.stage === 2) {
      // W7：根据第二次选择验证不同内容
      switch (chain.secondChoice) {
        case 'agreed_early':      return avgObedience >= 55 ? 'ok' : 'failed';
        case 'conditional_early': return avgObedience >= 50 ? 'ok' : 'failed';
        case 'reached_out':       return cohesion >= 50 ? 'ok' : 'failed';
        case 'kindness':          return cohesion >= 45 ? 'ok' : 'failed';
        default: return 'failed';
      }
    }
  }

  if (chain.type === 'mistake_book') {
    if (chain.stage === 1) {
      // W8：执行是否走样
      switch (chain.firstChoice) {
        case 'forced':   return avgMental >= 48 ? 'ok' : 'failed';
        case 'voluntary': return (avgMental >= 55 && cohesion >= 48) ? 'ok' : 'failed';
        case 'skipped':  return null; // 不推行，不验证
        default: return 'failed';
      }
    }
    if (chain.stage === 2) {
      // W12：期中后再验证
      switch (chain.secondChoice) {
        case 'student_teach': return cohesion >= 50 ? 'ok' : 'failed';
        case 'reduced_scope': return avgMental >= 45 ? 'ok' : 'failed';
        case 'strict':        return avgMental >= 40 ? 'ok' : 'failed';
        default: return 'failed';
      }
    }
  }

  if (['zhang_haotian_stray_cat', 'he_mengyao_past_shadow', 'zhou_zixuan_indie_game', 'zhao_yiming_burnout'].includes(chain.type)) {
    // 个人线（Kimi 剧情）：单一 followup，固定走 ok 分支
    return 'ok';
  }

  return null;
}

// 检查链式事件是否到了验证周，返回 { updatedChains, followup }
// followup 为需要推入叙事队列的后续事件（segs + choice），options 已注入 _chainId
export function checkChainEvents(state, settledWeek) {
  const chains = state.chainStates || [];
  let followup = null;
  let updatedChains = chains;

  for (let i = 0; i < chains.length; i++) {
    const chain = chains[i];
    if (chain.status !== 'active') continue;
    if (chain.checkWeek !== settledWeek) continue;

    const branch = _evaluateChainBranch(chain, state);

    // 不需要验证（如错题本选了"不推行"），直接结束
    if (!branch) {
      updatedChains = updatedChains.map((c, idx) =>
        idx === i
          ? { ...c, status: 'ended', history: [...c.history, { week: settledWeek, action: 'ended_no_check' }] }
          : c
      );
      continue;
    }

    // 查找后续事件
    let eventKey;
    if (chain.stage === 1) {
      eventKey = `${chain.type}_${branch}_s1`;
    } else {
      eventKey = `${chain.type}_${chain.secondChoice}_${branch}_s2`;
    }
    const event = chainFollowupEvents[eventKey];

    if (event) {
      // 给 options 注入 _chainId，供 handleWeekChoice 定位
      followup = {
        ...event,
        choice: {
          ...event.choice,
          options: event.choice.options.map(opt => ({
            ...opt,
            effect: { ...opt.effect, _chainId: chain.id }
          }))
        }
      };
      updatedChains = updatedChains.map((c, idx) =>
        idx === i
          ? { ...c, status: 'checking', branch, history: [...c.history, { week: settledWeek, action: 'checking', branch }] }
          : c
      );
      break; // 一周只触发一个链式后续事件
    }
  }

  return { updatedChains, followup };
}

// 处理后续事件选项中的链式操作（continueChain / endChain）
export function applyChainChoice(state, effect) {
  let chains = [...(state.chainStates || [])];
  const targetId = effect._chainId;

  if (effect.endChain && targetId) {
    chains = chains.map(c => c.id === targetId
      ? { ...c, status: 'ended', history: [...c.history, { week: state.weekIndex, action: 'ended_by_choice' }] }
      : c
    );
  }

  if (effect.continueChain && targetId) {
    chains = chains.map(c => {
      if (c.id !== targetId) return c;
      return {
        ...c,
        status: 'active',
        stage: c.stage + 1,
        secondChoice: effect.continueChain.secondChoice || c.secondChoice,
        checkWeek: effect.continueChain.nextCheckWeek,
        branch: null,
        history: [...c.history, {
          week: state.weekIndex,
          action: 'continued',
          secondChoice: effect.continueChain.secondChoice,
          nextCheck: effect.continueChain.nextCheckWeek
        }]
      };
    });
  }

  return chains;
}
