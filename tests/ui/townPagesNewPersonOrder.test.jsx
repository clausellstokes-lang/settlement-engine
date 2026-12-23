/** @vitest-environment jsdom */
/**
 * "ADD A PERSON" IN THE OWNER'S ORDER (TOWN SECOND 2, STEP 3; the owner's order of 03:18 UTC on 2026-12-20: "Add a person should
 * first start off with name, affiliation (as in institution with an unaffiliated option, no typing an entry), followed by
 * filtered to that institution role, then to personality traits. For everything other than affiliation they can optionally
 * type."; the twenty-fourth chair's R3 and R4 of 06:05 UTC). HELD: the sections stand Name, Affiliation, Role; the name's line
 * has the die in its row (an outline, no fill, spoken "Regenerate name"), and a press writes a name the town does not carry;
 * the affiliation is a pick alone, never an entry of one's own: a standing house is found by typing its name and chosen from what is found, an empty
 * line is "Unaffiliated" (the owner's words of 2026-12-22, about 14:20 and 19:49 UTC); a house brings its own role (its own face), and with no house
 * every role is found; no explaining line stands under the role; a role a person holds is offered as any other (the door takes a second holder: the domain case
 * below); after Add, Name, Affiliation and Role stand before the traits.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';

const watch = vi.hoisted(() => ({ store: null }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, persistSaveUpdate: async () => true };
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
import { faceOfInstitution } from '../../src/data/institutionalCatalog.js';
import { addDrawnPerson } from '../../src/domain/townEdit/addPerson.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { institutionDisplayNameShownIn } from '../../src/domain/display/institutionDisplayNameShown.js';
import { housesAndFabricOf } from '../../src/components/new/tabs/institutionsView.js';
import { chooseName, foundIn, lineOf, readyOf, typeName } from '../helpers/personSheet.js';

beforeAll(() => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Element.prototype.scrollIntoView = () => {};
});
afterEach(cleanup);

/** A forged town with one house in ruins (a ruined house is never offered). */
function forge() {
  const s = generateSettlementPipeline({ settType: 'town' }, null, { seed: 'people-page-1', customContent: {} });
  const ruined = s.institutions.find((i) => i && i.name && faceOfInstitution(i));
  ruined.status = 'ruined';
  return { s, ruined };
}
function seed(settlement) {
  const row = { id: 's1', name: settlement.name, timestamp: '2026-12-19T00:00:00.000Z', settlement };
  watch.store.setState((draft) => {
    draft.savedSettlements = [row]; draft.activeSaveId = 's1'; draft.settlement = settlement; draft.townEdit = null;
    draft.updateSavedSettlement = () => ({ ok: true });
  });
}
function draw(settlement) {
  seed(settlement);
  return render(
    <EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true }}>
      <DossierRail name="NPCs" settlement={settlement}><TownAddingPage kind="person" saveId="s1" onClose={vi.fn()} /></DossierRail>
    </EditKitContext.Provider>,
  );
}
const sectionsOf = (c) => [...c.querySelectorAll('[data-town-page] [id][data-lk-mark]')].map((s) => s.getAttribute('data-lk-mark'));
const ready = (c) => waitFor(() => expect(lineOf(c, 'role').disabled).toBe(false), { timeout: 60_000 });
const said = (presses) => presses.map((b) => b.textContent);
/** A house's name as its own page prints it. */
const nameOn = (s, inst) => { const { houses, fabric } = housesAndFabricOf(s, 'owner'); return [...houses, ...fabric].find((e) => e.inst?.name === inst.name)?.label || institutionDisplayNameShownIn(inst.name, s); };

describe('a new person in the owner\'s order', () => {
  test('Name, Affiliation, Role; the die in the name\'s row writes a name the town does not carry', async () => {
    const { s } = forge();
    const { container } = draw(s);
    await ready(container);
    expect(sectionsOf(container)).toEqual(['Name', 'Affiliation', 'Role']);
    const row = container.querySelector('[data-town-part="name"]');
    const die = row.querySelector('button[aria-label="Regenerate name"]');
    expect(die, 'the die stands in the name\'s row').not.toBeNull();
    expect(die.getAttribute('title')).toBe('Regenerate name');
    const svg = die.querySelector('svg[data-mark="die"]');
    expect(svg.getAttribute('fill')).toBe('none');
    expect(die.textContent).toBe('');
    const line = row.querySelector('textarea');
    expect(line.value).toBe('');
    fireEvent.click(die);
    const first = line.value;
    expect(first.length).toBeGreaterThan(0);
    expectAbsentWithAnchor(s.npcs.map((p) => p.name), first, s.npcs[0].name);
    fireEvent.click(die);
    expect(line.value).not.toBe(first);
    expect(container.textContent).not.toMatch(/Reroll/); // anchored: this container's parts are read as Name, Affiliation and Role above
  }, 120_000);

  // RE-AIMED (the owner's words of 2026-12-22: about 14:20 UTC, "to replace all the long list ... in every edit mode"; about 19:49, a name "must" be chosen from the list, never
  // "half typed"): was "Unaffiliated" first and every standing house to press under its group's word. A house is found by typing its name
  test('the affiliation is found by typing: every standing house, no ruined one; empty is "Unaffiliated"; a name left half typed asks for one of the list', async () => {
    const { s, ruined } = forge();
    const { container } = draw(s);
    await ready(container);
    const line = lineOf(container, 'affiliation');
    expect([line.value, line.placeholder]).toEqual(['', 'Unaffiliated']);
    expect(container.querySelector('[data-town-choice], [data-town-page] select'), 'no list of the houses, no drop-down list').toBeNull();
    expect(container.querySelector('#tp-person-affiliation .ek-hint').textContent).toBe('Type a letter to find an institution, or leave this empty.');
    const standing = s.institutions.filter((i) => i && i.name && i !== ruined && !['ruined', 'removed', 'destroyed', 'remnant'].includes(String(i.status || '').toLowerCase()));
    expect(standing.length).toBeGreaterThan(5);
    // all but its last letter typed finds a house by the name its own page prints; the whole of it is a choice
    const almost = (name) => said(typeName(container, 'affiliation', name.slice(0, -1)));
    const missed = standing.map((i) => nameOn(s, i)).filter((name) => !almost(name).includes(name));
    expect(missed, 'each standing house is found by its name').toEqual([]);
    expect(almost(nameOn(s, ruined))).not.toContain(nameOn(s, ruined)); // anchored: the same search finds every standing house by its name just above
    // half typed and left: the line under it, and "Add" waits; Escape takes the letters back
    typeName(container, 'affiliation', 'zz');
    fireEvent.blur(line);
    expect(container.querySelector('#tp-person-affiliation .tp-half').textContent).toBe('Choose a name from the list.');
    fireEvent.change(lineOf(container, 'role'), { target: { value: 'Miller' } });
    fireEvent.click([...container.querySelectorAll('[data-town-page] button')].find((b) => b.textContent === 'Add'));
    expect(watch.store.getState().townEdit.steps, 'nothing is added').toHaveLength(0);
    fireEvent.keyDown(line, { key: 'Escape' });
    expect([line.value, container.querySelector('.tp-half')]).toEqual(['', null]);
    // one chosen by a press
    const name = nameOn(s, standing[0]);
    fireEvent.click(typeName(container, 'affiliation', name.slice(0, -1)).find((b) => b.textContent === name));
    expect([line.value, foundIn(container)]).toEqual([name, []]);
  }, 120_000);

  // RE-AIMED (the same words): the roles are found by typing, five of them ready; a house brings its own role, which was the one role left to press
  test('a house brings its own role; with no house every role is found; the maker\'s own words hide none; no line explains it, a held role is offered as any other', async () => {
    const { s, ruined } = forge();
    const { container } = draw(s);
    await ready(container);
    const role = lineOf(container, 'role');
    expect(said(readyOf(container, 'role'))).toHaveLength(5);
    fireEvent.change(role, { target: { value: 'Mill' } });
    expect(said(foundIn(container))).toContain('Miller');
    expect(said(readyOf(container, 'role')), 'the maker\'s own words hide none of the five').toHaveLength(5);
    fireEvent.blur(role); // the maker goes on to another line
    const house = s.institutions.find((i) => i && i !== ruined && faceOfInstitution(i));
    chooseName(container, 'affiliation', nameOn(s, house));
    const face = faceOfInstitution(house).replace(/^the /, '').replace(/^./, (c) => c.toUpperCase());
    expect(role.value).toBe(face);
    expect(container.querySelector('.ek-ready button[aria-label="Show other suggestions"]'), 'the one role of the house').toBeNull();
    expect(container.textContent).not.toMatch(/takes its rank|Held by/); // anchored: this container's role line is found to hold the house's own role above
    chooseName(container, 'affiliation', '');
    expect([lineOf(container, 'affiliation').value, role.value]).toEqual(['', '']);
    expect(said(readyOf(container, 'role'))).toHaveLength(5);
  }, 120_000);

  test('after Add, Name, Affiliation and Role stand before the traits', async () => {
    const { s } = forge();
    const { container } = draw(s);
    await ready(container);
    fireEvent.change(container.querySelector('[data-town-part="name"] textarea'), { target: { value: 'Wenna Hartley' } });
    chooseName(container, 'role', 'Innkeeper');
    fireEvent.click([...container.querySelectorAll('[data-town-page] button')].find((b) => b.textContent === 'Add'));
    await waitFor(() => expect(sectionsOf(container)).toEqual(['Name', 'Affiliation', 'Role', 'Temperament', 'Wants', 'Secret', 'How they deal', 'Hook', 'Tie']), { timeout: 60_000 }); // the title is the role that stands two lines above
    expect(container.querySelector('#tp-person-affiliation').textContent).toContain('Unaffiliated');
  }, 120_000);
});

describe('R4 (b), measured: the door takes a second holder of a role in the same house', () => {
  test('two people added with one house\'s own face: both are added', () => {
    const { s, ruined } = forge();
    const house = s.institutions.find((i) => i && i !== ruined && faceOfInstitution(i));
    const change = { kind: 'add-person', role: faceOfInstitution(house), institution: house.name };
    const one = addDrawnPerson(s, change);
    expect(one.ok).toBe(true);
    const two = addDrawnPerson(one.settlement, change);
    expect(two.ok).toBe(true);
  }, 120_000);
});
