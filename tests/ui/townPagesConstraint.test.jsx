/** @vitest-environment jsdom */
/**
 * THE CONSTRAINT IN PLACE (REMOVING 1, (z); the owner's word of 2026-12-18: all of an NPC on the one page): where the person holds one, its
 * section is a part as the hook is: the line, and under it, once one is in it, at most five ready lines. Words the maker wrote beside the record
 * before are what the line opens with; once the line is changed, the page's one Save writes the record and takes them off the row.
 */
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';

const watch = vi.hoisted(() => ({ writes: /** @type {any[]} */ ([]), store: /** @type {any} */ (null), wordsFail: false, recordFails: false }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()), persistSaveUpdate: async () => { watch.writes.push('record'); return !watch.recordFails; } }));
vi.mock('../../src/store/index.js', async () => {
  const { create } = await import('zustand');
  const { immer } = await import('zustand/middleware/immer');
  watch.store = create(immer(() => ({})));
  return { useStore: watch.store };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/lib/dossierEdits.js', async (importOriginal) => ({
  ...(await importOriginal()),
  saveDossierPart: async (_id, part, entries) => { watch.writes.push(['words', entries.length]); if (watch.wordsFail) throw new Error('off'); return entries.map((e) => ({ part, ...e })); },
}));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { personAttributeOptions } from '../../src/domain/townEdit/personAttribute.js';
import { cardPartAddress } from '../../src/domain/editKit/partFields.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { curly } from '../../src/domain/display/townText.js';
import { comeTo, readyOf } from '../helpers/personSheet.js';

let s; let person; let address;
beforeAll(async () => {
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Element.prototype.scrollIntoView = () => {};
  await loadGenerationLawPayloads();
  s = JSON.parse(JSON.stringify(generateSettlementPipeline({ settType: 'town' }, null, { seed: 'people-page-1', customContent: {} })));
  person = s.npcs.find((p) => p.activeConstraint && personAttributeOptions(s, p.id, 'constraint').options.length > 1);
  address = cardPartAddress('npc', person);
}, 60_000);
afterEach(() => { cleanup(); watch.writes.length = 0; watch.wordsFail = false; watch.recordFails = false; });

const OLDER = { field: ['activeConstraint'], html: '<p>Owes the <b>ferrymen</b>.</p>', font: 'lora', size: 'body', ink: 'ink' };
function open(who = person, edits = []) {
  act(() => watch.store.setState((d) => {
    d.savedSettlements = [{ id: 's1', name: s.name, timestamp: '2026-12-22T00:00:00.000Z', settlement: s, dossier_edits: edits }];
    d.activeSaveId = 's1'; d.settlement = s; d.townEdit = null;
    d.updateSavedSettlement = (id, partial) => { watch.store.setState((n) => { Object.assign(n.savedSettlements.find((r) => r.id === id), partial); }); return { ok: true }; };
  }));
  const onClose = vi.fn();
  const { container } = render(
    <EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true }}>
      <DossierRail name="NPCs" settlement={s}><TownAddingPage kind={`person:${galleryMemberKey(who)}`} saveId="s1" onClose={onClose} /></DossierRail>
    </EditKitContext.Provider>,
  );
  const q = (at) => container.querySelector(`[data-town-part="constraint"] ${at}`);
  // RE-AIMED (the owner's words of 2026-12-22, about 13:58, 15:35 and 16:00 UTC: "just five below", the die for others, one list that follows the field): the ready
  // lines stand under the constraint's line once one is in it, five at the most, others than the one that stands; the die brings five others and chooses none
  return { container, onClose, q, line: () => q('textarea'), rows: () => readyOf(container, 'constraint'), come: () => comeTo(container, 'constraint'),
    save: () => fireEvent.click([...container.querySelectorAll('.lk-dr__actions button')].find((b) => b.textContent === 'Save')) };
}
const row = () => watch.store.getState().savedSettlements[0];
const now = () => row().settlement.npcs.find((p) => p.id === person.id).activeConstraint;
const steps = () => watch.store.getState().townEdit?.steps ?? [];

test('a part as the hook is: the line, at most five ready lines under it, none of them the one that stands; a press and the one Save write it', async () => {
  const page = open();
  await page.come();
  expect(page.rows().length).toBeLessThanOrEqual(5);
  expect(page.line().value).toBe(curly(person.activeConstraint));
  expect(page.rows().length).toBeGreaterThan(0);
  expect(page.rows().map((b) => b.textContent)).not.toContain(curly(person.activeConstraint)); // anchored: the rows are found to stand, and the line above them to hold those words
  expect(page.rows().filter((b) => b.getAttribute('aria-pressed') === 'true')).toEqual([]);
  const sections = [...page.container.querySelectorAll('.tp-list .tp-class')].map((c) => c.id);
  expect(sections.slice(-3)).toEqual(['tp-person-constraint', 'tp-person-tie', 'tp-person-delete']);
  fireEvent.click(page.rows()[1]);
  await waitFor(() => expect(steps()).toHaveLength(1), { timeout: 60_000 });
  const chosen = steps()[0].change.value;
  await waitFor(() => expect(page.line().value).toBe(curly(chosen)));
  expect(page.rows().filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent), 'the one pressed keeps its place, on the black blot').toEqual([curly(chosen)]);
  expect(chosen).not.toBe(person.activeConstraint);
  expect(page.container.querySelector('.tp-changes').textContent).toContain(`${person.name}: Constraint`);
  await waitFor(() => expect(page.line().disabled).toBe(false));
  page.save();
  await waitFor(() => expect(page.onClose).toHaveBeenCalled(), { timeout: 30_000 });
  expect(now()).toBe(chosen);
  expect(watch.writes).toEqual(['record']);
}, 120_000);

test('an empty line empties it; a person who holds none has no section', async () => {
  const page = open();
  await page.come();
  fireEvent.change(page.line(), { target: { value: '' } });
  fireEvent.keyDown(page.line(), { key: 'Enter' });
  await waitFor(() => expect(steps()).toHaveLength(1), { timeout: 60_000 });
  await waitFor(() => expect(page.line().disabled).toBe(false));
  expect(page.line().value).toBe('');
  page.save();
  await waitFor(() => expect(page.onClose).toHaveBeenCalled(), { timeout: 30_000 });
  expect(now()).toBeUndefined();
  cleanup();
  const other = open(s.npcs.find((p) => !p.activeConstraint));
  await comeTo(other.container, 'hook');
  expect(other.container.querySelector('#tp-person-constraint')).toBeNull();
}, 120_000);

test('older words beside the record open the line; they stay until the line is changed, and then leave the row with the one Save, or nothing is saved', async () => {
  const page = open(person, [{ part: address, ...OLDER }]);
  await page.come();
  expect(page.line().value).toBe('Owes the ferrymen.');
  expect(page.rows().some((b) => b.getAttribute('aria-pressed') === 'true')).toBe(false);
  // another part alone leaves them
  fireEvent.click((await comeTo(page.container, 'hook'))[0]);
  await waitFor(() => expect(steps()).toHaveLength(1), { timeout: 60_000 });
  await waitFor(() => expect(page.line().disabled).toBe(false));
  expect(page.line().value).toBe('Owes the ferrymen.');
  // the record's own line, one of the ready ones or written, can be taken back up
  fireEvent.change(page.line(), { target: { value: person.activeConstraint } });
  fireEvent.keyDown(page.line(), { key: 'Enter' });
  await waitFor(() => expect(steps()).toHaveLength(2), { timeout: 60_000 });
  await waitFor(() => expect(page.line().disabled).toBe(false));
  expect(page.line().value).toBe(curly(person.activeConstraint));
  // the card prints the older words until Save, so the record's own line taken back up is a change, and told (WHAT CHANGES, 2026-12-25)
  await waitFor(() => expect(page.container.querySelector('[data-town-cards="changed"]')?.textContent).toMatch(new RegExp(`${person.name}: .*Constraint`)));
  watch.wordsFail = true;
  page.save();
  await waitFor(() => expect(page.container.querySelector('[data-town-save-fault]')).toBeTruthy(), { timeout: 30_000 });
  expect(watch.writes).toEqual([['words', 0]]);
  expect(row().dossier_edits).toHaveLength(1);
  expect(steps()).toHaveLength(2);
  // the record's own save fails: the older words are laid back as they were
  watch.wordsFail = false; watch.recordFails = true; watch.writes.length = 0;
  page.save();
  await waitFor(() => expect(watch.writes).toEqual([['words', 0], 'record', ['words', 1]]), { timeout: 30_000 });
  await waitFor(() => expect(row().dossier_edits).toEqual([{ part: address, ...OLDER }]));
  watch.recordFails = false; watch.writes.length = 0;
  await waitFor(() => expect(page.line().disabled).toBe(false));
  page.save();
  await waitFor(() => expect(page.onClose).toHaveBeenCalled(), { timeout: 30_000 });
  expect(watch.writes).toEqual([['words', 0], 'record']);
  expect(row().dossier_edits).toEqual([]);
  expect(now()).toBe(person.activeConstraint);
  // to the bookmark's "Undo" the two are one change, both halves as they stood
  const { halves } = watch.store.getState().lastChange;
  expect(halves.map((h) => h.road)).toEqual(['record', 'part']);
  expect(halves[1]).toMatchObject({ address, before: [OLDER], after: [] });
}, 120_000);
