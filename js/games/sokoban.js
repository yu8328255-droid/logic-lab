(function (global) {
  'use strict';
  const LogicLab = global.LogicLab;

  // Legend: # wall, ' ' floor, . goal, $ box, * box on goal, @ player, + player on goal
  const LEVELS = [
    // --- 入门 (4关) ---
    {
      id: 's1-1', tier: 'easy', name: '直推入位',
      map: [
        '######',
        '#    #',
        '#@$ .#',
        '#    #',
        '######'
      ],
      solution: 'RR'
    },
    {
      id: 's1-2', tier: 'easy', name: '绕后推箱',
      map: [
        '######',
        '#   .#',
        '# $$ #',
        '# @  #',
        '#  . #',
        '######'
      ],
      solution: 'ULURRDD'
    },
    {
      id: 's1-3', tier: 'easy', name: '转角避坑',
      map: [
        '#######',
        '# .   #',
        '#  $  #',
        '# @$  #',
        '#   . #',
        '#######'
      ],
      solution: 'RURDUUL'
    },
    {
      id: 's1-4', tier: 'easy', name: '依次让路',
      map: [
        '#######',
        '#  . .#',
        '#  $# #',
        '# $@$ #',
        '#  .  #',
        '#######'
      ],
      solution: 'UDRDRUUDDLLLLURURD'
    },
    // --- 进阶 (4关) ---
    {
      id: 's2-1', tier: 'medium', name: '先远后近',
      map: [
        '#######',
        '#. .  #',
        '# $$  #',
        '#  @$ #',
        '#  # .#',
        '#######'
      ],
      solution: 'RURDLLLUDRRUULLDDRU'
    },
    {
      id: 's2-2', tier: 'medium', name: '四方归位',
      map: [
        '#######',
        '#  .  #',
        '# .$. #',
        '# $@$ #',
        '#  $  #',
        '#  .  #',
        '#######'
      ],
      solution: 'DUUDDLUDRRU'
    },
    {
      id: 's2-3', tier: 'medium', name: '仓库腾挪',
      map: [
        '#######',
        '#..   #',
        '#  $  #',
        '# $@$ #',
        '# .   #',
        '#######'
      ],
      solution: 'DRUULRRULLDLDLU'
    },
    {
      id: 's2-4', tier: 'medium', name: '双廊换位',
      map: [
        '########',
        '#  . . #',
        '# $##$ #',
        '#  @   #',
        '#  $   #',
        '#   .  #',
        '########'
      ],
      solution: 'LULURLDDRRRRUDLLLDRURD'
    },
    // --- 挑战 (4关) ---
    {
      id: 's3-1', tier: 'hard', name: '中心枢纽',
      map: [
        '########',
        '# .  . #',
        '#  $$  #',
        '#  @   #',
        '#  $$  #',
        '# .  . #',
        '########'
      ],
      solution: 'ULURRLDDRRULDLURULDDDURRDDLLURURD'
    },
    {
      id: 's3-2', tier: 'hard', name: '三箱排序',
      map: [
        '########',
        '#...   #',
        '# ###$ #',
        '# $ $  #',
        '#     @#',
        '########'
      ],
      solution: 'LUURULLLLRRRRDDDLLLURDRUURULLLRRRDDDLLLLLURRRDRUURULL'
    },
    {
      id: 's3-3', tier: 'hard', name: '绕柱归仓',
      map: [
        '########',
        '# . .  #',
        '# $# $ #',
        '#   @  #',
        '#  $#$ #',
        '#  . . #',
        '########'
      ],
      solution: 'LDURRDUURULDDLLLU'
    },
    {
      id: 's3-4', tier: 'hard', name: '终极仓库',
      map: [
        '########',
        '#  . . #',
        '# $ #$ #',
        '# .$$. #',
        '#  @   #',
        '########'
      ],
      solution: 'RRUUDDLLUUDRLLLUURD'
    }
  ];

  const DIR_DELTA = {
    U: { dr: -1, dc: 0, arrow: '↑', name: '上' },
    D: { dr: 1, dc: 0, arrow: '↓', name: '下' },
    L: { dr: 0, dc: -1, arrow: '←', name: '左' },
    R: { dr: 0, dc: 1, arrow: '→', name: '右' }
  };

  function parseMap(mapLines) {
    const H = mapLines.length;
    const W = mapLines[0].length;
    const walls = Array.from({ length: H }, function () { return new Array(W).fill(false); });
    const goals = Array.from({ length: H }, function () { return new Array(W).fill(false); });
    const boxes = new Set();
    let player = { r: 0, c: 0 };

    for (let r = 0; r < H; r++) {
      for (let c = 0; c < W; c++) {
        const ch = mapLines[r][c];
        if (ch === '#') walls[r][c] = true;
        if (ch === '.' || ch === '*' || ch === '+') goals[r][c] = true;
        if (ch === '$' || ch === '*') boxes.add(r + ',' + c);
        if (ch === '@' || ch === '+') player = { r: r, c: c };
      }
    }
    return { H: H, W: W, walls: walls, goals: goals, boxes: boxes, player: player };
  }

  function stepState(state, dirChar) {
    const d = DIR_DELTA[dirChar];
    if (!d) return null;
    const nr = state.player.r + d.dr;
    const nc = state.player.c + d.dc;
    if (nr < 0 || nr >= state.H || nc < 0 || nc >= state.W || state.walls[nr][nc]) return null;
    const key = nr + ',' + nc;
    const newBoxes = new Set(state.boxes);
    let pushed = false;
    if (newBoxes.has(key)) {
      const br = nr + d.dr;
      const bc = nc + d.dc;
      const bKey = br + ',' + bc;
      if (br < 0 || br >= state.H || bc < 0 || bc >= state.W || state.walls[br][bc] || newBoxes.has(bKey)) {
        return null;
      }
      newBoxes.delete(key);
      newBoxes.add(bKey);
      pushed = true;
    }
    return {
      H: state.H, W: state.W, walls: state.walls, goals: state.goals,
      boxes: newBoxes, player: { r: nr, c: nc }, pushed: pushed
    };
  }

  function isSolvedState(state) {
    let allOnGoal = true;
    state.boxes.forEach(function (k) {
      const parts = k.split(',');
      if (!state.goals[Number(parts[0])][Number(parts[1])]) allOnGoal = false;
    });
    return allOnGoal;
  }

  // Real-time Deadlock Detector: checks corner deadlocks & continuous wall-edge deadlocks
  function detectDeadlocks(state) {
    const dead = [];
    state.boxes.forEach(function (k) {
      const parts = k.split(',');
      const r = Number(parts[0]);
      const c = Number(parts[1]);
      if (state.goals[r][c]) return;

      const wU = state.walls[r - 1] && state.walls[r - 1][c];
      const wD = state.walls[r + 1] && state.walls[r + 1][c];
      const wL = state.walls[r][c - 1];
      const wR = state.walls[r][c + 1];

      // 1. Corner Deadlock
      if ((wU || wD) && (wL || wR)) {
        dead.push({
          r: r, c: c,
          reason: '角落死锁：箱子被推入墙角且不在目标点，永远无法再推出。'
        });
        return;
      }

      // 2. Horizontal wall-edge deadlock (against top or bottom wall with no goal & no gap along span)
      if (wU || wD) {
        const wallRow = wU ? r - 1 : r + 1;
        let left = c;
        let hasGoal = false;
        let blockedBoth = true;
        while (left > 0 && !state.walls[r][left - 1]) {
          left--;
          if (state.goals[r][left]) hasGoal = true;
          if (!state.walls[wallRow][left]) { blockedBoth = false; break; }
        }
        let right = c;
        while (blockedBoth && right < state.W - 1 && !state.walls[r][right + 1]) {
          right++;
          if (state.goals[r][right]) hasGoal = true;
          if (!state.walls[wallRow][right]) { blockedBoth = false; break; }
        }
        if (blockedBoth && !hasGoal) {
          dead.push({
            r: r, c: c,
            reason: '贴墙死锁：箱子贴在整段无目标点的墙边上，只能左右滑行却无法离开这堵墙！'
          });
          return;
        }
      }

      // 3. Vertical wall-edge deadlock
      if (wL || wR) {
        const wallCol = wL ? c - 1 : c + 1;
        let top = r;
        let hasGoal = false;
        let blockedBoth = true;
        while (top > 0 && !state.walls[top - 1][c]) {
          top--;
          if (state.goals[top][c]) hasGoal = true;
          if (!state.walls[top][wallCol]) { blockedBoth = false; break; }
        }
        let bot = r;
        while (blockedBoth && bot < state.H - 1 && !state.walls[bot + 1][c]) {
          bot++;
          if (state.goals[bot][c]) hasGoal = true;
          if (!state.walls[bot][wallCol]) { blockedBoth = false; break; }
        }
        if (blockedBoth && !hasGoal) {
          dead.push({
            r: r, c: c,
            reason: '贴墙死锁：箱子贴在整段无目标点的竖墙边上，无法脱离该列！'
          });
        }
      }
    });
    return dead;
  }

  // Bounded BFS solver from current state (max ~12000 states)
  function bfsSolve(startState, maxNodes) {
    if (isSolvedState(startState)) return '';
    const limit = maxNodes || 12000;
    function encode(st) {
      const b = Array.from(st.boxes).sort().join(';');
      return st.player.r + ',' + st.player.c + '|' + b;
    }
    const queue = [{ state: startState, path: '' }];
    const visited = new Set([encode(startState)]);
    const dirs = ['U', 'D', 'L', 'R'];
    let head = 0;

    while (head < queue.length && visited.size < limit) {
      const cur = queue[head++];
      for (let i = 0; i < 4; i++) {
        const d = dirs[i];
        const next = stepState(cur.state, d);
        if (!next) continue;
        if (next.pushed && detectDeadlocks(next).length > 0) continue;
        const nPath = cur.path + d;
        if (isSolvedState(next)) return nPath;
        const code = encode(next);
        if (!visited.has(code)) {
          visited.add(code);
          queue.push({ state: next, path: nPath });
        }
      }
    }
    return null;
  }

  const TUTORIAL = {
    pages: [
      {
        tag: '基本规则',
        title: '只能向前“推”，不能向后“拉”',
        bodyHtml:
          '<p>在屏幕下方用方向键，或在棋盘上<b>直接滑动手指</b>控制主角上下左右移动。</p>' +
          '<p>你只能<b>推动</b>面前的 1 个箱子（不能一次推两个箱子，也不能拉箱子）。把全部箱子推到绿色目标点 🟢 上即通关！</p>',
        diagramHtml:
          '<div class="tut-flow"><span>🧑 → 📦 → 🟢</span><span>✓ 可以推</span><span>·</span><span>🧑 → 📦 📦</span><span>✗ 推不动</span></div>',
        note: '走错随时可以点「↩ 撤销」一步步退回，不需要重头再来！'
      },
      {
        tag: '三大死锁',
        title: '学会预判死局，才算真正会玩推箱子',
        bodyHtml:
          '<p>以下三种情况只要出现（且箱子不在目标点上），这局就<b>永远推不出来</b>了：</p>' +
          '<p>1. <b>角落死锁</b>：箱子被推到两面墙夹角里；<br>' +
          '2. <b>贴墙死锁</b>：箱子贴上一整段没有任何目标点的长墙；<br>' +
          '3. <b>双箱抱团</b>：两个箱子挨着贴在墙边，谁也推不动谁。</p>',
        diagramHtml:
          '<div class="tut-mini-grid" style="grid-template-columns:repeat(3,34px)">' +
          '<div class="tut-cell dim">#</div><div class="tut-cell dim">#</div><div class="tut-cell dim">#</div>' +
          '<div class="tut-cell dim">#</div><div class="tut-cell bad">📦</div><div class="tut-cell"></div>' +
          '<div class="tut-cell dim">#</div><div class="tut-cell"></div><div class="tut-cell"></div>' +
          '</div>' +
          '<div class="tut-flow"><span class="tut-badge rose">墙角死锁！App 会实时弹窗提醒你撤销</span></div>',
        note: '本游戏自带「实时死锁检测器」，一旦推入绝境会立刻红色报警并给出 1 键撤销按钮。'
      },
      {
        tag: '逆向拆解',
        title: '高手心法：从终点目标点“倒推”顺序',
        bodyHtml:
          '<p>别看到箱子就乱推！先看<b>绿色目标点</b>：</p>' +
          '<p>• 如果某个目标点在狭长通道最深处，那它必须<b>最先被推进去</b>，否则外面的箱子会堵住路线；<br>' +
          '• 推动前先在脑中确认：<b>我推完这步，人还能不能绕到箱子另一侧？</b></p>',
        diagramHtml:
          '<div class="tut-flow"><span>最深处目标点</span><span>→</span><span>优先送入</span><span>→</span><span>避免堵死出口</span></div>',
        note: '《先远后近》和《三箱排序》两关就是专门训练“先后顺序”的经典题！'
      },
      {
        tag: '智能求助',
        title: '实时路径求解器 + 撤销试错',
        bodyHtml:
          '<p>点右上角 💡 提示：</p>' +
          '<p>• 如果你已经陷入死锁，系统会先帮你指出是哪个箱子死锁；<br>' +
          '• 否则 Lv.1 给出下一步子目标方向，Lv.2 会用实时 BFS 搜索算出接下来的精确走法并高亮！</p>',
        diagramHtml:
          '<div class="tut-flow"><span>手势滑屏 / 按键</span><span>+</span><span>死锁预警</span><span>+</span><span>BFS 路径提示</span></div>',
        note: '勇敢去试不同的推法，善用「撤销」对比不同顺序的结果。'
      }
    ],
    quickTips: [
      { title: '1. 推之前先看“落点是不是墙边”', desc: '一旦把箱子贴上墙，它就再也无法离开那堵墙了——先确认那条墙边上到底有没有目标点！' },
      { title: '2. 永远不要堵死唯一通道', desc: '把一个箱子推到门口或走廊中间之前，想想另一个箱子还要不要从这里经过。' },
      { title: '3. 警惕死锁报警条', desc: '屏幕出现红色死锁提醒时不要继续硬推，直接点「↩ 撤销上一步」退回分叉口即可。' }
    ]
  };

  LogicLab.registerGame({
    id: 'sokoban',
    name: '推箱子',
    subtitle: '步步为营的前瞻规划，在死锁前预见正确推箱顺序',
    icon: '📦',
    category: 'planning',
    skillTag: '死锁预判与逆向规划',
    accent: '#ea580c',
    tutorial: TUTORIAL,
    mount: function (container, api) {
      let tier = 'easy';
      let levelIdx = 0;
      let state = null;
      let history = [];
      let hintBoxes = {}; // "r,c" -> 'danger' | 'target'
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
        state = parseMap(lvl.map);
        history = [];
        hintBoxes = {};
        won = false;
        api.clearHint();
        api.setHeaderMeta(`${lvl.name} · 0 步`);
        render();
      }

      function move(dirChar) {
        if (won) return;
        const next = stepState(state, dirChar);
        if (!next) return;
        history.push(state);
        state = next;
        hintBoxes = {};
        api.clearHint();
        const lvl = currentLevel();
        api.setHeaderMeta(`${lvl.name} · ${history.length} 步`);
        api.audio.play(next.pushed ? 'mark' : 'tap');
        render();

        if (isSolvedState(state)) {
          won = true;
          const list = tierList();
          api.recordWin({
            levelKey: lvl.id,
            title: `仓库整理完成：${lvl.name}`,
            statsText: `共走了 ${history.length} 步`,
            summary: '你合理安排了推箱先后顺序，成功避开全部死锁陷阱！',
            onNext: levelIdx < list.length - 1 ? function () { loadLevel(tier, levelIdx + 1); } : null,
            onReplay: function () { loadLevel(tier, levelIdx); }
          });
        }
      }

      function undo() {
        if (!history.length || won) return;
        state = history.pop();
        hintBoxes = {};
        api.clearHint();
        const lvl = currentLevel();
        api.setHeaderMeta(`${lvl.name} · ${history.length} 步`);
        api.audio.play('clear');
        render();
      }

      function render() {
        const lvl = currentLevel();
        const list = tierList();
        const deadlocks = detectDeadlocks(state);
        const deadSet = new Set(deadlocks.map(function (d) { return d.r + ',' + d.c; }));

        const tierSeg = ['easy', 'medium', 'hard']
          .map(function (t) {
            const label = t === 'easy' ? '入门 1-4' : t === 'medium' ? '进阶 5-8' : '挑战 9-12';
            return `<button type="button" class="g-seg-btn ${tier === t ? 'active' : ''}" data-sk-tier="${t}">${label}</button>`;
          })
          .join('');

        const lvlPills = list
          .map(function (l, idx) {
            const done = api.isLevelCompleted(l.id);
            return `<button type="button" class="lvl-pill ${idx === levelIdx ? 'active' : ''} ${done ? 'done' : ''}" data-sk-lvl="${idx}">${idx + 1}. ${l.name}</button>`;
          })
          .join('');

        const cellSize = state.W <= 6 ? 44 : state.W <= 7 ? 40 : 35;
        let boardHtml = '';
        for (let r = 0; r < state.H; r++) {
          for (let c = 0; c < state.W; c++) {
            const key = r + ',' + c;
            const isWall = state.walls[r][c];
            const isGoal = state.goals[r][c];
            const hasBox = state.boxes.has(key);
            const isPlayer = state.player.r === r && state.player.c === c;
            const hl = hintBoxes[key] ? 'hint-' + hintBoxes[key] : deadSet.has(key) ? 'hint-danger' : '';

            let cls = 'soko-tile ' + hl;
            let txt = '';
            if (isWall) cls += ' wall';
            else if (isPlayer) { cls += ' player'; txt = '🧑'; }
            else if (hasBox && isGoal) { cls += ' box-goal'; txt = '📦'; }
            else if (hasBox) { cls += ' box'; txt = '📦'; }
            else if (isGoal) { cls += ' goal'; txt = '🟢'; }
            else cls += ' floor';

            boardHtml += `<div class="${cls}" style="width:${cellSize}px;height:${cellSize}px;font-size:${Math.round(cellSize * 0.52)}px">${txt}</div>`;
          }
        }

        const deadlockBar = deadlocks.length
          ? `<div class="soko-deadlock-bar">
              <span>⚠️ ${deadlocks[0].reason}</span>
              <button type="button" class="btn-danger-outline btn-sm" id="sk-dead-undo">↩ 撤销</button>
            </div>`
          : '';

        container.innerHTML = `
          <div class="g-bar">
            <div class="g-seg">${tierSeg}</div>
            <button type="button" class="btn-secondary btn-sm" id="sk-reset">↻ 重置</button>
          </div>
          <div class="g-level-pills">${lvlPills}</div>
          ${deadlockBar}
          <div class="g-panel" style="display:flex;flex-direction:column;align-items:center;gap:8px;">
            <div class="soko-board" id="sk-board" style="grid-template-columns:repeat(${state.W},${cellSize}px)">${boardHtml}</div>
            <div style="font-size:11.5px;color:var(--text-muted)">👆 可直接在棋盘上滑屏移动，或用下方方向键</div>
          </div>
          <div class="g-panel" style="display:flex;flex-direction:column;gap:10px;align-items:center;">
            <div class="soko-dpad">
              <div></div>
              <button type="button" class="soko-pad-btn" data-dir="U" aria-label="上">▲</button>
              <div></div>
              <button type="button" class="soko-pad-btn" data-dir="L" aria-label="左">◀</button>
              <button type="button" class="soko-pad-btn" data-dir="D" aria-label="下">▼</button>
              <button type="button" class="soko-pad-btn" data-dir="R" aria-label="右">▶</button>
            </div>
            <div class="g-btn-row">
              <button type="button" class="btn-secondary btn-sm" id="sk-undo" ${history.length ? '' : 'disabled'}>↩ 撤销上一步 (${history.length})</button>
            </div>
          </div>
        `;

        container.querySelectorAll('[data-sk-tier]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            api.audio.play('tap');
            loadLevel(btn.dataset.skTier, 0);
          });
        });
        container.querySelectorAll('[data-sk-lvl]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            api.audio.play('tap');
            loadLevel(tier, Number(btn.dataset.skLvl));
          });
        });
        container.querySelector('#sk-reset').addEventListener('click', function () {
          api.audio.play('tap');
          loadLevel(tier, levelIdx);
        });
        container.querySelector('#sk-undo').addEventListener('click', undo);
        const deadUndo = container.querySelector('#sk-dead-undo');
        if (deadUndo) deadUndo.addEventListener('click', undo);

        container.querySelectorAll('[data-dir]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            move(btn.dataset.dir);
          });
        });

        // Touch swipe on board
        const boardEl = container.querySelector('#sk-board');
        let sx = 0, sy = 0;
        boardEl.addEventListener('pointerdown', function (e) {
          sx = e.clientX;
          sy = e.clientY;
        });
        boardEl.addEventListener('pointerup', function (e) {
          const dx = e.clientX - sx;
          const dy = e.clientY - sy;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
          if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'R' : 'L');
          else move(dy > 0 ? 'D' : 'U');
        });
      }

      loadLevel('easy', 0);

      return {
        getHint: function (level) {
          if (won) return null;
          const dead = detectDeadlocks(state);
          if (dead.length) {
            hintBoxes = {};
            hintBoxes[dead[0].r + ',' + dead[0].c] = 'danger';
            render();
            return {
              level: level,
              technique: '死锁诊断',
              title: '当前局面已出现死锁，需退回几步',
              body: `${dead[0].reason} 建议点击「↩ 撤销上一步」退回到推送该箱子之前。`,
              applyLabel: level >= 2 && history.length ? '帮我撤销上一步' : null,
              apply: level >= 2 && history.length ? undo : null
            };
          }

          let path = bfsSolve(state, 12000);
          if (!path && history.length === 0) {
            path = currentLevel().solution;
          }
          if (!path) {
            return {
              level: level,
              technique: '状态空间过高 / 已偏离',
              title: '当前状态距离过关较远或已有隐性死锁',
              body: '可能已经把某个箱子挡住了其他箱子的路径，建议点「↩ 撤销」退回几步或「↻ 重置」重新规划顺序。'
            };
          }

          const firstDir = path[0];
          const preview = path.slice(0, Math.min(5, path.length)).split('').map(function (ch) {
            return DIR_DELTA[ch].arrow;
          }).join(' ');

          if (level === 1) {
            return {
              level: 1,
              technique: '子目标规划',
              title: `当前距过关还需 ${path.length} 步`,
              body: `优先往 <b>${DIR_DELTA[firstDir].name} (${DIR_DELTA[firstDir].arrow})</b> 方向移动走位。推动箱子前记得确认箱子对面与侧面不会贴死墙边！`
            };
          }

          return {
            level: 2,
            technique: 'BFS 最短路径指引',
            title: `接下来 ${Math.min(5, path.length)} 步建议：${preview}`,
            body: `从当前位置出发，最短还需 <b>${path.length}</b> 步即可全箱入位。按顺序走：<code>${preview}</code> …`,
            applyLabel: `帮我走一步 (${DIR_DELTA[firstDir].arrow})`,
            apply: function () { move(firstDir); }
          };
        },
        clearHintHighlight: function () {
          hintBoxes = {};
          render();
        },
        unmount: function () {}
      };
    },
    _testHelpers: {
      LEVELS: LEVELS,
      parseMap: parseMap,
      stepState: stepState,
      isSolvedState: isSolvedState,
      detectDeadlocks: detectDeadlocks
    }
  });
})(window);
