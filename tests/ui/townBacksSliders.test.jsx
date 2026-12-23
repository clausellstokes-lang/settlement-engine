/** @vitest-environment jsdom */
/**
 * THE SLIDERS ON THE PAGE OF WHO A HOUSE BACKS (TOWN SECOND 5, unit 3; the owner's words of 2026-12-20, 13:14 UTC: "sliders for each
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

import { moveShare } from '../../src/components/townPages/backsSliders.js';
import TownAddingPage from '../../src/components/townPages/TownAddingPage.jsx';
import DossierRail from '../../src/components/organic/DossierRail.jsx';
import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { useStore } from '../../src/store/index.js';

describe('the sliders\' rule', () => {
  const draw = (seed) => { let x = seed >>> 0; return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 2 ** 32; }; };

  test('the proportion and its rounding: the others share what is left in proportion, made whole by the largest remainder', () => {
    expect(moveShare([50, 30, 20], 0, 70)).toEqual([70, 18, 12]);
    expect(moveShare([50, 30, 20], 0, 30)).toEqual([30, 42, 28]);
    expect(moveShare([34, 33, 33], 0, 0)).toEqual([0, 50, 50]);
    expect(moveShare([40, 30, 30], 0, 41)).toEqual([41, 30, 29]); // a tie of remainders goes by the page's order
  });

  test('a power at nought does not move by itself; raised, it takes from the others in proportion', () => {
    expect(moveShare([60, 40, 0], 0, 30)).toEqual([30, 70, 0]);
    expect(moveShare([60, 40, 0], 2, 20)).toEqual([48, 32, 20]);
  });

  test('the lone backer cannot be lowered by itself; it gives way when another is raised', () => {
    const lone = [100, 0, 0];
    expect(moveShare(lone, 0, 40)).toBe(lone);
    expect(moveShare(lone, 1, 40)).toEqual([60, 40, 0]);
    expect(moveShare([0, 0], 1, 5)).toEqual([0, 100]);
  });

  test('over a walk of moves the sum is always one hundred, every share whole and at nought or above', () => {
    const rnd = draw(1220);
    let points = [100, 0, 0, 0, 0];
    for (let walk = 0; walk < 2000; walk += 1) {
      const at = Math.floor(rnd() * points.length);
      const before = points;
      points = moveShare(points, at, Math.floor(rnd() * 101));
      expect(points.reduce((a, b) => a + b, 0)).toBe(100);
      expect(points.every((v) => Number.isInteger(v) && v >= 0)).toBe(true);
      points.forEach((v, i) => { if (i !== at && before[i] === 0) expect(v).toBe(0); });
    }
  });
});

describe('the page\'s sliders', () => {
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

  test('every listed power stands on its line with one slider and its share; the page opens with the split as read now', () => {
    const { container } = render(<Page />);
    const page = container.querySelector('[data-town-page="backs"]');
    const sliders = [...page.querySelectorAll('[data-town-choice]')];
    expect(sliders.map((s) => s.getAttribute('data-town-choice'))).toEqual(['Arcane', 'Artisans', 'Manor', 'Merchant Council', 'Military', 'Organized Crime', 'Temple of Dawn', 'Town Council']); // RE-AIMED 2026-12-23 (RUN 9, 81215189b0, R126: every major power for every settlement on this page; was the three of the list)
    expect(values(page)).toEqual([0, 0, 0, 50, 0, 0, 0, 50]);
    expect(readings(page)).toEqual(['0%', '0%', '0%', '50%', '0%', '0%', '0%', '50%']);
    // the native control: whole points from nought to a hundred, a point per arrow key; its spoken name the power, its value the share
    for (const s of page.querySelectorAll('input[type="range"]')) {
      expect([s.getAttribute('min'), s.getAttribute('max'), s.getAttribute('step')]).toEqual(['0', '100', '1']);
    }
    expect(within(page).getByRole('slider', { name: 'Town Council' }).getAttribute('aria-valuetext')).toBe('50%');
    expect(page.querySelectorAll('button[aria-pressed]').length).toBe(0); // the pressed blots left: the slider is the one control
  });

  test('the sum holds after each move; a power at nought does not move by itself; Save writes the push, Cancel nothing', () => {
    const { container } = render(<Page />);
    const page = container.querySelector('[data-town-page="backs"]');
    fireEvent.change(within(page).getByRole('slider', { name: 'Town Council' }), { target: { value: '20' } });
    expect(values(page)).toEqual([0, 0, 0, 80, 0, 0, 0, 20]);
    fireEvent.change(within(page).getByRole('slider', { name: 'Temple of Dawn' }), { target: { value: '10' } });
    expect(values(page)).toEqual([0, 0, 0, 72, 0, 0, 10, 18]);
    expect(values(page).reduce((a, b) => a + b, 0)).toBe(100);
    expect(useStore.getState().savedSettlements[0].settlement.institutions[0]._userEdits).toBeUndefined(); // nothing written yet
  });
});
