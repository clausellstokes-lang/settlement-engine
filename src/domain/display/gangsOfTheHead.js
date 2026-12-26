/**
 * domain/display/gangsOfTheHead.js: A GANG HOUSE THAT BACKS THE POWER AT THE HEAD OF THE CRIME IS NO RIVAL OF IT
 * (ROUND 2, 2026-12-25; docs/chair/2026-12-25/round-2/again-defence.md, class 3, the chair's word).
 *
 * The Defence page said that rival gangs contest the ground of a criminal power, while Institutions printed that power on the
 * gangs' "Backs" line and People gave their head a rank in it. One reading of the page's own lists answers it: the gangs serve
 * the head where one criminal power stands and every gang house backs it, or has a keeper who is one of its members.
 *
 * It is asked where a page is printed and never where a settlement is born, so no draw moves: who backs whom is not known when
 * the crime is drawn. The structure's key and label stay. Pure: no draw, no clock, no write.
 * @enforced-by tests/domain/coherence/round2Defence.test.js
 */
import { criminalSeatGoverns, criminalSeatsNotGoverning, gangHousesOf } from '../crimeSignal.js';
import { houseBacksOnPageOf } from '../dossier/powerSupport.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { weighedRecord } from '../seat/governmentRecord.js';

/** @typedef {{ institution?: { key?: unknown } | null, memberships?: ReadonlyArray<{ power?: unknown } | null> | null } | null} Person */

/**
 * Whether every gang house here serves the one criminal power. False where no such power stands, where two do, or where no gang house stands.
 * @param {unknown} settlement @returns {boolean}
 */
export function gangsServeTheHead(settlement) {
  const r = /** @type {any} */ (settlement);
  const seats = weighedRecord(r)?.powerStructure?.factions || [];
  const free = criminalSeatsNotGoverning(seats); const governs = criminalSeatGoverns(seats);
  if (free.length + (governs ? 1 : 0) !== 1) return false;
  const head = String((governs ? seats.find((/** @type {{ isGoverning?: unknown } | null} */ f) => f?.isGoverning === true) : free[0])?.faction ?? '');
  const gangs = liveInstitutions(r).filter((i) => gangHousesOf([i]) > 0).map((i) => String(/** @type {{ name?: unknown }} */ (i)?.name ?? ''));
  if (!head || !gangs.length) return false;
  const backs = houseBacksOnPageOf(r);
  const people = /** @type {ReadonlyArray<Person>} */ (Array.isArray(r?.npcs) ? r.npcs : []);
  return gangs.every((house) => (backs.get(house) || []).some((b) => b.faction === head)
    || people.some((p) => p?.institution?.key === house && (p.memberships || []).some((m) => m?.power === head)));
}

/**
 * A reading of the facts for a page: rival rings stand only where the gangs do not serve the head.
 * @template {object} T @param {T} facts @param {unknown} settlement @returns {T}
 */
export function rivalsAsPrinted(facts, settlement) {
  const read = /** @type {{ rivalRings?: boolean }} */ (facts);
  return /** @type {T} */ (Object.defineProperties({}, {
    ...Object.getOwnPropertyDescriptors(facts),
    rivalRings: { enumerable: true, get: () => (read.rivalRings === true && gangsServeTheHead(settlement) ? false : read.rivalRings) },
  }));
}
