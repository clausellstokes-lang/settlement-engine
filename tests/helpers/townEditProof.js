/**
 * tests/helpers/townEditProof.js: THE PROOF OF R1 for the town editor (TOWN PEOPLE 1, unit P0).
 *
 * R1: nothing changes that the change does not cause. Every builder of a kind of town change
 * (src/domain/townEdit/) holds it in its cases with this one helper: it walks a town's record
 * before and after a change and returns every difference the change's delta does not list.
 *
 *   unlistedDifferences(before, after, delta) -> [{ op, thing, field?, at }]   (empty: R1 holds)
 *   expectOnlyListed(before, after, delta)    -> throws, naming each unlisted difference
 *
 * HOW A DIFFERENCE IS NAMED (by the thing, never by its position in a list):
 *   - the lists of COLLECTIONS below are matched item by item by their key (a person by `id`, a
 *     tie by `id`, an institution by `name`, a power by `faction`, an export and an import by the label
 *     itself, a list of plain labels): an item only after is an
 *     `add` of that thing, only before a `remove`, and in both a `change` with `field` = each
 *     top key of the item that differs;
 *   - when the items common to before and after stand in another order, that is a `change` of
 *     `{ kind: 'part', name: <the list's path joined by dots> }` with `field: 'order'`;
 *   - a list whose items lack the key or repeat it is compared as a plain part;
 *   - every other top-level key K of the record is a part: `{ kind: 'part', name: K }`, with
 *     `field` = each second-level key that differs where both sides are plain objects, and no
 *     field otherwise.
 *
 * WHICH LINE COVERS A DIFFERENCE: one naming the same thing (kind and id or name) with the same
 * op; for a `change`, a line with no field covers every field of the thing, a line with a field
 * covers that field alone. Values compare as the saved JSON does: a key holding `undefined` is
 * the same as no key.
 */
import { THING_KINDS } from '../../src/domain/townEdit/delta.js';

/** The keyed lists of a town's record. */
export const COLLECTIONS = Object.freeze([
  { path: ['npcs'], kind: 'person', key: 'id' },
  { path: ['relationships'], kind: 'tie', key: 'id' },
  { path: ['institutions'], kind: 'institution', key: 'name' },
  { path: ['powerStructure', 'factions'], kind: 'power', key: 'faction' },
  { path: ['economicState', 'primaryExports'], kind: 'export', key: '' },
  { path: ['economicState', 'primaryImports'], kind: 'import', key: '' },
  { path: ['stress'], kind: 'crisis', key: 'type' },
  { path: ['stressors'], kind: 'crisis', key: 'type' },
]);

const isPlain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Deep equality as the saved JSON sees it. */
export function sameJson(a, b) {
  if (a === b) return true;
  if (a === undefined || b === undefined || a === null || b === null) return false;
  if (typeof a !== typeof b) return false;
  if (typeof a === 'number') return Number.isNaN(a) && Number.isNaN(b);
  if (typeof a !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i += 1) if (!sameJson(a[i], b[i])) return false;
    return true;
  }
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) {
    const va = a[k];
    const vb = b[k];
    if (va === undefined && vb === undefined) continue;
    if (!sameJson(va, vb)) return false;
  }
  return true;
}

const keysOf = (...objs) => [...new Set(objs.flatMap((o) => (isPlain(o) ? Object.keys(o) : [])))].sort();

function keyedOrNull(list, key) {
  if (!Array.isArray(list)) return null;
  const map = new Map();
  for (const item of list) {
    const k = key === '' ? item : isPlain(item) ? item[key] : undefined;
    if (typeof k !== 'string' || !k || map.has(k)) return null;
    map.set(k, item);
  }
  return map;
}

function partDifferences(name, a, b, out, at = name) {
  if (sameJson(a, b)) return;
  if (isPlain(a) && isPlain(b)) {
    for (const f of keysOf(a, b)) {
      if (!sameJson(a[f], b[f])) out.push({ op: 'change', thing: { kind: 'part', name }, field: f, at: `${at}.${f}` });
    }
    return;
  }
  out.push({ op: 'change', thing: { kind: 'part', name }, at });
}

/** The lines of a card that one choice lays together. */
const CHOSEN_TOGETHER = [['secret.what', 'secret.stakes'], ['presentation.impression', 'presentation.disposition', 'presentation.behaviour']];
/** Whether every mark that was laid, moved or taken off stands on a line that changed with it, or on one that the same choice laid. */
export function marksComeWithTheirLines(before, after) {
  const at = (card, path) => path.split('.').reduce((o, k) => (o === null || o === undefined ? undefined : o[k]), card);
  const moved = keysOf(before._userEdits, after._userEdits).filter((path) => !sameJson(before._userEdits?.[path], after._userEdits?.[path]));
  return moved.length > 0 && moved.every((path) => [path, ...(CHOSEN_TOGETHER.find((lines) => lines.includes(path)) ?? [])].some((line) => !sameJson(at(before, line), at(after, line))));
}

function collectionDifferences(spec, a, b, out) {
  const name = spec.path.join('.');
  const ma = keyedOrNull(a ?? [], spec.key);
  const mb = keyedOrNull(b ?? [], spec.key);
  if (!ma || !mb) {
    if (!sameJson(a, b)) out.push({ op: 'change', thing: { kind: 'part', name }, at: name });
    return;
  }
  const keyWord = THING_KINDS[spec.kind];
  const thing = (k) => ({ kind: spec.kind, [keyWord]: k });
  for (const [k, item] of ma) {
    if (!mb.has(k)) { out.push({ op: 'remove', thing: thing(k), at: `${name}[${k}]` }); continue; }
    const next = mb.get(k);
    for (const f of keysOf(item, next)) {
      // the ledger's mark on a line of a person's card that its maker chose (src/domain/people/chosenLines.js) comes with the line, which the delta lists:
      // a mark on any other line is a difference of its own
      if (spec.kind === 'person' && (f === '_userEdits' || f === '_authored') && marksComeWithTheirLines(item, next)) continue;
      if (!sameJson(item[f], next[f])) out.push({ op: 'change', thing: thing(k), field: f, at: `${name}[${k}].${f}` });
    }
  }
  for (const k of mb.keys()) if (!ma.has(k)) out.push({ op: 'add', thing: thing(k), at: `${name}[${k}]` });
  const orderA = [...ma.keys()].filter((k) => mb.has(k));
  const orderB = [...mb.keys()].filter((k) => ma.has(k));
  if (!sameJson(orderA, orderB)) out.push({ op: 'change', thing: { kind: 'part', name }, field: 'order', at: `${name} (order)` });
}

/** Every difference between two records, each named by its thing. */
export function differences(before, after) {
  const out = [];
  const nested = new Map();
  for (const spec of COLLECTIONS) {
    if (spec.path.length === 1) continue;
    const top = spec.path[0];
    if (!nested.has(top)) nested.set(top, []);
    nested.get(top).push(spec);
  }
  for (const top of keysOf(before, after)) {
    const a = before?.[top];
    const b = after?.[top];
    const flat = COLLECTIONS.find((s) => s.path.length === 1 && s.path[0] === top);
    if (flat) { collectionDifferences(flat, a, b, out); continue; }
    const inner = nested.get(top);
    if (inner && isPlain(a) && isPlain(b)) {
      const innerKeys = new Set(inner.map((s) => s.path[1]));
      for (const spec of inner) collectionDifferences(spec, a[spec.path[1]], b[spec.path[1]], out);
      const restA = Object.fromEntries(Object.entries(a).filter(([k]) => !innerKeys.has(k)));
      const restB = Object.fromEntries(Object.entries(b).filter(([k]) => !innerKeys.has(k)));
      partDifferences(top, restA, restB, out);
      continue;
    }
    partDifferences(top, a, b, out);
  }
  return out;
}

const sameThing = (x, y) => x.kind === y.kind && x[THING_KINDS[x.kind]] === y[THING_KINDS[y.kind]];

function covers(line, diff) {
  if (!line || !line.thing || !sameThing(line.thing, diff.thing) || line.op !== diff.op) return false;
  if (diff.op !== 'change') return true;
  return line.field === undefined || line.field === diff.field;
}

/** Every difference between before and after that no line of the delta lists. */
export function unlistedDifferences(before, after, delta) {
  const lines = Array.isArray(delta) ? delta : [];
  return differences(before, after).filter((diff) => !lines.some((line) => covers(line, diff)));
}

/** Throws, naming each difference the delta does not list. */
export function expectOnlyListed(before, after, delta) {
  const unlisted = unlistedDifferences(before, after, delta);
  if (unlisted.length) {
    const shown = unlisted.slice(0, 20).map((d) => `${d.op} ${d.at}`).join('; ');
    throw new Error(`R1: ${unlisted.length} difference(s) the delta does not list: ${shown}`);
  }
}
