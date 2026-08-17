/* ==========================================================================
   Lunavia — Zodiac Portrait 页面控制器
   规范来源：08星座分析报告

   主流程（§4，全程不跳页 §3.3）：
     进入页面 → Reveal My Sign → 生日输入 → 前端校验 → 本地算太阳星座（仅供动画）
     → Gold Coins 消费确认 → 注册/登录校验 → 余额与欠额校验
     → 服务端扣费 + 创建 Portrait + 创建 GenerationTask
     → 立即播放 5 秒揭晓动画（不等接口）→ 报告承接 → 向下阅读 → New Reading / History

   关键约束：
   - 不采用「先扣 Gold Coins 再输入生日」（§4）。
   - 前端 computeSunSign 只服务即时动画；最终星座以服务端返回为准（§7）。
   - 消费确认在前、登录校验在后（§5.1）。
   - 余额不足：不扣费、不建任务、不播动画；充值回来仍需再次确认（§8）。
   - fallback（completed_with_fallback）与正常结果共用同一套展示结构（§15）。
   - 历史回看不重复扣费、不重调 LLM、不重播 5 秒动画（§17.1）。
   ========================================================================== */

(function (w) {
  'use strict';

  const CFG  = w.LUNAVIA_CONFIG;
  const U    = w.U;
  const ZCFG = CFG.zodiac;
  const COST = CFG.prices.zodiacPortrait;
  const SVGNS = 'http://www.w3.org/2000/svg';
  const FIGMA_WHEEL = 'assets/images/zodiac/figma-325-10015/zodiac-wheel-transparent.png';

  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];

  const state = {
    view: 'birth',
    birth: null,      /* { y, m, d, iso } */
    sign: null,       /* 本地计算，仅用于动画预展示 */
    portrait: null,
    busy: false,
  };

  let els = {};
  let reduced = false;
  let lastFocus = null;

  w.App.onReady(init);

  /* ======================================================================
     初始化
     ====================================================================== */

  function init() {
    els = {
      views: {
        intro:  document.getElementById('viewIntro'),
        birth:  document.getElementById('viewBirth'),
        reveal: document.getElementById('viewReveal'),
        report: document.getElementById('viewReport'),
      },
      introRing:    document.getElementById('introRing'),
      introZodiacFeatured: document.getElementById('introZodiacFeatured'),
      introZodiacGallery:  document.getElementById('introZodiacGallery'),
      startBtn:     document.getElementById('startBtn'),
      historyBtn:   document.getElementById('introHistoryBtn'),
      birthForm:    document.getElementById('birthForm'),
      bMonth:       document.getElementById('bMonth'),
      bDay:         document.getElementById('bDay'),
      bYear:        document.getElementById('bYear'),
      birthError:   document.getElementById('birthError'),
      birthPreview: document.getElementById('birthPreview'),
      birthCost:    document.getElementById('birthCost'),
      birthBack:    document.getElementById('birthBack'),
      stage:        document.getElementById('zStage'),
      drawer:       document.getElementById('historyDrawer'),
      drawerBody:   document.getElementById('drawerBody'),
    };

    reduced = !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);

    mountRing(els.introRing, { core: true, dust: true });
    renderIntroZodiacGallery();
    fillSelects();
    els.birthCost.innerHTML = w.CoinGate.coinIcon(17) + '<span>' + U.num(COST) + '</span>';

    els.startBtn.addEventListener('click', function () { showView('birth'); focusFirstField(); });
    els.birthBack.addEventListener('click', function () { showView('intro'); });
    els.birthForm.addEventListener('submit', onContinue);
    [els.bMonth, els.bDay, els.bYear].forEach(function (s) {
      s.addEventListener('change', onBirthChange);
    });

    els.historyBtn.addEventListener('click', openDrawer);
    els.drawer.querySelectorAll('[data-close]').forEach(function (b) {
      b.addEventListener('click', closeDrawer);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !els.drawer.hidden) closeDrawer();
    });

    syncHistoryEntry();
    w.Store.on('auth', syncHistoryEntry);
    w.Store.on('change', syncHistoryEntry);

    /* 同页登录成功 → 回到消费确认步骤，保留 birthDate（§5.1） */
    w.Store.on('auth:resume', function (ctx) {
      if (ctx && ctx.type === 'zodiac_create') resumeContext(ctx);
    });

    /* 跨页返回（登录或 Add Gold Coins 之后）→ 同样回到消费确认步骤（§8） */
    const ctx = w.App.takeActionContext('zodiac_create');
    if (ctx) resumeContext(ctx);

    /* Account / Recent Content 直接打开某份已保存报告（§17） */
    const pid = U.query('portrait');
    if (pid) openSaved(pid);
  }

  /** 有历史记录时才展示 History 入口（§3.1） */
  async function syncHistoryEntry() {
    let items = [];
    try { items = await w.Api.listPortraits(); } catch (_) { items = []; }
    const has = items.filter(isViewable).length > 0;
    els.historyBtn.style.display = has ? '' : 'none';
  }

  function isViewable(p) {
    return p && (p.status === 'completed' || p.status === 'completed_with_fallback');
  }

  /* ======================================================================
     视图切换（单页连续体验）
     ====================================================================== */

  function showView(name) {
    state.view = name;
    Object.keys(els.views).forEach(function (k) {
      const v = els.views[k];
      if (k === name) { v.hidden = false; v.classList.add('is-active'); }
      else { v.hidden = true; v.classList.remove('is-active'); }
    });
    if (name !== 'report') w.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }

  function focusFirstField() {
    setTimeout(function () { try { els.bMonth.focus(); } catch (_) {} }, 60);
  }

  /* ======================================================================
     生日输入（§6）
     ====================================================================== */

  function fillSelects() {
    const nowY = new Date().getFullYear();
    els.bMonth.appendChild(opt('', U.t('Month')));
    MONTHS.forEach(function (m, i) { els.bMonth.appendChild(opt(String(i + 1), U.t(m))); });

    els.bYear.appendChild(opt('', U.t('Year')));
    for (let y = nowY; y >= 1900; y--) els.bYear.appendChild(opt(String(y), String(y)));

    rebuildDays();
  }

  function opt(value, label) {
    const o = document.createElement('option');
    o.value = value;
    o.textContent = label;
    return o;
  }

  /** Day 选项随月份 / 闰年变化，2 月 29 日在闰年合法（§6） */
  function rebuildDays() {
    const m = Number(els.bMonth.value);
    const y = Number(els.bYear.value) || 2000;   /* 2000 是闰年，未选年份时先给满 29 天 */
    const keep = els.bDay.value;
    const dim = m ? new Date(y, m, 0).getDate() : 31;

    els.bDay.replaceChildren(opt('', U.t('Day')));
    for (let d = 1; d <= dim; d++) els.bDay.appendChild(opt(String(d), String(d)));
    if (keep && Number(keep) <= dim) els.bDay.value = keep;
  }

  function onBirthChange() {
    rebuildDays();
    const b = readBirth();
    if (b) {
      showBirthError(false);
      /* 前端本地计算太阳星座，仅用于即时反馈与动画预展示（§7） */
      state.sign = w.computeSunSign(b.m, b.d);
      renderBirthPreview(state.sign);
      preloadSignAssets(state.sign);
    } else {
      state.sign = null;
      els.birthPreview.replaceChildren();
    }
  }

  function readBirth() {
    const y = Number(els.bYear.value);
    const m = Number(els.bMonth.value);
    const d = Number(els.bDay.value);
    if (!y || !m || !d) return null;
    const check = U.validBirthDate(y, m, d);
    if (!check.ok) return null;
    return { y: y, m: m, d: d, iso: y + '-' + pad(m) + '-' + pad(d) };
  }

  const pad = (n) => (n < 10 ? '0' + n : String(n));

  function renderBirthPreview(sign) {
    els.birthPreview.replaceChildren(
      U.el('span', { class: 'glyph', text: sign.glyph }),
      U.el('span', { text: U.t(sign.name) + ' · ' + sign.dateLabel })
    );
  }

  function showBirthError(on) {
    els.birthError.style.display = on ? '' : 'none';
    els.birthError.textContent = U.t('Enter a valid birth date.');
  }

  /** §12.1：生日校验通过后即可预加载该星座资源 */
  function preloadSignAssets(sign) {
    const art = w.ZODIAC_ART[sign.id];
    if (!art || art.__warm) return;
    art.__warm = true;   /* 首版视觉资产为内联星图，无需网络请求 */
  }

  /* ======================================================================
     消费确认 → 登录 → 余额 → 创建（§5 / §8 / §9）
     ====================================================================== */

  async function onContinue(e) {
    e.preventDefault();
    if (state.busy) return;

    const b = readBirth();
    if (!b) { showBirthError(true); return; }
    showBirthError(false);

    state.birth = b;
    state.sign = w.computeSunSign(b.m, b.d);
    preloadSignAssets(state.sign);

    await confirmAndCreate();
  }

  function resumeContext(ctx) {
    if (!ctx || !ctx.birthDate) return;
    const parts = String(ctx.birthDate).split('-').map(Number);
    if (parts.length !== 3) return;

    els.bYear.value = String(parts[0]);
    els.bMonth.value = String(parts[1]);
    rebuildDays();
    els.bDay.value = String(parts[2]);

    state.birth = { y: parts[0], m: parts[1], d: parts[2], iso: ctx.birthDate };
    state.sign = w.computeSunSign(parts[1], parts[2]);
    renderBirthPreview(state.sign);

    showView('birth');
    /* 回到「消费确认」步骤本身，但不自动创建报告：仍需用户再次确认（§8） */
    setTimeout(function () { confirmAndCreate(); }, 260);
  }

  async function confirmAndCreate() {
    if (state.busy || !state.birth || !state.sign) return;

    /* 1) 消费确认弹窗（§8）—— 未登录用户同样先看到确认 */
    const ok = await w.CoinGate.confirmSpend({
      title: U.t('Create Zodiac Portrait'),
      desc: U.t('Use {coins} Gold Coins to create a personalized zodiac-inspired portrait based on your birth date.', { coins: U.num(COST) }),
      priceLabel: U.t('Zodiac Portrait'),
      cost: COST,
      confirmLabel: U.t('Create Portrait · {coins} Gold Coins', { coins: U.num(COST) }),
    });
    if (!ok) return;

    const actionContext = {
      type: 'zodiac_create',
      page: CFG.routes.zodiac,
      birthDate: state.birth.iso,
    };

    /* 2) 注册 / 登录校验（§5.1）：登录成功后自动回到消费确认步骤 */
    if (!w.AuthModal.guard(actionContext, U.t('Your Zodiac Portrait will be saved to your account.'))) return;

    /* 3) 欠额与余额校验（§5.2 / §8）：任何一项不通过都不扣费、不建任务、不播动画 */
    const balance = w.Store.coins();
    if (balance < 0) { w.CoinGate.negativeBalance(); return; }
    if (balance < COST) {
      w.CoinGate.notEnough({ required: COST, actionContext: actionContext });
      return;
    }

    createPortrait(actionContext);
  }

  /* ======================================================================
     扣费 + 5 秒揭晓动画（§9 / §10）
     ====================================================================== */

  async function createPortrait(actionContext) {
    state.busy = true;
    state.portrait = null;

    /* 动画与接口并行：用户点击后立即进入揭晓，不等待 LLM（§10.8） */
    const req = w.Api
      .createPortrait({ birthDate: state.birth.iso, requestId: U.requestId() })
      .then(function (r) { return { ok: r }; })
      .catch(function (e) { return { err: e }; });

    showView('reveal');
    const reveal = mountReveal(state.sign);
    reveal.play();

    const res = await req;

    if (res.err) {
      reveal.abort();
      showView('birth');
      state.busy = false;
      if (!w.CoinGate.handle(res.err, actionContext)) {
        w.Toast.error(U.t('We could not start your portrait. No Gold Coins were used.'));
      }
      return;
    }

    /* 服务端权威星座：与本地预展示不一致时静默纠正（§7） */
    const authoritative = (res.ok.sign && w.ZODIAC_BY_ID[res.ok.sign.id]) || state.sign;
    if (authoritative.id !== state.sign.id) {
      state.sign = authoritative;
      reveal.correctSign(authoritative);
    }

    const portraitId = res.ok.portraitId;
    const ready = w.Api.waitPortrait(portraitId);
    ready.then(function (p) {
      state.portrait = p;
      if (p.report) reveal.setTitle(p.report.title, p.report.summary);
    });

    await reveal.done;

    /* §10.9 Reveal Hold：5 秒时结果未就绪，不展示普通 Loading */
    if (!state.portrait) {
      reveal.hold();
      await ready;
      reveal.setTitle(state.portrait.report ? state.portrait.report.title : '', '');
      await U.sleep(reduced ? 120 : 620);
    }

    /* 极端情况：服务端判定失败并返还（§14.2） */
    if (state.portrait.status === 'failed_refunded') {
      reveal.abort();
      showView('birth');
      state.busy = false;
      w.Toast.error(U.t('Something went wrong. Your Gold Coins have been returned.'));
      syncHistoryEntry();
      return;
    }

    await reveal.handoff();
    state.busy = false;
    renderReport(state.portrait, { fromHistory: false });
    syncHistoryEntry();
  }

  /* ======================================================================
     揭晓动画组件
     时间轴（§10.1–10.7，标准 5 秒；开启减少动态效果时压缩为约 1.5 秒，
     但保留全部文本提示，关键状态不依赖动画传达）
     ====================================================================== */

  function mountReveal(sign) {
    const root = U.el('div', { class: 'z-reveal' });
    root.style.setProperty('--acc', sign.accent);
    root.setAttribute('data-sign', sign.id);

    const wheel = U.el('img', {
      class: 'z-reveal__wheel',
      src: FIGMA_WHEEL,
      alt: '',
      width: '420',
      height: '420',
      decoding: 'async',
      draggable: 'false',
    });
    const figure = U.el('div', { class: 'z-reveal__figure', 'aria-hidden': 'true' }, [wheel]);
    const title = U.el('h1', { class: 'z-reveal__loading-title', text: U.t('Creating Your Zodiac...') });
    const caption = U.el('p', {
      class: 'z-reveal__caption',
      text: U.t('When it is ready, your result will appear.'),
    });
    root.append(figure, title, caption);
    els.stage.replaceChildren(root);

    const PHASES = ['p-intro', 'p-search', 'p-lock', 'p-form', 'p-reveal', 'p-hold', 'p-handoff'];
    const timers = [];
    let aborted = false;
    let resolveDone;
    const done = new Promise(function (r) { resolveDone = r; });

    const k = reduced ? 0.3 : 1;   /* 减少动态效果时整体压缩 */
    const at = function (ms, fn) {
      timers.push(setTimeout(function () { if (!aborted) fn(); }, Math.round(ms * k)));
    };

    function phase(p) {
      PHASES.forEach(function (c) { root.classList.remove(c); });
      root.classList.add('p-' + p);
    }
    function say(text) { caption.textContent = text; }

    const api = {
      done: done,

      play: function () {
        say(U.t('When it is ready, your result will appear.'));
        at(250,  function () { phase('intro'); });
        at(1100, function () { phase('search'); });
        at(2500, function () { phase('lock'); });
        at(3150, function () { phase('form'); });
        at(4150, function () { phase('reveal'); });
        at(ZCFG.revealMs, function () { resolveDone(); });
      },

      /** 服务端星座与本地预展示不一致时，在 Lock 之前静默替换 */
      correctSign: function (real) {
        root.style.setProperty('--acc', real.accent);
        root.setAttribute('data-sign', real.id);
        sign = real;
      },

      /** 结果提前就绪时仅缓存标题；加载页仍保持 Figma 的稳定提示。 */
      setTitle: function (title, summary) {
        if (!title) return;
        root.dataset.resultTitle = title;
        if (summary) root.dataset.resultSummary = firstSentence(summary);
      },

      /** §10.9 Reveal Hold */
      hold: function () { phase('hold'); say(U.t('Your reading is taking shape...')); },

      /** §10.7 报告承接转场，约 0.5 秒 */
      handoff: function () {
        phase('handoff');
        return U.sleep(reduced ? 120 : 500);
      },

      abort: function () {
        aborted = true;
        timers.forEach(clearTimeout);
        els.stage.replaceChildren();
        resolveDone();
      },
    };

    return api;
  }

  /* ======================================================================
     圆环 / 星图构建
     ====================================================================== */

  function mountRing(host, opts) {
    const o = opts || {};
    host.replaceChildren();

    const orbit = U.el('div', { class: 'z-ring__orbit' });
    w.ZODIAC_SIGNS.forEach(function (s, i) {
      const node = U.el('div', { class: 'z-ring__node' });
      node.setAttribute('data-sign', s.id);
      node.setAttribute('aria-hidden', 'true');
      node.style.setProperty('--a', (i * 30) + 'deg');
      const chip = U.el('span', { class: 'z-ring__chip' });
      chip.style.setProperty('--d', (i * 62) + 'ms');
      const art = w.ZODIAC_ART && w.ZODIAC_ART[s.id];
      const fallback = U.el('i', { class: 'z-ring__fallback', text: s.glyph });

      if (art && art.image) {
        const image = U.el('img', {
          class: 'z-ring__image',
          src: art.image,
          alt: '',
          decoding: 'async',
        });
        image.addEventListener('error', function () {
          chip.classList.add('has-image-error');
        }, { once: true });
        chip.append(image, fallback);
      } else {
        chip.classList.add('has-image-error');
        chip.appendChild(fallback);
      }
      node.appendChild(chip);
      orbit.appendChild(node);
    });
    host.appendChild(orbit);

    if (o.dust) {
      const field = U.el('div', { class: 'z-ring__dustfield' });
      const n = reduced ? 0 : 26;
      for (let i = 0; i < n; i++) {
        const dot = U.el('span', { class: 'z-ring__dust' });
        dot.style.setProperty('--x', U.randInt(6, 94) + '%');
        dot.style.setProperty('--y', U.randInt(6, 94) + '%');
        dot.style.setProperty('--d', U.randInt(0, 5200) + 'ms');
        dot.style.setProperty('--dur-twinkle', U.randInt(6, 13) + 's');
        field.appendChild(dot);
      }
      host.appendChild(field);
    }

    if (o.core) host.appendChild(U.el('div', { class: 'z-ring__core' }));
  }

  /** 初始页展示 12 张已生成星座视觉；仅更新本地预览，不进入生日或消费流程。 */
  function renderIntroZodiacGallery() {
    if (!els.introZodiacFeatured || !els.introZodiacGallery) return;

    const cards = [];
    const signs = w.ZODIAC_SIGNS;

    function select(sign) {
      renderIntroZodiacFeatured(sign);
      cards.forEach(function (card) {
        const selected = card.getAttribute('data-gallery-sign') === sign.id;
        card.classList.toggle('is-selected', selected);
        card.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });
    }

    signs.forEach(function (sign) {
      const card = U.el('button', {
        class: 'z-gallery__card',
        type: 'button',
        'data-gallery-sign': sign.id,
        'aria-label': 'Preview ' + U.t(sign.name),
        'aria-pressed': 'false',
      }, [
        introGalleryArt(sign, 'thumb'),
        U.el('span', { class: 'z-gallery__card-copy' }, [
          U.el('span', { class: 'z-gallery__card-glyph', text: sign.glyph }),
          U.el('span', { class: 'z-gallery__card-name', text: U.t(sign.name) }),
        ]),
      ]);
      card.addEventListener('click', function () { select(sign); });
      cards.push(card);
    });

    els.introZodiacGallery.replaceChildren.apply(els.introZodiacGallery, cards);
    if (signs[0]) select(signs[0]);
  }

  function renderIntroZodiacFeatured(sign) {
    const feature = U.el('article', {
      class: 'z-gallery__feature',
      'data-featured-sign': sign.id,
    }, [
      introGalleryArt(sign, 'featured'),
      U.el('div', { class: 'z-gallery__feature-copy' }, [
        U.el('span', { class: 'z-gallery__feature-glyph', text: sign.glyph }),
        U.el('div', {}, [
          U.el('h2', { class: 'z-gallery__feature-name', text: U.t(sign.name) }),
          U.el('p', { class: 'z-gallery__feature-meta', text: sign.dateLabel }),
        ]),
      ]),
    ]);
    els.introZodiacFeatured.replaceChildren(feature);
  }

  function introGalleryArt(sign, variant) {
    const art = w.ZODIAC_ART[sign.id] || { nebula: ['rgba(139,123,216,.26)', 'rgba(60,52,100,.16)'] };
    const root = U.el('div', { class: 'z-gallery__art z-gallery__art--' + variant });
    root.style.setProperty('--acc', sign.accent);
    root.style.setProperty('--n1', art.nebula[0]);
    root.style.setProperty('--n2', art.nebula[1]);
    root.appendChild(U.el('span', { class: 'z-gallery__nebula' }));

    if (art.image) {
      const image = U.el('img', {
        class: 'z-gallery__image',
        src: art.image,
        alt: '',
        decoding: 'async',
        draggable: 'false',
      });
      image.addEventListener('error', function () {
        image.hidden = true;
        root.classList.add('is-art-fallback');
      });
      root.appendChild(image);
    }

    root.append(
      constellation(sign, 'z-gallery__const'),
      U.el('span', { class: 'z-gallery__veil' })
    );
    return root;
  }

  /** 由 12 套视觉资产的星点 / 连线坐标生成星图（§12.1） */
  function constellation(sign, cls) {
    const art = w.ZODIAC_ART[sign.id];
    const svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('class', cls);
    svg.setAttribute('aria-hidden', 'true');
    if (!art) return svg;

    art.lines.forEach(function (pair, i) {
      const a = art.stars[pair[0]];
      const b = art.stars[pair[1]];
      const line = document.createElementNS(SVGNS, 'line');
      line.setAttribute('x1', a[0]); line.setAttribute('y1', a[1]);
      line.setAttribute('x2', b[0]); line.setAttribute('y2', b[1]);
      line.setAttribute('pathLength', '1');
      line.setAttribute('class', 'z-const__line');
      line.style.setProperty('--d', (280 + i * 88) + 'ms');
      svg.appendChild(line);
    });

    art.stars.forEach(function (p, i) {
      const c = document.createElementNS(SVGNS, 'circle');
      c.setAttribute('cx', p[0]); c.setAttribute('cy', p[1]); c.setAttribute('r', '1.7');
      c.setAttribute('class', 'z-const__star');
      c.style.setProperty('--d', (i * 72) + 'ms');
      svg.appendChild(c);
    });

    return svg;
  }

  /** 星座主视觉：同一套资产，通过裁切 / 遮罩 / 局部放大支撑不同章节（§12.1） */
  function artBlock(sign, variant) {
    const art = w.ZODIAC_ART[sign.id] || { nebula: ['rgba(139,123,216,.26)', 'rgba(60,52,100,.16)'] };
    const root = U.el('div', { class: 'z-art z-art--' + variant });
    root.style.setProperty('--acc', sign.accent);
    root.style.setProperty('--n1', art.nebula[0]);
    root.style.setProperty('--n2', art.nebula[1]);
    root.append(U.el('div', { class: 'z-art__nebula' }));

    if (art.image) {
      const image = U.el('img', {
        class: 'z-art__image',
        src: art.image,
        alt: '',
        decoding: 'async',
        draggable: 'false',
      });
      image.addEventListener('error', function () {
        image.hidden = true;
        root.classList.add('is-art-fallback');
      });
      root.append(image);
    }

    root.append(
      constellation(sign, 'z-art__const'),
      U.el('div', { class: 'z-art__veil' }),
      U.el('div', { class: 'z-art__glyph', text: sign.glyph })
    );
    return root;
  }

  /* ======================================================================
     报告页（§12）
     ====================================================================== */

  function renderReport(portrait, opts) {
    const o = opts || {};
    const sign = w.ZODIAC_BY_ID[portrait.signId];
    const r = portrait.report || {};
    const host = els.views.report;
    const signArtwork = w.ZODIAC_ART[sign.id].image;

    const root = U.el('div', { class: 'z-report' });
    root.style.setProperty('--acc', sign.accent);

    /* 报告右上角：保留原有新建与历史入口，不改变业务行为。 */
    const newTop = U.el('button', { class: 'z-report__utility', type: 'button', text: U.t('+ New') });
    const histTop = U.el('button', { class: 'btn btn--ghost btn--sm', type: 'button', text: U.t('History') });
    newTop.addEventListener('click', startNewReading);
    histTop.addEventListener('click', openDrawer);
    root.appendChild(U.el('div', { class: 'z-report__bar' }, [newTop, histTop]));

    /* ---- Hero · Figma 491:3555 ---- */
    const heroImage = U.el('img', {
      class: 'z-report-hero__image',
      src: signArtwork,
      alt: U.t(sign.name) + ' zodiac portrait',
      decoding: 'async',
    });
    heroImage.addEventListener('error', function () {
      heroImage.hidden = true;
      heroImage.parentElement.classList.add('is-art-fallback');
    });

    const hero = U.el('header', { class: 'z-report-hero' }, [
      U.el('div', { class: 'z-report-hero__copy' }, [
        U.el('div', {
          class: 'z-report-hero__eyebrow',
          text: U.t('Your Zodiac Portrait') + ' · ' + prettyBirth(portrait.birthDate),
        }),
        U.el('h1', {
          class: 'z-report-hero__title',
          text: U.t(sign.name) + ': ' + (r.title || U.t(sign.name)),
        }),
        U.el('p', { class: 'z-report-hero__summary', text: r.summary || '' }),
        U.el('div', { class: 'z-report-hero__facts' }, [
          U.el('span', { text: sign.glyph + '  ' + U.t(sign.name) }),
          U.el('span', { text: U.t(sign.element) + ' · ' + U.t(sign.modality) }),
          U.el('span', { text: sign.dateLabel }),
        ]),
      ]),
      U.el('figure', { class: 'z-report-hero__visual' }, [
        heroImage,
        U.el('span', { class: 'z-report-hero__fallback', text: sign.glyph }),
      ]),
    ]);
    root.appendChild(hero);

    /* ---- 四段报告卡片 · 与 Figma 保持统一的信息节奏 ---- */
    const reportSections = [
      { number: '01', label: 'Your Core', title: 'This Is How You Move Through Life', text: r.core, symbol: '✦', variant: 'core' },
      { number: '02', label: 'Inner World', title: "What You Don't Always Show", text: r.innerWorld, symbol: '☾', variant: 'inner' },
      { number: '03', label: 'Relationships', title: 'How You Love', text: r.love, symbol: '∞', variant: 'love' },
      { number: '04', label: 'Career & Drive', title: 'How You Work Best', text: r.career, symbol: '↗', variant: 'career' },
    ];
    const reportStack = U.el('div', { class: 'z-report-stack' });

    reportSections.forEach(function (item) {
      const cardImage = U.el('img', {
        class: 'z-report-card__image',
        src: signArtwork,
        alt: '',
        loading: 'lazy',
        decoding: 'async',
      });
      cardImage.addEventListener('error', function () { cardImage.hidden = true; });

      reportStack.appendChild(U.el('section', { class: 'z-report-card', 'data-variant': item.variant }, [
        U.el('div', { class: 'z-report-card__visual', 'aria-hidden': 'true' }, [
          cardImage,
          U.el('span', { class: 'z-report-card__symbol', text: item.symbol }),
          U.el('span', { class: 'z-report-card__glyph', text: sign.glyph }),
        ]),
        U.el('div', { class: 'z-report-card__copy' }, [
          U.el('div', {
            class: 'z-report-card__eyebrow',
            text: item.number + ' · ' + U.t(item.label),
          }),
          U.el('h2', { class: 'z-report-card__title', text: U.t(item.title) }),
          U.el('p', { class: 'z-report-card__text', text: item.text || '' }),
          U.el('div', {
            class: 'z-report-card__meta',
            text: sign.keywords.map(U.t).join(' · '),
          }),
        ]),
      ]));
    });
    root.appendChild(reportStack);

    /* ---- Strength / Blind Spot ---- */
    root.appendChild(U.el('section', { class: 'z-report-duo' }, [
      U.el('article', { class: 'z-report-duo__cell z-report-duo__cell--strength' }, [
        U.el('div', { class: 'z-report-duo__icon', text: '✦' }),
        U.el('h2', { class: 'z-report-duo__title', text: U.t('Your Strength') }),
        U.el('p', { class: 'z-report-duo__text', text: r.strength || '' }),
      ]),
      U.el('article', { class: 'z-report-duo__cell z-report-duo__cell--blind' }, [
        U.el('div', { class: 'z-report-duo__icon', text: '◈' }),
        U.el('h2', { class: 'z-report-duo__title', text: U.t('Your Blind Spot') }),
        U.el('p', { class: 'z-report-duo__text', text: r.blindSpot || '' }),
      ]),
    ]));

    /* ---- Ending ---- */
    const newBtn = U.el('button', {
      class: 'btn btn--primary btn--lg z-report-ending__primary',
      type: 'button',
      text: U.t('Start a New Reading'),
    });
    const histBtn = U.el('button', {
      class: 'z-report-ending__history',
      type: 'button',
      text: U.t('View History'),
    });
    const guideBtn = U.el('button', {
      class: 'btn btn--secondary btn--lg z-report-ending__secondary',
      type: 'button',
      text: U.t('Talk with an AI Guide'),
    });
    newBtn.addEventListener('click', startNewReading);
    histBtn.addEventListener('click', openDrawer);
    guideBtn.addEventListener('click', function () { handoffToGuide(portrait); });

    const ending = U.el('section', { class: 'z-report-ending' }, [
      U.el('img', { class: 'z-report-ending__badge', src: FIGMA_WHEEL, alt: '', loading: 'lazy' }),
      U.el('p', { class: 'z-report-ending__eyebrow', text: U.t('Your Zodiac Portrait') }),
      U.el('h2', { class: 'z-report-ending__title', text: r.ending || '' }),
      U.el('p', {
        class: 'z-report-ending__text',
        text: U.t('Return whenever you want to reflect on this portrait from a new perspective.'),
      }),
      U.el('div', { class: 'z-report-ending__actions' }, [newBtn, guideBtn]),
      histBtn,
    ]);
    if (o.fromHistory) {
      ending.appendChild(U.el('p', {
        class: 'z-inline-note',
        text: U.t('You are viewing a saved portrait. No Gold Coins were used to open it.'),
      }));
    }
    root.appendChild(ending);

    /* ---- 结果页免责声明（§12.8） ---- */
    root.appendChild(U.el('p', {
      class: 'z-disclaimer',
      text: U.t('Lunavia provides AI-generated entertainment and self-reflection experiences only. ' +
            'Content is not professional advice and does not guarantee any prediction or outcome.'),
    }));

    host.replaceChildren(root);
    showView('report');
    w.scrollTo({ top: 0, behavior: 'auto' });
  }

  function section(cfg) {
    const body = U.el('div', { class: 'z-sec__body' }, [
      U.el('div', { class: 'z-sec__eyebrow', text: U.t(cfg.eyebrow) }),
      U.el('h2', { class: 'z-sec__title', text: U.t(cfg.title) }),
    ]);
    if (cfg.lead) body.appendChild(U.el('p', { class: 'z-sec__lead', text: cfg.lead }));
    if (cfg.text) body.appendChild(U.el('p', { class: 'z-sec__text', text: cfg.text }));

    const figure = U.el('div', { class: 'z-sec__figure' }, [cfg.art]);

    return U.el('section', { class: 'z-sec' }, [
      U.el('div', { class: 'z-sec__grid' + (cfg.flip ? ' z-sec__grid--flip' : '') }, [body, figure]),
    ]);
  }

  function firstSentence(text) {
    const t = String(text || '').trim();
    const m = t.match(/^[^.!?]+[.!?]/);
    return m ? m[0].trim() : t;
  }
  function restAfterFirstSentence(text) {
    const t = String(text || '').trim();
    const first = firstSentence(t);
    return t.slice(first.length).trim();
  }
  function prettyBirth(iso) {
    const p = String(iso || '').split('-').map(Number);
    if (p.length !== 3) return iso || '';
    return U.t(MONTHS[p[1] - 1].slice(0, 3)) + ' ' + p[2] + ', ' + p[0];
  }

  /* ======================================================================
     New Reading / History / AI Guide 导流
     ====================================================================== */

  /** §17.2：不立即扣 Gold Coins，回到生日输入流程，已生成报告仍可在 History 查看 */
  function startNewReading() {
    state.portrait = null;
    state.busy = false;
    els.birthPreview.replaceChildren();
    showBirthError(false);
    showView('birth');
    focusFirstField();
  }

  /** §12.7：交出 portraitId，由 AI Guides 模块按 09 号 PRD 匹配（首版默认 Elara）。
      不自动发送、不调用 LLM、不扣 Gold Coins、不自动解锁；
      不传递出生日期、支付信息或 Gold Coins 交易记录。 */
  function handoffToGuide(portrait) {
    w.Store.setHandoffDraft({
      source: 'Zodiac Portrait',
      sourceId: portrait.id,
      text: U.t('@Zodiac Portrait Help me reflect on this report.'),
      guide: CFG.handoff.zodiacDefaultGuide,
    });
    /* 规范 09号 §9.2：导流直接进入对应 AI Guide 聊天页，预填草稿，等待用户手动 Send */
    U.go(CFG.routes.guideChat, { guide: CFG.handoff.zodiacDefaultGuide });
  }

  async function openDrawer() {
    lastFocus = document.activeElement;
    els.drawer.hidden = false;
    requestAnimationFrame(function () { els.drawer.classList.add('is-open'); });
    els.drawerBody.replaceChildren(U.el('p', { class: 'field__hint', text: U.t('Loading your portraits...') }));

    let items = [];
    try { items = await w.Api.listPortraits(); }
    catch (err) {
      if (err && err.code === 'AUTH_REQUIRED') {
        els.drawerBody.replaceChildren(U.el('p', { class: 'field__hint', text: U.t('Sign in to see your saved portraits.') }));
        return;
      }
    }
    renderDrawerList(items.filter(isViewable));
  }

  function closeDrawer() {
    els.drawer.classList.remove('is-open');
    setTimeout(function () { els.drawer.hidden = true; }, reduced ? 0 : 260);
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (_) {} }
  }

  function renderDrawerList(items) {
    if (!items.length) {
      els.drawerBody.replaceChildren(U.el('div', { class: 'empty' }, [
        U.el('div', { class: 'empty__title', text: U.t('No portraits yet') }),
        U.el('p', { text: U.t('Your Zodiac Portraits will appear here once you create one.') }),
      ]));
      return;
    }

    const frag = document.createDocumentFragment();
    items.forEach(function (p) {
      const sign = w.ZODIAC_BY_ID[p.signId];
      const btn = U.el('button', { class: 'z-hitem', type: 'button' });
      btn.style.setProperty('--acc', sign.accent);
      btn.append(
        U.el('span', { class: 'z-hitem__glyph', text: sign.glyph }),
        U.el('span', {}, [
          U.el('span', { class: 'z-hitem__name', text: U.t(sign.name) }),
          U.el('span', { class: 'z-hitem__title', text: (p.report && p.report.title) || U.t(sign.name) }),
          U.el('span', {
            class: 'z-hitem__meta',
            text: prettyBirth(p.birthDate) + ' · created ' + U.date(p.createdAt),
          }),
        ])
      );
      /* §17.1 历史查看重效率：不重播 5 秒动画，只做轻转场 */
      btn.addEventListener('click', function () { closeDrawer(); openPortrait(p, true); });
      frag.appendChild(btn);
    });
    els.drawerBody.replaceChildren(frag);
  }

  function openPortrait(p, fromHistory) {
    state.portrait = p;
    state.sign = w.ZODIAC_BY_ID[p.signId];
    renderReport(p, { fromHistory: !!fromHistory });
  }

  async function openSaved(id) {
    let p = null;
    try { p = await w.Api.getPortrait(id); } catch (_) {}
    if (p && isViewable(p)) openPortrait(p, true);
  }

  /* z-hitem 内层需要块级排布 */
  const style = document.createElement('style');
  style.textContent = '.z-hitem > span:last-child{display:block;min-width:0;}' +
                      '.z-hitem__name,.z-hitem__title,.z-hitem__meta{display:block;}';
  document.head.appendChild(style);

})(window);
