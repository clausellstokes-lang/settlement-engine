/** @vitest-environment jsdom */
/**
 * THE POWER TAB'S SWITCH (TABS SWITCH F 1, the twentieth chair, 2026-12-14; T-19 point 2 (a), on the owner's word "yes i
 * want the new versions over the old. make that switch immediately"). A settlement's page mounts the rebuilt Power tab
 * (the register, `src/components/new/tabs/PowerTab.jsx` since the switch) on each of its three faces: the maker's saved
 * page (SettlementDossierHero, as the Library mounts it), the player view and a shared page (PublicDossierView, `shareDm`
 * false and true). The rebuilt tab is known by its own page (`.lk-power-page`), and the old tab's toggles are gone.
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

const SAVE = 'power-switch-save';
let town = null;

afterEach(() => { cleanup(); });
beforeAll(async () => {
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  await preloadCampaignRuntimeForStore(useStore);
  await loadGenerationLawPayloads();
  town = structuredClone(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'village' }), null, { seed: 'power-switch', customContent: {} }));
}, 600000);

async function mount(el) {
  let view;
  await act(async () => { view = render(el); });
  return view.container;
}
/** Open the Power tab by the page's own index of tabs: its group, then the tab. */
async function openPower(c) {
  const tabNamed = (word) => [...c.querySelectorAll('[role="tab"]')].find((t) => t.textContent.trim() === word);
  await waitFor(() => expect(tabNamed('Systems')).toBeTruthy());
  await act(async () => { fireEvent.click(tabNamed('Systems')); });
  await waitFor(() => expect(tabNamed('Power')).toBeTruthy());
  await act(async () => { fireEvent.click(tabNamed('Power')); });
  // both the old tab and the rebuilt one head the page with the ruling chain's question: the tab is open
  await waitFor(() => expect(c.querySelector('[role="tabpanel"]')?.textContent).toContain('Who runs this settlement?'), { timeout: 20000 });
  return c.querySelector('[role="tabpanel"]');
}
const FACES = {
  'THE MAKER\'S SAVED PAGE': async () => {
    act(() => { useStore.setState({ auth: { ...(useStore.getState().auth || {}), tier: 'premium' } }); });
    return mount(
      <SettlementDossierHero detail={{ settlement: town, saveData: { id: SAVE, settlement: town } }} settlement={town} editMode={false}
        canEdit saveId={SAVE} authTier="premium" phase="draft" narrated={false} toggleEditMode={vi.fn()} openExportSheet={vi.fn()}
        onRenameSettlement={vi.fn()} openSessionMode={vi.fn()} exportImage={vi.fn()} openShare={vi.fn()} exportAllowed />,
    );
  },
  'THE PLAYER VIEW': () => mount(<PublicDossierView dossier={{ settlement: town, name: town.name, tier: town.tier, shareDm: false, chronicle: [] }} showHeader={false} />),
  'A SHARED PAGE': () => mount(<PublicDossierView dossier={{ settlement: town, name: town.name, tier: town.tier, shareDm: true, chronicle: [] }} showHeader={false} />),
};

describe('THE POWER TAB\'S SWITCH: each face of a settlement\'s page mounts the rebuilt Power tab', () => {
  for (const [face, open] of Object.entries(FACES)) {
    test(`${face} mounts the rebuilt Power tab and not the old one`, async () => {
      const panel = await openPower(await open());
      expect(panel.querySelectorAll('.lk-power-page')).toHaveLength(1);
      expect(panel.querySelector('[aria-controls^="roster-faction-"], [aria-controls^="power-card-"]')).toBeNull(); // the old tab's toggles
      expect(panel.textContent).toContain('Who runs this settlement?');
    }, 120000);
  }
});
