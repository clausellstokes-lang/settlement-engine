/**
 * domain/townEdit/houseCrisis.js: THE CRISIS KINDS (TOWN HOUSE 4; the town chair's TC-1 point 6 (d), its words of 03:26
 * and 03:32 UTC on 2026-12-19, narrowed by the owner's word: the settlement as it stands, no tick, no canon, no history
 * written).
 *
 * THE CHANGES: `{ kind: 'add-crisis', type }`, `{ kind: 'remove-crisis', type }`, `type` a crisis type of the
 * simulator's own table (`STRESS_TYPE_MAP`). Refused with `unknown_crisis`, `crisis_held` (an add the town already
 * holds), `crisis_not_held` (a removal it does not), `no_seed` (a record with neither `_seed` nor id: the working
 * cannot root its streams), `custom_content_held` (as the other kinds), and the door's own. Nothing is refused for not
 * fitting: the fit's reasons are the page's (TOWN FIT's `crisisFit`).
 *
 * WHAT IT DOES:
 *   1. works the town over twice by the simulator's own functions (houseWorking.js :: workTown), over the SAME roster
 *      and the SAME people: once over the record, once over a copy whose settings hold the change (`stressTypes`), with
 *      the crises held as the record holds them but for the one named (`crisisAdd`: the simulator's own crisis step
 *      writes the new entry, its own cast step its cast, draw-free; `crisisDrop`: the named one taken out);
 *   2. takes only the units the two workings differ on (houseWorking.js :: takeUnits): the economy, the powers (raised
 *      and dropped as the simulator re-weighs them, the whole unit), the defence, the services, the viability, the
 *      quarrels (by their limit), the reason, the pressure sentence, the arrival scene, the prominent tie, the
 *      conditions; an institution's `desc` where its writer gives another under the crisis;
 *   3. writes the crisis container (`stress`, and `stressors`, the same container) in the simulator's own shape (none,
 *      one entry, or a list), the crisis entry and its cast as the second working gives them;
 *   4. writes the record's own home for a maker's crisis, the settings' `stressorEdits { added, resolved }`, in the
 *      homes the record holds, as the goods and the toggles are written (an add first takes the type out of
 *      `resolved`, else adds `{ type }` to `added`; a removal first takes it out of `added`, else adds it to
 *      `resolved`; an emptied object is taken out), and the worked settings' `stressTypes` (and `stressType`, the
 *      first of them). A working's settings are never taken (K-1).
 * HELD AND LISTED BY CODE (thing first): part `history` `history_held` (the working's history differs); part `npcs`
 * `not_redealt` (the people are held); a power the change raises `power_faces_not_made`; a power no person is a
 * member of `power_without_member`; a person whose membership's power is gone `membership_power_gone` (where: the
 * power); the governing power `seat_empty` where the seat had a holder and has none after; a person who stood in for a
 * role of a removed crisis `stand_in_left`; a person or a tie whose words name a removed crisis `words_name_removed`;
 * the crisis `role_empty` (where: the role) for each role of the new cast no held person can take.
 * No id is minted. Nothing here reads the store, the browser, the network or a clock.
 */
import { STRESS_TYPE_MAP } from '../../data/stressTypes.js';
import { workTown, takeUnits, WORKED_PARTS, holdsCustomContent, sameJson } from './houseWorking.js';
import { unitLines, powersLeft } from './houseAdd.js';
import { seatCandidatesOf } from '../dossier/seatHolder.js';
import { governingFactionOf, nameOf } from '../rulingPower.js';

/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {import('./delta.js').LeftLine} LeftLine */
/** @typedef {Record<string, unknown>} Rec */

export const ADD_CRISIS = 'add-crisis';
export const REMOVE_CRISIS = 'remove-crisis';
/** The settings' key of a maker's crises, and the record's two homes of the settings. */
export const CRISIS_EDITS = 'stressorEdits';
const SETTINGS_HOMES = Object.freeze(['config', '_config']);
/** The parts a crisis working may move. */
export const CRISIS_PARTS = Object.freeze([...WORKED_PARTS, 'arrivalScene', 'pressureSentence', 'prominentRelationship', 'activeConditions']);

/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : {});
/** @param {unknown} v @returns {Rec[]} */
const list = (v) => (Array.isArray(v) ? v.map(rec) : []);
/** The crisis container as a list. @param {unknown} v @returns {Rec[]} */
export const crisesOf = (v) => (Array.isArray(v) ? v.map(rec) : v && typeof v === 'object' ? [rec(v)] : []);
/** The container in the simulator's own shape. @param {Rec[]} l */
const container = (l) => (l.length === 0 ? null : l.length === 1 ? l[0] : l);

/**
 * THE SETTINGS of a crisis change: `stressorEdits` in both homes, `stressTypes` and `stressType` in the worked settings.
 * Changes the record in place.
 * @param {Rec} settlement @param {string} type @param {boolean} add
 */
export function writeCrisisSettings(settlement, type, add) {
  for (const home of SETTINGS_HOMES) {
    const settings = settlement[home];
    if (!settings || typeof settings !== 'object' || Array.isArray(settings)) continue;
    const s = { .../** @type {Rec} */ (settings) };
    const edits = rec(s[CRISIS_EDITS]);
    const added = list(edits.added);
    const resolved = Array.isArray(edits.resolved) ? edits.resolved.map(String) : [];
    /** @type {Rec} */
    const next = { ...edits };
    if (add) {
      if (resolved.includes(type)) next.resolved = resolved.filter((t) => t !== type);
      else next.added = [...added, { type }];
    } else if (added.some((e) => e.type === type)) next.added = added.filter((e) => e.type !== type);
    else next.resolved = [...resolved, type];
    for (const k of ['added', 'resolved']) if (Array.isArray(next[k]) && !(/** @type {unknown[]} */ (next[k])).length && !Array.isArray(edits[k])) delete next[k];
    const emptied = ['added', 'resolved'].every((k) => !Array.isArray(next[k]) || !(/** @type {unknown[]} */ (next[k])).length);
    if (emptied) delete s[CRISIS_EDITS];
    else s[CRISIS_EDITS] = next;
    if (home === 'config') {
      const types = Array.isArray(s.stressTypes) ? s.stressTypes.map(String) : [];
      const nextTypes = add ? [...types, type] : types.filter((t) => t !== type);
      s.stressTypes = nextTypes;
      s.stressType = nextTypes[0] ?? null;
    }
    settlement[home] = s;
  }
}

/** The change lines of the settings' homes, field by field. @param {Rec} before @param {Rec} after @returns {DeltaLine[]} */
function settingsLines(before, after) {
  /** @type {DeltaLine[]} */
  const out = [];
  for (const home of SETTINGS_HOMES) {
    const a = rec(before[home]);
    const b = rec(after[home]);
    for (const f of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (!sameJson(a[f], b[f])) out.push({ op: 'change', thing: { kind: 'part', name: home }, field: f, cause: 'crisis_listed' });
    }
  }
  return out;
}

/** The container's lines (the proof's grain: a list keyed by type, else the whole part). @param {unknown} a @param {unknown} b @param {string} cause */
function containerLines(a, b, cause) {
  /** @type {DeltaLine[]} */
  const out = [];
  const la = crisesOf(a);
  const lb = crisesOf(b);
  const type = (/** @type {Rec} */ e) => String(e.type ?? '');
  for (const e of la) if (!lb.some((x) => type(x) === type(e))) out.push({ op: 'remove', thing: { kind: 'crisis', type: type(e) }, cause });
  for (const e of lb) if (!la.some((x) => type(x) === type(e))) out.push({ op: 'add', thing: { kind: 'crisis', type: type(e) }, cause });
  if (Array.isArray(a) && Array.isArray(b)) {
    for (const e of lb) {
      const before = la.find((x) => type(x) === type(e));
      if (!before) continue;
      for (const f of new Set([...Object.keys(before), ...Object.keys(e)])) {
        if (!sameJson(before[f], e[f])) out.push({ op: 'change', thing: { kind: 'crisis', type: type(e) }, field: f, cause: 'cast_drawn' });
      }
    }
    const oa = la.map(type).filter((t) => lb.some((x) => type(x) === t));
    const ob = lb.map(type).filter((t) => la.some((x) => type(x) === t));
    if (!sameJson(oa, ob)) for (const p of ['stress', 'stressors']) out.push({ op: 'change', thing: { kind: 'part', name: p }, field: 'order', cause });
  } else if (!sameJson(a, b)) {
    for (const p of ['stress', 'stressors']) out.push({ op: 'change', thing: { kind: 'part', name: p }, cause });
  }
  return out;
}

/** @param {unknown} v @param {string} key a lowercase word @returns {boolean} */
const namesIt = (v, key) => !!key && JSON.stringify(v ?? '').toLowerCase().includes(key);

/**
 * @param {boolean} add @param {Rec} settlement @param {Rec} change
 * @returns {{ ok: true, settlement: Rec, delta: DeltaLine[], left: LeftLine[] } | { ok: false, code: string }}
 */
function applyCrisis(add, settlement, change) {
  const type = typeof change.type === 'string' ? change.type : '';
  if (!Object.hasOwn(STRESS_TYPE_MAP, type)) return { ok: false, code: 'unknown_crisis' };
  if (settlement._seed == null && settlement.id == null) return { ok: false, code: 'no_seed' };
  if (holdsCustomContent(settlement)) return { ok: false, code: 'custom_content_held' };
  const held = crisesOf(settlement.stress);
  const holds = held.some((e) => e.type === type);
  if (add && holds) return { ok: false, code: 'crisis_held' };
  if (!add && !holds) return { ok: false, code: 'crisis_not_held' };

  /** @type {Rec} */
  const changed = { ...settlement };
  writeCrisisSettings(changed, type, add);
  const roster = Array.isArray(settlement.institutions) ? settlement.institutions : [];
  const first = workTown(settlement, roster);
  const second = workTown(changed, roster, add ? { crisisAdd: type } : { crisisDrop: type });
  const { parts, units } = takeUnits(settlement, first, second, first, CRISIS_PARTS);

  const before = structuredClone(settlement);
  const leftBefore = powersLeft(settlement);
  const seatHeld = Boolean(rec(seatCandidatesOf(settlement)[0]).id);
  /** @type {Rec} */
  const storedParts = {};
  for (const [part, value] of Object.entries(parts)) { storedParts[part] = settlement[part]; settlement[part] = value; }
  for (const home of SETTINGS_HOMES) if (Object.hasOwn(changed, home)) settlement[home] = changed[home];
  // the container: the stored crises, the one named added from the second working (its cast as the simulator gives it)
  // or taken out; a stored entry the second working gives otherwise is taken from it
  const worked = crisesOf(second.stress);
  const firstWorked = crisesOf(first.stress);
  /** @type {Rec[]} */
  const next = [];
  for (const e of held) {
    if (!add && e.type === type) continue;
    const a = firstWorked.find((x) => x.type === e.type);
    const b = worked.find((x) => x.type === e.type);
    next.push(a && b && !sameJson(a, b) ? structuredClone(b) : e);
  }
  const fresh = add ? worked.find((x) => x.type === type) : undefined;
  if (fresh) next.push(structuredClone(fresh));
  const box = container(next);
  settlement.stress = box;
  if (Object.hasOwn(settlement, 'stressors')) settlement.stressors = structuredClone(box);
  // an institution's desc where its writer gives another under the crisis
  /** @type {DeltaLine[]} */
  const descLines = [];
  const descOf = (/** @type {Rec} */ w, /** @type {string} */ name) => list(w.institutions).find((i) => i.name === name)?.desc;
  settlement.institutions = list(settlement.institutions).map((inst) => {
    const name = String(inst.name ?? '');
    const a = descOf(first, name);
    const b = descOf(second, name);
    if (a === undefined || b === undefined || sameJson(a, b) || sameJson(inst.desc, b)) return inst;
    descLines.push({ op: 'change', thing: { kind: 'institution', name }, field: 'desc', cause: 'desc_under_crisis' });
    return { ...inst, desc: b };
  });

  const cause = add ? 'crisis_added' : 'crisis_removed';
  /** @type {DeltaLine[]} */
  const delta = [
    ...containerLines(before.stress, settlement.stress, cause),
    ...unitLines(storedParts, parts, units, 'crisis_worked', []),
    ...descLines,
    ...settingsLines(before, settlement),
  ];

  /** @type {LeftLine[]} */
  const left = [];
  if (!sameJson(first.history, second.history)) left.push({ thing: { kind: 'part', name: 'history' }, cause: 'history_held' });
  left.push({ thing: { kind: 'part', name: 'npcs' }, cause: 'not_redealt' });
  const powersBefore = new Set(list(rec(before.powerStructure).factions).map((f) => String(f.faction ?? '')));
  for (const f of list(rec(settlement.powerStructure).factions)) {
    const name = String(f.faction ?? '');
    if (name && !powersBefore.has(name)) left.push({ thing: { kind: 'power', name }, cause: 'power_faces_not_made' });
  }
  const known = new Set(leftBefore.map((l) => JSON.stringify(l)));
  for (const line of powersLeft(settlement)) if (!known.has(JSON.stringify(line))) left.push(line);
  if (seatHeld && !rec(seatCandidatesOf(settlement)[0]).id) {
    const power = nameOf(governingFactionOf(settlement));
    if (power) left.push({ thing: { kind: 'power', name: power }, cause: 'seat_empty' });
  }
  if (add) {
    for (const role of list(rec(rec(fresh).cast).absent)) {
      const where = String(role.role ?? role.kind ?? '');
      if (where) left.push({ thing: { kind: 'crisis', type }, cause: 'role_empty', where });
    }
  } else {
    const gone = held.find((e) => e.type === type) || {};
    for (const role of list(rec(gone.cast).roles)) {
      if (role.temporary === true && role.id != null) left.push({ thing: { kind: 'person', id: String(role.id) }, cause: 'stand_in_left' });
    }
    const label = String(gone.label ?? rec(/** @type {Record<string, unknown>} */ (STRESS_TYPE_MAP)[type]).label ?? '').toLowerCase();
    for (const p of list(settlement.npcs)) if (p.id != null && namesIt(p, label)) left.push({ thing: { kind: 'person', id: String(p.id) }, cause: 'words_name_removed' });
    for (const t of list(settlement.relationships)) if (t.id != null && namesIt(t, label)) left.push({ thing: { kind: 'tie', id: String(t.id) }, cause: 'words_name_removed' });
  }
  return { ok: true, settlement, delta, left };
}

export const addCrisis = { kind: ADD_CRISIS, apply: (/** @type {Rec} */ s, /** @type {Rec} */ c) => applyCrisis(true, s, c) };
export const removeCrisis = { kind: REMOVE_CRISIS, apply: (/** @type {Rec} */ s, /** @type {Rec} */ c) => applyCrisis(false, s, c) };
