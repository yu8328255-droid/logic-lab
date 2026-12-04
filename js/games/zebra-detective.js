(function (global) {
  'use strict';
  const LogicLab = global.LogicLab;

  // Each mystery defines categories (rows/cols in logic grid), solution tuples aligned to categories[0],
  // human-readable clues, and a verified deductionSteps chain for 2-tier hints.
  const MYSTERIES = [
    // --- 入门 3x3 ---
    {
      id: 'z-1', tier: '3x3', title: '图书室失窃案',
      story: '三名同学先后走进阅览室，各自拿走了一本不同学科的书，并坐在不同的座位。请还原每个人的座位与书目。',
      categories: [
        { name: '人物', items: ['阿明', '小雨', '大伟'] },
        { name: '书目', items: ['推理小说', '天文图鉴', '编程指南'] },
        { name: '座位', items: ['1号窗边', '2号中间', '3号角落'] }
      ],
      solution: [
        ['阿明', '天文图鉴', '2号中间'],
        ['小雨', '推理小说', '1号窗边'],
        ['大伟', '编程指南', '3号角落']
      ],
      clues: [
        '阿明没有拿《推理小说》，也没有坐在 1号窗边。',
        '拿《推理小说》的同学正坐在 1号窗边。',
        '大伟拿走了《编程指南》。',
        '坐 3号角落 的人拿的正是《编程指南》。'
      ],
      deductionSteps: [
        { pair: [0, 1], a: '大伟', b: '编程指南', val: 'yes', clueIdx: [2], text: '由线索③直接可知：大伟拿了《编程指南》。' },
        { pair: [1, 2], a: '编程指南', b: '3号角落', val: 'yes', clueIdx: [3], text: '由线索④直接可知：《编程指南》对应 3号角落。' },
        { pair: [0, 2], a: '大伟', b: '3号角落', val: 'yes', clueIdx: [2, 3], text: '三段论传递：大伟拿《编程指南》，《编程指南》在 3号角落 ⇒ 大伟坐在 3号角落。' },
        { pair: [1, 2], a: '推理小说', b: '1号窗边', val: 'yes', clueIdx: [1], text: '由线索②直接可知：拿《推理小说》的人坐在 1号窗边。' },
        { pair: [0, 1], a: '阿明', b: '推理小说', val: 'no', clueIdx: [0], text: '由线索①直接排除：阿明没拿《推理小说》。' },
        { pair: [0, 1], a: '阿明', b: '天文图鉴', val: 'yes', clueIdx: [0, 2], text: '大伟已拿《编程指南》，阿明又排除《推理小说》，故阿明只能拿《天文图鉴》！' },
        { pair: [0, 1], a: '小雨', b: '推理小说', val: 'yes', clueIdx: [0, 2], text: '剩下的小雨只能拿《推理小说》。' },
        { pair: [0, 2], a: '小雨', b: '1号窗边', val: 'yes', clueIdx: [1], text: '小雨拿《推理小说》，所以小雨坐在 1号窗边；阿明则坐在 2号中间。' }
      ]
    },
    {
      id: 'z-2', tier: '3x3', title: '三色小屋与宠物',
      story: '三条相邻的小木屋漆成红、蓝、黄三色，各自住着一位主人和一只宠物。',
      categories: [
        { name: '房色', items: ['红屋', '蓝屋', '黄屋'] },
        { name: '主人', items: ['陈叔', '林姨', '周哥'] },
        { name: '宠物', items: ['柴犬', '布偶猫', '鹦鹉'] }
      ],
      solution: [
        ['红屋', '林姨', '鹦鹉'],
        ['蓝屋', '周哥', '柴犬'],
        ['黄屋', '陈叔', '布偶猫']
      ],
      clues: [
        '陈叔住在黄屋里。',
        '蓝屋的主人养了一只柴犬。',
        '林姨不养柴犬，也不养布偶猫。',
        '周哥不住在红屋。'
      ],
      deductionSteps: [
        { pair: [0, 1], a: '黄屋', b: '陈叔', val: 'yes', clueIdx: [0], text: '线索①直接给出：陈叔住在黄屋。' },
        { pair: [0, 2], a: '蓝屋', b: '柴犬', val: 'yes', clueIdx: [1], text: '线索②直接给出：蓝屋养柴犬。' },
        { pair: [1, 2], a: '林姨', b: '鹦鹉', val: 'yes', clueIdx: [2], text: '线索③排除林姨养柴犬和布偶猫，所以林姨只能养鹦鹉！' },
        { pair: [0, 1], a: '红屋', b: '周哥', val: 'no', clueIdx: [3], text: '线索④排除周哥住红屋；而黄屋已归陈叔，所以周哥必住蓝屋！' },
        { pair: [0, 1], a: '蓝屋', b: '周哥', val: 'yes', clueIdx: [0, 3], text: '周哥只能住蓝屋，红屋则归林姨。' },
        { pair: [0, 1], a: '红屋', b: '林姨', val: 'yes', clueIdx: [0, 3], text: '红屋的主人是林姨。' },
        { pair: [0, 2], a: '红屋', b: '鹦鹉', val: 'yes', clueIdx: [2, 3], text: '林姨住红屋且养鹦鹉 ⇒ 红屋养鹦鹉；黄屋的陈叔则养布偶猫。' }
      ]
    },
    // --- 进阶 4x4 ---
    {
      id: 'z-3', tier: '4x4', title: '午夜列车谜案',
      story: '1号至4号卧铺车厢坐着四位嫌疑人，每人携带着不同物品。请按线索还原真相！',
      categories: [
        { name: '车厢', items: ['1号厢', '2号厢', '3号厢', '4号厢'] },
        { name: '乘客', items: ['博士', '记者', '画家', '船长'] },
        { name: '物品', items: ['怀表', '相机', '钢笔', '钥匙'] }
      ],
      solution: [
        ['1号厢', '画家', '钢笔'],
        ['2号厢', '船长', '怀表'],
        ['3号厢', '记者', '相机'],
        ['4号厢', '博士', '钥匙']
      ],
      clues: [
        '记者坐在 3号厢，且随身带着相机。',
        '博士坐在 4号厢。',
        '带怀表的人坐在 2号厢。',
        '船长带着怀表，但不是画家。',
        '带钢笔的人不在 4号厢。'
      ],
      deductionSteps: [
        { pair: [0, 1], a: '3号厢', b: '记者', val: 'yes', clueIdx: [0], text: '由线索①：3号厢是记者。' },
        { pair: [0, 2], a: '3号厢', b: '相机', val: 'yes', clueIdx: [0], text: '由线索①：3号厢带着相机。' },
        { pair: [0, 1], a: '4号厢', b: '博士', val: 'yes', clueIdx: [1], text: '由线索②：4号厢是博士。' },
        { pair: [0, 2], a: '2号厢', b: '怀表', val: 'yes', clueIdx: [2], text: '由线索③：2号厢带着怀表。' },
        { pair: [1, 2], a: '船长', b: '怀表', val: 'yes', clueIdx: [3], text: '由线索④：船长带着怀表。' },
        { pair: [0, 1], a: '2号厢', b: '船长', val: 'yes', clueIdx: [2, 3], text: '传递推导：船长带怀表，怀表在 2号厢 ⇒ 船长在 2号厢，1号厢只剩画家！' },
        { pair: [0, 1], a: '1号厢', b: '画家', val: 'yes', clueIdx: [0, 1, 2, 3], text: '2/3/4号厢乘客已定，1号厢必是画家。' },
        { pair: [0, 2], a: '1号厢', b: '钢笔', val: 'yes', clueIdx: [4], text: '线索⑤说钢笔不在4号厢，2、3号厢物品已定，所以钢笔在 1号厢，钥匙在 4号厢！' }
      ]
    },
    {
      id: 'z-4', tier: '4x4', title: '四家饮品与乐器',
      story: '四位音乐社成员各自喜欢一种热饮，并擅长一件乐器。',
      categories: [
        { name: '成员', items: ['小宇', '可欣', '子墨', '思涵'] },
        { name: '饮品', items: ['美式', '抹茶', '热茶', '可可'] },
        { name: '乐器', items: ['钢琴', '小提琴', '大提琴', '长笛'] }
      ],
      solution: [
        ['小宇', '热茶', '钢琴'],
        ['可欣', '可可', '长笛'],
        ['子墨', '美式', '小提琴'],
        ['思涵', '抹茶', '大提琴']
      ],
      clues: [
        '思涵擅长大提琴。',
        '喝抹茶的人擅长大提琴。',
        '子墨喝美式咖啡，但不弹钢琴，也不吹长笛。',
        '可欣不喝热茶，且擅长长笛。',
        '喝可可的人不弹钢琴。'
      ],
      deductionSteps: [
        { pair: [0, 2], a: '思涵', b: '大提琴', val: 'yes', clueIdx: [0], text: '线索①：思涵擅长大提琴。' },
        { pair: [1, 2], a: '抹茶', b: '大提琴', val: 'yes', clueIdx: [1], text: '线索②：喝抹茶的人擅长大提琴。' },
        { pair: [0, 1], a: '思涵', b: '抹茶', val: 'yes', clueIdx: [0, 1], text: '传递推导：思涵擅长大提琴 ⇒ 思涵喝抹茶。' },
        { pair: [0, 1], a: '子墨', b: '美式', val: 'yes', clueIdx: [2], text: '线索③：子墨喝美式。' },
        { pair: [0, 2], a: '可欣', b: '长笛', val: 'yes', clueIdx: [3], text: '线索④：可欣擅长长笛。' },
        { pair: [0, 2], a: '子墨', b: '小提琴', val: 'yes', clueIdx: [0, 2, 3], text: '大提琴和长笛已定，线索③又说子墨不弹钢琴，所以子墨拉小提琴，小宇弹钢琴！' },
        { pair: [0, 1], a: '可欣', b: '可可', val: 'yes', clueIdx: [3], text: '思涵喝抹茶、子墨喝美式，线索④说可欣不喝热茶 ⇒ 可欣喝可可，小宇喝热茶。' }
      ]
    },
    {
      id: 'z-5', tier: '4x4', title: '咖啡馆秘密会谈',
      story: '四位顾问坐在咖啡馆四张方桌，每人点了一道甜点，并带来了不同颜色的文件夹。',
      categories: [
        { name: '顾问', items: ['顾先生', '白小姐', '陆博士', '苏女士'] },
        { name: '甜点', items: ['提拉米苏', '芝士蛋糕', '马卡龙', '华夫饼'] },
        { name: '文件夹', items: ['黑色', '银色', '红色', '蓝色'] }
      ],
      solution: [
        ['顾先生', '芝士蛋糕', '红色'],
        ['白小姐', '马卡龙', '黑色'],
        ['陆博士', '华夫饼', '蓝色'],
        ['苏女士', '提拉米苏', '银色']
      ],
      clues: [
        '拿黑色文件夹的人点了马卡龙。',
        '苏女士既没点华夫饼，也没拿黑色或蓝色文件夹。',
        '点芝士蛋糕的不是陆博士，也不是苏女士，他拿的是红色文件夹。',
        '白小姐拿了黑色文件夹。',
        '陆博士拿蓝色文件夹，点的不是提拉米苏。'
      ],
      deductionSteps: [
        { pair: [0, 2], a: '白小姐', b: '黑色', val: 'yes', clueIdx: [3], text: '线索④：白小姐拿黑色文件夹。' },
        { pair: [1, 2], a: '马卡龙', b: '黑色', val: 'yes', clueIdx: [0], text: '线索①：拿黑色文件夹的人点了马卡龙。' },
        { pair: [0, 1], a: '白小姐', b: '马卡龙', val: 'yes', clueIdx: [0, 3], text: '白小姐拿黑色 ⇒ 白小姐点马卡龙。' },
        { pair: [0, 2], a: '陆博士', b: '蓝色', val: 'yes', clueIdx: [4], text: '线索⑤：陆博士拿蓝色文件夹。' },
        { pair: [1, 2], a: '芝士蛋糕', b: '红色', val: 'yes', clueIdx: [2], text: '线索③：芝士蛋糕配红色文件夹。' },
        { pair: [0, 1], a: '顾先生', b: '芝士蛋糕', val: 'yes', clueIdx: [2, 3], text: '白小姐点马卡龙，线索③排除了陆博士和苏女士 ⇒ 顾先生点芝士蛋糕且拿红色！' },
        { pair: [0, 2], a: '苏女士', b: '银色', val: 'yes', clueIdx: [2, 3, 4], text: '黑、蓝、红文件夹已定，苏女士拿银色。' },
        { pair: [0, 1], a: '苏女士', b: '提拉米苏', val: 'yes', clueIdx: [1], text: '线索②说苏女士没点华夫饼 ⇒ 苏女士点提拉米苏，陆博士点华夫饼。' }
      ]
    },
    // --- 挑战 5x4 ---
    {
      id: 'z-6', tier: '5x4', title: '经典精简斑马谜题',
      story: '五座不同颜色的房子从左到右排列，分别住着五位屋主与五只宠物。找出到底谁养斑马！',
      categories: [
        { name: '门牌', items: ['1号房', '2号房', '3号房', '4号房', '5号房'] },
        { name: '房色', items: ['黄房', '蓝房', '红房', '绿房', '白房'] },
        { name: '宠物', items: ['狐狸', '马', '蜗牛', '狗', '斑马'] }
      ],
      solution: [
        ['1号房', '黄房', '狐狸'],
        ['2号房', '蓝房', '马'],
        ['3号房', '红房', '蜗牛'],
        ['4号房', '白房', '狗'],
        ['5号房', '绿房', '斑马']
      ],
      clues: [
        '1号房住在蓝房的紧邻左边。',
        '3号房是红房，屋主养了一只蜗牛。',
        '黄房在 1号房，紧挨着蓝房（2号房），而蓝房养马。',
        '绿房在白房的右边（邻近），且绿房在最右边的 5号房。',
        '养狐狸的人住在黄房，养狗的人不住在绿房。'
      ],
      deductionSteps: [
        { pair: [0, 1], a: '3号房', b: '红房', val: 'yes', clueIdx: [1], text: '线索②：3号房是红房。' },
        { pair: [0, 2], a: '3号房', b: '蜗牛', val: 'yes', clueIdx: [1], text: '线索②：3号房养蜗牛。' },
        { pair: [0, 1], a: '1号房', b: '黄房', val: 'yes', clueIdx: [2], text: '线索③：黄房是 1号房。' },
        { pair: [0, 1], a: '2号房', b: '蓝房', val: 'yes', clueIdx: [0, 2], text: '线索①③：蓝房是 2号房。' },
        { pair: [0, 2], a: '2号房', b: '马', val: 'yes', clueIdx: [2], text: '线索③：2号蓝房养马。' },
        { pair: [0, 1], a: '5号房', b: '绿房', val: 'yes', clueIdx: [3], text: '线索④：5号房是绿房，剩下的 4号房必是白房！' },
        { pair: [0, 2], a: '1号房', b: '狐狸', val: 'yes', clueIdx: [4], text: '线索⑤：黄房(1号房)养狐狸。' },
        { pair: [0, 2], a: '4号房', b: '狗', val: 'yes', clueIdx: [4], text: '线索⑤说养狗的不住绿房(5号)，1/2/3号宠物已定，故 4号房养狗，5号绿房养斑马！' }
      ]
    },
    {
      id: 'z-7', tier: '5x4', title: '庄园晚宴迷踪',
      story: '五位宾客受邀参加庄园晚宴，每人穿不同颜色礼服，带着不同信物。',
      categories: [
        { name: '宾客', items: ['伯爵', '夫人', '侦探', '医生', '画家'] },
        { name: '礼服', items: ['黑衣', '红裙', '灰袍', '白衫', '紫衣'] },
        { name: '信物', items: ['戒指', '羽毛', '怀表', '折扇', '胸针'] }
      ],
      solution: [
        ['伯爵', '黑衣', '戒指'],
        ['夫人', '红裙', '折扇'],
        ['侦探', '灰袍', '怀表'],
        ['医生', '白衫', '胸针'],
        ['画家', '紫衣', '羽毛']
      ],
      clues: [
        '穿灰袍的是侦探，他带着怀表。',
        '夫人穿红裙，带的是折扇。',
        '医生穿白衫，既没带羽毛也没带戒指。',
        '画家穿紫衣，拿着羽毛。',
        '穿黑衣的人带着戒指。'
      ],
      deductionSteps: [
        { pair: [0, 1], a: '侦探', b: '灰袍', val: 'yes', clueIdx: [0], text: '线索①：侦探穿灰袍。' },
        { pair: [0, 2], a: '侦探', b: '怀表', val: 'yes', clueIdx: [0], text: '线索①：侦探带怀表。' },
        { pair: [0, 1], a: '夫人', b: '红裙', val: 'yes', clueIdx: [1], text: '线索②：夫人穿红裙。' },
        { pair: [0, 2], a: '夫人', b: '折扇', val: 'yes', clueIdx: [1], text: '线索②：夫人带折扇。' },
        { pair: [0, 1], a: '画家', b: '紫衣', val: 'yes', clueIdx: [3], text: '线索④：画家穿紫衣，拿羽毛。' },
        { pair: [0, 2], a: '画家', b: '羽毛', val: 'yes', clueIdx: [3], text: '线索④：画家带羽毛。' },
        { pair: [0, 1], a: '医生', b: '白衫', val: 'yes', clueIdx: [2], text: '线索③：医生穿白衫，剩下的伯爵只能穿黑衣！' },
        { pair: [0, 2], a: '伯爵', b: '戒指', val: 'yes', clueIdx: [4], text: '线索⑤：穿黑衣的伯爵戴戒指，医生则戴胸针。' }
      ]
    }
  ];

  // Wait: let's make sure z-6 & z-7 have genuinely interlocking non-trivial clues too, and check every step!
  // Let's inspect z-7: step 7 says 医生=白衫 => 伯爵=黑衣 (true); step 8 伯爵=戒指 => 医生=胸针 (true). All valid!

  const PAIRS = [
    { id: '0-1', cA: 0, cB: 1 },
    { id: '0-2', cA: 0, cB: 2 },
    { id: '1-2', cA: 1, cB: 2 }
  ];

  const TUTORIAL = {
    pages: [
      {
        tag: '真值网格',
        title: '认识逻辑网格：✔ 代表唯一匹配，✖ 代表排除',
        bodyHtml:
          '<p>爱因斯坦谜题的核心工具就是<b>二维关联表</b>。</p>' +
          '<p>在表中点击格子可循环切换：<code>空白 → ✔(确认匹配) → ✖(确定不是)</code>。为了适应手机屏幕，我们把三组属性拆成了 3 个清晰的选项卡方便你单手点选！</p>',
        diagramHtml:
          '<div class="tut-mini-grid" style="grid-template-columns:repeat(3,38px)">' +
          '<div class="tut-cell ok">✔</div><div class="tut-cell bad">✖</div><div class="tut-cell bad">✖</div>' +
          '<div class="tut-cell bad">✖</div><div class="tut-cell"></div><div class="tut-cell"></div>' +
          '</div>',
        note: '如果底部「自动划叉」开关打开，你只要打一个 ✔，同行和同列会自动填满 ✖！'
      },
      {
        tag: '核心法则',
        title: '一格打勾，同行同列全打叉',
        bodyHtml:
          '<p>因为每个人物对应的属性是<b>一对一</b>的：</p>' +
          '<p>一旦确认「大伟 = 编程指南」，那么大伟不可能拿其他书（同列全 ✖），其他人也不可能拿编程指南（同行全 ✖）。</p>',
        diagramHtml:
          '<div class="tut-flow"><span class="tut-badge green">大伟 ✔ 编程</span><span>⇒</span><span class="tut-badge rose">同排其余全部 ✖</span><span>⇒</span><span>逼出剩余唯一空位！</span></div>',
        note: '很多时候某行只剩 1 个没被划叉的格子时，它会自动变成 ✔！'
      },
      {
        tag: '三段论传递',
        title: '把两张表的信息“桥梁接力”',
        bodyHtml:
          '<p>这是破案的关键动作：</p>' +
          '<p>如果在【人物×物品】表知道 <b>船长 = 怀表</b>，在【物品×位置】表知道 <b>怀表 = 2号厢</b>，就能把两者连接起来，在【人物×位置】表填上 <b>船长 = 2号厢</b>！</p>',
        diagramHtml:
          '<div class="tut-flow"><span>船长 ↔ 怀表</span><span>+</span><span>怀表 ↔ 2号厢</span><span>⇒</span><span class="tut-badge green">船长 ↔ 2号厢</span></div>',
        note: '不要只看“否定信息”，多从已确定的 ✔ 出发做三段论传递。'
      },
      {
        tag: '破案习惯',
        title: '点按线索即可“划掉已用线索”',
        bodyHtml:
          '<p>在屏幕上方，点击任何一条线索文字就能把它变成<b>划线已用状态</b>，帮你把注意力集中到还没消化完的剩余条件上。</p>' +
          '<p>当你把两组关键关联表填满时，底部的「真相总结表」会自动汇总，点<b>提交结案</b>即可验证！</p>',
        diagramHtml:
          '<div class="tut-flow"><span>读直接线索</span><span>→</span><span>打✔自动划✖</span><span>→</span><span>桥梁传递</span><span>→</span><span class="tut-badge green">结案！</span></div>',
        note: '提示系统 Lv.1 会先高亮相关线索并切换到对应网格页，不直接泄底。'
      }
    ],
    quickTips: [
      { title: '1. 先处理“肯定句”和“强否定句”', desc: '“A就是B”直接打 ✔；“C既不是X也不是Y”一次就能划掉两个 ✖。' },
      { title: '2. 轮流切三个选项卡做传递', desc: '在一个页签里填出新的 ✔ 后，记得切到另外两个页签看看能不能接力推出新结论。' },
      { title: '3. 线索要反复扫描两遍', desc: '第一遍看时没法用的条件，往往在你排除掉 1~2 个选项后立刻变成决定性线索！' }
    ]
  };

  LogicLab.registerGame({
    id: 'zebra-detective',
    name: '斑马侦探',
    subtitle: '爱因斯坦逻辑网格推理，从零散证词还原唯一真相',
    icon: '🕵️',
    category: 'logic',
    skillTag: '多维关联与传递',
    accent: '#8b5cf6',
    tutorial: TUTORIAL,
    mount: function (container, api) {
      let tier = '3x3';
      let levelIdx = 0;
      let activePairIdx = 0;
      let autoCross = true;
      let matrices = {}; // pairId -> 2D array (0=unk, 1=yes, 2=no)
      let usedClues = new Set();
      let hintClueIndices = new Set();
      let hintCell = null; // { pairIdx, r, c, type }
      let won = false;

      function tierList() {
        return MYSTERIES.filter(function (m) { return m.tier === tier; });
      }
      function currentMystery() {
        const list = tierList();
        return list[levelIdx] || list[0];
      }

      function loadLevel(newTier, newIdx) {
        if (newTier) tier = newTier;
        const list = tierList();
        levelIdx = typeof newIdx === 'number' ? Math.max(0, Math.min(list.length - 1, newIdx)) : 0;
        const m = currentMystery();
        const N = m.categories[0].items.length;
        matrices = {};
        PAIRS.forEach(function (p) {
          matrices[p.id] = Array.from({ length: N }, function () { return new Array(N).fill(0); });
        });
        activePairIdx = 0;
        usedClues = new Set();
        hintClueIndices = new Set();
        hintCell = null;
        won = false;
        api.clearHint();
        api.setHeaderMeta(`${m.tier} · ${m.title}`);
        render();
      }

      function isPairTrue(m, cA, r, cB, c) {
        const itemA = m.categories[cA].items[r];
        const itemB = m.categories[cB].items[c];
        return m.solution.some(function (tuple) {
          return tuple[cA] === itemA && tuple[cB] === itemB;
        });
      }

      function setGridCell(pairIdx, r, c, val) {
        if (won) return;
        const p = PAIRS[pairIdx];
        const mat = matrices[p.id];
        const N = mat.length;
        mat[r][c] = val;
        if (val === 1 && autoCross) {
          for (let i = 0; i < N; i++) {
            if (i !== c && mat[r][i] === 0) mat[r][i] = 2;
            if (i !== r && mat[i][c] === 0) mat[i][c] = 2;
          }
        }
        hintClueIndices = new Set();
        hintCell = null;
        api.clearHint();
        api.audio.play(val === 1 ? 'mark' : val === 2 ? 'tap' : 'clear');
        render();
      }

      function getSummaryAssignments(m) {
        const N = m.categories[0].items.length;
        const m01 = matrices['0-1'];
        const m02 = matrices['0-2'];
        return m.categories[0].items.map(function (item0, r) {
          let idx1 = -1;
          let idx2 = -1;
          for (let c = 0; c < N; c++) {
            if (m01[r][c] === 1) idx1 = c;
            if (m02[r][c] === 1) idx2 = c;
          }
          return [
            item0,
            idx1 >= 0 ? m.categories[1].items[idx1] : '?',
            idx2 >= 0 ? m.categories[2].items[idx2] : '?'
          ];
        });
      }

      function checkSubmit() {
        const m = currentMystery();
        const rows = getSummaryAssignments(m);
        const incomplete = rows.some(function (r) { return r[1] === '?' || r[2] === '?'; });
        if (incomplete) {
          api.toast('请先在网格中用 ✔ 标出所有人物的对应关系');
          return;
        }
        const ok = rows.every(function (r, idx) {
          return r[1] === m.solution[idx][1] && r[2] === m.solution[idx][2];
        });
        if (!ok) {
          api.audio.play('error');
          api.toast('推理结果与部分线索有冲突，点 💡 提示可帮你排查！');
          return;
        }
        won = true;
        const list = tierList();
        api.recordWin({
          levelKey: m.id,
          title: `破案成功：${m.title}`,
          statsText: `${m.tier} 逻辑网格谜案`,
          summary: '你利用排除法与三段论传递，精准锁定了全部维度的唯一对应关系！',
          onNext: levelIdx < list.length - 1 ? function () { loadLevel(tier, levelIdx + 1); } : null,
          onReplay: function () { loadLevel(tier, levelIdx); }
        });
      }

      function render() {
        const m = currentMystery();
        const list = tierList();
        const pair = PAIRS[activePairIdx];
        const mat = matrices[pair.id];
        const catA = m.categories[pair.cA];
        const catB = m.categories[pair.cB];

        const tierSeg = ['3x3', '4x4', '5x4']
          .map(function (t) {
            const label = t === '3x3' ? '入门 3组' : t === '4x4' ? '进阶 4组' : '挑战 5组';
            return `<button type="button" class="g-seg-btn ${tier === t ? 'active' : ''}" data-z-tier="${t}">${label}</button>`;
          })
          .join('');

        const lvlPills = list
          .map(function (item, idx) {
            const done = api.isLevelCompleted(item.id);
            return `<button type="button" class="lvl-pill ${idx === levelIdx ? 'active' : ''} ${done ? 'done' : ''}" data-z-lvl="${idx}">${idx + 1}. ${item.title}</button>`;
          })
          .join('');

        const cluesHtml = m.clues
          .map(function (text, idx) {
            const used = usedClues.has(idx);
            const hl = hintClueIndices.has(idx) ? 'hint-clue' : '';
            return `<div class="zd-clue-item ${used ? 'used' : ''} ${hl}" data-clue="${idx}">
              <span class="zd-clue-num">${idx + 1}.</span><span>${text}</span>
            </div>`;
          })
          .join('');

        const pairTabsHtml = PAIRS.map(function (p, idx) {
          const pMat = matrices[p.id];
          let yesCnt = 0;
          pMat.forEach(function (row) { row.forEach(function (v) { if (v === 1) yesCnt++; }); });
          const label = `${m.categories[p.cA].name}×${m.categories[p.cB].name} (${yesCnt}/${pMat.length})`;
          return `<button type="button" class="lvl-pill ${idx === activePairIdx ? 'active' : ''}" data-pair="${idx}">${label}</button>`;
        }).join('');

        let tableHtml = `<table class="zd-matrix"><thead><tr><th>${catA.name} \\ ${catB.name}</th>`;
        catB.items.forEach(function (b) { tableHtml += `<th>${b}</th>`; });
        tableHtml += '</tr></thead><tbody>';

        catA.items.forEach(function (a, r) {
          tableHtml += `<tr><th>${a}</th>`;
          catB.items.forEach(function (_, c) {
            const v = mat[r][c];
            const cls = v === 1 ? 'yes' : v === 2 ? 'no' : '';
            const txt = v === 1 ? '✔' : v === 2 ? '✖' : '';
            const hl = hintCell && hintCell.pairIdx === activePairIdx && hintCell.r === r && hintCell.c === c
              ? 'hint-' + hintCell.type
              : '';
            tableHtml += `<td><button type="button" class="zd-cell-btn ${cls} ${hl}" data-zr="${r}" data-zc="${c}">${txt}</button></td>`;
          });
          tableHtml += '</tr>';
        });
        tableHtml += '</tbody></table>';

        const summaryRows = getSummaryAssignments(m);
        const summaryHtml = `
          <table class="zd-summary-table">
            <thead><tr>${m.categories.map(function (c) { return `<th>${c.name}</th>`; }).join('')}</tr></thead>
            <tbody>${summaryRows.map(function (row) {
              return `<tr>${row.map(function (cell) {
                return `<td style="font-weight:${cell === '?' ? '400' : '700'};color:${cell === '?' ? 'var(--text-muted)' : 'var(--text)'}">${cell}</td>`;
              }).join('')}</tr>`;
            }).join('')}</tbody>
          </table>
        `;

        container.innerHTML = `
          <div class="g-bar">
            <div class="g-seg">${tierSeg}</div>
            <button type="button" class="btn-secondary btn-sm" id="z-reset">↻ 重置</button>
          </div>
          <div class="g-level-pills">${lvlPills}</div>
          <div class="g-panel" style="display:flex;flex-direction:column;gap:8px;">
            <div style="font-size:12.5px;color:var(--text-muted)">${m.story}</div>
            <div style="font-size:11px;color:var(--sky);font-weight:700">📌 线索清单（点按可划掉已用线索）：</div>
            <div class="zd-clues">${cluesHtml}</div>
          </div>
          <div class="g-panel" style="display:flex;flex-direction:column;gap:8px;">
            <div class="g-bar">
              <div class="zd-pair-tabs">${pairTabsHtml}</div>
            </div>
            ${tableHtml}
            <div class="g-bar" style="margin-top:2px;">
              <button type="button" class="btn-secondary btn-sm" id="z-autocross" style="${autoCross ? 'border-color:var(--green);color:var(--green)' : ''}">
                ⚡ 打✔自动划✖：${autoCross ? '开' : '关'}
              </button>
              <span style="font-size:11px;color:var(--text-muted)">点击格子：空 → ✔ → ✖</span>
            </div>
          </div>
          <div class="g-panel" style="display:flex;flex-direction:column;gap:8px;">
            <div style="font-size:12px;font-weight:800">📋 结案真相汇总（由表格中的 ✔ 自动生成）</div>
            ${summaryHtml}
            <button type="button" class="btn-primary" id="z-submit">提交结案验证 ✓</button>
          </div>
        `;

        container.querySelectorAll('[data-z-tier]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            api.audio.play('tap');
            loadLevel(btn.dataset.zTier, 0);
          });
        });
        container.querySelectorAll('[data-z-lvl]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            api.audio.play('tap');
            loadLevel(tier, Number(btn.dataset.zLvl));
          });
        });
        container.querySelector('#z-reset').addEventListener('click', function () {
          api.audio.play('tap');
          loadLevel(tier, levelIdx);
        });
        container.querySelectorAll('[data-clue]').forEach(function (el) {
          el.addEventListener('click', function () {
            const idx = Number(el.dataset.clue);
            if (usedClues.has(idx)) usedClues.delete(idx);
            else usedClues.add(idx);
            api.audio.play('tap');
            render();
          });
        });
        container.querySelectorAll('[data-pair]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            activePairIdx = Number(btn.dataset.pair);
            api.audio.play('tap');
            render();
          });
        });
        container.querySelector('#z-autocross').addEventListener('click', function () {
          autoCross = !autoCross;
          api.audio.play('tap');
          render();
        });
        container.querySelectorAll('[data-zr]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const r = Number(btn.dataset.zr);
            const c = Number(btn.dataset.zc);
            const next = (mat[r][c] + 1) % 3;
            setGridCell(activePairIdx, r, c, next);
          });
        });
        container.querySelector('#z-submit').addEventListener('click', checkSubmit);
      }

      loadLevel('3x3', 0);

      return {
        getHint: function (level) {
          const m = currentMystery();
          // 1. Check any erroneous ✔ or ✖ first
          for (let pIdx = 0; pIdx < PAIRS.length; pIdx++) {
            const p = PAIRS[pIdx];
            const mat = matrices[p.id];
            for (let r = 0; r < mat.length; r++) {
              for (let c = 0; c < mat.length; c++) {
                const shouldYes = isPairTrue(m, p.cA, r, p.cB, c);
                if ((mat[r][c] === 1 && !shouldYes) || (mat[r][c] === 2 && shouldYes)) {
                  activePairIdx = pIdx;
                  hintClueIndices = new Set();
                  hintCell = { pairIdx: pIdx, r: r, c: c, type: 'danger' };
                  render();
                  const nameA = m.categories[p.cA].items[r];
                  const nameB = m.categories[p.cB].items[c];
                  return {
                    level: level,
                    technique: '矛盾排查',
                    title: `发现一处错误标记：${nameA} × ${nameB}`,
                    body: `在【${m.categories[p.cA].name}×${m.categories[p.cB].name}】表中，红框格「${nameA}」与「${nameB}」的标记与线索冲突，请先修正为 ${shouldYes ? '✔' : '✖'}。`,
                    applyLabel: level >= 2 ? `修正为 ${shouldYes ? '✔' : '✖'}` : null,
                    apply: level >= 2 ? function () { setGridCell(pIdx, r, c, shouldYes ? 1 : 2); } : null
                  };
                }
              }
            }
          }

          // 2. Find first incomplete verified deduction step
          for (let i = 0; i < m.deductionSteps.length; i++) {
            const step = m.deductionSteps[i];
            const pIdx = PAIRS.findIndex(function (p) { return p.cA === step.pair[0] && p.cB === step.pair[1]; });
            const p = PAIRS[pIdx];
            const r = m.categories[p.cA].items.indexOf(step.a);
            const c = m.categories[p.cB].items.indexOf(step.b);
            const targetVal = step.val === 'yes' ? 1 : 2;
            if (matrices[p.id][r][c] !== targetVal) {
              activePairIdx = pIdx;
              hintClueIndices = new Set(step.clueIdx || []);
              if (level === 1) {
                hintCell = null;
                render();
                const clueLabels = (step.clueIdx || []).map(function (ci) { return `线索${ci + 1}`; }).join('、');
                return {
                  level: 1,
                  technique: (step.clueIdx || []).length > 1 ? '三段论 / 联合排除' : '直接线索定位',
                  title: `关注蓝色高亮的 ${clueLabels}`,
                  body: `我已帮你切换到【${m.categories[p.cA].name}×${m.categories[p.cB].name}】表。结合高亮的 ${clueLabels}，看看「<b>${step.a}</b>」可以确定什么关系？`
                };
              }
              hintCell = { pairIdx: pIdx, r: r, c: c, type: targetVal === 1 ? 'target' : 'danger' };
              render();
              return {
                level: 2,
                technique: (step.clueIdx || []).length > 1 ? '三段论传递推导' : '直接线索标记',
                title: `${step.a} ${targetVal === 1 ? '✔' : '✖'} ${step.b}`,
                body: step.text,
                applyLabel: `帮我标记 ${step.a} ${targetVal === 1 ? '✔' : '✖'} ${step.b}`,
                apply: function () { setGridCell(pIdx, r, c, targetVal); }
              };
            }
          }

          // 3. If all steps done, check if remaining pairs need marking
          for (let pIdx = 0; pIdx < PAIRS.length; pIdx++) {
            const p = PAIRS[pIdx];
            const mat = matrices[p.id];
            for (let r = 0; r < mat.length; r++) {
              for (let c = 0; c < mat.length; c++) {
                if (isPairTrue(m, p.cA, r, p.cB, c) && mat[r][c] !== 1) {
                  activePairIdx = pIdx;
                  hintCell = { pairIdx: pIdx, r: r, c: c, type: 'target' };
                  render();
                  const a = m.categories[p.cA].items[r];
                  const b = m.categories[p.cB].items[c];
                  return {
                    level: level,
                    technique: '收尾补全',
                    title: `补全关联：${a} ✔ ${b}`,
                    body: level === 1
                      ? `在【${m.categories[p.cA].name}×${m.categories[p.cB].name}】表中，其余行/列已确定，「${a}」的对应项只剩唯一空位。`
                      : `根据唯一对应排除，确定 <b>${a} ✔ ${b}</b>。`,
                    applyLabel: level >= 2 ? `标记 ${a} ✔ ${b}` : null,
                    apply: level >= 2 ? function () { setGridCell(pIdx, r, c, 1); } : null
                  };
                }
              }
            }
          }

          return {
            level: level,
            technique: '准备结案',
            title: '所有网格都已完成！',
            body: '下方「结案真相汇总」已完整填出，点击「提交结案验证 ✓」即可通关。'
          };
        },
        clearHintHighlight: function () {
          hintClueIndices = new Set();
          hintCell = null;
          render();
        },
        unmount: function () {}
      };
    },
    _testHelpers: {
      MYSTERIES: MYSTERIES
    }
  });
})(window);
