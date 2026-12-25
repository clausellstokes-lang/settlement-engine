/**
 * @vitest-environment jsdom
 *
 * tests/ui/compendiumPanel.smoke.test.jsx — Decomposition lock-in.
 *
 * CompendiumPanel.jsx was decomposed (its in-file Tag/Row/Card primitives, the
 * catalog tab components TiersTab/EconomyTab/PowerTab_/ArcaneTab/StressTab/
 * NeighbourTab/InstitutionsTab, and the custom-content cluster
 * CustomItemAttributes/CustomContentUpsell/ReadOnlyCustomContentList/
 * DependencySummary/DependenciesSection/CustomContentManager moved into
 * src/components/compendium/{primitives,CatalogTabs,CustomContent}.jsx). This is
 * a behavior-preserving move, so the regression net is simply: the panel still
 * mounts and renders without throwing, wiring the extracted imports together
 * correctly. A broken relative-path/import in the split would throw on the
 * dynamic import or the render below and fail this test.
 *
 * We mock the store (the panel reads getCustomContentCount() on mount, plus the
 * custom-content selectors in the custom-mode branch) and analytics (the global
 * search bar pulls Funnel/EVENTS). Default mode is the built-in catalog on the
 * Overview dashboard, whose stable artifact-rendered copy we assert on.
 */

import ROWS_TODAY from '../fixtures/searchIdeas/rowsToday.json';
import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
// RE-AIMED (CURES AFTER 16, item (32)): the Compendium's Operations section is hidden as the build stands
// (lib/compendiumOperationsGate.js compendiumOperationsShown; its HIDDEN branch is held by tests/ui/compendiumOperationsHidden.test.jsx).
// This file reads the section drawn: the build's switch is set on before the modules load (the search index is built at
// load), and again before each case where the file clears its stubs; every assertion is as it was.
// The Calamity section is hidden in the same way since 2026-12-25 (compendiumCalamityShown): it is read here drawn, by the same switch.
vi.hoisted(() => { vi.stubEnv('VITE_COMPENDIUM_OPERATIONS_SHOWN', 'true'); vi.stubEnv('VITE_COMPENDIUM_CALAMITY_SHOWN', 'true'); });
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { existsSync } from 'node:fs';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// THE CUSTOM CONTENT SWITCH (src/lib/launchGate.js customContentShown; the owner, 2026-12-19: "Hide the custom content
// button and page"): this file holds the Compendium as it is drawn when the build shows that page, its assertions as they
// were; the hidden branch is held by tests/ui/compendiumCustomHidden.test.jsx.
beforeEach(() => { vi.stubEnv('VITE_CUSTOM_CONTENT_SHOWN', 'true'); vi.stubEnv('VITE_COMPENDIUM_OPERATIONS_SHOWN', 'true'); vi.stubEnv('VITE_COMPENDIUM_CALAMITY_SHOWN', 'true'); });
afterEach(() => { vi.unstubAllEnvs(); });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');

afterEach(cleanup);

// Analytics is fire-and-forget; stub it so the mount path stays quiet and
// doesn't pull Supabase/network wiring into the test (CompendiumGlobalSearch
// imports Funnel + EVENTS).
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { track: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

// Store mock. A mutable singleton drives every selector; useStore.subscribe
// returns a no-op unsubscribe. Defaults mirror a signed-out / free user so the
// custom-content branch would take the upsell path if exercised.
const storeState = {
  // catalog-mode selector
  getCustomContentCount: () => 0,
  // custom-content manager selectors (custom mode)
  customContent: {},
  addCustomItem: vi.fn(),
  updateCustomItem: vi.fn(),
  deleteCustomItem: vi.fn(),
  canUseCustomContent: () => false,
  customContentLoading: false,
  customContentError: null,
  setPurchaseModalOpen: vi.fn(),
  auth: { tier: 'anon', user: null },
};

vi.mock('../../src/store/index.js', () => {
  function useStore(selector) {
    return selector(storeState);
  }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

function assertLandingTrimmed(container) {
  const text = container.textContent;
  expect(container.querySelector('[data-compendium-grid]')).not.toBeNull();
  expectAbsentWithAnchor(text, 'rendered by the deterministic engine', 'Size and region', 'the landing text');
  expectAbsentWithAnchor(text, 'It cannot drift from what the simulator actually does', 'Size and region', 'the landing text');
  expectAbsentWithAnchor(text, 'The sample world is', 'Size and region', 'the landing text');
}

describe('CompendiumPanel — decomposition smoke', () => {
  test('mounts without throwing and renders the built-in catalog', async () => {
    const CompendiumPanel = (await import('../../src/components/CompendiumPanel.jsx')).default;
    const { container } = render(<CompendiumPanel />);

    // Mount succeeded — the DOM exists and the panel produced output.
    expect(document.body).toBeTruthy();
    expect(container.firstChild).not.toBeNull();

    // The landing renders its grid (a broken extraction of CompendiumDashboard would fail
    // here). RE-KEYED BY IDENTITY (the owner, 2026-11-10, verbatim: "remove the everything
    // here is rednedered by the deteremistic.... all the way to the sample world cnocby..."):
    // the intro sentence and the sample-world line are gone; a tile name is the anchor.
    assertLandingTrimmed(container);
  });

  test('mounts in standalone mode without throwing', async () => {
    const CompendiumPanel = (await import('../../src/components/CompendiumPanel.jsx')).default;
    const { container } = render(<CompendiumPanel standalone />);

    expect(container.firstChild).not.toBeNull();
    assertLandingTrimmed(container);
  });

  // RESTORATION #9 pinned the standalone-page identity (Page frame + PageHeader) and
  // the WAI-ARIA tab wiring. The owner's word of 2026-11-10 ("Rather than a horizontal
  // scroll, I would like that the first page of compendium lists in boxes that are
  // flush to each other … when one clicks on it they are taken to a different page")
  // retired the tab row: the landing is now a nav landmark of twelve links, one per
  // section page, and no tablist is left. The PageHeader identity pin stands.
  test('standalone carries the PageHeader identity and the landing grid of section links', async () => {
    const CompendiumPanel = (await import('../../src/components/CompendiumPanel.jsx')).default;
    render(<CompendiumPanel standalone />);

    expect(screen.getByRole('heading', { level: 1, name: 'Compendium' })).toBeTruthy();

    const nav = screen.getByRole('navigation', { name: 'Compendium sections' });
    const links = [...nav.querySelectorAll('li > a')];
    expect(links).toHaveLength(12);
    // LISTS 97: the groups A to Z by their head, the tiles A to Z by name in each, the tiles with no head last.
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      '/compendium/operations',
      '/compendium/calamity', '/compendium/stress', '/compendium/economy', '/compendium/institutions', '/compendium/living-world', '/compendium/magic-and-religion',
      '/compendium/neighbours', '/compendium/powers', '/compendium/tiers',
      '/compendium/a-z', '/compendium/custom',
    ]);
    // SITE-PAGE COMPENDIUM (the accepted sample's hub-new.html): the tiles stand in the grammar's tile
    // lists (four to a row at the working width, two on a phone: src/styles/compendiumPage.css), and
    // each kicker is printed ONCE, as its group's head. Was: one grid of three columns, the kicker on
    // every tile.
    expect([...nav.querySelectorAll('ul.cx-tiles')].map((ul) => ul.children.length)).toEqual([1, 9, 2]);
    // The kickers: the owner's two approved words, one then nine then none (LISTS 97).
    const kickers = links.map((a) => a.closest('section').querySelector('h2.cx-group')?.textContent ?? null);
    expect(kickers).toEqual(['How it works', ...Array(9).fill('The world'), null, null]);
    // H13: every tile is lettered over a painting of our stock — lazy, sized, decorative.
    for (const a of links) {
      const slug = a.getAttribute('href').split('/').pop();
      const img = a.querySelector('img');
      expect(img.getAttribute('src'), slug).toBe(`/backgrounds/compendium/${slug}.webp`);
      expect(img.getAttribute('loading')).toBe('lazy');
      expect(img.getAttribute('width')).toBe('800');
      expect(img.getAttribute('height')).toBe('320');
      expect(img.getAttribute('alt')).toBe('');
      expect(existsSync(join(ROOT, 'public', 'backgrounds', 'compendium', `${slug}.webp`)), slug).toBe(true);
    }
    // No tile carries a description line any more (H13), nor a figure (second pass, row 1252): the name alone.
    expect(links.find((a) => a.getAttribute('href') === '/compendium/tiers').textContent).toBe('Size and region');
    // H14, AS N-136 point 2 (c) RULES IT (ONE DOOR, ONE MARK): with purchases closed (this
    // test build) and its door shut, My Custom Content wears the door's own two words and
    // neither the launch skin nor the launch pill; no tile wears the launch pill
    // (tests/components/oneDoorOneMark.test.jsx holds both states).
    expect(links[11].getAttribute('data-skin')).toBeNull();
    expect(links[11].querySelector('[data-under-development-mark]')?.textContent).toBe('Under development');
    expect(links.filter((a) => a.querySelector('[data-launch-pill]'))).toEqual([]);
    // The twelfth box is My Custom Content (ruling H4); the mode toggle is gone.
    expect(links[11].textContent).toContain('Custom content');
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(screen.queryAllByRole('tab')).toHaveLength(0);
    expect(screen.queryByRole('button', { name: /Built-in Catalog/ })).toBeNull();
    // No Back on the landing.
    expect(screen.queryByRole('button', { name: 'Back to the Compendium' })).toBeNull();
  });

  test('a section page leads with Back, its title and its own search', async () => {
    const CompendiumPanel = (await import('../../src/components/CompendiumPanel.jsx')).default;
    const { container } = render(<CompendiumPanel standalone routeSection="institutions" />);
    const back = screen.getByRole('button', { name: 'Back to the Compendium' });
    expect(screen.getByRole('heading', { level: 1, name: 'Institutions' })).toBeTruthy();
    expect(screen.getByLabelText('Search this section')).toBeTruthy();
    // Back comes first: before the heading in document order.
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(back.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // The landing's grid is not on a section page.
    expect(container.querySelector('nav[aria-label="Compendium sections"]')).toBeNull();
    // Back returns to the landing (pushed).
    window.history.replaceState(null, '', '/compendium/institutions');
    const before = window.history.length;
    back.click();
    expect(window.location.pathname).toBe('/compendium');
    expect(window.history.length).toBe(before + 1);
    window.history.replaceState(null, '', '/');
  });

  test('an entry page also leads with Back', async () => {
    const CompendiumPanel = (await import('../../src/components/CompendiumPanel.jsx')).default;
    render(<CompendiumPanel standalone routeEntry="tier-thorp" />);
    expect(screen.getByRole('button', { name: 'Back to the Compendium' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1, name: 'Size and region' })).toBeTruthy();
  });

  // H8 (the owner: "The search bar acts as a search bar that filters based on string
  // matching"): on a section page the one box narrows the page IN PLACE, by substring.
  test('a section page’s one search box filters the page by string matching, in place', async () => {
    const CompendiumPanel = (await import('../../src/components/CompendiumPanel.jsx')).default;
    const { container } = render(<CompendiumPanel standalone routeSection="calamity" />);
    expect(container.querySelectorAll('input')).toHaveLength(1); // one box, no second search
    const root = container.querySelector('[data-compendium-filter-root]');
    const visible = () => [...root.querySelectorAll('*')].filter((el) => !el.closest('[data-filter-hidden]')).map((el) => el.textContent).join(' ');
    expect(visible()).toContain('Great Quake');
    fireEvent.change(screen.getByLabelText('Search this section'), { target: { value: 'FLOOD' } });
    expect(visible().toLowerCase()).toContain('flood');
    expect(root.querySelectorAll('[data-filter-hidden]').length).toBeGreaterThan(0);
    // Every hidden entry is one that does not contain the string.
    expect([...root.querySelectorAll('[data-filter-hidden]')].filter((el) => el.textContent.toLowerCase().includes('flood'))).toEqual([]);
    fireEvent.change(screen.getByLabelText('Search this section'), { target: { value: '' } });
    expect(root.querySelectorAll('[data-filter-hidden]').length).toBe(0);
  });

  // COMPENDIUM-INSTITUTIONS-2 (the chair's catch at the look-first, 2026-11-10): the in-place
  // filter narrows inside any element of five or more children, and H7's fact lines put every
  // institution card past five, so "inn" split cards apart (titles without lines, lines without
  // titles). An ENTRY is shown whole or hidden whole. Since 2026-12-25 (SEARCH IDEAS, the owner's newer word over the rule of string
  // matching) other words for an inn find a card too, so what is held is: every card that prints the word stands, whole.
  const isHidden = (el) => !!el.closest('[data-filter-hidden]');
  test('the Institutions filter shows each card WHOLE or hides it WHOLE ("inn"), and clearing restores all 282', async () => {
    const CompendiumPanel = (await import('../../src/components/CompendiumPanel.jsx')).default;
    const { container } = render(<CompendiumPanel standalone routeSection="institutions" />);
    const cards = () => [...container.querySelectorAll('[data-compendium-filter-root] [id^="inst-"]')];
    expect(cards()).toHaveLength(282);
    fireEvent.change(screen.getByLabelText('Search this section'), { target: { value: 'inn' } });
    const word = /(?:^|[^a-z])inns?(?![a-z])/i;
    const all = cards();
    const shown = all.filter((c) => !isHidden(c));
    expect(shown.length).toBeGreaterThan(0);
    for (const c of shown) {
      // whole: no part of a shown card is hidden — its title, description and every fact line
      expect(c.querySelectorAll('[data-filter-hidden]').length, c.id).toBe(0);
    }
    expect(shown[0] && word.test(shown[0].textContent)).toBe(true);
    expect(shown.map((c) => c.id).sort(), 'today\'s own rows (2026-12-25)').toEqual(ROWS_TODAY.section.inn);
    const kept = new Set(shown.map((c) => c.id));
    fireEvent.change(screen.getByLabelText('Search this section'), { target: { value: '' } });
    expect(cards().filter(isHidden)).toHaveLength(0);
    expect(cards()).toHaveLength(282);
    expect(cards().filter((c) => word.test(c.querySelector('.cx-name').textContent) && !kept.has(c.id)).map((c) => c.id), 'every inn by its name was among them').toEqual([]);
  });

  // The same rule on a second page measured past five children before the fix: Economy's band
  // ladders (title, blurb, seven bands). "poor" names a band of Prosperity; the ladder shows whole.
  // In the Institutions page's pattern (SITE-PAGE COMPENDIUM 11) a ladder is a class: its head (an h2), its blurb and
  // its roll of seven bands; the same guarantee is read of that form: the class shows whole, no band split from it.
  test('the Economy filter shows a band ladder WHOLE ("poor" keeps the Prosperity ladder with its title)', async () => {
    const CompendiumPanel = (await import('../../src/components/CompendiumPanel.jsx')).default;
    const { container } = render(<CompendiumPanel standalone routeSection="economy" />);
    const root = container.querySelector('[data-compendium-filter-root]');
    const title = [...root.querySelectorAll('h2')].find((d) => d.textContent === 'Prosperity');
    expect(title).toBeTruthy();
    const ladder = title.parentElement;
    expect(ladder.querySelectorAll('li[data-filter-entry]').length).toBeGreaterThanOrEqual(5);
    fireEvent.change(screen.getByLabelText('Search this section'), { target: { value: 'poor' } });
    expect(isHidden(ladder)).toBe(false);
    expect(isHidden(title)).toBe(false);
    expect(ladder.querySelectorAll('[data-filter-hidden]').length).toBe(0);
    fireEvent.change(screen.getByLabelText('Search this section'), { target: { value: '' } });
    expect(root.querySelectorAll('[data-filter-hidden]').length).toBe(0);
  });
});
