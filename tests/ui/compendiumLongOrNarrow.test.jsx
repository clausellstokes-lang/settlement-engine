/**
 * @vitest-environment jsdom
 *
 * compendiumLongOrNarrow.test.jsx: EVERY COMPENDIUM PAGE IS LONG (the owner, 2026-12-25: every page but a settlement's on the wide paper, its text over
 * the paper's full length). RE-AIMED: until then a section and an entry stood on a narrow sheet (the owner's rule of 2026-12-19).
 *
 * (1) The front page, a section page and an entry page stand on the one wide sheet, and no rule of the Compendium's own sheet caps
 *     a line of text, a list or the search field.
 * (2) An address whose entry is not in the index shows the front page, and is replaced by /compendium.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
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

describe('the Compendium: every page long', () => {
  it('the front page, a section and an entry stand on the one wide sheet', () => {
    expect(widthAt('/compendium').bg.width).toBe('working');
    for (const path of ['/compendium/institutions', '/compendium/a-z', '/compendium/economy', '/compendium/tier-thorp']) {
      expect(widthAt(path).bg.width, path).toBe('working');
    }
  });

  it('no rule of its sheet caps a text, a list or the search field', () => {
    const css = readFileSync('src/styles/compendiumPage.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const capped = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, , body]) => /(?:^|[;\s])max-width:/.test(body)).map(([, sel]) => sel.trim());
    // the mark under a tile keeps inside its tile; the seven sizes wrap evenly on a narrow paper
    expect(capped).toEqual(['.sg .cx-tile-pill', '.sg .cx-filters:has(> :nth-child(7):last-child)']);
  });

  it('an address whose entry is not in the index is replaced by /compendium (the front page never on the narrow sheet)', async () => {
    const CompendiumPanel = (await import('../../src/components/CompendiumPanel.jsx')).default;
    try {
      const { loc } = widthAt('/compendium/no-such-entry-here');
      expect(loc, 'the router reads it as an entry').toEqual({ view: 'compendium', params: { entry: 'no-such-entry-here' } });
      const { container } = render(<CompendiumPanel standalone routeEntry={loc.params.entry} />);
      expect(container.querySelector('nav[aria-label="Compendium sections"]'), 'the front page is drawn').not.toBeNull();
      expect(here(), 'the dead address is replaced').toBe('/compendium');
      expect(widthAt(here()).bg.width, 'and stands on the wide sheet').toBe('working');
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
