/**
 * The lists of the Forge form (institutions, services, exports) count as its other choices do: once until the next forge. The
 * settlement that stands in the store tells a forge, so nothing of this is asked of the first page.
 */
import { useStore } from '../../store/index.js';

/** @type {Set<string>} */
const counted = new Set();
/** @type {unknown} */
let standing;

/** Is this the list's first change since the last forge? @param {string} list @returns {boolean} */
export function firstSinceForge(list) {
  const { settlement } = useStore.getState();
  if (settlement !== standing) { standing = settlement; counted.clear(); }
  if (counted.has(list)) return false;
  counted.add(list);
  return true;
}
