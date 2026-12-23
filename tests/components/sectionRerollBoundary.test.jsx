/** @vitest-environment jsdom */
/**
 * sectionRerollBoundary.test.jsx — THE REGENERATION BOUNDARY (the owner, 2026-11-09, verbatim:
 * "No. They would have to start from scratch and remember it building an eventual pipeline for
 * them to purchase premium. I'm setting this boundary."). Regenerating a SECTION of a generated
 * settlement is post-generation editing, law (1): every per-section reroll control is the
 * premium owner's. The dossier's two section rerolls (History, NPCs — the store's
 * `regenSection` regenerates exactly these, engineRemote.js REMOTE_REGEN_SECTIONS) are driven
 * through the real OutputContainer as a free and a premium owner. Red at the base: the free
 * owner held the History ↺ Regenerate.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const mocks = vi.hoisted(() => ({ state: {} }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.state);
  useStore.getState = () => mocks.state;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/components/new/tabs/OverviewTab', () => ({ default: () => React.createElement('div', { 'data-testid': 'overview-stub' }) }));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const town = () => generateSettlementPipeline({ settType: 'village', selectedStressesRandom: false, selectedStresses: [] }, null, { seed: 'section-reroll-boundary', customContent: {} });

function setViewer(tier) {
  for (const k of Object.keys(mocks.state)) delete mocks.state[k];
  Object.assign(mocks.state, {
    auth: { tier, user: { id: 'u1' } }, isElevated: () => false,
    settlement: null, savedSettlements: [], campaigns: [], userPrefs: {}, editMode: false,
    regenSection: vi.fn(), setPurchaseModalOpen: () => {}, setActivePricingMoment: () => {},
    applyUserEditAction: () => {}, revertUserEditAction: () => {},
  });
}

async function openTab(tier, tabName, extra = {}) {
  window.matchMedia = vi.fn((query) => ({ media: query, matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
  setViewer(tier);
  Object.assign(mocks.state, extra);
  vi.resetModules();
  const OutputContainer = (await import('../../src/components/OutputContainer.jsx')).default;
  render(React.createElement(OutputContainer, { settlement: town() }));
  await screen.findAllByRole('tab', { name: /Overview/ });
  fireEvent.click(screen.getByRole('tab', { name: 'World' }));
  fireEvent.click(await screen.findByRole('tab', { name: tabName }));
}

afterEach(() => cleanup());

/** Text in the same header row as each tab's ↺ Regenerate. */
// RE-AIMED (TOWN SECOND 3): the head printed "key NPCs"; it prints "NPCs (82)" since row 645.
const ANCHOR = { History: /years old/, NPCs: /NPCs \(\d+\)/ };
/** Each tab's reroll by its name: History's was the kit's verb, "Regenerate", its arrow glyph left with the old look (LOOK
 * WORLD A 1, 2026-12-14; the chair's T-26 point 5). RE-AIMED (TOWN SECOND 3, STEP 4 (ii) and (iii); the owner's order of 03:29 UTC
 * on 2026-12-20, the die "in all other counterparts on the dossier"): each is now the die, a mark with no printed word, found by its
 * spoken name, "Regenerate history" and "Regenerate NPCs". The NPCs tab had printed "Reroll" since the glyph left, so its arm was
 * red on the base; the law (the premium owner holds it, the free owner does not) is unchanged. */
const REROLL = { History: /^Regenerate history$/, NPCs: /^Regenerate NPCs$/ };

describe('the per-section rerolls are the premium owner\'s (law (1))', () => {
  for (const tabName of ['History', 'NPCs']) {
    test(`${tabName}: the premium owner holds ↺ Regenerate; the free owner does not`, async () => {
      await openTab('premium', tabName);
      expect((await screen.findAllByRole('button', { name: REROLL[tabName] }, { timeout: 15000 })).length).toBeGreaterThan(0);
      cleanup();
      window.history.replaceState(null, ''); // RE-AIMED (2026-12-23): the next page is opened new; one come back to stands on the tab it was left on
      await openTab('free', tabName);
      // LIVENESS FIRST: the tab's own header beside where the button stands has rendered.
      await screen.findByText(ANCHOR[tabName], {}, { timeout: 15000 });
      expect(screen.queryByRole('button', { name: REROLL[tabName] })).toBeNull(); // anchored: the header text beside the button rendered just above
    }, 60000);

    // MEND 2 (G): saved while it stands open on Forge, the settlement on the page IS the saved one, and the die changed it at
    // once with no question. It is drawn on an unsaved draft alone, as on a saved settlement's own page it is not drawn.
    test(`${tabName}: once the draft is saved to the Library the die is drawn no more`, async () => {
      await openTab('premium', tabName);
      await screen.findByText(ANCHOR[tabName], {}, { timeout: 15000 });
      expect(screen.queryAllByRole('button', { name: REROLL[tabName] }).length, 'positive control: drawn on the unsaved draft').toBeGreaterThan(0);
      cleanup();
      window.history.replaceState(null, ''); // RE-AIMED (2026-12-23): the next page is opened new; one come back to stands on the tab it was left on
      await openTab('premium', tabName, { activeSaveId: 'save-1' });
      await screen.findByText(ANCHOR[tabName], {}, { timeout: 15000 });
      expect(screen.queryByRole('button', { name: REROLL[tabName] })).toBeNull(); // anchored: the header text beside the button rendered just above
    }, 60000);
  }
});

// THE NARRATIVE FAMILY STAYS AT PARITY (the chair's ruling, 2026-11-09): the narrative re-rolls
// rewrite no settlement data — they re-tell the record in credit-metered AI prose (metering,
// not access) — so the free owner holds them as the premium owner does. Pinned as they are.
describe('the narrative re-rolls stay open to every owner (metering, not access)', () => {
  // DAILY-PAGE-1 (the owner's order of 2026-11-22): the Daily Life button is gone, its lines print by themselves. What
  // this arm kept is its parity: no tier read, the free and the premium owner see the same page, and neither a button.
  test('Daily Life: the free and the premium owner see the same page, and no (re)generate button, no tier read', async () => {
    const { DailyLifeTab } = await import('../../src/components/new/tabs/DailyLifeTab.jsx');
    const seen = [];
    for (const tier of ['premium', 'free']) {
      setViewer(tier);
      Object.assign(mocks.state, { aiDailyLife: { morningScene: 'Bells over the square.' } });
      const { container } = render(React.createElement(DailyLifeTab, { settlement: town(), saveId: 's1' }));
      expect(screen.queryByRole('button', { name: /Generate Daily Life/ }), tier).toBeNull();
      seen.push(container.textContent);
      cleanup();
    }
    expect(seen[1]).toBe(seen[0]);
    expect(seen[0]).toContain('Food'); // anchored: the page rendered (its first anchor fact)
  });
});
