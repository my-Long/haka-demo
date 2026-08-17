/* ==========================================================================
   Lunavia — AI Guide 聊天页控制器
   规范：09AI_Guides列表与聊天 §6/§8/§9/§10
   - 三栏：线程列表 / 聊天 / Guide 面板
   - 流式打字机、Thinking/Speaking 动画、Stop、失败 Retry（复用 user msg、不计 token）
   - TTS 朗读（单条 + 自动朗读）、token 进度条、Overage 阻断、Unlock 弹窗
   - Tarot/Zodiac 导流：消费 Store handoff draft，预填 @引用草稿
   ⚠️ 严格遵守：AI Guide 不是真人、不是预测服务；禁用词零容忍。
   ========================================================================== */

(function (w) {
  'use strict';

  const CFG = w.LUNAVIA_CONFIG;
  const U = w.U;
  const SUPPORT = CFG.legal.support_email;

  const state = {
    guideId: 'selene',
    guide: null,
    generating: false,
    handle: null,
    autoRead: false,
    ref: null,            // 导流 @引用 { source, sourceId, text }
    speakingEl: null,
  };

  /* ---------------- 准入检查（发送前，不外抛错误） ---------------- */
  async function ensureCanSend() {
    const c = w.Api.canSend();
    if (c.ok) return true;
    const ctx = actionContext();
    if (c.reason === 'AUTH_REQUIRED') { w.AuthModal.open({ actionContext: ctx }); return false; }
    if (c.reason === 'UNLOCK_REQUIRED') { return await w.CoinGate.unlockGuides(ctx); }
    if (c.reason === 'OVERAGE_INSUFFICIENT') {
      w.Toast.error(CFG.copy.overageBlocked);
      w.CoinGate.notEnough({ required: CFG.guidesAccess.overageCoinsPer1kTokens, actionContext: ctx });
      return false;
    }
    if (c.reason === 'NEGATIVE_BALANCE') { w.CoinGate.negativeBalance(); return false; }
    return false;
  }

  function actionContext() {
    return { type: 'guides_chat', page: CFG.routes.guideChat, payload: { guide: state.guideId } };
  }

  /* ---------------- 渲染：Guide 面板 ---------------- */
  function renderPanel(g) {
    const panel = document.getElementById('guidePanel');
    panel.style.setProperty('--g-acc', g.accent);
    panel.innerHTML =
      '<div class="gp__portrait' + (state.generating ? ' is-thinking' : '') + '" id="gpPortrait">' +
        '<span class="gp__ring"></span>' +
        '<span class="gp__glyph">' + g.glyph + '</span>' +
      '</div>' +
      '<h2 class="gp__name" id="guide-name">' + U.esc(g.name) + '</h2>' +
      '<p class="gp__role">' + U.esc(U.t(g.role)) + '</p>' +
      '<p class="gp__style">' + U.esc(U.t(g.tone)) + '</p>' +
      '<div class="gp__access" id="gpAccess"></div>' +
      '<div class="gp__toggle">' +
        '<label class="switch">' +
          '<input type="checkbox" id="autoRead" ' + (state.autoRead ? 'checked' : '') + ' />' +
          '<span class="switch__track" aria-hidden="true"></span>' +
          '<span class="switch__label">' + U.t('Auto-read responses') + '</span>' +
        '</label>' +
      '</div>' +
      '<p class="gp__disclaimer">' + U.t('AI-generated content is for entertainment and self-reflection only.') + '</p>';

    const ar = document.getElementById('autoRead');
    ar.addEventListener('change', function () {
      state.autoRead = ar.checked;
      if (state.autoRead) w.Toast.info(U.t('Auto-read is on. New responses will be read aloud.'));
    });
  }

  function renderAccessInto(panel, bar) {
    if (!w.Store.isAuthed()) {
      bar.innerHTML = '<p class="gp__access-text">' + U.t('Sign in to send messages.') + '</p>';
      if (bar) {} // bar 是 chat header
      return false;
    }
    return true;
  }

  async function refreshAccess() {
    const bar = document.getElementById('barAccess');
    const gp = document.getElementById('gpAccess');
    if (!w.Store.isAuthed()) {
      if (bar) bar.textContent = U.t('Sign in to message this AI Guide.');
      if (gp) gp.innerHTML = '<p class="gp__access-text">' + U.t('Sign in to send messages.') + '</p>';
      const note = document.getElementById('composerNote');
      if (note) note.textContent = U.t('You can read this guide, but sending requires an account.');
      return;
    }
    let acc;
    try { acc = await w.Api.guidesAccess(); } catch (e) { acc = null; }
    if (acc && acc.active) {
      const d = U.date(acc.expiresAt);
      const used = acc.tokensUsed || 0;
      const inc = acc.tokensIncluded || CFG.guidesAccess.includedTokens;
      const pct = Math.max(0, Math.min(100, (used / inc) * 100));
      if (bar) bar.textContent = U.t('Access valid until {d}', { d: d });
      if (gp) {
        gp.innerHTML =
          '<p class="gp__access-title">' + U.t('AI Guide usage: {used} / {inc} tokens this period', { used: U.num(used), inc: U.num(inc) }) + '</p>' +
          '<div class="tokenbar"><span class="tokenbar__fill" style="width:' + pct.toFixed(1) + '%"></span></div>';
      }
      const note = document.getElementById('composerNote');
      if (note) note.textContent = '';
    } else {
      const expired = acc && acc.expiresAt && new Date(acc.expiresAt).getTime() < Date.now();
      if (bar) bar.textContent = expired ? U.t('AI Guides access expired') : U.t('AI Guides locked');
      if (gp) {
        gp.innerHTML =
          '<p class="gp__access-text">' + U.t('Unlock AI Guides to send messages.') + '</p>' +
          '<button type="button" class="btn btn--primary btn--sm" id="gpUnlock">' + U.t('Unlock AI Guides') + '</button>';
        const ub = document.getElementById('gpUnlock');
        if (ub) ub.addEventListener('click', function () {
          w.CoinGate.unlockGuides(actionContext()).then(function (ok) { if (ok) refreshAccess(); });
        });
      }
      const note = document.getElementById('composerNote');
      if (note) note.textContent = U.t('Unlock AI Guides to send messages.');
    }
  }

  /* ---------------- 渲染：欢迎 / 空态 ---------------- */
  function renderWelcome(g) {
    const box = document.getElementById('messages');
    const intro = document.createElement('div');
    intro.className = 'msg msg--ai msg--intro';
    intro.innerHTML =
      '<div class="msg__avatar" style="--g-acc:' + g.accent + '">' + g.glyph + '</div>' +
      '<div class="msg__body"><div class="msg__bubble">' + U.esc(U.t(g.intro)) + '</div></div>';
    box.appendChild(intro);

    const starters = document.createElement('div');
    starters.className = 'guide__starters';
    g.starters.forEach(function (s) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip';
      chip.textContent = U.t(s);
      chip.addEventListener('click', function () {
        const input = document.getElementById('composerInput');
        input.value = s;
        autosize(input);
        input.focus();
      });
      starters.appendChild(chip);
    });
    box.appendChild(starters);
  }

  /* ---------------- 渲染：消息气泡 ---------------- */
  function renderUserMessage(msg) {
    const box = document.getElementById('messages');
    const el = document.createElement('div');
    el.className = 'msg msg--user';
    el.innerHTML = '<div class="msg__bubble">' + U.esc(msg.content) + '</div>';
    box.appendChild(el);
    scrollDown();
    return el;
  }

  /** 创建 assistant 气泡骨架，返回可更新句柄 */
  function createAssistantShell(g) {
    const box = document.getElementById('messages');
    const el = document.createElement('div');
    el.className = 'msg msg--ai';
    const ttsOn = ('speechSynthesis' in window);
    el.innerHTML =
      '<div class="msg__avatar" style="--g-acc:' + g.accent + '">' + g.glyph + '</div>' +
      '<div class="msg__body">' +
        '<div class="msg__bubble">' +
          '<span class="msg__typing" aria-hidden="true"><i></i><i></i><i></i></span>' +
          '<span class="msg__text"></span>' +
        '</div>' +
        (ttsOn ? '<div class="msg__actions"><button type="button" class="msg__read" aria-label="' + U.t('Read aloud') + '">' + U.t('Read aloud') + '</button></div>' : '') +
      '</div>';
    box.appendChild(el);
    const textEl = el.querySelector('.msg__text');
    const typingEl = el.querySelector('.msg__typing');
    const readBtn = el.querySelector('.msg__read');
    if (readBtn) {
      readBtn.addEventListener('click', function () { toggleSpeak(textEl.textContent, readBtn); });
    }
    scrollDown();
    return { el: el, textEl: textEl, typingEl: typingEl, readBtn: readBtn };
  }

  function hideTyping(shell) {
    if (shell.typingEl) shell.typingEl.style.display = 'none';
  }

  function renderFailed(shell, msg, userMsg) {
    hideTyping(shell);
    shell.textEl.textContent = U.t('The response could not be completed.');
    const acts = shell.el.querySelector('.msg__actions') || document.createElement('div');
    acts.className = 'msg__actions';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'btn btn--ghost btn--sm';
    retry.textContent = U.t('Retry');
    retry.addEventListener('click', function () { retryMessage(userMsg, shell); });
    acts.appendChild(retry);
    shell.el.querySelector('.msg__body').appendChild(acts);
    if (shell.readBtn) shell.readBtn.remove();
  }

  function renderStopped(shell, msg) {
    hideTyping(shell);
    const note = document.createElement('span');
    note.className = 'msg__stopped';
    note.textContent = U.t(' · stopped');
    shell.el.querySelector('.msg__bubble').appendChild(note);
  }

  /* ---------------- 发送 ---------------- */
  function doSend(content) {
    const g = state.guide;
    renderUserMessage({ content: content });
    const shell = createAssistantShell(g);
    setGuideState('thinking');
    setGenerating(true);

    const handle = w.Api.sendMessage({
      guideId: state.guideId,
      content: content,
      onToken: function (text) {
        hideTyping(shell);
        shell.textEl.textContent = text;
        setGuideState('speaking');
        scrollDown();
      },
      onDone: function (msg) {
        finalizeMessage(shell, msg);
      },
    });
    state.handle = handle;
  }

  function finalizeMessage(shell, msg) {
    setGenerating(false);
    setGuideState('idle');
    if (msg.status === 'failed') {
      renderFailed(shell, msg, handleUserOf(msg));
    } else if (msg.status === 'stopped_by_user') {
      renderStopped(shell, msg);
    } else {
      hideTyping(shell);
    }
    w.Store.emit('change'); // 触发 token 进度条刷新
    if (state.autoRead && msg.status === 'completed') {
      toggleSpeak(shell.textEl.textContent, shell.readBtn);
    }
  }

  /** 失败消息对应的 user message（用于 Retry 复用） */
  function handleUserOf() {
    return state._lastUserMsg || null;
  }

  async function retryMessage(userMsg, shell) {
    if (!(await ensureCanSend())) return;
    try { w.Api.removeMessage(state.guideId, shell.el.dataset.failedId || ''); } catch (e) {}
    // 重置气泡
    shell.el.querySelector('.msg__bubble').querySelector('.msg__stopped')?.remove();
    const acts = shell.el.querySelector('.msg__actions'); if (acts) acts.remove();
    shell.textEl.textContent = '';
    shell.typingEl.style.display = '';
    shell.el.classList.remove('is-failed');
    setGuideState('thinking');
    setGenerating(true);

    const handle = w.Api.sendMessage({
      guideId: state.guideId,
      content: userMsg.content,
      retryOf: userMsg,
      onToken: function (text) {
        hideTyping(shell);
        shell.textEl.textContent = text;
        setGuideState('speaking');
        scrollDown();
      },
      onDone: function (msg) { finalizeMessage(shell, msg); },
    });
    state.handle = handle;
  }

  /* ---------------- 发送按钮 / Stop ---------------- */
  function onComposerSend() {
    if (state.generating) {            // 当前为 Stop
      if (state.handle) state.handle.stop();
      setGenerating(false);
      setGuideState('idle');
      return;
    }
    const input = document.getElementById('composerInput');
    const content = input.value.trim();
    if (!content) { input.focus(); return; }
    state._lastUserMsg = { content: content };
    input.value = '';
    autosize(input);
    ensureCanSend().then(function (ok) {
      if (ok) doSend(content);
    });
  }

  function setGenerating(on) {
    state.generating = on;
    const btn = document.getElementById('sendBtn');
    const input = document.getElementById('composerInput');
    const label = document.getElementById('sendLabel');
    if (on) {
      label.textContent = U.t('Stop');
      btn.classList.add('is-stop');
      input.disabled = true;
    } else {
      label.textContent = U.t('Send');
      btn.classList.remove('is-stop');
      input.disabled = false;
      input.focus();
    }
  }

  function setGuideState(s) {
    const p = document.getElementById('gpPortrait');
    if (!p) return;
    p.classList.remove('is-thinking', 'is-speaking');
    if (s === 'thinking') p.classList.add('is-thinking');
    else if (s === 'speaking') p.classList.add('is-speaking');
  }

  /* ---------------- TTS ---------------- */
  const RATE = { selene: 0.92, orion: 1.06, mira: 0.95, elara: 1.0 };
  function toggleSpeak(text, btn) {
    if (!('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    if (state.speakingEl === btn && synth.speaking) {
      synth.cancel();
      resetReadBtn(btn);
      return;
    }
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = RATE[state.guideId] || 1.0;
    u.onend = function () { resetReadBtn(btn); };
    u.onerror = function () { resetReadBtn(btn); };
    state.speakingEl = btn;
    if (btn) { btn.textContent = U.t('Stop reading'); btn.classList.add('is-active'); }
    synth.speak(u);
  }
  function resetReadBtn(btn) {
    if (btn) { btn.textContent = U.t('Read aloud'); btn.classList.remove('is-active'); }
    state.speakingEl = null;
  }

  /* ---------------- 加载线程 ---------------- */
  async function loadThread() {
    const box = document.getElementById('messages');
    box.innerHTML = '';
    if (!w.Store.isAuthed()) {
      renderWelcome(state.guide);
      renderThreadList(null);
      return;
    }
    let msgs = [];
    try { msgs = await w.Api.getThread(state.guideId); } catch (e) { msgs = []; }
    if (!msgs.length) { renderWelcome(state.guide); renderThreadList(null); return; }

    msgs.forEach(function (m) {
      if (m.role === 'user') {
        state._lastUserMsg = { content: m.content };
        renderUserMessage(m);
      } else {
        const shell = createAssistantShell(state.guide);
        hideTyping(shell);
        shell.textEl.textContent = m.content || '';
        if (m.status === 'failed') {
          shell.el.dataset.failedId = m.id;
          renderFailed(shell, m, state._lastUserMsg || { content: '' });
        } else if (m.status === 'stopped_by_user') {
          renderStopped(shell, m);
        }
      }
    });
    renderThreadList(msgs);
  }

  function renderThreadList(msgs) {
    const list = document.getElementById('threadList');
    if (!list) return;
    list.innerHTML = '';
    if (!msgs || !msgs.length) {
      list.innerHTML = '<p class="guide__thread-empty">' + U.t('No messages yet. Start reflecting above.') + '</p>';
      return;
    }
    const firstUser = msgs.find(function (m) { return m.role === 'user'; });
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'guide__thread';
    const preview = firstUser ? firstUser.content : U.t('Conversation');
    item.innerHTML = '<span class="guide__thread-title">' + U.t('This conversation') + '</span>' +
      '<span class="guide__thread-prev">' + U.esc(preview.slice(0, 60)) + '</span>';
    item.addEventListener('click', function () {
      document.getElementById('messages').scrollTop = 0;
      document.getElementById('composerInput').focus();
      closeThreadsMobile();
    });
    list.appendChild(item);
  }

  /* ---------------- 导流草稿 ---------------- */
  function consumeHandoff() {
    const draft = w.Store.takeHandoffDraft();
    if (!draft) return;
    state.ref = draft;
    const ref = document.getElementById('composerRef');
    ref.hidden = false;
    ref.innerHTML = '<span class="guide__ref-chip">' + U.esc(U.t(draft.source)) + '</span>' +
      '<button type="button" class="guide__ref-x" aria-label="' + U.t('Remove reference') + '">×</button>';
    ref.querySelector('.guide__ref-x').addEventListener('click', function () {
      ref.hidden = true; state.ref = null;
    });
    const input = document.getElementById('composerInput');
    input.value = draft.text || '';
    autosize(input);
  }

  /* ---------------- 工具 ---------------- */
  function autosize(el) {
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 180) + 'px';
  }
  function scrollDown() {
    const box = document.getElementById('messages');
    if (box) box.scrollTop = box.scrollHeight;
  }
  function closeThreadsMobile() {
    const t = document.getElementById('threads');
    if (t) t.classList.remove('is-open');
  }

  /* ---------------- 初始化 ---------------- */
  function init() {
    let gid = U.query('guide') || 'selene';
    if (!w.GUIDE_BY_ID[gid]) gid = (w.AI_GUIDES[0] && w.AI_GUIDES[0].id) || 'selene';
    state.guideId = gid;
    state.guide = w.GUIDE_BY_ID[gid];

    const barName = document.getElementById('barName');
    if (barName) barName.textContent = state.guide.name;

    renderPanel(state.guide);
    consumeHandoff();
    loadThread();
    refreshAccess();

    const input = document.getElementById('composerInput');
    const sendBtn = document.getElementById('sendBtn');
    input.addEventListener('input', function () { autosize(input); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onComposerSend(); }
    });
    sendBtn.addEventListener('click', onComposerSend);

    const newBtn = document.getElementById('newConvBtn');
    if (newBtn) newBtn.addEventListener('click', async function () {
      if (state.generating) return;
      try { await w.Api.newConversation(state.guideId); } catch (e) {}
      loadThread();
    });

    const toggle = document.getElementById('threadsToggle');
    if (toggle) toggle.addEventListener('click', function () {
      const t = document.getElementById('threads');
      if (t) t.classList.toggle('is-open');
    });

    w.Store.on('auth', function () { loadThread(); refreshAccess(); });
    w.Store.on('change', function () { refreshAccess(); });

    /* 跨页 actionContext 回到本页：只刷新状态，不自动发送（规范 09/10） */
    const resumed = w.App.takeActionContext('guides_chat');
    if (resumed) { loadThread(); refreshAccess(); }
  }

  w.App.onReady(init);
})(window);
