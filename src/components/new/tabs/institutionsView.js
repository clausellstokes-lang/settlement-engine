/**
 * institutionsView.js: THE INSTITUTIONS TAB'S VIEW (LOOK HOUSES 1, 2026-12-11; beside the tab since its switch, TABS SWITCH D 1,
 * 2026-12-14, T-19). What the Institutions tab (InstitutionsTab.jsx) prints, read through the record's helpers
 * (institutionsHelpers.js). It computes nothing new: every value is a record field, a helper's answer, or one of the old
 * card stack's own inline derivations, carried here UNCHANGED when the roll was built beside it:
 *   1. `houses` and `fabric`: the roster split by `entry.fabric`: housesAndFabricOf;
 *   2. `sets` (setsWithMarkedHousesWorse over computeChainSets) and `powers` (rosterPowerNames) and each house's roster
 *      `index`: setsOf, rosterOf;
 *   3. `stoppedBy`, `serviceStoppedBy`, `shortBy`, `serviceShortBy`, `markOf` and `ordinaryLine`: marksOf;
 *   4. the house card's own reads (InstitutionsTab.jsx :: InstitutionCard, which the dossier search still mounts):
 *      `seatFaced`, `connection`, `isCustom`, `badge`, the description with its crisis mark, `status`, and a service door's
 *      stopped or short words: houseCardOf, serviceMarkWords.
 * The record's helpers (institutionsWithServices, houseStatus, institutionBadge, rosterPowerNames, from
 * institutionsHelpers.js; institutionDescription, the tab's own, handed to houseCardOf) are called as the card calls them.
 *
 * THE OWNER'S ORDER (E-71 point 2 and E-73 point 2, the owner's words of 2026-12-12; LOOK HOUSES 7, unit H2, with the chair's
 * rulings of the houses' table): the one place the roll departs from the card stack's order, through the one helper
 * (src/design/organic/lookOrder.js), each name as the roll prints it. In each roll the categories A to Z by the printed word
 * and the houses A to Z by the printed label inside; a house's Backs and Services A to Z by the printed name; the Backs
 * editor's powers A to Z on the page, the stored choice still written in the roster's order (content is not order).
 */
import { computeChainSets } from '../tabHelpers';
import { cardOfficeOf } from '../../../domain/people/cardPowers.js';
import { connectionOf } from '../../../domain/people/seatKeeperDisplay.js';
import { stoppingCrisesOf, rowStoppedBy, rowShortOf, rowMarkText, STOPPED_WORD, SHORT_WORD, markedDescription, ordinaryTimesLine, setsWithMarkedHousesWorse, isVentureMark } from '../../../domain/display/crisisStoppedRow.js';
import { institutionsWithServices, houseStatus, institutionBadge, rosterPowerNames } from './institutionsHelpers.js';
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

// ── 2 · the chain sets, the editor's powers and the roster (InstitutionsTab :: sets, powers, roster) ──
/** @param {any} settlement */
export const setsOf = (settlement) => setsWithMarkedHousesWorse(settlement, computeChainSets(settlement || {}));
/** @param {any} settlement */
export function rosterOf(settlement) {
  return { powers: rosterPowerNames(settlement), roster: Array.isArray(settlement?.institutions) ? settlement.institutions : [] };
}

// ── 3 · the crisis marks (InstitutionsTab :: stoppedBy … ordinaryLine) ──
/** @param {any} settlement @param {Array<{ inst: any, services: any[] }>} entries */
export function marksOf(settlement, entries) {
  const crises = stoppingCrisesOf(settlement);
  const stoppedBy = new Map(entries.map(({ inst }) => [inst, rowStoppedBy(settlement, 'house', inst, crises)]));
  const serviceStoppedBy = new Map(entries.flatMap(({ services }) => services.map((svc) => [svc, rowStoppedBy(settlement, 'service', svc, crises)])));
  const shortBy = new Map(entries.map(({ inst }) => [inst, rowShortOf(settlement, 'house', inst)]));
  const serviceShortBy = new Map(entries.flatMap(({ services }) => services.map((svc) => [svc, rowShortOf(settlement, 'service', svc)])));
  const markOf = (inst) => (stoppedBy.get(inst) || shortBy.get(inst) ? rowMarkText(settlement, 'house', inst) : null);
  const ordinaryLine = ordinaryTimesLine([...stoppedBy.values(), ...serviceStoppedBy.values()].filter(Boolean), [...shortBy.values(), ...serviceShortBy.values()]);
  return { serviceStoppedBy, serviceShortBy, markOf, ordinaryLine };
}

// ── 4 · one card's reads (InstitutionsTab :: InstitutionCard) ──
/**
 * @param {{ inst: any, services: any[], face?: any, seatFaced?: boolean }} entry
 * @param {{ settlement: any, sets: any, crisisMark: string|null, audience: 'owner'|'reader', institutionDescription: Function }} ctx
 *   `institutionDescription` is the tab's own (InstitutionsTab.jsx), handed in: the tab imports this view, so the view
 *   imports nothing back from it (tests/architecture/layerBoundaries.test.js).
 */
export function houseCardOf({ inst, services, face = null, seatFaced: seatFacedRow = false }, { settlement, sets, crisisMark, audience, institutionDescription }) {
  const seatFaced = seatFacedRow && !!face && !!cardOfficeOf(face);
  const connection = face && face.name ? connectionOf(face, settlement, seatFaced) : { name: '', tail: '' };
  const isCustom = inst.source === 'custom' || inst.isCustom === true;
  const badge = institutionBadge(inst);
  const shownDesc = institutionDescription(inst, settlement, { audience });
  const description = crisisMark ? markedDescription(crisisMark, shownDesc) : shownDesc;
  return { connection, isCustom, badge, description, status: houseStatus(services, sets) };
}
/** A service door's words after its name (InstitutionCard's stopped span), or null. */
export function serviceMarkWords(svc, serviceStoppedBy, serviceShortBy) {
  const stopped = serviceStoppedBy?.get(svc); const short = serviceShortBy?.get(svc);
  if (!(stopped || (short && !isVentureMark(short)))) return null;
  return ` (${[stopped ? STOPPED_WORD[stopped] : null, short && !isVentureMark(short) ? SHORT_WORD : null].filter(Boolean).join(', ')})`;
}
