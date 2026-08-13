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
  }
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
  }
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
