/**
 * @vitest-environment jsdom
 *
 * compendiumCalamityHidden.test.jsx: THE COMPENDIUM'S CALAMITY PAGE, HIDDEN, NOT REMOVED (the owner's order of 2026-12-25: "hide the
 * calamity page from the compendium"), in the manner of its Operations section (compendiumOperationsHidden.test.jsx).
 *
 * ONE SWITCH, `compendiumCalamityShown` (src/lib/compendiumOperationsGate.js): true only when the build carries
 * VITE_COMPENDIUM_CALAMITY_SHOWN=true.
 *   HIDDEN: no tile on the front page; `/compendium/calamity`, a kind's own address and the older forms land on the front page, the
 *     address replaced by `/compendium`; no A to Z entry; no search hit; no prerendered page and no line in the site map; AND NO LINK
 *     ON THE SITE LEADS TO IT: every section page of the Compendium, the Guide and the About page are read for one.
 *   SHOWN: everything as it was.
 *   DRAWN ONLY: the generated data, the engine's calamities and the words of the other pages are not touched.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';

import { compendiumCalamityShown, compendiumOperationsShown } from '../../src/lib/compendiumOperationsGate.js';
import { COMPENDIUM_DATA as CD } from '../../src/domain/compendium/generated/compendiumData.generated.js';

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
/** Every link of a page that leads to the hidden page or to a row of it. The Living world's own row on calamities (`system-calamity`) is another page's. */
const HIDDEN = /(?:\/compendium\/|tab=|#)calamity(?![a-z])/i;
const linksToIt = (container) => [...container.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')).filter((h) => HIDDEN.test(h));
// Each branch reads the switch afresh: the search index is built when its module loads.
const fresh = async (shown) => {
  vi.resetModules();
  if (shown) vi.stubEnv('VITE_COMPENDIUM_CALAMITY_SHOWN', 'true');
  const panel = await import('../../src/components/CompendiumPanel.jsx');
  const index = await import('../../src/domain/compendium/searchIndex.js');
  return { panel, index };
};
const KIND = CD.calamity.flavors[0]; // the first kind the section names
const KIND_ID = `calamity-${KIND.key}`;

describe('the switch', () => {
  it('hides unless the build says exactly true, and no other switch says it', () => {
    expect(compendiumCalamityShown({ VITE_COMPENDIUM_CALAMITY_SHOWN: 'true' })).toBe(true);
    for (const v of [undefined, '', 'false', 'TRUE', '1', 'yes']) {
      expect(compendiumCalamityShown({ VITE_COMPENDIUM_CALAMITY_SHOWN: v }), String(v)).toBe(false);
    }
    expect(compendiumCalamityShown(null)).toBe(false);
    expect(compendiumCalamityShown({ VITE_PURCHASES_OPEN: 'true', VITE_COMPENDIUM_OPERATIONS_SHOWN: 'true' })).toBe(false);
    expect(compendiumOperationsShown({ VITE_COMPENDIUM_CALAMITY_SHOWN: 'true' })).toBe(false);
  });
});

describe('HIDDEN (the build as it is)', () => {
  it('the front page draws no Calamity tile', async () => {
    const { panel } = await fresh(false);
    window.history.replaceState(null, '', '/compendium');
    const { container } = render(<panel.default standalone />);
    const names = tileNames(container);
    expect(names).toContain('Living world');
    expect(names).not.toContain('Calamity'); // anchored: the same names are found to hold "Living world" on the line above
    expect(linksToIt(container)).toEqual([]);
  });

  it('/compendium/calamity lands on the front page and its address is replaced', async () => {
    const { panel } = await fresh(false);
    window.history.replaceState(null, '', '/compendium/calamity');
    const { container } = render(<panel.default standalone routeSection="calamity" />);
    expect(container.querySelector('nav[aria-label="Compendium sections"]'), 'the front page is drawn').not.toBeNull();
    expect(container.querySelector('#calamity')).toBeNull();
    expect(here()).toBe('/compendium');
  });

  it('a kind\'s own address and the older forms land on the front page', async () => {
    const { panel } = await fresh(false);
    for (const [address, props] of [[`/compendium/${KIND_ID}`, { routeEntry: KIND_ID }], ['/compendium?tab=calamity', {}], [`/compendium/calamity#${KIND_ID}`, { routeSection: 'calamity' }]]) {
      window.history.replaceState(null, '', address);
      const { container, unmount } = render(<panel.default standalone {...props} />);
      expect(container.querySelector('nav[aria-label="Compendium sections"]'), address).not.toBeNull();
      expect(container.querySelector('#calamity'), address).toBeNull();
      expect(here(), address).toBe('/compendium');
      unmount();
    }
    expect(panel.legacyCompendiumTarget('?tab=calamity', ''), 'positive control: the seam the older forms go through').toEqual({ search: '', hash: '' });
    expect(panel.legacyCompendiumTarget('', '#calamity')).toBeNull();
    expect(panel.legacyCompendiumTarget('?tab=stress', '')).toMatchObject({ section: 'stress' });
  });

  it('the A to Z holds no kind and no severity of it', async () => {
    const { panel } = await fresh(false);
    window.history.replaceState(null, '', '/compendium/a-z');
    const { container } = render(<panel.default standalone routeSection="a-z" />);
    const rows = [...container.querySelectorAll('#az li .cx-name')].map((n) => n.textContent.trim());
    expect(rows.length).toBeGreaterThan(100);
    for (const f of CD.calamity.flavors) expect(rows, f.title).not.toContain(f.title); // anchored: the list holds its rows on the line above
    expect(linksToIt(container)).toEqual([]);
  });

  it('the search has no hit in it, and no prerendered page or line of the site map names it', async () => {
    const { index } = await fresh(false);
    expect(index.COMPENDIUM_INDEX.length, 'anchor: the index is built').toBeGreaterThan(100);
    expect(index.COMPENDIUM_INDEX.filter((e) => e.tab === 'calamity' || /^calamity/.test(e.id))).toEqual([]);
    expect(index.searchCompendium(KIND.title, { limit: 50 }).filter((e) => e.tab === 'calamity')).toEqual([]);
    const fs = await import('node:fs');
    for (const file of ['scripts/generate-sitemap.mjs', 'scripts/prerender-routes.mjs']) {
      expect(fs.readFileSync(file, 'utf8'), file).toMatch(/s\.tab !== 'calamity' \|\| compendiumCalamityShown\(\)/);
    }
    const map = fs.readFileSync('public/sitemap.xml', 'utf8');
    expect(map).toContain('/compendium/living-world');
    expect(map).not.toMatch(HIDDEN); // anchored: the same file is found to hold another section on the line above
  });

  it('no link on another page of the Compendium, on the Guide or on the About page leads to it, and none within a page leads nowhere', async () => {
    const { panel } = await fresh(false);
    const { COMPENDIUM_SECTIONS } = await import('../../src/lib/compendiumSections.js');
    const others = COMPENDIUM_SECTIONS.filter((s) => !['calamity', 'operations', 'custom'].includes(s.tab)).map((s) => s.slug);
    expect(others).toEqual(expect.arrayContaining(['living-world', 'tiers', 'stress']));
    let read = 0;
    for (const slug of others) {
      window.history.replaceState(null, '', `/compendium/${slug}`);
      const { container, unmount } = render(<panel.default standalone routeSection={slug} />);
      const hrefs = [...container.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'));
      read += hrefs.length;
      expect(linksToIt(container), slug).toEqual([]);
      expect(hrefs.filter((h) => h.startsWith('#') && !container.querySelector(`[id="${h.slice(1)}"]`)), `${slug}: each link within the page has its place`).toEqual([]);
      unmount();
    }
    const { default: AboutManifesto } = await import('../../src/components/howto/AboutManifesto.jsx');
    const guide = await import('../../src/components/HowToUse.jsx');
    const about = render(<AboutManifesto />);
    read += about.container.querySelectorAll('a[href]').length;
    expect(linksToIt(about.container)).toEqual([]);
    expect(guide.COMPENDIUM_TABS.map(([tab]) => tab)).toContain('living');
    expect(guide.COMPENDIUM_TABS.map(([tab]) => tab)).not.toContain('calamity'); // anchored: the Guide's list is found to hold another section on the line above
    expect(read, 'positive control: links were read').toBeGreaterThan(200);
  }, 40_000);

  it('drawn only: the generated data still holds every kind and severity', () => {
    expect(CD.calamity.flavors.length).toBeGreaterThan(0);
    expect(CD.calamity.severityBands.length).toBeGreaterThan(0);
  });
});

describe('SHOWN (VITE_COMPENDIUM_CALAMITY_SHOWN=true): everything as it was', () => {
  it('the tile stands; /compendium/calamity draws the section; the A to Z and the search hold its kinds', async () => {
    const { panel, index } = await fresh(true);
    window.history.replaceState(null, '', '/compendium');
    const first = render(<panel.default standalone />);
    expect(tileNames(first.container)).toContain('Calamity');
    first.unmount();
    window.history.replaceState(null, '', '/compendium/calamity');
    const { container, unmount } = render(<panel.default standalone routeSection="calamity" />);
    expect(container.querySelector('#calamity')).not.toBeNull();
    expect(container.querySelector(`[id="${KIND_ID}"]`)).not.toBeNull();
    expect(here()).toBe('/compendium/calamity');
    unmount();
    window.history.replaceState(null, '', '/compendium/a-z');
    const az = render(<panel.default standalone routeSection="a-z" />);
    expect(linksToIt(az.container).length).toBeGreaterThan(0);
    expect(index.searchCompendium(KIND.title, { limit: 50 }).some((e) => e.tab === 'calamity')).toBe(true);
  });
});
