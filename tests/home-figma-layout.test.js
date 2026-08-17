const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'assets/css/pages/home.css'), 'utf8');
const script = fs.readFileSync(path.join(root, 'assets/js/pages/home.js'), 'utf8');

const expectedAssets = [
  'hero-cosmos.png',
  'intro-sanctum.png',
  'step-choose.png',
  'step-share.png',
  'step-reflect.png',
  'experience-tarot.png',
  'experience-zodiac.png',
  'experience-guides.png',
  'sparkle.svg',
];

assert.match(html, /<main[^>]+data-home-figma/, 'home must opt into the Figma layout');
assert.match(html, /class="[^"]*\bhome-hero\b[^"]*"/, 'Figma hero must exist');
assert.match(html, /class="[^"]*\bhome-story\b[^"]*"/, 'story artwork section must exist');
assert.match(html, /class="[^"]*\bhome-steps\b[^"]*"/, 'three-step section must exist');
assert.match(html, /class="[^"]*\bhome-experiences\b[^"]*"/, 'three-experience section must exist');
assert.match(html, /class="[^"]*\bhome-trust\b[^"]*"/, 'trust section must exist');

for (const route of ['tarot.html', 'zodiac.html', 'guides.html']) {
  assert.match(html, new RegExp(`href="${route.replace('.', '\\.')}`), `${route} entry must remain wired`);
}

for (const filename of expectedAssets) {
  const relativePath = `assets/images/home/figma-v1/${filename}`;
  assert.match(html + css, new RegExp(relativePath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `${filename} must be referenced locally`);
  assert.ok(fs.existsSync(path.join(root, relativePath)), `${filename} must exist locally`);
}

assert.match(css, /\.home-steps__grid\s*\{[^}]*grid-template-columns:\s*repeat\(3,/s, 'desktop steps must use three columns');
assert.match(css, /\.home-experiences__grid\s*\{[^}]*grid-template-columns:\s*repeat\(3,/s, 'desktop experiences must use three columns');
assert.match(css, /@media\s*\(max-width:\s*767px\)[\s\S]*?\.home-steps__grid[^}]*grid-template-columns:\s*1fr;/, 'mobile steps must be single-column');
assert.match(css, /@media\s*\(max-width:\s*767px\)[\s\S]*?\.home-experiences__grid[^}]*grid-template-columns:\s*1fr;/, 'mobile experiences must be single-column');
assert.match(css, /@media\s*\(max-width:\s*480px\)[\s\S]*?body\[data-page="home"\]\s+\.acct\s*\{[^}]*display:\s*none;/, 'mobile home header must move the account shortcut into the drawer');
assert.match(script, /\.home-hero__visual/, 'home enhancement must target the restored hero visual');

console.log('Home Figma layout contract is valid');
