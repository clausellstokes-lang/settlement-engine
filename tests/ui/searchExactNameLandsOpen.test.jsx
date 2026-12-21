/** @vitest-environment jsdom */
/**
 * AN EXACTLY TYPED NAME LANDS OPEN (RULINGS-CROSS X-20 (c), kept in the fold's form by the twenty-fourth chair's ruling S0b,
 * after the owner's word of about 02:08 UTC on 2026-12-20 that a result is drawn as its page draws it): a found power whose
 * name the reader typed exactly lands with its page entry's fold open; a power found by a part of its name lands shut, as on
 * its page. The Power page itself draws every row shut, as before.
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

/** The powers whose page row is a fold (a description or a crisis line to open), by the Power page's own roster. */
function foldedPowers() {
  const { container, unmount } = render(<PowerTab powerStructure={town.powerStructure} settlement={town} narrativeNote={null} />);
  const roster = container.querySelector('#power-roster')?.closest('.lk-secfold') || container;
  const names = [...roster.querySelectorAll('.lk-power-at > details.lk-fold > summary')].map((s) => s.getAttribute('aria-label').replace(/ details$/, ''));
  const open = roster.querySelectorAll('.lk-power-at > details.lk-fold[open]').length;
  unmount();
  return { names, open };
}
/** The fold of each found power, for a query. */
function foundFolds(query) {
  const { container, unmount } = render(<DossierSearchResults settlement={town} query={query} tabs={TABS} onOpenTab={() => {}} />);
  const folds = [...container.querySelectorAll('[data-search-object="faction"] .lk-power-at > details.lk-fold')]
    .map((d) => ({ name: d.querySelector('summary').getAttribute('aria-label').replace(/ details$/, ''), open: d.open }));
  unmount();
  return folds;
}

describe('a power whose name the reader typed exactly lands open; a part of a name lands shut', () => {
  test('the Power page draws every row shut, as before', () => {
    const { names, open } = foldedPowers();
    expect(names.length, 'NOT VACUOUS: the town holds powers whose row is a fold').toBeGreaterThan(0);
    expect(open).toBe(0);
  });
  test('the exact name: the found power\'s fold open', () => {
    const { names } = foldedPowers();
    for (const name of names) {
      const folds = foundFolds(name).filter((f) => f.name === name);
      expect(folds.length, `"${name}" is found and drawn`).toBeGreaterThan(0);
      for (const f of folds) expect(f.open, `"${name}": its fold open`).toBe(true);
    }
  });
  test('a part of the name: the found power\'s fold shut', () => {
    const { names } = foldedPowers();
    let seen = 0;
    for (const name of names) {
      const part = name.split(/\s+/).find((w) => w.length >= 4 && w !== name);
      if (!part) continue;
      for (const f of foundFolds(part)) { expect(f.open, `"${part}" finds "${f.name}": its fold shut`).toBe(false); seen += 1; }
    }
    expect(seen, 'NOT VACUOUS: some power found by a part of its name').toBeGreaterThan(0);
  });
});
