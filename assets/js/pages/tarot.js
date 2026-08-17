/* ==========================================================================
   Lunavia — Tarot Reflection 页面控制器
   规范：04塔罗抽牌功能（状态机 / 洗牌 / 逐张揭牌 / 合成 / 结果 / 历史 / 兜底）
   付费闸门：AuthModal → 欠额 → 余额不足 → 确认扣费，全程交给 CoinGate 路由。
   ========================================================================== */

(function (w) {
  'use strict';

  const CFG = w.LUNAVIA_CONFIG;
  const U = w.U;
  const ROLE_LABELS = { situation: U.t('Situation'), influence: U.t('Influence'), reflection: U.t('Reflection'), focus: U.t('Your Card'), single: U.t('Your Card') };
  const DISCLAIMER = 'Lunavia provides AI-generated entertainment and self-reflection experiences only. Content is not professional advice and does not guarantee any prediction or outcome.';

  const state = {
    question: '',
    category: null,
    mode: 'three_cards',
    processing: false,
    spending: false,
    phase: 'editing',   // 'editing' | 'reading'
    readingId: null,
    cards: null,
  };

  let els = {};

  function modeCost() { return state.mode === 'three_cards' ? CFG.prices.tarotThree : CFG.prices.tarotSingle; }
  function presetColorOf(p) {
    const map = w.TAROT_PRESETS || {};
    return (p && map[p] && map[p].color) ? map[p].color : 'var(--gold)';
  }
  function applyCardBack(node) {
    const src = w.TAROT_ASSETS && w.TAROT_ASSETS.back;
    if (node && src) node.style.setProperty('--tcard-back', 'url("' + new URL(src, w.location.href).href + '")');
  }
  function modeLabelFromSpread(s) { return s === 'three_cards' ? '3 Cards' : '1 Card'; }

  w.App.onReady(function () {
    cache();
    bind();
    updateCostUI();
    renderPreview();

    /* 跨页恢复被登录/充值打断的动作 */
    const ctx = w.App.takeActionContext('tarot_reveal');
    if (ctx) {
      if (ctx.question) els.qInput.value = ctx.question;
      if (ctx.category) selectCategory(ctx.category, true);
      if (ctx.mode) selectMode(ctx.mode, true);
    }

    /* 余额变化（如充值到账）时刷新按钮可用态 */
    w.Store.on('change', function () { if (!state.processing) validateLive(); });

    /* 规范 11号 §5.2：从 Account Recent Content 深链到已保存 Reading，不重新扣费/抽牌/调用 LLM */
    const rid = U.query('reading');
    if (rid) viewReading(rid);
  });

  /* ------------------------------ DOM ------------------------------ */
  function cache() {
    els = {
      form: U.$('#tarotForm'),
      qInput: U.$('#qInput'),
      qCount: U.$('#qCount'),
      qError: U.$('#qError'),
      catChips: U.$('#catChips'),
      modeSeg: U.$('#modeSeg'),
      modeLabel: U.$('#modeLabel'),
      modeCost: U.$('#modeCost'),
      revealBtn: U.$('#revealBtn'),
      revealLabel: U.$('#revealLabel'),
      panelNote: U.$('#panelNote'),
      postActions: U.$('#postActions'),
      newBtn: U.$('#newBtn'),
      historyBtn: U.$('#historyBtn'),
      stage: U.$('#stage'),
    };
  }

  function bind() {
    els.form.addEventListener('submit', function (e) { e.preventDefault(); onReveal(); });
    els.qInput.addEventListener('input', function () { els.qCount.textContent = els.qInput.value.length; validateLive(); });
    els.catChips.addEventListener('click', function (e) { const b = e.target.closest('.chip'); if (b) selectCategory(b.dataset.cat); });
    els.modeSeg.addEventListener('click', function (e) { const b = e.target.closest('.segmented__btn'); if (b) selectMode(b.dataset.mode); });
    els.newBtn.addEventListener('click', function () { startNewReading(); });
    els.historyBtn.addEventListener('click', openHistory);
  }

  function selectCategory(cat, silent) {
    if (state.phase !== 'editing') return;
    state.category = cat || null;
    U.$$('.chip', els.catChips).forEach(function (c) { c.classList.toggle('is-selected', c.dataset.cat === state.category); });
    if (!silent) els.qInput.focus();
  }

  function selectMode(mode, silent) {
    if (state.phase !== 'editing') return;
    state.mode = mode;
    U.$$('.segmented__btn', els.modeSeg).forEach(function (b) {
      const on = b.dataset.mode === mode;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    updateCostUI();
    renderPreview();
    if (!silent) els.qInput.focus();
  }

  function updateCostUI() {
    const cost = modeCost();
    els.revealLabel.textContent = state.mode === 'three_cards' ? U.t('Reveal My Cards') : U.t('Reveal My Card');
    els.modeLabel.textContent = state.mode === 'three_cards' ? U.t('3 Cards · Deeper reflection') : U.t('1 Card · Quick clarity');
    els.modeCost.innerHTML = w.CoinGate.coinIcon(17) + '<span>' + U.num(cost) + '</span>';
    validateLive();
  }

  function validateQuestion() {
    const q = els.qInput.value.trim();
    state.question = q;
    if (q.length < 5 || q.length > 300) { showQError(U.t('Please enter a question between 5 and 300 characters.')); return false; }
    clearQError();
    return true;
  }
  function validateLive() {
    const len = els.qInput.value.trim().length;
    const negative = w.Store.coins() < 0;
    const lenOk = len >= 5 && len <= 300;
    let note = U.t('Gold Coins are spent when you reveal. New here? You start with 0 — add some to begin.');
    if (negative) note = U.t('Your Gold Coins balance is negative. Add Gold Coins to continue.');
    else if (!lenOk) note = U.t('Enter a question (5–300 characters) to reveal your cards.');
    else if (w.Store.isAuthed() && w.Store.coins() < modeCost()) note = U.t('You need {n} Gold Coins for this reading. Add some to begin.', { n: U.num(modeCost()) });
    els.panelNote.textContent = note;
    els.revealBtn.disabled = state.processing || state.phase !== 'editing' || !lenOk || negative;
  }

  function setFormEnabled(on) {
    els.qInput.disabled = !on;
    U.$$('.chip', els.catChips).forEach(function (c) { c.disabled = !on; });
    U.$$('.segmented__btn', els.modeSeg).forEach(function (b) { b.disabled = !on; });
  }

  function updateChrome() {
    const editing = state.phase === 'editing';
    els.postActions.style.display = editing ? 'none' : '';
    els.revealBtn.style.display = editing ? '' : 'none';
  }
  function showQError(m) { els.qError.textContent = m; els.qError.style.display = ''; }
  function clearQError() { els.qError.textContent = ''; els.qError.style.display = 'none'; }

  /* ------------------------------ Reveal ------------------------------ */
  function onReveal() {
    if (state.phase !== 'editing') return;
    if (state.processing || state.spending) return;
    if (!validateQuestion()) return;

    const actionContext = {
      type: 'tarot_reveal', page: 'tarot.html',
      question: state.question, category: state.category, mode: state.mode,
    };

    if (!w.Store.isAuthed()) {
      w.AuthModal.open({ actionContext: actionContext, onSuccess: function () { runReveal(actionContext); } });
      return;
    }
    runReveal(actionContext);
  }

  async function runReveal(actionContext) {
    if (state.spending || state.processing) return;
    const cost = modeCost();

    /* 前置守卫（与 CoinGate.ensure 同口径，但保留登录后 onSuccess 恢复） */
    if (w.Store.coins() < 0) { w.CoinGate.negativeBalance(); return; }
    if (w.Store.coins() < cost) { w.CoinGate.notEnough({ required: cost, actionContext: actionContext }); return; }

    const ok = await w.CoinGate.confirmSpend({
      title: U.t('Reveal your cards?'),
      sub: U.t('Gold Coins are spent when the reading is created. This cannot be undone.'),
      desc: state.mode === 'three_cards'
        ? U.t('A 3-card reflection draws Situation, Influence and Reflection positions.')
        : U.t('A 1-card reflection draws a single focused card.'),
      cost: cost,
      priceLabel: U.t('Cost'),
      confirmLabel: state.mode === 'three_cards' ? U.t('Reveal My Cards') : U.t('Reveal My Card'),
    });
    if (!ok) return;

    state.spending = true;
    state.processing = true;
    state.phase = 'reading';
    updateChrome();
    validateLive();

    try {
      const res = await w.Api.createReading({
        question: state.question,
        category: state.category || 'personal_growth',
        spreadType: state.mode,
        requestId: U.requestId(),
      });
      state.readingId = res.readingId;
      state.cards = res.cards;

      await playShuffle(state.cards.length);
      await revealSequence(state.cards);
      await synthesize(state.readingId);
    } catch (err) {
      state.spending = false;
      state.processing = false;
      state.phase = 'editing';
      updateChrome();
      validateLive();
      const handled = w.CoinGate.handle(err, actionContext);
      if (!handled) w.Toast.error(U.t('Unable to start the reading. Please try again.'));
    }
  }

  /* --------------------------- Stage states --------------------------- */
  function renderPreview() {
    if (state.phase !== 'editing') return;
    const n = state.mode === 'three_cards' ? 3 : 1;
    els.stage.innerHTML = '';
    const wrap = U.el('div', { class: 'stage-preview' }, [
      U.el('p', { class: 'stage-preview__hint', text: n === 3 ? U.t('Three cards will be drawn for you.') : U.t('One card will be drawn for you.') }),
    ]);
    const row = U.el('div', { class: 'stage-preview__row' });
    for (let i = 0; i < n; i++) row.appendChild(cardBackEl());
    wrap.appendChild(row);
    els.stage.appendChild(wrap);
  }

  function cardBackEl() {
    const c = U.el('div', { class: 'tcard' });
    const inner = U.el('div', { class: 'tcard__inner' });
    const back = U.el('div', { class: 'tcard__back' });
    applyCardBack(back);
    inner.appendChild(back);
    c.appendChild(inner);
    return c;
  }

  function playShuffle(count) {
    return new Promise(function (resolve) {
      els.stage.innerHTML = '';
      const s = U.el('div', { class: 'stage-shuffle' });
      for (let i = 0; i < 9; i++) {
        const card = U.el('div', { class: 'shuffle-card' });
        applyCardBack(card);
        s.appendChild(card);
      }
      els.stage.appendChild(s);
      setTimeout(resolve, 2100);
    });
  }

  /** 逐张揭牌：用户点击当前卡背才翻面，不触发随机/扣费/LLM */
  function revealSequence(cards) {
    return new Promise(function (resolve) {
      let idx = 0;
      let resolved = false;
      const finish = function () { if (!resolved) { resolved = true; setTimeout(resolve, 600); } };

      const hint = U.el('p', { class: 'stage-reveal__hint' });
      const row = U.el('div', { class: 'stage-reveal__row' });
      const wrap = U.el('div', { class: 'stage-reveal' }, [hint, row]);
      els.stage.innerHTML = '';
      els.stage.appendChild(wrap);

      const tcards = cards.map(function (card) {
        const roleKey = card.role === 'single' ? 'focus' : card.role;
        const tc = buildCardEl(card, { label: ROLE_LABELS[roleKey] || '' });
        row.appendChild(tc.el);
        return tc;
      });

      function setHint() {
        if (idx >= cards.length) { hint.textContent = ''; return; }
        const roleKey = cards[idx].role === 'single' ? 'focus' : cards[idx].role;
        hint.textContent = cards.length === 1 ? U.t('Tap to reveal your card') : (U.t('Reveal the') + ' ' + ROLE_LABELS[roleKey]);
        tcards[idx].el.classList.add('is-current');
      }

      function flipCurrent() {
        if (idx >= cards.length) return;
        const tc = tcards[idx];
        tc.el.classList.remove('is-current');
        tc.reveal();
        idx++;
        if (idx >= cards.length) { setHint(); finish(); return; }
        setHint();
      }

      tcards.forEach(function (tc, i) {
        tc.el.addEventListener('click', function () { if (i === idx && !tc.revealed) flipCurrent(); });
      });

      setHint();
    });
  }

  async function synthesize(readingId) {
    els.stage.innerHTML = '';
    const s = U.el('div', { class: 'stage-synth' }, [
      U.el('div', { class: 'stage-synth__glow' }),
      U.el('p', { class: 'stage-synth__text', text: U.t('Connecting the cards to your question…') }),
      U.el('p', { class: 'stage-synth__sub', text: U.t('Weaving your reflection together.') }),
    ]);
    els.stage.appendChild(s);

    await U.sleep(800);
    let reading = await w.Api.waitReading(readingId, 9000);

    if (reading && reading.status === 'generating') {
      s.querySelector('.stage-synth__text').textContent = U.t("Your cards are ready. We're finishing your interpretation.");
      s.querySelector('.stage-synth__sub').textContent = '';
      reading = await w.Api.waitReading(readingId, 9000);
    }

    if (!reading) { w.Toast.info(U.t("We're still finishing your interpretation. Check History shortly.")); startNewReading(true); return; }
    if (reading.status === 'failed_refunded') {
      w.Toast.error(U.t('Generation failed. Your Gold Coins have been returned.'));
      startNewReading(true);
      return;
    }
    showResult(reading);
  }

  /* ------------------------------ Cards ------------------------------ */
  function buildCardEl(card, opts) {
    const preset = presetColorOf(card.preset);
    const initial = String(U.t(card.name) || '?').charAt(0);
    const imageSrc = w.TAROT_ASSETS ? w.TAROT_ASSETS.front(card) : '';
    const el = U.el('div', { class: 'tcard' + (card.orientation === 'reversed' ? ' is-reversed' : '') });
    el.innerHTML =
      '<div class="tcard__inner">' +
        '<div class="tcard__back"></div>' +
        '<div class="tcard__face">' +
          '<div class="tcard__art-frame">' +
            '<div class="tcard__emblem" style="background:linear-gradient(150deg,' + preset + ',transparent)">' + U.esc(initial) + '</div>' +
            (imageSrc ? '<img class="tcard__art" src="' + U.esc(imageSrc) + '" alt="" width="1024" height="1536" decoding="async" draggable="false">' : '') +
          '</div>' +
          '<div class="tcard__role">' + U.esc(opts.label || '') + '</div>' +
          '<div class="tcard__meta">' +
            '<div class="tcard__name">' + U.esc(U.t(card.name)) + '</div>' +
            '<div class="tcard__orient">' + (card.orientation === 'reversed' ? U.t('Reversed') : U.t('Upright')) + '</div>' +
            '<div class="tcard__keys">' + U.esc((card.keywords || []).map(U.t).join(' · ')) + '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    applyCardBack(el.querySelector('.tcard__back'));
    const art = el.querySelector('.tcard__art');
    if (art) {
      art.addEventListener('error', function () {
        art.hidden = true;
        el.classList.add('has-art-error');
      });
    }
    let revealed = false;
    return {
      el: el,
      get revealed() { return revealed; },
      reveal: function () { if (revealed) return; revealed = true; el.classList.add('is-flipped', 'is-revealed'); },
    };
  }

  /* ------------------------------ Result ------------------------------ */
  function section(title, node) {
    return U.el('div', { class: 'result__section' }, [U.el('h3', { text: title }), node]);
  }

  function showResult(reading) {
    state.processing = false;
    state.spending = false;
    state.phase = 'reading';
    setFormEnabled(false);
    updateChrome();
    validateLive();
    els.postActions.style.display = '';

    const isFallback = reading.status === 'fallback_completed';
    els.stage.innerHTML = '';
    const r = U.el('div', { class: 'result' });
    r.appendChild(resultHero(reading, isFallback));
    r.appendChild(isFallback ? renderFallbackBody(reading) : renderCompletedBody(reading));
    r.appendChild(U.el('p', { class: 'disclaimer-mini', text: U.t(DISCLAIMER) }));
    els.stage.appendChild(r);
  }

  function resultHero(reading, isFallback) {
    const hero = U.el('div', { class: 'result__hero' });
    const heroCards = U.el('div', { class: 'result__hero-cards' });
    reading.cards.forEach(function (c) { const m = buildCardEl(c, { label: '' }); m.reveal(); heroCards.appendChild(m.el); });
    hero.appendChild(heroCards);
    const hcol = U.el('div', {}, [
      U.el('h2', { class: 'result__title', text: U.t('Your Reflection') }),
      U.el('p', { class: 'result__meta', text: U.dateTime(reading.createdAt) + ' · ' + modeLabelFromSpread(reading.spreadType) + ' · ' + U.num(reading.costCoins) + ' Gold Coins' }),
    ]);
    hero.appendChild(hcol);
    const pills = U.el('div', { class: 'result__pills' }, [
      U.el('span', { class: 'pill-status ' + (isFallback ? 'pill-status--warn' : 'pill-status--ok'), text: isFallback ? U.t('Basic reflection') : U.t('Completed') }),
    ]);
    hero.appendChild(pills);
    return hero;
  }

  function renderCompletedBody(reading) {
    const wrap = U.el('div');
    const res = reading.result;

    wrap.appendChild(section(U.t('Your Answer'), U.el('p', { class: 'result__answer', text: res.directAnswer })));

    if (reading.spreadType === 'single_card') {
      const c = reading.cards[0];
      const faceBlock = U.el('div', { class: 'result__card-block' }, [
        faceMini(c),
        U.el('div', {}, [
          U.el('div', { class: 'result__card-name', text: U.t(c.name) }),
          U.el('div', { class: 'result__card-orient', text: c.orientation === 'reversed' ? U.t('Reversed') : U.t('Upright') }),
          U.el('div', { class: 'result__text', text: (c.keywords || []).map(U.t).join(' · ') }),
        ]),
      ]);
      wrap.appendChild(section(U.t('The Card'), faceBlock));
      wrap.appendChild(section(U.t('What This Card Is Showing'), U.el('p', { class: 'result__text', text: res.interpretation })));
    } else {
      res.cards.forEach(function (rc) {
        const c = reading.cards.find(function (x) { return x.role === rc.role; }) || {};
        const block = U.el('div', { class: 'result__card-block' }, [
          faceMini(c),
          U.el('div', {}, [
            U.el('div', { class: 'result__card-name', text: rc.cardName }),
            U.el('div', { class: 'result__card-orient', text: (c.orientation === 'reversed' ? U.t('Reversed') : U.t('Upright')) }),
            U.el('p', { class: 'result__text', text: rc.interpretation }),
          ]),
        ]);
        wrap.appendChild(section(ROLE_LABELS[rc.role] || rc.role, block));
      });
      wrap.appendChild(section(U.t('What the Cards Say Together'), U.el('p', { class: 'result__text', text: res.synthesis })));
    }

    wrap.appendChild(section(U.t('Keep in Mind'), U.el('p', { class: 'result__text', text: res.advice })));

    const explore = U.el('div', { class: 'result__section' }, [U.el('h3', { text: U.t('Explore Further') })]);
    const fl = U.el('div', { class: 'result__explore' });
    (res.followUps || []).forEach(function (f) {
      fl.appendChild(U.el('button', { class: 'followup', type: 'button', text: f, onclick: function () { setQuestionAndNew(f); } }));
    });
    explore.appendChild(fl);

    const cta = U.el('div', { class: 'result__cta' }, [
      U.el('button', { class: 'btn btn--secondary', type: 'button', text: U.t('Ask Another Question'), onclick: function () { startNewReading(); } }),
      U.el('button', { class: 'btn btn--primary', type: 'button', text: U.t('Explore This with an AI Guide'), onclick: function () { exploreWithGuide(reading); } }),
    ]);
    explore.appendChild(cta);
    wrap.appendChild(explore);
    return wrap;
  }

  function renderFallbackBody(reading) {
    const wrap = U.el('div');
    const fb = reading.fallback;

    fb.cardSummaries.forEach(function (cs) {
      const c = reading.cards.find(function (x) { return x.role === cs.role; }) || {};
      const block = U.el('div', { class: 'result__card-block' }, [
        faceMini(c),
        U.el('div', {}, [
          U.el('div', { class: 'result__card-name', text: U.t(cs.cardName) }),
          U.el('div', { class: 'result__card-orient', text: (cs.orientation === 'reversed' ? U.t('Reversed') : U.t('Upright')) }),
          U.el('p', { class: 'result__text', text: cs.summary }),
        ]),
      ]);
      wrap.appendChild(section(ROLE_LABELS[cs.role] || cs.role, block));
    });

    wrap.appendChild(section(U.t('Basic reflection'), U.el('p', { class: 'result__text', text: fb.basicSynthesis })));

    const cta = U.el('div', { class: 'result__cta' }, [
      U.el('button', { class: 'btn btn--primary', type: 'button', text: U.t('Complete Interpretation'), onclick: function () { completeInterpretation(reading.id); } }),
      U.el('button', { class: 'btn btn--ghost', type: 'button', text: U.t('Explore This with an AI Guide'), onclick: function () { exploreWithGuide(reading); } }),
    ]);
    wrap.appendChild(cta);
    return wrap;
  }

  function faceMini(card) {
    const m = buildCardEl(card, { label: '' });
    m.reveal();
    return m.el;
  }

  /* ------------------------- Post-reading actions ------------------------- */
  function setQuestionAndNew(text) {
    startNewReading();
    els.qInput.value = text;
    els.qCount.textContent = String(text.length);
    validateLive();
    els.qInput.focus();
  }

  function startNewReading() {
    state.processing = false;
    state.spending = false;
    state.readingId = null;
    state.cards = null;
    state.phase = 'editing';
    els.postActions.style.display = 'none';
    els.qInput.value = '';
    els.qCount.textContent = '0';
    clearQError();
    setFormEnabled(true);
    selectCategory(null, true);
    selectMode('three_cards', true);
    updateChrome();
    validateLive();
    renderPreview();
    els.qInput.focus();
  }

  function exploreWithGuide(reading) {
    w.Store.setHandoffDraft({
      source: 'Tarot Reflection',
      sourceId: reading.id,
      text: '@Tarot Reflection ' + U.t('Help me understand this report.'),
      guide: CFG.handoff.tarotDefaultGuide,
    });
    /* 规范 09号 §9.2：导流直接进入对应 AI Guide 聊天页，预填草稿，等待用户手动 Send */
    w.U.go(CFG.routes.guideChat, { guide: CFG.handoff.tarotDefaultGuide });
  }

  async function completeInterpretation(readingId) {
    const btn = U.$('#completeBtn');
    if (btn) { btn.disabled = true; btn.textContent = U.t('Completing…'); }
    try {
      const res = await w.Api.completeInterpretation(readingId);
      if (res.ok) {
        w.Toast.success(U.t('Interpretation completed.'));
        const fresh = await w.Api.getReading(readingId);
        if (fresh) showResult(fresh);
      } else {
        w.Toast.info(U.t('Still unable to complete. You can try again.'));
        if (btn) { btn.disabled = false; btn.textContent = U.t('Complete Interpretation'); }
      }
    } catch (e) {
      w.Toast.error(U.t('Could not complete the interpretation.'));
      if (btn) { btn.disabled = false; btn.textContent = U.t('Complete Interpretation'); }
    }
  }

  /* ------------------------------ History ------------------------------ */
  async function openHistory() {
    const m = w.Modal.open({ title: U.t('Your Tarot History'), wide: true });
    const list = U.el('div', { class: 'history-list' });
    m.setBody([list]);

    async function reload() {
      let items = [];
      try { items = await w.Api.listReadings(); } catch (_) {}
      renderHistoryList(list, items, reload);
    }
    await reload();
  }

  function renderHistoryList(list, items, reload) {
    list.innerHTML = '';
    const visible = (items || []).filter(function (r) { return r.status === 'completed' || r.status === 'fallback_completed'; });
    if (!visible.length) {
      list.appendChild(U.el('div', { class: 'history-empty', text: U.t('No readings yet. Your reflections will appear here.') }));
      return;
    }
    visible.forEach(function (r) {
      const item = U.el('div', { class: 'history-item' }, [
        U.el('div', { class: 'history-item__main' }, [
          U.el('div', { class: 'history-item__q', text: r.question || U.t('(no question)') }),
          U.el('div', { class: 'history-item__meta', text: modeLabelFromSpread(r.spreadType) + ' · ' + r.cards.map(function (c) { return U.t(c.name); }).join(', ') + ' · ' + U.date(r.createdAt) }),
        ]),
        U.el('button', { class: 'history-item__del', 'aria-label': 'Delete reading', html: trashSvg() }),
      ]);
      item.addEventListener('click', function () { m_close(m); viewReading(r.id); });
      const del = item.querySelector('.history-item__del');
      del.addEventListener('click', function (e) { e.stopPropagation(); confirmDelete(r.id, reload); });
      list.appendChild(item);
    });
  }

  function m_close(m) { if (m && m.close) m.close(); }

  async function viewReading(id) {
    try {
      const r = await w.Api.getReading(id);
      if (r) showResult(r);
      else w.Toast.error(U.t('Could not open this reading.'));
    } catch (e) { w.Toast.error(U.t('Could not open this reading.')); }
  }

  function confirmDelete(id, onDone) {
    const m = w.Modal.open({
      title: U.t('Delete this reading?'),
      sub: U.t('This will remove the reading from your history. It will not refund Gold Coins.'),
    });
    m.setActions([
      { label: U.t('Cancel'), variant: 'ghost', onClick: function () { m.close(); } },
      {
        label: U.t('Delete'), variant: 'danger', onClick: async function () {
          m.close();
          await w.Api.deleteReading(id);
          w.Toast.success(U.t('Reading deleted.'));
          onDone && onDone();
        },
      },
    ]);
  }

  function trashSvg() {
    return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/></svg>';
  }
})(window);
