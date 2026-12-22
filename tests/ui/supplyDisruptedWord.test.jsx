/**
 * @vitest-environment jsdom
 *
 * supplyDisruptedWord.test.jsx: THE OWNER'S WORD "SUPPLY DISRUPTED" ON EVERY SURFACE (LOOK LEDGER 10, unit W3; the owner's word
 * of 2026-12-12, "change "impaired" to "supply lines disrupted" or a more appropriate term", as the chair ruled it: E-130 point
 * 3, E-131 point 3 (b)). No printed form of the word family (impaired, impair, impairs, impairment) stands on any surface:
 *   (1) the minted look pages;
 *   (2) the tabs as the app mounts them (Economics and its twin, Services, Institutions, the Outlook, the Supply Chains panel's
 *       rows), on the two fixture towns and three crisis towns, on the owner's page and on the players' page at rest;
 *   (3) the print's flow and chain cards, the Compendium's ladder and its Economy card, the one function's words;
 * and the new words stand where the old ones stood (a chip, a count, the siege's list). Each clause has a plant (STATE,
 * LOOK LEDGER 10, W3). The record keeps its token and its sentences: nothing here reads a stored byte as changed.
 */
import React from 'react';
import { act } from 'react';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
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
import InstitutionsTab from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { ViabilityTab } from '../../src/components/new/tabs/ViabilityTab.jsx';
import { ChainRow } from '../../src/components/new/SupplyChainsPanel.jsx';
import { EconomyTab } from '../../src/components/compendium/CatalogTabs.jsx';
import { chainCardOnPage } from '../../src/pdf/lib/crisisMarksOnPage.js';
import { SupplyChainFlow } from '../../src/pdf/sections/SupplyChainFlow.jsx';
import { COMPENDIUM_DATA } from '../../src/domain/compendium/generated/compendiumData.generated.js';
import { LINE_WORDS } from '../../src/domain/display/supplyLineWord.js';
import { IMPAIRED_LIST, stressEffectsShown } from '../../src/domain/display/impairedListShown.js';

const OLD = /\bimpair/i;
const PAGES_DIR = resolve(process.cwd(), 'docs', 'samples', 'organic-craft');
const birthFixture = (settType, seed) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType }), null, { seed, customContent: {} });
/** A crisis town as the crisis tests birth it (tests/components/economicsChainStateUnderCrisis.test.jsx). */
const birthCrisis = (settType, stresses, seed) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType, selectedStressesRandom: false,
  selectedStresses: stresses, _randomizePriorities: true }), null, { seed, customContent: {} });
const TOWNS = [
  ['look-city', () => birthFixture('city', 'look-city')],
  ['look-thorp', () => birthFixture('thorp', 'look-thorp')],
  ['rw3-metropolis-under_siege-1', () => birthCrisis('metropolis', ['under_siege'], 'rw3-metropolis-under_siege-1')],
  ['rw3-town-under_siege+famine-1', () => birthCrisis('town', ['under_siege', 'famine'], 'rw3-town-under_siege+famine-1')],
  ['rw3-thorp-famine-1', () => birthCrisis('thorp', ['famine'], 'rw3-thorp-famine-1')],
];
const saved = (s) => withPublicProse(s, composePublicProse(s));
const playersAtRest = (s) => projectShareVeil(toPublicSafe(saved(s)), writeShareVeil({}, []));
const FACES = {
  owner: { project: (s) => s, props: { publicDossier: false, playerView: false }, voices: 'owner' },
  players: { project: playersAtRest, props: { publicDossier: true, playerView: true }, voices: 'reader' },
};
/** The text nodes of an element, each its own item, joined by "|". */
const nodesText = (el) => {
  if (!el) return '';
  const out = [];
  const w = el.ownerDocument.createTreeWalker(el, 4);
  for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue.trim()) out.push(n.nodeValue.trim());
  return `|${out.join('|')}|`;
};
/** The words of the markup a reader can also meet: titles, labels and alternative text. */
const attrsText = (el) => [...el.querySelectorAll('[title],[aria-label],[alt],[placeholder]')]
  .map((e) => ['title', 'aria-label', 'alt', 'placeholder'].map((a) => e.getAttribute(a) || '').join('|')).join('|');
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
/** Every string under a react(-pdf) tree, function components executed. */
const leaves = (node, acc = []) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node === 'string' || typeof node === 'number') { acc.push(String(node)); return acc; }
  if (Array.isArray(node)) { for (const n of node) leaves(n, acc); return acc; }
  if (typeof node.type === 'function') return leaves(node.type(node.props), acc);
  for (const k of ['label', 'title']) if (typeof node.props?.[k] === 'string') acc.push(node.props[k]);
  return leaves(node.props?.children, acc);
};

const surfaces = [];
const records = [];
beforeAll(async () => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
  await loadGenerationLawPayloads();
  await loadVoices();
  for (const [name, birth] of TOWNS) {
    const T = birth();
    records.push({ name, rec: T });
    for (const [face, f] of Object.entries(FACES)) {
      const rec = f.project(T);
      const tabs = {
        economics: <EconomicsTab settlement={rec} narrativeNote={null} saveId={null} {...f.props} />,
        ledger: <EconomicsLedger settlement={rec} narrativeNote={null} saveId={null} {...f.props} />,
        services: <ServicesTab services={rec.availableServices} settlement={rec} narrativeNote={null} {...f.props} />,
        institutions: <InstitutionsTab settlement={rec} {...f.props} />,
        outlook: <ViabilityTab settlement={rec} narrativeNote={null} {...f.props} />,
      };
      for (const [tab, el] of Object.entries(tabs)) {
        const view = await mount(el, rec, f.voices);
        await openEverything(view.container);
        surfaces.push({ at: `${name} / ${face} / ${tab}`, text: `${nodesText(view.container)}${attrsText(view.container)}` });
        cleanup();
      }
    }
    const chains = T.economicState?.activeChains || [];
    const rows = await mount(<div>{chains.map((c, i) => <ChainRow key={i} chain={c} instNames={[]} primaryExports={[]} mobile={false} />)}</div>, T, 'owner');
    surfaces.push({ at: `${name} / owner / supply chains panel`, text: nodesText(rows.container) });
    cleanup();
    surfaces.push({ at: `${name} / print / flow`, text: leaves(SupplyChainFlow({ chains, instNames: [], tier: T.tier, town: T })).join('|') });
    surfaces.push({ at: `${name} / print / chain cards`, text: chains.map((c) => chainCardOnPage(c, T).word).join('|') });
  }
  const compendium = await mount(<EconomyTab />, null, 'owner');
  surfaces.push({ at: 'compendium / economy card', text: nodesText(compendium.container) });
  cleanup();
}, 3_600_000);

describe('(1) THE MINTED LOOK PAGES print no form of the word', () => {
  test('every look page, as minted', () => {
    const pages = readdirSync(PAGES_DIR).filter((f) => f.startsWith('look-') && f.endsWith('.html'));
    expect(pages.length).toBeGreaterThan(30);
    expect(pages.filter((f) => OLD.test(readFileSync(resolve(PAGES_DIR, f), 'utf8').replace(/<[^>]*>/g, ' ')))).toEqual([]);
  });
});

describe('(2) THE TABS AS THE APP MOUNTS THEM print no form of the word, on both faces', () => {
  test('Economics and its twin, Services, Institutions, the Outlook, the panel\'s rows, the print', () => {
    expect(surfaces.length).toBe(TOWNS.length * (2 * 5 + 3) + 1);
    expect(surfaces.filter((s) => OLD.test(s.text)).map((s) => `${s.at}: ${s.text.match(new RegExp(`.{0,90}${OLD.source}.{0,40}`, 'i'))?.[0]}`)).toEqual([]);
  });
  test('anchored: the new state word stands where the old one stood (a chip on the tab, the twin and the print)', () => {
    const on = (re) => surfaces.filter((s) => re.test(s.at) && s.text.includes('|Supply disrupted|')).map((s) => s.at.split(' / ')[0]);
    for (const tab of [/owner \/ economics$/, /owner \/ ledger$/, /print \/ chain cards$/]) expect(on(tab), String(tab)).toContain('rw3-metropolis-under_siege-1');
  });
  test('anchored: a count says "disrupted", with "supply" standing in the head\'s own words or not at all', () => {
    const heads = surfaces.filter((s) => /owner \/ (economics|ledger)$/.test(s.at)).map((s) => s.text.match(/Supply chains \(([^)]*)\)/)?.[1] || '');
    expect(heads.some((h) => /\b\d+ disrupted$/.test(h))).toBe(true);
  });
});

describe('(3) THE WORDS THEMSELVES', () => {
  // RE-AIMED 2026-12-22 (RUN 2, rows 617 and 1287): "Feeder disrupted" reads "Supplier in trouble", as the Compendium's list has it
  test('the one function\'s words: "Supplier in trouble" in the old word\'s place', () => {
    expect(Object.values(LINE_WORDS).filter((w) => OLD.test(w))).toEqual([]);
    expect(LINE_WORDS.feederImpaired).toBe('Supplier in trouble');
  });
  test('the Compendium\'s ladder and its generated data', () => {
    const ladder = COMPENDIUM_DATA.bandLadders.find((l) => l.id === 'chain-status');
    expect(JSON.stringify(ladder)).not.toMatch(OLD); // anchored: the next line asserts the same ladder holds the new state
    expect(ladder.levels.map((l) => l.name)).toContain('Supply disrupted');
    expect(surfaces.find((s) => s.at === 'compendium / economy card').text).toMatch(/would disrupt its supply/);
  });
  test('the siege\'s list on the Outlook and the print: "N institutions with supply disrupted by siege: ..." (W3b)', () => {
    const lines = [];
    for (const { rec } of records) {
      for (const issue of rec.economicViability?.issues || []) {
        const d = typeof issue?.description === 'object' && issue.description ? (issue.description.short || issue.description.text) : issue?.description;
        if (typeof d !== 'string' || !IMPAIRED_LIST.test(d)) continue;
        for (const shown of stressEffectsShown([issue], rec)) lines.push(String(shown.description));
      }
    }
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.filter((l) => !/^(1 institution|\d+ institutions) with supply disrupted by siege: .+\.$/.test(l))).toEqual([]);
  });
});
