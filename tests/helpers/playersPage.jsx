/**
 * playersPage.jsx: A SETTLEMENT AS THE PRIVATE LINK SERVES IT, AND EVERY WORD OF THE PAGE ITS READER SEES. The players' PDF is held against both.
 * The file that takes it mocks the store, the server and the counting, as tests/pdf/playersPdf.shared.jsx does.
 */
import React from 'react';
import { act, fireEvent, render, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import PartyLinkView from '../../src/components/PartyLinkView.jsx';
import { fetchPartyLinkDossier } from '../../src/lib/gallery.js';
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { storeFor } from '../components/pageCensusWalk.shared.mjs';
import { savedAs } from './sampleSaved.js';

/** The answer the server gives for the private link, not opened yet. @param {any} record @param {Array<{ address: string, hidden: boolean }>} [hides] */
export const answerOf = (record, hides = []) => ({
  id: 'row-1', slug: 'link-1', name: record.name, tier: record.tier, author_name: '', dossier: savedAs(record), gallery_member_overrides: writeShareVeil({}, hides), pressed: true,
});

/** The same, opened by the page's own door. @param {any} record @param {Array<{ address: string, hidden: boolean }>} [hides] */
export const openedOf = (record, hides = []) => fetchPartyLinkDossier(null, { answer: answerOf(record, hides) });

/** Every text of an element, a style's rules left out, and the head each stands under. @param {Node} root @returns {{ texts: string[], under: string[] }} */
function textsIn(root) {
  /** @type {string[]} */ const texts = []; /** @type {string[]} */ const under = []; let head = '';
  const walk = (/** @type {Node} */ n) => {
    if (n.nodeType === 3) { if (n.nodeValue?.trim()) { texts.push(n.nodeValue); under.push(head); } return; }
    const el = /** @type {Element} */ (n);
    if (n.nodeType === 1 && el.tagName === 'STYLE') return;
    if (n.nodeType === 1 && el.classList.contains('lk-sechead__text')) head = (el.textContent || '').replace(/\s+/g, ' ').replace(/ \(\d+\).*$/, '').trim();
    n.childNodes.forEach(walk);
  };
  walk(root);
  return { texts, under };
}

/** Every page of the reader's dossier by its id, each its texts in order; `under`, the head each stands under; `head`, what stands above and beside the pages. @param {any} opened @param {{ store: any }} mocks */
export async function readersPages(opened, mocks) {
  mocks.store = { ...storeFor(opened.settlement, vi.fn), settlement: null, savedSettlements: [], auth: { tier: 'anon' }, customContent: { traditions: [] }, systemState: null };
  const { container, unmount } = render(<PartyLinkView dossier={opened} auth={{ tier: 'anon' }} onReport={vi.fn()} reportBusy={false} />);
  const tabs = (/** @type {string} */ of) => [...container.querySelectorAll(`[aria-label="${of}"] [role="tab"]`)];
  const until = (/** @type {() => boolean} */ stands, timeout = 60_000) => waitFor(() => { if (!stands()) throw new Error('not yet'); }, { timeout, interval: 5 }); // the page's code comes late
  await until(() => tabs('Dossier sections').length > 0);
  /** @type {Set<string>} */ const head = new Set();
  /** @type {Record<string, string[]>} */ const pages = {}; /** @type {Record<string, string[]>} */ const under = {};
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
      for (const said of textsIn(container).texts) head.add(said); // the opening account stands above the page's own part
      ({ texts: pages[id], under: under[id] } = textsIn(/** @type {Element} */ (panel())));
    }
  }
  unmount();
  return { pages, under, head: [...head] };
}
