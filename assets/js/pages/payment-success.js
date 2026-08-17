/* ==========================================================================
   Lunavia — Payment Success 页面控制器
   轮询 getOrder 直到终态；前端永不自行发币。
   终态：paid → 展示到账；manual_review → 审核中；其余 → 未完成的兜底。
   ========================================================================== */

(function (w) {
  'use strict';

  const CFG = w.LUNAVIA_CONFIG;
  const U = w.U;
  const SUPPORT = CFG.legal.support_email;
  const orderNo = U.query('order');

  async function init() {
    const root = document.getElementById('result');
    if (!orderNo) { renderError(root); return; }
    startPolling(root);
  }

  function startPolling(root) {
    let waited = 0;
    const max = CFG.payment.pollTimeoutMs;
    const step = CFG.payment.pollIntervalMs;
    renderProcessing(root);

    const timer = setInterval(async function () {
      let order = null;
      try { order = await w.Api.getOrder(orderNo); } catch (e) { order = null; }

      if (!order) { clearInterval(timer); renderError(root); return; }

      if (order.status === 'pending') {
        waited += step;
        if (waited >= max) { clearInterval(timer); renderTimeout(root, order); }
        return;
      }

      clearInterval(timer);
      if (order.status === 'paid') renderPaid(root, order);
      else if (order.status === 'manual_review') renderReview(root, order);
      else renderCanceled(root, order);
    }, step);
  }

  function renderProcessing(root) {
    root.innerHTML =
      '<div class="result">' +
        '<div class="result__spinner"></div>' +
        '<h1 class="result__title">' + U.t(CFG.copy.payProcessing) + '</h1>' +
        '<p class="result__sub">' + U.t(CFG.copy.payProcessingSub) + '</p>' +
      '</div>';
  }

  function renderPaid(root, order) {
    const pkg = CFG.packages.find((p) => p.id === order.packageId);
    const coins = order.coins != null ? order.coins : (pkg ? pkg.coins : 0);
    root.innerHTML =
      '<div class="result">' +
        '<div class="result__icon result__icon--ok">&#10003;</div>' +
        '<h1 class="result__title">' + U.t(CFG.copy.payAdded) + '</h1>' +
        '<p class="result__sub">' + U.t('{coins} Gold Coins have been added to your account.', { coins: U.num(coins) }) + '</p>' +
        '<p class="result__order">' + U.t('Order No.') + ' ' + U.esc(order.orderNo) + '</p>' +
        '<div class="result__actions">' +
          '<a class="btn btn--primary" href="' + CFG.routes.account + '">' + U.t('Go to Account') + '</a>' +
          '<a class="btn btn--ghost" href="' + CFG.routes.home + '">' + U.t('Back to Home') + '</a>' +
        '</div>' +
      '</div>';
  }

  function renderReview(root, order) {
    root.innerHTML =
      '<div class="result">' +
        '<div class="result__icon result__icon--ok">&#10003;</div>' +
        '<h1 class="result__title">' + U.t(CFG.copy.payReview) + '</h1>' +
        '<p class="result__sub">' + U.t(CFG.copy.payReviewSub, { support_email: SUPPORT }) + '</p>' +
        '<p class="result__order">' + U.t('Order No.') + ' ' + U.esc(order.orderNo) + '</p>' +
        '<div class="result__actions">' +
          '<a class="btn btn--primary" href="' + CFG.routes.account + '">' + U.t('Go to Account') + '</a>' +
        '</div>' +
      '</div>';
  }

  function renderTimeout(root, order) {
    root.innerHTML =
      '<div class="result">' +
        '<div class="result__spinner"></div>' +
        '<h1 class="result__title">' + U.t(CFG.copy.payProcessing) + '</h1>' +
        '<p class="result__sub">' + U.t(CFG.copy.payStillProcess, { support_email: SUPPORT }) + '</p>' +
        '<p class="result__order">' + U.t('Order No.') + ' ' + U.esc((order && order.orderNo) || orderNo) + '</p>' +
      '</div>';
  }

  function renderCanceled(root, order) {
    root.innerHTML =
      '<div class="result">' +
        '<div class="result__icon result__icon--cancel">&#10005;</div>' +
        '<h1 class="result__title">' + U.t(CFG.copy.payNotCompleted) + '</h1>' +
        '<p class="result__sub">' + U.t('No Gold Coins were added. Your payment was not completed.') + '</p>' +
        '<p class="result__order">' + U.t('Order No.') + ' ' + U.esc((order && order.orderNo) || orderNo) + '</p>' +
        '<div class="result__actions">' +
          '<a class="btn btn--primary" href="' + CFG.routes.addCoins + '">' + U.t('Try Again') + '</a>' +
          '<a class="btn btn--ghost" href="' + CFG.routes.home + '">' + U.t('Back to Home') + '</a>' +
        '</div>' +
      '</div>';
  }

  function renderError(root) {
    root.innerHTML =
      '<div class="result">' +
        '<div class="result__icon result__icon--cancel">&#10005;</div>' +
        '<h1 class="result__title">' + U.t(CFG.copy.payNotCompleted) + '</h1>' +
        '<p class="result__sub">' + U.t('We could not find this order. Please contact {support_email}.', { support_email: SUPPORT }) + '</p>' +
        '<div class="result__actions">' +
          '<a class="btn btn--primary" href="' + CFG.routes.addCoins + '">' + U.t('Add Gold Coins') + '</a>' +
        '</div>' +
      '</div>';
  }

  w.App.onReady(init);
})(window);
