/**
 * store/narrationFollows.js: A NEW NAME'S WAY INTO THE NARRATION, WAITED FOR (CHRONICLE 2). The narration takes a renamed thing's new name by its own
 * writer, a moment after the change has landed and waited for by nobody; the Chronicle's entry of that change reads the pages once it has. A leaf.
 */
/** @type {Map<string, Set<Promise<unknown>>>} */
const underway = new Map();

/** @template T @param {unknown} saveId @param {Promise<T>} work @returns {Promise<T>} the same */
export function narrationFollowing(saveId, work) {
  const key = String(saveId);
  const mine = underway.get(key) || new Set();
  underway.set(key, mine.add(work));
  const done = () => { mine.delete(work); if (!mine.size && underway.get(key) === mine) underway.delete(key); };
  work.then(done, done);
  return work;
}
/** Everything of this settlement still on its way, or null where nothing is. @param {unknown} saveId @returns {Promise<unknown> | null} */
export const narrationFollowed = (saveId) => { const mine = underway.get(String(saveId)); return mine ? Promise.allSettled([...mine]) : null; };
