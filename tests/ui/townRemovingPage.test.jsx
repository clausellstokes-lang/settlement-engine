/** @vitest-environment jsdom */
/**
 * THE REMOVING PAGE (REMOVING 1; the owner's words of 2026-12-18 and 2026-12-22): the bookmark's line under each adding line, only where
 * the settlement holds one and never at a phone's width; the page lists the settlement's own names, none in red; one removal of each kind
 * chosen, told in "What changes" (what else leaves, who rules now, what stays as it was) and saved; Cancel writes nothing.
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
import { addingActOf, removingActOf } from '../../src/components/townPages/AddMark.jsx';
import { seatCandidatesOf } from '../../src/domain/dossier/seatHolder.js';
import { crisisNamePrinted } from '../../src/domain/display/crisisNamePrinted.js';

let town;
let atPeace;
beforeAll(async () => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Element.prototype.scrollIntoView = () => {};
  await loadGenerationLawPayloads();
  const forge = (selectedStresses, seed) => JSON.parse(JSON.stringify(generateSettlementPipeline({ ...birthConfig({ settType: 'town', selectedStresses, selectedStressesRandom: false }), _seatLawVersion: 3 }, null, { seed, customContent: {} })));
  town = forge(['under_siege'], 'rm-council-under_siege');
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

describe('the bookmark\'s line', () => {
  const door = { saveId: 's1', open: vi.fn() };
  test('stands on the four pages, carries the adding line\'s hook, and opens the removing page; nothing where nothing is held', () => {
    expect(['institutions', 'npcs', 'crisis', 'economics', 'power', 'rumors'].map((tab) => removingActOf(tab, door, town)?.words ?? null))
      .toEqual(['Remove institution', 'Remove NPC', 'Remove crisis', 'Remove trade good', null, null]);
    const act = removingActOf('npcs', door, town);
    act.onAction();
    expect(door.open).toHaveBeenCalledWith('remove:person');
    expect(removingActOf('crisis', door, { ...town, stress: null })).toBeNull();
    expect(removingActOf('npcs', null, town)).toBeNull();
    const { container } = render(<DossierRail name="x" settlement={town} visit={{ acts: [] }} adding={[addingActOf('npcs', door), act]}><p>the tab</p></DossierRail>);
    expect([...container.querySelectorAll('.lk-dr__actions .lk-dr__verbs > li')].map((li) => li.textContent.trim())).toEqual(['Add NPC', 'Remove NPC']);
  });
  test('at a phone\'s width no line is drawn: each carries the hook the sheet hides, and the dossier hands none', () => {
    expect(removingActOf('crisis', door, town).townRemove).toBe('crisis');
    expect(readFileSync('src/components/townPages/addingActions.css', 'utf8')).toMatch(/max-width: 600px\)[^@]*:has\(\[data-town-remove\]\) \{ display: none/);
    expect(readFileSync('src/components/OutputContainer.jsx', 'utf8')).toMatch(/adding=\{addingKind \|\| phone \|\| !crisisMarkShown \? null : \[addingActOf/);
  });
});

describe('the page', () => {
  test('an institution: the town\'s own names in the groups, none in red, no sizes; chosen, told, let stay, chosen and saved', async () => {
    const page = open('remove:institution');
    expect(page.q('h2').textContent).toBe('Remove an institution');
    expect(page.q('[data-town-stays]').textContent).toMatch(/^What you remove does not come back as it was\./);
    expect(page.names().map((b) => b.dataset.townChoice).sort()).toEqual(town.institutions.map((i) => i.name).sort());
    expect(page.q('[data-town-red]') || page.q('[data-town-red-key]') || page.q('.tp-sizes')).toBeNull();
    const heads = [...page.container.querySelectorAll('.tp-class__head')].map((h) => h.textContent);
    expect(heads).toEqual([...heads].sort((a, b) => a.localeCompare(b)));
    const house = town.institutions.find((i) => town.npcs.some((p) => p.institution?.key === i.name) && !town.npcs.some((p) => p.institution?.key === i.name && p.id === seatCandidatesOf(town)[0].id)).name;
    const person = town.npcs.find((p) => p.institution?.key === house).name;
    page.press(house);
    await chosen(page);
    const removed = [...page.container.querySelectorAll('.tp-changes__part')].find((d) => d.textContent.startsWith('Also removed')).textContent;
    expect(removed).toContain(person);
    expect(removed).not.toContain(house);
    page.press(house);
    await waitFor(() => expect(page.act('Save').disabled).toBe(true));
    page.press(house);
    await chosen(page);
    fireEvent.click(page.act('Save'));
    await waitFor(() => expect(page.onClose).toHaveBeenCalled());
    expect(saved().institutions.some((i) => i.name === house)).toBe(false);
    expect(watch.writes).toHaveLength(1);
  }, 60_000);

  test('a person, the ruler: the groups of the NPCs tab and a search; "Ruler" names the next; Cancel writes nothing', async () => {
    const page = open('remove:person');
    expect(page.q('h2').textContent).toBe('Remove an NPC');
    expect(page.names()).toHaveLength(town.npcs.length);
    expect(page.q('.tp-find__input').placeholder).toMatch(/^Search this list: \S/);
    const old = seatCandidatesOf(town)[0];
    fireEvent.change(page.q('.tp-find__input'), { target: { value: old.name } });
    expect(page.names()[0].dataset.townChoice).toBe(String(old.id));
    page.press(String(old.id));
    await chosen(page);
    const line = page.q('[data-town-ruler-now="Ruler"]').textContent;
    expect(line).toContain(old.name);
    expect(line).toMatch(/, now \S/);
    fireEvent.click(page.act('Cancel'));
    await waitFor(() => expect(page.getByText('Leave this edit?')).toBeTruthy());
    fireEvent.click(page.getByText('Discard edit'));
    await waitFor(() => expect(page.onClose).toHaveBeenCalled());
    expect([watch.writes, saved().npcs.length]).toEqual([[], town.npcs.length]);
  }, 60_000);

  test('a crisis: one run; the government that comes back is told, and what stays; saved', async () => {
    const page = open('remove:crisis');
    const label = crisisNamePrinted([town.stress].flat()[0].label);
    expect(page.names().map((b) => b.textContent.trim())).toContain(label);
    expect(page.q('.tp-class__head')).toBeNull();
    page.press('under_siege');
    await chosen(page);
    expect(page.q('[data-town-ruler-now="Government"]').textContent).toBe(`GovernmentWar Council, now ${town.powerStructure.seat.name}`);
    expect(page.q('[data-town-ruler-now="Who rules"]')).toBeNull();
    expect(page.q('[data-town-left]').textContent).toContain(`The history of ${town.name} stays as it was.`);
    expect(page.told()).not.toContain('One more thing stays as it was.');
    fireEvent.click(page.act('Save'));
    await waitFor(() => expect(page.onClose).toHaveBeenCalled());
    expect([saved().stress].flat().some((e) => e?.type === 'under_siege')).toBe(false);
  }, 60_000);

  test('a trade good: its two sides; an export and an import before one Save', async () => {
    // under a siege that stops every export the page opens on the side that holds something
    expect(town.economicState.primaryExports).toEqual([]);
    expect(open('remove:trade').names()[0].dataset.townChoice).toMatch(/^import:/);
    cleanup();
    const page = open('remove:trade', atPeace);
    const first = page.names()[0].dataset.townChoice;
    expect(first).toMatch(/^export:/);
    page.press(first);
    await chosen(page);
    fireEvent.click(page.getByText('Imports'));
    const second = page.names()[0].dataset.townChoice;
    expect(second).toMatch(/^import:/);
    page.press(second);
    await waitFor(() => expect(watch.store.getState().townEdit.steps).toHaveLength(2), { timeout: 30_000 });
    await chosen(page);
    fireEvent.click(page.act('Save'));
    await waitFor(() => expect(page.onClose).toHaveBeenCalled());
    const eco = saved().economicState;
    expect([eco.primaryExports.includes(first.slice(7)), eco.primaryImports.includes(second.slice(7))]).toEqual([false, false]);
  }, 60_000);
});
