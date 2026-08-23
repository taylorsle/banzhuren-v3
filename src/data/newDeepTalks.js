// ============================================================================
// newDeepTalks — 5名新增学生的深度对话数据（多轮对话树）
//
// 新增学生：
//   8. 苏晚晴（id 3）— leadership_burnout：班长压力崩溃
//   9. 黄诗琪（id 7）— refuses_abroad：不愿出国 / 家庭裂痕
//  10. 王博文（id 8）— invisible：透明人的自我寻找
//  11. 刘诗雨（id 9）— separation_anxiety：分离焦虑 / 偷养仓鼠
//  12. 孙浩宇（id 12）— class_clown_mask：开心果的孤独面具
//
// 设计说明与铁律同 deepTalksData.js：
//   - 学生说话有分寸：试探、绕弯、用"大家都觉得"壮胆，不直白
//   - 只写老师能观察到的表情/动作/语气，不写内心独白
//   - 数值克制：单次 trust/mental 变动不超过 ±5
//   - 每套对话多轮多分支，不同选择有真实后果差异
//   - onceOnly: false，预留后续解锁接口
// ============================================================================

export const newDeepTalks = {
  // ==========================================================================
  // 8. 苏晚晴（id 3）—— leadership_burnout：班长压力崩溃
  //    发现：chainEvents W8 第一次月考后，老师注意到她频频出错
  //    方向：扛了太久的班长终于撑不住，不会主动求助，习惯硬撑
  //    她的问题不是"能不能做好"，而是"能不能不做"
  // ==========================================================================
  leadership_burnout: {
    studentId: 3,
    title: '关于最近的状态',
    triggerText: '你最近好像有点撑不住……',
    prerequisite: { discoveredSecret: 'leadership_burnout' },
    onceOnly: false,

    dialog: [
      // 第1轮：否认
      {
        student: '老师，我没事的。月考成绩确实不太理想，我会调整的。',
        narrator: '她坐得笔直，双手放在膝盖上，指甲掐进掌心——她大概没意识到这个动作。眼下的青黑色比上周又深了一层。',
        options: [
          {
            text: '我不是在说成绩，是在说你这个人',
            next: 1,
            effect: { trust: { 3: 3 }, studentMental: 1 },
            flag: 'saw_through',
          },
          {
            text: '月考的事先放一边，最近班里的事是不是太多了？',
            next: 2,
            effect: { trust: { 3: 2 } },
            flag: 'practical_concern',
          },
          {
            text: '你上周把王博文的名字念成了刘诗雨',
            next: 3,
            effect: { trust: { 3: 1 }, studentMental: -1 },
            flag: 'pointed_mistake',
          },
        ],
      },
      // 第2轮·saw_through：被看穿后的动摇
      {
        condition: { flag: 'saw_through' },
        student: '……老师怎么看出来的？',
        narrator:
          '她的肩膀塌了半寸，随即又撑了起来，像是条件反射。她低头看着自己的手，发现指甲掐出的印子，慢慢松开了。',
        options: [
          {
            text: '你黑眼圈快到下巴了',
            next: 4,
            effect: { trust: { 3: 2 } },
            flag: 'physical_sign',
          },
          {
            text: '你收作业本的时候少收了一组，自己没发现',
            next: 5,
            effect: { trust: { 3: 1 }, studentMental: -1 },
            flag: 'detail_sign',
          },
        ],
      },
      // 第2轮·practical_concern / pointed_mistake：从具体事件切入
      {
        condition: { flag: 'practical_concern' },
        student: '还好……就是有点顾不过来。月考要复习，班里纪律也要抓，还有家长会要准备材料。',
        narrator: '她把"家长会材料"几个字说得特别快，像是在列清单。说到一半停了下来，嘴唇动了动，把后半句咽了回去。',
        options: [
          {
            text: '家长会材料我让副班长帮你分担',
            next: 6,
            effect: { trust: { 3: 3 }, studentMental: 2 },
            flag: 'offered_help',
          },
          {
            text: '你一个人扛了多久了？',
            next: 8,
            effect: { trust: { 3: 2 } },
            flag: 'asked_duration',
          },
        ],
      },
      {
        condition: { flag: 'pointed_mistake' },
        student: '……那个，对不起。我最近确实有点……',
        narrator:
          '她没有说完。手指无意识地搓着校服袖口的线头，搓出一小团毛球。她的眼眶微微发红，但硬是没让眼泪掉下来。',
        options: [
          {
            text: '我不是来批评你的',
            next: 7,
            effect: { trust: { 3: 3 }, studentMental: 2 },
            flag: 'softened',
          },
          {
            text: '你从什么时候开始失眠的？',
            next: 9,
            effect: { trust: { 3: 2 } },
            flag: 'asked_sleep',
          },
        ],
      },
      // 第3轮·核心：班长身份的重压
      {
        condition: { flag: 'physical_sign' },
        student:
          '……其实不是睡不着。是闭眼之后脑子里一直在转——哪个同学的作业没交，纪律分扣了几分，下次月考还能不能保住前十。',
        narrator:
          '她说话的语速比平时快，像是终于找到了出口。但说到"保住前十"的时候，声音突然低了下来，手指攥紧了裙摆。',
        options: [
          {
            text: '你从什么时候开始觉得撑不住了？',
            next: 8,
            effect: { trust: { 3: 2 } },
            flag: 'asked_duration',
          },
          {
            text: '班长不是你一个人的事',
            next: 10,
            effect: { trust: { 3: 3 }, studentMental: 2 },
            flag: 'reframed_role',
          },
        ],
      },
      {
        condition: { flag: 'detail_sign' },
        student: '我以为没人注意到的。',
        narrator: '她的声音里有松了一口气的成分，也有更深的疲惫。她靠在椅背上，第一次在你面前没有保持"班长坐姿"。',
        options: [
          {
            text: '你不需要每件事都做到完美',
            next: 10,
            effect: { trust: { 3: 3 }, studentMental: 3 },
            flag: 'reframed_role',
          },
          {
            text: '你是从什么时候开始一个人扛所有的？',
            next: 8,
            effect: { trust: { 3: 2 } },
            flag: 'asked_duration',
          },
        ],
      },
      {
        condition: { flag: 'offered_help' },
        student: '……不用了，我能行的。副班长他自己也忙。',
        narrator:
          '她拒绝得很快，但说完之后停了两秒，像是在跟自己较劲。最后小声补了一句：「其实……确实是有点顾不过来了。」',
        options: [
          {
            text: '让副班长分担不是因为你不行，是因为本来就该这样',
            next: 10,
            effect: { trust: { 3: 3 }, studentMental: 2 },
            flag: 'reframed_role',
          },
          {
            text: '你一个人扛了多久了？',
            next: 8,
            effect: { trust: { 3: 2 } },
            flag: 'asked_duration',
          },
        ],
      },
      {
        condition: { flag: 'softened' },
        student: '……谢谢老师。',
        narrator:
          '她低下头，用手指抹了一下眼角，动作很快，像是怕被你看见。沉默了一会儿，她说：「其实我不知道该怎么跟你说。」',
        options: [
          {
            text: '慢慢说，不急',
            next: 8,
            effect: { trust: { 3: 3 }, studentMental: 2 },
            flag: 'asked_duration',
          },
          {
            text: '你可以不当那个什么都搞定的班长',
            next: 10,
            effect: { trust: { 3: 3 }, studentMental: 3 },
            flag: 'reframed_role',
          },
        ],
      },
      // 第4轮·asked_duration / asked_sleep：根源——从高一开始扛到现在
      {
        condition: { flag: 'asked_duration' },
        student: '高一当上班长的时候觉得挺好的，能帮老师做事，大家也信任我。到了高二还好……高三开始就不太对了。',
        narrator:
          '她的声音越来越轻，像是在说一件离自己很远的事。手指在膝盖上画着圈，节奏很慢。「每次考试都怕掉出去，掉出去了就觉得对不起所有人——老师你选我当班长的，爸妈花那么多钱让我读重点，同学们都觉得我什么都能搞定。」',
        options: [
          {
            text: '你怕的不是考试，是让别人失望',
            next: 10,
            effect: { trust: { 3: 4 }, studentMental: 3 },
            flag: 'named_fear',
          },
          {
            text: '如果你不是班长了呢？',
            next: 10,
            effect: { trust: { 3: 2 }, studentMental: 1 },
            flag: 'hypothetical',
          },
        ],
      },
      {
        condition: { flag: 'asked_sleep' },
        student: '大概……一个多月了。不是完全睡不着，就是半夜两三点会醒，然后脑子里开始列第二天要做的事。',
        narrator: '她说"列第二天要做的事"时苦笑了一下，像是也觉得自己荒唐。「有时候列着列着天就亮了。」',
        options: [
          {
            text: '你知道这不是正常的状态吧？',
            next: 10,
            effect: { trust: { 3: 3 }, studentMental: 2 },
            flag: 'gentle_reality',
          },
          {
            text: '从今天开始，睡前不许列清单',
            next: 10,
            effect: { trust: { 3: 2 }, studentMental: 1 },
            flag: 'practical_rule',
          },
        ],
      },
      // 第5轮·收束前：核心冲突——身份认同
      {
        student: '老师，你说……如果我不是班长了，我还能是谁？',
        narrator:
          '这句话她说得很轻，但每个字都像是想了很多遍才说出来的。她看着你，眼睛里有疲惫，也有一种小心翼翼的期待——像是希望你能给一个她自己也想不到的答案。',
        options: [
          {
            text: '你是苏晚晴。班长只是你做的一件事，不是你这个人',
            next: 11,
            effect: { trust: { 3: 5 }, studentMental: 4 },
            flag: 'named_identity',
            setFlag: 'found_self',
          },
          {
            text: '你可以是考了第八名的苏晚晴，也可以是考了第三十名的苏晚晴',
            next: 11,
            effect: { trust: { 3: 4 }, studentMental: 3 },
            flag: 'reframed_grades',
            setFlag: 'allowed_imperfect',
          },
          {
            text: '这个问题不该问我，该问你自己',
            next: 11,
            effect: { trust: { 3: 1 }, studentMental: -1 },
            flag: 'bounced_back',
          },
        ],
      },
      // 第6轮·收束
      {
        student: '……我想想。',
        narrator:
          '她沉默了很久。窗外的读书声断断续续传进来。她深吸了一口气，慢慢吐出来，肩膀比刚坐下时低了一些。她抬起头：「老师，家长会材料……能不能让副班长帮我弄一部分？」',
        options: [
          {
            text: '当然可以——以后有事直接说，别一个人扛',
            next: -1,
            effect: { trust: { 3: 3 }, studentMental: 3 },
            setFlag: 'learned_delegate',
            endNarrator:
              '她点了点头，站起来的时候腿有点麻，扶着桌角缓了两秒。走到门口，她回头看了你一眼，嘴唇动了动，最后说了句「谢谢老师」——这一次，声音里没有那种惯性的"班长式得体"了。',
          },
          {
            text: '你今天能做到开口求助，已经比考前十名难了',
            next: -1,
            effect: { trust: { 3: 4 }, studentMental: 4 },
            setFlag: 'acknowledged_tired',
            endNarrator:
              '她的眼眶红了一瞬，但没哭。她重重地点了一下头，像是在跟自己确认什么。走出去的时候，她的背还是直的，但不再绷得像根弦了。',
          },
        ],
      },
    ],
  },

  // ==========================================================================
  // 9. 黄诗琪（id 7）—— refuses_abroad：不愿出国 / 家庭裂痕
  //    发现：chainEvents W10 走廊听到她和母亲打电话争吵
  //    方向：公主病是保护色，家里父母关系破裂，出国是逃避她
  //    她不会直说"我爸妈要离婚"，会用"家里的事"带过
  // ==========================================================================
  refuses_abroad: {
    studentId: 7,
    title: '关于那天走廊里的电话',
    triggerText: '上次在走廊听到你打电话……',
    prerequisite: { discoveredSecret: 'refuses_abroad' },
    onceOnly: false,

    dialog: [
      // 第1轮：防御
      {
        student: '老师你听到了啊……没什么，就是我妈又催我办签证的事。',
        narrator:
          '她把"催"字说得带刺，随即又挂上惯常的无所谓表情，手拨了一下头发。但她的另一只手在校服口袋里攥着什么，指节鼓起来一块。',
        options: [
          {
            text: '你不想出国？',
            next: 1,
            effect: { trust: { 7: 3 } },
            flag: 'direct_question',
          },
          {
            text: '你妈催你出国，你怎么想？',
            next: 2,
            effect: { trust: { 7: 2 } },
            flag: 'indirect_question',
          },
          {
            text: '我不该偷听，但你情绪不太好，我有点担心',
            next: 3,
            effect: { trust: { 7: 2 }, studentMental: 1 },
            flag: 'expressed_concern',
          },
        ],
      },
      // 第2轮·direct / indirect：承认不想出国
      {
        condition: { flag: 'direct_question' },
        student: '……不想。',
        narrator: '她说完就闭上了嘴，像是在等你说"那怎么行"。等了两秒你没说话，她反而有些意外，抬起头看了你一眼。',
        options: [
          {
            text: '为什么不想？',
            next: 4,
            effect: { trust: { 7: 2 } },
            flag: 'asked_why',
          },
          {
            text: '你爸妈知道吗？',
            next: 5,
            effect: { trust: { 7: 1 } },
            flag: 'asked_parents',
          },
        ],
      },
      {
        condition: { flag: 'indirect_question' },
        student: '我怎么想有什么用，签证都在办了。',
        narrator: '她耸了耸肩，嘴角带着一丝讥讽的弧度。但她的脚尖在地面上画了一下，像是在压什么。',
        options: [
          {
            text: '你这么说，说明你有想法',
            next: 6,
            effect: { trust: { 7: 3 } },
            flag: 'pressed_gently',
          },
          {
            text: '签证在办不代表定了，你还有时间想',
            next: 7,
            effect: { trust: { 7: 2 } },
            flag: 'gave_space',
          },
        ],
      },
      // 第2轮·expressed_concern：关心让她卸下防御
      {
        condition: { flag: 'expressed_concern' },
        student: '……老师你不用操心这个。',
        narrator:
          '她的嘴硬了一秒，随即低下头。沉默了好一会儿，她小声说：「我就是不想走。」声音跟平时那个大嗓门的黄诗琪完全不一样。',
        options: [
          {
            text: '跟我说说为什么',
            next: 4,
            effect: { trust: { 7: 3 }, studentMental: 1 },
            flag: 'asked_why',
          },
          {
            text: '你家里是不是出了什么事？',
            next: 8,
            effect: { trust: { 7: 2 } },
            flag: 'asked_family',
          },
        ],
      },
      // 第3轮·asked_why / asked_parents / pressed_gently / gave_space：不愿出国的真正原因
      {
        condition: { flag: 'asked_why' },
        student: '因为……因为走了就什么都没了。',
        narrator:
          '她咬了一下嘴唇，像是在衡量要不要继续说。最后她还是开口了，但语速很快：「老师你知道吗，我爸妈已经半年没在一张桌子上吃过饭了。我妈觉得把我送出去，她就不用演了。」',
        options: [
          {
            text: '你觉得他们是在逃避，不是在为你打算',
            next: 8,
            effect: { trust: { 7: 4 }, studentMental: 2 },
            flag: 'named_truth',
          },
          {
            text: '你不想走，是因为不想让这个家散了',
            next: 8,
            effect: { trust: { 7: 3 }, studentMental: 3 },
            flag: 'understood_fear',
          },
        ],
      },
      {
        condition: { flag: 'asked_parents' },
        student: '他们知道。他们比谁都清楚。',
        narrator:
          '她冷笑了一声，但笑意没到眼底。「他们觉得把我送出去就好了，眼不见心不烦。」说完她顿了一下，像是觉得自己说多了，手指绞着头发。',
        options: [
          {
            text: '这不是你的错',
            next: 8,
            effect: { trust: { 7: 3 }, studentMental: 2 },
            flag: 'absolved_guilt',
          },
          {
            text: '你跟他们说过你不想走吗？',
            next: 9,
            effect: { trust: { 7: 2 } },
            flag: 'asked_communication',
          },
        ],
      },
      {
        condition: { flag: 'pressed_gently' },
        student: '……行吧。',
        narrator:
          '她深吸了一口气，靠在椅背上，手从口袋里抽出来——你看到是一张已经被揉皱的签证申请表。「我不想走。我妈非让我走。我爸不管。就这样。」',
        options: [
          {
            text: '你爸不管是什么意思？',
            next: 8,
            effect: { trust: { 7: 2 } },
            flag: 'asked_father',
          },
          {
            text: '你不想走的原因，只有这些吗？',
            next: 8,
            effect: { trust: { 7: 3 }, studentMental: 1 },
            flag: 'asked_deeper',
          },
        ],
      },
      {
        condition: { flag: 'gave_space' },
        student: '……老师，你真想听？',
        narrator:
          '她看了你一眼，像是在确认你不是随便问问。确认之后，她把手从口袋里拿出来——手里捏着一张皱巴巴的签证申请表，边角都毛了。',
        options: [
          {
            text: '想听',
            next: 4,
            effect: { trust: { 7: 3 } },
            flag: 'asked_why',
          },
          {
            text: '你说多少都行',
            next: 8,
            effect: { trust: { 7: 2 }, studentMental: 1 },
            flag: 'asked_family',
          },
        ],
      },
      // 第4轮·核心：家庭裂痕
      {
        student: '老师，你有没有见过那种……家还在，但已经不像家了？',
        narrator:
          '她的声音突然变得很平，像是在描述别人的事。「我爸半年没在家吃晚饭了。我妈每天化好妆出门，回来卸了妆就在沙发上坐着，一坐到半夜。他们不吵，比吵架还吓人。」她停了一下。「然后我妈说，给我办出国。我说我不去。她说这不是你说了算的。」',
        options: [
          {
            text: '你妈把她自己的问题压在了你身上',
            next: 9,
            effect: { trust: { 7: 4 }, studentMental: 3 },
            flag: 'named_burden',
          },
          {
            text: '你有没有想过，出国对你自己来说也许是条路？',
            next: 9,
            effect: { trust: { 7: 1 }, studentMental: -1 },
            flag: 'alternative_view',
          },
          {
            text: '这件事，你需要有人帮你跟家里谈',
            next: 9,
            effect: { trust: { 7: 3 }, studentMental: 2 },
            flag: 'offered_mediation',
          },
        ],
      },
      // 第5轮·收束前：选择与挣扎
      {
        student: '我不是没想过走。走了确实清净。',
        narrator:
          '她低着头，手指在签证申请表上折来折去。「但我走了，这个家就真散了。至少现在……周末回来还能看见两个人坐在同一张沙发上。虽然是各看各的手机。」她苦笑了一下。',
        options: [
          {
            text: '你不能用自己的未来去维系他们的婚姻',
            next: 10,
            effect: { trust: { 7: 4 }, studentMental: 3 },
            flag: 'separated_roles',
            setFlag: 'understood_family',
          },
          {
            text: '你留守也改变不了他们',
            next: 10,
            effect: { trust: { 7: -1 } },
            flag: 'hard_truth',
          },
          {
            text: '这个选择不该现在做——先高考，高考完再说',
            next: 10,
            effect: { trust: { 7: 2 }, studentMental: 2 },
            flag: 'deferred_decision',
            setFlag: 'deferred',
          },
        ],
      },
      // 第6轮·收束
      {
        student: '……我知道了。',
        narrator:
          '她把签证申请表叠了两下，塞回口袋。沉默了一会儿，她抬起头，平时的那股"公主"劲回来了几分——但你知道底下的东西不一样了。「老师，你能别跟别人说吗？」',
        options: [
          {
            text: '当然。但你需要帮忙的时候，来找我',
            next: -1,
            effect: { trust: { 7: 4 }, studentMental: 3 },
            setFlag: 'dropped_mask',
            endNarrator:
              '她点了点头，站起来的时候拨了拨头发——那个惯常的动作，但这一次不再是整理面具，只是习惯。走到门口她回头说了一句「老师你比我妈会聊天」，语气带着她特有的刺，但你听得出来，那是她在说谢谢。',
          },
          {
            text: '我可以不说，但你妈那边，要不要我帮你谈谈？',
            next: -1,
            effect: { trust: { 7: 3 }, studentMental: 2 },
            setFlag: 'offered_mediation',
            endNarrator:
              '她愣了一下，摇了摇头：「先不用。」但她的眼圈红了一瞬。她快步走出了办公室，走廊里传来她跟别人打招呼的声音——又恢复了那个大嗓门的黄诗琪。但你知道，面具底下多了一条裂缝。',
          },
        ],
      },
    ],
  },

  // ==========================================================================
  // 10. 王博文（id 8）—— invisible：透明人的自我寻找
  //    发现：chainEvents W12 作业本上写了苏晚晴的名字，课堂提问时明明会却僵住
  //    方向：存在感极低、没有自我、崇拜班长其实是渴望被看见
  //    他不会说"我很孤独"，会说"也没什么"
  // ==========================================================================
  invisible: {
    studentId: 8,
    title: '关于作业本上的名字',
    triggerText: '你上周的作业本上写了别人的名字……',
    prerequisite: { discoveredSecret: 'invisible' },
    onceOnly: false,

    dialog: [
      // 第1轮：尴尬
      {
        student: '啊……对不起老师，我写错了。',
        narrator:
          '他的脸一下子红了，手指不自觉地搓着裤缝。他低下头，声音很小：「就是手滑，不是故意的。」但他的耳朵尖也红了，不像是单纯的手滑。',
        options: [
          {
            text: '你写的是苏晚晴的名字，不只手滑这么简单吧',
            next: 1,
            effect: { trust: { 8: 2 } },
            flag: 'gentle_press',
          },
          {
            text: '没关系，以后注意就行',
            next: 2,
            effect: { trust: { 8: -1 } },
            flag: 'dismissed',
          },
          {
            text: '你最近是不是有什么心事？上课叫你回答问题，你明明会却没说话',
            next: 3,
            effect: { trust: { 8: 3 }, studentMental: 1 },
            flag: 'noticed_freeze',
          },
        ],
      },
      // 第2轮·gentle_press：被温和点破后的沉默
      {
        condition: { flag: 'gentle_press' },
        student: '……',
        narrator:
          '他张了张嘴，什么也没说出来。沉默持续了十几秒，你看到他的喉结动了一下，像是在咽什么东西。最后他说了一句很轻的话：「老师，我是不是……特别没存在感？」',
        options: [
          {
            text: '你怎么会这么想？',
            next: 5,
            effect: { trust: { 8: 3 }, studentMental: 1 },
            flag: 'asked_why',
          },
          {
            text: '你今天能说出这句话，说明你有存在感',
            next: 10,
            effect: { trust: { 8: 4 }, studentMental: 2 },
            flag: 'reframed',
          },
        ],
      },
      // 第2轮·dismissed：被忽视后的退缩
      {
        condition: { flag: 'dismissed' },
        student: '嗯，好的。',
        narrator:
          '他站起来准备走，动作很轻，椅子没发出声音。走到门口时他停了一下，回头看了一眼你桌上的作业本，嘴唇动了动，最后什么也没说。',
        options: [
          {
            text: '等一下——坐下，我还有话说',
            next: 4,
            effect: { trust: { 8: 3 }, studentMental: 1 },
            flag: 'called_back',
          },
          {
            text: '（让他走）',
            next: -1,
            effect: { trust: { 8: -2 }, studentMental: -2 },
            endNarrator:
              '他走了。门关得很轻，像是怕打扰到谁。你翻开他的作业本，字迹工工整整，每道题都写了——包括选做题。你突然意识到，你几乎想不起来上一次单独跟他说话是什么时候。',
          },
        ],
      },
      // 第2轮·noticed_freeze / called_back：从课堂表现切入
      {
        condition: { flag: 'noticed_freeze' },
        student: '……那个，我确实知道答案的。但站起来的时候脑子就空了。',
        narrator: '他说话的时候眼睛盯着自己的鞋尖，双手背在身后，像是在罚站。「不是不会，就是……张不开嘴。」',
        options: [
          {
            text: '你怕说错？',
            next: 7,
            effect: { trust: { 8: 2 } },
            flag: 'asked_fear',
          },
          {
            text: '你觉得就算说了也没人在意？',
            next: 8,
            effect: { trust: { 8: 4 }, studentMental: 2 },
            flag: 'named_invisibility',
          },
        ],
      },
      {
        condition: { flag: 'called_back' },
        student: '老师？',
        narrator: '他转过身，有些意外。站在门口的姿势很拘谨，双手不知道该放哪里，最后垂在身体两侧。',
        options: [
          {
            text: '你作业做得很好，选做题都写了',
            next: 9,
            effect: { trust: { 8: 4 }, studentMental: 3 },
            flag: 'praised_work',
          },
          {
            text: '你知道自己为什么会写错名字吗？',
            next: 6,
            effect: { trust: { 8: 2 } },
            flag: 'asked_why',
          },
        ],
      },
      // 第3轮·核心：透明人的日常
      {
        student: '老师，你有没有那种……明明在教室里坐着，但觉得谁都没注意到你的感觉？',
        narrator:
          '他说这话的时候声音很平，不像是抱怨，更像是在陈述一个他已经接受的事实。「课间的时候大家聊天，我插了一句，没人接，然后话题就过去了。不是我说的不对，就是……没人听到。」他顿了顿。「或者是听到了，但觉得不重要。」',
        options: [
          {
            text: '我听到了。你现在说的每个字我都听到了',
            next: 11,
            effect: { trust: { 8: 5 }, studentMental: 4 },
            flag: 'affirmed_existence',
          },
          {
            text: '你觉得苏晚晴为什么能被注意到？',
            next: 6,
            effect: { trust: { 8: 2 } },
            flag: 'asked_about_squ',
          },
          {
            text: '你有没有试过主动跟别人说？',
            next: 7,
            effect: { trust: { 8: 1 } },
            flag: 'asked_initiative',
          },
        ],
      },
      // 第4轮·根源：从崇拜班长说起
      {
        condition: { flag: 'asked_why' },
        student: '我不知道……可能就是习惯了。',
        narrator:
          '他沉默了一会儿，突然说了一句看似无关的话：「苏晚晴她每次说话，大家都会听。不是因为她声音大，是她说话的时候，眼睛是看着你的。」他低下头。「我说话的时候眼睛看桌子。」',
        options: [
          {
            text: '你看桌子不是因为你不敢，是因为你习惯了不被回应',
            next: 11,
            effect: { trust: { 8: 4 }, studentMental: 2 },
            flag: 'named_pattern',
          },
          {
            text: '你想成为苏晚晴那样的人？',
            next: 11,
            effect: { trust: { 8: 2 } },
            flag: 'asked aspiration',
          },
        ],
      },
      {
        condition: { flag: 'asked_fear' },
        student: '也不是怕说错……就是觉得，说了又怎样呢。',
        narrator:
          '他把"又怎样呢"三个字说得很轻，像是自言自语。「对的就是对的，错的就是错的，我说不说，有什么区别。」他搓了搓手指。「反正也没人记着我答过什么。」',
        options: [
          {
            text: '你不说话，别人确实记不住你——但不是因为你不行',
            next: 11,
            effect: { trust: { 8: 4 }, studentMental: 2 },
            flag: 'gentle_truth',
          },
          {
            text: '你上次月考物理选择题全对，我记得',
            next: 11,
            effect: { trust: { 8: 5 }, studentMental: 3 },
            flag: 'remembered_detail',
          },
        ],
      },
      {
        condition: { flag: 'named_invisibility' },
        student: '……老师你怎么知道的。',
        narrator:
          '他的声音有点抖，不是害怕，是被人说中了之后的震动。他低着头，肩膀微微缩起来，但这次没有回避，而是等在那儿，像是第一次有人愿意听他说下去。',
        options: [
          {
            text: '因为我一直在看你，只是你不知道',
            next: 11,
            effect: { trust: { 8: 5 }, studentMental: 4 },
            flag: 'affirmed_existence',
          },
          {
            text: '你的存在感不需要别人给，需要你自己给',
            next: 11,
            effect: { trust: { 8: 3 }, studentMental: 2 },
            flag: 'empowered',
          },
        ],
      },
      {
        condition: { flag: 'praised_work' },
        student: '……真的吗？',
        narrator:
          '他抬起头，眼睛里有明显的意外。他大概没想到老师会夸他作业。嘴唇动了动，像是想说什么，最后说了一句：「谢谢老师。」声音不大，但比之前稳了一些。',
        options: [
          {
            text: '你不缺能力，缺的是让别人看到你',
            next: 11,
            effect: { trust: { 8: 4 }, studentMental: 3 },
            flag: 'empowered',
          },
          {
            text: '下周物理课，我要点你回答问题——你准备好了就说',
            next: 11,
            effect: { trust: { 8: 3 }, studentMental: 2 },
            flag: 'arranged_participation',
          },
        ],
      },
      {
        condition: { flag: 'reframed' },
        student: '……老师你是第一个这么说的。',
        narrator:
          '他吸了一下鼻子，不是哭，是那种忍了很久终于被看到之后的反应。他的手从裤缝上松开了，放在膝盖上，手指还在微微发抖。',
        options: [
          {
            text: '你不是透明人，只是安静。安静不是缺点',
            next: 11,
            effect: { trust: { 8: 4 }, studentMental: 3 },
            flag: 'affirmed_quiet',
          },
          {
            text: '你崇拜苏晚晴不是想成为她，是想有人像她那样被看见',
            next: 11,
            effect: { trust: { 8: 5 }, studentMental: 3 },
            flag: 'named_truth',
          },
        ],
      },
      // 第5轮·收束前：第一个属于自己的想法
      {
        student: '老师，我跟你说个事——其实我挺喜欢物理的。',
        narrator:
          '他说这句话的时候，声音比之前大了一点。不是大声，但至少你不用凑近就能听清。他的眼睛看着你，不是看桌面。「不是那种考高分喜欢的，就是……觉得力学那部分特别有意思。一个物体放在那儿，什么力作用在它身上，它就会怎么动。很清楚，不像人。」',
        options: [
          {
            text: '这是我第一次听你说你"喜欢"什么',
            next: 12,
            effect: { trust: { 8: 5 }, studentMental: 4 },
            flag: 'first_voice',
            setFlag: 'found_voice',
          },
          {
            text: '那你以后物理课，能不能试着举手？',
            next: 12,
            effect: { trust: { 8: 3 }, studentMental: 2 },
            flag: 'small_step',
            setFlag: 'first_opinion',
          },
        ],
      },
      // 第6轮·收束
      {
        student: '……我试试。',
        narrator:
          '他站起来的时候比坐下时高了那么一点点——不是真的长高了，是背直了一些。他走到门口，犹豫了一下，转过身来。「老师，谢谢你——叫住我。」他说"叫住我"三个字的时候，声音有点哑。',
        options: [
          {
            text: '以后想到什么就来跟我说，什么时候都行',
            next: -1,
            effect: { trust: { 8: 4 }, studentMental: 3 },
            setFlag: 'first_noticed',
            endNarrator:
              '他点了点头，这一次没有低着头走。走廊里有人跟他打招呼，他愣了一下——然后回了一声。声音不大，但他回了。你看着他的背影消失在拐角，第一次觉得这个"透明"的孩子，有了自己的轮廓。',
          },
          {
            text: '下周物理课我等你举手',
            next: -1,
            effect: { trust: { 8: 3 }, studentMental: 2 },
            setFlag: 'spoke_up',
            endNarrator:
              '他"嗯"了一声，声音里有一丝紧张。但走出办公室的时候，他的脚步比来时重了一些——不是沉重，是那种脚踩在地上的踏实感。下周的物理课，你看到第三排靠门的位置，有一只手举了起来——不高，但举了。',
          },
        ],
      },
    ],
  },

  // ==========================================================================
  // 11. 刘诗雨（id 9）—— separation_anxiety：分离焦虑 / 偷养仓鼠
  //    发现：chainEvents W6 宿舍检查发现仓鼠笼
  //    方向：从未离家的乖乖女，仓鼠是情感寄托，真正问题是分离焦虑
  //    她不会说"我害怕一个人"，会哭，会说"我想回家"
  // ==========================================================================
  separation_anxiety: {
    studentId: 9,
    title: '关于宿舍里的小东西',
    triggerText: '你宿舍检查的时候……那只仓鼠……',
    prerequisite: { discoveredSecret: 'separation_anxiety' },
    onceOnly: false,

    dialog: [
      // 第1轮：害怕被处分
      {
        student: '老师，对不起……我知道不能养的……你别告诉我妈，求你了。',
        narrator:
          '她的眼眶一下子就红了，嘴唇抿着，像是在拼命忍住不哭。双手绞在一起，指节发白。她的声音发抖，但不是怕被骂的那种抖，是更深层的恐惧。',
        options: [
          {
            text: '先别急，我不是来处分你的',
            next: 1,
            effect: { trust: { 9: 3 }, studentMental: 2 },
            flag: 'de_escalated',
          },
          {
            text: '宿舍不能养宠物，这个规矩你知道——但我想先听你说说',
            next: 2,
            effect: { trust: { 9: 2 } },
            flag: 'rule_then_listen',
          },
          {
            text: '你养了多久了？',
            next: 3,
            effect: { trust: { 9: 1 } },
            flag: 'asked_duration',
          },
        ],
      },
      // 第2轮·de_escalated / rule_then_listen：安全感建立
      {
        condition: { flag: 'de_escalated' },
        student: '真的吗……',
        narrator:
          '她的肩膀松了下来，但眼泪还是掉了。她用袖子擦了一下，吸了吸鼻子。「它叫团子。我妈送我来学校那天，路过宠物市场买的……说陪我。」说到"说陪我"三个字，她的声音又碎了。',
        options: [
          {
            text: '你妈买给你的？那她知道你带到学校了？',
            next: 7,
            effect: { trust: { 9: 2 } },
            flag: 'asked_mother',
          },
          {
            text: '你带它来学校，是因为一个人睡不踏实？',
            next: 4,
            effect: { trust: { 9: 4 }, studentMental: 2 },
            flag: 'named_anxiety',
          },
        ],
      },
      {
        condition: { flag: 'rule_then_listen' },
        student: '……它叫团子。',
        narrator:
          '她低着头，声音小得像蚊子叫。手指搓着校服袖口，搓出一小块毛球。「开学第二周带的……我妈送我来那天买的，说让它陪我。」她停了一下。「我晚上睡不着的时候，听它跑轮的声音就能睡了。」',
        options: [
          {
            text: '你为什么睡不着？',
            next: 5,
            effect: { trust: { 9: 3 }, studentMental: 1 },
            flag: 'asked_sleep',
          },
          {
            text: '你以前在家也是这样吗？需要什么声音才能睡？',
            next: 6,
            effect: { trust: { 9: 3 }, studentMental: 2 },
            flag: 'asked_pattern',
          },
        ],
      },
      // 第2轮·asked_duration：直接切入
      {
        condition: { flag: 'asked_duration' },
        student: '开学第二周就带了……一个多月了。',
        narrator:
          '她吸了吸鼻子，声音还带着哭腔。「没人发现过。我把它放在鞋盒里，塞在床底下，晚上才放出来。它很安静的，不叫。」她说"不叫"的时候，像是在替仓鼠辩护。',
        options: [
          {
            text: '我不是要没收它——我想知道你为什么需要它',
            next: 4,
            effect: { trust: { 9: 4 }, studentMental: 2 },
            flag: 'named_anxiety',
          },
          {
            text: '你在家也是这样吗？需要东西陪着才能睡？',
            next: 6,
            effect: { trust: { 9: 3 }, studentMental: 1 },
            flag: 'asked_pattern',
          },
        ],
      },
      // 第3轮·核心：分离焦虑的根源
      {
        condition: { flag: 'named_anxiety' },
        student: '……老师，我没住过校。',
        narrator:
          '她的声音又小了一些，像是在说一件丢人的事。「在家的时候我妈每天晚上都来我房间，就是坐一会儿，也不说话。来了学校之后，晚上宿舍灯一关，我就……」她没说下去，但你看到她的手在发抖。「就觉得呼吸不上来。」',
        options: [
          {
            text: '这不是丢人的事——很多人第一次离家都会这样',
            next: 8,
            effect: { trust: { 9: 4 }, studentMental: 3 },
            flag: 'normalized',
          },
          {
            text: '团子跑轮的声音，替代了你妈陪你的感觉',
            next: 8,
            effect: { trust: { 9: 5 }, studentMental: 2 },
            flag: 'named_function',
          },
        ],
      },
      {
        condition: { flag: 'asked_sleep' },
        student: '就是……关了灯之后。宿舍里别人都睡了，我就醒着。',
        narrator:
          '她搓着手腕内侧，那里有一小块皮肤被搓得发红。「有时候心脏突然跳得很快，手心出汗，觉得喘不上气。听团子跑轮的声音就会好一点。」她说完又补了一句：「我知道它只是个仓鼠。」',
        options: [
          {
            text: '你知道这是焦虑，对吗？',
            next: 8,
            effect: { trust: { 9: 3 }, studentMental: 1 },
            flag: 'named_anxiety',
          },
          {
            text: '团子不只是仓鼠——它是你给自己找的"妈妈"',
            next: 8,
            effect: { trust: { 9: 5 }, studentMental: 3 },
            flag: 'named_function',
          },
        ],
      },
      {
        condition: { flag: 'asked_pattern' },
        student: '在家不用……因为我妈在。',
        narrator:
          '她说"我妈在"三个字的时候，眼泪又掉了下来。不是嚎啕大哭，是那种无声的、一颗一颗往下掉。「她不用做什么，在隔壁房间我就能睡着。来了这边……隔壁是同学，不是妈妈。」',
        options: [
          {
            text: '你怕的不是黑，是身边没有让你安心的人',
            next: 8,
            effect: { trust: { 9: 5 }, studentMental: 3 },
            flag: 'named_root',
          },
          {
            text: '你妈知道你这样吗？',
            next: 7,
            effect: { trust: { 9: 2 } },
            flag: 'asked_mother',
          },
        ],
      },
      {
        condition: { flag: 'asked_mother' },
        student: '她不知道……我不想让她担心。',
        narrator:
          '她擦了擦眼泪，声音带着鼻音。「她打电话问我怎么样，我都说挺好的。但每次挂了电话就……」她吸了一下鼻子。「团子是她在路上买的，她不知道我把它带学校来了。」',
        options: [
          {
            text: '你觉得告诉她，她会怎么办？',
            next: 8,
            effect: { trust: { 9: 2 } },
            flag: 'explored_mother',
          },
          {
            text: '你妈如果知道你晚上喘不上气，她会比知道你养仓鼠更担心',
            next: 8,
            effect: { trust: { 9: 4 }, studentMental: 2 },
            flag: 'reframed_severity',
          },
        ],
      },
      // 第4轮·核心深入
      {
        student: '老师，我是不是太没用了……别人都能适应，就我这样。',
        narrator: '她的声音里有明显的自厌。她低着头，手指抠着椅子扶手上的漆皮。「都高三了还怕离开家，说出来都丢人。」',
        options: [
          {
            text: '你不是没用，你只是从来没离开过家——这不怪你',
            next: 9,
            effect: { trust: { 9: 5 }, studentMental: 4 },
            flag: 'absolved_self',
          },
          {
            text: '高三了确实要学会自己面对——但不是今天，也不是一个人',
            next: 9,
            effect: { trust: { 9: 3 }, studentMental: 2 },
            flag: 'gradual_approach',
          },
          {
            text: '你觉得"丢人"比"难受"更重要吗？',
            next: 9,
            effect: { trust: { 9: 4 }, studentMental: 2 },
            flag: 'challenged_shame',
          },
        ],
      },
      // 第5轮·收束前：关于仓鼠的去留
      {
        student: '那团子……老师，团子怎么办？',
        narrator:
          '她抬起头看着你，眼睛红红的，嘴唇抿得很紧。她的手不自觉地伸向口袋——大概是在摸什么跟团子有关的东西。「宿舍确实不能养……但我舍不得。」',
        options: [
          {
            text: '团子先放我这儿养着，你每天来看它——但你要开始学着自己睡',
            next: 10,
            effect: { trust: { 9: 5 }, studentMental: 3 },
            flag: 'compromise',
            setFlag: 'kept_hamster',
          },
          {
            text: '周末带回家，让妈妈帮你养。你跟她聊聊',
            next: 10,
            effect: { trust: { 9: 3 }, studentMental: 2 },
            flag: 'sent_home',
            setFlag: 'understood_anxiety',
          },
          {
            text: '你自己决定——但不管怎么决定，我都帮你',
            next: 10,
            effect: { trust: { 9: 4 }, studentMental: 3 },
            flag: 'autonomy',
            setFlag: 'found_courage',
          },
        ],
      },
      // 第6轮·收束
      {
        student: '……谢谢你老师。',
        narrator:
          '她站起来，用袖子擦了擦脸。吸了吸鼻子，声音还有点闷，但不再发抖了。她走到门口，停了一下，转过身来。「老师，我今晚可能还是会睡不着……但我会试的。」',
        options: [
          {
            text: '睡不着就来找我，我办公室到十点',
            next: -1,
            effect: { trust: { 9: 5 }, studentMental: 4 },
            setFlag: 'found_courage',
            endNarrator:
              '她点了点头，嘴角动了一下，不算笑，但比进来时好了很多。那天的晚自习，你在走廊巡视时路过她的宿舍，听到里面很安静——没有跑轮的声音。你不确定她睡着了没有，但至少，她在试。',
          },
          {
            text: '团子我帮你放在办公室窗台上，你随时来看',
            next: -1,
            effect: { trust: { 9: 4 }, studentMental: 3 },
            setFlag: 'kept_hamster',
            endNarrator:
              '她的眼泪又掉了，但这次是笑着掉的。她小声说了句「团子拜托你了」，然后跑出了办公室。第二天早读，你看到她座位上多了一张纸条——画了只圆滚滚的仓鼠，旁边写着"谢谢老师"。字迹歪歪扭扭的，但很认真。',
          },
        ],
      },
    ],
  },

  // ==========================================================================
  // 12. 孙浩宇（id 12）—— class_clown_mask：开心果的孤独面具
  //    发现：chainEvents W14 放学后教室只剩他一人，沉默地坐着，判若两人
  //    方向：搞笑是获取关注的手段，怕被遗忘，家里父母忙不管他
  //    他不会说"我孤独"，会用玩笑带过，但在被看穿后会沉默
  // ==========================================================================
  class_clown_mask: {
    studentId: 12,
    title: '关于放学后一个人坐在教室',
    triggerText: '今天放学后看你一个人坐在教室……',
    prerequisite: { discoveredSecret: 'class_clown_mask' },
    onceOnly: false,

    dialog: [
      // 第1轮：用玩笑防御
      {
        student: '哈哈，老师你看到啦？我在思考人生！——开玩笑的，就是不想那么早回宿舍。',
        narrator:
          '他的笑来得很快，嘴角翘得标准，声音比平时还大了一号。但你注意到他笑的时候眼睛没有动——平时他讲笑话时眼睛会眯起来，今天没有。',
        options: [
          {
            text: '你今天在教室里坐了四十分钟，一直没动',
            next: 1,
            effect: { trust: { 12: 3 } },
            flag: 'factual_press',
          },
          {
            text: '你不想回宿舍？',
            next: 3,
            effect: { trust: { 12: 2 } },
            flag: 'asked_dorm',
          },
          {
            text: '别笑了，跟我说实话',
            next: 2,
            effect: { trust: { 12: 2 }, studentMental: -1 },
            flag: 'direct_stop',
          },
        ],
      },
      // 第2轮·factual_press / direct_stop：面具裂缝
      {
        condition: { flag: 'factual_press' },
        student: '……老师你连这个都数啊。',
        narrator:
          '他的笑卡在脸上，维持了两秒，然后慢慢垮了。他低下头，手指在桌面上画着什么。「就是……不想回去。」这次没有笑。',
        options: [
          {
            text: '宿舍里怎么了？',
            next: 3,
            effect: { trust: { 12: 2 } },
            flag: 'asked_dorm',
          },
          {
            text: '不想回宿舍，也不想回家？',
            next: 12,
            effect: { trust: { 12: 3 }, studentMental: 1 },
            flag: 'asked_home',
          },
        ],
      },
      {
        condition: { flag: 'direct_stop' },
        student: '……',
        narrator:
          '他张了张嘴，那个笑还挂在嘴角，但已经像是一张贴歪了的贴纸。沉默了几秒，他伸手搓了搓脸，再放下来的时候，笑没了。「老师，你怎么突然这样啊。」他说这话的时候声音很低，不像在抱怨，更像是在问：你今天怎么不按常理出牌。',
        options: [
          {
            text: '因为我今天看到的孙浩宇，跟平时不一样',
            next: 8,
            effect: { trust: { 12: 4 }, studentMental: 2 },
            flag: 'named_contrast',
          },
          {
            text: '你不用一直笑给我看',
            next: 9,
            effect: { trust: { 12: 3 }, studentMental: 1 },
            flag: 'permission_drop',
          },
        ],
      },
      // 第2轮·asked_dorm：从宿舍切入
      {
        condition: { flag: 'asked_dorm' },
        student: '宿舍没什么……就是回去也是一个人。',
        narrator:
          '他说"一个人"的时候，嘴角习惯性地翘了一下，像是准备接一句玩笑。但这次玩笑没来。他自己也愣了一下，把嘴闭上了。',
        options: [
          {
            text: '你的室友呢？',
            next: 10,
            effect: { trust: { 12: 1 } },
            flag: 'asked_roommates',
          },
          {
            text: '你平时不是跟谁都能聊？怎么回去反而一个人了',
            next: 11,
            effect: { trust: { 12: 3 }, studentMental: 1 },
            flag: 'named_gap',
          },
        ],
      },
      // 第3轮·核心：面具背后的真相
      {
        student: '老师，你知道我为什么老讲笑话吗？',
        narrator:
          '他没等你回答，自己接着说了。声音很轻，像是怕被外面的人听见。「因为我不讲笑话的时候，没人理我。」他低着头，手指抠着桌面上的一道划痕。「从初中就这样。我不搞笑的时候，就那个……没什么存在感。」',
        options: [
          {
            text: '你觉得不讲笑话的孙浩宇不值得被注意？',
            next: 5,
            effect: { trust: { 12: 4 }, studentMental: 2 },
            flag: 'named_worth',
          },
          {
            text: '你从什么时候开始觉得必须搞笑才有人理你？',
            next: 6,
            effect: { trust: { 12: 3 } },
            flag: 'asked_origin',
          },
          {
            text: '你今天不搞笑，我不是也在这跟你说话吗？',
            next: 7,
            effect: { trust: { 12: 5 }, studentMental: 3 },
            flag: 'counter_evidence',
          },
        ],
      },
      // 第4轮·根源：家庭
      {
        condition: { flag: 'named_worth' },
        student: '……也不全是。',
        narrator:
          '他沉默了一会儿，手指还在抠那道划痕。「就是从小家里没人理我。我爸妈开小卖部的，从早忙到晚。我小时候在店里写作业，为了让他们看我一眼，就讲学校里的笑话。我妈有时候会笑一下，然后继续忙。」他说"笑一下"的时候，嘴角没翘。',
        options: [
          {
            text: '你学会了用笑话换关注，但那不是你全部的价值',
            next: 13,
            effect: { trust: { 12: 4 }, studentMental: 3 },
            flag: 'reframed_value',
          },
          {
            text: '你现在还需要用笑话换吗？',
            next: 13,
            effect: { trust: { 12: 3 }, studentMental: 1 },
            flag: 'asked_current',
          },
        ],
      },
      {
        condition: { flag: 'asked_origin' },
        student: '小学三年级吧。',
        narrator:
          '他想了想，说得很确定。「那年我考了全班倒数，我爸妈连骂都没骂我——不是开明，是顾不上。后来我在班上讲了个笑话，全班笑了，有人跑过来跟我说"孙浩宇你真好玩"。我当时就觉得……哦，原来这样他们就能记住我。」',
        options: [
          {
            text: '你把"被记住"和"被喜欢"搞混了',
            next: 13,
            effect: { trust: { 12: 4 }, studentMental: 2 },
            flag: 'distinguished',
          },
          {
            text: '你爸妈不是不在乎你，是顾不上',
            next: 13,
            effect: { trust: { 12: 2 }, studentMental: 1 },
            flag: 'reframed_parents',
          },
        ],
      },
      {
        condition: { flag: 'counter_evidence' },
        student: '……',
        narrator:
          '他愣住了。嘴唇动了动，像是想说什么，又咽了回去。他的眼睛有一点红，但很快就眨掉了。沉默了好一会儿，他说：「老师，你是因为我是你学生才跟我说话的吧。」语气不像在质疑，更像是在确认一个让他不太敢相信的可能性。',
        options: [
          {
            text: '不全是。你这个人挺有意思的——不是你讲的笑话，是你',
            next: 13,
            effect: { trust: { 12: 5 }, studentMental: 4 },
            flag: 'affirmed_person',
          },
          {
            text: '你不需要搞笑，我也会跟你说话',
            next: 13,
            effect: { trust: { 12: 4 }, studentMental: 3 },
            flag: 'unconditional',
          },
        ],
      },
      {
        condition: { flag: 'named_contrast' },
        student: '今天那个……才是正常的我吧。平时那个才是装的。',
        narrator:
          '他说得很坦白，像是卸了货终于轻松了。但随即又习惯性地补了一句：「老师你可别告诉别人啊，我人设塌了。」——玩笑的壳子又套上了，但这次他自己也知道你看得出来。',
        options: [
          {
            text: '你不用在我面前维持人设',
            next: 9,
            effect: { trust: { 12: 4 }, studentMental: 2 },
            flag: 'permission_drop',
          },
          {
            text: '你说了"正常的你"——那你觉得正常的你是什么样的？',
            next: 4,
            effect: { trust: { 12: 3 }, studentMental: 1 },
            flag: 'asked_real_self',
          },
        ],
      },
      {
        condition: { flag: 'permission_drop' },
        student: '……老师你挺有意思的。',
        narrator:
          '他说"有意思"的方式跟平时完全不同——不是夸张的语气，不是冲着笑点去的。是那种安安静静的、认真的"有意思"。他靠在椅背上，第一次在你面前没有摆出那副"活宝"的姿势。',
        options: [
          {
            text: '你不搞笑的时候，也挺有意思的',
            next: 13,
            effect: { trust: { 12: 5 }, studentMental: 4 },
            flag: 'affirmed_person',
          },
          {
            text: '你从小就是靠搞笑换关注的吗？',
            next: 6,
            effect: { trust: { 12: 3 } },
            flag: 'asked_origin',
          },
        ],
      },
      {
        condition: { flag: 'asked_roommates' },
        student: '室友都在啊。但他们……就是各忙各的。',
        narrator:
          '他耸了耸肩，嘴角又翘起来了，但这次翘得没那么用力。「其实也不是没人理我，就是那种……你不搞笑，他们也不会主动来找你聊。」',
        options: [
          {
            text: '所以你回宿舍也得演？',
            next: 4,
            effect: { trust: { 12: 4 }, studentMental: 2 },
            flag: 'named_exhaustion',
          },
          {
            text: '你在教室坐四十分钟，是因为不想演了？',
            next: 4,
            effect: { trust: { 12: 3 }, studentMental: 1 },
            flag: 'named_rest',
          },
        ],
      },
      {
        condition: { flag: 'named_gap' },
        student: '……老师你今天怎么这么敏锐。',
        narrator:
          '他的笑停了一拍，然后他低下头，搓了搓后脑勺。「就是……累了吧。讲了一天了，不想讲了。」他说"讲了一天"的时候，语气特别平。你意识到对他来说，搞笑不是天赋，是劳动。',
        options: [
          {
            text: '你把搞笑当工作在做？',
            next: 4,
            effect: { trust: { 12: 4 }, studentMental: 2 },
            flag: 'named_exhaustion',
          },
          {
            text: '你从什么时候开始觉得搞笑是必须的？',
            next: 6,
            effect: { trust: { 12: 3 } },
            flag: 'asked_origin',
          },
        ],
      },
      {
        condition: { flag: 'asked_home' },
        student: '回家也差不多。我妈在店里，我爸也在店里。饭在电饭锅里，自己盛。',
        narrator:
          '他说得很平，像是在报天气。但他的手指在桌面上无意识地敲着，节奏很慢。「我们家吃饭从来不坐一起的。我自己端碗回房间吃。」他停了一下。「所以我在学校搞笑一点，至少有人笑。」',
        options: [
          {
            text: '你在学校搞笑，是因为家里没人笑给你看',
            next: 13,
            effect: { trust: { 12: 5 }, studentMental: 3 },
            flag: 'named_root',
          },
          {
            text: '你爸妈知道你这样想吗？',
            next: 13,
            effect: { trust: { 12: 2 } },
            flag: 'asked_parents',
          },
        ],
      },
      // 第5轮·收束前：不搞笑的孙浩宇
      {
        student: '老师，你说……如果我不搞笑了，大家还会理我吗？',
        narrator:
          '他问这个问题的时候，没有笑。这是你第一次在他脸上看到真正的不确定——不是演的，是真的不知道答案。他的手指不再抠桌面了，双手交叠放在桌上，像是在等一个审判。',
        options: [
          {
            text: '真正在乎你的人，不在乎你搞不搞笑',
            next: 14,
            effect: { trust: { 12: 5 }, studentMental: 4 },
            flag: 'core_truth',
            setFlag: 'seen_without_mask',
          },
          {
            text: '你可以搞笑，但不能只会搞笑——你还有别的',
            next: 14,
            effect: { trust: { 12: 4 }, studentMental: 3 },
            flag: 'expanded_identity',
            setFlag: 'dropped_guard',
          },
          {
            text: '你先试试——明天一天不搞笑，看看会怎样',
            next: 14,
            effect: { trust: { 12: 2 }, studentMental: 1 },
            flag: 'experiment',
          },
        ],
      },
      // 第6轮·收束
      {
        student: '……行吧。',
        narrator:
          '他站起来，伸了个懒腰，动作比来时大了一些。走到门口的时候，他回过头来——这次没有笑，但也不沉重。他的表情很平静，是你从没在"开心果"孙浩宇脸上见过的平静。「老师，谢谢你今天没笑。」',
        options: [
          {
            text: '你不用谢我——以后不想笑的时候，就来找我',
            next: -1,
            effect: { trust: { 12: 5 }, studentMental: 4 },
            setFlag: 'real_connection',
            endNarrator:
              '他点了点头。走出办公室的时候，走廊里有人喊他"浩宇"，他回了一声——没有接梗，没有讲笑话，只是回了一声"嗯"。走廊里安静了一秒，然后那个人说"走走走去食堂"。你听到他的脚步声汇入了人群里，不急不慢的。',
          },
          {
            text: '明天不用演——做你自己就行',
            next: -1,
            effect: { trust: { 12: 4 }, studentMental: 3 },
            setFlag: 'dropped_guard',
            endNarrator:
              '他"嘁"了一声，嘴角翘了一下——但这次的笑不是面具，是松了一口气之后的自然反应。第二天课间，你路过教室，听到他在跟人说物理题的解法——没有笑话，没有夸张，只是在正常地说话。旁边的人点了点头，没走开。',
          },
        ],
      },
    ],
  },
};

export default newDeepTalks;
