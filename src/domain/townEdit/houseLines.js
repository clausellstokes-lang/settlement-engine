/**
 * domain/townEdit/houseLines.js: WHAT THE HOUSE KINDS SHARE: the lines of a change, what a change of the powers leaves,
 * and the maker's toggles. Read by the add, the removal, the goods and the crises of a town's houses. A leaf: it imports
 * no kind, so that the add (which takes a smaller form out by the removal) and the removal make no ring of imports.
 */
import { sameJson } from '../../kernel/sameJson.js';

/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {import('./delta.js').LeftLine} LeftLine */
/** @typedef {import('./houseWorking.js').TakenUnit} TakenUnit */
/** @typedef {Record<string, unknown>} Rec */

/** On an added institution: the id of the person the town editor made for it, who leaves with it. */
export const FACE_MARK = 'townEditFace';

/** The settings' key of the forge's institution toggles, and the record's two homes of the settings. */
export const TOGGLES = '_institutionToggles';
const SETTINGS_HOMES = Object.freeze(['config', '_config']);

/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : {});
/** @param {unknown} v @returns {Rec[]} */
const list = (v) => (Array.isArray(v) ? v.map(rec) : []);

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
