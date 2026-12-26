/**
 * economicsView.js: THE ECONOMICS TAB'S VIEW (F2, 2026-12-05; beside its tab since the switch of 2026-12-14). What the
 * Economics tab (EconomicsTab.jsx) prints, read through the same exported helpers the old tab called. It computes
 * nothing new: every value is a record field, an exported helper's answer, or one of the old tab's own inline
 * derivations kept here UNCHANGED.
 *
 * THE DOUBLING ENDED AT THE SWITCH (the chair's ruling, 2026-12-05 20:57 UTC, item 4; T-19 point 2 (b)): the old tab
 * left, and with it its own copy of each derivation; the old tab's own tests hold the switched tab's words from then on.
 * The derivations, each named by the old tab's symbol it was mirrored from:
 *   1. `terrainCriticals` and `shownCriticals`, and the Imports pill's terrain and necessity tests (`t`, `n` in the
 *      Imports map): terrainCriticalsOf, shownCriticalsOf, isTerrainCritical, isNecessity;
 *   2. `foodSentence`, with `shareWords`, `GROWN_BANDS`, `BROUGHT_BANDS`, `shortWords` and `storesHeld`: foodSentenceOf;
 *   3. the flows' head count, in the words of `supplyShown.js`: flowCountWords;
 *   4. the flow filter counts and the filtered cards (`EconomicFlowsSection`): flowFiltersOf;
 *   5. the Shadow Economy block's figure, its `scaleNote` and its criminal chains (the IIFE): shadowOf;
 *   6. `NeedsNotMet`'s name list: neededNamesOf;
 *   7. the trade-with-neighbours grouping (`byPartner`): tradeLinksByPartner;
 *   8. the custom chains' views and active count (`customChainViews`, `activeCustomChains`) and the trade label
 *      (`tradeLabel`): customChainsOf, tradeLabelOf;
 *   and the export pill's transit test (`transit=e.includes('(transit)')`): isTransit.
 * The desk reads (economyDeskRead, generalDeskLines, drawnAtMount) stay in the tab's component, where the mount walker
 * follows them to the folds that host them.
 * Row 1515 and 1514: derivations 2 and 6 (the food account and the needs' names) live in domain/display, where the
 * printed dossier reads them too (foodAccountShown.js, criticalImportsShown.js); this file hands them on.
 */
import { foodStoresWords } from '../../../domain/summary/tonightSheet.js';
import { foodwaysLineOf } from '../../../domain/foodways.js';
import { deriveGranaryOutlook, deriveTreasuryGlance } from '../../../domain/display/dossierViewModel.js';
import { customSupplyChainPresentation } from '../../../domain/content/customSupplyChainPresentation.js';
import { tradeListsAsPrinted, tradeMarksOnPage } from '../../../domain/display/tradeListDisplay.js';
import { upperFirst } from '../../../domain/display/labelCase.js';
import { foodAccountOf } from '../../../domain/display/foodAccountShown.js';
import { tradeStoppedHere } from '../../../domain/display/chainStateShown.js';
import { shadowCaptureShown } from '../../../domain/display/shadowEconomyShown.js';
import { factsOf } from '../../../domain/facts/factsOf.js';
import { neededNamesOf } from '../../../domain/display/criticalImportsShown.js';
import { incomeKindShown, serviceCardShown } from '../../../domain/display/economicsCrisisMarks.js';
import { incomeRowsToday, incomeStateToday, shadowAmongTheFirst } from '../../../domain/display/incomesToday.js';
import { ONE_WORDS, SUPPLY_WORDS, chainLineShown, supplyCountWords } from '../../../domain/display/supplyShown.js';
import { tradePillWord } from '../../../domain/display/tradePillWord.js';
import { goodNamePrinted } from '../../../domain/display/goodNamesPrinted.js';
import { orderByGroup, orderByName } from '../../../design/organic/lookOrder.js';

export { upperFirst };
/** EconomicsTab :: the export pill's `transit` test. @param {string} e */
export const isTransit = (e) => e.includes('(transit)');

// ── 1 · the terrain's criticals (EconomicsTab :: terrainCriticals, shownCriticals; the Imports map's `t` and `n`) ──
/** @param {any} s @returns {string[]} */
export function terrainCriticalsOf(s) {
  const res = s?.resourceAnalysis;
  if (!res || Array.isArray(res.imports)) return [];
  return res.imports?.critical || [];
}
/** @param {string[]} terrainCriticals @param {string[]} shownImports @returns {string[]} */
export function shownCriticalsOf(terrainCriticals, shownImports) {
  return terrainCriticals.filter(tc => shownImports.some(imp => imp.toLowerCase().includes(tc.toLowerCase()) || tc.toLowerCase().includes(imp.toLowerCase())));
}
/** @param {string} imp @param {string[]} terrainCriticals @returns {boolean} */
export const isTerrainCritical = (imp, terrainCriticals) => terrainCriticals.some(tc => imp.toLowerCase().includes(tc.toLowerCase()) || tc.toLowerCase().includes(imp.toLowerCase()));
/** @param {string} imp @param {any} eco @returns {boolean} */
export const isNecessity = (imp, eco) => !!eco.necessityImports?.some(x => imp.toLowerCase().includes(x.toLowerCase()));

// ── 2 · the food account (its rows, its unit and its sentence: domain/display/foodAccountShown.js, which the print reads too) ──
export { FOOD_UNIT, foodSentenceOf } from '../../../domain/display/foodAccountShown.js';

// ── 3 · the flows' head count ──
/** The head's count of the chains' and the services' states: " (8 active, 5 trade dependent, 2 short)"; '' where none prints one. @param {ReadonlyArray<string | null>} states */
export function flowCountWords(states) {
  const words = supplyCountWords(states);
  return words && ` (${words})`;
}

// ── 4 · the flows' cards, filters and counts (EconomicsTab :: EconomicFlowsSection) ──
/**
 * THE ONE FILTER A CARD STANDS UNDER, by the word it prints: every card has one and no card two, so the filters' figures add up to the list's.
 * @param {{ state: string | null, word: string, mark?: string | null }} card @returns {'impaired' | 'bought' | 'productive' | 'entrepot' | 'sustained'}
 */
export function flowFilterOf({ state, word, mark = null }) {
  if (state === ONE_WORDS.bought) return 'bought';
  if (word === SUPPLY_WORDS.entrepot) return 'entrepot';
  if (word === SUPPLY_WORDS.magically_sustained) return 'sustained';
  return word === SUPPLY_WORDS.running || (state === null && !mark && !word) ? 'productive' : 'impaired';
}

/**
 * The cards as printed, each with its word or its mark (`supplyShown.js :: chainLineShown`), the counts and the filter words, for one filter.
 * @param {{ chains: any[], institutionalServices: any[], incomeSources: any[], town: any, flowFilter: string }} a
 */
export function flowFiltersOf({ chains: chainsAsRead, institutionalServices = [], incomeSources = [], town = null, flowFilter = 'all' }) {
  const safeIncome = incomeSources.filter(inc => typeof inc?.source === 'string');
  const lines = chainsAsRead.map((chain) => chainLineShown(town, chain));
  const services = institutionalServices.map((svc) => ({ svc, ...serviceCardShown(town, svc) }));
  /** What a filter draws, the lines and the services alike: both print the same words. @param {(card: any) => boolean} test */
  const drawn = (test) => ({ chains: lines.filter(test).map((line) => line.chain), services: services.filter(test).map(({ svc }) => svc) });
  const sets = {
    all: drawn(() => true),
    impaired: drawn((card) => flowFilterOf(card) === 'impaired'), bought: drawn((card) => flowFilterOf(card) === 'bought'), productive: drawn((card) => flowFilterOf(card) === 'productive'),
    entrepot: drawn((card) => flowFilterOf(card) === 'entrepot'), sustained: drawn((card) => flowFilterOf(card) === 'sustained'),
    services: drawn(({ svc }) => !!svc),
  };
  const words = /** @type {Record<string, string>} */ ({
    impaired: 'Stopped or short', bought: SUPPLY_WORDS.bought, productive: SUPPLY_WORDS.running, entrepot: SUPPLY_WORDS.entrepot, sustained: SUPPLY_WORDS.magically_sustained, services: SERVICE_ECONOMY,
  });
  const count = (/** @type {{ chains: any[], services: any[] }} */ set) => set.chains.length + set.services.length;
  // All first, then the words A to Z
  const filters = [{ key: 'all', label: `All (${count(sets.all)})` }, ...orderByName(
    Object.entries(words).map(([key, word]) => ({ key, word, n: count(sets[/** @type {keyof typeof sets} */ (key)]) })).filter(({ n }) => n > 0)
      .map(({ key, word, n }) => ({ key, label: key === 'services' ? word : `${word} (${n})` })), (f) => f.label)]; // the services are counted by their states already: the figures add up to "All"'s
  const chosen = sets[/** @type {keyof typeof sets} */ (flowFilter)] ?? sets.all;
  return {
    safeIncome, chains: sets.all.chains, lineOf: new Map(lines.map((line) => [line.chain, line])), filtered: chosen.chains, services: chosen.services, filters,
    lackingCount: count(sets.impaired),
    // the head counts by the filter (round 3 of 2026-12-26): a card that runs and prints no word of its state counts among those that run
    countWords: flowCountWords([...lines, ...services].map((card) => card.state ?? (flowFilterOf(card) === 'productive' ? 'active' : null))),
    incomeStopped: (/** @type {any} */ income) => incomeKindShown(town, income) !== null || (!!town && incomeStateToday(town, income) === 'stopped'),
  };
}

// ── 5 · the Shadow Economy block (EconomicsTab :: the shadow IIFE) ──
/** @param {any} s @returns {null | { bmc: number, dragDesc: string|undefined, crimChains: any[], scaleNote: string }} */
export function shadowOf(s) {
  const sp = s?.economicState?.safetyProfile;
  const bmc = shadowCaptureShown(sp) ?? 0;
  const dragDesc = writtenFor(sp, 'economicDragDesc') ?? sp?.economicDragDesc;
  const crimChains = chainsOnPage(s).filter(c => c.needKey === 'criminal_economy');
  if (!sp || !bmc) return null;
  const scaleNote = bmc >= 30
    ? 'Much of the trade here is never taxed, so the duties come in far short and those who pay their dues are undersold by traders who pay none.'
    : bmc >= 15 || shadowAmongTheFirst(incomeRowsToday(s))
      ? 'A good part of the trade here goes unrecorded, and merchants who pay their duties and guild fees are undersold by those who do not.'
      : 'Some petty theft goes on here, and some trading without a licence.';
  return { bmc, dragDesc, crimChains, scaleNote };
}

// ── 6 · the needs no import meets (EconomicsTab :: NeedsNotMet) ──
export { neededNamesOf };

// ── 7 · trade with neighbours (EconomicsTab :: byPartner) ──
/** @param {ReadonlyArray<{partner: string, direction: string, good: string}>} links */
export function tradeLinksByPartner(links) {
  const byPartner = {};
  for (const l of links) { const b = byPartner[l.partner] = byPartner[l.partner] || { imports: [], exports: [] }; (l.direction === 'import' ? b.imports : b.exports).push(l.good); }
  // A to Z, the partners and each partner's goods (the owner's word of 2026-12-12; E-71 point 2 (e)).
  return orderByName(Object.entries(byPartner), ([partner]) => String(partner))
    .map(([partner, g]) => [partner, { imports: orderByName(g.imports, String), exports: orderByName(g.exports, String) }]);
}

// ── 8 · the custom chains and the trade label (EconomicsTab :: customChainViews, tradeLabel) ──
/** @param {any} eco */
export function customChainsOf(eco) {
  const views = (eco.customChains || []).map(chain => ({ chain, presentation: customSupplyChainPresentation(chain) }));
  return { views, active: views.filter(item => item.presentation.state === 'active').length };
}
/** @param {any} eco @returns {string} */
export const tradeLabelOf = (eco) => (eco.tradeAccess || 'road').replace(/_/g, ' ');

/** The service economy's label (the live tab's own words over its services). */
export const SERVICE_ECONOMY = 'Service economy';
/**
 * THE FLOWS BY GROUP (the owner's word of 2026-12-12; E-71 point 2 (e), E-72 point 4, E-73 point 2): the cards drawn, each
 * by the kind it prints (`kindOf`), the services (those drawn) by the service economy; the groups A to Z by label, the
 * cards A to Z by the name each prints (`nameOf`). `at` is a flow's place among the flows in that order, `ordered` the
 * flows so: the line a card prints only on the first card that carries it reads this order.
 * @param {any[]} filtered @param {any[]} services @param {(chain: any) => string} nameOf @param {(chain: any) => string} kindOf
 */
export function flowGroupsOf(filtered, services, nameOf, kindOf) {
  const members = [...filtered.map((chain) => ({ chain, svc: null, at: -1 })), ...services.map((svc) => ({ chain: null, svc, at: -1 }))];
  const groups = orderByGroup(members, {
    nameOf: (m) => String((m.chain ? nameOf(m.chain) : m.svc.label) ?? ''),
    groupOf: (m) => String((m.chain ? kindOf(m.chain) : SERVICE_ECONOMY) ?? ''),
  });
  const ordered = [];
  for (const g of groups) for (const m of g.members) if (m.chain) { m.at = ordered.length; ordered.push(m.chain); }
  return { groups, ordered };
}

/**
 * Everything the live tab reads before it renders, in the live tab's own calls (EconomicsTab, from `storesLine` to
 * `treasury`): the food account's rows as the stat line prints them (`formatCount`), the trade lists as printed, the
 * marks on the page, the campaign tiles' reads. Null when there is no economy (the live tab's Empty).
 * @param {{ settlement: any, economicState?: any, offerAudience: 'player'|'owner' }} a
 */
export function economicsViewOf({ settlement: s, economicState, offerAudience }) {
  const eco = economicState || s?.economicState;
  if (!eco) return null;
  const storesLine = eco?.foodSecurity?.foodRecord ? foodStoresWords(eco.foodSecurity.foodRecord, s ? factsOf(s).crisis : null) : '';
  const foodwaysLine = foodwaysLineOf(s ? { ...s, economicState: eco } : { economicState: eco });
  const { fb, food } = foodAccountOf(s, eco);
  const trade = tradeListsAsPrinted({ ...s, economicState: eco }, { audience: offerAudience });
  const { exports: shownExports, arriving: shownImports, needed: unmetNeeds, wanted: houseWants, local: shownLocal, won } = trade;
  const terrainCriticals = [...terrainCriticalsOf(s), ...rawGoodsWonHereToo(shownImports, won)]; // a good of the ground on both lists: the ground gives too little of it
  return {
    eco, food, storesLine, foodwaysLine, terrainCriticals,
    // BY GROUP, THEN A TO Z (the owner's word of 2026-12-12): each roll A to Z by the word it prints.
    shownExports: orderByName(shownExports, (e) => goodNamePrinted(tradePillWord(e, 'exports'), s)), shownImports: orderByName(shownImports, (imp) => goodNamePrinted(tradePillWord(imp, 'imports'), s)),
    unmetNeeds, houseWants, shownLocal: orderByName(shownLocal, (p) => upperFirst(String(goodNamePrinted(String(p).replace(/_/g, ' '), s)))),
    exportMarks: tradeMarksOnPage(shownExports),
    shownCriticals: shownCriticalsOf(terrainCriticals, shownImports),
    tradeStopped: tradeStoppedHere(s),
    fb, tradeLabel: tradeLabelOf(eco),
    custom: customChainsOf(eco),
    shadow: shadowOf(s), offerAudience, chains: chainsOnPage({ ...s, economicState: eco }),
    granary: deriveGranaryOutlook(s), treasury: deriveTreasuryGlance(s),
  };
}
/** The goods traded with neighbours, less a service this settlement's Services page does not sell (E2). @param {any[]} links @param {any} s @param {'player'|'owner'} audience */
export const neighbourLinksShown = (links, s, audience) => (links || []).filter((l) => l.direction === 'import' || magicalGoodOfferedHere(l.good, s, { audience }));
import { chainsOnPage } from '../../../domain/display/chainsOnPage.js';
import { magicalGoodOfferedHere } from '../../../domain/display/tradeListDisplay.js';
import { writtenFor } from '../../../domain/display/writtenWords.js'; // SAMPLE WORDS: a text written for a field stands where the page prints that field
import { rawGoodsWonHereToo } from '../../../domain/supply/broughtIn.js';
