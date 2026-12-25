/**
 * @vitest-environment jsdom
 *
 * compendiumCustomHidden.test.jsx: THE CUSTOM CONTENT TILE AND PAGE, HIDDEN, NOT REMOVED (the owner, 2026-12-19: "Hide the
 * custom content button and page"; the chair's unit C2 of 03:33 UTC).
 *
 * ONE SWITCH, `customContentShown` (src/lib/launchGate.js): true only when the build carries VITE_CUSTOM_CONTENT_SHOWN=true.
 * BOTH BRANCHES ARE HELD HERE, each by the build's own setting stubbed the way the build reads it (import.meta.env):
 *   HIDDEN: (1) no Custom content tile on the front page, the A to Z alone in its row; (2) `/compendium/custom` and the two
 *     older forms (`?mode=custom`, a valid `?cat=`) land on the front page, the address replaced by `/compendium`; (3) no
 *     sitemap or prerender list names the page, and the Compendium's search has no destination in it; (4) the event
 *     composer's "Author a deity", whose one job is to open the page, is not drawn
 *     (tests/components/eventComposerAuthorDeityHidden.test.jsx, which opens the door).
 *   SHOWN: everything as it was: the tile with its door's mark, `/compendium/custom` keeps its address and shows the door's
 *     page, the older forms go to `/compendium/custom`.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';

import { customContentShown } from '../../src/lib/launchGate.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

afterEach(() => { cleanup(); vi.unstubAllEnvs(); window.history.replaceState(null, '', '/'); });

const storeState = { getCustomContentCount: () => 0 };
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

const here = () => window.location.pathname + window.location.search + window.location.hash;
const tileNames = (container) => [...container.querySelectorAll('[data-tile-name]')].map((n) => n.textContent.trim());
const panel = async () => (await import('../../src/components/CompendiumPanel.jsx'));
const show = () => vi.stubEnv('VITE_CUSTOM_CONTENT_SHOWN', 'true');

describe('the switch', () => {
  it('hides unless the build says exactly true', () => {
    expect(customContentShown({ VITE_CUSTOM_CONTENT_SHOWN: 'true' })).toBe(true);
    for (const v of [undefined, '', 'false', 'TRUE', '1', 'yes']) {
      expect(customContentShown({ VITE_CUSTOM_CONTENT_SHOWN: v }), String(v)).toBe(false);
    }
    expect(customContentShown(null)).toBe(false);
    // Purchases opening does not bring it back: it has its own switch.
    expect(customContentShown({ VITE_PURCHASES_OPEN: 'true' })).toBe(false);
  });
});

describe('HIDDEN (the build as it is)', () => {
  it('the front page draws no Custom content tile; the A to Z stands alone in its row', async () => {
    const CompendiumPanel = (await panel()).default;
    window.history.replaceState(null, '', '/compendium');
    const { container } = render(<CompendiumPanel standalone />);
    const names = tileNames(container);
    expect(names).toContain('A–Z index');
    expect(names).not.toContain('Custom content'); // anchored: the same names are found to hold the A to Z tile on the line above
    // RE-AIMED (CURES AFTER 16, item (32)): eleven tiles before; the Operations tile is hidden too as the build stands
    // (lib/compendiumOperationsGate.js compendiumOperationsShown), so ten; and the
    // Calamity tile since 2026-12-25 (compendiumCalamityShown), so nine.
    expect(names).toHaveLength(9);
    expect(container.querySelector('a[href="/compendium/custom"]')).toBeNull();
  });

  it('/compendium/custom lands on the front page and its address is replaced', async () => {
    const CompendiumPanel = (await panel()).default;
    window.history.replaceState(null, '', '/compendium/custom');
    const { container, queryByLabelText } = render(<CompendiumPanel standalone routeSection="custom" />);
    expect(container.querySelector('nav[aria-label="Compendium sections"]'), 'the front page is drawn').not.toBeNull();
    expect(container.textContent).not.toMatch(/Under development/); // anchored: the front page's section nav is found drawn in this container on the line above
    expect(queryByLabelText('Search custom content')).toBeNull();
    expect(here()).toBe('/compendium');
  });

  it('the two older forms land on the front page', async () => {
    const { legacyCompendiumTarget, default: CompendiumPanel } = await panel();
    expect(legacyCompendiumTarget('?mode=custom', '')).toEqual({ search: '', hash: '' });
    expect(legacyCompendiumTarget('?cat=deities', '')).toEqual({ search: '', hash: '' });
    window.history.replaceState(null, '', '/compendium?mode=custom&cat=deities');
    render(<CompendiumPanel standalone />);
    expect(here()).toBe('/compendium');
  });

  it('no sitemap or prerender list names it, and the search has no destination in it', async () => {
    const { COMPENDIUM_TABS } = await import('../../src/domain/compendium/searchIndex.js');
    expectAbsentWithAnchor(COMPENDIUM_TABS, 'custom', COMPENDIUM_TABS[0]);
    const fs = await import('node:fs');
    const sitemap = fs.readFileSync('scripts/generate-sitemap.mjs', 'utf8');
    const prerender = fs.readFileSync('scripts/prerender-routes.mjs', 'utf8');
    expect(sitemap).toMatch(/COMPENDIUM_SECTIONS\s*\n\s*\.filter\(\(s\) => s\.tab !== 'custom'\)/);
    expect(prerender).toMatch(/COMPENDIUM_SECTIONS\.filter\(\(s\) => s\.tab !== 'custom'\)/);
  });
});

describe('SHOWN (VITE_CUSTOM_CONTENT_SHOWN=true): everything as it was', () => {
  it('the tile stands with its door\'s mark', async () => {
    show();
    const CompendiumPanel = (await panel()).default;
    window.history.replaceState(null, '', '/compendium');
    const { container } = render(<CompendiumPanel standalone />);
    expect(tileNames(container)).toContain('Custom content');
    // RE-AIMED (CURES AFTER 16, item (32)): twelve tiles before; the Operations tile stays hidden by its own switch, so eleven;
    // the Calamity tile by its own since 2026-12-25, so ten.
    expect(tileNames(container)).toHaveLength(10);
    const tile = container.querySelector('a[href="/compendium/custom"]');
    expect(tile).not.toBeNull();
    expect(tile.textContent).toMatch(/Under development/);
  });

  it('/compendium/custom keeps its address and shows the door\'s page; the older forms go there', async () => {
    show();
    const { legacyCompendiumTarget, default: CompendiumPanel } = await panel();
    expect(legacyCompendiumTarget('?mode=custom', '')).toEqual({ section: 'custom', search: '', hash: '' });
    expect(legacyCompendiumTarget('?cat=deities', '')).toEqual({ section: 'custom', search: '?cat=deities', hash: '' });
    window.history.replaceState(null, '', '/compendium/custom');
    const { container } = render(<CompendiumPanel standalone routeSection="custom" />);
    expect(container.textContent).toMatch(/Under development/);
    expect(here()).toBe('/compendium/custom');
  });
});
