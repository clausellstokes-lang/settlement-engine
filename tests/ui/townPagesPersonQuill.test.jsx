/** @vitest-environment jsdom */
/**
 * THE WAY IN TO A PERSON'S ONE PAGE (TOWN PAGES 4; the twenty-third chair's rulings of 10:56 and 11:03 UTC on 2026-12-19, (A)
 * and (D)). NO NEW KIND OF MARK: the quill on a person's card is the one way in. Where the adding pages' door stands (the
 * maker's own saved page) every person's card draws the quill, and its press opens THAT person's page; the plus in the NPCs
 * page's head (and on a page with no people) opens a new person's page. Everywhere else the quill is exactly as before: drawn
 * on a constrained person whose part the record holds, its press opening the kit's editing page (kit.openPart).
 * (i) a reader's page and the preview: no quill, no eye, no plus, with people and without, and the switch both ways;
 * (ii) with the door, a person with no constraint draws one quill whose press opens that person's page;
 * (iii) a constrained person: the press opens the person's page, which holds the link to the kit's editing page;
 * (iv) with no door, a constrained person's quill opens kit.openPart exactly as before;
 * (D) the old overlay editor (NpcLifecycleControls) is not drawn where the door stands.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  storeState: {
    settlement: null, savedSettlements: [], userPrefs: {}, editMode: false, auth: { tier: 'free', user: null },
    applyUserEditAction: () => {}, revertUserEditAction: () => {}, queueEdit: () => {},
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
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { cardPartAddress } from '../../src/domain/editKit/partFields.js';

function installMatchMedia(matches) {
  window.matchMedia = vi.fn((query) => ({ media: query, matches, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
}
Element.prototype.scrollIntoView = Element.prototype.scrollIntoView || (() => {});

const peopleTown = () => generateSettlementPipeline({ settType: 'town' }, null, { seed: 'people-page-1', customContent: {} });
const emptyTown = () => ({ ...peopleTown(), npcs: [] });

afterEach(() => { cleanup(); mocks.storeState.savedSettlements = []; mocks.storeState.editMode = false; });

/** The kit as the maker's own saved page gives it: `held`, the addresses the record holds; `openPart`, the editing page's door. */
const makerKit = async (opts = {}) => {
  const { INERT_KIT } = await import('../../src/components/editKit/EditKitContext.jsx');
  return { ...INERT_KIT, owner: true, editing: opts.editing ?? true, hasPart: (a) => (opts.held || []).includes(a), openPart: opts.openPart || (() => {}) };
};

/** The dossier drawn as a viewer: `kit` the edit kit's value (null: no provider), the dossier's props; the NPCs page opened. */
async function draw(settlement, { kit = null, props = {}, row = {} } = {}) {
  installMatchMedia(false);
  vi.resetModules();
  const OutputContainer = (await import('../../src/components/OutputContainer.jsx')).default;
  const { EditKitContext } = await import('../../src/components/editKit/EditKitContext.jsx');
  mocks.storeState.savedSettlements = [{ id: 's1', settlement, ...row }];
  const page = (k, p) => (k ? <EditKitContext.Provider value={k}><OutputContainer settlement={settlement} {...p} /></EditKitContext.Provider> : <OutputContainer settlement={settlement} {...p} />);
  const view = render(page(kit, props));
  await screen.findByRole('tab', { name: /Overview/ });
  const group = view.container.querySelector('#sf-group-world');
  if (group) { fireEvent.click(group); await new Promise((r) => setTimeout(r, 0)); }
  const tab = view.container.querySelector('#sf-tab-npcs');
  expect(tab, 'positive control: the NPCs page is listed').not.toBeNull();
  fireEvent.click(tab);
  await waitFor(() => expect(document.querySelector('.lk-people-page')).not.toBeNull(), { timeout: 30_000 });
  return { ...view, again: (k, p) => view.rerender(page(k, p)) };
}
const quills = () => [...document.querySelectorAll('.ek-mark--quill')];
const eyes = () => [...document.querySelectorAll('.ek-mark--eye')];
const pluses = () => [...document.querySelectorAll('[data-town-add]')];

describe('(i) a reader\'s page and the preview draw no quill, no eye and no plus on the people', () => {
  const READERS = [
    ['the players\' page', { props: { readOnly: true, playerView: true } }],
    ['a shared page (no save id)', { props: { readOnly: true } }],
    ['the preview (no kit, the maker\'s save id)', { props: { readOnly: true, saveId: 's1' } }],
    ['the players\' preview of a saved town', { props: { readOnly: true, playerView: true, saveId: 's1' } }],
  ];
  test.each(READERS)('%s: with people', async (_name, opts) => {
    await draw(peopleTown(), opts);
    expect(document.querySelector('.lk-people-person'), 'positive control: the people are drawn').not.toBeNull();
    expect([quills().length, eyes().length, pluses().length]).toEqual([0, 0, 0]);
  }, 60_000);
  test.each(READERS)('%s: without people', async (_name, opts) => {
    await draw(emptyTown(), opts);
    expect([quills().length, eyes().length, pluses().length]).toEqual([0, 0, 0]);
  });
  test('the switch both ways: the maker\'s page, the players\' preview, the maker\'s page again', async () => {
    const town = peopleTown();
    const kit = await makerKit();
    const view = await draw(town, { kit, props: { readOnly: true, saveId: 's1' } });
    expect(quills().length, 'the maker\'s page: a quill on every card').toBe(town.npcs.filter((p) => cardPartAddress('npc', p)).length);
    const { INERT_KIT } = await import('../../src/components/editKit/EditKitContext.jsx');
    view.again(INERT_KIT, { readOnly: true, playerView: true, saveId: 's1' }); // the kit's value off, as where no provider stands
    await waitFor(() => expect([quills().length, eyes().length, pluses().length]).toEqual([0, 0, 0]));
    expect(document.querySelector('.lk-people-person'), 'positive control: the people still drawn').not.toBeNull();
    view.again(kit, { readOnly: true, saveId: 's1' });
    await waitFor(() => expect(quills().length).toBeGreaterThan(0));
    // RE-AIMED (TOWN SECOND 2, R1 of the twenty-fourth chair's word of 06:05 UTC on 2026-12-20: every plus left the pages; "Add NPC"
    // is a line of the bookmark's actions, drawn in the box and in the docked row's menu): was `toEqual(['person'])` on the one plus
    // in the page; now every adding mark is of the kind person and stands in the bookmark, none on the page.
    expect([...new Set(pluses().map((m) => m.getAttribute('data-town-add')))]).toEqual(['person']);
    expect(pluses().every((m) => m.closest('.lk-dr__verbs') && !m.closest('[role="tabpanel"]'))).toBe(true);
  });
});

describe('(ii) and (iii) the maker\'s saved page, where the door stands', () => {
  test('(ii) a person with no constraint draws one quill; its press opens that person\'s page', async () => {
    const town = peopleTown();
    const person = town.npcs.find((p) => !p.activeConstraint);
    await draw(town, { kit: await makerKit(), props: { readOnly: true, saveId: 's1' } });
    const mine = quills().filter((q) => q.getAttribute('aria-label') === `Edit ${person.name}`);
    expect(mine).toHaveLength(1);
    fireEvent.click(mine[0]);
    const page = await waitFor(() => { const p = document.querySelector('[data-town-page="person"]'); expect(p).not.toBeNull(); return p; }, { timeout: 30_000 });
    expect(page.querySelector('.ek-page__heading').textContent).toBe(person.name);
  }, 60_000);
  test('(iii) a constrained person: the press opens the person\'s page, not the editing page; the constraint is a line of it', async () => {
    const town = peopleTown();
    const person = town.npcs.find((p) => p.activeConstraint);
    const address = cardPartAddress('npc', person);
    const openPart = vi.fn();
    await draw(town, { kit: await makerKit({ held: [address], openPart }), props: { readOnly: true, saveId: 's1' } });
    fireEvent.click(quills().find((q) => q.getAttribute('aria-label') === `Edit ${person.name}`));
    const page = await waitFor(() => { const p = document.querySelector('[data-town-page="person"]'); expect(p).not.toBeNull(); return p; }, { timeout: 30_000 });
    expect(openPart).not.toHaveBeenCalled();
    expect(page.querySelector('.ek-page__heading').textContent).toBe(person.name);
    // RE-AIMED (REMOVING 1, (z); the owner's word of 2026-12-18, all of a person on the one page): was a link to the kit's editing page
    expect(page.querySelector('[data-town-constraint]'), 'no link').toBeNull();
    const constraint = page.querySelector('#tp-person-constraint');
    expect(constraint.getAttribute('data-lk-mark')).toBe('Constraint');
    await waitFor(() => expect(constraint.querySelector('textarea').value).toBe(person.activeConstraint), { timeout: 30_000 });
    expect(openPart).not.toHaveBeenCalled();
  }, 60_000);
  // RE-AIMED (TOWN SECOND 2, R1 of the twenty-fourth chair's word of 06:05 UTC on 2026-12-20): was "the plus in the people's head,
  // and alone on a page with no people" (one plus named "Add a person" in the head; one plus alone); every plus left the pages, so
  // the head holds none and the bookmark's "Add NPC" stands with people and without; pressed, it opens the same new person's page.
  test('"Add NPC" in the bookmark, with people and with none (no plus in the people\'s head), opens a new person\'s page', async () => {
    await draw(peopleTown(), { kit: await makerKit(), props: { readOnly: true, saveId: 's1' } });
    const head = document.querySelector('.lk-people-head');
    expect(head.querySelectorAll('[data-town-add]').length).toBe(0);
    expect([...new Set(pluses().map((m) => m.textContent))]).toEqual(['Add NPC']);
    cleanup();
    window.history.replaceState(null, ''); // RE-AIMED (2026-12-23): the next page is opened new; one come back to stands on the tab it was left on
    await draw(emptyTown(), { kit: await makerKit(), props: { readOnly: true, saveId: 's1' } });
    expect([...new Set(pluses().map((m) => m.getAttribute('data-town-add')))]).toEqual(['person']);
    expect(document.querySelector('[role="tabpanel"] [data-town-add]')).toBeNull();
    fireEvent.click(pluses()[0]);
    const page = await waitFor(() => { const p = document.querySelector('[data-town-page="new-person"]'); expect(p).not.toBeNull(); return p; }, { timeout: 30_000 });
    expect(page.querySelector('.ek-page__heading').textContent).toBe('Add NPC');
    // RE-AIMED (TOWN SECOND 2, STEP 3; the owner's order of 03:18 UTC on 2026-12-20, R3 and R4): was ['Role', 'Institution', 'Name']
    expect([...page.querySelectorAll('[id][data-lk-mark]')].map((s) => s.getAttribute('data-lk-mark'))).toEqual(['Name', 'Affiliation', 'Role']);
  }, 60_000);
  test('(D) the old overlay editor is not drawn on the maker\'s saved page where the door stands', async () => {
    mocks.storeState.editMode = true;
    const { default: NPCsTab } = await import('../../src/components/new/tabs/NPCsTab.jsx');
    const { EditKitContext } = await import('../../src/components/editKit/EditKitContext.jsx');
    const { TownPagesOpen } = await import('../../src/components/townPages/townPagesOpen.js');
    const town = peopleTown();
    const kit = await makerKit();
    const card = (door) => (
      <EditKitContext.Provider value={kit}>
        <TownPagesOpen.Provider value={door}><NPCsTab npcs={town.npcs.slice(0, 2)} settlement={town} canAuthorNpc saveId="s1" /></TownPagesOpen.Provider>
      </EditKitContext.Provider>
    );
    const view = render(card(null));
    const opened = () => document.querySelectorAll('.lk-people-person details').forEach((d) => { d.open = true; });
    opened();
    expect(document.querySelectorAll('select').length, 'positive control: with no door the overlay editor stands').toBeGreaterThan(0);
    view.rerender(card({ saveId: 's1', open: () => {} }));
    opened();
    expect(document.querySelectorAll('select').length).toBe(0);
  });

  test('(D) nor among the search\'s results, which stand inside the same door (VERSIONS, 2026-12-24): nothing can be queued there, and the quill opens that person\'s page', async () => {
    mocks.storeState.editMode = true;
    const town = peopleTown();
    const { container } = await draw(town, { kit: await makerKit(), props: { saveId: 's1', canAuthorNpc: true } });
    const person = town.npcs[0].name;
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search this dossier' }), { target: { value: person } });
    await waitFor(() => expect(container.querySelector('#sf-search-results .lk-people-person')).not.toBeNull(), { timeout: 30_000 });
    document.querySelectorAll('.lk-people-person details').forEach((d) => { d.open = true; });
    expect(document.querySelectorAll('.lk-people-person select').length).toBe(0);
    expect(quills().length, 'the control: the maker\'s own marks are drawn there').toBeGreaterThan(0);
    fireEvent.click(quills()[0]);
    await waitFor(() => expect(document.querySelector('.lk-people-person')).toBeNull(), { timeout: 30_000 });
    expect(await screen.findByDisplayValue(person, {}, { timeout: 30_000 })).toBeTruthy(); // the page is a late part of its own
  }, 60_000);
});

describe('(iv) with no door the quill is exactly as before', () => {
  test('a constrained person\'s quill opens kit.openPart; an unconstrained person draws none', async () => {
    mocks.storeState.savedSettlements = [];
    const { default: NPCsTab } = await import('../../src/components/new/tabs/NPCsTab.jsx');
    const { EditKitContext } = await import('../../src/components/editKit/EditKitContext.jsx');
    const town = peopleTown();
    const constrained = town.npcs.find((p) => p.activeConstraint);
    const plain = town.npcs.find((p) => !p.activeConstraint);
    const openPart = vi.fn();
    const kit = await makerKit({ held: town.npcs.map((p) => cardPartAddress('npc', p)), openPart });
    render(<EditKitContext.Provider value={kit}><NPCsTab npcs={town.npcs} settlement={town} saveId="s1" /></EditKitContext.Provider>);
    expect(quills().some((q) => q.getAttribute('aria-label') === `Edit ${plain.name}`)).toBe(false);
    const mine = quills().filter((q) => q.getAttribute('aria-label') === `Edit ${constrained.name}`);
    expect(mine).toHaveLength(1);
    fireEvent.click(mine[0]);
    expect(openPart).toHaveBeenCalledWith(`card:npc:${galleryMemberKey(constrained)}`);
    expect(pluses()).toHaveLength(0);
  });
});

// RE-AIMED (REMOVING 1, (z), the chair's word of 2026-12-22): was "the constraint is still reached" by its link; no page opens that field any more
describe('(3) a town the door refuses: the refusal alone', () => {
  test('a canon town: the quill opens the person\'s page, the refusal stands, and nothing of the person is offered', async () => {
    const town = peopleTown();
    const person = town.npcs.find((p) => p.activeConstraint);
    const address = cardPartAddress('npc', person);
    const openPart = vi.fn();
    await draw(town, { kit: await makerKit({ held: [address], openPart }), props: { readOnly: true, saveId: 's1' }, row: { phase: 'canon' } });
    fireEvent.click(quills().find((q) => q.getAttribute('aria-label') === `Edit ${person.name}`));
    const page = await waitFor(() => { const p = document.querySelector('[data-town-page="person"]'); expect(p).not.toBeNull(); return p; }, { timeout: 30_000 });
    await waitFor(() => expect(page.querySelector('[role="status"]')?.textContent).toContain('is canon and cannot be changed here.'));
    expect(page.querySelector('[data-town-constraint]')).toBeNull();
    expect(page.querySelector('#tp-person-constraint')).toBeNull();
    expect(page.querySelector('[data-town-part]'), 'no part of the person is offered on a refused town').toBeNull();
    // (F) the bookmark lists only what works on its page: a refused page's actions hold Cancel alone (the twenty-third chair, 12:31 UTC)
    expect([...document.querySelectorAll('.lk-dr__actions button')].map((b) => b.textContent)).toEqual(['Cancel']);
    expect(openPart).not.toHaveBeenCalled();
  }, 60_000);
});
