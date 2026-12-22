/**
 * townPages/rumourNames.js: WHERE A PRESSED NAME GOES IN A RUMOUR'S WORDS (QUILLS 2; the owner, 2026-12-22, 08:21 UTC: "choose to pick
 * from a pool of both NPCs and text for that section or write it yourself"). Pure.
 *   - in a line of the pool, an NPC takes the place of the one the line names: the one the writing mark stands in, else the first;
 *   - in the maker's own words, a name takes the place of the name the mark stands in, or of the words that are marked;
 *   - everywhere else it goes in at the mark, or at the end where nobody has written yet, and the words are the maker's own.
 */

/** @typedef {{ id: string, name: string, group: 'institutions'|'npcs'|'powers' }} Name */
/** @typedef {{ slot: string, id: string, said: string }} Told  an NPC a line of the pool names, by the words it is told with */

/** The first place of a name in the words, whole. @param {string} text @param {string} name @param {number} [from] @returns {number} */
function placeOf(text, name, from = 0) {
  for (let i = name ? text.indexOf(name, from) : -1; i >= 0; i = text.indexOf(name, i + 1)) {
    if (!/[\p{L}\p{N}]/u.test((text[i - 1] || '') + (text[i + name.length] || ''))) return i;
  }
  return -1;
}
/** Whether the mark stands in these letters: inside them, or marking some of them. */
const inside = (/** @type {[number, number]} */ [a, b], /** @type {number} */ from, /** @type {number} */ to) => (a === b ? a > from && a < to : a < to && b > from);

/**
 * @param {{ text: string, mark: [number, number] | null, name: Name, told: Told[], names: ReadonlyArray<string> }} at `mark` null: nobody
 *   has written yet; `told` the NPCs of a line of the pool, none for the maker's own words; `names` every name the settlement prints
 * @returns {{ people: Record<string, string> } | { words: string, mark: [number, number] }}
 */
export function nameIn({ text, mark, name, told, names }) {
  if (name.group === 'npcs' && told.length) {
    const stands = told.map((t) => ({ ...t, from: placeOf(text, t.said) }));
    const slot = mark ? stands.find((t) => t.from >= 0 && inside(mark, t.from, t.from + t.said.length)) : stands[0];
    if (slot) {
      // two NPCs of one rumour are never the same one: the other gives up its place for the one that leaves
      const twin = told.find((t) => t.slot !== slot.slot && t.id === name.id);
      return { people: { [slot.slot]: name.id, ...(twin ? { [twin.slot]: slot.id } : {}) } };
    }
  }
  let [from, to] = mark || [text.length, text.length];
  if (mark) {
    for (const held of [...new Set(names)].sort((a, b) => b.length - a.length)) {
      let at = placeOf(text, held);
      while (at >= 0 && !inside(mark, at, at + held.length)) at = placeOf(text, held, at + 1);
      if (at >= 0) { from = Math.min(from, at); to = Math.max(to, at + held.length); break; }
    }
  }
  const before = text.slice(0, from);
  const after = text.slice(to);
  const lead = before && !/[\s(\u201c"'\u2018-]$/.test(before) ? ' ' : '';
  const tail = /^[\p{L}\p{N}]/u.test(after) ? ' ' : '';
  const end = from + lead.length + name.name.length;
  return { words: `${before}${lead}${name.name}${tail}${after}`, mark: [end, end] };
}
