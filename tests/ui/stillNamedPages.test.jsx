/** @vitest-environment jsdom */
/**
 * stillNamedPages.test.jsx: THE PAGES THAT "STILL NAMED" NAMES ARE THE PAGES THAT SAY THE NAME, NO MORE AND NO LESS (docs/chair/2026-12-25/round-2/after.md, class 11). The one
 * table of the pages (copy/townPages.js) is walked against the tabs of a dossier, and what "What changes" says after something is taken out is
 * read beside the printed pages of the settlement as it then stands.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { linesOf, storeFor } from '../components/pageCensusWalk.shared.mjs';

const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import OutputContainer from '../../src/components/OutputContainer.jsx';
import { namesOnPages } from '../../src/components/townPages/heldNames.js';
import { FIELDS_APART, pagesThatSay, stillNamedLine } from '../../src/copy/townPages.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { withSayings } from '../../src/components/townPages/saidOnPages.js';
import { stillNamedApart } from '../helpers/stillNamedBothWays.js';

window.matchMedia = vi.fn((q) => ({ media: q, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
afterEach(cleanup);
/** The words of one page of the dossier, every disclosure on it open; null where the dossier has no such tab. @param {Element} container @param {string} page */
async function pageSays(container, page) {
  const tabs = (/** @type {string} */ name) => [...container.querySelectorAll(`[aria-label="${name}"] [role="tab"]`)];
  await waitFor(() => expect(tabs('Dossier sections').length).toBeGreaterThan(0));
  for (let g = 0; g < tabs('Dossier sections').length; g += 1) {
    fireEvent.click(tabs('Dossier sections')[g]);
    const tab = tabs('Dossier pages').find((t) => (t.textContent || '').trim() === page);
    if (!tab) continue;
    fireEvent.click(tab);
    const panel = () => container.querySelector(`#sf-panel-${(tab.id || '').replace(/^sf-tab-/, '')}`);
    await waitFor(() => expect((panel()?.textContent || '').length).toBeGreaterThan(15), { timeout: 8000 });
    for (let pass = 0; pass < 3; pass += 1) for (const e of panel()?.querySelectorAll('[aria-expanded="false"]') ?? []) if (!e.hasAttribute('aria-haspopup')) fireEvent.click(e);
    const said = [];
    // the comma between two names of a line is drawn by the page's own sheet, so each run of text is read alone as well
    for (const walk = document.createTreeWalker(/** @type {Element} */ (panel()), 4); walk.nextNode();) said.push(walk.currentNode.nodeValue);
    return `${linesOf(/** @type {Element} */ (panel())).join('\n')}\n${said.join('\n')}`;
  }
  return null;
}

/** Every page of the dossier by the word on its tab, with its words. @param {Element} container @returns {Promise<Map<string, string>>} */
async function everyPage(container) {
  const tabs = (/** @type {string} */ name) => [...container.querySelectorAll(`[aria-label="${name}"] [role="tab"]`)];
  await waitFor(() => expect(tabs('Dossier sections').length).toBeGreaterThan(0));
  const names = new Set(tabs('Dossier sections').flatMap((_, g) => { fireEvent.click(tabs('Dossier sections')[g]); return tabs('Dossier pages').map((t) => (t.textContent || '').trim()); }));
  const pages = new Map();
  for (const name of names) pages.set(name, await pageSays(container, name) ?? '');
  return pages;
}

const SIZES = ['village', 'town', 'city', 'hamlet', 'metropolis', 'thorp'];
const CRISES = ['under_siege', 'famine', 'occupied', 'insurgency', 'plague_onset'];
const FORGE = { ...DEFAULT_CONFIG, tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', _randomizePriorities: true, nearbyResourcesRandom: true, selectedStressesRandom: true };
/** What is taken out, one kind after the other. @type {Record<string, (s: any, i: number) => any>} */
const TAKEN = {
  import: (s, i) => ({ kind: 'remove-import', label: s.economicState.primaryImports[i % s.economicState.primaryImports.length] }),
  export: (s, i) => ({ kind: 'remove-export', label: s.economicState.primaryExports[i % s.economicState.primaryExports.length] }),
  institution: (s, i) => ({ kind: 'remove-institution', name: s.institutions[(i * 7) % s.institutions.length].name }),
  crisis: (s) => ({ kind: 'remove-crisis', type: [s.stress].flat()[0].type }),
  person: (s, i) => ({ kind: 'remove-person', id: s.npcs[(i * 3) % s.npcs.length].id }),
};
const KINDS = Object.keys(TAKEN);

describe('the pages under "Still named" are the pages where the words stand', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); await withSayings(null); });
  const read = { towns: 0, names: 0, pages: new Set() };
  for (let i = 0; i < 60; i += 1) {
    const what = KINDS[i % KINDS.length];
    test(`${what}, settlement ${i}`, async () => {
      const born = generateSettlementPipeline(birthConfig({ ...FORGE, settType: SIZES[i % SIZES.length], ...(what === 'crisis' ? { selectedStresses: [CRISES[(i / 5 | 0) % CRISES.length]], selectedStressesRandom: false } : {}) }), null, { seed: `still-named-${i}`, customContent: {} });
      const change = TAKEN[what](born, i);
      read.towns += 1;
      if (change.label === undefined && change.kind.endsWith('port')) return; // the smallest places may bring in or send out nothing
      const done = applyTownChange({ id: 'save-1', settlement: born }, change);
      expect(done.ok, JSON.stringify(done).slice(0, 80)).toBe(true);
      const town = /** @type {any} */ (done).town.settlement;
      const told = namesOnPages(born, town);
      if (!told.length) return;
      mocks.store = storeFor(town, vi.fn);
      const { container } = render(<OutputContainer settlement={town} />);
      const pages = await everyPage(container);
      expect(pages.size).toBeGreaterThan(15);
      read.names += told.filter((x) => x.said.length).length; for (const page of told.flatMap((x) => x.said)) read.pages.add(page);
      expect(stillNamedApart(told, town, pages)).toEqual([]);
    }, 120000);
  }
  // the notes on how a people build are printed in the book and the journal alone: a good that they name is on no page for that
  for (const [i, size, label] of /** @type {const} */ ([[2, 'city', 'Timber'], [40, 'village', 'Timber'], [42, 'city', 'Stone'], [60, 'village', 'Timber']])) test(`a good that the notes of the book name too, settlement ${i}`, async () => {
    const born = generateSettlementPipeline(birthConfig({ ...FORGE, settType: size }), null, { seed: `still-named-notes-${i}`, customContent: {} });
    const done = applyTownChange({ id: 'save-1', settlement: born }, { kind: 'remove-import', label });
    expect(done.ok, JSON.stringify(done).slice(0, 80)).toBe(true);
    const town = /** @type {any} */ (done).town.settlement;
    expect(String(town.culturalNotes).toLowerCase(), 'NOT VACUOUS').toContain(label.toLowerCase());
    mocks.store = storeFor(town, vi.fn);
    const { container } = render(<OutputContainer settlement={town} />);
    expect(stillNamedApart(namesOnPages(born, town), town, await everyPage(container))).toEqual([]);
  }, 120000);
  test('the sweep read names on enough pages to say something', () => {
    expect(read.towns).toBe(60);
    expect(read.names).toBeGreaterThan(20);
    expect(read.pages.size).toBeGreaterThan(5);
  });
});

describe('the one table of the pages', () => {
  test('every page it names is a tab of the dossier, by the word on the tab', async () => {
    const town = generateSettlementPipeline(birthConfig({ ...FORGE, settType: 'town', selectedStresses: ['famine'], selectedStressesRandom: false }), null, { seed: 'still-named-tabs', customContent: {} });
    mocks.store = storeFor(town, vi.fn);
    const { container } = render(<OutputContainer settlement={town} />);
    const named = new Set([...FIELDS_APART, ...Object.keys(town), 'traditions', 'rumours'].flatMap(pagesThatSay));
    for (const page of named) expect(await pageSays(container, page), page).not.toBeNull();
  }, 60000);
  test('a hook stands on Plot hooks, and the notable connection on Overview', () => {
    for (const field of ['economicViability.plotHooks', 'npcs.plotHooks', 'conflicts.plotHooks', 'history.currentTensions.plotHooks', 'history.historicalEvents.plotHooks', 'economicState.safetyProfile.plotHooks']) expect(pagesThatSay(field), field).toEqual(['Plot hooks']);
    expect(pagesThatSay('prominentRelationship')).toEqual(['Overview']);
    expect(pagesThatSay('conflicts')).toEqual(['Overview', 'Power']);
  });
  test('the line names the thing and its pages', () => {
    expect(stillNamedLine('Iron', ['Economics', 'NPCs', 'Plot hooks'])).toBe('Iron, on Economics, NPCs and Plot hooks');
  });
});
