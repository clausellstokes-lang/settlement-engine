/** @vitest-environment jsdom */
/**
 * compendiumSearchOffersWhatStands.test.jsx: THE COMPENDIUM'S SEARCH OFFERS A NAME ONLY WHERE ITS SECTION HAS IT TO SHOW
 * (MEND 2 (L)). Choosing a name opens its section with the section's own field holding that name, so a name the section does
 * not print opened an empty section. Every name the search can offer is chosen here, and is found standing on the page.
 */
import { act } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => {
  const state = { getCustomContentCount: () => 0 };
  const useStore = (/** @type {any} */ sel) => sel(state);
  useStore.subscribe = () => () => {}; useStore.getState = () => state;
  return { useStore };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import CompendiumPanel from '../../src/components/CompendiumPanel.jsx';
import { compendiumGlobalSearchIndex } from '../../src/components/compendium/institutionSearchEntries.js';
import { sectionSlugForTab } from '../../src/lib/compendiumSections.js';

afterEach(cleanup);

/** What stands under a search whatever it finds. 2026-12-25 (SEARCH IDEAS): each section draws only the parts its search finds, so a part's heading counts. */
const ASIDE = 'nav, .cx-lead, .cx-filters, [data-related]';

/** The names of one section that, held by its own field, leave nothing of the name standing on the page. */
async function emptyIn(/** @type {string} */ tab, /** @type {any[]} */ entries) {
  const { container } = render(<CompendiumPanel standalone routeSection={sectionSlugForTab(tab)} />);
  const field = /** @type {HTMLInputElement} */ (container.querySelector('input#cx-section-search'));
  const root = /** @type {HTMLElement} */ (container.querySelector('.cx-filter-root') || container);
  const out = [];
  for (const e of entries) {
    await act(async () => { fireEvent.change(field, { target: { value: e.term } }); });
    const q = e.term.toLowerCase();
    const stands = [...root.querySelectorAll('*')].some((el) => el !== field && !el.closest('[data-filter-hidden]') && !el.closest(ASIDE)
      && !el.closest('[role="status"]') && [...el.childNodes].some((n) => n.nodeType === 3 && (n.textContent || '').toLowerCase().includes(q))) // the element's own words: a name may hold its mark inside it
      || [...root.querySelectorAll('[id]')].some((el) => !el.closest('[data-filter-hidden]') && !el.closest(ASIDE) && el.id === e.anchor && (el.textContent || '').toLowerCase().includes(q));
    if (!stands) out.push(e.term);
  }
  cleanup();
  return out;
}

describe('every name the search can offer', () => {
  const offered = compendiumGlobalSearchIndex();
  const tabs = [...new Set(offered.map((e) => e.tab))];
  test('is found on the page it opens', async () => {
    expect(offered.length, 'anchored: the search offers the whole Compendium').toBeGreaterThan(200);
    const empty = [];
    for (const tab of tabs) empty.push(...await emptyIn(tab, offered.filter((e) => e.tab === tab)));
    expect(empty).toEqual([]);
  }, 60000);
});
