/* ==========================================================================
   Lunavia — Account 页控制器
   规范：11Account页面与RecentContent入口 §1-§8
   - Email / Gold Coins / Add 入口
   - AI Guides Usage 进度条 / Unlock 入口
   - Billing 两张表（Top-up Records / Gold Coins Activity，含 All/Income/Spending）
   - Recent Content（Tarot / Zodiac 入口，空态 / 局部加载失败）
   - 欠额提示 / Log Out / Delete Account（二次确认 + 邮箱验证）
   ========================================================================== */

(function (w) {
  'use strict';

  const CFG = w.LUNAVIA_CONFIG;
  const U = w.U;
  const SUPPORT = CFG.legal.support_email;

  const state = { activityFilter: 'all', summary: null };

  /* ---------------- 类型映射 ---------------- */
  const ACTIVITY_TYPE = {
    purchase:                  { label: U.t('Top-up'),                     cat: 'income' },
    generation_refund:        { label: U.t('Refund'),                     cat: 'income' },
    ai_guides_access_refund:  { label: U.t('Refund'),                     cat: 'income' },
    tarot_spend:              { label: U.t('Tarot Reflection'),           cat: 'spending' },
    zodiac_spend:             { label: U.t('Zodiac Portrait'),            cat: 'spending' },
    ai_guides_access_purchase:{ label: U.t('AI Guides Monthly Access'),   cat: 'spending' },
    ai_guides_token_overage:  { label: U.t('AI Guides Token Overage'),    cat: 'spending' },
    manual_adjustment:        { label: U.t('Adjustment'),                 cat: 'income' },
  };

  function topupStatusLabel(s) {
    switch (s) {
      case 'coins_added': return U.t('Completed');
      case 'refunded': return U.t('Refunded');
      case 'payment_failed':
      case 'payment_canceled':
      case 'checkout_expired': return U.t('Payment Not Completed');
      default: return U.t('Processing');
    }
  }

  function spreadLabel(t) { return t === 'three_cards' ? U.t('Three Cards') : U.t('Single Card'); }

  /* ---------------- 入口 ---------------- */
  function init() {
    if (!w.Store.isAuthed()) {
      document.getElementById('innerState').hidden = true;
      document.getElementById('guestState').hidden = false;
      document.getElementById('guestSignIn').addEventListener('click', function () {
        w.AuthModal.open({});
      });
      w.Store.on('auth', function () { if (w.Store.isAuthed()) location.reload(); });
      return;
    }

    document.getElementById('guestState').hidden = true;
    document.getElementById('innerState').hidden = false;

    wireActions();
    loadAll();
    w.Store.on('change', function () { /* 余额/解锁变化后刷新用量与金币 */ loadSummary(); });
    w.Store.on('auth', function () { location.reload(); });
  }

  function wireActions() {
    document.getElementById('addCoinsBtn').addEventListener('click', function () { U.go(CFG.routes.addCoins); });
    document.getElementById('negAdd').addEventListener('click', function () { U.go(CFG.routes.addCoins); });
    document.getElementById('negContact').addEventListener('click', function (e) {
      e.preventDefault();
      window.location.href = 'mailto:' + SUPPORT;
    });
    document.getElementById('logoutBtn').addEventListener('click', confirmLogout);
    document.getElementById('deleteBtn').addEventListener('click', confirmDeleteStep1);

    const filter = document.getElementById('activityFilter');
    filter.addEventListener('click', function (e) {
      const b = e.target.closest('.segmented__btn');
      if (!b) return;
      state.activityFilter = b.dataset.filter;
      filter.querySelectorAll('.segmented__btn').forEach(function (x) {
        const on = x === b;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      loadActivity();
    });
  }

  async function loadAll() {
    await loadSummary();
    loadRecent();
    loadTopup();
    loadActivity();
  }

  /* ---------------- Summary ---------------- */
  async function loadSummary() {
    try {
      const s = await w.Api.accountSummary();
      state.summary = s;
      document.getElementById('accEmail').textContent = s.email;
      const coins = document.getElementById('coinsVal');
      coins.textContent = U.num(s.goldCoins) + ' ' + U.t('Gold Coins');
      coins.classList.toggle('is-negative', s.isNegative);

      const neg = document.getElementById('negAlert');
      if (s.isNegative) {
        neg.hidden = false;
        document.getElementById('negAlertText').textContent =
          U.t('Some Gold Coins were reversed after a payment update. Add Gold Coins or contact {support_email}.', { support_email: SUPPORT });
      } else {
        neg.hidden = true;
      }

      renderUsage(s.guidesAccess);
    } catch (e) {
      // 整页失败：基本信息拿不到
      const inner = document.getElementById('innerState');
      inner.innerHTML = '<p class="account__error">' + U.t('Account could not be loaded.') + '</p>' +
        '<button type="button" class="btn btn--secondary" onclick="location.reload()">' + U.t('Try Again') + '</button>';
    }
  }

  function renderUsage(acc) {
    const body = document.getElementById('usageBody');
    if (acc && acc.active) {
      const d = U.date(acc.expiresAt);
      const used = acc.tokensUsed || 0;
      const inc = acc.tokensIncluded || CFG.guidesAccess.includedTokens;
      const pct = Math.max(0, Math.min(100, (used / inc) * 100));
      body.innerHTML =
        '<p class="account__usage-title">' + U.t('AI Guides unlocked until {d}', { d: d }) + '</p>' +
        '<p class="account__usage-sub">' + U.t('AI Guide usage: {used} / {inc} tokens this period', { used: U.num(used), inc: U.num(inc) }) + '</p>' +
        '<div class="tokenbar"><span class="tokenbar__fill" style="width:' + pct.toFixed(1) + '%"></span></div>';
    } else {
      const expired = acc && acc.expiresAt && new Date(acc.expiresAt).getTime() < Date.now();
      body.innerHTML =
        '<p class="account__usage-sub">' + (expired ? U.t('AI Guides access expired.') : U.t('Unlock AI Guides for 30 days.')) +
          ' ' + U.t('Includes 3,000,000 tokens across all four AI Guides.') + '</p>' +
        '<button type="button" class="btn btn--primary btn--sm" id="usageUnlock">' + U.t('Unlock AI Guides') + '</button>';
      const ub = document.getElementById('usageUnlock');
      if (ub) ub.addEventListener('click', function () {
        w.CoinGate.unlockGuides({ type: 'account_unlock', page: CFG.routes.account }).then(function (ok) {
          if (ok) loadSummary();
        });
      });
    }
  }

  /* ---------------- Recent Content ---------------- */
  async function loadRecent() {
    const body = document.getElementById('recentBody');
    try {
      const data = await w.Api.recentContent(6);
      const items = [];
      (data.tarot || []).forEach(function (r) {
        items.push({ kind: 'tarot', id: r.id, title: r.question || U.t('Tarot Reflection'),
          meta: spreadLabel(r.spreadType) + ' · ' + r.cards.map(function (c) { return c.name; }).join(', '),
          date: r.createdAt, href: U.buildUrl(CFG.routes.tarot, { reading: r.id }) });
      });
      (data.zodiac || []).forEach(function (p) {
        items.push({ kind: 'zodiac', id: p.id, title: U.t(p.signName) + ' ' + U.t('Portrait'),
          meta: U.t('Born ') + p.birthDate + ' · ' + U.date(p.createdAt),
          date: p.createdAt, href: U.buildUrl(CFG.routes.zodiac, { portrait: p.id }) });
      });
      items.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });

      if (!items.length) {
        body.innerHTML =
          '<p class="account__recent-empty">' + U.t('No recent reflections yet.') + '</p>' +
          '<p class="account__recent-sub">' + U.t('Start with Tarot or Zodiac to create your first reflection.') + '</p>' +
          '<div class="account__recent-actions">' +
            '<a class="btn btn--secondary btn--sm" href="' + CFG.routes.tarot + '">' + U.t('Start Tarot Reflection') + '</a>' +
            '<a class="btn btn--secondary btn--sm" href="' + CFG.routes.zodiac + '">' + U.t('Create Zodiac Portrait') + '</a>' +
          '</div>';
        return;
      }

      const list = document.createElement('div');
      list.className = 'recent-list';
      items.forEach(function (it) {
        const a = document.createElement('a');
        a.className = 'recent-item recent-item--' + it.kind;
        a.href = it.href;
        a.innerHTML =
          '<span class="recent-item__tag">' + (it.kind === 'tarot' ? U.t('Tarot') : U.t('Zodiac')) + '</span>' +
          '<span class="recent-item__title">' + U.esc(it.title) + '</span>' +
          '<span class="recent-item__meta">' + U.esc(it.meta) + '</span>';
        list.appendChild(a);
      });
      body.innerHTML = '';
      body.appendChild(list);
    } catch (e) {
      body.innerHTML =
        '<p class="account__recent-empty">' + U.t('Recent content could not be loaded.') + '</p>' +
        '<button type="button" class="btn btn--ghost btn--sm" id="recentRetry">' + U.t('Try Again') + '</button>';
      const rb = document.getElementById('recentRetry');
      if (rb) rb.addEventListener('click', loadRecent);
    }
  }

  /* ---------------- Top-up Records ---------------- */
  async function loadTopup() {
    const body = document.getElementById('topupBody');
    try {
      const orders = await w.Api.topUpRecords();
      if (!orders.length) {
        body.innerHTML = '<p class="account__table-empty">' + U.t('No top-up records yet.') + '</p>' +
          '<button type="button" class="btn btn--ghost btn--sm" id="topupAdd">' + U.t('Add Gold Coins') + '</button>';
        const ab = document.getElementById('topupAdd');
        if (ab) ab.addEventListener('click', function () { U.go(CFG.routes.addCoins); });
        return;
      }
      const rows = orders.map(function (o) {
        return [
          U.esc(o.orderNo),
          U.dateTime(o.createdAt),
          U.usd(o.amountUsd) + ' ' + U.t('USD'),
          U.num(o.coins) + ' ' + U.t('Gold Coins'),
          topupStatusLabel(o.status),
        ];
      });
      renderTable(body, [U.t('Order No.'), U.t('Date'), U.t('Amount'), U.t('Gold Coins'), U.t('Status')], rows, 'topup');
    } catch (e) {
      body.innerHTML = '<p class="account__table-empty">' + U.t('Top-up records could not be loaded.') + '</p>' +
        '<button type="button" class="btn btn--ghost btn--sm" id="topupRetry">' + U.t('Try Again') + '</button>';
      const rb = document.getElementById('topupRetry');
      if (rb) rb.addEventListener('click', loadTopup);
    }
  }

  /* ---------------- Gold Coins Activity ---------------- */
  async function loadActivity() {
    const body = document.getElementById('activityBody');
    try {
      const txs = await w.Api.goldCoinsActivity();
      let list = txs.slice();
      if (state.activityFilter === 'income') list = list.filter(function (t) { return t.amount > 0; });
      else if (state.activityFilter === 'spending') list = list.filter(function (t) { return t.amount < 0; });

      if (!list.length) {
        body.innerHTML = '<p class="account__table-empty">' + U.t('No Gold Coins activity yet.') + '</p>';
        return;
      }

      const rows = list.map(function (t) {
        const map = ACTIVITY_TYPE[t.type] || { label: t.type, cat: 'income' };
        const amt = Number(t.amount);
        const change = (amt >= 0 ? '+' : '-') + U.num(Math.abs(amt)) + ' ' + U.t('Gold Coins');
        return [
          U.dateTime(t.createdAt),
          map.label,
          describeTx(t),
          change,
          U.num(t.balanceAfter) + ' ' + U.t('Gold Coins'),
          U.t('Completed'),
        ];
      });
      renderTable(body, [U.t('Date'), U.t('Type'), U.t('Description'), U.t('Change'), U.t('Balance'), U.t('Status')], rows, 'activity');
    } catch (e) {
      body.innerHTML = '<p class="account__table-empty">' + U.t('Gold Coins activity could not be loaded.') + '</p>' +
        '<button type="button" class="btn btn--ghost btn--sm" id="actRetry">' + U.t('Try Again') + '</button>';
      const rb = document.getElementById('actRetry');
      if (rb) rb.addEventListener('click', loadActivity);
    }
  }

  function describeTx(t) {
    const m = t.meta || {};
    if (t.type === 'tarot_spend') return spreadLabel(m.spreadType || '') + ' ' + U.t('Tarot Reflection');
    if (t.type === 'purchase') return U.t('Gold Coins top-up');
    if (t.type === 'ai_guides_token_overage') return U.t('Token overage');
    return ACTIVITY_TYPE[t.type] ? ACTIVITY_TYPE[t.type].label : t.type;
  }

  function renderTable(host, headers, rows, kind) {
    const table = document.createElement('div');
    table.className = 'dtable dtable--' + kind;
    const thead = document.createElement('div');
    thead.className = 'dtable__head';
    thead.innerHTML = headers.map(function (h) { return '<span>' + h + '</span>'; }).join('');
    table.appendChild(thead);
    const tbody = document.createElement('div');
    tbody.className = 'dtable__body';
    rows.forEach(function (r) {
      const row = document.createElement('div');
      row.className = 'dtable__row';
      row.innerHTML = r.map(function (c, i) {
        const cls = (kind === 'activity' && i === 3) ? ' is-' + (c.indexOf('+') === 0 ? 'pos' : 'neg') : '';
        return '<span class="dtable__cell' + cls + '"><span class="dtable__k">' + headers[i] + '</span>' + U.esc(String(c)) + '</span>';
      }).join('');
      tbody.appendChild(row);
    });
    table.appendChild(tbody);
    host.innerHTML = '';
    host.appendChild(table);
  }

  /* ---------------- Log Out ---------------- */
  function confirmLogout() {
    const m = w.Modal.confirm({
      title: U.t('Log out of Lunavia?'),
      sub: U.t('You can sign in again with your email at any time.'),
      confirmLabel: U.t('Log Out'),
      cancelLabel: U.t('Cancel'),
      confirmVariant: 'secondary',
    });
    m.then(async function (ok) {
      if (!ok) return;
      try {
        await w.Api.logout();
        w.Toast.info('Signed out.');
        U.go(CFG.routes.home);
      } catch (e) {
        w.Toast.error(U.t('Could not log out. Please try again.'));
      }
    });
  }

  /* ---------------- Delete Account（二次确认 + 邮箱验证） ---------------- */
  function confirmDeleteStep1() {
    const m = w.Modal.open({
      title: U.t('Delete account'),
      body: [
        w.U.el('p', { class: 'modal__text', text: U.t('This will permanently remove access to your Gold Coins and saved reflections.') }),
        w.U.el('p', { class: 'modal__text', text: U.t('Some payment, fraud prevention, legal and accounting records may be retained as required.') }),
      ],
      actions: [
        { label: U.t('Cancel'), variant: 'ghost', onClick: () => m.close() },
        { label: U.t('Continue'), variant: 'danger', onClick: () => { m.close(); confirmDeleteStep2(); } },
      ],
    });
  }

  function confirmDeleteStep2() {
    const email = (state.summary && state.summary.email) || '';
    const input = w.U.el('input', { class: 'input', type: 'email', placeholder: U.t('Type your email to confirm'), 'data-autofocus': '' });
    const err = w.U.el('p', { class: 'field__error', text: '' });
    err.style.display = 'none';

    const m = w.Modal.open({
      title: U.t('Delete my account'),
      body: [
        w.U.el('p', { class: 'modal__text', text: U.t('This cannot be undone. Type your email address to confirm.') }),
        w.U.el('div', { class: 'field' }, [w.U.el('label', { class: 'label', text: U.t('Confirm email') }), input, err]),
      ],
      actions: [
        { label: U.t('Cancel'), variant: 'ghost', onClick: () => m.close() },
        { label: U.t('Delete my account'), variant: 'danger', id: 'delConfirm', onClick: async function () {
          if (String(input.value || '').trim().toLowerCase() !== email.toLowerCase()) {
            err.textContent = U.t('Email does not match.');
            err.style.display = '';
            return;
          }
          m.setBusy('delConfirm', true, U.t('Deleting your account...'));
          try {
            await w.Api.deleteAccount();
            m.close();
            w.Toast.success(U.t('Your account has been deleted.'));
            U.go(CFG.routes.home);
          } catch (e) {
            m.setBusy('delConfirm', false);
            w.Toast.error(U.t('Account deletion could not be completed. Please try again or contact {support_email}.', { support_email: SUPPORT }));
          }
        } },
      ],
    });
  }

  w.App.onReady(init);
})(window);
