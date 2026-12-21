/** @vitest-environment jsdom */
/**
 * searchTabsFade.test.jsx: THE TABS FADE WHILE RESULTS SHOW (the owner's word of about 01:53 UTC on 2026-12-20: "...it
 * remains for the entire dossier and while search is in order for the entire dossier, the tabs and subtab need to fade
 * away"; ruled by the twenty-fourth chair for striking, its point 6 as the chair corrected it at 02:00 UTC). The search
 * stays the whole dossier's; while its results stand in the tab body's place, both rows of the index of tabs fade and
 * their room closes, by ONE RULE OF THE SHEET ALONE (`src/styles/organicChrome.css`, the search's own part), keyed to
 * the results' region by `:has()`. No script of the product is touched: the tab state is the container's, and every road
 * that ends a search (the clear control, Escape, a group's heading) ends it by emptying the field, so the rows come back
 * with the tab then open.
 *   (1) the sheet's rule: keyed to the results' region after the index; unseen (so out of the focus order and out of
 *       reading), its room closed, a fade of about 0.2 s, at once under reduced motion; in the search's part of the sheet;
 *   (2) on three faces: the rows stand with no query and with one too short; with results they are unseen, the tab left
 *       as it was; the clear control and Escape bring them back with the same tab; a group's heading brings them back
 *       with its tab chosen.
 * The browser half (room, focus by Tab, the results under the field at 390 and 1440): e2e/search-tabs-fade.spec.js.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  storeState: {
    settlement: null, savedSettlements: [], userPrefs: {}, editMode: false, auth: { tier: 'free', user: null },
    applyUserEditAction: () => {}, revertUserEditAction: () => {},
  },
}));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.storeState);
  useStore.getState = () => mocks.storeState;
  useStore.subscribe = () => () => {};
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const sheet = readFileSync(resolve(process.cwd(), 'src/styles/organicChrome.css'), 'utf-8');
const FADE = '.lk-page.lk-chrome-index:has(~ * .lk-chrome-results)';
const ruleOf = (text, selector) => {
  const at = text.indexOf(`${selector} {`);
  return at < 0 ? null : text.slice(at + selector.length + 2, text.indexOf('}', at));
};
const reducedBlock = () => {
  const at = sheet.indexOf('@media (prefers-reduced-motion: reduce)');
  return at < 0 ? '' : sheet.slice(at, sheet.indexOf('} }', at) + 3);
};

function installMatchMedia(matches) {
  window.matchMedia = vi.fn((query) => ({ media: query, matches, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
}
async function loadOutput() {
  vi.resetModules();
  return (await import('../../src/components/OutputContainer.jsx')).default;
}
const town = () => generateSettlementPipeline({ settType: 'town' }, null, { seed: 'look-chrome-search', customContent: {} });

afterEach(() => { cleanup(); document.head.querySelectorAll('style[data-fade-sheet]').forEach((s) => s.remove()); });

describe('(1) the sheet: one rule keyed to the results, in the search\'s part', () => {
  test('unseen, its room closed, a fade of 0.2 s, at once under reduced motion', () => {
    const rule = ruleOf(sheet, FADE);
    expect(rule, 'the fade\'s rule').not.toBeNull();
    for (const mark of ['visibility: hidden', 'height: 0', 'overflow: hidden', 'opacity: 0']) expect(rule).toContain(mark);
    expect(rule).toMatch(/transition: [^;]*opacity 0\.2s/);
    expect(rule).toMatch(/visibility 0s [^;]*0\.2s/); // unseen only once faded
    const reduced = reducedBlock();
    expect(ruleOf(reduced, FADE), 'the reduced motion\'s rule').toContain('transition: none');
    // the search's own part: after its head's rule, before the results' head
    const at = sheet.indexOf(`${FADE} {`);
    expect(at).toBeGreaterThan(sheet.indexOf('.lk-page.lk-chrome-search {'));
    expect(at).toBeLessThan(sheet.indexOf('.lk-page.lk-chrome-results {'));
  });
});

const FACES = [
  { name: "the maker's page at a desk", phone: false, props: {} },
  { name: "a shared reader's page at a desk", phone: false, props: { readOnly: true } },
  { name: "the players' page on a phone", phone: true, props: { readOnly: true, playerView: true } },
];

async function mount(face) {
  installMatchMedia(face.phone);
  const style = document.createElement('style');
  style.setAttribute('data-fade-sheet', '');
  style.textContent = sheet;
  document.head.appendChild(style);
  const OutputContainer = await loadOutput();
  const s = town();
  const view = render(<OutputContainer settlement={s} {...face.props} />);
  const field = await screen.findByRole('searchbox', { name: 'Search this dossier' }, { timeout: 15000 });
  const query = String(s.npcs[0].name).split(' ')[0];
  return { ...view, field, query };
}
const activeTabId = (container) =>
  (container.querySelector('[id^="sf-tab-"][aria-selected="true"]')?.getAttribute('id') || '').replace(/^sf-tab-/, '');
const strip = (container) => container.querySelector('.lk-page.lk-chrome-index');
const away = (container) => {
  const el = strip(container);
  return el.matches(FADE) && getComputedStyle(el).visibility === 'hidden';
};
const rowsPresent = (container) => {
  const el = strip(container);
  expect(el.querySelector('[role="tablist"][aria-label="Dossier sections"]')).not.toBeNull();
  expect(el.querySelector('[role="tablist"][aria-label="Dossier pages"]')).not.toBeNull();
  expect(getComputedStyle(el).visibility).not.toBe('hidden'); // anchored: both rows found on the lines above
  expect(el.matches(FADE)).toBe(false);
};

describe.each(FACES)('(2) the rows on $name', (face) => {
  test('present with no query and with one too short; away with results, the tab untouched', async () => {
    const { container, field, query } = await mount(face);
    const before = activeTabId(container);
    expect(before).toBeTruthy();
    rowsPresent(container);
    fireEvent.change(field, { target: { value: query.slice(0, 1) } });
    rowsPresent(container);
    fireEvent.change(field, { target: { value: query } });
    const results = await screen.findByRole('region', { name: `Search results for ${query}` }, { timeout: 15000 });
    expect(strip(container).compareDocumentPosition(results) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(away(container)).toBe(true);
    expect(activeTabId(container)).toBe(before);
  });

  test('back with the same tab on the clear control and on Escape', async () => {
    const { container, field, query } = await mount(face);
    const before = activeTabId(container);
    fireEvent.change(field, { target: { value: query } });
    await screen.findByRole('region', { name: `Search results for ${query}` }, { timeout: 15000 });
    expect(away(container)).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    await waitFor(() => expect(screen.queryByRole('region', { name: /Search results/ })).toBeNull());
    rowsPresent(container);
    expect(activeTabId(container)).toBe(before);
    fireEvent.change(field, { target: { value: query } });
    await screen.findByRole('region', { name: `Search results for ${query}` }, { timeout: 15000 });
    expect(away(container)).toBe(true);
    fireEvent.keyDown(field, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('region', { name: /Search results/ })).toBeNull());
    rowsPresent(container);
    expect(activeTabId(container)).toBe(before);
  });

  test('back with the pressed tab chosen on a group\'s heading', async () => {
    const { container, field, query } = await mount(face);
    fireEvent.change(field, { target: { value: query } });
    const results = await screen.findByRole('region', { name: `Search results for ${query}` }, { timeout: 15000 });
    expect(away(container)).toBe(true);
    const first = results.querySelector('[data-testid^="search-group-"]');
    const tab = first.dataset.testid.replace(/^search-group-/, '');
    fireEvent.click(within(first).getAllByRole('button', { name: first.getAttribute('aria-label') })[0]);
    await waitFor(() => expect(activeTabId(container)).toBe(tab));
    expect(field.value).toBe('');
    await waitFor(() => expect(container.querySelector('.lk-chrome-results')).toBeNull(), { timeout: 15000 }); // the opened tab's own part may still load
    rowsPresent(container);
  });
});
