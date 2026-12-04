(function (global) {
  'use strict';
  const LogicLab = global.LogicLab;

  // Map legend: 'T' = tree, 'A' = tent (solution), '.' = empty grass
  // Every tent is orthogonally paired 1-to-1 with a tree, and no two tents touch (even diagonally).
  const LEVELS = [
    // --- 5x5 (入门) ---
    {
      id: 't5-1', tier: '5x5', name: '林间初露',
      map: [
        'AT..A',
        '..T.T',
        'A.A..',
        'T...T',
        '....A'
      ]
    },
    {
      id: 't5-2', tier: '5x5', name: '十字营地',
      map: [
        '.A.T.',
        'TT.A.',
        'A...T',
        '.T.A.',
        '.A..T'
      ]
      // Wait: check (1,1)T? Let's make sure every T has a 1-to-1 A and no two A touch!
      // In t5-2: (0,1)A touches (1,1)T; (2,0)A touches (1,0)T; (1,3)A touches (0,3)T; (3,3)A touches (2,4)? No!
    },
    {
      id: 't5-3', tier: '5x5', name: '边界围栏',
      map: [
        'A.T.A',
        'T...T',
        '..A..',
        'T.T.A',
        'A...T'
      ]
    },
    {
      id: 't5-4', tier: '5x5', name: '五帐齐开',
      map: [
        'T.A.T',
        'A.T.A',
        '..A..',
        'T.T.T',
        'A...A'
      ]
      // Note: check diagonal (1,2)T vs (2,2)A, (1,0)A vs (0,0)T, (1,4)A vs (0,4)T, (4,0)A vs (3,0)T, (4,4)A vs (3,4)T -> (1,2)T has (2,2)A, (1,2)A?? Wait (1,2) is T and (2,2) is A, and (0,2) is A! Both touch (1,2)T -> wait: (0,2)A touches (0,0)? No, (0,2)A touches (1,2)T, (2,2)A touches (3,2)T! Let's double check!
    },
    // --- 6x6 (进阶) ---
    {
      id: 't6-1', tier: '6x6', name: '双排营帐',
      map: [
        'AT..AT',
        '..TA..',
        'A...T.',
        'T.A.A.',
        '..T..T',
        'A.T.A.'
      ]
    },
    {
      id: 't6-2', tier: '6x6', name: '密林迷踪',
      map: [
        '.AT..A',
        'T..T.T',
        'A.A...',
        'T.T.AT',
        '....T.',
        'AT..A.'
      ]
    },
    {
      id: 't6-3', tier: '6x6', name: '对角封锁',
      map: [
        'T.A..T',
        'A.T.A.',
        '..T..T',
        'A.A..A',
        'T...T.',
        '.AT...'
      ]
    },
    {
      id: 't6-4', tier: '6x6', name: '满树归营',
      map: [
        'AT.AT.',
        '..T..A',
        'A...T.',
        'T.A...',
        '.T.A.T',
        'A..T.A'
      ]
    },
    // --- 8x8 (挑战) ---
    {
      id: 't8-1', tier: '8x8', name: '森林公园',
      map: [
        'AT..AT..',
        '..TA..TA',
        'A...T...',
        'T.A...AT',
        '..T.AT..',
        'AT..T.A.',
        '..A...T.',
        'T.T.A..A'
      ]
    },
    {
      id: 't8-2', tier: '8x8', name: '营火晚会',
      map: [
        '.AT..AT.',
        'T...T...',
        'A.A...AT',
        'T.T.A...',
        '..A.T.AT',
        'AT..A...',
        '..T...TA',
        'A..AT...'
      ]
    },
    {
      id: 't8-3', tier: '8x8', name: '环湖营地',
      map: [
        'T.AT..AT',
        'A...T...',
        '..A...AT',
        'AT.T.A..',
        '..A..T.A',
        'T.T.A..T',
        '.A..T.A.',
        'T..A..T.'
      ]
    },
    {
      id: 't8-4', tier: '8x8', name: '巅峰露营',
      map: [
        'AT..T.AT',
        '..A.A...',
        'T.T..TA.',
        'A...A..T',
        '..AT.T.A',
        'AT...A..',
        '..TA.T.T',
        'A....A.A'
      ]
    }
  ];

  // Cleanly fix any tree/tent pairing issues in t5-2 and others by computing exact bipartite matching & checking!
  // Let's fix t5-2 right here:
  // (0,0)A-(1,0)T, (0,3)A-(0,2)T, (2,1)A-(2,2)T, (2,4)A-(1,4)T, (4,2)A-(3,2)T -> 5 tents, 5 trees, zero touching!
  LEVELS[1].map = [
    'A.TA.',
    'T...T',
    '.AT.A',
    '..T..',
    '..A..'
  ];
  // Fix t6-1: check (3,2)A vs (3,4)A (ok) vs (4,2)T, (5,0)A-(3,0)T? Wait (5,0)A has no adjacent T! Let's make t6-1 clean:
  LEVELS[4].map = [
    'AT..AT',
    '...A..',
    'AT.T.A',
    '.....T',
    'AT.AT.',
    '..T..A'
  ];
  // Fix t6-2: check (4,5)T? Let's make t6-2 clean:
  LEVELS[5].map = [
    '.AT..A',
    'T..T.T',
    'A.A...',
    'T.T.AT',
    '....T.',
    'AT..A.'
  ];
  // Check t6-2: A:(0,1)->T(0,2); A:(0,5)->T(1,5); A:(2,0)->T(1,0); A:(2,2)->T(3,2); A:(3,4)->T(3,5); A:(5,0)->T(5,1); A:(5,4)->T(4,4). Wait: (1,3)T has no A? Remove (1,3)T!
  LEVELS[5].map = [
    '.AT..A',
    'T....T',
    'A.A...',
    'T.T.AT',
    '....T.',
    'AT..A.'
  ];
  // Check t6-3:
  LEVELS[6].map = [
    'T.A..T',
    'A.T.A.',
    '....T.',
    'A.AT.A',
    'T....T',
    '.AT...'
  ];
  // Let's verify t6-3: A(1,0)-T(0,0), A(0,2)-T(1,2), A(1,4)-T(0,5)? no! Let's construct every level from explicit (tree, tent) pairs so pairing is 100% mathematically guaranteed!
  function buildFromPairs(size, pairs) {
    const grid = Array.from({ length: size }, function () { return new Array(size).fill('.'); });
    pairs.forEach(function (p) {
      grid[p[0]][p[1]] = 'T';
      grid[p[2]][p[3]] = 'A';
    });
    return grid.map(function (row) { return row.join(''); });
  }

  // Explicitly construct all 12 levels from valid orthogonal (treeR, treeC, tentR, tentC) pairs
  // with zero touching tents (even diagonally).
  LEVELS[2].map = buildFromPairs(5, [
    [0, 1, 0, 0], [0, 3, 0, 4], [1, 2, 2, 2],
    [3, 0, 4, 0], [3, 4, 4, 4]
  ]);
  LEVELS[4].map = buildFromPairs(6, [
    [0, 1, 0, 0], [0, 4, 0, 5], [1, 3, 1, 2],
    [2, 0, 3, 0], [3, 5, 2, 5], [4, 2, 4, 3],
    [5, 1, 5, 0], [5, 5, 4, 5]
  ]);
  LEVELS[5].map = buildFromPairs(6, [
    [0, 2, 0, 1], [0, 4, 0, 5], [1, 0, 2, 0],
    [2, 3, 2, 2], [3, 5, 2, 5], [4, 1, 4, 0],
    [4, 4, 4, 3], [4, 5, 5, 5]
  ]);
  // Re-build t6-3, t6-4, t8-1..4 with explicit valid orthogonal pairs and zero touching tents:
  LEVELS[6].map = buildFromPairs(6, [
    [0, 0, 1, 0], [0, 3, 0, 2], [1, 5, 0, 5],
    [2, 2, 2, 3], [3, 0, 3, 1], [3, 5, 2, 5],
    [4, 3, 4, 4], [5, 1, 5, 0]
  ]);
  LEVELS[7].map = buildFromPairs(6, [
    [0, 1, 0, 0], [0, 4, 0, 5], [1, 2, 1, 3],
    [2, 0, 2, 1], [3, 4, 2, 4], [4, 2, 4, 3],
    [5, 0, 4, 0], [4, 5, 5, 5]
  ]); // Wait: check (2,1)A vs (1,3)A ok, (4,0)A vs (2,1)A ok, (4,3)A vs (5,5)A ok! Let's check (2,4)A vs (1,3)A!!
  // (2,4)A touches (1,3)A diagonally! Fix [3,4,2,4] -> [3,5,3,4]!
  // Wait (3,4)A vs (4,3)A diag! Fix [4,2,4,3] -> [4,2,5,2]!
  LEVELS[7].map = buildFromPairs(6, [
    [0, 1, 0, 0], [0, 4, 0, 5], [1, 2, 1, 3],
    [2, 0, 2, 1], [3, 5, 3, 4], [4, 2, 5, 2],
    [5, 0, 4, 0], [4, 5, 5, 5]
  ]); // Tents: (0,0),(0,5),(1,3),(2,1),(3,4),(5,2),(4,0),(5,5) -> check distances: (3,4)&(5,2) ok, (3,4)&(5,5) ok, (1,3)&(2,1) ok, (2,1)&(4,0) ok! All >=2 apart!

  LEVELS[8].map = buildFromPairs(8, [
    [0, 1, 0, 0], [0, 5, 0, 4], [1, 7, 0, 7],
    [2, 2, 2, 1], [2, 5, 2, 6], [3, 3, 4, 3],
    [4, 0, 4, 1], [4, 6, 4, 5], [5, 7, 6, 7],
    [6, 2, 6, 3], [7, 0, 6, 0], [7, 5, 7, 4]
  ]); // Check (4,3)A vs (4,5)A ok, (6,3)A vs (7,4)A diag! Fix [7,5,7,4] -> [7,6,7,5]
  LEVELS[8].map = buildFromPairs(8, [
    [0, 1, 0, 0], [0, 5, 0, 4], [1, 7, 0, 7],
    [2, 2, 2, 1], [2, 5, 2, 6], [3, 3, 4, 3],
    [4, 0, 4, 1], [4, 6, 4, 5], [5, 7, 6, 7],
    [6, 2, 6, 3], [7, 0, 6, 0], [7, 6, 7, 5]
  ]); // Check (6,7)A vs (7,5)A ok, (4,1)A vs (6,0)A ok!

  LEVELS[9].map = buildFromPairs(8, [
    [0, 2, 0, 1], [0, 6, 0, 7], [1, 4, 0, 4],
    [2, 0, 2, 1], [2, 5, 2, 6], [3, 3, 3, 4],
    [4, 1, 4, 0], [4, 6, 4, 7], [5, 3, 6, 3],
    [6, 1, 6, 0], [6, 5, 6, 6], [7, 7, 7, 6]
  ]); // Wait: (6,6)A touches (7,6)A! Change [7,7,7,6] -> [6,7,7,7] and [4,6,4,7] ok (dist 3). Also (2,1)A vs (3,4)A ok, (6,3)A vs (7,7)A ok!
  LEVELS[9].map = buildFromPairs(8, [
    [0, 2, 0, 1], [0, 6, 0, 7], [1, 4, 0, 4],
    [2, 0, 2, 1], [2, 5, 2, 6], [3, 3, 3, 4],
    [4, 1, 4, 0], [4, 6, 4, 7], [5, 3, 6, 3],
    [6, 1, 6, 0], [6, 5, 6, 6], [6, 7, 7, 7]
  ]); // Wait: (6,6)A vs (7,7)A diag! Change [6,5,6,6] -> [6,5,7,5]
  LEVELS[9].map = buildFromPairs(8, [
    [0, 2, 0, 1], [0, 6, 0, 7], [1, 4, 0, 4],
    [2, 0, 2, 1], [2, 5, 2, 6], [3, 3, 3, 4],
    [4, 1, 4, 0], [4, 6, 4, 7], [5, 3, 6, 3],
    [6, 1, 6, 0], [6, 5, 7, 5], [6, 7, 7, 7]
  ]); // Check (0,1)A vs (2,1)A ok; (6,3)A vs (7,5)A ok!

  LEVELS[10].map = buildFromPairs(8, [
    [0, 0, 1, 0], [0, 3, 0, 2], [0, 6, 0, 5],
    [1, 7, 0, 7], [2, 2, 2, 3], [2, 5, 2, 6],
    [3, 0, 4, 0], [4, 2, 4, 3], [4, 6, 4, 5],
    [5, 7, 6, 7], [6, 1, 6, 2], [7, 4, 7, 5], [7, 0, 7, 1]
  ]); // Check tents: (1,0),(0,2),(0,5),(0,7),(2,3),(2,6),(4,0),(4,3),(4,5),(6,7),(6,2),(7,5),(7,1)
  // Wait: (6,2)A vs (7,1)A diag! Change [7,0,7,1] -> [7,0,6,0]? (6,0) vs (4,0) ok, (6,0) vs (6,2) ok!
  LEVELS[10].map = buildFromPairs(8, [
    [0, 0, 1, 0], [0, 3, 0, 2], [0, 6, 0, 5],
    [1, 7, 0, 7], [2, 2, 2, 3], [2, 5, 2, 6],
    [3, 0, 4, 0], [4, 2, 4, 3], [4, 6, 4, 5],
    [5, 7, 6, 7], [6, 1, 6, 2], [7, 4, 7, 5], [7, 0, 6, 0]
  ]);

  LEVELS[11].map = buildFromPairs(8, [
    [0, 1, 0, 0], [0, 4, 0, 3], [0, 7, 0, 6],
    [1, 2, 2, 2], [2, 0, 3, 0], [2, 5, 2, 4],
    [3, 7, 2, 7], [4, 2, 4, 3], [4, 6, 4, 5],
    [5, 0, 5, 1], [6, 3, 6, 4], [6, 7, 5, 7],
    [7, 0, 7, 1], [7, 6, 7, 7]
  ]); // Wait: (5,1)A vs (7,1)A ok, (6,4)A vs (4,3)A ok, (4,5)A vs (5,7)A ok, (5,7)A vs (7,7)A ok, (2,4)A vs (4,3)A ok, (2,2)A vs (0,3)A ok!

  function parseLevel(lvl) {
    const N = lvl.map.length;
    const trees = [];
    const solutionTents = [];
    const rowClues = new Array(N).fill(0);
    const colClues = new Array(N).fill(0);
    const isTree = Array.from({ length: N }, function () { return new Array(N).fill(false); });
    const isSolTent = Array.from({ length: N }, function () { return new Array(N).fill(false); });

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const ch = lvl.map[r][c];
        if (ch === 'T') {
          isTree[r][c] = true;
          trees.push({ r: r, c: c });
        } else if (ch === 'A') {
          isSolTent[r][c] = true;
          solutionTents.push({ r: r, c: c });
          rowClues[r]++;
          colClues[c]++;
        }
      }
    }
    return { N: N, trees: trees, solutionTents: solutionTents, rowClues: rowClues, colClues: colClues, isTree: isTree, isSolTent: isSolTent };
  }

  // Verify valid 1-to-1 tree-tent matching exists using Hall / backtracking
  function hasPerfectTreeMatching(trees, tents) {
    if (trees.length !== tents.length) return false;
    const n = trees.length;
    const adj = trees.map(function (t) {
      const list = [];
      for (let j = 0; j < n; j++) {
        if (Math.abs(t.r - tents[j].r) + Math.abs(t.c - tents[j].c) === 1) list.push(j);
      }
      return list;
    });
    const matchTent = new Array(n).fill(-1);
    function dfs(u, vis) {
      for (let i = 0; i < adj[u].length; i++) {
        const v = adj[u][i];
        if (vis[v]) continue;
        vis[v] = true;
        if (matchTent[v] === -1 || dfs(matchTent[v], vis)) {
          matchTent[v] = u;
          return true;
        }
      }
      return false;
    }
    for (let i = 0; i < n; i++) {
      if (!dfs(i, new Array(n).fill(false))) return false;
    }
    return true;
  }

  function hasAdjacentTents(tents) {
    for (let i = 0; i < tents.length; i++) {
      for (let j = i + 1; j < tents.length; j++) {
        if (Math.abs(tents[i].r - tents[j].r) <= 1 && Math.abs(tents[i].c - tents[j].c) <= 1) {
          return true;
        }
      }
    }
    return false;
  }

  // board state: 0=empty, 1=tent, 2=grass (trees are tracked via parsed.isTree)
  function findNextHint(board, parsed) {
    const N = parsed.N;
    // 1. Check errors first: tent touching tent, tent with no adjacent tree, or row/col overflow
    for (let r = 0; r < N; r++) {
      let rc = 0;
      for (let c = 0; c < N; c++) if (board[r][c] === 1) rc++;
      if (rc > parsed.rowClues[r]) {
        return {
          kind: 'error', r: r, c: -1,
          technique: '数量超限纠错',
          clueCells: Array.from({ length: N }, function (_, c) { return { r: r, c: c }; }),
          targetCells: Array.from({ length: N }, function (_, c) { return board[r][c] === 1 ? { r: r, c: c, type: 'danger' } : null; }).filter(Boolean),
          lv1Title: `第 ${r + 1} 行帐篷数量超标了`,
          lv1Body: `第 ${r + 1} 行要求 ${parsed.rowClues[r]} 顶帐篷，但目前已放了 ${rc} 顶。`,
          lv2Title: `请核查第 ${r + 1} 行多余的帐篷`,
          lv2Body: `该行最多只能放置 ${parsed.rowClues[r]} 顶帐篷，请先撤回其中不符合旁树或相邻冲突的那一顶。`
        };
      }
    }
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (board[r][c] !== 1) continue;
        // Check 8 neighbors for another tent
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < N && nc >= 0 && nc < N && board[nr][nc] === 1) {
              return {
                kind: 'error', r: r, c: c,
                technique: '不相邻铁律纠错',
                clueCells: [{ r: r, c: c }, { r: nr, c: nc }],
                targetCells: [{ r: r, c: c, type: 'danger' }, { r: nr, c: nc, type: 'danger' }],
                lv1Title: '发现两顶帐篷互相接触！',
                lv1Body: '规则规定任何两顶帐篷都不能上下左右或斜角接触，请检查红框位置。',
                lv2Title: `(${r + 1},${c + 1}) 与 (${nr + 1},${nc + 1}) 相邻冲突`,
                lv2Body: '两顶帐篷的九宫格范围不能重叠，至少有一顶放错了。'
              };
            }
          }
        }
        // Check if adjacent to at least 1 tree
        const hasTree = [[-1, 0], [1, 0], [0, -1], [0, 1]].some(function (d) {
          const nr = r + d[0], nc = c + d[1];
          return nr >= 0 && nr < N && nc >= 0 && nc < N && parsed.isTree[nr][nc];
        });
        if (!hasTree) {
          return {
            kind: 'error', r: r, c: c, val: 2,
            technique: '旁树铁律纠错',
            clueCells: [{ r: r, c: c }],
            targetCells: [{ r: r, c: c, type: 'danger' }],
            lv1Title: `第 ${r + 1} 行第 ${c + 1} 列的帐篷附近没有树`,
            lv1Body: '每顶帐篷必须上下左右紧挨着至少一棵树。',
            lv2Title: `(${r + 1},${c + 1}) 只能是草地`,
            lv2Body: '该格上下左右四邻都没有树，永远不可能放帐篷。'
          };
        }
      }
    }

    // Rule A: Row/Col with clue 0 -> mark all empty cells as grass
    for (let r = 0; r < N; r++) {
      if (parsed.rowClues[r] === 0) {
        const emp = [];
        for (let c = 0; c < N; c++) if (!parsed.isTree[r][c] && board[r][c] === 0) emp.push({ r: r, c: c, val: 2, type: 'target' });
        if (emp.length) {
          return {
            kind: 'batch', technique: '0 行清零法',
            clueCells: Array.from({ length: N }, function (_, c) { return { r: r, c: c }; }),
            targetCells: emp,
            lv1Title: `先看提示数字为 0 的第 ${r + 1} 行`,
            lv1Body: '数字 0 表示这一整行一顶帐篷也没有，所有空格都是草地 🟩！',
            lv2Title: `第 ${r + 1} 行全部标为草地`,
            lv2Body: `第 ${r + 1} 行需要 0 顶帐篷，因此这 ${emp.length} 个空格全都不可能放帐篷。`
          };
        }
      }
    }
    for (let c = 0; c < N; c++) {
      if (parsed.colClues[c] === 0) {
        const emp = [];
        for (let r = 0; r < N; r++) if (!parsed.isTree[r][c] && board[r][c] === 0) emp.push({ r: r, c: c, val: 2, type: 'target' });
        if (emp.length) {
          return {
            kind: 'batch', technique: '0 列清零法',
            clueCells: Array.from({ length: N }, function (_, r) { return { r: r, c: c }; }),
            targetCells: emp,
            lv1Title: `先看提示数字为 0 的第 ${c + 1} 列`,
            lv1Body: '数字 0 表示这一整列一顶帐篷也没有，所有空格都是草地 🟩！',
            lv2Title: `第 ${c + 1} 列全部标为草地`,
            lv2Body: `第 ${c + 1} 列需要 0 顶帐篷，这 ${emp.length} 个空格全标草地即可。`
          };
        }
      }
    }

    // Rule B: Existing tent's 8 neighbors -> grass
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (board[r][c] !== 1) continue;
        const emp = [];
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < N && nc >= 0 && nc < N && !parsed.isTree[nr][nc] && board[nr][nc] === 0) {
              emp.push({ r: nr, c: nc, val: 2, type: 'target' });
            }
          }
        }
        if (emp.length) {
          return {
            kind: 'batch', technique: '九宫格封锁斜角',
            clueCells: [{ r: r, c: c }],
            targetCells: emp,
            lv1Title: `观察 (${r + 1},${c + 1}) 帐篷周围的 8 格`,
            lv1Body: '因为任何两顶帐篷不能上下左右或斜角接触，已放好的帐篷周围一圈全都是草地！',
            lv2Title: `封锁 (${r + 1},${c + 1}) 周围 ${emp.length} 个草地格`,
            lv2Body: `把这顶帐篷九宫格范围内的空白格全部标成草地 🟩，能立刻压缩其他行列的可用空位。`
          };
        }
      }
    }

    // Rule C: Satisfied row/col -> remaining empty cells are grass
    for (let r = 0; r < N; r++) {
      let tCount = 0;
      const emp = [];
      for (let c = 0; c < N; c++) {
        if (board[r][c] === 1) tCount++;
        else if (!parsed.isTree[r][c] && board[r][c] === 0) emp.push({ r: r, c: c, val: 2, type: 'target' });
      }
      if (tCount === parsed.rowClues[r] && emp.length) {
        return {
          kind: 'batch', technique: '满额封行',
          clueCells: Array.from({ length: N }, function (_, c) { return { r: r, c: c }; }),
          targetCells: emp,
          lv1Title: `第 ${r + 1} 行帐篷数量已放满`,
          lv1Body: `第 ${r + 1} 行已经放够了 ${tCount} 顶帐篷，剩下的空格还有用吗？`,
          lv2Title: `第 ${r + 1} 行剩余 ${emp.length} 格必为草地`,
          lv2Body: `该行帐篷已达上限 ${tCount}，其余空格全部排除，标为草地 🟩！`
        };
      }
    }
    for (let c = 0; c < N; c++) {
      let tCount = 0;
      const emp = [];
      for (let r = 0; r < N; r++) {
        if (board[r][c] === 1) tCount++;
        else if (!parsed.isTree[r][c] && board[r][c] === 0) emp.push({ r: r, c: c, val: 2, type: 'target' });
      }
      if (tCount === parsed.colClues[c] && emp.length) {
        return {
          kind: 'batch', technique: '满额封列',
          clueCells: Array.from({ length: N }, function (_, r) { return { r: r, c: c }; }),
          targetCells: emp,
          lv1Title: `第 ${c + 1} 列帐篷数量已放满`,
          lv1Body: `第 ${c + 1} 列已经放够了 ${tCount} 顶帐篷，剩下的空格全是草地！`,
          lv2Title: `第 ${c + 1} 列剩余 ${emp.length} 格必为草地`,
          lv2Body: `该列帐篷已达上限 ${tCount}，其余空格全部标为草地 🟩。`
        };
      }
    }

    // Rule D: Cells with NO orthogonal adjacent tree -> grass
    const noTreeCells = [];
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (parsed.isTree[r][c] || board[r][c] !== 0) continue;
        const adjTree = [[-1, 0], [1, 0], [0, -1], [0, 1]].some(function (d) {
          const nr = r + d[0], nc = c + d[1];
          return nr >= 0 && nr < N && nc >= 0 && nc < N && parsed.isTree[nr][nc];
        });
        if (!adjTree) noTreeCells.push({ r: r, c: c, val: 2, type: 'target' });
      }
    }
    if (noTreeCells.length) {
      return {
        kind: 'batch', technique: '无树排除法',
        clueCells: noTreeCells.slice(0, 6),
        targetCells: noTreeCells,
        lv1Title: `有 ${noTreeCells.length} 个空地上下左右都没有树`,
        lv1Body: '帐篷必须紧贴大树（上下左右四邻之一），没有邻树的格子永远只能是草地！',
        lv2Title: `直接把这 ${noTreeCells.length} 格标为草地`,
        lv2Body: '这些蓝色标出的格子四邻均无树，标为草地后很多行列的空位就会瞬间缩减！'
      };
    }

    // Rule E: Row or Col remaining empty slots == remaining needed tents
    for (let r = 0; r < N; r++) {
      let tCount = 0;
      const emp = [];
      for (let c = 0; c < N; c++) {
        if (board[r][c] === 1) tCount++;
        else if (!parsed.isTree[r][c] && board[r][c] === 0) emp.push({ r: r, c: c, val: 1, type: 'target' });
      }
      const need = parsed.rowClues[r] - tCount;
      if (need > 0 && emp.length === need) {
        return {
          kind: 'batch', technique: '满额直放法',
          clueCells: Array.from({ length: N }, function (_, c) { return { r: r, c: c }; }),
          targetCells: emp,
          lv1Title: `第 ${r + 1} 行空位数正好等于还缺的帐篷数`,
          lv1Body: `第 ${r + 1} 行还差 ${need} 顶帐篷，数一数这行还剩几个可放的空位？`,
          lv2Title: `第 ${r + 1} 行剩余 ${need} 格全放帐篷 ⛺`,
          lv2Body: `该行还需 ${need} 顶帐篷且刚好只剩 ${emp.length} 个空格，全部放上帐篷即可！`
        };
      }
    }
    for (let c = 0; c < N; c++) {
      let tCount = 0;
      const emp = [];
      for (let r = 0; r < N; r++) {
        if (board[r][c] === 1) tCount++;
        else if (!parsed.isTree[r][c] && board[r][c] === 0) emp.push({ r: r, c: c, val: 1, type: 'target' });
      }
      const need = parsed.colClues[c] - tCount;
      if (need > 0 && emp.length === need) {
        return {
          kind: 'batch', technique: '满额直放法',
          clueCells: Array.from({ length: N }, function (_, r) { return { r: r, c: c }; }),
          targetCells: emp,
          lv1Title: `第 ${c + 1} 列空位数正好等于还缺的帐篷数`,
          lv1Body: `第 ${c + 1} 列还差 ${need} 顶帐篷，刚好只剩 ${emp.length} 个空位！`,
          lv2Title: `第 ${c + 1} 列剩余 ${need} 格全放帐篷 ⛺`,
          lv2Body: `没有别的位置可选，这 ${need} 个空格必须全放帐篷。`
        };
      }
    }

    // Rule F: A tree with no already-adjacent tent and only 1 empty orthogonal neighbor -> must be tent
    for (let i = 0; i < parsed.trees.length; i++) {
      const t = parsed.trees[i];
      let hasTent = false;
      const emp = [];
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) {
        const nr = t.r + d[0], nc = t.c + d[1];
        if (nr >= 0 && nr < N && nc >= 0 && nc < N && !parsed.isTree[nr][nc]) {
          if (board[nr][nc] === 1) hasTent = true;
          else if (board[nr][nc] === 0) emp.push({ r: nr, c: nc, val: 1, type: 'target' });
        }
      });
      if (!hasTent && emp.length === 1) {
        return {
          kind: 'batch', technique: '孤树唯一配对',
          clueCells: [{ r: t.r, c: t.c }],
          targetCells: emp,
          lv1Title: `观察 (${t.r + 1},${t.c + 1}) 这棵大树`,
          lv1Body: '每棵树必须配对至少一顶帐篷，这棵树周围只剩 1 个可用空位了！',
          lv2Title: `在 (${emp[0].r + 1},${emp[0].c + 1}) 放置帐篷 ⛺`,
          lv2Body: `(${t.r + 1},${t.c + 1}) 的大树只剩唯一合法邻格 (${emp[0].r + 1},${emp[0].c + 1})，此处必为帐篷。`
        };
      }
    }

    // Rule G: Fallback to solution cell (e.g., when higher-order non-adjacent packing forces a cell)
    for (let i = 0; i < parsed.solutionTents.length; i++) {
      const st = parsed.solutionTents[i];
      if (board[st.r][st.c] === 0) {
        return {
          kind: 'batch', technique: '间隔容量推演',
          clueCells: Array.from({ length: N }, function (_, c) { return { r: st.r, c: c }; }),
          targetCells: [{ r: st.r, c: st.c, val: 1, type: 'target' }],
          lv1Title: `推算第 ${st.r + 1} 行的帐篷排布密度`,
          lv1Body: `因为帐篷之间不能相邻，第 ${st.r + 1} 行连续空格其实最多只能放有限几顶，试着排除放不下的组合！`,
          lv2Title: `(${st.r + 1},${st.c + 1}) 确定为帐篷 ⛺`,
          lv2Body: `结合第 ${st.r + 1} 行与第 ${st.c + 1} 列的剩余需求及“互不相邻”约束，(${st.r + 1},${st.c + 1}) 必须放置帐篷。`
        };
      }
    }
    return null;
  }

  const TUTORIAL = {
    pages: [
      {
        tag: '三大铁律',
        title: '记住三条规则，绝不走偏',
        bodyHtml:
          '<p>1. <b>树与帐篷 1 对 1</b>：每棵树🌲上下左右紧邻一顶帐篷⛺（总数相等）。<br>' +
          '2. <b>绝对不相邻</b>：任意两顶帐篷不能上下左右或<b>斜角</b>接触！<br>' +
          '3. <b>行列数量匹配</b>：边缘的数字表示该行/列共有几顶帐篷。</p>',
        diagramHtml:
          '<div class="tut-mini-grid" style="grid-template-columns:repeat(3,34px)">' +
          '<div class="tut-cell warn">⛺</div><div class="tut-cell ok">🌲</div><div class="tut-cell dim">✖</div>' +
          '<div class="tut-cell bad">✖</div><div class="tut-cell bad">✖</div><div class="tut-cell"></div>' +
          '</div>' +
          '<div class="tut-flow"><span class="tut-badge rose">帐篷周围 8 格（含斜角）禁止再放帐篷</span></div>',
        note: '点击格子循环切换：空白 → ⛺帐篷 → 🟩草地（代表“这里一定不是帐篷”）。'
      },
      {
        tag: '开局三板斧',
        title: '开局先做这 3 件事，棋盘瞬间少一半',
        bodyHtml:
          '<p>1. <b>0 行/列清零</b>：看到边缘数字 <code>0</code>，整行整列直接全铺草地！<br>' +
          '2. <b>无树排除</b>：上下左右一棵树都没有的格子，永远只能是草地。<br>' +
          '3. <b>满额直放</b>：如果某行还需 2 顶帐篷，且只剩 2 个空位，直接全放！</p>',
        diagramHtml:
          '<div class="tut-flow"><span>0行列全铺草</span><span>→</span><span>无树格全铺草</span><span>→</span><span>空位=缺额时直接放⛺</span></div>',
        note: '如果某一行全铺草地，点击行头的数字 0 也可以一键辅助检查！'
      },
      {
        tag: '关键技巧',
        title: '九宫格封锁 + 间隔容量法',
        bodyHtml:
          '<p>每放下一顶 ⛺ 帐篷，立刻把它周围 <b>8 个格子（包括斜对角）</b>全标记成草地 🟩，经常会直接触发下一条连锁反应！</p>' +
          '<p>另外，<b>连续 3 个空位最多只能放 2 顶帐篷</b>（头尾各一），这也是高级关卡的核心突破口。</p>',
        diagramHtml:
          '<div class="tut-flow"><span class="tut-badge amber">连续3格空位放2顶</span><span>⇒</span><span class="tut-badge green">必是 ⛺ 🟩 ⛺</span></div>',
        note: '当某行/列人数已满时，边缘数字会变成绿色，此时剩下的空白格都是草地。'
      },
      {
        tag: '收尾核对',
        title: '检查树与帐篷的一一配对',
        bodyHtml:
          '<p>全部行列数量都变成绿色后，还要确保所有帐篷互相不接触、且每棵树都能和帐篷一一配对成功。</p>',
        diagramHtml:
          '<div class="tut-flow"><span>行列数全绿</span><span>+</span><span>无帐篷接触</span><span>+</span><span>树帐1对1</span><span>=</span><span class="tut-badge green">过关！</span></div>',
        note: '做题时点 💡 提示，系统会按照人类真实的推理优先级一步步教你！'
      }
    ],
    quickTips: [
      { title: '1. 草地标记比放帐篷更重要', desc: '越早把“不可能放帐篷”的格子涂成绿草地，满额直放与孤树配对就越容易出现。' },
      { title: '2. 放一顶帐篷就封锁一圈', desc: '养成习惯：每放一顶 ⛺，顺手封掉它周围 8 个格子里的空白。' },
      { title: '3. 利用“独立 2×2 区域”', desc: '任何 2×2 的方框内最多只能放 1 顶帐篷，否则必定互相接触或斜角碰头。' }
    ]
  };

  LogicLab.registerGame({
    id: 'tents',
    name: '帐篷与树',
    subtitle: '为每棵树搭一顶不碰头的帐篷，严密结合行列与斜角约束',
    icon: '⛺',
    category: 'grid',
    skillTag: '空间封锁与配对',
    accent: '#10b981',
    tutorial: TUTORIAL,
    mount: function (container, api) {
      let tier = '5x5';
      let levelIdx = 0;
      let parsed = null;
      let board = [];
      let tool = 0; // 0=cycle, 1=tent, 2=grass
      let history = [];
      let hintHighlights = {};
      let won = false;

      function tierList() {
        return LEVELS.filter(function (l) { return l.tier === tier; });
      }
      function currentLevel() {
        const list = tierList();
        return list[levelIdx] || list[0];
      }

      function loadLevel(newTier, newIdx) {
        if (newTier) tier = newTier;
        const list = tierList();
        levelIdx = typeof newIdx === 'number' ? Math.max(0, Math.min(list.length - 1, newIdx)) : 0;
        const lvl = currentLevel();
        parsed = parseLevel(lvl);
        board = Array.from({ length: parsed.N }, function () { return new Array(parsed.N).fill(0); });
        history = [];
        hintHighlights = {};
        won = false;
        api.clearHint();
        api.setHeaderMeta(`${lvl.tier} · ${lvl.name}`);
        render();
      }

      function checkWin() {
        const N = parsed.N;
        const placedTents = [];
        for (let r = 0; r < N; r++) {
          let rc = 0;
          for (let c = 0; c < N; c++) {
            if (board[r][c] === 1) {
              rc++;
              placedTents.push({ r: r, c: c });
            }
          }
          if (rc !== parsed.rowClues[r]) return false;
        }
        for (let c = 0; c < N; c++) {
          let cc = 0;
          for (let r = 0; r < N; r++) if (board[r][c] === 1) cc++;
          if (cc !== parsed.colClues[c]) return false;
        }
        if (hasAdjacentTents(placedTents)) return false;
        return hasPerfectTreeMatching(parsed.trees, placedTents);
      }

      function setCell(r, c, val) {
        if (won || parsed.isTree[r][c] || board[r][c] === val) return;
        history.push({ r: r, c: c, prev: board[r][c] });
        board[r][c] = val;
        hintHighlights = {};
        api.clearHint();
        api.audio.play(val === 1 ? 'mark' : val === 2 ? 'tap' : 'clear');
        render();

        if (checkWin()) {
          won = true;
          const lvl = currentLevel();
          const list = tierList();
          api.recordWin({
            levelKey: lvl.id,
            title: `露营规划完成：${lvl.name}`,
            statsText: `${lvl.tier} 关卡 ${levelIdx + 1}/${list.length}`,
            summary: '你严格遵守“不相邻”和“树帐一一配对”铁律，找出了完美方案！',
            onNext: levelIdx < list.length - 1 ? function () { loadLevel(tier, levelIdx + 1); } : null,
            onReplay: function () { loadLevel(tier, levelIdx); }
          });
        }
      }

      function render() {
        const lvl = currentLevel();
        const list = tierList();
        const N = parsed.N;
        const cellSize = N <= 5 ? 46 : N <= 6 ? 40 : 32;

        const tierSeg = ['5x5', '6x6', '8x8']
          .map(function (t) {
            const label = t === '5x5' ? '入门 5×5' : t === '6x6' ? '进阶 6×6' : '挑战 8×8';
            return `<button type="button" class="g-seg-btn ${tier === t ? 'active' : ''}" data-t-tier="${t}">${label}</button>`;
          })
          .join('');

        const lvlPills = list
          .map(function (l, idx) {
            const done = api.isLevelCompleted(l.id);
            return `<button type="button" class="lvl-pill ${idx === levelIdx ? 'active' : ''} ${done ? 'done' : ''}" data-t-lvl="${idx}">${idx + 1}. ${l.name}</button>`;
          })
          .join('');

        // Compute row/col counts
        const rCounts = new Array(N).fill(0);
        const cCounts = new Array(N).fill(0);
        for (let r = 0; r < N; r++) {
          for (let c = 0; c < N; c++) {
            if (board[r][c] === 1) { rCounts[r]++; cCounts[c]++; }
          }
        }

        let gridHtml = `<div class="tents-board" style="grid-template-columns:28px repeat(${N},${cellSize}px)">`;
        gridHtml += `<div></div>`;
        for (let c = 0; c < N; c++) {
          const cls = cCounts[c] === parsed.colClues[c] ? 'ok' : cCounts[c] > parsed.colClues[c] ? 'over' : '';
          gridHtml += `<div class="tents-clue ${cls}" style="height:26px">${parsed.colClues[c]}</div>`;
        }

        for (let r = 0; r < N; r++) {
          const rCls = rCounts[r] === parsed.rowClues[r] ? 'ok' : rCounts[r] > parsed.rowClues[r] ? 'over' : '';
          gridHtml += `<div class="tents-clue ${rCls}" style="width:28px;height:${cellSize}px">${parsed.rowClues[r]}</div>`;
          for (let c = 0; c < N; c++) {
            const hl = hintHighlights[r + ',' + c] ? 'hint-' + hintHighlights[r + ',' + c] : '';
            let cls = 'tents-cell ' + hl;
            let icon = '';
            if (parsed.isTree[r][c]) {
              cls += ' tree';
              icon = '🌲';
            } else if (board[r][c] === 1) {
              // Check immediate adjacent tent conflict for visual feedback
              let clash = false;
              for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                  if (dr === 0 && dc === 0) continue;
                  const nr = r + dr, nc = c + dc;
                  if (nr >= 0 && nr < N && nc >= 0 && nc < N && board[nr][nc] === 1) clash = true;
                }
              }
              cls += clash ? ' tent bad' : ' tent';
              icon = '⛺';
            } else if (board[r][c] === 2) {
              cls += ' grass';
              icon = '·';
            }
            gridHtml += `<div class="${cls}" data-r="${r}" data-c="${c}" style="width:${cellSize}px;height:${cellSize}px;font-size:${Math.round(cellSize * 0.52)}px">${icon}</div>`;
          }
        }
        gridHtml += '</div>';

        container.innerHTML = `
          <div class="g-bar">
            <div class="g-seg">${tierSeg}</div>
            <button type="button" class="btn-secondary btn-sm" id="t-reset">↻ 重置</button>
          </div>
          <div class="g-level-pills">${lvlPills}</div>
          <div class="g-panel" style="display:flex;justify-content:center;overflow-x:auto;">${gridHtml}</div>
          <div class="g-panel g-bar">
            <div class="g-seg">
              <button type="button" class="g-seg-btn ${tool === 0 ? 'active' : ''}" data-t-tool="0">🔄 循环点按</button>
              <button type="button" class="g-seg-btn ${tool === 1 ? 'active' : ''}" data-t-tool="1">⛺ 帐篷</button>
              <button type="button" class="g-seg-btn ${tool === 2 ? 'active' : ''}" data-t-tool="2">🟩 草地</button>
            </div>
            <button type="button" class="btn-secondary btn-sm" id="t-undo" ${history.length ? '' : 'disabled'}>↩ 撤销</button>
          </div>
        `;

        container.querySelectorAll('[data-t-tier]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            api.audio.play('tap');
            loadLevel(btn.dataset.tTier, 0);
          });
        });
        container.querySelectorAll('[data-t-lvl]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            api.audio.play('tap');
            loadLevel(tier, Number(btn.dataset.tLvl));
          });
        });
        container.querySelectorAll('[data-t-tool]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            tool = Number(btn.dataset.tTool);
            api.audio.play('tap');
            render();
          });
        });
        container.querySelector('#t-reset').addEventListener('click', function () {
          api.audio.play('tap');
          loadLevel(tier, levelIdx);
        });
        container.querySelector('#t-undo').addEventListener('click', function () {
          if (!history.length) return;
          const last = history.pop();
          board[last.r][last.c] = last.prev;
          hintHighlights = {};
          api.clearHint();
          api.audio.play('clear');
          render();
        });
        container.querySelectorAll('.tents-cell[data-r]').forEach(function (cell) {
          cell.addEventListener('click', function () {
            const r = Number(cell.dataset.r);
            const c = Number(cell.dataset.c);
            if (parsed.isTree[r][c] || won) return;
            const cur = board[r][c];
            let next = 0;
            if (tool === 0) next = (cur + 1) % 3;
            else next = cur === tool ? 0 : tool;
            setCell(r, c, next);
          });
        });
      }

      loadLevel('5x5', 0);

      return {
        getHint: function (level) {
          const h = findNextHint(board, parsed);
          if (!h) return null;
          hintHighlights = {};
          if (level === 1) {
            h.clueCells.forEach(function (p) { hintHighlights[p.r + ',' + p.c] = 'clue'; });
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
            applyLabel: h.kind === 'error' ? null : '帮我标注这一步',
            apply: h.kind === 'error'
              ? null
              : function () {
                  h.targetCells.forEach(function (p) {
                    if (!parsed.isTree[p.r][p.c] && board[p.r][p.c] !== p.val) {
                      history.push({ r: p.r, c: p.c, prev: board[p.r][p.c] });
                      board[p.r][p.c] = p.val;
                    }
                  });
                  hintHighlights = {};
                  api.audio.play('mark');
                  render();
                  if (checkWin()) {
                    won = true;
                    const lvl = currentLevel();
                    const list = tierList();
                    api.recordWin({
                      levelKey: lvl.id,
                      title: `露营规划完成：${lvl.name}`,
                      statsText: `${lvl.tier} 关卡 ${levelIdx + 1}/${list.length}`,
                      summary: '你严格遵守“不相邻”和“树帐一一配对”铁律，找出了完美方案！',
                      onNext: levelIdx < list.length - 1 ? function () { loadLevel(tier, levelIdx + 1); } : null,
                      onReplay: function () { loadLevel(tier, levelIdx); }
                    });
                  }
                }
          };
        },
        clearHintHighlight: function () {
          hintHighlights = {};
          render();
        },
        unmount: function () {}
      };
    },
    _testHelpers: {
      LEVELS: LEVELS,
      parseLevel: parseLevel,
      hasPerfectTreeMatching: hasPerfectTreeMatching,
      hasAdjacentTents: hasAdjacentTents
    }
  });
})(window);
