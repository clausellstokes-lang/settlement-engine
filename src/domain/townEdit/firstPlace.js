/**
 * domain/townEdit/firstPlace.js: A SETTLEMENT CHANGED BACK IS THE SETTLEMENT AS IT WAS (the order of 2026-12-24, B 6).
 *
 * The forge's own workings give a changed place's goods, powers and lines again, but not what had moved between the birth and the first
 * change: a power that left with a smaller size takes its memberships with it, and its people's goals are written again. So the first
 * change of a settlement's place or resources lays beside its settings the way back: every value that stands otherwise than at first,
 * by its path (`wayBack`), and the seal of the record it was laid on (`sealOf`). A later change of the place that finds the seal whole lays
 * the way back anew, always to the first place; one that ends at the first place hands the record back as it was (`asAtFirst`).
 * Any other change in between breaks the seal: then the settings alone are given back (placeSettings.js) and the rest is worked anew.
 *
 * It stands under `_config.placeWas`, which no page reads and no share carries (lib/gallery.js takes `_config` out whole). Pure.
 *
 * A CRISIS THAT COMES AND GOES in a settlement forged before today's seat law leaves by the same way back (`_config.crisisWas`, houseCrisis.js):
 * such a record holds no seat, so what the crisis moved of its ranks could not be told again. A good that is taken off a trade list and put back,
 * or put there and taken off, leaves likewise (`_config.goodsWas`, houseGoods.js).
 */
import { fnv1a32 } from '../../kernel/proseHash.js';
import { THING_KINDS } from './delta.js';
import { OWNER_NAME_MARK, renameTownInRecord } from '../townRename.js';
import { PLACE_WAS } from '../facts/placeAtFirst.js';

/** @typedef {Record<string, any>} Rec */
/** @typedef {[Array<string | number>] | [Array<string | number>, unknown]} Step a path, and what stood there; none where nothing did */
/** @typedef {{ seal: string, name: string, steps: Step[] }} WayBack */

/** The memory's key, in the settings as chosen, and the way back's in it. */
export { PLACE_WAS };

/** The memory of a settlement without a crisis. */
export const CRISIS_WAS = 'crisisWas';

/** The memory of the goods before the maker first changed them. */
export const GOODS_WAS = 'goodsWas';

/** What a rename keeps for good, and the narration: no change of the settlement. */
const UNSEALED = new Set([OWNER_NAME_MARK, 'customName', 'aiOverlays', PLACE_WAS, CRISIS_WAS, GOODS_WAS]);

/** @param {unknown} v @returns {boolean} */
const isBag = (v) => v !== null && typeof v === 'object';

/** A value in one order of its keys, whatever store it came back from. @param {any} v @returns {string} */
function inOneOrder(v) {
  if (!isBag(v)) return JSON.stringify(v ?? null);
  if (Array.isArray(v)) return `[${v.map(inOneOrder).join(',')}]`;
  return `{${Object.keys(v).filter((key) => v[key] !== undefined && !UNSEALED.has(key)).sort().map((key) => `${JSON.stringify(key)}:${inOneOrder(v[key])}`).join(',')}}`;
}

/** The seal of a record. @param {Rec} record @returns {string} */
function sealOf(record) {
  const { id: _id, ...words } = record;
  const said = inOneOrder(words);
  return [said, `${said.length}|${said}`].map((s) => fnv1a32(s).toString(36)).join('.');
}

/** A record without the memory. @param {Rec} record @param {string} [key] which @returns {Rec} */
export function withoutMemory(record, key = PLACE_WAS) {
  if (!record._config || !Object.hasOwn(record._config, key)) return record;
  const { [key]: _was, ...chosen } = record._config;
  return { ...record, _config: chosen };
}

/** What stood otherwise in `was` than in `now`, by its path. @param {any} was @param {any} now @param {Array<string | number>} [path] @param {Step[]} [out] @returns {Step[]} */
function stepsBetween(was, now, path = [], out = []) {
  if (was === now || (!isBag(was) && !isBag(now) && inOneOrder(was) === inOneOrder(now) && (was === undefined) === (now === undefined))) return out;
  const alike = isBag(was) && isBag(now) && Array.isArray(was) === Array.isArray(now) && (!Array.isArray(was) || was.length === now.length);
  if (!alike) { out.push(was === undefined ? [path] : [path, was]); return out; }
  for (const key of new Set([...Object.keys(was), ...Object.keys(now)])) stepsBetween(was[key], now[key], [...path, Array.isArray(was) ? Number(key) : key], out);
  return out;
}

/** Names no step may go through or end on: they are no part of a record. */
const NO_PLACE = new Set(['__proto__', 'constructor', 'prototype']);

/** The way back walked, through the record's own keys alone; null where a step leads anywhere else. @param {Rec} record @param {Step[]} steps @returns {Rec | null} */
function walkedBack(record, steps) {
  const next = structuredClone(record);
  for (const step of steps) {
    const [path] = step;
    if (!path.length || path.some((key) => NO_PLACE.has(String(key)))) return null;
    const at = path.slice(0, -1).reduce((/** @type {any} */ bag, key) => (isBag(bag) && Object.hasOwn(bag, key) ? bag[key] : null), next);
    if (!isBag(at)) return null;
    const last = path[path.length - 1];
    if (step.length === 1) delete at[last]; else at[last] = structuredClone(step[1]);
  }
  return next;
}

/**
 * The settlement as it was before its place was first changed (or its crisis came), by its name of today; null where it cannot be told.
 * @param {Rec} settlement @param {string} [key] whose memory @returns {Rec | null}
 */
export function asAtFirst(settlement, key = PLACE_WAS) {
  const memory = settlement._config?.[key];
  if (!memory) return settlement;
  const back = /** @type {WayBack | undefined} */ (memory.back);
  if (!back) return null;
  const now = String(settlement.name ?? '');
  const renamed = back.name !== now;
  const stood = renamed ? renameTownInRecord(settlement, now, back.name) : settlement;
  if (sealOf(stood) !== back.seal) return null;
  const first = walkedBack(withoutMemory(stood, key), back.steps);
  return first && renamed ? renameTownInRecord(first, back.name, now) : first;
}

/**
 * The record at a step's end with the way back laid in its memory, where it holds one.
 * @param {Rec} before the record before the change @param {Rec} after @param {string} [key] whose memory @returns {Rec}
 */
export function withTheWayBack(before, after, key = PLACE_WAS) {
  const memory = after._config?.[key];
  if (!memory) return after;
  const first = asAtFirst(before, key);
  const { back: _back, ...rest } = memory;
  const laid = first ? { ...rest, back: { seal: sealOf(after), name: String(after.name ?? ''), steps: stepsBetween(withoutMemory(first, key), withoutMemory(after, key)) } } : rest;
  return { ...after, _config: { ...after._config, [key]: laid } };
}

/** The lists whose items a delta names one by one, by their key. */
const KEYED = Object.freeze({
  npcs: ['person', 'id'], relationships: ['tie', 'id'], institutions: ['institution', 'name'], 'powerStructure.factions': ['power', 'faction'],
  'economicState.primaryExports': ['export', ''], 'economicState.primaryImports': ['import', ''], stress: ['crisis', 'type'], stressors: ['crisis', 'type'],
});
const differs = (/** @type {unknown} */ a, /** @type {unknown} */ b) => inOneOrder(a) !== inOneOrder(b);

/** A list by its items' keys, or null where a key lacks or repeats. @param {unknown} v @param {string} key @returns {Map<string, any> | null} */
function byKey(v, key) {
  const rows = Array.isArray(v) ? v : v == null ? [] : null;
  const map = new Map((rows ?? []).map((row) => [String(key ? row?.[key] ?? '' : row), row]));
  return rows && map.size === rows.length && !map.has('') ? map : null;
}

/**
 * Every difference between two records as the door lists it, by the thing and never by a place in a list.
 * @param {Rec} before @param {Rec} after @param {(part: string) => string} cause @returns {import('./delta.js').DeltaLine[]}
 */
export function linesBetween(before, after, cause) {
  /** @type {import('./delta.js').DeltaLine[]} */
  const out = [];
  /** @param {string} name @param {any} a @param {any} b @param {string} part */
  const listed = (name, a, b, part) => {
    const [kind, key] = KEYED[/** @type {keyof typeof KEYED} */ (name)];
    const [was, now] = [byKey(a, key), byKey(b, key)];
    if (!was || !now) { if (differs(a, b)) out.push({ op: 'change', thing: { kind: 'part', name }, cause: cause(part) }); return; }
    const thing = (/** @type {string} */ k) => /** @type {any} */ ({ kind, [THING_KINDS[kind]]: k });
    for (const [k, row] of was) {
      if (!now.has(k)) out.push({ op: 'remove', thing: thing(k), cause: cause(part) });
      else if (key) for (const field of new Set([...Object.keys(row), ...Object.keys(now.get(k))])) if (differs(row[field], now.get(k)[field])) out.push({ op: 'change', thing: thing(k), field, cause: cause(part) });
    }
    for (const k of now.keys()) if (!was.has(k)) out.push({ op: 'add', thing: thing(k), cause: cause(part) });
    if (differs([...was.keys()].filter((k) => now.has(k)), [...now.keys()].filter((k) => was.has(k)))) out.push({ op: 'change', thing: { kind: 'part', name }, field: 'order', cause: cause(part) });
  };
  for (const part of new Set([...Object.keys(before), ...Object.keys(after)])) {
    const [a, b] = [before[part], after[part]];
    if (Object.hasOwn(KEYED, part)) { listed(part, a, b, part); continue; }
    if (!differs(a, b)) continue;
    if (!isBag(a) || !isBag(b) || Array.isArray(a) || Array.isArray(b)) { out.push({ op: 'change', thing: { kind: 'part', name: part }, cause: cause(part) }); continue; }
    for (const field of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (Object.hasOwn(KEYED, `${part}.${field}`)) listed(`${part}.${field}`, a[field], b[field], part);
      else if (differs(a[field], b[field])) out.push({ op: 'change', thing: { kind: 'part', name: part }, field, cause: cause(part) });
    }
  }
  return out;
}
