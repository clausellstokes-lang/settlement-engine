/**
 * heldStore.js: THE LIVE STORE, FOR THE LAZY LEAVES THAT store/index.js ITSELF LOADS. The store hands itself in once
 * (`holdStore`), as it does to lib/customContentSource.js; they read it here and do not import store/index.js, so they
 * make no ring of imports with it. The readers: notesDraft.js and freshSaveListRead.js.
 */
/** @typedef {typeof import('./index.js').useStore} Store */

/** @type {Store | null} */
let held = null;
/** @type {Array<(store: Store) => void>} */
let waiting = [];

/** @param {Store} store */
export function holdStore(store) {
  held = store;
  const due = waiting;
  waiting = [];
  for (const run of due) run(store);
}

/** The store, or null before it is made. @returns {Store | null} */
export const heldStore = () => held;

/** Run with the store: now if it is made, else once it is. @param {(store: Store) => void} run */
export function whenStoreHeld(run) {
  if (held) run(held);
  else waiting.push(run);
}
