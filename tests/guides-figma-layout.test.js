const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');

const html = read('guides.html');
const css = read('assets/css/pages/guides.css');
const script = read('assets/js/pages/guides.js');
const config = read('assets/js/core/config.js');

assert.match(html, /class="guides-hero"/, 'guides page must expose the Figma hero');
assert.match(html, /class="guides-hero__copy"/, 'hero copy must have its own layout column');
assert.match(html, /class="guides-hero__art"/, 'hero artwork must have its own layout column');
assert.match(html, /class="guides-collection__head"/, 'guide collection heading must be present');
assert.match(html, /data-i18n-attr="aria-label:Choose a Guide who will get to know and understand you over time\."/, 'translated title must expose a complete accessible label');
assert.match(html, /data-i18n-attr="aria-label:150,000 Gold Coins, all Guides included, 3 million tokens"/, 'translated cost summary must expose a localized accessible label');
assert.match(html, /guides__title-space--always[^>]*>&nbsp;<\/span>/, 'title must include a real spacer before the Guide name');
assert.match(html, /guides__title-space--en[^>]*>&nbsp;<\/span>/, 'title must include an English-only spacer before the final phrase');
assert.match(html, /id="accessBar"/, 'existing access state mount must be retained');
assert.match(html, /id="guidesGrid"/, 'existing guide grid mount must be retained');
assert.match(html, /assets\/css\/pages\/guides\.css\?v=20260813-guides-figma-r2/, 'guides page must invalidate stale responsive styles');
assert.match(html, /assets\/js\/core\/config\.js\?v=20260813-guides-figma-r2/, 'guides page must invalidate stale i18n configuration');
assert.match(html, /assets\/js\/pages\/guides\.js\?v=20260813-guides-figma-r2/, 'guides page must invalidate stale presentation code');

const portraitPixels = { selene: 1024, orion: 1024, mira: 2000, elara: 1024 };
for (const id of ['selene', 'orion', 'mira', 'elara']) {
  const imagePath = `assets/images/guides/figma-334-385/${id}.png`;
  assert.match(script, new RegExp(imagePath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `${id} portrait must be connected in guides.js`);
  assert.match(html + script, new RegExp(`${imagePath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\?v=20260813-guides-figma-r2`), `${id} portrait must invalidate the reduced-resolution cache`);

  const absolutePath = path.join(root, imagePath);
  assert.ok(fs.existsSync(absolutePath), `${id} portrait must exist`);
  const png = fs.readFileSync(absolutePath);
  assert.equal(png.subarray(1, 4).toString('ascii'), 'PNG', `${id} portrait must be a PNG`);
  assert.equal(png.readUInt32BE(16), png.readUInt32BE(20), `${id} portrait source must be square`);
  assert.equal(png.readUInt32BE(16), portraitPixels[id], `${id} portrait must retain the Figma source resolution`);
}

assert.match(script, /class="guide-portrait__image"/, 'guide cards must render semantic portrait images');
assert.match(script, /w\.CoinGate\.unlockGuides\(/, 'existing unlock flow must remain connected');
assert.match(script, /U\.go\(CFG\.routes\.guideChat,\s*\{\s*guide:\s*g\.id\s*\}\)/, 'existing guide route must remain connected');

assert.match(css, /--guides-shell:\s*1328px/, 'desktop content shell must match the 1328px Figma grid');
assert.match(css, /body\[data-page="guides"\][^{]*\{[^}]*--header-h:\s*100px/s, 'desktop Guides header must match the 100px Figma shell');
assert.match(css, /\.guides-page\s*\{[^}]*width:\s*min\(calc\(100%\s*-\s*48px\),\s*var\(--guides-shell\)\)[^}]*padding:\s*64px\s+0\s+0/s, '1328px must describe usable content width rather than include page gutters');
assert.match(css, /\.guides-hero\s*\{[^}]*display:\s*grid[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s+minmax\(560px,\s*1\.1fr\)/s, 'desktop hero must use the approved two-column composition');
assert.match(css, /\.guides__title\s*\{[^}]*max-width:\s*640px[^}]*font-size:\s*2rem/s, 'desktop title must retain the two-line 32px Figma measure');
assert.match(css, /html\[lang="zh"\]\s+\.guides__title-space--en\s*\{[^}]*display:\s*none/s, 'Chinese title must hide only the English phrase spacer');
assert.match(css, /\.guides__grid\s*\{[^}]*grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\)/s, 'desktop collection must show four equal cards');
assert.match(css, /\.guide-card\s*\{[^}]*height:\s*393px[^}]*padding-top:\s*183px/s, 'card portrait and panel must follow the Figma 183/210 split');
assert.match(css, /\.guide-card__panel\s*\{[^}]*height:\s*210px/s, 'card information panel must be 210px tall');
assert.match(css, /\.guide-card__topics\s*\{[^}]*min-height:\s*46px[^}]*flex-wrap:\s*wrap/s, 'long English guide topics must wrap without being clipped');
assert.match(css, /\.guides__access-cta[^}]*linear-gradient\([^}]*var\(--violet\)[^}]*var\(--violet-bright\)/s, 'hero unlock CTA must use the purple primary gradient');
assert.match(css, /@media\s*\(max-width:\s*1390px\)[\s\S]*?\.guides__grid\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/, 'guide cards must collapse before fixed-width portraits can overlap');
assert.match(css, /@media\s*\(max-width:\s*767px\)[\s\S]*?\.guides__grid\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/, 'mobile collection must collapse to one column');
assert.match(css, /@media\s*\(max-width:\s*480px\)[\s\S]*?body\[data-page="guides"\]\s+\.header-actions\s*\{[^}]*gap:\s*6px/s, 'narrow Guides header actions must fit the viewport');
assert.match(css, /@media\s*\(max-width:\s*480px\)[\s\S]*?body\[data-page="guides"\]\s+\.acct\s*\{[^}]*display:\s*none/s, 'narrow Guides header must move the duplicated account entry to the drawer');
assert.match(css, /@media\s*\(max-width:\s*359px\)[\s\S]*?body\[data-page="guides"\]\s+\.brand__name\s*\{[^}]*display:\s*none/s, 'very narrow Guides header must retain the Lunavia mark without overflowing');
assert.match(css, /\.guide-card__cta:focus-visible/, 'guide actions must retain a visible keyboard focus state');
assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/, 'page motion must respect reduced-motion preferences');

for (const key of [
  'Choose a',
  'Guide',
  'who will get to know and understand you over time.',
  'Choose a Guide who will get to know and understand you over time.',
  'Each Guide has a unique personality and area of expertise.',
  'Unlock a Guide to chat for',
  '30 days',
  ', with',
  '3M tokens',
  'included.',
  'Cost',
  'All Guides included',
  '150,000 Gold Coins, all Guides included, 3 million tokens',
  'Chat with Four AI Guides',
  'Unlock All Guides · 30 Days',
  'Renew All Guides · 30 Days',
  'Sign in to unlock and keep your conversations.',
  'One unlock includes all four Guides.',
  'Your previous access has expired.',
]) {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  assert.match(config, new RegExp(`"${escapedKey}"\\s*:\\s*"[^"]+"`), `Chinese dictionary must cover: ${key}`);
}

console.log('AI Guides Figma layout contract is valid');
