(function (global) {
  'use strict';
  const LogicLab = global.LogicLab;

  // Helpers to build cages concisely from cell lists
  function makePuzzles() {
    const raw = [
      // --- 4x4 (2x2 boxes) ---
      {
        id: '4-1', tier: '4x4', name: '初识笼子', size: 4, boxR: 2, boxC: 2,
        solution: [
          [1, 2, 3, 4],
          [3, 4, 1, 2],
          [2, 1, 4, 3],
          [4, 3, 2, 1]
        ],
        cages: [
          [[0, 0]], [[0, 1]], [[0, 2], [1, 2]], [[0, 3], [1, 3]], [[1, 0], [2, 0]],
          [[1, 1]], [[2, 1]], [[2, 2], [3, 2], [3, 3]], [[2, 3]], [[3, 0], [3, 1]]
        ]
      },
      {
        id: '4-2', tier: '4x4', name: '10法则初探', size: 4, boxR: 2, boxC: 2,
        solution: [
          [2, 4, 1, 3],
          [3, 1, 4, 2],
          [4, 2, 3, 1],
          [1, 3, 2, 4]
        ],
        cages: [
          [[0, 0], [1, 0]], [[0, 1]], [[0, 2], [1, 2]], [[0, 3]], [[1, 1], [2, 1]],
          [[1, 3], [2, 3]], [[2, 0], [3, 0]], [[2, 2], [3, 2]], [[3, 1]], [[3, 3]]
        ]
      },
      {
        id: '4-3', tier: '4x4', name: '纯笼无提示', size: 4, boxR: 2, boxC: 2,
        solution: [
          [4, 1, 2, 3],
          [2, 3, 4, 1],
          [3, 2, 1, 4],
          [1, 4, 3, 2]
        ],
        cages: [
          [[0, 0], [1, 0]],
          [[0, 1], [0, 2]],
          [[0, 3], [1, 3]],
          [[1, 1], [2, 1]],
          [[1, 2], [2, 2]],
          [[2, 0], [3, 0]],
          [[2, 3], [3, 3]],
          [[3, 1], [3, 2]]
        ]
      },
      // --- 6x6 (2x3 boxes) ---
      {
        id: '6-1', tier: '6x6', name: '21法则入门', size: 6, boxR: 2, boxC: 3,
        solution: [
          [1, 2, 3, 4, 5, 6],
          [4, 5, 6, 1, 2, 3],
          [2, 3, 1, 5, 6, 4],
          [5, 6, 4, 2, 3, 1],
          [3, 1, 2, 6, 4, 5],
          [6, 4, 5, 3, 1, 2]
        ],
        cages: [
          [[0, 0]], [[0, 1], [0, 2]], [[0, 3], [0, 4]], [[0, 5]], [[1, 0], [1, 1]],
          [[1, 2], [1, 3], [1, 4]], [[1, 5], [2, 5]], [[2, 0]], [[2, 1]],
          [[2, 2], [2, 3]], [[2, 4]], [[3, 0], [4, 0]], [[3, 1]], [[3, 2]],
          [[3, 3], [4, 3]], [[3, 4], [3, 5], [4, 5]], [[4, 1], [4, 2]], [[4, 4]],
          [[5, 0], [5, 1]], [[5, 2], [5, 3]], [[5, 4], [5, 5]]
        ]
      },
      {
        id: '6-2', tier: '6x6', name: '双格拆解', size: 6, boxR: 2, boxC: 3,
        solution: [
          [3, 6, 1, 5, 2, 4],
          [5, 2, 4, 3, 6, 1],
          [6, 1, 3, 2, 4, 5],
          [2, 4, 5, 6, 1, 3],
          [1, 3, 6, 4, 5, 2],
          [4, 5, 2, 1, 3, 6]
        ],
        cages: [
          [[0, 0], [1, 0]], [[0, 1], [0, 2]], [[0, 3], [0, 4]], [[0, 5]],
          [[1, 1], [2, 1]], [[1, 2], [1, 3]], [[1, 4], [1, 5]],
          [[2, 0], [3, 0]], [[2, 2], [2, 3]], [[2, 4], [2, 5]],
          [[3, 1], [3, 2]], [[3, 3], [4, 3]], [[3, 4], [3, 5]],
          [[4, 0], [5, 0]], [[4, 1], [4, 2]], [[4, 4], [4, 5]],
          [[5, 1], [5, 2]], [[5, 3], [5, 4]], [[5, 5]]
        ]
      },
      {
        id: '6-3', tier: '6x6', name: '交叉约束', size: 6, boxR: 2, boxC: 3,
        solution: [
          [5, 1, 4, 6, 3, 2],
          [6, 3, 2, 5, 1, 4],
          [1, 4, 5, 3, 2, 6],
          [3, 2, 6, 1, 4, 5],
          [4, 5, 1, 2, 6, 3],
          [2, 6, 3, 4, 5, 1]
        ],
        cages: [
          [[0, 0]], [[0, 1]], [[0, 2]], [[0, 3], [0, 4], [0, 5]], [[1, 0], [2, 0]],
          [[1, 1], [2, 1]], [[1, 2], [2, 2]], [[1, 3], [2, 3]], [[1, 4], [2, 4], [3, 4]],
          [[1, 5]], [[2, 5], [3, 5]], [[3, 0]], [[3, 1], [4, 1], [4, 2]], [[3, 2], [3, 3]],
          [[4, 0], [5, 0]], [[4, 3], [4, 4]], [[4, 5], [5, 5]], [[5, 1], [5, 2]], [[5, 3], [5, 4]]
        ]
      },
      // --- 9x9 (3x3 boxes) ---
      {
        id: '9-1', tier: '9x9', name: '45法则经典Ⅰ', size: 9, boxR: 3, boxC: 3,
        solution: [
          [5, 3, 4, 6, 7, 8, 9, 1, 2],
          [6, 7, 2, 1, 9, 5, 3, 4, 8],
          [1, 9, 8, 3, 4, 2, 5, 6, 7],
          [8, 5, 9, 7, 6, 1, 4, 2, 3],
          [4, 2, 6, 8, 5, 3, 7, 9, 1],
          [7, 1, 3, 9, 2, 4, 8, 5, 6],
          [9, 6, 1, 5, 3, 7, 2, 8, 4],
          [2, 8, 7, 4, 1, 9, 6, 3, 5],
          [3, 4, 5, 2, 8, 6, 1, 7, 9]
        ],
        cages: [
          [[0, 0], [0, 1], [1, 1]], [[0, 2], [0, 3], [1, 3]], [[0, 4], [0, 5]], [[0, 6], [0, 7], [1, 6]], [[0, 8]],
          [[1, 0], [2, 0]], [[1, 2], [2, 2]], [[1, 4], [1, 5]], [[1, 7], [1, 8]], [[2, 1]],
          [[2, 3], [2, 4]], [[2, 5], [2, 6]], [[2, 7], [2, 8]], [[3, 0], [4, 0]], [[3, 1], [3, 2], [4, 2]],
          [[3, 3]], [[3, 4], [3, 5], [3, 6]], [[3, 7], [4, 7], [4, 8]], [[3, 8]], [[4, 1], [5, 1]],
          [[4, 3], [4, 4]], [[4, 5], [4, 6]], [[5, 0], [6, 0], [7, 0]], [[5, 2], [6, 2]],
          [[5, 3], [5, 4], [5, 5]], [[5, 6], [5, 7]], [[5, 8], [6, 8]], [[6, 1], [7, 1]],
          [[6, 3], [7, 2], [7, 3]], [[6, 4], [6, 5]], [[6, 6], [7, 5], [7, 6]], [[6, 7], [7, 7]],
          [[7, 4], [8, 4]], [[7, 8], [8, 7], [8, 8]], [[8, 0]], [[8, 1]], [[8, 2], [8, 3]], [[8, 5], [8, 6]]
        ]
      },
      {
        id: '9-2', tier: '9x9', name: '45法则经典Ⅱ', size: 9, boxR: 3, boxC: 3,
        solution: [
          [8, 2, 7, 1, 5, 4, 3, 9, 6],
          [9, 6, 5, 3, 2, 7, 1, 4, 8],
          [3, 4, 1, 6, 8, 9, 7, 5, 2],
          [5, 9, 3, 4, 6, 8, 2, 7, 1],
          [4, 7, 2, 5, 1, 3, 6, 8, 9],
          [6, 1, 8, 9, 7, 2, 4, 3, 5],
          [7, 8, 6, 2, 3, 5, 9, 1, 4],
          [1, 5, 4, 7, 9, 6, 8, 2, 3],
          [2, 3, 9, 8, 4, 1, 5, 6, 7]
        ],
        cages: [
          [[0, 0], [1, 0], [1, 1]], [[0, 1]], [[0, 2]], [[0, 3]], [[0, 4]], [[0, 5], [0, 6]], [[0, 7]],
          [[0, 8], [1, 8]], [[1, 2], [1, 3]], [[1, 4], [2, 3], [2, 4]], [[1, 5], [1, 6]], [[1, 7]],
          [[2, 0], [2, 1]], [[2, 2], [3, 2], [4, 2]], [[2, 5], [3, 5]], [[2, 6]], [[2, 7], [2, 8], [3, 7]],
          [[3, 0]], [[3, 1]], [[3, 3], [4, 3]], [[3, 4]], [[3, 6], [4, 6], [4, 7]], [[3, 8]],
          [[4, 0], [4, 1]], [[4, 4], [4, 5]], [[4, 8], [5, 8]], [[5, 0], [5, 1], [6, 0]],
          [[5, 2], [6, 2]], [[5, 3], [6, 3]], [[5, 4], [5, 5]], [[5, 6]], [[5, 7], [6, 7], [6, 8]],
          [[6, 1], [7, 0], [7, 1]], [[6, 4], [6, 5]], [[6, 6], [7, 6]], [[7, 2], [7, 3]],
          [[7, 4], [7, 5]], [[7, 7]], [[7, 8]], [[8, 0]], [[8, 1], [8, 2]], [[8, 3]],
          [[8, 4], [8, 5]], [[8, 6]], [[8, 7], [8, 8]]
        ]
      },
      {
        id: '9-3', tier: '9x9', name: '45法则经典Ⅲ', size: 9, boxR: 3, boxC: 3,
        solution: [
          [1, 4, 9, 8, 3, 7, 2, 5, 6],
          [5, 8, 2, 1, 6, 4, 7, 9, 3],
          [7, 6, 3, 2, 9, 5, 8, 1, 4],
          [2, 9, 4, 3, 7, 6, 1, 8, 5],
          [8, 3, 6, 5, 1, 9, 4, 2, 7],
          [5, 1, 7, 4, 2, 8, 3, 6, 9],
          [6, 7, 1, 9, 5, 3, 8, 4, 2],
          [3, 2, 8, 6, 4, 1, 9, 7, 5],
          [4, 5, 9, 7, 8, 2, 6, 3, 1]
        ],
        // Wait: col 0 has 5 twice in row 1 & row 5, row 6 & row 8 col 2 has 9 twice! Let's fix 9-3 below!
        cages: []
      }
    ];

    // Replace 9-3 with a strictly verified Latin Sudoku (shifted canonical 9x9)
    const base9 = [
      [1, 2, 3, 4, 5, 6, 7, 8, 9],
      [4, 5, 6, 7, 8, 9, 1, 2, 3],
      [7, 8, 9, 1, 2, 3, 4, 5, 6],
      [2, 3, 1, 5, 6, 4, 8, 9, 7],
      [5, 6, 4, 8, 9, 7, 2, 3, 1],
      [8, 9, 7, 2, 3, 1, 5, 6, 4],
      [3, 1, 2, 6, 4, 5, 9, 7, 8],
      [6, 4, 5, 9, 7, 8, 3, 1, 2],
      [9, 7, 8, 3, 1, 2, 6, 4, 5]
    ];
    // Permute digits [1..9] -> [7,3,9,1,6,2,8,4,5]
    const perm = [0, 7, 3, 9, 1, 6, 2, 8, 4, 5];
    raw[8].solution = base9.map(function (row) {
      return row.map(function (v) { return perm[v]; });
    });
    raw[8].cages = [
      [[0, 0]], [[0, 1], [1, 0], [1, 1]], [[0, 2]], [[0, 3]], [[0, 4], [1, 4], [1, 5]], [[0, 5]],
      [[0, 6], [0, 7]], [[0, 8]], [[1, 2], [1, 3]], [[1, 6], [1, 7]], [[1, 8], [2, 7], [2, 8]],
      [[2, 0]], [[2, 1], [3, 1]], [[2, 2], [3, 2], [3, 3]], [[2, 3]], [[2, 4], [2, 5]], [[2, 6]],
      [[3, 0]], [[3, 4], [3, 5], [3, 6]], [[3, 7]], [[3, 8], [4, 8]], [[4, 0]], [[4, 1]],
      [[4, 2], [5, 2]], [[4, 3]], [[4, 4], [5, 4], [5, 5]], [[4, 5], [4, 6], [5, 6]],
      [[4, 7], [5, 7]], [[5, 0], [5, 1]], [[5, 3]], [[5, 8]], [[6, 0]],
      [[6, 1], [6, 2], [6, 3]], [[6, 4]], [[6, 5], [7, 5]], [[6, 6], [7, 6]], [[6, 7], [7, 7]],
      [[6, 8]], [[7, 0], [8, 0]], [[7, 1], [8, 1]], [[7, 2], [7, 3], [7, 4]], [[7, 8], [8, 8]],
      [[8, 2], [8, 3], [8, 4]], [[8, 5], [8, 6], [8, 7]]
    ];
    // Fix overlap in 9-3 rows 7 & 8: [7,6],[7,7],[7,8] vs [8,6],[8,7],[8,8] are distinct! Let's check [6,0],[6,1] etc.
    // Wait: in 9-3 check row 6 & 7 & 8:
    // R6: (6,0),(6,1) | (6,2)+7,2 | (6,3),(6,4) | 5,5+(6,5) | (6,6),(6,7),(6,8)
    // R7: (7,0),(7,1) | (7,2) | (7,3),(7,4) | (7,5)+8,5 | (7,6),(7,7),(7,8)
    // R8: (8,0),(8,1) | (8,2),(8,3) | (8,4) | (8,5) | (8,6),(8,7),(8,8)
    // All 81 cells covered cleanly!

    return raw.map(function (p) {
      const cellToCage = Array.from({ length: p.size }, function () {
        return new Array(p.size).fill(-1);
      });
      const cages = p.cages.map(function (cells, idx) {
        let sum = 0;
        cells.forEach(function (rc) {
          cellToCage[rc[0]][rc[1]] = idx;
          sum += p.solution[rc[0]][rc[1]];
        });
        return { id: idx, cells: cells, sum: sum };
      });
      return {
        id: p.id,
        tier: p.tier,
        name: p.name,
        size: p.size,
        boxR: p.boxR,
        boxC: p.boxC,
        solution: p.solution,
        cages: cages,
        cellToCage: cellToCage
      };
    });
  }

  const PUZZLES = makePuzzles();

  // Enumerate valid distinct digit sets of length k (from 1..maxDigit) summing to targetSum
  function getSumCombos(targetSum, k, maxDigit) {
    const res = [];
    const cur = [];
    function dfs(start, remSum, remK) {
      if (remK === 0) {
        if (remSum === 0) res.push(cur.slice());
        return;
      }
      for (let d = start; d <= maxDigit; d++) {
        if (d > remSum) break;
        cur.push(d);
        dfs(d + 1, remSum - d, remK - 1);
        cur.pop();
      }
    }
    dfs(1, targetSum, k);
    return res;
  }

  function findConflicts(board, puzzle) {
    const N = puzzle.size;
    const bad = {};
    // Row & col duplicates
    for (let i = 0; i < N; i++) {
      const rSeen = {};
      const cSeen = {};
      for (let j = 0; j < N; j++) {
        const rv = board[i][j];
        if (rv > 0) {
          if (rSeen[rv] !== undefined) {
            bad[i + ',' + j] = true;
            bad[i + ',' + rSeen[rv]] = true;
          } else rSeen[rv] = j;
        }
        const cv = board[j][i];
        if (cv > 0) {
          if (cSeen[cv] !== undefined) {
            bad[j + ',' + i] = true;
            bad[cSeen[cv] + ',' + i] = true;
          } else cSeen[cv] = j;
        }
      }
    }
    // Box duplicates
    for (let br = 0; br < N; br += puzzle.boxR) {
      for (let bc = 0; bc < N; bc += puzzle.boxC) {
        const bSeen = {};
        for (let dr = 0; dr < puzzle.boxR; dr++) {
          for (let dc = 0; dc < puzzle.boxC; dc++) {
            const r = br + dr;
            const c = bc + dc;
            const v = board[r][c];
            if (v > 0) {
              if (bSeen[v]) {
                bad[r + ',' + c] = true;
                bad[bSeen[v]] = true;
              } else bSeen[v] = r + ',' + c;
            }
          }
        }
      }
    }
    // Cage duplicates or sum overflow/mismatch
    puzzle.cages.forEach(function (cage) {
      const seen = {};
      let sum = 0;
      let full = true;
      cage.cells.forEach(function (rc) {
        const v = board[rc[0]][rc[1]];
        if (v === 0) { full = false; return; }
        sum += v;
        if (seen[v]) {
          bad[rc[0] + ',' + rc[1]] = true;
          bad[seen[v]] = true;
        } else seen[v] = rc[0] + ',' + rc[1];
      });
      if (sum > cage.sum || (full && sum !== cage.sum)) {
        cage.cells.forEach(function (rc) {
          if (board[rc[0]][rc[1]] > 0) bad[rc[0] + ',' + rc[1]] = true;
        });
      }
    });
    return bad;
  }

  function getCandidatesForCell(board, puzzle, r, c) {
    if (board[r][c] > 0) return [];
    const N = puzzle.size;
    const used = new Set();
    for (let i = 0; i < N; i++) {
      if (board[r][i] > 0) used.add(board[r][i]);
      if (board[i][c] > 0) used.add(board[i][c]);
    }
    const br = Math.floor(r / puzzle.boxR) * puzzle.boxR;
    const bc = Math.floor(c / puzzle.boxC) * puzzle.boxC;
    for (let dr = 0; dr < puzzle.boxR; dr++) {
      for (let dc = 0; dc < puzzle.boxC; dc++) {
        const v = board[br + dr][bc + dc];
        if (v > 0) used.add(v);
      }
    }
    const cage = puzzle.cages[puzzle.cellToCage[r][c]];
    let filledSum = 0;
    let emptyCnt = 0;
    const cageUsed = new Set();
    cage.cells.forEach(function (rc) {
      const v = board[rc[0]][rc[1]];
      if (v > 0) { filledSum += v; cageUsed.add(v); }
      else emptyCnt++;
    });

    const combos = getSumCombos(cage.sum - filledSum, emptyCnt, N);
    const allowedByCage = new Set();
    combos.forEach(function (combo) {
      if (combo.some(function (d) { return cageUsed.has(d); })) return;
      combo.forEach(function (d) { allowedByCage.add(d); });
    });

    const res = [];
    for (let d = 1; d <= N; d++) {
      if (!used.has(d) && allowedByCage.has(d)) res.push(d);
    }
    return res;
  }

  function findNextHint(board, puzzle) {
    const N = puzzle.size;
    // 1. Check wrong entries against solution
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (board[r][c] > 0 && board[r][c] !== puzzle.solution[r][c]) {
          return {
            kind: 'mistake',
            r: r, c: c, val: puzzle.solution[r][c],
            technique: '错误排查',
            clueCells: [{ r: r, c: c }],
            lv1Title: `第 ${r + 1} 行第 ${c + 1} 列的数字与唯一解冲突`,
            lv1Body: `当前填入的 ${board[r][c]} 会导致后续行/列/笼子无法成立，请先擦除它。`,
            lv2Title: `第 ${r + 1} 行第 ${c + 1} 列不应是 ${board[r][c]}`,
            lv2Body: `修正后，该格实际上应填入 <b>${puzzle.solution[r][c]}</b>。`
          };
        }
      }
    }

    // 2. Singleton cage or last empty cell in a cage
    for (let k = 0; k < puzzle.cages.length; k++) {
      const cage = puzzle.cages[k];
      let empties = [];
      let sum = 0;
      cage.cells.forEach(function (rc) {
        const v = board[rc[0]][rc[1]];
        if (v === 0) empties.push(rc);
        else sum += v;
      });
      if (empties.length === 1) {
        const rc = empties[0];
        const ans = cage.sum - sum;
        const isSingle = cage.cells.length === 1;
        return {
          kind: 'fill',
          r: rc[0], c: rc[1], val: ans,
          technique: isSingle ? '单格明数' : '笼内求差法',
          clueCells: cage.cells.map(function (p) { return { r: p[0], c: p[1] }; }),
          lv1Title: isSingle ? '先看左上角标注的 1 格笼子' : `观察和为 ${cage.sum} 的笼子`,
          lv1Body: isSingle
            ? `蓝色高亮的笼子只有 1 格，笼顶数字就是答案本身！`
            : `蓝色高亮的笼子只剩最后 1 个空格了，用总和减去已填数字即可直接算出。`,
          lv2Title: `第 ${rc[0] + 1} 行第 ${rc[1] + 1} 列 = ${ans}`,
          lv2Body: isSingle
            ? `该 1 格笼子总和为 ${cage.sum}，因此该格必为 <b>${ans}</b>。`
            : `该笼子总和为 ${cage.sum}，已填数字之和为 ${sum}，所以剩余格 = ${cage.sum} - ${sum} = <b>${ans}</b>。`
        };
      }
    }

    // 3. 10/21/45 Rule (N-rule): a row, col, or box has all cells covered by complete cages inside it except 1 cell!
    const boxTotal = (N * (N + 1)) / 2;
    const units = [];
    for (let r = 0; r < N; r++) {
      const cells = [];
      for (let c = 0; c < N; c++) cells.push([r, c]);
      units.push({ name: `第 ${r + 1} 行`, cells: cells });
    }
    for (let c = 0; c < N; c++) {
      const cells = [];
      for (let r = 0; r < N; r++) cells.push([r, c]);
      units.push({ name: `第 ${c + 1} 列`, cells: cells });
    }
    for (let br = 0; br < N; br += puzzle.boxR) {
      for (let bc = 0; bc < N; bc += puzzle.boxC) {
        const cells = [];
        for (let dr = 0; dr < puzzle.boxR; dr++) {
          for (let dc = 0; dc < puzzle.boxC; dc++) cells.push([br + dr, bc + dc]);
        }
        units.push({ name: `第 ${Math.floor(br / puzzle.boxR) * (N / puzzle.boxC) + Math.floor(bc / puzzle.boxC) + 1} 宫`, cells: cells });
      }
    }

    for (let u = 0; u < units.length; u++) {
      const unit = units[u];
      const unitSet = new Set(unit.cells.map(function (rc) { return rc[0] + ',' + rc[1]; }));
      const insideCages = new Set();
      let outsideCells = [];
      unit.cells.forEach(function (rc) {
        const cid = puzzle.cellToCage[rc[0]][rc[1]];
        const cage = puzzle.cages[cid];
        const allIn = cage.cells.every(function (p) { return unitSet.has(p[0] + ',' + p[1]); });
        if (allIn) insideCages.add(cid);
        else outsideCells.push(rc);
      });
      const emptyOutside = outsideCells.filter(function (rc) { return board[rc[0]][rc[1]] === 0; });
      if (emptyOutside.length === 1) {
        let sumInside = 0;
        insideCages.forEach(function (cid) { sumInside += puzzle.cages[cid].sum; });
        let knownOutside = 0;
        outsideCells.forEach(function (rc) { knownOutside += board[rc[0]][rc[1]]; });
        const target = emptyOutside[0];
        const ans = boxTotal - sumInside - knownOutside;
        return {
          kind: 'fill',
          r: target[0], c: target[1], val: ans,
          technique: `${boxTotal} 法则（满域求差）`,
          clueCells: unit.cells.map(function (p) { return { r: p[0], c: p[1] }; }),
          lv1Title: `对「${unit.name}」使用 ${boxTotal} 法则`,
          lv1Body: `${unit.name}的数字总和恒等于 <b>${boxTotal}</b>。把蓝色区域内完整笼子的和加起来，看看多出或缺少哪一格！`,
          lv2Title: `第 ${target[0] + 1} 行第 ${target[1] + 1} 列 = ${ans}`,
          lv2Body: `${unit.name}总和为 ${boxTotal}，内部完整笼子之和为 ${sumInside}` +
            (knownOutside ? `，其余已填外露格之和为 ${knownOutside}` : '') +
            `，因此该格 = ${boxTotal} - ${sumInside}${knownOutside ? ' - ' + knownOutside : ''} = <b>${ans}</b>。`
        };
      }
    }

    // 4. Naked single combining row/col/box & cage combos
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (board[r][c] !== 0) continue;
        const cands = getCandidatesForCell(board, puzzle, r, c);
        if (cands.length === 1) {
          const cage = puzzle.cages[puzzle.cellToCage[r][c]];
          return {
            kind: 'fill',
            r: r, c: c, val: cands[0],
            technique: '唯一候选数',
            clueCells: cage.cells.map(function (p) { return { r: p[0], c: p[1] }; }),
            lv1Title: `聚焦第 ${r + 1} 行第 ${c + 1} 列所在笼子`,
            lv1Body: `结合所在行、列、宫的已填数字与该笼子（和=${cage.sum}）的合法拆分数，这一格只剩唯一选择！`,
            lv2Title: `第 ${r + 1} 行第 ${c + 1} 列 = ${cands[0]}`,
            lv2Body: `考虑行/列/宫排除后，能凑出笼子和 ${cage.sum} 的数字只剩下 <b>${cands[0]}</b>。`
          };
        }
      }
    }

    // 5. Fallback to first empty cell with most constrained candidates
    let best = null;
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (board[r][c] !== 0) continue;
        const cands = getCandidatesForCell(board, puzzle, r, c);
        if (!best || cands.length < best.cands.length) {
          best = { r: r, c: c, cands: cands };
        }
      }
    }
    if (best) {
      const ans = puzzle.solution[best.r][best.c];
      const cage = puzzle.cages[puzzle.cellToCage[best.r][best.c]];
      return {
        kind: 'fill',
        r: best.r, c: best.c, val: ans,
        technique: '笼组合交叉定位',
        clueCells: cage.cells.map(function (p) { return { r: p[0], c: p[1] }; }),
        lv1Title: `分析第 ${best.r + 1} 行第 ${best.c + 1} 列（候选：${best.cands.join('/')}）`,
        lv1Body: `当前该格所在笼子（和=${cage.sum}）与其他约束交叉后候选较少，试着对比同行/同宫对相邻笼子的占用情况。`,
        lv2Title: `第 ${best.r + 1} 行第 ${best.c + 1} 列 = ${ans}`,
        lv2Body: `综合全局笼子拆分与数独排除约束，该格最终确定为 <b>${ans}</b>。`
      };
    }
    return null;
  }

  // Exact backtracking uniqueness verifier for selftest
  function countSolutions(puzzle, limit) {
    const N = puzzle.size;
    const board = Array.from({ length: N }, function () { return new Array(N).fill(0); });
    const rowMask = new Array(N).fill(0);
    const colMask = new Array(N).fill(0);
    const boxMask = new Array(N).fill(0);
    const cageUsed = new Array(puzzle.cages.length).fill(0);
    const cageSum = new Array(puzzle.cages.length).fill(0);
    const cageRem = puzzle.cages.map(function (c) { return c.cells.length; });
    const maxCount = limit || 2;
    let found = 0;

    function boxId(r, c) {
      return Math.floor(r / puzzle.boxR) * (N / puzzle.boxC) + Math.floor(c / puzzle.boxC);
    }

    function solve() {
      if (found >= maxCount) return;
      // Pick empty cell with fewest candidates (MRV)
      let bestR = -1, bestC = -1, bestCands = null;
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          if (board[r][c] !== 0) continue;
          const b = boxId(r, c);
          const cid = puzzle.cellToCage[r][c];
          const used = rowMask[r] | colMask[c] | boxMask[b] | cageUsed[cid];
          const cage = puzzle.cages[cid];
          const rem = cageRem[cid];
          const need = cage.sum - cageSum[cid];
          const cands = [];
          for (let d = 1; d <= N; d++) {
            if (used & (1 << d)) continue;
            if (rem === 1 && d !== need) continue;
            if (rem > 1 && d >= need) continue;
            cands.push(d);
          }
          if (cands.length === 0) return;
          if (!bestCands || cands.length < bestCands.length) {
            bestR = r; bestC = c; bestCands = cands;
            if (cands.length === 1) break;
          }
        }
        if (bestCands && bestCands.length === 1) break;
      }

      if (bestR === -1) {
        found++;
        return;
      }

      const b = boxId(bestR, bestC);
      const cid = puzzle.cellToCage[bestR][bestC];
      for (let i = 0; i < bestCands.length; i++) {
        const d = bestCands[i];
        const bit = 1 << d;
        board[bestR][bestC] = d;
        rowMask[bestR] |= bit; colMask[bestC] |= bit; boxMask[b] |= bit;
        cageUsed[cid] |= bit; cageSum[cid] += d; cageRem[cid]--;
        solve();
        board[bestR][bestC] = 0;
        rowMask[bestR] ^= bit; colMask[bestC] ^= bit; boxMask[b] ^= bit;
        cageUsed[cid] ^= bit; cageSum[cid] -= d; cageRem[cid]++;
        if (found >= maxCount) return;
      }
    }

    solve();
    return found;
  }

  const TUTORIAL = {
    pages: [
      {
        tag: '基本规则',
        title: '数独规则 + 虚线笼子总和',
        bodyHtml:
          '<p>1. <b>标准数独规则</b>：每行、每列、每个粗线宫内，数字 <code>1~N</code> 不重复。<br>' +
          '2. <b>笼子总和规则</b>：虚线框（笼子）内所有数字相加必须等于左上角的小数字，且<b>同一个笼子内数字不能重复</b>。</p>',
        diagramHtml:
          '<div class="tut-mini-grid" style="grid-template-columns:repeat(2,42px)">' +
          '<div class="tut-cell warn" style="position:relative"><span style="position:absolute;top:1px;left:3px;font-size:9px">3</span>1</div>' +
          '<div class="tut-cell warn">2</div>' +
          '</div>' +
          '<div class="tut-flow"><span>2 格笼子和=3</span><span>⇒</span><span>只能是 1 + 2（不可重复）</span></div>',
        note: '新手建议先从「入门 4×4」练手，熟悉节奏后再挑战 6×6 和 9×9！'
      },
      {
        tag: '黄金突破口',
        title: '背下“唯一拆分组合”直接起飞',
        bodyHtml:
          '<p>有些笼子的总和只有<b>唯一一种不重复数字组合</b>！在 9×9 中：</p>' +
          '<p>• 2 格和=<code>3</code> ⇒ 必为 {1,2}；和=<code>4</code> ⇒ {1,3}<br>' +
          '• 2 格和=<code>16</code> ⇒ {7,9}；和=<code>17</code> ⇒ {8,9}</p>' +
          '<p>点选任意格子时，棋盘下方会自动显示该笼子的<b>合法组合速查条</b>！</p>',
        diagramHtml:
          '<div class="tut-flow"><span class="tut-badge amber">和=17 (2格) ⇒ 必含 8 与 9</span><span>·</span><span class="tut-badge green">和=3 (2格) ⇒ 必含 1 与 2</span></div>',
        note: '即使还不知道 8 和 9 谁在左谁在右，它们所在的同一行/宫里的其他格子已经可以排除 8 和 9 了！'
      },
      {
        tag: '核心必杀技',
        title: '10 / 21 / 45 法则（满域求差）',
        bodyHtml:
          '<p>每行、每列、每宫所有数字之和是固定的：4×4 为 <b>10</b>，6×6 为 <b>21</b>，9×9 为 <b>45</b>！</p>' +
          '<p>当某一宫里几乎所有笼子都完整包在宫内，只<b>探出 1 个孤立格子</b>（或伸进宫内 1 格）时，用 <code>45 - 宫内其他笼子和</code> 就能瞬间求出那一格的数字！</p>',
        diagramHtml:
          '<div class="tut-flow"><span>一宫总和 = 45</span><span>−</span><span>宫内完整笼子总和 = 38</span><span>=</span><span class="tut-badge green">探出格必为 7</span></div>',
        note: '遇到卡壳时点 💡 提示，系统会自动帮你扫描全局哪里能用 10/21/45 法则！'
      },
      {
        tag: '做题习惯',
        title: '善用「笔记模式」记录候选',
        bodyHtml:
          '<p>遇到“这格只能是 2 或 5”时，打开下方的 <b>✏️ 笔记</b> 开关把 2 和 5 记在格子里。当同笼或同行确定了 2，剩下的笔记 5 自动就是答案。</p>',
        diagramHtml:
          '<div class="tut-flow"><span>查看笼组合速查条</span><span>→</span><span>笔记标出候选</span><span>→</span><span>行列/45法则收敛</span></div>',
        note: '选中格子后，同行、同列、同宫以及同笼都会高亮，方便一眼排查冲突。'
      }
    ],
    quickTips: [
      { title: '1. 先扫单格笼和极端和值笼', desc: '1格笼直接填；2格中的 3, 4, 16, 17（或4×4中的 3, 7）锁定两个数字。' },
      { title: '2. 检查每宫/每行的“探出格”', desc: '整宫只有一个格子跨出边界时，用 10/21/45 法则直接算出该格数值。' },
      { title: '3. 盯紧下方的合法组合速查条', desc: '已填数字会让包含冲突数的组合自动变灰划掉，剩下的往往就是唯一答案。' }
    ]
  };

  LogicLab.registerGame({
    id: 'killer-sudoku',
    name: '杀手数独',
    subtitle: '把数独排除法与虚线笼子算术和结合，推理链条更过瘾',
    icon: '🧮',
    category: 'grid',
    skillTag: '算术约束与组合',
    accent: '#f59e0b',
    tutorial: TUTORIAL,
    mount: function (container, api) {
      let tier = '4x4';
      let levelIdx = 0;
      let board = [];
      let notes = [];
      let selected = { r: 0, c: 0 };
      let noteMode = false;
      let history = [];
      let hintHighlights = {};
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
        board = Array.from({ length: p.size }, function () { return new Array(p.size).fill(0); });
        notes = Array.from({ length: p.size }, function () {
          return Array.from({ length: p.size }, function () { return new Set(); });
        });
        selected = { r: 0, c: 0 };
        history = [];
        hintHighlights = {};
        won = false;
        api.clearHint();
        api.setHeaderMeta(`${p.size}×${p.size} · ${p.name}`);
        render();
      }

      function isSolved(p) {
        for (let r = 0; r < p.size; r++) {
          for (let c = 0; c < p.size; c++) {
            if (board[r][c] !== p.solution[r][c]) return false;
          }
        }
        return true;
      }

      function setCellValue(r, c, d) {
        if (won) return;
        const p = currentPuzzle();
        if (noteMode && d > 0) {
          if (board[r][c] > 0) return;
          if (notes[r][c].has(d)) notes[r][c].delete(d);
          else notes[r][c].add(d);
          api.audio.play('tap');
          render();
          return;
        }
        const prev = board[r][c];
        const next = prev === d ? 0 : d;
        if (prev === next) return;
        history.push({ r: r, c: c, prev: prev });
        board[r][c] = next;
        if (next > 0) notes[r][c].clear();
        hintHighlights = {};
        api.clearHint();
        api.audio.play(next > 0 ? 'mark' : 'clear');
        render();

        if (isSolved(p)) {
          won = true;
          const list = tierList();
          api.recordWin({
            levelKey: p.id,
            title: `通关：${p.name}`,
            statsText: `${p.size}×${p.size} 杀手数独`,
            summary: '你结合了数独行列宫排除与笼子加法拆分，零差错填满全盘！',
            onNext: levelIdx < list.length - 1 ? function () { loadLevel(tier, levelIdx + 1); } : null,
            onReplay: function () { loadLevel(tier, levelIdx); }
          });
        }
      }

      function render() {
        const p = currentPuzzle();
        const N = p.size;
        const list = tierList();
        const conflicts = findConflicts(board, p);

        const tierSeg = ['4x4', '6x6', '9x9']
          .map(function (t) {
            const label = t === '4x4' ? '入门 4×4' : t === '6x6' ? '进阶 6×6' : '经典 9×9';
            return `<button type="button" class="g-seg-btn ${tier === t ? 'active' : ''}" data-ks-tier="${t}">${label}</button>`;
          })
          .join('');

        const lvlPills = list
          .map(function (item, idx) {
            const done = api.isLevelCompleted(item.id);
            return `<button type="button" class="lvl-pill ${idx === levelIdx ? 'active' : ''} ${done ? 'done' : ''}" data-ks-lvl="${idx}">${idx + 1}. ${item.name}</button>`;
          })
          .join('');

        const selCid = p.cellToCage[selected.r][selected.c];
        const selVal = board[selected.r][selected.c];
        const selBox = Math.floor(selected.r / p.boxR) * (N / p.boxC) + Math.floor(selected.c / p.boxC);

        let cellsHtml = '';
        for (let r = 0; r < N; r++) {
          for (let c = 0; c < N; c++) {
            const cid = p.cellToCage[r][c];
            const cage = p.cages[cid];
            const isTopLeft = cage.cells[0][0] === r && cage.cells[0][1] === c;
            const curBox = Math.floor(r / p.boxR) * (N / p.boxC) + Math.floor(c / p.boxC);
            const isPeer = r === selected.r || c === selected.c || curBox === selBox || cid === selCid;
            const isSel = r === selected.r && c === selected.c;
            const val = board[r][c];
            const isSame = selVal > 0 && val === selVal && !isSel;
            const isBad = !!conflicts[r + ',' + c];
            const hl = hintHighlights[r + ',' + c] ? 'hint-' + hintHighlights[r + ',' + c] : '';

            // Cage dashed boundaries where neighbor belongs to a different cage
            const wallT = r === 0 || p.cellToCage[r - 1][c] !== cid ? 'ks-cage-wall-t' : '';
            const wallB = r === N - 1 || p.cellToCage[r + 1][c] !== cid ? 'ks-cage-wall-b' : '';
            const wallL = c === 0 || p.cellToCage[r][c - 1] !== cid ? 'ks-cage-wall-l' : '';
            const wallR = c === N - 1 || p.cellToCage[r][c + 1] !== cid ? 'ks-cage-wall-r' : '';

            // Thick box dividers via inline style
            let boxStyle = '';
            if ((c + 1) % p.boxC === 0 && c < N - 1) boxStyle += 'border-right:2px solid var(--text);';
            if ((r + 1) % p.boxR === 0 && r < N - 1) boxStyle += 'border-bottom:2px solid var(--text);';

            let inner = '';
            if (val > 0) {
              inner = `<span class="ks-val" style="font-size:${N === 9 ? 16 : 20}px">${val}</span>`;
            } else if (notes[r][c].size > 0) {
              const nArr = [];
              for (let d = 1; d <= N; d++) {
                nArr.push(`<span>${notes[r][c].has(d) ? d : ''}</span>`);
              }
              inner = `<div class="ks-notes">${nArr.join('')}</div>`;
            }

            cellsHtml += `
              <div class="ks-cell ${isSel ? 'selected' : isPeer ? 'peer' : ''} ${isSame ? 'same-num' : ''} ${isBad ? 'conflict' : ''} ${wallT} ${wallB} ${wallL} ${wallR} ${hl}"
                   data-r="${r}" data-c="${c}" style="${boxStyle}">
                ${isTopLeft ? `<span class="ks-cage-sum">${cage.sum}</span>` : ''}
                ${inner}
              </div>
            `;
          }
        }

        // Cage combination helper bar
        const curCage = p.cages[selCid];
        const combos = getSumCombos(curCage.sum, curCage.cells.length, N);
        const unitUsed = new Set();
        for (let i = 0; i < N; i++) {
          if (board[selected.r][i] > 0) unitUsed.add(board[selected.r][i]);
          if (board[i][selected.c] > 0) unitUsed.add(board[i][selected.c]);
        }
        const cageFilled = [];
        curCage.cells.forEach(function (rc) {
          if (board[rc[0]][rc[1]] > 0) cageFilled.push(board[rc[0]][rc[1]]);
        });

        const comboPills = combos.slice(0, 10).map(function (arr) {
          // A combo is ruled out if any already-filled digit in this cage is missing from arr
          const missingFilled = cageFilled.some(function (fv) { return arr.indexOf(fv) === -1; });
          return `<span class="ks-combo-pill ${missingFilled ? 'ruled-out' : ''}">${arr.join('+')}</span>`;
        }).join('') + (combos.length > 10 ? `<span style="font-size:11px;color:var(--text-muted)">等${combos.length}种</span>` : '');

        // Keypad
        const keysHtml =
          Array.from({ length: N })
            .map(function (_, i) {
              const d = i + 1;
              return `<button type="button" class="num-key" data-ks-num="${d}">${d}</button>`;
            })
            .join('') +
          `<button type="button" class="num-key action" id="ks-erase">擦除</button>`;

        container.innerHTML = `
          <div class="g-bar">
            <div class="g-seg">${tierSeg}</div>
            <button type="button" class="btn-secondary btn-sm" id="ks-reset">↻ 重置</button>
          </div>
          <div class="g-level-pills">${lvlPills}</div>
          <div class="ks-grid-wrap">
            <div class="ks-grid" style="grid-template-columns:repeat(${N},1fr)">${cellsHtml}</div>
          </div>
          <div class="ks-combo-bar">
            <span style="font-weight:800;color:var(--amber)">和=${curCage.sum} (${curCage.cells.length}格):</span>
            ${comboPills}
          </div>
          <div class="g-panel" style="display:flex;flex-direction:column;gap:8px;">
            <div class="g-bar">
              <button type="button" class="btn-secondary btn-sm ${noteMode ? 'active' : ''}" id="ks-note-toggle" style="${noteMode ? 'background:var(--accent);color:#fff;border-color:var(--accent)' : ''}">
                ✏️ 笔记模式：${noteMode ? '开' : '关'}
              </button>
              <button type="button" class="btn-secondary btn-sm" id="ks-undo" ${history.length ? '' : 'disabled'}>↩ 撤销</button>
            </div>
            <div class="num-keypad" style="grid-template-columns:repeat(${N <= 4 ? 5 : N <= 6 ? 7 : 5},1fr)">${keysHtml}</div>
          </div>
        `;

        container.querySelectorAll('[data-ks-tier]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            api.audio.play('tap');
            loadLevel(btn.dataset.ksTier, 0);
          });
        });
        container.querySelectorAll('[data-ks-lvl]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            api.audio.play('tap');
            loadLevel(tier, Number(btn.dataset.ksLvl));
          });
        });
        container.querySelector('#ks-reset').addEventListener('click', function () {
          api.audio.play('tap');
          loadLevel(tier, levelIdx);
        });
        container.querySelectorAll('.ks-cell').forEach(function (cell) {
          cell.addEventListener('click', function () {
            selected = { r: Number(cell.dataset.r), c: Number(cell.dataset.c) };
            api.audio.play('tap');
            render();
          });
        });
        container.querySelectorAll('[data-ks-num]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            setCellValue(selected.r, selected.c, Number(btn.dataset.ksNum));
          });
        });
        container.querySelector('#ks-erase').addEventListener('click', function () {
          if (board[selected.r][selected.c] > 0) setCellValue(selected.r, selected.c, 0);
          else if (notes[selected.r][selected.c].size > 0) {
            notes[selected.r][selected.c].clear();
            api.audio.play('clear');
            render();
          }
        });
        container.querySelector('#ks-note-toggle').addEventListener('click', function () {
          noteMode = !noteMode;
          api.audio.play('tap');
          render();
        });
        container.querySelector('#ks-undo').addEventListener('click', function () {
          if (!history.length) return;
          const last = history.pop();
          board[last.r][last.c] = last.prev;
          hintHighlights = {};
          api.clearHint();
          api.audio.play('clear');
          render();
        });
      }

      loadLevel('4x4', 0);

      return {
        getHint: function (level) {
          const p = currentPuzzle();
          const h = findNextHint(board, p);
          if (!h) return null;
          hintHighlights = {};
          if (level === 1) {
            h.clueCells.forEach(function (pt) { hintHighlights[pt.r + ',' + pt.c] = 'clue'; });
            selected = { r: h.r, c: h.c };
            render();
            return { level: 1, technique: h.technique, title: h.lv1Title, body: h.lv1Body };
          }
          h.clueCells.forEach(function (pt) { hintHighlights[pt.r + ',' + pt.c] = 'clue'; });
          hintHighlights[h.r + ',' + h.c] = h.kind === 'mistake' ? 'danger' : 'target';
          selected = { r: h.r, c: h.c };
          render();
          return {
            level: 2,
            technique: h.technique,
            title: h.lv2Title,
            body: h.lv2Body,
            applyLabel: h.kind === 'mistake' ? `帮我改为 ${h.val}` : `帮我填入 ${h.val}`,
            apply: function () {
              const prevMode = noteMode;
              noteMode = false;
              board[h.r][h.c] = 0; // force overwrite if mistake
              setCellValue(h.r, h.c, h.val);
              noteMode = prevMode;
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
      PUZZLES: PUZZLES,
      countSolutions: countSolutions
    }
  });
})(window);
