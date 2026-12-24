/** @vitest-environment jsdom */
/**
 * THE ADDING ACTIONS IN THE BOOKMARK (TOWN SECOND 2, R1 and R2 of the twenty-fourth chair's word of 06:05 UTC on 2026-12-20; the
 * owner's words of about 05:38 UTC, AA-9 point 6: "remove them and then add in the bookmark in the appropriate tab abd subtabs
 * actions"). On the maker's own saved town, not canon, WITH OR WITHOUT Edit mode, each of four pages holds ONE more line of the
 * bookmark's "Actions", last and a little apart, drawn as every other action: "Change institutions" (Institutions), "Add NPC" (NPCs),
 * "Change crises" (Crisis), "Change trade goods" (Economics); pressed, it opens that kind's adding page. It adds to the actions that stand
 * there and replaces none. No plus is drawn on a settlement's pages. A reader who is not the maker, a canon town, the players' page
 * and a shared page draw none. THE CRISIS PAGE WITH NO CRISIS (R2): listed wherever "Change crises" stands, and it prints one line,
 * "No crisis at present."; a players' page and a shared page list no Crisis page, with a crisis, with none and with one held back.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  storeState: {
    settlement: null, savedSettlements: [], userPrefs: {}, editMode: false, auth: { tier: 'free', user: null },
    applyUserEditAction: () => {}, revertUserEditAction: () => {},
  },
}));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.storeState);
  useStore.getState = () => mocks.storeState;
  useStore.setState = () => {};
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/components/new/tabs/OverviewTab', () => ({ default: () => <div data-testid="overview-stub" /> }));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

function installMatchMedia(matches) {
  window.matchMedia = vi.fn((query) => ({ media: query, matches, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
}
async function load() {
  vi.resetModules();
  const OutputContainer = (await import('../../src/components/OutputContainer.jsx')).default;
  const { EditKitContext, INERT_KIT } = await import('../../src/components/editKit/EditKitContext.jsx');
  return { OutputContainer, EditKitContext, INERT_KIT };
}

const crisisTown = () => generateSettlementPipeline({ settType: 'town', stressTypes: ['famine', 'under_siege'] }, null, { seed: 'crisis-tab-pair', customContent: {} });
const calmTown = () => generateSettlementPipeline({ settType: 'village', selectedStressesRandom: false, selectedStresses: [] }, null, { seed: 'crisis-tab-calm', customContent: {} });

afterEach(() => { cleanup(); mocks.storeState.savedSettlements = []; mocks.storeState.editMode = false; });

const MAKER = (INERT_KIT, editing = true) => ({ ...INERT_KIT, owner: true, editing });
/** The page drawn as a given viewer: `kit` the edit kit's value (null: no provider, as a reader's page), the dossier's props. */
async function draw(settlement, { kit = null, props = {}, rows = null, editMode = false } = {}) {
  installMatchMedia(false);
  const { OutputContainer, EditKitContext, INERT_KIT } = await load();
  mocks.storeState.savedSettlements = rows ?? [{ id: 's1', settlement }];
  mocks.storeState.editMode = editMode;
  const value = kit === 'maker' ? MAKER(INERT_KIT) : kit === 'maker-reading' ? MAKER(INERT_KIT, false)
    : kit === 'stranger' ? { ...INERT_KIT, owner: false, editing: false } : kit;
  const page = <OutputContainer settlement={settlement} {...props} />;
  const view = render(value ? <EditKitContext.Provider value={value}>{page}</EditKitContext.Provider> : page);
  await screen.findByRole('tab', { name: /Overview/ });
  return view;
}
/** Opens a page by its tab, through its group where the tab stands in one; null where the page is not listed. */
async function openTab(container, id) {
  let tab = container.querySelector(`#sf-tab-${id}`);
  if (!tab) {
    for (const group of [...container.querySelectorAll('[role="tab"]')]) {
      fireEvent.click(group);
      await new Promise((r) => setTimeout(r, 0));
      tab = container.querySelector(`#sf-tab-${id}`);
      if (tab) break;
    }
  }
  if (!tab) return null;
  fireEvent.click(tab);
  await waitFor(() => expect(container.querySelector(`#sf-panel-${id}`)).not.toBeNull(), { timeout: 15_000 });
  await waitFor(() => expect(container.querySelector(`#sf-panel-${id} [aria-busy="true"]`)).toBeNull(), { timeout: 15_000 });
  return tab;
}

const PAGES = [
  ['institutions', 'institution', 'Change institutions'],
  ['npcs', 'person', 'Add NPC'],
  ['crisis', 'crisis', 'Change crises'],
  ['economics', 'trade', 'Change trade goods'],
  // PLACE (the owner's orders 98 and 99 of 2026-12-24)
  ['overview', 'place', 'Change settlement'],
  ['resources', 'resources', 'Change resources'],
];
const SAVED = { readOnly: true, saveId: 's1' };

/** Every adding action in the document, each with where it stands. */
const addingLines = () => [...document.querySelectorAll('[data-town-add]')];

describe('the adding action stands in the bookmark\'s "Actions", last, on its own page alone', () => {
  for (const [editing, editMode] of [[true, false], [false, false], [true, true]]) {
    test.each(PAGES)(`%s (kit editing ${editing}, Edit mode ${editMode ? 'on' : 'off'}): one line "%s"... last among the actions, apart; pressed, it opens the adding page`, async (id, kind, words) => {
      const { container } = await draw(crisisTown(), { kit: editing ? 'maker' : 'maker-reading', props: SAVED, editMode });
      expect(await openTab(container, id), `the ${id} page is listed`).not.toBeNull();
      const lines = addingLines();
      expect(lines.length, 'drawn in the box and in the docked row\'s menu').toBeGreaterThan(0);
      for (const el of lines) {
        expect(el.getAttribute('data-town-add')).toBe(kind);
        expect(el.textContent).toBe(words);
        const li = el.closest('li.lk-dr__act');
        expect(li, 'a line of the bookmark\'s actions').not.toBeNull();
        expect(li.classList.contains('lk-dr__act--apart'), 'a little apart').toBe(true);
        expect(li.parentElement.lastElementChild, 'last among the actions').toBe(li);
        expect(el.closest('[role="tabpanel"]'), 'never on the page').toBeNull();
      }
      // NO PLUS ON A SETTLEMENT'S PAGES
      expect(container.querySelector('.ek-mark--add, [data-mark="plus"]')).toBeNull();
      fireEvent.click(lines[0]);
      await waitFor(() => expect(container.querySelector('[role="tabpanel"] [data-town-add]')).toBeNull());
      await waitFor(() => expect(screen.getByRole('heading', { level: 2, name: words })).toBeTruthy(), { timeout: 15_000 });
    });
  }
  // RE-AIMED (PLACE, the owner's orders 98 and 99 of 2026-12-24): old, the Overview was the page with none; new, it holds "Change settlement"
  test('a page with no adding action (Foundations) draws none', async () => {
    const { container } = await draw(crisisTown(), { kit: 'maker', props: SAVED });
    expect(await openTab(container, 'substrate')).not.toBeNull();
    expect(addingLines()).toEqual([]);
  });
});

describe('the bookmark adds the line to the actions that stand and replaces none', () => {
  test('beside the lines it is handed, last and apart; a page\'s handed actions still stand alone', async () => {
    const { default: DossierRail, useHandRailActions } = await import('../../src/components/organic/DossierRail.jsx');
    const adding = { id: 'town-add-crisis', words: 'Change crises', onAction: vi.fn(), apart: true, townAdd: 'crisis' };
    const visit = { acts: [{ id: 'one', words: 'First line', onAction: () => {} }, { id: 'two', words: 'Second line', onAction: () => {} }] };
    const { container } = render(<DossierRail name="Crisis" visit={visit} adding={adding}><p>page</p></DossierRail>);
    const rail = container.querySelector('aside.lk-dr .lk-dr__verbs');
    expect([...rail.querySelectorAll('.lk-act__press')].map((b) => b.textContent)).toEqual(['First line', 'Second line', 'Change crises']);
    expect(rail.lastElementChild.classList.contains('lk-dr__act--apart')).toBe(true);
    fireEvent.click(rail.querySelector('[data-town-add="crisis"]'));
    expect(adding.onAction).toHaveBeenCalledTimes(1);
    cleanup();
    function Handing() { useHandRailActions(HANDED); return <p>adding page</p>; }
    const HANDED = [{ id: 'save', words: 'Save', onAction: () => {} }];
    const view = render(<DossierRail name="Crisis" visit={visit} adding={adding}><Handing /></DossierRail>);
    expect([...view.container.querySelectorAll('aside.lk-dr .lk-act__press')].map((b) => b.textContent)).toEqual(['Save']);
  });
});

describe('no adding action for any other reader', () => {
  const READERS = [
    ['the players\' page', { props: { readOnly: true, playerView: true } }],
    ['a shared page (no save id)', { props: { readOnly: true } }],
    ['the preview inside the maker\'s own page (the kit on, no save id)', { kit: 'maker', props: { readOnly: true } }],
    ['a reader who is not the maker', { kit: 'stranger', props: SAVED }],
    ['the maker\'s canon town', { kit: 'maker', props: SAVED, canon: true }],
  ];
  test.each(READERS)('%s: none on any of the four pages, and no plus', async (_name, opts) => {
    const town = crisisTown();
    const { container } = await draw(town, { ...opts, rows: opts.canon ? [{ id: 's1', settlement: town, phase: 'canon' }] : null });
    for (const [id] of PAGES) {
      await openTab(container, id);
      expect(addingLines(), id).toEqual([]);
      expect(container.querySelector('.ek-mark--add, [data-mark="plus"]')).toBeNull();
    }
  });
});

describe('the Crisis page with no crisis (R2)', () => {
  test('on the maker\'s own saved town, with or without Edit mode, the page is listed and prints one line', async () => {
    for (const kit of ['maker', 'maker-reading']) {
      const calm = calmTown();
      expect(calm.stress).toBeNull();
      const { container } = await draw(calm, { kit, props: SAVED });
      expect(await openTab(container, 'crisis')).not.toBeNull();
      const page = await screen.findByTestId('crisis-tab');
      expect(page.textContent).toBe('No crisis at present.');
      expect(page.querySelectorAll('p').length).toBe(1);
      expect(page.querySelector('[data-testid="crisis-section"]')).toBeNull();
      cleanup();
    }
  });
  test('a made draft and a canon town with no crisis list no Crisis page', async () => {
    const calm = calmTown();
    const a = await draw(calm, { kit: 'maker', props: { readOnly: false } });
    expect(a.container.querySelector('#sf-tab-crisis')).toBeNull();
    cleanup();
    const b = await draw(calm, { kit: 'maker', props: SAVED, rows: [{ id: 's1', settlement: calm, phase: 'canon' }] });
    expect(b.container.querySelector('#sf-tab-crisis')).toBeNull();
  });
  // THE GUARANTEE STANDS BY THE PAGE'S ABSENCE (R2 (c)): a players' page and a shared page list no Crisis page.
  const heldBack = () => {
    const t = crisisTown();
    const kit = { owner: false, editing: false, isHidden: () => true };
    return { t, kit };
  };
  test.each([
    ['the players\' page', { readOnly: true, playerView: true }],
    ['a shared page', { readOnly: true }],
  ])('%s lists no Crisis page: with a crisis, with none, with one held back', async (_name, props) => {
    for (const [town, kit] of [[crisisTown(), null], [calmTown(), null], [heldBack().t, 'held']]) {
      const { container } = await draw(town, { props, kit: kit === 'held' ? { ...(await import('../../src/components/editKit/EditKitContext.jsx')).INERT_KIT, ...heldBack().kit } : null });
      expect(container.querySelector('#sf-tab-crisis')).toBeNull();
      expect(document.querySelector('[data-testid="crisis-tab"]')).toBeNull();
      cleanup();
    }
  });
});
