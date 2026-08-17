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

const html = read('tarot.html');
const css = read('assets/css/pages/tarot.css');
const config = read('assets/js/core/config.js');

assert.match(html, /<main[^>]+data-tarot-figma/, 'Tarot must opt into the Figma layout');
assert.match(html, /class="tarot-hero"/, 'Tarot must expose the Figma hero grid');
assert.match(html, /class="tarot-hero__copy"/, 'Tarot hero copy must have its own column');
assert.match(html, /class="tarot-stage-shell"/, 'Tarot stage must have its own visual column');
assert.match(html, /class="tarot-stage-shell__status"/, 'Tarot stage must expose a real-DOM shuffle status');
assert.match(html, /data-i18n="Shuffling for your question…"/, 'Tarot shuffle title must support i18n');
assert.match(html, /data-i18n="When ready, the cards will reveal one by one\."/, 'Tarot shuffle subtitle must support i18n');
assert.match(html, /class="tarot-how"/, 'Tarot must include the How the Reading Works section');
assert.equal((html.match(/class="tarot-how__card"/g) || []).length, 3, 'Tarot must render three process cards');

for (const id of [
  'tarotForm',
  'qInput',
  'qCount',
  'qError',
  'catChips',
  'modeSeg',
  'modeLabel',
  'modeCost',
  'revealBtn',
  'revealLabel',
  'panelNote',
  'postActions',
  'newBtn',
  'historyBtn',
  'stage',
]) {
  assert.match(html, new RegExp(`id=["']${id}["']`), `Tarot must retain #${id}`);
}

assert.match(html, /assets\/css\/pages\/tarot\.css\?v=20260817-tarot-states/, 'Tarot CSS cache must be invalidated');
assert.match(html, /assets\/js\/core\/config\.js\?v=20260817-tarot-states/, 'Tarot i18n cache must be invalidated');

const expectedAssets = {
  'seer.png': [660, 660],
  'spread-single.png': [92, 92],
  'spread-three.png': [92, 92],
  'step-focus.png': [140, 122],
  'step-spread.png': [140, 122],
  'step-save.png': [140, 122],
  'eyebrow.png': [26, 26],
  'reveal.png': [22, 22],
};

for (const [filename, [expectedWidth, expectedHeight]] of Object.entries(expectedAssets)) {
  const relativePath = `assets/images/tarot/figma-208-7693/${filename}`;
  assert.match(html + css, new RegExp(relativePath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `${filename} must be connected locally`);
  const absolutePath = path.join(root, relativePath);
  assert.ok(fs.existsSync(absolutePath), `${filename} must exist locally`);
  const png = fs.readFileSync(absolutePath);
  assert.equal(png.subarray(1, 4).toString('ascii'), 'PNG', `${filename} must be a PNG`);
  assert.equal(png.readUInt32BE(16), expectedWidth, `${filename} width must match Figma`);
  assert.equal(png.readUInt32BE(20), expectedHeight, `${filename} height must match Figma`);
}

assert.match(css, /--tarot-shell:\s*1328px/, 'desktop content shell must match the 1328px Figma grid');
assert.match(css, /\.tarot-hero\s*\{[^}]*grid-template-columns:\s*580px\s+minmax\(0,\s*660px\)[^}]*column-gap:\s*88px/s, 'desktop hero must use the 580/660 Figma columns');
assert.match(css, /\.tarot-hero__copy\s*\{[^}]*min-height:\s*740px/s, 'hero copy column must retain the 740px Figma measure');
assert.match(css, /\.tarot-panel\s*\{[^}]*min-height:\s*548px/s, 'reading form must retain the 548px Figma measure');
assert.match(css, /\.tarot-how__grid\s*\{[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/s, 'process section must use three desktop columns');
assert.match(css, /\.tarot-how__head\s*\{[^}]*margin:\s*0\s+auto\s+20px/s, 'process heading must keep the 20px Figma gap above the card group');
assert.match(css, /\.tarot-how__head h2\s*\{[^}]*font-size:\s*32px[^}]*line-height:\s*48px/s, 'process title typography must match Figma');
assert.match(css, /\.tarot-how__card h3\s*\{[^}]*font-size:\s*18px[^}]*line-height:\s*22px/s, 'process card titles must match Figma');
assert.match(css, /\.tarot-how__card p\s*\{[^}]*max-width:\s*308px[^}]*font-size:\s*14px[^}]*line-height:\s*22px/s, 'process card copy must match the Figma text measure');
assert.match(css, /@media\s*\(max-width:\s*1120px\)[\s\S]*?\.tarot-hero\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/, 'tablet Tarot layout must collapse to one column');
assert.match(css, /@media\s*\(max-width:\s*767px\)[\s\S]*?\.tarot-how__grid\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/, 'mobile process cards must collapse to one column');
assert.match(css, /@media\s*\(max-width:\s*767px\)[\s\S]*?body\[data-page="tarot"\]\s+\.tarot-form\s+\.chip\s*\{[^}]*min-height:\s*44px/s, 'mobile focus chips must retain a 44px touch target');
assert.match(css, /@media\s*\(max-width:\s*767px\)[\s\S]*?\.tarot-stage\s+\.stage-reveal\s+\.tcard\s*\{[^}]*width:\s*clamp\(84px,\s*24vw,\s*96px\)/s, 'mobile three-card reveal must fit without horizontal overflow');
assert.match(css, /@media\s*\(max-width:\s*767px\)[\s\S]*?\.tarot-stage\s+\.stage-shuffle\s*\{[^}]*flex-wrap:\s*wrap/s, 'mobile shuffle deck must wrap inside the stage');
assert.match(css, /@media\s*\(max-width:\s*480px\)[\s\S]*?body\[data-page="tarot"\]\s+\.acct\s*\{[^}]*display:\s*none/s, 'narrow Tarot header must move the account shortcut into the drawer');
assert.match(css, /@media\s*\(max-width:\s*480px\)[\s\S]*?body\[data-page="tarot"\]\s+\.brand__name\s*\{[^}]*display:\s*none/s, 'narrow Tarot header must keep all actions inside the viewport');
assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/, 'Tarot motion must respect reduced-motion preferences');
assert.match(
  css,
  /body\[data-page="tarot"\]\s+\.tarot::before\s*\{[^}]*content:\s*none[^}]*display:\s*none/s,
  'Tarot page must disable its local purple background halo',
);
assert.match(css, /\.tarot-page:has\(#stage \.stage-shuffle\)\s+\.tarot-hero__copy/, 'shuffle state must hide the editing column');
assert.match(
  css,
  /\.tarot-page:has\(#stage \.stage-shuffle\)\s+\.tarot-how,\s*\.tarot-page:has\(#stage \.stage-reveal\)\s+\.tarot-how,\s*\.tarot-page:has\(#stage \.stage-synth\)\s+\.tarot-how,\s*\.tarot-page:has\(#stage \.result\)\s+\.tarot-how\s*\{[^}]*display:\s*none/s,
  'process explanation must be hidden throughout shuffle, reveal, synthesis and result states',
);
assert.match(
  css,
  /\.tarot-page:has\(#stage \.stage-shuffle\)\s+\.tarot-stage-shell__art\s*\{[^}]*width:\s*420px[^}]*height:\s*420px/s,
  'shuffle state must use the 420px Figma seer measure',
);
assert.match(
  css,
  /\.tarot-page:has\(#stage \.result\)\s+\.result\s*\{[^}]*max-width:\s*1328px/s,
  'completed result must use the 1328px Figma shell',
);
assert.match(
  css,
  /\.tarot-page:has\(#stage \.result\)\s+\.result\s*>\s*div:nth-child\(2\)\s*\{[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/s,
  'completed result cards must use three desktop columns',
);
assert.match(
  css,
  /\.tarot-page:has\(#stage \.result\)\s+\.result\s*>\s*div:nth-child\(2\)\s*>\s*\.result__section:not\(:has\(> \.result__card-block\)\):not\(:has\(\.result__answer\)\):has\(\+ \.result__section \.result__explore\)\s*\{[^}]*linear-gradient/s,
  'Keep in Mind must override the generic panel with the Figma violet treatment',
);
assert.match(
  css,
  /\.tarot-page:has\(#stage \.result\)\s+\.result\s*>\s*div:nth-child\(2\)\s*>\s*\.result__section:not\(:has\(> \.result__card-block\)\):not\(:has\(\.result__answer\)\):has\(\.result__explore\)\s*\{[^}]*background:\s*transparent/s,
  'Explore Further must override the generic panel with the open Figma layout',
);
assert.match(
  css,
  /@media\s*\(max-width:\s*767px\)[\s\S]*?\.tarot-page:has\(#stage \.result\)\s+\.result\s*>\s*div:nth-child\(2\)\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/s,
  'completed result must collapse to one mobile column',
);
assert.match(
  css,
  /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.tarot-page:has\(#stage \.stage-shuffle\)\s+\.tarot-stage-shell__art\s*\{[^}]*animation:\s*none/s,
  'shuffle art must stop pulsing when reduced motion is requested',
);

for (const key of [
  'Tarot Reading',
  'Bring your question to the cards, and let the clues slowly unfold.',
  'What would you like guidance about?',
  'Choose a focus',
  'Choose a Spread',
  'Simple insight',
  'Deeper guidance',
  'This reading',
  'How the Reading Works',
  'One focused question, a set of clues made for this moment.',
  'Focus on Your Question',
  'Choose a Spread & Reveal the Cards',
  'Save & Revisit Anytime',
  'Shuffling for your question…',
  'When ready, the cards will reveal one by one.',
]) {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  assert.match(config, new RegExp(`"${escapedKey}"\\s*:\\s*"[^"]+"`), `Chinese dictionary must cover: ${key}`);
}

assert.equal(
  sha256('assets/js/pages/tarot.js'),
  'd21c4af2541f33168b2b3638d6029a6e67ca8b67401d6a667b4d398816567141',
  'Tarot business logic must remain byte-for-byte unchanged',
);

console.log('Tarot Figma layout contract is valid');
