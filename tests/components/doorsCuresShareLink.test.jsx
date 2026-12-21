/** @vitest-environment jsdom */
/**
 * doorsCuresShareLink.test.jsx — WHILE BOTH SHARE DOORS ARE CLOSED, THE GALLERY'S PAGE FOR A
 * LINK ASKS THE SERVER FOR NOTHING OF A SHARE (src/lib/underDevelopment.js; the seventeenth
 * chair's ruling on the doors' first guarantee, unit 1).
 *
 * Guaranteed while the share maps door AND the share campaign door are closed: an address
 * under /gallery/<slug> whose settlement reads both miss (a campaign's party link, a plain
 * map's party link) makes no request for the share, and the page prints "This link is not
 * available. If it led to a shared map or campaign, those are under development." (the
 * chair's N-136 point 2 (d)) with no door panel drawn. A
 * live settlement's party link still opens its dossier by its two reads.
 *
 * THE EDGE: the guarantee holds while BOTH share doors are closed. While either is open the
 * page asks for the share as on the base (it must, to serve the open kind), and an answer of
 * a closed kind shows its door as on the base. With both opened by the one helper
 * (tests/helpers/openDoors.js), the base's behaviour returns whole, the request included.
 *
 * The backend is a RECORDING DOUBLE: every rpc, every table read and every fetch is
 * recorded, with its arguments, so the assertion is about what the browser asks for.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';

const H = vi.hoisted(() => ({
  open: null, // null: the real registry; an array: those doors opened by the double
  requests: [], // every request of the backend: [kind, name, args]
  answers: {}, // rpc name -> data
  mounted: { player: 0, partyLink: 0 },
  storeState: null,
}));

vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});
vi.mock('../../src/lib/supabase.js', () => {
  const table = (name) => {
    H.requests.push(['table', name, null]);
    const chain = new Proxy({}, {
      get: (_t, key) => (key === 'then'
        ? (resolve) => resolve({ data: [], error: null, count: 0 })
        : () => chain),
    });
    return chain;
  };
  return {
    isConfigured: true,
    supabase: {
      rpc: async (name, args) => {
        H.requests.push(['rpc', name, args || null]);
        return { data: Object.hasOwn(H.answers, name) ? H.answers[name] : null, error: null };
      },
      from: table,
      functions: { invoke: async (slug) => { H.requests.push(['function', slug, null]); return { data: null, error: null }; } },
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
// The two faces a link can open, doubled so a mount is counted; what this file holds is the request.
vi.mock('../../src/components/gallery/CampaignPlayerView.jsx', () => ({
  default: ({ campaign }) => { H.mounted.player += 1; return <div data-testid="campaign-player">{campaign?.name}</div>; },
}));
vi.mock('../../src/components/PartyLinkView.jsx', () => ({
  default: ({ dossier }) => { H.mounted.partyLink += 1; return <div data-testid="party-link">{dossier?.name}</div>; },
}));

import GalleryPage from '../../src/components/GalleryPage.jsx';
import { DOOR } from '../../src/lib/underDevelopment.js';

const SLUG = 'k3v9q2xa7mzp';
const WORDS = 'Under development';
const NEW_LINE = 'This link is not available. Shared maps and campaigns are under development.'; // RE-AIMED (WORDS 2, group B, held)
// RE-AIMED (GALLERY VISITOR 1, (56), WORDS, the chair's order of 12:38 UTC on 2026-12-16): the base's line for a link that opens
// nothing, with both share doors open, is the not-open page's title (was 'This settlement is not available.'), with U+2019 (13:01 UTC)
const OLD_LINE = 'This settlement isn\u2019t available.';
const SHARE_READ = 'get_unlisted_map';

/** The server's answers for one kind of link at SLUG. */
const CAMPAIGN = {
  get_unlisted_map: {
    share_kind: 'map_with_campaign', name: 'The Ashen March', slug: SLUG,
    world_snapshot: { settlements: [] }, world_sections: [],
  },
};
const PLAIN_MAP = { get_unlisted_map: { share_kind: 'map', name: 'The Salt Coast', slug: SLUG } };
const SETTLEMENT = {
  get_unlisted_dossier: { id: 's-1', name: 'Fen Hollow', tier: 'village', slug: SLUG, dossier: {}, author_name: 'A', is_owner: false },
};

/** Every request that carries the link's slug, by name. */
const slugRequests = () => H.requests
  .filter(([, , args]) => args && Object.values(args).includes(SLUG))
  .map(([, name]) => name);
const askedForShare = () => H.requests.some(([kind, name]) => (kind === 'rpc' && name === SHARE_READ)
  || (kind === 'table' && name === 'saved_maps'));
const doorPanel = () => document.querySelector('[data-under-development]');

let fetchSpy;
beforeEach(() => {
  H.open = null;
  H.requests = [];
  H.answers = {};
  H.mounted.player = 0;
  H.mounted.partyLink = 0;
  H.storeState = {
    auth: { user: null, tier: 'anon', role: null },
    savedSettlements: [],
    savedSettlementsLoaded: true,
    savedSettlementsOwnerId: null,
    savedSettlementsHydrationGeneration: 0,
    setSavedSettlements: vi.fn(),
  };
  fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
    H.requests.push(['fetch', String(url), null]);
    throw new Error('no network in this test');
  });
  window.history.replaceState(null, '', '/');
});
afterEach(() => {
  cleanup();
  fetchSpy.mockRestore();
  vi.clearAllMocks();
});

async function openLink(answers) {
  H.answers = answers;
  render(<GalleryPage onNavigate={() => {}} routeSlug={SLUG} />);
  // The page has made its first read of the link.
  await waitFor(() => expect(slugRequests()).toContain('get_gallery_dossier'));
}

/** Both share doors closed: a share's link asks for no share and prints the ruled sentence. */
async function expectWithheld(answers) {
  await openLink(answers);
  await screen.findByText(NEW_LINE);
  expect(askedForShare()).toBe(false);
  expect(slugRequests()).toEqual(['get_gallery_dossier', 'get_unlisted_dossier']);
  expect(doorPanel()).toBeNull();
  expect(screen.queryByText(WORDS)).toBeNull();
  // RE-AIMED (GALLERY VISITOR 1, (56), WORDS; the chair's ruling of 13:05 UTC): the not-open page's title stands on every road, the
  // ruled sentence under it (was: queryByText(OLD_LINE) toBeNull with the doors closed)
  expect(screen.getByText(OLD_LINE).tagName).toBe('H1');
  expect(H.mounted.player).toBe(0);
  expect(screen.queryByText(/The Ashen March|The Salt Coast/)).toBeNull();
}

describe('both share doors closed (the release)', () => {
  test("a campaign's party link: no request for the share; the page prints the ruled sentence; no door panel", async () => {
    await expectWithheld(CAMPAIGN);
  });

  test("a plain map's party link: no request for the share; the page prints the ruled sentence; no door panel", async () => {
    await expectWithheld(PLAIN_MAP);
  });

  test("a live settlement's party link still opens its dossier by its two reads", async () => {
    await openLink(SETTLEMENT);
    expect(await screen.findByTestId('party-link')).toHaveProperty('textContent', 'Fen Hollow');
    expect(slugRequests()).toEqual(['get_gallery_dossier', 'get_unlisted_dossier']);
    expect(askedForShare()).toBe(false);
    expect(screen.queryByText(NEW_LINE)).toBeNull();
  });
});

describe('the edge: one share door open, the base whole', () => {
  test('share campaign open: the campaign is asked for and its player view mounts', async () => {
    H.open = [DOOR.SHARE_CAMPAIGN];
    await openLink(CAMPAIGN);
    expect(await screen.findByTestId('campaign-player')).toHaveProperty('textContent', 'The Ashen March');
    expect(slugRequests()).toEqual(['get_gallery_dossier', 'get_unlisted_dossier', SHARE_READ]);
  });

  test("share maps open: the share is asked for; a campaign's answer shows its door as on the base", async () => {
    H.open = [DOOR.SHARE_MAPS];
    await openLink(CAMPAIGN);
    await screen.findByText(WORDS);
    expect(doorPanel()).not.toBeNull();
    expect(slugRequests()).toEqual(['get_gallery_dossier', 'get_unlisted_dossier', SHARE_READ]);
    expect(H.mounted.player).toBe(0);
    expect(screen.queryByText(NEW_LINE)).toBeNull();
  });
});

describe('both share doors opened by the helper: the base whole', () => {
  test("a campaign's party link: the share is asked for and the player view mounts", async () => {
    H.open = [DOOR.SHARE_MAPS, DOOR.SHARE_CAMPAIGN];
    await openLink(CAMPAIGN);
    expect(await screen.findByTestId('campaign-player')).toHaveProperty('textContent', 'The Ashen March');
    expect(slugRequests()).toEqual(['get_gallery_dossier', 'get_unlisted_dossier', SHARE_READ]);
    expect(screen.queryByText(NEW_LINE)).toBeNull();
  });

  test("a plain map's party link: the share is asked for and the base's line prints", async () => {
    H.open = [DOOR.SHARE_MAPS, DOOR.SHARE_CAMPAIGN];
    await openLink(PLAIN_MAP);
    await screen.findByText(OLD_LINE);
    expect(slugRequests()).toEqual(['get_gallery_dossier', 'get_unlisted_dossier', SHARE_READ]);
    expect(screen.queryByText(NEW_LINE)).toBeNull();
    expect(doorPanel()).toBeNull();
  });
});
