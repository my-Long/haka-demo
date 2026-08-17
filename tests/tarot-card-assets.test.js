const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const projectDir = path.resolve(__dirname, '..');
const dataFile = path.join(projectDir, 'assets/js/data/tarot-cards.js');
const context = { window: {} };

vm.runInNewContext(fs.readFileSync(dataFile, 'utf8'), context, { filename: dataFile });

const cards = context.window.TAROT_CARDS;
const assets = context.window.TAROT_ASSETS;

assert.equal(cards.length, 78, 'tarot knowledge base must contain 78 cards');
assert.ok(assets, 'TAROT_ASSETS must be defined');
assert.equal(typeof assets.front, 'function', 'TAROT_ASSETS.front must be a function');
assert.equal(
  assets.back,
  'assets/images/tarot/deck-rws-v1/card-back.png',
  'card back path must be stable',
);

assert.equal(
  assets.front({ cardId: 'M00', name: 'The Fool' }),
  'assets/images/tarot/deck-rws-v1/M00-the-fool.png',
  'API card objects must resolve through cardId',
);
assert.equal(
  assets.front({ id: 'S14', name: 'King of Swords' }),
  'assets/images/tarot/deck-rws-v1/S14-king-of-swords.png',
  'knowledge-base card objects must resolve through id',
);
assert.equal(assets.front({ cardId: 'UNKNOWN', name: 'Unknown' }), '', 'unknown cards must not produce invalid URLs');

for (const card of cards) {
  const relativePath = assets.front(card);
  const absolutePath = path.join(projectDir, relativePath);
  assert.ok(fs.existsSync(absolutePath), `${card.id} image must exist: ${relativePath}`);

  const png = fs.readFileSync(absolutePath);
  assert.equal(png.subarray(1, 4).toString('ascii'), 'PNG', `${card.id} must be a PNG`);
  assert.equal(png.readUInt32BE(16), 1024, `${card.id} width must be 1024`);
  assert.equal(png.readUInt32BE(20), 1536, `${card.id} height must be 1536`);
}

const backPath = path.join(projectDir, assets.back);
assert.ok(fs.existsSync(backPath), 'card back image must exist');

console.log(`Tarot assets are valid: ${cards.length} fronts + 1 back`);
