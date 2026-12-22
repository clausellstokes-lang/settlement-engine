/** @vitest-environment jsdom */
/**
 * doorsCuresCompendiumCount.test.jsx — WHILE CUSTOM CONTENT IS CLOSED, THE COMPENDIUM'S
 * FRONT PAGE SHOWS NO COUNT ON THE CUSTOM CONTENT TILE (src/lib/underDevelopment.js; the
 * seventeenth chair's ruling on unit 4, (c): unit 4b).
 *
 * The fixture is a signed-in top-tier person whose store holds custom definitions. While
 * the custom content door is closed the tile prints its name and no count. With the door
 * opened by the one helper (tests/helpers/openDoors.js), the tile prints the count as the
 * base does. The tile's chip, keyed to purchases (lib/launchGate.js), is not this file's.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

const H = vi.hoisted(() => ({
  open: null, // null: the real registry; an array: those doors opened by the double
  storeState: null,
}));

vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});
vi.mock('../../src/lib/analytics.js', () => ({ track: () => {}, EVENTS: {} }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));
vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: vi.fn(), useRoute: () => ({ view: 'compendium', params: {} }) }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(H.storeState);
  useStore.getState = () => H.storeState;
  useStore.setState = () => {};
  useStore.subscribe = () => () => {};
  return { useStore };
});

import CompendiumPanel from '../../src/components/CompendiumPanel.jsx';
import { DOOR } from '../../src/lib/underDevelopment.js';
import { sectionSlugForTab } from '../../src/lib/compendiumSections.js';

// THE CUSTOM CONTENT SWITCH (src/lib/launchGate.js customContentShown; the owner, 2026-12-19: "Hide the custom content
// button and page"): this file holds what is drawn when the build shows that page, its assertions as they were; the hidden
// branch is held by tests/ui/compendiumCustomHidden.test.jsx and tests/components/eventComposerAuthorDeityHidden.test.jsx.
beforeEach(() => { vi.stubEnv('VITE_CUSTOM_CONTENT_SHOWN', 'true'); });
afterEach(() => { vi.unstubAllEnvs(); });

// Three definitions in two categories: the count the base prints is 3.
function topTierWithDefinitions() {
  const state = {
    auth: { tier: 'premium', role: null, user: { id: 'u1' }, displayName: 'Member', loading: false },
    customContent: {
      institutions: [{ id: 'c1', name: 'Guild of Lamplighters' }, { id: 'c2', name: 'Order of the Weir' }],
      resources: [{ id: 'c3', name: 'Blue Clay' }],
    },
  };
  // The slice's own reader (src/store/customContentSlice.js, getCustomContentCount).
  state.getCustomContentCount = () => Object.values(state.customContent)
    .reduce((sum, items) => sum + (items?.length || 0), 0);
  return state;
}

function customTile(container) {
  const link = container.querySelector(`a[href="/compendium/${sectionSlugForTab('custom')}"]`);
  expect(link).not.toBeNull();
  return link;
}

beforeEach(() => { H.storeState = topTierWithDefinitions(); });
afterEach(() => { cleanup(); H.open = null; });

describe('the Compendium front page: the custom content tile\'s count', () => {
  test('the fixture holds three definitions', () => {
    expect(H.storeState.getCustomContentCount()).toBe(3);
  });

  test('door closed: the tile prints its name and no count', () => {
    const { container } = render(<CompendiumPanel standalone />);
    const tile = customTile(container);
    expect(tile.querySelector('[data-tile-name]')).not.toBeNull();
    expect(tile.querySelector('[data-tile-count]')).toBeNull();
    // Second pass, row 1252: no other tile carries a figure either.
    expect(container.querySelectorAll('[data-tile-name]').length).toBeGreaterThan(5);
    expect(container.querySelectorAll('[data-tile-count]')).toHaveLength(0);
  });

  test('door opened by the helper: the tile prints the count, as on the base', () => {
    H.open = [DOOR.CUSTOM_CONTENT];
    const { container } = render(<CompendiumPanel standalone />);
    const count = customTile(container).querySelector('[data-tile-count]');
    expect(count).not.toBeNull();
    expect(count.textContent).toBe('3');
  });
});
