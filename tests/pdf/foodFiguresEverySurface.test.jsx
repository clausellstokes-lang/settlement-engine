/** @vitest-environment jsdom */
/**
 * foodFiguresEverySurface.test.jsx — SURFACES-3 item 1 (the chair's law of 2026-11-14, ONE READER FOR ONE FACT ON EVERY
 * SURFACE): THE FOOD FIGURES THE TAB PRINTS ARE THE FIGURES THE PDF PRINTS, AND THE JOURNAL PRINTS THE FOOD WORD.
 *
 * The Economics tab's Food Security row prints the food record through `foodRowShown(s, !!carriersOf(s, eco))`. The PDF's
 * FOOD SECURITY block printed the viability view's figures instead: a DEFICIT that is not the tab's Short (253 of the 772
 * births of SURFACES-1's table: r2r-thorp-32 2 against 1), a provision the tab does not print (92), and "imports cover N%
 * of gap" under a siege whose row brings nothing in (7). `carriersOf` moved whole to `domain/display/foodCarrier.js` and
 * the block is fed `foodBlockShown` (the tab's row). The journal's Economics "Food:" row printed a vocabulary of its own
 * ("Surplus +1", "Balanced", "Deficit −1 (2% of need)", 772 of 772); it prints the food word's one home
 * (`foodWordShown.js`), or no row.
 * Towns: a war (r2r-thorp-32), a famine thorp (the smallest), a siege city whose PDF said imports cover a gap the tab's
 * row says nothing fills, a siege metropolis (the largest) whose PDF credited a provision the tab does not, an occupied
 * town, and the guard town (r2r-town-44: imports and a provision on both surfaces, and they stay).
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';
import { EconomicsTrade } from '../../src/pdf/sections/EconomicsTrade.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { foodWordPrinted } from '../../src/domain/display/townText.js';
import { foodWordShown } from '../../src/domain/display/foodWordShown.js';
import { statusCase } from '../../src/domain/display/labelCase.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true,
  selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** The census's r2r- and r2s- births (SURFACES-1's 772). @param {string} seed */
const birth = (seed) => {
  const r = seed.match(/^r2r-(\w+)-\d+$/);
  const s = seed.match(/^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/);
  const cfg = r ? { ...DEFAULT_CONFIG, ...DIALS, settType: r[1] }
    : { ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [/** @type {RegExpMatchArray} */ (s)[1]], selectedStressesRandom: false, settType: /** @type {RegExpMatchArray} */ (s)[2] };
  return generateSettlementPipeline(birthConfig(cfg), null, { seed, customContent: {} });
};
/** Every text leaf under a react(-pdf) tree, function components executed. @param {any} node @param {string[]} acc @returns {string[]} */
const leaves = (node, acc = []) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node === 'string' || typeof node === 'number') { acc.push(String(node)); return acc; }
  if (Array.isArray(node)) { for (const n of node) leaves(n, acc); return acc; }
  if (typeof node.type === 'function') return leaves(node.type(node.props), acc);
  return leaves(node.props?.children, acc);
};
/** @param {string} t @param {RegExp} re @returns {number | null} */
const fig = (t, re) => { const m = t.match(re); return m ? Number(m[1].replace(/,/g, '')) : null; };
/** The tab's Food Security account (the account whose first row is "Production"), its rows read as "name figure" and joined by "|", and its figures. @param {any} town */
const tabRow = (town) => {
  const { container, unmount } = render(<EconomicsTab settlement={town} narrativeNote={null} />);
  /** @param {Element} r */
  const rowText = (r) => `${r.querySelector('.lk-account__name')?.textContent?.trim() || ''} ${r.querySelector('.lk-account__fig')?.textContent?.trim() || ''}`;
  const account = [...container.querySelectorAll('.lk-account')]
    .find((a) => /^Production [\d,]+$/.test(rowText(a.querySelector('.lk-account__row') || a)));
  const t = account ? [...account.querySelectorAll('.lk-account__row')].map(rowText).join('|') : '';
  unmount();
  return { t, production: fig(t, /^Production ([\d,]+)/), imported: fig(t, /\|Imported ([\d,]+)/), provision: fig(t, /\|By \w+ provision ([\d,]+)/),
    need: fig(t, /\|Need ([\d,]+)/), short: fig(t, /\|Short ([\d,]+)/) };
};
/** The PDF's FOOD SECURITY block, its leaves joined by "|". @param {any} town */
const pdfBlock = (town) => {
  const lv = leaves(EconomicsTrade({ settlement: town, narrativeMode: false, vm: buildViewModel({ settlement: town }), stateProse: null }));
  const k = lv.indexOf('Food security');
  const end = lv.findIndex((x, i) => i > k && /^Supply chains/.test(x));
  const b = k < 0 ? '' : lv.slice(k + 1, end > k ? end : k + 30).join('|');
  return { b, production: fig(b, /Production\|([\d,]+)/), need: fig(b, /\|Need\|([\d,]+)/), deficit: fig(b, /\|Short\|([\d,]+)/), imported: fig(b, /\|Imported\|([\d,]+)/),
    provision: fig(b, /\|By \w+ provision\|([\d,]+)/) };
};
/** The journal's Economics page's Food row. @param {any} town @returns {string | null} */
const journalFoodRow = (town) => {
  const page = buildJournalPages(buildViewModel({ settlement: town }), { settlement: town }).find((p) => p.name === 'Economics');
  const lines = String(page?.markdown || page?.text?.content || '').split('\n');
  return lines.find((l) => /^- \*\*Food( security| deficit| surplus)?:\*\*/.test(l)) ?? null;
};

const SEEDS = ['r2r-thorp-32', 'r2s-famine-thorp-0', 'r2s-under_siege-city-2', 'r2s-under_siege-metropolis-0', 'r2s-occupied-town-0', 'r2r-town-9']; // RE-KEYED 2026-12-25: r2r-town-44 (no magic feeds it now) -> town-9, the guard town with an import and a provision; the joined lanes of 2026-12-24 and 25 (goods, trade and the people of a conflict) dealt the births anew; the lowest of the family that shows it
/** @type {Record<string, any>} */ const TOWNS = {};

describe('the food figures are one fact on the tab and the PDF; the journal prints the food word (SURFACES-3 item 1)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); for (const s of SEEDS) TOWNS[s] = birth(s); }, 120000);
  afterEach(cleanup);

  test('every seed: the PDF block prints the tab row\'s production, need, Short, provision and import (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(SEEDS, (seed) => {
      try {
        const town = TOWNS[seed]; const tab = tabRow(town); const pdf = pdfBlock(town);
        expect(tab.t, `${seed}: the tab prints its row`).not.toBe('');
        expect(pdf.b, `${seed}: the PDF prints its block`).not.toBe('');
        expect({ production: pdf.production, need: pdf.need, deficit: pdf.deficit, provision: pdf.provision, imported: pdf.imported }, `${seed}: PDF ${pdf.b} / tab ${tab.t}`)
          .toEqual({ production: tab.production, need: tab.need, deficit: tab.short, provision: tab.provision, imported: tab.imported }); // row 1515: what is brought in is a row of the print too
      } finally { cleanup(); }
    }), 'every seed: the PDF block prints the tab row\'s food figures');
  });

  test('the guard town keeps its import and its provision on the PDF', () => {
    const pdf = pdfBlock(TOWNS['r2r-town-9']);
    expect(pdf.imported).toBeGreaterThan(0);
    expect(pdf.provision).toBeGreaterThan(0);
  });

  test('every seed: the journal\'s Economics Food row is the food word, or no row (every row)', () => {
    expectNoSeedFailures(collectSeedFailures(SEEDS, (seed) => {
      try {
        const town = TOWNS[seed]; const word = statusCase(foodWordPrinted(foodWordShown(town)?.label)) ?? null; // RE-AIMED (row 706): in the case the page prints
        const row = journalFoodRow(town);
        expect(row, seed).toBe(word ? `- **Food security:** ${word}` : null);
      } finally { cleanup(); }
    }), 'every seed: the journal\'s Economics Food row is the food word, or no row');
  });
});
