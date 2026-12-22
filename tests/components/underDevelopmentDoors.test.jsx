/** @vitest-environment jsdom */
/**
 * underDevelopmentDoors.test.jsx — THE DOORS (src/lib/underDevelopment.js; the owner's
 * order of 2026-12-06: the map, the custom content page, share maps and share campaign
 * say "Under development" until the order is removed).
 *
 * For each door, at a desk and at a phone: the two words are on the page, none of the
 * feature's controls are, the feature's component is never mounted, its fetchers are
 * never called and (for the Realm) its lazy chunk is never imported. With the door's
 * name removed by a module double of the registry (tests/helpers/openDoors.js), the
 * page mounts what it mounted before.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const H = vi.hoisted(() => ({
  open: null, // null: the real registry; an array: those doors opened by the double
  isMobile: false,
  imported: { worldMap: 0, phoneNotice: 0 },
  mounted: { worldMap: 0, phoneNotice: 0, maps: 0, campaigns: 0, player: 0, manager: 0, readOnly: 0 },
  gallery: null,
  storeState: null,
}));

vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});

vi.mock('../../src/hooks/useIsMobile.js', () => ({
  default: () => H.isMobile,
  getIsMobile: () => H.isMobile,
}));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(H.storeState);
  useStore.getState = () => H.storeState;
  useStore.subscribe = () => () => {};
  return { useStore };
});
vi.mock('../../src/store/campaignRuntimeView.js', async () => {
  const { lazy } = await import('react');
  return {
    createRetryableCampaignLazy: (_store, importer) => lazy(importer),
    createRetryableLazy: (importer) => lazy(importer),
  };
});
vi.mock('../../src/hooks/useMissedPath.js', () => ({ default: () => ({ missedPath: null, dismiss: () => {} }) }));
vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: vi.fn(), useRoute: () => ({ view: 'gallery', params: {} }) }));

// The closed features, doubled so a mount or an import is counted.
vi.mock('../../src/components/WorldMap.jsx', () => {
  H.imported.worldMap += 1;
  return { default: () => { H.mounted.worldMap += 1; return <div data-testid="world-map">the realm</div>; } };
});
vi.mock('../../src/components/map/RealmPhoneNotice.jsx', () => {
  H.imported.phoneNotice += 1;
  return { default: () => { H.mounted.phoneNotice += 1; return <div data-testid="realm-phone-notice">phone notice</div>; } };
});
vi.mock('../../src/components/gallery/GalleryMaps.jsx', () => ({
  default: () => { H.mounted.maps += 1; void H.gallery.fetchGalleryMaps(); return <button type="button">Sort maps</button>; },
}));
vi.mock('../../src/components/gallery/GalleryCampaigns.jsx', () => ({
  default: () => { H.mounted.campaigns += 1; void H.gallery.fetchGalleryMaps(); return <button type="button">Sort campaigns</button>; },
}));
vi.mock('../../src/components/gallery/CampaignPlayerView.jsx', () => ({
  default: ({ campaign }) => { H.mounted.player += 1; return <div data-testid="campaign-player">{campaign?.name}</div>; },
}));
vi.mock('../../src/components/compendium/CustomContent.jsx', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    CustomContentManager: () => { H.mounted.manager += 1; return <button type="button">Add item</button>; },
    ReadOnlyCustomContentList: () => { H.mounted.readOnly += 1; return <div data-testid="read-only-list" />; },
  };
});
vi.mock('../../src/lib/gallery.js', () => {
  H.gallery = {
    fetchPublicGallery: vi.fn(() => Promise.resolve({ items: [], total: 0, hasMore: false })),
    fetchPublicDossier: vi.fn(() => Promise.resolve(null)),
    fetchPartyLinkDossier: vi.fn(() => Promise.resolve(null)),
    fetchMyGallery: vi.fn(() => Promise.resolve({ items: [], total: 0, hasMore: false })),
    fetchMyUnlistedDossiers: vi.fn(() => Promise.resolve([])),
    fetchFeaturedGallery: vi.fn(() => Promise.resolve({ items: [], total: 0, hasMore: false })),
    fetchUnlistedCampaign: vi.fn(() => Promise.resolve({ id: 'c-1', name: 'The Ashen March', slug: 'party-1' })),
    fetchGalleryMaps: vi.fn(() => Promise.resolve({ items: [], total: 0, hasMore: false })),
    fetchGalleryMap: vi.fn(() => Promise.resolve(null)),
    reportGalleryDossier: vi.fn(),
    toggleGalleryVote: vi.fn(),
    toggleGalleryReaction: vi.fn(),
    GALLERY_SORT_OPTIONS: [['relevant', 'Most relevant']],
  };
  return H.gallery;
});

import { AppViews } from '../../src/AppViews.jsx';
import GalleryPage from '../../src/components/GalleryPage.jsx';
import CompendiumPanel from '../../src/components/CompendiumPanel.jsx';
import { DOOR, CLOSED_DOORS } from '../../src/lib/underDevelopment.js';
import { en } from '../../src/copy/en.js';

// THE CUSTOM CONTENT SWITCH (src/lib/launchGate.js customContentShown; the owner, 2026-12-19: "Hide the custom content
// button and page"): this file holds the Compendium as it is drawn when the build shows that page, its assertions as they
// were; the hidden branch is held by tests/ui/compendiumCustomHidden.test.jsx.
beforeEach(() => { vi.stubEnv('VITE_CUSTOM_CONTENT_SHOWN', 'true'); });
afterEach(() => { vi.unstubAllEnvs(); });

const WORDS = 'Under development';

function resetCounts() {
  for (const k of Object.keys(H.imported)) H.imported[k] = 0;
  for (const k of Object.keys(H.mounted)) H.mounted[k] = 0;
}

beforeEach(() => {
  H.open = null;
  resetCounts();
  H.storeState = {
    auth: { user: null, tier: 'anon', role: null },
    savedSettlements: [],
    savedSettlementsLoaded: true,
    savedSettlementsOwnerId: null,
    savedSettlementsHydrationGeneration: 0,
    setSavedSettlements: vi.fn(),
    getCustomContentCount: () => 0,
    customContent: {},
  };
  window.history.replaceState(null, '', '/');
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const renderRealm = (view = 'realm') => render(
  <AppViews view={view} isMobile={H.isMobile} setView={() => {}} setAuthModalOpen={() => {}}
    authTier="anon" isElevated={false} authLoading={false} params={{}} />,
);

describe('the registry', () => {
  test('names the four doors, all closed, and the copy registry holds the two words under one key', () => {
    expect(CLOSED_DOORS).toEqual([DOOR.REALM, DOOR.CUSTOM_CONTENT, DOOR.SHARE_MAPS, DOOR.SHARE_CAMPAIGN]);
    expect(en.doors.underDevelopment).toBe(WORDS);
  });
});

for (const width of ['desk', 'phone']) {
  describe(`at a ${width}`, () => {
    beforeEach(() => { H.isMobile = width === 'phone'; });

    test.each(['realm', 'map'])('D1 the Realm (view %s): the two words, and neither WorldMap nor the phone notice is imported', async (view) => {
      renderRealm(view);
      const door = await screen.findByText(WORDS);
      expect(door.closest('[data-under-development]')?.getAttribute('data-under-development')).toBe(DOOR.REALM);
      expect(screen.queryByTestId('world-map')).toBeNull();
      expect(screen.queryByTestId('realm-phone-notice')).toBeNull();
      expect(H.imported).toEqual({ worldMap: 0, phoneNotice: 0 });
    });

    test('D1 opened by the double: the page mounts what it mounted before', async () => {
      H.open = [DOOR.REALM];
      renderRealm();
      await screen.findByTestId(width === 'phone' ? 'realm-phone-notice' : 'world-map');
      expect(screen.queryByText(WORDS)).toBeNull();
    });

    test('D2 custom content: the two words in place of the search, the manager, the gate and the list', () => {
      window.history.replaceState(null, '', '/compendium/custom?cat=factions');
      render(<CompendiumPanel standalone routeSection="custom" />);
      const door = screen.getByText(WORDS);
      expect(door.closest('[data-under-development]')?.getAttribute('data-under-development')).toBe(DOOR.CUSTOM_CONTENT);
      // The page's header and its way back stay.
      expect(screen.getByRole('button', { name: /back/i })).toBeTruthy();
      expect(screen.queryByLabelText('Search custom content')).toBeNull();
      expect(screen.queryByText(/Open on a wider screen to add or change items/)).toBeNull();
      expect(H.mounted.manager + H.mounted.readOnly).toBe(0);
    });

    test('D2 opened by the double: the page mounts what it mounted before', () => {
      H.open = [DOOR.CUSTOM_CONTENT];
      render(<CompendiumPanel standalone routeSection="custom" />);
      expect(screen.getByLabelText('Search custom content')).toBeTruthy();
      expect(screen.queryByText(WORDS)).toBeNull();
      if (width === 'phone') expect(H.mounted.readOnly).toBeGreaterThan(0);
      else expect(H.mounted.manager).toBeGreaterThan(0);
    });

    test.each([
      ['D3 share maps', 'Maps', DOOR.SHARE_MAPS, 'maps', 'Sort maps'],
      ['D4 share campaign', 'Campaigns', DOOR.SHARE_CAMPAIGN, 'campaigns', 'Sort campaigns'],
    ])('%s: the tab stays, its body is the two words, its fetcher is not called', async (_label, tabName, door, key, control) => {
      // THE GALLERY'S TABS SWITCH (src/lib/launchGate.js galleryMapsCampaignsShown; the owner, 2026-12-19: "Oh in the gallery hide
      // the maps and campaigns tab for the time being"): this case holds the tabs as drawn when the build shows them, its
      // assertions as they were; tests/components/galleryTabsSwitch.test.jsx holds the hidden branch (the build as it is).
      vi.stubEnv('VITE_GALLERY_MAPS_CAMPAIGNS_SHOWN', 'true');
      render(<GalleryPage onNavigate={() => {}} />);
      fireEvent.click(screen.getByRole('button', { name: tabName }));
      const words = screen.getByText(WORDS);
      expect(words.closest('[data-under-development]')?.getAttribute('data-under-development')).toBe(door);
      expect(screen.queryByRole('button', { name: control })).toBeNull();
      expect(H.mounted[key]).toBe(0);
      expect(H.gallery.fetchGalleryMaps).not.toHaveBeenCalled();
      expect(H.gallery.fetchGalleryMap).not.toHaveBeenCalled();
      // The settlement side is still a click away.
      fireEvent.click(screen.getByRole('button', { name: 'Settlements' }));
      expect(screen.queryByText(WORDS)).toBeNull();
    });

    test.each([
      ['D3 share maps', 'Maps', DOOR.SHARE_MAPS, 'maps', 'Sort maps'],
      ['D4 share campaign', 'Campaigns', DOOR.SHARE_CAMPAIGN, 'campaigns', 'Sort campaigns'],
    ])('%s opened by the double: the tab mounts what it mounted before', async (_label, tabName, door, key, control) => {
      // THE GALLERY'S TABS SWITCH (src/lib/launchGate.js galleryMapsCampaignsShown; the owner, 2026-12-19: "Oh in the gallery hide
      // the maps and campaigns tab for the time being"): this case holds the tabs as drawn when the build shows them, its
      // assertions as they were; tests/components/galleryTabsSwitch.test.jsx holds the hidden branch (the build as it is).
      vi.stubEnv('VITE_GALLERY_MAPS_CAMPAIGNS_SHOWN', 'true');
      H.open = [door];
      render(<GalleryPage onNavigate={() => {}} />);
      fireEvent.click(screen.getByRole('button', { name: tabName }));
      expect(screen.getByRole('button', { name: control })).toBeTruthy();
      expect(H.mounted[key]).toBeGreaterThan(0);
      expect(screen.queryByText(WORDS)).toBeNull();
    });

    // RE-CAST (the seventeenth chair's ruling on the doors' first guarantee): while BOTH share
    // doors are closed the page asks for no share; the campaign's door on its party link now
    // holds while share maps is open (the page must then ask, to serve the open kind).
    test('D4 a party link, both share doors closed: no request for the share; the ruled sentence, no door panel', async () => {
      render(<GalleryPage onNavigate={() => {}} routeSlug="party-1" />);
      await screen.findByText('Its maker may have stopped sharing it or made a new link. Shared maps and campaigns are under development.');
      expect(H.gallery.fetchUnlistedCampaign).not.toHaveBeenCalled();
      expect(screen.queryByText(WORDS)).toBeNull();
      expect(screen.queryByText('The Ashen March')).toBeNull();
      expect(H.mounted.player).toBe(0);
      expect(H.gallery.fetchPartyLinkDossier).not.toHaveBeenCalled();
    });

    test('D4 a party link, share maps open: the page shows the two words; nothing of the campaign is rendered or kept', async () => {
      H.open = [DOOR.SHARE_MAPS];
      render(<GalleryPage onNavigate={() => {}} routeSlug="party-1" />);
      await screen.findByText(WORDS);
      expect(H.gallery.fetchUnlistedCampaign).toHaveBeenCalledTimes(1);
      expect(screen.queryByText('The Ashen March')).toBeNull();
      expect(H.mounted.player).toBe(0);
      expect(H.gallery.fetchPartyLinkDossier).not.toHaveBeenCalled();
    });

    test('D4 a party link opened by the double: the player view mounts as before', async () => {
      H.open = [DOOR.SHARE_CAMPAIGN];
      render(<GalleryPage onNavigate={() => {}} routeSlug="party-1" />);
      await screen.findByTestId('campaign-player');
      expect(screen.getByText('The Ashen March')).toBeTruthy();
      expect(screen.queryByText(WORDS)).toBeNull();
    });
  });
}

describe('the door itself', () => {
  test('shows the two words and nothing else: no link, no button, no image, no other text', async () => {
    const { default: UnderDevelopment } = await import('../../src/components/UnderDevelopment.jsx');
    const { container } = render(<UnderDevelopment door={DOOR.REALM} />);
    const root = container.querySelector('[data-under-development]');
    expect(root.textContent).toBe(WORDS);
    expect(container.querySelectorAll('a, button, input, form, img').length).toBe(0);
    // The one drawing is the lettering itself (one path, no other picture).
    const svgs = container.querySelectorAll('svg');
    expect(svgs.length).toBe(1);
    expect(svgs[0].parentElement.hasAttribute('data-door-lettering')).toBe(true);
    expect(svgs[0].querySelectorAll('*').length).toBe(2); // its <title> and its one <path>
    await waitFor(() => expect(screen.getByText(WORDS)).toBeTruthy());
  });

  test('the drawn lettering carries the accessible name, once: one image named by the copy key, its outlines the chair\'s file', async () => {
    const { default: UnderDevelopment } = await import('../../src/components/UnderDevelopment.jsx');
    const { DOOR_LETTERING_PATH, DOOR_LETTERING_VIEWBOX } = await import('../../src/components/doorLetteringOutline.js');
    const { container } = render(<UnderDevelopment door={DOOR.SHARE_MAPS} />);
    const images = screen.getAllByRole('img');
    expect(images).toHaveLength(1);
    expect(screen.getByRole('img', { name: en.doors.underDevelopment })).toBe(images[0]);
    const svg = images[0];
    expect(svg.tagName.toLowerCase()).toBe('svg');
    expect(svg.getAttribute('viewBox')).toBe(DOOR_LETTERING_VIEWBOX);
    expect(svg.getAttribute('fill')).toBe('currentColor');
    expect(svg.querySelectorAll('path')).toHaveLength(1);
    expect(svg.querySelector('path').getAttribute('d')).toBe(DOOR_LETTERING_PATH);
    // Named by its own title, never by a second label: nothing beside it says the words again.
    expect(svg.hasAttribute('aria-label')).toBe(false);
    const named = document.getElementById(svg.getAttribute('aria-labelledby'));
    expect(named?.tagName.toLowerCase()).toBe('title');
    expect(svg.contains(named)).toBe(true);
    const spoken = [...container.querySelectorAll('[data-under-development] *')]
      .filter((el) => !el.closest('svg') && !el.closest('[aria-hidden="true"]'))
      .flatMap((el) => [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()));
    expect(spoken).toHaveLength(0);
    // The hairlines are drawn, not said.
    const lettering = container.querySelector('[data-door-lettering]');
    expect([...lettering.children].map((el) => el.getAttribute('aria-hidden'))).toEqual(['true', null, 'true']);
  });
});

// ── THE SQUARE DOOR (the owner's word of 2026-12-08, answering the question T-23 kept for him:
// the door's panel is squared with the rest of the rebuilt site). No rounded corner by any road:
// not in the panel's own style, not by any stylesheet under src, not by a stylesheet of its own.
const blankComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
function* cssUnder(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* cssUnder(p);
    else if (name.endsWith('.css')) yield p;
  }
}
/** Every rule whose selector names the door's panel (not the mark) and sets any corner radius. */
const doorRadiusRules = (rel, css) => [...blankComments(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .filter(([, selector, body]) => /data-under-development(?![-\w])/.test(selector)
    && /(^|[;\s])border(-[a-z]+)*-radius\s*:/i.test(body))
  .map(([, selector]) => `${rel}: ${selector.trim()}`);

describe('the door is square (the owner, 2026-12-08)', () => {
  test('the panel has no rounded corner by any road: its own style, any stylesheet under src, a stylesheet of its own', async () => {
    const { default: UnderDevelopment } = await import('../../src/components/UnderDevelopment.jsx');
    // (i) the rendered panel, all four doors: its own style carries no radius.
    for (const door of CLOSED_DOORS) {
      const { container } = render(<UnderDevelopment door={door} />);
      const panel = container.querySelector(`[data-under-development="${door}"]`);
      expect(panel, `the ${door} door renders its panel`).toBeTruthy();
      expectAbsentWithAnchor((panel.getAttribute('style') || '').toLowerCase(), 'radius', 'background', `the ${door} panel's own style`);
      cleanup();
    }
    // (ii) no stylesheet under src rounds it; the detector is shown to bite first.
    expect(doorRadiusRules('probe.css', '[data-under-development] { border-radius: var(--radius-sm); }')).toHaveLength(1);
    expect(doorRadiusRules('probe.css', '@media (min-width: 1px) { .a, [data-under-development="realm"] { border-top-left-radius: 2px } }')).toHaveLength(1);
    expect(doorRadiusRules('probe.css', '[data-under-development-mark] { border-radius: 4px; }')).toHaveLength(0);
    const root = process.cwd();
    const walked = [...cssUnder(join(root, 'src'))].map((p) => relative(root, p).replace(/\\/g, '/'));
    expect(walked.length, 'the stylesheets walked under src').toBeGreaterThan(0);
    const rounded = walked.flatMap((rel) => doorRadiusRules(rel, readFileSync(join(root, rel), 'utf8')));
    expect(rounded, `a stylesheet under src rounds the door's panel (${walked.length} walked)`).toEqual([]);
    // (iii) the door imports no stylesheet.
    const source = readFileSync(join(root, 'src/components/UnderDevelopment.jsx'), 'utf8');
    const imports = [...source.matchAll(/^import\s+(?:[^'"]*?\sfrom\s+)?['"]([^'"]+)['"]/gm)].map(([, spec]) => spec);
    expect(imports, "the door's imports are read").toContain('./theme.js');
    expect(imports.filter((spec) => /\.(css|scss|sass|less)(\?|$)/.test(spec)), 'the door imports a stylesheet').toEqual([]);
  });
});
