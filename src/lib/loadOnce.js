/**
 * loadOnce.js - a late file asked for once and kept, unless it did not come.
 *
 * A rejected `import()` that is kept is kept for the whole visit: every later press gets the same
 * rejection, though the connection has long come back. So nothing that failed is kept, and the next one
 * who asks tries again. @enforced-by tests/lint/lateLoads.walker.test.js
 *
 * @template T
 * @param {() => Promise<T>} load
 * @returns {() => Promise<T>}
 */
export function loadOnce(load) {
  /** @type {Promise<T>|null} */
  let kept = null;
  return () => (kept ||= load().catch((error) => { kept = null; throw error; }));
}
