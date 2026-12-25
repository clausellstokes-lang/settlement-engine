/**
 * kernel/sameJson.js: IS THIS THE SAME AS THAT, AS THE SAVED RECORD SEES IT.
 *
 * The database hands a settlement back with the keys of every object in an order of its own, and a step of the change pages lays a part
 * anew in the order its writer gives them. Held side by side as text the two differ where nothing changed, and "What changes" then names a
 * page that stands as it was. Here the order of the keys says nothing, and a key that holds `undefined` is no key. Pure.
 * @enforced-by tests/domain/townEdit/keysInAnotherOrder.test.js
 */

/**
 * @param {unknown} a @param {unknown} b
 * @returns {boolean}
 */
export function sameJson(a, b) {
  if (a === b) return true;
  if (a == null || b == null || typeof a !== typeof b) return false;
  if (typeof a !== 'object') return typeof a === 'number' && Number.isNaN(a) && Number.isNaN(/** @type {number} */ (b));
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) {
    const other = /** @type {unknown[]} */ (b);
    return a.length === other.length && a.every((x, i) => sameJson(x, other[i]));
  }
  const [mine, theirs] = [/** @type {Record<string, unknown>} */ (a), /** @type {Record<string, unknown>} */ (b)];
  for (const k of new Set([...Object.keys(mine), ...Object.keys(theirs)])) if (!sameJson(mine[k], theirs[k])) return false;
  return true;
}

/** A value as text with its keys in one order, for a seal or a key of a map. @param {any} v @returns {string} */
export function inOneOrder(v) {
  if (v === null || typeof v !== 'object') return JSON.stringify(v ?? null);
  if (Array.isArray(v)) return `[${v.map(inOneOrder).join(',')}]`;
  return `{${Object.keys(v).filter((key) => v[key] !== undefined).sort().map((key) => `${JSON.stringify(key)}:${inOneOrder(v[key])}`).join(',')}}`;
}
