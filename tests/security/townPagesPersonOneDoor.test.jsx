/** @vitest-environment jsdom */
/**
 * A PERSON'S ONE PAGE WRITES THROUGH THE ONE DOOR (TOWN PAGES 4; the guarantee's first clause: "WHAT AN ADDING PAGE WRITES IS
 * ONE CHANGE TO THE MAKER'S OWN SAVE THROUGH THE ONE DOOR"; the twenty-third chair's rulings (B) and (C) of 10:56 UTC on
 * 2026-12-19: one page, several steps, one Save; a new person is the same page, the add its first step).
 *
 * A real forged town held as the maker's saved row in a real store (zustand with immer, as the app's); the door the real
 * `applyTownChange`, watched. HELD: each pick is its own step through the door and none is stepped back; "What changes" shows
 * the whole; Save writes the saved row exactly once, the door's last town letter for letter, holding every step; Cancel
 * throws every step away and writes nothing; the constraint's link to the kit's editing page stands only while no step waits;
 * the bookmark names the sections by name alone and holds Save then Cancel.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';

const watch = vi.hoisted(() => ({ calls: [], persisted: [], writes: [], store: null }));

vi.mock('../../src/domain/townEdit/door.js', async (importOriginal) => {
  const real = await importOriginal();
  return {
    ...real,
    applyTownChange: (save, change) => {
      const result = real.applyTownChange(save, change);
      watch.calls.push({ change, result });
      return result;
    },
  };
});
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, persistSaveUpdate: async (id, partial) => { watch.persisted.push({ id, partial }); return true; } };
});
vi.mock('../../src/store/index.js', async () => {
  const { create } = await import('zustand');
  const { immer } = await import('zustand/middleware/immer');
  const useStore = create(immer(() => ({})));
  watch.store = useStore;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { cardPartAddress } from '../../src/domain/editKit/partFields.js';
import { TYPED_NAME_MAX } from '../../src/domain/townEdit/addPerson.js';

beforeAll(() => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Element.prototype.scrollIntoView = () => {};
});
afterEach(cleanup);

function seedStore(settlement) {
  watch.calls.length = 0; watch.persisted.length = 0; watch.writes.length = 0;
  const row = { id: 's1', name: settlement.name, timestamp: '2026-12-19T00:00:00.000Z', settlement };
  watch.store.setState((draft) => {
    draft.savedSettlements = [row];
    draft.activeSaveId = 's1';
    draft.settlement = settlement;
    draft.townEdit = null;
    draft.updateSavedSettlement = (id, partial) => {
      watch.writes.push({ id, partial });
      watch.store.setState((d) => {
        const at = d.savedSettlements.findIndex((r) => String(r.id) === String(id));
        if (at >= 0) Object.assign(d.savedSettlements[at], partial);
      });
      return { ok: true };
    };
  });
}

const forge = () => generateSettlementPipeline({ settType: 'town' }, null, { seed: 'people-page-1', customContent: {} });

function drawPage(settlement, kind, kit) {
  const onClose = vi.fn();
  const view = render(
    <EditKitContext.Provider value={kit}>
      <DossierRail name="NPCs" settlement={settlement}><TownAddingPage kind={kind} saveId="s1" onClose={onClose} /></DossierRail>
    </EditKitContext.Provider>,
  );
  return { ...view, onClose };
}
const options = (container, part) => [...container.querySelectorAll(`[data-town-part="${part}"] .tp-option`)];
const rail = (container, words) => [...container.querySelectorAll('.lk-dr__actions button')].find((b) => b.textContent === words);
const waitOptions = (container, part) => waitFor(() => { const o = options(container, part); expect(o.length).toBeGreaterThan(0); return o; }, { timeout: 60_000 });
const sectionsOf = (container) => [...container.querySelectorAll('[data-town-page] [id][data-lk-mark]')].map((s) => s.getAttribute('data-lk-mark'));

describe('a person\'s one page: several steps through the door, one Save', () => {
  test('two picks are two steps; "What changes" shows both; Save writes once the door\'s last town; the link stands only before a step', async () => {
    const settlement = forge();
    const person = settlement.npcs.find((p) => p.activeConstraint && p.id != null);
    const address = cardPartAddress('npc', person);
    const openPart = vi.fn();
    seedStore(settlement);
    const kit = { ...INERT_KIT, owner: true, editing: true, hasPart: (a) => a === address, openPart };
    const { container, onClose } = drawPage(settlement, `person:${galleryMemberKey(person)}`, kit);

    const hooks = await waitOptions(container, 'hook');
    expect(container.querySelector('[data-town-part="name"] input').maxLength, 'the name field keeps the door\'s limit').toBe(TYPED_NAME_MAX);
    expect(sectionsOf(container)).toEqual(['Name', 'Temperament', 'Goal', 'Secret', 'Presentation', 'Hook', 'Tie', 'Standing', 'Title', 'Constraint']);
    expect([...container.querySelectorAll('.lk-dr__actions button')].map((b) => b.textContent)).toEqual(['Save', 'Cancel']);
    expect(container.querySelector('[data-town-constraint]'), 'the link stands while no step waits').not.toBeNull();
    const hook = hooks[0].textContent;
    fireEvent.click(hooks[0]);
    await waitFor(() => expect(container.querySelector('.tp-changes')).toBeTruthy(), { timeout: 60_000 });
    expect(container.querySelector('[data-town-constraint]'), 'the link is gone once a step waits').toBeNull();
    expect(sectionsOf(container)).not.toContain('Constraint');

    const flaws = await waitOptions(container, 'flaw');
    const flaw = flaws[0].textContent;
    fireEvent.click(flaws[0]);
    await waitFor(() => expect(watch.store.getState().townEdit?.steps?.length).toBe(2), { timeout: 60_000 });
    expect(watch.calls.map((c) => c.change)).toEqual([
      { kind: 'set-person-attribute', id: person.id, attribute: 'hook', value: hook },
      { kind: 'set-person-attribute', id: person.id, attribute: 'temperament', part: 'flaw', value: flaw },
    ]);
    // "WHAT CHANGES" NAMES THE PERSON AND THE PART, never a part's words (the twenty-third chair, 12:11 UTC, (4))
    const longs = await waitOptions(container, 'goal-long');
    const goal = longs[0].textContent;
    fireEvent.click(longs[0]);
    await waitFor(() => expect(watch.store.getState().townEdit?.steps?.length).toBe(3), { timeout: 60_000 });
    const changes = container.querySelector('.tp-changes');
    const items = [...changes.querySelectorAll('li')].map((li) => li.textContent);
    expect(items).toEqual(expect.arrayContaining([`${person.name}: Hook`, `${person.name}: Flaw`, `${person.name}: Goal, in life`]));
    expect(items).not.toContain('NPCs');
    for (const words of [hook, flaw, goal]) expect(changes.textContent).not.toContain(words);
    expect(watch.writes, 'nothing is written before Save').toHaveLength(0);

    fireEvent.click(rail(container, 'Save'));
    await waitFor(() => expect(onClose).toHaveBeenCalled(), { timeout: 30_000 });
    const answer = watch.calls[watch.calls.length - 1].result;
    expect(watch.writes).toHaveLength(1);
    expect(JSON.stringify(watch.writes[0].partial.settlement)).toBe(JSON.stringify(answer.town.settlement));
    expect(watch.persisted).toHaveLength(1);
    const saved = watch.writes[0].partial.settlement.npcs.find((p) => p.id === person.id);
    expect(saved.plotHooks[0]).toBe(hook);
    expect(saved.personality.flaw).toBe(flaw);
    expect(saved.goal.long).toBe(goal);
    expect(openPart).not.toHaveBeenCalled();
    expect(watch.store.getState().townEdit).toBeNull();
  }, 180_000);

  test('Cancel throws every step away and writes nothing', async () => {
    const settlement = forge();
    const person = settlement.npcs.find((p) => p.id != null);
    seedStore(settlement);
    const kit = { ...INERT_KIT, owner: true, editing: true };
    const { container, onClose } = drawPage(settlement, `person:${galleryMemberKey(person)}`, kit);
    const hooks = await waitOptions(container, 'hook');
    fireEvent.click(hooks[0]);
    await waitFor(() => expect(watch.store.getState().townEdit?.steps?.length).toBe(1), { timeout: 60_000 });
    fireEvent.click(rail(container, 'Cancel'));
    const discard = await waitFor(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent === 'Discard and go back'); expect(b).toBeTruthy(); return b; });
    fireEvent.click(discard);
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(watch.writes).toHaveLength(0);
    expect(watch.persisted).toHaveLength(0);
    expect(watch.store.getState().townEdit).toBeNull();
  }, 180_000);
});

describe('a new person is the same page', () => {
  test('Role and Institution first, the add the first step, an attribute after it, one Save', async () => {
    const settlement = forge();
    seedStore(settlement);
    const { container, onClose } = drawPage(settlement, 'person', { ...INERT_KIT, owner: true, editing: true });
    expect(sectionsOf(container)).toEqual(['Role', 'Institution', 'Name']);
    const role = container.querySelector('select[aria-label="Role"]');
    await waitFor(() => expect(role.disabled).toBe(false), { timeout: 60_000 });
    // (D) the name field keeps the limit the door refuses at (the twenty-third chair, 12:28 UTC)
    expect(container.querySelector('input[aria-label="Name"]').maxLength).toBe(TYPED_NAME_MAX);
    fireEvent.change(role, { target: { value: 'the innkeeper' } });
    fireEvent.change(container.querySelector('input[aria-label="Name"]'), { target: { value: 'Wenna Hartley' } });
    fireEvent.click([...container.querySelectorAll('[data-town-page] button')].find((b) => b.textContent === 'Add'));
    const hooks = await waitOptions(container, 'hook');
    expect(sectionsOf(container)).toEqual(['Role', 'Institution', 'Name', 'Temperament', 'Goal', 'Secret', 'Presentation', 'Hook', 'Tie', 'Standing', 'Title']);
    expect(watch.calls[0].change).toEqual({ kind: 'add-person', role: 'the innkeeper', institution: null, name: 'Wenna Hartley' });
    const hook = hooks[0].textContent;
    fireEvent.click(hooks[0]);
    await waitFor(() => expect(watch.store.getState().townEdit?.steps?.length).toBe(2), { timeout: 60_000 });
    expect(watch.calls[1].change).toMatchObject({ kind: 'set-person-attribute', attribute: 'hook', value: hook });
    const items = [...container.querySelectorAll('.tp-changes li')].map((li) => li.textContent);
    expect(items).toEqual(expect.arrayContaining(['Wenna Hartley, Innkeeper', 'Wenna Hartley: Hook']));
    expect(items).not.toContain('NPCs');
    expect(items).not.toContain('Wenna Hartley');
    expect(container.querySelector('.tp-changes').textContent).not.toContain(hook);
    fireEvent.click(rail(container, 'Save'));
    await waitFor(() => expect(onClose).toHaveBeenCalled(), { timeout: 30_000 });
    expect(watch.writes).toHaveLength(1);
    const added = watch.writes[0].partial.settlement.npcs.find((p) => p.name === 'Wenna Hartley');
    expect(added).toBeTruthy();
    expect(added.plotHooks[0]).toBe(hook);
    expect(JSON.stringify(watch.writes[0].partial.settlement)).toBe(JSON.stringify(watch.calls[1].result.town.settlement));
  }, 180_000);
});
