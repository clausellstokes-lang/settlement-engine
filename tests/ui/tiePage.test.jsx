/** @vitest-environment jsdom */
/**
 * A TIE'S PAGE (R115; the owner's words of about 16:01 UTC on 2026-12-22, "they want to edit which NPCs have what kind of relationship with who"):
 * the editing page of a tie with both NPCs and the kind of tie over its words, on the real door and the store's own town editor.
 *
 * HELD: either NPC is chosen by typing, the other's name exchanges the two; the heading, the forged words and what is saved follow; the
 * maker's own words stay with the new name in them; "Delete" and the choice stand side by side; what is refused is said and nothing is lost.
 * A name left half typed is no choice (R122; the owner, about 19:49 UTC the same day): nothing is saved until one of the list is chosen.
 */
import React from 'react';
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const watch = vi.hoisted(() => ({ writes: /** @type {any[]} */ ([]), store: /** @type {any} */ (null), refuse: false }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()),
  persistSaveUpdate: async (id, patch) => { if (watch.refuse) return false; watch.writes.push(['record', id, Object.keys(patch)]); return true; } }));
vi.mock('../../src/store/index.js', async () => {
  const { create } = await import('zustand');
  const { immer } = await import('zustand/middleware/immer');
  watch.store = create(immer(() => ({})));
  return { useStore: watch.store };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/domain/editKit/ready/index.js', () => ({ readyTexts: async () => ({ texts: [], more: false }) }));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { cardPartAddress } from '../../src/domain/editKit/partFields.js';
import { tieChoices } from '../../src/domain/townEdit/setTie.js';
import { STRESS_ECONOMIC_EFFECTS } from '../../src/data/npcData.js';
import { EditKitContext } from '../../src/components/editKit/EditKitContext.jsx';
import { useEditKitState } from '../../src/components/editKit/editKitState.js';
import EditingPage from '../../src/components/editKit/EditingPage.jsx';
import { orderByName } from '../../src/design/organic/lookOrder.js';
import { InRail, pressOf } from '../security/editTabsInRail.jsx';

const copy = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
/** @type {any} */ let s; /** @type {any} */ let tie; /** @type {any} */ let first; /** @type {any} */ let second; /** @type {any} */ let third; let address = '';
const nameOf = (/** @type {string} */ id) => s.npcs.find((/** @type {any} */ p) => p.id === id).name;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  s = copy(generateSettlementPipeline({ ...birthConfig({ settType: 'town', selectedStresses: [], selectedStressesRandom: false }), _seatLawVersion: 3 }, null, { seed: 'ev-town-0', customContent: {} }));
  tie = s.relationships.find((/** @type {any} */ t) => { const may = tieChoices(s, t.id); return may && may.second.some((id) => id !== may.to && id !== may.from) && may.second.includes(may.from); });
  const may = tieChoices(s, tie.id);
  [first, second] = [nameOf(may.from), nameOf(may.to)];
  third = nameOf(may.second.find((id) => id !== may.to && id !== may.from));
  address = cardPartAddress('relationship', tie);
}, 60_000);
afterEach(() => { cleanup(); watch.writes.length = 0; watch.refuse = false; window.history.replaceState(null, '', '/'); });

const ENTRY = (/** @type {string} */ html) => ({ field: ['description'], html, font: 'lora', size: 'body', ink: 'ink' });
/** @param {{ edits?: any[] }} props */
function Page({ edits = [] }) {
  const kit = useEditKitState({ owner: true, saveId: 's1', overrides: null, edits, record: s, updateSavedSettlement: vi.fn(),
    saveEdits: async (/** @type {any} */ _id, /** @type {string} */ part, /** @type {any[]} */ entries) => { watch.writes.push(['words', part, entries.map((e) => e.html)]); return entries.map((e) => ({ part, ...e })); } });
  const opened = React.useRef(false);
  React.useEffect(() => { if (!opened.current) { opened.current = true; kit.openPart(address); } });
  return (
    <EditKitContext.Provider value={kit}>
      <InRail name="NPC relationships" settlement={s}>
        <React.Suspense fallback={<p>loading</p>}>{kit.openAddress ? <EditingPage address={kit.openAddress} saveId="s1" /> : <p>closed</p>}</React.Suspense>
      </InRail>
    </EditKitContext.Provider>
  );
}
const line = (/** @type {string} */ name) => /** @type {HTMLInputElement} */ (screen.getByRole('textbox', { name }));
const words = () => screen.getByRole('textbox', { name: 'Description' });
const heading = () => document.querySelector('.ek-page__heading')?.textContent;
const kind = (/** @type {string} */ name) => within(/** @type {HTMLElement} */ (document.getElementById('ek-kind'))).getByRole('button', { name: new RegExp(`^${name}`) });
const settled = () => waitFor(() => expect(pressOf('Save').hasAttribute('disabled') || pressOf('Save').getAttribute('aria-disabled') === 'true').toBe(false), { timeout: 30_000 });
async function open(/** @type {any[]} */ edits = []) {
  act(() => watch.store.setState((/** @type {any} */ d) => {
    d.savedSettlements = [{ id: 's1', name: s.name, timestamp: '2026-12-22T00:00:00.000Z', settlement: s, dossier_edits: edits, gallery_member_overrides: null }];
    d.activeSaveId = 's1'; d.settlement = s; d.townEdit = null;
    d.updateSavedSettlement = (/** @type {any} */ _id, /** @type {any} */ patch) => { watch.store.setState((/** @type {any} */ x) => { Object.assign(x.savedSettlements[0], patch); }); return { ok: true }; };
  }));
  await act(async () => { render(<Page edits={edits} />); });
  await screen.findByRole('textbox', { name: 'First NPC' }, { timeout: 30_000 });
}
const type = async (/** @type {string} */ into, /** @type {string} */ name) => {
  await act(async () => { line(into).focus(); fireEvent.change(line(into), { target: { value: name } }); });
  await act(async () => { fireEvent.keyDown(line(into), { key: 'Enter' }); });
  await settled();
};
const row = () => watch.store.getState().savedSettlements[0];

test('both NPCs and the kinds stand over the words; the page opens at its head; the bookmark names each part', async () => {
  await open();
  expect([line('First NPC').value, line('Second NPC').value, heading()]).toEqual([first, second, `${first} and ${second}`]);
  expect([...document.querySelectorAll('[data-edit-kit-page] [id][data-lk-mark]')].map((x) => x.getAttribute('data-lk-mark'))).toEqual(['NPCs', 'Kind of tie', 'Words', 'Delete']);
  const kinds = [...(document.getElementById('ek-kind')?.querySelectorAll('button') ?? [])].map((b) => String(b.textContent).replace(/,.*$/, ''));
  expect(kinds).toHaveLength(Object.keys(STRESS_ECONOMIC_EFFECTS).length);
  expect(kinds).toEqual(orderByName(kinds, (k) => k));
  expect(document.getElementById('ek-kind')?.querySelectorAll('[aria-pressed="true"]')).toHaveLength(1);
  expect([words().textContent, line('Tension').textContent]).toEqual([tie.description, tie.tension]);
  expect(document.querySelector('.ek-page__side')?.textContent, 'before a choice').toBe('What changesNothing changes yet.');
});

test('another second NPC, found by typing: the heading, the forged words and the told changes follow; Save writes the record alone', async () => {
  await open();
  const was = words().textContent;
  await type('Second NPC', third);
  expect([line('Second NPC').value, heading()]).toEqual([third, `${first} and ${third}`]);
  expect(words().textContent).not.toBe(was);
  expect(words().textContent).toMatch(/\S/);
  // WHAT CHANGES (2026-12-25): told in the page's right column, the tie that comes and the one that goes
  const column = /** @type {HTMLElement} */ (document.querySelector('.ek-page__side .tp-follows'));
  expect(column.querySelector('[data-town-follows="ties-new"]')?.textContent).toContain(`${first} and ${third}: `);
  expect(column.querySelector('[data-town-follows="ties-ended"]')?.textContent).toContain(`${first} and ${second}: `);
  expect(document.querySelectorAll('.tp-changes__head')).toHaveLength(1);
  expect(words().textContent).not.toContain(second); // anchored: the same words are found to hold text on the line above
  await act(async () => { fireEvent.click(pressOf('Save')); });
  await waitFor(() => expect(screen.getByText('closed')).toBeTruthy(), { timeout: 30_000 });
  expect(watch.writes).toEqual([['record', 's1', ['settlement']]]);
  const now = row().settlement.relationships.find((/** @type {any} */ t) => t.id === tie.id);
  expect([now.npc1Name, now.npc2Name, now.archetypeKey]).toEqual([first, third, tie.archetypeKey]);
}, 60_000);

test("the other NPC's own name exchanges the two, and once more is no change; another kind brings its own words", async () => {
  await open();
  await type('Second NPC', first);
  expect([line('First NPC').value, line('Second NPC').value, heading()]).toEqual([second, first, `${second} and ${first}`]);
  await type('Second NPC', second);
  expect([line('First NPC').value, line('Second NPC').value, watch.store.getState().townEdit]).toEqual([first, second, null]);
  const was = words().textContent;
  const other = tie.archetypeKey === 'old_debt' ? 'Genuine respect' : 'Outstanding debt';
  await act(async () => { fireEvent.click(kind(other)); });
  await settled();
  expect([kind(other).getAttribute('aria-pressed'), document.getElementById('ek-kind')?.querySelectorAll('[aria-pressed="true"]').length]).toEqual(['true', 1]);
  // the kind it had keeps the blot, in grey, until it is pressed in again
  const had = () => [...(document.getElementById('ek-kind')?.querySelectorAll('[data-blot-had]') ?? [])].map((b) => b.getAttribute('data-town-choice'));
  expect(had()).toEqual([tie.archetypeKey]);
  expect(words().textContent).not.toBe(was);
  expect(heading()).toBe(`${first} and ${second}`);
}, 60_000);

test("the maker's own words stay, the one who went is named by the one who came, and both are saved together", async () => {
  await open([{ part: address, ...ENTRY(`${second} still owes the ferryman for a <b>goose</b>.`) }]);
  await type('Second NPC', third);
  expect(words().innerHTML).toBe(`${third} still owes the ferryman for a <b>goose</b>.`);
  await act(async () => { fireEvent.click(pressOf('Save')); });
  await waitFor(() => expect(screen.getByText('closed')).toBeTruthy(), { timeout: 30_000 });
  expect(watch.writes).toEqual([['words', address, [`${third} still owes the ferryman for a <b>goose</b>.`]], ['record', 's1', ['settlement']]]);
}, 60_000);

test('"Delete" steps in front of the choice and "No" brings the choice back; what the site refuses is said, and the page keeps everything', async () => {
  await open();
  await type('Second NPC', third);
  const answer = (/** @type {string} */ said) => within(/** @type {HTMLElement} */ (document.querySelector('[data-town-delete]'))).getByRole('button', { name: said });
  const inHand = () => watch.store.getState().townEdit?.steps[0]?.town.settlement.relationships.find((/** @type {any} */ t) => t.id === tie.id)?.npc2Name;
  expect(inHand()).toBe(third);
  await act(async () => { fireEvent.click(answer('Yes')); });
  await waitFor(() => expect([watch.store.getState().townEdit?.steps.length, inHand(), line('Second NPC').disabled]).toEqual([1, undefined, true]), { timeout: 30_000 });
  await act(async () => { fireEvent.click(answer('No')); });
  await waitFor(() => expect(inHand()).toBe(third), { timeout: 30_000 });
  await settled();
  expect(line('Second NPC').value).toBe(third);
  watch.refuse = true;
  await act(async () => { fireEvent.click(pressOf('Save')); });
  await waitFor(() => expect(document.querySelector('.ek-page__refused')?.textContent).toBeTruthy(), { timeout: 30_000 });
  await settled();
  expect([line('Second NPC').value, heading(), row().settlement === s, watch.writes]).toEqual([third, `${first} and ${third}`, true, []]);
  watch.refuse = false;
  await act(async () => { fireEvent.click(pressOf('Save')); });
  await waitFor(() => expect(screen.getByText('closed')).toBeTruthy(), { timeout: 30_000 });
  expect(watch.writes).toEqual([['record', 's1', ['settlement']]]);
}, 90_000);

test('a name left half typed stays in its line, says so and is not saved; typed whole, pressed, or put back by Escape it is settled', async () => {
  await open();
  const half = () => document.querySelector('.tp-half')?.textContent ?? null;
  const put = async (/** @type {string} */ words) => { await act(async () => { line('Second NPC').focus(); fireEvent.change(line('Second NPC'), { target: { value: words } }); }); };
  await put(third.slice(0, 2));
  expect(half()).toBe(null); // not while it is being written
  await act(async () => { line('Second NPC').blur(); });
  expect([line('Second NPC').value, half(), line('Second NPC').getAttribute('aria-invalid'), heading()]).toEqual([third.slice(0, 2), 'Choose a name from the list.', 'true', `${first} and ${second}`]);
  await act(async () => { fireEvent.click(pressOf('Save')); });
  expect([document.activeElement, screen.queryByText('closed'), watch.writes]).toEqual([line('Second NPC'), null, []]);
  await act(async () => { fireEvent.keyDown(line('Second NPC'), { key: 'Escape' }); });
  expect([line('Second NPC').value, half(), document.querySelector('[data-ek-found]')]).toEqual([second, null, null]);
  await put(''); // a tie has two: an empty line is no answer
  await act(async () => { line('Second NPC').blur(); });
  expect([line('Second NPC').value, half()]).toEqual(['', 'Choose a name from the list.']);
  await put(third.toLowerCase());
  await settled();
  expect([line('Second NPC').value, half(), heading()]).toEqual([third, null, `${first} and ${third}`]);
  await act(async () => { fireEvent.click(pressOf('Save')); });
  await waitFor(() => expect(screen.getByText('closed')).toBeTruthy(), { timeout: 30_000 });
  expect(watch.writes).toEqual([['record', 's1', ['settlement']]]);
}, 60_000);
