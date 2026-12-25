/** @vitest-environment jsdom */
/**
 * dossierPagesEntry.test.jsx: "PAGES", THE FIRST ENTRY OF A DOSSIER'S "JUMP TO", GOES TO THE INDEX OF PAGES (2026-12-24). It went to
 * the very top of the window, where the settlement's name and picture stand and its pages may lie under the window's foot. It brings
 * the index itself to the top of the window, close under the site's header (organic/SectionList.jsx `toPages`; the index's own scroll
 * margin in styles/organicChrome.css), and the keyboard's focus to its chosen tab.
 *
 * Held here on the whole dossier: from the box's list and from the small window's "Jump to"; the address stays, the press is counted once;
 * while a search stands, whose results take the index's place, the search ends first and the index is gone to once it stands again.
 * And on the rail alone: a page with no index goes to its very top.
 * What jsdom cannot see, where the index comes to stand, is e2e/section-list-top.spec.js's.
 */
import React, { act } from 'react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const M = vi.hoisted(() => ({
  sent: [],
  storeState: {
    settlement: null, savedSettlements: [], userPrefs: {}, editMode: false, auth: { tier: 'free', user: null },
    applyUserEditAction: () => {}, revertUserEditAction: () => {},
  },
}));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(M.storeState);
  useStore.getState = () => M.storeState;
  useStore.subscribe = () => () => {};
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/usage.js', async (importOriginal) => ({ ...(await importOriginal()), usedTool: (...a) => { M.sent.push(a); } }));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import OutputContainer from '../../src/components/OutputContainer.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import HowToUse from '../../src/components/HowToUse.jsx';

const TOWN = generateSettlementPipeline({ settType: 'town' }, null, { seed: 'look-chrome-search', customContent: {} });
/** Where the window was taken, each time, with whether search results stood at that moment. The index alone is laid 777 px down the page,
 *  everything else 5: a page goes to 777 for the index and for nothing else. */
let gone = [];
const DOWN = 777;
beforeEach(() => {
  gone = []; M.sent = [];
  window.matchMedia = vi.fn((query) => ({ media: query, matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
  vi.spyOn(window.HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function () {
    const top = this.matches('.lk-chrome-index .lk-tabs') ? DOWN : 5;
    return /** @type {DOMRect} */ ({ x: 0, y: top, top, bottom: top + 10, left: 0, right: 10, width: 10, height: 10, toJSON: () => '' });
  });
  window.scrollTo = vi.fn((x, y) => { gone.push([x, y, document.querySelector('.lk-chrome-results') ? 'over the results' : 'over the page']); });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

async function dossier() {
  const { container } = render(<OutputContainer settlement={TOWN} readOnly />);
  const field = await screen.findByRole('searchbox', { name: 'Search this dossier' }, { timeout: 15000 });
  const index = container.querySelector('.lk-page.lk-chrome-index .lk-tabs');
  expect(index, 'anchored: the index of pages stands').not.toBeNull();
  return { container, field };
}
/** Where the keyboard goes on from: the index's first chosen tab, the section that stands open. */
const chosenTab = (c) => c.querySelector('.lk-chrome-index [role="tab"][aria-selected="true"]');

describe('the whole dossier', () => {
  const WAYS = {
    'the box\'s list': (c) => act(async () => { fireEvent.click(c.querySelector('.lk-dr nav.lk-sl-list a')); }),
    // RE-AIMED (the owner's words of 2026-12-25: "bring the jump to dropdown (on the same row as action)"): a small window has its own way again
    'the row\'s "Jump to"': async (c) => {
      await act(async () => { fireEvent.click(c.querySelector('.lk-dr-row__more[data-part="sections"] > summary')); });
      await act(async () => { fireEvent.click(c.querySelector('.lk-dr-row__list a')); });
      expect(c.querySelectorAll('.lk-dr-row__list'), 'the list is folded').toHaveLength(0);
    },
  };
  test.each(Object.keys(WAYS))('from %s: the index comes to the window\'s top, the focus to its chosen tab', async (way) => {
    const { container } = await dossier();
    const address = window.location.href;
    expect(container.querySelector('.lk-dr nav.lk-sl-list a').textContent, 'the first entry').toBe('Pages');
    await WAYS[way](container);
    expect(gone).toEqual([[0, DOWN, 'over the page']]);
    expect(document.activeElement).toBe(chosenTab(container));
    expect(window.location.href).toBe(address);
    const opening = way === 'the box\'s list' ? [] : [['bookmark', 'open', { part: 'sections' }]];
    expect(M.sent.filter(([tool]) => tool === 'bookmark')).toEqual([...opening, ['bookmark', 'top']]);
  });

  test.each(Object.keys(WAYS))('from %s while a search stands: it ends, and the index is gone to once it stands again', async (way) => {
    const { container, field } = await dossier();
    const query = String(TOWN.npcs[0].name).split(' ')[0];
    fireEvent.change(field, { target: { value: query } });
    await screen.findByRole('region', { name: `Search results for ${query}` }, { timeout: 15000 });
    gone = [];
    await WAYS[way](container);
    await waitFor(() => expect(gone).toEqual([[0, DOWN, 'over the page']]));
    expect(field.value).toBe('');
    expect(document.activeElement).toBe(chosenTab(container));
  });
});

describe('a small window\'s second way to "Pages" stands only while "Jump to" is open', () => {
  /** Opened, "Jump to" names it once more, under the row; there is no field either way. */
  const opened = async (container) => {
    await act(async () => { fireEvent.click(container.querySelector('.lk-dr-row__more[data-part="sections"] > summary')); });
    expect([...container.querySelectorAll('a[href="#top"], option[value="#top"]')].map((el) => (el.closest('.lk-dr') ? 'the box' : el.closest('[aria-label="Jump to"]') ? 'the row' : 'elsewhere'))).toEqual(['the box', 'the row']);
    expect(container.querySelectorAll('.lk-sl-jump select')).toHaveLength(0);
  };
  test('at rest: folded, the box\'s list alone names it; opened, "Jump to" does too', async () => {
    const { container } = await dossier();
    expect([...container.querySelectorAll('a[href="#top"], option[value="#top"]')].map((el) => el.closest('.lk-dr') ? 'the box' : 'elsewhere')).toEqual(['the box']);
    expect(container.querySelectorAll('.lk-sl-jump select')).toHaveLength(0);
    await opened(container);
  });
  test('while a search stands: the same', async () => {
    const { container, field } = await dossier();
    const query = String(TOWN.npcs[0].name).split(' ')[0];
    fireEvent.change(field, { target: { value: query } });
    await screen.findByRole('region', { name: `Search results for ${query}` }, { timeout: 15000 });
    expect([...container.querySelectorAll('a[href="#top"], option[value="#top"]')].map((el) => el.closest('.lk-dr') ? 'the box' : 'elsewhere')).toEqual(['the box']);
    expect(container.querySelectorAll('.lk-sl-jump select')).toHaveLength(0);
    await opened(container);
  });
});

test('a page with no index goes to its very top', async () => {
  const { container } = render(<DossierRail name="Hand" names={null} settlement={{ name: 'Dunham', tier: 'town', population: 2400, config: {} }} save={null} handlers={null}><div className="lk-page"><p>.</p></div></DossierRail>);
  await act(async () => { fireEvent.click(container.querySelector('.lk-dr nav.lk-sl-list a')); });
  expect(gone).toEqual([[0, 0, 'over the page']]);
});

test('the Guide says where it goes: to the list of pages, not to the top', () => {
  const { container } = render(<HowToUse />);
  expect(container.textContent).toContain('its first line, “Pages”, takes you back to the list of pages.');
});

test('the sheet: the index comes to stand close under the site\'s header', () => {
  const css = readFileSync(join(import.meta.dirname, '../../src/styles/organicChrome.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  expect(css).toMatch(/\.lk-page\.lk-chrome-index \.lk-tabs \{ scroll-margin-top: var\(--sf-header-h, 0px\); \}/);
});
