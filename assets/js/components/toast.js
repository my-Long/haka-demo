/* ==========================================================================
   Lunavia — Toast
   用于「不阻断主流程」的轻提示：保存成功、已复制、结果同步中等。
   注意：涉及扣费、登录、余额不足这类需要用户决策的场景一律用 Modal，不用 Toast。
   ========================================================================== */

(function (w) {
  'use strict';

  let host = null;

  function ensureHost() {
    if (host && document.body.contains(host)) return host;
    host = document.createElement('div');
    host.className = 'toast-host';
    host.setAttribute('role', 'status');
    host.setAttribute('aria-live', 'polite');
    document.body.appendChild(host);
    return host;
  }

  const Toast = {};

  /**
   * @param {string} message 已是最终英文文案
   * @param {'default'|'success'|'error'|'info'} type
   * @param {number} duration ms
   */
  Toast.show = function (message, type, duration) {
    const node = w.U.el('div', { class: 'toast toast--' + (type || 'default') }, [
      w.U.el('span', { class: 'toast__dot' }),
      w.U.el('span', { class: 'toast__msg', text: w.fillPlaceholders(w.U.t(message)) }),
    ]);
    ensureHost().appendChild(node);

    const ms = duration || (type === 'error' ? 5200 : 3400);
    setTimeout(function () {
      node.classList.add('is-leaving');
      setTimeout(function () { node.remove(); }, 240);
    }, ms);
    return node;
  };

  Toast.success = (m, d) => Toast.show(m, 'success', d);
  Toast.error   = (m, d) => Toast.show(m, 'error', d);
  Toast.info    = (m, d) => Toast.show(m, 'info', d);

  w.Toast = Toast;
})(window);
