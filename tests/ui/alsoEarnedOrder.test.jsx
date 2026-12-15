/**
 * @vitest-environment jsdom
 *
 * alsoEarnedOrder.test.jsx: "ALSO EARNED" STANDS A TO Z ON THE TWIN (LOOK LEDGER 12; the owner's word on order of
 * 2026-12-12, E-71 point 2; ruled as proposed by the eighteenth chair at 17:19 UTC on 2026-12-12, E-123 point 4 (d)).
 * Economics' closing line of the income account is a list of names, so on the twin it is ordered A to Z by the look's one
 * helper (`src/design/organic/lookOrder.js :: orderByName`); the live tab, the print and the Foundry journal keep the
 * table's order (`src/data/revenueHomes.js`), which the display function hands unchanged. No town measured lists a pair
 * the order turns, so the arm is A HAND-BUILT RECORD (E-34 condition 5): a born thorp whose trade lists name all four homes,
 * each with the fact the declared-facts gate asks (a gate, a market, a hospital, a road), and no income row of their
 * families. Each clause has a plant that reds it (STATE, LOOK LEDGER 12, "ALSO EARNED").
 */
import React from 'react';
import { act } from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import EconomicsLedger from '../../src/components/new/tabs/EconomicsTab.jsx';
import { revenuesOffTheLists } from '../../src/domain/display/tradeListDisplay.js';

const TABLE = ['Tolls', 'Transit trade', 'Market taxes', 'Medical care'];
const A_TO_Z = ['Market taxes', 'Medical care', 'Tolls', 'Transit trade'];

/** A born thorp, its trade lists and income table hand-built so that all four homes print (E-34 condition 5). */
const handBuilt = () => {
  const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'thorp' }), null, { seed: 'look-thorp', customContent: {} });
  s.institutions = [...(s.institutions || []), { name: 'Town gate', category: 'Defense' }, { name: 'Market square', category: 'Economy' },
    { name: 'Hospital', category: 'Religious' }];
  s.config = { ...(s.config || {}), tradeRouteAccess: 'road' };
  s.economicState = { ...s.economicState, primaryExports: ['Toll revenue', 'Transit trade', 'Market taxes', 'Advanced medical care'],
    primaryImports: [], incomeSources: [{ source: 'Property Rents', percentage: 100 }] };
  return s;
};

let record; let closing = '';
beforeAll(async () => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
  await loadGenerationLawPayloads();
  await loadVoices();
  record = handBuilt();
  let view;
  await act(async () => {
    view = render(<VoicesAudience value={{ audience: 'dm', settlement: record, customTraditions: [] }}>
      <EconomicsLedger settlement={record} narrativeNote={null} saveId={null} /></VoicesAudience>);
  });
  closing = [...view.container.querySelectorAll('.lk-account__closing')].map((el) => el.textContent).find((t) => t.startsWith('Also earned')) || '';
  cleanup();
}, 120_000);

describe('(1) the hand-built record: the gate passes all four, in the table\'s order', () => {
  test('the display function hands the table\'s order, which is not A to Z', () => {
    expect(revenuesOffTheLists(record).map((r) => r.text)).toEqual(TABLE);
    expect(TABLE).not.toEqual(A_TO_Z); // anchored: the line above proves the list holds these four names
  });
});

describe('(2) the twin prints the line A to Z', () => {
  test('its names, in the order printed', () => {
    expect(closing.startsWith('Also earned, with no share recorded: ')).toBe(true);
    const at = A_TO_Z.map((n) => closing.indexOf(`${n}, `));
    expect(at.every((i) => i > 0)).toBe(true);
    expect([...at].sort((x, y) => x - y)).toEqual(at);
  });
  test('each name keeps its own words beside it', () => {
    for (const r of revenuesOffTheLists(record)) expect(closing).toContain(`${r.text}, ${r.desc}`);
  });
});

describe('(3) the live tab, the print and the journal keep the table\'s order', () => {
  test('each still spells the display function\'s own list, unordered', () => {
    // THE SWITCH (T-19 point 2 (a)): the live tab IS the twin now, A to Z by arms (1) and (2); its member of this list, which
    // held the old tab's table order, left with the old tab (FOR THE CHAIR'S SIGNING). The print and the journal stay.
    const SOURCES = ['src/pdf/sections/EconomicsTrade.jsx', 'src/foundry/journalPages.js'];
    for (const f of SOURCES) {
      const src = readFileSync(resolve(process.cwd(), f), 'utf8');
      expect(src, f).toMatch(/revenuesOffTheLists\(/);
      // anchored: the same file is proven to call the display function on the line above
      expect(src, f).not.toMatch(/orderByName\(\s*revenuesOffTheLists/);
    }
  });
});
