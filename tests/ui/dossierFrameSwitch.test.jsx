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
// RE-AIMED (FIX 1): purchases opened for this file (lib/launchGate.js :: purchasesOpen), so the maker's page draws every
// verb the owner's word of 2026-12-16 hides until then (Edit, Export, Narrate; DossierRail.jsx :: hideNotYetUsable) and the
// visitors' faces are held free of all of them (the premise below wants more than three). Was: the switch as the release
// sets it, where the maker's page draws "Session mode" alone.
vi.stubEnv('VITE_PURCHASES_OPEN', 'true');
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
  await waitFor(() => expect(c.querySelector('[role="tabpanel"]')).not.toBeNull(), { timeout: 15000 }); // TIME (RUN 2, 2026-12-22): the first tab's lazy chunk is cold here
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
/** The owner's verbs: every verb the frame's parts draw on the owner's page (the bar's and the rail's, the row's "Actions"'s). */
// the box's actions are lines since S3 (organic/ActionLine.jsx, `.lk-act__press`); the bar's verbs are the kit's
const ownerVerbsOf = (c) => words(c.querySelectorAll('.lk-db .lk-verb, .lk-dr .lk-act__press, .lk-dr-row__menu .lk-act__press'));
/** The content's own region: the element that holds the tab's panel and the overlay over it. */
// RE-AIMED 2026-12-25: the region holds no least height any more (the paper ends with its text; the opening tab's bars carry it)
const contentOf = (c) => c.querySelector('[role="tabpanel"]').closest('[style*="--dossier-ground-paint"]');

describe('THE FRAME\'S SWITCH: a settlement\'s page mounts the frame\'s parts', () => {
  test('THE MAKER\'S PAGE mounts the bar and the rail round the tab\'s page, and the actions stand in the rail alone', async () => {
    const c = await ownerPage();
    expect(c.querySelectorAll('.lk-db')).toHaveLength(1);
    expect(c.querySelectorAll('.lk-dr-frame')).toHaveLength(1);
    expect(c.querySelector('.lk-dr-frame [role="tabpanel"]')).not.toBeNull();
    expect(words(c.querySelectorAll('aside.lk-dr .lk-dr__verbs .lk-act__press')).length).toBeGreaterThan(0);
    // no second panel beside the dossier: every aside of the page is the rail
    expect(c.querySelectorAll('aside').length).toBe(c.querySelectorAll('aside.lk-dr').length);
    // the owner's face: the name is the rename; no way back is drawn (X-2 point 3 (a): the site's own "Library" is the way back)
    expect(c.querySelector('.lk-db [aria-label^="Rename "]')).not.toBeNull();
    expect(verbsOf(c.querySelector('.lk-db')).filter((w) => /Library/.test(w))).toEqual([]);
  }, 120000);

  for (const [face, shareDm] of [['THE PLAYER VIEW', false], ['A SHARED PAGE', true]]) {
    test(`${face} mounts the bar and the rail, and holds none of the owner's verbs`, async () => {
      const owner = new Set(ownerVerbsOf(await ownerPage()));
      cleanup();
      // RE-AIMED (FIX 1): with purchases open the maker's page draws three verbs, "Session mode", "Narrate with AI" and
      // "Export dossier" (no Edit or Share line stands among them today); was more than three.
      expect([...owner]).toEqual(expect.arrayContaining(['Session mode', 'Narrate with AI', 'Export dossier']));
      const c = await visitorPage(shareDm);
      expect(c.querySelectorAll('.lk-db')).toHaveLength(1);
      expect(c.querySelectorAll('.lk-dr-frame')).toHaveLength(1);
      expect(c.querySelector('.lk-dr-frame [role="tabpanel"]')).not.toBeNull();
      expect(c.querySelector('.lk-dr__verbs, .lk-dr-row__more[data-part="actions"], .lk-dr-row__menu[aria-label="Actions"], .lk-db__steps, [aria-label^="Rename "]')).toBeNull();
      // RE-AIMED (the owner's words of 2026-12-25: "bring the jump to dropdown ... for each page in the dossier"): the row stands with "Jump to" alone. Was: no row.
      expect([...c.querySelectorAll('.lk-sl-jump > *')].map((el) => [el.getAttribute('data-part'), el.textContent])).toEqual([['sections', 'Jump to']]);
      expect([...c.querySelectorAll('.lk-dr-row__menu')].map((el) => [el.getAttribute('aria-label'), el.hidden])).toEqual([['Jump to', true]]);
      expect(verbsOf(c).filter((w) => owner.has(w))).toEqual([]);
    }, 120000);
  }

  test('ROW 476 (RE-AIMED): no box stands over the tab\'s content while a first narration runs; at a desk\'s width the page prints no progress of its own', async () => {
    const c = await mount(<OutputContainer settlement={town} readOnly saveId={SAVE} suppressNarrativeCta />);
    await waitFor(() => expect(c.querySelector('[role="tabpanel"]')).not.toBeNull());
    act(() => { useStore.setState({ aiLoading: true, aiRegenerating: false, aiProgress: PROGRESS }); });
    const content = contentOf(c);
    expect(content.querySelector('[role="tabpanel"]')?.textContent?.length, 'the page is drawn').toBeGreaterThan(20);
    expect(content.textContent).not.toContain(PROGRESS); // anchored: the page's own text is read above; a phone prints it (tests/security/narrationLineReadsThePage.test.jsx)
  }, 120000);

  for (const [face, shareDm] of [['the player view', false], ['a shared page', true]]) {
    test(`A READER'S PAGE draws no overlay from the store's narration: ${face}`, async () => {
      act(() => { useStore.setState({ aiLoading: true, aiRegenerating: true, aiProgress: PROGRESS }); });
      const c = await visitorPage(shareDm);
      expect(c.textContent, 'positive control: the reader\'s page is drawn, with the town\'s name').toContain(town.name);
      // anchored: the line above proves the reader's page text was read
      expect(c.textContent).not.toContain(PROGRESS);
      // anchored: the reader's page is asserted drawn above, with the town's name
      expect(c.textContent).not.toContain('Regenerating…');
      // anchored: the reader's page is asserted drawn above, with the town's name
      expect(c.textContent).not.toContain('Weaving…');
    }, 120000);
  }
});
