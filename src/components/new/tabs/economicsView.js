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
 *   3. `flowHeaderCount` and `impairedHousesOf`: flowHeaderCountOf, impairedHousesOf;
 *   4. the flow filter counts and the filtered cards (`EconomicFlowsSection`: impairedCount … filtered): flowFiltersOf;
 *   5. the Shadow Economy block's figure, its `scaleNote` and its criminal chains (the IIFE): shadowOf;
 *   6. `NeedsNotMet`'s name list: neededNamesOf;
 *   7. the trade-with-neighbours grouping (`byPartner`): tradeLinksByPartner;
 *   8. the custom chains' views and active count (`customChainViews`, `activeCustomChains`), the trade label
 *      (`tradeLabel`) and the market prices' memo body (`marketPrices`): customChainsOf, tradeLabelOf, marketPricesOf;
 *   and two words tables the old tab kept in its own scope: the flow cards' status words (`FLOW_STATUS[…].label`) and
 *   the export pill's transit test (`transit=e.includes('(transit)')`): FLOW_STATUS_WORDS, isTransit.
 * The desk reads (economyDeskRead, generalDeskLines, drawnAtMount) stay in the tab's component, where the mount walker
 * follows them to the folds that host them.
 * Row 1515 and 1514: derivations 2 and 6 (the food account and the needs' names) live in domain/display, where the
 * printed dossier reads them too (foodAccountShown.js, criticalImportsShown.js); this file hands them on.
 */
import { foodStoresWords } from '../../../domain/summary/tonightSheet.js';
import { foodwaysLineOf } from '../../../domain/foodways.js';
import { deriveGranaryOutlook, deriveTreasuryGlance } from '../../../domain/display/dossierViewModel.js';
import { deriveMarketPrices } from '../../../domain/display/marketPrices.js';
import { customSupplyChainPresentation } from '../../../domain/content/customSupplyChainPresentation.js';
import { tradeListsAsPrinted, tradeMarksOnPage } from '../../../domain/display/tradeListDisplay.js';
import { upperFirst } from '../../../domain/display/labelCase.js';
import { foodAccountOf } from '../../../domain/display/foodAccountShown.js';
import { tradeStoppedHere, chainAsShown, serviceStateShown } from '../../../domain/display/chainStateShown.js';
import { shadowCaptureShown } from '../../../domain/display/shadowEconomyShown.js';
import { factsOf } from '../../../domain/facts/factsOf.js';
import { neededNamesOf } from '../../../domain/display/criticalImportsShown.js';
import { setsWithMarkedHousesWorse } from '../../../domain/display/crisisStoppedRow.js';
import { computeChainSets } from '../tabHelpers.js';
import { chainCardUnderSiege, flowCrisisMarks, serviceCardShown } from '../../../domain/display/economicsCrisisMarks.js';
import { tradePillWord } from '../../../domain/display/tradePillWord.js'; import { goodNamePrinted } from '../../../domain/display/goodNamesPrinted.js';
import { orderByGroup, orderByName } from '../../../design/organic/lookOrder.js';

/** EconomicsTab :: FLOW_STATUS, its words only (the ledger draws no colour), less the glyphs "✓" and "○" (MIRROR ROWS 2); a line's state by cause has no entry: its word is the one function's (W2, `supplyLineWord.js`). */
export const FLOW_STATUS_WORDS = Object.freeze({
  impaired: 'Supply disrupted', running: 'Running', entrepot: 'Transit',
  magically_sustained: 'Magically sustained', operational: 'Running',
});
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

// ── 3 · the flows' head count (EconomicsTab :: flowHeaderCount, impairedHousesOf) ──
/** @param {unknown} town @returns {Set<string>} */
export function impairedHousesOf(town) {
  return new Set([...setsWithMarkedHousesWorse(/** @type {any} */ (town), computeChainSets(/** @type {any} */ (town) || {})).impaired].map((h) => String(h).toLowerCase()));
}
/** EconomicsTab :: flowHeaderCount, unchanged. */
export function flowHeaderCountOf(chains, services, impairedHouses, town = null) {
  const svcImpaired = services.filter((v) => serviceCardShown(town, /** @type {any} */ (v), serviceStateShown(/** @type {any} */ (v)?.institutions, impairedHouses)).state === 'impaired').length;
  const impaired = chains.filter((c) => c.status === 'impaired').length + svcImpaired;
  const active = chains.filter((c) => c.status !== 'impaired' && c.status !== '').length + services.length - svcImpaired;
  const words = active > 0 ? ` (${active} active${impaired > 0 ? ` · ${impaired} disrupted` : ''})` : impaired > 0 ? ` (${impaired} disrupted)` : '';
  return { active, impaired, words };
}

// ── 4 · the flows' cards, filters and counts (EconomicsTab :: EconomicFlowsSection) ──
/** Does this card print "Running"? The filter's count and its list read this one rule (row 562). @param {any} c */
const printsRunning = (c) => c.status !== '' && c.status !== 'vulnerable' && (FLOW_STATUS_WORDS[c.status] || FLOW_STATUS_WORDS.operational) === FLOW_STATUS_WORDS.running;

/**
 * The cards as printed, the crisis marks, the counts and the filter words, for one filter.
 * @param {{ chains: any[], institutionalServices: any[], incomeSources: any[], town: any, flowFilter: string }} a
 */
export function flowFiltersOf({ chains: chainsAsRead, institutionalServices = [], incomeSources = [], town = null, flowFilter = 'all' }) {
  const safeIncome = incomeSources.filter(inc => typeof inc?.source === 'string');
  const chains = chainsAsRead.map(c => chainCardUnderSiege(town, c, chainAsShown(c, town)));
  const crisisMarks = flowCrisisMarks(town, chainsAsRead, chains);
  const impairedCount = chains.filter(c => c.status === 'impaired').length;
  const vulnerableCount = chains.filter(c => c.status === 'vulnerable').length;
  const entrepotCount = chains.filter(c => c.entrepot).length;
  const running = chains.filter(printsRunning);
  const impairedHouses = impairedHousesOf(town);
  const runs = (/** @type {any} */ v) => serviceCardShown(town, v, serviceStateShown(v?.institutions, impairedHouses)).state !== 'impaired'; // a service prints "Running" too
  const runningServices = institutionalServices.filter(runs);
  const flowCount = flowHeaderCountOf(chains, institutionalServices, impairedHouses, town);
  const filtered = flowFilter === 'all' ? chains
    : flowFilter === 'impaired' ? chains.filter(c => c.status === 'impaired' || c.status === 'vulnerable')
      : flowFilter === 'productive' ? running
        : flowFilter === 'magic' ? chains.filter(c => c.status === 'magically_sustained' || c.magicNote)
          : chains.filter(c => c.entrepot);
  // All first, then the words A to Z
  const filters = [{ key: 'all', label: `All (${chains.length + institutionalServices.length})` }, ...orderByName([
    impairedCount + vulnerableCount > 0 && { key: 'impaired', label: `Disrupted or at risk (${impairedCount + vulnerableCount})` },
    running.length + runningServices.length > 0 && { key: 'productive', label: `Running (${running.length + runningServices.length})` },
    entrepotCount > 0 && { key: 'entrepot', label: `Transit (${entrepotCount})` },
    institutionalServices.length > 0 && { key: 'services', label: `${SERVICE_ECONOMY} (${institutionalServices.length})` },
  ].filter(Boolean), (f) => f.label)];
  const services = flowFilter === 'all' || flowFilter === 'services' ? institutionalServices : flowFilter === 'productive' ? runningServices : [];
  return { safeIncome, chains, crisisMarks, impairedCount, impairedHouses, flowCount, filtered, filters, services };
}

// ── 5 · the Shadow Economy block (EconomicsTab :: the shadow IIFE) ──
/** @param {any} s @returns {null | { bmc: number, dragDesc: string|undefined, crimChains: any[], scaleNote: string }} */
export function shadowOf(s) {
  const sp = s?.economicState?.safetyProfile;
  const bmc = shadowCaptureShown(sp) ?? 0;
  const dragDesc = sp?.economicDragDesc;
  const crimChains = (s?.economicState?.activeChains || []).filter(c => c.needKey === 'criminal_economy');
  if (!sp || !bmc) return null;
  const scaleNote = bmc >= 30
    ? 'Much of the trade here is never taxed, so the duties come in far short and those who pay their dues are undersold by traders who pay none.'
    : bmc >= 15
      ? 'A good part of the trade here goes unrecorded, and merchants who pay their duties and guild fees are undersold by those who do not.'
      : 'Some petty theft goes on here, and some trading without a licence. It is a nuisance, nothing more.';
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

// ── 8 · the custom chains, the trade label and the market prices (EconomicsTab :: customChainViews, tradeLabel, marketPrices) ──
/** @param {any} eco */
export function customChainsOf(eco) {
  const views = (eco.customChains || []).map(chain => ({ chain, presentation: customSupplyChainPresentation(chain) }));
  return { views, active: views.filter(item => item.presentation.state === 'active').length };
}
/** @param {any} eco @returns {string} */
export const tradeLabelOf = (eco) => (eco.tradeAccess || 'road').replace(/_/g, ' ');
/** The live tab's `marketPrices` memo body, unchanged. */
export function marketPricesOf({ s, eco, campaigns, saveId, flowDrift, offerAudience }) {
  const sid = saveId != null ? String(saveId) : (s?.id != null ? String(s.id) : null);
  if (!sid) return null;
  const campaign = Array.isArray(campaigns) ? campaigns.find(c => (c?.settlementIds || []).map(String).includes(sid)) : null;
  const lists = tradeListsAsPrinted({ ...s, economicState: eco }, { audience: offerAudience });
  return deriveMarketPrices({ economicState: eco, worldState: campaign?.worldState || null, settlementId: sid, flowDrift, exportsShown: lists.exports, importsShown: lists.imports });
}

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
  const terrainCriticals = terrainCriticalsOf(s);
  const trade = tradeListsAsPrinted({ ...s, economicState: eco }, { audience: offerAudience });
  const { exports: shownExports, arriving: shownImports, needed: unmetNeeds, local: shownLocal } = trade;
  return {
    eco, food, storesLine, foodwaysLine, terrainCriticals,
    // BY GROUP, THEN A TO Z (the owner's word of 2026-12-12): each roll A to Z by the word it prints.
    shownExports: orderByName(shownExports, (e) => goodNamePrinted(tradePillWord(e, 'exports'))), shownImports: orderByName(shownImports, (imp) => goodNamePrinted(tradePillWord(imp, 'imports'))),
    unmetNeeds, shownLocal: orderByName(shownLocal, (p) => upperFirst(String(goodNamePrinted(String(p).replace(/_/g, ' '))))),
    exportMarks: tradeMarksOnPage(shownExports),
    shownCriticals: shownCriticalsOf(terrainCriticals, shownImports),
    tradeStopped: tradeStoppedHere(s),
    fb, tradeLabel: tradeLabelOf(eco),
    custom: customChainsOf(eco),
    shadow: shadowOf(s),
    granary: deriveGranaryOutlook(s), treasury: deriveTreasuryGlance(s),
  };
}
