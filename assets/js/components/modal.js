/* ==========================================================================
   Lunavia — Modal 基础组件
   所有需要用户决策的场景（登录、扣费确认、余额不足、删除确认）统一走这里。
   无障碍：role=dialog / aria-modal / ESC 关闭 / 焦点陷阱 / 关闭后焦点归还
   ========================================================================== */

(function (w) {
  'use strict';

  const Modal = {};
  let openCount = 0;

  /**
   * @param {object} o
   *   title       {string}
   *   sub         {string}
   *   body        {HTMLElement|HTMLElement[]}
   *   actions     {Array<{label,variant,onClick,autofocus,id}>}
   *   wide        {boolean}
   *   dismissible {boolean} 默认 true
   *   onClose     {function}
   * @returns {{ el, close, setBody, setActions, setBusy }}
   */
  Modal.open = function (o) {
    const opts = o || {};
    const dismissible = opts.dismissible !== false;
    const lastFocused = document.activeElement;

    const bodyWrap = w.U.el('div', { class: 'modal__body' });
    const footWrap = w.U.el('div', { class: 'modal__foot' });

    const panel = w.U.el('div', {
      class: 'modal__panel' + (opts.wide ? ' modal__panel--wide' : ''),
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': opts.title || 'Dialog',
    });

    if (dismissible) {
      panel.appendChild(w.U.el('button', {
        class: 'modal__close',
        type: 'button',
        'aria-label': w.U.t('Close'),
        html: '<svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
              '<path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
        onclick: () => close(),
      }));
    }

    if (opts.title) panel.appendChild(w.U.el('h2', { class: 'modal__title', text: opts.title }));
    if (opts.sub)   panel.appendChild(w.U.el('p',  { class: 'modal__sub',   text: w.fillPlaceholders(opts.sub) }));
    panel.appendChild(bodyWrap);
    panel.appendChild(footWrap);

    const scrim = w.U.el('div', { class: 'modal__scrim' });
    if (dismissible) scrim.addEventListener('click', () => close());

    const root = w.U.el('div', { class: 'modal' }, [scrim, panel]);
    document.body.appendChild(root);

    setBody(opts.body);
    setActions(opts.actions);

    /* 打开 */
    openCount++;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => root.classList.add('is-open'));

    const untrap = w.U.trapFocus(panel);
    function onKey(e) { if (e.key === 'Escape' && dismissible) close(); }
    document.addEventListener('keydown', onKey);

    setTimeout(function () {
      const auto = panel.querySelector('[data-autofocus]') ||
                   panel.querySelector('input, textarea, .btn');
      if (auto) auto.focus();
    }, 60);

    function setBody(content) {
      bodyWrap.innerHTML = '';
      const list = Array.isArray(content) ? content : content ? [content] : [];
      list.forEach((n) => bodyWrap.appendChild(typeof n === 'string'
        ? w.U.el('p', { class: 'modal__text', text: w.fillPlaceholders(n) })
        : n));
    }

    function setActions(actions) {
      footWrap.innerHTML = '';
      (actions || []).forEach(function (a) {
        const btn = w.U.el('button', {
          class: 'btn btn--' + (a.variant || 'secondary'),
          type: 'button',
          id: a.id,
          'data-autofocus': a.autofocus ? '' : null,
          onclick: function () { a.onClick && a.onClick(api); },
        }, a.label);
        footWrap.appendChild(btn);
      });
      footWrap.style.display = (actions && actions.length) ? '' : 'none';
    }

    /** 按钮进入 loading，防止重复提交（幂等的第一道防线在 UI，第二道在服务端 requestId） */
    function setBusy(id, busy, busyLabel) {
      const btn = panel.querySelector('#' + id);
      if (!btn) return;
      if (busy) {
        btn.dataset.label = btn.dataset.label || btn.textContent;
        btn.classList.add('is-disabled');
        btn.innerHTML = '';
        btn.appendChild(w.U.el('span', { class: 'btn__spinner' }));
        btn.appendChild(document.createTextNode(busyLabel || btn.dataset.label));
      } else {
        btn.classList.remove('is-disabled');
        btn.textContent = btn.dataset.label || '';
      }
    }

    let closed = false;
    function close() {
      if (closed) return;
      closed = true;
      root.classList.remove('is-open');
      document.removeEventListener('keydown', onKey);
      untrap();
      openCount = Math.max(0, openCount - 1);
      if (openCount === 0) document.body.style.overflow = '';
      setTimeout(function () {
        root.remove();
        if (lastFocused && lastFocused.focus) lastFocused.focus();
      }, 260);
      opts.onClose && opts.onClose();
    }

    const api = { el: panel, close, setBody, setActions, setBusy };
    return api;
  };

  /** 简单确认框，返回 Promise<boolean> */
  Modal.confirm = function (o) {
    return new Promise(function (resolve) {
      let done = false;
      const m = Modal.open({
        title: o.title,
        sub: o.sub,
        body: o.body,
        actions: [
          { label: o.cancelLabel || w.U.t('Cancel'), variant: 'ghost', onClick: () => { done = true; m.close(); resolve(false); } },
          { label: o.confirmLabel || w.U.t('Confirm'), variant: o.confirmVariant || 'primary', autofocus: true,
            onClick: () => { done = true; m.close(); resolve(true); } },
        ],
        onClose: () => { if (!done) resolve(false); },
      });
    });
  };

  w.Modal = Modal;
})(window);
