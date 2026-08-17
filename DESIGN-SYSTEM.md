# Lunavia UI 设计系统说明（Design System Specification）

> 版本：v1.1 · 2026-08-13 · 可直接用于开发对接
> 适用端：Web（MPA）· 桌面 / 平板 / 移动
> 对应代码：`website/assets/css/{tokens,base,layout,components}.css` + `website/assets/css/pages/*.css`
> 原则：**文档与代码 1:1 对齐**——文中所有 token 名与取值均来自 `tokens.css`，组件类名来自 `components.css` / `layout.css`。

## 当前项目视觉配置：Lunavia UI V2

首页 `index.html` 与 AI Guides `guides.html` 保留各自已经还原的布局、素材与组件结构；全部页面共享
`tokens.css`、`base.css`、`layout.css` 和 `components.css` 的颜色与字重规范。其余业务页面继续通过
`body[data-ui="lunavia-v2"]` 和 `assets/css/pages/reference-theme.css` 接入统一视觉层，不改变业务 JavaScript。

| 项目 | V2 规范 |
|---|---|
| 氛围 | 深夜紫黑底色、低对比星云、紫色主光、香槟金细节点缀 |
| 主色 | `#A34FF0` 交互主色、`#CF5CF0` 高亮、`#0D0814` 背景、`#F8F7FC` 主文字 |
| 金色边界 | `#F7DD9E` 仅用于 Gold Coins、价格、塔罗金丝与星座天体装饰 |
| 字体 | Cormorant Garamond 品牌；Noto Serif SC 展示标题；Noto Sans SC / Inter 正文 |
| 网格 | 桌面内容最大宽度 `1328px`；阅读正文 `760–860px` |
| 导航 | 桌面 `100px`；移动端 `58px` |
| 圆角 | 主卡片 `24px`；按钮、输入框和选择控件 `12px` |
| 间距 | 页面大区块以 `96px` 为基准；卡片内部以 `24px / 32px` 为主 |
| 材质 | 半透明深紫表面、内描边、柔和阴影和局部紫色辉光；金色只做内容装饰 |
| 动效 | `180–420ms`，以亮度、描边和轻微位移为主；支持 `prefers-reduced-motion` |
| 移动端 | `<768px` 单栏，核心触控目标不小于 `44px`，避免页面级横向滚动 |

全局颜色与字重适用于全部 15 个页面；V2 参考主题层适用于 Tarot、Zodiac、Guide Chat、Account、
Add Gold Coins、Payment Success / Cancel、Terms、Privacy、Payment Terms、Refund Policy、AI Disclaimer、Contact。

详细范围、页面映射和验收标准见
`docs/plans/2026-08-13-lunavia-ui-v2-design.md`。

---

## 0. 设计原则（Design Principles）

| 原则 | 含义 | 落地方式 |
|---|---|---|
| **冷静可信** | 自我觉察场景需要情绪安全，不制造焦虑 | 深空底色 + 低饱和点缀；禁用占卜/预测类语言（合规红线） |
| **单一焦点** | 一屏只让用户做一件事 | 单页连续体验、Modal/Drawer 收拢次级操作 |
| **低学习成本** | 遵循主流 Web 操作习惯 | 顶部导航、表单自上而下、按钮语义分级、即时反馈 |
| **可预期** | 交互有确定性的状态与反馈 | 所有控件有 default/hover/focus/disabled/loading 态 |
| **可及性内建** | WCAG AA 作为底线而非补丁 | 对比度 ≥4.5:1、键盘可达、`prefers-reduced-motion` 降级 |
| **性能意识** | 美感不牺牲加载与帧率 | 纯 CSS 动效、`backdrop-filter` 节制、token 化避免硬编码 |

---

## 1. 视觉风格（Visual Style）

### 1.1 设计调性

> **"Deep Celestial Night"（深邃夜空）**：深空底色 + 月光银文字 + 星紫主光，辅以受限的香槟金细节。紫色承担品牌与交互语义；金色只承担金币、塔罗金丝与星座天体装饰。

### 1.2 色彩体系（Color Tokens）

**A. 背景层级（Surface Elevation，越深越靠后）**

| Token | 值 | 用途 |
|---|---|---|
| `--bg-void` | `#0D0814` | 页面最底层背景 |
| `--bg-deep` | `#100A19` | 背景渐层中段 |
| `--bg-elev-1` | `#151020` | 一级浮层（表格头、抽屉） |
| `--bg-elev-2` | `#1A1228` | 二级浮层（Modal、Toast、菜单） |
| `--bg-elev-3` | `#241832` | 三级浮层 |
| `--surface` | `rgba(255,255,255,0.045)` | 卡片/容器半透明底 |
| `--surface-hover` | `rgba(255,255,255,0.075)` | hover 底 |
| `--surface-active` | `rgba(255,255,255,0.11)` | 按下底 |
| `--surface-sunken` | `rgba(7,4,12,0.58)` | 内凹（输入框、分段控件） |
| `--border` | `rgba(255,255,255,0.09)` | 默认描边 |
| `--border-strong` | `rgba(255,255,255,0.16)` | 强描边（输入框、Modal） |
| `--border-gold` | `rgba(247,221,158,0.38)` | 金币与占星装饰描边 |
| `--border-violet` | `rgba(207,92,240,0.38)` | 主交互强调/选中描边 |

**B. 文字层级**

| Token | 值 | 用途 |
|---|---|---|
| `--text` | `#F8F7FC` | 主文字（对比度高） |
| `--text-soft` | `#C9BED5` | 次级文字 |
| `--text-muted` | `#B0A0C2` | 说明/标签 |
| `--text-faint` | `#81758F` | 占位/计数 |
| `--text-on-gold` | `#241C08` | 金底上的文字（深棕，保对比度） |

**C. 品牌色**

| Token | 值 | 用途 |
|---|---|---|
| `--gold` | `#F7DD9E` | 金币、价格与塔罗/星座装饰 |
| `--gold-bright` | `#FFE9B5` | 金色高亮 |
| `--gold-deep` | `#D7AF5F` | 金色渐变深端 |
| `--violet` | `#A34FF0` | 主品牌色（CTA、选中、焦点） |
| `--violet-bright` | `#CF5CF0` | 链接、激活态与高亮 |
| `--violet-deep` | `#7134A8` | 紫色渐变深端 |
| `--teal` | `#6FD0C4` | 辅助点缀 |
| `--rose` | `#E0899E` | 辅助点缀 |

**D. 语义色（含 12% 底纹，用于 Alert/Badge/Toast/表格数字）**

| 语义 | 前景 | 底纹 | 场景 |
|---|---|---|---|
| Success | `--success #6FD0A0` | `--success-bg` | 成功、收入数字 |
| Warning | `--warning #E8B860` | `--warning-bg` | 警告、超量进度 |
| Danger | `--danger #E8767D` | `--danger-bg` | 错误、负余额、删除 |
| Info | `--info #7FA8E8` | `--info-bg` | 提示 |

**E. Tarot 十套视觉倾向**（`--p01…--p10`）：`celestial #8BA6E8` / `flame #E89466` / `tide #6FB6D0` / `stone #B49A78` / `blade #A8B4C8` / `bloom #D68FB4` / `veil #9A85C8` / `crown #E8C87A` / `ember #C87A6A` / `balance #7FC8A8` —— 用于卡牌面板的渐变光晕，**仅作装饰，不承载语义**。

> **对比度约定**：正文一律用 `--text`/`--text-soft`；说明用 `--text-muted`；链接、焦点与选中态使用紫色。金色文字只用于 Gold Coins、价格及占星装饰，不做通用链接或大段正文。

### 1.3 字体排版（Typography）

| 角色 | 字体栈 | 用法 |
|---|---|---|
| 展示 `--font-display` | Noto Serif SC / Cormorant Garamond → Palatino → Georgia → serif | H1/H2、品牌名、Modal 标题 |
| 正文 `--font-body` | Inter → system sans | 正文、按钮、控件 |
| 等宽 `--font-mono` | ui-monospace → SF Mono → Menlo | 数字/代码（订单号、计数） |

**字重阶梯**：`--fw-regular 400`（正文/说明）/ `--fw-medium 500`（辅助信息）/
`--fw-semibold 600`（H2、导航、按钮、标签、卡片标题）/ `--fw-bold 700`（H1、Hero 与页面主标题）。不使用 `800/900`。

**字号阶梯**（`clamp()` 自适应，最小→最大）：

| Token | 值 | 用途 |
|---|---|---|
| `--fs-display-xl` | `clamp(2.75rem,6.2vw,4.75rem)` | Hero 大标题 |
| `--fs-display-l` | `clamp(2.15rem,4.6vw,3.35rem)` | 页面标题（page-head） |
| `--fs-display-m` | `clamp(1.75rem,3.4vw,2.5rem)` | 区块标题 |
| `--fs-h1` | `clamp(1.65rem,3vw,2.15rem)` | H1 / Modal 标题 |
| `--fs-h2` | `clamp(1.35rem,2.2vw,1.7rem)` | H2 |
| `--fs-h3` | `1.175rem` | H3 / 卡片标题 |
| `--fs-body-l` | `1.0625rem` | 强调正文 / 移动端抽屉链接 |
| `--fs-body` | `0.9688rem` | 正文 |
| `--fs-sm` | `0.875rem` | 次级 / 按钮 |
| `--fs-xs` | `0.8125rem` | 标签 / 表单说明 |
| `--fs-2xs` | `0.75rem` | eyebrow / 表头 / 徽章 |

**行高**：`--lh-tight 1.16`（标题）/ `--lh-snug 1.35` / `--lh-normal 1.62`（正文）/ `--lh-loose 1.78`（长文/说明）。
**字距**：`--ls-wide 0.06em` / `--ls-wider 0.14em` / `--ls-widest 0.24em`（eyebrow 大写字距）。

> **排版层级**：`eyebrow(2xs·大写·宽字距·muted)` → `display 标题(serif)` → `正文(body)` → `说明(sm·muted)`。每屏只用一套，避免层级打架。

### 1.4 间距规范（Spacing，8pt 体系，4px 步进）

`--sp-1 4` `2 8` `3 12` `4 16` `5 20` `6 24` `8 32` `10 40` `12 48` `16 64` `20 80` `24 96` `32 128`（px）

**使用约定**：
- 组件内间距：`sp-2~sp-4`；卡片内边距：`sp-6`（`--card--pad-lg` 用 `sp-8`）
- 区块纵向节奏：`sp-8/sp-12`；大区块：`sp-20`（section）
- 纵向流用工具类 `.u-stack`(16)/`.u-stack-sm`(8)/`.u-stack-lg`(32)，避免手写 margin

### 1.5 圆角 / 阴影 / 层级

| 圆角 | 值 | 用途 | 阴影 | 值 | 用途 |
|---|---|---|---|---|---|
| `--r-xs` | 6px | focus 轮廓 | `--sh-sm` | `0 2px 8px /0.32` | 微浮 |
| `--r-sm` | 10px | 输入框、菜单项 | `--sh-md` | `0 8px 28px /0.40` | header 滚动、卡片 |
| `--r-md` | 14px | Alert/Toast/菜单 | `--sh-lg` | `0 20px 60px /0.52` | Modal/Toast/菜单 |
| `--r-card` | 16px | 卡片 | `--sh-gold` | `0 0 32px 金/0.24` | 金币/占星装饰发光 |
| `--r-lg` | 20px | Modal | `--sh-violet` | `0 0 40px 紫/0.28` | 主交互发光 |
| `--r-pill` | 999px | 按钮/胶囊/徽章 | | | |

**z-index 分层**：`starfield 0` < `content 1` < `header 100` < `drawer 200` < `modal 300` < `toast 400`。

### 1.6 动效（Motion）

| Token | 值 | 用途 |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.22,1,0.36,1)` | 入场/hover |
| `--ease-in-out` | `cubic-bezier(0.65,0,0.35,1)` | 循环（dots） |
| `--ease-spring` | `cubic-bezier(0.34,1.56,0.64,1)` | 弹性（少用） |
| `--dur-fast` | 140ms | hover/小过渡 |
| `--dur-base` | 240ms | 常规 |
| `--dur-slow` | 420ms | 入场/Modal |
| `--dur-slower` | 720ms | 大过渡 |
| `--dur-shuffle` | 2100ms | 洗牌动画 |
| `--dur-zodiac-reveal` | 5000ms | Zodiac 揭晓 |

> **降级**：`prefers-reduced-motion: reduce` 时所有常规时长压到 1ms，洗牌 300ms、翻牌 120ms——**文本提示完整保留，关键状态不依赖动画传达**。

---

## 2. 布局与信息层级（Layout & Hierarchy）

### 2.1 断点与容器

| 断点 | 区间 | 行为 |
|---|---|---|
| 桌面 | `>=1024px` | 全导航、多列栅格 |
| 平板 | `768–1023px` | 导航收进汉堡；`grid--4`→2 列 |
| 移动 | `<768px` | 单列；header 高度 58px |
| 小屏 | `<560px` | Modal 全宽贴底；segmented 等分 |
| 窄屏 | `<400px` | 品牌名缩小 |

**容器**：`.container`（max `1240px`）/ `.container--narrow`（`760px`，内容阅读页）/ `.container--wide`（`1400px`，header/footer）。左右内边距桌面 `sp-6`、移动 `sp-4`。

**栅格**：`.grid` + `.grid--2/3/4`（gap `sp-6`），平板 4 列降 2 列，移动全单列。

### 2.2 App Shell（页面骨架）

```
┌─ starfield / bg-aura（固定装饰背景，z=0）
├─ site-header（fixed，z=100，滚动时加深+阴影）
│    brand | nav（≥1024）| [coin-pill · lang-switch · acct · burger(<1024)]
├─ main（padding-top = header-h）
│    ├─ page-head（居中大标题）或 section
│    └─ 页面主体（container）
└─ site-footer（border-top，多列链接 + 免责声明 + bottom 栏）
```

- **页头**：毛玻璃 `backdrop-filter: blur(18px)`，滚动时 `.is-scrolled` 加深并加 `--sh-md`。
- **背景**：`.starfield`（星点 canvas）+ `.bg-aura`（三层 radial 光晕 + 线性渐层），均 `position:fixed; z=0; pointer-events:none`，内容永远在其上。

### 2.3 核心页面布局与信息层级

| 页面 | 布局 | 信息层级（自上而下） |
|---|---|---|
| **首页 index** | 单列居中 | Hero 大标题→副标→3 体验入口卡（grid--3）→How it works（3 步）→品牌说明→CTA |
| **塔罗 tarot** | 窄容器单列 | 问题表单（textarea+计数）→分类 chips→牌阵 segmented→付费预览(price-row+金币)→Reveal CTA→结果区(卡片+解读+CTA) |
| **星座 zodiac** | 单页连续 4 视图（intro/birth/reveal/report） | intro 星环→生日表单(月/日/年 select)→揭晓动画→报告(Hero 卡→core/inner/love/career 区块→strength/blindSpot 双格→ending) |
| **Guides 列表** | 窄容器 | 说明→4 张 Guide 卡（角色/语气/适用场景） |
| **Guide 聊天** | 对话流 | 消息列表（user/AI 气泡）→引用 chip→输入框+发送→token 用量进度条 |
| **账户 account** | 窄容器 | 金币余额卡→AI Guides 用量卡→最近内容卡→充值/交易表格→危险区(删除账户) |
| **充值/支付** | 居中 | 套餐卡(grid)→金币说明→一次性购买提示→支付结果(成功/取消) |
| **法律页** | 窄容器 | page-head→正文（锚点导航）→页脚法律链接 |

> **层级通则**：`eyebrow → 大标题(serif) → 正文 → 说明`；每屏一个主 CTA（`btn--primary`），次级动作用 `btn--secondary`/`btn--ghost` 或 `link-quiet` 降级。

---

## 3. 组件规范（Component Library）

### 3.1 按钮 `.btn`（基座：pill 形、min-height 44px、内边距 `sp-6`）

| 变体 | 类 | 视觉 | 用途 |
|---|---|---|---|
| 主 | `.btn--primary` | 紫色渐变(violet→deep)+紫影 | 主 CTA，每屏 1 个 |
| 次 | `.btn--secondary` | 半透明底+强描边 | 次级操作 |
| 幽灵 | `.btn--ghost` | 透明+软字 | 弱操作/返回 |
| 紫 | `.btn--violet` | 紫色渐变 | 与主品牌按钮兼容的强调变体 |
| 危险 | `.btn--danger` | 红描边+红字 | 删除/危险 |

| 尺寸 | 类 | 高度 |
|---|---|---|
| 大 | `.btn--lg` | 54px |
| 默认 | — | 44px |
| 小 | `.btn--sm` | 36px |
| 图标 | `.btn--icon` | 44×44 |
| 满宽 | `.btn--block` | 100% |

**状态**：`:disabled/.is-disabled`(opacity .42)；`.btn__spinner`(loading 转圈)。所有按钮 `focus-visible` 使用紫色描边。

### 3.2 卡片 `.card`（半透明+模糊+`r-card`、默认内边距 `sp-6`）

- `.card--elev`（实底+中阴影）、`.card--pad-lg`、`--interactive`(hover 上浮+紫描边)、`--accent`(顶部紫色渐变线)
- 结构：`.card__head`(标题+操作) / `.card__title` / `.card__desc`

### 3.3 徽章与 Chips

- `.badge`（大写小字 pill）：`--gold/--violet/--success/--warning/--danger/--muted`
- `.chip`（选择器，min 34px）：`.is-selected`（紫描边+紫字）

### 3.4 表单 `.field`

- `.label`（大写小字·muted）、`.input/.textarea/.select`（内凹底+强描边，focus 紫色描边+紫色外光）
- `.field__hint`(faint 说明)/`.field__error`(红)+`.is-error`(红描边)/`.field__counter`(右浮计数，tabular-nums)
- `.toggle`（开关，选中紫色滑块右移）、`.segmented`（分段控件，选中紫色内描边）
- **校验**：即时校验（input 事件）+ 错误就近提示，错误文案用 `.field__error`，不遮挡输入

### 3.5 反馈组件

| 组件 | 类 | 说明 |
|---|---|---|
| 警示 | `.alert` + `--warning/--danger/--success/--info` | 行内提示条（icon+body） |
| 弹窗 | `.modal`(scrim+panel) | `--wide`；移动贴底全宽 |
| 轻提示 | `.toast`(--success/--error/--info) | 右上滑入，自动消失 |
| 进度 | `.progress`(+`.is-over`) | 渐变条，超量转暖色 |
| 空态 | `.empty` | 居中 icon+标题+说明 |
| 骨架 | `.skeleton` | shimmer 占位 |
| 加载 | `.spinner` / `.dots` | 转圈 / 三点脉冲 |
| 价格 | `.price-row` | 金边横条，右侧大字金价（付费确认统一） |
| 静默链接 | `.link-quiet` | 次要入口 |

---

## 4. 关键交互流程（Key Interaction Flows）

### 4.1 导航
- **桌面**：顶部主导航 `.nav`，当前页 `.is-active`（紫字+紫底）。
- **平板/移动**：`<1024px` 收进 `.burger` → 右侧 `.drawer`（滑入，含全部导航 + 语言切换）。
- **深链**：`?reading=?portrait=?guide=` 参数直达对应内容；跨页动作（登录/充值打断）通过 ActionContext 恢复。
- **语言切换**：`.lang-switch`（中/EN 胶囊，选中紫色渐变），切换写入偏好并刷新。

### 4.2 表单
自上而下、单列；label 在上、输入在下；hint/error 紧贴输入框下方；计数右浮。提交前即时校验，错误就地展示（`.is-error`+红文案），提交禁用态防重复。生日用 select（月/日/年，闰年 2/29 合法）。

### 4.3 反馈提示
- **成功**：`.toast--success`（如"解读已完成""已充值"）。
- **错误**：`.toast--error` + 可重试；表单错误用行内 `.field__error`。
- **确认类危险/付费**：`.modal` 二次确认（付费用 `.price-row` 明确金额）。
- **等待**：短等待 `.spinner`；长生成用**状态文案 + 动画**（洗牌 2.1s / 揭晓 5s / 合成），不超时不误导；空态给 `.empty` 引导下一步。

### 4.4 付费闸门（CoinGate）
统一拦截顺序：消费确认弹窗(`.price-row`)→登录校验→欠额/余额校验→扣费→生成。余额不足不扣费、不建任务；支付为一次性、无订阅、无自动续费。

---

## 5. 响应式适配（Responsive）

- **断点策略**：移动优先，断点 1024 / 768 / 560 / 400。
- **降级规则**：多列→单列（`<768`）；导航→汉堡（`<1024`）；Modal→贴底全宽（`<560`）；segmented→等分（`<560`）；表格横向滚动（`.table-wrap`）。
- **触控**：所有可点区域 ≥ `44px`（`--tap-min`）；移动端法律链接不依赖 hover、点区 ≥44px。
- **字号**：`clamp()` 流式缩放，移动端自动收敛。

---

## 6. 无障碍（Accessibility，WCAG AA）

| 项 | 落地 |
|---|---|
| 对比度 | 正文 ≥7:1，说明 ≥4.5:1；金底用 `--text-on-gold` 深棕 |
| 键盘 | `:focus-visible` 紫色描边（2px·offset 3px）；`.skip-link` 跳主内容 |
| 触控 | `--tap-min 44px` 最小点区 |
| 动效 | `prefers-reduced-motion` 全面降级，文本提示保留 |
| 读屏 | `.u-sr-only`、语义化标签、`aria-*`（segmented/模态/抽屉） |
| 表单 | label 关联、错误文案就近、不只用颜色传达 |

---

## 7. 开发对接（Developer Handoff）

### 7.1 Token 速查（命名规范）

`--{类别}-{角色}`：`--bg-*`(背景) `--text-*`(文字) `--surface*`(容器) `--border*`(描边) `--gold*/--violet*`(品牌) `--success/--warning/--danger/--info`(语义) `--fs-*`(字号) `--lh-*`(行高) `--ls-*`(字距) `--sp-*`(间距) `--r-*`(圆角) `--sh-*`(阴影) `--dur-*`/`--ease-*`(动效) `--z-*`(层级) `--p01..p10`(Tarot 预设) 。

> **规则**：**禁写硬编码色值/字号/间距**——一律引用 token；新组件先复用现有类，确需新增沿用 `--{类别}-{角色}` 命名。

### 7.2 组件命名（BEM 变体）

`{块}__{元素}` / `{块}--{变体}`（如 `.btn--primary`、`.card__head`、`.segmented__btn`、`.nav__link.is-active`）；状态用 `.is-*`（`.is-selected/.is-active/.is-open/.is-disabled/.is-error`）。

### 7.3 状态完整性检查（新组件必须覆盖）

default / hover / focus-visible / active / disabled / loading / error / empty。

### 7.4 设计 QA 清单

- [ ] 无硬编码颜色/字号/间距（全部走 token）
- [ ] 每屏仅 1 个 `btn--primary`
- [ ] 所有交互控件 ≥44px 点区
- [ ] 键盘可达 + focus 紫色描边可见
- [ ] 正文对比度 ≥4.5:1（muted 文案不用于关键信息）
- [ ] `<768px` 单列、`<1024px` 导航入汉堡、`<560px` Modal 贴底
- [ ] 动效在 reduced-motion 下可读、关键状态不依赖动画
- [ ] 反馈闭环：操作均有 toast/modal/行内错误，无静默失败
- [ ] 双语（EN/中）：文案走 `U.t()`，不硬编码

---

**文档维护**：视觉/交互变更先改 `tokens.css` / `components.css`，再同步本文档；保持"文档=代码"一致。
