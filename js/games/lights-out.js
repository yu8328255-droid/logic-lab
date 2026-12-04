(function (global) {
  'use strict';
  const LogicLab = global.LogicLab;

  function toggleCell(grid, size, r, c) {
    const dirs = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]];
    dirs.forEach(function (d) {
      const nr = r + d[0];
      const nc = c + d[1];
      if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
        grid[nr][nc] = grid[nr][nc] ? 0 : 1;
      }
    });
  }

  function cloneGrid(grid) {
    return grid.map(function (row) { return row.slice(); });
  }

  function isAllOff(grid) {
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c]) return false;
      }
    }
    return true;
  }

  // Exact GF(2) Linear Algebra Optimal Solver (Gaussian Elimination to RREF + nullspace search)
  // Returns array of { r, c } representing the minimum-click solution from `grid`, or null if unsolvable.
  function solveOptimal(grid, size) {
    const N = size * size;
    // Build augmented matrix [A | b] where A[i][j] = 1 iff pressing cell j flips cell i
    const M = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const i = r * size + c;
        const row = new Uint8Array(N + 1);
        [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) {
          const nr = r + d[0];
          const nc = c + d[1];
          if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
            row[nr * size + nc] = 1;
          }
        });
        row[N] = grid[r][c] ? 1 : 0;
        M.push(row);
      }
    }

    const pivotColForRow = new Array(N).fill(-1);
    let rIdx = 0;
    const isPivotCol = new Array(N).fill(false);

    for (let col = 0; col < N && rIdx < N; col++) {
      let sel = -1;
      for (let r = rIdx; r < N; r++) {
        if (M[r][col] === 1) { sel = r; break; }
      }
      if (sel === -1) continue;
      if (sel !== rIdx) {
        const tmp = M[sel];
        M[sel] = M[rIdx];
        M[rIdx] = tmp;
      }
      pivotColForRow[rIdx] = col;
      isPivotCol[col] = true;

      for (let r = 0; r < N; r++) {
        if (r !== rIdx && M[r][col] === 1) {
          for (let k = col; k <= N; k++) {
            M[r][k] ^= M[rIdx][k];
          }
        }
      }
      rIdx++;
    }

    // Check consistency
    for (let r = rIdx; r < N; r++) {
      if (M[r][N] === 1) return null;
    }

    // Particular solution (free variables = 0)
    const x0 = new Uint8Array(N);
    for (let r = 0; r < rIdx; r++) {
      x0[pivotColForRow[r]] = M[r][N];
    }

    // Nullspace basis vectors
    const freeCols = [];
    for (let col = 0; col < N; col++) {
      if (!isPivotCol[col]) freeCols.push(col);
    }

    const basis = freeCols.map(function (fc) {
      const vec = new Uint8Array(N);
      vec[fc] = 1;
      for (let r = 0; r < rIdx; r++) {
        if (M[r][fc] === 1) vec[pivotColForRow[r]] = 1;
      }
      return vec;
    });

    // Enumerate all 2^(freeCols.length) combinations (freeCols.length <= 4 for size <= 5!)
    let bestVec = x0;
    let bestWeight = x0.reduce(function (s, v) { return s + v; }, 0);
    const totalComb = 1 << basis.length;
    for (let mask = 1; mask < totalComb; mask++) {
      const cand = x0.slice();
      for (let b = 0; b < basis.length; b++) {
        if (mask & (1 << b)) {
          for (let i = 0; i < N; i++) cand[i] ^= basis[b][i];
        }
      }
      let w = 0;
      for (let i = 0; i < N; i++) w += cand[i];
      if (w < bestWeight) {
        bestWeight = w;
        bestVec = cand;
      }
    }

    const presses = [];
    for (let i = 0; i < N; i++) {
      if (bestVec[i]) presses.push({ r: Math.floor(i / size), c: i % size });
    }
    return presses;
  }

  function generateSolvableBoard(size, minPresses) {
    const grid = Array.from({ length: size }, function () { return new Array(size).fill(0); });
    const count = minPresses || (size === 3 ? 4 : size === 4 ? 6 : 8);
    const chosen = new Set();
    while (chosen.size < count) {
      chosen.add(Math.floor(Math.random() * size * size));
    }
    chosen.forEach(function (idx) {
      toggleCell(grid, size, Math.floor(idx / size), idx % size);
    });
    if (isAllOff(grid)) {
      toggleCell(grid, size, 0, 0);
    }
    return grid;
  }

  const PRESETS = {
    3: [
      { name: '十字闪烁', grid: [[0, 1, 0], [1, 1, 1], [0, 1, 0]] },
      { name: '四角亮灯', grid: [[1, 0, 1], [0, 0, 0], [1, 0, 1]] },
      { name: '满盘皆亮', grid: [[1, 1, 1], [1, 1, 1], [1, 1, 1]] }
    ],
    4: [
      { name: '中心方阵', grid: [[0, 0, 0, 0], [0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0]] },
      { name: '对角阶梯', grid: [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]] },
      { name: '满盘挑战', grid: [[1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1]] }
    ],
    5: [
      { name: '追灯入门', grid: [[1, 0, 1, 0, 1], [1, 1, 0, 1, 1], [0, 0, 1, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]] },
      { name: '菱形光环', grid: [[0, 0, 1, 0, 0], [0, 1, 0, 1, 0], [1, 0, 0, 0, 1], [0, 1, 0, 1, 0], [0, 0, 1, 0, 0]] },
      { name: '5×5 全亮', grid: [[1, 1, 1, 1, 1], [1, 1, 1, 1, 1], [1, 1, 1, 1, 1], [1, 1, 1, 1, 1], [1, 1, 1, 1, 1]] }
    ]
  };

  const TUTORIAL = {
    pages: [
      {
        tag: '基本规则',
        title: '点一盏灯，上下左右跟着一起翻转',
        bodyHtml:
          '<p>点击任意一个格子，会同时翻转<b>它自己以及上下左右相邻格子</b>的亮灭状态（亮的熄灭，灭的变亮）。</p>' +
          '<p>目标：让棋盘上的<b>所有灯全部熄灭</b>！</p>',
        diagramHtml:
          '<div class="tut-mini-grid" style="grid-template-columns:repeat(3,34px)">' +
          '<div class="tut-cell"></div><div class="tut-cell warn">💡</div><div class="tut-cell"></div>' +
          '<div class="tut-cell warn">💡</div><div class="tut-cell fill">👆</div><div class="tut-cell warn">💡</div>' +
          '<div class="tut-cell"></div><div class="tut-cell warn">💡</div><div class="tut-cell"></div>' +
          '</div>',
        note: '斜角格子不会被翻转，只有“十字形”的最多 5 个格子会受影响。'
      },
      {
        tag: '两大定律',
        title: '顺序无关 + 点两次等于没点',
        bodyHtml:
          '<p>这是关灯游戏最反直觉却最有用的两条数学性质：</p>' +
          '<p>1. <b>顺序完全无关</b>：先按 A 再按 B，和先按 B 再按 A，最终结果 100% 一样！<br>' +
          '2. <b>按两次抵消</b>：任何格子按偶数次等于白按，所以最优解里每个格子<b>最多按 1 次</b>。</p>',
        diagramHtml:
          '<div class="tut-flow"><span class="tut-badge sky">A → B = B → A</span><span>·</span><span class="tut-badge amber">按 2 次 = 按 0 次</span></div>',
        note: '也就是说，你永远不需要“为了撤销影响而反复折腾顺序”，只需思考“哪些格子被点过奇数次”。'
      },
      {
        tag: '万能通法',
        title: '必学神技：逐行追灯法 (Chase the Lights)',
        bodyHtml:
          '<p>不管局面多乱，用这个固定步骤从上往下扫：</p>' +
          '<p>• 看<b>第 1 行</b>哪盏灯还亮着，就点击它<b>正下方（第 2 行）</b>的格子把它熄灭；<br>' +
          '• 接着看<b>第 2 行</b>还亮的灯，点它<b>正下方（第 3 行）</b>的格子……<br>' +
          '• 这样一路追到最后一行，上面所有行就已经全灭了！</p>',
        diagramHtml:
          '<div class="tut-flow"><span>第 r 行某格亮💡</span><span>⇒</span><span>点击正下方 (r+1, c)</span><span>⇒</span><span class="tut-badge green">第 r 行全灭！</span></div>',
        note: '如果在第 5 行（最后一行）还剩几盏灯没灭，只需在第 1 行对应位置点一下“修正种子”（例如 5×5 里若底行剩 10001 则点顶行 11000），再追一遍即可全灭！'
      },
      {
        tag: '最优步数',
        title: '内置 GF(2) 线性代数最优求解器',
        bodyHtml:
          '<p>本 App 内置了精确的二元域矩阵求逆算法！无论你把棋盘点成什么样，点击 💡 提示，Lv.1 会告诉你<b>当前最少还需几步</b>，Lv.2 会直接指明最佳落点。</p>',
        diagramHtml:
          '<div class="tut-flow"><span>自由尝试</span><span>+</span><span>追灯法清上行</span><span>+</span><span>最优步数对照</span></div>',
        note: '试着只用与“参考最优步数”相等的步数通关吧！'
      }
    ],
    quickTips: [
      { title: '1. 看到十字亮灯直接点中心', desc: '这是最基础的 1 步全灭图形。' },
      { title: '2. 乱了就用“逐行追灯法”', desc: '从第 1 行到倒数第 2 行，只要上一行正上方有亮灯，就点下面那一格，能把问题高度压缩到最后一行。' },
      { title: '3. 利用对称性', desc: '对称的初始图形（如全亮、四角亮），其最优点击方案通常也是上下左右对称的！' }
    ]
  };

  LogicLab.registerGame({
    id: 'lights-out',
    name: '关灯游戏',
    subtitle: '十字翻转熄灭全盘灯光，体会奇偶性与矩阵逆推之美',
    icon: '💡',
    category: 'planning',
    skillTag: '奇偶逆推与线性规划',
    accent: '#eab308',
    tutorial: TUTORIAL,
    mount: function (container, api) {
      let size = 3;
      let presetIdx = 0; // -1 means random
      let grid = [];
      let startGrid = [];
      let moves = [];
      let parMoves = 0;
      let hintCell = null;
      let won = false;

      function loadBoard(newSize, newPresetIdx) {
        if (newSize) size = newSize;
        presetIdx = typeof newPresetIdx === 'number' ? newPresetIdx : 0;
        if (presetIdx >= 0 && PRESETS[size] && PRESETS[size][presetIdx]) {
          grid = cloneGrid(PRESETS[size][presetIdx].grid);
        } else {
          presetIdx = -1;
          grid = generateSolvableBoard(size);
        }
        startGrid = cloneGrid(grid);
        moves = [];
        const opt = solveOptimal(grid, size);
        parMoves = opt ? opt.length : 0;
        hintCell = null;
        won = false;
        api.clearHint();
        updateMeta();
        render();
      }

      function updateMeta() {
        const label = presetIdx >= 0 ? PRESETS[size][presetIdx].name : '随机关卡';
        api.setHeaderMeta(`${size}×${size} · ${label} · ${moves.length}/${parMoves}步`);
      }

      function press(r, c) {
        if (won) return;
        toggleCell(grid, size, r, c);
        moves.push({ r: r, c: c });
        hintCell = null;
        api.clearHint();
        api.audio.play('tap');
        updateMeta();
        render();

        if (isAllOff(grid)) {
          won = true;
          const isRandom = presetIdx < 0;
          const hasNextPreset = !isRandom && presetIdx < PRESETS[size].length - 1;
          api.recordWin({
            levelKey: isRandom ? `lo-${size}-rand` : `lo-${size}-${presetIdx}`,
            title: '全盘熄灯成功！',
            statsText: `${size}×${size} · 用了 ${moves.length} 步（最优参考 ${parMoves} 步）`,
            summary: '在十字翻转下，操作顺序无关且按两次互相抵消，核心在于找准奇偶平衡！',
            nextLabel: hasNextPreset ? '下一关 →' : '再来一题随机局 →',
            onNext: function () {
              if (hasNextPreset) loadBoard(size, presetIdx + 1);
              else loadBoard(size, -1);
            },
            onReplay: function () {
              grid = cloneGrid(startGrid);
              moves = [];
              won = false;
              updateMeta();
              render();
            }
          });
        }
      }

      function render() {
        const sizeBar = [3, 4, 5]
          .map(function (s) {
            const label = s === 3 ? '入门 3×3' : s === 4 ? '进阶 4×4' : '经典 5×5';
            return `<button type="button" class="g-seg-btn ${size === s ? 'active' : ''}" data-lo-size="${s}">${label}</button>`;
          })
          .join('');

        const pills =
          PRESETS[size]
            .map(function (p, idx) {
              const done = api.isLevelCompleted(`lo-${size}-${idx}`);
              return `<button type="button" class="lvl-pill ${presetIdx === idx ? 'active' : ''} ${done ? 'done' : ''}" data-lo-p="${idx}">${idx + 1}. ${p.name}</button>`;
            })
            .join('') +
          `<button type="button" class="lvl-pill ${presetIdx === -1 ? 'active' : ''}" data-lo-p="-1">🎲 随机生成</button>`;

        let cellsHtml = '';
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            const on = !!grid[r][c];
            const hl = hintCell && hintCell.r === r && hintCell.c === c ? 'hint-target' : '';
            cellsHtml += `<button type="button" class="lo-cell ${on ? 'on' : ''} ${hl}" data-r="${r}" data-c="${c}" aria-label="${r + 1}行${c + 1}列">${on ? '💡' : ''}</button>`;
          }
        }

        container.innerHTML = `
          <div class="g-bar">
            <div class="g-seg">${sizeBar}</div>
            <button type="button" class="btn-secondary btn-sm" id="lo-reset">↻ 还原初始</button>
          </div>
          <div class="g-level-pills">${pills}</div>
          <div class="g-panel" style="display:flex;flex-direction:column;gap:12px;">
            <div class="lo-board" style="grid-template-columns:repeat(${size},1fr)">${cellsHtml}</div>
            <div class="g-bar" style="font-size:12.5px;color:var(--text-muted)">
              <span>已走 <b>${moves.length}</b> 步 · 初始最优 <b>${parMoves}</b> 步</span>
              <button type="button" class="btn-secondary btn-sm" id="lo-undo" ${moves.length ? '' : 'disabled'}>↩ 撤销</button>
            </div>
          </div>
        `;

        container.querySelectorAll('[data-lo-size]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            api.audio.play('tap');
            loadBoard(Number(btn.dataset.loSize), 0);
          });
        });
        container.querySelectorAll('[data-lo-p]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            api.audio.play('tap');
            loadBoard(size, Number(btn.dataset.loP));
          });
        });
        container.querySelector('#lo-reset').addEventListener('click', function () {
          grid = cloneGrid(startGrid);
          moves = [];
          hintCell = null;
          won = false;
          api.clearHint();
          api.audio.play('tap');
          updateMeta();
          render();
        });
        container.querySelector('#lo-undo').addEventListener('click', function () {
          if (!moves.length || won) return;
          const last = moves.pop();
          toggleCell(grid, size, last.r, last.c);
          hintCell = null;
          api.clearHint();
          api.audio.play('clear');
          updateMeta();
          render();
        });
        container.querySelectorAll('.lo-cell').forEach(function (btn) {
          btn.addEventListener('click', function () {
            press(Number(btn.dataset.r), Number(btn.dataset.c));
          });
        });
      }

      loadBoard(3, 0);

      return {
        getHint: function (level) {
          if (won) return null;
          const opt = solveOptimal(grid, size);
          if (!opt || !opt.length) return null;

          // Prefer picking a cell that also chases a lit cell above if available, else first optimal press
          let pick = opt[0];
          for (let i = 0; i < opt.length; i++) {
            if (opt[i].r > 0 && grid[opt[i].r - 1][opt[i].c] === 1) {
              pick = opt[i];
              break;
            }
          }

          if (level === 1) {
            hintCell = null;
            render();
            // Check if chasing lights applies
            let chaseRow = -1;
            for (let r = 0; r < size - 1; r++) {
              if (grid[r].some(function (v) { return v === 1; })) { chaseRow = r; break; }
            }
            const chaseTip =
              chaseRow >= 0
                ? `<br>💡 可试试「逐行追灯法」：观察第 ${chaseRow + 1} 行亮着的灯，点击它正下方的格子来熄灭上面这一行。`
                : '<br>💡 上方各行已灭，只需根据对称/矩阵余数调整首行种子即可。';
            return {
              level: 1,
              technique: 'GF(2) 最优步数诊断',
              title: `当前局势最少只需 ${opt.length} 步即可全灭`,
              body: `点击顺序完全不影响结果，当前剩余最优步数为 <b>${opt.length}</b> 步。${chaseTip}`
            };
          }

          hintCell = pick;
          render();
          return {
            level: 2,
            technique: 'GF(2) 精确最优解',
            title: `推荐点击第 ${pick.r + 1} 行第 ${pick.c + 1} 列`,
            body: `在剩余的 ${opt.length} 步最优方案中，点击 <b>(${pick.r + 1}, ${pick.c + 1})</b>（绿色高亮）可以直接使局面再逼近全灭 1 步。`,
            applyLabel: `帮我点击 (${pick.r + 1}, ${pick.c + 1})`,
            apply: function () { press(pick.r, pick.c); }
          };
        },
        clearHintHighlight: function () {
          hintCell = null;
          render();
        },
        unmount: function () {}
      };
    },
    _testHelpers: {
      toggleCell: toggleCell,
      solveOptimal: solveOptimal,
      isAllOff: isAllOff,
      generateSolvableBoard: generateSolvableBoard
    }
  });
})(window);
