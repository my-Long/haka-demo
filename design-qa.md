# Tarot Reading Design QA

## Source of truth

- Figma file: `ypiEmhFazg41IcyzP0iQsi`
- Target node: `208:7693`
- Reference capture: `docs/qa/tarot-figma-208-7693-reference.png`
- Desktop implementation capture: `docs/qa/tarot-rendered-desktop-fold.jpg`
- Mobile implementation capture: `docs/qa/tarot-rendered-mobile-fold.jpg`
- Side-by-side overview: `docs/qa/tarot-figma-comparison.jpg`

## Visual alignment

Verified at a 1920px desktop viewport:

- Content shell: 1328px.
- Hero top: 150px.
- Hero columns: 580px / 660px with an 88px gap.
- Reading panel: 580 × 548px, top at 342px.
- Seer artwork: 660 × 660px, top at 150px.
- Process heading: top at 1010px, height 92px.
- Process card group: top at 1122px, height 302px.
- Process card bodies: 396 × 226px, top at 1198px.
- Shared Lunavia footer: top at 1544px.
- All Figma-derived images loaded at their source dimensions with no broken assets.

The implementation retains the existing Lunavia header and footer instead of the `Haka` placeholder shown in Figma. The shared Lunavia footer contains 48px more content than the reference footer, but begins at the same design coordinate.

## Interaction and responsive checks

- Question input updates the 0–300 counter and preserves the existing 5–300 character gate.
- Focus chips retain the existing request values.
- Single-card and three-card controls switch the preview count, button label and price correctly.
- Current product prices remain 1,000 / 2,000 Gold Coins; the Figma-only 800 example was not copied.
- Spend confirmation was opened and cancelled; no Gold Coins were spent.
- Existing `assets/js/pages/tarot.js` remains byte-for-byte unchanged.
- Chinese and English layouts both render without clipping.
- At 1024px, the hero collapses to one column, the 580px form and 660px stage remain centered, and all process-card copy stays inside its card.
- At 390 × 844, the page has no horizontal overflow, header controls fit inside the viewport, focus chips meet the 44px touch target, and all images load.
- Console warnings/errors: none.

## Findings

- P0: 0
- P1: 0
- P2: 0
- Accepted product differences: Lunavia branding and current pricing described above.

final result: passed
