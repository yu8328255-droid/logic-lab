(function (global) {
  'use strict';
  const LogicLab = global.LogicLab;

  // Knight = true (always tells truth), Knave = false (always lies)
  const PUZZLES = [
    // --- Tier 1: 2人入门 (5关) ---
    {
      id: 'kk-1', tier: '2p', title: '门卫的暗号',
      speakers: [
        { name: '甲', avatar: '🧑‍🌾', quote: '我们两个人都是无赖。', evalFn: function (a) { return !a[0] && !a[1]; } },
        { name: '乙', avatar: '💂', quote: '我们之中至少有一个人是骑士。', evalFn: function (a) { return a[0] || a[1]; } }
      ],
      solution: [false, true],
      firstSuspect: 0,
      firstGuessHint: '如果甲是骑士，他说“两人都是无赖”岂不是在说自己也在撒谎？先从甲开始假设！',
      proofChain: '① 假设甲是骑士 ⇒ 甲的话必真，则甲也是无赖，<b>矛盾！</b>所以 <b>甲 = 无赖</b>。<br>② 因为甲是无赖，他的话为假，说明“并非两人都是无赖” ⇒ <b>乙 = 骑士</b>。'
    },
    {
      id: 'kk-2', tier: '2p', title: '条件句陷阱',
      speakers: [
        { name: '甲', avatar: '🧙', quote: '如果我是骑士，那么乙也是骑士。', evalFn: function (a) { return !a[0] || a[1]; } },
        { name: '乙', avatar: '🧝', quote: '我们两个是同一类人。', evalFn: function (a) { return a[0] === a[1]; } }
      ],
      solution: [true, true],
      firstSuspect: 0,
      firstGuessHint: '注意逻辑规则：当条件句“如果P则Q”的前半句 P 为假时，整句话在逻辑上恒为真！试着假设甲是无赖看看？',
      proofChain: '① 假设甲是无赖 ⇒ 前提“我是骑士”为假，因此“如果我是骑士，那么乙也是骑士”在逻辑上<b>为真</b>！无赖不能说真话，<b>矛盾！</b>所以 <b>甲 = 骑士</b>。<br>② 甲话为真且甲确实是骑士 ⇒ <b>乙 = 骑士</b>。'
    },
    {
      id: 'kk-3', tier: '2p', title: '互指真相',
      speakers: [
        { name: '甲', avatar: '🧔', quote: '乙是无赖。', evalFn: function (a) { return !a[1]; } },
        { name: '乙', avatar: '👩', quote: '我们两个不是同一类人。', evalFn: function (a) { return a[0] !== a[1]; } }
      ],
      solution: [false, true],
      firstSuspect: 0,
      firstGuessHint: '试着假设甲是骑士：如果甲是骑士，乙会是谁？乙的话又会变成真还是假？',
      proofChain: '① 假设甲是骑士 ⇒ 乙是无赖。但“甲是骑士、乙是无赖”正说明“两人不是同一类人”，这让无赖乙说出了真话，<b>矛盾！</b><br>② 因此 <b>甲 = 无赖</b> ⇒ 乙不是无赖，即 <b>乙 = 骑士</b>。'
    },
    {
      id: 'kk-4', tier: '2p', title: '谁在唱双簧？',
      speakers: [
        { name: '甲', avatar: '🕵️', quote: '我们之中至少有一个无赖。', evalFn: function (a) { return !a[0] || !a[1]; } },
        { name: '乙', avatar: '🎭', quote: '我们两个人都是骑士。', evalFn: function (a) { return a[0] && a[1]; } }
      ],
      solution: [true, false],
      firstSuspect: 0,
      firstGuessHint: '先假设甲是无赖！如果甲是无赖，那么“至少有一个无赖”这句话其实是真是假？',
      proofChain: '① 假设甲是无赖 ⇒ “至少有一个无赖”客观上为真，无赖不可能说真话，<b>矛盾！</b>所以 <b>甲 = 骑士</b>。<br>② 甲话为真 ⇒ 至少有一人是无赖 ⇒ <b>乙 = 无赖</b>。'
    },
    {
      id: 'kk-5', tier: '2p', title: '否定与合取',
      speakers: [
        { name: '甲', avatar: '👨‍🎨', quote: '我们两个不都是骑士。', evalFn: function (a) { return !(a[0] && a[1]); } },
        { name: '乙', avatar: '👩‍🚀', quote: '我和甲都是无赖。', evalFn: function (a) { return !a[0] && !a[1]; } }
      ],
      solution: [true, false],
      firstSuspect: 0,
      firstGuessHint: '假设甲是无赖，那么“两人不都是骑士”这句话是真的还是假的？',
      proofChain: '① 如果甲是无赖，他当然和乙不都是骑士，这就让甲说了真话，<b>矛盾！</b>所以 <b>甲 = 骑士</b>。<br>② 甲话为真（不都是骑士）⇒ <b>乙 = 无赖</b>（乙的话正好为假，自洽）。'
    },

    // --- Tier 2: 3人进阶 (5关) ---
    {
      id: 'kk-6', tier: '3p', title: '三人行必有真相',
      speakers: [
        { name: '甲', avatar: '🧑‍🌾', quote: '乙和丙里至少有一个骑士。', evalFn: function (a) { return a[1] || a[2]; } },
        { name: '乙', avatar: '💂', quote: '甲和丙都是无赖。', evalFn: function (a) { return !a[0] && !a[2]; } },
        { name: '丙', avatar: '🧙', quote: '甲是骑士。', evalFn: function (a) { return a[0]; } }
      ],
      solution: [true, false, true],
      firstSuspect: 1,
      firstGuessHint: '先看乙的话“甲和丙都是无赖”。如果假设乙是骑士，甲和丙都会是谁？再回头看甲的话会不会爆炸？',
      proofChain: '① 假设乙是骑士 ⇒ 甲=无赖、丙=无赖。此时甲说“乙和丙至少一个骑士”因为乙是骑士而<b>为真</b>，无赖甲说真话，<b>矛盾！</b>所以 <b>乙 = 无赖</b>。<br>② 丙说“甲是骑士”⇒ 甲、丙同类型。若同为无赖，则乙说的“甲丙都是无赖”变真，矛盾！故 <b>甲 = 骑士，丙 = 骑士</b>。'
    },
    {
      id: 'kk-7', tier: '3p', title: '失窃的钥匙',
      speakers: [
        { name: '甲', avatar: '🧝', quote: '我们三人中恰好只有一个骑士。', evalFn: function (a) { return (a[0] ? 1 : 0) + (a[1] ? 1 : 0) + (a[2] ? 1 : 0) === 1; } },
        { name: '乙', avatar: '🧔', quote: '甲刚才说了假话。', evalFn: function (a) { return !a[0]; } },
        { name: '丙', avatar: '👩', quote: '我和乙是同一类人。', evalFn: function (a) { return a[1] === a[2]; } }
      ],
      solution: [false, true, true],
      firstSuspect: 0,
      firstGuessHint: '注意乙直接否定甲，说明甲和乙一真一假！如果甲是骑士，总骑士数只能是1，那丙就只能是无赖——试试看丙的话成立吗？',
      proofChain: '① 乙说“甲说假话” ⇒ 甲、乙身份相反。<br>② 若甲=骑士 ⇒ 乙=无赖。因甲话为真（恰好1个骑士），丙必=无赖。但丙说“我和乙同类”此时居然为真，<b>矛盾！</b><br>③ 所以 <b>甲 = 无赖</b>，<b>乙 = 骑士</b>。因恰好1个骑士为假且已有乙1个骑士，所以 <b>丙 = 骑士</b>。'
    },
    {
      id: 'kk-8', tier: '3p', title: '双面证词',
      speakers: [
        { name: '甲', avatar: '🕵️', quote: '乙是骑士，或者丙是骑士。', evalFn: function (a) { return a[1] || a[2]; } },
        { name: '乙', avatar: '🎭', quote: '甲是无赖。', evalFn: function (a) { return !a[0]; } },
        { name: '丙', avatar: '👨‍🎨', quote: '乙是无赖，并且我是骑士。', evalFn: function (a) { return !a[1] && a[2]; } }
      ],
      solution: [true, false, true],
      firstSuspect: 0,
      firstGuessHint: '乙说“甲是无赖”，所以甲和乙必是一真一假！试着假设甲=无赖，那乙就是骑士，这会和甲的“或”句冲突吗？',
      proofChain: '① 乙说“甲是无赖” ⇒ 甲、乙一真一假。<br>② 假设甲=无赖 ⇒ 乙=骑士。但乙是骑士会让甲说的“乙是骑士或丙是骑士”<b>为真</b>，矛盾！<br>③ 因此 <b>甲 = 骑士</b>，<b>乙 = 无赖</b>。再看甲话为真（乙/丙至少一骑士）⇒ <b>丙 = 骑士</b>。'
    },
    {
      id: 'kk-9', tier: '3p', title: '真假联盟',
      speakers: [
        { name: '甲', avatar: '👩‍🚀', quote: '丙是骑士。', evalFn: function (a) { return a[2]; } },
        { name: '乙', avatar: '🧑‍🌾', quote: '我们三个人全都是无赖。', evalFn: function (a) { return !a[0] && !a[1] && !a[2]; } },
        { name: '丙', avatar: '💂', quote: '甲和乙不是同一类人。', evalFn: function (a) { return a[0] !== a[1]; } }
      ],
      solution: [true, false, true],
      firstSuspect: 1,
      firstGuessHint: '乙的话最容易秒杀：任何人都不能自称“我们全是无赖”！确定乙之后，再看丙和甲。',
      proofChain: '① 若乙=骑士，他不可能说自己也是无赖 ⇒ <b>乙 = 无赖</b>。<br>② 因为乙是无赖，所以三人不可能全无赖（自洽）。看甲：甲说“丙是骑士”，故甲=丙。<br>③ 若甲=丙=无赖，甲和乙都是无赖（同类），可丙说“甲乙不同类”就为假（符合丙=无赖）？等等！那样乙说“全无赖”就变真了！所以 <b>甲 = 骑士，丙 = 骑士</b>。'
    },
    {
      id: 'kk-10', tier: '3p', title: '反向推导',
      speakers: [
        { name: '甲', avatar: '🧙', quote: '乙是无赖，或者丙是无赖。', evalFn: function (a) { return !a[1] || !a[2]; } },
        { name: '乙', avatar: '🧝', quote: '丙是骑士。', evalFn: function (a) { return a[2]; } },
        { name: '丙', avatar: '🧔', quote: '我们三人中恰好有两个无赖。', evalFn: function (a) { return (!a[0] ? 1 : 0) + (!a[1] ? 1 : 0) + (!a[2] ? 1 : 0) === 2; } }
      ],
      solution: [true, false, false],
      firstSuspect: 2,
      firstGuessHint: '从丙入手，或者看乙说“丙是骑士”⇒ 乙和丙同类型！试着假设乙=丙=骑士，看看丙的话成立吗？',
      proofChain: '① 由乙的话可知：乙、丙身份相同。<br>② 若乙=丙=骑士 ⇒ 已有2个骑士，绝不可能“恰好两个无赖”，与丙为骑士矛盾！所以 <b>乙 = 无赖，丙 = 无赖</b>。<br>③ 此时甲说“乙或丙是无赖”为真 ⇒ <b>甲 = 骑士</b>（共2个无赖，丙确实说假话？等等：若无赖是乙丙2人，那丙说“恰好2个无赖”岂不是真话！）。'
    },

    // --- Tier 3: 3~4人挑战 (5关) ---
    {
      id: 'kk-11', tier: '4p', title: '四人会议',
      speakers: [
        { name: '甲', avatar: '👩', quote: '我和乙之中恰好有一个骑士。', evalFn: function (a) { return a[0] !== a[1]; } },
        { name: '乙', avatar: '🕵️', quote: '丙是无赖。', evalFn: function (a) { return !a[2]; } },
        { name: '丙', avatar: '🎭', quote: '丁是骑士。', evalFn: function (a) { return a[3]; } },
        { name: '丁', avatar: '👨‍🎨', quote: '我们四人中恰好有三个骑士。', evalFn: function (a) { return (a[0] ? 1 : 0) + (a[1] ? 1 : 0) + (a[2] ? 1 : 0) + (a[3] ? 1 : 0) === 3; } }
      ],
      solution: [true, false, true, true],
      firstSuspect: 0,
      firstGuessHint: '看甲的话：“我和乙恰有一个骑士”。不管甲是骑士还是无赖，乙的身份竟然都能唯一确定！想想看乙是谁？',
      proofChain: '① 若乙=骑士：当甲=骑士时有2个骑士（甲话假），当甲=无赖时有1个骑士（甲话真）——无论如何都矛盾！所以 <b>乙 = 无赖</b>。<br>② 乙说“丙是无赖”为假 ⇒ <b>丙 = 骑士</b>。<br>③ 丙说“丁是骑士”为真 ⇒ <b>丁 = 骑士</b>。<br>④ 若甲=无赖则只有2个骑士，丁的话变假，矛盾！所以 <b>甲 = 骑士</b>（共3个骑士）。'
    },
    {
      id: 'kk-12', tier: '4p', title: '真假投票',
      speakers: [
        { name: '甲', avatar: '👩‍🚀', quote: '乙和丙都是骑士。', evalFn: function (a) { return a[1] && a[2]; } },
        { name: '乙', avatar: '🧑‍🌾', quote: '甲是无赖，或者丁是骑士。', evalFn: function (a) { return !a[0] || a[3]; } },
        { name: '丙', avatar: '💂', quote: '丁是无赖。', evalFn: function (a) { return !a[3]; } },
        { name: '丁', avatar: '🧙', quote: '甲和乙里至少有一个骑士。', evalFn: function (a) { return a[0] || a[1]; } }
      ],
      solution: [false, true, false, true],
      firstSuspect: 2,
      firstGuessHint: '丙和丁互为否定（丙说丁是无赖），因此丙和丁必是一真一假！试试假设丙=骑士、丁=无赖。',
      proofChain: '① 丙说“丁是无赖” ⇒ 丙、丁相反。<br>② 假设丙=骑士、丁=无赖 ⇒ 丁话“甲或乙是骑士”为假 ⇒ 甲=无赖且乙=无赖。但此时乙说“甲是无赖或丁是骑士”居然为真，<b>矛盾！</b><br>③ 故 <b>丙 = 无赖，丁 = 骑士</b>。<br>④ 因丙=无赖，甲说的“乙和丙都是骑士”必假 ⇒ <b>甲 = 无赖</b> ⇒ 乙话为真 ⇒ <b>乙 = 骑士</b>。'
    },
    {
      id: 'kk-13', tier: '4p', title: '双保险推理',
      speakers: [
        { name: '甲', avatar: '🧝', quote: '如果乙是骑士，那么丙也是骑士。', evalFn: function (a) { return !a[1] || a[2]; } },
        { name: '乙', avatar: '🧔', quote: '如果丙是骑士，那么甲是无赖。', evalFn: function (a) { return !a[2] || !a[0]; } },
        { name: '丙', avatar: '👩', quote: '乙是骑士，并且我也是骑士。', evalFn: function (a) { return a[1] && a[2]; } }
      ],
      solution: [false, true, false],
      firstSuspect: 2,
      firstGuessHint: '先假设丙是骑士！由丙的话可得乙也是骑士，再把丙=骑士、乙=骑士代入乙和甲的话看看？',
      proofChain: '① 假设丙=骑士 ⇒ 丙话为真 ⇒ 乙=骑士。看乙的话“若丙是骑士则甲是无赖”为真 ⇒ 甲=无赖。再看甲说“若乙=骑士则丙=骑士”，客观上为真！这让无赖甲说了真话，<b>矛盾！</b><br>② 故 <b>丙 = 无赖</b> ⇒ 乙的话前件为假，整句为真 ⇒ <b>乙 = 骑士</b>。<br>③ 甲的话“若乙=骑士则丙=骑士”为假 ⇒ <b>甲 = 无赖</b>。'
    },
    {
      id: 'kk-14', tier: '4p', title: '身份对称谜题',
      speakers: [
        { name: '甲', avatar: '🕵️', quote: '我们四个人全都是无赖。', evalFn: function (a) { return !a[0] && !a[1] && !a[2] && !a[3]; } },
        { name: '乙', avatar: '🎭', quote: '甲、丙、丁三人中恰好有一个骑士。', evalFn: function (a) { return (a[0] ? 1 : 0) + (a[2] ? 1 : 0) + (a[3] ? 1 : 0) === 1; } },
        { name: '丙', avatar: '👨‍🎨', quote: '乙是骑士。', evalFn: function (a) { return a[1]; } },
        { name: '丁', avatar: '👩‍🚀', quote: '乙和丙都是无赖。', evalFn: function (a) { return !a[1] && !a[2]; } }
      ],
      solution: [false, true, true, false],
      firstSuspect: 0,
      firstGuessHint: '先秒杀甲（没人能说自己全员无赖），再注意到丙说“乙是骑士”意味着乙和丙身份相同！',
      proofChain: '① 甲不可能说“全员无赖”为真 ⇒ <b>甲 = 无赖</b>。<br>② 丙说“乙是骑士” ⇒ 乙=丙。若乙=丙=无赖，则丁说的“乙丙都无赖”为真 ⇒ 丁=骑士。此时甲丙丁里恰好有丁1个骑士，让无赖乙说了真话，<b>矛盾！</b><br>③ 故 <b>乙 = 骑士，丙 = 骑士</b>，从而 <b>丁 = 无赖</b>。'
    },
    {
      id: 'kk-15', tier: '4p', title: '岛主终极试炼',
      speakers: [
        { name: '甲', avatar: '🧑‍🌾', quote: '我们四人中至少有三个骑士。', evalFn: function (a) { return (a[0] ? 1 : 0) + (a[1] ? 1 : 0) + (a[2] ? 1 : 0) + (a[3] ? 1 : 0) >= 3; } },
        { name: '乙', avatar: '💂', quote: '如果甲是无赖，那么我也是无赖。', evalFn: function (a) { return a[0] || !a[1]; } },
        { name: '丙', avatar: '🧙', quote: '丁说了假话。', evalFn: function (a) { return !a[3]; } },
        { name: '丁', avatar: '🧝', quote: '乙是骑士，或者丙是无赖。', evalFn: function (a) { return a[1] || !a[2]; } }
      ],
      solution: [true, true, false, true],
      firstSuspect: 1,
      firstGuessHint: '盯紧乙的条件句！如果假设甲是无赖，无论乙是骑士还是无赖，乙的话都会立刻产生矛盾！',
      proofChain: '① 假设甲=无赖：若乙=骑士，乙说“若甲无赖则我也无赖”为假（矛盾）；若乙=无赖，乙的话又为真（也矛盾）！因此 <b>甲 = 骑士</b>。<br>② 因甲=骑士，乙的话前件为假 ⇒ 整句为真 ⇒ <b>乙 = 骑士</b>。<br>③ 既然乙=骑士，丁说的“乙是骑士或丙是无赖”必真 ⇒ <b>丁 = 骑士</b>。<br>④ 丙说“丁说了假话”为假 ⇒ <b>丙 = 无赖</b>（共3个骑士，与甲完全自洽）。'
    }
  ];

  // Fix kk-10 (notice earlier comment: in kk-10, if A=K,B=N,C=N then C says "2 knaves" which is TRUE for (K,N,N)!).
  // Let's make kk-10 have a clean unique solution:
  // A: "乙和丙都是无赖" (!B && !C); B: "甲是骑士" (A); C: "乙和我是同一类人" (B === C)?
  // Wait: A: "乙或丙是无赖" (!B || !C), B: "丙是骑士" (C), C: "我们三人全是无赖" (!A && !B && !C):
  // Let's trace: C=N always. B says C -> B=N. A says !N||!N = T -> A=K! Unique [true, false, false]!
  // Let's make it slightly trickier for Tier 2:
  // A: "乙和丙不是同一类人" (B !== C), B: "甲是无赖" (!A), C: "乙说的是假话" (!B).
  // Trace: C says !B => C !== B => A's statement (B !== C) is ALWAYS TRUE => A=K => B=!A=N => C=!B=K!
  // Check (K, N, K): A=(N!==K)=T==K; B=(!K)=F==N; C=(!N)=T==K! Unique [true, false, true]!
  PUZZLES[9] = {
    id: 'kk-10', tier: '3p', title: '一锤定音的链条',
    speakers: [
      { name: '甲', avatar: '🧙', quote: '乙和丙不是同一类人。', evalFn: function (a) { return a[1] !== a[2]; } },
      { name: '乙', avatar: '🧝', quote: '甲是无赖。', evalFn: function (a) { return !a[0]; } },
      { name: '丙', avatar: '🧔', quote: '乙在说假话。', evalFn: function (a) { return !a[1]; } }
    ],
    solution: [true, false, true],
    firstSuspect: 2,
    firstGuessHint: '看看丙说的话！丙说“乙在说假话”，这意味着乙和丙一定是一真一假——那甲说的话岂不是……',
    proofChain: '① 丙说“乙在说假话” ⇒ 乙、丙身份必定相反（不是同类人）。<br>② 这直接证明了甲说的话（乙和丙不是同类人）<b>必为真</b> ⇒ <b>甲 = 骑士</b>！<br>③ 乙说“甲是无赖”为假 ⇒ <b>乙 = 无赖</b> ⇒ <b>丙 = 骑士</b>。'
  };

  function findValidAssignments(puzzle) {
    const n = puzzle.speakers.length;
    const total = 1 << n;
    const valid = [];
    for (let mask = 0; mask < total; mask++) {
      const assign = [];
      for (let i = 0; i < n; i++) assign.push(!!(mask & (1 << i)));
      const ok = puzzle.speakers.every(function (sp, idx) {
        return sp.evalFn(assign) === assign[idx];
      });
      if (ok) valid.push(assign);
    }
    return valid;
  }

  const TUTORIAL = {
    pages: [
      {
        tag: '岛屿铁律',
        title: '骑士永真，无赖永假',
        bodyHtml:
          '<p>欢迎来到真假话岛！岛上只有两种居民：</p>' +
          '<p><span class="tut-badge green">🛡️ 骑士</span>：说的每一句话都<b>100% 为真</b>。<br>' +
          '<span class="tut-badge rose">🎭 无赖</span>：说的每一句话都<b>100% 为假</b>。</p>',
        diagramHtml:
          '<div class="tut-flow"><span>如果某人身份 = 骑士</span><span>⇔</span><span>他的话语逻辑值 = 真</span></div>' +
          '<div class="tut-flow"><span>如果某人身份 = 无赖</span><span>⇔</span><span>他的话语逻辑值 = 假</span></div>',
        note: '注意：无赖说“A 并且 B”为假时，意思是“A和B不都成立”（可能一个真一个假，或两个都假），而不是两个全假！'
      },
      {
        tag: '经典秒杀',
        title: '为什么没人能说“我是无赖”？',
        bodyHtml:
          '<p>• 如果他是骑士，说“我是无赖”就是撒谎 —— <b>矛盾！</b><br>' +
          '• 如果他是无赖，说“我是无赖”就是真话 —— <b>也矛盾！</b></p>' +
          '<p>同理，任何人说“我们全都是无赖”时，他自己绝不可能是骑士，所以这种人可以直接断定为无赖！</p>',
        diagramHtml:
          '<div class="tut-flow"><span class="tut-badge rose">“我是无赖” ⇒ 自相矛盾</span><span>·</span><span class="tut-badge amber">“我们全都是无赖” ⇒ 说话者必为无赖</span></div>',
        note: '先寻找“能直接否定自己”或“前后两个人互指相反”的句子作为突破口。'
      },
      {
        tag: '核心四步法',
        title: '反证法 + 复合命题取反',
        bodyHtml:
          '<p>遇到拿不准的人，按下面四步走：</p>' +
          '<p>1. 选一个被大家提到最多的人，<b>假设他是骑士</b>；<br>' +
          '2. 顺着他的话往下推其他人的身份；<br>' +
          '3. 一旦推出有人“身份与说话真假相反”，假设立即推翻，改判他为无赖！</p>',
        diagramHtml:
          '<div class="tut-flow"><span>「A 且 B」的否定 = 至少一个假</span><span>·</span><span>「A 或 B」的否定 = 两个都假</span></div>',
        note: '特别注意：“如果 P，那么 Q”只有在【P 真且 Q 假】时才为假；只要 P 是假的，整句“如果…那么…”都算真话！'
      },
      {
        tag: '特色工具',
        title: '用好「🔬 假设检验沙盒」',
        bodyHtml:
          '<p>不用全靠脑子硬撑！你在卡片上点选任何一套假设身份后，点击 <b>「🔬 检验当前假设」</b>，系统会实时把每句话的真假和是否矛盾直接标在气泡下面！</p>',
        diagramHtml:
          '<div class="tut-flow"><span class="tut-badge green">话语为真 ✓ (自洽)</span><span>vs</span><span class="tut-badge rose">⚡ 与身份矛盾！</span></div>',
        note: '所有关卡均经穷举检验，存在且仅存在唯一一组自洽答案。'
      }
    ],
    quickTips: [
      { title: '1. 互指相反 = 一真一假', desc: '当乙说“甲是无赖”时，甲和乙必定是一个骑士、一个无赖，直接把总人数范围锁死。' },
      { title: '2. 牢记“如果P则Q”的假值唯一情形', desc: '只有当“甲确实是骑士”而“乙却是无赖”时，“如果甲是骑士则乙是骑士”才为假；若甲是无赖，这句话永远为真！' },
      { title: '3. 大胆用沙盒试假设', desc: '随便先给某人选一个身份并补全推论，点“检验当前假设”就能立刻看到哪里出了矛盾。' }
    ]
  };

  LogicLab.registerGame({
    id: 'knights-knaves',
    name: '骑士与无赖',
    subtitle: '真假话岛屿反证推理，找出唯一的真言者与撒谎者',
    icon: '⚖️',
    category: 'logic',
    skillTag: '反证法与真值分析',
    accent: '#14b8a6',
    tutorial: TUTORIAL,
    mount: function (container, api) {
      let tier = '2p';
      let levelIdx = 0;
      let choices = []; // null | true (knight) | false (knave)
      let showSandbox = false;
      let highlightSpeaker = -1;
      let won = false;

      function tierList() {
        return PUZZLES.filter(function (p) { return p.tier === tier; });
      }
      function currentPuzzle() {
        const list = tierList();
        return list[levelIdx] || list[0];
      }

      function loadLevel(newTier, newIdx) {
        if (newTier) tier = newTier;
        const list = tierList();
        levelIdx = typeof newIdx === 'number' ? Math.max(0, Math.min(list.length - 1, newIdx)) : 0;
        const p = currentPuzzle();
        choices = new Array(p.speakers.length).fill(null);
        showSandbox = false;
        highlightSpeaker = -1;
        won = false;
        api.clearHint();
        api.setHeaderMeta(`${p.speakers.length}人推理 · ${p.title}`);
        render();
      }

      function submitAnswer() {
        if (won) return;
        const p = currentPuzzle();
        if (choices.some(function (c) { return c === null; })) {
          api.toast('请先为每一位居民选定身份');
          return;
        }
        const allValid = p.speakers.every(function (sp, idx) {
          return sp.evalFn(choices) === choices[idx];
        });
        if (!allValid) {
          showSandbox = true;
          api.audio.play('error');
          render();
          api.toast('有居民的说话真假与所选身份矛盾，请看红色提示！');
          return;
        }
        won = true;
        const list = tierList();
        api.recordWin({
          levelKey: p.id,
          title: `真相大白：${p.title}`,
          statsText: `${p.speakers.length}人命题推理 · 完美自洽`,
          summary: p.proofChain.replace(/<[^>]+>/g, ' '),
          onNext: levelIdx < list.length - 1 ? function () { loadLevel(tier, levelIdx + 1); } : null,
          onReplay: function () { loadLevel(tier, levelIdx); }
        });
      }

      function render() {
        const p = currentPuzzle();
        const list = tierList();
        const allAssigned = choices.every(function (c) { return c !== null; });

        const tierSeg = ['2p', '3p', '4p']
          .map(function (t) {
            const label = t === '2p' ? '入门 2人' : t === '3p' ? '进阶 3人' : '挑战 3~4人';
            return `<button type="button" class="g-seg-btn ${tier === t ? 'active' : ''}" data-kk-tier="${t}">${label}</button>`;
          })
          .join('');

        const lvlPills = list
          .map(function (item, idx) {
            const done = api.isLevelCompleted(item.id);
            return `<button type="button" class="lvl-pill ${idx === levelIdx ? 'active' : ''} ${done ? 'done' : ''}" data-kk-lvl="${idx}">${idx + 1}. ${item.title}</button>`;
          })
          .join('');

        const cardsHtml = p.speakers
          .map(function (sp, idx) {
            const c = choices[idx];
            let evalHtml = '';
            if (showSandbox && allAssigned) {
              const stmtTrue = sp.evalFn(choices);
              const consistent = stmtTrue === c;
              evalHtml = `<div class="kk-eval-tag ${consistent ? 'ok' : 'contra'}">
                假设下该句为「${stmtTrue ? '真话' : '假话'}」${consistent ? ' · ✓ 与身份一致' : ' · ⚡ 与所选身份矛盾！'}
              </div>`;
            }
            const hlCls = highlightSpeaker === idx ? 'hint-clue' : '';
            return `
              <div class="kk-card ${hlCls}">
                <div class="kk-head">
                  <div class="kk-speaker"><span>${sp.avatar}</span><span>${sp.name}</span></div>
                  <span style="font-size:11.5px;color:var(--text-muted)">${c === true ? '🛡️ 骑士' : c === false ? '🎭 无赖' : '❓ 待定'}</span>
                </div>
                <div class="kk-quote">“${sp.quote}”</div>
                ${evalHtml}
                <div class="kk-role-btns">
                  <button type="button" class="kk-role-btn ${c === true ? 'active-knight' : ''}" data-sp="${idx}" data-role="1">🛡️ 骑士(真)</button>
                  <button type="button" class="kk-role-btn ${c === false ? 'active-knave' : ''}" data-sp="${idx}" data-role="0">🎭 无赖(假)</button>
                  <button type="button" class="kk-role-btn ${c === null ? 'active-unknown' : ''}" data-sp="${idx}" data-role="-1">❓ 未定</button>
                </div>
              </div>
            `;
          })
          .join('');

        container.innerHTML = `
          <div class="g-bar">
            <div class="g-seg">${tierSeg}</div>
            <button type="button" class="btn-secondary btn-sm" id="kk-reset">↻ 重置</button>
          </div>
          <div class="g-level-pills">${lvlPills}</div>
          <div class="g-panel" style="font-size:12px;color:var(--text-muted);padding:9px 12px;">
            ⚖️ <b>规则提醒</b>：骑士 🛡️ 永说真话，无赖 🎭 永说假话。请推断每位居民的真实身份！
          </div>
          ${cardsHtml}
          <div class="g-btn-row">
            <button type="button" class="btn-secondary" id="kk-sandbox">🔬 检验当前假设</button>
            <button type="button" class="btn-primary" id="kk-submit">提交结论 ✓</button>
          </div>
        `;

        container.querySelectorAll('[data-kk-tier]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            api.audio.play('tap');
            loadLevel(btn.dataset.kkTier, 0);
          });
        });
        container.querySelectorAll('[data-kk-lvl]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            api.audio.play('tap');
            loadLevel(tier, Number(btn.dataset.kkLvl));
          });
        });
        container.querySelector('#kk-reset').addEventListener('click', function () {
          api.audio.play('tap');
          loadLevel(tier, levelIdx);
        });
        container.querySelectorAll('[data-sp]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            if (won) return;
            const idx = Number(btn.dataset.sp);
            const r = Number(btn.dataset.role);
            choices[idx] = r === -1 ? null : r === 1;
            highlightSpeaker = -1;
            api.clearHint();
            api.audio.play('tap');
            render();
          });
        });
        container.querySelector('#kk-sandbox').addEventListener('click', function () {
          if (!allAssigned) {
            api.toast('请先为所有居民选定一个假设身份（骑士或无赖）再检验');
            return;
          }
          showSandbox = true;
          api.audio.play('mark');
          render();
        });
        container.querySelector('#kk-submit').addEventListener('click', submitAnswer);
      }

      loadLevel('2p', 0);

      return {
        getHint: function (level) {
          const p = currentPuzzle();
          if (level === 1) {
            highlightSpeaker = p.firstSuspect || 0;
            render();
            return {
              level: 1,
              technique: '反证切入点',
              title: `先聚焦「${p.speakers[highlightSpeaker].name}」的发言`,
              body: p.firstGuessHint
            };
          }
          highlightSpeaker = p.firstSuspect || 0;
          // Find first unconfirmed or wrong speaker to offer apply
          let targetIdx = choices.findIndex(function (c, i) { return c !== p.solution[i]; });
          if (targetIdx === -1) targetIdx = 0;
          const roleText = p.solution[targetIdx] ? '🛡️ 骑士' : '🎭 无赖';
          render();
          return {
            level: 2,
            technique: '完整反证推演',
            title: `完整推导链（确定 ${p.speakers[targetIdx].name} = ${roleText}）`,
            body: p.proofChain,
            applyLabel: `标出 ${p.speakers[targetIdx].name} = ${roleText}`,
            apply: function () {
              choices[targetIdx] = p.solution[targetIdx];
              highlightSpeaker = -1;
              api.audio.play('mark');
              render();
            }
          };
        },
        clearHintHighlight: function () {
          highlightSpeaker = -1;
          render();
        },
        unmount: function () {}
      };
    },
    _testHelpers: {
      PUZZLES: PUZZLES,
      findValidAssignments: findValidAssignments
    }
  });
})(window);
