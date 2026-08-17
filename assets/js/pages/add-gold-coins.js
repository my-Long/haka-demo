/* ==========================================================================
   Lunavia — Add Gold Coins 页面控制器
   流程：选择套餐 → 登录校验 → 创建 PaymentOrder（不发币）→ 模拟结账浮层
         → Pay：simulateCheckoutPaid → 跳转 payment-success（轮询到账）
         → Cancel：simulateCheckoutCanceled → 跳转 payment-cancel
   发币唯一入口是服务端 webhook（api.js handleWebhook），前端绝不自行发币。
   ========================================================================== */

(function (w) {
  'use strict';

  const CFG = w.LUNAVIA_CONFIG;
  const U = w.U;

  let selectedId = null;
  let busy = false;

  function init() {
    const inner = document.getElementById('innerState');
    const guest = document.getElementById('guestState');

    if (!w.Store.isAuthed()) {
      inner.hidden = true;
      guest.hidden = false;
      document.getElementById('guestSignIn').addEventListener('click', function () {
        w.AuthModal.open({
          actionContext: { type: 'add_coins', page: CFG.routes.addCoins, packageId: selectedId },
        });
      });
      w.Store.on('auth', function () { if (w.Store.isAuthed()) location.reload(); });
      return;
    }

    renderPackages(document.getElementById('pkgGrid'));

    const pre = U.query('package');
    if (pre) selectPackage(pre);
    else selectPackage(CFG.packages[0] && CFG.packages[0].id);

    document.getElementById('payCta').addEventListener('click', onContinue);

    const overlay = document.getElementById('checkout');
    document.getElementById('coScrim').addEventListener('click', function () { overlay.hidden = true; busy = false; });
    document.getElementById('coCloseBtn').addEventListener('click', function () { overlay.hidden = true; busy = false; });
  }

  function renderPackages(grid) {
    grid.innerHTML = '';
    CFG.packages.forEach(function (pkg) {
      const card = U.el('button', {
        type: 'button',
        class: 'pkg' + (pkg.tag ? ' pkg--featured' : ''),
        'data-id': pkg.id,
      });
      card.innerHTML =
        (pkg.tag ? '<span class="pkg__tag">' + U.t(pkg.tag) + '</span>' : '') +
        '<span class="pkg__label">' + U.t(pkg.label) + '</span>' +
        '<span class="pkg__price">' + U.usd(pkg.priceUsd) + '</span>' +
        '<span class="pkg__coins">' + U.num(pkg.coins) + ' ' + U.t('Gold Coins') + '</span>' +
        '<span class="pkg__select">' + U.t('Select') + '</span>';
      card.addEventListener('click', function () { selectPackage(pkg.id); });
      grid.appendChild(card);
    });
  }

  function selectPackage(id) {
    selectedId = id;
    U.$$('.pkg').forEach(function (c) {
      const on = c.getAttribute('data-id') === id;
      c.classList.toggle('is-selected', on);
      const sel = c.querySelector('.pkg__select');
      if (sel) sel.textContent = on ? U.t('Selected') : U.t('Select');
    });
    const cta = document.getElementById('payCta');
    cta.disabled = !id;
    cta.textContent = id ? U.t('Continue to Payment') : U.t('Select a package');
  }

  async function onContinue() {
    if (busy || !selectedId) return;
    const pkg = CFG.packages.find((p) => p.id === selectedId);
    if (!pkg) return;

    const actionContext = { type: 'add_coins', page: CFG.routes.addCoins, packageId: selectedId };
    if (!w.AuthModal.guard(actionContext, U.t('Sign in to purchase Gold Coins.'))) return;

    busy = true;
    const cta = document.getElementById('payCta');
    cta.disabled = true;
    cta.textContent = U.t('Starting checkout...');

    try {
      const order = await w.Api.createCheckout({ packageId: selectedId, requestId: U.requestId() });
      showCheckout(order, pkg);
    } catch (e) {
      w.Toast.error(U.t('Could not start checkout. Please try again.'));
    } finally {
      busy = false;
      cta.disabled = false;
      cta.textContent = U.t('Continue to Payment');
    }
  }

  function showCheckout(order, pkg) {
    const overlay = document.getElementById('checkout');
    overlay.hidden = false;
    document.getElementById('coPkg').textContent =
      U.t(pkg.label) + ' · ' + U.num(pkg.coins) + ' ' + U.t('Gold Coins');
    document.getElementById('coAmount').textContent = U.usd(pkg.priceUsd) + ' USD';

    const payBtn = document.getElementById('coPay');
    const cancelBtn = document.getElementById('coCancel');
    payBtn.textContent = U.t('Pay {amount}', { amount: U.usd(pkg.priceUsd) });
    payBtn.onclick = function () {
      w.Api.simulateCheckoutPaid(order.orderNo);
      w.Toast.info(U.t('Payment processing. You will be redirected.'));
      U.go(CFG.routes.paySuccess, { order: order.orderNo });
    };
    cancelBtn.textContent = U.t('Cancel');
    cancelBtn.onclick = function () {
      w.Api.simulateCheckoutCanceled(order.orderNo);
      U.go(CFG.routes.payCancel, { order: order.orderNo });
    };
  }

  w.App.onReady(init);
})(window);
