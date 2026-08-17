/* ==========================================================================
   Lunavia — 客户端状态仓库
   说明：
   - 首版为纯前端演示，用 localStorage 模拟服务端数据库。
   - 接入真实后端时，本文件只保留「会话 token + actionContext + UI 偏好」，
     其余数据集合（coins / transactions / readings / orders）全部由服务端返回。
   ========================================================================== */

(function (w) {
  'use strict';

  const KEY = 'lunavia.db.v1';
  const SESSION_KEY = 'lunavia.session.v1';

  /* 初始数据库结构（模拟服务端表） */
  function emptyDb() {
    return {
      users: {},            // email -> { id, email, createdAt, goldCoins }
      transactions: [],     // GoldCoinTransaction
      orders: [],           // PaymentOrder
      readings: [],         // TarotReading
      portraits: [],        // ZodiacPortrait
      guidesAccess: {},     // userId -> AIGuidesAccess
      threads: {},          // userId:guideId -> ChatMessage[]
      processedRequests: {},// requestId -> result（幂等表）
      processedEvents: {},  // stripe_event_id -> true（Webhook 幂等）
    };
  }

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) { return fallback; }
  }

  function write(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  const Store = {
    /* ---------------- 数据库 ---------------- */
    db: read(KEY, emptyDb()),

    save() {
      write(KEY, this.db);
      this.emit('change');
    },

    reset() {
      this.db = emptyDb();
      write(KEY, this.db);
      localStorage.removeItem(SESSION_KEY);
      this.emit('change');
    },

    /* ---------------- 会话 ---------------- */
    session: read(SESSION_KEY, null),   // { userId, email }

    setSession(s) {
      this.session = s;
      if (s) write(SESSION_KEY, s);
      else localStorage.removeItem(SESSION_KEY);
      this.emit('auth');
      this.emit('change');
    },

    isAuthed() { return !!(this.session && this.session.userId); },

    currentUser() {
      if (!this.isAuthed()) return null;
      return this.db.users[this.session.email] || null;
    },

    coins() {
      const u = this.currentUser();
      return u ? u.goldCoins : 0;
    },

    /* ---------------- actionContext（未登录 / 余额不足后恢复原动作） ------- */
    setActionContext(ctx) {
      sessionStorage.setItem('lunavia.actionContext', JSON.stringify(ctx || null));
    },
    getActionContext() {
      try { return JSON.parse(sessionStorage.getItem('lunavia.actionContext')); }
      catch (_) { return null; }
    },
    clearActionContext() {
      sessionStorage.removeItem('lunavia.actionContext');
    },

    /* ---------------- UI 偏好 ---------------- */
    pref(key, val) {
      const prefs = read('lunavia.prefs', {});
      if (val === undefined) return prefs[key];
      prefs[key] = val;
      write('lunavia.prefs', prefs);
      return val;
    },

    /* ---------------- 导流草稿（Tarot / Zodiac → AI Guide） ------------- */
    setHandoffDraft(draft) {
      sessionStorage.setItem('lunavia.handoff', JSON.stringify(draft));
    },
    takeHandoffDraft() {
      const raw = sessionStorage.getItem('lunavia.handoff');
      sessionStorage.removeItem('lunavia.handoff');
      try { return raw ? JSON.parse(raw) : null; } catch (_) { return null; }
    },

    /* ---------------- 简易事件总线 ---------------- */
    _subs: {},
    on(evt, fn) {
      (this._subs[evt] = this._subs[evt] || []).push(fn);
      return () => {
        this._subs[evt] = (this._subs[evt] || []).filter((f) => f !== fn);
      };
    },
    emit(evt, payload) {
      (this._subs[evt] || []).forEach((fn) => {
        try { fn(payload); } catch (e) { console.error(e); }
      });
    },
  };

  /* 跨标签页同步 */
  w.addEventListener('storage', (e) => {
    if (e.key === KEY) { Store.db = read(KEY, emptyDb()); Store.emit('change'); }
    if (e.key === SESSION_KEY) { Store.session = read(SESSION_KEY, null); Store.emit('auth'); Store.emit('change'); }
  });

  w.Store = Store;
})(window);
