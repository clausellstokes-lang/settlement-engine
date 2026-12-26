/** @vitest-environment jsdom */
/**
 * THE ECONOMICS TAB'S SWITCH (TABS SWITCH C 1, the twentieth chair, 2026-12-14; T-19 point 2 (a), the owner's word "yes i
 * want the new versions over the old. make that switch immediately"). A settlement's page mounts the REBUILT Economics tab
 * (the ledger, drawn in the look's kit: its page is `.lk-ledger-page`) on each of its three faces: the maker's saved page
 * (SettlementDossierHero, as the Library mounts it), the player view and a shared page (PublicDossierView, `shareDm` false
 * and true). The tab is reached as a person reaches it: the Systems group, then the Economics tab.
 * The whole page is mounted with the real store; the build is a configured one (the look's stub), as a served page is.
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

const SAVE = 'economics-switch-save';
let town = null;
const AT_REST = { aiLoading: false, aiRegenerating: false, aiProgress: '', aiSettlement: null, aiDailyLife: null };

afterEach(() => { cleanup(); act(() => { useStore.setState(AT_REST); }); });
beforeAll(async () => {
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  await preloadCampaignRuntimeForStore(useStore);
  await loadGenerationLawPayloads();
  town = structuredClone(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'town' }), null, { seed: 'economics-switch', customContent: {} }));
}, 600000);

async function mount(el) {
  let view;
  await act(async () => { view = render(el); });
  // the page's own chunk is fetched on the first mount, so the first face of the file may take more than waitFor's one second (2026-12-26)
  await waitFor(() => expect(view.container.querySelector('[role="tabpanel"]')).not.toBeNull(), { timeout: 20000 });
  return view.container;
}
/** The Systems group, then the Economics tab, pressed as a person presses them; the panel the tab controls. */
async function economicsPanel(c) {
  const group = [...c.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')].find((t) => t.textContent.trim() === 'Systems');
  expect(group, 'the Systems group is on the page').toBeTruthy();
  await act(async () => { fireEvent.click(group); });
  const tab = await waitFor(() => { const t = c.querySelector('#sf-tab-economics'); expect(t).not.toBeNull(); return t; });
  await act(async () => { fireEvent.click(tab); });
  return waitFor(() => {
    const panel = c.querySelector('#sf-panel-economics');
    expect(panel).not.toBeNull();
    expect(panel.querySelector('.lk-ledger-page'), 'the rebuilt Economics tab is mounted').not.toBeNull();
    return panel;
  }, { timeout: 20000 });
}

const FACES = [
  ["the maker's saved page", async () => {
    act(() => { useStore.setState({ auth: { ...(useStore.getState().auth || {}), tier: 'premium' } }); });
    return mount(
      <SettlementDossierHero detail={{ settlement: town, saveData: { id: SAVE, settlement: town } }} settlement={town} editMode={false}
        canEdit saveId={SAVE} authTier="premium" phase="draft" narrated={false} toggleEditMode={vi.fn()} openExportSheet={vi.fn()}
        onRenameSettlement={vi.fn()} openSessionMode={vi.fn()} exportImage={vi.fn()} openShare={vi.fn()} exportAllowed />,
    );
  }],
  ['the player view', () => mount(<PublicDossierView dossier={{ settlement: town, name: town.name, tier: town.tier, shareDm: false, chronicle: [] }} showHeader={false} />)],
  ['a shared page', () => mount(<PublicDossierView dossier={{ settlement: town, name: town.name, tier: town.tier, shareDm: true, chronicle: [] }} showHeader={false} />)],
];

describe('a settlement\'s page mounts the rebuilt Economics tab on each of its three faces', () => {
  for (const [face, open] of FACES) {
    test(`${face}: the Economics tab is the ledger, and it prints the town's own economy`, async () => {
      const panel = await economicsPanel(await open());
      const eco = town.economicState;
      expect(eco?.prosperity, 'anti-vacuity: the town has an economy').toBeTruthy();
      expect(panel.querySelector('.lk-ledger-rating')?.textContent, 'the head prints the town\'s rating word').toBe(String(eco.prosperity));
    }, 120000);
  }
});
