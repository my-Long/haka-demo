/* ==========================================================================
   Lunavia — 通用工具
   ========================================================================== */

(function (w) {
  'use strict';

  const U = {};

  /* ---------- DOM ---------- */
  U.$  = (sel, root) => (root || document).querySelector(sel);
  U.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  U.el = function (tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const k in attrs) {
        const v = attrs[k];
        if (v === null || v === undefined || v === false) continue;
        if (k === 'class') node.className = v;
        else if (k === 'html') node.innerHTML = v;
        else if (k === 'text') node.textContent = v;
        else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
        else if (k.startsWith('on') && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else node.setAttribute(k, v === true ? '' : v);
      }
    }
    (Array.isArray(children) ? children : children ? [children] : []).forEach((c) => {
      if (c === null || c === undefined || c === false) return;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return node;
  };

  /** 防 XSS 的转义（所有用户输入渲染都必须走这里） */
  U.esc = function (str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  /* ---------- 数字与时间 ---------- */
  U.num = (n) => Number(n || 0).toLocaleString('en-US');

  U.usd = (n) => '$' + Number(n).toFixed(2);

  U.signed = (n) => (n > 0 ? '+' : '') + U.num(n);

  U.date = function (iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  U.dateTime = function (iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    return d.toLocaleString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  U.relative = function (iso) {
    const diff = Date.now() - new Date(iso).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'Just now';
    if (m < 60) return m + 'm ago';
    const h = Math.floor(m / 60);
    if (h < 24) return h + 'h ago';
    const d = Math.floor(h / 24);
    if (d < 30) return d + 'd ago';
    return U.date(iso);
  };

  U.daysLeft = function (iso) {
    const ms = new Date(iso).getTime() - Date.now();
    return Math.max(0, Math.ceil(ms / 86400000));
  };

  /* ---------- 异步 ---------- */
  U.sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  U.uid = function (prefix) {
    return (prefix || 'id') + '_' +
      Date.now().toString(36) + '_' +
      Math.random().toString(36).slice(2, 9);
  };

  /** 幂等 requestId：同一操作在一次交互内复用同一个 id */
  U.requestId = () => U.uid('req');

  U.debounce = function (fn, wait) {
    let t;
    return function () {
      const args = arguments, ctx = this;
      clearTimeout(t);
      t = setTimeout(() => fn.apply(ctx, args), wait || 200);
    };
  };

  /* ---------- 随机（仅用于 Mock 服务端） ---------- */
  U.randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

  U.shuffle = function (arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  U.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  /* ---------- URL ---------- */
  U.query = function (key) {
    return new URLSearchParams(location.search).get(key);
  };

  U.buildUrl = function (path, params) {
    const qs = new URLSearchParams(
      Object.entries(params || {}).filter(([, v]) => v !== undefined && v !== null && v !== '')
    ).toString();
    return qs ? path + '?' + qs : path;
  };

  U.go = function (path, params) {
    location.href = U.buildUrl(path, params);
  };

  /* ---------- 校验 ---------- */
  U.isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || '').trim());

  /** 生日合法性校验（08号）：真实日期 + 不在未来 + 年份 1900..今年 */
  U.validBirthDate = function (y, m, d) {
    y = Number(y); m = Number(m); d = Number(d);
    const nowY = new Date().getFullYear();
    if (!y || !m || !d) return { ok: false, msg: 'Please enter your full date of birth.' };
    if (y < 1900 || y > nowY) return { ok: false, msg: 'Please enter a valid year of birth.' };
    if (m < 1 || m > 12) return { ok: false, msg: 'Please enter a valid month.' };
    const dim = new Date(y, m, 0).getDate();
    if (d < 1 || d > dim) return { ok: false, msg: 'Please enter a valid day for that month.' };
    const dt = new Date(y, m - 1, d);
    if (dt.getTime() > Date.now()) return { ok: false, msg: 'Date of birth cannot be in the future.' };
    return { ok: true, date: dt };
  };

  /* ---------- 观察者：滚动入场动画 ---------- */
  U.revealOnScroll = function (selector) {
    const nodes = U.$$(selector || '[data-reveal]');
    if (!('IntersectionObserver' in w) || !nodes.length) {
      nodes.forEach((n) => n.classList.add('is-revealed'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-revealed');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    nodes.forEach((n) => io.observe(n));
  };

  /* ---------- 焦点陷阱（Modal / Drawer 无障碍） ---------- */
  U.trapFocus = function (container) {
    const sel = 'a[href],button:not([disabled]),textarea,input,select,[tabindex]:not([tabindex="-1"])';
    function onKey(e) {
      if (e.key !== 'Tab') return;
      const items = U.$$(sel, container).filter((n) => n.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    container.addEventListener('keydown', onKey);
    return () => container.removeEventListener('keydown', onKey);
  };

  /* ---------- 剪贴板 ---------- */
  U.copy = async function (text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      return false;
    }
  };

  /* ---------- 国际化（中英文切换） ----------
     U.t(text, vars)：以英文原文为 key，lang=zh 时返回对应中文；
     若 zh 字典缺失该 key，则原样返回英文（保证渐进式翻译不破版）。
     vars 用于 {name} 占位插值。 */
  U.lang = function () {
    return w.Store && w.Store.pref('lang') === 'zh' ? 'zh' : 'en';
  };
  U.setLang = function (lang) {
    if (w.Store) w.Store.pref('lang', lang === 'zh' ? 'zh' : 'en');
    if (w.location) w.location.reload();
  };
  U.availableLangs = function () { return ['en', 'zh']; };
  U.t = function (text, vars) {
    if (text == null) return text;
    let s = text;
    if (U.lang() === 'zh') {
      const zh = (w.LUNAVIA_I18N && w.LUNAVIA_I18N.zh) || {};
      if (Object.prototype.hasOwnProperty.call(zh, text)) s = zh[text];
    }
    if (vars) s = String(s).replace(/\{(\w+)\}/g, function (m, k) {
      return vars[k] !== undefined ? vars[k] : m;
    });
    return s;
  };

  /* ---------- 禁用词自检（开发期辅助） ----------
     仅标记「正面宣称」语境；出现在否定语境（如 "is not a prediction service" /
     "并非算命服务"）的合规免责表述视为通过，避免对规范要求的免责文案产生误报。
     同时覆盖英文（BANNED_TERMS）与中文（BANNED_TERMS_ZH）禁用表达。 */
  U.auditBannedTerms = function () {
    const cfg = w.LUNAVIA_CONFIG || {};
    const terms = (cfg.BANNED_TERMS || []).concat(cfg.BANNED_TERMS_ZH || []);
    const text = document.body ? (document.body.innerText || '') : '';
    const NEG = /(not a |no |never |isn'?t|aren'?t|don'?t|doesn'?t|without|free of|不是|并非|而非|没有|无法|不会|不提供|禁止)\s*$/;
    const hits = terms.filter(function (t) {
      const isZh = /[一-鿿]/.test(t);
      const hay = isZh ? text : text.toLowerCase();
      const needle = isZh ? t : t.toLowerCase();
      const idx = hay.indexOf(needle);
      if (idx === -1) return false;
      const before = hay.slice(Math.max(0, idx - 16), idx);
      return !NEG.test(before);
    });
    if (hits.length) console.warn('[Lunavia] 检测到禁用表达：', hits);
    return hits;
  };

  w.U = U;
})(window);
