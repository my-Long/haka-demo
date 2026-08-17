const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const visualVersion = '20260813-visual-system';

const pages = [
  'index.html',
  'tarot.html',
  'zodiac.html',
  'guides.html',
  'guide.html',
  'account.html',
  'add-gold-coins.html',
  'payment-success.html',
  'payment-cancel.html',
  'terms.html',
  'privacy.html',
  'payment-terms.html',
  'refund-policy.html',
  'ai-disclaimer.html',
  'contact.html',
];

for (const page of pages) {
  const html = read(page);
  for (const stylesheet of ['tokens', 'base', 'layout', 'components']) {
    assert.match(
      html,
      new RegExp(`assets/css/${stylesheet}\\.css\\?v=${visualVersion}`),
      `${page} must load the current visual-system ${stylesheet}.css`,
    );
  }
}

const tokens = read('assets/css/tokens.css');
assert.match(tokens, /--bg-void:\s*#0D0814/i, 'all pages must share the purple-black canvas');
assert.match(tokens, /--text:\s*#F8F7FC/i, 'primary text must use moonlight white');
assert.match(tokens, /--text-muted:\s*#B0A0C2/i, 'secondary copy must remain readable');
assert.match(tokens, /--violet:\s*#A34FF0/i, 'purple must be the primary brand color');
assert.match(tokens, /--violet-bright:\s*#CF5CF0/i, 'purple highlight token must match the approved palette');
assert.match(tokens, /--fw-regular:\s*400/, 'regular copy weight must be tokenized');
assert.match(tokens, /--fw-semibold:\s*600/, 'control and card-title weight must be tokenized');
assert.match(tokens, /--fw-bold:\s*700/, 'display-title weight must be tokenized');

const base = read('assets/css/base.css');
assert.match(base, /body\s*\{[^}]*font-weight:\s*var\(--fw-regular\)/s, 'body copy must use regular weight');
assert.match(base, /h1\s*\{[^}]*font-weight:\s*var\(--fw-bold\)/s, 'H1 must use the bold display tier');
assert.match(base, /h2[^}]*font-weight:\s*var\(--fw-semibold\)/s, 'H2 must use the semibold display tier');
assert.match(base, /a\s*\{[^}]*color:\s*var\(--violet-bright\)/s, 'links must use purple, not gold');
assert.match(base, /:focus-visible\s*\{[^}]*var\(--violet-bright\)/s, 'focus rings must use purple');

const layout = read('assets/css/layout.css');
assert.match(layout, /\.nav__link\.is-active\s*\{[^}]*var\(--violet-bright\)/s, 'active navigation must use purple');
assert.match(layout, /\.drawer__link\.is-active\s*\{[^}]*var\(--violet-bright\)/s, 'active drawer navigation must use purple');

const components = read('assets/css/components.css');
assert.match(components, /\.btn--primary\s*\{[^}]*var\(--violet\)[^}]*var\(--violet-deep\)[^}]*#fff/s, 'primary buttons must use purple');
assert.match(components, /\.chip\.is-selected\s*\{[^}]*var\(--violet-bright\)/s, 'selected chips must use purple');
assert.match(components, /\.segmented__btn\.is-active\s*\{[^}]*var\(--violet-bright\)/s, 'active segmented controls must use purple');
assert.match(components, /\.label\s*\{[^}]*font-weight:\s*var\(--fw-semibold\)/s, 'labels must use semibold weight');

const home = read('assets/css/pages/home.css');
assert.match(home, /--home-accent:\s*#cf5cf0/i, 'home accents must use the approved purple');
assert.doesNotMatch(home, /--home-gold:/, 'home must not expose gold as its UI accent');
assert.match(home, /\.home-hero__title\s*\{[^}]*font-weight:\s*var\(--fw-bold\)/s, 'home hero title must use the global bold tier');

const guides = read('assets/css/pages/guides.css');
assert.match(guides, /\.guides__title\s*\{[^}]*font-weight:\s*var\(--fw-bold\)/s, 'AI Guides page title must use the bold display tier');
assert.match(guides, /\.guides__access--active\s*\{[^}]*rgba\(163,\s*79,\s*240/s, 'AI Guides active access state must use purple');
assert.match(guides, /\.tokenbar__fill\s*\{[^}]*var\(--violet-deep\)[^}]*var\(--violet-bright\)/s, 'AI Guides progress must use purple');

const account = read('assets/css/pages/account.css');
assert.match(account, /\.account__title\s*\{[^}]*font-weight:\s*var\(--fw-bold\)/s, 'account page title must use the bold display tier');
assert.match(account, /\.recent-item:focus-visible\s*\{[^}]*var\(--violet-bright\)/s, 'account focus states must use purple');

const guide = read('assets/css/pages/guide.css');
assert.match(guide, /\.guide__threads\s*\{[^}]*rgba\(207,\s*92,\s*240/s, 'guide chat panels must use purple framing');

const payment = read('assets/css/pages/payment.css');
assert.match(payment, /\.pay__title\s*\{[^}]*font-weight:\s*var\(--fw-bold\)/s, 'payment page title must use the bold display tier');
assert.match(payment, /\.pkg\.is-selected\s*\{[^}]*rgba\(207,\s*92,\s*240/s, 'package selection must use purple');
assert.match(payment, /\.pkg__price\s*\{[^}]*var\(--gold-bright\)/s, 'coin-related prices may remain gold');

const legal = read('assets/css/pages/legal.css');
assert.match(legal, /\.legal-switch a\.is-current\s*\{[^}]*var\(--violet-bright\)/s, 'legal-page navigation must use purple');
assert.match(legal, /\.legal-body a:not\(\.btn\)\s*\{[^}]*var\(--violet-bright\)/s, 'legal-page links must use purple');

const referenceTheme = read('assets/css/pages/reference-theme.css');
assert.match(referenceTheme, /\.footer-col__title\s*\{[^}]*var\(--violet-bright\)/s, 'shared footer headings must use purple');

console.log('Lunavia visual-system color and typography contract is valid');
