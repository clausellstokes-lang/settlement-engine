/**
 * proving/economicsView.js — THE PROVING ECONOMICS TAB'S VIEW (F2, 2026-12-05). What the live Economics tab prints, read
 * through the same exported helpers the live tab calls, for the ledger beside it (EconomicsLedger.jsx). It computes
 * nothing new: every value is a record field, an exported helper's answer, or one of the live tab's own inline
 * derivations mirrored here UNCHANGED.
 *
 * ⚠ THE DOUBLING EXISTS UNTIL THE SWITCH (the chair's ruling, 2026-12-05 20:57 UTC, item 4). The live tab keeps its own
 * copy of each mirrored derivation; the two are word for word the same, and the words guard
 * (tests/ui/economicsLedgerProves.test.jsx) holds the printed result equal on the fixture towns and a sixty-birth corpus.
 * At the switch the live tab goes, and with it the doubling (or the chair has the live tab read this module first).
 * The mirrored derivations, each named by the live symbol it mirrors in src/components/new/tabs/EconomicsTab.jsx:
 *   1. `terrainCriticals` and `shownCriticals` (EconomicsTab), and the Imports pill's terrain and necessity tests (`t`, `n`
 *      in the Imports map): terrainCriticalsOf, shownCriticalsOf, isTerrainCritical, isNecessity;
 *   2. `foodSentence`, with `shareWords`, `GROWN_BANDS`, `BROUGHT_BANDS`, `shortWords` and `storesHeld`: foodSentenceOf;
 *   3. `flowHeaderCount` and `impairedHousesOf`: flowHeaderCountOf, impairedHousesOf;
 *   4. the flow filter counts and the filtered cards (`EconomicFlowsSection`: impairedCount … filtered): flowFiltersOf;
 *   5. the Shadow Economy block's figure, its `scaleNote` and its criminal chains (the IIFE): shadowOf;
 *   6. `NeedsNotMet`'s name list: neededNamesOf;
 *   7. the trade-with-neighbours grouping (`byPartner`): tradeLinksByPartner;
 *   8. the custom chains' views and active count (`customChainViews`, `activeCustomChains`), the trade label
 *      (`tradeLabel`) and the market prices' memo body (`marketPrices`): customChainsOf, tradeLabelOf, marketPricesOf;
 *   and two words tables the live tab keeps in its own scope: the flow cards' status words (`FLOW_STATUS[…].label`) and
 *   the export pill's transit test (`transit=e.includes('(transit)')`): FLOW_STATUS_WORDS, isTransit.
 * The desk reads (economyDeskRead, generalDeskLines, drawnAtMount) stay in the ledger component, where the mount walker
 * follows them to the folds that host them.
 */
import { formatCount } from '../../../domain/formatNumber.js';
import { foodStoresWords } from '../../../domain/summary/tonightSheet.js';
import { foodwaysLineOf } from '../../../domain/foodways.js';
import { deriveFoodBalance, deriveGranaryOutlook, deriveTreasuryGlance, foodBarSegments } from '../../../domain/display/dossierViewModel.js';
import { deriveMarketPrices } from '../../../domain/display/marketPrices.js';
import { customSupplyChainPresentation } from '../../../domain/content/customSupplyChainPresentation.js';
import { tradeListsAsPrinted, tradeMarksOnPage, plainGoodName, foodCarriersShown } from '../../../domain/display/tradeListDisplay.js';
import { resourceDisplayName } from '../../../domain/display/resourceDisplayName.js';
import { carriersOf } from '../../../domain/display/foodCarrier.js';
import { foodRowShown, foodBalanceShown } from '../../../domain/display/foodRowShown.js';
import { tradeStoppedHere, chainAsShown, serviceStateShown } from '../../../domain/display/chainStateShown.js';
import { shadowCaptureShown } from '../../../domain/display/shadowEconomyShown.js';
import { famineOf } from '../../../domain/facts/famine.js';
import { factsOf } from '../../../domain/facts/factsOf.js';
import { storesMonthsOf } from '../../../domain/facts/storesMonths.js';
import { neededNamesShown } from '../../../domain/display/criticalImportsShown.js';
import { setsWithMarkedHousesWorse } from '../../../domain/display/crisisStoppedRow.js';
import { computeChainSets } from '../../new/tabHelpers.js';
import { chainCardUnderSiege, flowCrisisMarks, serviceCardShown } from '../../../domain/display/economicsCrisisMarks.js';
import { tradePillWord } from '../../../domain/display/tradePillWord.js';
import { orderByGroup, orderByName } from '../../../design/organic/lookOrder.js'; import { churchLineShown } from '../../../domain/display/churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 2, U1b (3): the druid's channel word by culture

/** The live twin this view proves against (the mount walker's PROVING TWIN arm reads it). */
export const PROVING_TWIN = Object.freeze(['src/components/new/tabs/EconomicsTab.jsx', 'src/components/new/tabs/EconomicsGlance.jsx']);

/** EconomicsTab :: FLOW_STATUS, its words only (the ledger draws no colour), less the glyphs "✓" and "○" (MIRROR ROWS 2); a line's state by cause has no entry: its word is the one function's (W2, `supplyLineWord.js`). */
export const FLOW_STATUS_WORDS = Object.freeze({
  impaired: 'Supply disrupted', running: 'Running', entrepot: 'Entrepôt',
  magically_sustained: '✦ Magically Sustained', operational: 'Operational',
});
/** F2 SHOWN A3: the food account's unit, printed once in its head (as Income sources prints "%"). */
export const FOOD_UNIT = 'lbs/day';
/**
 * F2 SHOWN A1 (the chair's ruling of 2026-12-06): a roll item's first letter in upper case, the rest exactly as the
 * catalogue has it ("furs and pelts" -> "Furs and pelts"); never `capitalize`, which raised every word.
 * @param {string} t
 */
export const upperFirst = (t) => (typeof t === 'string' && t.length > 0 ? t[0].toUpperCase() + t.slice(1) : t);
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

// ── 2 · the Food Security sentence (EconomicsTab :: foodSentence and its bands) ──
const shareWords = (x, bands, top) => (bands.find(([under]) => x < under) || [0, top])[1];
const GROWN_BANDS = Object.freeze([[0.15, 'less than a fifth'], [0.225, 'about a fifth'], [0.29, 'about a quarter'], [0.375, 'about a third'], [0.45, 'about two parts in five'], [0.55, 'about half'], [0.625, 'about three parts in five'], [0.7, 'about two parts in three'], [0.775, 'about three parts in four'], [0.85, 'about four parts in five'], [0.94, 'about nine parts in ten']]);
const BROUGHT_BANDS = GROWN_BANDS.map(([under, w]) => [under, w === 'about half' ? 'about half the rest' : `${w} of the rest`]);
const shortWords = (pct, famine = false, band = null) => (pct <= 0 ? 'Between them, nobody goes short.' : band === 'secure' ? (famine ? 'Between them, nearly every household is fed for now.' : 'Between them, nearly every household is fed, and a bad season would leave some of them short.')
  : pct <= 5 ? (famine ? 'A few households still go short, and hunger is already here.' : 'A few households still go short, and a bad season would leave more of them hungry.')
  : pct <= 15 ? (famine ? 'Some households still go short, and hunger is already here.' : 'Some households still go short, and a bad season would leave more of them hungry.')
  : pct <= 35 ? (famine ? 'Many households go short, and hunger is already here.' : 'Many households go short, and a bad season would bring real hunger.')
  : 'Most households go short, and hunger is already here.');
/** @param {unknown} s @returns {boolean} */
function storesHeld(s) { const m = storesMonthsOf(s); return typeof m === 'number' && m >= 3; }
/** EconomicsTab :: foodSentence, unchanged. */
export function foodSentenceOf(s, eco, fb, fbal, foodBar, foodDeficit, foodSurplus) {
  const name = s?.name || 'This place';
  const carriers = foodCarriersShown(carriersOf(s, eco), s?.economicViability?.metrics?.foodBalance?.importChannel);
  const channel = String(churchLineShown(foodBar.magicChannel, s)); const magic = fb.magicFoodOffset > 0 ? ` ${channel.charAt(0).toUpperCase()}${channel.slice(1)} provision makes up ${shareWords(fb.magicFoodOffset / Math.max(1, fb.dailyNeed), GROWN_BANDS, 'nearly all')} of what it needs.` : '';
  if (!foodDeficit) {
    if (!foodSurplus) return `What is grown here${fb.importCoverage > 0 && carriers ? ' and brought in' : ''} covers each day's food${Math.round(Number(eco?.foodSecurity?.foodRecord?.storageMonths)) >= 3 ? '.' : ', with nothing to spare against a bad year.'}`;
    const over = fb.surplus / Math.max(1, fb.dailyNeed);
    return `${name} grows ${over < 0.1 ? 'a little more than it eats' : over < 0.3 ? 'more than it eats' : 'far more than it eats'}${storesHeld(s) ? ', with some to put by against a bad year.' : ', though little of it is kept for a bad year.'}`;
  }
  const short = shortWords(fbal.deficitPct, famineOf(s).famine || tradeStoppedHere(s), eco?.foodSecurity?.foodRecord?.band);
  if (!(fb.importCoverage > 0) || !carriers) return `No food comes into ${name} by trade.${magic} ${short}`;
  const grown = shareWords(fb.dailyProduction / Math.max(1, fb.dailyNeed), GROWN_BANDS, 'nearly all');
  const brought = shareWords(fb.importCoverage / (fb.rawDeficit || fb.importCoverage), BROUGHT_BANDS, 'nearly all the rest');
  return `${name} grows ${grown} of what it needs, and ${carriers} in ${brought}.${magic} ${short}`;
}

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
  const runningCount = chains.filter(c => c.status === 'running').length;
  const impairedHouses = impairedHousesOf(town);
  const flowCount = flowHeaderCountOf(chains, institutionalServices, impairedHouses, town);
  const filtered = flowFilter === 'all' ? chains
    : flowFilter === 'impaired' ? chains.filter(c => c.status === 'impaired' || c.status === 'vulnerable')
      : flowFilter === 'productive' ? chains.filter(c => c.activatedByResource || c.status === 'running')
        : flowFilter === 'magic' ? chains.filter(c => c.status === 'magically_sustained' || c.magicNote)
          : chains.filter(c => c.entrepot);
  const filters = [
    { key: 'all', label: `All (${chains.length + institutionalServices.length})` },
    impairedCount + vulnerableCount > 0 && { key: 'impaired', label: `Issues (${impairedCount + vulnerableCount})` },
    runningCount > 0 && { key: 'productive', label: `Productive (${runningCount})` },
    entrepotCount > 0 && { key: 'entrepot', label: `Entrepôt (${entrepotCount})` },
    institutionalServices.length > 0 && { key: 'services', label: `Services (${institutionalServices.length})` },
  ].filter(Boolean);
  return { safeIncome, chains, crisisMarks, impairedCount, impairedHouses, flowCount, filtered, filters };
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
/** @param {ReadonlyArray<string>} needs @returns {string[]} */
export const neededNamesOf = (needs) => orderByName(neededNamesShown(needs.map((n) => plainGoodName(resourceDisplayName(n) || n)).map((n) => n.charAt(0).toLowerCase() + n.slice(1))), String); // A to Z (the owner's word of 2026-12-12)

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
  const via = s?.economicViability;
  const fbRow = foodRowShown(s, !!carriersOf(s, eco)); const fb = foodBalanceShown(fbRow, via);
  const fbal = fbRow ? { deficitPct: fbRow.deficitPct } : deriveFoodBalance(s);
  const foodBar = foodBarSegments(fb, fbal.deficitPct);
  const terrainCriticals = terrainCriticalsOf(s);
  const trade = tradeListsAsPrinted({ ...s, economicState: eco }, { audience: offerAudience });
  const { exports: shownExports, arriving: shownImports, needed: unmetNeeds, local: shownLocal } = trade;
  const foodSurplus = fb?.surplus > 0;
  const foodDeficit = fb?.deficit > 0;
  const food = fb ? {
    rows: [
      // F2 SHOWN A3 (L7, the chair's ruling of 2026-12-06, the owner may veto): each label in sentence case with no colon,
      // the unit once in the account's head ("lbs/day", FOOD_UNIT), bare figures, no "+"; the same labels, figures and order.
      { name: 'Production', figure: formatCount(fb.dailyProduction) },
      ...(fb.importCoverage > 0 ? [{ figure: formatCount(fb.importCoverage), name: 'Imported' }] : []),
      ...(fb.magicFoodOffset > 0 ? [{ figure: formatCount(fb.magicFoodOffset), name: upperFirst(`by ${churchLineShown(foodBar.magicChannel, s)} provision`) }] : []),
      { name: 'Need', figure: formatCount(fb.dailyNeed), need: true },
      ...(fb.deficit > 0 ? [{ name: 'Short', figure: formatCount(fb.deficit) }] : []),
    ],
    sentence: foodSentenceOf(s, eco, fb, fbal, foodBar, foodDeficit, foodSurplus),
  } : null;
  return {
    eco, food, storesLine, foodwaysLine, terrainCriticals,
    // BY GROUP, THEN A TO Z (the owner's word of 2026-12-12): each roll A to Z by the word it prints.
    shownExports: orderByName(shownExports, (e) => tradePillWord(e, 'exports')), shownImports: orderByName(shownImports, (imp) => tradePillWord(imp, 'imports')),
    unmetNeeds, shownLocal: orderByName(shownLocal, (p) => upperFirst(String(p).replace(/_/g, ' '))),
    exportMarks: tradeMarksOnPage(shownExports),
    shownCriticals: shownCriticalsOf(terrainCriticals, shownImports),
    tradeStopped: tradeStoppedHere(s),
    fb, tradeLabel: tradeLabelOf(eco),
    custom: customChainsOf(eco),
    shadow: shadowOf(s),
    granary: deriveGranaryOutlook(s), treasury: deriveTreasuryGlance(s),
  };
}
