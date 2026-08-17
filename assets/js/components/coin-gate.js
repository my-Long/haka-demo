/* ==========================================================================
   Lunavia — Gold Coins 付费闸门
   规范：10Gold_Coins充值与消费 + 12号 §4.2 / §4.3 / §8.4
   统一处理四件事：
   1. 付费前确认（明确展示将要消耗的 Gold Coins 数量）
   2. 余额不足（不扣费、不创建生成任务，引导 Add Gold Coins 并可返回原动作）
   3. 未登录（交给 AuthModal，并保留 actionContext）
   4. 欠额（Refund 撤回导致余额为负 → 暂停付费功能，提示补足）
   ========================================================================== */

(function (w) {
  'use strict';

  const CFG = w.LUNAVIA_CONFIG;
  const CoinGate = {};

  function coinIcon(size) {
    const s = size || 16;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
      '<circle cx="10" cy="10" r="8" stroke="currentColor" stroke-width="1.4"/>' +
      '<path d="M10 5.4l1.25 2.9 3.15.28-2.38 2.08.71 3.08L10 12.12l-2.73 1.62.71-3.08L5.6 8.58l3.15-.28L10 5.4z" fill="currentColor"/>' +
      '</svg>';
  }
  CoinGate.coinIcon = coinIcon;

  /** 统一的价格行：Label + 金币图标 + 数量 */
  CoinGate.priceRow = function (label, coins) {
    const val = w.U.el('span', { class: 'price-row__value' });
    val.innerHTML = coinIcon(17) + '<span>' + w.U.num(coins) + '</span>';
    return w.U.el('div', { class: 'price-row' }, [
      w.U.el('span', { class: 'price-row__label', text: label }),
      val,
    ]);
  };

  /**
   * 付费确认弹窗
   * @returns {Promise<boolean>}
   */
  CoinGate.confirmSpend = function (o) {
    const balance = w.Store.coins();
    const after = balance - o.cost;
    const body = [
      o.desc ? w.U.el('p', { class: 'modal__text', text: w.U.t(o.desc) }) : null,
      CoinGate.priceRow(w.U.t(o.priceLabel || 'Cost'), o.cost),
      w.U.el('p', {
        class: 'field__hint',
        text: w.U.t('Balance after: {n} Gold Coins. Gold Coins are non-refundable once used.', { n: w.U.num(after) }),
      }),
    ].filter(Boolean);

    return w.Modal.confirm({
      title: o.title,
      sub: o.sub,
      body: body,
      confirmLabel: o.confirmLabel || w.U.t('Use {n} Gold Coins', { n: w.U.num(o.cost) }),
      cancelLabel: w.U.t('Cancel'),
      confirmVariant: 'primary',
    });
  };

  /** 余额不足 */
  CoinGate.notEnough = function (o) {
    const opts = o || {};
    const required = opts.required || 0;
    const balance = w.Store.coins();

    const body = [
      w.U.el('p', { class: 'modal__text', text: CFG.copy.notEnoughBody }),
      w.U.el('div', { class: 'gate-balance' }, [
        w.U.el('div', { class: 'gate-balance__row' }, [
          w.U.el('span', { text: w.U.t('Required') }),
          w.U.el('strong', { text: w.U.num(required) + ' GC' }),
        ]),
        w.U.el('div', { class: 'gate-balance__row' }, [
          w.U.el('span', { text: w.U.t('Your balance') }),
          w.U.el('strong', { text: w.U.num(balance) + ' GC' }),
        ]),
        w.U.el('div', { class: 'gate-balance__row gate-balance__row--gap' }, [
          w.U.el('span', { text: w.U.t('Short by') }),
          w.U.el('strong', { text: w.U.num(Math.max(0, required - balance)) + ' GC' }),
        ]),
      ]),
    ];

    const m = w.Modal.open({
      title: CFG.copy.notEnoughTitle,
      body: body,
      actions: [
        { label: w.U.t('Not now'), variant: 'ghost', onClick: () => m.close() },
        {
          label: w.U.t(CFG.copy.addCoins), variant: 'primary', autofocus: true,
          onClick: function () {
            /* 记录来源，充值成功后可回到原页面继续原动作 */
            if (opts.actionContext) w.Store.setActionContext(opts.actionContext);
            m.close();
            w.U.go(CFG.routes.addCoins, { need: required, from: currentPage() });
          },
        },
      ],
    });
    return m;
  };

  /** 欠额（余额为负）：暂停一切付费功能 */
  CoinGate.negativeBalance = function () {
    const m = w.Modal.open({
      title: w.U.t('Balance needs attention'),
      sub: w.U.t(CFG.copy.negativeBalance),
      body: [
        w.U.el('p', {
          class: 'modal__text',
          text: w.U.t('A previous payment was refunded or reversed, so the Gold Coins from that payment were removed. ' +
                'Paid features are paused until your balance is back to zero or above.'),
        }),
        w.U.el('div', { class: 'price-row' }, [
          w.U.el('span', { class: 'price-row__label', text: w.U.t('Current balance') }),
          w.U.el('span', { class: 'price-row__value', text: w.U.num(w.Store.coins()) + ' GC' }),
        ]),
        w.U.el('p', {
          class: 'field__hint',
          text: w.fillPlaceholders(w.U.t('Questions about a refund? Contact {support_email}.')),
        }),
      ],
      actions: [
        { label: w.U.t('Close'), variant: 'ghost', onClick: () => m.close() },
        { label: w.U.t(CFG.copy.addCoins), variant: 'primary', onClick: () => { m.close(); w.U.go(CFG.routes.addCoins); } },
      ],
    });
    return m;
  };

  function currentPage() {
    return location.pathname.split('/').pop() || 'index.html';
  }

  /**
   * 统一错误路由。页面 catch 后调用即可，返回 true 表示已妥善处理。
   * @param {Error} err          来自 Api 的错误（带 code）
   * @param {object} actionContext 登录/充值后要恢复的动作
   */
  CoinGate.handle = function (err, actionContext) {
    const code = err && err.code;
    if (code === 'AUTH_REQUIRED') {
      w.AuthModal.open({ actionContext: actionContext });
      return true;
    }
    if (code === 'INSUFFICIENT_COINS') {
      CoinGate.notEnough({ required: err.required, actionContext: actionContext });
      return true;
    }
    if (code === 'NEGATIVE_BALANCE') {
      CoinGate.negativeBalance();
      return true;
    }
    if (code === 'UNLOCK_FAILED') {
      w.Toast.error(CFG.copy.unlockFailed);
      return true;
    }
    return false;
  };

  /**
   * 付费动作的完整前置守卫：登录 → 欠额 → 余额 → 确认
   * 任一环节不通过都不会产生任何扣费。
   * @returns {Promise<boolean>}
   */
  CoinGate.ensure = async function (o) {
    if (!w.AuthModal.guard(o.actionContext, o.authReason)) return false;

    const balance = w.Store.coins();
    if (balance < 0) { CoinGate.negativeBalance(); return false; }
    if (balance < o.cost) {
      CoinGate.notEnough({ required: o.cost, actionContext: o.actionContext });
      return false;
    }
    if (o.skipConfirm) return true;
    return CoinGate.confirmSpend(o);
  };

  /**
   * AI Guides 月度解锁统一流程（09号 §7）。
   * 登录 → 已解锁则直接通过 → 确认扣 150,000 → 调用解锁 → 处理余额不足/失败。
   * @returns {Promise<boolean>}
   */
  CoinGate.unlockGuides = async function (actionContext) {
    if (!w.AuthModal.guard(actionContext, w.U.t('Sign in to unlock AI Guides.'))) return false;

    let acc;
    try { acc = await w.Api.guidesAccess(); } catch (e) { return false; }
    if (acc && acc.active) {
      w.Toast.info(w.U.t('AI Guides are already unlocked.'));
      return true;
    }

    const confirmed = await CoinGate.confirmSpend({
      title: w.U.t(CFG.copy.unlockTitle),
      desc: w.U.t(CFG.copy.unlockBody),
      priceLabel: 'AI Guides Monthly Access',
      cost: CFG.prices.guidesMonthly,
      confirmLabel: w.U.t(CFG.copy.unlockCta),
    });
    if (!confirmed) return false;

    try {
      await w.Api.unlockGuides(w.U.requestId());
      w.Toast.success(w.U.t('AI Guides unlocked for 30 days.'));
      w.Store.emit('change');
      return true;
    } catch (err) {
      if (err && err.code === 'INSUFFICIENT_COINS') {
        CoinGate.notEnough({ required: CFG.prices.guidesMonthly, actionContext: actionContext });
        return false;
      }
      w.Toast.error(w.U.t(CFG.copy.unlockFailed));
      return false;
    }
  };

  w.CoinGate = CoinGate;
})(window);
