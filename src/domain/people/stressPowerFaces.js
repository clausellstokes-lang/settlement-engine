/**
 * domain/people/stressPowerFaces.js — THE ONE READER of data/stressPowerFaces.js (COHERENCE-POWERS item 3): which row
 * of the table a power on the roster answers to, and the declared line the page prints where a power by its nature has
 * no single voice. Pure over the record; reads `stress` and the power's row, writes nothing (no new key).
 */
import { STRESS_POWER_FACES } from '../../data/stressPowerFaces.js';
import { nameOf } from '../rulingPower.js';
import { membersByRank, rankIn } from './membership.js';
import { dmFaceOf } from '../facts/powerKind.js';
import { bornNameOf } from '../../data/basePowerNames.js'; // POWER LAW 5: a base power's new name reads as its old name
import { seatOfRecord } from '../seat/seatRead.js';
import { gridPowerOf } from '../../data/governmentGrid.js';
import { factionArchetype } from '../factionArchetypes.js';
import { isBlocOrMovement } from '../factions/rulerPlace.js';
import { rulingBodyOf } from '../facts/rulingBody.js';

/** The roster's own landed powers (stressFactions.js's succession_void arm lifts exactly these), never a claimant. */
const LANDED_ROSTER = Object.freeze(['Noble Families', 'Noble Houses', 'Landed Gentry', 'Manor Household']);

/** @param {unknown} v @returns {Record<string, unknown>} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Record<string, unknown>} */ (v) : {});
/** A roster row's display name (rulingPower.js :: nameOf). @param {Record<string, unknown>} f @returns {string} */
const nameOfRow = (f) => nameOf(/** @type {import('../rulingPower.js').RulingFaction} */ (/** @type {unknown} */ (f)));

/**
 * The stress types the record carries (its `stress` entry or entries).
 * @param {unknown} settlement @returns {Set<string>}
 */
export function stressTypesOf(settlement) {
  const raw = rec(settlement).stress;
  const entries = Array.isArray(raw) ? raw : raw ? [raw] : [];
  return new Set(entries.map((e) => String(rec(e).type || '')).filter(Boolean));
}

/**
 * The table's row for one power of the roster, or null: a row whose stress the town carries and whose power is this
 * one by name, or, for a pool-drawn claimant, by the `category` the stress step writes on it (stressFactions.js ::
 * pushPoolNamed) — not the roster's own, not a density rival, not the ruler.
 * @param {unknown} settlement @param {unknown} faction the power's roster row
 * @returns {import('../../data/stressPowerFaces.js').StressPowerFace | null}
 */
export function stressPowerRowOf(settlement, faction) {
  const f = rec(faction);
  const name = nameOfRow(f);
  if (!name) return null;
  const governs = f.isGoverning === true;
  if (governs && !seatOfRecord(settlement)) return null; // an old council; a crisis's own power that holds the seat keeps its face
  const stresses = stressTypesOf(settlement);
  // POINT 124b K3 (A4): a power the DM renamed answers by the rows its old name answered to (`facts/powerKind.js`); K3-2 (7):
  // the positions are owner-only (`kind.dmFace`), so a served record answers by the new name
  const stored = dmFaceOf(f);
  const named = stored ? new Set(stored) : faceRowsOfName(name);
  let byKind = null; // R123: a row that names the power goes before one of its kind (the old faith beside a fractured realm)
  for (let i = 0; i < STRESS_POWER_FACES.length; i += 1) {
    const row = STRESS_POWER_FACES[i];
    if (!stresses.has(row.stress) || !named.has(i)) continue;
    if (row.power) return row;
    if (!byKind && !governs && row.archetype && !f.contestsNiche && f.category === row.archetype) byKind = row;
  }
  return byKind;
}

/**
 * The rows of the faces table a power's NAME answers to, by position: a row naming this power, or a row of a pool-drawn
 * claimant's archetype where the name is not one of the roster's own landed powers. The name's half of
 * `stressPowerRowOf`'s match, read alone by the rename's kind writer (`factionRename.js`, POINT 124b K3), which stores it.
 * @param {string} name @returns {Set<number>}
 */
export function faceRowsOfName(name) {
  /** @type {Set<number>} */
  const rows = new Set();
  STRESS_POWER_FACES.forEach((row, i) => {
    if (row.power ? row.power === bornNameOf(name) : (row.archetype && !LANDED_ROSTER.includes(bornNameOf(name)))) rows.add(i);
  });
  return rows;
}

/** What the page says of a major power that has nobody on it and no line of its own: one line for all of them. */
export const NOBODY_SPEAKS_LINE = 'No one person speaks for it here.';

/** Does anybody lead this power? Nobody leads two (the owner's word of 2026-12-24), so one with people on the page may have nobody first. */
const hasAFirst = (/** @type {any[]} */ npcs, /** @type {string} */ power) => rankIn(membersByRank(npcs, power)[0], power) === 1;

/**
 * What the page prints in place of a power's people: its own declared line, else, for a major power (never a bloc or a movement, which
 * lean on one), the one line for all of them. It is worked out from the record the page holds and from nothing else. A record whose
 * cards carry no memberships (an old save) says nothing, and so does a seat whose government is one person's.
 * A READER'S FACE NEVER SAYS IT (ROUND 3, COPIES): the people a reader is shown are not all the people there are, so that nobody speaks for
 * a power is no more than a guess there. It is said of no power on that face, whoever stands behind it.
 * @param {unknown} settlement @param {string} power the power's display name @param {{ reader?: boolean }} [face] @returns {string}
 */
export function leaderlessLineOf(settlement, power, { reader = false } = {}) {
  const own = ownLeaderlessLineOf(settlement, power);
  if (own) return own;
  if (reader) return '';
  const listed = rec(rec(settlement).powerStructure).factions;
  const faction = rec((Array.isArray(listed) ? listed : []).find((f) => nameOfRow(rec(f)) === power));
  if (isBlocOrMovement(faction) || ['folk', 'occupiers'].includes(gridPowerOf(factionArchetype(/** @type {any} */ (faction))))) return '';
  if (faction.isGoverning === true && rulingBodyOf(/** @type {any} */ (settlement)) === false) return '';
  const listedNpcs = rec(settlement).npcs;
  const npcs = Array.isArray(listedNpcs) ? listedNpcs : [];
  if (hasAFirst(npcs, power)) return ''; // somebody speaks for it on the page
  return !npcs.length || npcs.some((card) => Array.isArray(rec(card).memberships)) ? NOBODY_SPEAKS_LINE : '';
}

/**
 * The declared line the page prints in place of a power's people, where the power by its nature has no single voice
 * (the rule's step (b)); '' where the power has none. Where two or more powers of one row with a `pointer` have no one
 * on the page, the line prints once, under the stronger, and each other reads its pointer naming the stronger.
 * @param {unknown} settlement @param {string} power the power's display name
 * @returns {string}
 */
export function ownLeaderlessLineOf(settlement, power) {
  const listed = rec(rec(settlement).powerStructure).factions;
  /** @type {unknown[]} */
  const factions = Array.isArray(listed) ? listed : [];
  const faction = factions.find((f) => nameOfRow(rec(f)) === power);
  const row = faction ? stressPowerRowOf(settlement, faction) : null;
  if (!row?.leaderless) return '';
  if (!row.pointer) return row.leaderless;
  // the line ONCE (the chair's ruling of 2026-11-12): among this row's powers with nobody first, the stronger
  // (its power, then the roster's order) prints it; each other points at the stronger by name
  const listedNpcs = rec(settlement).npcs;
  const npcs = Array.isArray(listedNpcs) ? listedNpcs : [];
  const faceless = factions.filter((f) => stressPowerRowOf(settlement, f) === row && !hasAFirst(npcs, nameOfRow(rec(f))));
  if (!faceless.includes(faction)) return row.leaderless;
  const stronger = faceless.reduce((best, f) => (Number(rec(f).power) > Number(rec(best).power) ? f : best));
  return stronger === faction ? row.leaderless : row.pointer.replace('{power}', nameOfRow(rec(stronger)));
}
