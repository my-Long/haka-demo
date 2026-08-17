# Lunavia 首版站点结构规划与页面职责说明

> 依据 `00`–`12` 号 PRD（V1.x 首版 MVP）编写。
> 产品定位固定表述：**AI-powered Self-Reflection & Entertainment Platform**。
> 用户可见文案一律英文；本文档为内部规划说明，使用中文。

---

## 1. 总体架构

### 1.1 技术形态

首版采用 **多页静态站（MPA）+ 前端服务层抽象** 的实现方式：

```
浏览器
 └─ HTML 页面（一个路由一个文件，直接可被搜索引擎与 Stripe 审核抓取）
     ├─ 共享 App Shell（Header / Footer / Auth Modal / Toast）由 JS 注入
     ├─ 页面控制器（assets/js/pages/*.js）
     └─ 服务层 assets/js/core/api.js
          ├─ 当前：MockBackend（浏览器内模拟服务端，含随机抽牌、扣费、幂等、Webhook 延迟）
          └─ 接入真实后端时：仅替换 api.js 内部实现，页面代码零改动
```

**为什么是 MPA 而不是 SPA**：`12号 §12.2 网站层` 要求 Terms / Privacy / Refund Policy / Payment Terms / AI Disclaimer / Contact 六个页面「可访问、可浏览」，供 Stripe 审核。静态多页对审核与抓取最友好，也不依赖前端路由降级。

### 1.2 关键边界（写进代码的硬约束）

| 约束 | 落地位置 |
|---|---|
| Gold Coins 只能由服务端发放，前端 success 页不得发币 | `core/api.js` → `paymentWebhook()`，`pages/payment.js` 只轮询状态 |
| 所有付费 POST 必须幂等 | `core/api.js` → `requestId` 去重表 |
| 未登录触发付费动作 → Auth Modal + actionContext 恢复 | `components/auth-modal.js` + `core/store.js:actionContext` |
| 充值到账后不自动执行 Reveal / Create Portrait / Unlock / Send | `pages/payment.js` 只回跳并恢复上下文，不自动提交 |
| LLM 不决定牌面与正逆位 | `core/api.js` 服务端随机抽牌在前，生成在后；渲染以 cards 为准 |
| 禁用词（psychic / fortune telling / predict your future 等） | `assets/js/core/config.js:BANNED_TERMS` + 自检脚本 |

---

## 2. 路由 → 文件映射

| 路由（PRD 定义） | 实现文件 | 需登录 | 页面控制器 |
|---|---|---|---|
| `/` | `index.html` | 否 | `pages/home.js` |
| `/tarot` | `tarot.html` | 浏览否 / 抽牌是 | `pages/tarot.js` |
| `/zodiac` | `zodiac.html` | 浏览否 / 生成是 | `pages/zodiac.js` |
| `/guides` | `guides.html` | 浏览否 / 聊天是 | `pages/guides.js` |
| `/guides/{guideId}` | `guide.html?id={guideId}` | 是 | `pages/guide-chat.js` |
| `/account` | `account.html` | 是 | `pages/account.js` |
| `/add-gold-coins` | `add-gold-coins.html` | 是 | `pages/add-gold-coins.js` |
| `/payment/success` | `payment-success.html` | 是 | `pages/payment.js` |
| `/payment/cancel` | `payment-cancel.html` | 是 | `pages/payment.js` |
| `/terms` | `terms.html` | 否 | `pages/legal.js` |
| `/privacy` | `privacy.html` | 否 | `pages/legal.js` |
| `/payment-terms` | `payment-terms.html` | 否 | `pages/legal.js` |
| `/refund-policy` | `refund-policy.html` | 否 | `pages/legal.js` |
| `/ai-disclaimer` | `ai-disclaimer.html` | 否 | `pages/legal.js` |
| `/contact` | `contact.html` | 否 | `pages/legal.js` |

> 部署到真实域名时，用 Nginx / Vercel rewrites 把 `/tarot` 映射到 `tarot.html`，`/guides/:id` 映射到 `guide.html`。本地预览直接用文件名访问。

---

## 3. 各页面职责说明

### 3.1 `/` Home — 转化与信任
**职责**：用 5 段结构说清「这是什么、怎么玩、为什么可信」，把用户分发到三大体验。

| 区块 | 内容职责 | CTA 行为 |
|---|---|---|
| Hero | 一句话定位 + 主 CTA | `Start Your Reflection` → `/tarot` |
| Product Intro | 明确 AI 驱动、娱乐与自我反思定位 | — |
| How It Works | Ask → Reveal → Reflect 三步 | — |
| Three Experiences | Tarot / Zodiac / Guides 三卡片 | 分别跳三个功能页 |
| Trust & Transparency | AI 身份透明、Gold Coins 规则、法律入口 | 跳法律页 |

**不做**：不在首页展示预测承诺，不出现任何禁用词。

---

### 3.2 `/tarot` Tarot Reflection — 核心付费闭环 A
**职责**：承接完整抽牌流程 + 页面内历史回看与删除（`12号 §2.2`，历史主入口在本页，不在 Account）。

**价格**：Single Card `1,000 GC` / Three Cards `2,000 GC`（`00号` 价格口径）。

**前端状态机**（`04号` + `07号 §15`）：

```
EDITING → STARTING → SHUFFLING(2.1s) → REVEAL_1 [→ REVEAL_2 → REVEAL_3]
        → SYNTHESIZING → RESULT
异常分支：WAITING_GENERATION / FALLBACK / FAILED_NO_CHARGE / FAILED_REFUNDED
```

**关键规则落地**：
- 点击 `Reveal My Card(s)` → 后端先扣费 + 服务端随机确定 cards + 同时启动生成；前端动画与生成**并行**。
- 用户点击卡背只是「揭开已确定的牌」，**不触发新随机、不扣费、不调 LLM**。
- 翻牌瞬间先展示牌名 / 正逆位 / 3 个关键词（固定数据），LLM 报告校验通过后才淡入。
- 生成失败 → 服务端自动重试 1 次 → 仍失败且基础解释可生成 → `fallback_completed`，**不退币**，展示 `Complete Interpretation`（免费、不限次数、不重抽牌）。
- LLM 与基础解释都失败 → `failed_refunded`，自动返还 Gold Coins。
- 删除历史不退币、不影响流水。

**TarotReading 状态**：`created / generating / completed / fallback_completed / failed_no_charge / failed_refunded`

---

### 3.3 `/zodiac` Zodiac Portrait — 核心付费闭环 B
**职责**：出生日期 → 太阳星座（固定算法，非 LLM）→ 5 秒揭晓动画 → 7 段人格画像报告。

**价格**：`1,000 GC`。

**8 秒结果保障**（`12号 §7`，实现于 `core/api.js`）：

```
T=0     Primary 生成启动
T=3.5s  Primary 未返回合法结果 → 启动 Secondary hedged request
T=5s    揭晓动画结束，95% 情况进入报告
T=5–6.5s 允许 Reveal Hold
T=6.5s  记录 llm_slow
T=7.5–8s 绝对停止等待 → 使用人工审核的 12 套 fallback report
        → completed_with_fallback，不退币
```

**报告 7 段**：Title / Summary / Core / Inner World / Love / Career / Strength / Blind Spot / Ending（JSON Schema 见 `08号`）。

**边界**：只做太阳星座人格画像，**不做完整星盘、不做每日运势、不做未来事件预测**。

---

### 3.4 `/guides` AI Guides 列表
**职责**：展示 4 位 AI Guide（Selene / Orion / Mira / Elara）、明确 AI 身份、展示月度解锁状态与 token 进度条。

**解锁**：`150,000 GC / 30 days`，包含 `3,000,000 tokens`；超量 `60 GC / 1,000 tokens`。

---

### 3.5 `/guides/{guideId}` AI Guide 聊天
**职责**：三栏布局（角色侧栏 / 对话区 / 上下文栏），承载完整对话体验。

| 能力 | 规则 |
|---|---|
| 流式输出 | 打字机效果（`12号 §14.3` 硬性验收项） |
| 角色状态 | Idle / Listening / Thinking / Speaking |
| Stop | 标记 `stopped_by_user`，已生成内容保存，不额外扣币 |
| Retry | 复用原 user message，不重复创建；**不计入 token usage、不触发超量扣费** |
| TTS | 点击朗读 + 自动朗读开关，仅表达为 text-to-speech playback |
| 导流草稿 | Tarot 结果 → Mira，Zodiac 结果 → Elara；**只创建草稿，必须用户手动 Send** |
| 未解锁点 Send | 展示 `Unlock AI Guides`，不调 LLM、不扣消息级币 |
| 超量且余额不足 | 阻止发送 → `Add Gold Coins to continue AI Guide conversations.` |

---

### 3.6 `/account` Account
**职责**：账号信息聚合中心。**只提供 Recent Content 入口，不承接完整 Tarot / Zodiac 历史管理**（`12号 §2.7`）。

六个模块：
1. Email（+ 欠额提示条 `Your Gold Coins balance needs attention.`）
2. Gold Coins 余额 + `Add Gold Coins`
3. AI Guides Usage（一个 token 进度条，不做 70/85/100% 阈值提醒）
4. Billing：`Top-up Records` + `Gold Coins Activity` 两张表
5. Recent Content：最近 Tarot Reflections / Zodiac Portraits 入口
6. Actions：`Log Out` / `Delete Account`

**不展示 AI Guide 聊天记录**（验收项）。

---

### 3.7 `/add-gold-coins` 充值
**职责**：展示 5 档一次性套餐 → 创建 PaymentOrder → 跳转第三方 Checkout。

| 套餐 | 价格 | Gold Coins |
|---|---|---|
| Starter | $0.79 | 7,900 |
| Basic | $2.79 | 28,900 |
| Popular | $15.99 | 169,000 |
| Value | $29.99 | 359,000 |
| Premium | $49.99 | 699,000 |

明确标注：一次性购买，**无订阅、无自动续费**；Gold Coins 为 virtual consumable balance，无现金价值。

---

### 3.8 `/payment/success` 与 `/payment/cancel`
**success 页职责**：只做「状态呈现」，绝不发币。

```
Processing Payment（轮询 PaymentOrder）
 ├─ paid       → Gold Coins Added（展示到账数量与新余额）
 ├─ manual_review → Payment under review + Order No. + support email
 └─ 超时       → Still processing? Contact {support_email} with your Order No.
```

**cancel 页职责**：`Payment Not Completed` + `Try Again`，不增加 Gold Coins。

两页都不自动执行支付前未完成的 Reveal / Create Portrait / Unlock / Send。

---

### 3.9 六个法律与信任页面
统一由 `pages/legal.js` + `data/legal-content.js` 渲染，内容取自 `12号 §11` 英文范文。

| 页面 | 职责红线 |
|---|---|
| `/terms` | 使用规则、账号、AI 内容、Gold Coins、责任边界 |
| `/privacy` | 收集哪些数据、AI 处理边界、支付元数据不含问题/生日/聊天 |
| `/payment-terms` | 一次性充值、服务端验证后到账、AI Guides access 规则 |
| `/refund-policy` | 独立成页（不可只藏在 Payment Terms 内） |
| `/ai-disclaimer` | 明确不提供专业建议、不保证结果、AI 不是真人 |
| `/contact` | 客服邮箱 + 需提供信息 + 敏感信息保护提醒 |

所有占位符集中在 `core/config.js:LEGAL`，上线前统一替换：
`{effective_date}` `{support_email}` `{company_name}` `{company_address}` `{jurisdiction}`

---

## 4. 全站共享组件

| 组件 | 文件 | 职责 |
|---|---|---|
| Header | `components/header.js` | Logo / 主导航 / Gold Coins 余额胶囊 / 登录态菜单 / 移动端抽屉 |
| Footer | `components/footer.js` | 品牌声明 / 三大功能链接 / 六个法律链接 / AI 免责一句话 |
| Auth Modal | `components/auth-modal.js` | Sign in ⇄ Create account 切换、邮箱验证码、actionContext 恢复 |
| Toast | `components/toast.js` | 轻提示（成功 / 失败 / 余额不足） |
| Coin Gate | `components/coin-gate.js` | 统一余额检查 → 不足则弹 `Not Enough Gold Coins` → `Add Gold Coins` |
| Starfield | `components/starfield.js` | 全站深空星幕背景（Canvas，`prefers-reduced-motion` 自动降级） |

---

## 5. 响应式规则（`01号`）

| 断点 | 布局策略 |
|---|---|
| `≥1024px` 桌面 | 完整导航；Tarot 三卡横排；Guide 聊天三栏 |
| `768–1023px` 平板 | 导航收缩；Tarot 三卡横排但缩小；Guide 聊天两栏（上下文栏折叠为抽屉） |
| `<768px` 移动 | 汉堡抽屉导航；Tarot 三卡纵向堆叠；Guide 聊天单栏；所有触控区 ≥44px |

统一使用 App Shell（Header + Main + Footer），**不做原生 App 底部 Tab**。

---

## 6. 数据契约（前端按此调用，后端按此实现）

```
POST /api/auth/request-code        { email }
POST /api/auth/verify-code         { email, code }
GET  /api/tarot/cards
POST /api/tarot/readings           { requestId, question, category, spreadType }
GET  /api/tarot/readings           ?limit
POST /api/tarot/readings/:id/complete-interpretation
DELETE /api/tarot/readings/:id
POST /api/zodiac/portraits         { requestId, birthDate }
GET  /api/zodiac/portraits/:id
GET  /api/guides
POST /api/guides/access/unlock     { requestId }
POST /api/guides/:id/messages      { requestId, content }   // SSE 流式
POST /api/guides/messages/:id/retry
GET  /api/account/summary
GET  /api/account/recent-content
GET  /api/account/top-up-records
GET  /api/account/gold-coins-activity
POST /api/payments/checkout        { requestId, packageId }
GET  /api/payments/orders/:orderNo
POST /api/payments/webhook         // Stripe → 服务端，唯一发币入口
```

`GoldCoinTransaction.type` 枚举：
`top_up` / `tarot_spend` / `zodiac_spend` / `ai_guides_access_purchase` /
`ai_guides_token_overage` / `generation_refund` / `ai_guides_access_refund` /
`reversal` / `manual_adjustment`

---

## 7. 文件清单

```
website/
├── SITEMAP.md                      本文档
├── README.md                       运行方式、接真实后端的替换点、验收对照
├── index.html                      /
├── tarot.html                      /tarot
├── zodiac.html                     /zodiac
├── guides.html                     /guides
├── guide.html                      /guides/{guideId}
├── account.html                    /account
├── add-gold-coins.html             /add-gold-coins
├── payment-success.html            /payment/success
├── payment-cancel.html             /payment/cancel
├── terms.html privacy.html payment-terms.html
├── refund-policy.html ai-disclaimer.html contact.html
└── assets/
    ├── css/
    │   ├── tokens.css              设计令牌（色彩 / 字号 / 间距 / 动效）
    │   ├── base.css                Reset + 排版 + 无障碍
    │   ├── layout.css              App Shell + 响应式栅格
    │   ├── components.css          按钮 / 卡片 / 表单 / Modal / Toast / 表格
    │   └── pages/                  home tarot zodiac guides account payment legal
    └── js/
        ├── core/       config.js store.js api.js utils.js
        ├── data/       tarot-cards.js zodiac.js guides.js legal-content.js
        ├── components/ header.js footer.js auth-modal.js toast.js coin-gate.js starfield.js
        └── pages/      home.js tarot.js zodiac.js guides.js guide-chat.js
                        account.js add-gold-coins.js payment.js legal.js
```
