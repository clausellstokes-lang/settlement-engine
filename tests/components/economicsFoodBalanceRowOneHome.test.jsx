/** @vitest-environment jsdom */
/**
 * economicsFoodBalanceRowOneHome.test.jsx — W2-C-LEAVES-5 item 4 (the chair's ruling on the food balance row: the
 * round-three cut's #442, #785, #1040, #1366 and the increment's rww-metropolis-famine-1). The Food Security row
 * ("Production: N lbs/day + N imported + N by … provision · Need · Short") reads ONE home with the sentence beside it,
 * the food record (`economicState.foodSecurity`); its figures add up as printed; a remainder of rounding is never
 * printed as an import; under a siege the row follows the sentence (no food comes in by trade, a port's own ships
 * apart). The leaf is `domain/display/foodRowShown.js`.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { cleanup, render } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

/** The app's own shape (the readers' cfgFor). @param {string} seed */
const birthApp = (seed) => {
  const m = /** @type {RegExpMatchArray} */ (seed.match(/^(?:rww|rr2s|fr4)-(\w+)-([a-z_+]+)(?:-(rand|port|river|road|isolated|crossroads))?-\d+$/));
  const stresses = m[2] === 'calm' ? [] : m[2].split('+');
  const route = m[3] && m[3] !== 'rand' ? { tradeRouteAccess: m[3] } : {};
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...route, settType: m[1], selectedStressesRandom: false, selectedStresses: stresses,
    _randomizePriorities: true }), null, { seed, customContent: {} });
};
/** @param {string} t @param {RegExp} re @returns {number | null} */
const figure = (t, re) => { const m = t.match(re); return m ? Number(m[1].replace(/,/g, '')) : null; };
/**
 * The Food Security account, as printed, and its figures. THE SWITCH (2026-12-14, T-19): the ledger prints the stat row as
 * the kit's account (a row a label, its figure beside it, the unit once in the head), so the row is read from the account's
 * rows under the Food Security head; `text` is the rows as printed, label and figure. @param {any} town
 */
const rowOf = (town) => {
  const { container, unmount } = render(<EconomicsTab settlement={town} narrativeNote={null} />);
  const sec = container.querySelector('#economics-food')?.closest('.lk-secfold'); // C7 (CURES AFTER 12): the section is no disclosure; found by its class
  const rows = [...(sec?.querySelectorAll('.lk-account__row') || [])]
    .map((tr) => [tr.querySelector('.lk-account__name')?.textContent || '', tr.querySelector('.lk-account__fig')?.textContent || '']);
  unmount();
  const fig = (/** @type {RegExp} */ re) => { const r = rows.find(([n]) => re.test(n)); return r ? Number(r[1].replace(/,/g, '')) : null; };
  return {
    text: rows.map(([n, f]) => `${n} ${f}`).join(' · '),
    production: fig(/^Production$/),
    imported: fig(/^Imported$/),
    provision: fig(/^By \w+ provision$/),
    need: fig(/^Need$/),
    short: fig(/^Short$/),
  };
};
/** @param {ReturnType<typeof rowOf>} r */
const addsUp = (r) => (r.production ?? 0) + (r.imported ?? 0) + (r.provision ?? 0) + (r.short ?? 0);

afterEach(cleanup);

describe('the food balance row reads the food record and adds up as printed (item 4)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('the row prints the food record\'s own pounds, and they add up (#785, #1040, #1366, rww-metropolis-famine-1)', () => {
    expectNoSeedFailures(collectSeedFailures(['rr2s-city-famine-rand-1', 'rr2s-city-occupied-rand-1', 'rr2s-metropolis-plague_onset-port-1', 'rww-metropolis-famine-1'], (seed) => {
      const town = birthApp(seed); const fs = town.economicState.foodSecurity; const via = town.economicViability.metrics.foodBalance;
      // RE-KEYED BY IDENTITY (TAIL-DEFECON-5, ruling R3, one food ledger): the anchor was the two homes disagreeing on the
      // import; the viability's view now READS the writer's split, so the anchor is that they agree.
      expect(via.importCoverage ?? 0, `anchored: ${seed}'s two homes read one import`).toBe(Math.round(fs.importCoverage));
      const r = rowOf(town);
      expect(r.production, `${seed}: ${r.text}`).toBe(fs.dailyProduction);
      expect(r.need, seed).toBe(fs.dailyNeed);
      expect(r.imported, `${seed}: the food record's import`).toBe(fs.importCoverage + (fs.deficit <= fs.dailyNeed * 0.05 ? fs.deficit : 0)); // SLIPS ECONOMY E2, 2026-12-25: pounds that are rounding are counted with what is brought in
      expect(r.provision ?? 0, `${seed}: the food record's provision`).toBe(fs.magicOffset);
      expect(addsUp(r), `${seed}: the row adds up as printed: ${r.text}`).toBe(r.need);
    }), 'a seed\'s row does not print the food record or does not add up');
  }, 120000);

  test('no remainder of rounding is printed as an import under a siege that imports nothing (#442)', () => {
    // RE-KEYED 2026-12-23 (RUN 22): was rr2s-town-under_siege-rand-1; magic gives it a provision now, a third term of the sum; the lowest of the family with neither an import nor a provision: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
    const town = birthApp('rr2s-town-under_siege-rand-0');
    expect(town.economicState.foodSecurity.importCoverage, 'anchored: the record imports nothing').toBe(0);
    const r = rowOf(town);
    expect(r.text, 'the row prints').toMatch(/^Production [\d,]+/);
    expect(r.text).not.toContain('Imported'); // anchored: the line above finds the row
    expect(r.short, r.text).toBe(town.economicState.foodSecurity.dailyNeed - town.economicState.foodSecurity.dailyProduction);
    expect(addsUp(r)).toBe(r.need);
  }, 60000);

  test('under a siege the row follows the sentence: a record that keeps an import share in a town that is no port prints none (fr4-town-under_siege+famine-5)', () => {
    const town = birthApp('fr4-town-under_siege+famine-5');
    expect(town.economicState.foodSecurity.importCoverage, 'anchored: the record still counts an import').toBeGreaterThan(0);
    expect(town.economicState.tradeAccess, 'anchored: no port').not.toBe('port');
    const r = rowOf(town);
    expect(r.text, 'the row prints').toMatch(/^Production [\d,]+/);
    expect(r.text).not.toContain('Imported'); // anchored: the line above finds the row
    expect(addsUp(r), r.text).toBe(r.need);
  }, 60000);

  test('a pound of rounding is not printed as a shortfall where the record has none (fr4-thorp-calm-1)', () => {
    const town = birthApp('fr4-thorp-calm-1'); const fs = town.economicState.foodSecurity;
    expect(fs.deficit, 'anchored: the record has no shortfall').toBe(0);
    // PINNED AGAIN 2026-12-13 (STAPLE BUILD 4; signed by the nineteenth chair, N-13 point 2): the writer's whole pounds now
    // add up (N-11 point 7 (b) (i)): old, its rounded parts fell a pound short (15 of 16); new, they make the need (16).
    expect(fs.dailyProduction + fs.importCoverage + fs.magicOffset, 'anchored: its whole pounds make the need').toBe(fs.dailyNeed);
    const r = rowOf(town);
    expect(r.text, 'the row prints').toMatch(/^Production [\d,]+/);
    expect(r.text).not.toContain('Imported'); // anchored: the line above finds the row
    expect(r.text).not.toContain('Short'); // anchored: the row was found two lines above
  }, 60000);
});
