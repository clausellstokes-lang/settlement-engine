/** @vitest-environment jsdom */
/**
 * THE SWITCH OF THE REBUILT TABS, POWER, SERVICES AND INSTITUTIONS (TABS SWITCH B 1, the twentieth chair, 2026-12-14; T-19
 * points 1 to 3, on the owner's word "yes i want the new versions over the old. make that switch immediately"). Each rebuilt
 * tab took its old tab's path and name under src/components/new/tabs/, so the page's lazy table and its router mount it
 * unchanged. A settlement's page mounts the rebuilt tab on each of its three faces: the maker's saved page
 * (SettlementDossierHero, as the Library mounts it), the player view and a shared page (PublicDossierView, `shareDm` false
 * and true). The tab is known by its page's own class, the kit's sheet (`lk-power-page`, `lk-services-page`,
 * `lk-houses-page`). A tab joins SWITCHED at its own switch, red first on the base.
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

/** The tabs switched, each with its rebuilt page's class. */
const SWITCHED = [
  ['services', 'lk-services-page'],
];

const SAVE = 'tabs-switch-b';
let town = null;
const AT_REST = { aiLoading: false, aiRegenerating: false, aiProgress: '', aiSettlement: null, aiDailyLife: null };

afterEach(() => { cleanup(); act(() => { useStore.setState(AT_REST); }); });
beforeAll(async () => {
  if (!window.matchMedia) window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  await preloadCampaignRuntimeForStore(useStore);
  await loadGenerationLawPayloads();
  town = structuredClone(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'town' }), null, { seed: 'tabs-switch-b', customContent: {} }));
}, 600000);

async function mount(el) {
  let view;
  await act(async () => { view = render(el); });
  await waitFor(() => expect(view.container.querySelector('[role="tabpanel"]')).not.toBeNull());
  return view.container;
}
const FACES = [
  ['the maker\'s saved page', () => {
    act(() => { useStore.setState({ auth: { ...(useStore.getState().auth || {}), tier: 'premium' } }); });
    return (
      <SettlementDossierHero detail={{ settlement: town, saveData: { id: SAVE, settlement: town } }} settlement={town} editMode={false}
        canEdit saveId={SAVE} authTier="premium" phase="draft" narrated={false} toggleEditMode={vi.fn()} openExportSheet={vi.fn()}
        onRenameSettlement={vi.fn()} openSessionMode={vi.fn()} exportImage={vi.fn()} openShare={vi.fn()} exportAllowed />
    );
  }],
  ['the player view', () => <PublicDossierView dossier={{ settlement: town, name: town.name, tier: town.tier, shareDm: false, chronicle: [] }} showHeader={false} />],
  ['a shared page', () => <PublicDossierView dossier={{ settlement: town, name: town.name, tier: town.tier, shareDm: true, chronicle: [] }} showHeader={false} />],
];
const groups = (c) => [...c.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')];

/** Open the tab by its id through the page's own strips: each group in turn until the tab stands. */
async function openTab(c, id) {
  let tab = c.querySelector(`#sf-tab-${id}`);
  for (let g = 0; !tab && g < groups(c).length; g++) {
    await act(async () => { fireEvent.click(groups(c)[g]); });
    tab = c.querySelector(`#sf-tab-${id}`);
  }
  expect(tab, `anti-vacuity: the page offers the ${id} tab`).not.toBeNull();
  await act(async () => { fireEvent.click(tab); });
  return c.querySelector(`#sf-panel-${id}`);
}

describe('THE SWITCH: a settlement\'s page mounts the rebuilt tab on its three faces', () => {
  for (const [face, make] of FACES) {
    for (const [id, page] of SWITCHED) {
      test(`${face}: the ${id} tab is the rebuilt one`, async () => {
        const c = await mount(make());
        await openTab(c, id);
        await waitFor(() => expect(c.querySelector(`#sf-panel-${id} .${page}`), `the ${id} panel holds the rebuilt page`).not.toBeNull(), { timeout: 20000 });
      }, 120000);
    }
  }
});
