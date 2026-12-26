/**
 * servicesView.js: THE SERVICES TAB'S VIEW (LOOK HOUSES 2, 2026-12-11; moved beside the tab at its switch, T-19 of the
 * twentieth chair). What the Services tab (ServicesTab.jsx) prints, read through the exported helpers the old tab called;
 * each derivation below is the old tab's own, carried unchanged but for the owner's order:
 *   1. `services` (servicesShownOf by audience): servicesOf;
 *   2. `institutionOf`: institutionOf;
 *   3. `allServices`, each row's mark and pill (domain/display/supplyShown.js), `shown`, `ordinaryLine`, `missing`, `hasCustom`,
 *      each category's count, `catOrder`, `impairedInstitution` and `impairedRow`: billOf;
 *   4. a row's own reads: the printed name, the description, the provider (no provenance word), the custom mark, the pill
 *      and the price (domain/display/priceShown.js): rowOf.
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
import { J0, Ts } from '../tabConstants';
import { tokenCase } from '../labelLadder.js';
import { compareNames, orderByName } from '../../../design/organic/lookOrder.js';
import { institutionDisplayNameShownIn } from '../../../domain/display/institutionDisplayNameShown.js';
import { SERVICE_PROVENANCE_SENTINELS } from '../../../domain/institutionRename.js';
import { servicesShownOf } from '../../../domain/display/townOffers.js';
import { impairedInstitutionOf } from '../deskHostArgs.js';
import { stoppingCrisesOf, rowStoppedBy, markedDescription, ordinaryTimesLine } from '../../../domain/display/crisisStoppedRow.js';
import { rowMarkText, rowStateOf, supplyCounts, supplyOfRow } from '../../../domain/display/supplyShown.js';
import { VENTURE_MARKS } from '../../../domain/facts/supplyStory.js';

/** The failing mark's own first word, for a later row of the same house on one tab (X-50). */
export const FAILING_MARK_AGAIN = `${VENTURE_MARKS.failing.split(':')[0]}.`;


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
  const marks = new Map(allServices.map((s) => [s.svc, typeof s.svc === 'object' ? rowMarkText(settlement, 'service', s.svc, crises) : null]));
  const markOf = (/** @type {any} */ svc) => marks.get(svc) ?? null;
  const markedFrom = new WeakMap(); // a marked row -> the row it was made of, which the price and the pill are read from
  /** @param {any} svc @param {Set<any>} [again] the rows whose failing house has said its whole mark above (`failingSaidAbove`) */
  const shown = (svc, again) => {
    if (!markOf(svc) || priceOf(svc)?.saysLack) return svc; // a lack that the price's reason says is said there
    const marked = { ...svc, desc: markedDescription(again?.has(svc) ? FAILING_MARK_AGAIN : markOf(svc), serviceLinePrinted(svc.desc, settlement)) };
    markedFrom.set(marked, svc);
    return marked;
  };
  /** "Trade dependent" beside the name of a service that depends on an input brought in; null for any other. @param {any} svc */
  const pillOf = (svc) => supplyOfRow(settlement, 'service', markedFrom.get(svc) ?? svc, crises)?.pill ?? null;
  const prices = pricesSaidOf(settlement);
  /** What an entry says of its price; null where it has none. @param {any} svc */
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
  const ordinaryLine = ordinaryTimesLine(
    /** @type {string[]} */ (allServices.map((s) => rowStoppedBy(settlement, 'service', s.svc, crises)).filter(Boolean)),
    allServices.some((s) => !!supplyOfRow(settlement, 'service', s.svc, crises)?.mark),
  );
  const missing = orderByName((J0[tier] || []).filter((k) => !services?.[k]?.length), (k) => Ts[k]?.label ?? '');
  const hasCustom = allServices.some((s) => typeof s.svc === 'object' && (s.svc.custom === true || s.svc.source === 'custom'));
  /** @type {Record<string, { total: number, counts: ReturnType<typeof supplyCounts> }>} */
  const catStats = Object.fromEntries(Object.entries(services || {}).map(([cat, list]) => [cat, {
    total: list?.length || 0, counts: supplyCounts((list || []).map((svc) => rowStateOf(settlement, 'service', svc, crises))),
  }]));
  const catOrder = orderByName(Object.keys(services || {}).filter((k) => services[k]?.length), categoryLabelOf);
  const impairedInstitution = impairedInstitutionOf(settlement, services);
  const impairedRow = (() => {
    if (!impairedInstitution) return null;
    for (const cat of catOrder) {
      const hit = [...(services[cat] || [])].sort(cmp).find((svc) => institutionOf(svc) === impairedInstitution);
      if (hit) return { cat, svc: hit };
    }
    return null;
  })();
  return { tier, allServices, shown, failingSaidAbove, ordinaryLine, missing, hasCustom, catStats, catOrder, impairedInstitution, impairedRow, cmp, priceOf, pillOf };
}

// ── 4 · one row's reads ──
/**
 * @param {any} svc the row as the bill hands it (its description marked where a crisis stops it, or it lacks what it needs)
 * @param {{ priceOf?: (svc: any) => import('../../../domain/display/priceShown.js').PriceSaid | null, pillOf?: (svc: any) => string | null }} reads the bill's own
 * @param {any} [record] the page's record: the row's name prints through the door
 */
export function rowOf(svc, { priceOf, pillOf }, record) {
  const name = typeof svc === 'string' ? svc : svc?.name || '';
  const desc = typeof svc === 'object' ? serviceLinePrinted(svc.desc || '', record) : '';
  const inst = typeof svc === 'object' ? (svc.institution || '') : '';
  const provider = SERVICE_PROVENANCE_SENTINELS.includes(inst) ? '' : inst;
  const isCustom = typeof svc === 'object' && (svc.custom === true || svc.source === 'custom');
  return { displayName: lineBritish(institutionDisplayNameShownIn(name, record)), desc, provider, isCustom, status: pillOf?.(svc) ?? null, price: priceOf?.(svc)?.line ?? null };
}
import { lineBritish } from '../../../domain/display/servicesLineBritish.js'; // a service's own name in the one spelling (row 335); at the end of the file, so no cited line moves
import { pricesSaidOf } from '../../../domain/display/priceShown.js'; // at the end of the file, so no cited line moves
