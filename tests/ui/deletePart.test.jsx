/** @vitest-environment jsdom */
/**
 * "DELETE" ON THE PAGE OF ONE PART (REMOVING 1, (q) to (s)): "Yes" works the deletion and tells what goes along, "No" throws it away, and only
 * the page's Save writes: the record first, then the maker's words and the hide of what went, both halves handed back as they stood, so
 * that one press can take them back.
 */
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';

const watch = vi.hoisted(() => ({ writes: /** @type {any[]} */ ([]), store: /** @type {any} */ (null), fails: false }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()), persistSaveUpdate: async (id, patch) => { watch.writes.push(['record', id, Object.keys(patch)]); return true; } }));
vi.mock('../../src/store/index.js', async () => {
  const { create } = await import('zustand');
  const { immer } = await import('zustand/middleware/immer');
  watch.store = create(immer(() => ({})));
  return { useStore: watch.store };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/lib/dossierEdits.js', async (importOriginal) => ({
  ...(await importOriginal()),
  saveDossierPart: async (id, part, entries) => { watch.writes.push(['words', part, entries]); if (watch.fails) throw new Error('off'); return entries.map((e) => ({ part, ...e })); },
  setDossierEye: async (id, address, closed) => { watch.writes.push(['eye', address, closed]); return { answered: closed }; },
}));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { cardPartAddress } from '../../src/domain/editKit/partFields.js';
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { moveRowHalf } from '../../src/components/editKit/editKitState.js';
import DeleteChoice from '../../src/components/townPages/DeleteChoice.jsx';
import WhatChanges from '../../src/components/townPages/WhatChanges.jsx';
import { useDeletePart } from '../../src/components/townPages/useDeletePart.js';

let s; let event; let address; let answer;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  s = JSON.parse(JSON.stringify(generateSettlementPipeline({ ...birthConfig({ settType: 'town', selectedStresses: [], selectedStressesRandom: false }), _seatLawVersion: 3 }, null, { seed: 'ev-town-0', customContent: {} })));
  event = s.history.historicalEvents[0];
  address = cardPartAddress('event', event);
}, 60_000);
afterEach(() => { cleanup(); watch.writes.length = 0; watch.fails = false; });

const ENTRY = { field: ['description'], html: 'Mine.', font: 'lora', size: 'body', ink: 'ink' };
function Page({ at, name }) {
  const del = useDeletePart({ saveId: 's1', address: at, name });
  if (!del) return <p>no section</p>;
  return (
    <div>
      <DeleteChoice question={del.question} yes={del.yes} disabled={del.working} onChoose={del.choose} />
      {del.told && <WhatChanges told={del.told} />}
      <p data-refused="">{del.refused?.code}</p>
      <button type="button" disabled={!del.yes || del.working} onClick={async () => { answer = await del.save(); }}>Save</button>
    </div>
  );
}
function open(at = address, name = event.name) {
  answer = undefined;
  act(() => watch.store.setState((d) => {
    d.savedSettlements = [{ id: 's1', name: s.name, timestamp: '2026-12-22T00:00:00.000Z', settlement: s, dossier_edits: [{ part: address, ...ENTRY }], gallery_member_overrides: writeShareVeil({}, [{ address, hidden: true }]) }];
    d.activeSaveId = 's1'; d.settlement = s; d.townEdit = null;
    d.updateSavedSettlement = (id, patch) => { watch.store.setState((x) => { Object.assign(x.savedSettlements[0], patch); }); return { ok: true }; };
  }));
  const view = render(<Page at={at} name={name} />);
  const press = (words) => fireEvent.click(view.getByRole('button', { name: words }));
  const ready = () => waitFor(() => expect(view.getByRole('button', { name: 'Save' }).disabled).toBe(false), { timeout: 30_000 });
  return { ...view, press, ready };
}
const row = () => watch.store.getState().savedSettlements[0];

test('"Yes" tells, "No" throws it away; Save writes the record, then takes the words and the hide off; both halves are handed back, and laid again', async () => {
  const page = open();
  expect(page.container.querySelector('[data-town-delete] p').textContent).toBe(`Are you sure you want to delete ${event.name}?`);
  page.press('Yes');
  await page.ready();
  expect(page.container.querySelector('.tp-changes').textContent).not.toContain('Pages that change'); // anchored: the same column holds the words below
  expect(page.container.querySelector('[data-town-also="removed"]').textContent).toContain(`Your own words on ${event.name}`);
  page.press('No');
  await waitFor(() => expect(watch.store.getState().townEdit).toBeNull());
  expect([watch.writes, page.container.querySelector('.tp-changes')]).toEqual([[], null]);
  page.press('Yes');
  await page.ready();
  page.press('Save');
  await waitFor(() => expect(answer).toBeTruthy());
  expect(watch.writes).toEqual([['record', 's1', ['settlement']], ['words', address, []], ['eye', address, false]]);
  expect(row().settlement.history.historicalEvents.length).toBeGreaterThan(0);
  expect(row().settlement.history.historicalEvents.map((e) => e.name)).not.toContain(event.name); // anchored: the same list is found to hold other events on the line above
  expect([row().dossier_edits, row().gallery_member_overrides]).toEqual([[], { answered: false }]);
  expect(answer).toMatchObject({ ok: true, saveId: 's1', cleared: true, held: { record: s, half: { words: [{ part: address, entries: [ENTRY] }], hides: [address] } } });
  watch.writes.length = 0;
  expect(await moveRowHalf('s1', answer.held.half, { back: true })).toBe(true);
  expect(watch.writes).toEqual([['words', address, [ENTRY]], ['eye', address, true]]);
}, 60_000);

test('words that could not be taken off: the deletion stands and says so; leaving with "Yes" pressed writes nothing; a part that is not deleted whole has no section', async () => {
  watch.fails = true;
  const page = open();
  page.press('Yes');
  await page.ready();
  page.press('Save');
  await waitFor(() => expect(answer).toBeTruthy());
  expect(answer).toMatchObject({ ok: true, cleared: false });
  cleanup();
  watch.writes.length = 0;
  const left = open(cardPartAddress('relationship', s.relationships[0]), '');
  expect(left.container.querySelector('[data-town-delete] p').textContent).toBe('Are you sure you want to delete this tie?');
  left.press('Yes');
  await left.ready();
  left.unmount();
  expect([watch.store.getState().townEdit, watch.writes]).toEqual([null, []]);
  expect(open('part:history.founding').container.textContent).toBe('no section');
}, 60_000);
