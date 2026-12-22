/** @vitest-environment jsdom */
/**
 * THE TRADE GOODS' PLUS (TOWN PAGES 3; the twenty-third chair's word of 09:27 UTC on 2026-12-19): for the maker alone, on the
 * maker's own saved page, the Economics page's Trade Profile draws ONE plus mark first in its body, above the two rolls;
 * where the town has no Trade Profile today, the maker's page draws that section holding the mark alone. Read by the plus
 * mark's one reading (AddMark.jsx). A reader's page and the preview draw exactly as before: no plus mark in their
 * document, with goods and without, and no Trade Profile where none is drawn today.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  storeState: {
    settlement: null, savedSettlements: [], userPrefs: {}, editMode: false, auth: { tier: 'free', user: null },
    applyUserEditAction: () => {}, revertUserEditAction: () => {},
  },
}));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.storeState);
  useStore.getState = () => mocks.storeState;
  useStore.setState = () => {};
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/components/new/tabs/OverviewTab', () => ({ default: () => <div data-testid="overview-stub" /> }));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

function installMatchMedia(matches) {
  window.matchMedia = vi.fn((query) => ({ media: query, matches, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
}
async function load() {
  vi.resetModules();
  const OutputContainer = (await import('../../src/components/OutputContainer.jsx')).default;
  const { EditKitContext, INERT_KIT } = await import('../../src/components/editKit/EditKitContext.jsx');
  return { OutputContainer, EditKitContext, INERT_KIT };
}

const goodsTown = () => generateSettlementPipeline({ settType: 'town' }, null, { seed: 'trade-mark-goods', customContent: {} });
/** A town with no trade at all: no export, import, unmet need or local production. */
const bareTown = () => {
  const t = goodsTown();
  t.economicState = { ...t.economicState, primaryExports: [], primaryImports: [], necessityImports: [], localProduction: [], tradeLinks: [], unmetNeeds: [] };
  t.resourceAnalysis = { ...(t.resourceAnalysis || {}), imports: [] };
  return t;
};

afterEach(() => { cleanup(); mocks.storeState.savedSettlements = []; });

/** The page drawn as a given viewer: `kit` the edit kit's value (null: no provider, as a reader's page), the dossier's props. */
async function draw(settlement, { kit = null, props = {} } = {}) {
  installMatchMedia(false);
  const { OutputContainer, EditKitContext, INERT_KIT } = await load();
  mocks.storeState.savedSettlements = [{ id: 's1', settlement }];
  const value = kit === 'maker' ? { ...INERT_KIT, owner: true, editing: true } : kit === 'maker-reading' ? { ...INERT_KIT, owner: true, editing: false } : kit;
  const page = <OutputContainer settlement={settlement} {...props} />;
  const view = render(value ? <EditKitContext.Provider value={value}>{page}</EditKitContext.Provider> : page);
  await screen.findByRole('tab', { name: /Overview/ });
  return view;
}
const openEconomics = async (container) => {
  const group = [...container.querySelectorAll('[role="tab"]')].find((t) => /Systems/i.test(t.textContent || ''));
  if (group) { fireEvent.click(group); await new Promise((r) => setTimeout(r, 0)); }
  const tab = container.querySelector('#sf-tab-economics');
  // RE-AIMED (TOWN SECOND 1, M-MARK): the Economics page is a lazy part; on a cold run its first load outlasts the default
  // second of `waitFor` (measured: red at this line once in four runs, green in the three after). The same wait, given time.
  if (tab) { fireEvent.click(tab); await waitFor(() => expect(container.querySelector('.lk-ledger-page')).not.toBeNull(), { timeout: 15_000 }); }
  return tab;
};

// RE-AIMED (TOWN SECOND 2, R1 of the twenty-fourth chair's word of 06:05 UTC on 2026-12-20: every plus leaves the pages; "Add trade
// good" is a line of the bookmark's actions, drawn wherever the door would open, WITH OR WITHOUT Edit mode). Was: one plus first in
// the Trade Profile, above the two rolls, named "Add a trade good"; and, with no trade, a Trade Profile drawn for the maker holding
// the plus alone. Now: the Trade Profile holds no adding mark; with no trade no Trade Profile is drawn (as for every viewer); the
// bookmark holds "Change trade goods"; both with Edit mode on and off (the row "the maker's page out of Edit mode" moved here from
// the readers below, by R1 (b)).
const anyAddingOnPage = () => document.querySelector('[role="tabpanel"] [data-town-add]');
const bookmarkAdding = () => [...document.querySelectorAll('[data-town-add]')].map((m) => [m.getAttribute('data-town-add'), m.textContent, !!m.closest('.lk-dr__verbs')]);
describe('the trade goods\' adding action on the maker\'s own saved page (the bookmark\'s, no plus)', () => {
  test.each([['maker'], ['maker-reading']])('a town with goods (%s): no plus in the Trade Profile; "Change trade goods" in the bookmark', async (kit) => {
    const { container } = await draw(goodsTown(), { kit, props: { readOnly: true, saveId: 's1' } });
    expect(await openEconomics(container)).not.toBeNull();
    const head = await screen.findByRole('heading', { name: /Trade Profile/i });
    // RE-AIMED (TOWN SECOND 1, M-MARK): a settlement's sections no longer fold (CURES AFTER 12, C7, bc20ce693): the section is
    // the `.lk-secfold` block, no longer a `details`; the mark is looked for in the same section, nothing else changed.
    const fold = head.closest('.lk-secfold');
    expect(fold.querySelectorAll('[data-town-add]').length).toBe(0);
    expect(fold.querySelector('.lk-ledger-lists')).not.toBeNull();
    expect(anyAddingOnPage()).toBeNull();
    const lines = bookmarkAdding();
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) expect(line).toEqual(['trade', 'Change trade goods', true]);
  });
  test.each([['maker'], ['maker-reading']])('a town with no trade (%s): no Trade Profile is drawn; "Change trade goods" in the bookmark', async (kit) => {
    const { container } = await draw(bareTown(), { kit, props: { readOnly: true, saveId: 's1' } });
    expect(await openEconomics(container)).not.toBeNull();
    expect(document.querySelector('.lk-ledger-page h2')).not.toBeNull(); // anchored: the Economics page drew its sections
    expect(document.getElementById('economics-trade')).toBeNull();
    expect(anyAddingOnPage()).toBeNull();
    for (const line of bookmarkAdding()) expect(line).toEqual(['trade', 'Change trade goods', true]);
    expect(bookmarkAdding().length).toBeGreaterThan(0);
  });
});

describe('a reader\'s page and the preview draw the Economics page exactly as before', () => {
  const READERS = [
    ['the players\' page', { props: { readOnly: true, playerView: true } }],
    ['a shared page (no save id)', { props: { readOnly: true } }],
    ['the preview inside the maker\'s own page (the kit on, no save id)', { kit: 'maker', props: { readOnly: true } }],
    ['the players\' preview inside the maker\'s own page', { kit: 'maker', props: { readOnly: true, playerView: true } }],
  ];
  test.each(READERS)('%s: no plus mark in the document with goods', async (_name, opts) => {
    const { container } = await draw(goodsTown(), opts);
    expect(await openEconomics(container)).not.toBeNull();
    expect(document.getElementById('economics-trade')).not.toBeNull();
    expect(document.querySelector('[data-town-add]')).toBeNull();
  });
  test.each(READERS)('%s: a town with no trade draws no Trade Profile and no plus mark', async (_name, opts) => {
    const { container } = await draw(bareTown(), opts);
    expect(await openEconomics(container)).not.toBeNull();
    expect(document.querySelector('.lk-ledger-page h2')).not.toBeNull(); // anchored: the Economics page drew its sections
    expect(document.getElementById('economics-trade')).toBeNull();
    expect(document.querySelector('[data-town-add]')).toBeNull();
  });
});
