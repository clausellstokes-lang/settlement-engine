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
import { pairedWorking, lateInstitutions, sameJson, holdsCustomContent } from './houseWorking.js';
import { addDrawnPerson } from './addPerson.js';
import { seatCandidatesOf } from '../dossier/seatHolder.js';
import { governingFactionOf, nameOf } from '../rulingPower.js';
import { institutionAbsorbs } from './institutionAbsorbs.js';
import { removeUnweighed } from './houseRemove.js'; // TOWN PAGES 3: one seam a change (the twenty-third chair, 10:33 UTC on 2026-12-19)

/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {import('./delta.js').LeftLine} LeftLine */
/** @typedef {import('./houseWorking.js').TakenUnit} TakenUnit */
/** @typedef {Record<string, unknown>} Rec */

export const ADD_INSTITUTION = 'add-institution';
/** The mark of an institution the maker added through the town editor. */
export const ADDED_MARK = 'townEditAdded';
/** On an added institution: the id of the person the town editor made for it, who leaves with it. */
export const FACE_MARK = 'townEditFace';
/** On an added institution seated beside the larger form of its ladder at the maker's word (`keepApart: true`). */
export const KEPT_APART_MARK = 'townEditKeptApart';

/** The settings' key of the forge's institution toggles, and the record's two homes of the settings. */
export const TOGGLES = '_institutionToggles';
const SETTINGS_HOMES = Object.freeze(['config', '_config']);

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
 * institution draws at the same place in both workings.
 * @param {Rec[]} roster @param {Rec} seat
 * @returns {[Rec[], Rec[]]}
 */
export function addRosters(roster, seat) {
  return [roster, [...roster, seat]];
}

/**
 * The delta's lines for the units taken: one line a part and second key (the proof's own grain), the powers by power.
 * @param {Rec} stored @param {Rec} parts @param {TakenUnit[]} units @param {string} cause @param {string[]} late
 * @returns {DeltaLine[]}
 */
export function unitLines(stored, parts, units, cause, late) {
  /** @type {Map<string, DeltaLine & { units: string[], also?: { cause: string, institutions: string[] } }>} */
  const byField = new Map();
  /** @type {DeltaLine[]} */
  const powerLines = [];
  for (const unit of units) {
    const [part, field] = unit.path;
    if (!Object.hasOwn(parts, part)) continue;
    if (part === 'powerStructure' && field === 'factions') continue;
    if (part === 'economicState' && (field === 'primaryExports' || field === 'primaryImports')) continue;
    const id = `${part}|${field ?? ''}`;
    const line = byField.get(id) || { op: /** @type {'change'} */ ('change'), thing: { kind: 'part', name: part }, ...(field !== undefined && sameShape(stored[part], parts[part]) ? { field } : {}), cause, units: [] };
    line.units.push(unit.path.join('.') + (unit.key !== undefined ? `[${unit.key}]` : ''));
    if (unit.late && late.length) line.also = { cause: 'counted_late', institutions: late };
    byField.set(id, line);
  }
  if (Object.hasOwn(parts, 'powerStructure')) {
    const before = list(rec(stored.powerStructure).factions);
    const after = list(rec(parts.powerStructure).factions);
    const key = (/** @type {Rec} */ f) => String(f.faction ?? '');
    const am = new Map(after.map((f) => [key(f), f]));
    const bm = new Map(before.map((f) => [key(f), f]));
    for (const [k, f] of bm) {
      if (!am.has(k)) { powerLines.push({ op: 'remove', thing: { kind: 'power', name: k }, cause }); continue; }
      const g = rec(am.get(k));
      for (const field of new Set([...Object.keys(f), ...Object.keys(g)])) {
        if (!sameJson(f[field], g[field])) powerLines.push({ op: 'change', thing: { kind: 'power', name: k }, field, cause });
      }
    }
    for (const k of am.keys()) if (!bm.has(k)) powerLines.push({ op: 'add', thing: { kind: 'power', name: k }, cause });
    const orderBefore = [...bm.keys()].filter((k) => am.has(k));
    const orderAfter = [...am.keys()].filter((k) => bm.has(k));
    if (!sameJson(orderBefore, orderAfter)) powerLines.push({ op: 'change', thing: { kind: 'part', name: 'powerStructure.factions' }, field: 'order', cause });
  }
  const goods = Object.hasOwn(parts, 'economicState') ? goodsLines(rec(stored.economicState), rec(parts.economicState), cause) : [];
  return [...byField.values(), ...powerLines, ...goods];
}

/**
 * The export and import lines between two economic states (the goods kinds, TOWN HOUSE 4): each label added or
 * removed is its own thing (`export`, `import`, by label); the labels both hold standing in another order is a change
 * of the list's order (the proof's grain).
 * @param {Rec} before @param {Rec} after @param {string} cause
 * @returns {DeltaLine[]}
 */
export function goodsLines(before, after, cause) {
  /** @type {DeltaLine[]} */
  const out = [];
  const labels = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.map((x) => String(x)) : []);
  for (const [field, kind] of /** @type {const} */ ([['primaryExports', 'export'], ['primaryImports', 'import']])) {
    const a = labels(before[field]);
    const b = labels(after[field]);
    for (const l of a) if (!b.includes(l)) out.push({ op: 'remove', thing: { kind, label: l }, cause });
    for (const l of b) if (!a.includes(l)) out.push({ op: 'add', thing: { kind, label: l }, cause });
    const oa = a.filter((l) => b.includes(l));
    const ob = b.filter((l) => a.includes(l));
    if (oa.join('\u0000') !== ob.join('\u0000')) out.push({ op: 'change', thing: { kind: 'part', name: `economicState.${field}` }, field: 'order', cause });
  }
  return out;
}

/** Both plain objects: the proof names a difference by its second key. @param {unknown} a @param {unknown} b */
function sameShape(a, b) {
  const plain = (/** @type {unknown} */ v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  return plain(a) && plain(b);
}

/**
 * What a change of the powers leaves: a power no person is a member of, and a membership whose power no longer stands.
 * @param {Rec} settlement the record after the change
 * @returns {LeftLine[]}
 */
export function powersLeft(settlement) {
  const powers = new Set(list(rec(settlement.powerStructure).factions).map((f) => String(f.faction ?? '')));
  /** @type {Set<string>} */
  const held = new Set();
  /** @type {LeftLine[]} */
  const left = [];
  for (const person of list(settlement.npcs)) {
    for (const m of list(person.memberships)) {
      const power = String(m.power ?? '');
      if (powers.has(power)) held.add(power);
      else if (power) left.push({ thing: { kind: 'person', id: String(person.id) }, cause: 'membership_power_gone', where: power });
    }
  }
  for (const power of powers) if (power && !held.has(power)) left.push({ thing: { kind: 'power', name: power }, cause: 'power_without_member' });
  return left;
}

/**
 * THE TOGGLES of a change, written in both homes of the record's settings. `on` is the toggle this change writes; the
 * toggles for the same name that `undo` reads as the other change's are taken out first, and where one was, nothing is
 * written. An emptied toggle object is taken out. Changes the record in place.
 * @param {Rec} settlement @param {string} name @param {string} shelf
 * @param {Rec} on @param {(toggle: Rec) => boolean} undo
 * @param {string} cause
 * @returns {DeltaLine[]}
 */
export function writeToggles(settlement, name, shelf, on, undo, cause = 'maker_toggle') {
  /** @type {DeltaLine[]} */
  const lines = [];
  for (const home of SETTINGS_HOMES) {
    const settings = settlement[home];
    if (!settings || typeof settings !== 'object' || Array.isArray(settings)) continue;
    const s = /** @type {Rec} */ (settings);
    const toggles = { ...rec(s[TOGGLES]) };
    const others = Object.keys(toggles).filter((k) => k.split('::')[2] === name && undo(rec(toggles[k])));
    if (others.length) for (const k of others) delete toggles[k];
    else toggles[`${String(settlement.tier || 'town')}::${shelf}::${name}`] = { ...on };
    settlement[home] = { ...s };
    if (Object.keys(toggles).length) /** @type {Rec} */ (settlement[home])[TOGGLES] = toggles;
    else delete /** @type {Rec} */ (settlement[home])[TOGGLES];
    lines.push({ op: 'change', thing: { kind: 'part', name: home }, field: TOGGLES, cause });
  }
  return lines;
}

/** A toggle a removal writes (the other change's, for an add). @param {Rec} t */
export const isRemovalToggle = (t) => t.allow === false || t.forceExclude === true;
/** A toggle an add writes (the other change's, for a removal). @param {Rec} t */
export const isAddToggle = (t) => t.require === true;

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
  const seat = ladder.takenInBy.length ? { ...found, [KEPT_APART_MARK]: true } : found;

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
  const [firstRoster, secondRoster] = addRosters(roster, seat);
  const { parts, units } = pairedWorking(settlement, firstRoster, secondRoster);
  const late = lateInstitutions(settlement);
  /** @type {Rec} */
  const stored = {};
  for (const [part, value] of Object.entries(parts)) { stored[part] = settlement[part]; settlement[part] = value; }
  settlement.institutions = secondRoster;

  /** @type {DeltaLine[]} */
  const delta = [{ op: 'add', thing: { kind: 'institution', name }, cause: 'institution_added' }];
  delta.push(...unitLines(stored, parts, units, 'institution_added', late));

  // THE PERSON, by TOWN PEOPLE 1's own add, where the simulator gives such an institution one
  delta.push(...absorbedDelta);
  /** @type {LeftLine[]} */
  const left = [...absorbedLeft];
  const face = faceOfInstitution(/** @type {{ name?: unknown }} */ (seat));
  if (face) {
    const made = addDrawnPerson(settlement, { kind: 'add-person', role: face, institution: name }); // the face drawn whole (PB, the twenty-third chair's ruling of 17:05 UTC)
    if (made.ok) {
      delta.push(...made.delta);
      const id = made.delta.find((l) => l.op === 'add' && l.thing.kind === 'person')?.thing.id;
      if (id) settlement.institutions = [...roster, { ...seat, [FACE_MARK]: id }];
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

export default { kind: ADD_INSTITUTION, apply: (/** @type {any} */ s, /** @type {any} */ c) => { const was = structuredClone(s?.powerStructure?.factions ?? []); return weightSeam(apply(s, c), was); } /* TOWN PAGES 3: the seam of weight */ };
import { weightSeam } from './weightSeam.js'; // TOWN PAGES 3: the seam of weight (the twenty-third chair, 09:52 UTC on 2026-12-19); at the end of the file, so no cited line moves
