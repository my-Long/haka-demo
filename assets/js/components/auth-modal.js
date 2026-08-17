/* ==========================================================================
   Lunavia — Auth Modal（邮箱登录 / 注册合一）
   规范：02邮箱登录与账号体系 + 12号 §4.1 未登录通用异常态
   要点：
   - 注册与登录同一入口，同一验证码流程；不区分“注册按钮 / 登录按钮”
   - 未登录时点击付费动作 → 记录 actionContext → 登录成功后原地恢复，不丢失输入
   - 前端永远拿不到真实验证码；本演示环境固定 000000 并显式标注为 demo
   ========================================================================== */

(function (w) {
  'use strict';

  const CFG = w.LUNAVIA_CONFIG;
  const AuthModal = {};
  let instance = null;

  /**
   * @param {object} o
   *   actionContext {object}  登录后要恢复的动作，例如
   *                           { type:'tarot_draw', page:'tarot.html', payload:{...} }
   *   onSuccess     {function(user)}
   *   reason        {string}  可选，说明为什么需要登录
   */
  AuthModal.open = function (o) {
    const opts = o || {};
    if (instance) return instance;

    if (opts.actionContext) w.Store.setActionContext(opts.actionContext);

    let email = '';
    let resendTimer = null;

    const m = w.Modal.open({
      title: w.U.t(CFG.copy.authTitle),
      sub: w.U.t(opts.reason || CFG.copy.authSub),
      onClose: function () {
        clearInterval(resendTimer);
        instance = null;
        /* 用户主动放弃登录 → 清除待恢复动作，避免下次误触发 */
        if (!w.Store.isAuthed()) w.Store.clearActionContext();
      },
    });
    instance = m;

    /* ------------------------------ Step 1：邮箱 ------------------------------ */
    function renderEmailStep(prefill, errorMsg) {
      const input = w.U.el('input', {
        class: 'input' + (errorMsg ? ' is-error' : ''),
        type: 'email',
        inputmode: 'email',
        autocomplete: 'email',
        placeholder: 'you@example.com',
        value: prefill || '',
        'data-autofocus': '',
      });

      const err = w.U.el('p', { class: 'field__error', text: errorMsg || '' });
      err.style.display = errorMsg ? '' : 'none';

      const field = w.U.el('div', { class: 'field' }, [
        w.U.el('label', { class: 'label', text: w.U.t('Email address') }),
        input,
        err,
        w.U.el('p', {
          class: 'field__hint',
          text: w.U.t('We will email you a 6-digit code. New here? An account is created automatically.'),
        }),
      ]);

      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submitEmail(); });

      m.setBody([field, legalNote()]);
      m.setActions([
        { label: w.U.t(CFG.copy.authCta), variant: 'primary', id: 'authSend', onClick: submitEmail },
      ]);

      async function submitEmail() {
        const val = String(input.value || '').trim().toLowerCase();
        if (!w.U.isEmail(val)) {
          renderEmailStep(val, w.U.t('Enter a valid email address.'));
          return;
        }
        m.setBusy('authSend', true, w.U.t('Sending code'));
        try {
          const res = await w.Api.requestCode(val);
          email = val;
          renderCodeStep(res);
        } catch (e) {
          m.setBusy('authSend', false);
          renderEmailStep(val, w.U.t('We could not send the code. Please try again.'));
        }
      }
    }

    /* ------------------------------ Step 2：验证码 ---------------------------- */
    function renderCodeStep(sendRes, errorMsg) {
      const input = w.U.el('input', {
        class: 'input auth-code' + (errorMsg ? ' is-error' : ''),
        type: 'text',
        inputmode: 'numeric',
        autocomplete: 'one-time-code',
        maxlength: '6',
        placeholder: '000000',
        'data-autofocus': '',
      });

      const err = w.U.el('p', { class: 'field__error', text: errorMsg || '' });
      err.style.display = errorMsg ? '' : 'none';

      const hint = w.U.el('p', { class: 'field__hint' });
      hint.innerHTML = w.U.t('Code sent to <strong>{email}</strong>.', { email: '<strong>' + w.U.esc(email) + '</strong>' }) +
        (sendRes && sendRes.exists ? w.U.t('Signing you back in.') : w.U.t('This will create your account.'));

      const resend = w.U.el('button', { class: 'btn btn--ghost btn--sm', type: 'button' }, w.U.t('Resend code'));
      const change = w.U.el('button', { class: 'btn btn--ghost btn--sm', type: 'button' }, w.U.t('Use another email'));

      const row = w.U.el('div', { class: 'auth-row' }, [resend, change]);

      const demo = w.U.el('p', {
        class: 'field__hint auth-demo',
        text: w.U.t('Demo environment: use code 000000.'),
      });

      input.addEventListener('input', function () {
        input.value = input.value.replace(/\D/g, '').slice(0, 6);
        if (input.value.length === 6) submitCode();
      });
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submitCode(); });

      change.addEventListener('click', function () {
        clearInterval(resendTimer);
        renderEmailStep(email);
      });

      m.setBody([
        w.U.el('div', { class: 'field' }, [
          w.U.el('label', { class: 'label', text: w.U.t('Verification code') }),
          input, err, hint,
        ]),
        row,
        demo,
      ]);
      m.setActions([
        { label: w.U.t('Verify & Continue'), variant: 'primary', id: 'authVerify', onClick: submitCode },
      ]);

      /* 重发倒计时，避免被当成刷验证码 */
      let left = 45;
      resend.classList.add('is-disabled');
      clearInterval(resendTimer);
      resendTimer = setInterval(function () {
        left--;
        if (left <= 0) {
          clearInterval(resendTimer);
          resend.classList.remove('is-disabled');
          resend.textContent = w.U.t('Resend code');
        } else {
          resend.textContent = w.U.t('Resend code ({s}s)', { s: left });
        }
      }, 1000);
      resend.textContent = 'Resend code (' + left + 's)';

      resend.addEventListener('click', async function () {
        if (resend.classList.contains('is-disabled')) return;
        await w.Api.requestCode(email);
        w.Toast.info(w.U.t('A new code is on its way.'));
        renderCodeStep(sendRes);
      });

      async function submitCode() {
        const code = String(input.value || '').trim();
        if (code.length !== 6) {
          renderCodeStep(sendRes, w.U.t('Enter the 6-digit code.'));
          return;
        }
        m.setBusy('authVerify', true, 'Verifying');
        try {
          const res = await w.Api.verifyCode(email, code);
          clearInterval(resendTimer);
          instance = null;
          m.close();
          w.Toast.success(res.isNew ? w.U.t('Welcome to Lunavia.') : w.U.t('Signed in.'));
          finish(res.user);
        } catch (e) {
          m.setBusy('authVerify', false);
          renderCodeStep(sendRes, w.U.t('That code is not valid or has expired.'));
        }
      }
    }

    function legalNote() {
      const p = w.U.el('p', { class: 'auth-legal' });
      p.innerHTML = w.U.t('By continuing you agree to our {terms} and {privacy}.', {
        terms: '<a href="' + CFG.routes.terms + '">' + w.U.t('Terms of Service') + '</a>',
        privacy: '<a href="' + CFG.routes.privacy + '">' + w.U.t('Privacy Policy') + '</a>',
      });
      return p;
    }

    /** 登录完成 → 优先执行调用方回调；否则尝试恢复 actionContext */
    function finish(user) {
      if (typeof opts.onSuccess === 'function') {
        w.Store.clearActionContext();
        opts.onSuccess(user);
        return;
      }
      AuthModal.resumeActionContext();
    }

    renderEmailStep();
    return m;
  };

  /**
   * 登录后恢复被中断的动作。
   * 同页动作交给页面控制器处理（监听 auth:resume）；跨页动作直接跳转。
   */
  AuthModal.resumeActionContext = function () {
    const ctx = w.Store.getActionContext();
    if (!ctx) { w.Store.emit('auth'); return; }
    w.Store.clearActionContext();

    const here = location.pathname.split('/').pop() || 'index.html';
    if (ctx.page && ctx.page !== here) {
      w.Store.setActionContext(ctx);   /* 跨页恢复：目标页读取后自行清除 */
      w.U.go(ctx.page, ctx.params || null);
      return;
    }
    w.Store.emit('auth:resume', ctx);
  };

  /**
   * 付费/私有动作的统一守卫。
   * @returns {boolean} true = 已登录可继续；false = 已弹出登录框，调用方应中止
   */
  AuthModal.guard = function (actionContext, reason) {
    if (w.Store.isAuthed()) return true;
    AuthModal.open({ actionContext: actionContext, reason: reason });
    return false;
  };

  w.AuthModal = AuthModal;
})(window);
