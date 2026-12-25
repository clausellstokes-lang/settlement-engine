/** @vitest-environment jsdom */
/**
 * THE PROJECTION ON THE PAGE OF WHO A HOUSE BACKS (TOWN SECOND 6, unit 5): drawn under "What changes" in the page's aside, nothing
 * before a change; while a slider has moved, the lines are the pure module's for the working town against the pure door's answer for
 * the held split; nothing is written until Save.
 *
 * (THE SLIDERS ON THE PAGE OF WHO A HOUSE BACKS (TOWN SECOND 5, unit 3; the owner's words of 2026-12-20, 13:14 UTC: "sliders for each
 * if multiple that cumulatively add up to 100 percent ... every power is listed by default and anything over 0 percent gets backed").
 * The rule (townPages/backsSliders.js): whole points; the others above nought give way or take up in proportion, by the largest
 * remainder; a power at nought never moves by itself; the lone backer cannot be lowered by itself. The control is the Create page's own
 * slider, a native range moved by the arrow keys a point at a time.
 */
import React, { useState } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, within } from '@testing-library/react';

vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()), persistSaveUpdate: async () => true }));

import { backsProjection } from '../../src/components/townPages/backsProjection.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { useStore } from '../../src/store/index.js';

describe('the projection on the page', () => {
  const TOWN = () => ({
    id: 'settlement.backs', name: 'Orderby', tier: 'village', population: 300,
    institutions: [{ name: 'Salt works', category: 'Economy' }],
    powerStructure: { factions: [
      { faction: 'Merchant Council', category: 'merchant', power: 50 },
      { faction: 'Town Council', category: 'government', power: 35, isGoverning: true },
      { faction: 'Temple of Dawn', category: 'religious', power: 15 },
    ] },
  });
  function Page() {
    const [open, setOpen] = useState(true);
    const settlement = useStore((s) => s.savedSettlements?.[0]?.settlement || null);
    return (
      <EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true }}>
        <DossierRail name="Institutions" settlement={settlement}>
          {open ? <TownAddingPage kind="backs:Salt works" saveId="s1" onClose={() => setOpen(false)} /> : <p>closed</p>}
        </DossierRail>
      </EditKitContext.Provider>
    );
  }
  beforeEach(() => {
    act(() => {
      const settlement = TOWN();
      useStore.setState({ settlement, activeSaveId: 's1', townEdit: null,
        savedSettlements: [{ id: 's1', name: settlement.name, timestamp: '2026-12-20T00:00:00.000Z', settlement }],
        updateSavedSettlement: (id, partial) => {
          useStore.setState((st) => ({ savedSettlements: st.savedSettlements.map((r) => (String(r.id) === String(id) ? { ...r, ...partial } : r)) }));
          return { ok: true };
        } });
    });
  });
  afterEach(() => { cleanup(); act(() => { useStore.setState({ settlement: null, savedSettlements: [], activeSaveId: null, townEdit: null }); }); });
  const values = (page) => [...page.querySelectorAll('input[type="range"]')].map((s) => Number(s.value));
  const readings = (page) => [...page.querySelectorAll('[data-town-choice] .cr-val')].map((s) => s.textContent);

  const lines = (page) => [...page.querySelectorAll('[data-town-follows="powers"] .tp-changes__run')].map((p) => p.textContent);

  test('nothing is drawn before a change; a move draws the module\'s lines for the held split; nothing is written', () => {
    const { container } = render(<Page />);
    const page = container.querySelector('[data-town-page="backs"]');
    expect(page.querySelector('[data-town-projection]')).toBeNull();
    expect(page.querySelector('.tp-pick').textContent).toBe('What changesNothing changes yet.');
    fireEvent.change(within(page).getByRole('slider', { name: 'Town Council' }), { target: { value: '0' } });
    // RE-AIMED (WHAT CHANGES, 2026-12-25): the heading stands from the start, as on every page, with "Nothing changes yet." under it before a move
    expect(page.querySelector('.tp-pick .tp-changes__head')?.textContent).toBe('What changes');
    expect(page.querySelector('[data-town-nothing-chosen]')).toBeNull();
    const town = useStore.getState().savedSettlements[0].settlement;
    const answer = applyTownChange({ id: 's1', name: town.name, settlement: town }, { kind: 'set-backs', house: 'Salt works', split: [['Merchant Council', 100], ['Temple of Dawn', 0], ['Town Council', 0]] });
    expect(answer.ok).toBe(true);
    const want = backsProjection(town, answer.town.settlement);
    expect(want.length).toBeGreaterThan(0);
    expect(lines(page)).toEqual(want);
    expect(lines(page).some((l) => /leads/i.test(l))).toBe(false);
    expect(useStore.getState().savedSettlements[0].settlement.institutions[0]._userEdits).toBeUndefined();
    // moved back to the split as read: nothing drawn again
    fireEvent.change(within(page).getByRole('slider', { name: 'Town Council' }), { target: { value: '50' } });
    // RE-AIMED 2026-12-23 (RUN 9, 81215189b0, R126: every major power for every settlement on this page): Arcane, Artisans, Manor, Merchant Council, Military, Organized Crime, Temple of Dawn, Town Council
    expect(values(page)).toEqual([0, 0, 0, 50, 0, 0, 0, 50]);
    expect(page.querySelector('[data-town-projection]')).toBeNull();
  });
});
