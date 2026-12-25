/** @vitest-environment jsdom */
/**
 * compendiumSearchReadsItsRows.test.jsx: A COMPENDIUM PAGE'S OWN SEARCH FINDS WHAT ITS ROWS PRINT (2026-12-25). The page on crises prints
 * what each crisis makes dearer ("bread"), the page on economy what a resource gives ("honey"), the page on powers the sizes a government
 * holds for ("thorpe"): facts its entries in the one list do not hold, and "Search this section" found none of them. Each page hands them
 * over now (compendiumSearchList.js :: sectionSearch, `printed`). Here every row of every page is asked by the words that it alone prints.
 */
import { act } from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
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
import { loadThemes } from '../../src/domain/search/searchIdeas.js';

beforeAll(loadThemes);
afterEach(cleanup);

/** The words a row prints, each read in its own text node, so that a name never runs into the line after it. @param {Element} row */
function wordsOf(row) {
  const words = new Set();
  const walk = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) for (const w of (n.textContent || '').match(/[A-Za-z]{4,}/g) || []) words.add(w.toLowerCase());
  return words;
}
/** The rows under a page's field that hold no other row and are no related one. @param {ParentNode} root */
const rowsOf = (root) => [...root.querySelectorAll('[data-filter-entry]')].filter((r) => !r.querySelector('[data-filter-entry]') && !r.closest('[data-related]') && !r.closest('[data-filter-hidden]'));
/** THE ROWS THAT ANSWER TO THEIR OWN NAME ALONE (searchTable.js :: heldBack) are not asked by what they say. */
const HELD = /slave|traffick/;

/** Of a page: how many words were asked, and those that found no row that prints them. @param {string} slug @param {number} each how many of a row's words are asked */
async function unfound(slug, each) {
  const { container } = render(<CompendiumPanel standalone routeSection={slug} />);
  const field = /** @type {HTMLInputElement} */ (container.querySelector('input#cx-section-search'));
  const root = /** @type {HTMLElement} */ (container.querySelector('[data-compendium-filter-root]') || container);
  const printed = rowsOf(root).map(wordsOf);
  const times = new Map();
  for (const words of printed) for (const w of words) times.set(w, (times.get(w) || 0) + 1);
  const asked = [...new Set(printed.flatMap((words) => [...words].filter((w) => times.get(w) === 1 && !HELD.test(w)).slice(-each)))];
  const out = [];
  for (const w of asked) {
    await act(async () => { fireEvent.change(field, { target: { value: w } }); });
    if (!rowsOf(root).some((r) => wordsOf(r).has(w))) out.push(w);
  }
  cleanup();
  return { asked: asked.length, out };
}

describe('every row of a Compendium page is found by the words it alone prints', () => {
  test.each([['tiers', 20], ['economy', 60], ['powers', 80], ['magic-and-religion', 30], ['stress', 60], ['neighbours', 10], ['living-world', 40]])('%s', async (slug, least) => {
    const { asked, out } = await unfound(slug, 3);
    expect(asked, 'positive control: words are asked').toBeGreaterThan(least);
    expect(out).toEqual([]);
  }, 60000);

  test.each([['stress', 'bread'], ['economy', 'honey'], ['economy', 'hops'], ['powers', 'hamlet']])('%s: "%s"', async (slug, word) => {
    const { container } = render(<CompendiumPanel standalone routeSection={slug} />);
    await act(async () => { fireEvent.change(/** @type {Element} */ (container.querySelector('input#cx-section-search')), { target: { value: word } }); });
    const kept = rowsOf(/** @type {HTMLElement} */ (container.querySelector('[data-compendium-filter-root]') || container)).filter((r) => wordsOf(r).has(word));
    expect(kept.length).toBeGreaterThan(0);
  });
});
