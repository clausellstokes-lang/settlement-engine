/** @vitest-environment jsdom */
/**
 * THE SAVE OF A RENAME WHEN THE RECORD'S WRITE FAILS, AND THE PRESS AFTER IT (RENAME 1, label S2): the page says it could not save
 * and that is so (the row holds the old names, nothing of the record waits to land); the next press is judged against the saved
 * row as it stands and writes; a write of this town from this device that has not landed is not called a change made somewhere
 * else. The server here holds its own record, apart from the library's row.
 */
import React from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor, within } from '@testing-library/react';

const server = vi.hoisted(() => ({ calls: [], hides: null, town: null, failWrites: 0, lostAnswers: 0, waiting: false, failReadAt: 0 }));
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()),
  saveWriteWaiting: () => server.waiting,
  persistSaveUpdate: async (_id, partial) => {
    if (server.failWrites > 0) { server.failWrites -= 1; server.calls.push(['record-failed']); return false; }
    // the server stamps each record it takes with its public prose, as the real one does
    server.town = { ...JSON.parse(JSON.stringify(partial.settlement)), publicProse: { stamped: partial.settlement.powerStructure?.factions?.length ?? 0 } };
    if (server.lostAnswers > 0) { server.lostAnswers -= 1; server.calls.push(['record-failed']); return false; }
    server.calls.push(['record']);
    return true;
  } }));
vi.mock('../../src/lib/saves.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, saves: { ...real.saves, read: async (id) => {
    server.calls.push(['read', String(id)]);
    if (server.failReadAt > 0 && server.calls.filter(([k]) => k === 'read').length === server.failReadAt) throw new Error('offline');
    const { useStore } = await import('../../src/store/index.js');
    const row = useStore.getState().savedSettlements.find((r) => String(r.id) === String(id));
    return row ? { ...row, settlement: JSON.parse(JSON.stringify(server.town)), gallery_member_overrides: server.hides } : null;
  } } };
});
vi.mock('../../src/lib/dossierEdits.js', async (importOriginal) => {
  const real = await importOriginal();
  const { readShareVeil, writeShareVeil } = await import('../../src/domain/display/galleryVeil.js');
  return { ...real, setDossierEye: async (_id, address, closed) => {
    server.calls.push(['eye', address, closed]);
    server.hides = writeShareVeil(server.hides, [...readShareVeil(server.hides).deltas.filter((d) => d.address !== address), { address, hidden: closed === true }]);
    return server.hides;
  } };
});

import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { useStore } from '../../src/store/index.js';
import { TOWN_EDIT_KEY } from '../../src/store/townEditSession.js';
import { writeShareVeil, CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { closedCardAddresses } from '../../src/components/editKit/editKitState.js';
import { servedCardIdsOf } from '../../src/domain/display/unseenCaptureIds.js';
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
const idOf = (name) => CARD_KINDS.faction.idOf({ faction: name });
const cardOf = (power) => `card:faction:${CARD_KINDS.faction.idOf(power)}`;
const row = () => useStore.getState().savedSettlements[0];
const kinds = () => server.calls.map(([k]) => k);

/** The page's own row as this tab holds it (its hides `tabHides`), and the saved row's hides as they stand (`rowHides`). */
function seat(town, tabHides, rowHides) {
  server.hides = rowHides;
  server.town = clone(town);
  act(() => {
    useStore.setState({ settlement: town, activeSaveId: 's1', [TOWN_EDIT_KEY]: null,
      savedSettlements: [{ id: 's1', name: town.name, timestamp: '2026-12-20T00:00:00.000Z', settlement: town, gallery_member_overrides: tabHides }],
      updateSavedSettlement: (id, partial) => {
        useStore.setState((st) => ({ savedSettlements: st.savedSettlements.map((r) => (String(r.id) === String(id) ? { ...r, ...partial } : r)) }));
        return { ok: true };
      } });
  });
}
function draw() {
  const { container } = render(
    <EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true }}>
      <DossierRail name="Power" settlement={row().settlement}><TownAddingPage kind="powers" saveId="s1" onClose={() => {}} /></DossierRail>
    </EditKitContext.Provider>);
  return container;
}
const press = (container) => fireEvent.click([...container.querySelectorAll('.lk-dr__actions button')].find((b) => b.textContent === 'Save'));
/** @param {HTMLElement} container @param {Array<[string, string]>} pairs */
async function renameAndSave(container, pairs) {
  const page = container.querySelector('[data-town-page="powers"]');
  for (const [from, to] of pairs) fireEvent.change(within(page).getByRole('textbox', { name: from }), { target: { value: to } });
  press(container);
}
const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 100)); });

beforeEach(() => { server.calls.length = 0; server.hides = null; server.town = null; server.failWrites = 0; server.lostAnswers = 0; server.waiting = false; server.failReadAt = 0; });
afterEach(() => { cleanup(); act(() => { useStore.setState({ settlement: null, savedSettlements: [], activeSaveId: null, [TOWN_EDIT_KEY]: null }); }); });

const names = (town) => town.powerStructure.factions.map((f) => nameOf(f));
const pageOf = (container) => container.querySelector('[data-town-page="powers"]');

describe('the Save of a rename when the record\'s write fails, and the press after it', () => {
  test('the page says it could not save, the row holds the old names, and the next press writes the town', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, null, null);
    server.failWrites = 1;
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(pageOf(container).querySelector('[data-town-save-fault="save_failed"]')).not.toBeNull());
    expect(names(row().settlement)).toEqual(names(town));
    expect(names(server.town)).toEqual(names(town));
    expect(useStore.getState()[TOWN_EDIT_KEY]?.steps?.length).toBe(1);
    press(container);
    await waitFor(() => expect(kinds()).toContain('record'));
    await settle();
    expect(pageOf(container)?.querySelector('[data-town-refusal]') ?? null).toBeNull();
    expect(names(server.town)).toContain('Qx Bloc');
    expect(names(row().settlement)).toContain('Qx Bloc');
  });

  test('a write the server took though its answer was lost: the press is told saved, and nothing is refused', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, null, null);
    server.lostAnswers = 1;
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(useStore.getState()[TOWN_EDIT_KEY]).toBeNull());
    expect(pageOf(container).querySelector('[data-town-save-fault]')).toBeNull();
    expect(kinds().filter((k) => k === 'record-failed')).toHaveLength(1);
    await settle();
    expect(pageOf(container)?.querySelector('[data-town-refusal]') ?? null).toBeNull();
    expect(names(row().settlement)).toContain('Qx Bloc');
  });

  test('a write the server took though its answer was lost, the row unread after it: the next press is not refused and writes', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, null, null);
    server.lostAnswers = 1;
    // the press's own read of the row answers; the one after the failed write does not
    server.failReadAt = 2;
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(pageOf(container).querySelector('[data-town-save-fault="save_failed"]')).not.toBeNull());
    press(container);
    await waitFor(() => expect(kinds()).toContain('record'));
    await settle();
    expect(pageOf(container)?.querySelector('[data-town-refusal]') ?? null).toBeNull();
    expect(names(server.town)).toContain('Qx Bloc');
    expect(names(row().settlement)).toContain('Qx Bloc');
  });

  test('ANCHOR: a saved town that differs with no write of this device waiting is refused as changed somewhere else', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, null, null);
    server.town = { ...clone(town), thesis: 'Another hand wrote this.' };
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(pageOf(container).querySelector('[data-town-refusal="saved_town_moved"]')).not.toBeNull());
    expect(kinds()).toEqual(['read']);
  });

  test('a saved town that differs while a write of this device has not landed is not called changed somewhere else', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, null, null);
    server.town = { ...clone(town), thesis: 'The server is one write behind.' };
    server.waiting = true;
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(pageOf(container).querySelector('[data-town-refusal]')).not.toBeNull());
    expect(pageOf(container).querySelector('[data-town-refusal]').getAttribute('data-town-refusal')).toBe('save_failed');
    expect(pageOf(container).querySelector('[data-town-refusal]').textContent).toBe('This was not saved. Try again.'); // RE-AIMED 2026-12-23 (RUN 9, 51dc918162, the failure lines' approved form)
    expect(kinds()).toEqual(['read']);
    expect(names(server.town)).toEqual(names(town));
  });
});
