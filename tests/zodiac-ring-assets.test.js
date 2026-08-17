const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const script = fs.readFileSync(path.join(root, 'assets/js/pages/zodiac.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'assets/css/pages/zodiac.css'), 'utf8');

assert.match(
  script,
  /w\.ZODIAC_ART\s*&&\s*w\.ZODIAC_ART\[s\.id\]/,
  'ring nodes must resolve the existing artwork for their sign',
);
assert.match(
  script,
  /class:\s*'z-ring__image'/,
  'ring nodes must render the zodiac illustration',
);
assert.match(
  script,
  /class:\s*'z-ring__fallback'/,
  'ring nodes must retain the zodiac glyph as a fallback',
);
assert.match(
  script,
  /classList\.add\('has-image-error'\)/,
  'failed artwork must expose the glyph fallback',
);
assert.match(
  css,
  /\.z-ring__chip\s*\{[^}]*overflow:\s*hidden;/s,
  'ring artwork must be clipped to the circular chip',
);
assert.match(
  css,
  /\.z-ring__image\s*\{[^}]*mix-blend-mode:\s*screen;/s,
  'ring artwork must blend into the orbit instead of showing a dark square',
);
assert.match(
  css,
  /\.z-ring__chip\.has-image-error\s+\.z-ring__fallback\s*\{[^}]*opacity:\s*1;/s,
  'the zodiac glyph must appear if an image fails',
);
assert.match(
  css,
  /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.z-ring__image[^}]*animation:\s*none\s*!important;/,
  'zodiac artwork must stop counter-rotating when reduced motion is requested',
);

console.log('Zodiac ring artwork contract is valid');
