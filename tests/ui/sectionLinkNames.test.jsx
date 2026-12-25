/** @vitest-environment jsdom */
/**
 * UNIT (d), A SECTION LINK SHOWS THE SECTION'S NAME AND NOTHING ELSE (EDIT TABS 7; the owner's order of about 08:15 UTC on 2026-12-19:
 * "On the bookmark I saw economic flows (3 active) Please remove the 3 active in the bookmark. Economic flows is section header.
 * Please do this for all counterparts accross the dossier."; with the chair's line of 09:29 UTC: a closing mark of a section's name
 * is not drawn in the link either). On the real dossier of a stored test town, as the maker's page and a private link's reader's
 * page: every link of the bookmark's "Jump to", on the desk's list and in the phone's field alike, names its section by the head's
 * name alone: no count, no note after it, no tally, no closing mark; the head on the page keeps its words.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { act } from 'react';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {};
  useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
import OutputContainer from '../../src/components/OutputContainer.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import TOWNS from '../fixtures/surveyFinalTowns.json';

function store(town) {
  return { settlement: town, aiSettlement: null, setAiSettlement: vi.fn(), clearAiSettlement: vi.fn(), regenSection: vi.fn(), requestNarrative: vi.fn(), getCost: vi.fn(() => 0), creditBalance: 0, aiLoading: false, aiRegenerating: false, aiError: null, aiProgress: '', aiPartialFailure: null, aiViolations: null, clearAiViolations: vi.fn(), lastRegenerationDelta: null, clearLastRegenerationDelta: vi.fn(), showNarrative: false, setShowNarrative: vi.fn(), savedSettlements: [{ id: 's1', settlement: town }], campaigns: [], eventLog: [], systemState: null, queueEdit: vi.fn(), applyUserEditAction: vi.fn(), revertUserEditAction: vi.fn(), focusEntity: vi.fn(), editMode: false, phase: 'draft', auth: { tier: 'premium' }, isElevated: () => false, isSettlementClockBound: () => false, userPrefs: { tableViewOpen: false }, setUserPref: vi.fn() };
}

beforeAll(() => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  if (!window.requestAnimationFrame) window.requestAnimationFrame = (f) => setTimeout(() => f(Date.now()), 0);
  if (!window.cancelAnimationFrame) window.cancelAnimationFrame = (id) => clearTimeout(id);
});
afterEach(cleanup);

const towns = {};
function town(seed, reader) {
  const key = `${seed}:${reader}`;
  if (!towns[key]) {
    const row = TOWNS.find((t) => t.seed === seed);
    const t = generateSettlementPipeline(row.config, null, { seed, customContent: {} });
    towns[key] = reader ? withPublicProse(t, composePublicProse(t)) : t;
  }
  return towns[key];
}
const FACES = {
  maker: (t) => <OutputContainer settlement={t} readOnly saveId="s1" rail={{ save: { id: 's1', name: t.name, aiData: {} }, handlers: { onExport: vi.fn(), onEdit: vi.fn(), onShare: vi.fn() } }} />,
  link: (t) => <OutputContainer settlement={t} readOnly playerView />,
  gallery: (t) => <OutputContainer settlement={t} readOnly playerView rail={{ visit: { acts: [] } }} />,
};
async function open(seed, face, group, tab) {
  const t = town(seed, face !== 'maker');
  mocks.store = store(t);
  const { container } = render(FACES[face](t));
  await waitFor(() => { if (!container.querySelector(`#sf-group-${group}`)) throw new Error('no group'); });
  fireEvent.click(container.querySelector(`#sf-group-${group}`));
  await waitFor(() => { if (!container.querySelector(`#sf-tab-${tab}`)) throw new Error('no tab'); });
  fireEvent.click(container.querySelector(`#sf-tab-${tab}`));
  await waitFor(() => { const p = container.querySelector(`#sf-panel-${tab}`); if (!p || (p.textContent || '').length < 20) throw new Error('wait'); }, { timeout: 15000 });
  await act(async () => { await new Promise((r) => setTimeout(r, 30)); });
  return container;
}
const listOf = (c) => [...c.querySelectorAll('.lk-sl-list a')].filter((a) => a.getAttribute('href') !== '#top').map((a) => [a.getAttribute('href'), a.textContent]);
const headOf = (c, href) => c.querySelector(`.lk-sl-column [id="${href.slice(1)}"]`);

const SEED = 'dp-town-36';
const PAGES = [['systems', 'economics'], ['systems', 'power'], ['systems', 'defense'], ['systems', 'services'], ['systems', 'viability'], ['world', 'npcs'], ['world', 'history'], ['world', 'relationships']];

describe('UNIT (d): A SECTION LINK SHOWS THE SECTION\'S NAME AND NOTHING ELSE', () => {
  for (const face of ['maker', 'link']) {
    for (const [group, tab] of PAGES) {
      test(`${SEED}, ${face}, ${tab}: no link carries a count, a note, a tally or a closing mark; each is the start of its head, which keeps its words`, async () => {
        const c = await open(SEED, face, group, tab);
        const links = listOf(c);
        expect(links.length, 'the page lists its sections').toBeGreaterThan(0);
        expect(c.querySelector('.lk-sl-jump select'), 'no field names them a second time').toBeNull(); // RE-AIMED (the owner's word of 2026-12-25 on the field "Jump to" of a small window, "remove it")
        for (const [href, words] of links) {
          expect(words, href).toMatch(/\S/);
          expect(words, href).not.toMatch(/\(\d/); // anchored: the same words are found to hold text on the line above
          expect(words, href).not.toMatch(/: /); // anchored: the same words are found to hold text above
          expect(words, href).not.toMatch(/[.!?:;,]\s*$/); // anchored: the same words are found to hold text above
          expect(words, href).toBe(words.trim());
          const head = headOf(c, href);
          expect(head, href).toBeTruthy();
          expect(head.textContent.startsWith(words), `${href}: "${words}" starts "${head.textContent}"`).toBe(true);
        }
      }, 120000);
    }
  }
  test(`${SEED}: the owner's own case and its counterparts, by name`, async () => {
    let c = await open(SEED, 'maker', 'systems', 'economics');
    let links = Object.fromEntries(listOf(c));
    expect(links['#economics-flows']).toBe('Supply chains');
    expect(headOf(c, '#economics-flows').textContent).toMatch(/^Supply chains \(\d+ active/);
    expect(links['#economics-shadow']).toBe('Shadow economy');
    expect(headOf(c, '#economics-shadow').textContent).toMatch(/^Shadow economy: \d+% of trade unrecorded$/);
    cleanup();
    c = await open(SEED, 'link', 'systems', 'economics');
    expect(Object.fromEntries(listOf(c))['#economics-income']).toBe('Income sources');
    cleanup();
    c = await open(SEED, 'link', 'systems', 'power');
    links = Object.fromEntries(listOf(c));
    expect(links['#power-roster']).toBe('The powers');
    expect(links['#power-rulers']).toBe('Who runs this settlement');
    expect(headOf(c, '#power-rulers').textContent).toBe('Who runs this settlement');
    cleanup();
    c = await open(SEED, 'maker', 'systems', 'defense');
    expect(Object.fromEntries(listOf(c))['#defense-forces']).toBe('Armed forces & fortifications');
    cleanup();
    c = await open(SEED, 'maker', 'world', 'npcs');
    for (const [href, words] of listOf(c)) expect(words, href).toBe(headOf(c, href).textContent);
  }, 240000);
  test(`${SEED}: the crisis's head is named without its full stop`, async () => {
    const c = await open(SEED, 'maker', 'summary', 'crisis');
    const links = listOf(c);
    expect(links.map(([, w]) => w)).toContain('Under siege'); // RE-AIMED 2026-12-22 (RUN 2, T6, STEP 5 of TOWN SECOND 3): a crisis's name in sentence case
    for (const [href, words] of links) expect(headOf(c, href).textContent.startsWith(words), href).toBe(true);
  }, 120000);
});

/**
 * UNIT (e) (the chair, 10:38 UTC; EDIT TABS 7): on the dossier's own Institutions page the bookmark named "Infrastructure" twice (a
 * run's first card printing its category, and the roll "The fabric of the settlement" printing its first card's class again). Each
 * name once; the link goes to the first place that name heads, in page order. No word changed.
 */
describe('UNIT (e): EACH NAME ONCE ON THE INSTITUTIONS PAGE, THE LINK TO THE FIRST PLACE IT HEADS', () => {
  for (const seed of ['dp-town-36', 'dp-thorp-2']) {
    for (const face of ['maker', 'link']) {
      test(`${seed}, ${face}: every category the page prints is named once, its link the first card that prints it`, async () => {
        const c = await open(seed, face, 'systems', 'institutions');
        const col = c.querySelector('.lk-sl-column');
        const firsts = new Map();
        for (const card of col.querySelectorAll('section.lk-entry[id^="dossier-institution-"], section.lk-entry[id^="institutions-run-"]')) {
          const words = card.id.startsWith('institutions-run-')
            ? card.parentElement.previousElementSibling.querySelector('.lk-group__text').textContent
            : (card.querySelector(':scope > .lk-entry__key')?.textContent || '').trim();
          if (words && !firsts.has(words)) firsts.set(words, `#${card.id}`);
        }
        expect(firsts.size, 'the page prints its categories').toBeGreaterThan(3);
        const links = listOf(c);
        expect(new Set(links.map(([, w]) => w)).size, 'each name once').toBe(links.length);
        expect(links).toEqual([...firsts].map(([w, href]) => [href, w]));
        expect(c.querySelector('.lk-sl-jump select')).toBeNull(); // RE-AIMED (the owner's word of 2026-12-25 on the field "Jump to" of a small window, "remove it")
      }, 120000);
    }
  }
});
