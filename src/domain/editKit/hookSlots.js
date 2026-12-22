/**
 * domain/editKit/hookSlots.js: EVERY PLACE A HOOK'S LINE STANDS IN A RECORD (QUILLS 1). A tension and an event of one kind can hold
 * the same line, and so can two people; the maker's act on a line holds wherever the line stands. Each place: the part it belongs
 * to by its address, its field, its words, and the list and the place in it. An NPC's hook is written on the NPC's page: its place
 * is found here so that a line it shares with another card follows. Pure.
 */
import { cardPartAddress, listedPartAddress, ITEM_LINE } from './partFields.js';

/** The fields that hold a hook's line. */
export const HOOK_FIELDS = new Set(['plotHooks', 'hook', ITEM_LINE]);

/**
 * @typedef {{ kind: string, index: number, part: string|null, field: Array<string|number>, words: string, list: unknown[], at: number }} HookSlot
 * `kind` and `index`: the list the hook's thing stands in and its place there, as the hooks' collector names them.
 */

/** The lists whose cards carry `plotHooks`: the collector's name, the path, the address of a card. @type {ReadonlyArray<[string, string[], (card: unknown) => string|null]>} */
const CARRIERS = [
  ['npc', ['npcs'], (c) => cardPartAddress('npc', c)],
  ['quarrel', ['conflicts'], (c) => cardPartAddress('conflict', c)],
  ['quarrel', ['powerStructure', 'conflicts'], (c) => cardPartAddress('conflict', c)],
  ['tension', ['history', 'currentTensions'], (c) => cardPartAddress('tension', c)],
  ['event', ['history', 'historicalEvents'], (c) => cardPartAddress('event', c)],
];

/** @param {any} record @param {string[]} path @returns {any[]} */
const listAt = (record, path) => {
  const v = path.reduce((/** @type {any} */ o, k) => (o != null && typeof o === 'object' ? o[k] : undefined), record);
  return Array.isArray(v) ? v : [];
};

/** @param {unknown} record @returns {HookSlot[]} */
export function hookSlots(record) {
  /** @type {HookSlot[]} */
  const out = [];
  for (const [kind, path, addressOf] of CARRIERS) {
    listAt(record, path).forEach((card, index) => listAt(card, ['plotHooks']).forEach((words, n) => {
      if (typeof words === 'string' && words.trim()) out.push({ kind, index, part: addressOf(card), field: ['plotHooks', n], words, list: card.plotHooks, at: n });
    }));
  }
  const defence = listAt(record, ['economicState', 'safetyProfile', 'plotHooks']);
  defence.forEach((words, index) => {
    if (typeof words === 'string' && words.trim()) out.push({ kind: 'defense', index, part: listedPartAddress('defenseHook', words), field: [ITEM_LINE], words, list: defence, at: index });
  });
  return out;
}
