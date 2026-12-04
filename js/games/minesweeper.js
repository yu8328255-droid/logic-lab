(function (global) {
  'use strict';
  const LogicLab = global.LogicLab;

  const MODES = {
    easy: { label: '入门 8×8·10雷', rows: 8, cols: 8, mines: 10 },
    medium: { label: '进阶 10×10·18雷', rows: 10, cols: 10, mines: 18 },
    hard: { label: '挑战 12×12·28雷', rows: 12, cols: 12, mines: 28 }
  };

  const TUTORIAL = {
    pages: [
      {
        tag: '基础规则',
        title: '数字告诉你周围 8 格有几颗雷',
        bodyHtml:
          '<p>点击安全格会显示数字 <code>1~8</code>，代表它周围紧邻的<b>最多 8 个格子</b>里一共有几颗地雷；若是 <code>0</code> 则自动展开一片安全区。</p>' +
          '<p><b>首击绝对安全</b>，且本版确保从头到尾 100% 无需盲猜！</p>',
        diagramHtml:
          '<div class="tut-mini-grid" style="grid-template-columns:repeat(3,32px)">' +
          '<div class="tut-cell">🚩</div><div class="tut-cell dim">1</div><div class="tut-cell dim">0</div>' +
          '<div class="tut-cell dim">1</div><div class="tut-cell fill">1</div><div class="tut-cell dim">0</div>' +
          '<div class="tut-cell dim">0</div><div class="tut-cell dim">0</div><div class="tut-cell dim">0</div>' +
          '</div>',
        note: '长按格子或切换底部「🚩 插旗」模式即可标记地雷；点击已满足雷数的数字可一键展开周围安全格！'
      },
      {
        tag: '基础定式',
        title: '满雷插旗 & 满旗展开',
        bodyHtml:
          '<p><b>1. 满雷定式</b>：某数字等于周围未翻开格数（含旗）时，那些未开格<b>全都是雷</b>！</p>' +
          '<p><b>2. 满旗定式</b>：某数字周围已经插够了对应数量的旗子，其余未翻开格<b>全部安全</b>！</p>',
        diagramHtml:
          '<div class="tut-flow"><span class="tut-badge rose">「1」只剩1个未开格 ⇒ 必雷🚩</span><span>·</span><span class="tut-badge green">「2」周围已有2旗 ⇒ 其余必安全</span></div>',
        note: '这是扫雷中 70% 的推进来源，先扫一遍边界上的数字 1 和角落。'
      },
      {
        tag: '进阶神技',
        title: '集合减法消元（1-1 与 1-2 定式）',
        bodyHtml:
          '<p>当两个相邻数字共享部分未知格时，把两个集合相减！</p>' +
          '<p>经典 <b>1-2 定式</b>：墙边并排 <code>1</code> 和 <code>2</code>，<code>1</code> 覆盖左2格（恰1雷），<code>2</code> 覆盖全部3格（共2雷），两者相减得：<b>最右边多出来的第3格必为雷</b>，左边最外侧也往往随之锁定！</p>',
        diagramHtml:
          '<div class="tut-mini-grid" style="grid-template-columns:repeat(3,34px)">' +
          '<div class="tut-cell ok">安全</div><div class="tut-cell">?</div><div class="tut-cell bad">🚩</div>' +
          '<div class="tut-cell dim">1</div><div class="tut-cell dim">2</div><div class="tut-cell dim">1</div>' +
          '</div>',
        note: '在 💡 提示 Lv.1 中，系统会自动把正在做减法的两个“线索数字”用蓝框标出来！'
      },
      {
        tag: '无猜保证',
        title: '真卡住时还有「局部枚举」与「全局雷数」',
        bodyHtml:
          '<p>本关生成的棋盘已经由内置逻辑求解器严格检验：每一步都能靠<b>单格、双格消元、连通域枚举或剩余总雷数</b>推出来，绝不会出现只能 50% 蒙的死局。</p>',
        diagramHtml:
          '<div class="tut-flow"><span>单格定式</span><span>→</span><span>集合减法</span><span>→</span><span>连通域反证</span><span>→</span><span>总雷数收尾</span></div>',
        note: '如果发现插旗插错了导致矛盾，提示系统会第一时间标红提醒你修正。'
      }
    ],
    quickTips: [
      { title: '1. 善用数字双击/点击和弦展开', desc: '当数字周围旗子数等于数字本身时，直接点击该数字即可快速打开所有周围未插旗格子。' },
      { title: '2. 看墙边的 1-1 与 1-2', desc: '贴着边界或已开空白区的 1-1 往往让第3格安全；1-2 往往让多出来的那1格必雷。' },
      { title: '3. 残局数一数总剩余雷数', desc: '顶部显示的剩余雷数也是重要逻辑条件：如果只剩 1 颗雷且某区块必含 1 雷，其余无关格全安全！' }
    ]
  };

  LogicLab.registerGame({
    id: 'minesweeper',
    name: '无猜扫雷',
    subtitle: '首击安全、全程 100% 逻辑可解，告别二选一运气局',
    icon: '💣',
    category: 'grid',
    skillTag: '布尔约束与消元',
    accent: '#f43f5e',
    tutorial: TUTORIAL,
    mount: function (container, api) {
      const Solver = global.MinesweeperSolver;
      let mode = 'easy';
      let rows = 8;
      let cols = 8;
      let mineCount = 10;
      let firstClick = true;
      let mines = [];
      let numbers = [];
      let revealed = [];
      let flagged = [];
      let flagMode = false;
      let gameOver = false;
      let won = false;
      let hintHighlights = {}; // idx -> 'clue'|'target'|'danger'

      function reset(newMode) {
        if (newMode && MODES[newMode]) mode = newMode;
        const cfg = MODES[mode];
        rows = cfg.rows;
        cols = cfg.cols;
        mineCount = cfg.mines;
        const total = rows * cols;
        firstClick = true;
        mines = new Uint8Array(total);
        numbers = new Uint8Array(total);
        revealed = new Uint8Array(total);
        flagged = new Uint8Array(total);
        gameOver = false;
        won = false;
        hintHighlights = {};
        api.clearHint();
        api.setHeaderMeta(`${cfg.label} · 剩余 ${mineCount} 雷`);
        render();
      }

      function floodReveal(startIdx) {
        const neighbors = Solver.buildNeighbors(rows, cols);
        const queue = [startIdx];
        while (queue.length) {
          const cur = queue.shift();
          if (revealed[cur] || flagged[cur] || mines[cur]) continue;
          revealed[cur] = 1;
          if (numbers[cur] === 0) {
            const nb = neighbors[cur];
            for (let i = 0; i < nb.length; i++) {
              if (!revealed[nb[i]] && !flagged[nb[i]]) queue.push(nb[i]);
            }
          }
        }
      }

      function checkWin() {
        const total = rows * cols;
        let revCount = 0;
        for (let i = 0; i < total; i++) {
          if (revealed[i]) revCount++;
        }
        return revCount === total - mineCount;
      }

      function countFlags() {
        let f = 0;
        for (let i = 0; i < flagged.length; i++) if (flagged[i]) f++;
        return f;
      }

      function updateMeta() {
        const cfg = MODES[mode];
        api.setHeaderMeta(`${cfg.label} · 剩余 ${mineCount - countFlags()} 雷`);
      }

      function revealCell(idx) {
        if (gameOver || won || flagged[idx]) return;
        hintHighlights = {};
        api.clearHint();

        if (firstClick) {
          firstClick = false;
          const startR = Math.floor(idx / cols);
          const startC = idx % cols;
          const gen = Solver.generateNoGuessBoard(rows, cols, mineCount, startR, startC);
          mines = gen.mines;
          numbers = gen.nums;
          floodReveal(idx);
          api.audio.play('tap');
          updateMeta();
          render();
          if (checkWin()) handleWin();
          return;
        }

        if (revealed[idx]) {
          // Chord if satisfied
          if (numbers[idx] > 0) {
            const nb = Solver.buildNeighbors(rows, cols)[idx];
            let fCount = 0;
            for (let i = 0; i < nb.length; i++) if (flagged[nb[i]]) fCount++;
            if (fCount === numbers[idx]) {
              let hitMine = false;
              let changed = false;
              for (let i = 0; i < nb.length; i++) {
                const n = nb[i];
                if (!revealed[n] && !flagged[n]) {
                  if (mines[n]) hitMine = true;
                  else { floodReveal(n); changed = true; }
                }
              }
              if (hitMine) { triggerLose(idx); return; }
              if (changed) {
                api.audio.play('tap');
                updateMeta();
                render();
                if (checkWin()) handleWin();
              }
            }
          }
          return;
        }

        if (mines[idx]) {
          triggerLose(idx);
          return;
        }

        floodReveal(idx);
        api.audio.play('tap');
        updateMeta();
        render();
        if (checkWin()) handleWin();
      }

      function toggleFlag(idx) {
        if (gameOver || won || revealed[idx] || firstClick) return;
        hintHighlights = {};
        api.clearHint();
        flagged[idx] = flagged[idx] ? 0 : 1;
        api.audio.play(flagged[idx] ? 'mark' : 'clear');
        updateMeta();
        render();
      }

      function triggerLose(hitIdx) {
        gameOver = true;
        for (let i = 0; i < mines.length; i++) {
          if (mines[i]) revealed[i] = 1;
        }
        hintHighlights = {};
        hintHighlights[hitIdx] = 'danger';
        api.audio.play('error');
        render();
        api.toast('踩到地雷了！点击「重开一局」再来');
      }

      function handleWin() {
        won = true;
        for (let i = 0; i < mines.length; i++) {
          if (mines[i]) flagged[i] = 1;
        }
        render();
        const cfg = MODES[mode];
        api.recordWin({
          levelKey: mode,
          title: '全盘排雷成功！',
          statsText: cfg.label,
          summary: '在 100% 无猜的逻辑棋盘上，你没有靠运气就找出了全部安全格！',
          onReplay: function () { reset(); }
        });
      }

      function render() {
        const modeBar = Object.keys(MODES)
          .map(function (k) {
            const label = k === 'easy' ? '入门 8×8' : k === 'medium' ? '进阶 10×10' : '挑战 12×12';
            return `<button type="button" class="g-seg-btn ${mode === k ? 'active' : ''}" data-ms-mode="${k}">${label}</button>`;
          })
          .join('');

        const cellSize = cols <= 8 ? 38 : cols <= 10 ? 31 : 26;
        let cellsHtml = '';
        for (let i = 0; i < rows * cols; i++) {
          const isRev = !!revealed[i];
          const isFlag = !!flagged[i];
          const isMine = !!mines[i];
          const num = numbers[i];
          const hl = hintHighlights[i] ? 'hint-' + hintHighlights[i] : '';
          let cls = 'ms-cell ' + hl;
          let txt = '';
          if (isRev) {
            cls += ' revealed';
            if (isMine) {
              cls += ' mine-hit';
              txt = '💣';
            } else if (num > 0) {
              cls += ' ms-n' + num;
              txt = String(num);
            }
          } else if (isFlag) {
            cls += ' covered flagged';
            txt = '🚩';
          } else {
            cls += ' covered';
          }
          cellsHtml += `<div class="${cls}" data-idx="${i}" style="width:${cellSize}px;height:${cellSize}px;font-size:${Math.round(cellSize * 0.5)}px">${txt}</div>`;
        }

        container.innerHTML = `
          <div class="g-bar">
            <div class="g-seg">${modeBar}</div>
            <button type="button" class="btn-secondary btn-sm" id="ms-reset">↻ 重开</button>
          </div>
          <div class="g-panel" style="display:flex;justify-content:center;overflow-x:auto;">
            <div class="ms-board" style="grid-template-columns:repeat(${cols},${cellSize}px)">${cellsHtml}</div>
          </div>
          <div class="g-panel g-bar">
            <div class="g-seg">
              <button type="button" class="g-seg-btn ${!flagMode ? 'active' : ''}" data-fmode="0">⛏️ 翻开格</button>
              <button type="button" class="g-seg-btn ${flagMode ? 'active' : ''}" data-fmode="1">🚩 插旗标雷</button>
            </div>
            <span style="font-size:12px;color:var(--text-muted)">长按可快捷插旗</span>
          </div>
        `;

        container.querySelectorAll('[data-ms-mode]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            api.audio.play('tap');
            reset(btn.dataset.msMode);
          });
        });
        container.querySelector('#ms-reset').addEventListener('click', function () {
          api.audio.play('tap');
          reset();
        });
        container.querySelectorAll('[data-fmode]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            flagMode = btn.dataset.fmode === '1';
            api.audio.play('tap');
            render();
          });
        });

        let pressTimer = null;
        let longPressed = false;
        const boardEl = container.querySelector('.ms-board');
        boardEl.addEventListener('pointerdown', function (e) {
          const cell = e.target.closest('.ms-cell');
          if (!cell) return;
          const idx = Number(cell.dataset.idx);
          longPressed = false;
          if (!revealed[idx]) {
            pressTimer = setTimeout(function () {
              longPressed = true;
              toggleFlag(idx);
            }, 360);
          }
        });
        boardEl.addEventListener('pointerup', function (e) {
          if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; }
          const cell = e.target.closest('.ms-cell');
          if (!cell || longPressed) return;
          const idx = Number(cell.dataset.idx);
          if (flagMode && !revealed[idx]) toggleFlag(idx);
          else revealCell(idx);
        });
        boardEl.addEventListener('pointercancel', function () {
          if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; }
        });
        boardEl.addEventListener('contextmenu', function (e) {
          e.preventDefault();
          const cell = e.target.closest('.ms-cell');
          if (cell) toggleFlag(Number(cell.dataset.idx));
        });
      }

      reset('easy');

      return {
        getHint: function (level) {
          if (gameOver || won) return null;
          if (firstClick) {
            const center = Math.floor(rows / 2) * cols + Math.floor(cols / 2);
            hintHighlights = {};
            hintHighlights[center] = 'target';
            render();
            return {
              level: level,
              technique: '安全首击',
              title: level === 1 ? '任意点击开局即可' : '点击中心格打开安全区',
              body: '无猜版保证第一次点击绝对安全，建议点中间区域更容易打开大片空白。',
              applyLabel: level >= 2 ? '帮我点开中心格' : null,
              apply: level >= 2 ? function () { revealCell(center); } : null
            };
          }

          // Check wrong flags first
          for (let i = 0; i < mines.length; i++) {
            if (flagged[i] && !mines[i]) {
              hintHighlights = {};
              hintHighlights[i] = 'danger';
              render();
              const r = Math.floor(i / cols) + 1;
              const c = (i % cols) + 1;
              return {
                level: level,
                technique: '错误标旗检查',
                title: `第 ${r} 行第 ${c} 列的旗子插错了`,
                body: `红框标记的格子并不是地雷，请取消旗帜后再继续推理。`,
                applyLabel: level >= 2 ? '帮我拔掉错旗' : null,
                apply: level >= 2 ? function () { toggleFlag(i); } : null
              };
            }
          }

          const stateArr = new Uint8Array(rows * cols);
          for (let i = 0; i < stateArr.length; i++) {
            if (revealed[i]) stateArr[i] = 1;
            else if (flagged[i]) stateArr[i] = 2;
          }
          const hint = Solver.findDeduction(rows, cols, mineCount, numbers, stateArr);

          if (!hint) return null;

          const ruleLabel = {
            trivial: '单格基础推理',
            global: '全局剩余雷数',
            subset: '双格集合减法消元',
            tank: '连通域枚举推演',
            'global-tank': '全局雷数耦合推演'
          }[hint.rule] || '逻辑推演';

          const isMine = hint.safe.length === 0 && hint.mines.length > 0;
          const targets = isMine ? hint.mines : hint.safe;

          hintHighlights = {};
          if (level === 1) {
            (hint.sources || []).forEach(function (idx) { hintHighlights[idx] = 'clue'; });
            render();
            return {
              level: 1,
              technique: ruleLabel,
              title: '先观察蓝色高亮的数字线索',
              body: `这里可以运用「<b>${ruleLabel}</b>」：比较蓝框数字周边剩余未开格与雷数关系，你能推出下一步吗？`
            };
          }

          (hint.sources || []).forEach(function (idx) { hintHighlights[idx] = 'clue'; });
          targets.forEach(function (idx) {
            hintHighlights[idx] = isMine ? 'danger' : 'target';
          });
          render();
          return {
            level: 2,
            technique: ruleLabel,
            title: isMine ? `锁定 ${targets.length} 颗必雷` : `锁定 ${targets.length} 个安全格`,
            body: hint.reason || '根据周边约束推导出确定格。',
            applyLabel: isMine ? '帮我插旗标雷' : '帮我安全翻开',
            apply: function () {
              if (isMine) {
                targets.forEach(function (idx) { if (!flagged[idx] && !revealed[idx]) flagged[idx] = 1; });
                api.audio.play('mark');
              } else {
                targets.forEach(function (idx) { if (!revealed[idx] && !flagged[idx] && !mines[idx]) floodReveal(idx); });
                api.audio.play('tap');
              }
              hintHighlights = {};
              updateMeta();
              render();
              if (checkWin()) handleWin();
            }
          };
        },
        clearHintHighlight: function () {
          hintHighlights = {};
          render();
        },
        unmount: function () {}
      };
    }
  });
})(window);
