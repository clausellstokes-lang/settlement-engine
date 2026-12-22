/** @vitest-environment jsdom */
/**
 * THE SAVE OF A RENAME JUDGES BY THE SAVED ROW AS IT STANDS AT THE PRESS (TOWN SECOND 8, unit 7 (c)): at every press of Save the town's
 * powers page reads the one saved row fresh, before its check and before any eye is written; the check and the carry run on that
 * row's hides, never on the hides this page was opened with; a read that fails, or finds no row, refuses the Save in place with
 * nothing written and the working copy kept.
 */
import React from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor, within } from '@testing-library/react';

const server = vi.hoisted(() => ({ calls: [], hides: null, town: null, stamp: null, failRead: false, noRow: false }));
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()),
  persistSaveUpdate: async () => { server.calls.push(['record']); return true; } }));
vi.mock('../../src/lib/saves.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, saves: { ...real.saves, read: async (id) => {
    server.calls.push(['read', String(id)]);
    if (server.failRead) throw new Error('network');
    if (server.noRow) return null;
    const { useStore } = await import('../../src/store/index.js');
    const row = useStore.getState().savedSettlements.find((r) => String(r.id) === String(id));
    return row ? { ...row, ...(server.town ? { settlement: server.town } : {}), ...(server.stamp ? { timestamp: server.stamp } : {}), gallery_member_overrides: server.hides } : null;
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

beforeEach(() => { server.calls.length = 0; server.hides = null; server.town = null; server.stamp = null; server.failRead = false; server.noRow = false; });
afterEach(() => { cleanup(); act(() => { useStore.setState({ settlement: null, savedSettlements: [], activeSaveId: null, [TOWN_EDIT_KEY]: null }); }); });

describe('the Save of a rename reads the saved row fresh at every press', () => {
  test('a card hide the saved row holds and this page was not opened with is carried to the new name', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, null, writeShareVeil(null, [{ address: cardOf(power), hidden: true }]));
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(kinds()).toContain('record'));
    await waitFor(() => expect(server.calls).toContainEqual(['eye', `card:faction:${idOf('Qx Bloc')}`, true]));
    expect(closedCardAddresses(server.hides).has(`card:faction:${idOf('Qx Bloc')}`)).toBe(true);
    expect(closedCardAddresses(row().gallery_member_overrides).has(`card:faction:${idOf('Qx Bloc')}`)).toBe(true);
    // the read first, then the record, then the eye
    expect(kinds().indexOf('read')).toBeLessThan(kinds().indexOf('record'));
    expect(kinds().indexOf('eye')).toBeGreaterThan(kinds().indexOf('record'));
  });

  test('a writing the saved row holds that the Save cannot move whole refuses, though this page was opened without it', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, null, writeShareVeil(null, [{ address: `field:faction:${idOf(nameOf(power))}:description`, hidden: true }]));
    const container = draw();
    const before = JSON.stringify(row().settlement);
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    const page = container.querySelector('[data-town-page="powers"]');
    await waitFor(() => expect(page.querySelector('[data-town-refusal="shared_details"]')).not.toBeNull());
    expect(kinds()).toEqual(['read']);
    expect(JSON.stringify(row().settlement)).toBe(before);
  });

  test.each([['fails', 'failRead'], ['finds no row', 'noRow']])('a read that %s refuses the Save: no eye written, no record written, the working copy kept', async (_why, flag) => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    const hides = writeShareVeil(null, [{ address: cardOf(power), hidden: true }]);
    seat(town, hides, hides);
    server[flag] = true;
    const container = draw();
    const before = JSON.stringify(row());
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    const page = container.querySelector('[data-town-page="powers"]');
    await waitFor(() => expect(page.querySelector('[data-town-refusal="save_failed"]')).not.toBeNull());
    expect(page.querySelector('[data-town-refusal]').textContent).toBe('This was not saved. Try again.');
    await settle();
    expect(kinds()).toEqual(['read']);
    expect(JSON.stringify(row())).toBe(before);
    expect(useStore.getState()[TOWN_EDIT_KEY]?.steps?.length).toBe(1);
  });

  test('every press reads again: a hide made on the saved row between two presses is carried by the second', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, null, null);
    server.failRead = true;
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    const page = container.querySelector('[data-town-page="powers"]');
    await waitFor(() => expect(page.querySelector('[data-town-refusal="save_failed"]')).not.toBeNull());
    server.failRead = false;
    server.hides = writeShareVeil(null, [{ address: cardOf(power), hidden: true }]);
    press(container);
    await waitFor(() => expect(kinds()).toContain('record'));
    expect(kinds().filter((k) => k === 'read')).toHaveLength(3); // one at each press, and one after the record (S1)
    expect(server.calls).toContainEqual(['eye', `card:faction:${idOf('Qx Bloc')}`, true]);
    expect(closedCardAddresses(server.hides).has(`card:faction:${idOf('Qx Bloc')}`)).toBe(true);
  });

  test('a hide this page was opened with and the saved row no longer holds is not written again', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, writeShareVeil(null, [{ address: cardOf(power), hidden: true }]), null);
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(kinds()).toContain('record'));
    expect(kinds()).toEqual(['read', 'record', 'read']); // the read after the record (S1) writes no eye either
    expect(closedCardAddresses(row().gallery_member_overrides).size).toBe(0);
  });
});

describe('the Save of a rename refuses where the saved town itself has moved since this page opened', () => {
  /** Refused in place: the read alone was made, nothing written, the working copy kept. */
  async function moved(container, before) {
    const page = container.querySelector('[data-town-page="powers"]');
    await waitFor(() => expect(page.querySelector('[data-town-refusal="saved_town_moved"]')).not.toBeNull());
    expect(page.querySelector('[data-town-refusal]').textContent).toBe(`${row().settlement.name} was changed somewhere else. Press \u201cCancel\u201d, then open this page again.`);
    await settle();
    expect(kinds()).toEqual(['read']);
    expect(JSON.stringify(row())).toBe(before);
    expect(useStore.getState()[TOWN_EDIT_KEY]?.steps?.length).toBe(1);
  }

  test('the saved row holds another record than the one this page opened on: refused, neither writer called', async () => {
    const town = clone(MADE);
    const [power, other] = rivals(town);
    seat(town, null, null);
    const elsewhere = clone(town);
    elsewhere.powerStructure.factions.find((f) => nameOf(f) === nameOf(other)).desc = 'Changed on another device.';
    server.town = elsewhere;
    server.stamp = '2026-12-21T01:00:00.000Z';
    const container = draw();
    const before = JSON.stringify(row());
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await moved(container, before);
  });

  test('a power stamped hidden elsewhere, and its quarrel hidden there under the id it is drawn by: refused, neither writer called', async () => {
    const town = clone(MADE);
    const [power, other] = rivals(town);
    town.conflicts = [{ parties: [nameOf(other), nameOf(power)], issue: 'the weir', description: 'A quarrel over the weir and its mill.' }];
    seat(town, null, null);
    const elsewhere = clone(town);
    elsewhere.powerStructure.factions.find((f) => nameOf(f) === nameOf(other)).hidden = true;
    const raw = CARD_KINDS.conflict.idOf(elsewhere.conflicts[0]);
    const drawn = servedCardIdsOf(elsewhere).get(`conflict:${raw}`) ?? raw;
    server.town = elsewhere;
    server.hides = writeShareVeil(null, [{ address: `card:conflict:${drawn}`, hidden: true }]);
    const container = draw();
    const before = JSON.stringify(row());
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await moved(container, before);
  });

  test('NOT VACUOUS: the same record with its keys in another order and another timestamp is the same saved town: the Save goes through', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, null, null);
    const reorder = (v) => (Array.isArray(v) ? v.map(reorder) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).reverse().map((k) => [k, reorder(v[k])])) : v);
    server.town = reorder(clone(town));
    server.stamp = '2026-12-21T01:00:00+00:00';
    expect(JSON.stringify(server.town)).not.toBe(JSON.stringify(town));
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(kinds()).toContain('record'));
    expect(row().settlement.powerStructure.factions.some((f) => nameOf(f) === 'Qx Bloc')).toBe(true);
  });
});
