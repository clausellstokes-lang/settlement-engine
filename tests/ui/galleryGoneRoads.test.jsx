/** @vitest-environment jsdom */
/**
 * galleryGoneRoads.test.jsx: M-GONE (PAPER 9; the twenty-fourth chair's word of 05:46 UTC on 2026-12-20, on the owner's word of about 05:44 UTC:
 * "we need a page to redirect when users click on a shared paged that the owner either stopped sharing or switched from either private or
 * public to the other or deleted the settlement"). THE PAGE EXISTS: the page of a settlement that does not open (GalleryDetail.jsx), one page
 * on every road. This file holds that every CAUSE reaches it, by the site's own code path (GalleryPage, useGalleryPageState, lib/gallery.js),
 * with the server doubled by a small state machine that follows the SQL the acts name (supabase/migrations 222 and 225, READ, never run):
 *   stop sharing (stop_sharing_settlement): is_public false, unlisted_slug and parked_unlisted_slug null (public_slug is kept);
 *   to a private link (share_settlement_unlisted): is_public false, unlisted_slug the parked link or a new one;
 *   to Public (publish_settlement): is_public true, the link parked (parked_unlisted_slug), unlisted_slug null;
 *   a new link (rotate_settlement_unlisted_slug): unlisted_slug replaced;
 *   a delete of the save (saves.js supabaseDelete): the row, and the link ledger by cascade, gone;
 *   the reads: get_gallery_dossier opens a row that is_public at its public_slug; get_unlisted_dossier opens a row whose unlisted_slug is the address.
 * (The parked link's read, get_private_link_target, is called by no line of the client: a parked link is a miss here.)
 * Each case holds the guarantee: the page shown is that one page (same title, same two presses, the Gallery's own painting), no name,
 * picture or fact of the settlement, no word that tells one cause from another, the same with the share doors closed (today) and open;
 * and the document's head names no settlement after a settlement's page was open in the same window.
 */
import React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';

const H = vi.hoisted(() => ({ open: null, db: null, requests: [], storeState: null, mounted: { partyLink: 0, public: 0 } }));

vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});
vi.mock('../../src/lib/supabase.js', () => {
  const table = () => {
    const chain = new Proxy({}, { get: (_t, key) => (key === 'then' ? (resolve) => resolve({ data: [], error: null, count: 0 }) : () => chain) });
    return chain;
  };
  const row = (r) => ({
    id: r.id, public_slug: r.public_slug, name: r.name, tier: 'village', data: { settlement: { name: r.name } }, published_at: '2026-12-01T00:00:00Z',
    updated_at: '2026-12-01T00:00:00Z', view_count: 3, is_curated: false, gallery_description: null, gallery_image_url: null, gallery_image_alt: null,
    gallery_tags: [], gallery_share_dm: false, gallery_importable: false, gallery_member_overrides: {}, net_votes: 0, comment_count: 0, chronicle: [], author_name: 'A', pressed: true,
  });
  return {
    isConfigured: true,
    supabase: {
      rpc: async (name, args) => {
        H.requests.push([name, args || null]);
        const s = H.db;
        if (name === 'get_gallery_dossier') return { data: s && s.exists && s.is_public && s.public_slug === args.dossier_slug ? [row(s)] : [], error: null };
        if (name === 'get_unlisted_dossier') {
          return { data: s && s.exists && s.unlisted_slug === args.p_slug ? { id: s.id, name: s.name, tier: 'village', slug: s.unlisted_slug, dossier: {}, author_name: 'A', is_owner: false } : null, error: null };
        }
        return { data: null, error: null };
      },
      from: table,
      functions: { invoke: async () => ({ data: null, error: null }) },
      auth: { getSession: async () => ({ data: { session: null } }) },
    },
  };
});
vi.mock('../../src/lib/analytics.js', () => ({ track: () => {}, EVENTS: {} }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));
vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: vi.fn(), useRoute: () => ({ view: 'gallery', params: {} }) }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(H.storeState);
  useStore.getState = () => H.storeState;
  useStore.setState = () => {};
  useStore.subscribe = () => () => {};
  return { useStore };
});
vi.mock('../../src/components/gallery/CampaignPlayerView.jsx', () => ({ default: () => <div data-testid="campaign-player" /> }));
vi.mock('../../src/components/PartyLinkView.jsx', () => ({ default: ({ dossier }) => { H.mounted.partyLink += 1; return <div data-testid="party-link">{dossier?.name}</div>; } }));
vi.mock('../../src/components/PublicDossierView.jsx', () => ({ default: ({ dossier }) => { H.mounted.public += 1; return <div data-testid="public-view">{dossier?.name}</div>; } }));

import GalleryPage from '../../src/components/GalleryPage.jsx';
import { DOOR } from '../../src/lib/underDevelopment.js';
import { NOT_OPEN_TITLE, SHARE_ENDED, SHARE_LINK_NOT_AVAILABLE } from '../../src/hooks/useGalleryPageState.js';
import { applyDocumentHead } from '../../src/lib/seo.js';
import { setSharedDossierMeta } from '../../src/lib/seoDossier.js';

const NAME = 'Fen Hollow';
const PUBLIC_ADDR = 'pubaddr0001a';
const LINK_ADDR = 'lnkaddr0001b';
const NEW_LINK = 'lnkaddr0002c';
const PRESSES = ['Go to the Gallery', 'Try again'];

/** The settlement's row, as the server holds it, and the acts, as the SQL does them. */
const fresh = (way) => ({ exists: true, id: 's-1', name: NAME, is_public: way === 'public', public_slug: PUBLIC_ADDR, unlisted_slug: way === 'link' ? LINK_ADDR : null, parked_unlisted_slug: null });
const ACTS = {
  stopSharing: (s) => { s.is_public = false; s.unlisted_slug = null; s.parked_unlisted_slug = null; },
  toPrivateLink: (s) => { s.is_public = false; s.unlisted_slug = s.parked_unlisted_slug || LINK_ADDR; s.parked_unlisted_slug = null; },
  toPublic: (s) => { s.is_public = true; s.parked_unlisted_slug = s.unlisted_slug || s.parked_unlisted_slug; s.unlisted_slug = null; },
  newLink: (s) => { s.unlisted_slug = NEW_LINK; },
  deleteSave: (s) => { s.exists = false; },
};
const CAUSES = [
  ['(i) the maker stops sharing a public page', 'public', ['stopSharing'], PUBLIC_ADDR],
  ['(ii) the maker stops sharing a link-only page', 'link', ['stopSharing'], LINK_ADDR],
  ['(iii) public switched to link-only: the old public address', 'public', ['toPrivateLink'], PUBLIC_ADDR],
  ['(iv) link-only switched to public: the old link', 'link', ['toPublic'], LINK_ADDR],
  ['(v) a new link made: the old link', 'link', ['newLink'], LINK_ADDR],
  ['(vi-a) the saved settlement deleted while shared publicly', 'public', ['deleteSave'], PUBLIC_ADDR],
  ['(vi-b) the saved settlement deleted while shared by link', 'link', ['deleteSave'], LINK_ADDR],
  ['(vii) an address that never existed', 'public', [], 'neveraddr000'],
];

/** What the page shows, as a person sees it. */
function snapshot() {
  const sheet = document.querySelector('.gv-gone .gv-gone__sheet');
  return {
    present: !!sheet,
    title: sheet?.querySelector('h1')?.textContent,
    line: sheet?.querySelector('p.gv-gone__line')?.textContent ?? null,
    presses: [...(sheet?.querySelectorAll('button') || [])].map((b) => b.textContent),
    ground: document.querySelector('.gv-gone__ground')?.style.backgroundImage || '',
    grounds: document.querySelectorAll('.gv-ground').length,
    darkBar: !!document.querySelector('[data-dark-bar]'),
    words: document.body.textContent,
  };
}
async function visit(address) {
  H.requests = [];
  render(<GalleryPage onNavigate={() => {}} routeSlug={address} />);
  await waitFor(() => expect(H.requests.map(([n]) => n)).toContain('get_gallery_dossier'));
  await waitFor(() => expect(screen.queryByText('Opening the settlement…')).toBeNull());
}

beforeEach(() => {
  H.open = null; H.db = null; H.requests = []; H.mounted = { partyLink: 0, public: 0 };
  H.storeState = { auth: { user: null, tier: 'anon', role: null }, savedSettlements: [], savedSettlementsLoaded: true, savedSettlementsOwnerId: null, savedSettlementsHydrationGeneration: 0, setSavedSettlements: vi.fn() };
  vi.spyOn(globalThis, 'fetch').mockImplementation(async () => { throw new Error('no network in this test'); });
  window.history.replaceState(null, '', '/');
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

for (const [doors, open, line] of [['both share doors closed (today)', null, SHARE_LINK_NOT_AVAILABLE], ['both share doors open', [DOOR.SHARE_MAPS, DOOR.SHARE_CAMPAIGN], SHARE_ENDED]]) {
  describe(`M-GONE, ${doors}`, () => {
    test('presence controls: a settlement still shared opens at its own address, public and by link', async () => {
      H.open = open;
      H.db = fresh('public');
      await visit(PUBLIC_ADDR);
      expect(await screen.findByTestId('public-view')).toHaveProperty('textContent', NAME);
      expect(snapshot().present).toBe(false);
      cleanup();
      H.db = fresh('link');
      await visit(LINK_ADDR);
      expect(await screen.findByTestId('party-link')).toHaveProperty('textContent', NAME);
      expect(snapshot().present).toBe(false);
    });

    const pages = {};
    for (const [label, way, acts, address] of CAUSES) {
      test(`${label}: the one page of a settlement that does not open, no name, no picture, no fact`, async () => {
        H.open = open;
        H.db = fresh(way);
        acts.forEach((a) => ACTS[a](H.db));
        await visit(address);
        await screen.findByText(NOT_OPEN_TITLE);
        const p = snapshot();
        pages[label] = p;
        expect({ present: p.present, title: p.title, presses: p.presses, line: p.line, darkBar: p.darkBar, grounds: p.grounds }).toEqual({ present: true, title: NOT_OPEN_TITLE, presses: PRESSES, line, darkBar: false, grounds: 1 });
        expect(p.ground, 'the Gallery\'s own painting').toMatch(/gallery\./);
        expect(p.words).toContain(NOT_OPEN_TITLE);
        expect(p.words).not.toContain(NAME); // anchored: the same words are found to hold the closed page's title on the line above
        expect(p.words).not.toMatch(/village|Fen|population/i); // anchored: the same words are found to hold the closed page's title above
        expect(H.mounted).toEqual({ partyLink: 0, public: 0 });
        expect(document.querySelector('[data-testid="campaign-player"], [data-under-development]')).toBeNull();
      });
    }

    test('no word tells one cause from another: the eight pages are the same page, word for word', () => {
      const all = Object.values(pages);
      expect(all).toHaveLength(CAUSES.length);
      for (const p of all) expect(p).toEqual(all[0]);
    });
  });
}

describe('the document\'s head after a settlement\'s page was open in the same window', () => {
  const read = () => ({
    title: document.title,
    meta: ['og:title', 'og:description', 'og:image', 'og:url', 'twitter:title', 'twitter:description'].map((k) => (document.head.querySelector(`meta[property="${k}"], meta[name="${k}"]`)?.getAttribute('content') ?? null)),
    jsonLd: document.getElementById('ld-gallery-item')?.textContent ?? null,
  });
  // THE ROAD FOUND BY THIS FILE, CURED (src/lib/seo.js, the last lines of `applyDocumentHead`): going from one gallery address to another in the
  // same window kept the open settlement's structured data (`ld-gallery-item`: its name, its facts, its address) in the head of the next
  // address, since the node was cleared only when the route was not a gallery item. It is cleared now unless it describes this very route.
  test('the head of a gone address, after a settlement was open, equals the head of the same address met fresh, and names no settlement', () => {
    // a fresh window: no head of an earlier case stands
    document.getElementById('ld-gallery-item')?.remove();
    // a fresh window at the gone address (what a person who follows the old link into a new window sees)
    applyDocumentHead('gallery', { slug: PUBLIC_ADDR });
    const fresh1 = read();
    // the same window: a settlement's page open (App's effect, then the page's own enrichment), then the route changes to the address
    applyDocumentHead('gallery', { slug: 'otheraddr000' });
    setSharedDossierMeta({ slug: 'otheraddr000', name: NAME, tier: 'village', settlement: { name: NAME } });
    const opened = read();
    expect(opened.title, 'presence control: the open settlement\'s page names it').toContain(NAME);
    applyDocumentHead('gallery', { slug: PUBLIC_ADDR });
    const after = read();
    expect(after).toEqual(fresh1);
    expect(JSON.stringify(after)).not.toContain(NAME); // anchored: the same reading of the open settlement is found to name it above
    // the structured data after the settlement left: the address's own generic node, or none; and the open settlement's carried its name
    expect(opened.jsonLd, 'presence control: the open settlement\'s structured data names it').toContain(NAME);
  });

  // the head is applied again on every render: a settlement's own node stands through a second run on its own address
  test('(i) a settlement\'s own node survives a second run of applyDocumentHead on its own address', () => {
    document.getElementById('ld-gallery-item')?.remove();
    applyDocumentHead('gallery', { slug: 'ownaddr00001' });
    setSharedDossierMeta({ slug: 'ownaddr00001', name: NAME, tier: 'village', settlement: { name: NAME } });
    const before = document.getElementById('ld-gallery-item')?.textContent;
    expect(before).toContain(NAME);
    applyDocumentHead('gallery', { slug: 'ownaddr00001' });
    applyDocumentHead('gallery', { slug: 'ownaddr00001' });
    expect(document.getElementById('ld-gallery-item')?.textContent).toBe(before);
  });

  test('(ii) from an open settlement to another open settlement: no node names the first before the second loads; after it loads, the second alone', () => {
    document.getElementById('ld-gallery-item')?.remove();
    applyDocumentHead('gallery', { slug: 'firstaddr001' });
    setSharedDossierMeta({ slug: 'firstaddr001', name: 'First Town', tier: 'village', settlement: { name: 'First Town' } });
    expect(document.getElementById('ld-gallery-item')?.textContent).toContain('First Town');
    applyDocumentHead('gallery', { slug: 'secondaddr02' });
    expect(document.getElementById('ld-gallery-item'), 'before the second one\'s dossier loads: no node').toBeNull();
    setSharedDossierMeta({ slug: 'secondaddr02', name: 'Second Town', tier: 'town', settlement: { name: 'Second Town' } });
    const node = document.getElementById('ld-gallery-item')?.textContent;
    expect(node).toContain('Second Town');
    expect(node).not.toContain('First Town'); // anchored: the same node is found to hold "Second Town" on the line above
    expect(document.querySelectorAll('#ld-gallery-item')).toHaveLength(1);
  });

  test('(iii) from an open settlement to the Gallery\'s index and to a page that is not the Gallery: no node, as before', () => {
    for (const [view, params] of [['gallery', {}], ['compendium', {}], ['generate', {}], ['not-found', {}]]) {
      document.getElementById('ld-gallery-item')?.remove();
      applyDocumentHead('gallery', { slug: 'firstaddr001' });
      setSharedDossierMeta({ slug: 'firstaddr001', name: 'First Town', tier: 'village', settlement: { name: 'First Town' } });
      expect(document.getElementById('ld-gallery-item')).not.toBeNull();
      applyDocumentHead(view, params);
      expect(document.getElementById('ld-gallery-item'), view).toBeNull();
    }
  });

  test('a node that cannot be read as JSON is removed, and no throw reaches the caller', () => {
    applyDocumentHead('gallery', { slug: 'badaddr00001' });
    const el = document.createElement('script');
    el.type = 'application/ld+json'; el.id = 'ld-gallery-item'; el.textContent = '{not json';
    document.head.appendChild(el);
    expect(() => applyDocumentHead('gallery', { slug: 'badaddr00001' })).not.toThrow();
    expect(document.getElementById('ld-gallery-item')).toBeNull();
  });
});
