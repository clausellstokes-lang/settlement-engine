/** @vitest-environment jsdom */
/**
 * THE CRISES' PLUS (TOWN PAGES 3; the twenty-third chair's ruling of 08:15 UTC on 2026-12-19): for the maker alone, on the
 * maker's own saved page, the Crisis page draws ONE plus mark at its top, with no heading and no new line a reader sees;
 * where the town holds no crisis the page is listed for the maker and draws that mark alone. "The maker's own saved page"
 * is read by the kit's one reading, the plus mark's own (AddMark.jsx). A reader's page and the preview draw exactly as
 * before: no plus mark in their document, with crises and without, and a reader's calm town lists no Crisis page.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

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

const crisisTown = () => generateSettlementPipeline({ settType: 'town', stressTypes: ['famine', 'under_siege'] }, null, { seed: 'crisis-tab-pair', customContent: {} });
const calmTown = () => generateSettlementPipeline({ settType: 'village', selectedStressesRandom: false, selectedStresses: [] }, null, { seed: 'crisis-tab-calm', customContent: {} });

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
const openCrisis = async (container) => {
  const tab = container.querySelector('#sf-tab-crisis');
  if (tab) { fireEvent.click(tab); await new Promise((r) => setTimeout(r, 0)); }
  return tab;
};

// RE-AIMED (TOWN SECOND 2, R1 and R2 of the twenty-fourth chair's word of 06:05 UTC on 2026-12-20: every plus leaves the pages; "Add
// crisis" is a line of the bookmark's actions, drawn wherever the door would open, WITH OR WITHOUT Edit mode; the Crisis page with no
// crisis prints one line, "No crisis at present."). Was: one plus at the top of the Crisis page, named "Add a crisis", before the
// first crisis; and, with no crisis, the page listed for the maker drawing the plus alone (no words). Now: the page holds no adding
// mark and no heading of its own; with no crisis it is listed and prints the one line; the bookmark holds "Change crises"; with Edit
// mode on and off (the row "the maker's page out of Edit mode" moved here from the readers below, by R1 (b)).
const bookmarkAdding = () => [...document.querySelectorAll('[data-town-add]')].map((m) => [m.getAttribute('data-town-add'), m.textContent, !!m.closest('.lk-dr__verbs')]);
describe('the crises\' adding action on the maker\'s own saved page (the bookmark\'s, no plus)', () => {
  test.each([['maker'], ['maker-reading']])('a town with crises (%s): no plus on the Crisis page; "Change crises" in the bookmark', async (kit) => {
    const { container } = await draw(crisisTown(), { kit, props: { readOnly: true, saveId: 's1' } });
    expect(await openCrisis(container)).not.toBeNull();
    const page = await screen.findByTestId('crisis-tab');
    expect(page.querySelectorAll('[data-town-add]').length).toBe(0);
    expect(page.querySelector('[data-testid="crisis-section"]')).not.toBeNull();
    expect(page.querySelector('h1, h2:not(.lk-sechead__text)')).toBeNull(); // no heading of its own
    expect(page.textContent).not.toContain('No crisis at present.'); // anchored: the same page is found to hold the crisis section above
    const lines = bookmarkAdding();
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) expect(line).toEqual(['crisis', 'Change crises', true]);
  });
  test.each([['maker'], ['maker-reading']])('a town with no crisis (%s): the Crisis page is listed and prints one line', async (kit) => {
    const calm = calmTown();
    expect(calm.stress).toBeNull();
    const { container } = await draw(calm, { kit, props: { readOnly: true, saveId: 's1' } });
    expect(await openCrisis(container)).not.toBeNull();
    const page = await screen.findByTestId('crisis-tab');
    expect(page.querySelectorAll('[data-town-add]').length).toBe(0);
    expect(page.textContent).toBe('No crisis at present.');
    expect(page.querySelector('[data-testid="crisis-section"]')).toBeNull();
    for (const line of bookmarkAdding()) expect(line).toEqual(['crisis', 'Change crises', true]);
  });
});

describe('a reader\'s page and the preview draw exactly as before', () => {
  const READERS = [
    ['the players\' page', { props: { readOnly: true, playerView: true } }],
    ['a shared page (no save id)', { props: { readOnly: true } }],
    ['the preview inside the maker\'s own page (the kit on, no save id)', { kit: 'maker', props: { readOnly: true } }],
    ['the players\' preview inside the maker\'s own page', { kit: 'maker', props: { readOnly: true, playerView: true } }],
  ];
  test.each(READERS)('%s: no plus mark in the document with crises', async (_name, opts) => {
    const { container } = await draw(crisisTown(), opts);
    await openCrisis(container);
    expect(document.querySelector('[data-town-add]')).toBeNull();
  });
  test.each(READERS)('%s: a town with no crisis lists no Crisis page and no plus mark', async (_name, opts) => {
    const { container } = await draw(calmTown(), opts);
    expect(container.querySelector('#sf-tab-crisis')).toBeNull();
    expect(document.querySelector('[data-town-add]')).toBeNull();
  });
});
