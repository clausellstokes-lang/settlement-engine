/**
 * store/tabDraft.js: A VISITOR'S TOWN NOT SAVED LIVES IN ITS TAB ALONE (the owner's order of 2026-12-25: left without saving, it is lost). It is
 * kept in the tab's own storage, never on the device, and a new load of the tab takes it up only where the town's page was not left:
 *   the page was reloaded;
 *   the browser had put the tab away and brings it back (a phone does so by itself): it says so, or it opens the tab at its old place without ever
 *     having told the page that it was being left;
 *   it stood on Create as a sign-in with Google or Discord was gone to (store/authSlice.js, authOAuth): a sign-in is no leaving;
 *   its save waits for a sign-in, which may lead through another site and back (generate/SaveToLibraryButton.jsx, lib/authIntents.js).
 * Any other load, a closed tab opened again among them, finds it gone, and it is taken out of the storage at once.
 *
 * The town rides in the store's own persisted shape as `anonDraft` (persistProjection.js writes it, persistMerge.js reads it); this module parts it
 * from the rest on its way to storage and joins it again on the way back.
 */
const TOWN = 'sf:town';
const LEFT = 'sf:town-left';
/** lib/authIntents.js keeps the waiting save under these; read here by hand, since that module stays out of the first load. */
const INTENT = 'sf:auth_intent';
const SAVE = 'save-settlement';
const INTENT_MS = 30 * 60 * 1000;
const TRIP = 'sf:sign-in-trip';

const read = (/** @type {string} */ key) => { try { return globalThis.sessionStorage?.getItem(key) ?? null; } catch { return null; } };
const write = (/** @type {string} */ key, /** @type {string | null} */ value) => {
  try {
    if (value === null) globalThis.sessionStorage?.removeItem(key);
    else globalThis.sessionStorage?.setItem(key, value);
  } catch { /* the tab does not remember */ }
};
const parsed = (/** @type {string | null} */ raw) => { try { return raw ? JSON.parse(raw) : null; } catch { return null; } };

/** Whether a save pressed signed out waits in this tab for the sign-in. */
export function saveWaitsForSignIn() {
  const held = parsed(read(INTENT));
  return held?.type === SAVE && typeof held.stashedAt === 'number' && Date.now() - held.stashedAt <= INTENT_MS;
}

/** A sign-in that leads through another site begins (`true`), or did not begin after all. The mark holds as long as a promised save does. */
export const markSignInTrip = (/** @type {boolean} */ begins) => write(TRIP, begins ? String(Date.now()) : null);
/** Whether a visitor's town waits for such a sign-in to come back, done, refused or given up. */
export function signInTripStands() {
  const at = Number(read(TRIP));
  return at > 0 && Date.now() - at <= INTENT_MS;
}
/** The person stands on Create again. */
export const spendSignInTrip = () => { if (read(TRIP) !== null) write(TRIP, null); };

/** Whether this load of the tab is the same visit to the town's page. */
export function townStays() {
  if (saveWaitsForSignIn() || signInTripStands()) return true;
  if (/** @type {any} */ (globalThis.document)?.wasDiscarded === true) return true;
  const load = /** @type {any} */ (globalThis.performance?.getEntriesByType?.('navigation')?.[0])?.type;
  return load === 'reload' || (load === 'back_forward' && read(LEFT) === null);
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => { if (read(TOWN) !== null) write(LEFT, '1'); });
  window.addEventListener('pageshow', (e) => { if (e.persisted) write(LEFT, null); });
}

/**
 * The store's storage, with the town parted from it.
 * @template {{ getItem: (name: string) => any, setItem: (name: string, value: any) => any, removeItem: (name: string) => any }} S
 * @param {S} device @returns {S}
 */
export function townInItsTab(device) {
  let kept = read(TOWN); // what the tab holds, so that a store write that leaves the town as it is does not write it again
  return {
    ...device,
    getItem: (name) => {
      const anonDraft = townStays() ? parsed(read(TOWN)) : null;
      write(LEFT, null);
      if (!anonDraft) { write(TOWN, null); kept = null; }
      const held = device.getItem(name);
      return held && { ...held, state: { ...held.state, anonDraft } };
    },
    setItem: (name, value) => {
      const { anonDraft = null, ...state } = value.state;
      const next = anonDraft ? JSON.stringify(anonDraft) : null;
      if (next !== kept) { write(TOWN, next); kept = next; }
      return device.setItem(name, { ...value, state });
    },
    removeItem: (name) => { write(TOWN, null); kept = null; return device.removeItem(name); },
  };
}
