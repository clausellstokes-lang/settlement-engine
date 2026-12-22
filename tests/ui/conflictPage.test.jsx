/** @vitest-environment jsdom */
/**
 * A CONFLICT'S PAGE (R121; the owner's words of about 18:10 UTC on 2026-12-22, "Can you apply that tie design to active conflicts between powers
 * where appropriate?"): the editing page of a conflict with both powers and the kind of conflict over its words, on the real door, the real ready
 * texts and the store's own town editor.
 *
 * HELD: either power is chosen by typing, the other's name exchanges the two; the heading, the words, the ready texts and what is saved follow; a
 * ready conflict that is pressed is the conflict itself, stays in its list, and is no wording of the maker's; the maker's own words stay with the
 * new power in them.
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

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { cardPartAddress } from '../../src/domain/editKit/partFields.js';
import { quarrelChoices } from '../../src/domain/townEdit/setQuarrel.js';
import { QUARREL_KINDS } from '../../src/data/readyLines/quarrels.js';
import { EditKitContext } from '../../src/components/editKit/EditKitContext.jsx';
import { useEditKitState } from '../../src/components/editKit/editKitState.js';
import EditingPage from '../../src/components/editKit/EditingPage.jsx';
import { orderByName } from '../../src/design/organic/lookOrder.js';
import { InRail, pressOf } from '../security/editTabsInRail.jsx';

const copy = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
/** @type {any} */ let s; /** @type {any} */ let quarrel; /** @type {any} */ let may; let address = '';
beforeAll(async () => {
  await loadGenerationLawPayloads();
  s = copy(generateSettlementPipeline({ ...birthConfig({ settType: 'town', selectedStresses: [], selectedStressesRandom: false }), _seatLawVersion: 3 }, null, { seed: 'ev-town-0', customContent: {} }));
  [quarrel] = s.conflicts;
  address = cardPartAddress('conflict', quarrel);
  may = quarrelChoices(s, address.slice('card:conflict:'.length));
}, 60_000);
afterEach(() => { cleanup(); watch.writes.length = 0; watch.refuse = false; window.history.replaceState(null, '', '/'); });

const ENTRY = (/** @type {string} */ html) => ({ field: ['stakes'], html, font: 'lora', size: 'body', ink: 'ink' });
/** @param {{ edits?: any[] }} props */
function Page({ edits = [] }) {
  const kit = useEditKitState({ owner: true, saveId: 's1', overrides: null, edits, record: s, updateSavedSettlement: vi.fn(),
    saveEdits: async (/** @type {any} */ _id, /** @type {string} */ part, /** @type {any[]} */ entries) => { watch.writes.push(['words', part, entries.map((e) => e.html)]); return entries.map((e) => ({ part, ...e })); } });
  const opened = React.useRef(false);
  React.useEffect(() => { if (!opened.current) { opened.current = true; kit.openPart(address); } });
  return (
    <EditKitContext.Provider value={kit}>
      <InRail name="Active conflicts" settlement={s}>
        <React.Suspense fallback={<p>loading</p>}>{kit.openAddress ? <EditingPage address={kit.openAddress} saveId="s1" /> : <p>closed</p>}</React.Suspense>
      </InRail>
    </EditKitContext.Provider>
  );
}
const line = (/** @type {string} */ name) => /** @type {HTMLInputElement} */ (screen.getByRole('textbox', { name }));
const words = () => ['Issue', 'At stake', 'Hook 1'].map((name) => line(name).textContent);
const heading = () => document.querySelector('.ek-page__heading')?.textContent;
const kinds = () => /** @type {HTMLElement[]} */ ([...(document.getElementById('ek-kind')?.querySelectorAll('button') ?? [])]);
const shown = (/** @type {HTMLElement} */ b) => String(b.textContent).replace(/,.*$/, '');
const kind = (/** @type {string} */ key) => /** @type {HTMLElement} */ (kinds().find((b) => shown(b) === QUARREL_KINDS[key].label));
const chosen = () => kinds().filter((b) => b.getAttribute('aria-pressed') === 'true').map(shown);
const ready = () => /** @type {HTMLElement[]} */ ([...document.querySelectorAll('#ek-ready .ek-ready__words, #ek-ready button[aria-pressed]')]);
const settled = () => waitFor(() => expect(pressOf('Save').hasAttribute('disabled') || pressOf('Save').getAttribute('aria-disabled') === 'true').toBe(false), { timeout: 30_000 });
const inHand = () => watch.store.getState().townEdit?.steps[0]?.town.settlement.conflicts[0];
const row = () => watch.store.getState().savedSettlements[0];
async function open(/** @type {any[]} */ edits = []) {
  act(() => watch.store.setState((/** @type {any} */ d) => {
    d.savedSettlements = [{ id: 's1', name: s.name, timestamp: '2026-12-22T00:00:00.000Z', settlement: s, dossier_edits: edits, gallery_member_overrides: null }];
    d.activeSaveId = 's1'; d.settlement = s; d.townEdit = null;
    d.updateSavedSettlement = (/** @type {any} */ _id, /** @type {any} */ patch) => { watch.store.setState((/** @type {any} */ x) => { Object.assign(x.savedSettlements[0], patch); }); return { ok: true }; };
  }));
  await act(async () => { render(<Page edits={edits} />); });
  await screen.findByRole('textbox', { name: 'First power' }, { timeout: 30_000 });
}
const type = async (/** @type {string} */ into, /** @type {string} */ name) => {
  await act(async () => { line(into).focus(); fireEvent.change(line(into), { target: { value: name } }); });
  await act(async () => { fireEvent.keyDown(line(into), { key: 'Enter' }); });
  await settled();
};
const save = async () => {
  await act(async () => { fireEvent.click(pressOf('Save')); });
  await waitFor(() => expect(screen.getByText('closed')).toBeTruthy(), { timeout: 30_000 });
};

test('both powers and the twelve kinds stand over the words; the page opens at its head; the bookmark names each part', async () => {
  await open();
  await waitFor(() => expect(ready()).toHaveLength(5), { timeout: 30_000 });
  expect([line('First power').value, line('Second power').value, heading()]).toEqual([may.from, may.to, `${may.from} against ${may.to}`]);
  expect([...document.querySelectorAll('[data-edit-kit-page] [id][data-lk-mark]')].map((x) => x.getAttribute('data-lk-mark'))).toEqual(['Powers', 'Kind of conflict', 'Words', 'Ready texts', 'Delete']);
  expect(kinds().map(shown)).toEqual(orderByName(Object.values(QUARREL_KINDS).map((k) => k.label), (label) => label));
  expect(chosen()).toEqual([QUARREL_KINDS[may.about].label]);
  expect(words()).toEqual([quarrel.issue, quarrel.stakes, quarrel.plotHooks[0]].map((w) => String(w)));
}, 60_000);

test('another second power, found by typing, and another kind: the heading, the words and the ready texts follow; Save writes the record alone', async () => {
  await open();
  const third = may.second.find((/** @type {string} */ n) => !quarrel.parties.includes(n));
  await type('Second power', third);
  expect([line('Second power').value, heading()]).toEqual([third, `${may.from} against ${third}`]);
  const other = may.kinds.find((/** @type {any} */ k) => k.fits && k.key !== may.about).key;
  const was = words();
  await act(async () => { fireEvent.click(kind(other)); });
  await settled();
  expect(chosen()).toEqual([QUARREL_KINDS[other].label]);
  expect(words()[0]).not.toBe(was[0]);
  const held = [...QUARREL_KINDS[other].issues, ...QUARREL_KINDS[other].lines.map((l) => l.issue)];
  expect(held).toContain(words()[0]);
  await save();
  expect(watch.writes).toEqual([['record', 's1', ['settlement']]]);
  for (const home of [row().settlement.conflicts, row().settlement.powerStructure.conflicts]) expect(home[0].parties).toEqual([may.from, third]);
  expect(held).toContain(row().settlement.conflicts[0].issue);
}, 60_000);

test("the other power's own name exchanges the two, and once more is no change", async () => {
  await open();
  await type('Second power', may.from);
  expect([line('First power').value, line('Second power').value, heading()]).toEqual([may.to, may.from, `${may.to} against ${may.from}`]);
  await type('Second power', may.to);
  expect([line('First power').value, line('Second power').value, watch.store.getState().townEdit]).toEqual([may.from, may.to, null]);
}, 60_000);

test('a ready conflict that is pressed is the conflict itself: it stays in its list, pressed, and Save writes no words of the maker\'s', async () => {
  await open();
  await act(async () => { line('Issue').focus(); });
  await waitFor(() => expect(ready()).toHaveLength(5), { timeout: 30_000 });
  const list = ready().map((b) => b.textContent);
  await act(async () => { fireEvent.click(ready()[2]); });
  await settled();
  expect(ready().map((b) => b.textContent), 'the list stands').toEqual(list);
  expect(ready().map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'false', 'true', 'false', 'false']);
  expect(list[2]).toContain(words()[0]);
  expect(chosen()).toEqual([QUARREL_KINDS[may.about].label]);
  expect(inHand().issue).toBe(words()[0]);
  await save();
  expect(watch.writes).toEqual([['record', 's1', ['settlement']]]);
  expect(list[2]).toContain(row().settlement.conflicts[0].issue);
}, 60_000);

test("the maker's own words stay, the power that went is named by the one that came, and both are saved together", async () => {
  const third = may.second.find((/** @type {string} */ n) => !quarrel.parties.includes(n));
  await open([{ part: address, ...ENTRY(`Everything the ${may.to} have built.`) }]);
  await type('Second power', third);
  const said = line('At stake').innerHTML;
  expect(said).not.toContain(may.to); // anchored: the same words are found to name the newcomer on the line below
  expect(said).toContain(String(third).replace(/^The /, ''));
  await save();
  const now = cardPartAddress('conflict', row().settlement.conflicts[0]);
  expect(now).not.toBe(address);
  expect(watch.writes.slice(0, 2)).toEqual([['words', now, [said]], ['record', 's1', ['settlement']]]);
}, 60_000);
