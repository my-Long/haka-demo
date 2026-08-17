/* ==========================================================================
   Lunavia — 全站页头
   规范：01全站结构_页头页脚_响应式规则
   桌面 >=1024px：Logo + 主导航 + Gold Coins 余额 + 账号菜单
   平板/移动 <1024px：Logo + Gold Coins + 汉堡 → 右侧抽屉
   Gold Coins 余额在任何一次扣费/到账后必须立即刷新（订阅 Store change 事件）
   ========================================================================== */

(function (w) {
  'use strict';

  const CFG = w.LUNAVIA_CONFIG;

  const NAV = [
    { key: 'tarot',  label: 'Tarot Reading',   href: CFG.routes.tarot },
    { key: 'zodiac', label: 'Zodiac Analysis', href: CFG.routes.zodiac },
    { key: 'guides', label: 'AI Guides',       href: CFG.routes.guides },
  ];

  function markSvg() {
    return '<svg class="brand__mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
      '<circle cx="16" cy="16" r="12.4" stroke="url(#lvg)" stroke-width="1.3"/>' +
      '<path d="M21.6 20.4A8.2 8.2 0 0 1 12.2 8.6a8.6 8.6 0 1 0 9.4 11.8z" fill="url(#lvg)"/>' +
      '<circle cx="23.4" cy="9.4" r="1.5" fill="#F5DFA3"/>' +
      '<defs><linearGradient id="lvg" x1="4" y1="4" x2="28" y2="28">' +
      '<stop stop-color="#F5DFA3"/><stop offset="1" stop-color="#8B7BD8"/></linearGradient></defs></svg>';
  }

  const Header = {};

  function navLink(item, activeKey, cls) {
    const link = w.U.el('a', {
      class: cls + (item.key === activeKey ? ' is-active' : ''),
      href: item.href,
      'aria-current': item.key === activeKey ? 'page' : null,
    });
    link.textContent = w.U.t(item.label);
    return link;
  }

  Header.mount = function (activeKey) {
    const header = w.U.el('header', { class: 'site-header' });
    const inner = w.U.el('div', { class: 'header-inner' });

    /* Logo → 首页 */
    const brand = w.U.el('a', { class: 'brand', href: CFG.routes.home, 'aria-label': 'Lunavia home' });
    brand.innerHTML = markSvg() + '<span class="brand__name">' + CFG.brand.name + '</span>';
    inner.appendChild(brand);

    /* 主导航 */
    const nav = w.U.el('nav', { class: 'nav', 'aria-label': 'Main' });
    NAV.forEach(function (item) { nav.appendChild(navLink(item, activeKey, 'nav__link')); });
    inner.appendChild(nav);

    /* 右侧操作区（登录态相关，单独渲染以便刷新） */
    const actions = w.U.el('div', { class: 'header-actions' });
    inner.appendChild(actions);

    header.appendChild(inner);
    document.body.appendChild(header);

    /* 移动端抽屉 */
    const drawer = buildDrawer(activeKey);
    document.body.appendChild(drawer.root);

    function renderActions() {
      actions.innerHTML = '';
      const authed = w.Store.isAuthed();

      if (authed) {
        const coins = w.Store.coins();
        const pill = w.U.el('a', {
          class: 'coin-pill' + (coins < 0 ? ' is-negative' : ''),
          href: CFG.routes.addCoins,
          'aria-label': w.U.t('{n} Gold Coins. Add more.', { n: w.U.num(coins) }),
          title: w.U.t('Gold Coins balance'),
        });
        pill.innerHTML = w.CoinGate.coinIcon(15).replace('<svg', '<svg class="coin-pill__icon"') +
          '<span>' + w.U.num(coins) + '</span>';
        actions.appendChild(pill);
        actions.appendChild(buildAcctMenu());
      } else {
        const signin = w.U.el('button', {
          class: 'btn btn--secondary btn--sm hide-sm',
          type: 'button',
          onclick: function () { w.AuthModal.open({}); },
        }, w.U.t('Sign in'));
        actions.appendChild(signin);
      }

      actions.appendChild(buildLangSwitch());

      const burger = w.U.el('button', {
        class: 'burger',
        type: 'button',
        'aria-label': w.U.t('Open menu'),
        'aria-expanded': 'false',
        html: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
              '<path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
        onclick: function () { drawer.open(); },
      });
      actions.appendChild(burger);

      drawer.refresh();
    }

    function buildAcctMenu() {
      const user = w.Store.currentUser();
      const initial = (user && user.email ? user.email[0] : '?').toUpperCase();

      const menu = w.U.el('div', { class: 'acct__menu', role: 'menu' });
      menu.appendChild(w.U.el('div', { class: 'acct__email', text: user ? user.email : '' }));
      const accLink = w.U.el('a', { class: 'acct__item', role: 'menuitem', href: CFG.routes.account });
      accLink.textContent = w.U.t('Account');
      menu.appendChild(accLink);
      const coinsLink = w.U.el('a', { class: 'acct__item', role: 'menuitem', href: CFG.routes.addCoins });
      coinsLink.textContent = w.U.t('Add Gold Coins');
      menu.appendChild(coinsLink);
      const logoutBtn = w.U.el('button', {
        class: 'acct__item acct__item--danger', role: 'menuitem', type: 'button',
        onclick: async function () {
          await w.Api.logout();
          w.Toast.info(w.U.t('Signed out.'));
          if (needsAuthPage()) w.U.go(CFG.routes.home);
        },
      }, w.U.t('Sign out'));
      menu.appendChild(logoutBtn);

      const btn = w.U.el('button', {
        class: 'acct__btn', type: 'button',
        'aria-haspopup': 'true', 'aria-expanded': 'false', 'aria-label': w.U.t('Account menu'),
      }, initial);

      const wrap = w.U.el('div', { class: 'acct' }, [btn, menu]);

      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        const open = menu.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', String(open));
      });
      document.addEventListener('click', function () {
        menu.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
      });
      menu.addEventListener('click', function (e) { e.stopPropagation(); });

      return wrap;
    }

    /* 滚动加深页头底色，保证内容滚过时文字对比度 */
    let ticking = false;
    w.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        header.classList.toggle('is-scrolled', w.scrollY > 8);
        ticking = false;
      });
    }, { passive: true });

    renderActions();
    w.Store.on('change', renderActions);
    w.Store.on('auth', renderActions);

    return { el: header, refresh: renderActions };
  };

  function needsAuthPage() {
    const p = location.pathname.split('/').pop();
    return p === CFG.routes.account || p === CFG.routes.guideChat;
  }

  function buildDrawer(activeKey) {
    const panel = w.U.el('div', { class: 'drawer__panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Menu' });
    const scrim = w.U.el('div', { class: 'drawer__scrim' });
    const root = w.U.el('div', { class: 'drawer' }, [scrim, panel]);

    let untrap = null;

    function open() {
      root.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      untrap = w.U.trapFocus(panel);
      const first = panel.querySelector('a, button');
      if (first) setTimeout(function () { first.focus(); }, 80);
    }
    function close() {
      root.classList.remove('is-open');
      document.body.style.overflow = '';
      if (untrap) { untrap(); untrap = null; }
    }

    scrim.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

    function refresh() {
      panel.innerHTML = '';
      const head = w.U.el('div', { class: 'drawer__head' }, [
        w.U.el('span', { class: 'u-eyebrow', text: w.U.t('Menu') }),
        w.U.el('button', {
          class: 'drawer__close', type: 'button', 'aria-label': 'Close menu',
          html: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
                '<path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
          onclick: close,
        }),
      ]);
      panel.appendChild(head);

      const homeLink = w.U.el('a', {
        class: 'drawer__link' + (activeKey === 'home' ? ' is-active' : ''),
        href: CFG.routes.home, onclick: close,
      }, w.U.t('Home'));
      panel.appendChild(homeLink);

      NAV.forEach(function (item) { panel.appendChild(navLink(item, activeKey, 'drawer__link')); });

      panel.appendChild(w.U.el('div', { class: 'drawer__sep' }));

      if (w.Store.isAuthed()) {
        const accLink = w.U.el('a', {
          class: 'drawer__link' + (activeKey === 'account' ? ' is-active' : ''),
          href: CFG.routes.account, onclick: close,
        }, w.U.t('Account'));
        panel.appendChild(accLink);
        const coinsLink = w.U.el('a', { class: 'drawer__link', href: CFG.routes.addCoins, onclick: close }, w.U.t('Add Gold Coins'));
        panel.appendChild(coinsLink);
        const logoutBtn = w.U.el('button', {
          class: 'drawer__link', type: 'button',
          onclick: async function () {
            close();
            await w.Api.logout();
            w.Toast.info(w.U.t('Signed out.'));
            if (needsAuthPage()) w.U.go(CFG.routes.home);
          },
        }, w.U.t('Sign out'));
        panel.appendChild(logoutBtn);
      } else {
        const guestBtn = w.U.el('button', {
          class: 'drawer__link', type: 'button',
          onclick: function () { close(); w.AuthModal.open({}); },
        }, w.U.t('Sign in or create account'));
        panel.appendChild(guestBtn);
      }
    }

    refresh();
    return { root: root, open: open, close: close, refresh: refresh };
  }

  function buildLangSwitch() {
    const wrap = w.U.el('div', { class: 'lang-switch', role: 'group', 'aria-label': 'Language' });
    w.U.availableLangs().forEach(function (l) {
      const label = l === 'zh' ? '中' : 'EN';
      const btn = w.U.el('button', {
        class: 'lang-switch__btn' + (w.U.lang() === l ? ' is-active' : ''),
        type: 'button',
        'aria-pressed': String(w.U.lang() === l),
        onclick: function () { if (w.U.lang() !== l) w.U.setLang(l); },
      }, label);
      wrap.appendChild(btn);
    });
    return wrap;
  }

  w.Header = Header;
})(window);
