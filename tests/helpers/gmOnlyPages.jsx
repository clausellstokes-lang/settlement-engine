/**
 * gmOnlyPages.jsx: EVERY WORD OF A SETTLEMENT'S PAGE AS ONE AUDIENCE SEES IT, page by page: the private link, the Gallery with the secrets kept, the
 * Gallery with them shown, a copy shared before the rules changed, and the maker's own page. The file that takes it mocks the store, the server and the
 * counting (gmOnlyMocks.js).
 */
import React from 'react';
import { act, fireEvent, render, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import OutputContainer from '../../src/components/OutputContainer.jsx';
import PartyLinkView from '../../src/components/PartyLinkView.jsx';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';
import { fetchPartyLinkDossier, fetchPublicDossier } from '../../src/lib/gallery.js';
import { galleryPayloadFor, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { storeFor } from '../components/pageCensusWalk.shared.mjs';
import { loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import { savedAs } from './sampleSaved.js';
import { held } from './gmOnlyMocks.js';

/** The places every proof is made on: six sizes, one of each in a crisis. @type {ReadonlyArray<[string, string, string[]]>} */
export const PLACES = Object.freeze([
  ['thorp', 'pl-20', []], ['thorp', 'pl-23', ['monster_pressure']],
  ['hamlet', 'pl-4', []], ['hamlet', 'pl-15', ['plague_onset']],
  ['village', 'pl-2', []], ['village', 'pl-10', ['famine']],
  ['town', 'pl-1', []], ['town', 'pl-9', ['under_siege', 'plague_onset']],
  ['city', 'pl-6', []], ['city', 'pl-22', ['infiltrated']],
  ['metropolis', 'pl-16', []], ['metropolis', 'pl-24', ['politically_fractured']],
]);

/** @param {any} record @param {{ pressed?: boolean, shareDm?: boolean, deltas?: Array<{ address: string, hidden: boolean }> }} [how] */
export const rowOf = (record, { pressed = true, shareDm = false, deltas = [] } = {}) => ({
  id: 'row-1', name: record.name, tier: record.tier, pressed, gallery_member_overrides: writeShareVeil({}, deltas), saved: savedAs(record), shareDm,
});
/** The private link's page of a record, opened by its own door. @param {any} record @param {any} [how] */
export const linkOf = (record, how) => { const r = rowOf(record, how); return fetchPartyLinkDossier(null, { answer: { ...r, slug: 'link-1', author_name: '', dossier: r.saved } }); };
/** The Gallery's page of a record, opened by its own door. @param {any} record @param {any} [how] */
export const galleryOf = (record, how) => {
  const r = rowOf(record, how);
  return fetchPublicDossier(null, /** @type {any} */ ({ answer: { ...r, public_slug: 'g-1', gallery_share_dm: r.shareDm, data: r.shareDm ? galleryPayloadFor(r.saved, { shareDm: true }) : r.saved } }));
};

/** Every page of what is drawn, by its id, each its texts in order; `head`, what stands above and beside the pages.
 * @param {React.ReactElement} element @param {any} settlement @param {{ store?: any, take?: (id: string, panel: Element) => void }} [options] */
export async function pagesOf(element, settlement, { store: more = {}, take } = {}) {
  await loadVoices(); // what the people say stands from the first page on, whichever is read first
  held.store = { ...storeFor(settlement, vi.fn), settlement: null, savedSettlements: [], auth: { tier: 'anon' }, customContent: { traditions: [] }, systemState: null, ...more };
  const { container, unmount } = render(element);
  const tabs = (/** @type {string} */ of) => [...container.querySelectorAll(`[aria-label="${of}"] [role="tab"]`)];
  const until = (/** @type {() => boolean} */ stands) => waitFor(() => { if (!stands()) throw new Error('not yet'); }, { timeout: 60_000, interval: 5 });
  const textsIn = (/** @type {Node} */ root) => {
    /** @type {string[]} */ const texts = [];
    const walk = (/** @type {any} */ n) => {
      if (n.nodeType === 3) { if (n.nodeValue?.trim()) texts.push(n.nodeValue); return; }
      if (n.nodeType === 1 && n.tagName === 'STYLE') return;
      n.childNodes.forEach(walk);
    };
    walk(root); return texts;
  };
  await until(() => tabs('Dossier sections').length > 0);
  /** @type {Record<string, string[]>} */ const pages = {};
  /** @type {string[]} */ let head = [];
  for (let g = 0; g < tabs('Dossier sections').length; g += 1) {
    fireEvent.click(tabs('Dossier sections')[g]);
    for (let i = 0; i < tabs('Dossier pages').length; i += 1) {
      const tab = tabs('Dossier pages')[i];
      const id = tab.id.replace(/^sf-tab-/, '');
      fireEvent.click(tab);
      const panel = () => container.querySelector(`#sf-panel-${id}`);
      await until(() => (panel()?.textContent || '').trim().length > 0);
      await act(async () => {});
      for (const shut of panel()?.querySelectorAll('[aria-expanded="false"]:not([aria-haspopup])') || []) fireEvent.click(shut);
      pages[id] = textsIn(/** @type {Element} */ (panel()));
      take?.(id, /** @type {Element} */ (panel()));
      if (!head.length) { const own = pages[id]; head = textsIn(container).filter((x) => !own.includes(x)); }
    }
  }
  unmount();
  return { pages, head };
}
export const linkPage = (/** @type {any} */ opened) => <PartyLinkView dossier={opened} auth={{ tier: 'anon' }} onReport={vi.fn()} reportBusy={false} />;
export const galleryPage = (/** @type {any} */ opened) => <PublicDossierView dossier={opened} showHeader={false} />;
export const makersPage = (/** @type {any} */ record) => <OutputContainer settlement={record} readOnly={false} saveId={null} />;
export const makersPlayerView = (/** @type {any} */ record) => <OutputContainer settlement={record} readOnly saveId="save-1" playerView />;
