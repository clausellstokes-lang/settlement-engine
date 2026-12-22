/** @vitest-environment jsdom */
/**
 * THE RENAME'S SAVE WHERE THE EYE'S DOOR REFUSES AN ADDRESS THE SAVED TOWN DOES NOT HOLD (RENAME 3, the chair's order on the database
 * half's eye door): the record is written first, then a hide is carried to its card's new address, which the saved town then holds. The
 * server here holds its own record, apart from the library's row, and its eye door refuses a card address its saved town holds no card at.
 */
import React from 'react';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor, within } from '@testing-library/react';

const server = vi.hoisted(() => ({ calls: /** @type {any[]} */ ([]), hides: /** @type {any} */ (null), town: /** @type {any} */ (null) }));
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()),
  saveWriteWaiting: () => false,
  persistSaveUpdate: async (_id, partial) => {
    server.town = JSON.parse(JSON.stringify(partial.settlement));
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
  const { readShareVeil, writeShareVeil, CARD_KINDS, parseVeilAddress } = await import('../../src/domain/display/galleryVeil.js');
  return { ...real, setDossierEye: async (_id, address, closed) => {
    // THE EYE'S DOOR REFUSES AN ADDRESS THE SAVED TOWN HOLDS NO CARD AT
    const p = parseVeilAddress(address);
    const held = p && p.type === 'card' && p.kind === 'faction'
      && server.town.powerStructure.factions.some((f) => CARD_KINDS.faction.idOf(f) === String(p.id));
    if (!held) { server.calls.push(['eye-refused', address]); throw new Error('no such card'); }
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
const newCard = (name) => `card:faction:${CARD_KINDS.faction.idOf({ faction: name })}`;
const row = () => useStore.getState().savedSettlements[0];
const kinds = () => server.calls.map(([k]) => k);
const pageOf = (container) => container.querySelector('[data-town-page="powers"]');

function seat(town, hides) {
  server.hides = hides;
  server.town = clone(town);
  act(() => {
    useStore.setState({ settlement: town, activeSaveId: 's1', [TOWN_EDIT_KEY]: null,
      savedSettlements: [{ id: 's1', name: town.name, timestamp: '2026-12-20T00:00:00.000Z', settlement: town, gallery_member_overrides: hides }],
      updateSavedSettlement: (id, partial) => {
        useStore.setState((st) => ({ savedSettlements: st.savedSettlements.map((r) => (String(r.id) === String(id) ? { ...r, ...partial } : r)) }));
        return { ok: true };
      } });
  });
}
const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 100)); });

beforeEach(() => { server.calls.length = 0; server.hides = null; server.town = null; });
afterEach(() => { cleanup(); act(() => { useStore.setState({ settlement: null, savedSettlements: [], activeSaveId: null, [TOWN_EDIT_KEY]: null }); }); });

describe('the rename\'s Save where the eye\'s door refuses an address the saved town does not hold', () => {
  test('the record is written first, then the hidden power\'s card is closed at its new address, and the page closes', async () => {
    const town = clone(MADE);
    const power = rivals(town)[0];
    seat(town, writeShareVeil(null, [{ address: cardOf(power), hidden: true }]));
    let closed = 0;
    const { container } = render(
      <EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true }}>
        <DossierRail name="Power" settlement={row().settlement}><TownAddingPage kind="powers" saveId="s1" onClose={() => { closed += 1; }} /></DossierRail>
      </EditKitContext.Provider>);
    fireEvent.change(within(pageOf(container)).getByRole('textbox', { name: nameOf(power) }), { target: { value: 'Qx Bloc' } });
    fireEvent.click([...container.querySelectorAll('.lk-dr__actions button')].find((b) => b.textContent === 'Save'));
    await waitFor(() => expect(closed).toBe(1));
    await settle();
    expect(kinds()).not.toContain('eye-refused'); // anchored: the same kinds are found to hold "record" on the line below
    expect(kinds()).toContain('record');
    expect(kinds().indexOf('eye')).toBeGreaterThan(kinds().indexOf('record'));
    expect(closedCardAddresses(server.hides).has(newCard('Qx Bloc'))).toBe(true);
    expect(closedCardAddresses(row().gallery_member_overrides).has(newCard('Qx Bloc'))).toBe(true);
    expect(useStore.getState()[TOWN_EDIT_KEY]).toBeNull();
  });
});
