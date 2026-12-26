/**
 * new/tabs/resourcesView.js: THE RESOURCES TAB'S VIEW (LOOK LEDGER 1, 2026-12-11; beside the tab since the switch, TABS SWITCH
 * A 2, 2026-12-14). What the Resources tab prints, read through the same exported helpers the old tab called, for the tab
 * beside it (ResourcesTab.jsx). It computes nothing new: every value is a record field, an exported helper's answer, or one
 * of the old tab's own inline derivations, carried UNCHANGED but for the owner's order:
 *   1. the grade groups and their sort (`byRes`, `unexploited` … `famineFailed`): exploitationOf;
 *   2. the card's colours (the four `borderLeft` rules of `ResourceChainCard`, the siege's rule): cardStripeOf;
 *   3. the strengths' sort (the header's `economicStrengths` sort): strengthsOf;
 *   4. the grounds' sets (the Nearby Resources IIFE: abundant, available, depleted, customSet, fmtKey) and the section's own condition: groundsOf;
 *   5. the gap's colour by severity (`gc`): gapStripeOf;
 *   6. the exports' sort by value then good (`vOrder`) and the value's colour (`valColor`): exportsOf, valColor.
 */
import { strengthsShown } from '../../../domain/display/strengthsShown.js';
import { exportPotentialShown } from '../../../domain/display/exportPotentialShown.js';
import { swatch } from '../../../design/tokens.js';
import { RESOURCE_DISPLAY_LABELS, resourceDisplayName } from '../../../domain/display/resourceDisplayName.js';
import { plainGoodName } from '../../../domain/display/tradeListDisplay.js';
import { orderByName } from '../../../design/organic/lookOrder.js';
import { exploitationGroupsShown } from '../../../domain/display/validationOnPage.js';
import { resourcesByState } from '../../../domain/display/resourcesSaid.js';
import { goodNamePrinted } from '../../../domain/display/goodNamesPrinted.js';
import { printedName } from '../../../domain/display/printedNames.js';

/** ResourcesTab :: valColor, unchanged (the value's colour, drawn only as a stripe under the accent that draws one). */
export const valColor = (v) => (v === 'high' ? swatch['#1A5A28'] : v === 'medium' ? swatch['#A0762A'] : swatch['#6B5340']);

// ── 1 · the grade groups (ResourcesTab :: shown, byRes, the four sorted lists) ──
/** @param {any} r */
export function exploitationOf(r) {
  const shown = exploitationGroupsShown(r);
  // THE STAGES KEEP THEIR SEQUENCE, A to Z by the name each card prints inside a stage (the owner's word of 2026-12-12;
  // E-71 point 2 (e), E-73 point 2 (e)); the live tab orders a stage by the record's key.
  const byName = (list) => orderByName(list, (x) => plainGoodName(resourceDisplayName(x.card.rawResource)));
  return {
    unexploited: byName(shown.unexploited),
    partial: byName(shown.partial),
    full: byName(shown.full),
    failed: byName(shown.failed),
  };
}

// ── 2 · the card's colour (ResourceChainCard's borderLeft, by stage; a full card under a siege takes the danger rule) ──
/**
 * Each colour is the live card's exact value through the swatchbook (the sanctioned route for a raw colour). The failed
 * card's colour has no swatch, and the swatchbook is a shared file this lane does not edit: the failed card is handed no
 * colour (null), so under an accent that draws today's stripe it draws none (named in STATE; under the chair's accent no
 * card draws one).
 * @param {'unexploited'|'failed'|'partial'|'full'} stage @param {boolean} [besieged]
 */
export function cardStripeOf(stage, besieged = false) {
  if (stage === 'unexploited') return swatch['#B8860B'];
  if (stage === 'failed') return null;
  if (stage === 'partial') return swatch['#5A6A1A'];
  return besieged ? swatch.danger : swatch['#1A5A28'];
}

// ── 3 · the strengths (the terrain head's sort) ──
/** @param {any} r the settlement @returns {string[]} */
export const strengthsOf = (r) => orderByName(strengthsShown(r), (x) => String(x || '')); // A to Z (the owner's word of 2026-12-12)

// ── 4 · the grounds (the Nearby Resources IIFE, unchanged) ──
/** @param {any} r */
export function groundsOf(r) {
  const res = r?.resourceAnalysis;
  const { abundant, available, depleted } = resourcesByState(r);
  const shown = abundant.length + available.length + depleted.length > 0 || res?.availableResources?.length > 0;
  const customSet = new Set(r?.config?.nearbyResourcesCustom || []);
  const fmtKey = (rk) => ((!customSet.has(rk) && Object.hasOwn(RESOURCE_DISPLAY_LABELS, rk)) ? resourceDisplayName(rk) : rk.replace(/_/g, ' ').replace(/\b./g, (c) => c.toUpperCase()));
  // Each roll A to Z by the name it prints (the owner's word of 2026-12-12); the live tab orders them by the record's key.
  return { shown, abundant: orderByName(abundant, fmtKey), available: orderByName(available, fmtKey), depleted: orderByName(depleted, fmtKey), custom: customSet, fmtKey };
}

// ── 5 · the gap's colour (ResourcesTab :: gc) ──
/** @param {string} sev */
export const gapStripeOf = (sev) => (sev === 'high' ? swatch.danger : sev === 'medium' ? swatch['#A0762A'] : swatch['#6B5340']);

// ── 6 · the exports (ResourcesTab :: the Export Potential sort) ──
/** @param {any} res @param {any} [r] the settlement, for the note on a material that is finished here after all */
export function exportsOf(res, r = null) {
  if (!(res.exports?.length > 0)) return [];
  // A to Z by the name each entry prints (the owner's word of 2026-12-12): the page prints no value (E-71 point 2 (e)).
  return orderByName(r ? exportPotentialShown(r) : res.exports, (e) => exportNamed(e, r));
}
/** An export's name as the page prints it, each good of it by its printed name. @param {any} e @param {any} r the settlement @returns {string} */
export const exportNamed = (e, r) => String(e.product || e.good || e.name || '').split(', ').map((g) => printedName(goodNamePrinted(g, r))).join(', ');
