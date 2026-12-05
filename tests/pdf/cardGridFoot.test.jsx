/**
 * @vitest-environment node
 *
 * cardGridFoot.test.jsx — PDF-FOOT (the fifteenth chair's ruling, 2026-12-05): NO CARD IS SQUEEZED AT A PAGE FOOT.
 *
 * THE DEFECT. The two-card grids of the Institutions chapter (`src/pdf/sections/Institutions.jsx :: CategoryGrid`) and the
 * Notable NPCs chapter's compact grid (`src/pdf/sections/NotableNPCs.jsx`, rows keyed `cg-`) put an unbreakable card
 * (`wrap={false}`) inside a breakable column inside a breakable row. When the row met the page foot, react-pdf
 * (`@react-pdf/layout :: splitNodes`) moved the card out of its column, found that column (the row's FIRST child) empty,
 * and — "if the current page is empty then we can just include the parent on the current page" — kept the whole column
 * on the page inside a row cut to the space left. The card shrank to its minHeight and its lines printed on top of each
 * other; its partner card went to the next page, so the squeezed card stretched full width. Measured over 60 towns: 55
 * owner's dossiers, 186 Institutions cards and 5 NPC cards. Old (origin/master shows it), not this release's.
 *
 * THE RULE PINNED: lay each chapter out with react-pdf's own layout (the laid-out tree the renderer hands
 * `Document.onRender` as `_INTERNAL__LAYOUT__DATA_`, react-pdf 4.5.1) and, inside every unbreakable view, no text's lines
 * may be taller than its box. A walk that saw no unbreakable card, or no text inside one, fails: it cannot pass vacuously.
 *
 * THE TOWNS: one per size with the create page's default dials (seeds of the 60-town census that red today), plus the
 * chair's own town (house-look-1). The Institutions arm reds on every one of them at base; the NPC arm on city and
 * metropolis.
 */
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import React from 'react';
import { describe, test, expect } from 'vitest';
import { Font, Document, renderToBuffer } from '@react-pdf/renderer';

// The on-disk TTFs, registered before the PDF modules (theme.js) load: the same shim as fullDocByteRender.test.js.
const FONT_DIR = join(dirname(fileURLToPath(import.meta.url)), '../../public/fonts');
Font.register({
  family: 'Lora',
  fonts: [
    { src: join(FONT_DIR, 'Lora-Regular.ttf'), fontWeight: 400 },
    { src: join(FONT_DIR, 'Lora-Bold.ttf'), fontWeight: 700 },
    { src: join(FONT_DIR, 'Lora-Italic.ttf'), fontWeight: 400, fontStyle: 'italic' },
    { src: join(FONT_DIR, 'Lora-BoldItalic.ttf'), fontWeight: 700, fontStyle: 'italic' },
  ],
});
Font.register({
  family: 'Nunito',
  fonts: [
    { src: join(FONT_DIR, 'Nunito-Regular.ttf'), fontWeight: 400 },
    { src: join(FONT_DIR, 'Nunito-Bold.ttf'), fontWeight: 700 },
    { src: join(FONT_DIR, 'Nunito-ExtraBold.ttf'), fontWeight: 800 },
    { src: join(FONT_DIR, 'Nunito-Italic.ttf'), fontWeight: 400, fontStyle: 'italic' },
  ],
});

const TOWNS = [
  ['thorp', 'pdffoot-thorp-4'],
  ['hamlet', 'pdffoot-hamlet-2'],
  ['village', 'pdffoot-village-4'],
  ['town', 'pdffoot-town-2'],
  ['city', 'pdffoot-city-1'],
  ['metropolis', 'pdffoot-metropolis-4'],
  ['town', 'house-look-1'],
];
// The Power Structure arm adds the three census towns whose "Who really runs this" callout sank at the foot.
const POWER_TOWNS = [
  ...TOWNS,
  ['city', 'pdffoot-city-5'],
  ['metropolis', 'pdffoot-metropolis-1'],
  ['metropolis', 'pdffoot-metropolis-5'],
];

const SLACK = 0.5; // points: a rounding margin, far below one line (~10pt)
const lineText = (n) => (n.lines || []).map((l) => l.string).join(' ');

/** Every text inside an unbreakable view whose lines need more height than its box gives them. */
function squeezedTexts(layout) {
  const out = [];
  let cards = 0;
  let texts = 0;
  const walk = (node, inCard, page) => {
    if (!node) return;
    const opens = !inCard && node.type === 'VIEW' && node.props?.wrap === false;
    if (opens) cards += 1;
    const card = inCard || opens;
    if (card && node.type === 'TEXT' && node.lines && node.box) {
      texts += 1;
      const need = node.lines.reduce((sum, l) => sum + (l.box?.height || 0), 0);
      const room = node.box.height - (node.box.paddingTop || 0) - (node.box.paddingBottom || 0);
      if (need - room > SLACK) out.push(`p${page}: "${lineText(node).slice(0, 40)}" needs ${need.toFixed(1)}pt, has ${room.toFixed(1)}pt`);
    }
    (node.children || []).forEach((c) => walk(c, card, page));
  };
  (layout?.children || []).forEach((page, i) => walk(page, false, i + 1));
  return { out, cards, texts };
}

const towns = new Map();
async function townOf(settType, seed) {
  if (towns.has(seed)) return towns.get(seed);
  const { DEFAULT_CONFIG } = await import('../../src/store/configSlice.js');
  const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  const { normalizeSettlement } = await import('../../src/domain/normalizeSettlement.js');
  const { printRecordOf } = await import('../../src/domain/display/printRecord.js');
  const { printedQuotesOf } = await import('../../src/domain/voices/voicePlan.js');
  const { buildViewModel } = await import('../../src/pdf/lib/viewModel.js');
  const { buildPrintProse } = await import('../../src/domain/display/stateProse/printProse.js');
  const { governanceStressTypesOf } = await import('../../src/domain/display/governanceAccount.js');
  const { resolvePrimaryStress } = await import('../../src/generators/stressPriority.js');
  // As utils/generateSettlementPDF.js hands SettlementPDF the owner's record, and SettlementPDF builds its view model.
  const settlement = printRecordOf(
    normalizeSettlement(generateSettlementPipeline({ ...DEFAULT_CONFIG, settType }, null, { seed, customContent: {} })),
    { audience: 'owner' },
  );
  const vm = buildViewModel({ settlement, phase: 'draft', dmView: true });
  const town = {
    settlement,
    vm,
    voices: printedQuotesOf(settlement, { customTraditions: null }),
    // The Power Structure chapter's two caller-built props, built as utils/generateSettlementPDF.js builds them: its
    // prose changes the chapter's height, and so where the DM's callout meets the foot.
    stateProse: buildPrintProse(settlement, { worldState: null, faithUnlocked: false }),
    primaryStress: resolvePrimaryStress(governanceStressTypesOf(settlement)),
  };
  towns.set(seed, town);
  return town;
}

async function layOut(Chapter, { settlement, vm, voices, stateProse, primaryStress }) {
  let layout = null;
  const doc = React.createElement(
    Document,
    { onRender: (p) => { layout = p._INTERNAL__LAYOUT__DATA_; } },
    React.createElement(Chapter, { settlement, narrativeMode: vm.narrativeMode, vm, voices, stateProse, primaryStress }),
  );
  await renderToBuffer(doc);
  return layout;
}

/** One arm: every town's chapter laid out, every unbreakable view's texts judged. */
async function armOf(exportName, towns = TOWNS) {
  const mod = await import(`../../src/pdf/sections/${exportName}.jsx`);
  const faults = [];
  let cards = 0;
  let texts = 0;
  for (const [settType, seed] of towns) {
    const town = await townOf(settType, seed);
    const seen = squeezedTexts(await layOut(mod[exportName], town));
    cards += seen.cards;
    texts += seen.texts;
    faults.push(...seen.out.map((f) => `${seed} ${f}`));
  }
  return { faults, cards, texts };
}

// Two plain tests, not a table: tests/lint/sovereigntyLightingContract.walker.test.js freezes the files that park on `each`.
describe('PDF-FOOT: no card or callout row is squeezed at a page foot', () => {
  test('Institutions: every card keeps the height its lines need, over seven towns', async () => {
    const { faults, cards, texts } = await armOf('Institutions');
    // The walk saw the cards it judges: a chapter that stopped printing them cannot pass by having nothing to read.
    expect(cards).toBeGreaterThan(TOWNS.length);
    expect(texts).toBeGreaterThan(cards);
    expect(faults).toEqual([]);
  }, 300_000);

  test('Notable NPCs: every card keeps the height its lines need, over seven towns', async () => {
    const { faults, cards, texts } = await armOf('NotableNPCs');
    expect(cards).toBeGreaterThan(TOWNS.length);
    expect(texts).toBeGreaterThan(cards);
    expect(faults).toEqual([]);
  }, 300_000);

  // THE DM'S CALLOUT (src/pdf/sections/WhoRunsThisTown.jsx): its breakable Callout sat alone inside one extra View. When
  // that View began so near the foot that none of the Callout's children fit, the same library branch kept the WHOLE
  // Callout on the page inside a View cut to the space left: its unbreakable rows (Head / Second / Third, the boosts)
  // were laid out at no height and printed over each other, past the page's edge (city-5).
  test('Power Structure: the DM\'s callout rows keep the height their lines need, over ten towns', async () => {
    const { faults, cards, texts } = await armOf('PowerStructure', POWER_TOWNS);
    expect(cards).toBeGreaterThan(POWER_TOWNS.length);
    expect(texts).toBeGreaterThan(cards);
    expect(faults).toEqual([]);
  }, 300_000);
});
