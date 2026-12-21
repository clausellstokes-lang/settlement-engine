/** @vitest-environment jsdom */
/**
 * THE SAVE OF A RENAME WHEN AN EYE'S WRITE FAILS PART WAY (RENAME 1, label S3; re-aimed to the record-first Save by the chair's named
 * change): the record is written, the page says a hide is still owed, the library's row holds what the server holds; the next press
 * carries them all.
 */
import React from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor, within } from '@testing-library/react';

const server = vi.hoisted(() => ({ calls: [], hides: null, town: null, failWrites: 0, lostAnswers: 0, waiting: false, eyeWrites: 0, failEyeAt: 0 }));
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()),
  saveWriteWaiting: () => server.waiting,
  persistSaveUpdate: async (_id, partial) => {
    if (server.failWrites > 0) { server.failWrites -= 1; server.calls.push(['record-failed']); return false; }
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
    return row ? { ...row, settlement: JSON.parse(JSON.stringify(server.town)), gallery_member_overrides: server.hides } : null;
  } } };
});
vi.mock('../../src/lib/dossierEdits.js', async (importOriginal) => {
  const real = await importOriginal();
  const { readShareVeil, writeShareVeil } = await import('../../src/domain/display/galleryVeil.js');
  return { ...real, setDossierEye: async (_id, address, closed) => {
    server.eyeWrites += 1;
    if (server.failEyeAt && server.eyeWrites === server.failEyeAt) { server.calls.push(['eye-failed', address, closed]); throw new Error('refused'); }
    server.calls.push(['eye', address, closed]);
    // as the server writes a card's eye: closed, its one writing; opened, no writing of it left
    server.hides = writeShareVeil(server.hides, [...readShareVeil(server.hides).deltas.filter((d) => d.address !== address), ...(closed === true ? [{ address, hidden: true }] : [])]);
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

beforeEach(() => { server.calls.length = 0; server.hides = null; server.town = null; server.failWrites = 0; server.lostAnswers = 0; server.waiting = false; server.eyeWrites = 0; server.failEyeAt = 0; });
afterEach(() => { cleanup(); act(() => { useStore.setState({ settlement: null, savedSettlements: [], activeSaveId: null, [TOWN_EDIT_KEY]: null }); }); });

const pageOf = (container) => container.querySelector('[data-town-page="powers"]');
const shut = (hides) => [...closedCardAddresses(hides)].sort();

/** A power with its card hidden, and its quarrel's card hidden: a rename carries two hides. */
function twoHides() {
  const town = clone(MADE);
  const [power, other] = rivals(town);
  town.conflicts = [{ parties: [nameOf(power), nameOf(other)], issue: 'the weir', description: 'A quarrel over the weir and its mill.' }];
  const hides = writeShareVeil(null, [{ address: cardOf(power), hidden: true }, { address: `card:conflict:${CARD_KINDS.conflict.idOf(town.conflicts[0])}`, hidden: true }]);
  return { town, power, hides };
}

describe('the Save of a rename when an eye\'s write fails part way', () => {
  test('ANCHOR: with no failure the two hides are carried and the record written', async () => {
    const { town, power, hides } = twoHides();
    seat(town, hides, hides);
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(kinds()).toContain('record'));
    expect(shut(server.hides).length).toBe(4);
  });

  test('the second eye failing: the record is written, the hide is said to be owed, the library\'s row holds what the server holds', async () => {
    const { town, power, hides } = twoHides();
    seat(town, hides, hides);
    server.failEyeAt = 2;
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(pageOf(container).querySelector('[data-town-save-fault="hides_owed"]')).not.toBeNull());
    await settle();
    expect(kinds()).toContain('record');
    expect(shut(server.hides)).toHaveLength(3);
    expect(shut(row().gallery_member_overrides)).toEqual(shut(server.hides));
    expect(useStore.getState()[TOWN_EDIT_KEY]).toBeNull();
  });

  test('the press after it carries both hides and writes the record', async () => {
    const { town, power, hides } = twoHides();
    seat(town, hides, hides);
    server.failEyeAt = 2;
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(pageOf(container).querySelector('[data-town-save-fault="hides_owed"]')).not.toBeNull());
    await settle();
    press(container);
    await waitFor(() => expect(shut(server.hides).length).toBe(4));
    expect(kinds().filter((k) => k === 'record')).toHaveLength(1);
    expect(shut(row().gallery_member_overrides)).toEqual(shut(server.hides));
  });
});
