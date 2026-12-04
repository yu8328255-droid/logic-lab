(function (global) {
  'use strict';
  const LogicLab = (global.LogicLab = global.LogicLab || {});

  let modalEl = null;
  let currentTutorial = null;
  let currentGameName = '';
  let currentGameIcon = '';
  let currentTab = 'pages'; // 'pages' | 'cheatsheet'
  let pageIndex = 0;
  let touchStartX = 0;

  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = document.getElementById('tutorial-modal');
    return modalEl;
  }

  function render() {
    const el = ensureModal();
    if (!el || !currentTutorial) return;

    const pages = currentTutorial.pages || [];
    const quickTips = currentTutorial.quickTips || [];
    const titleEl = el.querySelector('#tut-title');
    const modeBtns = el.querySelectorAll('[data-tut-tab]');
    const bodyEl = el.querySelector('#tut-body');
    const dotsEl = el.querySelector('#tut-dots');
    const prevBtn = el.querySelector('#tut-prev');
    const nextBtn = el.querySelector('#tut-next');
    const footerNav = el.querySelector('#tut-footer-nav');

    titleEl.textContent = `${currentGameIcon} ${currentGameName} · 详细教程`;

    modeBtns.forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.tutTab === currentTab);
    });

    if (currentTab === 'cheatsheet') {
      footerNav.classList.add('hidden');
      dotsEl.innerHTML = '';
      bodyEl.innerHTML = `
        <div class="tut-cheatsheet">
          <div class="tut-callout info">
            <strong>⚡ 高手心法速查表</strong>
            <p>做题卡壳时，按下面顺序快速扫描局面，90% 的关卡都能直接破局：</p>
          </div>
          <ol class="tut-tips-list">
            ${quickTips
              .map(function (t) {
                return `<li><div class="tut-tip-title">${t.title}</div><div class="tut-tip-desc">${t.desc}</div></li>`;
              })
              .join('')}
          </ol>
          <div class="tut-callout tip">
            <strong>💡 提示系统使用技巧</strong>
            <p>游戏中点击顶部 <b>💡 提示</b>：第 1 次给你 <b>Lv.1 思路引导</b>（告诉你该看哪、用什么方法），再点一次才升级为 <b>Lv.2 完整推导</b>！建议先看 Lv.1 自己想一想。</p>
          </div>
        </div>
      `;
      return;
    }

    footerNav.classList.remove('hidden');
    if (pageIndex < 0) pageIndex = 0;
    if (pageIndex >= pages.length) pageIndex = Math.max(0, pages.length - 1);
    const page = pages[pageIndex];

    bodyEl.innerHTML = page
      ? `
      <div class="tut-slide">
        <div class="tut-step-badge">第 ${pageIndex + 1} / ${pages.length} 步 · ${page.tag || '核心规则'}</div>
        <h3 class="tut-slide-title">${page.title}</h3>
        <div class="tut-slide-body">${page.bodyHtml}</div>
        ${page.diagramHtml ? `<div class="tut-diagram">${page.diagramHtml}</div>` : ''}
        ${page.note ? `<div class="tut-callout tip"><strong>📌 关键要点</strong><p>${page.note}</p></div>` : ''}
      </div>
    `
      : '';

    dotsEl.innerHTML = pages
      .map(function (_, idx) {
        return `<button type="button" class="tut-dot ${idx === pageIndex ? 'active' : ''}" data-tut-dot="${idx}" aria-label="第${idx + 1}页"></button>`;
      })
      .join('');

    dotsEl.querySelectorAll('[data-tut-dot]').forEach(function (dot) {
      dot.addEventListener('click', function () {
        pageIndex = Number(dot.dataset.tutDot);
        LogicLab.Audio && LogicLab.Audio.play('tap');
        render();
      });
    });

    prevBtn.disabled = pageIndex === 0;
    if (pageIndex === pages.length - 1) {
      nextBtn.textContent = '开始实战 ✓';
      nextBtn.dataset.finish = '1';
    } else {
      nextBtn.textContent = '下一页 →';
      nextBtn.dataset.finish = '';
    }
  }

  function bindOnce() {
    const el = ensureModal();
    if (!el || el.dataset.bound) return;
    el.dataset.bound = '1';

    el.querySelector('#tut-close').addEventListener('click', close);
    el.addEventListener('click', function (e) {
      if (e.target === el) close();
    });

    el.querySelectorAll('[data-tut-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        currentTab = btn.dataset.tutTab;
        LogicLab.Audio && LogicLab.Audio.play('tap');
        render();
      });
    });

    el.querySelector('#tut-prev').addEventListener('click', function () {
      if (pageIndex > 0) {
        pageIndex--;
        LogicLab.Audio && LogicLab.Audio.play('tap');
        render();
      }
    });

    el.querySelector('#tut-next').addEventListener('click', function (e) {
      if (e.currentTarget.dataset.finish === '1') {
        LogicLab.Audio && LogicLab.Audio.play('tap');
        close();
      } else {
        pageIndex++;
        LogicLab.Audio && LogicLab.Audio.play('tap');
        render();
      }
    });

    const bodyEl = el.querySelector('#tut-body');
    bodyEl.addEventListener(
      'touchstart',
      function (e) {
        if (e.touches && e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
        }
      },
      { passive: true }
    );
    bodyEl.addEventListener(
      'touchend',
      function (e) {
        if (currentTab !== 'pages' || !e.changedTouches || e.changedTouches.length !== 1) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 48 && currentTutorial) {
          const pages = currentTutorial.pages || [];
          if (dx < 0 && pageIndex < pages.length - 1) {
            pageIndex++;
            render();
          } else if (dx > 0 && pageIndex > 0) {
            pageIndex--;
            render();
          }
        }
      },
      { passive: true }
    );
  }

  function open(gameDef) {
    if (!gameDef || !gameDef.tutorial) return;
    bindOnce();
    currentTutorial = gameDef.tutorial;
    currentGameName = gameDef.name;
    currentGameIcon = gameDef.icon;
    currentTab = 'pages';
    pageIndex = 0;
    const el = ensureModal();
    el.classList.remove('hidden');
    render();
  }

  function close() {
    const el = ensureModal();
    if (el) el.classList.add('hidden');
  }

  LogicLab.Tutorial = { open: open, close: close };
})(window);
