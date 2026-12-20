/** @vitest-environment jsdom */
/**
 * THE HIDES A RENAME CARRIES, ON THE TOWN'S POWERS PAGE (TOWN SECOND 7, unit 6; the chair's ruling of 19:24 UTC, amended at 19:41 UTC):
 * a power the maker hid by its eye, renamed by the page, stays hidden under its new name: the card address the served record gives it
 * (the record made public-safe, as a shared page and the live party page are served it) is closed in the row's hides, which the
 * server reads to cut a closed card;
 * the same for a quarrel it is party to; two renames in one Save; the hides are written first and awaited, the record after; a hides
 * write that fails refuses the Save, writes no record and keeps the working copy; an eye moved since the page opened is kept.
 */
import React from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor, within } from '@testing-library/react';

const order = vi.hoisted(() => ({ calls: [], failEye: false }));
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()),
  persistSaveUpdate: async () => { order.calls.push(['record']); return true; } }));
vi.mock('../../src/lib/dossierEdits.js', async (importOriginal) => {
  const real = await importOriginal();
  const { useStore } = await import('../../src/store/index.js');
  const { readShareVeil, writeShareVeil } = await import('../../src/domain/display/galleryVeil.js');
  return { ...real, setDossierEye: async (id, address, closed) => {
    order.calls.push(['eye', address, closed]);
    if (order.failEye) throw new Error('refused');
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
import { projectShareVeil, writeShareVeil, CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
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

beforeEach(() => { order.calls.length = 0; order.failEye = false; });
afterEach(() => { cleanup(); act(() => { useStore.setState({ settlement: null, savedSettlements: [], activeSaveId: null, [TOWN_EDIT_KEY]: null }); }); });

describe('the town\'s powers page carries the eye\'s hides across a rename', () => {
  test('a power hidden by its eye stays hidden under its new name; the hides are written before the record', async () => {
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
    expect(kinds.lastIndexOf('eye')).toBeLessThan(kinds.indexOf('record'));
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

  test('a hides write that fails refuses the Save: no record is written, the working copy is kept, the refusal is said', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, writeShareVeil(null, [{ address: cardOf(power), hidden: true }]));
    order.failEye = true;
    const container = draw();
    const before = JSON.stringify(row().settlement);
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    const page = container.querySelector('[data-town-page="powers"]');
    await waitFor(() => expect(page.querySelector('[data-town-refusal="hides_not_carried"]')).not.toBeNull());
    expect(order.calls.some(([k]) => k === 'record')).toBe(false);
    expect(JSON.stringify(row().settlement)).toBe(before);
    expect(useStore.getState()[TOWN_EDIT_KEY]?.steps?.length).toBe(1);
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

  /** @param {HTMLElement} container @param {string} power */
  async function refused(container, power) {
    const page = container.querySelector('[data-town-page="powers"]');
    await waitFor(() => expect(page.querySelector('[data-town-refusal="hidden_details"]')).not.toBeNull());
    expect(page.querySelector('[data-town-refusal]').textContent).toBe(`Show the hidden details of ${power} before renaming it.`);
    expect(order.calls).toEqual([]); // no eye write, no record
    expect(useStore.getState()[TOWN_EDIT_KEY]?.steps?.length ?? 0).toBe(0); // no step taken
  }

  test.each(['members', 'goals', 'conflicts', 'description'])('a hide of the power\'s %s field refuses the Save in place: no step, no eye, no record', async (field) => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, writeShareVeil(null, [{ address: `field:faction:${CARD_KINDS.faction.idOf(power)}:${field}`, hidden: true }]));
    const container = draw();
    const before = JSON.stringify(row());
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await refused(container, nameOf(power));
    expect(JSON.stringify(row())).toBe(before);
  });

  test('a field hide on a quarrel the power is party to (its id compound of the parties\' names) refuses the Save', async () => {
    const town = clone(MADE);
    const [power, other] = rivals(town);
    const conflict = { parties: [nameOf(power), nameOf(other)], issue: 'the weir', description: 'A quarrel over the weir and its mill.' };
    town.conflicts = [conflict];
    seat(town, writeShareVeil(null, [{ address: `field:conflict:${CARD_KINDS.conflict.idOf(conflict)}:description`, hidden: true }]));
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await refused(container, nameOf(power));
  });

  test('a shown exception alone does not refuse (it falls back to the default, which hides more): the Save goes through', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, writeShareVeil(null, [{ address: `field:faction:${CARD_KINDS.faction.idOf(power)}:description`, hidden: false }]));
    const container = draw();
    await renameAndSave(container, [[nameOf(power), 'Qx Bloc']]);
    await waitFor(() => expect(order.calls.some(([k]) => k === 'record')).toBe(true));
    expect(row().settlement.powerStructure.factions.some((f) => nameOf(f) === 'Qx Bloc')).toBe(true);
  });
});
