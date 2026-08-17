/* ==========================================================================
   Lunavia — 服务层 API
   ==========================================================================
   本文件是「前端唯一的数据出口」。页面只调用 Api.*，不直接读写 Store.db。

   当前实现 = MockBackend：在浏览器内模拟服务端，用于完整演示业务规则。
   接入真实后端时，只需把每个方法体替换成 fetch(...)，页面代码零改动。

   已在 Mock 中严格实现的服务端规则：
   1. 服务端随机抽牌与正逆位（前端不参与随机）
   2. 先扣费 → 再生成（生成失败按规则返还）
   3. requestId 幂等：重复点击不重复扣费
   4. Gold Coins 只能由 Webhook 处理器发放，前端 success 页不发币
   5. stripe_event_id 幂等：Webhook 重复投递不重复到账
   6. Tarot LLM 自动重试 1 次 → fallback_completed（不退币）→ 双失败退币
   7. Zodiac 3.5s hedge / 8s 硬停 fallback
   8. AI Guides 月度解锁 + 3,000,000 token 包含额度 + 超量扣费 + Retry 不计费
   ========================================================================== */

(function (w) {
  'use strict';

  const CFG = w.LUNAVIA_CONFIG;
  const db = () => w.Store.db;

  /* =======================================================================
     内部工具
     ======================================================================= */

  function nowIso() { return new Date().toISOString(); }

  function orderNo() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return 'LV' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) +
      '-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  }

  function requireAuth() {
    const u = w.Store.currentUser();
    if (!u) {
      const e = new Error('AUTH_REQUIRED');
      e.code = 'AUTH_REQUIRED';
      throw e;
    }
    return u;
  }

  /** 幂等包装：同一 requestId 只执行一次，重复调用直接回放结果 */
  async function idempotent(requestId, fn) {
    if (!requestId) return fn();
    const table = db().processedRequests;
    if (table[requestId]) return JSON.parse(JSON.stringify(table[requestId]));
    const result = await fn();
    table[requestId] = JSON.parse(JSON.stringify(result));
    w.Store.save();
    return result;
  }

  /**
   * 原子记账。所有 Gold Coins 变动必须经过这里，保证流水与余额一致。
   * @param {string} type GoldCoinTransaction.type
   * @param {number} amount 正数=入账，负数=出账
   */
  function ledger(user, type, amount, meta) {
    user.goldCoins = Number(user.goldCoins || 0) + Number(amount);
    const tx = {
      id: w.U.uid('tx'),
      userId: user.id,
      type: type,
      amount: Number(amount),
      balanceAfter: user.goldCoins,
      createdAt: nowIso(),
      meta: meta || {},
    };
    db().transactions.unshift(tx);
    w.Store.save();
    return tx;
  }

  /** 余额检查：不足则抛错，绝不扣费、绝不创建生成任务 */
  function assertBalance(user, cost) {
    if (Number(user.goldCoins || 0) < cost) {
      const e = new Error('INSUFFICIENT_COINS');
      e.code = 'INSUFFICIENT_COINS';
      e.required = cost;
      e.balance = user.goldCoins;
      throw e;
    }
  }

  /** 欠额（Refund 撤回后余额可为负）→ 暂停付费功能 */
  function assertNotNegative(user) {
    if (Number(user.goldCoins || 0) < 0) {
      const e = new Error('NEGATIVE_BALANCE');
      e.code = 'NEGATIVE_BALANCE';
      throw e;
    }
  }

  /** 网络延迟模拟 */
  const lag = (min, max) => w.U.sleep(w.U.randInt(min === undefined ? 180 : min, max === undefined ? 420 : max));

  /** QA 场景强制开关：?sim=fallback / ?sim=fail / ?sim=review / ?sim=slow */
  function simMode() { return w.U.query('sim') || ''; }

  /* =======================================================================
     Tarot：服务端抽牌 + 报告生成
     ======================================================================= */

  /** 服务端随机抽牌：卡面与正逆位都由服务端确定，前端点击不参与随机 */
  function serverDraw(spreadType) {
    const roles = spreadType === 'three_cards'
      ? ['situation', 'influence', 'reflection']
      : ['focus'];
    const picked = w.U.shuffle(w.TAROT_CARDS).slice(0, roles.length);
    return picked.map((card, i) => {
      const orientation = Math.random() < 0.32 ? 'reversed' : 'upright';
      const face = card[orientation];
      return {
        role: roles[i],
        cardId: card.id,
        name: card.name,
        orientation: orientation,
        preset: card.preset,
        keywords: face.keywords,
        referenceMeaning: face.meaning,
      };
    });
  }

  function questionFocus(question, category) {
    const q = String(question || '').trim().replace(/[?.!]+$/, '');
    const map = {
      relationships: 'this connection',
      career: 'this work situation',
      decisions: 'this decision',
      personal_growth: 'where you are right now',
    };
    return { q: q, subject: map[category] || 'this situation' };
  }

  /**
   * 报告生成（Mock）
   * 真实环境：服务端 Prompt Builder（07号 §7-§12）→ 一次 LLM → Schema Validator。
   * 本实现用固定牌义 + 问题 + 牌位组合出符合 07号 JSON Schema 的结构化报告，
   * 严格遵守：不承诺结果、不编造具体日期/姓名/诊断、不使用万能话术。
   */
  function buildReading(spreadType, cards, question, category) {
    const F = questionFocus(question, category);
    const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

    if (spreadType === 'single_card') {
      const c = cards[0];
      const k = c.keywords;
      return {
        headline: cap(k[0]) + ' over ' + k[1],
        directAnswer:
          'The card leans toward ' + k[0] + ' rather than a settled answer about ' + F.subject + '. ' +
          'It suggests the more plausible reading of "' + F.q + '" is that the situation is still being shaped, ' +
          'and that what you do next carries more weight than what has already happened.',
        interpretation:
          c.name + (c.orientation === 'reversed' ? ' reversed' : '') + ' describes ' +
          c.referenceMeaning.charAt(0).toLowerCase() + c.referenceMeaning.slice(1) + '\n\n' +
          'Placed against your question, the relevant part is not the whole meaning of the card but the way ' +
          k[0] + ' interacts with ' + k[2] + '. ' +
          (c.orientation === 'reversed'
            ? 'The reversal turns this inward: the pattern is operating, but it is being resisted or unacknowledged rather than expressed openly.'
            : 'Upright, this is operating in the open — it is visible to you and, most likely, to the other people involved.') +
          ' That is what makes this readable rather than mysterious.',
        advice:
          'Watch for one specific thing: whether ' + k[1] + ' shows up again in the next concrete interaction, ' +
          'not in how you feel about it afterwards. A single moment is not a pattern; a repetition is.',
        followUps: [
          'What am I not willing to admit about ' + F.subject + '?',
          'What would change if I stopped waiting for certainty here?',
          'Which part of this is actually mine to decide?',
        ],
      };
    }

    /* three_cards：四层分析 — 单牌解释 → 牌间关系 → 主导牌 → 合成 */
    const [s, i, r] = cards;
    const rel = (function () {
      const a = s.keywords[0], b = i.keywords[0];
      if (s.orientation !== i.orientation) return { type: 'tension', text: 'a pull between ' + a + ' and ' + b };
      if (s.preset === i.preset) return { type: 'reinforcement', text: 'the same theme repeating through ' + a + ' and ' + b };
      return { type: 'progression', text: 'a movement from ' + a + ' toward ' + b };
    })();

    return {
      headline: cap(s.keywords[0]) + ', ' + i.keywords[0] + ', and what to watch',
      directAnswer:
        'Taken together, the spread leans toward "' + F.q + '" being unresolved for a reason that is visible rather than hidden. ' +
        'The stronger signal is ' + i.keywords[0] + ' — that is what is currently shaping ' + F.subject + ' more than anything else.',
      cards: [
        {
          role: 'situation', cardName: s.name,
          interpretation:
            'In the situation position, ' + s.name + (s.orientation === 'reversed' ? ' reversed' : '') +
            ' describes the actual condition rather than how it feels from inside it: ' +
            s.referenceMeaning.charAt(0).toLowerCase() + s.referenceMeaning.slice(1) +
            ' This is the baseline the rest of the spread is responding to.',
        },
        {
          role: 'influence', cardName: i.name,
          interpretation:
            i.name + (i.orientation === 'reversed' ? ' reversed' : '') + ' sits in the influence position, which means it is the ' +
            'active factor rather than the background. ' + i.referenceMeaning +
            ' Its effect here is to keep ' + s.keywords[0] + ' in place rather than to resolve it.',
        },
        {
          role: 'reflection', cardName: r.name,
          interpretation:
            r.name + (r.orientation === 'reversed' ? ' reversed' : '') + ' is not an outcome. It marks what deserves attention if the ' +
            'current pattern continues: ' + r.referenceMeaning.charAt(0).toLowerCase() + r.referenceMeaning.slice(1) +
            ' Read it as a question to hold, not a result to expect.',
        },
      ],
      synthesis:
        'What makes this spread coherent is ' + rel.text + '. ' +
        'The situation card sets a condition that has not shifted on its own, and the influence card explains why: ' +
        i.keywords[1] + ' is doing more work here than anyone involved is naming. ' +
        'That is usually why a situation feels stuck without an obvious cause.\n\n' +
        'The reflection card changes the emphasis. It moves the question away from whether ' + F.subject +
        ' will resolve and toward what you would need to see in order to believe it had. ' +
        'If ' + r.keywords[0] + ' becomes consistent rather than occasional, the pattern described by the first two cards genuinely changes. ' +
        'If it appears once and fades, the spread suggests you would be reading a moment as a direction.',
      advice:
        'Be specific about your evidence. Decide now what would count as ' + r.keywords[0] +
        ' actually being present — a repeated behaviour, not a single gesture — and give it a real timeframe before you re-evaluate.',
      followUps: [
        'What would ' + i.keywords[0] + ' look like if it were resolved?',
        'Am I responding to the situation or to my interpretation of it?',
        'What is the smallest honest step available to me here?',
      ],
    };
  }

  /** 基础 fallback：不调用 LLM，只用已确定 cards + 固定牌义（07号 §14.1） */
  function buildFallback(cards) {
    return {
      fallbackTitle: 'Basic card reflection',
      cardSummaries: cards.map((c) => ({
        role: c.role,
        cardName: c.name,
        orientation: c.orientation,
        summary: c.referenceMeaning,
      })),
      basicSynthesis:
        'These cards offer a basic reflection on the question, but the full interpretation could not be completed yet.',
      note: 'A fuller interpretation can still be completed for this reading.',
    };
  }

  /* =======================================================================
     Zodiac：报告生成
     ======================================================================= */

  function buildPortrait(sign, birthDate, viaFallback) {
    const base = sign.fallbackReport;
    if (viaFallback) {
      /* 人工审核过的完整结构化 fallback report，原样返回 */
      return Object.assign({}, base);
    }
    /* Primary 生成：在审核基线上加入出生日期相关的细化（decan） */
    const d = new Date(birthDate);
    const day = d.getDate();
    const decan = day <= 10 ? 'first' : day <= 20 ? 'second' : 'third';
    const decanNote = {
      first:  'Being born in the first stretch of this sign tends to show its qualities in their most undiluted form — the traits below usually read as very recognisable to you.',
      second: 'Being born in the middle stretch of this sign often softens the edges — you may recognise the pattern below without feeling defined by it.',
      third:  'Being born toward the end of this sign frequently blends in something of what follows — expect the description below to fit with one or two notable exceptions.',
    }[decan];

    return Object.assign({}, base, {
      summary: base.summary + ' ' + decanNote,
    });
  }

  /* =======================================================================
     AI Guides：token 估算与回复
     ======================================================================= */

  const estTokens = (text) => Math.max(1, Math.ceil(String(text || '').length / 4));

  function pickGuideReply(guide, userText) {
    const list = guide.replies;
    const idx = Math.abs(String(userText).length) % list.length;
    return list[idx];
  }

  /* =======================================================================
     Api
     ======================================================================= */

  const Api = {};

  /* ------------------------------ Auth ------------------------------ */

  /** POST /api/auth/request-code */
  Api.requestCode = async function (email) {
    await lag();
    if (!w.U.isEmail(email)) {
      const e = new Error('INVALID_EMAIL'); e.code = 'INVALID_EMAIL'; throw e;
    }
    const exists = !!db().users[email.toLowerCase()];
    /* 演示环境固定验证码；真实环境由服务端发信，前端拿不到 */
    const code = '000000';
    sessionStorage.setItem('lunavia.pendingCode', code);
    return { sent: true, exists: exists, devCode: code };
  };

  /** POST /api/auth/verify-code —— 注册与登录合一（02号） */
  Api.verifyCode = async function (email, code) {
    await lag();
    const expected = sessionStorage.getItem('lunavia.pendingCode');
    if (!code || code !== expected) {
      const e = new Error('INVALID_CODE'); e.code = 'INVALID_CODE'; throw e;
    }
    const key = String(email).toLowerCase();
    let user = db().users[key];
    let isNew = false;
    if (!user) {
      /* 新用户注册：Gold Coins 初始余额 = 0（12号 §4.1，不做注册送币） */
      user = { id: w.U.uid('usr'), email: key, createdAt: nowIso(), goldCoins: 0 };
      db().users[key] = user;
      isNew = true;
    }
    w.Store.save();
    w.Store.setSession({ userId: user.id, email: key });
    sessionStorage.removeItem('lunavia.pendingCode');
    return { user: user, isNew: isNew };
  };

  Api.logout = async function () {
    w.Store.setSession(null);
    return { ok: true };
  };

  /** 删除账号：用户侧内容清除；支付/审计记录按全局规则保留 */
  Api.deleteAccount = async function () {
    const u = requireAuth();
    await lag(400, 800);
    const d = db();
    d.readings = d.readings.filter((r) => r.userId !== u.id);
    d.portraits = d.portraits.filter((p) => p.userId !== u.id);
    delete d.guidesAccess[u.id];
    Object.keys(d.threads).forEach((k) => { if (k.startsWith(u.id + ':')) delete d.threads[k]; });
    /* transactions / orders 保留：payment, fraud prevention, accounting, dispute */
    d.transactions.forEach((t) => { if (t.userId === u.id) t.retainedForCompliance = true; });
    delete d.users[u.email];
    w.Store.save();
    w.Store.setSession(null);
    return { ok: true };
  };

  /* ----------------------------- Account ---------------------------- */

  /** GET /api/account/summary */
  Api.accountSummary = async function () {
    const u = requireAuth();
    await lag(120, 260);
    const access = db().guidesAccess[u.id] || null;
    return {
      email: u.email,
      goldCoins: u.goldCoins,
      isNegative: u.goldCoins < 0,
      memberSince: u.createdAt,
      guidesAccess: normalizeAccess(access),
    };
  };

  /** GET /api/account/recent-content */
  Api.recentContent = async function (limit) {
    const u = requireAuth();
    await lag(120, 260);
    const n = limit || 3;
    return {
      tarot: db().readings.filter((r) => r.userId === u.id).slice(0, n),
      zodiac: db().portraits.filter((p) => p.userId === u.id).slice(0, n),
    };
  };

  /** GET /api/account/top-up-records */
  Api.topUpRecords = async function () {
    const u = requireAuth();
    await lag(120, 260);
    return db().orders.filter((o) => o.userId === u.id);
  };

  /** GET /api/account/gold-coins-activity */
  Api.goldCoinsActivity = async function () {
    const u = requireAuth();
    await lag(120, 260);
    return db().transactions.filter((t) => t.userId === u.id);
  };

  /* ------------------------------ Tarot ----------------------------- */

  /** GET /api/tarot/cards */
  Api.tarotCards = async function () {
    await lag(80, 160);
    return w.TAROT_CARDS;
  };

  /**
   * POST /api/tarot/readings
   * 顺序严格为：鉴权 → 余额检查 → 原子扣费 → 服务端抽牌 → 创建 GenerationTask
   * 返回后立即把 cards 交给前端播动画，生成在后台并行进行。
   */
  Api.createReading = async function (payload) {
    const u = requireAuth();
    assertNotNegative(u);
    const spreadType = payload.spreadType;
    const cost = spreadType === 'three_cards' ? CFG.prices.tarotThree : CFG.prices.tarotSingle;
    assertBalance(u, cost);

    return idempotent(payload.requestId, async () => {
      await lag(240, 520);

      const cards = serverDraw(spreadType);
      const reading = {
        id: w.U.uid('trd'),
        userId: u.id,
        question: payload.question,
        category: payload.category,
        spreadType: spreadType,
        cards: cards,
        status: 'generating',           // created → generating → completed / fallback_completed / failed_refunded
        result: null,
        fallback: null,
        costCoins: cost,
        createdAt: nowIso(),
        completedAt: null,
      };

      /* 扣费在生成之前 */
      ledger(u, 'tarot_spend', -cost, { readingId: reading.id, spreadType: spreadType });
      db().readings.unshift(reading);
      w.Store.save();

      /* 后台并行生成，不阻塞返回 */
      runTarotGeneration(reading.id);

      return { readingId: reading.id, cards: cards, status: reading.status, balance: u.goldCoins };
    });
  };

  /** 后台生成：自动重试 1 次 → fallback → 双失败退币（07号 §14 / 12号 §6.1） */
  async function runTarotGeneration(readingId) {
    const sim = simMode();
    const r = db().readings.find((x) => x.id === readingId);
    if (!r) return;

    async function attempt() {
      await w.U.sleep(w.U.randInt(2400, 4600));
      if (sim === 'fallback' || sim === 'fail') return null;    // 强制失败用于 QA
      if (Math.random() < 0.10) return null;                     // 10% 模拟 LLM 失败
      return buildReading(r.spreadType, r.cards, r.question, r.category);
    }

    let out = await attempt();
    if (!out) out = await attempt();     // 自动重试最多 1 次

    const fresh = db().readings.find((x) => x.id === readingId);
    if (!fresh) return;

    if (out) {
      fresh.status = 'completed';
      fresh.result = out;
      fresh.completedAt = nowIso();
    } else if (sim !== 'fail') {
      /* 基础解释可生成 → fallback_completed，不返还 Gold Coins */
      fresh.status = 'fallback_completed';
      fresh.fallback = buildFallback(fresh.cards);
      fresh.completedAt = nowIso();
    } else {
      /* LLM 与基础解释都失败 → 返还 Gold Coins */
      fresh.status = 'failed_refunded';
      const u = w.Store.currentUser();
      if (u) ledger(u, 'generation_refund', fresh.costCoins, { readingId: fresh.id, reason: 'tarot_generation_failed' });
    }
    w.Store.save();
    w.Store.emit('reading:' + readingId, fresh);
  }

  /** GET /api/tarot/readings/:id */
  Api.getReading = async function (id) {
    requireAuth();
    return db().readings.find((r) => r.id === id) || null;
  };

  /** 轮询直到生成结束（前端动画结束后调用） */
  Api.waitReading = function (id, timeoutMs) {
    return new Promise((resolve) => {
      const started = Date.now();
      const limit = timeoutMs || CFG.tarot.waitTimeoutMs;
      (function tick() {
        const r = db().readings.find((x) => x.id === id);
        if (r && r.status !== 'generating') return resolve(r);
        if (Date.now() - started > limit) return resolve(r || null);
        setTimeout(tick, 320);
      })();
    });
  };

  /** GET /api/tarot/readings */
  Api.listReadings = async function () {
    const u = requireAuth();
    await lag(120, 240);
    return db().readings.filter((r) => r.userId === u.id);
  };

  /**
   * POST /api/tarot/readings/:id/complete-interpretation
   * 免费手动补全：不扣费、不重抽牌、不改变原 cards、不限次数
   */
  Api.completeInterpretation = async function (id) {
    requireAuth();
    const r = db().readings.find((x) => x.id === id);
    if (!r) throw new Error('NOT_FOUND');
    if (r.status !== 'fallback_completed') throw new Error('INVALID_STATE');

    await w.U.sleep(w.U.randInt(1800, 3200));
    if (simMode() !== 'fallback' && Math.random() > 0.22) {
      r.status = 'completed';
      r.result = buildReading(r.spreadType, r.cards, r.question, r.category);  // 复用原 cards
      r.completedAt = nowIso();
      w.Store.save();
      return { ok: true, reading: r };
    }
    return { ok: false, reading: r };   // 失败仍停留在 fallback_completed，可再次免费重试
  };

  /** DELETE /api/tarot/readings/:id —— 不退币、不影响流水 */
  Api.deleteReading = async function (id) {
    const u = requireAuth();
    await lag(160, 320);
    db().readings = db().readings.filter((r) => !(r.id === id && r.userId === u.id));
    w.Store.save();
    return { ok: true };
  };

  /* ------------------------------ Zodiac ---------------------------- */

  /**
   * POST /api/zodiac/portraits
   * 8 秒结果保障：T=3.5s hedge、T=6.5s 标记 llm_slow、T=8s 硬停用 fallback
   */
  Api.createPortrait = async function (payload) {
    const u = requireAuth();
    assertNotNegative(u);
    const cost = CFG.prices.zodiacPortrait;
    assertBalance(u, cost);

    return idempotent(payload.requestId, async () => {
      await lag(220, 420);
      const [y, m, d] = payload.birthDate.split('-').map(Number);
      const sign = w.computeSunSign(m, d);

      const portrait = {
        id: w.U.uid('zdp'),
        userId: u.id,
        birthDate: payload.birthDate,
        signId: sign.id,
        signName: sign.name,
        status: 'generating',
        report: null,
        costCoins: cost,
        metrics: { generation_latency_ms: 0, hedge_triggered: false, fallback_used: false, llm_slow: false, llm_error_code: null },
        createdAt: nowIso(),
      };

      ledger(u, 'zodiac_spend', -cost, { portraitId: portrait.id, sign: sign.id });
      db().portraits.unshift(portrait);
      w.Store.save();

      runZodiacGeneration(portrait.id, sign);
      return { portraitId: portrait.id, sign: sign, status: 'generating', balance: u.goldCoins };
    });
  };

  async function runZodiacGeneration(portraitId, sign) {
    const Z = CFG.zodiac;
    const sim = simMode();
    const t0 = Date.now();
    const p0 = db().portraits.find((x) => x.id === portraitId);
    if (!p0) return;

    /* Primary 延迟：正常 1.6-4.2s；?sim=slow 时强制超过硬停时间 */
    const primaryMs = sim === 'slow' || sim === 'fallback' ? 9999 : w.U.randInt(1600, 4200);
    const primaryFails = sim === 'fail';

    const primary = (async () => {
      await w.U.sleep(primaryMs);
      if (primaryFails) return null;
      return { report: buildPortrait(sign, p0.birthDate, false), via: 'primary' };
    })();

    const hedged = (async () => {
      await w.U.sleep(Z.hedgeAtMs);
      const cur = db().portraits.find((x) => x.id === portraitId);
      if (!cur || cur.status !== 'generating') return null;
      cur.metrics.hedge_triggered = true;
      w.Store.save();
      /* Secondary 通常更快 */
      await w.U.sleep(sim === 'slow' || sim === 'fallback' ? 9999 : w.U.randInt(900, 2200));
      if (primaryFails) return null;
      return { report: buildPortrait(sign, cur.birthDate, false), via: 'secondary' };
    })();

    const hardStop = (async () => {
      await w.U.sleep(Z.hardStopMs);
      return { report: buildPortrait(sign, p0.birthDate, true), via: 'fallback' };
    })();

    const winner = await Promise.race([
      primary.then((r) => r || new Promise(() => {})),
      hedged.then((r) => r || new Promise(() => {})),
      hardStop,
    ]);

    const p = db().portraits.find((x) => x.id === portraitId);
    if (!p) return;
    const elapsed = Date.now() - t0;
    p.metrics.generation_latency_ms = elapsed;
    p.metrics.llm_slow = elapsed > Z.slowMarkMs;

    if (winner.via === 'fallback') {
      /* fallback 展示完整结果 = 视为交付，不返还 Gold Coins */
      p.status = 'completed_with_fallback';
      p.metrics.fallback_used = true;
      p.metrics.llm_error_code = primaryFails ? 'llm_error' : 'llm_timeout';
    } else {
      p.status = 'completed';
    }
    p.report = winner.report;
    w.Store.save();
    w.Store.emit('portrait:' + portraitId, p);
  }

  Api.getPortrait = async function (id) {
    requireAuth();
    return db().portraits.find((p) => p.id === id) || null;
  };

  Api.waitPortrait = function (id) {
    return new Promise((resolve) => {
      (function tick() {
        const p = db().portraits.find((x) => x.id === id);
        if (p && p.status !== 'generating') return resolve(p);
        setTimeout(tick, 200);
      })();
    });
  };

  Api.listPortraits = async function () {
    const u = requireAuth();
    await lag(120, 240);
    return db().portraits.filter((p) => p.userId === u.id);
  };

  /* ---------------------------- AI Guides --------------------------- */

  function normalizeAccess(access) {
    if (!access) return { active: false };
    const expired = new Date(access.expiresAt).getTime() < Date.now();
    return {
      active: !expired,
      expiresAt: access.expiresAt,
      daysLeft: w.U.daysLeft(access.expiresAt),
      tokensUsed: access.tokensUsed || 0,
      tokensIncluded: CFG.guidesAccess.includedTokens,
      overageTokens: Math.max(0, (access.tokensUsed || 0) - CFG.guidesAccess.includedTokens),
    };
  }

  Api.guidesList = async function () {
    await lag(90, 180);
    return w.AI_GUIDES;
  };

  /** GET /api/guides/access */
  Api.guidesAccess = async function () {
    const u = requireAuth();
    return normalizeAccess(db().guidesAccess[u.id]);
  };

  /**
   * POST /api/guides/access/unlock
   * 幂等；余额不足不创建 access、不扣币；扣币后创建失败自动返还
   */
  Api.unlockGuides = async function (requestId) {
    const u = requireAuth();
    assertNotNegative(u);
    const cost = CFG.prices.guidesMonthly;
    const existing = normalizeAccess(db().guidesAccess[u.id]);
    if (existing.active) return existing;
    assertBalance(u, cost);

    return idempotent(requestId, async () => {
      await lag(500, 900);
      ledger(u, 'ai_guides_access_purchase', -cost, { scope: 'all_guides', days: CFG.guidesAccess.durationDays });

      if (simMode() === 'fail') {
        /* 已扣币但 access 创建失败 → 必须自动返还（不使用 generation_refund） */
        ledger(u, 'ai_guides_access_refund', cost, { reason: 'access_create_failed' });
        const e = new Error('UNLOCK_FAILED'); e.code = 'UNLOCK_FAILED'; throw e;
      }

      const expires = new Date(Date.now() + CFG.guidesAccess.durationDays * 86400000).toISOString();
      db().guidesAccess[u.id] = {
        userId: u.id, scope: 'all_guides',
        startedAt: nowIso(), expiresAt: expires, tokensUsed: 0,
      };
      w.Store.save();
      return normalizeAccess(db().guidesAccess[u.id]);
    });
  };

  function threadKey(userId, guideId) { return userId + ':' + guideId; }

  Api.getThread = async function (guideId) {
    const u = requireAuth();
    return db().threads[threadKey(u.id, guideId)] || [];
  };

  Api.newConversation = async function (guideId) {
    const u = requireAuth();
    db().threads[threadKey(u.id, guideId)] = [];
    w.Store.save();
    return [];
  };

  /**
   * 发送消息前的准入检查（不产生任何副作用）
   * 返回 { ok } 或 { ok:false, reason:'UNLOCK_REQUIRED' | 'OVERAGE_INSUFFICIENT' }
   */
  Api.canSend = function () {
    const u = w.Store.currentUser();
    if (!u) return { ok: false, reason: 'AUTH_REQUIRED' };
    const acc = normalizeAccess(db().guidesAccess[u.id]);
    if (!acc.active) return { ok: false, reason: 'UNLOCK_REQUIRED' };
    if (acc.tokensUsed >= acc.tokensIncluded) {
      /* 已超量：至少要够最小 1,000 tokens 的超量扣费 */
      if (u.goldCoins < CFG.guidesAccess.overageCoinsPer1kTokens) {
        return { ok: false, reason: 'OVERAGE_INSUFFICIENT' };
      }
    }
    if (u.goldCoins < 0) return { ok: false, reason: 'NEGATIVE_BALANCE' };
    return { ok: true, access: acc };
  };

  /**
   * POST /api/guides/:id/messages —— 流式发送
   * @param {object} opts { guideId, content, onToken, onDone, signal }
   * 返回 { userMessage, assistantMessage, stop() }
   */
  Api.sendMessage = function (opts) {
    const u = requireAuth();
    const guide = w.GUIDE_BY_ID[opts.guideId];
    const key = threadKey(u.id, opts.guideId);
    const thread = db().threads[key] || (db().threads[key] = []);

    let userMsg = opts.retryOf || null;
    if (!userMsg) {
      /* Retry 复用原 user message，不重复创建 */
      userMsg = {
        id: w.U.uid('msg'), role: 'user', content: opts.content,
        createdAt: nowIso(), status: 'completed',
      };
      thread.push(userMsg);
    }

    const asstMsg = {
      id: w.U.uid('msg'), role: 'assistant', guideId: opts.guideId,
      content: '', createdAt: nowIso(), status: 'generating',
      taskId: w.U.uid('task'), replyTo: userMsg.id,
      isRetry: !!opts.retryOf, tokens: 0,
    };
    thread.push(asstMsg);
    w.Store.save();

    let stopped = false;
    const full = pickGuideReply(guide, opts.content || '');

    (async function stream() {
      await w.U.sleep(w.U.randInt(600, 1100));            // Thinking

      if (simMode() === 'fail' && !opts.retryOf) {
        asstMsg.status = 'failed';
        w.Store.save();
        opts.onDone && opts.onDone(asstMsg);
        return;
      }

      const chunks = full.match(/[\s\S]{1,3}/g) || [];
      for (let i = 0; i < chunks.length; i++) {
        if (stopped) break;
        asstMsg.content += chunks[i];
        opts.onToken && opts.onToken(asstMsg.content);
        await w.U.sleep(12);
      }

      asstMsg.status = stopped ? 'stopped_by_user' : 'completed';
      asstMsg.tokens = estTokens(opts.content || '') + estTokens(asstMsg.content);

      /* token 计费：
         - Retry 不计入本周期 token usage、不触发超量扣费
         - 失败消息已消耗的 token 不计入用户额度
         - 同一 GenerationTask 最多产生一条 ai_guides_token_overage */
      if (!asstMsg.isRetry && asstMsg.status !== 'failed') {
        const acc = db().guidesAccess[u.id];
        if (acc) {
          const before = acc.tokensUsed || 0;
          const after = before + asstMsg.tokens;
          acc.tokensUsed = after;
          const included = CFG.guidesAccess.includedTokens;
          const newOverage = Math.max(0, after - Math.max(before, included));
          if (after > included && newOverage > 0 && !asstMsg.overageCharged) {
            const coins = Math.ceil(newOverage / 1000) * CFG.guidesAccess.overageCoinsPer1kTokens;
            asstMsg.overageCharged = true;
            ledger(u, 'ai_guides_token_overage', -coins, { taskId: asstMsg.taskId, tokens: newOverage });
          }
        }
      }
      w.Store.save();
      opts.onDone && opts.onDone(asstMsg);
    })();

    return {
      userMessage: userMsg,
      assistantMessage: asstMsg,
      stop() { stopped = true; },
    };
  };

  Api.removeMessage = function (guideId, messageId) {
    const u = requireAuth();
    const key = threadKey(u.id, guideId);
    db().threads[key] = (db().threads[key] || []).filter((m) => m.id !== messageId);
    w.Store.save();
  };

  /* ----------------------------- Payments --------------------------- */

  /**
   * POST /api/payments/checkout
   * 只创建 PaymentOrder 并返回第三方 checkout 跳转地址；不发币。
   */
  Api.createCheckout = async function (payload) {
    const u = requireAuth();
    const pkg = CFG.packages.find((p) => p.id === payload.packageId);
    if (!pkg) throw new Error('INVALID_PACKAGE');

    return idempotent(payload.requestId, async () => {
      await lag(320, 640);
      const order = {
        orderNo: orderNo(),
        userId: u.id,
        packageId: pkg.id,
        packageLabel: pkg.label,
        amountUsd: pkg.priceUsd,
        currency: 'USD',
        coins: pkg.coins,
        status: 'created',          // created → pending → paid / canceled / manual_review / refunded
        createdAt: nowIso(),
        paidAt: null,
        stripeEventId: null,
        receiptUrl: null,
      };
      db().orders.unshift(order);
      w.Store.save();
      return order;
    });
  };

  /** 用户在第三方 checkout 页确认支付（模拟）→ 服务端稍后收到 webhook */
  Api.simulateCheckoutPaid = function (orderNoStr) {
    const o = db().orders.find((x) => x.orderNo === orderNoStr);
    if (!o) return;
    o.status = 'pending';
    /* Webhook 延迟 1.2-3.6s，用于演示 Processing Payment 状态 */
    o.webhookAt = Date.now() + w.U.randInt(1200, 3600);
    o.forceReview = simMode() === 'review';
    w.Store.save();
  };

  Api.simulateCheckoutCanceled = function (orderNoStr) {
    const o = db().orders.find((x) => x.orderNo === orderNoStr);
    if (!o) return;
    o.status = 'canceled';
    w.Store.save();
  };

  /**
   * POST /api/payments/webhook —— 唯一发币入口
   * 幂等：同一 stripe_event_id 只处理一次
   * 校验失败一律 manual_review，绝不自动发币
   */
  function handleWebhook(order) {
    const eventId = 'evt_' + order.orderNo;
    if (db().processedEvents[eventId]) return;      // 重复投递不重复到账
    db().processedEvents[eventId] = true;

    const pkg = CFG.packages.find((p) => p.id === order.packageId);
    const valid =
      !!pkg &&
      pkg.priceUsd === order.amountUsd &&
      pkg.coins === order.coins &&
      order.currency === 'USD' &&
      !order.forceReview;

    if (!valid) {
      order.status = 'manual_review';
      order.stripeEventId = eventId;
      w.Store.save();
      return;
    }

    const user = Object.values(db().users).find((x) => x.id === order.userId);
    if (!user) {
      order.status = 'manual_review';
      w.Store.save();
      return;
    }

    order.status = 'paid';
    order.paidAt = nowIso();
    order.stripeEventId = eventId;
    order.receiptUrl = '#receipt-' + order.orderNo;
    ledger(user, 'top_up', order.coins, { orderNo: order.orderNo, packageId: order.packageId });
  }

  /** GET /api/payments/orders/:orderNo —— success 页轮询此接口，绝不自行发币 */
  Api.getOrder = async function (no) {
    await lag(80, 180);
    const o = db().orders.find((x) => x.orderNo === no);
    if (!o) return null;
    if (o.status === 'pending' && o.webhookAt && Date.now() >= o.webhookAt) {
      handleWebhook(o);   // 服务端 webhook 处理器
    }
    return db().orders.find((x) => x.orderNo === no);
  };

  /* --------------------- Refund / Dispute（运营侧） ------------------- */

  /** Stripe Refund Webhook → 撤回 Gold Coins，余额可为负（欠额状态） */
  Api.simulateRefund = async function (no) {
    const o = db().orders.find((x) => x.orderNo === no);
    if (!o || o.status !== 'paid') return null;
    const user = Object.values(db().users).find((x) => x.id === o.userId);
    o.status = 'refunded';
    o.refundedAt = nowIso();
    if (user) ledger(user, 'reversal', -o.coins, { orderNo: o.orderNo, reason: 'stripe_refund' });
    w.Store.save();
    return o;
  };

  /* -------------------------- 开发调试出口 --------------------------- */
  Api.debug = {
    grant(coins) {
      const u = requireAuth();
      ledger(u, 'manual_adjustment', Number(coins) || 0, { reason: 'dev_tool' });
      return u.goldCoins;
    },
    expireGuidesAccess() {
      const u = requireAuth();
      const a = db().guidesAccess[u.id];
      if (a) { a.expiresAt = new Date(Date.now() - 1000).toISOString(); w.Store.save(); }
    },
    burnTokens(n) {
      const u = requireAuth();
      const a = db().guidesAccess[u.id];
      if (a) { a.tokensUsed = Number(n) || CFG.guidesAccess.includedTokens; w.Store.save(); }
    },
    reset() { w.Store.reset(); },
  };

  w.Api = Api;
})(window);
