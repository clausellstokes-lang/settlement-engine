/** @vitest-environment jsdom */
/**
 * pdfCureRoutes3.test.jsx — PDF-CURE MS-1 ROUTES 3 (the fifteenth chair's ruling, 2026-12-05, on the security reader's word;
 * VETOABLE by the owner).
 *
 * EACH TWIN OF A CARD READS THE CARD'S READER, AND THE IMPORT SIDE READS THE PRINTED LIST.
 *   - The PDF's fallback chain table (`pdfVisualChains` off) printed its OUT cell by `chainOutputsShown`; the card prints by
 *     `chainOutputsOnCard` (economicsCrisisMarks.js, ruling CY1), which also leaves off, on a chain whose yield is refused, an
 *     output naming a service still on offer. Measured over 600 births: 95 towns moved, only those cells; after, every cell
 *     is its card's list (7,650 of 7,650). The row's yield word reads the same chain as its cell (0 moved).
 *   - The Economics tab's price list quoted the record's imports; it quotes the imports the page prints (`tradeListsAsPrinted
 *     (...).imports`: none where a siege cuts trade). 63 towns' import quotes moved, each a subset in order; the exports none.
 *   - The quick guide's "held by clan and caravan" stood on the record's trade lists; it stands on the printed ones (1 moved).
 *   - "It survives by ..." (simulationSpine.js): on the OWNER's surface the record's own exports (allowed, by ruling: what the
 *     town lives by, not its export list). It also prints on a PLAYERS' surface, the public dossier's drawer (PipelineRail
 *     handed the served record): there it names the exports that page prints (85 of 600 moved).
 */
import { chainsOnPage } from '../../src/domain/display/chainsOnPage.js';
import { printedName } from '../../src/domain/display/printedNames.js';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import React from 'react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cleanup, render } from '@testing-library/react';
import PipelineRail from '../../src/components/PipelineRail.jsx';
import { EconomicsTrade } from '../../src/pdf/sections/EconomicsTrade.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { label } from '../../src/pdf/lib/format.js';
import { setFlagOverride } from '../../src/lib/flagRegistry.js';
import { chainOutputsOnCard } from '../../src/domain/display/economicsCrisisMarks.js';
import { goodNamePrinted } from '../../src/domain/display/goodNamesPrinted.js';
import { orderByName } from '../../src/design/organic/lookOrder.js';
import { chainPrintName } from '../../src/domain/display/chainPrintName.js';
import { tradeListsAsPrinted, exportsAsPrinted } from '../../src/domain/display/tradeListDisplay.js';
import { deriveMarketPrices } from '../../src/domain/display/marketPrices.js';
import { simulationSpineRows } from '../../src/domain/simulationSpine.js';
import { composeSettlementQuickGuide } from '../../src/domain/summary/settlementQuickGuide.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { birthConfigWith } from '../helpers/bornUnderLawBefore.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

/** The settlements of the law before (2026-12-24): each was picked for a line that the new law tells of other settlements. */
const bornWith = birthConfigWith(['pdfcure-village-1', 'pdfcure-thorp-59', 'pdfcure-thorp-82', 'pdfcure-thorp-16']);

const ROOT = join(__dirname, '..', '..');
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
/** The killswitch table's output cells, in order (a compact card prints "OUT a, b  ·  DEP c" as one leaf). @param {any} town */
const cellsOf = (town) => leaves(EconomicsTrade({ settlement: town, narrativeMode: false, vm: buildViewModel({ settlement: town }), stateProse: null }))
  .filter((x) => /^(OUT|NORMALLY YIELDS) /.test(x)).map((x) => x.replace(/^(OUT|NORMALLY YIELDS) /, '').split('  ·  ')[0]);
/** What each printed chain's card prints, in the table's order (a card with no output has no cell).
 * RE-AIMED 2026-12-22 (RUN 2, the owner's word of 02:25 UTC that day, lists A to Z; rows 164 to 173 of the lists, 6683048c09): the chains by their printed
 * names and each chain's goods by theirs. @param {any} town */
// RE-KEYED (the economics-true order, E5): the chains are the ones a page prints, and the printed dossier is the owner's
const cardsOf = (town) => orderByName(chainsOnPage(town).filter((/** @type {any} */ c) => chainPrintName(c, town).label), (/** @type {any} */ c) => printedName(chainPrintName(c, town).label)) // round 1 of 2026-12-25: a printed name may begin with another word than the stored one
  .map((/** @type {any} */ c) => orderByName(chainOutputsOnCard(c, town, { audience: 'owner' }).map((/** @type {any} */ o) => printedName(goodNamePrinted(label(o)))).filter(Boolean), (/** @type {string} */ o) => o).join(', ')).filter(Boolean); // re-aimed to the printed spelling, the chair's signing of 14:00 UTC on 2026-12-20
/** The rail's text. @param {any} [settlement] */
const railText = (settlement) => { const { container } = render(<PipelineRail settlement={settlement} />); const text = container.textContent || ''; cleanup(); return text; };

afterEach(() => { cleanup(); setFlagOverride('pdfVisualChains', null); });

describe('MS-1 ROUTES 3: each twin of a card reads the card\'s reader; the import side reads the printed list', () => {
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    window.matchMedia = window.matchMedia || (() => /** @type {any} */ ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  });

  test('the killswitch cell is its card (weavers and a fuller, and no dyer: the card leaves "Dyed cloth" off, and so does the cell)', () => {
    setFlagOverride('pdfVisualChains', false);
    // re-aimed 2026-12-26: Grünbrücke has a dyer and no weaver, so its card names the dyed cloth alone; here weavers and a fuller work, and no dyer
    const town = birth('pdfcure-town-4', 'town');
    const cells = cellsOf(town);
    expect(cells).toContain('Fine textiles, Guild-manufactured goods, Processed textiles'); // RE-AIMED 2026-12-22 (RUN 2, the same order): A to Z
    expect(cells).toContain('Finished clothing, Tailored garments');
    const textiles = town.economicState.activeChains.find((/** @type {any} */ c) => c.chainId === 'textiles');
    expect(textiles.outputs, 'the record holds it (non-vacuity)').toContain('Dyed cloth');
    expectAbsentWithAnchor(cells.join(' | '), 'Dyed cloth', 'Processed textiles', 'the cells');
  }, 60000);

  test('OVER A CORPUS: every killswitch cell is its card, in order (a card with no output keeps its row with no cell)', () => {
    setFlagOverride('pdfVisualChains', false);
    const towns = /** @type {Array<[string, string]>} */ ([['pdfcure-village-34', 'village'], ['pdfcure-town-4', 'town'], ['pdfcure-town-10', 'town'], ['pdfcure-town-57', 'town'], ['pdfcure-city-3', 'city'], ['pdfcure-metropolis-5', 'metropolis']]);
    let n = 0;
    const failures = collectSeedFailures(towns, ([seed, size]) => {
      const town = birth(seed, size);
      const cells = cellsOf(town);
      n += cells.length;
      expect(cells, seed).toEqual(cardsOf(town));
    });
    expectNoSeedFailures(failures, 'cell == card');
    expect(n).toBeGreaterThan(50);
  }, 240000);

  test('the price list quotes the imports the page prints (Aberbury: no "Route maps and intelligence"; Umaagam, besieged: none)', () => {
    const quotes = (/** @type {any} */ town, /** @type {boolean} */ printed) => {
      const lists = tradeListsAsPrinted(town);
      return deriveMarketPrices({ economicState: town.economicState, worldState: null, settlementId: town.id || 'x', exportsShown: lists.exports, ...(printed ? { importsShown: lists.imports } : {}) }).imports.map((q) => q.label);
    };
    const aberbury = birth('pdfcure-village-1', 'village');
    // RE-AIMED 2026-12-13 (ENGINE STEP 14, (a4); N-57 point 5): the price list reads its entries keyed: "Route maps and
    // intelligence" prices as Maps, "Incense and votive candles" as Incense and Candles; the printed list is still the
    // record's less its maps row.
    expect(quotes(aberbury, false), 'the record\'s list (non-vacuity)').toEqual(['Maps', 'Incense', 'Candles', 'Gold and silver torcs', 'Timber', 'Fish']);
    expect(quotes(aberbury, true)).toEqual(['Incense', 'Candles', 'Gold and silver torcs', 'Timber', 'Fish']);
    const umaagam = birth('pdfcure-thorp-59', 'thorp');
    expect(tradeListsAsPrinted(umaagam).tradeStopped, 'a siege cuts its trade (non-vacuity)').toBe(true);
    expect(quotes(umaagam, false)).toEqual(['Grain', 'Salt', 'Iron']);
    expect(quotes(umaagam, true)).toEqual([]);
  }, 60000);

  test('the quick guide\'s "caravan" stands on the printed trade (Buyancaravansarai prints none: "held by clan.")', () => {
    const town = birth('pdfcure-thorp-82', 'thorp');
    const guide = JSON.stringify(composeSettlementQuickGuide(town));
    expect(town.economicState.primaryExports, 'the record trades (non-vacuity)').toContain('Transit trade');
    expect(guide).toContain('half settled and half on the move, held by clan.');
    expectAbsentWithAnchor(guide, 'held by clan and caravan', 'half settled and half on the move', 'the guide');
  }, 60000);

  test('"It survives by": the players\' rail names the exports its page prints; the owner\'s reading stays the record\'s (Maghworth)', () => {
    const owner = birth('pdfcure-thorp-16', 'thorp');
    const served = projectShareVeil(toPublicSafe(owner), writeShareVeil({}, []));
    expect(exportsAsPrinted(served)).toEqual(['Grain surplus']);
    const rail = railText(served);
    expect(rail).toContain('It survives bygrain surplus.');
    expectAbsentWithAnchor(rail, 'transit trade', 'grain surplus', 'the players\' rail');
    // the owner's surface (no settlement handed in; the store's record): allowed by ruling, the record's own list
    expect(simulationSpineRows(owner).find(([frame]) => frame === 'It survives by')?.[1]).toBe('grain surplus and transit trade.');
  }, 60000);

  test('the players\' surface is the one that hands the rail a record: the public band hands the served record, no owner mount hands one', () => {
    const src = (/** @type {string} */ f) => readFileSync(join(ROOT, f), 'utf8');
    // RE-AIMED BY POP-UPS 3 (the chair's M-ACT (2)): "How it was made" leaves the shared pages; the public dossier mounts no band.
    expect(src('src/components/OutputContainer.jsx')).toMatch(/OutputContainer/);
    expect(src('src/components/OutputContainer.jsx')).not.toMatch(/<PublicSimulationBand\b/); // anchored: the same source is read and found to name its own component on the line above
    expect(src('src/components/dossier/PublicSimulationBand.jsx')).toMatch(/<SimulationDrawer settlement=\{settlement\} \/>/);
    expect(src('src/components/dossier/SimulationDrawer.jsx')).toMatch(/<PipelineRail compact=\{false\} settlement=\{settlement\} \/>/);
    expect(src('src/components/dossier/DossierActionBand.jsx')).toMatch(/<SimulationDrawer \/>/);
    // RE-AIMED BY POP-UPS 2 (the chair's M-ACT (2)): "How it was made" leaves a made town's Actions; the draft mounts no drawer.
    expect(src('src/components/organic/DraftActions.jsx')).toMatch(/DraftActions/);
    expect(src('src/components/organic/DraftActions.jsx')).not.toMatch(/<SimulationDrawer\b/); // anchored: the same source is read and found to name its own component on the line above
    expect(src('src/components/PipelineRail.jsx')).toMatch(/const exportsShown = settlementProp \? exportsAsPrinted\(settlementProp\) : null;/);
    // RE-AIMED 2026-12-25: `chainYieldRefused(printedChains[i])` -> the label's one reader, asked of the chain as the page draws it, by c8e0549f97 (`supplyShown.js :: yieldLabelOf`)
    expect(src('src/pdf/sections/EconomicsTrade.jsx')).toMatch(/yieldLabelOf\(chainLineShown\(settlement, printedChains\[i\]\)\) === NORMALLY_YIELDS/);
    expect(src('src/domain/display/supplyShown.js')).toMatch(/export const yieldLabelOf = [^;]*chainYieldRefused\(line\.chain\)/);
  });
});
