/** @vitest-environment jsdom */
/**
 * J6, THE SECTION LINKS ON EVERY DOSSIER PAGE (EDIT TABS 3; the chair's order of 04:19 UTC on 2026-12-19, by the owner's words of that
 * night: "So every dossier page should have the section links in the bookmark as well", "And a common section link called Tabs which
 * shoots it to the very top", "Tabs should be renamed to pages"). On the real dossier of two stored test towns, as the maker's page,
 * a private link's reader's page and a Gallery settlement's page: Institutions lists one entry a category run, by the word the page
 * prints on the run's first card; NPCs one entry a group, by its printed label (its count not drawn, unit (d)); a page that draws no heading (Outlook)
 * lists "Pages" alone. The list names nothing the page does not draw: every entry is a run or a group that very page draws, and a
 * group the page stops drawing (the town's people changed under the open page) takes its entry with it.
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
import { TOP_LABEL } from '../../src/components/organic/SectionList.jsx';
import { entityAnchor } from '../../src/domain/dossier/entityLinks.js';
import TOWNS from '../fixtures/surveyFinalTowns.json';

function store(town) {
  return { settlement: town, aiSettlement: null, setAiSettlement: vi.fn(), clearAiSettlement: vi.fn(), regenSection: vi.fn(), requestNarrative: vi.fn(), getCost: vi.fn(() => 0), creditBalance: 0, aiLoading: false, aiRegenerating: false, aiError: null, aiProgress: '', aiPartialFailure: null, aiViolations: null, clearAiViolations: vi.fn(), lastRegenerationDelta: null, clearLastRegenerationDelta: vi.fn(), showNarrative: false, setShowNarrative: vi.fn(), savedSettlements: [{ id: 's1', settlement: town }], campaigns: [], eventLog: [], systemState: null, pinNpc: vi.fn(), unpinNpc: vi.fn(), queueEdit: vi.fn(), applyUserEditAction: vi.fn(), revertUserEditAction: vi.fn(), focusEntity: vi.fn(), editMode: false, phase: 'draft', auth: { tier: 'premium' }, isElevated: () => false, isSettlementClockBound: () => false, userPrefs: { tableViewOpen: false }, setUserPref: vi.fn() };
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
let mounted = null; // the last page mounted, to draw it again (the town's people changed under it)
async function open(seed, face, group, tab) {
  const t = town(seed, face !== 'maker');
  mocks.store = store(t);
  mounted = render(FACES[face](t));
  const { container } = mounted;
  await waitFor(() => { if (!container.querySelector(`#sf-group-${group}`)) throw new Error('no group'); });
  fireEvent.click(container.querySelector(`#sf-group-${group}`));
  await waitFor(() => { if (!container.querySelector(`#sf-tab-${tab}`)) throw new Error('no tab'); });
  fireEvent.click(container.querySelector(`#sf-tab-${tab}`));
  await waitFor(() => { const p = container.querySelector(`#sf-panel-${tab}`); if (!p || (p.textContent || '').length < 20) throw new Error('wait'); }, { timeout: 15000 });
  await act(async () => { await new Promise((r) => setTimeout(r, 30)); });
  return container;
}
const listOf = (c) => [...c.querySelectorAll('.lk-sl-list a')].map((a) => [a.getAttribute('href'), a.textContent]);
const column = (c) => c.querySelector('.lk-sl-column');

describe('J6: THE LIST ON THE PAGES THAT HAD NONE', () => {
  for (const seed of ['dp-metropolis-4', 'dp-thorp-2']) {
    for (const face of ['maker', 'link', 'gallery']) {
      test(`${seed}, ${face}: Institutions lists each category run the page draws, by the word it prints, and nothing else`, async () => {
        const c = await open(seed, face, 'systems', 'institutions');
        // each run the page draws: a card that prints its category's word, or the fabric's roll under its own label
        const drawn = [...column(c).querySelectorAll('section.lk-entry[id^="dossier-institution-"], section.lk-entry[id^="institutions-run-"]')]
          .map((card) => [`#${card.id}`, card.id.startsWith('institutions-run-')
            ? card.parentElement.previousElementSibling.querySelector('.lk-group__text').textContent
            : (card.querySelector(':scope > .lk-entry__key')?.textContent || '').trim()]).filter(([, w]) => w)
          // RE-AIMED (EDIT TABS 7, unit (e), the chair's word of 10:38 UTC: "each name once; the link goes to the first place that
          // name heads"): a run whose word the page already printed takes no second entry (was: every run, a name twice).
          .filter(([, w], i, all) => all.findIndex(([, o]) => o === w) === i);
        expect(drawn.length, 'the page draws its runs').toBeGreaterThan(3);
        expect(listOf(c)).toEqual([['#top', TOP_LABEL], ...drawn]);
      }, 120000);
      // RE-AIMED (EDIT TABS 7, unit (d), the owner's order of about 08:15 UTC on 2026-12-19: "Please remove the 3 active in the
      // bookmark. Economic flows is section header. Please do this for all counterparts accross the dossier."): a group's entry is
      // its printed label alone; its printed count stands on the page and is not drawn in the link (was: the label and the count).
      test(`${seed}, ${face}: NPCs lists each group the page draws, by its printed label alone (its count not drawn)`, async () => {
        const c = await open(seed, face, 'world', 'npcs');
        const drawn = [...column(c).querySelectorAll('h3.lk-group')].map((g) => {
          const label = g.querySelector('.lk-group__text [id]');
          expect(g.querySelector('.lk-group__count').textContent, 'the page keeps the count').toMatch(/\d/);
          return [`#${label.id}`, label.textContent];
        });
        expect(drawn.length, 'the page draws its groups').toBeGreaterThan(0);
        expect(listOf(c)).toEqual([['#top', TOP_LABEL], ...drawn]);
      }, 120000);
    }
  }
  // RE-AIMED (the owner's word of 02:22 UTC on 2026-12-20, AA-8 point 6: the People page's own filter left; the chair's ruling
  // of 12:15 UTC): the guarantee is the list's, not the filter's. The road that remains is the town's people changing under the
  // open page (a reroll, an edit): the same mounted page drawn again with the town's people cut to those of one group.
  test('a group the page stops drawing takes its entry with it (the town\'s people cut to one group under the open page)', async () => {
    const c = await open('dp-metropolis-4', 'link', 'world', 'npcs');
    const before = listOf(c);
    expect(before.length).toBeGreaterThan(3);
    const kept = column(c).querySelector('h3.lk-group').closest('.lk-people-group');
    const label = kept.querySelector('.lk-group__text [id]');
    const ids = new Set([...kept.querySelectorAll('[id^="dossier-npc-"]')].map((el) => el.id));
    const t = town('dp-metropolis-4', true);
    const cut = { ...t, npcs: (t.npcs || []).filter((n) => ids.has(entityAnchor('npc', n))) };
    expect(cut.npcs.length, 'the one group\'s people').toBeGreaterThan(0);
    mocks.store = store(cut);
    mounted.rerender(FACES.link(cut));
    await act(async () => { await new Promise((r) => setTimeout(r, 30)); });
    const groups = [...column(c).querySelectorAll('h3.lk-group')];
    expect(groups.map((g) => g.querySelector('.lk-group__text [id]').id), 'the one group left is drawn').toEqual([label.id]);
    expect(listOf(c)).toEqual([['#top', TOP_LABEL], [`#${label.id}`, label.textContent]]);
  }, 120000);
  test('Outlook, a page that draws no heading, lists "Pages" alone, on the maker\'s page and a reader\'s', async () => {
    for (const face of ['maker', 'link']) {
      const c = await open('dp-thorp-2', face, 'systems', 'viability');
      expect(listOf(c), face).toEqual([['#top', TOP_LABEL]]);
      cleanup();
    }
  }, 120000);
});
