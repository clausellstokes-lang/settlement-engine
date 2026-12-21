/** @vitest-environment jsdom */
/**
 * THE SAVE OF A RENAME WHILE AN EARLIER WRITE OF THE TOWN WAITS (RENAME 3, label M2): a write of the town made earlier on this device that
 * waits in the outbox is tried again first, and the press is judged on the saved row as it stands after that try. Through the real
 * outbox, the save service mocked at its edge as a signed-in maker's, its server holding its own record and stamping each record it
 * takes, as the real one does.
 */
import React from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor, within } from '@testing-library/react';

const server = vi.hoisted(() => ({ calls: /** @type {any[]} */ ([]), town: /** @type {any} */ (null), refuse: 0 }));
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/lib/saves.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, saves: { ...real.saves, isConfigured: true,
    update: async (_id, partial) => {
      if (server.refuse > 0) { server.refuse -= 1; server.calls.push(['record-failed']); throw new Error('offline'); }
      // the server stamps each record it takes with its public prose, as the real one does
      if (partial.settlement !== undefined) server.town = { ...JSON.parse(JSON.stringify(partial.settlement)), publicProse: { stamped: true } };
      server.calls.push(['record']);
      return 's1';
    },
    read: async (id) => {
      server.calls.push(['read', String(id)]);
      const { useStore } = await import('../../src/store/index.js');
      const row = useStore.getState().savedSettlements.find((r) => String(r.id) === String(id));
      return row ? { ...row, settlement: JSON.parse(JSON.stringify(server.town)), gallery_member_overrides: null } : null;
    } } };
});
vi.mock('../../src/lib/dossierEdits.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, setDossierEye: async (_id, address, closed) => { server.calls.push(['eye', address, closed]); return null; } };
});

import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { useStore } from '../../src/store/index.js';
import { TOWN_EDIT_KEY } from '../../src/store/townEditSession.js';
import { OP_KIND_BARRIER, activateOutboxOwner, peekOps, resetOutbox, setOutboxScheduler } from '../../src/store/outbox.js';
import { persistSaveUpdate } from '../../src/store/campaignSliceShared.js';
import { nameOf } from '../../src/domain/rulingPower.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';

/** @type {any} */
let MADE;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  MADE = generateSettlementPipeline({ settType: 'village', culture: 'germanic', monsterThreat: 'moderate' }, null, { seed: 'ts5-village-0', customContent: {} });
}, 120_000);

const clone = (v) => JSON.parse(JSON.stringify(v));
const rivals = (town) => town.powerStructure.factions.filter((f) => !f.isGoverning && !f.hidden);
const row = () => useStore.getState().savedSettlements[0];
const kinds = () => server.calls.map(([k]) => k);
const names = (town) => town.powerStructure.factions.map((f) => nameOf(f));
const waiting = () => peekOps().filter((o) => o.kind !== OP_KIND_BARRIER && String(o.saveId) === 's1');
const pageOf = (container) => container.querySelector('[data-town-page="powers"]');

function seat(town) {
  server.town = clone(town);
  act(() => {
    useStore.setState({ settlement: town, activeSaveId: 's1', [TOWN_EDIT_KEY]: null,
      savedSettlements: [{ id: 's1', name: town.name, timestamp: '2026-12-20T00:00:00.000Z', settlement: town, gallery_member_overrides: null }],
      updateSavedSettlement: (id, partial) => {
        useStore.setState((st) => ({ savedSettlements: st.savedSettlements.map((r) => (String(r.id) === String(id) ? { ...r, ...partial } : r)) }));
        return { ok: true };
      } });
  });
}
/** A write of the town made on this device while the server could not be reached: the library's row holds it, the outbox keeps it. */
async function earlierWriteWaits(town) {
  const earlier = { ...clone(town), thesis: 'Written earlier on this device.' };
  act(() => { row() && useStore.getState().updateSavedSettlement('s1', { settlement: earlier }); });
  server.refuse = 1;
  expect(await persistSaveUpdate('s1', { settlement: earlier })).toBe(false);
  expect(waiting()).toHaveLength(1);
  server.calls.length = 0;
  return earlier;
}
function draw() {
  const { container } = render(
    <EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true }}>
      <DossierRail name="Power" settlement={row().settlement}><TownAddingPage kind="powers" saveId="s1" onClose={() => {}} /></DossierRail>
    </EditKitContext.Provider>);
  return container;
}
const press = (container) => fireEvent.click([...container.querySelectorAll('.lk-dr__actions button')].find((b) => b.textContent === 'Save'));
async function renameAndSave(container, pairs) {
  const page = pageOf(container);
  for (const [from, to] of pairs) fireEvent.change(within(page).getByRole('textbox', { name: from }), { target: { value: to } });
  press(container);
}
const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 100)); });

let warn;
beforeEach(() => {
  server.calls.length = 0; server.town = null; server.refuse = 0;
  setOutboxScheduler(null);
  resetOutbox();
  activateOutboxOwner('test-owner');
  warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => { warn.mockRestore(); cleanup(); act(() => { useStore.setState({ settlement: null, savedSettlements: [], activeSaveId: null, [TOWN_EDIT_KEY]: null }); }); });

describe('M2: a Save tries a waiting earlier write of the town first, then judges the press', () => {
  test('the earlier write lands on the retry, and the press writes the rename over it', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town);
    await earlierWriteWaits(town);
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(useStore.getState()[TOWN_EDIT_KEY]).toBeNull());
    await settle();
    expect(pageOf(container)?.querySelector('[data-town-refusal]') ?? null).toBeNull();
    expect(pageOf(container)?.querySelector('[data-town-save-fault]') ?? null).toBeNull();
    expect(kinds().filter((k) => k === 'record')).toHaveLength(2);
    expect(server.town.thesis).toBe('Written earlier on this device.');
    expect(names(server.town)).toContain('Qx Bloc');
    expect(names(row().settlement)).toContain('Qx Bloc');
    expect(waiting()).toHaveLength(0);
  });

  test('ANCHOR: the retry fails again: the press is told could-not-save, nothing of the rename is written, the earlier write still waits', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town);
    await earlierWriteWaits(town);
    server.refuse = 1;
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(pageOf(container).querySelector('[data-town-refusal]')).not.toBeNull());
    expect(pageOf(container).querySelector('[data-town-refusal]').getAttribute('data-town-refusal')).toBe('save_failed');
    expect(kinds().filter((k) => k === 'record')).toHaveLength(0);
    expect(names(server.town)).toEqual(names(town));
    expect(server.town.thesis).not.toBe('Written earlier on this device.');
    expect(waiting()).toHaveLength(1);
    expect(useStore.getState()[TOWN_EDIT_KEY]?.steps?.length).toBe(1);
  });
});
