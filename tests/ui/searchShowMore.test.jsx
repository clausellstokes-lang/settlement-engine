/** @vitest-environment jsdom */
/**
 * MORE THAN TWELVE (SEARCH 5, S5 (C); the twenty-fourth chair's closing of a gap, for the owner's striking): where a group of
 * the dossier's search holds more results than it draws at first, the line under it is a press, "Show N more", N the number
 * left, which draws the rest in place; the line no longer opens the tab. For every kind's group: on a city, the words below
 * reach groups of more than one tab; for each such group, the number printed equals the results the press draws, and the
 * line is gone after the press.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { useStore } from '../../src/store/index.js';
import DossierSearchResults from '../../src/components/dossier/DossierSearchResults.jsx';

const TABS = [
  { id: 'services', label: 'Services' }, { id: 'institutions', label: 'Institutions' }, { id: 'npcs', label: 'People' },
  { id: 'relationships', label: 'Relationships' }, { id: 'history', label: 'History' }, { id: 'power', label: 'Power' },
];
const WORDS = ['the', 'trade', 'guild', 'and', 'for', 'master'];
const STORE_EMPTY = { settlement: null, savedSettlements: [], campaigns: [], editMode: false };
let town = null;

beforeAll(async () => {
  await loadGenerationLawPayloads();
  act(() => { useStore.setState(STORE_EMPTY); });
  const row = TOWNS.find((t) => t.plan === 'V' && t.seed === 'dp-city-104');
  town = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
}, 240000);
afterEach(() => { cleanup(); act(() => { useStore.setState(STORE_EMPTY); }); });

describe('a group of more than twelve: "Show N more" draws the rest in place', () => {
  test('for every group that holds more: the number printed equals the results the press draws, and the line leaves', () => {
    const tabs = new Set();
    let opened = 0;
    for (const q of WORDS) {
      const onOpenTab = [];
      const { container, unmount } = render(<DossierSearchResults settlement={town} query={q} tabs={TABS} onOpenTab={(t) => onOpenTab.push(t)} />);
      for (const group of [...container.querySelectorAll('section[data-testid^="search-group-"]')]) {
        const line = group.querySelector('.lk-chrome-more');
        if (!line) continue;
        const words = line.textContent.trim();
        const m = /^Show (\d+) more$/.exec(words);
        expect(m, `"${q}", ${group.dataset.testid}: the line reads "Show N more" (it read "${words}")`).not.toBeNull();
        const before = group.querySelectorAll('.lk-chrome-found > [data-search-object]').length;
        act(() => { fireEvent.click(line.querySelector('button, [role="button"], a') || line.firstElementChild); });
        const after = group.querySelectorAll('.lk-chrome-found > [data-search-object]').length;
        expect(after - before, `"${q}", ${group.dataset.testid}: the press draws the number printed`).toBe(Number(m[1]));
        expect(group.querySelector('.lk-chrome-more'), `"${q}", ${group.dataset.testid}: the line leaves after the press`).toBeNull();
        tabs.add(group.dataset.testid);
        opened += 1;
      }
      expect(onOpenTab, `"${q}": no press of the line opens a tab`).toEqual([]);
      unmount();
    }
    expect(opened, 'NOT VACUOUS: some group holds more than it draws at first').toBeGreaterThan(0);
    expect(tabs.size, 'NOT VACUOUS: the groups of more than one tab are read').toBeGreaterThan(1);
  }, 240000);
});
