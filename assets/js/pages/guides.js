/* ==========================================================================
   Lunavia — AI Guides 列表页控制器
   规范：09AI_Guides列表与聊天 §5（列表页）
   - 顶部展示 AI Guides access 状态 / 解锁入口
   - 四张固定 AI Guide 卡（名称 / Title / specialties / hook / Start Conversation）
   - 点击 Start 进入 guide.html?guide=<id>（未解锁也可进页查看，发送时才解锁）
   ========================================================================== */

(function (w) {
  'use strict';

  const CFG = w.LUNAVIA_CONFIG;
  const U = w.U;

  const GUIDE_PORTRAITS = {
    selene: 'assets/images/guides/figma-334-385/selene.png?v=20260813-guides-figma-r2',
    orion: 'assets/images/guides/figma-334-385/orion.png?v=20260813-guides-figma-r2',
    mira: 'assets/images/guides/figma-334-385/mira.png?v=20260813-guides-figma-r2',
    elara: 'assets/images/guides/figma-334-385/elara.png?v=20260813-guides-figma-r2',
  };

  function guidePortrait(g) {
    const image = GUIDE_PORTRAITS[g.id];
    return '<span class="guide-portrait" aria-hidden="true">' +
      '<img class="guide-portrait__image" src="' + image + '" alt="" loading="lazy" decoding="async" />' +
      '</span>';
  }

  function unlockButton(label) {
    return '<button type="button" class="guides__access-cta" id="unlockTopBtn">' +
      '<span aria-hidden="true">✦</span><span>' + U.esc(label) + '</span>' +
      '</button>';
  }

  function bindUnlock() {
    const btn = document.getElementById('unlockTopBtn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      w.CoinGate.unlockGuides({ type: 'guides_unlock', page: CFG.routes.guides }).then(function (ok) {
        if (ok) refresh();
      });
    });
  }

  function tokenBar(used, included) {
    const pct = Math.max(0, Math.min(100, (used / included) * 100));
    return '<div class="tokenbar" role="progressbar" aria-valuemin="0" aria-valuemax="' + included +
      '" aria-valuenow="' + used + '">' +
      '<span class="tokenbar__fill" style="width:' + pct.toFixed(1) + '%"></span></div>';
  }

  function renderAccess(state) {
    const bar = document.getElementById('accessBar');
    if (!bar) return;

    if (!w.Store.isAuthed()) {
      bar.className = 'guides__access guides__access--guest';
      bar.innerHTML = unlockButton(U.t('Unlock All Guides · 30 Days')) +
        '<p class="guides__access-text">' + U.t('Sign in to unlock and keep your conversations.') + '</p>';
      bindUnlock();
      return;
    }

    if (state && state.active) {
      const d = U.date(state.expiresAt);
      const used = state.tokensUsed || 0;
      const inc = state.tokensIncluded || CFG.guidesAccess.includedTokens;
      bar.className = 'guides__access guides__access--active';
      bar.innerHTML =
        '<div class="guides__access-status">' +
          '<div>' +
            '<p class="guides__access-title">' + U.t('AI Guides unlocked until {d}', { d: d }) + '</p>' +
            '<p class="guides__access-sub">' + U.t('AI Guide usage: {used} / {inc} tokens this period', { used: U.num(used), inc: U.num(inc) }) + '</p>' +
          '</div>' +
        '</div>' +
        tokenBar(used, inc);
      return;
    }

    const expired = state && state.expiresAt && new Date(state.expiresAt).getTime() < Date.now();
    bar.className = 'guides__access guides__access--locked';
    bar.innerHTML =
      unlockButton(expired ? U.t('Renew All Guides · 30 Days') : U.t('Unlock All Guides · 30 Days')) +
      '<p class="guides__access-text">' +
        (expired ? U.t('Your previous access has expired.') : U.t('One unlock includes all four Guides.')) +
      '</p>';
    bindUnlock();
  }

  function renderGuides() {
    const grid = document.getElementById('guidesGrid');
    if (!grid) return;
    grid.innerHTML = '';

    w.AI_GUIDES.forEach(function (g) {
      const card = U.el('article', { class: 'guide-card', style: '--g-acc:' + g.accent });
      card.innerHTML =
        guidePortrait(g) +
        '<div class="guide-card__panel">' +
        '<div class="guide-card__top">' +
          '<div class="guide-card__id">' +
            '<h2 class="guide-card__name">' + U.esc(g.name) + '</h2>' +
            '<p class="guide-card__role">' + U.esc(U.t(g.role)) + '</p>' +
          '</div>' +
        '</div>' +
        '<p class="guide-card__hook">' + U.esc(U.t(g.hook)) + '</p>' +
        '<ul class="guide-card__topics">' +
          g.topics.map(function (t) { return '<li>' + U.esc(U.t(t)) + '</li>'; }).join('') +
        '</ul>' +
        '</div>';

      const btn = U.el('button', {
        class: 'guide-card__cta', type: 'button',
      });
      btn.innerHTML = '<span aria-hidden="true">✦</span><span>' + U.esc(U.t('Start Conversation')) + '</span>';
      btn.addEventListener('click', function () {
        U.go(CFG.routes.guideChat, { guide: g.id });
      });
      card.querySelector('.guide-card__panel').appendChild(btn);
      grid.appendChild(card);
    });
  }

  async function refresh() {
    if (!w.Store.isAuthed()) { renderAccess(null); return; }
    try {
      const acc = await w.Api.guidesAccess();
      renderAccess(acc);
    } catch (e) {
      renderAccess(null);
    }
  }

  function init() {
    renderGuides();
    refresh();
    w.Store.on('auth', refresh);
    w.Store.on('change', function () {
      /* 余额/解锁变化后仅刷新状态条，不重建卡片 */
      refresh();
    });
  }

  w.App.onReady(init);
})(window);
