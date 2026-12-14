/** @vitest-environment jsdom */
/**
 * THE FRAME'S SWITCH (LOOK FRAME 8, the nineteenth chair, 2026-12-14; START-LOOK-FRAME-8 unit 2). A settlement's page
 * mounts the frame's live parts, the bar (organic/DossierBar.jsx) and the rail (organic/DossierRail.jsx, which holds the
 * section list), on each of its three faces: the maker's saved page (SettlementDossierHero, as the Library mounts it), the
 * player view and a shared page (PublicDossierView, as the gallery and the players' link mount it, `shareDm` false and
 * true). A VISITOR'S FACE HOLDS NONE OF THE OWNER'S VERBS: every verb the frame's parts draw on the owner's page is
 * read off that page, and none stands among a visitor's verbs and buttons. THE OVERLAY'S ONE CONDITION (E-81 point 4
 * (ii)): the overlay over the tab's content also takes a first narration on the maker's page, and a reader's page draws none from the store's narration (N-16 point 4 (a)).
 * The whole page is mounted with the real store; the build is a configured one (the look's stub), as a served page is.
 */
import { act } from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import OutputContainer from '../../src/components/OutputContainer.jsx';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';
import SettlementDossierHero from '../../src/components/settlementDetail/SettlementDossierHero.jsx';

const SAVE = 'frame-save';
const PROGRESS = 'Summoning the scribes…';
let town = null;
const AT_REST = { aiLoading: false, aiRegenerating: false, aiProgress: '', aiSettlement: null, aiDailyLife: null };

afterEach(() => { cleanup(); act(() => { useStore.setState(AT_REST); }); });
beforeAll(async () => {
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  await preloadCampaignRuntimeForStore(useStore);
  await loadGenerationLawPayloads();
  town = structuredClone(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'village' }), null, { seed: 'frame-switch', customContent: {} }));
}, 600000);

async function mount(el) {
  let view;
  await act(async () => { view = render(el); });
  return view.container;
}
/** The maker's saved page, as SettlementDetail mounts the hero (read mode, a Cartographer owner, every handler it holds). */
async function ownerPage() {
  act(() => { useStore.setState({ auth: { ...(useStore.getState().auth || {}), tier: 'premium' } }); });
  const c = await mount(
    <SettlementDossierHero detail={{ settlement: town, saveData: { id: SAVE, settlement: town } }} settlement={town} editMode={false}
      canEdit saveId={SAVE} authTier="premium" phase="draft" narrated={false} toggleEditMode={vi.fn()} openExportSheet={vi.fn()}
      onRenameSettlement={vi.fn()} openSessionMode={vi.fn()} exportImage={vi.fn()} openShare={vi.fn()} exportAllowed />,
  );
  await waitFor(() => expect(c.querySelector('[role="tabpanel"]')).not.toBeNull());
  return c;
}
/** A visitor's page, as the gallery and the players' link mount it: the player view (`shareDm` false) or the shared page. */
async function visitorPage(shareDm) {
  const c = await mount(<PublicDossierView dossier={{ settlement: town, name: town.name, tier: town.tier, shareDm, chronicle: [] }} showHeader={false} />);
  await waitFor(() => expect(c.querySelector('[role="tabpanel"]')).not.toBeNull());
  return c;
}
const words = (els) => [...els].map((e) => e.textContent.trim()).filter(Boolean);
/** Every verb a page draws: the kit's verbs (the bar's and the rail's) and every button. */
const verbsOf = (c) => words(c.querySelectorAll('.lk-verb, button'));
/** The owner's verbs: every verb the frame's parts draw on the owner's page (the bar's and the rail's, the row's menu's). */
const ownerVerbsOf = (c) => words(c.querySelectorAll('.lk-db .lk-verb, .lk-dr .lk-verb, .lk-dr-row__more .lk-verb'));
/** The content's own region: the element that holds the tab's panel and the overlay over it. */
const contentOf = (c) => c.querySelector('[role="tabpanel"]').closest('[style*="min-height: 300px"]');

describe('THE FRAME\'S SWITCH: a settlement\'s page mounts the frame\'s parts', () => {
  test('THE MAKER\'S PAGE mounts the bar and the rail round the tab\'s page, and the actions stand in the rail alone', async () => {
    const c = await ownerPage();
    expect(c.querySelectorAll('.lk-db')).toHaveLength(1);
    expect(c.querySelectorAll('.lk-dr-frame')).toHaveLength(1);
    expect(c.querySelector('.lk-dr-frame [role="tabpanel"]')).not.toBeNull();
    expect(words(c.querySelectorAll('aside.lk-dr .lk-dr__verbs .lk-verb')).length).toBeGreaterThan(0);
    // no second panel beside the dossier: every aside of the page is the rail
    expect(c.querySelectorAll('aside').length).toBe(c.querySelectorAll('aside.lk-dr').length);
    expect(verbsOf(c.querySelector('.lk-db'))).toContain('‹ Library');
  }, 120000);

  for (const [face, shareDm] of [['THE PLAYER VIEW', false], ['A SHARED PAGE', true]]) {
    test(`${face} mounts the bar and the rail, and holds none of the owner's verbs`, async () => {
      const owner = new Set(ownerVerbsOf(await ownerPage()));
      cleanup();
      expect(owner.size).toBeGreaterThan(3);
      const c = await visitorPage(shareDm);
      expect(c.querySelectorAll('.lk-db')).toHaveLength(1);
      expect(c.querySelectorAll('.lk-dr-frame')).toHaveLength(1);
      expect(c.querySelector('.lk-dr-frame [role="tabpanel"]')).not.toBeNull();
      expect(c.querySelector('.lk-dr__verbs, .lk-dr-row__more, .lk-db__steps, [aria-label="Edit settlement name"]')).toBeNull();
      expect(verbsOf(c).filter((w) => owner.has(w))).toEqual([]);
    }, 120000);
  }

  test('THE OVERLAY\'S ONE CONDITION: a first narration on the maker\'s page stands over the tab\'s content with its progress words', async () => {
    const c = await mount(<OutputContainer settlement={town} readOnly saveId={SAVE} suppressNarrativeCta />);
    await waitFor(() => expect(c.querySelector('[role="tabpanel"]')).not.toBeNull());
    // anchored: the same content is asserted to hold these words three lines below, once a narration starts
    expect(contentOf(c).textContent).not.toContain(PROGRESS);
    act(() => { useStore.setState({ aiLoading: true, aiRegenerating: false, aiProgress: PROGRESS }); });
    const content = contentOf(c);
    expect(content.textContent).toContain(PROGRESS);
    // anchored: the words are asserted in the content just above, so their absence is the tab panel's own
    expect(c.querySelector('[role="tabpanel"]').textContent).not.toContain(PROGRESS);
  }, 120000);

  for (const [face, shareDm] of [['the player view', false], ['a shared page', true]]) {
    test(`A READER'S PAGE draws no overlay from the store's narration: ${face}`, async () => {
      act(() => { useStore.setState({ aiLoading: true, aiRegenerating: true, aiProgress: PROGRESS }); });
      const c = await visitorPage(shareDm);
      expect(c.querySelector('.lk-dr-frame [role="tabpanel"]').textContent.length, 'the reader\'s page drew its tab').toBeGreaterThan(0);
      expect(c.textContent).not.toContain(PROGRESS); // anchored: the reader's page is asserted to have drawn its tab just above
      expect(c.textContent).not.toContain('Regenerating…'); // anchored: the reader's page is asserted to have drawn its tab above
      expect(c.textContent).not.toContain('Weaving…'); // anchored: the reader's page is asserted to have drawn its tab above
    }, 120000);
  }
});
