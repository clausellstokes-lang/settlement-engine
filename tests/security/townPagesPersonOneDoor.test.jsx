/** @vitest-environment jsdom */
/**
 * A PERSON'S ONE PAGE WRITES THROUGH THE ONE DOOR (TOWN PAGES 4; the guarantee's first clause: "WHAT AN ADDING PAGE WRITES IS
 * ONE CHANGE TO THE MAKER'S OWN SAVE THROUGH THE ONE DOOR"; the twenty-third chair's rulings (B) and (C) of 10:56 UTC on
 * 2026-12-19: one page, several steps, one Save; a new person is the same page, the add its first step).
 *
 * A real forged town held as the maker's saved row in a real store (zustand with immer, as the app's); the door the real
 * `applyTownChange`, watched. HELD: each pick is its own step through the door and none is stepped back; "What changes" shows
 * the whole; Save writes the saved row exactly once, the door's last town letter for letter, holding every step; Cancel
 * throws every step away and writes nothing; the constraint is a line of this page, before a step and after, and no link leaves it;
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
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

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
// RE-AIMED ((PT), the owner's word of about 17:39 UTC on 2026-12-19, the twenty-third chair's ruling): every part is one line on paper and its options are the house's own picks
const options = (container, part) => [...container.querySelectorAll(`[data-town-part="${part}"] [data-town-choice] button, [data-town-part="${part}"] button[data-town-choice]`)];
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
    expect(container.querySelector('[data-town-part="name"] textarea').maxLength, 'the name\'s line keeps the door\'s limit').toBe(TYPED_NAME_MAX); // RE-AIMED ((PT), the owner's word of about 17:39 UTC on 2026-12-19, the twenty-third chair's ruling): every part is one line on paper and its options are the house's own picks
    expect(sectionsOf(container)).toEqual(['Name', 'Temperament', 'Goal', 'Secret', 'How they deal', 'Hook', 'Tie', 'Standing', 'Title', 'Constraint', 'Delete']);
    expect([...container.querySelectorAll('.lk-dr__actions button')].map((b) => b.textContent)).toEqual(['Save', 'Cancel']);
    const inPlace = () => { expect(container.querySelector('[data-town-constraint]'), 'no link').toBeNull(); expect(container.querySelector('[data-town-part="constraint"] textarea'), 'the constraint is a line of this page').not.toBeNull(); };
    inPlace();
    const hook = hooks[0].textContent;
    fireEvent.click(hooks[0]);
    await waitFor(() => expect(container.querySelector('.tp-changes')).toBeTruthy(), { timeout: 60_000 });
    inPlace();
    expect(sectionsOf(container)).toContain('Constraint');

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
    expect(items).not.toContain('NPCs'); // anchored: the same list is found to hold the three parts on the line above
    for (const words of [hook, flaw, goal]) expect(changes.textContent).not.toContain(words); // anchored: the same list is found to hold the three parts above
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
    const discard = await waitFor(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent === 'Discard changes'); expect(b).toBeTruthy(); return b; });
    fireEvent.click(discard);
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(watch.writes).toHaveLength(0);
    expect(watch.persisted).toHaveLength(0);
    expect(watch.store.getState().townEdit).toBeNull();
  }, 180_000);
});

describe('a new person is the same page', () => {
  test('Name, Affiliation and Role first (the owner\'s order), the add the first step, an attribute after it, one Save', async () => {
    const settlement = forge();
    seedStore(settlement);
    const { container, onClose } = drawPage(settlement, 'person', { ...INERT_KIT, owner: true, editing: true });
    // RE-AIMED (TOWN SECOND 2, R3 of the twenty-fourth chair's word of 06:05 UTC on 2026-12-20; the owner's order of 03:18 UTC: the
    // name first, then the affiliation, then the role filtered to it, then the traits): was ['Role', 'Institution', 'Name'], and the
    // same three before the traits; the steps follow the new order (the name typed, then the role chosen). Every other assertion
    // stands letter for letter.
    expect(sectionsOf(container)).toEqual(['Name', 'Affiliation', 'Role']);
    // RE-AIMED ((PT), the owner's word of about 17:39 UTC on 2026-12-19, the twenty-third chair's ruling): every part is one line on paper and its options are the house's own picks: the role's line and its options, the name's line
    const role = container.querySelector('[data-town-part="role"] textarea');
    await waitFor(() => expect(role.disabled).toBe(false), { timeout: 60_000 });
    // (D) the name field keeps the limit the door refuses at (the twenty-third chair, 12:28 UTC)
    expect(container.querySelector('[data-town-part="name"] textarea').maxLength).toBe(TYPED_NAME_MAX);
    fireEvent.change(container.querySelector('[data-town-part="name"] textarea'), { target: { value: 'Wenna Hartley' } });
    fireEvent.click(container.querySelector('[data-town-choice="the innkeeper"]'));
    expect(role.value, 'the option chosen is written into the role\'s line').toBe('Innkeeper');
    fireEvent.click([...container.querySelectorAll('[data-town-page] button')].find((b) => b.textContent === 'Add'));
    const hooks = await waitOptions(container, 'hook');
    expect(sectionsOf(container)).toEqual(['Name', 'Affiliation', 'Role', 'Temperament', 'Goal', 'Secret', 'How they deal', 'Hook', 'Tie', 'Title']);
    expect(watch.calls[0].change).toEqual({ kind: 'add-person', role: 'the innkeeper', institution: null, name: 'Wenna Hartley' });
    const hook = hooks[0].textContent;
    fireEvent.click(hooks[0]);
    await waitFor(() => expect(watch.store.getState().townEdit?.steps?.length).toBe(2), { timeout: 60_000 });
    expect(watch.calls[1].change).toMatchObject({ kind: 'set-person-attribute', attribute: 'hook', value: hook });
    const items = [...container.querySelectorAll('.tp-changes li')].map((li) => li.textContent);
    expect(items).toEqual(expect.arrayContaining(['Wenna Hartley, Innkeeper', 'Wenna Hartley: Hook']));
    expect(items).not.toContain('NPCs'); // anchored: the same list is found to hold the person and the hook line above
    expect(items).not.toContain('Wenna Hartley'); // anchored: the same list is found to hold the person and the hook line above
    expect(container.querySelector('.tp-changes').textContent).not.toContain(hook); // anchored: the same list is found to hold the person and the hook line above
    fireEvent.click(rail(container, 'Save'));
    await waitFor(() => expect(onClose).toHaveBeenCalled(), { timeout: 30_000 });
    expect(watch.writes).toHaveLength(1);
    const added = watch.writes[0].partial.settlement.npcs.find((p) => p.name === 'Wenna Hartley');
    expect(added).toBeTruthy();
    expect(added.plotHooks[0]).toBe(hook);
    expect(JSON.stringify(watch.writes[0].partial.settlement)).toBe(JSON.stringify(watch.calls[1].result.town.settlement));
  }, 180_000);
});

describe('(PT) one line per part, on paper: a pool option is written into it, and its words can be changed there', () => {
  test('a person\'s page: the maker\'s words on a line go through the door as the maker\'s; an option\'s own words as the option; no second line, no "Set"', async () => {
    const settlement = forge();
    const person = settlement.npcs.find((p) => p.id != null && p.plotHooks?.length);
    seedStore(settlement);
    const { container } = drawPage(settlement, `person:${galleryMemberKey(person)}`, { ...INERT_KIT, owner: true, editing: true });
    const hooks = await waitOptions(container, 'hook');
    const lineOf = (part) => container.querySelector(`[data-town-part="${part}"] textarea`);
    // ONE LINE per part but the tie, named by its heading; no box drawn as a field, no second line, no "Set", no "in your own words"
    for (const part of ['name', 'temperament', 'flaw', 'presentation', 'hook']) expect(container.querySelectorAll(`[data-town-part="${part}"] textarea, [data-town-part="${part}"] input`), part).toHaveLength(1);
    expect(container.querySelectorAll('[data-town-part="tie"] textarea')).toHaveLength(0);
    expect(container.querySelector('[data-town-page]').textContent).toContain(person.name);
    expect(container.querySelector('[data-town-page]').textContent).not.toMatch(/in your own words|\bSet\b/); // anchored: the same page is found to name the person on the line above
    expect(lineOf('hook').getAttribute('aria-labelledby')).toBe('tp-person-hook-head');
    expect(lineOf('hook').className).toBe('tp-line-edit');
    // what stands is on the line, and its option wears the chosen blot
    expect(lineOf('hook').value).toBe(person.plotHooks[0]);
    // a pool option chosen is written into the line, and wears the blot
    const pickWords = hooks.find((b) => b.textContent !== person.plotHooks[0]).textContent;
    fireEvent.click(hooks.find((b) => b.textContent === pickWords));
    await waitFor(() => expect(lineOf('hook').value).toBe(pickWords), { timeout: 60_000 });
    expect(options(container, 'hook').filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent)).toEqual([pickWords]);
    expect(watch.calls.at(-1).change).toEqual({ kind: 'set-person-attribute', id: person.id, attribute: 'hook', value: pickWords });
    // its words changed on the same line: no option is marked; Enter writes the maker's words through the door
    fireEvent.change(lineOf('hook'), { target: { value: `${pickWords} And the toll keeper knows.` } });
    expect(options(container, 'hook').filter((b) => b.getAttribute('aria-pressed') === 'true')).toHaveLength(0);
    fireEvent.keyDown(lineOf('hook'), { key: 'Enter' });
    await waitFor(() => expect(watch.store.getState().townEdit?.steps?.length).toBe(2), { timeout: 60_000 });
    expect(watch.calls.at(-1).change).toEqual({ kind: 'set-person-attribute', id: person.id, attribute: 'hook', typed: `${pickWords} And the toll keeper knows.` });
    expect(lineOf('hook').value).toBe(`${pickWords} And the toll keeper knows.`);
    expect([...container.querySelectorAll('.tp-changes li')].map((li) => li.textContent)).toContain(`${person.name}: Hook`);
    expect(container.querySelector('.tp-changes').textContent).not.toContain('toll keeper'); // anchored: the same list is found to hold the hook line on the line above
    // words past the bound are held at the line (its limit the larger of the bound and the longest option)
    expect(lineOf('flaw').maxLength).toBe(30);
    // the guard's refusal is printed in its words
    fireEvent.change(lineOf('flaw'), { target: { value: 'un\u200Bseen' } });
    fireEvent.keyDown(lineOf('flaw'), { key: 'Enter' });
    await waitFor(() => expect(container.querySelector('[data-town-refusal="bad_words"]')).not.toBeNull(), { timeout: 60_000 });
    expect(container.querySelector('[data-town-refusal="bad_words"]').textContent).toBe('These words contain an invisible character. Type them again.');
    expect(watch.writes, 'nothing is written before Save').toHaveLength(0);
  }, 180_000);

  test('a new person: a role in the maker\'s words goes as typed; the person starts blank; under a typed role the hook, presentation and secret offer nothing', async () => {
    const settlement = forge();
    seedStore(settlement);
    const { container } = drawPage(settlement, 'person', { ...INERT_KIT, owner: true, editing: true });
    const role = container.querySelector('[data-town-part="role"] textarea');
    await waitFor(() => expect(role.disabled).toBe(false), { timeout: 60_000 });
    fireEvent.change(role, { target: { value: 'Keeper of the eel weir' } });
    fireEvent.change(container.querySelector('[data-town-part="name"] textarea'), { target: { value: 'Wenna Hartley' } });
    fireEvent.click([...container.querySelectorAll('[data-town-page] button')].find((b) => b.textContent === 'Add'));
    await waitFor(() => expect(container.querySelector('[data-town-part="temperament"] textarea')).not.toBeNull(), { timeout: 60_000 });
    expect(watch.calls[0].change).toEqual({ kind: 'add-person', role: 'Keeper of the eel weir', roleTyped: true, institution: null, name: 'Wenna Hartley' });
    await waitFor(() => expect(options(container, 'flaw').length).toBeGreaterThan(0), { timeout: 60_000 });
    for (const part of ['temperament', 'flaw', 'goal-short', 'goal-long', 'secret', 'presentation', 'hook']) expect(container.querySelector(`[data-town-part="${part}"] textarea`).value, part).toBe('');
    for (const part of ['hook', 'presentation', 'secret']) expect(options(container, part), part).toHaveLength(0);
    expect([...container.querySelectorAll('.tp-changes li')].map((li) => li.textContent)).toContain('Wenna Hartley, Keeper of the eel weir');
  }, 180_000);
});

describe('the secret\'s line (THE CHAIR\'s yes of 17:47 UTC on 2026-12-19, SECURITY CLASS)', () => {
  test('on the maker\'s own editing page the line shows the person\'s present secret; words typed there replace the whole secret', async () => {
    const settlement = forge();
    const person = settlement.npcs.find((p) => p.id != null && p.secret?.what);
    seedStore(settlement);
    const { container } = drawPage(settlement, `person:${galleryMemberKey(person)}`, { ...INERT_KIT, owner: true, editing: true });
    await waitOptions(container, 'hook');
    const line = () => container.querySelector('[data-town-part="secret"] textarea');
    expect(line().value).toBe(person.secret.what);
    fireEvent.change(line(), { target: { value: 'Sold the weir twice over' } });
    fireEvent.keyDown(line(), { key: 'Enter' });
    await waitFor(() => expect(watch.store.getState().townEdit?.steps?.length).toBe(1), { timeout: 60_000 });
    expect(watch.calls.at(-1).change).toEqual({ kind: 'set-person-attribute', id: person.id, attribute: 'secret', typed: 'Sold the weir twice over' });
    expect(watch.calls.at(-1).result.town.settlement.npcs.find((p) => p.id === person.id).secret).toEqual({ what: 'Sold the weir twice over' });
    expectAbsentWithAnchor(container.querySelector('.tp-changes').textContent, 'weir', `${person.name}: Secret`, '"What changes" names the part, never its words');
  }, 180_000);
});
