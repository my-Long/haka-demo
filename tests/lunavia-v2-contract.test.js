const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const sha256 = (relativePath) => crypto
  .createHash('sha256')
  .update(fs.readFileSync(path.join(root, relativePath)))
  .digest('hex');

const targetPages = [
  'tarot.html',
  'zodiac.html',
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

const visualSystemVersion = '20260813-visual-system';

const protectedHashes = {
  'assets/js/pages/home.js': 'b33ff688c0ada0bbe3c99aea452f09d2025f095de178d3be59507a67c86bd667',
};

const businessScriptHashes = {
  'assets/js/pages/tarot.js': 'd21c4af2541f33168b2b3638d6029a6e67ca8b67401d6a667b4d398816567141',
  'assets/js/pages/zodiac.js': '8f39f62ac26fb307c42f8cc1a9cfb7eb139e9b1e2b09332701dcc835c3ce177f',
  'assets/js/pages/guide.js': '226a965d5d237de294211090ff02703b1d9d1096dc01df4364d73182788a8c1f',
  'assets/js/pages/account.js': 'fdfe451b797e9a68383224ccc4ecccc7a9935eb92964a99552e470b71495d427',
  'assets/js/pages/add-gold-coins.js': '464728083627c396605334216e9568513b17ce6d7a4ed1302a0ef3919f5a994c',
  'assets/js/pages/payment-success.js': 'cffa3a2baaa3388376fd6370d903ec5b9cd5510693f9a74d69a74a55eac93676',
  'assets/js/pages/payment-cancel.js': '0c1fd8373397b5b875aae0b2d5f37de0b96bb45bfb90a23c978cc01de5726a09',
  'assets/js/pages/legal.js': '29fa6b200c13a0513d844868cefd722f1a20ca174a8fd30f08d4d4ed781f1baa',
};

for (const page of targetPages) {
  const html = read(page);
  assert.match(html, /<body\b[^>]*\bdata-ui="lunavia-v2"/, `${page} must opt into Lunavia UI V2`);
  assert.match(
    html,
    /assets\/css\/pages\/reference-theme\.css(?:\?[^"']*)?[^>]*>/,
    `${page} must load the shared reference theme`,
  );
  assert.match(
    html,
    new RegExp(`assets/css/pages/reference-theme\\.css\\?v=${visualSystemVersion}`),
    `${page} must load the current visual-system theme cache`,
  );
}

for (const [page, pageVersion] of Object.entries({
  'tarot.html': '20260817-tarot-states',
  'zodiac.html': '20260817-figma-restoration',
})) {
  const pageName = path.basename(page, '.html');
  assert.match(
    read(page),
    new RegExp(`assets/css/pages/${pageName}\\.css\\?v=${pageVersion}`),
    `${page} must load its current visual-system page cache`,
  );
}

for (const page of ['index.html', 'guides.html']) {
  const html = read(page);
  assert.doesNotMatch(html, /data-ui="lunavia-v2"|reference-theme\.css/, `${page} must remain protected`);
}

for (const [relativePath, expectedHash] of Object.entries({
  ...protectedHashes,
  ...businessScriptHashes,
})) {
  assert.equal(sha256(relativePath), expectedHash, `${relativePath} must remain byte-for-byte unchanged`);
}

const guidesScript = read('assets/js/pages/guides.js');
assert.match(guidesScript, /w\.CoinGate\.unlockGuides\(/, 'AI Guides must retain the existing unlock flow');
assert.match(
  guidesScript,
  /U\.go\(CFG\.routes\.guideChat,\s*\{\s*guide:\s*g\.id\s*\}\)/,
  'AI Guides must retain the existing conversation route',
);

const requiredIds = {
  'tarot.html': ['tarotForm', 'qInput', 'catChips', 'modeSeg', 'revealBtn', 'stage'],
  'zodiac.html': ['viewIntro', 'introRing', 'introZodiacGallery', 'birthForm', 'viewReveal', 'viewReport'],
  'guide.html': ['threads', 'threadList', 'messages', 'composer', 'composerInput', 'sendBtn', 'guidePanel'],
  'account.html': ['accountRoot', 'guestState', 'innerState', 'coinsVal', 'activityFilter'],
  'add-gold-coins.html': ['pkgGrid', 'payCta', 'checkout', 'coPay', 'coCancel'],
  'payment-success.html': ['result'],
  'payment-cancel.html': ['result'],
};

for (const [page, ids] of Object.entries(requiredIds)) {
  const html = read(page);
  for (const id of ids) assert.match(html, new RegExp(`id=["']${id}["']`), `${page} must retain #${id}`);
}

for (const [page, legalKey] of Object.entries({
  'terms.html': 'terms',
  'privacy.html': 'privacy',
  'payment-terms.html': 'payment-terms',
  'refund-policy.html': 'refund-policy',
  'ai-disclaimer.html': 'ai-disclaimer',
  'contact.html': 'contact',
})) {
  const html = read(page);
  assert.match(html, new RegExp(`data-legal=["']${legalKey}["']`), `${page} must retain data-legal`);
  assert.match(html, /id=["']legalRoot["']/, `${page} must retain #legalRoot`);
}

const theme = read('assets/css/pages/reference-theme.css');
assert.match(theme, /body\[data-ui="lunavia-v2"\]/, 'shared theme must be opt-in scoped');
assert.match(theme, /--shell-max:\s*1328px/, 'desktop content grid must be 1328px');
assert.match(theme, /--header-h:\s*100px/, 'desktop header must be 100px');
assert.match(theme, /@media\s*\(max-width:\s*767px\)[\s\S]*--header-h:\s*58px/, 'mobile header must be 58px');
assert.match(theme, /@media\s*\(prefers-reduced-motion:\s*reduce\)/, 'theme must support reduced motion');
assert.match(
  theme,
  /\.btn--primary\s*\{[^}]*linear-gradient\([^}]*var\(--violet\)[^}]*var\(--violet-deep\)[^}]*color:\s*#fff/s,
  'primary actions must use the purple brand color rather than gold',
);
assert.match(
  theme,
  /\.nav__link\.is-active\s*\{[^}]*color:\s*var\(--violet-bright\)[^}]*rgba\(163,\s*79,\s*240/s,
  'active feature navigation must use purple',
);
assert.match(
  theme,
  /\.segmented__btn\.is-active\s*\{[^}]*color:\s*var\(--violet-bright\)[^}]*rgba\(163,\s*79,\s*240/s,
  'selected feature controls must use purple',
);

const tarotCss = read('assets/css/pages/tarot.css');
assert.match(tarotCss, /\.tarot-hero\s*\{[^}]*grid-template-columns:\s*580px\s+minmax\(0,\s*660px\)/s);
assert.match(tarotCss, /@media\s*\(max-width:\s*1120px\)[\s\S]*?\.tarot-hero\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/);
assert.match(tarotCss, /var\(--tcard-back,\s*none\)/, 'tarot card back asset must remain connected');
assert.match(tarotCss, /\.tcard__art\s*\{/, 'tarot card front artwork must remain connected');
assert.match(
  tarotCss,
  /\.tarot-panel__title-accent\s*\{[^}]*color:\s*var\(--tarot-gold\)/s,
  'tarot title must retain the Figma gold keyword accent',
);

const zodiacCss = read('assets/css/pages/zodiac.css');
assert.match(zodiacCss, /\.z-intro\s*\{[^}]*grid-template-columns:\s*minmax\(480px,\s*520px\)\s+minmax\(0,\s*1fr\)/s);
assert.match(zodiacCss, /\.z-ring__image\s*\{/, 'zodiac ring must use image assets');
assert.match(zodiacCss, /\.z-gallery__image\s*\{/, 'zodiac gallery must use image assets');
assert.match(zodiacCss, /mix-blend-mode:\s*screen/, 'zodiac images must blend without a black rectangle');

const guideCss = read('assets/css/pages/guide.css');
assert.match(guideCss, /\.guide__layout\s*\{[^}]*grid-template-columns:\s*minmax\(248px,\s*280px\)[^;}]*minmax\(300px,\s*320px\)/s);
assert.match(guideCss, /\.guide__ref\[hidden\]\s*\{\s*display:\s*none/);

const accountCss = read('assets/css/pages/account.css');
assert.match(accountCss, /\.account__inner\s*\{[^}]*grid-template-columns:\s*repeat\(12,/s);
assert.match(accountCss, /\.account__inner\[hidden\]\s*\{\s*display:\s*none/);

const paymentCss = read('assets/css/pages/payment.css');
assert.match(paymentCss, /\.pay__grid\s*\{[^}]*grid-template-columns:\s*repeat\(5,/s);
assert.match(paymentCss, /@media\s*\(max-width:\s*767px\)[\s\S]*?\.pay__grid\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/);

const legalCss = read('assets/css/pages/legal.css');
assert.match(legalCss, /\.legal-layout\s*\{[^}]*grid-template-columns:\s*minmax\(232px,\s*256px\)\s+minmax\(0,\s*1fr\)/s);
assert.match(legalCss, /@media\s*\(max-width:\s*1023px\)[\s\S]*?\.legal-layout\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/);

console.log('Lunavia UI V2 contract is valid for the current project');
