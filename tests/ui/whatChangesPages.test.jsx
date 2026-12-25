/** @vitest-environment jsdom */
/**
 * "WHAT CHANGES" ON EVERY PAGE THAT ADDS OR EDITS SOMETHING (WHAT CHANGES; the owner's words of 2026-12-25: "every add or edit page should have that what
 * changes column, don't you think, or their own version of it in the right column"), drawn on the real door and the store's own town editor.
 *
 * HELD: before a choice "Nothing changes yet."; a new NPC is told before "Add" is pressed, once the lines have rested, and "Add" takes the very answer that was
 * told; while letters follow one another the door is asked nothing; a refusal is told in place; a rumour tells its lines, where it is heard and whom
 * it names; over "What changes" stands what the mouse is on, and nothing once it has left; on a finger's tap what was tapped.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';

const watch = vi.hoisted(() => ({ store: /** @type {any} */ (null), asked: /** @type {any[]} */ ([]) }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()), persistSaveUpdate: async () => true }));
vi.mock('../../src/store/index.js', async () => {
  const { create } = await import('zustand');
  const { immer } = await import('zustand/middleware/immer');
  watch.store = create(immer(() => ({})));
  return { useStore: watch.store };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/domain/townEdit/door.js', async (importOriginal) => {
  const real = /** @type {any} */ (await importOriginal());
  return { ...real, applyTownChange: (/** @type {any} */ town, /** @type {any} */ change) => { watch.asked.push(change); return real.applyTownChange(town, change); } };
});

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import { pagesThatFollow } from '../../src/components/townPages/partTold.js';
import { followsTold } from '../../src/components/townPages/followsTold.js';
import { personLine, personSaid } from '../../src/components/townPages/nameTold.js';
import { faceOfInstitution, FACE_SEAT } from '../../src/data/institutionalCatalog.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { rumourNamesOf, townRumorWordsOf } from '../../src/domain/rumors/rumorWords.js';
import { chooseName, foundIn, lineOf, typeName } from '../helpers/personSheet.js';

/** @type {any} */ let town;
beforeAll(async () => {
  window.matchMedia = /** @type {any} */ (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  Element.prototype.scrollIntoView = () => {};
  await loadGenerationLawPayloads();
  town = JSON.parse(JSON.stringify(generateSettlementPipeline({ ...birthConfig({ settType: 'town', culture: 'germanic' }) }, null, { seed: 'rr-germanic-town-5', customContent: {} })));
}, 60_000);
beforeEach(() => { watch.asked.length = 0; });
afterEach(() => { vi.useRealTimers(); cleanup(); });

/** @param {string} kind */
function open(kind) {
  watch.store.setState((/** @type {any} */ d) => {
    d.savedSettlements = [{ id: 's1', name: town.name, timestamp: '2026-12-25T00:00:00.000Z', settlement: town }];
    d.activeSaveId = 's1'; d.settlement = town; d.townEdit = null; d.updateSavedSettlement = () => ({ ok: true });
  });
  const { container: c } = render(<DossierRail name="x" settlement={town}><TownAddingPage kind={kind} saveId="s1" onClose={() => {}} /></DossierRail>);
  const column = () => /** @type {HTMLElement} */ (c.querySelector('.tp-pick'));
  return { c, column, q: (/** @type {string} */ at) => /** @type {HTMLElement} */ (c.querySelector(at)), steps: () => watch.store.getState().townEdit?.steps ?? [],
    lines: (/** @type {string} */ at) => [...column().querySelectorAll(`${at} .tp-changes__run`)].map((p) => p.textContent) };
}
const BEFORE = 'What changesNothing changes yet.';
const quiet = async (/** @type {any} */ page) => waitFor(() => expect(page.column()?.textContent).toBe(BEFORE), { timeout: 30_000 });

describe('a new NPC', () => {
  test('is told before "Add" is pressed, once the lines have rested; "Add" takes the answer that was told and works nothing twice', async () => {
    const page = open('person');
    await quiet(page);
    await waitFor(() => expect(lineOf(page.c, 'role').disabled).toBe(false), { timeout: 30_000 });
    chooseName(page.c, 'affiliation', String(town.institutions.find((/** @type {any} */ i) => { const face = faceOfInstitution(i); return face && face !== FACE_SEAT && /^[A-Za-z ]+$/.test(i.name); }).name));
    fireEvent.change(lineOf(page.c, 'name'), { target: { value: 'Wenna Hartley' } });
    expect(lineOf(page.c, 'role').value).not.toBe('');
    expect(watch.asked, 'nothing is asked while the lines are being filled').toEqual([]);
    await waitFor(() => expect(page.lines('[data-town-cards="added"]')[0]).toMatch(/^Wenna Hartley, /), { timeout: 30_000 });
    expect(watch.asked).toHaveLength(1);
    expect(page.steps(), 'nothing is taken yet').toHaveLength(0);
    expect(page.lines('[data-town-follows="institutions"]')).toHaveLength(1);
    expect(page.lines('[data-town-follows="places"]').some((l) => String(l).startsWith('Wenna Hartley: '))).toBe(true);
    const told = page.column().textContent;
    fireEvent.click(/** @type {HTMLElement} */ ([...page.c.querySelectorAll('[data-town-page] button')].find((b) => b.textContent === 'Add')));
    await waitFor(() => expect(page.steps()).toHaveLength(1), { timeout: 30_000 });
    expect(watch.asked, 'the very answer that was told').toHaveLength(1);
    await waitFor(() => expect(page.column().textContent).toBe(told));
    const after = page.steps()[0].town.settlement;
    expect(followsTold(town, after).parts.flatMap((p) => p.lines).every((l) => told?.includes(l))).toBe(true);
  }, 90_000);

  test('letters that follow one another ask the door nothing; a name that is taken is told in place, and once', async () => {
    const page = open('person');
    await waitFor(() => expect(lineOf(page.c, 'role').disabled).toBe(false), { timeout: 30_000 });
    vi.useFakeTimers();
    fireEvent.change(lineOf(page.c, 'role'), { target: { value: 'Keeper of the weir' } });
    const name = String(town.npcs[0].name);
    for (let n = 1; n <= name.length; n += 1) {
      fireEvent.change(lineOf(page.c, 'name'), { target: { value: name.slice(0, n) } });
      act(() => { vi.advanceTimersByTime(300); });
    }
    expect(watch.asked).toEqual([]);
    expect(page.column().textContent).toBe(BEFORE);
    act(() => { vi.advanceTimersByTime(700); });
    vi.useRealTimers();
    await waitFor(() => expect(page.q('[data-town-refusal="name_taken"]')).not.toBeNull(), { timeout: 30_000 });
    expect([watch.asked.length, page.q('[data-town-working]'), page.q('[data-town-nothing-chosen]')]).toEqual([1, null, null]);
  }, 90_000);
});

describe('what the mouse is on', () => {
  test('stands over "What changes" while it is there and goes when it has left; a finger\'s tap leaves what was tapped', async () => {
    const who = town.npcs.find((/** @type {any} */ p) => town.npcs.filter((/** @type {any} */ x) => x.name === p.name).length === 1);
    const page = open(`person:${galleryMemberKey(town.npcs.find((/** @type {any} */ p) => p !== who))}`);
    await waitFor(() => expect(lineOf(page.c, 'tie')).not.toBeNull(), { timeout: 30_000 });
    typeName(page.c, 'tie', String(who.name).slice(0, 4));
    const found = foundIn(page.c).find((b) => b.textContent === who.name) ?? foundIn(page.c)[0];
    const name = String(found.textContent);
    vi.useFakeTimers();
    fireEvent.pointerEnter(found, { pointerType: 'mouse' });
    const told = page.q('.tp-told');
    expect(told.querySelector('h3')?.textContent).toBe(name);
    expect(told.textContent).toBe(`${name}${personLine(personSaid(town.npcs.find((/** @type {any} */ p) => p.name === name), town))}`);
    expect([...page.column().children].map((x) => x.className)).toEqual(['ek-found', 'tp-told', 'tp-follows']);
    fireEvent.pointerLeave(found, { pointerType: 'mouse' });
    act(() => { vi.advanceTimersByTime(250); });
    expect(page.q('.tp-told').childElementCount).toBe(0);
    vi.useRealTimers();
    // a tap takes the name, and what it told stands until the next tap
    fireEvent.pointerDown(found, { pointerType: 'touch', pointerId: 1 });
    fireEvent.pointerUp(found, { pointerType: 'touch', pointerId: 1 });
    fireEvent.click(found);
    await waitFor(() => expect(page.lines('[data-town-follows="ties-new"]').some((l) => String(l).includes(name))).toBe(true), { timeout: 30_000 });
    expect(page.q('.tp-told h3').textContent).toBe(name);
  }, 90_000);
});

describe('a rumour', () => {
  test('a suggestion taken on "Add rumour": added, where it is heard, whom it names; nothing else changes', async () => {
    const page = open('rumours:add');
    await quiet(page);
    fireEvent.click(/** @type {HTMLElement} */ (page.q('#tp-rumour-ready .ek-ready__item button')));
    await waitFor(() => expect(page.lines('[data-town-now="Added"]')).toEqual(['Rumour']), { timeout: 30_000 });
    expect(page.lines('[data-town-now="Heard at"]')).toEqual(['Nowhere in particular']);
    expect(page.q('[data-town-nothing-else]').textContent).toBe('Nothing else changes.');
    expect(page.steps()).toHaveLength(0);
  }, 90_000);

  test('one the settlement tells: its words, where it is heard, and "Delete"; "No" and the words put back tell nothing', async () => {
    const told = townRumorWordsOf(town).find((w) => rumourNamesOf(town, w.id)?.place);
    const page = open(`rumour:${told?.id}`);
    await quiet(page);
    const words = /** @type {HTMLTextAreaElement} */ (page.q('#tp-rumour-words-line'));
    const was = words.value;
    fireEvent.change(words, { target: { value: `${was} So it is said.` } });
    await waitFor(() => expect(page.lines('[data-town-now="Changed"]')[0]).toMatch(/^What people say/), { timeout: 30_000 });
    fireEvent.change(words, { target: { value: was } });
    await quiet(page);
    fireEvent.change(page.q('#tp-rumour-heard-line'), { target: { value: '' } });
    fireEvent.blur(page.q('#tp-rumour-heard-line'));
    await waitFor(() => expect(page.lines('[data-town-now="Heard at"]')[0]).toMatch(/^.+, now Nowhere in particular$/), { timeout: 30_000 });
    const [yes, no] = page.c.querySelectorAll('[data-town-delete] button');
    fireEvent.click(yes);
    await waitFor(() => expect(page.lines('')).toEqual(['Rumour', 'Nothing else changes.']), { timeout: 30_000 });
    expect(page.lines('[data-town-now="Removed"]')).toEqual(['Rumour']);
    fireEvent.click(no);
    await waitFor(() => expect(page.lines('[data-town-now="Heard at"]')).toHaveLength(1), { timeout: 30_000 });
  }, 90_000);
});

describe('who an institution backs', () => {
  test('before a move nothing; over a power\'s slider its description; the move is told among the powers', async () => {
    const house = town.institutions.find((/** @type {any} */ i) => i.backs)?.name ?? town.institutions[0].name;
    const page = open(`backs:${house}`);
    await quiet(page);
    const row = town.powerStructure.factions.map((/** @type {any} */ f) => page.c.querySelector(`[data-town-choice="${f.faction}"]`)).find(Boolean);
    fireEvent.pointerEnter(row, { pointerType: 'mouse' });
    expect(page.q('.tp-told h3').textContent).toBe(row.getAttribute('data-town-choice'));
    const slider = /** @type {HTMLInputElement} */ (page.c.querySelector('input[type="range"]'));
    fireEvent.change(slider, { target: { value: slider.value === '100' ? '0' : '100' } });
    expect(page.lines('[data-town-follows="powers"]').length).toBeGreaterThan(0);
    expect(page.steps()).toHaveLength(0);
  }, 90_000);
});

describe('another name of a past event', () => {
  test('the pages that say it are told, and none where nothing says it', () => {
    const record = (/** @type {string} */ said) => ({ id: 's1', name: 'Ashford', tier: 'town', npcs: [{ id: 'npc_1', name: 'Mara Vell', goal: { short: said } }], relationships: [], institutions: [], powerStructure: { factions: [] },
      history: { founding: { reason: 'Mara Vell built the ford.' }, historicalEvents: [{ id: 'event_1', name: 'The Dry Year', description: 'The wells failed.' }], currentTensions: [] } });
    const entry = { field: ['name'], html: 'The Long Drought', font: 'lora', size: 'body', ink: 'ink' };
    expect(pagesThatFollow(record('Have the Dry Year told as it was.'), 'card:event:event_1', entry)).toEqual(['NPCs']);
    expect(pagesThatFollow(record('Buy the mill.'), 'card:event:event_1', entry)).toEqual([]);
  });
});
