/** @vitest-environment jsdom */
/**
 * THE INSTITUTIONS TAB'S SWITCH (TABS SWITCH D 1, the twentieth chair, 2026-12-14; T-19 point 2, on the owner's word "yes i
 * want the new versions over the old. make that switch immediately"). A settlement's page mounts the rebuilt Institutions
 * tab, the roll of houses in the organic kit's devices, at the old tab's path, on each of its three faces: the maker's
 * saved page (SettlementDossierHero, as the Library mounts it), the player view and a shared page (PublicDossierView, as
 * the gallery and the players' link mount it, `shareDm` false and true). The page's router and its table of lazy tabs are
 * unchanged by the switch: the Systems group's Institutions tab opens the roll where it opened the old stack of cards.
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

const SAVE = 'institutions-switch-save';
let town = null;

afterEach(() => { cleanup(); });
beforeAll(async () => {
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  await preloadCampaignRuntimeForStore(useStore);
  await loadGenerationLawPayloads();
  town = structuredClone(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'town' }), null, { seed: 'institutions-switch', customContent: {} }));
}, 600000);

async function mount(el) {
  let view;
  await act(async () => { view = render(el); });
  return view.container;
}
/** The maker's saved page, as SettlementDetail mounts the hero (read mode, a Cartographer owner, every handler it holds). */
async function ownerPage() {
  act(() => { useStore.setState({ auth: { ...(useStore.getState().auth || {}), tier: 'premium' } }); });
  return mount(
    <SettlementDossierHero detail={{ settlement: town, saveData: { id: SAVE, settlement: town } }} settlement={town} editMode={false}
      canEdit saveId={SAVE} authTier="premium" phase="draft" narrated={false} toggleEditMode={vi.fn()} openExportSheet={vi.fn()}
      onRenameSettlement={vi.fn()} openSessionMode={vi.fn()} exportImage={vi.fn()} openShare={vi.fn()} exportAllowed />,
  );
}
/** A visitor's page, as the gallery and the players' link mount it: the player view (`shareDm` false) or the shared page. */
const visitorPage = (shareDm) => mount(<PublicDossierView dossier={{ settlement: town, name: town.name, tier: town.tier, shareDm, chronicle: [] }} showHeader={false} />);

/** Opens the Systems group, then its Institutions tab, and hands back the tab's panel once the lazy tab has drawn. */
async function openInstitutions(c) {
  await waitFor(() => expect(c.querySelector('#sf-group-systems')).not.toBeNull());
  await act(async () => { fireEvent.click(c.querySelector('#sf-group-systems')); });
  await waitFor(() => expect(c.querySelector('#sf-tab-institutions')).not.toBeNull());
  await act(async () => { fireEvent.click(c.querySelector('#sf-tab-institutions')); });
  await waitFor(() => expect(c.querySelector('[role="tabpanel"] [data-testid="institution-desc"]')).not.toBeNull(), { timeout: 20000 });
  return c.querySelector('[role="tabpanel"]');
}

const FACES = {
  "the maker's saved page": ownerPage,
  'the player view': () => visitorPage(false),
  'a shared page': () => visitorPage(true),
};

describe('THE INSTITUTIONS TAB\'S SWITCH: the page mounts the rebuilt tab on each of its three faces', () => {
  for (const [face, open] of Object.entries(FACES)) {
    test(`${face}: the Institutions tab draws the roll of houses, and the old stack of cards is gone`, async () => {
      const panel = await openInstitutions(await open());
      // the rebuilt tab's own form: the roll's page and one entry a house, each with its own address
      expect(panel.querySelectorAll('article.lk-houses-page')).toHaveLength(1);
      const entries = panel.querySelectorAll('.lk-houses-entry');
      expect(entries.length).toBeGreaterThan(0);
      // the old tab's own form stands nowhere on the page: its stack, and any card that is not a roll's entry (the roll's
      // entries carry the old card's mark, T-19 point 2 (d))
      expect(panel.querySelector('[data-testid="institutions-stack"]')).toBeNull();
      expect(panel.querySelectorAll('[data-testid="institution-card"]')).toHaveLength(entries.length);
      expect(panel.querySelectorAll('[data-testid="institution-card"]:not(.lk-entry)')).toHaveLength(0);
    }, 120000);
  }
});
