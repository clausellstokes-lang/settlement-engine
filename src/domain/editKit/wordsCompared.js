/**
 * domain/editKit/wordsCompared.js: HOW TWO TEXTS OF ONE SETTLEMENT ARE COMPARED, in one place: each name one sign, then letters alone. The count
 * of suggestions (lib/suggestionTally.js) and the mark of the maker's own typing (typedByMaker.js) ask the same question, so neither can call a
 * line suggested that the other calls typed. Pure.
 * @enforced-by tests/lib/suggestionTally.test.js
 */
import { fnv1a32, mix32 } from '../../kernel/proseHash.js';

/** What stands in a name's place while words are compared; a slot of a table (`{a}`) stands for a name too. */
const SIGN = '\uE001';
/** What stands for the settlement's size: one line is one line in a village and in a city. */
const PLACE = '\uE002';

/** @param {unknown} v @returns {any[]} */
const list = (v) => (Array.isArray(v) ? v : []);
/** Where a settlement keeps the names it is given after its forging: its neighbours' and its god's. */
const LATER = Object.freeze([['', 'neighbourNetwork'], ['', 'neighborRelationship'], ['config', 'primaryDeitySnapshot']]);
/** @type {WeakMap<object, string[]>} */
const NAMES = new WeakMap();

/**
 * The names a settlement holds: its own, its neighbours', its people's (whole, and each part of them), its houses', its powers', its government's and its gods'.
 * @param {any} settlement @returns {string[]}
 */
export function namesOf(settlement) {
  if (!settlement || typeof settlement !== 'object') return [];
  const known = NAMES.get(settlement);
  if (known) return known;
  const power = settlement.powerStructure || {};
  const people = list(settlement.npcs).flatMap((p) => [p?.name, ...String(p?.name ?? '').split(/[\s()]+/).filter((w) => /^\p{Lu}/u.test(w) && w !== 'The')]);
  const named = (/** @type {any} */ x) => (typeof x === 'string' ? [x] : [x?.name, x?.faction, x?.neighbourName, x?.neighborName, ...list(x?.formerNames)]);
  const rows = [...[settlement.institutions, power.factions].flatMap(list), ...LATER.flatMap(([from, key]) => { const at = (from ? settlement[from] : settlement)?.[key]; return Array.isArray(at) ? at : [at]; })];
  const all = [settlement.name, power.government, ...people, ...rows.flatMap(named),
    ...list(settlement.conflicts).flatMap((c) => list(c?.parties)), ...list(power.factionRelationships).flatMap((t) => list(t?.pair))];
  const names = [...new Set(all.filter((n) => typeof n === 'string').map((n) => n.replace(/[\u2018\u2019]/g, "'").replace(/^the\s+/i, '').trim()).filter((n) => n.length > 1 && /\p{L}/u.test(n)))];
  NAMES.set(settlement, names);
  return names;
}

/** One list of names is asked for many lines: what finds any of them, kept by the list. @type {WeakMap<ReadonlyArray<string>, RegExp>} */
const FINDS = new WeakMap();
/** @param {ReadonlyArray<string>} names @returns {RegExp} */
function anyOf(names) {
  let finds = FINDS.get(names);
  if (!finds) {
    const any = [...names].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    finds = new RegExp(`(?<![\\p{L}\\p{N}])(?:[Tt]he )?(?:${any})(?![\\p{L}\\p{N}])`, 'gu');
    FINDS.set(names, finds);
  }
  return finds;
}

/** Words as they are compared: each name one sign, with the article before it and the possessive after it; then letters alone. @param {unknown} words @param {ReadonlyArray<string>} names */
export function wordsCompared(words, names) {
  let text = String(words ?? '').replace(/[\u2018\u2019]/g, "'").replace(/(?:\b[Tt]he )?\{[^{}|]*\}/g, SIGN);
  if (names.length) {
    text = text.replace(anyOf(names), SIGN);
  }
  return text.toLowerCase().replace(/\uE001(?:'s\b|')/g, SIGN).replace(/[^\p{L}\p{N}\uE001]+/gu, ' ').trim().replace(/(?<!\p{L})(?:thorp|hamlet|village|town|city|metropolis)(?!\p{L})/gu, PLACE);
}

/**
 * The code of a suggested line: 11 small letters and digits (twelve could be taken for an id, which the totals leave out).
 * @param {unknown} words @param {ReadonlyArray<string>} [names] the settlement's own names
 * @returns {string}
 */
export function suggestionCode(words, names = []) {
  const text = wordsCompared(words, names);
  return `${fnv1a32(text).toString(36).padStart(7, '0')}${mix32(fnv1a32(`~${text}`)).toString(36).padStart(7, '0').slice(-4)}`;
}
