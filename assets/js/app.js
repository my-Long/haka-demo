/* ==========================================================================
   Lunavia — App Shell 引导
   每个页面的 <body> 上带 data-page="home|tarot|zodiac|guides|account|..."
   本文件负责注入 Starfield / Header / Footer / Toast host，
   并在 shell 就绪后依次执行页面控制器注册的回调。
   ========================================================================== */

(function (w) {
  'use strict';

  const CFG = w.LUNAVIA_CONFIG;
  const readyQueue = [];
  let booted = false;

  const App = {};

  /** 页面控制器用 App.onReady(fn) 注册初始化逻辑 */
  App.onReady = function (fn) {
    if (booted) { safe(fn); return; }
    readyQueue.push(fn);
  };

  function safe(fn) {
    try { fn(); } catch (e) { console.error('[Lunavia] page error:', e); }
  }

  App.page = function () {
    return document.body.getAttribute('data-page') || 'home';
  };

  /**
   * 跨页恢复被中断的动作。
   * 页面控制器在初始化时调用，拿到属于自己的 actionContext 后自行消费。
   * @param {string} type 只取指定类型，避免误消费其它页面的上下文
   */
  App.takeActionContext = function (type) {
    const ctx = w.Store.getActionContext();
    if (!ctx) return null;
    const here = location.pathname.split('/').pop() || 'index.html';
    if (ctx.page && ctx.page !== here) return null;
    if (type && ctx.type !== type) return null;
    w.Store.clearActionContext();
    return ctx;
  };

  /** 页面内容区（用于插入 loading / 错误态） */
  App.main = function () { return document.getElementById('main'); };

  /**
   * 静态文案国际化：扫描 [data-i18n] 设 textContent，[data-i18n-attr="attr:Key;..."]
   * 设对应属性（如 title / content / aria-label / placeholder）。
   * 语言切换通过 location.reload() 重渲染，故 boot 时执行一次即可；
   * 动态插入的静态文本可在插入后调用 App.applyI18n(container) 重跑。
   */
  function applyStaticI18n(root) {
    root = root || document;
    root.querySelectorAll('[data-i18n]').forEach(function (el) {
      /* 支持两种写法：
         1) 带值   <h1 data-i18n="Discover Your Zodiac">…</h1>
         2) 裸写法 <h1 data-i18n>Discover Your Zodiac</h1>（以原文作 key）
         裸写法首次翻译后原文会被替换，故把 key 固化到 data-i18n-key，
         保证 App.applyI18n() 可重复调用而不丢失 key。 */
      const attr = (el.getAttribute('data-i18n') || '').trim();
      let key = attr || el.getAttribute('data-i18n-key') || el.textContent;
      key = String(key).replace(/\s+/g, ' ').trim();
      if (!key) return;
      if (!attr && !el.hasAttribute('data-i18n-key')) el.setAttribute('data-i18n-key', key);
      el.textContent = w.U.t(key);
    });
    root.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        const i = pair.indexOf(':');
        if (i === -1) return;
        const attr = pair.slice(0, i).trim();
        const key = pair.slice(i + 1).trim();
        el.setAttribute(attr, w.U.t(key));
      });
    });
  }
  App.applyI18n = applyStaticI18n;

  function boot() {
    const shell = document.querySelector('.shell') || document.body;
    const page = App.page();

    /* 跳到主内容（键盘无障碍） */
    const skip = w.U.el('a', { class: 'skip-link', href: '#main' }, w.U.t('Skip to content'));
    document.body.prepend(skip);

    /* 环境光晕：深空氛围层，置于星空之下（layout.css 已定义 .bg-aura） */
    const aura = document.createElement('div');
    aura.className = 'bg-aura';
    aura.setAttribute('aria-hidden', 'true');
    document.body.appendChild(aura);

    w.Starfield.mount(document.body);
    w.Header.mount(page);
    w.Footer.mount(shell);

    /* 静态文案跟随语言；同步 <html lang> 以利无障碍与 SEO */
    document.documentElement.lang = (w.U.lang() === 'zh') ? 'zh' : 'en';
    applyStaticI18n(document);

    /* 锚点滚动补偿固定页头高度 */
    if (location.hash) {
      setTimeout(function () {
        const t = document.querySelector(location.hash);
        if (t) t.scrollIntoView({ block: 'start' });
      }, 120);
    }

    w.U.revealOnScroll('[data-reveal]');

    booted = true;
    readyQueue.splice(0).forEach(safe);

    /* 开发期自检：页面渲染完成后扫描一次禁用表达 */
    setTimeout(function () {
      if (location.hostname === 'localhost' || location.protocol === 'file:') {
        w.U.auditBannedTerms();
      }
    }, 800);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  /* 控制台开发工具（演示环境用于快速构造场景） */
  w.LV = {
    grant: (n) => w.Api.debug.grant(n),
    expireAccess: () => w.Api.debug.expireGuidesAccess(),
    burnTokens: (n) => w.Api.debug.burnTokens(n),
    reset: () => w.Api.debug.reset(),
    routes: CFG.routes,
    help() {
      console.log([
        'Lunavia demo console',
        'LV.grant(200000)     add Gold Coins to the signed-in account',
        'LV.expireAccess()    expire AI Guides access',
        'LV.burnTokens(3e6)   consume the included token quota',
        'LV.reset()           wipe local demo data',
        '',
        'URL flags: ?sim=fallback | ?sim=fail | ?sim=review | ?sim=slow',
      ].join('\n'));
    },
  };

  w.App = App;
})(window);
