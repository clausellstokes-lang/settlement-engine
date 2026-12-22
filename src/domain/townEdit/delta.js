/**
 * domain/townEdit/delta.js: THE DELTA of one town change (TOWN PEOPLE 1, unit P0).
 *
 * A delta is the list of what one change adds, changes and removes in a saved town's record,
 * so that the page can show it before the change is applied (R2) and the proof of R1
 * (tests/helpers/townEditProof.js) can hold that nothing else moved.
 *
 * ONE LINE is a plain object:
 *   { op: 'add' | 'change' | 'remove', thing: { kind, id } | { kind, name }, field?, cause }
 *   - `op`: what happened to the thing.
 *   - `thing`: the thing, never by its position in a list. A person and a tie are named by
 *     their id; an institution, a power and a part of the record by their name (D2: no id is
 *     minted on an institution or a power); an export and an import by their label (TOWN HOUSE 4, the
 *     goods kinds), so one label in both lists is two things; a crisis by its type key. The kinds are THING_KINDS below.
 *   - `field`: on a 'change' line, the one key of the thing that changed (a person's `goal`, an
 *     institution's `desc`). Absent, the line covers the whole thing.
 *   - `cause`: a short code saying why the line is there, never a sentence (the sentences are
 *     the pages' builder's). A kind names its own causes.
 *
 * Nothing here reads the store, the browser, the network or a clock.
 */

/** @typedef {'add'|'change'|'remove'} DeltaOp */

/**
 * @typedef {Object} DeltaThing
 * @property {string} kind one of THING_KINDS
 * @property {string} [id] for a kind named by id
 * @property {string} [name] for a kind named by name
 * @property {string} [label] for a kind named by label (an export, an import)
 * @property {string} [type] for a kind named by its type key (a crisis)
 */

/**
 * @typedef {Object} DeltaLine
 * @property {DeltaOp} op
 * @property {DeltaThing} thing
 * @property {string} [field]
 * @property {string} cause
 */

export const DELTA_OPS = Object.freeze(['add', 'change', 'remove']);

/**
 * The kinds of thing a line may name, and whether each is named by `id` or by `name`.
 * `part` is any other top-level part of the record (its key is the name), for a line that
 * changes a part no list holds, such as `pressureSentence`.
 * @type {Readonly<Record<string, 'id'|'name'|'label'|'type'>>}
 */
export const THING_KINDS = Object.freeze({
  person: 'id',
  tie: 'id',
  institution: 'name',
  power: 'name',
  part: 'name',
  export: 'label',
  import: 'label',
  crisis: 'type',
  government: 'name',
  event: 'id', // REMOVING 1, (q): a past event, a tension and a quarrel by their card's id (galleryVeil.js :: CARD_KINDS)
  tension: 'id',
  quarrel: 'id',
});

/**
 * @param {unknown} value
 * @returns {value is string}
 */
const isWord = (value) => typeof value === 'string' && value.length > 0;

/**
 * Why a line is not a well-formed delta line, as a code, or null when it is one.
 * @param {unknown} line
 * @returns {string|null}
 */
export function deltaLineFault(line) {
  if (!line || typeof line !== 'object' || Array.isArray(line)) return 'not_an_object';
  const l = /** @type {Record<string, unknown>} */ (line);
  if (typeof l.op !== 'string' || !DELTA_OPS.includes(/** @type {DeltaOp} */ (l.op))) return 'bad_op';
  const thing = l.thing;
  if (!thing || typeof thing !== 'object' || Array.isArray(thing)) return 'bad_thing';
  const t = /** @type {Record<string, unknown>} */ (thing);
  if (typeof t.kind !== 'string' || !Object.hasOwn(THING_KINDS, t.kind)) return 'bad_thing_kind';
  const key = THING_KINDS[t.kind];
  if (!isWord(t[key])) return 'bad_thing_key';
  if (Object.hasOwn(l, 'field')) {
    if (l.op !== 'change') return 'field_off_change';
    if (!isWord(l.field)) return 'bad_field';
  }
  if (!isWord(l.cause)) return 'bad_cause';
  return null;
}

/**
 * The first fault of a delta, as `{ index, fault }`, or null when every line is well formed.
 * @param {unknown} delta
 * @returns {{index: number, fault: string}|null}
 */
export function deltaFault(delta) {
  if (!Array.isArray(delta)) return { index: -1, fault: 'not_a_list' };
  for (let index = 0; index < delta.length; index += 1) {
    const fault = deltaLineFault(delta[index]);
    if (fault) return { index, fault };
  }
  return null;
}

/**
 * WHAT A CHANGE LEAVES (D-2, the chair, 21:02 UTC on 2026-12-18): beside the delta, a list of lines naming what the
 * change leaves for the maker (an institution with no one to speak for it, a role no one could take, the maker's own
 * words on a removed person). Not a difference of the record, so never a delta line and never read by the proof of R1.
 * ONE LINE: `{ thing, cause }`, `thing` in the delta's own shape, `cause` a short code; no `op`, and `where` (a
 * short address in words) only where the cause needs one.
 * @typedef {Object} LeftLine
 * @property {DeltaThing} thing
 * @property {string} cause
 * @property {string} [where]
 */

/**
 * The first fault of a list of what a change leaves, as `{ index, fault }`, or null when every line is well formed.
 * @param {unknown} left
 * @returns {{index: number, fault: string}|null}
 */
export function leftFault(left) {
  if (!Array.isArray(left)) return { index: -1, fault: 'not_a_list' };
  for (let index = 0; index < left.length; index += 1) {
    const line = left[index];
    if (!line || typeof line !== 'object' || Array.isArray(line)) return { index, fault: 'not_an_object' };
    const l = /** @type {Record<string, unknown>} */ (line);
    if (Object.hasOwn(l, 'op')) return { index, fault: 'op_on_left' };
    const thing = l.thing;
    if (!thing || typeof thing !== 'object' || Array.isArray(thing)) return { index, fault: 'bad_thing' };
    const t = /** @type {Record<string, unknown>} */ (thing);
    if (typeof t.kind !== 'string' || !Object.hasOwn(THING_KINDS, t.kind)) return { index, fault: 'bad_thing_kind' };
    if (!isWord(t[THING_KINDS[t.kind]])) return { index, fault: 'bad_thing_key' };
    if (!isWord(l.cause)) return { index, fault: 'bad_cause' };
    if (Object.hasOwn(l, 'where') && !isWord(l.where)) return { index, fault: 'bad_where' };
  }
  return null;
}

/**
 * The thing's key word: its id or its name, by its kind.
 * @param {DeltaThing} thing
 * @returns {string}
 */
export function thingKey(thing) {
  const key = THING_KINDS[thing.kind];
  return String(thing[key] ?? '');
}
