/**
 * domain/display/playersPoliticsAtRest.js — THE POLITICS A PLAYERS' AUDIENCE READS.
 *
 * A bloc's presence line names its member powers, and an open bloc can hold a power its settlement's record stamps
 * hidden. Every players' read of the politics (the two players' composers of `briefs/composers.js`, the slices made
 * from them, and the Power tab's desk in the player view, `components/new/powerDeskRead.js`) reads through
 * `playersPolitics`, the one helper:
 *   - a players' bloc carries ONLY the fields `PLAYERS_BLOC_FIELDS` names, each with the reader that needs it written
 *     beside it; a field a bloc gains tomorrow does not ride until it is added there;
 *   - the players' feed is passed over the members' records (`playersFeedAtRest.js`, the estate's one rule): a hidden
 *     power's name, in any letter case, at any depth, reads as the record's own phrase;
 *   - a settlement whose record is not in hand keeps no bloc: its hidden powers cannot be read (fail closed).
 *
 * @enforced-by tests/security/playersPoliticsAtRest.test.js
 */
import { playersFeedAtRest } from './playersFeedAtRest.js';

/**
 * THE FIELDS A PLAYERS' BLOC CARRIES, each with the reader that needs it. No reader on a players' face needs a key for a
 * bloc, so none rides; a reader that comes to need one is given the bloc's place in its view, never a thing built from
 * the members' names.
 */
export const PLAYERS_BLOC_FIELDS = Object.freeze({
  kind: "the slices' grounding (the analyst, the interview, the Surveyor's write): a bloc or a conspiracy",
  covert: "the Power tab's desk (`stateProse/powerStateProse.js :: politicsPresencePoolKey`)",
  memberCount: "the slices' grounding: how many powers stand together",
  presence: "the briefs and the slices' grounding: the presence line, a hidden member masked",
  strainBand: "the slices' grounding: the cohesion band",
  cohesion: "the slices' grounding: the cohesion in words",
});

/** @param {unknown} v @returns {v is Record<string, unknown>} */
const isRecord = (v) => v != null && typeof v === 'object' && !Array.isArray(v);

/**
 * A member as the players' feed reads one (`{ id, settlement }`): a save's own record, or a bare record (one that
 * carries its power structure, where a hidden power is stamped). An `{ id, name }` entry holds no record: null.
 * @param {unknown} item @returns {{ id: unknown, settlement: Record<string, unknown> } | null}
 */
function memberRecordOf(item) {
  if (!isRecord(item)) return null;
  if (isRecord(item.settlement)) return { id: item.id ?? item.settlement.id, settlement: item.settlement };
  return isRecord(item.powerStructure) ? { id: item.id, settlement: item } : null;
}

/** A players' bloc: the listed fields and no other. @param {unknown} bloc @returns {Record<string, unknown>} */
function playersBloc(bloc) {
  const own = isRecord(bloc) ? bloc : {};
  return Object.fromEntries(Object.keys(PLAYERS_BLOC_FIELDS).filter((field) => field in own).map((field) => [field, own[field]]));
}

/** A per-settlement view whose blocs are players' blocs. @param {Record<string, unknown>} view */
const playersView = (view) => ({ ...view, blocs: (Array.isArray(view.blocs) ? view.blocs : []).map(playersBloc) });

/**
 * The politics a players' audience reads.
 * @param {Array<Record<string, unknown>>} views  per-settlement politics views (`settlementBlocs` / `realmPolitics`), covert out
 * @param {unknown[]} members  saves (`{ id, settlement }`) or records
 * @returns {Array<Record<string, unknown>>}
 */
export function playersPolitics(views, members) {
  const records = /** @type {Array<{ id: unknown, settlement: Record<string, unknown> }>} */ (members.map(memberRecordOf).filter((m) => m !== null));
  const held = new Set(records.map((m) => String(m.id)));
  return playersFeedAtRest(views.filter((v) => held.has(String(v.settlementId))).map(playersView), records);
}
