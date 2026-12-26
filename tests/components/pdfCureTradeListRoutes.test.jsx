/** @vitest-environment jsdom */
/**
 * pdfCureTradeListRoutes.test.jsx — PDF-CURE MS-1 ROUTES (the fifteenth chair's ruling (A), 2026-12-05; VETOABLE by the owner).
 *
 * THREE READERS THAT ESCAPED THE PRINTED LISTS NOW READ THEM. The trade lists' withholdings are standing rulings (transit trade
 * off the exports; an output no house bears out; a scarce harvest's crop; a short maker), held at one home
 * (`tradeListDisplay.js`: `exportsAsPrinted`, `chainOutputsShown`). Three readers read the raw record past them:
 *   - the Summary tab's copied "Exports:" line (334 of 600 births moved: "Medicinal herbs, Wild honey, Transit trade, Coal"
 *     -> "Medicinal herbs, Wild honey, Coal");
 *   - the Economics tab's market prices (routed at the call site; 0 printed bytes moved over the 600);
 *   - the PDF chain table's OUT cells on the killswitch path (`pdfVisualChains` off; 540 of 600 moved; at the defaults the
 *     PDF prints SupplyChainFlow, which already read the card's outputs: 0 moved).
 * Each route prints only what its reader printed before, less what the list withholds (a subset, in order). A chain whose
 * card prints no output keeps its row with no OUT cell.
 */
import { chainsOnPage } from '../../src/domain/display/chainsOnPage.js';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import React from 'react';
import { cleanup, fireEvent, render } from '@testing-library/react';
import SummaryTab from '../../src/components/new/SummaryTab.jsx';
import { EconomicsTrade } from '../../src/pdf/sections/EconomicsTrade.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { setFlagOverride } from '../../src/lib/flagRegistry.js';
import { exportsAsPrinted, chainOutputsShown, tradeMarkOf } from '../../src/domain/display/tradeListDisplay.js';
import { chainOutputsOnCard } from '../../src/domain/display/economicsCrisisMarks.js';
import { goodNamePrinted } from '../../src/domain/display/goodNamesPrinted.js';
import { printedName } from '../../src/domain/display/printedNames.js';
import { label } from '../../src/pdf/lib/format.js';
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
const bornWith = birthConfigWith(['d13-create-240']);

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
/** The item a printed entry names, without its mark. @param {string} x */
const item = (x) => tradeMarkOf(x).label;
/** `after` is `before` less some entries, in order. @param {string[]} before @param {string[]} after */
const isOrderedSubset = (before, after) => { const it = before[Symbol.iterator](); return after.every((x) => { for (const y of it) if (y === x) return true; return false; }); };

/** The Summary tab's copied text. @param {any} town */
function summaryCopy(town) {
  let copied = '';
  Object.defineProperty(navigator, 'clipboard', { value: { writeText: (/** @type {string} */ t) => { copied = t; return Promise.resolve(); } }, configurable: true });
  const { container } = render(<SummaryTab settlement={town} />);
  const button = [...container.querySelectorAll('button')].find((b) => /copy/i.test(b.textContent || ''));
  if (button) fireEvent.click(button);
  cleanup();
  return copied;
}
/** The "Exports:" line's entries. @param {string} text */
const exportsLineOf = (text) => (/Exports: (.*?)\.(?: Food deficit|\n|$)/.exec(text)?.[1] ?? '').split(', ').filter((x) => x && x !== 'none');

afterEach(() => { cleanup(); setFlagOverride('pdfVisualChains', null); });

describe('MS-1 ROUTES: the readers that escaped the printed lists read them', () => {
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    window.matchMedia = window.matchMedia || (() => /** @type {any} */ ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  });

  test('the Summary\'s "Exports:" line is the list the page prints (pdfcure-thorp-7, -20; transit trade withheld)', () => {
    const failures = collectSeedFailures(/** @type {Array<[string, string]>} */ ([['pdfcure-thorp-7', 'thorp'], ['pdfcure-thorp-20', 'thorp']]), ([seed, size]) => {
      const town = birth(seed, size);
      const line = exportsLineOf(summaryCopy(town));
      expect(line, seed).toEqual(exportsAsPrinted(town));
      expectAbsentWithAnchor(line, 'Transit trade', line[0], `${seed}: the Summary's exports`);
      expect(town.economicState.primaryExports, `${seed}: the record holds it (non-vacuity)`).toContain('Transit trade');
    });
    expectNoSeedFailures(failures, 'the Summary prints the printed list');
  }, 60000);

  test('SUBSET: over a corpus, the Summary line is the record\'s list less what the page withholds, in order', () => {
    const towns = /** @type {Array<[string, string]>} */ (['thorp', 'hamlet', 'village', 'town'].flatMap((size) => [0, 7, 16, 21].map((i) => [`pdfcure-${size}-${i}`, size])));
    const failures = collectSeedFailures(towns, ([seed, size]) => {
      const town = birth(seed, size);
      const printed = exportsAsPrinted(town);
      expect(/Exports: (.*?)\.(?: Food deficit|\n|$)/.exec(summaryCopy(town))?.[1], seed).toBe(printed.join(', ') || 'none');
      // RE-KEYED (the economics-true order, E7): the place's own goods stand in the record's order, and what passes through after them; every one is the record's
      const own = printed.filter((x) => !/\(transit\)/.test(x)), held = town.economicState.primaryExports.map((/** @type {string} */ x) => item(x));
      expect(isOrderedSubset(held, own.map(item)), seed).toBe(true);
      expect(printed.map(item).filter((x) => !held.includes(x)), seed).toEqual([]);
      expect(printed.slice(own.length).every((x) => /\(transit\)/.test(x)), `${seed}: what passes stands last`).toBe(true);
    });
    expectNoSeedFailures(failures, 'the route adds nothing');
  }, 120000);

  test('the killswitch PDF rows print the card\'s outputs; a chain whose card prints none keeps its row with no OUT cell (pdfcure-thorp-2)', () => {
    setFlagOverride('pdfVisualChains', false);
    const town = birth('pdfcure-thorp-2', 'thorp');
    const text = leaves(EconomicsTrade({ settlement: town, narrativeMode: false, vm: buildViewModel({ settlement: town }), stateProse: null }));
    // RE-AIMED 2026-12-22 (RUN 2, rows 164 to 173 of the lists, 6683048c09, and the chains' one capital): the rows stand A to Z, so the row of the grain
    // is the last and the page's foot follows it; the row of the faith, first, prints none either, and the next row follows it directly
    const grain = text.indexOf('Grain and bread');
    expect(grain, 'the chain\'s row prints (non-vacuity)').toBeGreaterThan(-1);
    expect(text[grain + 1]).toBe(' · Running'); // 2026-12-26: a chain's state stands in the line of its name, after a middle dot
    expectAbsentWithAnchor(text, 'OUT Baked goods', 'Grain and bread', 'the row reads whole, with no OUT cell');
    expect(text[grain + 2], 'the foot follows directly').toBe('SettlementForge');
    const faith = text.indexOf('Faith and worship');
    expect(text.slice(faith, faith + 3), 'the next row follows directly').toEqual(['Faith and worship', ' · Running', 'Foraging and smallholding']);
    const chain = town.economicState.activeChains.find((/** @type {any} */ c) => c.chainId === 'grain');
    expect(chain.outputs, 'the record holds the output (non-vacuity)').toContain('Baked goods');
    expect(chainOutputsShown(chain, town)).toEqual([]);
  }, 60000);

  test('SUBSET: every killswitch OUT cell is its chain\'s outputs less what the card withholds, in order', () => {
    setFlagOverride('pdfVisualChains', false);
    const failures = collectSeedFailures(/** @type {Array<[string, string]>} */ ([['pdfcure-thorp-16', 'thorp'], ['pdfcure-town-5', 'town'], ['pdfcure-city-3', 'city']]), ([seed, size]) => {
      const town = birth(seed, size);
      // RE-KEYED (the economics-true order, E3, E7): the chains are the ones the page prints, a passing ware's by the wares' names; the cards are the owner's
      const owners = /** @type {const} */ ({ audience: 'owner' });
      for (const chain of chainsOnPage(town)) expect(isOrderedSubset(chain.outputs, chainOutputsShown(chain, town, owners)), `${seed} ${chain.chainId}`).toBe(true);
      const text = leaves(EconomicsTrade({ settlement: town, narrativeMode: false, vm: buildViewModel({ settlement: town }), stateProse: null }));
      // a compact card prints its meta as one leaf ("OUT a, b  ·  DEP c"): the OUT cell is the part before the next meta
      const printed = text.filter((x) => /^(OUT|NORMALLY YIELDS) /.test(x)).flatMap((x) => x.replace(/^(OUT|NORMALLY YIELDS) /, '').split('  ·  ')[0].split(', '));
      const shown = new Set(chainsOnPage(town).flatMap((/** @type {any} */ c) => chainOutputsOnCard(c, town, owners).map((/** @type {any} */ o) => printedName(goodNamePrinted(label(o)))))); // RE-AIMED 2026-12-22 (RUN 2, row 1518): each good by its printed name
      expect(printed.filter((x) => !shown.has(x)).map((x) => `${x} | ${[...shown].join(' / ')}`).slice(0, 3), `${seed}: an OUT cell names an output no card prints`).toEqual([]);
    });
    expectNoSeedFailures(failures, 'the OUT cells print the cards\' outputs');
  }, 120000);

  test('the players\' page: the Summary reads the served record, so it prints nothing the page hides (Rhodostoon\'s contraband transit)', () => {
    const owner = generateSettlementPipeline(bornWith({ ...DEFAULT_CONFIG, ...RIDERS, settType: 'thorp' }, 'd13-create-240'), null, { seed: 'd13-create-240', customContent: {} });
    const page = projectShareVeil(toPublicSafe(withPublicProse(owner, composePublicProse(owner))), writeShareVeil({}, []));
    expect(exportsAsPrinted(owner), 'the owner prints it (non-vacuity)').toEqual(['Contraband goods (transit)']);
    expect(exportsLineOf(summaryCopy(page))).toEqual([]);
    expect(summaryCopy(page)).toContain('Exports: none.');
  }, 60000);
});
