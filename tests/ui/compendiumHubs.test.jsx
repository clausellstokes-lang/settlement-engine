/**
 * @vitest-environment jsdom
 *
 * tests/ui/compendiumHubs.test.jsx — the Compendium (#20) render + reachability suite.
 *
 * Asserts the dashboard + every new registry hub renders from the generated
 * drift-contract artifact, and that the tier-band drift is corrected on screen.
 */

import { describe, it, expect, afterEach, vi } from 'vitest';
// RE-AIMED (CURES AFTER 16, item (32)): the Compendium's Operations section is hidden as the build stands
// (lib/compendiumOperationsGate.js compendiumOperationsShown; its HIDDEN branch is held by tests/ui/compendiumOperationsHidden.test.jsx).
// This file reads the section drawn: the build's switch is set on before the modules load (the search index is built at
// load), and again before each case where the file clears its stubs; every assertion is as it was.
// The Calamity section is hidden in the same way since 2026-12-25 (compendiumCalamityShown): it is read here drawn, by the same switch.
vi.hoisted(() => { vi.stubEnv('VITE_COMPENDIUM_OPERATIONS_SHOWN', 'true'); vi.stubEnv('VITE_COMPENDIUM_CALAMITY_SHOWN', 'true'); });
import { render, cleanup, fireEvent } from '@testing-library/react';

import { COMPENDIUM_DATA as CD } from '../../src/domain/compendium/generated/compendiumData.generated.js';
import { shownOperations } from '../../src/lib/underDevelopmentOperations.js';
// The count a person reads: a shut door's operations are not counted (N-122 point 5 (b); PLAIN LAST 1).
const OPS_SHOWN = shownOperations(CD.operations.entries).length;
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

afterEach(cleanup);

const storeState = { getCustomContentCount: () => 0 };
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

// The owner, 2026-11-10: the tab row is gone; each section is its own page
// (/compendium/<slug>). A section is opened by rendering its page, as the router does.
async function renderSection(slug) {
  const CompendiumPanel = (await import('../../src/components/CompendiumPanel.jsx')).default;
  return render(<CompendiumPanel standalone routeSection={slug} />);
}

describe('Compendium — dashboard + registry hubs', () => {
  it('opens on the landing with no figure on a tile and no sample-world line', async () => {
    const CompendiumPanel = (await import('../../src/components/CompendiumPanel.jsx')).default;
    const { container } = render(<CompendiumPanel standalone />);
    const text = container.textContent;
    // The demo world + the operations count, from the artifact. (The premade-deity
    // roster was removed by owner ruling 2026-07-21; no deity count is published.)
    // The sample-world line left the landing (the owner, 2026-11-10: "remove the everything
    // here is rednedered by the deteremistic.... all the way to the sample world cnocby...");
    // re-keyed BY IDENTITY to an anchored negative. No tile prints a figure (second pass, row 1252).
    expectAbsentWithAnchor(text, `The sample world is ${CD.meta.demoWorld.name}`, 'Living world', 'the landing text');
    expect([...container.querySelectorAll('nav[aria-label="Compendium sections"] li')].map((li) => li.textContent).join('')).not.toMatch(/\d/); // anchored: the line above reads the tiles
    expect(CD.deities).toBeUndefined();
  });

  it('the Operations hub is the op registry public (read/propose/write, every class)', async () => {
    const { container } = await renderSection('operations');
    // H9 (the chair's ruling, 2026-11-10): the operation names (the camelCase keys) sit behind
    // ONE "Show keys" toggle, off by default; the plain labels stay. Re-keyed BY IDENTITY: the
    // real canon op still renders, once its key is shown.
    expect(container.querySelector('[data-key]')).toBeNull();
    const toggle = [...container.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Show keys');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    const text = container.textContent;
    expect(text).toContain('applyEvent');            // a real canon op renders
    expect(text.toLowerCase()).toContain('reads');    // the S-stage story
    expect(text.toLowerCase()).toContain('proposes');
    expect(text.toLowerCase()).toContain('only these operations change it');
    expect(text).toContain(String(OPS_SHOWN));
    // The by-class tally is present.
    for (const k of Object.keys(CD.operations.byKlass)) expect(text.toLowerCase()).toContain(k);
  });

  it('the Living World hub renders the REAL 9 pressures, and Crises and safety the 16 measures (row 1354) (drift killed)', async () => {
    const { container } = await renderSection('living-world');
    const text = container.textContent;
    cleanup();
    const { container: safety } = await renderSection('stress');
    for (const v of CD.causal.variableEntries) expect(safety.textContent).toContain(v.label);
    expect(CD.causal.variableEntries).toHaveLength(16);
    expect(text).toContain(String(CD.pressures.count));      // 9
    // The real pressure kinds (not the stale "military, economic, social" list).
    expect(text).toContain(CD.pressures.kinds[0]);           // 'food'
  });

  it('Tiers render the corrected engine population bands (Thorp 8, not 20-80)', async () => {
    const { container } = await renderSection('tiers');
    const text = container.textContent;
    const thorp = CD.tiers.find((t) => t.id === 'thorp');
    expect(text).toContain(`${thorp.min.toLocaleString()}–${thorp.max.toLocaleString()}`);
    expect(text).not.toContain('20-80'); // the old, wrong, hand-typed band
  });

  it('Calamity and the A–Z index render; the removed Map Lenses and Facets pages are gone', async () => {
    const CompendiumPanel = (await import('../../src/components/CompendiumPanel.jsx')).default;
    const landing = render(<CompendiumPanel standalone />);
    // (No Deities section: the premade-deity roster was removed by owner ruling 2026-07-21.
    // No Map Lenses or Facets section: both removed by owner order 2026-09-16; neither the
    // settlement-map lenses nor building interiors ship. docs/FIRST_CONTACT_BACKLOG.md.)
    // The landing grid (the owner, 2026-11-10) carries no box for either removed page.
    const boxLabels = [...landing.container.querySelectorAll('nav[aria-label="Compendium sections"] [data-tile-name]')].map((a) => a.textContent.trim());
    const boxHrefs = [...landing.container.querySelectorAll('nav[aria-label="Compendium sections"] a')].map((a) => a.getAttribute('href'));
    expectAbsentWithAnchor(boxLabels, 'Map Lenses', 'Calamity', 'compendium landing boxes');
    expectAbsentWithAnchor(boxLabels, 'Facets', 'Calamity', 'compendium landing boxes');
    expectAbsentWithAnchor(boxHrefs, '/compendium/lenses', '/compendium/calamity', 'landing box links');
    expectAbsentWithAnchor(boxHrefs, '/compendium/facets', '/compendium/calamity', 'landing box links');
    landing.unmount();
    const cal = await renderSection('calamity');
    expect(cal.container.textContent).toContain(CD.calamity.flavors[0].title);
    cal.unmount();
    const az = await renderSection('a-z');
    expect(az.container.querySelectorAll('#az li').length).toBeGreaterThan(500);
    // The A–Z index carries no Lens rows: every link lands on a live section page.
    const azPaths = [...az.container.querySelectorAll('#az a')].map((a) => new URL(a.getAttribute('href'), 'http://x').pathname);
    expectAbsentWithAnchor(azPaths, '/compendium/lenses', '/compendium/calamity', 'A–Z index destinations');
    expectAbsentWithAnchor(azPaths, '/compendium/facets', '/compendium/calamity', 'A–Z index destinations');
  });

  // Old links (owner order 2026-09-16): the five /compendium/lens-* entry pages were
  // prerendered and listed in the sitemap. The router still matches the per-entry
  // pattern and the id no longer resolves to an index entry, so the panel opens on its
  // Overview dashboard AND replaces the dead address with /compendium. The route head
  // resolved from the replaced address (what App's head effect applies on the route
  // change) then canonicalizes to /compendium, with its own title and og tags, so the
  // dead path is never indexed as a duplicate of the Overview. A live entry id is the
  // negative control: it keeps its address. (The prerendered documents are gone; the
  // dist walk in tests/build/prerenderRoutes.test.js pins that.)
  it('an old /compendium/lens-* link lands on the landing at /compendium, and the head follows the replaced address', async () => {
    const { resolveLocation } = await import('../../src/lib/routes.js');
    const { applyDocumentHead, headForView, ORIGIN } = await import('../../src/lib/seo.js');
    const { COMPENDIUM_INDEX } = await import('../../src/domain/compendium/searchIndex.js');
    const CompendiumPanel = (await import('../../src/components/CompendiumPanel.jsx')).default;
    const indexIds = COMPENDIUM_INDEX.map((e) => e.id);
    const here = () => window.location.pathname + window.location.search + window.location.hash;
    const headHref = (selector, attr) => document.head.querySelector(selector)?.getAttribute(attr);
    const overviewHead = headForView('compendium', {});
    expect(overviewHead.canonical).toBe(`${ORIGIN}/compendium`);
    try {
      for (const id of ['lens-parchment', 'lens-watercolor', 'lens-darkfantasy', 'lens-vtt', 'lens-accessible']) {
        window.history.replaceState(null, '', `/compendium/${id}`);
        const loc = resolveLocation(here());
        expect(loc, `${id} route`).toEqual({ view: 'compendium', params: { entry: id } });
        expectAbsentWithAnchor(indexIds, id, 'tier-thorp', 'compendium index ids');
        const { container, unmount } = render(<CompendiumPanel standalone routeEntry={loc.params.entry} />);
        // The landing (the owner, 2026-11-10: it replaced the Overview tab): its grid
        // is on screen and no section page is.
        expect(container.querySelector('nav[aria-label="Compendium sections"]'), `${id} renders the landing grid`).not.toBeNull();
        expect(document.title, `${id} panel head`).toBe('Compendium · SettlementForge');
        // The dead address is REPLACED, and what it resolves to now carries no entry.
        expect(here(), `${id} address`).toBe('/compendium');
        const replaced = resolveLocation(here());
        expect(replaced, `${id} replaced route`).toEqual({ view: 'compendium', params: {} });
        applyDocumentHead(replaced.view, replaced.params);
        expect(headHref('link[rel="canonical"]', 'href'), `${id} canonical`).toBe(`${ORIGIN}/compendium`);
        expect(headHref('meta[property="og:url"]', 'content'), `${id} og:url`).toBe(`${ORIGIN}/compendium`);
        expect(headHref('meta[property="og:title"]', 'content'), `${id} og:title`).toBe(overviewHead.title.replace(' · SettlementForge', ''));
        expect(headHref('meta[name="twitter:title"]', 'content'), `${id} twitter:title`).toBe(overviewHead.title.replace(' · SettlementForge', ''));
        expect(headHref('meta[property="og:description"]', 'content'), `${id} og:description`).toBe(overviewHead.description);
        unmount();
      }
      // NEGATIVE CONTROL: a live entry page keeps its own address.
      window.history.replaceState(null, '', '/compendium/tier-thorp');
      expect(indexIds).toContain('tier-thorp');
      const live = render(<CompendiumPanel standalone routeEntry="tier-thorp" />);
      expect(here(), 'a live entry is not redirected').toBe('/compendium/tier-thorp');
      live.unmount();
    } finally {
      window.history.replaceState(null, '', '/');
    }
    // The removed section deep-links (?tab= and #anchor) fall back to the landing too.
    try {
      for (const href of ['/compendium?tab=lenses', '/compendium?tab=facets', '/compendium#lenses', '/compendium#facets']) {
        window.history.replaceState(null, '', href);
        const { container, unmount } = render(<CompendiumPanel standalone />);
        expect(container.querySelector('nav[aria-label="Compendium sections"]'), `${href} opens on the landing`).not.toBeNull();
        unmount();
      }
    } finally {
      window.history.replaceState(null, '', '/');
    }
  });

  it('H9: keys are hidden behind one "Show keys" toggle on Operations; Living World has none (row 1327)', async () => {
    const living = await renderSection('living-world');
    expect([...living.container.querySelectorAll('button')].filter((b) => b.textContent.trim() === 'Show keys')).toHaveLength(0);
    expect(living.container.querySelectorAll('[data-key]')).toHaveLength(0);
    living.unmount();
    for (const slug of ['operations']) {
      const { container, unmount } = await renderSection(slug);
      const toggles = [...container.querySelectorAll('button')].filter((b) => b.textContent.trim() === 'Show keys');
      expect(toggles, slug).toHaveLength(1);
      expect(container.querySelectorAll('[data-key]').length, `${slug} hidden by default`).toBe(0);
      const before = container.textContent.length;
      fireEvent.click(toggles[0]);
      expect(container.querySelectorAll('[data-key]').length, `${slug} shown`).toBeGreaterThan(5);
      expect(container.textContent.length).toBeGreaterThan(before);
      fireEvent.click(toggles[0]);
      expect(container.querySelectorAll('[data-key]').length, `${slug} hidden again`).toBe(0);
      unmount();
    }
    // The plain names stay: an operation's label and a system's label read with keys hidden.
    const ops = await renderSection('operations');
    expect(ops.container.textContent).toContain(CD.operations.entries[0].label);
    expect(ops.container.textContent.includes(CD.operations.entries[0].opType + 'Applies')).toBe(false);
  });
});

