import { Component, startTransition } from 'react';
import { createRoot } from 'react-dom/client';
import { loadVoices } from '../primitives/CardVoice.jsx';
import { loadPowerSays } from '../../lib/powerSays.js';
import { reportError } from '../../lib/errorReporter.js';
import { blocksRead } from './pageRead.js';
import { PAGE_ORDER } from './dossierPages.js';
import { hookNamesFor } from './pagesReader.js';

/**
 * changeLog/readPages.jsx: WHAT THE DOSSIER PRINTS OF ONE STATE (CHRONICLE 2). The maker's own dossier is drawn from the state it is handed
 * (dossier/PastDossier.jsx, one page at a time, as a computer shows it) on a piece of page nobody sees, and read off (pageRead.js): so nothing a page
 * prints can be missed and there is no second maker of texts.
 *
 * WHICH PAGES a state has is the dossier's own word (`onPage`): a page added next year is read with the others.
 *
 * NEVER IN THE WAY: one page a slot, and between two slots the browser has its turn. React draws in slices of its own; what is read is read once
 * the page has settled. A page that cannot be drawn is named as failed and stops no other. Nothing here writes.
 *
 * @typedef {import('../../domain/changeLog/compareReadings.js').Reading} Reading
 * @typedef {import('../../domain/changeLog/compareReadings.js').ReadPage} ReadPage
 * @typedef {{ settlement: any, dossierEdits?: any, aiData?: any, name?: string, tier?: string }} State
 */

/** How long a page may take to settle, its own code to load included, before it counts as not drawn. A turn the machine did not give (asleep, or busy with
 * something else) is not the page's: it counts for no more than TURN_MS. */
const PATIENCE_MS = 20_000;
const TURN_MS = 250;
/** The page every dossier has. */
const FIRST = 'overview';

/** The next free moment of this window. @returns {Promise<void>} */
export const freeMoment = () => new Promise((done) => {
  if (typeof globalThis.requestIdleCallback === 'function') globalThis.requestIdleCallback(() => done(), { timeout: 500 });
  else setTimeout(done, 0);
});

/** Says that the pages beneath it could not be drawn, to the reading and to the site's owner. @extends {Component<{ onFailed: () => void, seed: string|null, children?: import('react').ReactNode }>} */
class Fallen extends Component {
  /** @param {{ onFailed: () => void, seed: string|null, children?: import('react').ReactNode }} props */
  constructor(props) { super(props); this.state = { fallen: false }; }
  static getDerivedStateFromError() { return { fallen: true }; }
  componentDidCatch(/** @type {unknown} */ error) { reportError(error, { kind: 'dossier.past.whole', seed: this.props.seed }); this.props.onFailed(); }
  render() { return /** @type {{ fallen: boolean }} */ (this.state).fallen ? null : this.props.children; }
}

/** The dossier of one state on a piece of page nobody sees, a page of it at a time. @param {any} PastDossier @param {any} state */
function drawing(PastDossier, state) {
  const place = document.createElement('div');
  let spoke = () => {};
  const watch = new MutationObserver(() => spoke());
  watch.observe(place, { childList: true, subtree: true, characterData: true });
  let fallen = false;
  const fell = () => { fallen = true; spoke(); };
  const root = createRoot(place, { onCaughtError: () => {}, onUncaughtError: fell });
  return {
    place,
    close: () => { watch.disconnect(); root.unmount(); },
    /** One page, drawn and at rest. @param {string} page @returns {Promise<{ pages: string[] } | null>} every page the state has; null where this one could not be drawn */
    async page(page) {
      /** @type {{ page: string | null, pages: string[] } | null} */
      let told = null;
      const onPage = (/** @type {string | null} */ drawn, /** @type {string[]} */ pages) => { if (drawn === page || drawn === null) { told = { page: drawn, pages }; spoke(); } };
      startTransition(() => { root.render(<Fallen onFailed={fell} seed={state.settlement?._seed ?? null}><PastDossier state={state} page={page} onPage={onPage} bare /></Fallen>); });
      let [waited, from] = [0, Date.now()];
      // the page is at rest when two turns in a row leave it as it is
      for (let still = 0, stood = -1; still < 2;) {
        await new Promise((done) => { const t = setTimeout(done, still ? 0 : 30); spoke = () => { clearTimeout(t); setTimeout(done, 0); }; });
        const at = Date.now();
        waited += Math.min(at - from, TURN_MS);
        from = at;
        const said = /** @type {{ page: string | null, pages: string[] } | null} */ (told);
        if (fallen || (said && said.page === null) || (!said && waited > PATIENCE_MS)) return null;
        const now = said && !place.querySelector('[aria-busy="true"]') ? place.getElementsByTagName('*').length : -1;
        if (now >= 0 && now === stood) still += 1; else still = 0;
        stood = now;
        if (now < 0 && waited > PATIENCE_MS) return null;
      }
      return told;
    },
  };
}

/**
 * Everything the dossier prints of a state, page by page. @param {State} state @param {{ take?: (place: Element) => any }} [asked] `take`: another eye on the same drawn page, for a case @returns {Promise<Reading>}
 */
export async function readDossier(state, { take = (place) => blocksRead(place, { spots: true }) } = {}) {
  // the words that come with modules of their own stand before the first page is drawn
  const [{ default: PastDossier }, , { townRumorsOf }] = await Promise.all([import('../dossier/PastDossier.jsx'), loadVoices(), import('../../domain/rumors/townRumors.js'), import('../../domain/rumors/rumorWords.js'), loadPowerSays().catch(() => null)]);
  // what the people say is held by the record once it is worked out: in a slot of its own, or it falls into the one of the first card that quotes someone
  await freeMoment();
  try { townRumorsOf(state.settlement); } catch { /* the page that prints them says so */ }
  const seen = drawing(PastDossier, { ...state, hookNames: hookNamesFor(state.settlement) });
  /** @type {ReadPage[]} */
  const out = [];
  try {
    const queue = [FIRST];
    while (queue.length) {
      const page = /** @type {string} */ (queue.shift());
      await freeMoment();
      const drawn = await seen.page(page).catch(() => null);
      if (page === FIRST) queue.push(...(drawn?.pages.filter((id) => id !== FIRST) || []));
      if (drawn) { await freeMoment(); out.push({ id: page, blocks: take(seen.place) }); } else out.push({ id: page, failed: true, blocks: [] });
    }
  } finally { seen.close(); }
  const place = (/** @type {ReadPage} */ p) => { const at = PAGE_ORDER.indexOf(p.id); return at < 0 ? PAGE_ORDER.length : at; };
  return { pages: out.sort((a, b) => place(a) - place(b)) };
}
