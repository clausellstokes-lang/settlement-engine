/** @vitest-environment jsdom */
/**
 * resourceGradeReadsChainLeaf.test.jsx — W2-C-LEAVES-3, P1: THE EXPLOITATION GRADE CARDS (the chair's ruling of
 * 2026-11-13 18:04; record 303: the chain model homes "worked here"; the cold list REVIEW-R2-STAGES #558 "Unexploited
 * Timber" beside Timber & Lumber running through Carpenters, #1065 "Unexploited Animal hides" beside a Tanner
 * (established), a Cobbler's guild and a Furrier's district).
 *
 * The Resources tab's, the dossier search's and the PDF's (and the Foundry journal's) cards read ONE reader,
 * `validationOnPage.js :: exploitationCardShown`, through the same reading as the "No one here works the …" sentence
 * (`resourceWorkReading`):
 *  - the model silent on the resource: the filed grade stands ("not known", never "not worked");
 *  - a chain works it, filed Unexploited: shown in the Partial group, its body the resource alone (no promised goods);
 *  - a chain works it, filed Partial or Full: the filed grade stands;
 *  - a modelled chain idle here, filed Partial or Full: the filed grade stands (the ruling's stop: 9 of 9 on the
 *    census's 720 are a hot spring's herbs, 8 of them beside an Apothecary: the record bears the analysis out).
 * The card never disagrees with the sentence.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

import { ResourcesTab } from '../../src/components/new/tabs/ResourcesTab.jsx';
import { exploitationGroupsShown, resourceGapLines, resourceWorkReading } from '../../src/domain/display/validationOnPage.js';
import { resourcesSlice } from '../../src/pdf/lib/viewModelBodySlices.js';
import { resourceDisplayName } from '../../src/domain/display/resourceDisplayName.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

/** The app's own shape, as the reader REVIEW-R2-STAGES born its towns (render.rr2s.jsx :: cfgFor). @param {string} seed */
const birthApp = (seed) => {
  const m = /** @type {RegExpMatchArray} */ (seed.match(/^rr2s-(\w+)-([a-z_+]+)-([a-z_]+)-\d+$/));
  const stresses = m[2] === 'calm' ? [] : m[2].split('+');
  const route = m[3] === 'rand' ? {} : { tradeRouteAccess: m[3] };
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...route, settType: m[1], selectedStressesRandom: false,
    selectedStresses: stresses, _randomizePriorities: true }), null, { seed, customContent: {} });
};
/** Each printed card's badge and resource, and its flow chips. @param {any} town */
const cardsOf = (town) => {
  const { container, unmount } = render(<ResourcesTab settlement={town} narrativeNote={null} />);
  // RE-AIMED AT THE SWITCH (TABS SWITCH A 2, T-19 point 2 (c)): the kit's entry; its grade's word (the tick left with the
  // old card, ruled), its name, and its flow line's goods
  const cards = [...container.querySelectorAll('.lk-entry')].filter((e) => ['Unexploited', 'Partially exploited', 'Fully exploited'].includes(e.querySelector('.lk-word')?.textContent || ''))
    .map((card) => {
      const flow = /** @type {HTMLElement | null} */ (card.querySelector('.lk-entry__desc .lk-ledger-line'));
      return { badge: card.querySelector('.lk-word')?.textContent, resource: card.querySelector('.lk-entry__name')?.textContent || '',
        chips: flow ? [...flow.querySelectorAll('span')].map((s) => s.textContent).filter((t) => (t || '').trim() !== '→') : [], card };
    });
  const out = cards.map(({ badge, resource, chips }) => ({ badge, resource, chips }));
  unmount();
  return out;
};

/** The reader REVIEW-R2-STAGES's twenty towns (probes/REVIEW-R2-STAGES/seeds20.txt). */
const READER_SEEDS = [
  'rr2s-thorp-calm-rand-1',
  'rr2s-thorp-famine-rand-1',
  'rr2s-thorp-calm-port-1',
  'rr2s-hamlet-calm-rand-1',
  'rr2s-hamlet-under_siege-rand-1',
  'rr2s-hamlet-plague_onset-rand-1',
  'rr2s-village-calm-port-1',
  'rr2s-village-famine-rand-1',
  'rr2s-village-monster_pressure-rand-1',
  'rr2s-town-calm-rand-1',
  'rr2s-town-under_siege-rand-1',
  'rr2s-town-plague_onset-rand-1',
  'rr2s-town-indebted-port-1',
  'rr2s-city-calm-rand-1',
  'rr2s-city-famine-rand-1',
  'rr2s-city-under_siege+famine-rand-1',
  'rr2s-city-occupied-rand-1',
  'rr2s-metropolis-calm-rand-1',
  'rr2s-metropolis-wartime-rand-1',
  'rr2s-metropolis-plague_onset-port-1',
];

afterEach(cleanup);

describe('the grade cards read the chain leaf through the sentence\'s own reading (P1)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('the unit: silent model stands; a working chain moves Unexploited to Partial; an idle modelled chain with no house of the trade reads Unexploited', () => {
    const chain = (/** @type {string} */ status, available = true) => ({ chainId: 'timber', resourceInputKey: 'managed_forest',
      resourceInputAvailable: available, status, processingInstitutions: ['Carpenter'] });
    const town = (/** @type {object[]} */ chains, /** @type {Record<string, object[]>} */ exploitation) => ({ name: 'Testford',
      config: { nearbyResources: ['managed_forest'] }, institutions: [{ name: 'Carpenter' }],
      economicState: { activeChains: chains, primaryExports: [] }, resourceAnalysis: { exploitation, gaps: [] } });
    const TIMBER = { rawResource: 'timber', exportValue: 'medium', intermediateGoods: ['lumber', 'planks'], processingInstitutions: ['Sawmill'] };
    const stages = (/** @type {any} */ t) => Object.fromEntries(Object.entries(exploitationGroupsShown(t)).map(([k, v]) => [k, v.map((x) => x.card.rawResource)]));
    expect(stages(town([chain('running')], { unexploited: [TIMBER] }))).toEqual({ unexploited: [], partial: ['timber'], full: [], failed: [] });
    expect(stages(town([chain('impaired')], { unexploited: [TIMBER] })), 'an idle chain: unexploited as filed').toEqual({ unexploited: ['timber'], partial: [], full: [], failed: [] });
    expect(stages(town([], { fullyExploited: [TIMBER] })), 'the model silent: the filing stands').toEqual({ unexploited: [], partial: [], full: ['timber'], failed: [] });
    // RE-KEYED BY IDENTITY (P1-a, the chair's ruling after P1): modelled, idle, filed Partial, and no house of the leaf's
    // WORKED_BY_HOUSE list at the good: the record bears the leaf out, so the card reads Unexploited (was: stands).
    expect(stages(town([chain('running', false)], { partiallyExploited: [TIMBER] })), 'modelled, idle, filed Partial, no such house: Unexploited')
      .toEqual({ unexploited: ['timber'], partial: [], full: [], failed: [] });
    const { container, unmount } = render(<ResourcesTab settlement={town([chain('running')], { unexploited: [TIMBER] })} narrativeNote={null} />);
    expect(container.textContent).toMatch(/Partial/);
    expect(container.textContent).not.toMatch(/Unexploited/); // anchored: toMatch(/Partial/) on this render, the card's own badge
    expect(container.textContent, 'the moved card names no promised goods').not.toMatch(/planks/); // anchored: the same render's Partial badge above
    unmount();
  });

  test('the reader\'s town: "Unexploited Timber" beside a timber chain through Carpenters is shown Partial, on the tab and in the PDF (rr2s-town-plague_onset-rand-1, #558)', () => {
    const town = birthApp('rr2s-town-plague_onset-rand-1');
    expect((town.resourceAnalysis.exploitation.unexploited || []).map((/** @type {any} */ c) => c.rawResource), 'anchored: the filing').toContain('timber');
    expect(resourceWorkReading(town, 'timber').worked, 'anchored: the leaf').toBe(true);
    const cards = cardsOf(town).filter((c) => c.resource === resourceDisplayName('timber'));
    expect(cards.map((c) => c.badge)).toEqual(['Partially exploited']);
    // RE-AIMED 2026-12-22 (RUN 2, 1708234ed5): an entry with no goods prints its resource once, in its head (read above); no line repeats it
    expect(cards[0].chips, 'the body: nothing beside the head').toEqual([]);
    const rows = resourcesSlice(town).chainRows.filter((/** @type {any} */ r) => r.resource === 'timber');
    expect(rows.map((/** @type {any} */ r) => [r.status, r.processing, r.output])).toEqual([['partial', null, null]]);
  }, 60000);

  test('the reader\'s town: the hides beside a Tanner (established) are not Unexploited (rr2s-city-occupied-rand-11, #1065)', () => {
    // RE-KEYED 2026-12-23 (RUN 23, the forge's figures set for the opening, 3d53e4737e to d4c98b156a): rand-1's city lost its tanner; rand-11 is the lowest with a Tanner
    // (established) whose hides the record files Unexploited.
    const town = birthApp('rr2s-city-occupied-rand-11');
    const cards = cardsOf(town).filter((c) => c.resource === resourceDisplayName('animal hides'));
    expect(cards.length).toBe(1);
    expect(cards[0].badge).toBe('Partially exploited');
  }, 60000);

  // RETIRED BY NAME (TAIL-CLOSE-DISPLAY-2, red 1; the chair's ruling V16 (b), vetoable by the owner): the births arm
  // "P1-a: the herbs a metropolis buys, its gathering grounds spent, are not 'Fully exploited' … (rr2s-metropolis-calm-rand-1,
  // #1160)". Its shape (herbs filed Full beside a live source no chain works, the grounds spent, herbs bought) was the hot
  // springs' herbs, which TAIL-DEFECON-C's DECLARED D34 (a) (680d16b54) took away: a scan of 270 towns (rr2s
  // city/metropolis/town calm-rand-1..130, r2r thorp..city 0..129) holds no birth of it (rand-27 and rand-108 file herbs
  // Full beside a live ancient grove that works them: true). The unit arm above guards the same branch: a modelled, idle
  // chain with no house of the leaf's list reads Unexploited whether filed Partial or Full (measured: the unit's record
  // filed Full groups as Unexploited too), and its render names no promised goods; it stays untouched.

  test('on the reader\'s twenty towns: no Unexploited card beside a working chain, no Partial or Full card beside "No one here works", the PDF\'s groups the tab\'s', () => {
    /** @type {string[]} */ const faults = [];
    for (const seed of READER_SEEDS) {
      const town = birthApp(seed);
      const shown = exploitationGroupsShown(town);
      for (const x of shown.unexploited) if (resourceWorkReading(town, x.card.rawResource).worked) faults.push(`${seed}: Unexploited ${x.card.rawResource} beside a working chain`);
      const sentences = resourceGapLines(town).map((g) => g.impact).filter((t) => t.startsWith('No one here works'));
      for (const x of [...shown.partial, ...shown.full]) {
        const noun = String(x.card.rawResource).replace(/_/g, ' ').toLowerCase();
        if (sentences.some((t) => t.includes(`works the ${noun} near`))) faults.push(`${seed}: ${x.stage} ${x.card.rawResource} beside "${noun}" not worked`);
      }
      const rows = resourcesSlice(town).chainRows;
      for (const st of /** @type {const} */ (['unexploited', 'partial', 'full'])) {
        if (rows.filter((/** @type {any} */ r) => r.status === st).length !== shown[st].length) faults.push(`${seed}: the PDF's ${st} group differs`);
      }
    }
    expect(faults).toEqual([]);
  }, 240000);
});
