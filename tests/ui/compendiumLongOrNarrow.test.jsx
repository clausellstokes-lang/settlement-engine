/**
 * @vitest-environment jsdom
 *
 * compendiumLongOrNarrow.test.jsx: EVERY COMPENDIUM PAGE IS LONG OR NARROW, NEVER NARROW TEXT ON WIDE PAPER (the owner,
 * 2026-12-19: "We should have each page in long format or narrow"; the chair's unit C1 of 03:33 UTC).
 *
 * (1) The front page stands on the long sheet; a section page and an entry page on the narrow (reading) sheet, as About
 *     does; the custom content page keeps its own ground.
 * (2) Since an entry's address now takes the narrow sheet, an address whose entry is not in the index (it shows the front
 *     page) is replaced by /compendium, so the front page never stands on the narrow sheet.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';

import { resolveViewBackground } from '../../src/config/pageBackgrounds.js';
import { resolveLocation } from '../../src/lib/routes.js';

afterEach(cleanup);

const storeState = { getCustomContentCount: () => 0 };
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

const here = () => window.location.pathname + window.location.search + window.location.hash;
const widthAt = (path) => {
  window.history.replaceState(null, '', path);
  const loc = resolveLocation(here());
  return { loc, bg: resolveViewBackground({ view: loc.view, params: loc.params || null, search: window.location.search }) };
};

describe('the Compendium: long or narrow', () => {
  it('the front page is long; a section and an entry are narrow, as About is', () => {
    expect(widthAt('/compendium').bg.width).toBe('working');
    for (const path of ['/compendium/institutions', '/compendium/a-z', '/compendium/economy', '/compendium/tier-thorp']) {
      expect(widthAt(path).bg.width, path).toBe('reading');
    }
  });

  it('an address whose entry is not in the index is replaced by /compendium (the front page never on the narrow sheet)', async () => {
    const CompendiumPanel = (await import('../../src/components/CompendiumPanel.jsx')).default;
    try {
      const { loc } = widthAt('/compendium/no-such-entry-here');
      expect(loc, 'the router reads it as an entry').toEqual({ view: 'compendium', params: { entry: 'no-such-entry-here' } });
      const { container } = render(<CompendiumPanel standalone routeEntry={loc.params.entry} />);
      expect(container.querySelector('nav[aria-label="Compendium sections"]'), 'the front page is drawn').not.toBeNull();
      expect(here(), 'the dead address is replaced').toBe('/compendium');
      expect(widthAt(here()).bg.width, 'and stands on the long sheet').toBe('working');
      cleanup();
      // control: a real entry keeps its address
      const real = widthAt('/compendium/tier-thorp').loc;
      render(<CompendiumPanel standalone routeEntry={real.params.entry} />);
      expect(here(), 'a real entry keeps its address').toBe('/compendium/tier-thorp');
    } finally {
      window.history.replaceState(null, '', '/');
    }
  });
});
