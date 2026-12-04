(function (global) {
  'use strict';
  const LogicLab = global.LogicLab;

  function scoreGuess(secret, guess) {
    let A = 0;
    let B = 0;
    for (let i = 0; i < secret.length; i++) {
      if (guess[i] === secret[i]) {
        A++;
      } else if (secret.indexOf(guess[i]) !== -1) {
        B++;
      }
    }
    return { A: A, B: B };
  }

  function generateAllCodes(len) {
    const res = [];
    const used = new Array(10).fill(false);
    const cur = new Array(len);
    function dfs(pos) {
      if (pos === len) {
        res.push(cur.join(''));
        return;
      }
      for (let d = 0; d <= 9; d++) {
        if (used[d]) continue;
        used[d] = true;
        cur[pos] = String(d);
        dfs(pos + 1);
        used[d] = false;
      }
    }
    dfs(0);
    return res;
  }

  function filterCandidates(len, history) {
    const all = generateAllCodes(len);
    return all.filter(function (code) {
      for (let i = 0; i < history.length; i++) {
        const sc = scoreGuess(code, history[i].guess);
        if (sc.A !== history[i].A || sc.B !== history[i].B) return false;
      }
      return true;
    });
  }

  function analyzeCandidates(len, candidates) {
    if (!candidates.length) return { fixedPositions: [], mustHave: [], mustNot: [] };
    const fixedPositions = [];
    for (let pos = 0; pos < len; pos++) {
      const ch = candidates[0][pos];
      if (candidates.every(function (c) { return c[pos] === ch; })) {
        fixedPositions.push({ pos: pos, digit: ch });
      }
    }
    const mustHave = [];
    const mustNot = [];
    for (let d = 0; d <= 9; d++) {
      const ds = String(d);
      const inAll = candidates.every(function (c) { return c.indexOf(ds) !== -1; });
      const inNone = candidates.every(function (c) { return c.indexOf(ds) === -1; });
      if (inAll) mustHave.push(ds);
      if (inNone) mustNot.push(ds);
    }
    return { fixedPositions: fixedPositions, mustHave: mustHave, mustNot: mustNot };
  }

  function pickSmartSuggestion(len, candidates, history) {
    if (candidates.length <= 2) return candidates[0];
    if (history.length === 0) {
      return len === 3 ? '123' : len === 4 ? '1234' : '12345';
    }
    // Sample up to 60 candidates to pick one that partitions remaining candidates most evenly
    const pool = candidates.length > 60 ? candidates.slice(0, 60) : candidates;
    let bestCode = pool[0];
    let bestWorst = Infinity;
    for (let i = 0; i < pool.length; i++) {
      const probe = pool[i];
      const buckets = {};
      let worst = 0;
      for (let j = 0; j < pool.length; j++) {
        const sc = scoreGuess(pool[j], probe);
        const key = sc.A + 'A' + sc.B + 'B';
        buckets[key] = (buckets[key] || 0) + 1;
        if (buckets[key] > worst) worst = buckets[key];
      }
      if (worst < bestWorst) {
        bestWorst = worst;
        bestCode = probe;
      }
    }
    return bestCode;
  }

  function randomSecret(len) {
    const digits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
    for (let i = digits.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = digits[i];
      digits[i] = digits[j];
      digits[j] = tmp;
    }
    return digits.slice(0, len).join('');
  }

  function buildHint(len, history, level, applyCallback) {
    const candidates = filterCandidates(len, history);
    const info = analyzeCandidates(len, candidates);

    if (history.length === 0) {
      const starter = len === 3 ? '123' : len === 4 ? '1234' : '12345';
      return {
        level: level,
        technique: '信息最大化开局',
        title: level === 1 ? '先用一组互不重复的数字探路' : `推荐首轮试探：${starter}`,
        body:
          level === 1
            ? `现在还没有任何反馈。记住规则：<b>${len} 位数字互不重复</b>。第一轮随意选 ${len} 个常见数字即可，目的是尽可能筛掉一批数字。`
            : `建议直接试探 <b>${starter}</b>：如果得到 <code>0A0B</code>，这 ${len} 个数字就能一次性全部排除！`,
        applyLabel: `填入 ${starter}`,
        apply: level >= 2 ? function () { applyCallback(starter); } : null
      };
    }

    if (level === 1) {
      const parts = [`当前与历史反馈完全矛盾排除后，还剩 <b>${candidates.length}</b> 种可能密码。`];
      if (info.fixedPositions.length) {
        parts.push(
          '位置已唯一确定的有：' +
            info.fixedPositions
              .map(function (f) { return `第 ${f.pos + 1} 位=<b>${f.digit}</b>`; })
              .join('、') +
            '。'
        );
      }
      if (info.mustHave.length) {
        parts.push(`必定包含数字：<span class="tut-badge green">${info.mustHave.join('、')}</span>`);
      }
      if (info.mustNot.length) {
        parts.push(`可彻底排除数字：<span class="tut-badge rose">${info.mustNot.join('、')}</span>`);
      }
      parts.push('💡 试着利用下方「草稿标记条」把必含/排除的数字标出来，再拼凑下一次试探。');
      return {
        level: 1,
        technique: '解空间交集排除',
        title: `剩余 ${candidates.length} 个候选解`,
        body: parts.join('<br>')
      };
    }

    const suggestion = pickSmartSuggestion(len, candidates, history);
    let reason = `在当前剩余的 ${candidates.length} 个合法解中，`;
    if (candidates.length === 1) {
      reason = `结合前面所有反馈，只剩下 <b>唯一解 ${suggestion}</b>！`;
    } else if (info.fixedPositions.length) {
      reason +=
        '通过对比各次 A/B 数量变化，可锁定 ' +
        info.fixedPositions.map(function (f) { return `第${f.pos + 1}位为${f.digit}`; }).join('、') +
        `；综合信息熵拆分，下一轮推荐试探 <b>${suggestion}</b>。`;
    } else {
      reason += `推荐提交 <b>${suggestion}</b>，它能最大程度把剩余候选集合拆分成更小的分支，快速锁定答案。`;
    }

    return {
      level: 2,
      technique: candidates.length === 1 ? '唯一解收敛' : '极小化极大信息拆分',
      title: candidates.length === 1 ? `答案已锁定：${suggestion}` : `建议试探：${suggestion}`,
      body: reason,
      applyLabel: `填入 ${suggestion}`,
      apply: function () { applyCallback(suggestion); }
    };
  }

  const TUTORIAL = {
    pages: [
      {
        tag: '基本规则',
        title: '看懂 1A2B：A 与 B 代表什么？',
        bodyHtml:
          '<p>系统会生成一组<b>互不重复</b>的神秘数字（默认 4 位）。你每次提交猜测后，会获得 <code>XA YB</code> 反馈：</p>' +
          '<p><span class="tut-badge green">A（位置+数字全对）</span>：数字存在，且所在位数完全正确。</p>' +
          '<p><span class="tut-badge amber">B（数字对但位置错）</span>：数字确实在密码中，但放错了位置。</p>',
        diagramHtml:
          '<div class="tut-flow"><span>答案 <code>5 2 8 1</code></span><span>vs</span><span>猜测 <code>5 8 1 9</code></span></div>' +
          '<div class="tut-mini-grid" style="grid-template-columns:repeat(4,34px)">' +
          '<div class="tut-cell ok">5</div><div class="tut-cell warn">8</div><div class="tut-cell warn">1</div><div class="tut-cell dim">9</div>' +
          '</div>' +
          '<div class="tut-flow"><span class="tut-badge green">1A (5位置对)</span><span class="tut-badge amber">2B (8和1错位)</span></div>',
        note: '如果 4 位数字恰好满足 A+B = 4，说明这 4 个数字已经找齐了，接下来只需调整顺序！'
      },
      {
        tag: '排除法',
        title: '神级开局：0A0B 批量排除法',
        bodyHtml:
          '<p>新手最容易忽略的是：<b>0A0B 反而是极好的反馈！</b>因为它直接帮你毙掉了全部猜过的数字。</p>' +
          '<p>用 <code>1234</code> 试探得到 <code>0A0B</code>，再用 <code>5678</code> 试探——这相当于两步就扫清了 8 个数字的分布。</p>',
        diagramHtml:
          '<div class="tut-flow"><span><code>1234</code> → <span class="tut-badge rose">0A0B</span></span><span>⇒</span><span>1,2,3,4 全部划掉！</span></div>' +
          '<div class="tut-flow"><span>剩下只可能从 <code>0,5,6,7,8,9</code> 中选</span></div>',
        note: '记得点击输入区上方的「0-9 草稿标记条」，灰掉确定不存在的数字，大脑负担立刻减半。'
      },
      {
        tag: '核心技巧',
        title: '控制变量：单步替换对比法',
        bodyHtml:
          '<p>当你有一组反馈不错的结果，试着<b>只改动其中 1 个数字</b>再猜一次，就能立刻判断新旧两个数字的归属：</p>' +
          '<p>例如 <code>1234 → 1A1B</code>，把 <code>4</code> 换成 <code>5</code> 后变成 <code>1235 → 2A1B</code>，说明 <code>5</code> 一定在第 4 位且 <code>4</code> 不在密码中！</p>',
        diagramHtml:
          '<div class="tut-flow"><code>123<b style="color:var(--rose)">4</b></code> (1A1B) → <code>123<b style="color:var(--green)">5</b></code> (2A1B)</div>' +
          '<div class="tut-flow"><span class="tut-badge green">多出1个A ⇒ 第4位必为 5</span></div>',
        note: '当 A+B=4 时，可以两两交换位置观察 A 是否+2（两数都归位）或不变（换错）。'
      },
      {
        tag: '实操策略',
        title: '草稿标记条的三种状态',
        bodyHtml:
          '<p>面板中间提供了一排 <code>0~9</code> 数字草稿按钮，点击可循环切换三种状态：</p>' +
          '<p>1. <b>普通</b>：尚未确定；<br>2. <b>灰色划线</b>：确定不在密码中；<br>3. <b>绿色高亮</b>：确定在密码中。</p>',
        diagramHtml:
          '<div class="tut-flow"><span class="tut-cell">3</span><span class="tut-cell dim" style="text-decoration:line-through">4</span><span class="tut-cell ok">7</span></div>',
        note: '如果卡住了，点右上角 💡 提示，Lv.1 会告诉你当前还剩多少个合法密码！'
      }
    ],
    quickTips: [
      { title: '1. 前两轮追求高覆盖', desc: '4位模式推荐先试 1234，再根据反馈试 5678 或替换组合，快速定位哪些数字存在。' },
      { title: '2. 善用 A+B 总数', desc: '当两次完全不重合的 4 位猜测之和 A+B 等于 4 时，未猜过的 0/9 直接全部排除。' },
      { title: '3. 找齐4个数字后只换位', desc: '一旦某行出现 A+B=4，后续只在这 4 个数字内调换位置，避免再引入无效数字。' }
    ]
  };

  LogicLab.registerGame({
    id: 'bulls-cows',
    name: '猜数字 1A2B',
    subtitle: '根据 XA YB 反馈，用最少次数破译不重复密码',
    icon: '🔢',
    category: 'deduction',
    skillTag: '假设检验与排除',
    accent: '#6366f1',
    tutorial: TUTORIAL,
    mount: function (container, api) {
      let length = 4;
      let secret = randomSecret(length);
      let history = [];
      let draft = [];
      let scratch = new Array(10).fill(0); // 0=unknown, 1=out, 2=in
      let won = false;

      function reset(newLen) {
        if (newLen) length = newLen;
        secret = randomSecret(length);
        history = [];
        draft = [];
        scratch = new Array(10).fill(0);
        won = false;
        api.clearHint();
        api.setHeaderMeta(`${length}位不重复密码 · 已猜 0 次`);
        render();
      }

      function applySuggestion(codeStr) {
        draft = codeStr.split('');
        render();
      }

      function submitGuess() {
        if (won) return;
        if (draft.length !== length) {
          api.toast(`请先输入 ${length} 位数字`);
          return;
        }
        const guess = draft.join('');
        const sc = scoreGuess(secret, guess);
        history.push({ guess: guess, A: sc.A, B: sc.B });
        draft = [];
        api.clearHint();
        api.setHeaderMeta(`${length}位密码 · 已猜 ${history.length} 次`);

        if (sc.A === length) {
          won = true;
          render();
          api.recordWin({
            levelKey: `len-${length}`,
            title: `破译成功：${secret}`,
            statsText: `${length} 位模式 · 共猜了 ${history.length} 次`,
            summary: `你通过 ${history.length} 次反馈逐步缩小候选空间，最终锁定了唯一密码 ${secret}。`,
            onReplay: function () { reset(); }
          });
        } else {
          api.audio.play(sc.A + sc.B > 0 ? 'mark' : 'tap');
          render();
        }
      }

      function pressDigit(d) {
        if (won) return;
        const ds = String(d);
        if (draft.indexOf(ds) !== -1) {
          api.toast('密码数字不可重复');
          return;
        }
        if (draft.length >= length) return;
        draft.push(ds);
        api.clearHint();
        api.audio.play('tap');
        render();
      }

      function render() {
        const diffButtons = [3, 4, 5]
          .map(function (n) {
            const label = n === 3 ? '入门 3位' : n === 4 ? '标准 4位' : '挑战 5位';
            return `<button type="button" class="g-seg-btn ${length === n ? 'active' : ''}" data-len="${n}">${label}</button>`;
          })
          .join('');

        const historyHtml = history.length
          ? history
              .map(function (item, idx) {
                const tiles = item.guess
                  .split('')
                  .map(function (ch) { return `<span class="bc-tile">${ch}</span>`; })
                  .join('');
                return `
                  <div class="bc-row">
                    <span class="bc-idx">#${idx + 1}</span>
                    <div class="bc-digits">${tiles}</div>
                    <div class="bc-badges">
                      <span class="bc-badge-a">${item.A}A</span>
                      <span class="bc-badge-b">${item.B}B</span>
                    </div>
                  </div>
                `;
              })
              .join('')
          : '<div style="text-align:center;color:var(--text-muted);font-size:13px;padding:14px 0;">输入第一组不重复数字开始试探，A=位置对，B=数字对位置错</div>';

        const slotsHtml = Array.from({ length: length })
          .map(function (_, i) {
            const ch = draft[i] || '';
            return `<div class="bc-slot ${ch ? 'filled' : ''}">${ch}</div>`;
          })
          .join('');

        const scratchHtml = Array.from({ length: 10 })
          .map(function (_, d) {
            const st = scratch[d];
            const cls = st === 1 ? 'out' : st === 2 ? 'in' : '';
            return `<button type="button" class="bc-scratch-btn ${cls}" data-scratch="${d}" title="点击切换排除/必含标记">${d}</button>`;
          })
          .join('');

        const keypadHtml =
          Array.from({ length: 10 })
            .map(function (_, d) {
              const ds = String(d);
              const used = draft.indexOf(ds) !== -1;
              return `<button type="button" class="num-key ${used ? 'disabled' : ''}" data-key="${d}">${d}</button>`;
            })
            .join('') +
          `<button type="button" class="num-key action" id="bc-del">⌫ 退格</button>` +
          `<button type="button" class="num-key submit" id="bc-submit">提交 ✓</button>`;

        container.innerHTML = `
          <div class="g-bar">
            <div class="g-seg">${diffButtons}</div>
            <button type="button" class="btn-secondary btn-sm" id="bc-reset">↻ 新开一局</button>
          </div>
          <div class="g-panel bc-history" id="bc-history-box">${historyHtml}</div>
          <div class="g-panel" style="display:flex;flex-direction:column;gap:10px;">
            <div class="bc-slots">${slotsHtml}</div>
            <div>
              <div style="font-size:11px;color:var(--text-muted);margin-bottom:5px;text-align:center;">📝 数字草稿标记（点按切换：待定 → 排除 → 必含）</div>
              <div class="bc-scratch">${scratchHtml}</div>
            </div>
            <div class="num-keypad">${keypadHtml}</div>
          </div>
        `;

        const hBox = container.querySelector('#bc-history-box');
        if (hBox) hBox.scrollTop = hBox.scrollHeight;

        container.querySelectorAll('[data-len]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            api.audio.play('tap');
            reset(Number(btn.dataset.len));
          });
        });
        container.querySelector('#bc-reset').addEventListener('click', function () {
          api.audio.play('tap');
          reset();
        });
        container.querySelectorAll('[data-scratch]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const d = Number(btn.dataset.scratch);
            scratch[d] = (scratch[d] + 1) % 3;
            api.audio.play('mark');
            render();
          });
        });
        container.querySelectorAll('[data-key]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            pressDigit(btn.dataset.key);
          });
        });
        container.querySelector('#bc-del').addEventListener('click', function () {
          if (draft.length) {
            draft.pop();
            api.audio.play('clear');
            render();
          }
        });
        container.querySelector('#bc-submit').addEventListener('click', submitGuess);
      }

      api.setHeaderMeta(`${length}位不重复密码 · 已猜 0 次`);
      render();

      return {
        getHint: function (level) {
          return buildHint(length, history, level, applySuggestion);
        },
        clearHintHighlight: function () {},
        unmount: function () {}
      };
    },
    _testHelpers: {
      scoreGuess: scoreGuess,
      filterCandidates: filterCandidates,
      buildHint: buildHint
    }
  });
})(window);
