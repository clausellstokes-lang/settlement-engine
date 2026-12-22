/** @vitest-environment jsdom */
/**
 * A FOUND POWER LANDS OPEN (RULINGS-CROSS X-20 (c), kept in the fold's form by the twenty-fourth chair's ruling S0b, after the
 * owner's word of about 02:08 UTC on 2026-12-20 that a result is drawn as its page draws it). RE-AIMED (NO FOLDS F10; the
 * owner's words of 2026-12-21, "Remember there are no collapsible in the dossier."): the Power page draws every row open, so a
 * found power lands open with the page's own words, whether its name was typed whole or in part.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { useStore } from '../../src/store/index.js';
import DossierSearchResults from '../../src/components/dossier/DossierSearchResults.jsx';
import { PowerTab } from '../../src/components/new/tabs/PowerTab.jsx';

const TABS = [{ id: 'power', label: 'Power' }];
const STORE_EMPTY = { settlement: null, savedSettlements: [], campaigns: [], editMode: false };
let town = null;

beforeAll(async () => {
  await loadGenerationLawPayloads();
  act(() => { useStore.setState(STORE_EMPTY); });
  const row = TOWNS.find((t) => t.plan === 'V' && t.seed === 'dp-city-104');
  town = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
}, 240000);
afterEach(() => { cleanup(); act(() => { useStore.setState(STORE_EMPTY); }); });

/** The powers whose page row holds more than its line (a description or a crisis note), by the Power page's own roster. */
function rowsIn(root) {
  return [...root.querySelectorAll('.lk-power-at > .lk-fold--open')]
    .map((d) => ({ name: d.querySelector('.lk-entry__name').textContent, words: d.querySelector(':scope > .lk-fold__body').textContent }));
}
function pageRows() {
  const { container, unmount } = render(<PowerTab powerStructure={town.powerStructure} settlement={town} narrativeNote={null} />);
  const roster = container.querySelector('#power-roster')?.closest('.lk-secfold') || container;
  const rows = rowsIn(roster);
  const folds = roster.querySelectorAll('details, summary').length;
  unmount();
  return { rows, folds };
}
/** Each found power's row, for a query. */
function foundRows(query) {
  const { container, unmount } = render(<DossierSearchResults settlement={town} query={query} tabs={TABS} onOpenTab={() => {}} />);
  const found = [...container.querySelectorAll('[data-search-object="faction"]')];
  const rows = found.flatMap(rowsIn);
  const folds = found.reduce((n, el) => n + el.querySelectorAll('details, summary').length, 0);
  unmount();
  return { rows, folds };
}

describe('a power found by its whole name or by a part of it lands open, as on its page', () => {
  test('the Power page draws every row open, with no fold', () => {
    const { rows, folds } = pageRows();
    expect(rows.length, 'NOT VACUOUS: the town holds powers whose row says more than its line').toBeGreaterThan(0);
    for (const r of rows) expect(r.words, `"${r.name}": its words stand`).not.toBe('');
    expect(folds).toBe(0);
  });
  test('the exact name: the found power open, with the page\'s words', () => {
    for (const { name, words } of pageRows().rows) {
      const { rows, folds } = foundRows(name);
      const own = rows.filter((f) => f.name === name);
      expect(own.length, `"${name}" is found and drawn`).toBeGreaterThan(0);
      for (const f of own) expect(f.words, `"${name}": the page's words`).toBe(words);
      expect(folds).toBe(0);
    }
  });
  test('a part of the name: the found power open too', () => {
    const page = new Map(pageRows().rows.map((r) => [r.name, r.words]));
    let seen = 0;
    for (const name of page.keys()) {
      const part = name.split(/\s+/).find((w) => w.length >= 4 && w !== name);
      if (!part) continue;
      const { rows, folds } = foundRows(part);
      for (const f of rows) { expect(f.words, `"${part}" finds "${f.name}": the page's words`).toBe(page.get(f.name)); seen += 1; }
      expect(folds).toBe(0);
    }
    expect(seen, 'NOT VACUOUS: some power found by a part of its name').toBeGreaterThan(0);
  });
});
