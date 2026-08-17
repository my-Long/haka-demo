const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const zodiacHtml = fs.readFileSync(path.resolve(__dirname, '..', 'zodiac.html'), 'utf8');

assert.match(zodiacHtml, /assets\/css\/pages\/zodiac\.css\?v=20260813-visual-system/);
assert.match(zodiacHtml, /assets\/js\/data\/zodiac-art\.js\?v=20260811/);
assert.match(zodiacHtml, /assets\/js\/pages\/zodiac\.js\?v=20260812-ring-art1/);

console.log('Zodiac asset cache keys are valid');
