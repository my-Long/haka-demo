/* ==========================================================================
   Lunavia — Payment Cancel 页面控制器
   展示「支付未完成 / 已取消」结果，提供重试与返回首页入口。
   ========================================================================== */

(function (w) {
  'use strict';

  const CFG = w.LUNAVIA_CONFIG;
  const U = w.U;
  const SUPPORT = CFG.legal.support_email;
  const orderNo = U.query('order');

  async function init() {
    const root = document.getElementById('result');
    let order = null;
    if (orderNo) {
      try { order = await w.Api.getOrder(orderNo); } catch (e) { order = null; }
    }
    render(root, order);
  }

  function render(root, order) {
    const no = (order && order.orderNo) || orderNo || '—';
    root.innerHTML =
      '<div class="result">' +
        '<div class="result__icon result__icon--cancel">&#10005;</div>' +
        '<h1 class="result__title">' + U.t(CFG.copy.payNotCompleted) + '</h1>' +
        '<p class="result__sub">' + U.t('No Gold Coins were added. Your payment was canceled.') + '</p>' +
        '<p class="result__order">' + U.t('Order No.') + ' ' + U.esc(no) + '</p>' +
        '<div class="result__actions">' +
          '<a class="btn btn--primary" href="' + CFG.routes.addCoins + '">' + U.t('Try Again') + '</a>' +
          '<a class="btn btn--ghost" href="' + CFG.routes.home + '">' + U.t('Back to Home') + '</a>' +
        '</div>' +
        '<p class="result__sub" style="margin-top:var(--sp-6);font-size:var(--fs-xs);color:var(--text-faint)">' +
          U.t('Questions? Contact {support_email}.', { support_email: SUPPORT }) +
        '</p>' +
      '</div>';
  }

  w.App.onReady(init);
})(window);
