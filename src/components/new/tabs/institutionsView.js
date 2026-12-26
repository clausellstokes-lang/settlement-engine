/**
 * institutionsView.js: THE INSTITUTIONS TAB'S VIEW (LOOK HOUSES 1, 2026-12-11; beside the tab since its switch, TABS SWITCH D 1,
 * 2026-12-14, T-19). What the Institutions tab (InstitutionsTab.jsx) prints, read through the record's helpers
 * (institutionsHelpers.js). It computes nothing new: every value is a record field, a helper's answer, or one of the old
 * card stack's own inline derivations, carried here UNCHANGED when the roll was built beside it:
 *   1. `houses` and `fabric`: the roster split by `entry.fabric`: housesAndFabricOf;
 *   2. `powers` (rosterPowerNames) and each house's roster `index`: rosterOf;
 *   3. each house's mark and pill and each service's one word, as `supplyShown.js` says them, and `ordinaryLine`: marksOf;
 *   4. the house card's own reads (InstitutionsTab.jsx :: InstitutionCard, which the dossier search still mounts):
 *      `seatFaced`, `connection`, `isCustom`, `badge` and the description with its mark: houseCardOf.
 * The record's helpers (institutionsWithServices, institutionBadge, rosterPowerNames, from
 * institutionsHelpers.js; institutionDescription, the tab's own, handed to houseCardOf) are called as the card calls them.
 *
 * THE OWNER'S ORDER (E-71 point 2 and E-73 point 2, the owner's words of 2026-12-12; LOOK HOUSES 7, unit H2, with the chair's
 * rulings of the houses' table): the one place the roll departs from the card stack's order, through the one helper
 * (src/design/organic/lookOrder.js), each name as the roll prints it. In each roll the categories A to Z by the printed word
 * and the houses A to Z by the printed label inside; a house's Backs and Services A to Z by the printed name; the Backs
 * editor's powers A to Z on the page, the stored choice still written in the roster's order (content is not order).
 */
import { cardOfficeOf } from '../../../domain/people/cardPowers.js';
import { connectionOf } from '../../../domain/people/seatKeeperDisplay.js';
import { descOfOrdinaryTimes } from '../../../domain/display/institutionDescShown.js';
import { stoppingCrisesOf, rowStoppedBy, markedDescription, ordinaryTimesLine } from '../../../domain/display/crisisStoppedRow.js';
import { rowMarkText, rowWordOf, supplyOfHouse, supplyOfRow } from '../../../domain/display/supplyShown.js';
import { institutionsWithServices, institutionBadge, rosterPowerNames } from './institutionsHelpers.js';
import { tokenCase } from '../labelLadder.js';
import { powerSentenceName } from '../../../domain/display/powerSentenceName.js';
import { institutionHouseLabelShownIn } from '../../../domain/display/institutionDisplayNameShown.js';
import { orderByGroup, orderByName } from '../../../design/organic/lookOrder.js';

// ── 1 · the roster, split (InstitutionsTab :: entries, houses, fabric), in the owner's order ──
/** A house as the roll orders it: its Backs and Services A to Z by the printed name. @param {any} settlement */
const orderedHouseIn = (settlement) => (/** @type {any} */ entry) => ({ ...entry,
  backs: orderByName(entry.backs || [], (back) => powerSentenceName(back.faction)),
  services: orderByName(entry.services || [], (svc) => institutionHouseLabelShownIn(svc.name, settlement)) });
/** One roll by its printed category word, then A to Z by the printed label. @param {any[]} roll @param {any} settlement */
const orderedRoll = (roll, settlement) => orderByGroup(roll, { groupOf: (entry) => (entry.category ? tokenCase(entry.category) : ''), nameOf: (entry) => entry.label })
  .flatMap((group) => group.members).map(orderedHouseIn(settlement));
/** @param {any} settlement @param {'owner'|'player'} audience */
export function housesAndFabricOf(settlement, audience) {
  const entries = institutionsWithServices(settlement, { audience });
  return { entries, houses: orderedRoll(entries.filter((entry) => !entry.fabric), settlement), fabric: orderedRoll(entries.filter((entry) => entry.fabric), settlement) };
}
/** The Backs editor's powers as the page shows them, A to Z (the stored choice keeps the roster's order). @param {string[]} powers */
export const shownPowersOf = (powers) => orderByName(powers, (name) => name);

// ── 2 · the editor's powers and the roster (InstitutionsTab :: powers, roster) ──
/** @param {any} settlement */
export function rosterOf(settlement) {
  return { powers: rosterPowerNames(settlement), roster: Array.isArray(settlement?.institutions) ? settlement.institutions : [] };
}

// ── 3 · the marks, the pills and the one words (`supplyShown.js`), and the tab's one head line ──
/** @param {any} settlement @param {Array<{ inst: any, services: any[] }>} entries */
export function marksOf(settlement, entries) {
  const crises = stoppingCrisesOf(settlement);
  const rows = /** @type {Array<['house' | 'service', any]>} */ (entries.flatMap(({ inst, services }) => [['house', inst], ...services.map((svc) => ['service', svc])]));
  const stopped = rows.map(([kind, row]) => rowStoppedBy(settlement, kind, row, crises)).filter(Boolean);
  return {
    markOf: (inst) => rowMarkText(settlement, 'house', inst, crises),
    pillOf: (inst) => supplyOfHouse(settlement, inst?.name)?.pill ?? null,
    wordOf: (svc) => rowWordOf(settlement, 'service', svc, crises),
    ordinaryLine: ordinaryTimesLine(/** @type {string[]} */ (stopped), rows.some(([kind, row]) => !!supplyOfRow(settlement, kind, row, crises)?.mark)),
  };
}

// ── 4 · one card's reads (InstitutionsTab :: InstitutionCard) ──
/**
 * @param {{ inst: any, face?: any, seatFaced?: boolean }} entry
 * @param {{ settlement: any, crisisMark: string|null, audience: 'owner'|'reader', institutionDescription: Function }} ctx
 *   `institutionDescription` is the tab's own (InstitutionsTab.jsx), handed in: the tab imports this view, so the view
 *   imports nothing back from it (tests/architecture/layerBoundaries.test.js).
 */
export function houseCardOf({ inst, face = null, seatFaced: seatFacedRow = false }, { settlement, crisisMark, audience, institutionDescription, ordinary = false }) {
  const seatFaced = seatFacedRow && !!face && !!cardOfficeOf(face);
  const connection = face && face.name ? connectionOf(face, settlement, seatFaced) : { name: '', tail: '' };
  const isCustom = inst.source === 'custom' || inst.isCustom === true;
  const badge = institutionBadge(inst);
  const shownDesc = institutionDescription(inst, settlement, { audience });
  const description = crisisMark ? markedDescription(crisisMark, descOfOrdinaryTimes(shownDesc, settlement, { audience })) : ordinary && shownDesc ? descOfOrdinaryTimes(shownDesc, settlement, { audience }) : shownDesc;
  return { connection, isCustom, badge, description };
}
