/**
 * @vitest-environment jsdom
 *
 * supplyShownSurfaces.test.jsx: EVERY SURFACE SAYS WHAT A CHAIN OR AN INSTITUTION LACKS IN THE WORDS OF ONE FILE (`src/domain/display/
 * supplyShown.js`): the Economics page's flows, the print's chain entries, Institutions, the rows of Services, the dossier's search and the
 * Compendium. Towns: the two fixture towns and the sixty-birth corpus of tests/ui/economicsLedgerProves.test.jsx, each on the owner's page
 * and on the players' page stamped at rest.
 *   (1) no surface prints a word that has left the pages, on any town of the table;
 *   (2) every surface prints for one chain or one institution the one word;
 *   (3) the three other ladders print their word as before;
 *   (4) a players' page prints the word of the record that page is handed.
 */
import React from 'react';
import { chainsOnPage } from '../../src/domain/display/chainsOnPage.js';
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
import { InstitutionCard, institutionsWithServices } from '../../src/components/new/tabs/InstitutionsTab.jsx';
import DossierSearchResults from '../../src/components/dossier/DossierSearchResults.jsx';
import { serviceCardShown } from '../../src/domain/display/economicsCrisisMarks.js';
import { chainLineShown, rowMarkText, supplyOfHouse, supplyOfRow } from '../../src/domain/display/supplyShown.js';
import { SupplyChainFlow } from '../../src/pdf/sections/SupplyChainFlow.jsx';
import { COMPENDIUM_DATA } from '../../src/domain/compendium/generated/compendiumData.generated.js';
import { READINESS_BANDS } from '../../src/data/bandLadders.js';
import { bandFor } from '../../src/domain/state/bands.js';
import { STABILITY_BANDS } from '../../src/domain/display/labelBands.js';

const FIXTURE_TOWNS = [['city', 'look-city'], ['thorp', 'look-thorp']];
const CORPUS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'].flatMap((size) => Array.from({ length: 10 }, (_, i) => [size, `f2-ledger-${size}-${i}`]));
/** The words that have left every page. */
const OLD = /\bVulnerable\b|Supply disrupted|\bReduced\b|\bStrained\b|Supplier in trouble|No supplier|On a substitute/;
/** A state word standing alone. */
const STATE = /^(Trade dependent|Magically sustained|Running|Transit|Short of [^.]+|Stopped for lack of [^.]+)$/;
/** @param {string[]} words */
const counted = (words) => JSON.stringify(Object.entries(Object.groupBy(words, (w) => w)).map(([w, all]) => [w, all.length]).sort());
const saved = (s) => withPublicProse(s, composePublicProse(s));
const playersAtRest = (s) => projectShareVeil(toPublicSafe(saved(s)), writeShareVeil({}, []));
const FACES = {
  owner: { project: (s) => s, props: { publicDossier: false, playerView: false }, voices: 'owner' },
  players: { project: playersAtRest, props: { publicDossier: true, playerView: true }, voices: 'reader' },
};
const born = (settType, seed) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType }), null, { seed, customContent: {} });

/** The words the record's own chains print on its page, and the service economy's cards. */
// RE-KEYED (the economics-true order, E5): the words of the chains a page prints
const chainWords = (rec) => chainsOnPage(rec).map((c) => chainLineShown(rec, c).word).filter(Boolean);
const expectedWords = (rec) => counted([...chainWords(rec), ...(rec.economicState?.institutionalServices || []).map((svc) => serviceCardShown(rec, svc).word).filter(Boolean)]);
/** The text nodes of an element, each its own item, joined by "|" (spans run together in textContent). */
const nodesText = (el) => {
  if (!el) return '';
  const out = [];
  const w = el.ownerDocument.createTreeWalker(el, 4);
  for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue.trim()) out.push(n.nodeValue.trim());
  return `|${out.join('|')}|`;
};
/** The state words a page prints, each a text of its own. */
const countWords = (text) => counted(text.split('|').filter((t) => STATE.test(t)));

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
      for (const c of p.rec.economicState?.activeChains || []) if (OLD.test(chainLineShown(p.rec, c).word)) faults.push(`${p.at}: card ${c.chainId}`);
      const text = leaves(SupplyChainFlow({ chains: p.rec.economicState?.activeChains || [], instNames: [], tier: p.settType, town: p.rec })).join(' ');
      if (OLD.test(text)) faults.push(`${p.at}: flow`);
    }
    expect(faults).toEqual([]);
  });
  test('the Compendium lists the states a chain can print, A to Z, each with its reading', () => {
    const ladder = COMPENDIUM_DATA.bandLadders.find((l) => l.id === 'chain-status');
    expect(ladder.levels.map((l) => l.name)).toEqual(['Magically sustained', 'Running', 'Short of a good', 'Stopped for lack of a good', 'Trade dependent', 'Transit']);
    expect(ladder.levels.filter((l) => !(l.name === 'Transit' ? /^[A-Z][^.]+\. [A-Z][^.]+\.$/ : /^[A-Z][^.]+\.$/).test(l.reading))).toEqual([]); // Transit alone has two sentences
  });
  test('a house\'s mark: Institutions\' tag and the Services rows (the search draws the same row and card)', async () => {
    const faults = [];
    for (const p of pages.filter((x) => x.settType === 'city' || x.settType === 'metropolis')) {
      for (const h of institutionsWithServices(p.rec)) if (OLD.test(`${supplyOfHouse(p.rec, h.inst.name)?.words ?? ''}`)) faults.push(`${p.at}: house ${h.inst.name}`);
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
  test('the search draws an institution\'s card and its service rows in the words of its pages', async () => {
    const at = pages.filter((p) => p.face === 'owner').flatMap((p) => institutionsWithServices(p.rec).map((h) => ({ p, h })));
    const found = at.find(({ p, h }) => supplyOfHouse(p.rec, h.inst.name)?.pill && h.services.some((svc) => supplyOfRow(p.rec, 'service', svc)?.pill));
    expect(found, 'anchored: an institution and a service of its own are trade dependent').toBeTruthy();
    const { p, h } = found;
    const view = await mount(<DossierSearchResults settlement={p.rec} query={h.inst.name} tabs={[{ id: 'institutions', label: 'Institutions' }, { id: 'services', label: 'Services' }]} onOpenTab={() => {}} />, p.rec, 'owner');
    const text = nodesText(view.container);
    cleanup();
    expect(text).toContain('|Trade dependent|');
    expect(text).not.toMatch(OLD); // anchored: the line above finds the word in the same text
  });
});

describe('(2) EVERY SURFACE PRINTS FOR ONE LINE THE ONE WORD', () => {
  test('the page\'s entries, page by page', () => {
    const faults = [];
    for (const p of pages) {
      const want = expectedWords(p.rec);
      for (const [surface, got] of [['live', countWords(p.liveText)], ['twin', countWords(p.twinText)]]) if (got !== want) faults.push(`${p.at}: ${surface} ${got} / ${want}`);
    }
    expect(faults).toEqual([]);
    const all = pages.map((p) => expectedWords(p.rec)).join('');
    for (const word of ['Trade dependent', 'Running', 'Transit', 'Short of ']) expect(all, 'anchored: the table holds the state').toContain(word);
  });
  // RE-AIMED (row 1522): the key and the captions are gone; each line says its own word beside its name.
  test('the print\'s flow: each line says its state\'s word beside its name, as often as the page has it', () => {
    const faults = [];
    for (const p of pages) {
      const chains = chainsOnPage(p.rec);
      const text = leaves(SupplyChainFlow({ chains, instNames: [], tier: p.settType, town: p.rec }));
      const got = counted(text.filter((t) => t.startsWith(' \u00b7 ')).map((t) => t.slice(3)).filter((t) => STATE.test(t)));
      const want = counted(chains.filter((c) => c && c.status !== 'unexploited').map((c) => chainLineShown(p.rec, c).word).filter(Boolean));
      if (got !== want) faults.push(`${p.at}: ${got} / ${want}`);
    }
    expect(faults).toEqual([]);
  });
  test('an institution\'s card prints its own state: a pill where it is brought in, a mark and no pill where it lacks it', async () => {
    const seen = new Set();
    const faults = [];
    for (const p of pages.filter((x) => x.face === 'owner')) {
      for (const h of institutionsWithServices(p.rec)) {
        const lack = supplyOfHouse(p.rec, h.inst.name);
        if (!lack || (seen.has(lack.state) && lack.state === 'bought')) continue;
        seen.add(lack.state);
        const view = await mount(<InstitutionCard {...h} settlement={p.rec} crisisMark={rowMarkText(p.rec, 'house', h.inst)} />, p.rec, 'owner');
        const pill = view.container.querySelector('[data-testid="institution-status"]')?.textContent ?? null;
        const text = view.container.textContent || '';
        cleanup();
        if (pill !== lack.pill || (lack.mark && !text.includes(lack.mark))) faults.push(`${p.at}: ${h.inst.name} "${pill}" / ${lack.words}`);
      }
    }
    expect(faults).toEqual([]);
    expect([...seen].sort(), 'anchored: both states are met').toEqual(expect.arrayContaining(['bought', 'short']));
  }, 120_000);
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
      if (countWords(p.liveText) !== want) faults.push(`${p.at}: live`);
      if (countWords(p.twinText) !== want) faults.push(`${p.at}: twin`);
    }
    expect(faults).toEqual([]);
    expect(pages.filter((x) => x.face === 'players' && expectedWords(x.rec) !== '[]').length).toBeGreaterThan(0);
  });
});
