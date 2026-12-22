/**
 * THE SHARE VEIL ACROSS A RESTORED SNAPSHOT (LIFT 3, unit H3; the chair's order of 22:57 UTC on 2026-12-21). A snapshot restored
 * brings back a whole earlier record, its powers' names and its people's places among them. The share's overrides are carried to
 * it, by the rules of the two carries beside this one:
 *   - a hide on a power or a conflict goes to the restored card at its place too (`veilRename.js :: veilKeysMovedBy`), and a
 *     power's to each name it carried before (`formerNames`) that the restored record holds; the address it had is kept;
 *   - a hide on a power or a conflict that finds no such card goes to every restored card of its kind that the record as it stands
 *     does not hold: which of them it was made for is not known, so none of them is left open;
 *   - the people by `veilRegeneration.js`, the same person being the one of the same name in both records, and only where one alone
 *     bears it: a hide follows them, a showing stands with them alone.
 * No showing of a power or a conflict is added, and one already at a restored key stands by `carryWritingsTo`'s rule. Pure; where nothing moves the overrides come back as they came.
 * @enforced-by tests/domain/display/veilRestore.test.js
 */
import { CARD_KINDS, parseVeilAddress, readShareVeil } from './galleryVeil.js';
import { galleryMemberKey } from './publicSafe.js';
import { carryVeilAcrossRegeneration } from './veilRegeneration.js';
import { carryWritingsTo, veilKeysMovedBy } from './veilRename.js';

/** @typedef {Record<string, any>} Rec */
/** @param {unknown} v @returns {Rec[]} */
const recs = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object' && !Array.isArray(x)) : []);
/** @param {any} rec @returns {Rec[]} */
const powersOf = (rec) => (recs(rec?.powerStructure?.factions).length ? recs(rec.powerStructure.factions) : recs(rec?.factions));
/** @param {Rec} power @returns {string} */
const nameOf = (power) => String(power.faction || power.name || '');

/** The person each name is, where one alone bears it: name to key. @param {any} rec @returns {Map<string, string>} */
function peopleByName(rec) {
  /** @type {Map<string, string>} */ const out = new Map();
  /** @type {Set<string>} */ const twice = new Set();
  for (const n of recs(rec?.npcs)) {
    const name = String(n.name || '');
    if (!name || out.has(name)) twice.add(name);
    out.set(name, galleryMemberKey(n));
  }
  for (const name of twice) out.delete(name);
  return out;
}

/** The kinds whose card is known by a name: the name moves, and the key with it. */
const NAMED = Object.freeze(['faction', 'conflict']);

/** The keys of every card of a kind in a record. @param {any} rec @param {string} kind @returns {Set<string>} */
function keysOf(rec, kind) {
  /** @type {Set<string>} */ const out = new Set();
  for (const path of CARD_KINDS[kind].lists) {
    /** @type {any} */ let cur = rec;
    for (const seg of path) cur = cur?.[seg];
    for (const card of recs(cur)) out.add(CARD_KINDS[kind].idOf(card));
  }
  return out;
}

/**
 * Each card a restore puts back under another key: `${kind}\u0000${key now}` to its keys there.
 * @param {any} before @param {any} after @param {Array<{ address: string, hidden: boolean }>} deltas the share's writings
 */
function keysBack(before, after, deltas) {
  /** @type {Map<string, Set<string>>} */
  const out = new Map();
  const add = (/** @type {string} */ from, /** @type {string} */ to) => { out.set(from, (out.get(from) || new Set()).add(to)); };
  for (const [from, to] of veilKeysMovedBy(before, after)) if (NAMED.includes(from.split('\u0000')[0])) add(from, to);
  const there = new Map(powersOf(after).map((p) => [nameOf(p), CARD_KINDS.faction.idOf(p)]));
  for (const power of powersOf(before)) {
    for (const former of Array.isArray(power.formerNames) ? power.formerNames : []) {
      const to = there.get(nameOf(former && typeof former === 'object' ? former : { faction: former }));
      if (to && to !== CARD_KINDS.faction.idOf(power)) add(`faction\u0000${CARD_KINDS.faction.idOf(power)}`, to);
    }
  }
  const [held, back] = [before, after].map((rec) => new Map(NAMED.map((kind) => [kind, keysOf(rec, kind)])));
  for (const d of deltas) {
    const p = d.hidden ? parseVeilAddress(d.address) : null;
    if (!p || (p.type !== 'card' && p.type !== 'field') || !NAMED.includes(p.kind)) continue;
    const from = `${p.kind}\u0000${p.id}`;
    if (out.has(from) || back.get(p.kind)?.has(p.id)) continue;
    for (const id of back.get(p.kind) || []) if (!held.get(p.kind)?.has(id)) add(from, id);
  }
  return out;
}

/**
 * @param {unknown} overrides the share's gallery_member_overrides @param {unknown} before the record as it stands
 * @param {unknown} after the record restored @returns {unknown}
 */
export function carryVeilAcrossRestore(overrides, before, after) {
  const { deltas } = readShareVeil(overrides);
  const moved = deltas.length ? keysBack(before, after, deltas) : new Map();
  const carried = carryWritingsTo(overrides, moved, { showings: false });
  const [was, now] = [peopleByName(before), peopleByName(after)];
  const preserved = [...now].filter(([name]) => was.has(name)).map(([name, id]) => ({ id, fromId: /** @type {string} */ (was.get(name)) }));
  return carryVeilAcrossRegeneration(carried, before, after, { preserved }, moved);
}
