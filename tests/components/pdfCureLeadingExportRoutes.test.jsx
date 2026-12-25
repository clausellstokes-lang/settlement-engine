/**
 * pdfCureLeadingExportRoutes.test.jsx — PDF-CURE MS-1 ROUTES 2 (the fifteenth chair's ruling, 2026-12-05; VETOABLE by the owner).
 *
 * THE LEADING EXPORT IS THE FIRST EXPORT THE PAGE PRINTS. The trade lists' withholdings (transit trade off the exports; a
 * scarce harvest's crop; a short maker; toll revenue, which is not a good) are held at one home (`tradeListDisplay.js ::
 * exportsAsPrinted`). The quick guide's "Its leading export is ..." read the record's raw first export past them, and so did
 * its homes beside it: the dossier view model's top export (`deriveTopExport`), the PDF view model's (`summary.situation.
 * economy.topExport`) and the Cover's fallback where no printed list was handed in. Measured over 600 births: 30 guide lines
 * moved ("Its leading export is transit trade." -> "Its leading export is coal."; 3 to no clause, where the page prints no
 * export), the same 30 on the players' page; the whole PDF 0 (the Cover and the headline already read the printed list).
 *
 * THE EXPORT MARK. The PDF chain flow marks an output EXPORT. With the town it read the printed list already; with no town it
 * read the record's raw list by a first word. It now reads the printed list alone: no town, no printed list, no mark. The one
 * product caller (EconomicsTrade) always hands the town, so 0 of 600 moved; the arm here holds it.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { composeSettlementQuickGuide } from '../../src/domain/summary/settlementQuickGuide.js';
import { deriveTopExport } from '../../src/domain/display/dossierViewModel.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { Cover } from '../../src/pdf/sections/Cover.jsx';
import { SupplyChainFlow } from '../../src/pdf/sections/SupplyChainFlow.jsx';
import { exportsAsPrinted, tradeMarkOf } from '../../src/domain/display/tradeListDisplay.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { birthConfigWith } from '../helpers/bornUnderLawBefore.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

/** The settlements of the law before (2026-12-24): each was picked for a line that the new law tells of other settlements. */
const bornWith = birthConfigWith(['pdfcure-thorp-47', 'pdfcure-thorp-82', 'pdfcure-hamlet-1528', 'pdfcure-metropolis-77', 'd13-create-240']);

const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
/** @param {string} seed @param {string} size */
const birth = (seed, size) => generateSettlementPipeline(bornWith({ ...DEFAULT_CONFIG, settType: size, ...RIDERS }, seed), null, { seed, customContent: {} });
/** @param {any} node @param {string[]} acc @returns {string[]} */
const leaves = (node, acc = []) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node === 'string' || typeof node === 'number') { acc.push(String(node)); return acc; }
  if (Array.isArray(node)) { for (const n of node) leaves(n, acc); return acc; }
  if (typeof node.type === 'function') return leaves(node.type(node.props), acc);
  return leaves(node.props?.children, acc);
};
/** The quick guide's "How it lives" line. @param {any} town */
const livesLine = (town) => /** @type {any} */ (composeSettlementQuickGuide(town)).definingTruths.find((/** @type {any} */ f) => f.id === 'material_life')?.text ?? null;

// [seed, size, the record's first export, the line the guide prints now] (the before line ended "Its leading export is <raw>.")
const MOVED = /** @type {Array<[string, string, string, string]>} */ ([
  ['pdfcure-thorp-47', 'thorp', 'Transit trade', 'The economy is prosperous; the food supply is secure. Its leading export is coal.'],
  // the page prints no export: the line keeps no export clause
  ['pdfcure-thorp-82', 'thorp', 'Transit trade', 'The economy is struggling; the food supply is under pressure.'],
  // the page's mark rides with the good: it passes through, it is not made here
  // RE-KEYED (the economics-true order, E7 d: what passes through is drawn now): was pdfcure-hamlet-21, whose furs are not drawn; the lowest hamlet whose first export passes through behind another in the record
  ['pdfcure-hamlet-1528', 'hamlet', 'Transit trade', 'The economy is comfortable; the food supply is secure. Its leading export is contraband goods (transit).'],
  // RE-AIMED (FIX 1): the food clause moved "secure" -> "under pressure" at join 27 (9dfdb81e1, the powers and the economy,
  // the owner's ordered rule); the export clause, this unit's subject, is the same
  ['pdfcure-metropolis-77', 'metropolis', 'Toll revenue', 'The economy is comfortable; the food supply is under pressure. Its leading export is healing waters (bottled).'],
]);

describe('MS-1 ROUTES 2: the leading export is the first export the page prints', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('the quick guide: Qaratala, Buyancaravansarai (no export printed), Naglum, Dharmanand', () => {
    const failures = collectSeedFailures(MOVED, ([seed, size, raw, line]) => {
      const town = birth(seed, size);
      expect(town.economicState.primaryExports[0], `${seed}: the record's first export (non-vacuity)`).toBe(raw);
      expect(livesLine(town), seed).toBe(line);
      expectAbsentWithAnchor(livesLine(town), `Its leading export is ${raw.toLowerCase()}.`, 'The economy is', seed);
    });
    expectNoSeedFailures(failures, 'the guide names the printed first export');
  }, 120000);

  test('THE HOMES AGREE: the guide, the dossier view model, the PDF summary and the Cover name one export, the printed first', () => {
    const towns = /** @type {Array<[string, string]>} */ ([...MOVED.map(([s, z]) => [s, z]), ['pdfcure-village-97', 'village'], ['pdfcure-town-35', 'town'], ['pdfcure-city-3', 'city']]);
    const failures = collectSeedFailures(towns, ([seed, size]) => {
      const town = birth(seed, size);
      const first = exportsAsPrinted(town)[0] ?? '';
      const vm = /** @type {any} */ (buildViewModel({ settlement: town }));
      expect(deriveTopExport(town).label, `${seed}: the dossier view model`).toBe(first);
      expect(vm.summary.situation.economy.topExport, `${seed}: the PDF summary`).toBe(first);
      expect(livesLine(town).includes('Its leading export is'), `${seed}: the guide's clause`).toBe(first !== '');
      // the Cover's fallback, where the economics slice (and its printed list) is not handed in
      const cover = leaves(Cover({ settlement: town, narrativeMode: false, vm: { ...vm, economics: undefined } }));
      expect(cover.filter((x) => /^Top export: /.test(x)), `${seed}: the Cover's fallback`).toEqual(first ? [`Top export: ${first}`] : []);
    });
    expectNoSeedFailures(failures, 'one leading export');
  }, 120000);

  test('the players\' page: the guide reads the page\'s own printed list (Rhodostoon\'s contraband transit is not named there)', () => {
    // RE-KEYED (the economics-true order, E7 d: what passes through is drawn now): was d13-create-438 (Nektarrema), whose contraband is not drawn; Rhodostoon is the lowest thorp whose only export it is
    const owner = birth('d13-create-240', 'thorp');
    const page = projectShareVeil(toPublicSafe(withPublicProse(owner, composePublicProse(owner))), writeShareVeil({}, []));
    expect(exportsAsPrinted(owner), 'the owner prints it (non-vacuity)').toEqual(['Contraband goods (transit)']);
    expect(livesLine(owner), 'the owner\'s guide names it').toMatch(/Its leading export is contraband goods \(transit\)\.$/);
    expect(exportsAsPrinted(page), 'the page prints no export').toEqual([]);
    expectAbsentWithAnchor(livesLine(page), 'Its leading export is', 'The economy is', 'the players\' guide');
  }, 60000);

  test('THE EXPORT MARK reads the printed list alone: no town, no mark, whatever raw list is handed in', () => {
    const chain = { chainId: 'mark-probe', needKey: 'trade', needLabel: 'Trade', status: 'running', exportable: true, entrepot: false, resource: 'Coal', processingInstitutions: [], outputs: ['Coal'] };
    const text = leaves(SupplyChainFlow(/** @type {any} */ ({ chains: [chain], instNames: [], primaryExports: ['Coal'], tier: 'village' })));
    expectAbsentWithAnchor(text.join(' '), 'EXPORT', 'Coal', 'a bare chain\'s output');
  });

  // RE-AIMED (row 1522): the page's card marks no output as exported, and the print now has the card's form: no mark, and
  // the outputs the Exports print still stand on their chains' lines.
  test('THE EXPORT MARK with the town: no output is marked, and an exported one still prints on its chain', () => {
    let exported = 0;
    const failures = collectSeedFailures(/** @type {Array<[string, string]>} */ ([['pdfcure-thorp-47', 'thorp'], ['pdfcure-town-35', 'town'], ['pdfcure-city-3', 'city'], ['pdfcure-metropolis-77', 'metropolis']]), ([seed, size]) => {
      const town = birth(seed, size);
      const printed = new Set(exportsAsPrinted(town).map((x) => tradeMarkOf(x).label.trim().toLowerCase()));
      const text = leaves(SupplyChainFlow({ chains: town.economicState.activeChains, instNames: (town.institutions || []).map((/** @type {any} */ i) => i.name || ''), tier: town.tier, town }));
      expectAbsentWithAnchor(text.join(' '), 'EXPORT', 'Via: ', `${seed}: the flow marks no output`);
      exported += text.flatMap((x) => x.split(', ')).filter((x) => printed.has(x.toLowerCase())).length;
    });
    expectNoSeedFailures(failures, 'no output is marked');
    expect(exported, 'some output is on the Exports (non-vacuity)').toBeGreaterThan(0);
  }, 120000);
});
