import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { useStore } from '../../../../store/index.js';
import DossierRail from '../../DossierRail.jsx';

/**
 * samples/look/LookRailMount.jsx: THE RAIL'S PART, MOUNTED FOR A SAMPLE PAGE (LOOK FRAME 7, unit M3, the eighteenth chair,
 * 2026-12-12; the chair's ruling of 07:43 UTC, way (a), on six conditions). A SAMPLE: imported by the look samples' registry
 * alone (through LookRail.jsx's rail pages); nothing that ships imports it.
 *
 * WHY A MOUNT: the samples' tool writes a page by a static render, which runs no effects; the rail's list reads the page
 * after mount (its law R2) and the store gives a static render its initial state, so a static render of the part draws no
 * list and the wrong rungs (LOOK FRAME 7's STATE, unit M3). Here the part is MOUNTED as the app mounts it, in a DOM of the
 * repository's own (jsdom), for the one page: each page's state is reached as a user or the app reaches it (the store set
 * through its own setter; the tab's page in the DOM as the part's children, so the list reads it by its own law; effects
 * let run; a shut rail reached by the device's key seeded before the mount, or by a press of "Hide" on the real control),
 * and the markup the part leaves is kept, WITHOUT SCRIPT, as every sample page is. Nothing is written into it by hand.
 *
 * THE MOUNT, for that page only: a fresh window; its globals set and every one restored after; React's DOM renderer taken
 * fresh (its id counter runs across roots, so two mounts of one page would differ in the list's select id otherwise); the
 * window closed. The store loads with no storage in the samples' run (it is imported where there is no window), so no state
 * on a page comes from a storage; the window's storage is empty but for a seeded key.
 */

const require = createRequire(import.meta.url);
const GLOBALS = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'MutationObserver', 'getComputedStyle',
  'requestAnimationFrame', 'cancelAnimationFrame', 'localStorage', 'IS_REACT_ACT_ENVIRONMENT'];
const FRESH = /[\\/]node_modules[\\/](react-dom|scheduler)[\\/]/;

/** The inert callback every verb of a sample is handed (a sample acts on nothing). */
const INERT = () => {};
/** The handlers the hero hands the live panel (useNextActionRailHandlers.js), each inert; `onSave` is never wired there. */
export const HERO_HANDLERS = Object.freeze(Object.fromEntries(['onCanonize', 'onApplyEvent', 'onSessionMode', 'onEdit', 'onPolishAi',
  'onRegenerateAi', 'onExport', 'onShare', 'onPlaceOnMap'].map((k) => [k, INERT])));

/**
 * The part's markup for one page. `props` are the part's own (the list's three but `children`, the hero's, edit mode's, the
 * narration's); `columnHtml` the tab's page as rendered; `store` the store's state for the page, set by its own setter;
 * `tier` the account's tier (set in the store's auth); `key` a word seeded under the device's key before the mount (the owner's shut rail); `pressHide` a press of the head line
 * after the mount (a visitor's shut rail, which no key remembers).
 */
export function mountRail({ props, columnHtml, store = {}, tier = 'premium', key = null, pressHide = false }) {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { pretendToBeVisual: true, url: 'http://localhost/' });
  const w = dom.window;
  const saved = GLOBALS.map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]);
  const set = { window: w, document: w.document, navigator: w.navigator, HTMLElement: w.HTMLElement, Element: w.Element, Node: w.Node,
    MutationObserver: w.MutationObserver, getComputedStyle: w.getComputedStyle.bind(w), requestAnimationFrame: w.requestAnimationFrame.bind(w),
    cancelAnimationFrame: w.cancelAnimationFrame.bind(w), localStorage: w.localStorage, IS_REACT_ACT_ENVIRONMENT: true };
  for (const [k, v] of Object.entries(set)) Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
  try {
    for (const k of Object.keys(require.cache)) if (FRESH.test(k)) delete require.cache[k];
    const { createRoot } = require('react-dom/client');
    const { act } = require('react');
    useStore.setState({ ...store, auth: { ...useStore.getState().auth, tier, role: null } });
    if (key) w.localStorage.setItem('sf:dossier:rail', key);
    const host = w.document.createElement('div');
    w.document.body.appendChild(host);
    const root = createRoot(host);
    act(() => { root.render(<DossierRail {...props}><div dangerouslySetInnerHTML={{ __html: columnHtml }} /></DossierRail>); });
    if (pressHide) {
      const head = host.querySelector('.lk-dr > details > summary');
      act(() => { head.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true })); });
    }
    const html = host.innerHTML;
    act(() => { root.unmount(); });
    return html;
  } finally {
    for (const [k, d] of saved) { if (d) Object.defineProperty(globalThis, k, d); else delete globalThis[k]; }
    w.close();
  }
}
