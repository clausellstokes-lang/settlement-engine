/** @vitest-environment jsdom */
/**
 * defencePrinted.test.jsx: SPELLING 2, unit (ii). THE WORD "Defense" IS PRINTED "Defence"; THE STORED WORD STAYS.
 *
 * The owner's word of 2026-12-19 ("British spelling everywhere"); the chair's rulings of 18:08 and 18:11 UTC (Z-33
 * point 9): the stored "Defense" stays letter for letter wherever code reads it (every save, catalogue row and
 * comparison, and the battery's view key 'Systems/Defense'); only the word printed for a person changes, through ONE
 * print-step map keyed by the stored value (`src/data/categoryVocabulary.js` :: printedGroupingOf).
 *
 * The four places it prints: the dossier's tab (OutputContainer), the Overview's status row (OverviewTab), the
 * Summary's tile (SummaryTab), and the Guide's list of the dossier's tabs (HowToUse). Each is read as rendered. The
 * comparisons: the census walk keeps the view key 'Systems/Defense' and reads the tab's panel through it; the page
 * battery's NEW1 finds the Overview's row by the printed word through the same map.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { configOf, censusGrid, storeFor, walkDossier } from '../components/pageCensusWalk.shared.mjs';

const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => (selector ? selector(mocks.store) : mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store;
  return { useStore, default: useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import OutputContainer from '../../src/components/OutputContainer.jsx';
import HowToUse from '../../src/components/HowToUse.jsx';
import SummaryTab from '../../src/components/new/SummaryTab.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { pageCensusFindings } from '../../src/domain/coherence/pageCensusFindings.js';
import { INSTITUTION_GROUPINGS, printedGroupingOf, storedGroupingOfPrinted } from '../../src/data/categoryVocabulary.js';

const viewport = { matches: false, listeners: new Set() };
window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, get matches() { return viewport.matches; }, addEventListener: (_t, f) => viewport.listeners.add(f), removeEventListener: (_t, f) => viewport.listeners.delete(f), addListener: (f) => viewport.listeners.add(f), removeListener: (f) => viewport.listeners.delete(f) })));
afterEach(cleanup);

/** Every element whose own text is exactly `word`. @param {Element} root @param {string} word */
const exactly = (root, word) => [...root.querySelectorAll('*')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && (n.nodeValue || '').trim() === word));

/** @type {any} */ let town;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const row = censusGrid()[0];
  town = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
}, 120000);

describe('"Defense" is printed "Defence" through one map; the stored word stays', () => {
  test('the map: keyed by the stored word; the stored grouping stays "Defense"; other words print as stored', () => {
    expect(INSTITUTION_GROUPINGS).toContain('Defense');
    expect(printedGroupingOf('Defense')).toBe('Defence');
    expect(storedGroupingOfPrinted('Defence')).toBe('Defense');
    for (const g of INSTITUTION_GROUPINGS.filter((x) => x !== 'Defense')) expect(printedGroupingOf(g)).toBe(g);
  });

  test('the Guide\'s list of the dossier\'s tabs prints "Defence" and not "Defense"', () => {
    const { container } = render(<HowToUse />);
    expect(exactly(container, 'Defence').length).toBeGreaterThan(0);
    expect(exactly(container, 'Defense')).toEqual([]);
  });

  test('the Summary\'s tile prints "Defence" and not "Defense"', () => {
    mocks.store = storeFor(town, vi.fn);
    const { container } = render(<SummaryTab settlement={town} />);
    expect(exactly(container, 'Defence').length).toBeGreaterThan(0);
    expect(exactly(container, 'Defense')).toEqual([]);
  });

  test('the dossier: the tab and the Overview\'s row print "Defence"; the walk keeps the view key "Systems/Defense"', async () => {
    mocks.store = storeFor(town, vi.fn);
    const { container } = render(<OutputContainer settlement={town} />);
    const views = await walkDossier(container, { fireEvent, waitFor, expect });
    const tabs = [...container.querySelectorAll('[aria-label="Dossier pages"] [role="tab"]')].map((t) => (t.textContent || '').trim());
    expect(tabs.length).toBeGreaterThan(0);
    // the Systems group stands selected last but one; read every tab word the walk met through the keys instead
    expect(Object.keys(views)).toContain('Systems/Defense');
    expect(Object.keys(views)).not.toContain('Systems/Defence'); // anchored: the same keys are found to hold "Systems/Defense" on the line above
    expect(views['Systems/Defense'].length).toBeGreaterThan(3);
    // the status row reads as one line, its label then its value ("Defence:Vulnerable")
    expect(views['Summary/Overview'].filter((l) => /^Defence:/.test(l)).length).toBe(1);
    expect(views['Summary/Overview'].filter((l) => /^Defense\b/.test(l))).toEqual([]);
  }, 120000);

  test('the tab itself prints "Defence" (the Systems group opened)', async () => {
    mocks.store = storeFor(town, vi.fn);
    const { container } = render(<OutputContainer settlement={town} />);
    const groups = () => [...container.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')];
    await waitFor(() => expect(groups().length).toBeGreaterThan(0));
    fireEvent.click(groups().find((g) => (g.textContent || '').trim() === 'Systems'));
    const tabs = () => [...container.querySelectorAll('[aria-label="Dossier pages"] [role="tab"]')].map((t) => (t.textContent || '').trim());
    await waitFor(() => expect(tabs()).toContain('Defence'));
    expect(tabs()).not.toContain('Defense'); // anchored: the same tabs are found to hold "Defence" on the line above
  }, 120000);

  test('the battery\'s NEW1 finds the Overview\'s row by its printed word', () => {
    const found = pageCensusFindings(town, { 'Summary/Overview': ['Brindle', 'Town · Council · underdefended', 'Defence: Fortress'] /* RE-AIMED 2026-12-22 (RUN 2, CURES AFTER 20, A3 (R4), b91cf167b7): the row is one line, its label then its verdict, as the page renders it */ });
    expect(found.map((f) => f.row)).toContain('NEW1');
  });
});
