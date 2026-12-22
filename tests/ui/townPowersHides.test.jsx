/** @vitest-environment jsdom */
/**
 * THE HIDES A RENAME CARRIES, ON THE TOWN'S POWERS PAGE (TOWN SECOND 7, unit 6; the chair's ruling of 19:24 UTC, amended at 19:41 UTC):
 * a power the maker hid by its eye, renamed by the page, stays hidden under its new name: the card address the served record gives it
 * (the record made public-safe, as a shared page and the live party page are served it) is closed in the row's hides, which the
 * server reads to cut a closed card;
 * the same for a quarrel it is party to; two renames in one Save; the record is written first, the hides after it; a hides
 * write that fails leaves the record written and the hides owed, and the next press carries them; an eye moved since the page opened is kept.
 * THE SAVE MOVES NO KEY THAT HOLDS A WRITING IT CANNOT MOVE WHOLE, AND LANDS ON NO WRITING THAT SHOWS (the chair's rulings of 20:55,
 * 21:02 and 21:13 UTC): the keys from the raw record, over every rename step of the working copy, on every press.
 */
import React from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor, within } from '@testing-library/react';

const order = vi.hoisted(() => ({ calls: [], failEye: false, emptyEye: false, failRecord: false, failRead: false }));
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()),
  persistSaveUpdate: async () => {
    // a record write the server refuses: the row read after it fails too, so the Save is told could-not-save and keeps its step
    if (order.failRecord) { order.failRecord = false; order.failRead = true; order.calls.push(['record-failed']); return false; }
    order.calls.push(['record']);
    return true;
  } }));
// the one saved row, read fresh at each press of Save (TOWN SECOND 8, unit 7 (c)): here the saved row is the store's own
vi.mock('../../src/lib/saves.js', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, saves: { ...real.saves, read: async (id) => {
    if (order.failRead) { order.failRead = false; throw new Error('offline'); }
    const { useStore } = await import('../../src/store/index.js');
    return useStore.getState().savedSettlements.find((r) => String(r.id) === String(id)) || null;
  } } };
});
vi.mock('../../src/lib/dossierEdits.js', async (importOriginal) => {
  const real = await importOriginal();
  const { useStore } = await import('../../src/store/index.js');
  const { readShareVeil, writeShareVeil } = await import('../../src/domain/display/galleryVeil.js');
  return { ...real, setDossierEye: async (id, address, closed) => {
    order.calls.push(['eye', address, closed]);
    if (order.failEye) throw new Error('refused');
    if (order.emptyEye) return {}; // an answer that does not show the address closed
    const row = useStore.getState().savedSettlements.find((r) => String(r.id) === String(id));
    const ov = row?.gallery_member_overrides ?? null;
    return writeShareVeil(ov, [...readShareVeil(ov).deltas.filter((d) => d.address !== address), { address, hidden: closed === true }]);
  } };
});

import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { useStore } from '../../src/store/index.js';
import { TOWN_EDIT_KEY } from '../../src/store/townEditSession.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil, CARD_KINDS, curateModelFor, galleryPayloadFor } from '../../src/domain/display/galleryVeil.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { closedCardAddresses } from '../../src/components/editKit/editKitState.js';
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
const cardOf = (power) => `card:faction:${CARD_KINDS.faction.idOf(power)}`;
/** The record a shared page is served from, made public-safe under the row's hides (the security case's own road). */
const served = (rec, ov) => projectShareVeil(toPublicSafe(rec, { full: false, memberOverrides: ov }), ov);
const row = () => useStore.getState().savedSettlements[0];

/** @param {any} town @param {any} ov */
function seat(town, ov) {
  act(() => {
    useStore.setState({ settlement: town, activeSaveId: 's1', [TOWN_EDIT_KEY]: null,
      savedSettlements: [{ id: 's1', name: town.name, timestamp: '2026-12-20T00:00:00.000Z', settlement: town, gallery_member_overrides: ov }],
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
/** @param {HTMLElement} container @param {Array<[string, string]>} pairs */
async function renameAndSave(container, pairs) {
  const page = container.querySelector('[data-town-page="powers"]');
  for (const [from, to] of pairs) fireEvent.change(within(page).getByRole('textbox', { name: from }), { target: { value: to } });
  fireEvent.click([...container.querySelectorAll('.lk-dr__actions button')].find((b) => b.textContent === 'Save'));
}

beforeEach(() => { order.calls.length = 0; order.failEye = false; order.emptyEye = false; order.failRecord = false; order.failRead = false; });
afterEach(() => { cleanup(); act(() => { useStore.setState({ settlement: null, savedSettlements: [], activeSaveId: null, [TOWN_EDIT_KEY]: null }); }); });

describe('the town\'s powers page carries the eye\'s hides across a rename', () => {
  test('a power hidden by its eye stays hidden under its new name; the hides are written after the record', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    const ov = writeShareVeil(null, [{ address: cardOf(power), hidden: true }]);
    seat(town, ov);
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(order.calls.some(([k]) => k === 'record')).toBe(true));
    const after = row();
    const renamed = after.settlement.powerStructure.factions.find((f) => nameOf(f) === 'Qx Bloc');
    expect(renamed).toBeTruthy();
    const shut = closedCardAddresses(after.gallery_member_overrides);
    const servedRow = served(after.settlement, after.gallery_member_overrides).powerStructure.factions.find((f) => nameOf(f) === 'Qx Bloc');
    expect(servedRow, 'anchored: the served record holds the renamed power').toBeTruthy();
    expect(shut.has(cardOf(servedRow))).toBe(true);
    expect(cardOf(servedRow)).toBe(cardOf(renamed));
    const kinds = order.calls.map(([k]) => k);
    expect(kinds.indexOf('eye')).toBeGreaterThan(kinds.indexOf('record'));
  });

  test('a quarrel the renamed power is party to stays hidden under its new address', async () => {
    const town = clone(MADE);
    const [power, other] = rivals(town);
    const conflict = { parties: [nameOf(power), nameOf(other)], issue: 'the weir', description: 'A quarrel over the weir and its mill.' };
    town.conflicts = [conflict];
    const ov = writeShareVeil(null, [{ address: `card:conflict:${CARD_KINDS.conflict.idOf(conflict)}`, hidden: true }]);
    seat(town, ov);
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(order.calls.some(([k]) => k === 'record')).toBe(true));
    const after = row();
    const moved = after.settlement.conflicts[0];
    expect(moved.parties).toContain('Qx Bloc');
    const shut = closedCardAddresses(after.gallery_member_overrides);
    expect(shut.has(`card:conflict:${CARD_KINDS.conflict.idOf(moved)}`)).toBe(true);
    const servedQuarrel = (served(after.settlement, after.gallery_member_overrides).conflicts || []).find((c) => (c.parties || []).includes('Qx Bloc'));
    expect(servedQuarrel, 'anchored: the served record holds the quarrel').toBeTruthy();
    expect(shut.has(`card:conflict:${CARD_KINDS.conflict.idOf(servedQuarrel)}`)).toBe(true);
  });

  test('two renames in one Save carry both hides', async () => {
    const town = clone(MADE);
    const [a, b] = rivals(town);
    seat(town, writeShareVeil(null, [{ address: cardOf(a), hidden: true }, { address: cardOf(b), hidden: true }]));
    const container = draw();
    await renameAndSave(container, [[nameOf(a), 'Qa Bloc'], [nameOf(b), 'Qb Bloc']]);
    await waitFor(() => expect(order.calls.some(([k]) => k === 'record')).toBe(true));
    const after = row();
    const shut = closedCardAddresses(after.gallery_member_overrides);
    for (const n of ['Qa Bloc', 'Qb Bloc']) expect(shut.has(cardOf(after.settlement.powerStructure.factions.find((f) => nameOf(f) === n)))).toBe(true);
  });

  test('a hides write that answers empty leaves the record written and the hides owed, which the page says; the next press carries them', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, writeShareVeil(null, [{ address: cardOf(power), hidden: true }]));
    order.emptyEye = true;
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    const page = container.querySelector('[data-town-page="powers"]');
    await waitFor(() => expect(page.querySelector('[data-town-save-fault="hides_owed"]')).not.toBeNull());
    expect(order.calls.some(([k]) => k === 'record')).toBe(true);
    expect(row().settlement.powerStructure.factions.some((f) => nameOf(f) === 'Qx Bloc')).toBe(true);
    order.emptyEye = false;
    fireEvent.click([...container.querySelectorAll('.lk-dr__actions button')].find((b) => b.textContent === 'Save'));
    await waitFor(() => expect(closedCardAddresses(row().gallery_member_overrides).has(cardOf({ faction: 'Qx Bloc' }))).toBe(true));
    expect(order.calls.filter(([k]) => k === 'record')).toHaveLength(1);
  });

  test('a hides write that fails leaves the record written and the hides owed, which the page says; the next press carries them', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, writeShareVeil(null, [{ address: cardOf(power), hidden: true }]));
    order.failEye = true;
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    const page = container.querySelector('[data-town-page="powers"]');
    await waitFor(() => expect(page.querySelector('[data-town-save-fault="hides_owed"]')).not.toBeNull());
    expect(order.calls.some(([k]) => k === 'record')).toBe(true);
    expect(row().settlement.powerStructure.factions.some((f) => nameOf(f) === 'Qx Bloc')).toBe(true);
    order.failEye = false;
    fireEvent.click([...container.querySelectorAll('.lk-dr__actions button')].find((b) => b.textContent === 'Save'));
    await waitFor(() => expect(closedCardAddresses(row().gallery_member_overrides).has(cardOf({ faction: 'Qx Bloc' }))).toBe(true));
    expect(order.calls.filter(([k]) => k === 'record')).toHaveLength(1);
  });

  test('an eye moved since the page opened is kept', async () => {
    const town = clone(MADE);
    const [power, other] = rivals(town);
    seat(town, writeShareVeil(null, [{ address: cardOf(power), hidden: true }]));
    const container = draw();
    act(() => { useStore.getState().updateSavedSettlement('s1', { gallery_member_overrides: writeShareVeil(row().gallery_member_overrides, [
      { address: cardOf(power), hidden: true }, { address: cardOf(other), hidden: true }]) }); });
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(order.calls.some(([k]) => k === 'record')).toBe(true));
    const shut = closedCardAddresses(row().gallery_member_overrides);
    expect(shut.has(cardOf(other))).toBe(true);
    expect(shut.has(cardOf(row().settlement.powerStructure.factions.find((f) => nameOf(f) === 'Qx Bloc')))).toBe(true);
  });

  /** The refusal said in place: no eye written, no record written, the working copy kept. @param {HTMLElement} container @param {string} power */
  async function refused(container, power) {
    const page = container.querySelector('[data-town-page="powers"]');
    await waitFor(() => expect(page.querySelector('[data-town-refusal="shared_details"]')).not.toBeNull());
    expect(page.querySelector('[data-town-refusal]').textContent).toBe(`${power} cannot be renamed while one of its details is hidden or shown on its own.`);
    expect(order.calls).toEqual([]);
    expect(useStore.getState()[TOWN_EDIT_KEY]?.steps?.length ?? 0).toBeGreaterThan(0);
  }
  const idOf = (name) => CARD_KINDS.faction.idOf({ faction: name });
  const press = (container) => fireEvent.click([...container.querySelectorAll('.lk-dr__actions button')].find((b) => b.textContent === 'Save'));

  test.each(['members', 'goals', 'conflicts', 'description', 'capture', 'zzLiteral'])('a writing of the power\'s %s field refuses the Save in place', async (field) => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, writeShareVeil(null, [{ address: `field:faction:${idOf(nameOf(power))}:${field}`, hidden: true }]));
    const container = draw();
    const before = JSON.stringify(row().settlement);
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await refused(container, nameOf(power));
    expect(JSON.stringify(row().settlement)).toBe(before);
  });

  test.each(['stakes', 'description', 'hooks'])('a writing of the %s field of a quarrel the power is party to refuses the Save', async (field) => {
    const town = clone(MADE);
    const [power, other] = rivals(town);
    const conflict = { parties: [nameOf(power), nameOf(other)], issue: 'the weir', description: 'A quarrel over the weir and its mill.' };
    town.conflicts = [conflict];
    seat(town, writeShareVeil(null, [{ address: `field:conflict:${CARD_KINDS.conflict.idOf(conflict)}:${field}`, hidden: true }]));
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await refused(container, nameOf(power));
  });

  test.each([
    ['a shown card writing at the old id', (n) => `card:faction:${idOf(n)}`],
    ['a shown field writing at the old id', (n) => `field:faction:${idOf(n)}:description`],
    ['a shown card writing at the new id', () => `card:faction:${idOf('Qx Bloc')}`],
    ['a shown field writing at the new id', () => `field:faction:${idOf('Qx Bloc')}:description`],
  ])('%s refuses the Save', async (_why, at) => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, writeShareVeil(null, [{ address: at(nameOf(power)), hidden: false }]));
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await refused(container, nameOf(power));
  });

  test('a hide already at the new address does not refuse: the card hide is carried onto it and reads closed', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, writeShareVeil(null, [{ address: cardOf(power), hidden: true }, { address: `card:faction:${idOf('Qx Bloc')}`, hidden: true }]));
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(order.calls.some(([k]) => k === 'record')).toBe(true));
    expect(closedCardAddresses(row().gallery_member_overrides).has(`card:faction:${idOf('Qx Bloc')}`)).toBe(true);
  });

  test('the second press after a refusal refuses again, with nothing typed', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, writeShareVeil(null, [{ address: `field:faction:${idOf(nameOf(power))}:description`, hidden: true }]));
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await refused(container, nameOf(power));
    press(container);
    await act(async () => { await new Promise((r) => setTimeout(r, 100)); });
    await refused(container, nameOf(power));
  });

  test('a two-step chain in one working copy (A to B, then B to C) refuses on the first step\'s writing', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, writeShareVeil(null, [{ address: `field:faction:${idOf(nameOf(power))}:goals`, hidden: true }]));
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qb Bloc']]);
    await refused(container, nameOf(power));
    await renameAndSave(container, [['Qb Bloc', 'Qc Bloc']]);
    await act(async () => { await new Promise((r) => setTimeout(r, 100)); });
    await refused(container, nameOf(power));
    expect(useStore.getState()[TOWN_EDIT_KEY].steps.length).toBe(2);
  });

  test('a HIDDEN power holding a card hide and a field hide: refused on the field hide, nothing left behind', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    power.hidden = true;
    seat(town, writeShareVeil(null, [{ address: cardOf(power), hidden: true }, { address: `field:faction:${idOf(nameOf(power))}:members`, hidden: true }]));
    const container = draw();
    const before = JSON.stringify(row());
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await refused(container, nameOf(power));
    expect(JSON.stringify(row())).toBe(before);
  });

  test('A to B, then B to A, on a power with a card hide, SAVES; the hide reads closed at A, and B, a name no saved town held, is closed nowhere', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    const A = nameOf(power);
    seat(town, writeShareVeil(null, [{ address: cardOf(power), hidden: true }]));
    const container = draw();
    order.failRecord = true; // the first press takes its step and its record write is refused: the step stays in the working copy
    await renameAndSave(container, [[A, 'Qb Bloc']]);
    const page = container.querySelector('[data-town-page="powers"]');
    await waitFor(() => expect(page.querySelector('[data-town-save-fault="save_failed"]')).not.toBeNull());
    order.calls.length = 0;
    await renameAndSave(container, [['Qb Bloc', A]]);
    await waitFor(() => expect(order.calls.some(([k]) => k === 'record')).toBe(true));
    const shut = closedCardAddresses(row().gallery_member_overrides);
    expect(shut.has(`card:faction:${idOf(A)}`)).toBe(true);
    expect(shut.has(`card:faction:${idOf('Qb Bloc')}`)).toBe(false);
    expect(row().settlement.powerStructure.factions.some((f) => nameOf(f) === A)).toBe(true);
  });

  test.each([['a power\'s card', 'throw'], ['a power\'s card', 'empty'], ['a quarrel\'s card', 'throw'], ['a quarrel\'s card', 'empty']])(
    'A HIDE CARRIED BY ONE RENAME STEP STAYS CARRIED THROUGH EVERY LATER STEP: %s, the first press refused by %s (throw: the saved row\'s fresh read throwing, offline; empty: the record write answering false)', async (what, how) => {
      const town = clone(MADE);
      const [power, other] = rivals(town);
      const A = nameOf(power);
      const quarrel = what !== 'a power\'s card';
      if (quarrel) town.conflicts = [{ parties: [A, nameOf(other)], issue: 'the weir', description: 'A quarrel over the weir and its mill.' }];
      const hide = quarrel ? `card:conflict:${CARD_KINDS.conflict.idOf(town.conflicts[0])}` : cardOf(power);
      seat(town, writeShareVeil(null, [{ address: hide, hidden: true }]));
      const container = draw();
      // throw: the fresh read at the first press throws (offline), refused before the record; empty: the record write answers false
      if (how === 'throw') order.failRead = true; else order.failRecord = true;
      await renameAndSave(container, [[A, 'Qb Bloc']]);
      const page = container.querySelector('[data-town-page="powers"]');
      await waitFor(() => expect(page.querySelector(how === 'throw' ? '[data-town-refusal="save_failed"]' : '[data-town-save-fault="save_failed"]')).not.toBeNull());
      order.calls.length = 0;
      await renameAndSave(container, [['Qb Bloc', 'Qc Bloc']]);
      await waitFor(() => expect(order.calls.some(([k]) => k === 'record')).toBe(true));
      const after = row().settlement;
      const shut = closedCardAddresses(row().gallery_member_overrides);
      const now = quarrel ? `card:conflict:${CARD_KINDS.conflict.idOf(after.conflicts[0])}` : cardOf(after.powerStructure.factions.find((f) => nameOf(f) === 'Qc Bloc'));
      expect(shut.has(now), `${now} closed`).toBe(true);
    });

  test('A CARD\'S HIDE FOLLOWS THE CARD UNDER EVERY NAME IT IS SHOWN BY: a power drawn for visitors under another id, its description and its quarrel\'s hidden on the curate screen, renamed: refused, nothing written', async () => {
    const base = { name: 'Saltford', tier: 'town',
      powerStructure: { factions: [
        { faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council meets weekly.' },
        { faction: 'Thornwood Compact', category: 'criminal', power: 20, hidden: true, desc: 'It keeps its counsel.' },
        { faction: 'Rope Guild', category: 'economic', power: 20, desc: 'They coil hemp by the quay at dawn.' }] },
      conflicts: [{ parties: ['Rope Guild', 'Town Council'], issue: 'the tolls', stakes: 'the quay', description: 'A quarrel over the hemp quay tolls.' }],
      institutions: [], npcs: [] };
    const first = applyTownChange({ id: 's', name: 'Saltford', settlement: base }, { kind: 'rename-powers', renames: [['Rope Guild', 'Thornwood Compact Loyalists']] });
    expect(first.ok, first.code).toBe(true);
    const town = first.town.settlement;
    const cards = curateModelFor(galleryPayloadFor(town, { shareDm: false }), []).sections.flatMap((x) => x.cards);
    const eyes = [cards.find((c) => c.kind === 'faction' && /loyalists/i.test(String(c.name))), cards.find((c) => c.kind === 'conflict')]
      .map((c) => c.eyes.find((e) => e.field === 'description').address);
    seat(town, writeShareVeil(null, eyes.map((address) => ({ address, hidden: true }))));
    const container = draw();
    const before = JSON.stringify(row());
    await renameAndSave(container, [['Thornwood Compact Loyalists', 'Qx Wardens']]);
    await refused(container, 'Thornwood Compact Loyalists');
    expect(JSON.stringify(row())).toBe(before);
  });
});
