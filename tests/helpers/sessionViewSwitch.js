/**
 * tests/helpers/sessionViewSwitch.js: THE SESSION VIEW'S SWITCH IN A TEST'S OWN RUN (CURES AFTER 1, job (A); the owner's word of
 * 2026-12-16 hides the session view behind `src/config/sessionView.js`, on the pattern of tests/helpers/worldTabsSwitch.jsx).
 *
 * A file that reads either way into the session view mocks the switch's module with this one line:
 *   vi.mock('../../src/config/sessionView.js', async () => (await import('../helpers/sessionViewSwitch.js')).SWITCH_MODULE);
 * The switch lives on the global object and is read at each render; `setSessionViewShown(true)` turns it on for a case, and the
 * file puts it back with `setSessionViewShown(SHIPPED)` after each case. SHIPPED is the value the code ships with.
 */
const KEY = '__curesAfterSessionView';
/** The value `src/config/sessionView.js` ships with: hidden. */
export const SHIPPED = false;
const state = () => (globalThis[KEY] ??= { shown: SHIPPED });

/** The mocked module: the switch read at each render. */
export const SWITCH_MODULE = Object.freeze({
  get SESSION_VIEW_SHOWN() { return state().shown; },
});

/** @param {boolean} shown */
export function setSessionViewShown(shown) { state().shown = !!shown; }
