/**
 * domain/townEdit/houseAdd.js: ADD AN INSTITUTION, the kind `add-institution` (TOWN HOUSE 1, unit H1).
 *
 * THE CHANGE: `{ kind: 'add-institution', name }`, `name` one name of the catalogue, of any size. A name the town's
 * size does not list is seated as the catalogue's row of the NEAREST size that lists it (TOWN FIT 1's
 * `institutionSizes`, the one reading of the sizes). Refused only where the town already holds an institution of that
 * name (`institution_held`, D2) or the catalogue holds no such name (`unknown_institution`), and a town that holds
 * custom content (`custom_content_held`: the working cannot carry it); NEVER for not fitting.
 *
 * WHAT IT DOES:
 *   1. seats the row as the simulator seats a forced institution (`source: 'forced'`, `forcedByToggle: true`, its
 *      catalogue id, and `outOfTier` with `nativeTier` where the town's size does not list it), marked as the
 *      maker's own by `townEditAdded: true`; it stands LAST in the roster;
 *   2. works the town over twice by the simulator's own functions (houseWorking.js, the paired working) and takes
 *      only the units the two workings differ on;
 *   3. where the simulator gives such an institution a person, makes one by TOWN PEOPLE 1's own add
 *      (addPerson.js), with an id from the town's counter;
 *   4. lists every line in the delta; a unit the simulator had not counted a late institution in carries a second
 *      cause, `counted_late`, with the late institutions' names; a power that a change of the powers leaves without
 *      its members, or a membership whose power no longer stands, goes into `left`;
 *   5. THE UNFILLED SEAT IS TOLD (the chair, 01:24 UTC on 2026-12-19): where the seat of government had a holder before
 *      the add and has none after it, `left` carries `seat_empty`, once, as the removal writes it (thing: the governing
 *      power after the change).
 *
 * THE ABSORBING (H3; the start file's (H3), the chair's word of 01:24 UTC point 3), read from the ladders by the ONE
 * place that reads them for the town editor, TOWN FIT 1's `institutionAbsorbs`:
 *   - where the row added is the larger form and the town holds a smaller form, the smaller is TAKEN IN before the
 *     add: it leaves as `remove-institution` removes one (houseRemove.js, its made person by the people's removal),
 *     its remove line carrying the cause `absorbed` and `by`, the name that took it in. A smaller form the forge
 *     protects from its own absorbing step (required, forced, a maker's own, locked or pinned:
 *     `isProtectedGenerationEntity`) is not taken in: it stays, and `left` carries `not_taken_in` (thing: it; where:
 *     the name added);
 *   - where the row added is a smaller form and the town holds the larger, the change is refused with
 *     `larger_form_held` (`detail`: the larger forms' names) and nothing is seated, UNLESS the change says
 *     `keepApart: true`: then it is seated beside the larger, marked `townEditKeptApart: true` (its `forcedByToggle`
 *     is what keeps the forge's absorbing off it);
 *   - removing the larger form brings no smaller form back (houseRemove.js adds nothing).
 *
 * THE TOGGLES (unit T; the town chair's ruling on the measure of TC-1 point 7): a change is written also where the
 * forge reads a maker's forced institution, the settings' `_institutionToggles` (`<size>::<shelf>::<name>`), in both
 * homes the record holds (`config`, the settings worked out, and `_config`, the request a Regenerate and the tick read),
 * so that every path that respects a forced institution respects the change: an add writes `{ require: true }`; a
 * removal writes `{ allow: false }`, or `{ forceExclude: true }` for a required row; each first takes out the other's
 * toggle for that name and then writes nothing, so that an add and its removal leave the settings letter for letter.
 * The delta lists it (`change`, part `config` or `_config`, field `_institutionToggles`, cause `maker_toggle`). An add
 * lists in `left` that at Regenerate the forge seats its own face for the institution (`forge_face_at_regenerate`).
 * A kept-apart add that shares an exclusive group with a larger form the forge does not protect lists that at
 * Regenerate the forge's forced seat takes that group and the larger form is not drawn (`larger_form_lost_at_regenerate`,
 * thing: the larger form; where: the name added).
 * No id is minted on an institution or a power. Nothing here reads the store, the browser, the network or a clock.
 */
import { institutionalCatalog, catalogIdForName, faceOfInstitution, INSTITUTION_TIERS } from '../../data/institutionalCatalog.js';
import { institutionSizes } from './institutionSizes.js';
import { pairedWorking, lateInstitutions, holdsCustomContent } from './houseWorking.js';
import { unitLines, powersLeft, FACE_MARK, writeToggles, isRemovalToggle } from './houseLines.js';
import { addDrawnPerson } from './addPerson.js';
import { seatCandidatesOf } from '../dossier/seatHolder.js';
import { governingFactionOf, nameOf } from '../rulingPower.js';
import { institutionAbsorbs } from './institutionAbsorbs.js';
import { removeUnweighed } from './houseRemove.js'; // TOWN PAGES 3: one seam a change (the twenty-third chair, 10:33 UTC on 2026-12-19)
import { createPRNG } from '../../kernel/prng.js';
import { sameJson } from '../../kernel/sameJson.js';
import { housePeopleBack, houseRowBack, withHousesKept, withoutGoneRow } from './houseKept.js';

/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {import('./delta.js').LeftLine} LeftLine */
/** @typedef {Record<string, unknown>} Rec */

export const ADD_INSTITUTION = 'add-institution';
/** The mark of an institution the maker added through the town editor. */
export const ADDED_MARK = 'townEditAdded';
/** On an added institution seated beside the larger form of its ladder at the maker's word (`keepApart: true`). */
export const KEPT_APART_MARK = 'townEditKeptApart';

/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : {});
/** @param {unknown} v @returns {Rec[]} */
const list = (v) => (Array.isArray(v) ? v.map(rec) : []);

/**
 * The size whose row is seated: the town's own where the catalogue lists the name there, else the nearest listed
 * (the smaller of two equally near).
 * @param {string[]} sizes @param {string} townSize
 */
export function seatedSize(sizes, townSize) {
  if (sizes.includes(townSize)) return townSize;
  const at = INSTITUTION_TIERS.indexOf(/** @type {typeof INSTITUTION_TIERS[number]} */ (townSize));
  let best = sizes[0];
  let gap = Infinity;
  for (const size of sizes) {
    const d = Math.abs(INSTITUTION_TIERS.indexOf(/** @type {typeof INSTITUTION_TIERS[number]} */ (size)) - at);
    if (d < gap) { gap = d; best = size; }
  }
  return best;
}

/**
 * The institution as the simulator seats a forced one, or null for a name the catalogue does not hold.
 * @param {string} name @param {string} townSize
 * @returns {Rec | null}
 */
export function seatInstitution(name, townSize) {
  const sizes = institutionSizes(name);
  if (!sizes) return null;
  const size = seatedSize([...sizes.sizes], townSize);
  const block = rec(/** @type {Rec} */ (/** @type {unknown} */ (institutionalCatalog))[size]);
  for (const [shelf, rows] of Object.entries(block)) {
    const row = rec(rows)[name];
    if (!row) continue;
    const catalogId = catalogIdForName(name);
    return {
      category: shelf,
      name,
      ...structuredClone(rec(row)),
      source: 'forced',
      forcedByToggle: true,
      ...(size !== townSize ? { outOfTier: true, nativeTier: size } : {}),
      ...(catalogId ? { catalogId } : {}),
      [ADDED_MARK]: true,
    };
  }
  return null;
}

/**
 * THE TWO ROSTERS of an add: the first as held, the second with the seated institution LAST, so that every other
 * institution draws at the same place in both workings; one that was taken out stands where it stood, and so does every other.
 * @param {Rec[]} roster @param {Rec} seat @param {number} [at]
 * @returns {[Rec[], Rec[]]}
 */
export function addRosters(roster, seat, at = roster.length) {
  return [roster, [...roster.slice(0, at), seat, ...roster.slice(at)]];
}

/** The root of an add's own streams: the settlement's seed forked `town-edit`, `add-institution` and the name. @param {Rec} settlement @param {string} name */
const addRoot = (settlement, name) => createPRNG(String(settlement._seed ?? settlement.id ?? 'town-edit')).fork('town-edit').fork(ADD_INSTITUTION).fork(name);

/**
 * @param {Rec} settlement @param {Rec} change
 * @returns {{ ok: true, settlement: Rec, delta: DeltaLine[], left: LeftLine[] } | { ok: false, code: string, detail?: unknown }}
 */
function apply(settlement, change) {
  const name = typeof change.name === 'string' ? change.name : '';
  if (holdsCustomContent(settlement)) return { ok: false, code: 'custom_content_held' };
  if (list(settlement.institutions).some((i) => String(i.name ?? '') === name)) return { ok: false, code: 'institution_held' };
  const found = seatInstitution(name, String(settlement.tier || 'town'));
  if (!found) return { ok: false, code: 'unknown_institution' };
  const ladder = institutionAbsorbs(settlement, name);
  if (ladder.takenInBy.length && change.keepApart !== true) {
    return { ok: false, code: 'larger_form_held', detail: ladder.takenInBy.map((n) => n.name) };
  }
  // one that was taken out stands again as it stood, in its place (houseKept.js); beside a larger form it is a new one
  const held = ladder.takenInBy.length ? null : houseRowBack(settlement, name);
  const seat = ladder.takenInBy.length ? { ...found, [KEPT_APART_MARK]: true } : held?.row ?? found;

  const leftBefore = powersLeft(settlement);
  const seatHeld = Boolean(rec(seatCandidatesOf(settlement)[0]).id);
  // THE ABSORBING: each smaller form the forge does not protect leaves first, as a removal
  /** @type {(DeltaLine & { by?: string })[]} */
  const absorbedDelta = [];
  /** @type {LeftLine[]} */
  const absorbedLeft = [];
  for (const smaller of ladder.takesIn) {
    if (smaller.protected) {
      absorbedLeft.push({ thing: { kind: 'institution', name: smaller.name }, cause: 'not_taken_in', where: name });
      continue;
    }
    const taken = removeUnweighed(settlement, { kind: 'remove-institution', name: smaller.name }); // TOWN PAGES 3: one seam a change
    if (!taken.ok) return taken;
    for (const line of taken.delta) {
      absorbedDelta.push(line.op === 'remove' && line.thing.kind === 'institution' && line.thing.name === smaller.name
        ? { ...line, cause: 'absorbed', by: name } : line);
    }
    absorbedLeft.push(...taken.left);
  }
  const roster = list(settlement.institutions);
  const [firstRoster, secondRoster] = addRosters(roster, seat, held?.at);
  const { parts, units } = pairedWorking(settlement, firstRoster, secondRoster, undefined, !!held);
  const late = lateInstitutions(settlement);
  /** @type {Rec} */
  const stored = {};
  for (const [part, value] of Object.entries(parts)) { stored[part] = settlement[part]; settlement[part] = value; }
  settlement.institutions = secondRoster;

  /** @type {DeltaLine[]} */
  const delta = [{ op: 'add', thing: { kind: 'institution', name }, cause: 'institution_added' }];
  if (held && withoutGoneRow(settlement, name)) delta.push({ op: 'change', thing: { kind: 'part', name: 'goneInstitutions' }, cause: 'institution_added' });
  delta.push(...unitLines(stored, parts, units, 'institution_added', late));

  // THE PERSON, by TOWN PEOPLE 1's own add, where the simulator gives such an institution one
  delta.push(...absorbedDelta);
  /** @type {LeftLine[]} */
  const left = [...absorbedLeft];
  const face = faceOfInstitution(/** @type {{ name?: unknown }} */ (seat));
  // who left with it comes back with it; one the settlement does not remember, or whose people cannot come back, is given its own
  const back = housePeopleBack(settlement, name, addRoot(settlement, name), Object.hasOwn(stored, 'conflicts') ? stored.conflicts : settlement.conflicts);
  if (back) {
    delta.push(...back.delta);
    left.push(...back.left);
    // conflicts that stand as they did are no change, whatever the working drew
    if (Object.hasOwn(stored, 'conflicts') && sameJson(stored.conflicts, settlement.conflicts)) delta.splice(0, delta.length, ...delta.filter((l) => !(l.thing.kind === 'part' && (l.thing.name === 'conflicts' || (l.thing.name === 'powerStructure' && l.field === 'conflicts')))));
  }
  else if (face) {
    const made = addDrawnPerson(settlement, { kind: 'add-person', role: face, institution: name }); // the face drawn whole (PB, the twenty-third chair's ruling of 17:05 UTC)
    if (made.ok) {
      delta.push(...made.delta);
      const id = made.delta.find((l) => l.op === 'add' && l.thing.kind === 'person')?.thing.id;
      if (id) settlement.institutions = addRosters(roster, { ...seat, [FACE_MARK]: id }, held?.at)[1];
    }
    else left.push({ thing: { kind: 'institution', name }, cause: 'face_not_made', where: 'code' in made ? made.code : 'refused' });
  }
  const known = new Set([...leftBefore, ...left].map((l) => JSON.stringify(l)));
  for (const line of powersLeft(settlement)) if (!known.has(JSON.stringify(line))) left.push(line);
  if (seatHeld && !rec(seatCandidatesOf(settlement)[0]).id && !left.some((l) => l.cause === 'seat_empty')) {
    const power = nameOf(governingFactionOf(settlement));
    if (power) left.push({ thing: { kind: 'power', name: power }, cause: 'seat_empty' });
  }
  // THE TOGGLES (unit T): where the forge reads a forced institution
  delta.push(...writeToggles(settlement, name, String(seat.category ?? ''), { require: true }, isRemovalToggle));
  left.push({ thing: { kind: 'institution', name }, cause: 'forge_face_at_regenerate' });
  for (const larger of ladder.takenInBy) {
    const held = list(settlement.institutions).find((i) => i.name === larger.name);
    if (held && !larger.protected && seat.exclusiveGroup && held.exclusiveGroup === seat.exclusiveGroup) {
      left.push({ thing: { kind: 'institution', name: larger.name }, cause: 'larger_form_lost_at_regenerate', where: name });
    }
  }
  return { ok: true, settlement, delta, left };
}

export default { kind: ADD_INSTITUTION, apply: (/** @type {any} */ s, /** @type {any} */ c) => { const was = structuredClone(s?.powerStructure?.factions ?? []); return weightSeam(apply(s, c), was); } /* TOWN PAGES 3: the seam of weight */, atTheEnd: withHousesKept };
import { weightSeam } from './weightSeam.js'; // TOWN PAGES 3: the seam of weight (the twenty-third chair, 09:52 UTC on 2026-12-19); at the end of the file, so no cited line moves
