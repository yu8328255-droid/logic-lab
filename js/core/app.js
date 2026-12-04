(function (global) {
  'use strict';
  const LogicLab = (global.LogicLab = global.LogicLab || {});

  const CATEGORIES = [
    { id: 'all', label: '全部训练', icon: '✨' },
    { id: 'deduction', label: '信息破译', icon: '🔎' },
    { id: 'grid', label: '网格演绎', icon: '🧩' },
    { id: 'logic', label: '逻辑破案', icon: '🕵️' },
    { id: 'planning', label: '空间规划', icon: '🧭' }
  ];

  const registry = [];
  let activeCategory = 'all';
  let activeGame = null;
  let activeInstance = null;
  let currentHint = null;
  let currentHintLevel = 0;
  let toastTimer = null;

  function registerGame(def) {
    if (!def || !def.id) return;
    const existing = registry.findIndex(function (g) {
      return g.id === def.id;
    });
    if (existing >= 0) {
      registry[existing] = def;
    } else {
      registry.push(def);
    }
  }

  function getGames() {
    return registry.slice();
  }

  function getDailyPick() {
    if (!registry.length) return null;
    const d = new Date();
    const dayIdx = Math.floor(d.getTime() / 86400000);
    return registry[dayIdx % registry.length];
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f6f3ec' : '#0f172a');
    const themeBtns = document.querySelectorAll('.js-theme-toggle');
    themeBtns.forEach(function (btn) {
      btn.textContent = theme === 'light' ? '🌙' : '☀️';
      btn.title = theme === 'light' ? '切换到深色模式' : '切换到浅色纸质模式';
    });
  }

  function updateSoundUI() {
    const muted = LogicLab.Storage.isMuted();
    document.querySelectorAll('.js-sound-toggle').forEach(function (btn) {
      btn.textContent = muted ? '🔇' : '🔊';
      btn.title = muted ? '开启音效' : '关闭音效';
    });
  }

  function toast(msg, kind) {
    const el = document.getElementById('app-toast');
    if (!el) return;
    el.textContent = msg;
    el.className = 'app-toast show ' + (kind || '');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('show');
    }, 2400);
  }

  function renderHome() {
    const st = LogicLab.Storage.getState();
    const totalSolvedEl = document.getElementById('hub-total-solved');
    const streakEl = document.getElementById('hub-streak-days');
    const masteredEl = document.getElementById('hub-mastered-count');
    const progressBarEl = document.getElementById('hub-mastery-bar');

    let masteredGames = 0;
    registry.forEach(function (g) {
      const gs = LogicLab.Storage.getGameStats(g.id);
      if ((gs.solvedCount || 0) > 0) masteredGames++;
    });

    if (totalSolvedEl) totalSolvedEl.textContent = String(st.totalSolved || 0);
    if (streakEl) streakEl.textContent = `${st.streakDays || 0} 天`;
    if (masteredEl) masteredEl.textContent = `${masteredGames}/${registry.length}`;
    if (progressBarEl) {
      const pct = registry.length ? Math.round((masteredGames / registry.length) * 100) : 0;
      progressBarEl.style.width = `${pct}%`;
    }

    // Daily pick
    const dailyEl = document.getElementById('daily-pick-card');
    const pick = getDailyPick();
    if (dailyEl && pick) {
      dailyEl.innerHTML = `
        <div class="daily-left">
          <div class="daily-badge">🌟 今日推荐训练</div>
          <div class="daily-title">${pick.icon} ${pick.name}</div>
          <div class="daily-desc">${pick.subtitle} · 锻炼「${pick.skillTag}」</div>
        </div>
        <button type="button" class="btn-primary daily-go-btn" data-open-game="${pick.id}">开始一局 →</button>
      `;
      dailyEl.querySelector('[data-open-game]').addEventListener('click', function () {
        openGame(pick.id);
      });
    }

    // Category chips
    const chipsEl = document.getElementById('category-chips');
    if (chipsEl) {
      chipsEl.innerHTML = CATEGORIES.map(function (c) {
        return `<button type="button" class="cat-chip ${activeCategory === c.id ? 'active' : ''}" data-cat="${c.id}">
          <span>${c.icon}</span><span>${c.label}</span>
        </button>`;
      }).join('');
      chipsEl.querySelectorAll('.cat-chip').forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeCategory = btn.dataset.cat;
          LogicLab.Audio.play('tap');
          renderHome();
        });
      });
    }

    // Game grid
    const gridEl = document.getElementById('game-grid');
    if (gridEl) {
      const filtered = registry.filter(function (g) {
        return activeCategory === 'all' || g.category === activeCategory;
      });
      gridEl.innerHTML = filtered
        .map(function (g) {
          const gs = LogicLab.Storage.getGameStats(g.id);
          const solved = gs.solvedCount || 0;
          const catObj = CATEGORIES.find(function (c) {
            return c.id === g.category;
          });
          return `
          <article class="game-card" data-game-id="${g.id}" style="--card-accent: ${g.accent || '#6366f1'}">
            <div class="game-card-top">
              <div class="game-icon-wrap">${g.icon}</div>
              <span class="game-solved-pill ${solved > 0 ? 'done' : ''}">
                ${solved > 0 ? `✓ 已通关 ${solved} 次` : '待挑战'}
              </span>
            </div>
            <h3 class="game-card-title">${g.name}</h3>
            <p class="game-card-sub">${g.subtitle}</p>
            <div class="game-card-tags">
              <span class="skill-tag">${g.skillTag}</span>
              <span class="cat-tag">${catObj ? catObj.label : ''}</span>
            </div>
            <div class="game-card-actions">
              <button type="button" class="btn-card-tut" data-tut-game="${g.id}">📖 教程</button>
              <button type="button" class="btn-card-play" data-play-game="${g.id}">进入 →</button>
            </div>
          </article>
        `;
        })
        .join('');

      gridEl.querySelectorAll('[data-play-game]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          openGame(btn.dataset.playGame);
        });
      });
      gridEl.querySelectorAll('[data-tut-game]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          const def = registry.find(function (g) {
            return g.id === btn.dataset.tutGame;
          });
          if (def) {
            LogicLab.Audio.play('tap');
            LogicLab.Storage.markTutorialSeen(def.id);
            LogicLab.Tutorial.open(def);
          }
        });
      });
      gridEl.querySelectorAll('.game-card').forEach(function (card) {
        card.addEventListener('click', function () {
          openGame(card.dataset.gameId);
        });
      });
    }
  }

  function renderHintBanner() {
    const banner = document.getElementById('hint-banner');
    if (!banner) return;
    if (!currentHint) {
      banner.classList.add('hidden');
      banner.innerHTML = '';
      return;
    }

    const lvl = currentHintLevel || currentHint.level || 1;
    const isLv2 = lvl >= 2;
    const canApply = isLv2 && typeof currentHint.apply === 'function';

    banner.classList.remove('hidden');
    banner.innerHTML = `
      <div class="hint-head">
        <div class="hint-head-left">
          <span class="hint-level-pill ${isLv2 ? 'lv2' : 'lv1'}">${isLv2 ? 'Lv.2 完整推导' : 'Lv.1 思路引导'}</span>
          ${currentHint.technique ? `<span class="hint-tech-pill">${currentHint.technique}</span>` : ''}
        </div>
        <button type="button" class="hint-close-btn" id="hint-close-btn" aria-label="关闭提示">✕</button>
      </div>
      <div class="hint-title">${currentHint.title || '推理提示'}</div>
      <div class="hint-body">${currentHint.body || ''}</div>
      <div class="hint-actions">
        ${!isLv2 ? `<button type="button" class="btn-hint-upgrade" id="hint-upgrade-btn">🔍 再详细一点 (Lv.2 推导)</button>` : ''}
        ${canApply ? `<button type="button" class="btn-hint-apply" id="hint-apply-btn">✨ ${currentHint.applyLabel || '帮我执行这一步'}</button>` : ''}
      </div>
    `;

    banner.querySelector('#hint-close-btn').addEventListener('click', function () {
      clearHint();
    });

    const upgBtn = banner.querySelector('#hint-upgrade-btn');
    if (upgBtn) {
      upgBtn.addEventListener('click', function () {
        triggerHint(2);
      });
    }

    const appBtn = banner.querySelector('#hint-apply-btn');
    if (appBtn && typeof currentHint.apply === 'function') {
      appBtn.addEventListener('click', function () {
        const fn = currentHint.apply;
        clearHint();
        fn();
      });
    }
  }

  function clearHint(skipNotify) {
    currentHint = null;
    currentHintLevel = 0;
    renderHintBanner();
    if (!skipNotify && activeInstance && typeof activeInstance.clearHintHighlight === 'function') {
      activeInstance.clearHintHighlight();
    }
  }

  function showHint(hintObj, level) {
    currentHint = hintObj;
    currentHintLevel = level || (hintObj && hintObj.level) || 1;
    renderHintBanner();
  }

  function triggerHint(requestedLevel) {
    if (!activeInstance || typeof activeInstance.getHint !== 'function') {
      toast('当前游戏暂不支持智能提示');
      return;
    }
    const nextLevel = requestedLevel || (currentHint && currentHintLevel === 1 ? 2 : 1);
    const hintObj = activeInstance.getHint(nextLevel);
    if (!hintObj) {
      toast('当前局面已无更多提示');
      return;
    }
    LogicLab.Audio.play('hint');
    showHint(hintObj, hintObj.level || nextLevel);
  }

  function openGame(gameId) {
    const def = registry.find(function (g) {
      return g.id === gameId;
    });
    if (!def) return;

    if (activeInstance && typeof activeInstance.unmount === 'function') {
      activeInstance.unmount();
    }
    activeInstance = null;
    activeGame = def;
    clearHint(true);

    LogicLab.Audio.play('tap');

    document.getElementById('home-view').classList.add('hidden');
    document.getElementById('game-view').classList.remove('hidden');
    document.getElementById('game-top-title').textContent = `${def.icon} ${def.name}`;
    document.getElementById('game-top-meta').textContent = def.skillTag;

    const nudgeEl = document.getElementById('tutorial-nudge');
    if (nudgeEl) {
      nudgeEl.classList.toggle('hidden', LogicLab.Storage.hasSeenTutorial(def.id));
    }

    const stageEl = document.getElementById('game-stage');
    stageEl.innerHTML = '';

    const api = {
      setHeaderMeta(text) {
        const el = document.getElementById('game-top-meta');
        if (el) el.textContent = text;
      },
      showHint(hintObj) {
        showHint(hintObj, hintObj && hintObj.level ? hintObj.level : 1);
      },
      clearHint() {
        clearHint(true);
      },
      openTutorial() {
        LogicLab.Storage.markTutorialSeen(def.id);
        if (nudgeEl) nudgeEl.classList.add('hidden');
        LogicLab.Tutorial.open(def);
      },
      recordWin(info) {
        clearHint(true);
        LogicLab.Audio.play('win');
        const res = LogicLab.Storage.recordWin(def.id, info && info.levelKey);
        showWinModal(def, info || {}, res);
      },
      toast: toast,
      audio: LogicLab.Audio,
      storage: LogicLab.Storage,
      isLevelCompleted(levelKey) {
        return LogicLab.Storage.isLevelCompleted(def.id, levelKey);
      }
    };

    activeInstance = def.mount(stageEl, api) || {};
  }

  function goHome() {
    if (activeInstance && typeof activeInstance.unmount === 'function') {
      activeInstance.unmount();
    }
    activeInstance = null;
    activeGame = null;
    clearHint(true);
    closeWinModal();
    document.getElementById('game-view').classList.add('hidden');
    document.getElementById('home-view').classList.remove('hidden');
    renderHome();
  }

  function showWinModal(def, info, res) {
    const modal = document.getElementById('win-modal');
    if (!modal) return;
    modal.querySelector('#win-title').textContent = `${def.icon} ${info.title || '推理成功！'}`;
    modal.querySelector('#win-stats').textContent = info.statsText || `累计已通关 ${res.gameSolved} 局`;
    modal.querySelector('#win-takeaway').innerHTML = `
      <strong>🧠 本局思维训练点 · ${def.skillTag}</strong>
      <p>${info.summary || '你通过严密的逻辑推理完成了本局挑战！'}</p>
    `;

    const nextBtn = modal.querySelector('#win-next-btn');
    const replayBtn = modal.querySelector('#win-replay-btn');
    if (typeof info.onNext === 'function') {
      nextBtn.classList.remove('hidden');
      nextBtn.textContent = info.nextLabel || '下一关 →';
      nextBtn.onclick = function () {
        closeWinModal();
        info.onNext();
      };
    } else {
      nextBtn.classList.add('hidden');
      nextBtn.onclick = null;
    }

    replayBtn.onclick = function () {
      closeWinModal();
      if (typeof info.onReplay === 'function') {
        info.onReplay();
      } else if (activeGame) {
        openGame(activeGame.id);
      }
    };

    modal.classList.remove('hidden');
  }

  function closeWinModal() {
    const modal = document.getElementById('win-modal');
    if (modal) modal.classList.add('hidden');
  }

  function openStatsModal() {
    const modal = document.getElementById('stats-modal');
    if (!modal) return;
    const st = LogicLab.Storage.getState();
    const list = modal.querySelector('#stats-list');
    modal.querySelector('#stats-summary').textContent = `总通关 ${st.totalSolved || 0} 局 · 连续训练 ${st.streakDays || 0} 天`;

    list.innerHTML = registry
      .map(function (g) {
        const gs = LogicLab.Storage.getGameStats(g.id);
        return `
        <div class="stats-row">
          <div class="stats-row-left">
            <span class="stats-icon">${g.icon}</span>
            <div>
              <div class="stats-name">${g.name}</div>
              <div class="stats-skill">${g.skillTag}</div>
            </div>
          </div>
          <div class="stats-count">${gs.solvedCount || 0} 局</div>
        </div>
      `;
      })
      .join('');

    modal.classList.remove('hidden');
  }

  function init() {
    applyTheme(LogicLab.Storage.getTheme());
    updateSoundUI();

    document.querySelectorAll('.js-theme-toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const next = LogicLab.Storage.getTheme() === 'light' ? 'dark' : 'light';
        LogicLab.Storage.setTheme(next);
        applyTheme(next);
        LogicLab.Audio.play('tap');
      });
    });

    document.querySelectorAll('.js-sound-toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const next = !LogicLab.Storage.isMuted();
        LogicLab.Storage.setMuted(next);
        updateSoundUI();
        if (!next) LogicLab.Audio.play('tap');
      });
    });

    document.getElementById('btn-back-home').addEventListener('click', function () {
      LogicLab.Audio.play('tap');
      goHome();
    });

    document.getElementById('btn-game-tutorial').addEventListener('click', function () {
      if (!activeGame) return;
      LogicLab.Audio.play('tap');
      LogicLab.Storage.markTutorialSeen(activeGame.id);
      const nudgeEl = document.getElementById('tutorial-nudge');
      if (nudgeEl) nudgeEl.classList.add('hidden');
      LogicLab.Tutorial.open(activeGame);
    });

    document.getElementById('btn-nudge-open').addEventListener('click', function () {
      if (!activeGame) return;
      LogicLab.Audio.play('tap');
      LogicLab.Storage.markTutorialSeen(activeGame.id);
      document.getElementById('tutorial-nudge').classList.add('hidden');
      LogicLab.Tutorial.open(activeGame);
    });

    document.getElementById('btn-nudge-dismiss').addEventListener('click', function () {
      if (activeGame) LogicLab.Storage.markTutorialSeen(activeGame.id);
      document.getElementById('tutorial-nudge').classList.add('hidden');
    });

    document.getElementById('btn-game-hint').addEventListener('click', function () {
      triggerHint();
    });

    document.getElementById('win-home-btn').addEventListener('click', goHome);

    document.getElementById('btn-open-stats').addEventListener('click', function () {
      LogicLab.Audio.play('tap');
      openStatsModal();
    });
    document.getElementById('stats-close').addEventListener('click', function () {
      document.getElementById('stats-modal').classList.add('hidden');
    });
    document.getElementById('stats-modal').addEventListener('click', function (e) {
      if (e.target.id === 'stats-modal') e.target.classList.add('hidden');
    });
    document.getElementById('stats-reset-btn').addEventListener('click', function () {
      if (global.confirm('确定要清空所有通关记录吗？')) {
        LogicLab.Storage.resetAll();
        openStatsModal();
        renderHome();
        toast('已重置全部记录');
      }
    });

    renderHome();
  }

  LogicLab.registerGame = registerGame;
  LogicLab.getGames = getGames;
  LogicLab.openGame = openGame;
  LogicLab.goHome = goHome;
  LogicLab.toast = toast;
  LogicLab.init = init;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
