/** @vitest-environment jsdom */
/**
 * THREE SMALL TRUTHS OF THE RENAMES' SAVE (RENAME 1, label S9): a record written to a row that is no longer there is not told as
 * saved; a refused Save changes nothing of the library's row, its hides too; the new name is asked of the saved row's own narrative
 * copy as read at the press, not only of the copy this device holds.
 */
import React from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor, within } from '@testing-library/react';

const server = vi.hoisted(() => ({ calls: [], hides: null, town: null, failWrites: 0, lostAnswers: 0, waiting: false, goneAtWrite: false, gone: false, aiData: null }));
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()),
  saveWriteWaiting: () => server.waiting,
  persistSaveUpdate: async (_id, partial) => {
    if (server.failWrites > 0) { server.failWrites -= 1; server.calls.push(['record-failed']); return false; }
    if (server.goneAtWrite) { server.gone = true; server.calls.push(['record']); return true; } // the write matched no row, and says nothing of it
    server.town = JSON.parse(JSON.stringify(partial.settlement));
    if (server.lostAnswers > 0) { server.lostAnswers -= 1; server.calls.push(['record-failed']); return false; }
    server.calls.push(['record']);
    return true;
  } }));
vi.mock('../../src/lib/saves.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, saves: { ...real.saves, read: async (id) => {
    server.calls.push(['read', String(id)]);
    const { useStore } = await import('../../src/store/index.js');
    const row = useStore.getState().savedSettlements.find((r) => String(r.id) === String(id));
    if (server.gone) return null;
    return row ? { ...row, settlement: JSON.parse(JSON.stringify(server.town)), gallery_member_overrides: server.hides, ...(server.aiData ? { aiData: server.aiData } : {}) } : null;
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

beforeEach(() => { server.calls.length = 0; server.hides = null; server.town = null; server.failWrites = 0; server.lostAnswers = 0; server.waiting = false; server.goneAtWrite = false; server.gone = false; server.aiData = null; });
afterEach(() => { cleanup(); act(() => { useStore.setState({ settlement: null, savedSettlements: [], activeSaveId: null, [TOWN_EDIT_KEY]: null }); }); });

const pageOf = (container) => container.querySelector('[data-town-page="powers"]');

describe('three small truths of the renames\' Save', () => {
  test('a record written to a row that is no longer there is not told as saved: the page stays and says it could not save', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, null, null);
    server.goneAtWrite = true;
    let closed = 0;
    const { container } = render(
      <EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true }}>
        <DossierRail name="Power" settlement={row().settlement}><TownAddingPage kind="powers" saveId="s1" onClose={() => { closed += 1; }} /></DossierRail>
      </EditKitContext.Provider>);
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(kinds()).toContain('record'));
    await settle();
    expect(closed).toBe(0);
    expect(pageOf(container).querySelector('[data-town-save-fault="save_failed"]')).not.toBeNull();
  });

  test('a refused Save leaves the library\'s row as it stood, its hides too', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, null, writeShareVeil(null, [{ address: `field:faction:${idOf(nameOf(power))}:description`, hidden: true }]));
    const container = draw();
    const before = JSON.stringify(row());
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(pageOf(container).querySelector('[data-town-refusal="shared_details"]')).not.toBeNull());
    expect(JSON.stringify(row())).toBe(before);
  });

  test('ANCHOR: a new name the saved row\'s narrative copy does not hold is saved', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, null, null);
    server.aiData = { aiSettlement: { overview: 'The harvest was good this year.' } };
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(kinds()).toContain('record'));
  });

  test('a new name the saved row\'s narrative copy holds, though this device\'s copy does not, is refused: no eye, no record', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, null, null);
    server.aiData = { aiSettlement: { overview: 'The Qx Bloc meets behind the mill.' } };
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(pageOf(container).querySelector('[data-town-refusal]')).not.toBeNull());
    await settle();
    expect(pageOf(container).querySelector('[data-town-refusal]').getAttribute('data-town-refusal')).toBe('name_held_carried');
    expect(kinds()).toEqual(['read']);
  });
});
