/**
 * proving/servicesView.js: THE PROVING SERVICES TAB'S VIEW (LOOK HOUSES 2, 2026-12-11). What the live Services tab prints,
 * read through the same exported helpers the live tab calls, for the bill beside it (ServicesBill.jsx). It computes nothing
 * new: every value is a record field, an exported helper's answer, or one of the live tab's own inline derivations mirrored
 * here UNCHANGED.
 *
 * THE DOUBLING EXISTS UNTIL THE SWITCH (the fifteenth chair's ruling on F2, 2026-12-05, item 4, with Services in Economics'
 * place). The live tab keeps its own copy of each mirrored derivation; the words guard (tests/ui/servicesBillProves.test.jsx)
 * holds the printed result equal on the fixture towns and a sixty-birth corpus. The mirrored derivations, each named by the
 * live symbol it mirrors in src/components/new/tabs/ServicesTab.jsx (and, for a row, serviceComponents.jsx :: ServiceItem):
 *   1. `services` (servicesShownOf by audience): servicesOf;
 *   2. `serviceOrder` and `institutionOf`: serviceOrder, institutionOf;
 *   3. the chain sets (setsWithMarkedHousesWorse over computeChainSets), `allServices`, the crisis marks (`stoppedBy`,
 *      `shortBy`, `shown`, `ordinaryLine`), `missing`, `hasCustom`, `catStats`, `catOrder`, `impairedInstitution` and
 *      `impairedRow`: billOf;
 *   4. `impactPlan` (over the open categories): impactPlanOf;
 *   5. ServiceItem's own reads: the printed name, the description, the provider (no provenance word), the custom mark,
 *      the status word, the need and its impact sentence: rowOf.
 */
import { computeChainSets } from '../../new/tabHelpers';
import { J0 } from '../../new/tabConstants';
import { serviceImpactReason } from '../../new/serviceComponents';
import { truncateAtWord } from '../../../lib/text.js';
import { resourceDisplayName } from '../../../domain/display/resourceDisplayName.js';
import { institutionDisplayName } from '../../../domain/display/institutionDisplayName.js';
import { SERVICE_PROVENANCE_SENTINELS } from '../../../domain/institutionRename.js';
import { servicesShownOf } from '../../../domain/display/townOffers.js';
import { impairedInstitutionOf } from '../../new/deskHostArgs.js';
import { stoppingCrisesOf, rowStoppedBy, rowShortOf, rowMarkText, markedDescription, ordinaryTimesLine, setsWithMarkedHousesWorse } from '../../../domain/display/crisisStoppedRow.js';

/** The live twin this view proves against (the mount walker's PROVING TWIN arm reads it). */
export const PROVING_TWIN = Object.freeze(['src/components/new/tabs/ServicesTab.jsx']);

// ── 1 · the rows this audience is handed (ServicesTab :: services) ──
/** @param {any} settlement @param {any} stored @param {'owner'|'player'} audience */
export const servicesOf = (settlement, stored, audience) => servicesShownOf(settlement, { audience, stored });

// ── 2 · the category's render order (ServicesTab :: serviceOrder, institutionOf), verbatim ──
/** @param {Set<string>} impaired @param {Set<string>} degraded @returns {(a: any, b: any) => number} */
export function serviceOrder(impaired, degraded) {
  const rank = (svc) => {
    const name = typeof svc === 'string' ? svc : svc?.name || '';
    const inst = typeof svc === 'object' ? svc?.institution || '' : '';
    return (impaired.has(name) || impaired.has(inst)) ? 2
      : (degraded.has(name) || degraded.has(inst)) ? 1 : 0;
  };
  return (a, b) => {
    const diff = rank(b) - rank(a);
    if (diff !== 0) return diff;
    const na = typeof a === 'string' ? a : a?.name || '';
    const nb = typeof b === 'string' ? b : b?.name || '';
    return na.localeCompare(nb);
  };
}
/** @param {any} svc */
export const institutionOf = (svc) => (typeof svc === 'object' ? svc?.institution || '' : '');

// ── 3 · the page's reads (ServicesTab, in its order) ──
/** @param {any} settlement @param {Record<string, any[]>} services */
export function billOf(settlement, services) {
  const tier = settlement?.tier || 'town';
  const sets = setsWithMarkedHousesWorse(settlement, computeChainSets(settlement));
  const { impaired, degraded, vulnerable } = sets;
  /** @type {Array<{ cat: string, svc: any, text: string }>} */
  const allServices = [];
  Object.entries(services || {}).forEach(([cat, list]) => {
    (list || []).forEach((svc) => {
      const name = typeof svc === 'string' ? svc : svc.name || '';
      const desc = typeof svc === 'object' ? (svc.desc || '') : '';
      const inst = typeof svc === 'object' ? (svc.institution || '') : '';
      allServices.push({ cat, svc, text: `${name} ${desc} ${inst}`.toLowerCase() });
    });
  });
  const crises = stoppingCrisesOf(settlement);
  const stoppedBy = new Map(allServices.map((s) => [s.svc, typeof s.svc === 'object' ? rowStoppedBy(settlement, 'service', s.svc, crises) : null]));
  const shortBy = new Map(allServices.map((s) => [s.svc, typeof s.svc === 'object' ? rowShortOf(settlement, 'service', s.svc) : null]));
  /** @param {any} svc */
  const shown = (svc) => {
    if (!stoppedBy.get(svc) && !shortBy.get(svc)) return svc;
    return { ...svc, desc: markedDescription(rowMarkText(settlement, 'service', svc, crises), svc.desc) };
  };
  const ordinaryLine = ordinaryTimesLine([...stoppedBy.values()].filter(Boolean), [...shortBy.values()]);
  const missing = (J0[tier] || []).filter((k) => !services?.[k]?.length);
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
  const catOrder = Object.keys(services || {}).filter((k) => services[k]?.length).sort((a, b) => a.localeCompare(b));
  const impairedInstitution = impairedInstitutionOf(services, impaired);
  const cmp = serviceOrder(impaired, degraded);
  const impairedRow = (() => {
    if (!impairedInstitution) return null;
    for (const cat of catOrder) {
      const hit = [...(services[cat] || [])].sort(cmp).find((svc) => institutionOf(svc) === impairedInstitution);
      if (hit) return { cat, svc: hit };
    }
    return null;
  })();
  return { tier, sets, impaired, degraded, vulnerable, allServices, shown, ordinaryLine, missing, hasCustom, catStats, catOrder, impairedInstitution, impairedRow, cmp };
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
 * @param {{ impaired: Set<string>, degraded: Set<string>, vulnerable: Set<string>, depReasons: any }} sets
 * @param {boolean} impactShown
 */
export function rowOf(svc, { impaired, degraded, vulnerable, depReasons }, impactShown) {
  const name = typeof svc === 'string' ? svc : svc?.name || '';
  const desc = typeof svc === 'object' ? (svc.desc || '') : '';
  const inst = typeof svc === 'object' ? (svc.institution || '') : '';
  const provider = SERVICE_PROVENANCE_SENTINELS.includes(inst) ? '' : inst;
  const isCustom = typeof svc === 'object' && (svc.custom === true || svc.source === 'custom');
  const isImp = impaired?.has(name) || impaired?.has(inst);
  const isDeg = !isImp && (degraded?.has(name) || degraded?.has(inst));
  const isVul = !isImp && !isDeg && (vulnerable?.has(name) || vulnerable?.has(inst));
  const status = isImp ? 'Impaired' : isDeg ? 'Reduced' : isVul ? 'Vulnerable' : null;
  const r = serviceImpactReason(svc, { impaired, degraded, depReasons });
  const need = r ? { resource: resourceDisplayName(r.resource), sentence: r.impact && !impactShown ? truncateAtWord(r.impact, 70) : '' } : null;
  return { displayName: institutionDisplayName(name), desc, provider, isCustom, status, need };
}
