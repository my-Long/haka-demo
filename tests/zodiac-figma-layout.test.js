const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'zodiac.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'assets/css/pages/zodiac.css'), 'utf8');
const script = fs.readFileSync(path.join(root, 'assets/js/pages/zodiac.js'), 'utf8');
const wheelPath = path.join(root, 'assets/images/zodiac/figma-325-10015/zodiac-wheel-transparent.png');

assert.match(
  html,
  /class="z-view is-active" id="viewBirth"/,
  'the Figma birth-date composition must be the initial visible state',
);
assert.match(html, /class="z-birth-shell"/, 'the input view must expose the Figma two-column shell');
assert.match(html, /class="z-birth__eyebrow"/, 'the input view must include the Zodiac Portrait eyebrow');
assert.match(html, /class="z-birth__visual"/, 'the input view must include the right-side wheel visual');
assert.match(
  html,
  /assets\/images\/zodiac\/figma-325-10015\/zodiac-wheel-transparent\.png/,
  'the input view must use the transparent local Figma zodiac wheel',
);
assert.ok(fs.existsSync(wheelPath), 'the transparent Figma zodiac wheel must exist locally');
assert.match(
  html,
  /assets\/js\/core\/config\.js\?v=20260817-zodiac-figma/,
  'the page must refresh the translation dictionary used by the restored copy',
);

assert.match(
  css,
  /\.z-birth-shell\s*\{[^}]*grid-template-columns:\s*643px\s+570px;/s,
  'the desktop input shell must match the Figma 643px / 570px columns',
);
assert.match(
  css,
  /\.z-birth__card\s*\{[^}]*width:\s*580px;[^}]*border-radius:\s*24px;/s,
  'the input card must match the Figma width and corner radius',
);
assert.match(
  css,
  /#birthBack\[hidden\]\s*\{[^}]*display:\s*none\s*!important;/s,
  'the compatibility back control must stay out of the Figma input composition',
);
assert.match(
  css,
  /\.z-birth__wheel\s*\{[^}]*mix-blend-mode:\s*screen;/s,
  'the exported zodiac wheel must blend without a black square',
);
assert.match(script, /class:\s*'z-reveal__wheel'/, 'the loading state must render the exported wheel');
assert.match(script, /Creating Your Zodiac/, 'the loading state must expose a clear progress title');
assert.match(css, /\.z-reveal__wheel\s*\{/, 'the loading wheel must have a dedicated visual rule');

assert.match(script, /class:\s*'z-report-hero'/, 'the result must expose the Figma report hero');
assert.match(script, /class:\s*'z-report-card'/, 'the result must expose repeated Figma report cards');
assert.match(script, /class:\s*'z-report-duo'/, 'the result must expose the strength and blind-spot pair');
assert.match(script, /class:\s*'z-report-ending'/, 'the result must expose the centered closing section');
assert.match(
  script,
  /w\.ZODIAC_ART\[sign\.id\]\.image/,
  'the result hero must use the calculated sign artwork instead of a fixed placeholder',
);

assert.match(
  css,
  /@media\s*\(max-width:\s*767px\)[\s\S]*?\.z-birth-shell\s*\{[^}]*grid-template-columns:\s*1fr;/,
  'the mobile input view must stack into one column',
);
assert.match(
  css,
  /@media\s*\(max-width:\s*767px\)[\s\S]*?\.z-report-card\s*\{[^}]*grid-template-columns:\s*1fr;/,
  'the mobile report cards must stack art before copy',
);

console.log('Zodiac Figma layout contract is valid');
