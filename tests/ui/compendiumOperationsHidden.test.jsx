/**
 * @vitest-environment jsdom
 *
 * compendiumOperationsHidden.test.jsx: THE COMPENDIUM'S OPERATIONS, HIDDEN, NOT REMOVED (CURES AFTER 16, item (32); the chair's
 * word of 13:02 UTC on 2026-12-19, closing a gap in the owner's order that the wording lessons reach every page but a
 * settlement's own; FOR STRIKING). The Compendium's Operations section and its A to Z entries print the store's operation
 * manifest under the store's own names.
 *
 * ONE SWITCH, `compendiumOperationsShown` (src/lib/compendiumOperationsGate.js): true only when the build carries
 * VITE_COMPENDIUM_OPERATIONS_SHOWN=true, as the Gallery's Maps and Campaigns tabs are hidden (`galleryMapsCampaignsShown`).
 *   HIDDEN: (1) no Operations tile on the front page; (2) `/compendium/operations`, an operation's own address and the older
 *     forms land on the front page, the address replaced by `/compendium`, as for a section the Compendium does not have;
 *     (3) no A to Z entry; (4) no search hit, no prerendered page and no sitemap row for the section or an operation.
 *   SHOWN: everything as it was.
 *   DRAWN ONLY: the manifest, its generator, the generated data and the store's completeness test are not touched (the
 *     generated data still holds every operation, asserted below).
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';

import { compendiumOperationsShown, compendiumCalamityShown } from '../../src/lib/compendiumOperationsGate.js';
import { COMPENDIUM_DATA as CD } from '../../src/domain/compendium/generated/compendiumData.generated.js';
import { shownOperations } from '../../src/lib/underDevelopmentOperations.js';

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
// Each branch reads the switch afresh: the search index is built when its module loads.
const fresh = async (shown) => {
  vi.resetModules();
  if (shown) vi.stubEnv('VITE_COMPENDIUM_OPERATIONS_SHOWN', 'true');
  const panel = await import('../../src/components/CompendiumPanel.jsx');
  const index = await import('../../src/domain/compendium/searchIndex.js');
  return { panel, index };
};
// The first operation that prints with the switch on (an operation behind a shut door never prints, lib/underDevelopmentOperations.js).
const firstOp = () => shownOperations(CD.operations.entries)[0];

describe('the switch', () => {
  it('hides unless the build says exactly true', () => {
    expect(compendiumOperationsShown({ VITE_COMPENDIUM_OPERATIONS_SHOWN: 'true' })).toBe(true);
    for (const v of [undefined, '', 'false', 'TRUE', '1', 'yes']) {
      expect(compendiumOperationsShown({ VITE_COMPENDIUM_OPERATIONS_SHOWN: v }), String(v)).toBe(false);
    }
    expect(compendiumOperationsShown(null)).toBe(false);
    expect(compendiumOperationsShown({ VITE_PURCHASES_OPEN: 'true' })).toBe(false);
  });
});

describe('HIDDEN (the build as it is)', () => {
  it('the front page draws no Operations tile', async () => {
    const { panel } = await fresh(false);
    window.history.replaceState(null, '', '/compendium');
    const { container } = render(<panel.default standalone />);
    const names = tileNames(container);
    expect(names).toContain('Living world');
    expect(names).not.toContain('Operations'); // anchored: the same names are found to hold "Living world" on the line above
    expect(container.querySelector('a[href="/compendium/operations"]')).toBeNull();
  });

  it('a half-row group of one tile takes one column at the working width, so no empty column stands in the row', async () => {
    const fs = await import('node:fs');
    const css = fs.readFileSync('src/styles/compendiumPage.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const desk = css.match(/@media \(min-width: 901px\) \{([\s\S]*?)\n\}/g)?.join('\n') || '';
    expect(desk).toMatch(/section\.cx-half:has\(\.cx-tiles > li:only-child\) \{ grid-column: span 1; \}/);
  });

  it('/compendium/operations lands on the front page and its address is replaced', async () => {
    const { panel } = await fresh(false);
    window.history.replaceState(null, '', '/compendium/operations');
    const { container } = render(<panel.default standalone routeSection="operations" />);
    expect(container.querySelector('nav[aria-label="Compendium sections"]'), 'the front page is drawn').not.toBeNull();
    expect(container.querySelector('#operations')).toBeNull();
    expect(here()).toBe('/compendium');
  });

  it('an operation\'s own address and the older forms land on the front page', async () => {
    const { panel } = await fresh(false);
    const id = `op-${firstOp().opType.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    window.history.replaceState(null, '', `/compendium/${id}`);
    const { container, unmount } = render(<panel.default standalone routeEntry={id} />);
    expect(container.querySelector('#operations')).toBeNull();
    expect(here()).toBe('/compendium');
    unmount();
    window.history.replaceState(null, '', '/compendium?tab=operations');
    render(<panel.default standalone />);
    expect(here()).toBe('/compendium');
  });

  it('the A to Z holds no operation', async () => {
    const { panel } = await fresh(false);
    window.history.replaceState(null, '', '/compendium/a-z');
    const { container } = render(<panel.default standalone routeSection="a-z" />);
    expect(container.querySelector('#az')).not.toBeNull();
    expect(container.querySelector('#az a[href^="/compendium/operations"]')).toBeNull();
    expect(container.querySelector('#az').textContent.length).toBeGreaterThan(100);
    expect(container.querySelector('#az').textContent).not.toContain(firstOp().label); // anchored: the same index is found to hold its text on the line above
  });

  it('the search has no hit in it, and no prerendered page or sitemap row names it', async () => {
    const { index } = await fresh(false);
    expect(index.COMPENDIUM_INDEX.filter((e) => e.tab === 'operations')).toEqual([]);
    expect(index.searchCompendium(firstOp().label, { limit: 50 }).filter((e) => e.tab === 'operations')).toEqual([]);
    const fs = await import('node:fs');
    for (const file of ['scripts/generate-sitemap.mjs', 'scripts/prerender-routes.mjs']) {
      expect(fs.readFileSync(file, 'utf8'), file).toMatch(/s\.tab !== 'operations' \|\| compendiumOperationsShown\(\)/);
    }
  });

  it('the About page\'s mechanism band draws no paragraph naming the Operations (CURES AFTER 16, (32b))', async () => {
    vi.resetModules();
    const { default: AboutManifesto } = await import('../../src/components/howto/AboutManifesto.jsx');
    const { container } = render(<AboutManifesto />);
    expect(container.textContent, 'anchor: the band is drawn').toContain('How a settlement is forged');
    expect(container.textContent).not.toContain(', each with its class and whether it can be undone.'); // anchored: the same text is found to hold the band's heading on the line above
    expect(container.querySelector('a[href="/compendium?tab=operations"]')).toBeNull();
  });

  it('the Calamity section is hidden in the same way (the owner, 2026-12-25): no tile, no entry, no hit, and its address lands on the front page', async () => {
    for (const v of [undefined, '', 'false', 'TRUE']) expect(compendiumCalamityShown({ VITE_COMPENDIUM_CALAMITY_SHOWN: v }), String(v)).toBe(false);
    const { panel, index } = await fresh(false);
    window.history.replaceState(null, '', '/compendium/calamity');
    const { container } = render(<panel.default standalone routeSection="calamity" />);
    expect(tileNames(container)).toContain('Living world');
    expect(tileNames(container)).not.toContain('Calamity'); // anchored: the same names are found to hold "Living world" on the line above
    expect(here()).toBe('/compendium');
    expect(index.COMPENDIUM_INDEX.length).toBeGreaterThan(100);
    expect(index.COMPENDIUM_INDEX.filter((e) => e.tab === 'calamity')).toEqual([]);
  });

  it('drawn only: the generated data still holds every operation', () => {
    expect(CD.operations.entries.length).toBeGreaterThan(0);
    expect(CD.operations.entries.some((o) => o.opType === firstOp().opType)).toBe(true);
  });
});

describe('SHOWN (VITE_COMPENDIUM_OPERATIONS_SHOWN=true): everything as it was', () => {
  it('the tile stands; /compendium/operations draws the section; the A to Z and the search hold the operations', async () => {
    const { panel, index } = await fresh(true);
    window.history.replaceState(null, '', '/compendium');
    const first = render(<panel.default standalone />);
    expect(tileNames(first.container)).toContain('Operations');
    first.unmount();
    window.history.replaceState(null, '', '/compendium/operations');
    const { container, unmount } = render(<panel.default standalone routeSection="operations" />);
    expect(container.querySelector('#operations')).not.toBeNull();
    expect(here()).toBe('/compendium/operations');
    unmount();
    window.history.replaceState(null, '', '/compendium/a-z');
    const az = render(<panel.default standalone routeSection="a-z" />);
    expect(az.container.querySelector('#az').textContent).toContain(firstOp().label);
    expect(index.COMPENDIUM_INDEX.some((e) => e.tab === 'operations')).toBe(true);
    az.unmount();
    const { default: AboutManifesto } = await import('../../src/components/howto/AboutManifesto.jsx');
    const about = render(<AboutManifesto />);
    expect(about.container.querySelector('a[href="/compendium?tab=operations"]')).not.toBeNull();
  });
});
