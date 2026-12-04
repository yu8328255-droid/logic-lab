(function (global) {
  'use strict';
  const LogicLab = global.LogicLab;

  // 15 pixel-art puzzles (5x5, 8x8, 10x10)
  // State values: 0 = unknown, 1 = filled, 2 = cross(empty)
  const LEVELS = [
    // --- 5x5 (入门) ---
    {
      id: '5-1', tier: '5x5', name: '十字徽章',
      grid: [
        '..#..',
        '..#..',
        '#####',
        '..#..',
        '..#..'
      ]
    },
    {
      id: '5-2', tier: '5x5', name: '像素爱心',
      grid: [
        '.#.#.',
        '#####',
        '#####',
        '.###.',
        '..#..'
      ]
    },
    {
      id: '5-3', tier: '5x5', name: '时间沙漏',
      grid: [
        '#####',
        '.###.',
        '..#..',
        '.###.',
        '#####'
      ]
    },
    {
      id: '5-4', tier: '5x5', name: '向上箭头',
      grid: [
        '..#..',
        '.###.',
        '#####',
        '..#..',
        '..#..'
      ]
    },
    {
      id: '5-5', tier: '5x5', name: '尖顶小屋',
      grid: [
        '..#..',
        '.###.',
        '#####',
        '.#.#.',
        '.###.'
      ]
    },
    // --- 8x8 (进阶) ---
    {
      id: '8-1', tier: '8x8', name: '像素笑脸',
      grid: [
        '..####..',
        '.######.',
        '##.##.##',
        '########',
        '########',
        '##.##.##',
        '.#....#.',
        '..####..'
      ]
    },
    {
      id: '8-2', tier: '8x8', name: '皇冠宝座',
      grid: [
        '#......#',
        '##.##.##',
        '########',
        '########',
        '.######.',
        '.######.',
        '########',
        '........'
      ]
    },
    {
      id: '8-3', tier: '8x8', name: '海面帆船',
      grid: [
        '...#....',
        '...##...',
        '...###..',
        '...####.',
        '...#....',
        '########',
        '.######.',
        '..####..'
      ]
    },
    {
      id: '8-4', tier: '8x8', name: '暖心咖啡',
      grid: [
        '.#..#...',
        '..#..#..',
        '######..',
        '######.#',
        '######.#',
        '#######.',
        '.#####..',
        '########'
      ]
    },
    {
      id: '8-5', tier: '8x8', name: '八分音符',
      grid: [
        '...####.',
        '...#####',
        '...#...#',
        '...#...#',
        '.###.###',
        '####.###',
        '.##..##.',
        '........'
      ]
    },
    // --- 10x10 (挑战) ---
    {
      id: '10-1', tier: '10x10', name: '星际火箭',
      grid: [
        '....##....',
        '...####...',
        '...####...',
        '..######..',
        '..##..##..',
        '..######..',
        '##########',
        '##.####.##',
        '...####...',
        '..##..##..'
      ]
    },
    {
      id: '10-2', tier: '10x10', name: '璀璨钻石',
      grid: [
        '..######..',
        '.########.',
        '##########',
        '##########',
        '.########.',
        '..######..',
        '...####...',
        '....##....',
        '..........',
        '..######..'
      ]
    },
    {
      id: '10-3', tier: '10x10', name: '守护灯塔',
      grid: [
        '....##....',
        '...####...',
        '###.##.###',
        '...####...',
        '...####...',
        '..######..',
        '..######..',
        '.########.',
        '.########.',
        '##########'
      ]
    },
    {
      id: '10-4', tier: '10x10', name: '翩翩蝴蝶',
      grid: [
        '###....###',
        '####..####',
        '####..####',
        '.########.',
        '..######..',
        '..######..',
        '.########.',
        '####..####',
        '###....###',
        '..........'
      ]
    },
    {
      id: '10-5', tier: '10x10', name: '像素小猫',
      grid: [
        '.#......#.',
        '###....###',
        '##########',
        '##########',
        '##.####.##',
        '##########',
        '.###..###.',
        '..######..',
        '..######..',
        '.########.'
      ]
    }
  ];

  function computeClues(gridStrs) {
    const H = gridStrs.length;
    const W = gridStrs[0].length;
    const rowClues = [];
    const colClues = [];

    for (let r = 0; r < H; r++) {
      const clues = [];
      let run = 0;
      for (let c = 0; c < W; c++) {
        if (gridStrs[r][c] === '#') run++;
        else if (run > 0) { clues.push(run); run = 0; }
      }
      if (run > 0) clues.push(run);
      rowClues.push(clues.length ? clues : [0]);
    }

    for (let c = 0; c < W; c++) {
      const clues = [];
      let run = 0;
      for (let r = 0; r < H; r++) {
        if (gridStrs[r][c] === '#') run++;
        else if (run > 0) { clues.push(run); run = 0; }
      }
      if (run > 0) clues.push(run);
      colClues.push(clues.length ? clues : [0]);
    }

    return { rowClues: rowClues, colClues: colClues };
  }

  function extractRuns(line) {
    const runs = [];
    let run = 0;
    for (let i = 0; i < line.length; i++) {
      if (line[i] === 1) run++;
      else if (run > 0) { runs.push(run); run = 0; }
    }
    if (run > 0) runs.push(run);
    return runs.length ? runs : [0];
  }

  function arraysEqual(a, b) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }

  // Exact line solver: given current line (0=unk, 1=fill, 2=cross) and clues array,
  // returns { forcedFill: number[], forcedEmpty: number[], validCount: number }
  function deduceLine(line, clues) {
    const N = line.length;
    if (clues.length === 1 && clues[0] === 0) {
      for (let i = 0; i < N; i++) {
        if (line[i] === 1) return { forcedFill: [], forcedEmpty: [], validCount: 0 };
      }
      const emptyIdx = [];
      for (let i = 0; i < N; i++) if (line[i] === 0) emptyIdx.push(i);
      return { forcedFill: [], forcedEmpty: emptyIdx, validCount: 1 };
    }

    // Enumerate valid placements recursively (N <= 10, super fast!)
    const canFill = new Array(N).fill(false);
    const canEmpty = new Array(N).fill(false);
    let validCount = 0;
    const buf = new Array(N).fill(2);

    // Precompute suffix minimum lengths needed
    const suffixMin = new Array(clues.length + 1).fill(0);
    for (let k = clues.length - 1; k >= 0; k--) {
      suffixMin[k] = clues[k] + (k < clues.length - 1 ? 1 + suffixMin[k + 1] : 0);
    }

    function place(clueIdx, pos) {
      if (clueIdx === clues.length) {
        for (let i = pos; i < N; i++) {
          if (line[i] === 1) return;
          buf[i] = 2;
        }
        validCount++;
        for (let i = 0; i < N; i++) {
          if (buf[i] === 1) canFill[i] = true;
          else canEmpty[i] = true;
        }
        return;
      }

      const len = clues[clueIdx];
      const maxStart = N - suffixMin[clueIdx];
      for (let s = pos; s <= maxStart; s++) {
        // Check gap [pos..s-1] cannot have forced fill (1)
        let ok = true;
        for (let i = pos; i < s; i++) {
          if (line[i] === 1) { ok = false; break; }
          buf[i] = 2;
        }
        if (!ok) break; // Since line[i]===1 cannot be skipped, further s are also invalid!

        // Check block [s..s+len-1] cannot have forced cross (2)
        for (let i = s; i < s + len; i++) {
          if (line[i] === 2) { ok = false; break; }
          buf[i] = 1;
        }
        if (!ok) continue;

        // If not last clue, cell s+len must be empty (cannot be 1)
        if (clueIdx < clues.length - 1) {
          if (line[s + len] === 1) continue;
          buf[s + len] = 2;
          place(clueIdx + 1, s + len + 1);
        } else {
          place(clueIdx + 1, s + len);
        }
      }
    }

    place(0, 0);

    const forcedFill = [];
    const forcedEmpty = [];
    if (validCount > 0) {
      for (let i = 0; i < N; i++) {
        if (line[i] === 0) {
          if (canFill[i] && !canEmpty[i]) forcedFill.push(i);
          else if (!canFill[i] && canEmpty[i]) forcedEmpty.push(i);
        }
      }
    }
    return { forcedFill: forcedFill, forcedEmpty: forcedEmpty, validCount: validCount };
  }

  // Used by self-test to prove 100% unique solvability with zero guessing
  function solveUniquely(gridStrs) {
    const H = gridStrs.length;
    const W = gridStrs[0].length;
    const { rowClues, colClues } = computeClues(gridStrs);
    const board = Array.from({ length: H }, function () { return new Array(W).fill(0); });

    let progress = true;
    while (progress) {
      progress = false;
      for (let r = 0; r < H; r++) {
        const res = deduceLine(board[r], rowClues[r]);
        if (res.validCount === 0) return { solved: false, reason: 'contradiction row ' + r };
        res.forcedFill.forEach(function (c) { board[r][c] = 1; progress = true; });
        res.forcedEmpty.forEach(function (c) { board[r][c] = 2; progress = true; });
      }
      for (let c = 0; c < W; c++) {
        const col = board.map(function (row) { return row[c]; });
        const res = deduceLine(col, colClues[c]);
        if (res.validCount === 0) return { solved: false, reason: 'contradiction col ' + c };
        res.forcedFill.forEach(function (r) { board[r][c] = 1; progress = true; });
        res.forcedEmpty.forEach(function (r) { board[r][c] = 2; progress = true; });
      }
    }

    for (let r = 0; r < H; r++) {
      for (let c = 0; c < W; c++) {
        const expected = gridStrs[r][c] === '#' ? 1 : 2;
        if (board[r][c] !== expected) {
          return { solved: false, reason: `Cell (${r},${c}) unsolved or mismatch` };
        }
      }
    }
    return { solved: true };
  }

  function findNextHint(board, gridStrs, rowClues, colClues) {
    const H = board.length;
    const W = board[0].length;

    // 1. Check for player mistakes first
    const mistakes = [];
    for (let r = 0; r < H; r++) {
      for (let c = 0; c < W; c++) {
        const isBlack = gridStrs[r][c] === '#';
        if (board[r][c] === 1 && !isBlack) mistakes.push({ r: r, c: c, should: 2 });
        else if (board[r][c] === 2 && isBlack) mistakes.push({ r: r, c: c, should: 1 });
      }
    }
    if (mistakes.length) {
      const m = mistakes[0];
      return {
        kind: 'mistake',
        cell: m,
        technique: '纠错检查',
        clueCells: [],
        targetCells: [{ r: m.r, c: m.c, type: 'danger' }],
        lv1Title: '发现一处与线索冲突的标记',
        lv1Body: `第 ${m.r + 1} 行、第 ${m.c + 1} 列的当前标记（${board[m.r][m.c] === 1 ? '涂黑' : '标叉'}）会导致后续无解，请先核对第 ${m.r + 1} 行与第 ${m.c + 1} 列数字。`,
        lv2Title: `第 ${m.r + 1} 行第 ${m.c + 1} 列标记有误`,
        lv2Body: `该格实际上应为 <b>${m.should === 1 ? '涂黑 ⬛' : '留空/标叉 ✖'}</b>，目前误操作成了相反状态。`
      };
    }

    // 2. Scan rows & cols for forced deductions, preferring filled deductions first and simpler clues
    const candidates = [];
    for (let r = 0; r < H; r++) {
      const res = deduceLine(board[r], rowClues[r]);
      if (res.forcedFill.length || res.forcedEmpty.length) {
        candidates.push({
          axis: 'row', idx: r, clues: rowClues[r], len: W,
          forcedFill: res.forcedFill, forcedEmpty: res.forcedEmpty
        });
      }
    }
    for (let c = 0; c < W; c++) {
      const col = board.map(function (row) { return row[c]; });
      const res = deduceLine(col, colClues[c]);
      if (res.forcedFill.length || res.forcedEmpty.length) {
        candidates.push({
          axis: 'col', idx: c, clues: colClues[c], len: H,
          forcedFill: res.forcedFill, forcedEmpty: res.forcedEmpty
        });
      }
    }

    if (!candidates.length) return null;

    // Sort: prefer lines with forcedFill first, and shorter clue lists (simpler patterns)
    candidates.sort(function (a, b) {
      const af = a.forcedFill.length > 0 ? 0 : 1;
      const bf = b.forcedFill.length > 0 ? 0 : 1;
      if (af !== bf) return af - bf;
      return a.clues.length - b.clues.length;
    });

    const pick = candidates[0];
    const lineName = pick.axis === 'row' ? `第 ${pick.idx + 1} 行` : `第 ${pick.idx + 1} 列`;
    const clueStr = pick.clues.join(' ');
    const minSum = pick.clues[0] === 0 ? 0 : pick.clues.reduce(function (s, v) { return s + v; }, 0) + pick.clues.length - 1;

    let technique = '行/列交集推演';
    let explain = '';
    if (pick.clues.length === 1 && pick.clues[0] === 0) {
      technique = '零线索全空';
      explain = `${lineName}提示为 0，整行/列没有任何涂黑格，全部标叉 ✖ 即可。`;
    } else if (minSum === pick.len) {
      technique = '满格唯一排布';
      explain = `${lineName}线索为 [${clueStr}]，最小占用长度正好等于总长 ${pick.len} 格，所有黑块与间隔位置唯一确定！`;
    } else if (pick.forcedFill.length && pick.clues.length === 1 && pick.clues[0] * 2 > pick.len) {
      technique = '重叠法 (Overlap)';
      const overlap = pick.clues[0] * 2 - pick.len;
      explain = `${lineName}总长 ${pick.len} 格、提示为 ${pick.clues[0]}：分别从最左端和最右端贴边放置，中间必定重叠 ${overlap} 格（必须涂黑）！`;
    } else if (pick.forcedFill.length === 0 && pick.forcedEmpty.length > 0) {
      technique = '已完成封顶 / 不可达排除';
      explain = `结合${lineName}线索 [${clueStr}] 与当前已有标记，剩余部分空格已经不可能再放入黑块，可以安全标叉 ✖。`;
    } else {
      technique = '边界与标叉分段推演';
      explain = `在${lineName}（线索 [${clueStr}]）中，结合已有的黑格与标叉隔断，枚举所有合法放法后仍有部分格子 100% 确定。`;
    }

    const clueCells = [];
    for (let i = 0; i < pick.len; i++) {
      clueCells.push(pick.axis === 'row' ? { r: pick.idx, c: i } : { r: i, c: pick.idx });
    }
    const targetCells = [];
    const applyVal = pick.forcedFill.length > 0 ? 1 : 2;
    const indices = pick.forcedFill.length > 0 ? pick.forcedFill : pick.forcedEmpty;
    indices.forEach(function (i) {
      targetCells.push(
        pick.axis === 'row'
          ? { r: pick.idx, c: i, val: applyVal, type: applyVal === 1 ? 'target' : 'clue' }
          : { r: i, c: pick.idx, val: applyVal, type: applyVal === 1 ? 'target' : 'clue' }
      );
    });

    return {
      kind: 'deduce',
      technique: technique,
      clueCells: clueCells,
      targetCells: targetCells,
      lv1Title: `观察 ${lineName}（线索：${clueStr}）`,
      lv1Body: `应用「<b>${technique}</b>」：把目光集中到蓝色高亮的${lineName}，看看哪些格子无论怎么摆都必须${applyVal === 1 ? '涂黑 ⬛' : '标叉 ✖'}。`,
      lv2Title: `${lineName} 可确定 ${targetCells.length} 个${applyVal === 1 ? '黑格' : '叉格'}`,
      lv2Body: explain
    };
  }

  const TUTORIAL = {
    pages: [
      {
        tag: '读懂线索',
        title: '边缘数字代表“连续黑格”的长度',
        bodyHtml:
          '<p>每行左侧、每列顶部的数字，表示这一行/列中<b>连续涂黑方块的长度</b>。</p>' +
          '<p>如果有多个数字（例如 <code>2 1</code>），表示先有 2 个连续黑格，<b>中间至少隔 1 个空/叉格</b>，再有 1 个黑格。</p>',
        diagramHtml:
          '<div class="tut-mini-grid" style="grid-template-columns:44px repeat(5,30px)">' +
          '<div class="tut-cell clue">2 1</div><div class="tut-cell fill"></div><div class="tut-cell fill"></div><div class="tut-cell">✖</div><div class="tut-cell fill"></div><div class="tut-cell">✖</div>' +
          '</div>',
        note: '数字顺序严格对应从左到右（行）或从上到下（列）。'
      },
      {
        tag: '必杀技 1',
        title: '满格法与“重叠法 (Overlap)”',
        bodyHtml:
          '<p><b>满格法</b>：5 格宽的行里出现 <code>5</code> 或 <code>2 2</code>（2+1+2=5），整行直接唯一确定！</p>' +
          '<p><b>重叠法</b>：5 格宽的行里出现 <code>4</code>。想象它贴最左边（1-4格）和贴最右边（2-5格），<b>中间重叠的第 2、3、4 格必定涂黑！</b></p>',
        diagramHtml:
          '<div class="tut-flow"><span>左贴边：<code>████░</code></span><span>∩</span><span>右贴边：<code>░████</code></span><span>=</span><span class="tut-badge green">必黑 <code>░███░</code></span></div>',
        note: '通用公式：单个数字 N 在宽度 W 的行中，只要 N > W/2，中间必重叠 2N - W 格！'
      },
      {
        tag: '必杀技 2',
        title: '标叉 ✖ 是最强的“隔断器”',
        bodyHtml:
          '<p>不要只顾着涂黑！把确定为空的格子标上 <b>✖</b>，会大幅压缩剩余空间：</p>' +
          '<p>1. 某行所有数字都涂完后，剩下空格立刻全标 <b>✖</b>（封顶）；<br>2. 被 <b>✖</b> 夹住的 2 格小区间，放不下长度为 3 的块，可以直接全标 <b>✖</b>。</p>',
        diagramHtml:
          '<div class="tut-mini-grid" style="grid-template-columns:50px repeat(5,30px)">' +
          '<div class="tut-cell clue">提示 3</div><div class="tut-cell">✖</div><div class="tut-cell">✖</div><div class="tut-cell fill"></div><div class="tut-cell fill"></div><div class="tut-cell fill"></div>' +
          '</div>',
        note: '在游戏下方切换「标叉 ✖」模式并滑动手指，即可一笔划过整排叉号。'
      },
      {
        tag: '避坑指南',
        title: '行与列交叉推进，绝不凭感觉瞎猜',
        bodyHtml:
          '<p>本 App 收录的全部 15 关数织，均通过了<b>纯行/列逻辑唯一解验证</b>！</p>' +
          '<p>当某一行推不动时，立刻横向扫视每一列——刚才涂下的黑格或叉号，往往正好成为垂直方向的突破口。</p>',
        diagramHtml:
          '<div class="tut-flow"><span>行重叠定黑格</span><span>→</span><span>触发列封顶标叉</span><span>→</span><span>交叉锁定全图</span></div>',
        note: '点击 💡 提示，系统会优先高亮当前最简单、能直接得出确定格子的那一行或那一列。'
      }
    ],
    quickTips: [
      { title: '1. 先找大数字与多数字组合', desc: '优先看数字总和接近行/列宽度的线索（如 10 格里的 8、9、10 或 4 5）。' },
      { title: '2. 及时封顶标叉', desc: '行或列线索变灰划掉时，表示黑格已满，顺手把空白格点上 ✖，能帮交叉方向排雷。' },
      { title: '3. 贴边反向推导', desc: '如果边缘第 2 格已经涂黑且提示是 3，即使第 1 格未知，第 3 格也必定要涂黑！' }
    ]
  };

  LogicLab.registerGame({
    id: 'nonogram',
    name: '数织绘图',
    subtitle: '根据行列数字长度线索，推演并点亮隐藏像素图案',
    icon: '🎨',
    category: 'grid',
    skillTag: '交集与边界推演',
    accent: '#ec4899',
    tutorial: TUTORIAL,
    mount: function (container, api) {
      let tier = '5x5';
      let levelIdx = 0;
      let board = [];
      let rowClues = [];
      let colClues = [];
      let tool = 1; // 1 = fill, 2 = cross
      let history = [];
      let hintHighlights = {}; // "r,c" => "clue"|"target"|"danger"
      let won = false;
      let painting = false;
      let paintTargetVal = 1;

      function tierLevels() {
        return LEVELS.filter(function (l) { return l.tier === tier; });
      }

      function currentLevel() {
        const list = tierLevels();
        return list[levelIdx] || list[0];
      }

      function loadLevel(newTier, newIdx) {
        if (newTier) tier = newTier;
        const list = tierLevels();
        levelIdx = typeof newIdx === 'number' ? Math.max(0, Math.min(list.length - 1, newIdx)) : 0;
        const lvl = currentLevel();
        const H = lvl.grid.length;
        const W = lvl.grid[0].length;
        const clues = computeClues(lvl.grid);
        rowClues = clues.rowClues;
        colClues = clues.colClues;
        board = Array.from({ length: H }, function () { return new Array(W).fill(0); });
        history = [];
        hintHighlights = {};
        won = false;
        api.clearHint();
        api.setHeaderMeta(`${lvl.tier} · ${lvl.name}`);
        render();
      }

      function checkWin() {
        const lvl = currentLevel();
        const H = lvl.grid.length;
        const W = lvl.grid[0].length;
        // Check against exact clues (handles any equivalent if existed, though all 15 are unique)
        for (let r = 0; r < H; r++) {
          if (!arraysEqual(extractRuns(board[r]), rowClues[r])) return false;
        }
        for (let c = 0; c < W; c++) {
          const col = board.map(function (row) { return row[c]; });
          if (!arraysEqual(extractRuns(col), colClues[c])) return false;
        }
        return true;
      }

      function applyCell(r, c, newVal) {
        if (won || board[r][c] === newVal) return;
        history.push({ r: r, c: c, prev: board[r][c] });
        board[r][c] = newVal;
        hintHighlights = {};
        api.clearHint();
        api.audio.play(newVal === 1 ? 'tap' : newVal === 2 ? 'mark' : 'clear');
        render();

        if (checkWin()) {
          won = true;
          const lvl = currentLevel();
          const list = tierLevels();
          const hasNext = levelIdx < list.length - 1;
          api.recordWin({
            levelKey: lvl.id,
            title: `图案完成：${lvl.name}`,
            statsText: `${lvl.tier} 关卡 ${levelIdx + 1}/${list.length}`,
            summary: '你利用行/列线索的交集与标叉隔断，严密还原了隐藏像素画！',
            onNext: hasNext ? function () { loadLevel(tier, levelIdx + 1); } : null,
            onReplay: function () { loadLevel(tier, levelIdx); }
          });
        }
      }

      function render() {
        const lvl = currentLevel();
        const list = tierLevels();
        const H = lvl.grid.length;
        const W = lvl.grid[0].length;
        const cellSize = W <= 5 ? 42 : W <= 8 ? 31 : 25;

        const tierSeg = ['5x5', '8x8', '10x10']
          .map(function (t) {
            const label = t === '5x5' ? '入门 5×5' : t === '8x8' ? '进阶 8×8' : '挑战 10×10';
            return `<button type="button" class="g-seg-btn ${tier === t ? 'active' : ''}" data-tier="${t}">${label}</button>`;
          })
          .join('');

        const lvlPills = list
          .map(function (l, idx) {
            const done = api.isLevelCompleted(l.id);
            return `<button type="button" class="lvl-pill ${idx === levelIdx ? 'active' : ''} ${done ? 'done' : ''}" data-lvl="${idx}">${idx + 1}. ${l.name}</button>`;
          })
          .join('');

        let tableHtml = '<table class="nono-table"><thead><tr><th></th>';
        for (let c = 0; c < W; c++) {
          const col = board.map(function (row) { return row[c]; });
          const done = arraysEqual(extractRuns(col), colClues[c]);
          tableHtml += `<th class="nono-col-clue ${done ? 'done' : ''}">${colClues[c].join('<br>')}</th>`;
        }
        tableHtml += '</tr></thead><tbody>';

        for (let r = 0; r < H; r++) {
          const rDone = arraysEqual(extractRuns(board[r]), rowClues[r]);
          tableHtml += `<tr><th class="nono-row-clue ${rDone ? 'done' : ''}">${rowClues[r].join(' ')}</th>`;
          for (let c = 0; c < W; c++) {
            const v = board[r][c];
            const cls = [
              'nono-cell',
              v === 1 ? 'fill' : v === 2 ? 'cross' : '',
              (c + 1) % 5 === 0 && c < W - 1 ? 'thick-right' : '',
              (r + 1) % 5 === 0 && r < H - 1 ? 'thick-bottom' : '',
              hintHighlights[r + ',' + c] ? 'hint-' + hintHighlights[r + ',' + c] : ''
            ]
              .filter(Boolean)
              .join(' ');
            tableHtml += `<td class="${cls}" data-r="${r}" data-c="${c}" style="width:${cellSize}px;height:${cellSize}px;font-size:${Math.round(cellSize * 0.45)}px">${v === 2 ? '✖' : ''}</td>`;
          }
          tableHtml += '</tr>';
        }
        tableHtml += '</tbody></table>';

        container.innerHTML = `
          <div class="g-bar">
            <div class="g-seg">${tierSeg}</div>
            <button type="button" class="btn-secondary btn-sm" id="nono-reset">↻ 重置</button>
          </div>
          <div class="g-level-pills">${lvlPills}</div>
          <div class="g-panel nono-wrap" id="nono-wrap">${tableHtml}</div>
          <div class="g-panel g-bar">
            <div class="g-seg">
              <button type="button" class="g-seg-btn ${tool === 1 ? 'active' : ''}" data-tool="1">⬛ 涂黑</button>
              <button type="button" class="g-seg-btn ${tool === 2 ? 'active' : ''}" data-tool="2">✖ 标叉</button>
            </div>
            <div class="g-btn-row">
              <button type="button" class="btn-secondary btn-sm" id="nono-undo" ${history.length ? '' : 'disabled'}>↩ 撤销</button>
            </div>
          </div>
        `;

        container.querySelectorAll('[data-tier]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            api.audio.play('tap');
            loadLevel(btn.dataset.tier, 0);
          });
        });
        container.querySelectorAll('[data-lvl]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            api.audio.play('tap');
            loadLevel(tier, Number(btn.dataset.lvl));
          });
        });
        container.querySelectorAll('[data-tool]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            tool = Number(btn.dataset.tool);
            api.audio.play('tap');
            render();
          });
        });
        container.querySelector('#nono-reset').addEventListener('click', function () {
          api.audio.play('tap');
          loadLevel(tier, levelIdx);
        });
        container.querySelector('#nono-undo').addEventListener('click', function () {
          if (!history.length) return;
          const last = history.pop();
          board[last.r][last.c] = last.prev;
          hintHighlights = {};
          api.clearHint();
          api.audio.play('clear');
          render();
        });

        const table = container.querySelector('.nono-table');
        table.addEventListener('pointerdown', function (e) {
          const td = e.target.closest('td[data-r]');
          if (!td || won) return;
          const r = Number(td.dataset.r);
          const c = Number(td.dataset.c);
          painting = true;
          paintTargetVal = board[r][c] === tool ? 0 : tool;
          applyCell(r, c, paintTargetVal);
        });
        table.addEventListener('pointermove', function (e) {
          if (!painting || won) return;
          const el = document.elementFromPoint(e.clientX, e.clientY);
          const td = el && el.closest && el.closest('td[data-r]');
          if (!td) return;
          const r = Number(td.dataset.r);
          const c = Number(td.dataset.c);
          if (board[r][c] !== paintTargetVal) {
            applyCell(r, c, paintTargetVal);
          }
        });
      }

      const stopPaint = function () { painting = false; };
      window.addEventListener('pointerup', stopPaint);
      window.addEventListener('pointercancel', stopPaint);

      loadLevel('5x5', 0);

      return {
        getHint: function (level) {
          const lvl = currentLevel();
          const h = findNextHint(board, lvl.grid, rowClues, colClues);
          if (!h) return null;
          hintHighlights = {};
          if (level === 1) {
            h.clueCells.forEach(function (p) { hintHighlights[p.r + ',' + p.c] = 'clue'; });
            if (h.kind === 'mistake') hintHighlights[h.cell.r + ',' + h.cell.c] = 'danger';
            render();
            return { level: 1, technique: h.technique, title: h.lv1Title, body: h.lv1Body };
          }
          h.targetCells.forEach(function (p) { hintHighlights[p.r + ',' + p.c] = p.type; });
          render();
          return {
            level: 2,
            technique: h.technique,
            title: h.lv2Title,
            body: h.lv2Body,
            applyLabel: h.kind === 'mistake' ? '帮我纠正该格' : '帮我填入这一组',
            apply: function () {
              if (h.kind === 'mistake') {
                applyCell(h.cell.r, h.cell.c, h.cell.should);
              } else {
                h.targetCells.forEach(function (p) {
                  if (board[p.r][p.c] !== p.val) {
                    history.push({ r: p.r, c: p.c, prev: board[p.r][p.c] });
                    board[p.r][p.c] = p.val;
                  }
                });
                hintHighlights = {};
                api.audio.play('mark');
                render();
                if (checkWin()) {
                  won = true;
                  const list = tierLevels();
                  api.recordWin({
                    levelKey: lvl.id,
                    title: `图案完成：${lvl.name}`,
                    statsText: `${lvl.tier} 关卡 ${levelIdx + 1}/${list.length}`,
                    summary: '你利用行/列线索的交集与标叉隔断，严密还原了隐藏像素画！',
                    onNext: levelIdx < list.length - 1 ? function () { loadLevel(tier, levelIdx + 1); } : null,
                    onReplay: function () { loadLevel(tier, levelIdx); }
                  });
                }
              }
            }
          };
        },
        clearHintHighlight: function () {
          hintHighlights = {};
          render();
        },
        unmount: function () {
          window.removeEventListener('pointerup', stopPaint);
          window.removeEventListener('pointercancel', stopPaint);
        }
      };
    },
    _testHelpers: {
      LEVELS: LEVELS,
      solveUniquely: solveUniquely
    }
  });
})(window);
