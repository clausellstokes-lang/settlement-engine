/** @vitest-environment jsdom */
/**
 * "ADD A PERSON" IN THE OWNER'S ORDER (TOWN SECOND 2, STEP 3; the owner's order of 03:18 UTC on 2026-12-20: "Add a person should
 * first start off with name, affiliation (as in institution with an unaffiliated option, no typing an entry), followed by
 * filtered to that institution role, then to personality traits. For everything other than affiliation they can optionally
 * type."; the twenty-fourth chair's R3 and R4 of 06:05 UTC). HELD: the sections stand Name, Affiliation, Role; the name's line
 * has the die in its row (an outline, no fill, spoken "Regenerate name"), and a press writes a name the town does not carry;
 * the affiliation is a pick alone, "Unaffiliated" first, then the standing houses grouped by their printed category; the role is
 * filtered to the house picked (its own face) and every role unaffiliated, and a change of house clears it; no explaining line
 * stands under the role; a role a person holds is offered as any other (the door takes a second holder: the domain case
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
import { compareNames } from '../../src/design/organic/lookOrder.js';
import { faceOfInstitution } from '../../src/data/institutionalCatalog.js';
import { addDrawnPerson } from '../../src/domain/townEdit/addPerson.js';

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
const roleChoices = (c) => [...c.querySelectorAll('[data-town-part="role"] [data-town-choice]')].map((li) => li.getAttribute('data-town-choice'));
const ready = (c) => waitFor(() => expect(c.querySelector('[data-town-part="role"] textarea').disabled).toBe(false), { timeout: 60_000 });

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
    expect(s.npcs.map((p) => p.name)).not.toContain(first);
    fireEvent.click(die);
    expect(line.value).not.toBe(first);
    expect(container.textContent).not.toMatch(/Reroll/);
  }, 120_000);

  test('the affiliation is a pick alone: "Unaffiliated" first, then the standing houses grouped by category; no ruined house', async () => {
    const { s, ruined } = forge();
    const { container } = draw(s);
    await ready(container);
    const part = container.querySelector('#tp-person-affiliation');
    expect(part.querySelector('textarea, input'), 'never typed').toBeNull();
    const select = part.querySelector('select');
    expect(select.options[0].value).toBe('');
    expect(select.options[0].textContent).toBe('Unaffiliated');
    const groups = [...select.querySelectorAll('optgroup')];
    expect(groups.length).toBeGreaterThan(1);
    for (const g of groups) expect(g.getAttribute('label')).toMatch(/^[A-Z]/);
    // each group once, though the fabric of the place holds it too; the groups and the houses A to Z as printed (LISTS 1, row 14)
    const heads = groups.map((g) => g.getAttribute('label'));
    expect(heads).toEqual([...new Set(heads)].sort(compareNames));
    expect(heads).not.toContain('Defense'); // anchored: the heads are read whole just above
    for (const g of groups) { const words = [...g.querySelectorAll('option')].map((o) => o.textContent); expect(words).toEqual([...words].sort(compareNames)); }
    const offered = [...select.querySelectorAll('optgroup option')].map((o) => o.value);
    expect(offered).not.toContain(ruined.name);
    const standing = s.institutions.filter((i) => i && i.name && i !== ruined && !['ruined', 'removed', 'destroyed', 'remnant'].includes(String(i.status || '').toLowerCase()));
    expect(new Set(offered)).toEqual(new Set(standing.map((i) => i.name)));
  }, 120_000);

  test('the role is filtered to the house picked; a change of house clears it; no line explains it; a held role is offered as any other', async () => {
    const { s, ruined } = forge();
    const { container } = draw(s);
    await ready(container);
    const all = roleChoices(container);
    expect(all.length).toBeGreaterThan(5);
    const said = [...container.querySelectorAll('[data-town-part="role"] [data-town-choice]')].map((li) => li.textContent);
    expect(said, 'the roles A to Z as printed (row 15)').toEqual([...said].sort(compareNames));
    const house = s.institutions.find((i) => i && i !== ruined && faceOfInstitution(i));
    const select = container.querySelector('#tp-person-affiliation select');
    const role = container.querySelector('[data-town-part="role"] textarea');
    fireEvent.change(role, { target: { value: 'Mill' } });
    fireEvent.change(select, { target: { value: house.name } });
    expect(role.value, 'a change of house clears the role').toBe('');
    expect(roleChoices(container)).toEqual([faceOfInstitution(house)]);
    expect(container.textContent).not.toMatch(/takes its rank/);
    for (const b of container.querySelectorAll('[data-town-part="role"] [data-town-choice] button')) expect(b.disabled).toBe(false);
    expect(container.textContent).not.toMatch(/Held by/);
    fireEvent.change(select, { target: { value: '' } });
    expect(roleChoices(container)).toEqual(all);
  }, 120_000);

  test('after Add, Name, Affiliation and Role stand before the traits', async () => {
    const { s } = forge();
    const { container } = draw(s);
    await ready(container);
    fireEvent.change(container.querySelector('[data-town-part="name"] textarea'), { target: { value: 'Wenna Hartley' } });
    fireEvent.click(container.querySelector('[data-town-choice="the innkeeper"] button'));
    fireEvent.click([...container.querySelectorAll('[data-town-page] button')].find((b) => b.textContent === 'Add'));
    await waitFor(() => expect(sectionsOf(container)).toEqual(['Name', 'Affiliation', 'Role', 'Temperament', 'Goal', 'Secret', 'Presentation', 'Hook', 'Tie', 'Standing', 'Title']), { timeout: 60_000 });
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
