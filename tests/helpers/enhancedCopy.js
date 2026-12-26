/**
 * enhancedCopy.js: A SETTLEMENT WITH ITS TEXTS REWRITTEN, as an enhancement leaves it: every field a maker may write by hand (the table
 * domain/editKit/partFields.js) and, of every person, what they want, their secret, how they deal and their first hook, each its own sentence, so a
 * print can be asked for every one of them.
 */
import { CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { PART_KINDS, listedPartAddress, partAt, partFields } from '../../src/domain/editKit/partFields.js';

/** @typedef {{ kind: string, field: string, was: string, now: string }} Rewritten */

/** The addresses of every part of a record that has texts. @param {any} record @returns {Array<{ kind: string, address: string }>} */
export function partsOf(record) {
  const at = (/** @type {string[]} */ path) => path.reduce((/** @type {any} */ o, k) => o?.[k], record);
  return Object.entries(PART_KINDS).flatMap(([kind, k]) => (k.address ? [{ kind, address: k.address }]
    : (k.item ? [k.item] : k.lists || []).flatMap((list) => { const items = at(list); return (Array.isArray(items) ? items : []).map((item) => ({ kind, address: listedPartAddress(kind, item) })); })))
    .filter((p, i, all) => p.address && all.findIndex((q) => q.address === p.address) === i);
}

/** @param {any} record @returns {{ copy: any, words: Rewritten[] }} the copy, and each new text with the words it took the place of */
export function enhancedCopyOf(record) {
  const copy = structuredClone(record);
  /** @type {Rewritten[]} */ const words = [];
  const say = (/** @type {string} */ kind, /** @type {string} */ field, /** @type {string} */ was) => { const n = words.length + 1; const now = field === 'name' ? `Renamed Event ${n}` : `Line ${n} of the enhanced copy.`; words.push({ kind, field, was, now }); return now; };
  // every part is found by its forged words before any of them is changed
  const found = partsOf(copy).flatMap(({ kind, address }) => { const at = partAt(copy, address); return at ? [{ kind, at, fields: partFields(copy, address) }] : []; });
  for (const { kind, at, fields } of found) {
    for (const { field: [key, line], words: was } of fields) {
      const now = say(kind, String(key), was);
      for (const place of at.places) {
        const home = place.slice(0, -1).reduce((/** @type {any} */ o, k) => o[k], copy); const part = place.length ? home[place[place.length - 1]] : copy;
        if (typeof part === 'string') home[place[place.length - 1]] = now;
        else if (line != null) { if (Array.isArray(part[key])) part[key][line] = now; } else part[key] = now;
      }
    }
  }
  for (const npc of copy.npcs || []) {
    if (npc.goal && typeof npc.goal === 'object') for (const k of ['short', 'long']) if (typeof npc.goal[k] === 'string' && npc.goal[k]) npc.goal[k] = say('npc', `goal.${k}`, npc.goal[k]);
    if (npc.secret && typeof npc.secret === 'object') for (const k of ['what', 'stakes']) if (typeof npc.secret[k] === 'string' && npc.secret[k]) npc.secret[k] = say('npc', `secret.${k}`, npc.secret[k]);
    if (typeof npc.presentation?.behaviour === 'string') npc.presentation.behaviour = say('npc', 'presentation.behaviour', npc.presentation.behaviour);
    if (Array.isArray(npc.plotHooks) && typeof npc.plotHooks[0] === 'string') npc.plotHooks[0] = say('npc', 'plotHooks.0', npc.plotHooks[0]);
  }
  copy.thesis = 'The opening account of the enhanced copy.\n\nIts second paragraph.';
  return { copy, words };
}

/** Every card of a kind by its address. @param {any} record @param {string} kind @returns {string[]} */
export const cardsOf = (record, kind) => {
  const lists = CARD_KINDS[kind].lists.filter((path) => !path.includes('*'));
  const all = lists.flatMap((path) => { const v = path.reduce((/** @type {any} */ o, k) => o?.[k], record); return Array.isArray(v) ? v : v && typeof v === 'object' ? [v] : []; });
  return [...new Set(all.map((card) => CARD_KINDS[kind].idOf(card)).filter(Boolean).map((id) => `card:${kind}:${id}`))];
};
