// @vitest-environment jsdom
/**
 * pressesCountedDossier.test.jsx - one press on a settlement's own pages, one count, and the right code: the dice of the change pages,
 * the filters of two pages, the eye of a rumour, a settlement forged from one of the Founding Worlds.
 */
import React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';

const h = vi.hoisted(() => ({ used: vi.fn(), meta: vi.fn(), again: vi.fn() }));
vi.mock('../../src/lib/usage.js', async (orig) => ({ ...(await orig()), usedTool: h.used }));
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/lib/gallery.js', async (orig) => ({ ...(await orig()), updateGalleryMetadata: h.meta }));
vi.mock('../../src/lib/saves.js', async (orig) => ({ ...(await orig()), readRowOverrides: async () => undefined, saves: { update: async () => ({}) } }));
vi.mock('../../src/lib/sharedPage.js', async (orig) => ({ ...(await orig()), updateSharedPage: h.again }));

const { forged, laySaved, openPage } = await import('./placePagesSupport.jsx');
const { default: TownAddingPage } = await import('../../src/components/townPages/TownAddingPage.jsx');
const { default: DossierRail } = await import('../../src/components/organic/DossierRail.jsx');
const { EditKitContext, INERT_KIT } = await import('../../src/components/editKit/EditKitContext.jsx');
const { RelationshipsTab } = await import('../../src/components/new/tabs/RelationshipsTab.jsx');
const { default: EconomicsTab } = await import('../../src/components/new/tabs/EconomicsTab.jsx');
const { default: useRumorLiftPress } = await import('../../src/hooks/useRumorLiftPress.js');
const { default: useSampleFork } = await import('../../src/hooks/useSampleFork.js');
const { default: InstitutionalGrid } = await import('../../src/components/InstitutionalGrid.jsx');
const { default: ServicesTogglePanel } = await import('../../src/components/ServicesTogglePanel.jsx');
const { default: TradeDynamicsPanel } = await import('../../src/components/TradeDynamicsPanel.jsx');
const { choicesForged } = await import('../../src/lib/usageReasons.js');
const { useStore } = await import('../../src/store/index.js');
const { SAMPLE_SETTLEMENTS } = await import('../../src/data/sampleSettlements.js');
const { galleryMemberKey } = await import('../../src/domain/display/publicSafe.js');

const TOWN = forged();
const counted = (...calls) => expect(h.used.mock.calls).toEqual(calls);
const press = async (el) => { h.used.mockClear(); await act(async () => { fireEvent.click(el); await new Promise((r) => setTimeout(r, 0)); }); };
Element.prototype.scrollIntoView = () => {};
beforeEach(() => { h.used.mockClear(); h.meta.mockReset().mockImplementation(async (_id, p) => ({ gallery_member_overrides: p.memberOverrides })); h.again.mockReset().mockResolvedValue(null); });
afterEach(cleanup);

describe('the dice', () => {
  test('of "Change settlement": a name, a number of people', async () => {
    laySaved(forged());
    const { page } = await openPage('overview', 'Change settlement');
    await press(page.querySelector('button[aria-label="Regenerate name"]'));
    await waitFor(() => counted(['town_page', 'name_rolled']));
    await press(page.querySelector('button[aria-label="Regenerate population"]')); counted(['town_page', 'people_rolled']);
  });
  test('of a person who is there, and of a new one', async () => {
    const town = forged(); laySaved(town);
    const person = town.npcs.find((p) => p.id != null && !p.activeConstraint);
    for (const kind of [`person:${galleryMemberKey(person)}`, 'person']) {
      const { container } = render(<EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing: true }}><DossierRail name="NPCs" settlement={town}><TownAddingPage kind={kind} saveId="s1" onClose={() => {}} /></DossierRail></EditKitContext.Provider>);
      const die = await waitFor(() => { const b = container.querySelector('button[aria-label="Regenerate name"]:not([disabled])'); if (!b) throw new Error('no die yet'); return b; });
      await press(die); counted(['town_page', 'name_rolled']);
      cleanup();
    }
  });
});

describe('the filters', () => {
  /** A filter not chosen counts once; the one that is chosen, pressed again, does not. */
  const twice = async (el, act_) => { const words = el.textContent; await press(el); counted(['page_filter', act_]); await press(screen.getByRole('button', { name: words, pressed: true })); counted(); };
  test('of Relationships: the kinds, and the other settlement', async () => {
    const page = { ...TOWN, neighbourNetwork: [{ id: 'nb_1', name: 'Dulwich', neighbourName: 'Dulwich', neighbourTier: 'village', relationshipType: 'trade_partner',
      npcConnections: [{ primaryNPCName: TOWN.npcs[0].name, primaryNPCRole: 'Reeve', neighbourNPCName: 'Matrona K', neighbourNPCRole: 'Priest', description: 'They write.' }] }] };
    render(<RelationshipsTab settlement={page} saveId="s1" />);
    const free = () => screen.getAllByRole('button', { pressed: false });
    await twice(free().find((b) => /\(\d+\)$/.test(b.textContent)), 'relationships');
    await twice(free().find((b) => b.textContent === 'Dulwich'), 'settlements');
  });
  test('of Economics', async () => {
    const { container } = render(<EconomicsTab settlement={TOWN} />);
    for (const d of container.querySelectorAll('details')) d.open = true;
    await twice([...container.querySelectorAll('.lk-ledger-filters button[aria-pressed="false"]')][0], 'trade');
  });
});

describe('the eye of a rumour', () => {
  const lift = async (save) => { const { result } = renderHook(() => useRumorLiftPress({ saveId: 's1', save, settlement: null })); await act(async () => { await result.current.pick('card:rumor:r1'); }); return save; };
  test('shown, hidden again, and neither', async () => {
    await lift({ id: 's1' }); counted(['eyes', 'show', { part: 'rumour' }]);
    const shown = h.meta.mock.calls[0][1].memberOverrides;
    h.used.mockClear(); await lift({ id: 's1', gallery_member_overrides: shown }); counted(['eyes', 'hide', { part: 'rumour' }]);
    h.used.mockClear(); h.meta.mockRejectedValue(new Error('no')); await lift({ id: 's1' }); counted(['eyes', 'failed', { part: 'rumour' }]);
  });
});

describe('Founding Worlds', () => {
  test('one forged counts; one refused does not', async () => {
    const forge = vi.fn(async () => ({ name: 'New' })); useStore.setState({ generateSettlement: forge });
    const fork = async () => { const { result } = renderHook(() => useSampleFork({ onNavigate: () => {} })); await act(async () => { await result.current.forkSample(SAMPLE_SETTLEMENTS[0])(); }); };
    await fork(); counted(['founding_worlds', 'forged']);
    h.used.mockClear(); forge.mockResolvedValue(null); await fork(); counted();
  });
});

describe('the lists of the Forge form', () => {
  test('institutions, services and exports: a change counts once until the next forge, as every other choice of the form', async () => {
    for (const [part, Panel] of [['institutions', InstitutionalGrid], ['services', ServicesTogglePanel], ['goods', TradeDynamicsPanel]]) {
      act(() => { useStore.setState((s) => ({ config: { ...s.config, settType: 'town' } })); choicesForged(); });
      const { unmount } = render(<Panel />);
      await press(screen.getByRole('button', { name: 'Force all' })); counted(['forge_form', 'change', { part }]);
      await press(screen.getByRole('button', { name: /^Exclude all/ })); counted();
      choicesForged();
      await press(screen.getByRole('button', { name: /^Exclude all/ })); counted(['forge_form', 'change', { part }]);
      unmount();
    }
  });
});
