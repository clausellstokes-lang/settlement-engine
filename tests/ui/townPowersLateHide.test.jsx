/** @vitest-environment jsdom */
/**
 * A HIDE WRITTEN AT A CARD'S OLD ADDRESS BETWEEN THE PRESS'S READ AND THE RECORD'S WRITE IS CARRIED TOO (RENAME 1, label S1): once the
 * record has landed the saved row is read again and every hide the first read did not hold is carried to its card's new address
 * before the page reports success; where that cannot be done the page stays, says it could not save, and the next press does it.
 */
import React from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor, within } from '@testing-library/react';

const server = vi.hoisted(() => ({ calls: [], hides: null, town: null, failWrites: 0, lostAnswers: 0, waiting: false, lateHide: null, failReadAt: 0, reads: 0, failEye: null }));
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()),
  saveWriteWaiting: () => server.waiting,
  persistSaveUpdate: async (_id, partial) => {
    if (server.failWrites > 0) { server.failWrites -= 1; server.calls.push(['record-failed']); return false; }
    // another device closes an eye at an old address while this write is on its way
    if (server.lateHide) {
      const { readShareVeil, writeShareVeil } = await import('../../src/domain/display/galleryVeil.js');
      const late = Array.isArray(server.lateHide) ? server.lateHide : [server.lateHide];
      server.hides = writeShareVeil(server.hides, [...readShareVeil(server.hides).deltas, ...late.map((address) => ({ address, hidden: true }))]);
      server.lateHide = null;
    }
    server.town = JSON.parse(JSON.stringify(partial.settlement));
    if (server.lostAnswers > 0) { server.lostAnswers -= 1; server.calls.push(['record-failed']); return false; }
    server.calls.push(['record']);
    return true;
  } }));
vi.mock('../../src/lib/saves.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, saves: { ...real.saves, read: async (id) => {
    server.calls.push(['read', String(id)]);
    server.reads += 1;
    if (server.failReadAt && server.reads === server.failReadAt) throw new Error('network');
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
    if (server.failEye === address && closed === true) throw new Error('network');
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

beforeEach(() => { server.calls.length = 0; server.hides = null; server.town = null; server.failWrites = 0; server.lostAnswers = 0; server.waiting = false; server.lateHide = null; server.failReadAt = 0; server.reads = 0; server.failEye = null; });
afterEach(() => { cleanup(); act(() => { useStore.setState({ settlement: null, savedSettlements: [], activeSaveId: null, [TOWN_EDIT_KEY]: null }); }); });

const pageOf = (container) => container.querySelector('[data-town-page="powers"]');
const shut = (hides) => closedCardAddresses(hides);

describe('a hide written at a card\'s old address between the read and the record is carried too', () => {
  test('ANCHOR: with no late hide the Save reads, writes the record, and the new address is not closed', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, null, null);
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(kinds()).toContain('record'));
    await settle();
    expect(shut(server.hides).has(`card:faction:${idOf('Qx Bloc')}`)).toBe(false);
  });

  test('a late hide of the renamed power\'s card is closed at the new address, on the server and in the library\'s row', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, null, null);
    server.lateHide = cardOf(power);
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(kinds()).toContain('record'));
    await settle();
    expect(shut(server.hides).has(`card:faction:${idOf('Qx Bloc')}`)).toBe(true);
    expect(shut(row().gallery_member_overrides).has(`card:faction:${idOf('Qx Bloc')}`)).toBe(true);
    expect(kinds().lastIndexOf('read')).toBeGreaterThan(kinds().indexOf('record'));
  });

  test('where the read after the record fails the page stays and says the hide is still owed; the next press carries the late hide', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, null, null);
    server.lateHide = cardOf(power);
    server.failReadAt = 2;
    let closed = 0;
    const { container } = render(
      <EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true }}>
        <DossierRail name="Power" settlement={row().settlement}><TownAddingPage kind="powers" saveId="s1" onClose={() => { closed += 1; }} /></DossierRail>
      </EditKitContext.Provider>);
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(pageOf(container).querySelector('[data-town-save-fault="hides_owed"]')).not.toBeNull());
    await settle();
    expect(closed).toBe(0);
    expect(shut(server.hides).has(`card:faction:${idOf('Qx Bloc')}`)).toBe(false);
    press(container);
    await waitFor(() => expect(closed).toBe(1));
    expect(shut(server.hides).has(`card:faction:${idOf('Qx Bloc')}`)).toBe(true);
    expect(kinds().filter((k) => k === 'record').length).toBe(1);
  });

  test('once the record has landed, a late carry that fails part way asks no address open', async () => {
    const town = clone(MADE);
    const [one, two] = rivals(town);
    seat(town, null, null);
    server.lateHide = [cardOf(one), cardOf(two)];
    server.failEye = `card:faction:${idOf('Qy Bloc')}`;
    const container = draw();
    await renameAndSave(container, [[nameOf(one), 'Qx Bloc'], [nameOf(two), 'Qy Bloc']]);
    await waitFor(() => expect(pageOf(container).querySelector('[data-town-save-fault]')).not.toBeNull());
    await settle();
    const after = server.calls.slice(kinds().indexOf('record'));
    expect(after.filter(([k, , closed]) => k === 'eye' && closed === true).length).toBeGreaterThan(0);
    expect(after.filter(([k, , closed]) => k === 'eye' && closed === false)).toEqual([]);
  });

  test('once the record has landed and a hide is still owed, the page says so, Cancel asks, and the names cannot be changed', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, null, null);
    server.lateHide = cardOf(power);
    server.failReadAt = 2;
    let closed = 0;
    const { container } = render(
      <EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true }}>
        <DossierRail name="Power" settlement={row().settlement}><TownAddingPage kind="powers" saveId="s1" onClose={() => { closed += 1; }} /></DossierRail>
      </EditKitContext.Provider>);
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(pageOf(container).querySelector('[data-town-save-fault="hides_owed"]')).not.toBeNull());
    expect(pageOf(container).querySelector('[data-town-save-fault]').textContent)
      .toBe('Saved. A hidden power is not yet hidden under its new name. Press \u201cSave\u201d again to finish.');
    for (const field of pageOf(container).querySelectorAll('textarea')) expect(field.disabled).toBe(true);
    fireEvent.click([...container.querySelectorAll('.lk-dr__actions button')].find((b) => b.textContent === 'Cancel'));
    await settle();
    expect(closed).toBe(0);
    expect(document.querySelector('[data-question]')).not.toBeNull();
  });

  test('once the record has landed and a hide is still owed, leaving asks in words that say the town is saved and the hide is not', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, null, null);
    server.lateHide = cardOf(power);
    server.failReadAt = 2;
    let closed = 0;
    const { container } = render(
      <EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true }}>
        <DossierRail name="Power" settlement={row().settlement}><TownAddingPage kind="powers" saveId="s1" onClose={() => { closed += 1; }} /></DossierRail>
      </EditKitContext.Provider>);
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(pageOf(container).querySelector('[data-town-save-fault="hides_owed"]')).not.toBeNull());
    fireEvent.click([...container.querySelectorAll('.lk-dr__actions button')].find((b) => b.textContent === 'Cancel'));
    await settle();
    const dialog = document.querySelector('[data-question]');
    expect(dialog).not.toBeNull();
    expect(dialog.textContent).toContain('Leave before the power is hidden?');
    expect(dialog.textContent).toContain('Your settlement is saved, but the power you hid is not yet hidden under its new name.');
    expect(dialog.textContent).not.toContain('Leave this page?'); // anchored: the same dialog is found to hold the owed-hide question above
    expect(dialog.textContent).not.toContain('Your changes are not saved and will be lost.'); // anchored: the same dialog is found to hold the owed-hide question above
    const buttons = [...dialog.querySelectorAll('button')].map((b) => b.textContent);
    expect(buttons).toContain('Stay');
    expect(buttons).toContain('Leave anyway');
    expect(buttons).not.toContain('Discard changes'); // anchored: the same buttons are found to hold "Stay" above
    expect(buttons).not.toContain('Keep editing'); // anchored: the same buttons are found to hold "Stay" above
    expect(closed).toBe(0);
  });

  test('a late field hide at a card\'s old address closes the card at its new address, and the carry is done', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, null, null);
    server.lateHide = `field:faction:${CARD_KINDS.faction.idOf(power)}:description`;
    let closed = 0;
    const { container } = render(
      <EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true }}>
        <DossierRail name="Power" settlement={row().settlement}><TownAddingPage kind="powers" saveId="s1" onClose={() => { closed += 1; }} /></DossierRail>
      </EditKitContext.Provider>);
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(closed).toBe(1));
    expect(shut(server.hides).has(`card:faction:${idOf('Qx Bloc')}`)).toBe(true);
    expect(shut(row().gallery_member_overrides).has(`card:faction:${idOf('Qx Bloc')}`)).toBe(true);
  });
});
