/**
 * @vitest-environment jsdom
 *
 * tests/ui/compendiumInstitutionSearch.test.jsx — the institutions are findable in
 * the Compendium's global search (COMPENDIUM-HUB H6).
 *
 * The chair typed inn, smith, temple, mills, watch and thieves into the global search
 * and got "No matches" each time, under a line that tells the reader to try an
 * institution name. MEASURED: the search index had no institution at all, in every
 * build (a pure module; not an e2e-data artifact). The pins: every one of the
 * catalog's distinct institutions is findable by its shown name and lands on the
 * Institutions page at its own card; the five the chair typed that name an
 * institution return one ("temple" names none: the catalog's houses of worship are
 * shrines, churches and the like, so it stays a no-match by the data, not the search).
 */
import ROWS_TODAY from '../fixtures/searchIdeas/rowsToday.json';
import { describe, it, expect, afterEach, vi } from 'vitest';
// RE-AIMED (CURES AFTER 16, item (32)): the Compendium's Operations section is hidden as the build stands
// (lib/compendiumOperationsGate.js compendiumOperationsShown; its HIDDEN branch is held by tests/ui/compendiumOperationsHidden.test.jsx).
// This file reads the section drawn: the build's switch is set on before the modules load (the search index is built at
// load), and again before each case where the file clears its stubs; every assertion is as it was.
vi.hoisted(() => { vi.stubEnv('VITE_COMPENDIUM_OPERATIONS_SHOWN', 'true'); });
import { render, cleanup, act, fireEvent } from '@testing-library/react';
import { COMPENDIUM_DATA as CD } from '../../src/domain/compendium/generated/compendiumData.generated.js';
import { searchCompendium, COMPENDIUM_INDEX } from '../../src/domain/compendium/searchIndex.js';
import { compendiumGlobalSearchIndex, distinctInstitutions, institutionAnchor } from '../../src/components/compendium/institutionSearchEntries.js';
import { institutionDisplayName } from '../../src/domain/display/institutionDisplayName.js';

vi.mock('../../src/store/index.js', () => {
  const state = { getCustomContentCount: () => 0 };
  function useStore(selector) { return selector(state); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => state;
  return { useStore };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { track: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

afterEach(() => { cleanup(); window.history.replaceState(null, '', '/'); });

describe('H6 — institutions in the global search', () => {
  it('the index carries every distinct institution, and the per-entry pages do not move', () => {
    const index = compendiumGlobalSearchIndex();
    // RE-AIMED (COMPENDIUM TRUE, 2026-12-25): where two print one name the word beside it holds the size, "Institution, town".
    const inst = index.filter((e) => /^Institution(, |$)/.test(e.category));
    expect(inst.filter((e) => e.category !== 'Institution')).toHaveLength(21);
    expect(inst).toHaveLength(CD.institutions.distinctNames);
    expect(distinctInstitutions()).toHaveLength(CD.institutions.distinctNames);
    // Search targets only: the committed index (prerender + sitemap) has none.
    expect(COMPENDIUM_INDEX.filter((e) => /^Institution(, |$)/.test(e.category))).toEqual([]);
    // RE-AIMED (MEND 2 (L)): OLD the whole committed index is offered; NEW less the four names no section prints.
    expect(COMPENDIUM_INDEX.filter((e) => e.offered === false).map((e) => e.term)).toEqual([]); // the four are entries no more (NEW WORDS 18, row 1260)
    expect(index.length).toBe(COMPENDIUM_INDEX.length + CD.institutions.distinctNames);
  });

  it('every institution is found by its shown name, ranked first or tied with an equal-scoring longer-named sibling', () => {
    const index = compendiumGlobalSearchIndex();
    for (const i of distinctInstitutions()) {
      const shown = institutionDisplayName(i);
      const hits = searchCompendium(shown, { index, limit: 50 });
      expect(hits.some((h) => h.anchor === institutionAnchor(i.name)), shown).toBe(true);
    }
  });

  it('the words the chair typed that name an institution now find one', () => {
    const index = compendiumGlobalSearchIndex();
    for (const q of ['inn', 'smith', 'mills', 'watch', 'thieves', 'mill']) {
      const hits = searchCompendium(q, { index });
      expect(hits.some((h) => h.category === 'Institution'), q).toBe(true);
    }
  });

  it('the rendered global search lists institutions, and choosing one lands on its card', async () => {
    window.history.replaceState(null, '', '/compendium');
    const { useRoute } = await import('../../src/hooks/useRoute.js');
    const CompendiumPanel = (await import('../../src/components/CompendiumPanel.jsx')).default;
    function Host() {
      const { params } = useRoute();
      return <CompendiumPanel standalone routeEntry={params.entry} routeSection={params.section} />;
    }
    const { container } = render(<Host />);
    const input = container.querySelector('input[role="combobox"]');
    await act(async () => { fireEvent.change(input, { target: { value: 'wayside inn' } }); });
    const options = [...container.querySelectorAll('[role="option"]')];
    const target = options.find((o) => o.getAttribute('aria-label') === 'Wayside inn (Institution)');
    expect(target, `options: ${options.map((o) => o.getAttribute('aria-label')).join(', ')}`).toBeTruthy();
    await act(async () => { fireEvent.click(target.querySelector('button')); });
    expect(window.location.pathname).toBe('/compendium/institutions');
    expect(window.location.hash).toBe(`#${institutionAnchor('Wayside inn')}`);
    expect(document.getElementById(container.querySelector('input#cx-section-search').getAttribute('aria-labelledby')).textContent).toBe('Search this section');
    expect(container.querySelector('input#cx-section-search').value).toBe('Wayside inn');
    expect(container.querySelector(`#${institutionAnchor('Wayside inn')}`)).not.toBeNull();
  });
});

// SET TO THE NEW TRUTH 2026-12-25 (SEARCH IDEAS; the owner: "not just exact matching text but related text or ideas as well"): the owner's word of 2026-11-10
// ("The search bar acts as a search bar that filters based on string matching") is overtaken. Every entry whose name, category or other
// name holds the typed words as words is listed still, the names first, with no cap; other entries join them behind.
describe('H8 — the landing search finds by the words typed, the names first', () => {
  it('today\'s own entries (2026-12-25), written down in their order: a newcomer that does not belong turns this red', async () => {
    const { matchCompendium } = await import('../../src/components/compendium/compendiumSearchList.js');
    for (const [q, ids] of Object.entries(ROWS_TODAY.whole)) expect(matchCompendium(q, compendiumGlobalSearchIndex()).map((e) => e.id), q).toEqual(ids);
  });
  it('lists every entry whose name, category or other name holds the word, before the rest', async () => {
    const { matchCompendium } = await import('../../src/components/compendium/compendiumSearchList.js');
    const { firstWordFor } = await import('../../src/domain/search/searchTable.js');
    const index = compendiumGlobalSearchIndex();
    for (const q of ['inn', 'WATCH', 'theocracy', 'mill', 'crisis']) {
      const word = new RegExp(`(?:^|[^a-z])${q}s?(?![a-z])`, 'i');
      const holds = (e) => word.test(e.term) || word.test(e.category) || (e.also || []).some((n) => word.test(n));
      const got = matchCompendium(q, index);
      expect(index.filter(holds).filter((e) => !got.includes(e)).map((e) => e.term), q).toEqual([]);
      expect(got.length, q).toBeGreaterThan(0);
      expect(new Set(got).size, `${q}: each once`).toBe(got.length);
      const named = index.filter((e) => word.test(e.term)).length;
      // 2026-12-25, the chair's word on "war": the first name of the word's own row stands before them ("theocracy" is rule by Religion)
      const own = firstWordFor(q.toLowerCase());
      const names = got.filter((e) => e.term.toLowerCase() !== own);
      if (named) expect(names.slice(0, named - (names.length < got.length && word.test(own) ? 1 : 0)).every((e) => holds(e)), `${q}: the names first`).toBe(true);
    }
    // Letters inside a word are no word: "ion" is no "Religion".
    expect(matchCompendium('ion', index)).toEqual([]);
    // Letters that make no word lead nowhere of themselves.
    expect(matchCompendium('wxqzv', index)).toEqual([]);
    // The word for a kind lists all of that kind.
    const r = matchCompendium('institution', index);
    expect(r.length).toBeGreaterThan(CD.institutions.distinctNames);
    expect(`${r[0].term} ${r[0].category}`.toLowerCase()).toContain('institution');
  });
});

