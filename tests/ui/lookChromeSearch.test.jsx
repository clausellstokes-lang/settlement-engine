/** @vitest-environment jsdom */
/**
 * lookChromeSearch.test.jsx: THE DOSSIER'S SEARCH IN THE NEW LOOK (LOOK CHROME 1, surface 2). The field is the kit's
 * ruled slip on a page of the kit, as the rebuilt Services tab keeps its own; the results are a page of the kit, each
 * found group a section the list reads (its head the tab's name, a press that opens the tab), the found cards their
 * tabs' own (X-19b). On three faces: the maker at a desk, a shared reader at a desk, the players on a phone.
 *   (1) the field: a slip of the kit (`input.lk-search`) inside a search region that is a page of the kit, the site's own magnifying
 *       glass before it (2026-12-24: the line is seen at a glance), a drawing for the eye alone;
 *   (2) the results: a page of the kit; each group a block of the kit headed by a section head whose words are its tab's;
 *   (3) the clear control: its mark drawn by the sheet, not printed; a press empties the field and the results leave;
 *   (4) what the old search did: a group's head opens its tab and ends the search; Escape ends it; nothing found says so.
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
import { SEARCH_WORD_GROUPS } from '../../src/domain/dossier/dossierSearchWords.js';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const sheet = readFileSync(resolve(process.cwd(), 'src/styles/organicChrome.css'), 'utf-8');

/** A window of this width; `phone`, what every question but the width's is answered. */
function installMatchMedia({ phone, width }) {
  window.matchMedia = vi.fn((query) => ({ media: query, matches: /^\(max-width: \d+px\)$/.test(query) ? width <= parseInt(query.slice(12), 10) : phone, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
}
async function loadOutput() {
  vi.resetModules();
  return (await import('../../src/components/OutputContainer.jsx')).default;
}
const town = () => generateSettlementPipeline({ settType: 'town' }, null, { seed: 'look-chrome-search', customContent: {} });

afterEach(() => { cleanup(); });

const FACES = [
  { name: "the maker's page at a desk", phone: false, width: 1440, props: {} },
  { name: "a shared reader's page at a desk", phone: false, width: 1440, props: { readOnly: true } },
  { name: "the players' page on a phone", phone: true, width: 390, props: { readOnly: true, playerView: true } },
  { name: "the players' page on the narrowest phone", phone: true, width: 360, props: { readOnly: true, playerView: true } },
];

async function mount(face) {
  installMatchMedia(face);
  const OutputContainer = await loadOutput();
  const s = town();
  const view = render(<OutputContainer settlement={s} {...face.props} />);
  const field = await screen.findByRole('searchbox', { name: 'Search this dossier' }, { timeout: 15000 });
  const query = String(s.npcs[0].name).split(' ')[0];
  return { ...view, field, query };
}
const activeTabId = (container) =>
  (container.querySelector('[id^="sf-tab-"][aria-selected="true"]')?.getAttribute('id') || '').replace(/^sf-tab-/, '');

describe.each(FACES)('the search on $name', (face) => {
  test('(1) the field is the kit\'s ruled slip on a page of the kit', async () => {
    const { field } = await mount(face);
    expect(field.classList.contains('lk-search')).toBe(true);
    expect(field.hasAttribute('style')).toBe(false);
    // RE-AIMED (SEARCH 3; the owner's words of about 05:29 and 05:38 UTC on 2026-12-20, AA-9 point 3): one example until the
    // reader types, at every width.
    // RE-AIMED AGAIN (WORDS 3 unit 3, 2026-12-21): the example is a common word of the search's table found on this page
    // (tests/ui/dossierSearchExampleFinds.test.jsx proves it finds), or the field's name alone.
    const placeholder = field.getAttribute('placeholder');
    // RE-AIMED (2026-12-25): "Jump to" and "Actions" stand at the line's end on a phone, so under 480 px the hint has no example, and under 389 px
    // it is its first word; the field's spoken name, by which it is found, is the same at every width. Was: the desk's hint at every width.
    if (face.phone) { expect(placeholder).toBe(face.width < 389 ? 'Search' : 'Search this dossier'); }
    const example = placeholder.startsWith('Search this dossier: ') ? placeholder.slice('Search this dossier: '.length) : null;
    if (!face.phone) expect(example === null ? placeholder : 'Search this dossier').toBe('Search this dossier');
    if (example !== null) expect(SEARCH_WORD_GROUPS.some((g) => g.common.includes(example)), example).toBe(true);
    const region = field.closest('[role="search"]');
    expect(region).not.toBeNull();
    expect(region.classList.contains('lk-page')).toBe(true);
    expect(region.classList.contains('oc-surface')).toBe(true);
    expect(region.hasAttribute('style')).toBe(false);
    const glass = field.previousElementSibling;
    expect(glass && [...glass.classList]).toEqual(['sf-ink-mark', 'sf-ink-mark--glass', 'lk-chrome-glass']);
    expect([glass.getAttribute('aria-hidden'), glass.textContent]).toEqual(['true', '']);
  });

  test('(2) the results are a page of the kit; each group a block headed by its tab\'s name', async () => {
    const { field, query } = await mount(face);
    fireEvent.change(field, { target: { value: query } });
    const results = await screen.findByRole('region', { name: `Search results for ${query}` }, { timeout: 15000 });
    expect(results.classList.contains('lk-page')).toBe(true);
    expect(results.hasAttribute('style')).toBe(false);
    const groups = [...results.querySelectorAll('[data-testid^="search-group-"]')];
    expect(groups.length).toBeGreaterThan(0);
    for (const g of groups) {
      expect(g.tagName).toBe('SECTION');
      expect(g.classList.contains('lk-block')).toBe(true);
      expect(g.hasAttribute('style')).toBe(false);
      const head = g.querySelector('h2.lk-sechead__text');
      expect(head, `${g.dataset.testid}: a section head`).not.toBeNull();
      expect(head.id).toBeTruthy();
      expect(head.textContent).toBe(g.getAttribute('aria-label'));
      expect(g.querySelector('h3')).toBeNull(); // anchored: the head above is found in this same group
    }
    expect(field.getAttribute('aria-controls')).toBe(results.id);
  });

  test('(3) the clear control draws its mark from the sheet; a press empties the field', async () => {
    const { field, query } = await mount(face);
    fireEvent.change(field, { target: { value: query } });
    await screen.findByRole('region', { name: `Search results for ${query}` }, { timeout: 15000 });
    const clear = screen.getByRole('button', { name: 'Clear search' });
    expect(clear.classList.contains('lk-chrome-clear')).toBe(true);
    expect(clear.textContent).toBe('');
    // no box: the sheet undoes the button's own border, padding and ground (the browser draws a border otherwise)
    const rule = sheet.match(/\.lk-chrome-search \.lk-chrome-clear \{([^}]*)\}/)[1];
    for (const mark of ['border: 0', 'padding: 0', 'background: none', 'appearance: none']) expect(rule).toContain(mark);
    fireEvent.click(clear);
    await waitFor(() => expect(screen.queryByRole('region', { name: /Search results/ })).toBeNull());
    expect(field.value).toBe('');
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
  });

  test('(4) a group\'s head opens its tab and ends the search; Escape ends it; nothing found says so', async () => {
    const { container, field, query } = await mount(face);
    fireEvent.change(field, { target: { value: query } });
    const results = await screen.findByRole('region', { name: `Search results for ${query}` }, { timeout: 15000 });
    const first = results.querySelector('[data-testid^="search-group-"]');
    const tab = first.dataset.testid.replace(/^search-group-/, '');
    fireEvent.click(within(first).getAllByRole('button', { name: first.getAttribute('aria-label') })[0]);
    await waitFor(() => expect(activeTabId(container)).toBe(tab));
    expect(field.value).toBe('');
    fireEvent.change(field, { target: { value: query } });
    await screen.findByRole('region', { name: `Search results for ${query}` }, { timeout: 15000 });
    fireEvent.keyDown(field, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('region', { name: /Search results/ })).toBeNull());
    fireEvent.change(field, { target: { value: 'zzqx vellum' } });
    const none = await screen.findByRole('region', { name: 'Search results for zzqx vellum' }, { timeout: 15000 });
    expect(none.textContent).toBe('Nothing found for “zzqx vellum”.');
  });
});
