const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const zodiacHtml = fs.readFileSync(path.join(root, 'zodiac.html'), 'utf8');
const zodiacScript = fs.readFileSync(path.join(root, 'assets/js/pages/zodiac.js'), 'utf8');
const zodiacCss = fs.readFileSync(path.join(root, 'assets/css/pages/zodiac.css'), 'utf8');

assert.match(zodiacHtml, /id="introZodiacFeatured"/, 'intro featured preview mount must exist');
assert.match(zodiacHtml, /id="introZodiacGallery"/, 'intro gallery mount must exist');
assert.match(zodiacScript, /function renderIntroZodiacGallery\(\)/, 'intro gallery must be rendered from zodiac data');
assert.match(zodiacScript, /data-gallery-sign/, 'gallery cards must expose a sign selector for interaction');
assert.match(zodiacCss, /\.z-gallery__image\s*\{[\s\S]*?mix-blend-mode:\s*screen;/, 'gallery art must blend into its color field');
assert.match(zodiacCss, /\.z-gallery__card:focus-visible/, 'gallery cards must retain a keyboard focus style');
const introRule = zodiacCss.match(/\.z-intro\s*\{([^}]*)\}/);
assert.ok(introRule, 'intro rule must exist');
assert.match(
  introRule[1],
  /min-height:\s*520px;/,
  'desktop intro must reserve the approved 520px zodiac-ring stage',
);

console.log('Zodiac intro preview gallery contract is valid');
