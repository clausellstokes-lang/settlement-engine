/** @vitest-environment jsdom */
/**
 * pdfCureChainVenture.test.jsx — PDF-CURE AR-14b (the fifteenth chair's ruling, 2026-12-04; ACCEPT A STOP-16): A CHAIN DOES
 * NOT RUN THROUGH AN ABANDONED HOUSE. A chain lists every roster house its patterns match (`computeActiveChains`), whatever
 * that house's own input; so a failed venture the page marks "Abandoned: a failed venture." stood as a working link: Novoichi's
 * "Stone & Construction" (EXPORT, "Quarried stone, Building materials") ran through its Brickmaker alone, Ögedeikhurel's
 * (pdfcure-village-21) "Brewing & Malting" (Running, EXPORT) through its Cooper alone, Inverworth's (pdfcure-city-16)
 * "Salt & Preservation" (Entrepôt, EXPORT, "Preserved foods") through its Salt works alone.
 *
 * The cure is the chain card's one reading (`chainHouses.js :: chainHousesOf`, `chainStateShown.js :: chainAsShown`), read by
 * the owner's Economics tab, the PDF's Services and SupplyChainFlow chapters and the Foundry journal: an ABANDONED venture
 * house leaves a chain's houses; a chain left with no house prints that house with the venture's mark, in the page's words
 * (`supplyStory.js :: ventureMarkText`), and no state, no outputs, no export. A FAILING venture is untouched.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import { SupplyChainFlow } from '../../src/pdf/sections/SupplyChainFlow.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { chainHousesOf } from '../../src/domain/display/chainHouses.js';
import { chainAsShown } from '../../src/domain/display/chainStateShown.js';
import { chainCardOnPage } from '../../src/pdf/lib/crisisMarksOnPage.js';
import { chainOutputsOnCard } from '../../src/domain/display/economicsCrisisMarks.js';
import { chainPrintName } from '../../src/domain/display/chainPrintName.js';
import { ventureHouseOf } from '../../src/domain/facts/houseInputAtHand.js';
import { ventureMarkText } from '../../src/domain/facts/supplyStory.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
/** @param {string} seed @param {string} size */
const birth = (seed, size) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: size, ...RIDERS }), null, { seed, customContent: {} });

/** @param {any} node @param {string[]} acc @returns {string[]} */
const leaves = (node, acc = []) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node === 'string' || typeof node === 'number') { acc.push(String(node)); return acc; }
  if (Array.isArray(node)) { for (const n of node) leaves(n, acc); return acc; }
  if (typeof node.type === 'function') return leaves(node.type(node.props), acc);
  return leaves(node.props?.children, acc);
};
/** The text of each rendered element of a named component, by its props. @param {any} node @param {string} name */
function rendered(node, name, out = []) {
  if (node == null || typeof node !== 'object') return out;
  if (Array.isArray(node)) { for (const n of node) rendered(n, name, out); return out; }
  if (typeof node.type === 'function' && node.type.name === name) { out.push({ props: node.props, text: leaves(node).join('\n') }); return out; }
  if (typeof node.type === 'function') return rendered(node.type(node.props), name, out);
  return rendered(node.props?.children, name, out);
}

const instNamesOf = (town) => (town.institutions || []).map((x) => x?.name);
/** The chains of a town through its venture house, as the record holds them. @param {any} town */
function throughVenture(town) {
  const v = ventureHouseOf(town);
  const names = instNamesOf(town);
  return (town.economicState?.activeChains || []).filter((c) => {
    const all = chainHousesOf(c.processingInstitutions, names, null).map((h) => h.name);
    return v && all.some((h) => h === v.name || h.startsWith(`${v.name}`));
  });
}
const ABANDONED = ventureMarkText(/** @type {any} */ ({ venture: 'abandoned' }));

const ONLY = [
  // [town, seed, size, the venture house, the chain it alone ran]
  ['Novoichi (ACCEPT A w1-town-1)', 'mx99sgwy000dw6uq0d5pm5gk', 'town', 'Brickmaker', 'Stone & Construction'],
  // RE-KEYED 2026-12-23 (RUN 23, the forge's figures set for the opening, 3d53e4737e to d4c98b156a): was pdfcure-village-21 (Ögedeikhurel, a Cooper), which holds no failed venture now;
  // the first pdfcure-village of 0..1499 whose abandoned house ran a chain alone (none in the first 400 of any other size of the family)
  ['Pazhathal (pdfcure-village-895)', 'pdfcure-village-895', 'village', 'Brickmaker', 'Stone & Construction'],
  // 2026-12-22: was pdfcure-city-16, which holds no failed venture now; the first town of 1,496 whose failed house ran a chain alone
  ['Hadītha al-Tall (pdfcure-town-1495)', 'pdfcure-town-1495', 'town', 'Cooper', 'Brewing & Malting'],
];

describe('AR-14b: a chain run only through an abandoned house', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('the three towns: each card names the house with its mark, and no state, no outputs, no export', () => {
    const failures = collectSeedFailures(ONLY, ([, seed, size, house, chainName]) => {
    const town = birth(seed, size);
    const v = ventureHouseOf(town);
    expect([v?.name, v?.venture]).toEqual([house, 'abandoned']);
    const chain = throughVenture(town).find((c) => chainPrintName(c, town).label === chainName);
    expect(chain).toBeTruthy();
    const shown = chainAsShown(chain, town);
    // the one reading
    expect(chainHousesOf(chain.processingInstitutions, instNamesOf(town), { chain: shown, town }).map((h) => h.name)).toEqual([`${house} (${ABANDONED})`]);
    expect(chainCardOnPage(chain, town).word).toBe('');
    expect(chainOutputsOnCard(chainCardOnPage(chain, town).chain, town)).toEqual([]);
    expect(shown.exportable).toBe(false);
    // the PDF's entry of that chain (SupplyChainFlow; the Services chapter prints none since row 1530): the mark where the
    // houses print, no state beside its name, none of its outputs
    const vm = buildViewModel({ settlement: town, dmView: true });
    const row = rendered(SupplyChainFlow({ chains: town.economicState.activeChains, instNames: instNamesOf(town), tier: town.tier, town }), 'ChainRow')
      .find((c) => chainPrintName(c.props.chain, town).label === chainName);
    expect(row?.text).toContain(`Via: \n${house} (${ABANDONED})`);
    expectAbsentWithAnchor(row?.text, ' · ', 'Via: ', `${chainName}: a state beside the silenced chain's name`);
    expectAbsentWithAnchor(row?.text, 'Outputs: ', 'Via: ', `${chainName}: the silenced chain's outputs`);
    expectAbsentWithAnchor(row?.text, 'EXPORT', 'Via: ', `${chainName}: the silenced chain's export`);
    // the Foundry journal: no running state written for it (anchored: the journal's economics page prints the town's
    // Exports line from the same page builder its supply-chain rows come from)
    const journal = buildJournalPages(vm, { settlement: town }).map((p) => p.markdown).join('\n').toLowerCase();
    for (const word of ['running', 'operational', 'entrepôt', 'entrepot']) {
      expectAbsentWithAnchor(journal, `- **${chainName.toLowerCase()}** *(${word})*`, '- **exports:** ', `${chainName}: the journal's chain row`);
    }
    });
    expectNoSeedFailures(failures, 'each card through an abandoned house names it with its mark, and no state, no outputs, no export');
  }, 120000);

  // RE-KEYED 2026-12-23 (RUN 23, the forge's figures set for the opening, 3d53e4737e to d4c98b156a): was pdfcure-village-21's "Livestock & Dairy"; pdfcure-village-1488 is the first of
  // 0..1499 whose abandoned house leaves a chain other houses still work (none in the first 400 of any other size of the family)
  test('Nanguan (pdfcure-village-1488): the abandoned Cooper leaves "Brewing & Malting"; its other houses and its state stand', () => {
    const town = birth('pdfcure-village-1488', 'village');
    expect([ventureHouseOf(town)?.name, ventureHouseOf(town)?.venture]).toEqual(['Cooper', 'abandoned']);
    const chain = throughVenture(town).find((c) => chainPrintName(c, town).label === 'Brewing & Malting');
    expect(chain).toBeTruthy();
    const shown = chainAsShown(chain, town);
    const houses = chainHousesOf(chain.processingInstitutions, instNamesOf(town), { chain: shown, town }).map((h) => h.name);
    expect(houses.length).toBeGreaterThan(0);
    expect(houses.some((h) => /Cooper/.test(h))).toBe(false);
    expect(shown.exportable).toBe(chain.exportable);
  });

  // RE-KEYED 2026-12-23 (RUN 23, the forge's figures set for the opening, 3d53e4737e to d4c98b156a): was pdfcure-town-40's Cooper; no pdfcure-town of 0..1499 holds a failing house in a
  // running chain under its own name now, and pdfcure-village-312 is the lowest pdfcure-village that does
  test('a FAILING venture is untouched (pdfcure-village-312: the Peat cutter stays in "Fuel & Heating", running)', () => {
    const town = birth('pdfcure-village-312', 'village');
    expect([ventureHouseOf(town)?.name, ventureHouseOf(town)?.venture]).toEqual(['Peat cutter', 'failing']);
    const chain = throughVenture(town).find((c) => chainPrintName(c, town).label === 'Fuel & Heating');
    expect(chain).toBeTruthy();
    const shown = chainAsShown(chain, town);
    expect(chainHousesOf(chain.processingInstitutions, instNamesOf(town), { chain: shown, town }).map((h) => h.name)).toContain('Peat cutter');
    expect(chainCardOnPage(chain, town).word).toBe('Running');
  });
});
