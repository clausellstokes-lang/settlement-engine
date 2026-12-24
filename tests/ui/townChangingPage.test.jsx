/** @vitest-environment jsdom */
/**
 * ONE PAGE ADDS AND TAKES OUT (REMOVING 1; the owner's words of 2026-12-18 and of about 07:56 UTC on 2026-12-22): "Change institutions",
 * "Change trade goods", "Change crises" in the bookmark; the settlement's own names chosen in the one list; what is put in and taken out
 * named over "What changes"; one Save. A person's and a rumour's "Delete": townPagesDelete.test.jsx.
 */
import { readFileSync } from 'node:fs';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';

const watch = vi.hoisted(() => ({ store: null, writes: [] }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, persistSaveUpdate: async (id, patch) => { watch.writes.push([id, patch]); return true; } };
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
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import { addingActOf } from '../../src/components/townPages/AddMark.jsx';
import { tradeListsAsPrinted } from '../../src/domain/display/tradeListDisplay.js';
import { seatCandidatesOf } from '../../src/domain/dossier/seatHolder.js';
import { crisisNamePrinted } from '../../src/domain/display/crisisNamePrinted.js';

let town;
let atPeace;
beforeAll(async () => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Element.prototype.scrollIntoView = () => {};
  await loadGenerationLawPayloads();
  const forge = (selectedStresses, seed) => JSON.parse(JSON.stringify(generateSettlementPipeline({ ...birthConfig({ settType: 'town', selectedStresses, selectedStressesRandom: false }), _seatLawVersion: 3 }, null, { seed, customContent: {} })));
  // RE-AIMED 2026-12-23 (RUN 9, 81215189b0, R128: a crisis adds no power of its own): the siege changes nothing in that town's seat now, so the seed is the lowest
  // whose siege seats the War Council over the government that comes back (was 'rm-council-under_siege')
  town = forge(['under_siege'], 'rm-council-under_siege-2');
  atPeace = forge([], 'rm-at-peace');
}, 60_000);
afterEach(cleanup);

function open(kind, settlement = town) {
  watch.writes.length = 0;
  const onClose = vi.fn();
  watch.store.setState((d) => {
    d.savedSettlements = [{ id: 's1', name: settlement.name, timestamp: '2026-12-22T00:00:00.000Z', settlement }];
    d.activeSaveId = 's1';
    d.settlement = settlement;
    d.townEdit = null;
    d.updateSavedSettlement = (id, patch) => { watch.store.setState((x) => { Object.assign(x.savedSettlements.find((r) => r.id === id), patch); }); return { ok: true }; };
  });
  const view = render(<DossierRail name="x" settlement={settlement}><TownAddingPage kind={kind} saveId="s1" onClose={onClose} /></DossierRail>);
  const q = (sel) => view.container.querySelector(sel);
  const act = (words) => [...view.container.querySelectorAll('.lk-dr__actions .lk-act__press')].find((b) => b.textContent.trim() === words);
  const names = () => [...view.container.querySelectorAll('[data-town-choice]')];
  const press = (key) => fireEvent.click(names().find((b) => b.dataset.townChoice === key));
  const told = () => q('.tp-follows').textContent;
  return { ...view, q, act, names, press, told, onClose };
}
const saved = () => watch.store.getState().savedSettlements[0].settlement;
const chosen = (page) => waitFor(() => { expect(page.act('Save').disabled).toBe(false); expect(page.q('.tp-changes')).toBeTruthy(); }, { timeout: 30_000 });
const black = (page) => page.names().filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.townChoice);
const grey = (page) => page.names().filter((b) => b.hasAttribute('data-blot-had')).map((b) => b.dataset.townChoice);
const part = (page, at) => page.q(at)?.textContent ?? null;

describe('the bookmark\'s line', () => {
  test('one line a kind, "Change ...", with the adding line\'s hook, on its own page; "Add NPC" and "Add rumour" as they were; none at a phone\'s width', () => {
    const door = { saveId: 's1', open: vi.fn() };
    expect(['institutions', 'economics', 'crisis', 'npcs', 'rumors', 'power'].map((tab) => addingActOf(tab, door)?.words ?? null))
      .toEqual(['Change institutions', 'Change trade goods', 'Change crises', 'Add NPC', 'Add rumour', null]);
    addingActOf('institutions', door).onAction();
    expect(door.open).toHaveBeenCalledWith('institution');
    expect(addingActOf('crisis', door).townAdd).toBe('crisis');
    expect(readFileSync('src/components/townPages/addingActions.css', 'utf8')).toMatch(/max-width: 600px\)[^@]*:has\(\[data-town-add\]\) \{ display: none/);
    expect(readFileSync('src/components/OutputContainer.jsx', 'utf8')).toMatch(/adding=\{addingKind \|\| phone \? null :/);
  });
});

describe('a page that changes its kind', () => {
  test('institutions: the settlement\'s own stand chosen in the one list, whatever size is pressed; one put in and one taken out, named, and saved in one write', async () => {
    const page = open('institution');
    const own = town.institutions.map((i) => i.name).sort();
    expect(page.q('h2').textContent).toBe('Change institutions');
    // no line under the heading says how Undo works (the owner's words of about 00:06 UTC on 2026-12-23)
    // RE-AIMED (the owner's order of 2026-12-23): was nothing under the heading; the one line that says where Save stands is there now
    expect(page.q('h2').nextElementSibling.textContent).toBe('Press a name to add or remove it. When you\u2019re done, press Save in the bookmark.');
    expect(page.q('h2').nextElementSibling.nextElementSibling).toBeNull();
    expect(page.q('[data-town-red-key]').textContent).toBe(`A black ink blot marks what ${town.name} has, a grey one what it had. Names in red are not normally forged here.`);
    expect(black(page).sort()).toEqual(own);
    expect(page.names().length).toBeGreaterThan(own.length);
    expect(page.act('Save').disabled).toBe(true);
    expect(page.q('[data-town-nothing-chosen]')).toBeTruthy();
    fireEvent.click(page.getByText('Metropolis'));
    expect(black(page).sort()).toEqual(own);
    // dozens stand chosen: the list is no set whose chosen ones all turn grey
    expect(page.q('[data-blot-each] .tp-names')).toBeTruthy();
    expect(page.q('[data-blot-set] .tp-names')).toBeNull();
    const ruler = seatCandidatesOf(town)[0].id;
    const out = town.institutions.find((i) => town.npcs.some((p) => p.institution?.key === i.name) && !town.npcs.some((p) => p.institution?.key === i.name && p.id === ruler)).name;
    const person = town.npcs.find((p) => p.institution?.key === out).name;
    const put = page.names().find((b) => b.getAttribute('aria-pressed') === 'false' && !b.hasAttribute('data-town-red')).dataset.townChoice;
    page.press(out);
    await chosen(page);
    // RE-AIMED (the owner's words of about 05:03 UTC on 2026-12-24): was the column's part "Remove"; the grey blot now says what is taken out
    expect(grey(page)).toEqual([out]);
    expect(page.told()).toMatch(/^What changes/);
    expect(part(page, '[data-town-also="removed"]')).toContain(person);
    page.press(put);
    await waitFor(() => expect(watch.store.getState().townEdit.steps).toHaveLength(2), { timeout: 30_000 });
    await chosen(page);
    expect(grey(page)).toEqual([out]);
    expect(page.told()).toMatch(/^What changes/);
    expect(black(page)).toContain(put);
    expect(black(page)).not.toContain(out); // anchored: the same names are found to hold the one put in on the line above
    // a second press takes a press back
    page.press(out);
    await waitFor(() => expect(watch.store.getState().townEdit.steps).toHaveLength(1), { timeout: 30_000 });
    expect(black(page)).toContain(out);
    expect(grey(page)).toEqual([]);
    page.press(out);
    await waitFor(() => expect(watch.store.getState().townEdit.steps).toHaveLength(2), { timeout: 30_000 });
    await chosen(page);
    fireEvent.click(page.act('Save'));
    await waitFor(() => expect(page.onClose).toHaveBeenCalled());
    const names = saved().institutions.map((i) => i.name);
    expect([names.includes(put), names.includes(out)]).toEqual([true, false]);
    expect(watch.writes).toHaveLength(1);
  }, 90_000);

  test('a smaller form pressed after its larger one was taken out is no longer kept apart from it', async () => {
    const page = open('institution');
    fireEvent.click(page.getByText('All sizes'));
    const { institutionFit } = await import('../../src/domain/townEdit/institutionFit.js');
    const pair = page.names().filter((b) => b.getAttribute('aria-pressed') === 'false').map((b) => b.dataset.townChoice)
      .map((name) => [name, institutionFit(town, name).reasons.find((r) => r.code === 'absorbed-by')?.larger ?? []]).find(([, larger]) => larger.length === 1);
    expect(pair, 'the town holds a larger form of some name').toBeTruthy();
    page.press(pair[1][0]);
    await chosen(page);
    page.press(pair[0]);
    await waitFor(() => expect(watch.store.getState().townEdit.steps).toHaveLength(2), { timeout: 30_000 });
    expect(watch.store.getState().townEdit.steps[1].change).toEqual({ kind: 'add-institution', name: pair[0] });
  }, 90_000);

  test('crises: the one that stands is chosen in the one run; taken out, the government that comes back is told, and what stays; Cancel writes nothing', async () => {
    const page = open('crisis');
    expect(page.q('h2').textContent).toBe('Change crises');
    expect(black(page)).toEqual(['under_siege']);
    expect(page.q('.tp-class__head')).toBeNull();
    page.press('under_siege');
    await chosen(page);
    expect(grey(page)).toEqual(['under_siege']);
    expect(page.names().find((b) => b.dataset.townChoice === 'under_siege').getAttribute('aria-label')).toBe(`${crisisNamePrinted([town.stress].flat()[0].label)}, what it had`);
    expect(part(page, '[data-town-ruler-now="Government"]')).toBe(`GovernmentWar Council, now ${town.powerStructure.seat.name}`);
    expect(page.q('[data-town-ruler-now="Who rules"]')).toBeNull();
    expect(part(page, '[data-town-left]')).toContain(`The history of ${town.name} stays as it was.`);
    expect(page.told()).toMatch(/\S/);
    expect(page.told()).not.toContain('One more thing stays as it was.'); // anchored: the same column is found to tell something on the line above
    fireEvent.click(page.act('Cancel'));
    fireEvent.click(await page.findByText('Discard changes'));
    await waitFor(() => expect(page.onClose).toHaveBeenCalled());
    expect([watch.writes, [saved().stress].flat()[0].type]).toEqual([[], 'under_siege']);
  }, 60_000);

  test('trade goods: each side\'s own goods stand chosen; an export and an import taken out before one Save, each grey on its side', async () => {
    const page = open('trade', atPeace);
    const first = black(page)[0];
    const { exports } = tradeListsAsPrinted(atPeace, { audience: 'owner' });
    expect(black(page).sort()).toEqual(exports.map((e) => `export:${e}`).sort());
    page.press(first);
    await chosen(page);
    fireEvent.click(page.getByText('Imports'));
    const second = black(page)[0];
    expect(second).toMatch(/^import:/);
    page.press(second);
    await waitFor(() => expect(watch.store.getState().townEdit.steps).toHaveLength(2), { timeout: 30_000 });
    await chosen(page);
    expect(grey(page)).toEqual([second]);
    fireEvent.click(page.getByText('Exports'));
    expect(grey(page)).toEqual([first]);
    fireEvent.click(page.act('Save'));
    await waitFor(() => expect(page.onClose).toHaveBeenCalled());
    const eco = saved().economicState;
    expect([eco.primaryExports.includes(first.slice(7)), eco.primaryImports.includes(second.slice(7))]).toEqual([false, false]);
  }, 60_000);
});
