/**
 * @vitest-environment jsdom
 *
 * supplyLineWordSurfaces.test.jsx: THE OWNER'S WORD ON EVERY SURFACE THAT PRINTS A SUPPLY LINE'S STATE (LOOK LEDGER 7,
 * unit W2; the owner's word of 2026-12-12 as the chair ruled it: E-83 point 4, E-85 point 2, E-87 point 6). Every surface
 * calls the one function (`src/domain/display/supplyLineWord.js`): the Economics tab's chip, its twin, the print's chain
 * card and flow (its legend and its group captions), the Foundry journal through the print's helper, the Compendium's
 * reading of a chain's state, and a house's mark (Institutions, the Services row, the search) through `needsWord`.
 * Towns: the guard's table (tests/ui/economicsLedgerProves.test.jsx): the two fixture towns and the sixty-birth corpus,
 * each on the owner's page and on the players' page stamped at rest. Each arm has a plant that reds it (STATE, LOOK
 * LEDGER 7, W2).
 *   (1) no surface prints the old word for a line's state, on any town of the table;
 *   (2) every surface prints for one line the one word;
 *   (3) the three other ladders print their word as before;
 *   (4) a players' page prints the function's word for the record that page is handed.
 */
import React from 'react';
import { act } from 'react';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import EconomicsTab from '../../src/components/new/tabs/EconomicsTab.jsx';
import EconomicsLedger from '../../src/components/new/tabs/EconomicsTab.jsx';
import { ServicesTab } from '../../src/components/new/tabs/ServicesTab.jsx';
import { InstitutionCard, houseStatus, institutionsWithServices } from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { computeChainSets, markWordOf } from '../../src/components/new/tabHelpers.js';
import DossierSearchResults from '../../src/components/dossier/DossierSearchResults.jsx';
import { setsWithMarkedHousesWorse } from '../../src/domain/display/crisisStoppedRow.js';
import { chainAsShown } from '../../src/domain/display/chainStateShown.js';
import { chainCardUnderSiege } from '../../src/domain/display/economicsCrisisMarks.js';
import { chainCardOnPage } from '../../src/pdf/lib/crisisMarksOnPage.js';
import { SupplyChainFlow } from '../../src/pdf/sections/SupplyChainFlow.jsx';
import { COMPENDIUM_DATA } from '../../src/domain/compendium/generated/compendiumData.generated.js';
import { READINESS_BANDS } from '../../src/data/bandLadders.js';
import { bandFor } from '../../src/domain/state/bands.js';
import { STABILITY_BANDS } from '../../src/domain/display/labelBands.js';
import { LINE_WORDS, LINE_WORD_ORDER, needsWord, supplyLineWord } from '../../src/domain/display/supplyLineWord.js';

const FIXTURE_TOWNS = [['city', 'look-city'], ['thorp', 'look-thorp']];
const CORPUS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'].flatMap((size) => Array.from({ length: 10 }, (_, i) => [size, `f2-ledger-${size}-${i}`]));
const WORDS = Object.values(LINE_WORDS);
const OLD = /\bVulnerable\b/;
const saved = (s) => withPublicProse(s, composePublicProse(s));
const playersAtRest = (s) => projectShareVeil(toPublicSafe(saved(s)), writeShareVeil({}, []));
const FACES = {
  owner: { project: (s) => s, props: { publicDossier: false, playerView: false }, voices: 'owner' },
  players: { project: playersAtRest, props: { publicDossier: true, playerView: true }, voices: 'reader' },
};
const born = (settType, seed) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType }), null, { seed, customContent: {} });

/** The chain the tab's card renders (EconomicsTab.jsx :: chains). */
const tabCard = (c, town) => chainCardUnderSiege(town, c, chainAsShown(c, town));
/** The count of each of the five words the record's own lines should print on this page, by the one function. */
function expectedWords(rec) {
  const out = Object.fromEntries(WORDS.map((w) => [w, 0]));
  for (const c of rec.economicState?.activeChains || []) {
    const shown = tabCard(c, rec);
    if (shown.status !== 'vulnerable') continue;
    out[supplyLineWord(shown, rec).word] += 1;
  }
  return out;
}
/** The text nodes of an element, each its own item, joined by "|" (spans run together in textContent). */
const nodesText = (el) => {
  if (!el) return '';
  const out = [];
  const w = el.ownerDocument.createTreeWalker(el, 4);
  for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue.trim()) out.push(n.nodeValue.trim());
  return `|${out.join('|')}|`;
};
/** The count of each of the five words printed as a word of its own (a chip, an entry's word). */
const countWords = (text) => Object.fromEntries(WORDS.map((w) => [w, text.split(`|${w}|`).length - 1]));

async function mount(el, rec, voices) {
  let view;
  await act(async () => { view = render(<VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}>{el}</VoicesAudience>); });
  return view;
}
async function openEverything(container) {
  const opened = new Set();
  for (let round = 0; round < 12; round++) {
    const closed = [...container.querySelectorAll('[aria-expanded="false"]')].filter((el) => !opened.has(el));
    if (closed.length === 0) break;
    for (const el of closed) { opened.add(el); await act(async () => { fireEvent.click(el); }); }
  }
  for (const d of container.querySelectorAll('details')) d.open = true;
}
/** The flows' section of a rendered tab: the chain cards, by the section that holds the filter words (the switched tab's
 * flows fold, found by its address; its head is in the kit's sentence case, "Economic flows"). */
const flowsText = (container) => {
  const head = container.querySelector('#economics-flows');
  let box = head;
  while (box && !(box.textContent || '').includes('All (')) box = box.parentElement;
  return nodesText(box);
};

/** Every element under a react(-pdf) tree, function components executed. */
const leaves = (node, acc = []) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node === 'string' || typeof node === 'number') { acc.push(String(node)); return acc; }
  if (Array.isArray(node)) { for (const n of node) leaves(n, acc); return acc; }
  if (typeof node.type === 'function') return leaves(node.type(node.props), acc);
  return leaves(node.props?.children, acc);
};

const pages = [];
beforeAll(async () => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
  await loadGenerationLawPayloads();
  await loadVoices();
  for (const [settType, seed] of [...FIXTURE_TOWNS, ...CORPUS]) {
    const T = born(settType, seed);
    for (const [face, f] of Object.entries(FACES)) {
      const rec = f.project(T);
      const live = await mount(<EconomicsTab settlement={rec} narrativeNote={null} saveId={null} {...f.props} />, rec, f.voices);
      await openEverything(live.container);
      const liveText = flowsText(live.container);
      cleanup();
      const twin = await mount(<EconomicsLedger settlement={rec} narrativeNote={null} saveId={null} {...f.props} />, rec, f.voices);
      await openEverything(twin.container);
      const twinText = nodesText(twin.container.querySelector('#economics-flows')?.closest('.lk-secfold')) // C7 (CURES AFTER 12): the section is no disclosure; found by its class;
      cleanup();
      pages.push({ at: `${seed} / ${face}`, face, settType, rec, liveText, twinText });
    }
  }
}, 3_600_000);

describe('(1) NO SURFACE PRINTS THE OLD WORD FOR A LINE\'S STATE, on any town of the guard\'s table', () => {
  test('the Economics tab\'s flow cards and its twin\'s, on both faces', () => {
    expect(pages).toHaveLength((FIXTURE_TOWNS.length + CORPUS.length) * 2);
    const withLines = pages.filter((p) => (p.rec.economicState?.activeChains || []).length > 0);
    expect(withLines.filter((p) => !p.liveText.includes('All (') || !p.twinText.includes('All (')).map((p) => p.at)).toEqual([]);
    expect(pages.filter((p) => OLD.test(p.liveText)).map((p) => `${p.at}: live`)).toEqual([]);
    expect(pages.filter((p) => OLD.test(p.twinText)).map((p) => `${p.at}: twin`)).toEqual([]);
  });
  test('the print\'s chain cards and flow, and the journal\'s helper', () => {
    const faults = [];
    for (const p of pages) {
      for (const c of p.rec.economicState?.activeChains || []) if (OLD.test(chainCardOnPage(c, p.rec).word)) faults.push(`${p.at}: card ${c.chainId}`);
      const text = leaves(SupplyChainFlow({ chains: p.rec.economicState?.activeChains || [], instNames: [], tier: p.settType, town: p.rec })).join(' ');
      if (OLD.test(text)) faults.push(`${p.at}: flow`);
    }
    expect(faults).toEqual([]);
  });
  test('the Compendium\'s reading of a chain\'s state: one entry a word, A to Z, in the Compendium\'s own voice', () => {
    const ladder = COMPENDIUM_DATA.bandLadders.find((l) => l.id === 'chain-status');
    // RE-AIMED 2026-12-22 (RUN 2, row 1287): the list A to Z, "Feeder disrupted" reads "Supplier in trouble", no level "Broken", and three readings in the row's words
    expect(ladder.levels.map((l) => l.name)).toEqual(['Magically sustained', 'No supplier', 'On a substitute', 'Running', 'Strained', 'Supplier in trouble', 'Supply disrupted', 'Trade dependent', 'Transit']);
    expect(Object.fromEntries(ladder.levels.filter((l) => WORDS.includes(l.name)).map((l) => [l.name, l.reading]))).toEqual({
      'Trade dependent': 'The chain runs on a good that is brought in. A closed road, a siege or a blockade would disrupt its supply.',
      'On a substitute': 'The chain runs on a stand-in for the source it wants. It holds while the stand-in does.',
      'Supplier in trouble': 'The chain still runs, but a chain that supplies it is disrupted.',
      'No supplier': 'The chain needs a good that nothing here makes and nothing brings in.',
      Strained: 'The chain still runs, but not on all it needs.',
    });
  });
  test('a house\'s mark: Institutions\' tag and the Services rows (the search draws the same row and card)', async () => {
    const faults = [];
    for (const p of pages.filter((x) => x.settType === 'city' || x.settType === 'metropolis')) {
      const sets = setsWithMarkedHousesWorse(p.rec, computeChainSets(p.rec));
      for (const h of institutionsWithServices(p.rec)) if (OLD.test(houseStatus(h.services, sets)?.label || '')) faults.push(`${p.at}: house ${h.inst.name}`);
      const view = await mount(<ServicesTab services={p.rec.availableServices} settlement={p.rec} narrativeNote={null} {...FACES[p.face].props} />, p.rec, FACES[p.face].voices);
      for (const row of view.container.querySelectorAll('[data-testid="service-row"]')) if (OLD.test(nodesText(row))) faults.push(`${p.at}: row ${row.textContent.slice(0, 40)}`);
      cleanup();
    }
    expect(faults).toEqual([]);
    // THIS CASE'S OWN CLOCK (JOIN CURES 1 unit 6, 2026-12-13): it mounts the Services tab for every city and metropolis page
    // and outran the file's 20,000 ms on a four-core container, the two cases after it then failing on its half-done
    // render. Measured, five runs on a four-core container: 14,885; 17,212 (beside four other files); 18,699; 17,414;
    // 13,938 ms. The slowest doubled: 37,398 ms. The two that failed after it (the search's case, and a house's mark by its
    // needs) take under 130 ms in the same runs and keep the file's clock.
  }, 37_398);
  test('the search draws a house\'s card and its service rows in the word of its needs', async () => {
    const city = pages.find((p) => p.at === 'look-city / owner');
    const sets = setsWithMarkedHousesWorse(city.rec, computeChainSets(city.rec));
    const house = institutionsWithServices(city.rec).find((h) => houseStatus(h.services, sets)?.label === 'Trade dependent');
    const want = new Set([houseStatus(house.services, sets).label, ...house.services.filter((v) => sets.vulnerable.has(v.name) || sets.vulnerable.has(v.institution)).map((v) => markWordOf(sets, v.name, v.institution))]);
    const view = await mount(<DossierSearchResults settlement={city.rec} query={house.inst.name} tabs={[{ id: 'institutions', label: 'Institutions' }, { id: 'services', label: 'Services' }]} onOpenTab={() => {}} />, city.rec, 'owner');
    const text = nodesText(view.container);
    cleanup();
    expect(text).not.toMatch(OLD); // anchored: the next line asserts the same text holds the mark in a new word
    expect(WORDS.some((w) => text.includes(`|${w}|`)), 'anchored: the search prints the mark in the new word').toBe(true);
    expect(new Set(WORDS.filter((w) => text.includes(`|${w}|`))), 'the card and its rows in the words the tabs read from the same needs').toEqual(want);
  });
});

describe('(2) EVERY SURFACE PRINTS FOR ONE LINE THE ONE WORD', () => {
  test('the tab\'s chips, the twin\'s words and the print\'s card words count the function\'s words over the shown lines, page by page', () => {
    const faults = [];
    for (const p of pages) {
      const want = expectedWords(p.rec);
      const print = Object.fromEntries(WORDS.map((w) => [w, 0]));
      for (const c of p.rec.economicState?.activeChains || []) { const w = chainCardOnPage(c, p.rec).word; if (w in print) print[w] += 1; }
      for (const [surface, got] of [['live', countWords(p.liveText)], ['twin', countWords(p.twinText)], ['print', print]]) {
        if (JSON.stringify(got) !== JSON.stringify(want)) faults.push(`${p.at}: ${surface} ${JSON.stringify(got)} / ${JSON.stringify(want)}`);
      }
    }
    expect(faults).toEqual([]);
    expect(pages.some((p) => Object.values(expectedWords(p.rec)).filter(Boolean).length >= 3)).toBe(true);
  });
  // RE-AIMED (row 1522): the key and the captions are gone; each line says its own word beside its name.
  test('the print\'s flow: each line says its state\'s word beside its name, as often as the page has it, and no key stands over them', () => {
    const faults = [];
    for (const p of pages) {
      const chains = p.rec.economicState?.activeChains || [];
      const shown = chains.filter((c) => c && c.status !== 'unexploited').map((c) => chainCardOnPage(c, p.rec).chain);
      const inUse = LINE_WORD_ORDER.map((k) => LINE_WORDS[k]).filter((w) => shown.some((c) => c.status === 'vulnerable' && supplyLineWord(c, p.rec).word === w));
      const text = leaves(SupplyChainFlow({ chains, instNames: [], tier: p.settType, town: p.rec })).join('|');
      if (inUse.length > 1 && text.includes(inUse.join(' / '))) faults.push(`${p.at}: a key prints ${inUse.join(' / ')}`);
      for (const w of WORDS) if (!inUse.includes(w) && text.includes(w)) faults.push(`${p.at}: ${w} printed, not in use`);
      if (inUse.length > 0) {
        const counted = Object.fromEntries(WORDS.map((w) => [w, text.split('|').filter((s) => s === ` · ${w}`).length]));
        const want = Object.fromEntries(WORDS.map((w) => [w, shown.filter((c) => c.status === 'vulnerable' && supplyLineWord(c, p.rec).word === w).length]));
        if (JSON.stringify(counted) !== JSON.stringify(want)) faults.push(`${p.at}: words ${JSON.stringify(counted)} / ${JSON.stringify(want)}`);
      }
    }
    expect(faults).toEqual([]);
  });
  test('a house\'s mark is the word of its needs: "Trade dependent", or "Strained" where none can be carried', async () => {
    const faults = [];
    let seenStrained = false; let seenTrade = false;
    for (const p of pages) {
      const sets = setsWithMarkedHousesWorse(p.rec, computeChainSets(p.rec));
      for (const h of institutionsWithServices(p.rec)) {
        const st = houseStatus(h.services, sets);
        if (!st || st.rank !== 1) continue;
        const needs = (p.rec.economicState?.tradeDependencies || []).filter((d) => d.institution === h.inst.name && !/magical trade infrastructure/i.test(d.impact || ''));
        const want = needsWord(needs)?.word;
        if (st.label !== want) faults.push(`${p.at}: ${h.inst.name} ${st.label} / ${want}`);
        if (st.label === 'Strained') seenStrained = true;
        if (st.label === 'Trade dependent') seenTrade = true;
      }
    }
    expect(faults).toEqual([]);
    expect(seenStrained && seenTrade).toBe(true);
    const city = pages.find((p) => p.at === 'look-city / owner');
    const sets = setsWithMarkedHousesWorse(city.rec, computeChainSets(city.rec));
    const house = institutionsWithServices(city.rec).find((h) => houseStatus(h.services, sets)?.rank === 1);
    const view = await mount(<InstitutionCard {...house} sets={sets} />, city.rec, 'owner');
    expect(WORDS).toContain(view.container.querySelector('[data-testid="institution-status"]').textContent);
    cleanup();
  });
});

describe('(3) THE THREE OTHER LADDERS PRINT THEIR WORD AS BEFORE', () => {
  test('defence readiness, the settlement\'s stability, the governance\'s stability', () => {
    expect(READINESS_BANDS.map((b) => b.label)).toContain('Vulnerable');
    expect(bandFor(30)).toBe('Vulnerable');
    expect(STABILITY_BANDS).toContain('Vulnerable');
    const readiness = COMPENDIUM_DATA.bandLadders.flatMap((l) => l.levels || []).filter((l) => l.name === 'Vulnerable');
    expect(readiness.length).toBeGreaterThan(0);
  });
});

describe('(4) A PLAYERS\' PAGE PRINTS THE FUNCTION\'S WORD FOR THE RECORD THAT PAGE IS HANDED', () => {
  test('on every players\' page, both the tab and its twin count the words the players\' own record gives', () => {
    const faults = [];
    for (const p of pages.filter((x) => x.face === 'players')) {
      const want = expectedWords(p.rec);
      if (JSON.stringify(countWords(p.liveText)) !== JSON.stringify(want)) faults.push(`${p.at}: live`);
      if (JSON.stringify(countWords(p.twinText)) !== JSON.stringify(want)) faults.push(`${p.at}: twin`);
    }
    expect(faults).toEqual([]);
    expect(pages.filter((x) => x.face === 'players').reduce((a, p) => a + Object.values(expectedWords(p.rec)).reduce((x, y) => x + y, 0), 0)).toBeGreaterThan(0);
  });
});
