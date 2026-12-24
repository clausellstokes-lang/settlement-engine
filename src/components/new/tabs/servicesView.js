/**
 * servicesView.js: THE SERVICES TAB'S VIEW (LOOK HOUSES 2, 2026-12-11; moved beside the tab at its switch, T-19 of the
 * twentieth chair). What the Services tab (ServicesTab.jsx) prints, read through the exported helpers the old tab called;
 * each derivation below is the old tab's own, carried unchanged but for the owner's order:
 *   1. `services` (servicesShownOf by audience): servicesOf;
 *   2. `institutionOf`: institutionOf;
 *   3. the chain sets (setsWithMarkedHousesWorse over computeChainSets), `allServices`, the crisis marks (`stoppedBy`,
 *      `shortBy`, `shown`, `ordinaryLine`), `missing`, `hasCustom`, `catStats`, `catOrder`, `impairedInstitution` and
 *      `impairedRow`: billOf;
 *   4. `impactPlan` (over the open categories): impactPlanOf;
 *   5. ServiceItem's own reads: the printed name, the description, the provider (no provenance word), the custom mark,
 *      the status word, the need and its impact sentence, and the price (domain/display/priceShown.js): rowOf.
 *
 * THE OWNER'S ORDER (E-71 point 2 and E-73 point 2, the owner's words of 2026-12-12; LOOK HOUSES 7, unit H2, with the chair's
 * rulings of the houses' table): the one place the bill departs from the live tab's order, through the one helper
 * (src/design/organic/lookOrder.js), each name as the bill prints it. The categories A to Z by the printed label (the live
 * tab sorts their keys); inside a category the services A to Z by the printed name (a state orders nothing: the live tab's
 * Impaired-then-Reduced rank is not carried); the search's hits in that order; the names of a missing-categories sentence A
 * to Z. A line the live tab prints on the first row that carries it (a shared impact, the impaired house's desk line) stands
 * on the first such row of this order.
 */
import { serviceLinePrinted } from '../../../domain/display/serviceLinePrinted.js';
import { computeChainSets, markWordOf } from '../tabHelpers';
import { J0, Ts } from '../tabConstants';
import { tokenCase } from '../labelLadder.js';
import { compareNames, orderByName } from '../../../design/organic/lookOrder.js';
import { serviceImpactReason } from '../serviceComponents';
import { truncateAtWord } from '../../../lib/text.js';
import { resourceDisplayName } from '../../../domain/display/resourceDisplayName.js';
import { institutionDisplayNameShownIn } from '../../../domain/display/institutionDisplayNameShown.js';
import { SERVICE_PROVENANCE_SENTINELS } from '../../../domain/institutionRename.js';
import { servicesShownOf } from '../../../domain/display/townOffers.js';
import { impairedInstitutionOf } from '../deskHostArgs.js';
import { stoppingCrisesOf, rowStoppedBy, rowShortOf, rowMarkText, markedDescription, ordinaryTimesLine, setsWithMarkedHousesWorse, FAILING_MARK_AGAIN } from '../../../domain/display/crisisStoppedRow.js';
import { VENTURE_MARKS } from '../../../domain/facts/supplyStory.js';


// ── 1 · the rows this audience is handed (ServicesTab :: services) ──
/** @param {any} settlement @param {any} stored @param {'owner'|'player'} audience */
export const servicesOf = (settlement, stored, audience) => servicesShownOf(settlement, { audience, stored });

// ── 2 · the owner's order, and the row's house (ServicesTab :: institutionOf, verbatim) ──
/** A category's printed label (the bill's fold head). @param {string} cat */
export const categoryLabelOf = (cat) => tokenCase((Ts[cat] || { label: cat }).label);
/** A row's printed name (rowOf's own `displayName`, over the page's record). @param {any} svc @param {any} record */
const printedNameOf = (svc, record) => institutionDisplayNameShownIn(typeof svc === 'string' ? svc : svc?.name || '', record);
/** Two rows A to Z by the printed name (the helper's comparison; equal names keep the order handed). @param {any} record */
export const rowOrderIn = (record) => (/** @type {any} */ a, /** @type {any} */ b) => compareNames(printedNameOf(a, record), printedNameOf(b, record));
/** @param {any} svc */
export const institutionOf = (svc) => (typeof svc === 'object' ? svc?.institution || '' : '');

// ── 3 · the page's reads (ServicesTab, in its order) ──
/** @param {any} settlement @param {Record<string, any[]>} services */
export function billOf(settlement, services) {
  const tier = settlement?.tier || 'town';
  const sets = setsWithMarkedHousesWorse(settlement, computeChainSets(settlement));
  const { impaired, degraded, vulnerable } = sets;
  const cmp = rowOrderIn(settlement);
  /** @type {Array<{ cat: string, svc: any, text: string }>} */
  const allServices = [];
  // the search's hits keep the list's order: every row, by category label, then A to Z
  orderByName(Object.keys(services || {}), categoryLabelOf).forEach((cat) => {
    [...(services[cat] || [])].sort(cmp).forEach((svc) => {
      const name = typeof svc === 'string' ? svc : svc.name || '';
      const desc = typeof svc === 'object' ? (svc.desc || '') : '';
      const inst = typeof svc === 'object' ? (svc.institution || '') : '';
      allServices.push({ cat, svc, text: `${name} ${desc} ${inst}`.toLowerCase() });
    });
  });
  const crises = stoppingCrisesOf(settlement);
  const stoppedBy = new Map(allServices.map((s) => [s.svc, typeof s.svc === 'object' ? rowStoppedBy(settlement, 'service', s.svc, crises) : null]));
  const shortBy = new Map(allServices.map((s) => [s.svc, typeof s.svc === 'object' ? rowShortOf(settlement, 'service', s.svc) : null]));
  const markOf = (/** @type {any} */ svc) => (stoppedBy.get(svc) || shortBy.get(svc) ? rowMarkText(settlement, 'service', svc, crises) : null);
  const markedFrom = new WeakMap(); // a marked row -> the row it was made of, which the price is read from
  /** @param {any} svc @param {Set<any>} [again] the rows whose failing house has said its whole mark above (`failingSaidAbove`) */
  const shown = (svc, again) => {
    if (!stoppedBy.get(svc) && !shortBy.get(svc)) return svc;
    const marked = { ...svc, desc: markedDescription(again?.has(svc) ? FAILING_MARK_AGAIN : markOf(svc), serviceLinePrinted(svc.desc)) };
    markedFrom.set(marked, svc);
    return marked;
  };
  const prices = pricesShownOf(settlement);
  /** The step an entry's price stands at; null where it has none. @param {any} svc */
  const priceOf = (svc) => prices?.(markedFrom.get(svc) ?? svc) ?? null;
  /**
   * X-50 beside D-6 (the twenty-sixth chair's ruling, 2026-12-23): every row of a failing house wears the mark, and the
   * whole sentence is said once on the tab: on the first row of the house in an open category; the later rows say "Failing." alone.
   * @param {(cat: string) => boolean} isOpen @returns {Set<any>} the later rows
   */
  const failingSaidAbove = (isOpen) => {
    const said = new Set(); const again = new Set();
    for (const cat of catOrder) {
      if (!isOpen(cat)) continue;
      for (const svc of [...(services[cat] || [])].sort(cmp)) {
        if (typeof svc !== 'object' || markOf(svc) !== VENTURE_MARKS.failing) continue;
        if (said.has(svc.institution)) again.add(svc); else said.add(svc.institution);
      }
    }
    return again;
  };
  const ordinaryLine = ordinaryTimesLine([...stoppedBy.values()].filter(Boolean), [...shortBy.values()]);
  const missing = orderByName((J0[tier] || []).filter((k) => !services?.[k]?.length), (k) => Ts[k]?.label ?? '');
  const hasCustom = allServices.some((s) => typeof s.svc === 'object' && (s.svc.custom === true || s.svc.source === 'custom'));
  /** @type {Record<string, { total: number, imp: number, deg: number }>} */
  const catStats = {};
  Object.entries(services || {}).forEach(([cat, list]) => {
    let imp = 0; let deg = 0;
    (list || []).forEach((svc) => {
      const name = typeof svc === 'string' ? svc : svc.name || '';
      const inst = typeof svc === 'object' ? (svc.institution || '') : '';
      if (impaired.has(name) || impaired.has(inst)) imp++;
      else if (degraded.has(name) || degraded.has(inst)) deg++;
    });
    catStats[cat] = { total: list?.length || 0, imp, deg };
  });
  const catOrder = orderByName(Object.keys(services || {}).filter((k) => services[k]?.length), categoryLabelOf);
  const impairedInstitution = impairedInstitutionOf(services, impaired);
  const impairedRow = (() => {
    if (!impairedInstitution) return null;
    for (const cat of catOrder) {
      const hit = [...(services[cat] || [])].sort(cmp).find((svc) => institutionOf(svc) === impairedInstitution);
      if (hit) return { cat, svc: hit };
    }
    return null;
  })();
  return { tier, sets, impaired, degraded, vulnerable, allServices, shown, failingSaidAbove, ordinaryLine, missing, hasCustom, catStats, catOrder, impairedInstitution, impairedRow, cmp, priceOf };
}

// ── 4 · X-50, an impact said once, over the open categories (ServicesTab :: impactPlan), verbatim ──
/**
 * @param {Record<string, any[]>} services @param {string[]} catOrder @param {(cat: string) => boolean} isOpen
 * @param {{ impaired: Set<string>, degraded: Set<string>, depReasons: any }} sets @param {(a: any, b: any) => number} cmp
 */
export function impactPlanOf(services, catOrder, isOpen, sets, cmp) {
  const groups = new Map();
  for (const cat of catOrder) {
    if (!isOpen(cat)) continue;
    for (const svc of [...(services[cat] || [])].sort(cmp)) {
      const reason = serviceImpactReason(svc, sets);
      if (!reason?.impact) continue;
      if (!groups.has(reason.impact)) groups.set(reason.impact, []);
      groups.get(reason.impact).push({ svc, reason });
    }
  }
  const plan = new Map();
  for (const rows of groups.values()) {
    if (rows.length < 2) continue;
    rows.forEach(({ svc }, i) => plan.set(svc, { impactShown: i !== 0 }));
  }
  return plan;
}

// ── 5 · one row's reads (serviceComponents.jsx :: ServiceItem) ──
/**
 * @param {any} svc the row as the live tab hands it (its description marked where a crisis stops it)
 * @param {{ impaired: Set<string>, degraded: Set<string>, vulnerable: Set<string>, vulnerableNeeds?: Map<string, unknown[]>, depReasons: any, priceOf?: (svc: any) => import('../../../domain/display/priceWords.js').PriceStep | null }} sets
 * @param {boolean} impactShown
 * @param {any} [record] the page's record: the row's name prints through the door (ServiceItem :: displayName)
 */
export function rowOf(svc, { impaired, degraded, vulnerable, vulnerableNeeds, depReasons, priceOf }, impactShown, record) {
  const name = typeof svc === 'string' ? svc : svc?.name || '';
  const desc = typeof svc === 'object' ? serviceLinePrinted(svc.desc || '') : '';
  const inst = typeof svc === 'object' ? (svc.institution || '') : '';
  const provider = SERVICE_PROVENANCE_SENTINELS.includes(inst) ? '' : inst;
  const isCustom = typeof svc === 'object' && (svc.custom === true || svc.source === 'custom');
  const isImp = impaired?.has(name) || impaired?.has(inst);
  const isDeg = !isImp && (degraded?.has(name) || degraded?.has(inst));
  const isVul = !isImp && !isDeg && (vulnerable?.has(name) || vulnerable?.has(inst));
  // THE OWNER'S WORDS (W2, W3; LOOK HOUSES 10, unit 2): the live row's status word, through the live tab's one function for
  // a mark's word by its needs (`markWordOf`), never the old word.
  const status = isImp ? 'Supply disrupted' : isDeg ? 'Reduced' : isVul ? markWordOf({ vulnerableNeeds }, name, inst) : null;
  const r = serviceImpactReason(svc, { impaired, degraded, depReasons });
  const need = r ? { resource: resourceDisplayName(r.resource), sentence: r.impact && !impactShown ? truncateAtWord(r.impact, 70) : '' } : null;
  const step = priceOf?.(svc) ?? null;
  return { displayName: lineBritish(institutionDisplayNameShownIn(name, record)), desc, provider, isCustom, status, need, price: step && priceLine(step) };
}
import { lineBritish } from '../../../domain/display/servicesLineBritish.js'; // a service's own name in the one spelling (row 335); at the end of the file, so no cited line moves
import { priceLine, pricesShownOf } from '../../../domain/display/priceShown.js'; // at the end of the file, so no cited line moves
