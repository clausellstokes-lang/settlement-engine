/** @vitest-environment jsdom */
/**
 * dossierTabsSwitchA.test.jsx: THE SWITCH OF THE REBUILT TABS, A (TABS SWITCH A 1, 2026-12-14; T-19 of the twentieth chair, on
 * the owner's word "yes i want the new versions over the old. make that switch immediately"). A settlement's page mounts the
 * rebuilt People, Resources and Economics tabs on each of its three faces: the maker's saved page, the player view and a shared
 * page. Each tab's arm was written red at the base, where the page mounted the old tab, and greens at that tab's switch.
 */
import { act } from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';
import SettlementDossierHero from '../../src/components/settlementDetail/SettlementDossierHero.jsx';

const SAVE = 'tabs-switch-a-save';
let town = null;
const AT_REST = { aiLoading: false, aiRegenerating: false, aiProgress: '', aiSettlement: null, aiDailyLife: null };

afterEach(() => { cleanup(); act(() => { useStore.setState(AT_REST); }); });
beforeAll(async () => {
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  await preloadCampaignRuntimeForStore(useStore);
  await loadGenerationLawPayloads();
  town = structuredClone(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'town' }), null, { seed: 'tabs-switch-a', customContent: {} }));
}, 600000);

async function mount(el) {
  let view;
  await act(async () => { view = render(el); });
  // the page's own chunk is fetched on the first mount, so the first face of the file may take more than waitFor's one second (2026-12-26)
  await waitFor(() => expect(view.container.querySelector('[role="tabpanel"]')).not.toBeNull(), { timeout: 20000 });
  return view.container;
}
/** The three faces, each mounted as its host mounts it (the frame's switch test's own mounts). */
const FACES = {
  'the maker\'s saved page': () => {
    act(() => { useStore.setState({ auth: { ...(useStore.getState().auth || {}), tier: 'premium' } }); });
    return mount(
      <SettlementDossierHero detail={{ settlement: town, saveData: { id: SAVE, settlement: town } }} settlement={town} editMode={false}
        canEdit saveId={SAVE} authTier="premium" phase="draft" narrated={false} toggleEditMode={vi.fn()} openExportSheet={vi.fn()}
        onRenameSettlement={vi.fn()} openSessionMode={vi.fn()} exportImage={vi.fn()} openShare={vi.fn()} exportAllowed />,
    );
  },
  'the player view': () => mount(<PublicDossierView dossier={{ settlement: town, name: town.name, tier: town.tier, shareDm: false, chronicle: [] }} showHeader={false} />),
  'a shared page': () => mount(<PublicDossierView dossier={{ settlement: town, name: town.name, tier: town.tier, shareDm: true, chronicle: [] }} showHeader={false} />),
};

/** Open a tab by the word its control prints: its group first where the tab stands in a group that is shut. */
async function openTab(c, label) {
  const find = () => [...c.querySelectorAll('[role="tab"]')].find((b) => b.textContent.trim() === label);
  if (!find()) {
    for (const g of [...c.querySelectorAll('[role="tab"]')]) {
      await act(async () => { fireEvent.click(g); });
      if (find()) break;
    }
  }
  const tab = find();
  expect(tab, `the page has a control for ${label}`).toBeTruthy();
  await act(async () => { fireEvent.click(tab); });
  return c.querySelector('[role="tabpanel"]');
}

/** Each switched tab: the word its control prints and the rebuilt page's own mark. */
const TABS = {
  NPCs: '.lk-people-page',
  // the ledger's page class is Economics' too; the panel read is the Resources tab's own, where the old tab drew no ledger
  Resources: '.lk-ledger-page',
};

describe('THE SWITCH OF THE REBUILT TABS, A: a settlement\'s page mounts each rebuilt tab on its three faces', () => {
  for (const [label, mark] of Object.entries(TABS)) {
    for (const [face, open] of Object.entries(FACES)) {
      test(`${label}, on ${face}`, async () => {
        const c = await open();
        const panel = await openTab(c, label);
        await waitFor(() => expect(panel.querySelector(mark), `${label} on ${face}: the rebuilt tab's page`).not.toBeNull(), { timeout: 20000 });
      }, 120000);
    }
  }
});
