/**
 * proving/institutionsView.js: THE PROVING INSTITUTIONS TAB'S VIEW (LOOK HOUSES 1, 2026-12-11). What the live Institutions
 * tab prints, read through the same exported helpers the live tab calls, for the roll beside it (InstitutionsRoll.jsx). It
 * computes nothing new: every value is a record field, an exported helper's answer, or one of the live tab's own inline
 * derivations mirrored here UNCHANGED.
 *
 * ⚠ THE DOUBLING EXISTS UNTIL THE SWITCH (the fifteenth chair's ruling on F2, 2026-12-05, item 4, with Institutions in
 * Economics' place). The live tab keeps its own copy of each mirrored derivation; the words guard
 * (tests/ui/institutionsRollProves.test.jsx) holds the printed result equal on the fixture towns and a sixty-birth corpus.
 * The mirrored derivations, each named by the live symbol it mirrors in src/components/new/tabs/InstitutionsTab.jsx:
 *   1. `houses` and `fabric` (InstitutionsTab): the roster split by `entry.fabric`: housesAndFabricOf;
 *   2. `sets` (setsWithMarkedHousesWorse over computeChainSets) and `powers` (rosterPowerNames) and each house's roster
 *      `index`: setsOf, rosterOf;
 *   3. `stoppedBy`, `serviceStoppedBy`, `shortBy`, `serviceShortBy`, `markOf` and `ordinaryLine`: marksOf;
 *   4. InstitutionCard's own reads: `seatFaced`, `connection`, `isCustom`, `badge`, the description with its crisis mark,
 *      `status`, and a service door's stopped or short words: houseCardOf, serviceMarkWords.
 * The record's helpers (institutionsWithServices, houseStatus, institutionDescription, institutionBadge,
 * rosterPowerNames) are the live tab's own exports, called as it calls them.
 */
import { computeChainSets } from '../../new/tabHelpers';
import { cardOfficeOf } from '../../../domain/people/cardPowers.js';
import { connectionOf } from '../../../domain/people/seatKeeperDisplay.js';
import { stoppingCrisesOf, rowStoppedBy, rowShortOf, rowMarkText, STOPPED_WORD, SHORT_WORD, markedDescription, ordinaryTimesLine, setsWithMarkedHousesWorse, isVentureMark } from '../../../domain/display/crisisStoppedRow.js';
import { institutionsWithServices, houseStatus, institutionDescription, institutionBadge, rosterPowerNames } from '../../new/tabs/InstitutionsTab.jsx';

/** The live twin this view proves against (the mount walker's PROVING TWIN arm reads it). */
export const PROVING_TWIN = Object.freeze(['src/components/new/tabs/InstitutionsTab.jsx']);

// ── 1 · the roster, split (InstitutionsTab :: entries, houses, fabric) ──
/** @param {any} settlement @param {'owner'|'player'} audience */
export function housesAndFabricOf(settlement, audience) {
  const entries = institutionsWithServices(settlement, { audience });
  return { entries, houses: entries.filter((entry) => !entry.fabric), fabric: entries.filter((entry) => entry.fabric) };
}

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
 * @param {{ settlement: any, sets: any, crisisMark: string|null, audience: 'owner'|'reader' }} ctx
 */
export function houseCardOf({ inst, services, face = null, seatFaced: seatFacedRow = false }, { settlement, sets, crisisMark, audience }) {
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
