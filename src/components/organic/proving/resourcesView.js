/**
 * proving/resourcesView.js: THE PROVING RESOURCES TAB'S VIEW (LOOK LEDGER 1, 2026-12-11). What the live Resources tab
 * prints, read through the same exported helpers the live tab calls, for the ledger beside it (ResourcesLedger.jsx). It
 * computes nothing new: every value is a record field, an exported helper's answer, or one of the live tab's own inline
 * derivations mirrored here UNCHANGED.
 *
 * THE DOUBLING EXISTS UNTIL THE SWITCH (the fifteenth chair's ruling on F2, item 4, carried from Economics' twin). The
 * live tab keeps its own copy of each mirrored derivation; the words guard (tests/ui/resourcesLedgerProves.test.jsx) holds
 * the printed result equal on the fixture towns, the sixty-birth corpus and the hand-built cases. The mirrored
 * derivations, each named by the live symbol it mirrors in src/components/new/tabs/ResourcesTab.jsx:
 *   1. the grade groups and their sort (`byRes`, `unexploited` … `famineFailed`): exploitationOf;
 *   2. the card's colours (the four `borderLeft` rules of `ResourceChainCard`, the siege's rule): cardStripeOf;
 *   3. the strengths' sort (the header's `economicStrengths` sort): strengthsOf;
 *   4. the grounds' sets (the Nearby Resources IIFE: allRes, implied, depleted, abundant, customSet, fmtKey, besieged,
 *      provenChips) and the section's own condition: groundsOf;
 *   5. the gap's colour by severity (`gc`): gapStripeOf;
 *   6. the exports' sort by value then good (`vOrder`) and the value's colour (`valColor`): exportsOf, valColor.
 */
import { swatch } from '../../../design/tokens.js';
import { RESOURCE_DISPLAY_LABELS, resourceDisplayName } from '../../../domain/display/resourceDisplayName.js';
import { plainGoodName } from '../../../domain/display/tradeListDisplay.js';
import { orderByName } from '../../../design/organic/lookOrder.js';
import { exploitationGroupsShown } from '../../../domain/display/validationOnPage.js';
import { tradeStoppedHere } from '../../../domain/display/chainStateShown.js';
import { impliedGroundsOnPage } from '../../../domain/facts/houseInputAtHand.js';

/** The live twin this view proves against (the mount walker's PROVING TWIN arm reads it). */
export const PROVING_TWIN = Object.freeze(['src/components/new/tabs/ResourcesTab.jsx']);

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
  return besieged ? swatch['#8B1A1A'] : swatch['#1A5A28'];
}

// ── 3 · the strengths (the terrain head's sort) ──
/** @param {any} res @returns {string[]} */
export const strengthsOf = (res) => (res.economicStrengths?.length > 0 ? orderByName(res.economicStrengths, (x) => String(x || '')) : []); // A to Z (the owner's word of 2026-12-12)

// ── 4 · the grounds (the Nearby Resources IIFE, unchanged) ──
/** @param {any} r */
export function groundsOf(r) {
  const res = r?.resourceAnalysis;
  const there = impliedGroundsOnPage(r);
  const shown = r?.config?.nearbyResources?.length > 0 || res?.availableResources?.length > 0 || there.there.length > 0 || there.used.length > 0;
  const allRes = [...(r?.config?.nearbyResources || [])].sort();
  const implied = impliedGroundsOnPage(r);
  const depleted = [...new Set([...(r?.config?.nearbyResourcesDepleted || []), ...implied.used])].sort();
  const abundant = allRes.filter((rk) => !depleted.includes(rk));
  const customSet = new Set(r?.config?.nearbyResourcesCustom || []);
  const fmtKey = (rk) => ((!customSet.has(rk) && Object.hasOwn(RESOURCE_DISPLAY_LABELS, rk)) ? RESOURCE_DISPLAY_LABELS[rk] : rk.replace(/_/g, ' ').replace(/\b./g, (c) => c.toUpperCase()));
  const besieged = tradeStoppedHere(r);
  const proven = implied.there.filter((rk) => !allRes.includes(rk)).sort();
  // Each roll A to Z by the name it prints (the owner's word of 2026-12-12); the live tab orders them by the record's key.
  return { shown, depleted: orderByName(depleted, fmtKey), abundant: orderByName(abundant, fmtKey), proven: orderByName(proven, fmtKey), besieged, custom: customSet, fmtKey };
}

// ── 5 · the gap's colour (ResourcesTab :: gc) ──
/** @param {string} sev */
export const gapStripeOf = (sev) => (sev === 'high' ? swatch['#8B1A1A'] : sev === 'medium' ? swatch['#A0762A'] : swatch['#6B5340']);

// ── 6 · the exports (ResourcesTab :: the Export Potential sort) ──
/** @param {any} res */
export function exportsOf(res) {
  if (!(res.exports?.length > 0)) return [];
  // A to Z by the name each entry prints (the owner's word of 2026-12-12): the page prints no value (E-71 point 2 (e)).
  return orderByName(res.exports, (e) => String(e.product || e.good || e.name || ''));
}
