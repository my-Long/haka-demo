const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const projectDir = path.resolve(__dirname, '..');
const dataFile = path.join(projectDir, 'assets/js/data/zodiac-art.js');
const context = { window: {} };
const expectedSigns = [
  'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
  'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces',
];

vm.runInNewContext(fs.readFileSync(dataFile, 'utf8'), context, { filename: dataFile });

const art = context.window.ZODIAC_ART;
assert.deepEqual(Object.keys(art).sort(), [...expectedSigns].sort(), 'zodiac art records must cover all twelve signs');

for (const sign of expectedSigns) {
  const imagePath = `assets/images/zodiac/v1/${sign}.png`;
  assert.equal(art[sign].image, imagePath, `${sign} must expose its generated illustration`);
  assert.ok(fs.existsSync(path.join(projectDir, imagePath)), `${sign} illustration must exist`);
}

console.log(`Zodiac image assets are valid: ${expectedSigns.length} illustrations`);
