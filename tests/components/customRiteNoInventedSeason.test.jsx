/** @vitest-environment jsdom */
/**
 * tests/components/customRiteNoInventedSeason.test.jsx — POINT 128 U3 (a) (PAGE TRUTH; the chair's ruling of 06:42 UTC
 * 2026-11-30, RULINGS-128 "U3's shape", (a) TIMING): A DM'S RITE PRINTS NO SEASON THE DM NEVER GAVE IT.
 *
 * The authoring form has no date field, yet `customFounding.js :: adaptCustomTradition` seeded a window off the rite's id,
 * so the card printed "Kept in Thaw, the third week." for a rite whose season the DM never set (the invented season), and
 * `sameWindowPlan` could name it in a generated rite's "Kept in the same week as …". The cure: the adapted row carries
 * `window: null`, and a row with no window prints no calendar line and takes no part in the same-window plan. A generated
 * row is byte-identical (pinned below, card by card, with the DM's rites present and absent).
 * (d) SEARCH is covered by this: a search hit renders the same TraditionRow, its calendar line computed by calendarLineOf.
 * THE MUTANT: a seeded window put back in adaptCustomTradition reds the first three arms (CONFIRMED, 3 of 4).
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
// The custom content page is closed (src/lib/underDevelopment.js). This file pins its pages as they are
// with it opened, by the shared helper (tests/helpers/openDoors.js); every assertion is held. The closed
// page is held by tests/components/doorsCuresShownTraditions.test.jsx.
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) =>
  (await import('../helpers/openDoors.js')).openDoors(await importOriginal(), ['custom-content']));
import { render, cleanup } from '@testing-library/react';
import { adaptCustomTradition } from '../../src/domain/traditions/customFounding.js';
import { calendarLineOf, sameWindowPlan, shownTraditionsOf } from '../../src/domain/traditions/shownTraditions.js';

const CUSTOM = Object.freeze([
  Object.freeze({ id: 't1', name: 'The Salt Vigil', motifElement: 'tide', motifAct: 'vigil', epithet: 'kept since the first tide turned' }),
  Object.freeze({ id: 't2', name: 'Lantern Night', motifElement: 'harvest', motifAct: 'feast' }),
]);
const state = { customContent: { traditions: CUSTOM } };
vi.mock('../../src/store/index.js', () => {
  const useStore = (sel) => sel(state);
  useStore.getState = () => state;
  useStore.subscribe = () => () => {};
  return { useStore };
});

const { default: TraditionsTab } = await import('../../src/components/new/tabs/TraditionsTab.jsx');

afterEach(cleanup);

const DRAFTS = ['wbj-tab-1', 'u3a-town-2', 'u3a-city-3'].map((seed, i) => ({ name: `Town ${i}`, _seed: seed, tier: i === 2 ? 'city' : 'town', config: {} }));
/** The cards the tab printed, as { name, text }: each tradition an entry, its name the lead-in (a bordered `article` with
 * an `h4` until LOOK WORLD A 2 set the tab in the kit's devices, 2026-12-15). */
const cardsOf = (container) => [...container.querySelectorAll('section.lk-traditions-rite')].map((a) => ({ name: a.querySelector('.lk-entry__name')?.textContent ?? '', text: a.textContent }));

describe('POINT 128 U3 (a): a DM\'s rite prints no invented season', () => {
  it('the adapted row carries no window, and its calendar line is none', () => {
    const rec = adaptCustomTradition(CUSTOM[0]);
    expect(rec.window).toBeNull();
    expect(calendarLineOf(rec, null)).toBeNull();
  });

  it('the same-window plan never names a DM\'s rite, nor names a rite after one', () => {
    for (const d of DRAFTS) {
      const recs = shownTraditionsOf(d, CUSTOM)?.recs ?? [];
      // POSITIVE CONTROL: the DM's rites are in the set the plan walks
      expect(recs.filter((r) => r.custom).map((r) => r.name)).toEqual(CUSTOM.map((c) => c.name));
      const plan = sameWindowPlan(recs);
      const customIds = new Set(recs.filter((r) => r.custom).map((r) => String(r.id)));
      expect([...plan.keys()].filter((id) => customIds.has(id))).toEqual([]);
      expect([...plan.values()].filter((name) => CUSTOM.some((c) => c.name === name))).toEqual([]);
    }
  });

  it('on the tab, the DM\'s rite prints its name, chip and epithet, and no "Kept in" line', () => {
    const { container } = render(<TraditionsTab settlement={DRAFTS[0]} />);
    const card = cardsOf(container).find((c) => c.name === 'The Salt Vigil');
    expect(card, 'the DM\'s rite is on the tab').toBeTruthy();
    expect(card.text).toContain('kept since the first tide turned');
    expect(card.text.includes('Kept in')).toBe(false);
    // POSITIVE CONTROL: a generated card on the same tab still prints its calendar line
    expect(cardsOf(container).some((c) => c.name !== 'The Salt Vigil' && c.text.includes('Kept in'))).toBe(true);
  });

  it('every generated card is byte-identical with the DM\'s rites present and absent', () => {
    for (const d of DRAFTS) {
      state.customContent = { traditions: [] };
      const without = cardsOf(render(<TraditionsTab settlement={d} />).container);
      cleanup();
      state.customContent = { traditions: CUSTOM };
      const withRites = cardsOf(render(<TraditionsTab settlement={d} />).container).filter((c) => !CUSTOM.some((x) => x.name === c.name));
      cleanup();
      expect(without.length).toBeGreaterThan(0);
      expect(withRites).toEqual(without);
    }
    state.customContent = { traditions: CUSTOM };
  });
});
