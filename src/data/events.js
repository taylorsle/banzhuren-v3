// 随机事件：操作后随机触发（批改作业、谈心、观察、联系家长、班会）
// requiredAction 指定在哪些操作后可能触发；不指定则所有操作后都可能触发
export const randomEvents = [
  {
    id: "event_1",
    title: "课堂小插曲",
    description: "上课时，后排传来一阵压不住的笑声。你停下板书回头看，孙浩宇正捂着嘴憋笑，眼睛往窗外瞟——窗台上落了只鸟，正歪着头啄玻璃。",
    requiredAction: ["observe"],
    involvedStudents: [12],
    choices: [
      {
        text: "让他站起来，把刚才逗笑大家的事讲清楚",
        result: "孙浩宇磨磨蹭蹭站起来，一本正经地说那鸟长得像数学符号。全班笑成一片，你也被气笑了。让他讲完坐下，课堂气氛反而松快了些。",
        effect: { cohesion: 2, insightExp: 1, studentMental: 1 }
      },
      {
        text: "瞪他一眼，继续讲课",
        result: "你瞪了他一眼，没多纠缠，接着讲题。孙浩宇缩了缩脖子，安静了半节课，后半节又有点坐不住了。",
        effect: { management: 1, studentMental: -1 }
      },
      {
        text: "课后叫他到办公室聊聊",
        result: "下课后你把他叫到办公室。他嬉皮笑脸地认错，说就是看大家太困想提提神。你让他把心思放回课堂，他满口答应。",
        effect: { insightExp: 2, management: 1 }
      }
    ]
  },
  {
    id: "event_2",
    title: "作业风波",
    description: "收作业的时候，你发现有好几个学生没交，其中包括陈浩然和张昊天。",
    requiredAction: ["correct_homework"],
    involvedStudents: [2, 10],
    choices: [
      {
        text: "了解不交作业的具体原因",
        result: "你没有急着批评，而是逐个了解原因。陈浩然确实训练太晚，张昊天是基础太差跟不上。你针对不同情况做了调整——允许陈浩然推迟一天交，给张昊天单独降低了作业难度。",
        effect: { insightExp: 3, studentMental: 2, management: 1 }
      },
      {
        text: "安排成绩好的同学结对帮扶",
        result: "你在班里宣布了一个'互助学习小组'计划。陈浩然被安排和物理课代表搭档，张昊天则由林墨白带着梳理基础。几天后你发现，不仅作业交齐了，帮扶的同学也觉得教别人很有成就感。",
        effect: { cohesion: 3, insightExp: 2, classGrades: 1 }
      },
      {
        text: "让他们补交，下不为例",
        result: "你给了他们一次机会，让他们明天补交。两人都有些意外，点头答应了。",
        effect: { cohesion: 2, management: -1, studentMental: 2 }
      },
      {
        text: "课后叫到办公室谈话",
        result: "你把他们叫到办公室，了解到陈浩然是因为训练太累睡着了，张昊天则是根本不会做。",
        effect: { insightGain: 3, management: 0 }
      },
      {
        text: "罚他们站着上课",
        result: "你让没交作业的学生站着听课。陈浩然一脸无所谓，张昊天则是一副不服气的样子。",
        effect: { management: 1, studentMental: -3, cohesion: -2 }
      }
    ]
  },
  {
    id: "event_3",
    title: "女生的眼泪",
    description: "课间，你看到刘诗雨一个人躲在走廊拐角偷偷抹眼泪。",
    involvedStudents: [9],
    choices: [
      {
        text: "回办公室给她写一张便条",
        result: "你回到办公室，在一张便签上写下'不管怎样，有人在关心你'，悄悄放在她的课桌上。下午你发现她偷偷把便条夹进了笔记本里。",
        effect: { studentMental: 3, insightExp: 1 }
      },
      {
        text: "让她的好朋友陪她去散散步",
        result: "你悄悄叫来她最要好的同学，让两人一起去操场走走。后来她的好朋友告诉你，她是因为家里的事难过。你默默记在了心里。",
        effect: { cohesion: 2, insightExp: 1, studentMental: 2 }
      },
      {
        text: "让苏晚晴去看看她",
        result: "你叫来班长苏晚晴，让她去安慰一下。过了一会儿，两人有说有笑地回来了。",
        effect: { cohesion: 3, insightGain: 1 }
      },
      {
        text: "走过去轻声询问",
        result: "你走过去，刘诗雨吓了一跳。在你的温柔询问下，她哽咽着说想家了，晚上睡不着。",
        effect: { insightGain: 2, studentMental: 3, cohesion: 1 }
      },
      {
        text: "假装没看见，给她留点空间",
        result: "你悄悄走开了。每个人都需要一点独处的时间。过了一会儿，她红着眼睛回来了。",
        effect: { insightGain: 0, studentMental: 1 }
      }
    ]
  },
  {
    id: "event_4",
    title: "神秘的纸条",
    description: "你在批改作业时，从沈知夏的作业本里掉出一张纸条，上面似乎写着什么。",
    requiredAction: ["correct_homework"],
    involvedStudents: [5],
    choices: [
      {
        text: "推荐她参加学校文学社",
        result: "你告诉她学校有个文学社，还推荐她投稿校刊。她的眼睛一下子亮了，从此写作有了一个正式的出口，上课也更专注了。",
        effect: { insightExp: 2, studentMental: 3, cohesion: 1 }
      },
      {
        text: "找她聊聊写作的事",
        result: "你找沈知夏聊了聊，她有些惊讶，但很快眼睛亮了起来。你们聊了很久关于文学的话题。",
        effect: { insightExp: 3, studentMental: 3, cohesion: 2 }
      },
      {
        text: "私下找她，委婉提醒注意分寸",
        result: "你把沈知夏叫到走廊，轻声说：'有爱好是好事，但别让它在课本里太显眼。'她脸一红，点了点头，从此纸条再没出现在作业里。",
        effect: { management: 1, insightExp: 1, studentMental: 1 }
      },
      {
        text: "不看，夹回去",
        result: "你没有看，直接夹回了作业本里。每个人都有自己的小秘密。",
        effect: { studentMental: 1, cohesion: 1 }
      },
      {
        text: "捡起来看看",
        result: "你犹豫了一下，还是捡了起来。上面写的是一段很美的散文片段，字迹清秀。看来是她自己写的。",
        effect: { insightGain: 2 }
      }
    ]
  },
  {
    id: "event_5",
    title: "打架事件",
    description: "午休时，有学生来报告说张昊天和隔壁班的男生在操场打起来了。",
    involvedStudents: [10],
    choices: [
      {
        text: "先叫到办公室，再了解情况",
        result: "你把两人叫到办公室，分别谈话。最后了解到是因为对方说了7班的坏话，张昊天才动手的。",
        effect: { insightGain: 2, cohesion: 1, management: 0 }
      },
      {
        text: "立刻冲去操场",
        result: "你赶到操场时，两人已经被拉开了。张昊天嘴角流血，但眼神倔强。问他原因，他死活不说。",
        effect: { management: 1, insightGain: 1, studentMental: -2 }
      },
      {
        text: "交给德育处处理",
        result: "你把事情上报给了德育处。张昊天被记了警告处分，他看你的眼神里多了一丝冷漠。",
        effect: { management: 2, studentMental: -5, cohesion: -3 }
      }
    ]
  },
  {
    id: "event_6",
    title: "月考失利",
    description: "第一次月考成绩出来了，赵一鸣的排名又下降了。你看到他一个人坐在座位上，盯着卷子发呆。",
    condition: (state) => (state.examCount || 0) >= 1,
    involvedStudents: [6],
    choices: [
      {
        text: "私底下给他补课，不让全班知道",
        result: "每天晚自习后你留他多待二十分钟，针对性地补薄弱环节。他从一开始的拘谨，到后来主动问你问题。'老师，其实我一直想学好。'",
        effect: { insightExp: 2, studentMental: 3, teachingExp: 1 }
      },
      {
        text: "组织学习小组，让成绩好的带动他",
        result: "你悄悄安排林墨白和赵一鸣组成学习搭档，每天晚自习互相检查知识点。两周后赵一鸣的小测成绩有了明显进步，他的眼里重新有了光。",
        effect: { cohesion: 2, classGrades: 1, insightExp: 1 }
      },
      {
        text: "帮他分析试卷",
        result: "你把他叫到办公室，一道题一道题地帮他分析错因。他听得很认真，眼神里重新燃起了斗志。",
        effect: { insightGain: 2, studentMental: 2, management: 1 }
      },
      {
        text: "走过去安慰他",
        result: "你拍了拍他的肩膀，告诉他努力的人不会被辜负。他抬起头，眼睛红红的，但用力点了点头。",
        effect: { studentMental: 3, cohesion: 1, insightGain: 1 }
      },
      {
        text: "让他自己消化一下",
        result: "你没有打扰他。每个人都需要时间来面对失败。过了一会儿，他重新拿起了笔。",
        effect: { studentMental: -1, insightGain: 0 }
      }
    ]
  },
  {
    id: "event_7",
    title: "早恋传闻",
    description: "你听到班里有人在传苏晚晴和隔壁班男生的绯闻，说得有鼻子有眼的。",
    involvedStudents: [3],
    choices: [
      {
        text: "开一次班会讨论青春期话题",
        result: "你组织了一次'青春与成长'主题班会，让同学们自由讨论对友情和懵懂感情的看法。气氛意外地坦诚，不少学生说出了自己的困惑。",
        effect: { cohesion: 3, studentMental: 2, insightExp: 1 }
      },
      {
        text: "找那个男生也谈谈",
        result: "你约了隔壁班班主任，一起和那个男生聊了聊。对方很坦诚，说只是好朋友。你们约定好各自引导自己班的学生把握好分寸。",
        effect: { insightExp: 2, management: 1 }
      },
      {
        text: "旁敲侧击地提醒",
        result: "你在班会上讲了一个关于早恋的故事，没有点名。你看到苏晚晴的脸红了，但她很快又恢复了镇定。",
        effect: { management: 0, cohesion: 1, studentMental: 1 }
      },
      {
        text: "直接找苏晚晴谈话",
        result: "你把苏晚晴叫到办公室，她的脸一下子红了。在你的追问下，她承认自己确实对那个男生有好感，但保证不会影响学习。",
        effect: { management: 1, insightGain: 2, studentMental: -2 }
      },
      {
        text: "假装不知道，观察一下再说",
        result: "你决定先观察几天。几天后你发现苏晚晴的学习状态没有受到影响，你松了一口气。",
        effect: { insightGain: 1, cohesion: 0 }
      }
    ]
  },
  {
    id: "event_8",
    title: "宿舍矛盾",
    description: "生活老师反映，女生宿舍最近气氛有点紧张，好像有人闹别扭了。",
    involvedStudents: [7, 9],
    choices: [
      {
        text: "分别找她们谈话",
        result: "你分别找了黄诗琪和刘诗雨，了解到只是一些生活习惯上的小摩擦。在你的调解下，两人和好了。",
        effect: { insightGain: 2, cohesion: 2, studentMental: 2 }
      },
      {
        text: "让班长去处理",
        result: "你让苏晚晴去了解一下情况。班长果然有一套，没过几天，宿舍的气氛就缓和了。",
        effect: { cohesion: 3, management: 1, insightGain: 1 }
      },
      {
        text: "召开宿舍会议",
        result: "你召集了整个宿舍的女生，让大家开诚布公地谈一谈。虽然一开始有点尴尬，但最后大家都说出了心里话。",
        effect: { cohesion: 2, studentMental: 1, management: -1 }
      }
    ]
  },
  {
    id: "event_9",
    title: "运动会报名",
    description: "运动会就要到了，体育委员来找你，说报名的人不多，尤其是男生项目，还差好几个。",
    involvedStudents: [2, 12],
    choices: [
      {
        text: "让陈浩然带头",
        result: "你找陈浩然谈话，让他发挥体育生的带头作用。他一口答应，还拉了好几个兄弟一起报名。",
        effect: { cohesion: 3, insightGain: 1, studentMental: 2 }
      },
      {
        text: "动员全班参与",
        result: "你在班会上做了动员，强调集体荣誉感。最后报名人数勉强够了，但不少人是被硬拉着报的。",
        effect: { cohesion: 2, management: 1, studentMental: -1 }
      },
      {
        text: "自愿报名，不勉强",
        result: "你决定尊重大家的意愿，不勉强。最后报名的人虽然不多，但都是真心想参加的。",
        effect: { cohesion: -1, studentMental: 2, management: -1 }
      }
    ]
  },
  {
    id: "event_10",
    title: "转学生的秘密",
    description: "你在办公室整理资料时，无意中看到了何梦瑶的转学证明。上面的转学原因写得很模糊，似乎有什么隐情。",
    requiredAction: ["correct_homework", "call_parent"],
    involvedStudents: [11],
    choices: [
      {
        text: "找学校心理老师协助",
        result: "你联系学校心理老师，请她在合适的时机主动跟何梦瑶聊聊天。心理老师反馈她内心有创伤但在慢慢愈合，建议你多给予正向肯定。",
        effect: { insightExp: 3, management: 1, studentMental: 1 }
      },
      {
        text: "安排班干部多关照她",
        result: "你悄悄嘱咐苏晚晴在日常中多带一带何梦瑶。几周后你发现她开始融入班级了，课间也会和同学聊天了。",
        effect: { cohesion: 2, insightExp: 1, studentMental: 2 }
      },
      {
        text: "尊重她的隐私，不多问",
        result: "你把转学证明放回了档案袋。每个人都有自己的过去，她不愿意说，你也不会勉强。",
        effect: { studentMental: 2, cohesion: 1, insightGain: 0 }
      },
      {
        text: "找她聊聊",
        result: "你找何梦瑶谈话，问她转学的原因。她沉默了很久，最后只说了一句'过去的事，我不想再提了'。你没有再追问。",
        effect: { insightGain: 1, studentMental: -1, management: 0 }
      },
      {
        text: "打电话问她之前的学校",
        result: "你联系了她之前的班主任，了解到她之前因为被霸凌才转学的。你决定以后多关注她的心理状态。",
        effect: { insightExp: 3, management: 1, studentMental: -2 }
      }
    ]
  },
  {
    id: "event_11",
    title: "家长投诉作业太多",
    description: "一位家长打电话到学校教务处投诉，说孩子最近每天写作业到凌晨一点，认为老师布置的作业量不合理。",
    involvedStudents: [],
    choices: [
      {
        text: "在班里调查实际作业用时",
        result: "你让科代表统计了全班同学的作业完成时间。结果显示大多数人能在十一点前完成，但基础薄弱的同学确实需要更久。你据此做了分层调整。",
        effect: { insightExp: 3, cohesion: 1, studentMental: 2 }
      },
      {
        text: "联系投诉的家长当面沟通",
        result: "你主动约家长面谈，详细解释了每项作业的设计思路，也听取了家长的焦虑。最后双方达成共识：可以按难度分层布置作业。",
        effect: { management: 2, insightExp: 2, studentMental: 1 }
      },
      {
        text: "跟教务处解释作业安排",
        result: "你拿着备课本和作业清单找到教务主任，逐一说明每项作业的目的和预计用时。主任理解后帮你回复了家长，但也建议你关注学生实际完成时间。",
        effect: { management: 2, teachingExp: 1 }
      },
      {
        text: "缩减全班作业量",
        result: "你立刻减少了各科作业量。全班欢呼雀跃，但你也担心复习节奏会不会受影响。这是个需要平衡的问题。",
        effect: { cohesion: 2, studentMental: 3, classGrades: -1 }
      }
    ]
  },
  {
    id: "event_12",
    title: "月考成绩波动",
    description: "第二次月考成绩出炉，班级整体排名下滑了两个位次。年级组长在办公室意味深长地看了你一眼。",
    condition: (state) => (state.examCount || 0) >= 2,
    involvedStudents: [],
    choices: [
      {
        text: "找各科老师开碰头会",
        result: "你约了各科老师一起分析试卷和答题情况。物理老师说实验题失分严重，英语老师反映阅读理解有进步。你整合出一份针对性复习计划。",
        effect: { teachingExp: 2, management: 1, insightExp: 2 }
      },
      {
        text: "不公开成绩，私下关注",
        result: "你没有在班里提排名的事，而是私下找退步明显的几个学生分别聊了聊。他们反而因为没有公开批评而感到被信任。",
        effect: { studentMental: 3, insightExp: 1, cohesion: 1 }
      },
      {
        text: "召开成绩分析班会",
        result: "你在班会上把成绩数据摆在桌面上，和全班一起分析薄弱环节。大家没有互相指责，而是认真讨论怎么改进学习方法。",
        effect: { cohesion: 2, insightExp: 1, classGrades: 1 }
      },
      {
        text: "加大练习量，强化薄弱科目",
        result: "你决定增加薄弱科目的练习频次，每天多安排一套专项训练。短期内同学们叫苦不迭，但效果在下次测验中显现了出来。",
        effect: { classGrades: 2, studentMental: -2, management: 1 }
      }
    ]
  },
  {
    id: "event_13",
    title: "班级文化墙",
    description: "年级要求各班级打造一面'班级文化墙'，展示班级特色。班委们兴致勃勃地来找你商量方案。",
    involvedStudents: [3, 1],
    choices: [
      {
        text: "让全班投票决定主题",
        result: "你发起了全班投票，最终选出了'致我们的高三'作为主题。每个人都写了一句话贴上去，那面墙变得很有温度。",
        effect: { cohesion: 3, studentMental: 3, insightExp: 1 }
      },
      {
        text: "你亲自参与设计",
        result: "你和班委一起讨论了设计方案，还贡献了几个创意。同学们发现老师也有艺术细胞，师生关系更近了一步。",
        effect: { cohesion: 3, insightExp: 1, studentMental: 1 }
      },
      {
        text: "交给班委全权负责",
        result: "苏晚晴和林墨白牵头，带几个有美术功底的同学忙了一周。最终的文化墙创意十足，年级评比拿了二等奖。",
        effect: { cohesion: 4, studentMental: 2 }
      },
      {
        text: "简单弄一下就好",
        result: "你让班委贴了些照片和名言了事。文化墙评比得了倒数，几个班委有点失望。也许下次该多给他们一些空间。",
        effect: { cohesion: -2, studentMental: -1 }
      }
    ]
  },
  {
    id: "event_power_outage",
    title: "晚自习停电了",
    description: "晚自习上到一半，灯突然灭了。教室里先是一片安静，然后七嘴八舌的声音响起来：\"怎么回事？\"\"是不是跳闸了？\"\"老师，还上不上啊？\"已经有人开始窸窸窣窣收拾书包了。",
    involvedStudents: [],
    condition: (s) => s.absoluteDay > 30,
    choices: [
      {
        text: "看了看时间，提前放学",
        result: "你看了看表，还差半小时就到放学时间了。\"行了，今天提前下吧，路上注意安全。\"教室里响起一片小声的欢呼，大家收拾东西的动作飞快。",
        effect: { cohesion: 2, studentMental: 3 }
      },
      {
        text: "让大家安静坐着等电来",
        result: "你维持了一下秩序，让大家先在座位上坐好。等了十几分钟电才来，虽然没说话，但大家的心早就野了，剩下的半节课效率很低。",
        effect: { classGrades: -1 }
      },
      {
        text: "开手机手电筒，继续讲题",
        result: "\"都把手机拿出来，手电筒打开，我们把这道题讲完。\"虽然条件简陋，屏幕的光星星点点，但你还是坚持把这道题讲完了。学生们虽然嘴上抱怨，但还是认真听了。",
        effect: { classGrades: 1, studentMental: -1 }
      }
    ]
  },
  {
    id: "event_puppy_love",
    title: "晚自习下课后",
    description: "下晚自习后，你走在回家的路上，远远看到教学楼前的树影下站着两个人。走近了才发现是周子轩和沈知夏，两个人挨得很近，周子轩手里还拿着一瓶奶茶，沈知夏低着头在笑。他们也看到你了，瞬间僵住。",
    involvedStudents: [4, 5],
    condition: (s) => {
      return s.absoluteDay > 60 && s.absoluteDay < 250 && s.insight >= 3;
    },
    choices: [
      {
        text: "第二天分别找他们谈话",
        result: "你分别找两个人谈了话，没有批评，只是说\"高三了，什么事重要你们自己清楚，别影响学习，老师也不多说\"。两个人都红着脸点了点头。后来你发现他们成绩反而都进步了。",
        effect: { trust: { 4: 8, 5: 8 }, classGrades: 1 }
      },
      {
        text: "假装没看见，快步走过去",
        result: "你目不斜视地走了过去，就像什么都没看到。第二天上课，两个人都躲着你的目光，但听课明显认真了很多。有些事，不点破反而更好。",
        effect: { trust: { 4: 5, 5: 5 }, cohesion: 1 }
      },
      {
        text: "通知家长，调座位",
        result: "你给双方家长打了电话，还把他们的座位调开了。两个人上课都低着头，沈知夏还哭了一次。后来他们确实没再来往了，但成绩也掉了不少，看你的眼神总是躲躲闪闪的。",
        effect: { trust: { 4: -10, 5: -10 }, classGrades: -2, studentMental: -5, cohesion: -2 }
      }
    ]
  }
]

// 负面事件：长期不管纪律时触发
export const negativeEvents = [
  {
    id: "neg_skip_class",
    title: "有人逃课了",
    description: "下午第一节课，你发现陈浩然和张昊天的座位空着。问了同桌才知道，他们俩中午翻围墙出去上网了，到现在还没回来。",
    involvedStudents: [2, 10],
    choices: [
      {
        text: "私下谈话，给一次机会",
        result: "你没有声张，把两人叫到办公室谈了很久。张昊天一开始还嘴硬，后来也低下头承认了错误。你让他们写了检讨，保证下不为例。",
        effect: { cohesion: -1, trust: { 2: 5, 10: 3 } }
      },
      {
        text: "罚站一节课，算了",
        result: "你让两人在教室后面站了一节课。他们站是站了，但脸上满是不在乎的神情，其他同学也窃窃私语觉得老师管得太轻。",
        effect: { cohesion: -2 }
      },
      {
        text: "严肃处理，记过处分+叫家长",
        result: "你把两人从网吧揪了回来，当着全班的面严厉批评，并且通知了家长。陈浩然低着头不敢说话，张昊天却一脸不服气的样子。",
        effect: { cohesion: -3, classGrades: -1, studentMental: -2 }
      }
    ]
  },
  {
    id: "neg_fight",
    title: "班级打架",
    description: "课间有人跑来叫你，说张昊天和周子轩打起来了。你赶到教室时，两人正扭作一团，桌子都歪了。",
    involvedStudents: [10, 4],
    choices: [
      {
        text: "分别谈话，问清缘由",
        result: "你把两人分开谈话，终于搞清楚——周子轩笑张昊天是\"四肢发达头脑简单\"，张昊天急了就动手。你让他们互相道歉，两人不情不愿地和好了。",
        effect: { cohesion: -1, insightExp: 2, trust: { 4: 3, 10: 3 } }
      },
      {
        text: "各打五十大板，都罚站",
        result: "你把两人拉开，罚他们在办公室站了一下午。问原因谁都不肯说。你觉得自己像个判官，但清官难断家务事。",
        effect: { cohesion: -4, studentMental: -2 }
      },
      {
        text: "叫家长来处理",
        result: "你通知了双方家长。张昊天爸爸来了就给了他一巴掌，周子轩妈妈则护着自己孩子。办公室里乱成一锅粥，你夹在中间头疼不已。",
        effect: { cohesion: -5, studentMental: -3, mental: -15 }
      }
    ]
  },
  {
    id: "neg_homework",
    title: "作业大面积不交",
    description: "课代表抱来作业，你数了数——居然有十几个人没交。问原因，有的说不会做，有的说忘了，有的干脆不说话。",
    requiredAction: ["correct_homework"],
    involvedStudents: [],
    choices: [
      {
        text: "了解原因，调整作业量",
        result: "你调查了一下，发现最近各科作业都堆在一起，学生确实做不完。你和其他老师沟通后调整了作业量，没交的同学补交就算了。",
        effect: { cohesion: 3, studentMental: 3, classGrades: -1 }
      },
      {
        text: "全部罚抄，叫家长",
        result: "你勃然大怒，让没交的人罚抄十遍，并且通知家长。教室里哀鸿遍野。那天晚上你接了七八个家长的电话，解释到嗓子哑。",
        effect: { cohesion: -5, classGrades: 1, mental: -20, energy: -10 }
      },
      {
        text: "这次算了，下不为例",
        result: "你没追究，只是提醒大家下次记得交。但第二周，没交作业的人更多了。",
        effect: { classGrades: -2, cohesion: -3 }
      }
    ]
  },
  {
    id: "neg_cheat",
    title: "小测作弊",
    description: "随堂小测时，你从黄诗琪的桌缝里看到一张折得很小的纸条。她抬头对上你的目光，脸色一下白了，手忙脚乱地把纸条往袖子里塞。",
    involvedStudents: [7],
    choices: [
      {
        text: "课后单独谈话，不公开",
        result: "下课后你把她叫到办公室。她一开始还嘴硬，后来红着眼圈承认是怕考不好被家里说。你没收了纸条，没有声张。",
        effect: { insightExp: 2, trust: { 7: 2 }, studentMental: -1 }
      },
      {
        text: "当场没收，全班点名批评",
        result: "你当众收了她的纸条，点名批评。她脸涨得通红，伏在桌上哭了半节课，下课都没抬头。",
        effect: { management: 2, studentMental: -4, cohesion: -2 }
      },
      {
        text: "假装没看见，考完再说",
        result: "你走开了。这次小测她抄了个不错的分数，但你看得出来，她整节课都坐立不安。",
        effect: { classGrades: -1, studentMental: -2 }
      }
    ]
  },
  {
    id: "neg_phone",
    title: "上课玩手机",
    description: "晚自习你在走廊巡视，透过窗户看见孙浩宇低着头，桌肚里亮着一小块屏幕。他时不时抬头瞄一眼门口，没发现你。",
    requiredAction: ["observe"],
    involvedStudents: [12],
    choices: [
      {
        text: "进去收走手机，让他下课来领",
        result: "你推门进去，他手忙脚乱地塞手机，被你的眼神定住。你伸出手，他磨磨蹭蹭交出来。下课后他追到办公室，好话说了一箩筐。",
        effect: { management: 2, studentMental: -1 }
      },
      {
        text: "当众批评，杀一儆百",
        result: "你当场点了他，让他把手机交上来并写了检讨。教室里安静了不少，但你能感觉到几道目光躲着你。",
        effect: { management: 3, cohesion: -2, studentMental: -2 }
      },
      {
        text: "先记下，课后单独提醒",
        result: "你没当场点破，只在课后提醒了他一句。孙浩宇嘿嘿笑着保证没有下次，至于有没有，你也没把握。",
        effect: { insightExp: 1, trust: { 12: 2 } }
      }
    ]
  }
]

export default { randomEvents, negativeEvents }
