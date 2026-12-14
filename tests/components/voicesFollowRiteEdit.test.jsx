/** @vitest-environment jsdom */
/**
 * tests/components/voicesFollowRiteEdit.test.jsx — POINT 128 U6 (PAGE TRUTH; READER VOICES 4 §34 note 1, the chair's order
 * of 10:43 UTC 2026-11-30): THE QUOTES FOLLOW AN EDIT TO THE DM'S RITES WHILE THE PAGE IS OPEN.
 *
 * The screen's provider (`OutputContainer.jsx :: voicesAudience`) and the session's (`SessionMode.jsx :: sessionVoices`)
 * memoise the value every card slot plans with. Both list the store's rites among the memo's inputs, and every test so
 * far mounted the page ONCE: so striking the rites from either memo's inputs (the page keeping the rites it first saw, and
 * printing the old quotes after the DM adds or edits a rite) survived every test (0 of 546 each, READER VOICES 4 §33b;
 * eslint only warns). This file mounts each page on C dp-city-4 with NO rite in the store, then the DM adds one (the
 * store's library changes) and the page re-renders: every slot must now be handed the new library, and the plan made from
 * it must be the plan WITH the rite (on dp-city-4 the rite's own card speaks, so the plans differ). Then the DM edits the
 * rite's name: the slots follow again.
 * The slot is probed (cardVoiceSessionPlan's idiom: CardVoice's default replaced by a reader of its provider's value).
 * NO SOURCE CURE IS OWED, AND WHY (read at the merged tip 5658d7f35): both memos already list the store's rites among their
 * inputs, so the page follows today; what was missing is the test that holds it. RED FIRST is therefore the defect itself,
 * planted (CONFIRMED): the store's rites struck from OutputContainer's memo reds the first arm, and struck from
 * SessionMode's reds the second; each file restored and compared byte for byte after.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
// The custom content page is closed (src/lib/underDevelopment.js). This file pins its pages as they are
// with it opened, by the shared helper (tests/helpers/openDoors.js); every assertion is held. The closed
// page is held by tests/components/doorsCuresShownTraditions.test.jsx.
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) =>
  (await import('../helpers/openDoors.js')).openDoors(await importOriginal(), ['custom-content']));
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import React from 'react';
import { storeFor } from './pageCensusWalk.shared.mjs';

const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (/** @type {(s: any) => any} */ selector) => selector(mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store;
  return { useStore, default: useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

/** @type {any[]} */ const seen = [];
vi.mock('../../src/components/primitives/CardVoice.jsx', async () => {
  const actual = /** @type {any} */ (await vi.importActual('../../src/components/primitives/CardVoice.jsx'));
  const { useContext } = await import('react');
  function Probe() { seen.push(useContext(actual.VoicesAudienceContext)); return null; }
  return { ...actual, default: Probe };
});

const viewport = { matches: false };
window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, get matches() { return viewport.matches; }, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} })));

const { default: OutputContainer } = await import('../../src/components/OutputContainer.jsx');
const { default: SessionMode } = await import('../../src/components/session/SessionMode.jsx');
const { voicePlanOf } = await import('../../src/domain/voices/voicePlan.js');

afterEach(cleanup);

const RITE = Object.freeze({ id: 'lantern-night', name: 'Lantern Night', motifElement: 'harvest', motifAct: 'feast' });
/** @type {any} */ let town;
beforeAll(async () => {
  const pipe = await import('../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  town = pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'city' }), null, { seed: 'dp-city-4', customContent: {} });
}, 120_000);

const flat = (/** @type {any} */ p) => [...p.quotes].map(([k, q]) => `${k} ${q.lineId} ${q.text}`).sort();
/** The plan each slot of the last render would make from what its provider handed it. */
const slotPlans = () => seen.map((v) => flat(voicePlanOf(structuredClone(v.settlement), { audience: v.audience, customTraditions: v.customTraditions })));

/** Mount `el`, then change the store's library to each of `libraries` in turn, re-rendering the same element each time:
 *  after each, every slot is handed that library and plans as the screen does with it. @param {() => React.ReactElement} el */
async function followsEdits(el, base, open = null) {
  mocks.store = { ...base, customContent: { traditions: [] } };
  seen.length = 0;
  const { rerender, container } = render(el());
  if (open) { await open(container); seen.length = 0; rerender(el()); }
  expect(seen.length, 'the page renders card slots (the test has teeth)').toBeGreaterThan(0);
  const without = flat(voicePlanOf(structuredClone(town), { audience: 'owner', customTraditions: [] }));
  for (const plan of slotPlans()) expect(plan).toEqual(without);
  // THE DM ADDS A RITE, then EDITS ITS NAME, while the page is open: a new library each time, as the store hands one
  for (const library of [[RITE], [{ ...RITE, name: 'The Lantern Night' }]]) {
    mocks.store = { ...mocks.store, customContent: { traditions: library } };
    seen.length = 0;
    rerender(el());
    expect(seen.length).toBeGreaterThan(0);
    const screen = flat(voicePlanOf(structuredClone(town), { audience: 'owner', customTraditions: library }));
    expect(screen, 'the rite moves dp-city-4\'s plan (its own card speaks), so a stale page reds').not.toEqual(without);
    for (const v of seen) expect(v.customTraditions, 'the slot is handed the library as it now stands').toBe(library);
    for (const plan of slotPlans()) expect(plan).toEqual(screen);
  }
}

describe('POINT 128 U6: the quotes follow an edit to the DM\'s rites while the page is open', () => {
  it('the owner\'s page (OutputContainer\'s provider): C dp-city-4, a rite added, then renamed', async () => {
    // the slots this page renders on the Traditions tab (its own card, the DM's rite's among them once it is added):
    // the group holding it, then the tab (the page census's own walk: `#sf-tab-<id>` under the "Dossier sections" groups)
    const openTraditions = async (/** @type {HTMLElement} */ c) => {
      const groups = () => [...c.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')];
      await waitFor(() => expect(groups().length).toBeGreaterThan(0));
      for (let g = 0; g < groups().length && !c.querySelector('#sf-tab-traditions'); g++) fireEvent.click(groups()[g]);
      const tab = c.querySelector('#sf-tab-traditions');
      expect(tab, 'the Traditions tab is offered').toBeTruthy();
      fireEvent.click(/** @type {HTMLElement} */ (tab));
      await waitFor(() => expect(c.querySelector('#sf-panel-traditions')).toBeTruthy(), { timeout: 10000 });
    };
    await followsEdits(() => <OutputContainer settlement={town} />, storeFor(town, vi.fn), openTraditions);
  }, 240_000);

  it('the session view (SessionMode\'s provider): C dp-city-4, a rite added, then renamed', async () => {
    await followsEdits(() => <SessionMode settlement={town} onClose={() => {}} />, {
      auth: { tier: 'anon' }, isElevated: () => false, setPurchaseModalOpen: () => {}, setActivePricingMoment: () => {},
      phase: 'draft', systemState: null, eventLog: [], campaigns: [], savedSettlements: [],
    });
  }, 240_000);
});
