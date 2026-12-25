/** @vitest-environment jsdom */
/**
 * foodWordEverySurface.test.jsx — SURFACES-2 item 1 (the chair's ruling (r2) of 2026-11-14): THE FOOD WORD IS ONE FACT
 * ON EVERY SURFACE.
 *
 * The Tonight sheet (the tab's, the PDF's page and the journal's), Daily Life and the quick guide print the food band
 * (`summary/tonightSheet.js :: foodBandOf` over the food record). The Overview's Systems Health "Food Security" row and
 * the Foundations "Food" row printed the record's stored label ("Secure" beside the band's "Pressured": 159 of 772
 * births), and the PDF's Identity block printed a vocabulary of its own, Deficit / Surplus / Balanced off the view's
 * daily figures (729 of 772). Each now prints `domain/display/foodWordShown.js`, the band's word in the band's colour.
 * Births in the app's own shape (the census's 720, the r2r- arm, as tests/pdf/chainStateThreeSurfaces.test.jsx): a
 * siege, a famine, an occupation (the occupied thorp is a town whose stored label and band differ), and a calm town.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import { OverviewTab } from '../../src/components/new/tabs/OverviewTab.jsx';
import SubstrateTab from '../../src/components/new/tabs/SubstrateTab.jsx';
import { IdentityDailyLife } from '../../src/pdf/sections/IdentityDailyLife.jsx';
import { TonightAtTheTable } from '../../src/pdf/sections/TonightAtTheTable.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { foodWordShown } from '../../src/domain/display/foodWordShown.js';
import { TONIGHT_COPY } from '../../src/domain/summary/tonightSheet.js';
import { statusCase } from '../../src/domain/display/labelCase.js';
import { foodWordPrinted } from '../../src/domain/display/townText.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

/** @param {string} seed */
const birth720 = (seed) => {
  const m = /** @type {RegExpMatchArray} */ (seed.match(/^r2r-(\w+)-\d+$/));
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, tradeRouteAccess: 'random_trade', culture: 'random_culture',
    monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true,
    magicExists: true, contentProfile: 'grounded', settType: m[1] }), null, { seed, customContent: {} });
};
/** Every text leaf under a react(-pdf) tree, function components executed. @param {any} node @param {string[]} acc @returns {string[]} */
const leaves = (node, acc = []) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node === 'string' || typeof node === 'number') { acc.push(String(node)); return acc; }
  if (Array.isArray(node)) { for (const n of node) leaves(n, acc); return acc; }
  if (typeof node.type === 'function') return leaves(node.type(node.props), acc);
  return leaves(node.props?.children, acc);
};
/** Every surface's food word for one town, as "<surface>: <printed> / <the one home>". @param {any} town */
const disagreements = (town) => {
  const home = foodWordShown(town);
  expect(home, 'anchored: the town has a food word').toBeTruthy();
  const want = { label: foodWordPrinted(/** @type {{ label: string }} */ (home).label) }; // the word as every page prints it ("Active famine")
  /** @type {string[]} */ const out = [];
  const overview = render(<OverviewTab settlement={town} />);
  // RE-AIMED TO THE NEW LOOK (LOOK SUMMARY 1): the Overview's Food Security is a row of the kit's situation register, which
  // prints the band's word in the page's ink and draws no colour of its own; so the row's word is the band, and no element
  // of the row carries a colour that could disagree with it.
  const ovRow = [...overview.container.querySelectorAll('th')].find((th) => th.textContent === 'Food security:')?.parentElement;
  const ovWord = ovRow?.querySelector('.lk-rating__word')?.textContent?.trim();
  const ovColours = ovRow ? [...ovRow.querySelectorAll('*')].map((el) => /** @type {HTMLElement} */ (el).style.color).filter(Boolean) : [];
  if (ovWord !== statusCase(want.label)) out.push(`overview: ${ovWord} / ${statusCase(want.label)}`);
  else if (ovColours.length > 0) out.push(`overview colour: ${ovColours.join(', ')} / none of its own`);
  cleanup();
  const substrate = render(<SubstrateTab settlement={town} />);
  // RE-AIMED TO THE NEW LOOK (LOOK SUMMARY 2), as the Overview's arm above: the Foundations Food row is a row of the
  // kit's field list (its label with the owner's colon), which prints the band's word in the page's ink and draws no
  // colour of its own; so the row's word is the band, and no element of the row carries a colour that could disagree.
  const sbRow = [...substrate.container.querySelectorAll('[data-substrate-row]')].find((r) => r.firstChild?.textContent === 'Food security:');
  const sbWord = sbRow?.querySelector('[data-band]')?.textContent?.trim();
  const sbColours = sbRow ? [...sbRow.querySelectorAll('*')].map((el) => { const st = /** @type {HTMLElement} */ (el).style; return st.color || st.background || st.backgroundColor; }).filter(Boolean) : [];
  if (sbWord !== statusCase(want.label)) out.push(`substrate: ${sbWord} / ${statusCase(want.label)}`);
  else if (sbColours.length > 0) out.push(`substrate colour: ${sbColours.join(', ')} / none of its own`);
  cleanup();
  const vm = buildViewModel({ settlement: town });
  const id = leaves(IdentityDailyLife({ settlement: town, narrativeMode: false, vm, stateProse: null }));
  const idWord = /^Food security: ([^·]+?)(?: ·|$)/.exec(id.find((l) => l.startsWith('Food security: ')) || '')?.[1] ?? null; // row 1568: one line of facts
  if (idWord !== statusCase(want.label)) out.push(`pdf identity: ${idWord} / ${statusCase(want.label)}`); // RE-AIMED (row 706): in the case the page prints
  const tonight = leaves(TonightAtTheTable({ settlement: town, narrativeMode: false })).join(' ');
  if (!tonight.includes(`${want.label}.`)) out.push(`pdf tonight: no "${want.label}."`);
  const md = buildJournalPages(vm, { settlement: town }).map((p) => String(p.markdown || '')).join('\n');
  const jr = md.split('\n').find((l) => l.startsWith(`- **${TONIGHT_COPY.food}**: `));
  if (!jr || !jr.replace(/\\(.)/g, '$1').startsWith(`- **${TONIGHT_COPY.food}**: ${want.label}.`)) out.push(`journal tonight: ${jr} / ${want.label}`);
  return out;
};

/** A siege in the smallest and the largest size it reaches here; a famine likewise (tests/pdf/chainStateThreeSurfaces.test.jsx's towns). */
const SIEGE_SEEDS = ['r2r-hamlet-0', 'r2r-metropolis-14'];
const FAMINE_SEEDS = ['r2r-hamlet-16', 'r2r-city-44'];

describe('the food word is one fact on every surface (SURFACES-2 item 1)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  afterEach(cleanup);

  test('an occupied thorp whose stored label is not the band (r2r-thorp-24): every surface prints the band', () => {
    const town = structuredClone(birth720('r2r-thorp-24'));
    town.economicState.foodSecurity.foodRecord.gapPct = 8; // LAID 2026-12-25: its own gap is no more than five parts in a hundred, which is none (facts/foodGap.js), and no birth stores "Secure" over more; a record saved so still may
    expect(town.economicState.foodSecurity.label, 'anchored: the record stores "Secure"').toBe('Secure');
    expect(foodWordShown(town)?.label, 'anchored: the band reads "Pressured" (a share of the need goes unmet)').toBe('Pressured');
    expect(disagreements(town)).toEqual([]);
  }, 180000);

  test('under a siege and under a famine every surface prints the band (SIEGE_SEEDS, FAMINE_SEEDS)', () => {
    const seeds = [...SIEGE_SEEDS, ...FAMINE_SEEDS];
    expect(seeds.map((seed) => ({ seed, out: disagreements(birth720(seed)) }))).toEqual(seeds.map((seed) => ({ seed, out: [] })));
  }, 300000);

  test('the PDF\'s Identity block keeps no vocabulary of its own: no Balanced, the band\'s word (the guard town r2r-city-0)', () => {
    const town = birth720('r2r-city-0');
    const id = leaves(IdentityDailyLife({ settlement: town, narrativeMode: false, vm: buildViewModel({ settlement: town }), stateProse: null }));
    const words = (id.find((l) => l.startsWith('Food security: ')) || '').split(/: | · /);
    expectAbsentWithAnchor(words, 'Balanced', foodWordShown(town)?.label, "the chapter's food word");
    expect(disagreements(town)).toEqual([]);
  }, 180000);
});
