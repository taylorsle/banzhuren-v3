// ============================================================================
// deepTalks — 学生个人深度对话数据（多轮对话树）
//
// 设计说明：
//   - 每个秘密对应一组多轮对话树，由链式事件/紧急事件"发现"后解锁
//   - 发现场景保留在 chainEvents / emergencyEvents 中，这里只写"发现之后谈心里的深入对话"
//   - 学生说话有分寸：会试探、绕弯子、用"大家都觉得"壮胆，不直白
//   - 只写老师能观察到的表情/动作/语气，不写学生内心独白
//   - 数值克制：单次 trust/mental 变动不超过 ±5
//   - 每套对话 2-4 轮，每轮 1-3 个选项；不同选择有真实后果差异
//   - onceOnly: false 的秘密预留"后续解锁新对话"接口
//
// 字段格式（遵循指令 3.2）：
//   dialog: [{ student, narrator?, options: [{ text, next, effect?, flag?, condition?, setFlag?, endNarrator? }] }]
//   - next: 数字 → 跳到 dialog[next]；-1 → 结束对话
//   - effect: { trust: {studentId: val}, studentMental: val, classGrades: val, ... }
//   - flag: 标记本次选择（存入 branchFlags），后续 dialog 可用 condition 匹配
//   - condition: { flag: 'xxx' } → 仅当 branchFlags 中有该 flag 时才显示此轮
//   - setFlag: 设置全局 flag（影响后续链式事件）
//   - endNarrator: 对话结束时的旁白
// ============================================================================

// 5 名新增学生的深度对话（leadership_burnout / refuses_abroad / invisible / separation_anxiety / class_clown_mask）
import { newDeepTalks } from './newDeepTalks.js';

export const deepTalks = {
  // ==========================================================================
  // 1. 周子轩（id 4）—— indie_game：独立游戏梦想
  //    发现：chainEvents W20 晚自习巡堂发现草稿本上的游戏设定
  //    方向：做游戏、和奶奶生活、数学成绩下滑的矛盾
  //    二段对话：聊过且 setFlag promised_to_show → 后续链式事件 W24 触发"他真的把U盘带来了"
  // ==========================================================================
  indie_game: {
    studentId: 4,
    title: '关于草稿本上的游戏',
    triggerText: '关于上次看到你在画的东西……',
    prerequisite: { discoveredSecret: 'indie_game' },
    onceOnly: false,

    dialog: [
      // 第1轮：学生试探
      {
        student: '……老师怎么突然问这个。',
        narrator: '他的手不自觉地按住了桌角那本草稿本，指尖微微发白。',
        options: [
          {
            text: '我看了，画得不错',
            next: 1,
            effect: { trust: { 4: 2 } },
            flag: 'praised',
          },
          {
            text: '晚自习时间做这个不合适吧',
            next: 2,
            effect: { trust: { 4: -2 }, studentMental: -3 },
            flag: 'scolded',
          },
          {
            text: '高考完有的是时间做这些',
            next: 3,
            effect: { trust: { 4: 1 } },
            flag: 'dismissed',
          },
        ],
      },
      // 第2轮·分支A：被夸奖后，开始打开话匣子
      {
        condition: { flag: 'praised' },
        student: '……真的？老师你不觉得是浪费时间？',
        narrator: '他抬头看了你一眼，又迅速低下头，嘴角动了一下，像是想笑又忍住了。',
        options: [
          {
            text: '浪费时间的事多了，但这个不像',
            next: 4,
            effect: { trust: { 4: 3 } },
            flag: 'genuine_interest',
          },
          {
            text: '画得好和考大学是两回事',
            next: 5,
            effect: { trust: { 4: -1 } },
            flag: 'realistic',
          },
        ],
      },
      // 第2轮·分支B：被批评后，封闭自己
      {
        condition: { flag: 'scolded' },
        student: '知道了。',
        narrator: '他把草稿本翻了过去，不再说话。椅背靠得笔直，下巴收紧，像是在等你说完然后走。',
        options: [
          {
            text: '我不是不让你做，是分清楚时候',
            next: 4,
            effect: { trust: { 4: 1 } },
            flag: 'softened',
          },
          {
            text: '（不再追问）',
            next: -1,
            effect: { studentMental: -2 },
            endNarrator: '他没再说话。你起身走到门口时，听到身后草稿本被重新翻开的声音——很轻，像是怕被你听见。',
          },
        ],
      },
      // 第2轮·分支C：被敷衍后，无所谓但失落
      {
        condition: { flag: 'dismissed' },
        student: '嗯，知道了。',
        narrator: '他把草稿本塞进桌兜，动作比平时快。你注意到他收本子的时候，手指在那行《深海回声》上停了一秒。',
        options: [
          {
            text: '我不是随便说说的——做完给我看看',
            next: 4,
            effect: { trust: { 4: 2 } },
            flag: 'genuine_interest',
          },
          {
            text: '数学卷子空了四道选择题，这个也"有的是时间"？',
            next: 5,
            effect: { trust: { 4: -1 }, classGrades: 1 },
            flag: 'realistic',
          },
        ],
      },
      // 第3轮·主线：聊游戏本身 + 奶奶
      {
        condition: { flag: 'genuine_interest' },
        student: '……叫《深海回声》。一个潜水员在深海里找东西，我也不知道他在找什么，就是一直往下潜。',
        narrator: '他说到"一直往下潜"的时候，声音慢了下来，手指无意识地在桌面上画着波浪线。',
        options: [
          {
            text: '你奶奶知道你在做这个吗？',
            next: 6,
            effect: { trust: { 4: 2 } },
            flag: 'asked_grandma',
          },
          {
            text: '数学掉了十四分，跟这个有关系吗？',
            next: 7,
            effect: { trust: { 4: 1 } },
            flag: 'asked_grades',
          },
        ],
      },
      // 第3轮·分支realistic：点明现实
      {
        condition: { flag: 'realistic' },
        student: '……行吧，老师你说得对。',
        narrator: '他耸了耸肩，语气里有一种习惯性的认命。但他的手还搁在草稿本上，没收进去。',
        options: [
          {
            text: '我不是要你放弃，是让你想清楚主次',
            next: 4,
            effect: { trust: { 4: 2 } },
            flag: 'genuine_interest',
          },
          {
            text: '先把数学补回来，其他的以后再说',
            next: -1,
            effect: { trust: { 4: 0 }, classGrades: 2 },
            endNarrator: '他点了点头，把草稿本塞进书包最里层。你不确定他听进去了多少——但至少他知道你没在骂他。',
          },
        ],
      },
      // 第4轮·奶奶线
      {
        condition: { flag: 'asked_grandma' },
        student: '她说不务正业。',
        narrator: '他的声音低了八度。沉默了几秒，他又补了一句，像是在说给自己听：「她说我爸妈不管我，她也管不了我。」',
        options: [
          {
            text: '你奶奶是担心你，方式可能不对',
            next: 8,
            effect: { trust: { 4: 3 }, studentMental: 2 },
            flag: 'understood_grandma',
          },
          {
            text: '她不知道你会写代码，对吧？',
            next: 8,
            effect: { trust: { 4: 2 } },
            flag: 'saw_code',
          },
        ],
      },
      // 第4轮·成绩线
      {
        condition: { flag: 'asked_grades' },
        student: '……有关系。',
        narrator:
          '他难得没有嘴硬。手指搓着草稿本的边角，纸张卷了一点。「晚上写代码写得忘了时间，第二天数学课就……」后半句没说下去。',
        options: [
          {
            text: '那你需要我帮你做什么？',
            next: 8,
            effect: { trust: { 4: 4 }, studentMental: 2 },
            flag: 'asked_help',
          },
          {
            text: '写代码的时间你自己控制不了，高考怎么控制？',
            next: 8,
            effect: { trust: { 4: -1 } },
            flag: 'pushed_back',
          },
        ],
      },
      // 第5轮·收束：承诺
      {
        student: '……等我做完了，能给老师看看吗？',
        narrator: '他的声音很小，眼睛看着桌面，但问得很认真。手指绞着校服袖口，像是在等一个他不太敢期待的回答。',
        options: [
          {
            text: '好，我等着',
            next: -1,
            effect: { trust: { 4: 3 }, studentMental: 5 },
            setFlag: 'promised_to_show',
            endNarrator:
              '他点了点头，把草稿本小心翼翼地收进了书包。走到门口时回头看了你一眼，嘴角有一个很小的弧度——不太像他平时的毒舌表情。',
          },
          {
            text: '先把数学补回来，做完了再说',
            next: -1,
            effect: { trust: { 4: 1 }, classGrades: 2 },
            flag: 'conditional_promise',
            endNarrator: '他"嘁"了一声，但你看到他把草稿本收好之后，从桌兜里翻出了那张皱巴巴的数学卷子。',
          },
        ],
      },
    ],
  },

  // ==========================================================================
  // 2. 张昊天（id 10）—— stray_cat / family_violence：喂流浪猫 & 父亲家暴
  //    发现：chainEvents W14 晚自习发现喂猫 → W18 后续发现身上有伤
  //    方向：喂猫的柔软面、父亲家暴、讲义气。他不会直接说"我爸打我"
  // ==========================================================================
  stray_cat: {
    studentId: 10,
    title: '关于那只橘猫',
    triggerText: '上次看见你喂的那只猫……',
    prerequisite: { discoveredSecret: 'stray_cat' },
    onceOnly: false,

    dialog: [
      // 第1轮：防备
      {
        student: '又怎么了，要没收我猫粮啊？',
        narrator: '他靠在椅背上，双手抱胸，下巴微抬——那副惯常的"无所谓"表情。但他的脚在桌下晃了一下，不太稳。',
        options: [
          {
            text: '猫还好吗？',
            next: 1,
            effect: { trust: { 10: 2 } },
            flag: 'asked_cat',
          },
          {
            text: '我不是来找你麻烦的',
            next: 3,
            effect: { trust: { 10: 1 } },
            flag: 'casual',
          },
          {
            text: '晚自习还是不能跑出去，这个没商量',
            next: 2,
            effect: { trust: { 10: -1 } },
            flag: 'strict',
          },
        ],
      },
      // 第2轮：打开一点
      {
        condition: { flag: 'asked_cat' },
        student: '……还行。胖了点，毛色也亮了。',
        narrator: '他说"胖了点"的时候，声音不自觉地软了下来。随即像是意识到了什么，又绷了回去。',
        options: [
          {
            text: '你照顾得挺用心',
            next: 4,
            effect: { trust: { 10: 3 }, studentMental: 2 },
            flag: 'recognized',
          },
          {
            text: '猫的事你放心，我帮你看着',
            next: 4,
            effect: { trust: { 10: 2 } },
            flag: 'offered_help',
          },
        ],
      },
      // 第2轮·strict：强硬后软化
      {
        condition: { flag: 'strict' },
        student: '行行行，知道了。',
        narrator:
          '他摆了摆手，表情不耐烦。但你的余光看到他另一只手攥了一下校服下摆——领口下面隐约有什么，他拉了拉领子。',
        options: [
          {
            text: '你脖子上……怎么了？',
            next: 5,
            effect: { trust: { 10: 1 } },
            flag: 'noticed_injury',
          },
          {
            text: '行，去吧',
            next: -1,
            effect: { studentMental: -1 },
            endNarrator: '他起身走了。走到门口时顿了一下，没回头，但你听到他低声说了句什么——太轻了，你没听清。',
          },
        ],
      },
      // 第2轮·casual：平缓过渡
      {
        condition: { flag: 'casual' },
        student: '……那您想聊啥。',
        narrator: '他的肩膀松了一点，但手还是抱在胸前，保持着安全距离。',
        options: [
          {
            text: '那只猫你养多久了？',
            next: 4,
            effect: { trust: { 10: 2 } },
            flag: 'recognized',
          },
          {
            text: '最近看你精神不太好，是不是没睡好？',
            next: 5,
            effect: { trust: { 10: 1 } },
            flag: 'noticed_injury',
          },
        ],
      },
      // 第3轮：从猫过渡到生活
      {
        condition: { flag: 'recognized' },
        student: '两个月了吧。它就住器材室后面那个纸箱里。',
        narrator: '他低头看着自己的手，手指上有一道浅浅的划痕——猫抓的。「以前……家里也有过一只。后来没了。」',
        options: [
          {
            text: '后来怎么了？',
            next: 6,
            effect: { trust: { 10: 2 } },
            flag: 'asked_past',
          },
          {
            text: '你给它搭了个窝，挺细心的',
            next: -1,
            effect: { trust: { 10: 3 }, studentMental: 3 },
            setFlag: 'cat_bond',
            endNarrator: '他"嘁"了一声，别开了脸。但你能看到他耳根红了一点——大概是没习惯被人夸。',
          },
        ],
      },
      // 第4轮：触碰伤的话题（家暴线入口）
      {
        condition: { flag: 'noticed_injury' },
        student: '没事，打球撞的。',
        narrator: '他回答得很快，太快了。手不自觉地拉了一下领子，挡住那块痕迹。他的目光往窗外飘了一下，又收回来。',
        options: [
          {
            text: '张昊天，我不信是打球撞的',
            next: 7,
            effect: { trust: { 10: 2 } },
            flag: 'pushed_truth',
          },
          {
            text: '行，那你注意点',
            next: -1,
            effect: { trust: { 10: -1 }, studentMental: -2 },
            setFlag: 'injury_dropped',
            endNarrator: '他明显松了一口气，但你不知道这口气是庆幸还是失望。他起身走的时候，步伐比来时快了很多。',
          },
          {
            text: '我办公室有药膏，你要的话来拿',
            next: 9,
            effect: { trust: { 10: 3 }, studentMental: 1 },
            flag: 'offered_medicine',
          },
        ],
      },
      // 第4轮·asked_past：从旧猫过渡到家庭
      {
        condition: { flag: 'asked_past' },
        student: '……我爸给扔了。说脏。',
        narrator: '他说"我爸"两个字的时候，声音没有起伏，平得像在念课文。但他的手指收紧了，指甲掐进了掌心。',
        options: [
          {
            text: '你爸……平时对你管得严吗？',
            next: 8,
            effect: { trust: { 10: 2 } },
            flag: 'asked_father',
          },
          {
            text: '那只猫你很想它吧',
            next: -1,
            effect: { trust: { 10: 3 }, studentMental: 2 },
            setFlag: 'cat_bond',
            endNarrator: '他没说话，但点了一下头。很轻。办公室里安静了一会儿，窗外传来下课铃的声音。',
          },
        ],
      },
      // 第5轮：触碰家暴边缘——他不会直说，但会暗示
      {
        condition: { flag: 'pushed_truth' },
        student: '……老师您就别问了。',
        narrator:
          '他的肩膀绷紧了，像是整个人缩了一圈。沉默了很久，他才开口，声音压得很低：「有时候回家……不太对。」他没有看你，目光盯着桌面上的一道划痕。「不是打球。」',
        options: [
          {
            text: '如果你需要帮忙，我可以帮你——但得你说',
            next: 10,
            effect: { trust: { 10: 4 }, studentMental: 2 },
            flag: 'offered_help',
          },
          {
            text: '你不用现在全说，什么时候想说了来找我',
            next: -1,
            effect: { trust: { 10: 3 }, studentMental: 3 },
            setFlag: 'door_open',
            endNarrator:
              '他站起来，走到门口停了很久。最后低声说了句「谢了」，声音小得像怕被人听见。门关上之后，你听到走廊里他的脚步声比来时慢了很多。',
          },
        ],
      },
      // 第5轮·asked_father：从猫引出父亲
      {
        condition: { flag: 'asked_father' },
        student: '严？……算是吧。',
        narrator:
          '他干笑了一下，没什么笑意。「他不打猫，他打我。」说完这句他愣了一下，像是没料到自己会说出来。随即补了一句：「也不是经常。」',
        options: [
          {
            text: '不管经常不经常，这不对',
            next: 10,
            effect: { trust: { 10: 4 }, studentMental: 3 },
            flag: 'validated',
          },
          {
            text: '你妈知道吗？',
            next: 10,
            effect: { trust: { 10: 2 } },
            flag: 'asked_mother',
          },
        ],
      },
      // 第5轮·offered_medicine：递药膏打开话头
      {
        condition: { flag: 'offered_medicine' },
        student: '……不用了，没事。',
        narrator:
          '他嘴上拒绝，但手不自觉地摸了一下领口。沉默了几秒，他说了一句：「老师，您就当不知道行不行。」语气不像是在耍横，更像是在求。',
        options: [
          {
            text: '我可以当不知道，但你自己得知道什么时候该求助',
            next: 10,
            effect: { trust: { 10: 3 }, studentMental: 2 },
            flag: 'offered_help',
          },
          {
            text: '行，药膏放这，你自己拿',
            next: -1,
            effect: { trust: { 10: 2 }, studentMental: 1 },
            setFlag: 'door_open',
            endNarrator:
              '他把药膏攥在手里，什么也没说就走了。第二天早读你发现他来得比平时早，座位上多了一杯热水——不知道是不是给你的。',
          },
        ],
      },
      // 第6轮·收束
      {
        student: '……我知道了。',
        narrator:
          '他的肩膀慢慢塌下来，不是认输，更像是绷了太久终于松了一点。他低着头，手指在膝盖上画着圈，像是在整理自己要说的话。最后他抬起头，看着你：「老师，您不会去跟我爸说吧？」',
        options: [
          {
            text: '除非你有危险，否则我不会擅自行动',
            next: -1,
            effect: { trust: { 10: 5 }, studentMental: 4 },
            setFlag: 'trusted_teacher',
            endNarrator:
              '他点了一下头，嘴唇抿得很紧。站起来的时候，他犹豫了一下，低声说了句：「那个猫……我给它起了个名，叫年糕。」你不知道他为什么在这个时候告诉你这个。但你知道，他开始信你了。',
          },
          {
            text: '这事儿不能就这么算了，我得想办法',
            next: -1,
            effect: { trust: { 10: -2 }, studentMental: -2 },
            setFlag: 'teacher_will_act',
            endNarrator:
              '他的脸一下子绷紧了，像是后悔说了那些话。「别……」他张了张嘴，最后什么都没说出来，转身走了。门关得很重。',
          },
        ],
      },
    ],
  },

  // ==========================================================================
  // 3. 何梦瑶（id 11）—— transfer_secret：转学秘密 / 被排挤
  //    发现：chainEvents W16 午休发现盯着手机脸色发白 → W20 后续状态持续变差
  //    方向：转学原因、旧校霸凌阴影、被找到新号。她说话绕弯、试探
  // ==========================================================================
  transfer_secret: {
    studentId: 11,
    title: '关于那天午休的事',
    triggerText: '上次看你状态不太好，想跟你聊聊……',
    prerequisite: { discoveredSecret: 'transfer_secret' },
    onceOnly: false,

    dialog: [
      // 第1轮：戒备
      {
        student: '老师，我没事的。真的。',
        narrator: '她坐在你对面，双手捧着水杯，手指不停地转着杯沿。她的目光落在水面上，始终没有抬起来。',
        options: [
          {
            text: '我不是来追问的，就是想让你知道我在这儿',
            next: 1,
            effect: { trust: { 11: 2 }, studentMental: 1 },
            flag: 'safe_space',
          },
          {
            text: '你最近上课一直走神，这个我得管',
            next: 2,
            effect: { trust: { 11: 1 } },
            flag: 'practical',
          },
          {
            text: '你不用现在说，什么时候想说了来找我',
            next: -1,
            effect: { trust: { 11: 2 }, studentMental: 2 },
            setFlag: 'door_open',
            endNarrator: '她点了一下头，很轻。你起身时，她说了一句"谢谢老师"，声音小得像是从水杯里冒出来的。',
          },
        ],
      },
      // 第2轮·safe_space：安全感建立后开始试探
      {
        condition: { flag: 'safe_space' },
        student: '……老师，您有没有觉得，换了地方就能把以前的事甩掉？',
        narrator: '她问得很轻，像是在问别人，又像是在问自己。手指停在杯沿上，不再转了。',
        options: [
          {
            text: '甩不掉，但新地方至少能让你喘口气',
            next: 3,
            effect: { trust: { 11: 3 }, studentMental: 2 },
            flag: 'understood',
          },
          {
            text: '以前什么事？',
            next: 4,
            effect: { trust: { 11: 1 } },
            flag: 'asked_directly',
          },
        ],
      },
      // 第2轮·practical：从学习切入
      {
        condition: { flag: 'practical' },
        student: '……我知道。对不起。',
        narrator: '她的肩膀缩了一下，像是被训了。她放下杯子，手攥着校服袖口，指节发白。「我会注意的。」',
        options: [
          {
            text: '我不是在怪你。我是担心你',
            next: 3,
            effect: { trust: { 11: 2 }, studentMental: 1 },
            flag: 'understood',
          },
          {
            text: '你如果有什么心事，说出来会好一点',
            next: 4,
            effect: { trust: { 11: 1 } },
            flag: 'asked_directly',
          },
        ],
      },
      // 第3轮：开始说出真相——绕弯子
      {
        condition: { flag: 'understood' },
        student: '之前那个学校……有人在传我的东西。',
        narrator:
          '她停了一下，像是在掂量该说多少。「不是什么大事。就是……偷拍的，上课打瞌睡的那种照片，配了一些话。」她的声音越来越小，「传得挺多的。」',
        options: [
          {
            text: '那不是"不是什么大事"。被人这样对待，很严重',
            next: 5,
            effect: { trust: { 11: 3 }, studentMental: 3 },
            flag: 'validated',
          },
          {
            text: '所以你转学，是为了躲开这些？',
            next: 6,
            effect: { trust: { 11: 2 } },
            flag: 'asked_transfer_reason',
          },
        ],
      },
      // 第3轮·asked_directly：被追问后犹豫
      {
        condition: { flag: 'asked_directly' },
        student: '……也没什么。就是同学之间的事。',
        narrator: '她含糊地摆了摆手，但另一只手仍然攥着袖口。她的目光往门口飘了一下，像是在确认门关好了没有。',
        options: [
          {
            text: '你说"也没什么"的时候，手一直在攥袖子',
            next: 7,
            effect: { trust: { 11: 2 }, studentMental: 1 },
            flag: 'noticed_body',
          },
          {
            text: '行，你不想说我不逼你。但门随时开着',
            next: -1,
            effect: { trust: { 11: 2 }, studentMental: 2 },
            setFlag: 'door_open',
            endNarrator: '她点了一下头。你走到门口时，听到身后很轻的一声：「老师……她们找到我的新号了。」你停下脚步。',
          },
        ],
      },
      // 第4轮：核心——她们找到新号了
      {
        condition: { flag: 'validated' },
        student: '……我以为换了学校就好了。可是上周，她们找到了我的新号。',
        narrator:
          '她说"她们"的时候，声音抖了一下。她低头看着自己的手，指甲掐进了掌心。「评论里又开始了。我没有回，就把号关了。」',
        options: [
          {
            text: '你没有做错任何事。这是她们的错',
            next: 8,
            effect: { trust: { 11: 4 }, studentMental: 3 },
            flag: 'reassured',
          },
          {
            text: '你保留了证据吗？截图什么的',
            next: 8,
            effect: { trust: { 11: 2 } },
            flag: 'asked_evidence',
          },
        ],
      },
      // 第4轮·asked_transfer_reason
      {
        condition: { flag: 'asked_transfer_reason' },
        student: '嗯。我妈说换个地方就好了。',
        narrator:
          '她苦笑了一下，很淡。「好了几个月。上周又……」她没说下去，但她的手开始发抖——不是冷，是那种压了很久终于压不住的抖。',
        options: [
          {
            text: '又怎么了？你跟我说',
            next: 8,
            effect: { trust: { 11: 3 }, studentMental: 2 },
            flag: 'reassured',
          },
          {
            text: '你现在安全。这里跟那里不一样',
            next: 8,
            effect: { trust: { 11: 3 }, studentMental: 3 },
            flag: 'reassured',
          },
        ],
      },
      // 第4轮·noticed_body
      {
        condition: { flag: 'noticed_body' },
        student: '……',
        narrator:
          '她低头看了看自己的手，像是被你说中了什么。沉默了很久，她开口了，声音很小：「老师，她们找到我了。换了号也没用。」',
        options: [
          {
            text: '告诉我，我帮你处理',
            next: 8,
            effect: { trust: { 11: 3 }, studentMental: 2 },
            flag: 'reassured',
          },
          {
            text: '你不孤单。这个班不会有人那样对你',
            next: 8,
            effect: { trust: { 11: 4 }, studentMental: 3 },
            flag: 'reassured',
          },
        ],
      },
      // 第5轮·收束
      {
        condition: { flag: 'reassured' },
        student: '……老师，我之前不敢跟任何人说。',
        narrator:
          '她的眼眶红了，但没有哭。她用力吸了一下鼻子，把眼泪压回去。手指松开了袖口，放在膝盖上，第一次看起来没那么紧绷。',
        options: [
          {
            text: '你说了就是勇敢。接下来交给我，你安心上课',
            next: -1,
            effect: { trust: { 11: 4 }, studentMental: 4 },
            setFlag: 'teacher_will_handle',
            endNarrator:
              '她点了一下头。你递了张纸巾过去，她接了，攥在手里没有用。走到门口时她回头看了你一眼——那个眼神里有一种你之前没见过的东西，像是松了一口气，又像是在试探你到底靠不靠得住。',
          },
          {
            text: '你自己想怎么处理？我听你的',
            next: -1,
            effect: { trust: { 11: 5 }, studentMental: 3 },
            setFlag: 'student_led',
            endNarrator:
              '她愣了一下，像是没想到你会这么问。想了一会儿，她说：「我想先自己处理。如果……处理不了，我再找您。」你点了点头。她站起来的时候，背比来时直了一点。',
          },
        ],
      },
    ],
  },

  // ==========================================================================
  // 4. 赵一鸣（id 6）—— burnout：努力但没回报、睡眠不足、自我怀疑
  //    发现：chainEvents W11 月考退步 → W15 上课趴下睡着
  //    方向：凌晨两点睡、努力无回报的崩溃、自卑。他内向、声音闷
  // ==========================================================================
  burnout: {
    studentId: 6,
    title: '关于你最近的作息',
    triggerText: '上次看你上课撑不住了……咱们聊聊',
    prerequisite: { discoveredSecret: 'burnout' },
    onceOnly: false,

    dialog: [
      // 第1轮：他默认自己被叫来是挨训的
      {
        student: '老师，我知道我上课睡着了。对不起。',
        narrator:
          '他站在你办公桌对面，双手垂在身侧，手指无意识地搓着裤缝。眼底的青黑色很深，嘴唇干裂起皮。他像是准备好了挨训。',
        options: [
          {
            text: '我不是来骂你的。坐下说',
            next: 1,
            effect: { trust: { 6: 2 }, studentMental: 1 },
            flag: 'safe_space',
          },
          {
            text: '你昨晚几点睡的？',
            next: 2,
            effect: { trust: { 6: 1 } },
            flag: 'asked_sleep',
          },
          {
            text: '你最近的状态我很担心',
            next: 1,
            effect: { trust: { 6: 3 }, studentMental: 2 },
            flag: 'safe_space',
          },
        ],
      },
      // 第2轮·safe_space：放下防备
      {
        condition: { flag: 'safe_space' },
        student: '……我觉得我已经够努力了。',
        narrator:
          '他坐下来，手放在膝盖上，声音很闷。说完这句，他的喉咙动了一下，像是有什么东西卡在那里。他低下头：「但就是上不去。我不知道哪里出了问题。」',
        options: [
          {
            text: '你不是没努力，是方法出了问题',
            next: 3,
            effect: { trust: { 6: 3 }, studentMental: 2 },
            flag: 'method_issue',
          },
          {
            text: '你每天学多久？跟我说实话',
            next: 2,
            effect: { trust: { 6: 2 } },
            flag: 'asked_sleep',
          },
        ],
      },
      // 第2轮·asked_sleep：直接问作息
      {
        condition: { flag: 'asked_sleep' },
        student: '十一点……十一点多吧。',
        narrator:
          '他说的时候目光闪了一下。沉默了几秒，他的肩膀塌了一点。「……两点。有时候两点半。」声音小得几乎听不见。',
        options: [
          {
            text: '两点？你每天只睡四个小时？',
            next: 4,
            effect: { trust: { 6: 2 }, studentMental: 1 },
            flag: 'shocked',
          },
          {
            text: '你凌晨两点做的题，第二天全忘了',
            next: 3,
            effect: { trust: { 6: 3 } },
            flag: 'method_issue',
          },
        ],
      },
      // 第3轮：核心——努力无回报的自我怀疑
      {
        condition: { flag: 'method_issue' },
        student: '可是……我不拼，就更没希望了。',
        narrator:
          '他的声音在发抖，不是冷，是那种憋了太久终于漏出来的抖。「我老家那边，考上来的就我一个。我爸妈觉得我能行。我要是考不好……」后半句没说下去。他用力咬了一下嘴唇。',
        options: [
          {
            text: '你爸妈希望你考好，更希望你健康',
            next: 5,
            effect: { trust: { 6: 3 }, studentMental: 3 },
            flag: 'family_pressure',
          },
          {
            text: '你以为你在拼命，其实你在把自己烧干',
            next: 6,
            effect: { trust: { 6: 2 } },
            flag: 'harsh_truth',
          },
        ],
      },
      // 第3轮·shocked：从作息切入
      {
        condition: { flag: 'shocked' },
        student: '也不是每天都两点……有时候一两点就睡了。',
        narrator:
          '他在辩解，但声音越来越小。你注意到他桌上没有早饭的痕迹——他又没吃。他的手在发抖，握笔的那种抖，不是紧张，是低血糖。',
        options: [
          {
            text: '你先吃点东西。桌上有饼干',
            next: 7,
            effect: { trust: { 6: 4 }, studentMental: 2 },
            flag: 'cared',
          },
          {
            text: '从今天起，十二点之前必须关灯',
            next: 8,
            effect: { trust: { 6: 2 } },
            flag: 'set_rule',
          },
        ],
      },
      // 第4轮：触碰自卑
      {
        condition: { flag: 'family_pressure' },
        student: '老师，您是不是觉得……我这种学生，怎么努力都那样？',
        narrator:
          '他问的时候没看你，目光盯着自己的鞋尖。他的声音很平，但平得不正常——那种已经想了很多遍、说到最后没有情绪了的平。',
        options: [
          {
            text: '我不这么想。我看到的是一个拼了命的孩子',
            next: 10,
            effect: { trust: { 6: 4 }, studentMental: 4 },
            flag: 'validated',
          },
          {
            text: '你跟城里的同学比，觉得比不上？',
            next: 10,
            effect: { trust: { 6: 2 } },
            flag: 'asked_insecurity',
          },
        ],
      },
      // 第4轮·harsh_truth
      {
        condition: { flag: 'harsh_truth' },
        student: '……那怎么办？我不拼命，能怎么办？',
        narrator:
          '他抬起头看着你，眼眶是红的。不是委屈，是那种终于有人跟他说真话的崩溃。他的嘴唇动了几下，像是要说什么，又咽回去了。',
        options: [
          {
            text: '我帮你改方法。你负责执行，我负责看方向',
            next: 9,
            effect: { trust: { 6: 4 }, studentMental: 3 },
            flag: 'partnership',
          },
          {
            text: '先活着，再谈努力。你倒下了谁来考你的试？',
            next: 10,
            effect: { trust: { 6: 3 }, studentMental: 2 },
            flag: 'validated',
          },
        ],
      },
      // 第4轮·cared / set_rule
      {
        condition: { flag: 'cared' },
        student: '……谢谢老师。',
        narrator:
          '他接过饼干，掰了一小块放进嘴里，嚼得很慢。你看到他手抖得没那么厉害了。他低着头，说了一句：「我每天学到两点，不是因为卷子多……是因为我怕。」',
        options: [
          {
            text: '怕什么？',
            next: 10,
            effect: { trust: { 6: 3 } },
            flag: 'asked_fear',
          },
          {
            text: '怕也没关系。但你得让我帮你',
            next: 9,
            effect: { trust: { 6: 4 }, studentMental: 3 },
            flag: 'partnership',
          },
        ],
      },
      // 第4轮·set_rule
      {
        condition: { flag: 'set_rule' },
        student: '……做不完怎么办？',
        narrator:
          '他的声音带着一丝恐慌，像是"十二点关灯"这个命令剥夺了他唯一能抓住的东西。他的手指攥着裤缝，指节发白。',
        options: [
          {
            text: '做不完是作业的问题，不是你的问题',
            next: 9,
            effect: { trust: { 6: 4 }, studentMental: 3 },
            flag: 'partnership',
          },
          {
            text: '我帮你减。哪些是你能放下的，我们一起挑',
            next: 9,
            effect: { trust: { 6: 5 }, studentMental: 4 },
            flag: 'partnership',
          },
        ],
      },
      // 第5轮·收束
      {
        condition: { flag: 'partnership' },
        student: '老师……真的可以吗？',
        narrator:
          '他抬起头，眼眶红了，但没有掉眼泪。他的嘴唇动了一下，像是在忍什么。最后他说了一句：「那……我试试。」声音很轻，但你听出来了——他很久没说过"试试"这个词了，之前说的都是"没办法"。',
        options: [
          {
            text: '从今晚开始，十二点关灯。我盯着你',
            next: -1,
            effect: { trust: { 6: 5 }, studentMental: 4 },
            setFlag: 'sleep_pact',
            endNarrator:
              '他点了一下头。你把一袋饼干塞进他手里，说"明天早自习带早饭来"。他愣了一下，攥着饼干走了。走到门口时回头看了你一眼，嘴唇动了动，没说出口。',
          },
          {
            text: '下周我帮你列个时间表，你照着来',
            next: -1,
            effect: { trust: { 6: 4 }, studentMental: 3 },
            setFlag: 'schedule_pact',
            endNarrator:
              '他点了点头，把你说的话在嘴里重复了一遍，像是要记下来。走出办公室的时候，他的脚步比来时轻了一点——不多，但你能看出来。',
          },
        ],
      },
      // 第5轮·validated / asked_insecurity / asked_fear
      {
        student: '……',
        narrator:
          '他沉默了很久。你能看到他的喉结动了几下，像是在把什么东西咽回去。最后他开口了，声音很哑：「老师，从来没有人跟我说过这些。」',
        options: [
          {
            text: '从今天开始有人说了。下周我们定个计划',
            next: -1,
            effect: { trust: { 6: 5 }, studentMental: 4 },
            setFlag: 'sleep_pact',
            endNarrator:
              '他点了点头，用手背擦了一下眼角——动作很快，像是不想让你看到。他站起来的时候，深吸了一口气，像是把什么东西重新压回去了。但这一次，你看得出来，压回去的份量轻了一点。',
          },
        ],
      },
    ],
  },

  // ==========================================================================
  // 5. 林墨白（id 1）—— perfectionism：完美主义、对失败的恐惧
  //    发现：emergencyEvents 学霸崩溃（grades>90 且 mental<50 时触发）
  //    方向：教师家庭压力、不允许失败、偷偷写小说。她表面冷淡、内心敏感
  // ==========================================================================
  perfectionism: {
    studentId: 1,
    title: '关于那次崩溃',
    triggerText: '上次你来找我的时候……我想再跟你聊聊',
    prerequisite: { discoveredSecret: 'perfectionism' },
    onceOnly: false,

    dialog: [
      // 第1轮：她知道你找她是为什么，但不想主动提
      {
        student: '老师，那次……我已经没事了。',
        narrator: '她坐在你对面，背挺得笔直，双手交叠放在膝盖上。她的表情很平静——太平静了，像是精心维持的那种。',
        options: [
          {
            text: '你说"没事了"，但我不太信',
            next: 1,
            effect: { trust: { 1: 2 }, studentMental: 1 },
            flag: 'honest',
          },
          {
            text: '我不是来检查你好了没有的',
            next: 2,
            effect: { trust: { 1: 2 } },
            flag: 'safe_space',
          },
          {
            text: '你妈妈最近跟你聊过吗？',
            next: 3,
            effect: { trust: { 1: 1 } },
            flag: 'asked_mother',
          },
        ],
      },
      // 第2轮：开始松动
      {
        condition: { flag: 'honest' },
        student: '……我不太习惯跟人说这些。',
        narrator: '她的手指动了一下，交叉的力度收紧了。她看着你，像是在判断你是真的想听，还是只是走流程。',
        options: [
          {
            text: '不习惯没关系。你不用说全部，说一点也行',
            next: 5,
            effect: { trust: { 1: 3 }, studentMental: 2 },
            flag: 'patient',
          },
          {
            text: '你觉得"考不到第一"意味着什么？',
            next: 4,
            effect: { trust: { 1: 2 } },
            flag: 'asked_meaning',
          },
        ],
      },
      // 第2轮·safe_space
      {
        condition: { flag: 'safe_space' },
        student: '那您想聊什么？',
        narrator:
          '她的语气客气但不亲近——那种对老师标准式的礼貌。但她的视线往旁边飘了一下，落在你桌上一摞没改完的卷子上，停了一秒。',
        options: [
          {
            text: '你上次说"我是不是考不到第一了"——那句话我想了很久',
            next: 4,
            effect: { trust: { 1: 3 }, studentMental: 1 },
            flag: 'asked_meaning',
          },
          {
            text: '你平时压力大的时候，怎么消化？',
            next: 6,
            effect: { trust: { 1: 2 } },
            flag: 'asked_coping',
          },
        ],
      },
      // 第2轮·asked_mother：教师家庭
      {
        condition: { flag: 'asked_mother' },
        student: '……我妈最近不太跟我说话。',
        narrator:
          '她说这句话的时候，嘴角有一个很小的、向下弯的弧度。很快收了回去。「她觉得我应该自己消化。她小时候也是这样的。」',
        options: [
          {
            text: '她小时候那样的方式，不一定是最好的',
            next: 5,
            effect: { trust: { 1: 3 }, studentMental: 2 },
            flag: 'mother_pressure',
          },
          {
            text: '你觉得她在乎的是你，还是你的成绩？',
            next: 4,
            effect: { trust: { 1: 2 } },
            flag: 'asked_meaning',
          },
        ],
      },
      // 第3轮：核心——完美主义与恐惧
      {
        condition: { flag: 'asked_meaning' },
        student: '考不到第一……就意味着我不行。',
        narrator:
          '她说"不行"两个字的时候，声音几乎没有起伏，像是在陈述一个她深信不疑的事实。但她的手指在膝盖上按了一下，指甲陷进了布料里。',
        options: [
          {
            text: '谁定义的"不行"？你自己，还是别人？',
            next: 7,
            effect: { trust: { 1: 3 }, studentMental: 2 },
            flag: 'challenged',
          },
          {
            text: '你有没有想过，第一只是一个排名，不是你的全部',
            next: 8,
            effect: { trust: { 1: 2 }, studentMental: 3 },
            flag: 'reframed',
          },
        ],
      },
      // 第3轮·patient / asked_coping / mother_pressure
      {
        condition: { flag: 'patient' },
        student: '……有时候我觉得，如果我不够好，就没有人会在意我。',
        narrator:
          '她说这句话的时候，第一次没有看你，目光落在窗外。她的声音很轻，像是在自言自语。你注意到她的睫毛颤了一下——是在忍什么。',
        options: [
          {
            text: '你在意的人，不应该只因为成绩才在意你',
            next: 8,
            effect: { trust: { 1: 3 }, studentMental: 3 },
            flag: 'reframed',
          },
          {
            text: '你自己呢？你因为成绩才在意自己吗？',
            next: 7,
            effect: { trust: { 1: 3 }, studentMental: 1 },
            flag: 'challenged',
          },
        ],
      },
      // 第3轮·asked_coping
      {
        condition: { flag: 'asked_coping' },
        student: '……写东西。',
        narrator:
          '她犹豫了一下才说出来，像是透露了一个秘密。她的手不自觉地碰了一下书包侧袋——那里露出一角笔记本的封面。随即她把手收了回去。',
        options: [
          {
            text: '写什么？能跟我说说吗？',
            next: 11,
            effect: { trust: { 1: 3 }, studentMental: 2 },
            flag: 'asked_writing',
          },
          {
            text: '写作是个好出口。你一直都有这个习惯？',
            next: 9,
            effect: { trust: { 1: 2 }, studentMental: 2 },
            flag: 'writing_outlet',
          },
        ],
      },
      // 第4轮：深入
      {
        condition: { flag: 'challenged' },
        student: '……我不知道。',
        narrator:
          '她沉默了很久。你能看到她在思考——不是敷衍，是真的在想。最后她说：「可能是我妈吧。从小她就……考好了不夸，考差了要问原因。后来我就觉得，考好是应该的，考不好是错的。」',
        options: [
          {
            text: '考好不是应该的，是你努力的结果。考不好也不是错',
            next: 8,
            effect: { trust: { 1: 4 }, studentMental: 4 },
            flag: 'reframed',
          },
          {
            text: '你妈的标准，不一定要变成你的标准',
            next: 10,
            effect: { trust: { 1: 3 }, studentMental: 2 },
            flag: 'separated',
          },
        ],
      },
      // 第4轮·reframed
      {
        condition: { flag: 'reframed' },
        student: '……道理我都懂。',
        narrator:
          '她苦笑了一下，很淡。「但懂和做到是两回事。我每次考试前还是会紧张到手抖，还是会把每一道错题翻来覆去看十遍。」她停了一下，「我控制不了。」',
        options: [
          {
            text: '控制不了没关系。但你可以允许自己不那么完美',
            next: 12,
            effect: { trust: { 1: 4 }, studentMental: 3 },
            flag: 'permission',
          },
          {
            text: '你写东西的时候，也会这样吗？',
            next: 11,
            effect: { trust: { 1: 2 } },
            flag: 'asked_writing',
          },
        ],
      },
      // 第4轮·writing_outlet
      {
        condition: { flag: 'writing_outlet' },
        student: '嗯。从初中开始的。',
        narrator:
          '她的表情柔和了一点——说到写作的时候，她身上那层"学霸"的壳松开了一道缝。「我妈不知道。她觉得写东西浪费时间。」',
        options: [
          {
            text: '你的东西写得怎么样？',
            next: 11,
            effect: { trust: { 1: 3 }, studentMental: 2 },
            flag: 'asked_writing',
          },
          {
            text: '写作不是浪费时间。那是你喘气的方式',
            next: 12,
            effect: { trust: { 1: 4 }, studentMental: 3 },
            flag: 'permission',
          },
        ],
      },
      // 第4轮·separated
      {
        condition: { flag: 'separated' },
        student: '可她的标准……已经长在我身上了。',
        narrator:
          '她的声音很轻，带着一种无力感。她低头看着自己的手——那双手保养得很好，但指尖有茧，是握笔太久磨出来的。',
        options: [
          {
            text: '长在身上也可以慢慢改。你愿意试试吗？',
            next: 12,
            effect: { trust: { 1: 4 }, studentMental: 3 },
            flag: 'permission',
          },
          {
            text: '你写东西的时候，那个标准还在吗？',
            next: 11,
            effect: { trust: { 1: 2 } },
            flag: 'asked_writing',
          },
        ],
      },
      // 第5轮·asked_writing：从写作切入，打开话匣子
      {
        condition: { flag: 'asked_writing' },
        student: '……是小说。写了一段时间了。',
        narrator:
          '她说"小说"的时候，声音不自觉地带了一点亮。随即像是意识到了什么，又收了回去。「没写完。可能也写不完。」',
        options: [
          {
            text: '写不完也没关系，写本身就是有意义的',
            next: 13,
            effect: { trust: { 1: 4 }, studentMental: 3 },
            flag: 'writing_validated',
          },
          {
            text: '写完了给我看看？',
            next: 14,
            effect: { trust: { 1: 3 } },
            flag: 'asked_to_share',
          },
        ],
      },
      // 第5轮·permission：收束——允许不完美
      {
        condition: { flag: 'permission' },
        student: '……允许自己不完美。',
        narrator:
          '她重复了一遍，像是在咀嚼这几个字。沉默了一会儿，她的嘴角动了一下——不是笑，但比之前那副绷紧的表情松了一点。「老师，从来没有人跟我说过这个。我妈说的是"你可以做得更好"。」',
        options: [
          {
            text: '你已经在做得很好了。偶尔停下来没关系',
            next: -1,
            effect: { trust: { 1: 4 }, studentMental: 4 },
            setFlag: 'allowed_imperfect',
            endNarrator:
              '她点了一下头。站起来的时候，她的背没有来时那么直了——不是垮，是终于不用那么用力地撑着了。走到门口她停了一下，回头说了句"谢谢老师"——声音比平时软了一些。',
          },
          {
            text: '下次你紧张到手抖的时候，来找我',
            next: -1,
            effect: { trust: { 1: 5 }, studentMental: 3 },
            setFlag: 'anxiety_support',
            endNarrator:
              '她犹豫了一下，点了一下头。你看到她走到门口时，手碰了一下书包侧袋的笔记本——那个动作很轻，像是在确认它还在。',
          },
        ],
      },
      // 第6轮·writing线收束
      {
        condition: { flag: 'writing_validated' },
        student: '……老师，您真的觉得写东西不是浪费时间？',
        narrator: '她问得很认真，像是在等一个她不太敢信的答案。她的手放在笔记本上，指尖轻轻摩挲着封面。',
        options: [
          {
            text: '当然不是。你的文字里有你的世界',
            next: -1,
            effect: { trust: { 1: 5 }, studentMental: 4 },
            setFlag: 'writing_supported',
            endNarrator:
              '她的眼眶红了一下，但没有哭。她把笔记本从书包里拿出来，放在桌上——像是终于做了一个决定。然后她站起来，说了一句"那我先走了"，声音比来时轻了很多。',
          },
          {
            text: '等你愿意了，写一点给我看',
            next: -1,
            effect: { trust: { 1: 4 }, studentMental: 3 },
            setFlag: 'asked_to_share',
            endNarrator:
              '她点了一下头，把笔记本收回了书包，但动作比之前松了。走到门口时她回头看了你一眼——那个眼神里有一种东西，像是"被看见了"的释然。',
          },
        ],
      },
      // 第6轮·asked_to_share
      {
        condition: { flag: 'asked_to_share' },
        student: '……写完了再说吧。',
        narrator:
          '她没有直接拒绝，也没有答应。但你注意到她把笔记本从书包侧袋换到了手边——那个位置更近了，像是随时可以拿出来的意思。',
        options: [
          {
            text: '行，我等着',
            next: -1,
            effect: { trust: { 1: 4 }, studentMental: 3 },
            setFlag: 'asked_to_share',
            endNarrator:
              '她点了一下头，站起来走了。走到门口时停了一下，没有回头，但你说了一句"不着急"，她的脚步顿了一秒，然后继续走了。',
          },
        ],
      },
    ],
  },

  // ==========================================================================
  // 6. 陈浩然（id 2）—— wrist_injury：体育生伤病、父亲期望、画画
  //    发现：emergencyEvents 护腕事件（训练扭伤手腕）
  //    方向：手腕伤势加重、保送名额压力、偷偷喜欢画画。他阳光但逞强
  // ==========================================================================
  wrist_injury: {
    studentId: 2,
    title: '关于你的手腕',
    triggerText: '上次看你戴护腕……手腕怎么样了？',
    prerequisite: { discoveredSecret: 'wrist_injury' },
    onceOnly: false,

    dialog: [
      // 第1轮：他习惯性逞强
      {
        student: '老师没事没事，早好了！',
        narrator:
          '他嘿嘿笑着，活动了一下手腕——动作比正常慢了半拍，你注意到他左手下意识避开了大幅旋转。护腕还戴着，缠得比上次更紧了。',
        options: [
          {
            text: '你刚才活动手腕的时候皱了一下眉',
            next: 1,
            effect: { trust: { 2: 2 } },
            flag: 'noticed',
          },
          {
            text: '篮球队训练最近强度怎么样？',
            next: 2,
            effect: { trust: { 2: 1 } },
            flag: 'asked_training',
          },
          {
            text: '保送名额的事定了吗？',
            next: 3,
            effect: { trust: { 2: 2 } },
            flag: 'asked_quota',
          },
        ],
      },
      // 第2轮·noticed：被点破后
      {
        condition: { flag: 'noticed' },
        student: '……老师您眼神也太好了。',
        narrator:
          '他挠了挠头，笑容收了一点。他低头看了看自己的手腕，护腕下面的皮肤隐约有些肿。「真没事，就是还没完全好。训练的时候有点……收着呢。」',
        options: [
          {
            text: '收着打？那不更容易伤？',
            next: 5,
            effect: { trust: { 2: 2 }, studentMental: 1 },
            flag: 'pushed_health',
          },
          {
            text: '你去看过校医了吗？',
            next: 6,
            effect: { trust: { 2: 2 } },
            flag: 'asked_doctor',
          },
        ],
      },
      // 第2轮·asked_training：从训练切入
      {
        condition: { flag: 'asked_training' },
        student: '还行吧，就是快比赛了，加练了不少。',
        narrator:
          '他说"还行"的时候，下意识握了一下左拳又松开——那个动作像是在试手腕的感觉。他笑得很阳光，但你注意到他额头上有汗，不是热的，是疼的。',
        options: [
          {
            text: '你手腕到底怎么回事？跟我说实话',
            next: 4,
            effect: { trust: { 2: 2 } },
            flag: 'pushed_truth',
          },
          {
            text: '加练的时候手腕撑得住吗？',
            next: 5,
            effect: { trust: { 2: 2 }, studentMental: 1 },
            flag: 'pushed_health',
          },
        ],
      },
      // 第2轮·asked_quota：保送压力
      {
        condition: { flag: 'asked_quota' },
        student: '还没定呢！差一点，文化课再提提就稳了。',
        narrator:
          '他说得很轻松，但你看到他握着水瓶的手紧了一下。"差一点"这三个字在他嘴里听起来像是一个悬在头顶的东西。他接着补了一句：「所以我不能停训练。」',
        options: [
          {
            text: '不能停训练，还是不想停？',
            next: 4,
            effect: { trust: { 2: 3 } },
            flag: 'pushed_truth',
          },
          {
            text: '你爸对这个名额怎么看？',
            next: 7,
            effect: { trust: { 2: 2 } },
            flag: 'asked_father',
          },
        ],
      },
      // 第3轮：伤势真相
      {
        condition: { flag: 'pushed_truth' },
        student: '……其实比上次重了。',
        narrator:
          '他终于不笑了。他低头解开设腕的魔术贴，露出里面的手腕——肿了一圈，皮肤下面青紫色还没褪干净。「上次扭的没养好就又上场了。投篮的时候使不上劲，落地撑了一下……」他没说下去，重新把护腕缠好。',
        options: [
          {
            text: '你需要去看医生，不是校医，是医院',
            next: 8,
            effect: { trust: { 2: 3 }, studentMental: 2 },
            flag: 'urged_doctor',
          },
          {
            text: '你爸知道你伤成这样吗？',
            next: 7,
            effect: { trust: { 2: 2 } },
            flag: 'asked_father',
          },
        ],
      },
      // 第3轮·pushed_health / asked_doctor
      {
        condition: { flag: 'pushed_health' },
        student: '看过了看过了，校医说没伤到骨头。',
        narrator:
          '他说得很快，像是在背台词。但你注意到他没说"没伤到韧带"，也没说"医生让我休息"。他的笑容还挂着，但眼底有一丝不安。',
        options: [
          {
            text: '校医说没伤到骨头，但有没有说让你休息？',
            next: 9,
            effect: { trust: { 2: 2 }, studentMental: 1 },
            flag: 'asked_rest',
          },
          {
            text: '你瞒着谁呢？你爸？',
            next: 7,
            effect: { trust: { 2: 3 } },
            flag: 'asked_father',
          },
        ],
      },
      // 第3轮·asked_doctor
      {
        condition: { flag: 'asked_doctor' },
        student: '看过了！校医说没事，喷点药就行。',
        narrator: '他回答得太干脆了。你看到他左手指尖在桌下轻轻按了一下手腕——那个动作是无意识的，像是伤处在隐隐发疼。',
        options: [
          {
            text: '你按手腕那个动作，你自己都没注意到吧',
            next: 10,
            effect: { trust: { 2: 3 }, studentMental: 1 },
            flag: 'noticed_pain',
          },
          {
            text: '校医看不了韧带损伤，你去过医院吗？',
            next: 8,
            effect: { trust: { 2: 2 } },
            flag: 'urged_doctor',
          },
        ],
      },
      // 第4轮：父亲期望线
      {
        condition: { flag: 'asked_father' },
        student: '……我爸不知道。',
        narrator:
          '他的笑容终于没了。他靠在椅背上，手搁在膝盖上，左手的护腕在灯光下很显眼。「他要是知道了，得让我停训。停了就没了——保送名额，就差这一下。」',
        options: [
          {
            text: '你爸是怕你伤，还是怕你拿不到名额？',
            next: 11,
            effect: { trust: { 2: 3 }, studentMental: 2 },
            flag: 'father_nuance',
          },
          {
            text: '名额可以再争取，手腕废了就没了',
            next: 12,
            effect: { trust: { 2: 3 }, studentMental: 3 },
            flag: 'health_first',
          },
        ],
      },
      // 第5轮：触碰画画
      {
        condition: { flag: 'urged_doctor' },
        student: '去医院……得请假。我爸会知道。',
        narrator:
          '他犹豫了。手指搓着护腕的魔术贴，来回撕开又粘上。「老师，能不能……先别告诉我爸？」他的语气不像是在耍横，更像是在求。',
        options: [
          {
            text: '我不告诉你爸，但你得去检查。我帮你安排',
            next: 15,
            effect: { trust: { 2: 4 }, studentMental: 3 },
            flag: 'helped_medical',
          },
          {
            text: '你爸那边我帮你挡着，但伤不能拖',
            next: 15,
            effect: { trust: { 2: 4 }, studentMental: 2 },
            flag: 'helped_medical',
          },
        ],
      },
      // 第5轮·asked_rest / noticed_pain
      {
        condition: { flag: 'asked_rest' },
        student: '……说了。休息两周。',
        narrator:
          '他的声音低了下去。「两周不打球，名额就没了。别人练，我看着，那感觉……」他摇了摇头，没说下去。你能看出来，他在"不能停"这件事上比谁都拧。',
        options: [
          {
            text: '两周不练，总比一辈子不能打强',
            next: 12,
            effect: { trust: { 2: 3 }, studentMental: 2 },
            flag: 'health_first',
          },
          {
            text: '你不说我也不逼你。但你自己得想清楚',
            next: 13,
            effect: { trust: { 2: 2 } },
            flag: 'left_choice',
          },
        ],
      },
      // 第5轮·noticed_pain
      {
        condition: { flag: 'noticed_pain' },
        student: '……老师您是当侦探的吧。',
        narrator:
          '他苦笑了一下，低头看了看自己的手腕。「是有点疼。投篮落地的时候，撑不住。」他停了一下，「但马上就比赛了，我不能这时候出事。」',
        options: [
          {
            text: '你带着伤打比赛，打得更差，名额更没戏',
            next: 12,
            effect: { trust: { 2: 3 }, studentMental: 2 },
            flag: 'health_first',
          },
          {
            text: '除了打球，你平时还用手做什么？',
            next: 14,
            effect: { trust: { 2: 2 } },
            flag: 'asked_hobbies',
          },
        ],
      },
      // 第5轮·father_nuance / health_first / left_choice
      {
        condition: { flag: 'father_nuance' },
        student: '两个都怕。',
        narrator:
          '他难得坦白。他的手指在膝盖上画着圈，像是在整理思绪。「我爸以前也是练体育的，没出去。他把那个希望搁我身上了。我要是拿不到名额……」他没说完，但你听出来了——他怕的不是名额本身，是让他爸失望。',
        options: [
          {
            text: '你爸的希望是他的，你的人生是你的',
            next: 16,
            effect: { trust: { 2: 3 }, studentMental: 2 },
            flag: 'separated',
          },
          {
            text: '你有没有想过，除了体育，你还喜欢什么？',
            next: 14,
            effect: { trust: { 2: 2 } },
            flag: 'asked_hobbies',
          },
        ],
      },
      // 第5轮·health_first
      {
        condition: { flag: 'health_first' },
        student: '……道理我懂。但停下来太可怕了。',
        narrator:
          '他的声音闷了下来。他盯着自己的护腕看了很久。「要是不打球了，我还剩什么？」这句话他说得很轻，像是问老师，也像是在问自己。',
        options: [
          {
            text: '你不只是体育生。你还有别的',
            next: 14,
            effect: { trust: { 2: 3 }, studentMental: 2 },
            flag: 'asked_hobbies',
          },
          {
            text: '先养好伤。打不了球的时候，我陪你想想',
            next: 17,
            effect: { trust: { 2: 4 }, studentMental: 3 },
            flag: 'accompanied',
          },
        ],
      },
      // 第5轮·left_choice
      {
        condition: { flag: 'left_choice' },
        student: '……我想清楚了。不能停。',
        narrator: '他说得很平静，但你能看到他握拳的手指关节发白。他已经决定了，来找你只是因为需要有人说一句"我理解"。',
        options: [
          {
            text: '我理解。但你答应我，撑不住了就说',
            next: -1,
            effect: { trust: { 2: 4 }, studentMental: 2 },
            setFlag: 'kept_playing',
            endNarrator:
              '他点了一下头，嘿嘿笑了——这次的笑比之前真了一点。站起来的时候他活动了一下手腕，还是疼，但他没再藏。走到门口他回头说了一句"谢了老师"，语气比平时认真。',
          },
          {
            text: '你画画的事——你爸知道吗？',
            next: 14,
            effect: { trust: { 2: 3 } },
            flag: 'asked_hobbies',
          },
        ],
      },
      // 第6轮：画画线——从"除了体育还剩什么"引出
      {
        condition: { flag: 'asked_hobbies' },
        student: '……老师您怎么知道我画画？',
        narrator:
          '他猛地抬头，眼神里闪过一丝慌张——像是被发现了什么。随即他想起来了，你上次看到他练习册边角上的涂鸦。他搓了搓手，「就是随便画的，不算什么。」',
        options: [
          {
            text: '你练习册边上的涂鸦画得挺好的',
            next: 18,
            effect: { trust: { 2: 3 }, studentMental: 2 },
            flag: 'praised_art',
          },
          {
            text: '你爸知道你喜欢画画吗？',
            next: 20,
            effect: { trust: { 2: 2 } },
            flag: 'asked_art_father',
          },
        ],
      },
      // 第6轮·helped_medical / separated / accompanied：收束
      {
        condition: { flag: 'helped_medical' },
        student: '……谢谢老师。',
        narrator:
          '他的声音比平时低了八度。他低着头，手指搓着护腕。过了一会儿他说了一句：「老师，其实我还画点东西。手腕伤了不能打球的时候，就画。」他说得很轻，像是怕被人听见。',
        options: [
          {
            text: '画什么？给我看看？',
            next: 19,
            effect: { trust: { 2: 3 } },
            flag: 'asked_art',
          },
          {
            text: '画着也用手腕——你这是换了个方式伤自己',
            next: -1,
            effect: { trust: { 2: 2 }, studentMental: 1 },
            setFlag: 'wrist_warning',
            endNarrator:
              '他愣了一下，然后嘿嘿笑了——这次的笑有点不好意思。「那我画轻点。」他说。你看得出来他是在开玩笑，但你也看得出来，他听进去了。',
          },
        ],
      },
      // 第6轮·separated
      {
        condition: { flag: 'separated' },
        student: '……我的人生。',
        narrator:
          '他重复了一遍，像是在试这几个字的重量。沉默了一会儿，他笑了一下——不是平时那种阳光的笑，是苦的。「老师，说实话，除了打球，我不知道自己还能干什么。」',
        options: [
          {
            text: '你练习册边上那些画，就是你能干的事',
            next: 18,
            effect: { trust: { 2: 3 }, studentMental: 2 },
            flag: 'praised_art',
          },
          {
            text: '先把手腕养好。想不明白的，慢慢来',
            next: -1,
            effect: { trust: { 2: 4 }, studentMental: 3 },
            setFlag: 'accompanied',
            endNarrator:
              '他点了一下头。站起来的时候他看了看你桌上的东西——一摞卷子、一支红笔、一个马克杯。他说了句"老师您也辛苦"，然后走了。这是他第一次说这种话。',
          },
        ],
      },
      // 第6轮·accompanied
      {
        condition: { flag: 'accompanied' },
        student: '……行。',
        narrator:
          '他的肩膀松了一点。他低头看着护腕，沉默了一会儿，忽然说了一句：「老师，其实我练习册边上画了好多东西。投篮的、跑步的……还有海底那种。」他说完自己笑了一下，「乱画的。」',
        options: [
          {
            text: '海底？画给我看看',
            next: 19,
            effect: { trust: { 2: 3 }, studentMental: 2 },
            flag: 'asked_art',
          },
          {
            text: '乱画也是画。你有这个，挺好的',
            next: -1,
            effect: { trust: { 2: 4 }, studentMental: 3 },
            setFlag: 'art_validated',
            endNarrator:
              '他嘿嘿笑了，这次的笑是真的。他站起来活动了一下手腕——还是疼，但他的表情比来时松了很多。走到门口他说了句"那我先走了老师"，语气轻快了一点。',
          },
        ],
      },
      // 第7轮：画画收束
      {
        condition: { flag: 'praised_art' },
        student: '……真假的。',
        narrator:
          '他的耳根红了一点。他搓着手，犹豫了一下，从书包夹层里掏出一个对折的纸——打开是一幅铅笔画，画的是一只猫蹲在窗台上，线条不算精致，但有灵气。「这个……上课走神画的。」他不好意思地补了一句。',
        options: [
          {
            text: '这个画得真不错。你有天赋',
            next: -1,
            effect: { trust: { 2: 4 }, studentMental: 4 },
            setFlag: 'art_validated',
            endNarrator:
              '他把纸小心地折好，收进书包。站起来的时候，他的笑容比来时真了很多。「老师，那我先走了。」走到门口他回头说了一句——「手腕的事，我听您的，去看看。」这是他第一次主动松口。',
          },
          {
            text: '你爸见过你画的这些东西吗？',
            next: -1,
            effect: { trust: { 2: 3 }, studentMental: 2 },
            setFlag: 'art_secret',
            endNarrator:
              '他摇了摇头。「他看见过一次，说不如多做两道题。」他笑了一下，但那个笑里有一种你之前没见过的东西——不是阳光，是习惯了不被在乎的那种钝感。他把纸收好，走了。',
          },
        ],
      },
      // 第7轮·asked_art / asked_art_father
      {
        condition: { flag: 'asked_art' },
        student: '就……瞎画的。猫啊，球啊，乱七八糟的。',
        narrator:
          '他翻出一张对折的纸，上面是一只猫蹲在窗台上。线条不算精致，但有一种活气。他给你看了一眼就收了回去，像是怕你评价。',
        options: [
          {
            text: '别收啊，画得挺好。有天赋',
            next: -1,
            effect: { trust: { 2: 4 }, studentMental: 4 },
            setFlag: 'art_validated',
            endNarrator:
              '他愣了一下，然后笑了——是真笑。他把那张纸又拿出来看了一眼，折好收进书包。站起来的时候他说了一句：「老师，手腕的事我听您的，去看看。」声音比平时认真很多。',
          },
          {
            text: '你爸知道你画这些吗？',
            next: -1,
            effect: { trust: { 2: 3 } },
            setFlag: 'art_secret',
            endNarrator:
              '他摇了摇头。「他看到过，说浪费时间。」他把纸收好了，但这次没有塞进夹层，而是放在了书包侧袋——拿取更方便的位置。你不知道这意味着什么，但至少他不那么藏了。',
          },
        ],
      },
      // 第7轮·asked_art_father
      {
        condition: { flag: 'asked_art_father' },
        student: '……他知道。他说不如多做两道题。',
        narrator:
          '他说这话的时候笑了一下，但那个笑很淡，不像他平时的风格。他的手指摩挲着护腕的边角，像是在摸一个只有他自己知道的东西。',
        options: [
          {
            text: '你画得挺好。这个不该被说成浪费时间',
            next: -1,
            effect: { trust: { 2: 4 }, studentMental: 4 },
            setFlag: 'art_validated',
            endNarrator:
              '他抬头看了你一眼——那个眼神里有一种被认可的光，很短暂，但你看到了。他把那张对折的纸从书包里拿出来又看了一眼，然后收好了。走的时候他说了句"谢谢老师"——比平时认真。',
          },
          {
            text: '你爸不知道你画得这么好',
            next: -1,
            effect: { trust: { 2: 3 }, studentMental: 2 },
            setFlag: 'art_secret',
            endNarrator:
              '他苦笑了一下，摇了摇头。「知道了也没用。」他把纸收好，走了。但走到门口时他停了一下，回头说了一句：「老师，我去看看手腕。」你不确定这两件事有没有关系——但他说了。',
          },
        ],
      },
    ],
  },

  // ==========================================================================
  // 7. 沈知夏（id 5）—— writing_poetry：写诗/写作、家庭压力
  //    发现：emergencyEvents 走神事件（练习册上写不像解题过程的字）
  //    方向：在网上发表小说有读者、父亲是中文系教授却希望她学理科。她温柔敏感
  // ==========================================================================
  writing_poetry: {
    studentId: 5,
    title: '关于练习册上的那些字',
    triggerText: '上次看你练习册上写了一些东西……',
    prerequisite: { discoveredSecret: 'writing_poetry' },
    onceOnly: false,

    dialog: [
      // 第1轮：她知道被看到了，很紧张
      {
        student: '老师，那些……不是什么的。就是走神了乱写的。',
        narrator: '她低着头，双手绞着校服下摆，指节发白。她的耳根红了一片——不是害羞，是那种被发现了秘密的慌张。',
        options: [
          {
            text: '我看了，写得挺好的',
            next: 1,
            effect: { trust: { 5: 2 }, studentMental: 1 },
            flag: 'praised',
          },
          {
            text: '我没生气。你不用紧张',
            next: 2,
            effect: { trust: { 5: 2 }, studentMental: 2 },
            flag: 'safe_space',
          },
          {
            text: '你写的是什么？诗？',
            next: 3,
            effect: { trust: { 5: 1 } },
            flag: 'asked_directly',
          },
        ],
      },
      // 第2轮·praised / safe_space：松了一口气
      {
        condition: { flag: 'praised' },
        student: '……真的？您不觉得上课写这些不合适？',
        narrator:
          '她抬起头看了你一眼，又迅速低下——像是在确认你有没有在讽刺她。她的手指松开了一点校服下摆，但没完全放开。',
        options: [
          {
            text: '上课走神是该注意，但你写的东西本身不差',
            next: 5,
            effect: { trust: { 5: 3 }, studentMental: 2 },
            flag: 'balanced',
          },
          {
            text: '你平时经常写吗？',
            next: 4,
            effect: { trust: { 5: 2 } },
            flag: 'asked_frequency',
          },
        ],
      },
      // 第2轮·safe_space
      {
        condition: { flag: 'safe_space' },
        student: '……谢谢老师。',
        narrator: '她的肩膀塌下来一点，像是终于确认你不会发火。她低下头，手指在膝盖上无意识地画着什么——像是在写字。',
        options: [
          {
            text: '你经常在练习册上写东西吗？',
            next: 4,
            effect: { trust: { 5: 2 } },
            flag: 'asked_frequency',
          },
          {
            text: '你写的是诗？还是别的？',
            next: 3,
            effect: { trust: { 5: 2 } },
            flag: 'asked_directly',
          },
        ],
      },
      // 第2轮·asked_directly
      {
        condition: { flag: 'asked_directly' },
        student: '……算是吧。有时候是诗，有时候就是一些片段。',
        narrator:
          '她说"片段"的时候声音轻了一些，像是在掂量该说多少。她的手不自觉地碰了一下书包里的什么东西——一个本子，你隐约看到封面是深蓝色的。',
        options: [
          {
            text: '你随身带着本子？写了多久了？',
            next: 4,
            effect: { trust: { 5: 2 } },
            flag: 'asked_frequency',
          },
          {
            text: '你家里知道你写这些吗？',
            next: 6,
            effect: { trust: { 5: 2 } },
            flag: 'asked_family',
          },
        ],
      },
      // 第3轮：写作习惯
      {
        condition: { flag: 'asked_frequency' },
        student: '从初中开始写的。一直带着本子，想到什么就记下来。',
        narrator:
          '她说这些的时候，语气比之前放松了一些。手指不再绞校服了，平放在膝盖上。但你注意到她说"一直带着"的时候，下意识看了一眼书包——像是在确认本子还在。',
        options: [
          {
            text: '你有没有给别人看过你写的东西？',
            next: 7,
            effect: { trust: { 5: 2 } },
            flag: 'asked_sharing',
          },
          {
            text: '你爸是中文系的——他怎么看？',
            next: 6,
            effect: { trust: { 5: 2 } },
            flag: 'asked_family',
          },
        ],
      },
      // 第3轮·balanced / asked_directly合并
      {
        condition: { flag: 'balanced' },
        student: '……谢谢您。',
        narrator:
          '她咬了一下嘴唇，像是在犹豫要不要说下去。最后她开口了，声音很轻：「老师，其实我在网上发过一些东西。」她停了一下，「有人看。」',
        options: [
          {
            text: '在网上发？什么平台？',
            next: 8,
            effect: { trust: { 5: 3 } },
            flag: 'asked_platform',
          },
          {
            text: '有人看——那说明写得不错',
            next: 9,
            effect: { trust: { 5: 3 }, studentMental: 2 },
            flag: 'validated',
          },
        ],
      },
      // 第4轮：核心——家庭压力 vs 写作梦想
      {
        condition: { flag: 'asked_family' },
        student: '我爸……他不让我写。',
        narrator:
          '她说"不让我写"的时候，声音几乎是平的，像是在说一件她已经接受了很多遍的事。「他是中文系的，但他觉得写东西当不了饭吃。他让我好好学理科，考个好大学，选个实用的专业。」',
        options: [
          {
            text: '你爸是中文系的，却不让你写？',
            next: 10,
            effect: { trust: { 5: 3 } },
            flag: 'asked_contradiction',
          },
          {
            text: '你自己想走哪条路？',
            next: 11,
            effect: { trust: { 5: 3 }, studentMental: 2 },
            flag: 'asked_self',
          },
        ],
      },
      // 第4轮·asked_sharing / asked_platform / validated
      {
        condition: { flag: 'asked_sharing' },
        student: '……在网上发过一些。没有人知道是我。',
        narrator:
          '她的声音压得很低，像是在说一个只有她自己知道的秘密。「用的是笔名。有一些读者……不多，但有人会留言说喜欢。」她说"喜欢"的时候，嘴角有一个很小的弧度。',
        options: [
          {
            text: '有读者喜欢你写的东西，这很难得',
            next: 9,
            effect: { trust: { 5: 3 }, studentMental: 3 },
            flag: 'validated',
          },
          {
            text: '你爸知道你在网上发东西吗？',
            next: 12,
            effect: { trust: { 5: 2 } },
            flag: 'asked_family',
          },
        ],
      },
      // 第4轮·asked_platform
      {
        condition: { flag: 'asked_platform' },
        student: '就是一个写作平台。用笔名发的。',
        narrator:
          '她犹豫了一下，像是在决定要不要说更多。「写了快一年了……有一些读者。」她停了一下，「不多，大概……几百个。」她说"几百个"的时候，眼睛亮了一下，随即又暗下去，像是不确定该不该高兴。',
        options: [
          {
            text: '几百个读者——这已经很厉害了',
            next: 9,
            effect: { trust: { 5: 4 }, studentMental: 3 },
            flag: 'validated',
          },
          {
            text: '你爸知道这件事吗？',
            next: 12,
            effect: { trust: { 5: 2 } },
            flag: 'asked_family',
          },
        ],
      },
      // 第4轮·validated
      {
        condition: { flag: 'validated' },
        student: '……您真觉得不错？',
        narrator:
          '她抬起头，眼眶微微红了一圈。她问这句话的语气不像是在求表扬，更像是在确认——她太久没听到有人这样说了。',
        options: [
          {
            text: '你爸不让你写，但他看过你写的东西吗？',
            next: 6,
            effect: { trust: { 5: 3 } },
            flag: 'asked_family',
          },
          {
            text: '你自己觉得呢？你觉得写东西对你意味着什么？',
            next: 11,
            effect: { trust: { 5: 3 }, studentMental: 2 },
            flag: 'asked_self',
          },
        ],
      },
      // 第5轮：深入——梦想与现实的拉扯
      {
        condition: { flag: 'asked_contradiction' },
        student: '对。他就是因为学了这个，才不想让我走老路。',
        narrator:
          '她的声音里有一种熟悉到麻木的平静。「他说写东西养不活自己，他当年也是满怀理想，最后还是当老师。他不想我重蹈覆辙。」她说"重蹈覆辙"的时候，嘴角有一丝苦笑。',
        options: [
          {
            text: '你爸的遗憾不该变成你的天花板',
            next: 13,
            effect: { trust: { 5: 4 }, studentMental: 3 },
            flag: 'empowered',
          },
          {
            text: '你爸说的也有道理——但你有你自己的判断',
            next: 14,
            effect: { trust: { 5: 3 }, studentMental: 2 },
            flag: 'balanced_advice',
          },
        ],
      },
      // 第5轮·asked_self
      {
        condition: { flag: 'asked_self' },
        student: '我……想写。',
        narrator:
          '她说"想写"两个字的时候，声音比之前都轻，但比之前都稳。她的手放在那个深蓝色本子上，指尖轻轻摩挲着封面。「但我不知道该不该。我爸说的也不是没道理。万一……写不好呢。」',
        options: [
          {
            text: '你已经有人看了，这不是"写不好"的样子',
            next: 13,
            effect: { trust: { 5: 4 }, studentMental: 3 },
            flag: 'empowered',
          },
          {
            text: '写不写得成是一回事，想不想写是另一回事',
            next: 14,
            effect: { trust: { 5: 3 }, studentMental: 2 },
            flag: 'balanced_advice',
          },
        ],
      },
      // 第5轮·asked_family合并到上面
      {
        condition: { flag: 'asked_family' },
        student: '我爸不知道。他知道会气的。',
        narrator:
          '她说"会气的"的时候，不是夸张，是真的怕。她的手指在深蓝色本子上按了一下，像是在确认它是真实存在的。「他觉得我数学不好是因为心思没放在学习上。其实……其实是数学不好才想写东西的。写东西的时候，我不觉得自己什么都做不好。」',
        options: [
          {
            text: '写作是你的出口，不是你的逃避',
            next: 13,
            effect: { trust: { 5: 4 }, studentMental: 3 },
            flag: 'empowered',
          },
          {
            text: '你爸担心的是你的前途，不一定是写作本身',
            next: 14,
            effect: { trust: { 5: 3 }, studentMental: 2 },
            flag: 'balanced_advice',
          },
        ],
      },
      // 第6轮·收束
      {
        condition: { flag: 'empowered' },
        student: '……老师，您是第一个说这种话的大人。',
        narrator:
          '她的眼眶红了。她低下头，把深蓝色的本子从书包里拿出来，放在膝盖上，双手覆着，像是护着什么珍贵的东西。沉默了一会儿，她抬起头：「我能……给您看一段吗？」',
        options: [
          {
            text: '当然可以',
            next: -1,
            effect: { trust: { 5: 5 }, studentMental: 4 },
            setFlag: 'shared_writing',
            endNarrator:
              '她翻开本子，念了一段。声音开始有点抖，后来越念越稳。那段文字写的是一个女孩站在分岔路口，一条路通向父亲指的方向，一条路通向她自己。你听完没有说话，只是点了点头。她合上本子，轻声说了一句"谢谢老师"——你听得出来，这个"谢谢"很重。',
          },
          {
            text: '你不用给我看。你愿意写，就继续写',
            next: -1,
            effect: { trust: { 5: 4 }, studentMental: 3 },
            setFlag: 'writing_supported',
            endNarrator:
              '她点了一下头，把本子收回书包，但这次没有塞进最里面——放在了侧袋。她站起来的时候，背比来时直了一点。走到门口她回头看了你一眼，嘴唇动了动，没说出口。但你知道她想说什么。',
          },
        ],
      },
      // 第6轮·balanced_advice
      {
        condition: { flag: 'balanced_advice' },
        student: '……我也不知道怎么办。',
        narrator:
          '她把本子抱在胸前，像是在抱着一个答案不确定的问题。「我不想让我爸失望。但我也不想放弃。」她的声音在"放弃"这个词上抖了一下。',
        options: [
          {
            text: '不一定要二选一。高考和写作可以并存',
            next: -1,
            effect: { trust: { 5: 4 }, studentMental: 3 },
            setFlag: 'balanced_path',
            endNarrator:
              '她想了一会儿，慢慢点了一下头。她把本子放回书包，但手在封面上多停了一秒。站起来时她说了一句"老师，我会好好想的"——语气比来时多了点什么，像是找到了一个可以站脚的地方。',
          },
          {
            text: '你什么时候想好了，来找我聊',
            next: -1,
            effect: { trust: { 5: 3 }, studentMental: 2 },
            setFlag: 'door_open',
            endNarrator:
              '她点了一下头，把本子收好。走到门口时她停了一下，回头说了一句"谢谢老师愿意听我说"。她的声音很轻，但很稳——比来时稳了很多。',
          },
        ],
      },
    ],
  },
  ...newDeepTalks,
};

export default deepTalks;
