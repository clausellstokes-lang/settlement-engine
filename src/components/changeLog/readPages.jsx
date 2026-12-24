import { Component, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { plainWords } from '../../domain/changeLog/compareReadings.js';
import { loadVoices } from '../primitives/CardVoice.jsx';
import { blocksRead } from './pageRead.js';
import { DRAWN_PAGES } from './dossierPages.js';

/**
 * changeLog/readPages.jsx: WHAT THE DOSSIER PRINTS OF ONE STATE (CHRONICLE 2). The maker's own dossier is drawn from the state it is handed
 * (drawnDossier.jsx, one page at a time, as a computer shows it) on a piece of page nobody sees, and read off (pageRead.js): so nothing a page
 * prints can be missed and there is no second maker of texts.
 *
 * NEVER IN THE WAY: one page a slot, and between two slots the browser has its turn. React draws in slices of its own; what is read is read once
 * the page has settled. A page that cannot be drawn is named as failed and stops no other. Nothing here writes.
 *
 * @typedef {import('../../domain/changeLog/compareReadings.js').Reading} Reading
 * @typedef {import('../../domain/changeLog/compareReadings.js').ReadPage} ReadPage
 * @typedef {{ settlement: any, dossierEdits?: any, aiData?: any, name?: string, tier?: string }} State
 */

/** How long a page may take to settle, its own code to load included, before it counts as not drawn. */
const PATIENCE_MS = 20_000;

/** The next free moment of this window. @returns {Promise<void>} */
export const freeMoment = () => new Promise((done) => {
  if (typeof globalThis.requestIdleCallback === 'function') globalThis.requestIdleCallback(() => done(), { timeout: 500 });
  else setTimeout(done, 0);
});

/** Says that the page beneath it could not be drawn. @extends {Component<{ onFailed: () => void, children?: import('react').ReactNode }>} */
class Fallen extends Component {
  /** @param {{ onFailed: () => void, children?: import('react').ReactNode }} props */
  constructor(props) { super(props); this.state = { fallen: false }; }
  static getDerivedStateFromError() { return { fallen: true }; }
  componentDidCatch() { this.props.onFailed(); }
  render() { return /** @type {{ fallen: boolean }} */ (this.state).fallen ? null : this.props.children; }
}

const settled = (/** @type {Element} */ place) => plainWords(place.textContent) !== '' && !place.querySelector('[data-reading-waits]');

/** One page of one state. @param {any} Dossier @param {State} state @param {string} page @param {(place: Element) => any} take what is taken of it @returns {Promise<ReadPage>} */
async function readPage(Dossier, state, page, take) {
  const place = document.createElement('div');
  /** @type {import('react-dom/client').Root | null} */
  let root = null;
  let fallen = false;
  let spoke = () => {};
  const watch = new MutationObserver(() => spoke());
  try {
    watch.observe(place, { childList: true, subtree: true, characterData: true });
    root = createRoot(place, { onCaughtError: () => {}, onUncaughtError: () => { fallen = true; spoke(); } });
    root.render(<Fallen onFailed={() => { fallen = true; spoke(); }}><Suspense fallback={<i data-reading-waits />}><Dossier state={state} page={page} onPage={() => {}} bare /></Suspense></Fallen>);
    const until = Date.now() + PATIENCE_MS;
    // the page has settled when two turns in a row leave it as it is
    for (let still = 0, said = -1; still < 2;) {
      await new Promise((done) => { const t = setTimeout(done, still ? 0 : 30); spoke = () => { clearTimeout(t); setTimeout(done, 0); }; });
      if (fallen) return { id: page, failed: true, blocks: [] };
      const now = place.childElementCount && settled(place) ? place.getElementsByTagName('*').length : -1;
      if (now >= 0 && now === said) still += 1; else still = 0;
      said = now;
      if (now < 0 && Date.now() > until) return { id: page, failed: true, blocks: [] };
    }
    await freeMoment();
    return { id: page, blocks: take(place) };
  } catch {
    return { id: page, failed: true, blocks: [] };
  } finally {
    watch.disconnect();
    root?.unmount();
  }
}

/**
 * Everything the dossier prints of a state, page by page. @param {State} state @param {{ pages?: ReadonlyArray<string>, take?: (place: Element) => any }} [asked] `take`: another eye on the same drawn page, for a case @returns {Promise<Reading>}
 */
export async function readDossier(state, { pages, take = blocksRead } = {}) {
  const [{ default: Dossier }] = await Promise.all([import('./drawnDossier.jsx'), loadVoices()]);
  /** @type {ReadPage[]} */
  const out = [];
  for (const page of pages || DRAWN_PAGES.filter((p) => !p.when || p.when(state)).map((p) => p.id)) {
    await freeMoment();
    out.push(await readPage(Dossier, state, page, take));
  }
  return { pages: out };
}
