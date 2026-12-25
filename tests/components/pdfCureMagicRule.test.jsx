/** @vitest-environment jsdom */
/**
 * pdfCureMagicRule.test.jsx — PDF-CURE MS-1, THE RULE (the owner: "Fix this release"; the fifteenth chair's rulings,
 * 2026-12-05; VETOABLE by the owner). Counts are AT BH-1 (the buy/hire seat's first reader); its last sha re-takes them.
 *
 * A MAGICAL GOOD IS NAMED FOR EXPORT OR AS A CHAIN'S OUTPUT ONLY WHERE THE TOWN OFFERS IT. The trade lists' one home
 * (`tradeListDisplay.js`: `exportsAsPrinted`, `chainOutputsShown`, so the card's `chainOutputsOnCard` beneath) withholds a
 * label the table of what a town offers names (`townOffers.js :: offerFamiliesOfLabel`) where the record HANDED IN offers
 * none of its families (`townOffersFamily`): one family, that family; a label of two (a class of trade), ANY of them
 * (ruled "ANY"). The owner's page hands the owner's record and the players' page the record it shows, so a good offered
 * only by a house the page hides is withheld there. Measured over 600 births at BH-1: 238 towns move (140 towns' exports,
 * 194 entries; 390 cards, 519 outputs; 101 price lists, each the same goods or fewer); the leading export's homes follow
 * the printed list by construction.
 *
 * RULING 4, A NAMED LIMIT: the rule never empties a list or a card that prints something; such a card prints as it did
 * (62 cards in 58 towns at BH-1, e.g. a herbalism card whose one output is "Potions and elixirs"); no export list.
 */
import { servicesShownOf } from '../../src/domain/display/townOffers.js';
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
import { SupplyChainFlow } from '../../src/pdf/sections/SupplyChainFlow.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { setFlagOverride } from '../../src/lib/flagRegistry.js';
import { exportsAsPrinted, chainOutputsShown, tradeListsAsPrinted, magicalGoodOfferedHere, localProductionAsPrinted } from '../../src/domain/display/tradeListDisplay.js';
import { chainOutputsOnCard } from '../../src/domain/display/economicsCrisisMarks.js';
import { deriveMarketPrices } from '../../src/domain/display/marketPrices.js';
import { composeSettlementQuickGuide } from '../../src/domain/summary/settlementQuickGuide.js';
import { deriveTopExport } from '../../src/domain/display/dossierViewModel.js';
import { Cover } from '../../src/pdf/sections/Cover.jsx';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { birthConfigWith } from '../helpers/bornUnderLawBefore.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

/** The settlements of the law before (2026-12-24): each was picked for a line that the new law tells of other settlements. */
const bornWith = birthConfigWith(['pdfcure-village-8']);

const TOGGLES = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {} };
/** @param {string} seed @param {string} size */
const birth = (seed, size) => generateSettlementPipeline(bornWith({ ...DEFAULT_CONFIG, settType: size, ...TOGGLES, _randomizePriorities: true }, seed), null, { seed, customContent: {} });
/** A birth at the criminal dial. @param {string} seed @param {string} size */
const crimBirth = (seed, size) => generateSettlementPipeline(bornWith({ ...DEFAULT_CONFIG, settType: size, ...TOGGLES, priorityCriminal: 90 }, seed), null, { seed, customContent: {} });
/** @param {any} node @param {string[]} acc @returns {string[]} */
const leaves = (node, acc = []) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node === 'string' || typeof node === 'number') { acc.push(String(node)); return acc; }
  if (Array.isArray(node)) { for (const n of node) leaves(n, acc); return acc; }
  if (typeof node.type === 'function') return leaves(node.type(node.props), acc);
  return leaves(node.props?.children, acc);
};
/** The chain by id. @param {any} t @param {string} id */
const chainOf = (t, id) => t.economicState.activeChains.find((/** @type {any} */ c) => c.chainId === id);
/** The Summary tab's copied text. @param {any} town */
function summaryCopy(town) {
  let copied = '';
  Object.defineProperty(navigator, 'clipboard', { value: { writeText: (/** @type {string} */ x) => { copied = x; return Promise.resolve(); } }, configurable: true });
  const { container } = render(<SummaryTab settlement={town} />);
  const button = [...container.querySelectorAll('button')].find((b) => /copy/i.test(b.textContent || ''));
  if (button) fireEvent.click(button);
  cleanup();
  return copied;
}

afterEach(() => { cleanup(); setFlagOverride('pdfVisualChains', null); });

describe('MS-1, the rule: a magical good is named only where the town offers it', () => {
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    window.matchMedia = window.matchMedia || (() => /** @type {any} */ ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  });

  test('ONE FAMILY, through every routed reader (Silbersteig offers no potions: "Potions and elixirs" leaves the list and the card)', () => {
    const t = birth('pdfcure-village-8', 'village');
    const potion = 'Potions and elixirs';
    expect(magicalGoodOfferedHere(potion, t), 'no row offers potions (non-vacuity)').toBe(false);
    expect(t.economicState.primaryExports, 'the record exports it (non-vacuity)').toContain(potion);
    // the Exports list, the Summary's copied line, the price list
    expectAbsentWithAnchor(exportsAsPrinted(t), potion, 'Medicinal herbs', 'the Exports');
    expectAbsentWithAnchor(summaryCopy(t), potion, 'Medicinal herbs', 'the Summary\'s copied text');
    const lists = tradeListsAsPrinted(t);
    const quotes = deriveMarketPrices({ economicState: t.economicState, worldState: null, settlementId: 'x', exportsShown: lists.exports, importsShown: lists.imports }).exports.map((q) => q.label);
    // RE-AIMED 2026-12-13 (ENGINE STEP 14, (a4); N-57 point 5): the price list reads its entries keyed, so the anchor
    // entry "Wild honey" prices as its good, Honey; the anchor is that row, by its new name.
    expectAbsentWithAnchor(quotes, 'Alchemical goods', 'Honey', 'the price list (the potion\'s catalogue good)');
    // the chain card, the PDF's chain flow (the default) and its fallback table
    const herbalism = chainOf(t, 'herbalism');
    expect(chainOutputsShown(herbalism, t, { magicRule: false }), 'the chain makes it (non-vacuity)').toContain(potion);
    expectAbsentWithAnchor(chainOutputsOnCard(herbalism, t), potion, 'Herbal remedies', 'the card');
    const flow = leaves(SupplyChainFlow({ chains: t.economicState.activeChains, instNames: (t.institutions || []).map((/** @type {any} */ i) => i.name || ''), tier: t.tier, town: t }));
    expectAbsentWithAnchor(flow.flatMap((x) => x.split(', ')), potion, 'Herbal remedies', 'the PDF chain flow');
    setFlagOverride('pdfVisualChains', false);
    const cells = leaves(EconomicsTrade({ settlement: t, narrativeMode: false, vm: buildViewModel({ settlement: t }), stateProse: null }))
      .filter((x) => /^(OUT|NORMALLY YIELDS) /.test(x)).join(' | ');
    expectAbsentWithAnchor(cells, potion, 'Herbal remedies', 'the PDF fallback table\'s output cells');
  }, 120000);

  test('LOCAL (the chair\'s word): "made here" names a magical good only where it is offered (Silbersteig loses it; Chrissopolis keeps it)', () => {
    const silbersteig = birth('pdfcure-village-8', 'village');
    expect(localProductionAsPrinted(silbersteig, { magicRule: false }), 'the list holds it without the rule (non-vacuity)').toContain('Potions and elixirs');
    expectAbsentWithAnchor(localProductionAsPrinted(silbersteig), 'Potions and elixirs', 'Herbal remedies', 'Silbersteig\'s LOCAL PRODUCTION');
    setFlagOverride('pdfVisualChains', false);
    const pdf = leaves(EconomicsTrade({ settlement: silbersteig, narrativeMode: false, vm: buildViewModel({ settlement: silbersteig }), stateProse: null }));
    const local = pdf.slice(pdf.indexOf('Produced locally'));
    expect(local.length, 'the PDF prints the list (non-vacuity)').toBeGreaterThan(1);
    expectAbsentWithAnchor(local, 'Potions and elixirs', 'Herbal remedies', 'the PDF\'s LOCAL PRODUCTION');
    const chrissopolis = birth('pdfcure-town-25', 'town');
    expect(magicalGoodOfferedHere('Potions and elixirs', chrissopolis), 'it offers potions').toBe(true);
    expect(localProductionAsPrinted(chrissopolis)).toContain('Potions and elixirs');
  }, 120000);

  test('THE AUDIENCE: the owner\'s page reads the owner\'s offers; any other reads the players\' (a silent Bardic college)', () => {
    // a college that prints no row of its own bears "Illusion shows" for the owner alone (BH's players' guard)
    const silent = { name: 'Testford', tier: 'city', config: {}, institutions: [{ name: 'Bardic college' }], availableServices: {} };
    expect(magicalGoodOfferedHere('Magical entertainment', silent, { audience: 'owner' })).toBe(true);
    expect(magicalGoodOfferedHere('Magical entertainment', silent, { audience: 'player' })).toBe(false);
    expect(magicalGoodOfferedHere('Magical entertainment', silent), 'the default is the players\'').toBe(false);
    expect(magicalGoodOfferedHere('Magical entertainment', silent, /** @type {any} */ ({ audience: 'anything else' })), 'never the owner\'s by mistake').toBe(false);
  });

  test('TWO FAMILIES, ANY: [potions, not reagents] and [not potions, reagents] keep the class; [neither] loses it', () => {
    const cases = /** @type {Array<[string, string, string, boolean]>} */ ([
      ['pdfcure-town-12', 'town', 'Alchemical trade (potions, reagents)', true],
      ['pdfcure-city-9', 'city', 'Alchemical trade (potions, reagents)', true],
      ['pdfcure-town-45', 'town', 'Arcane services (identification, enchanting)', false],
    ]);
    const failures = collectSeedFailures(cases, ([seed, size, label, kept]) => {
      const t = birth(seed, size);
      const printed = exportsAsPrinted(t);
      expect(printed.includes(label), `${seed}: ${label}`).toBe(kept);
      expect(magicalGoodOfferedHere(label, t), seed).toBe(kept);
      if (!kept) expect(t.economicState.primaryExports, `${seed}: the record exports it (non-vacuity)`).toContain(label);
    });
    expectNoSeedFailures(failures, 'a class of trade stands where any part of it is offered');
  }, 120000);

  // RE-KEYED 2026-12-23 (RUN 23, the forge's figures set for the opening, 3d53e4737e to d4c98b156a): pdfcure-town-7's alchemy card is empty before the rule reads it; town-53 is the lowest pdfcure-town whose
  // alchemy card the rule would empty (was pdfcure-town-7, Collecastra)
  // RE-KEYED (the economics-true order, E2 and E3, which take ruling 4's place): the rule may empty a line. A card then names what its own
  // institutions sell, as Services names it, or nothing; an export list the rule empties prints nothing.
  test('A CARD THE RULE EMPTIES names what its own institutions sell, never the good nobody sells (Qingyuan, Caputium, Weiba)', () => {
    const cases = /** @type {Array<[string, string, string]>} */ ([['pdfcure-village-48', 'village', 'herbalism'], ['pdfcure-town-53', 'town', 'alchemy'], ['pdfcure-town-72', 'town', 'magical_goods']]);
    const failures = collectSeedFailures(cases, ([seed, size, id]) => {
      const t = birth(seed, size);
      const withheld = chainOutputsShown(chainOf(t, id), t, { magicRule: false }).filter((x) => !magicalGoodOfferedHere(x, t));
      expect(withheld.length, `${seed} ${id}: the record names a good nobody sells (non-vacuity)`).toBeGreaterThan(0);
      const card = chainOutputsOnCard(chainOf(t, id), t);
      expect(card.length, `${seed} ${id}: the card prints`).toBeGreaterThan(0);
      expect(card.filter((x) => withheld.includes(x)), `${seed} ${id}: none of them is named`).toEqual([]);
    });
    expectNoSeedFailures(failures, 'the card names what is sold');
    for (const [seed, size, id] of /** @type {Array<[string, string, string]>} */ ([['pdfcure-town-53', 'town', 'alchemy'], ['pdfcure-town-72', 'town', 'magical_goods']])) {
      const t = birth(seed, size);
      expect(chainOutputsShown(chainOf(t, id), t), `${seed} ${id}: the list beneath the card`).toEqual([]);
      const rows = Object.values(servicesShownOf(t)).flat().map((/** @type {{ name?: unknown }} */ r) => String(r.name));
      expect(chainOutputsOnCard(chainOf(t, id), t).filter((x) => !rows.includes(x)), `${seed} ${id}: each is a row of Services`).toEqual([]);
    }
    const t0 = birth('pdfcure-village-8', 'village');
    const onlyPotions = { ...t0, economicState: { ...t0.economicState, primaryExports: ['Potions and elixirs'] } };
    expect(exportsAsPrinted(onlyPotions), 'an export list the rule empties prints nothing').toEqual([]);
  }, 120000);

  test('THE PLAYERS\' PAGE: a good offered only by a house the page hides is withheld there (Caerby, built)', () => {
    const t0 = crimBirth('rc-d13-10', 'city');
    const shown = new Set((projectShareVeil(toPublicSafe(t0), writeShareVeil({}, [])).institutions || []).map((/** @type {any} */ x) => x?.name));
    const hidden = (t0.institutions || []).map((/** @type {any} */ x) => x?.name).find((n) => !shown.has(n));
    expect(hidden, 'a house the resting veil hides (non-vacuity)').toBeTruthy();
    // the hidden house brews potions: the owner's record offers them, the page it serves does not
    const t = { ...t0, availableServices: { ...(t0.availableServices || {}), Alchemy: [...((t0.availableServices || {}).Alchemy || []), { name: 'Potion brewing', institution: hidden, desc: '' }] } };
    const page = projectShareVeil(toPublicSafe(t), writeShareVeil({}, []));
    expect(chainOutputsOnCard(chainOf(t, 'herbalism'), t), 'the owner\'s card names it').toContain('Potions and elixirs');
    expectAbsentWithAnchor(chainOutputsOnCard(chainOf(page, 'herbalism'), page), 'Potions and elixirs', 'Herbal remedies', 'the players\' card');
  }, 120000);

  test('THE LEADING EXPORT follows the printed list: an unoffered magical first export leaves every home (Silbersteig, built)', () => {
    const t0 = birth('pdfcure-village-8', 'village');
    const t = { ...t0, economicState: { ...t0.economicState, primaryExports: ['Potions and elixirs', ...t0.economicState.primaryExports.filter((/** @type {string} */ x) => x !== 'Potions and elixirs')] } };
    const first = exportsAsPrinted(t)[0];
    expect(first).toBe('Medicinal herbs');
    const vm = /** @type {any} */ (buildViewModel({ settlement: t }));
    const guide = /** @type {any} */ (composeSettlementQuickGuide(t)).definingTruths.find((/** @type {any} */ f) => f.id === 'material_life')?.text;
    expect(guide).toMatch(/Its leading export is medicinal herbs\.$/);
    expect(deriveTopExport(t).label).toBe(first);
    expect(vm.summary.situation.economy.topExport).toBe(first);
    expect(leaves(Cover({ settlement: t, narrativeMode: false, vm })).filter((x) => /^Top export: /.test(x))).toEqual([`Top export: ${first}`]);
  }, 120000);
});
