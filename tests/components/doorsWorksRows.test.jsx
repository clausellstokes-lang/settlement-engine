/** @vitest-environment jsdom */
/**
 * doorsWorksRows.test.jsx — THE REALM'S NEXT STEPS ON OPEN PAGES, WITHHELD
 * (src/lib/underDevelopment.js; the owner's order of 2026-12-06).
 *
 * Guaranteed while the realm door is closed: the next-action rail offers neither Realm
 * step and its next rung is primary; the rail's handlers carry no way into the Realm; the
 * command palette offers no map lens command (its Realm page entry stays); the post-generate
 * checklist offers no map step; the dossier's faith upsell and its control are not rendered
 * and its pricing moment does not fire; the charter-road card renders nothing, and the
 * link-a-neighbour card offers no "Charter a road" tab (it shows its link list with no tab
 * row, since one tab switches nothing); the account's
 * campaign-map auto-save control is not rendered and nothing is written; the fifth
 * regeneration's pricing moment does not fire. With the door opened by the one helper
 * (tests/helpers/openDoors.js), each returns as before.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const H = vi.hoisted(() => ({
  open: null, // null: the real registry; an array: those doors opened by the double
  store: {},
}));

vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  // Asked at each call, so a test opens doors by setting H.open (null: the real registry).
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(H.store);
  useStore.getState = () => H.store;
  useStore.setState = () => {};
  useStore.subscribe = () => () => {};
  return { useStore };
});
vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: vi.fn(), useRoute: () => ({ view: 'settlements', params: {} }) }));
vi.mock('../../src/lib/saves.js', () => ({ saves: { list: vi.fn().mockResolvedValue([]) } }));
vi.mock('../../src/lib/pricingMoments.js', () => ({ triggerPricingMoment: vi.fn() }));
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), purchasesOpen: () => true }));
vi.mock('../../src/domain/regenerationDelta.js', () => ({ deriveRegenerationDelta: () => null }));

import { DOOR } from '../../src/lib/underDevelopment.js';
import { navigate } from '../../src/hooks/useRoute.js';
import { triggerPricingMoment } from '../../src/lib/pricingMoments.js';
import { t } from '../../src/copy/index.js';
import NextActionRail from '../../src/components/settlement/NextActionRail.jsx';
import { useNextActionRailHandlers } from '../../src/components/settlementDetail/useNextActionRailHandlers.js';
import CommandPalette from '../../src/components/CommandPalette.jsx';
import { buildNextSteps } from '../../src/components/generate/nextSteps.js';
import FaithSection from '../../src/components/settlement/FaithSection.jsx';
import CharterRoadCard from '../../src/components/settlementDetail/CharterRoadCard.jsx';
import LinkNeighbourCard from '../../src/components/settlementDetail/SettlementDetailLinkNeighbourCard.jsx';
import AccountPreferencesSection from '../../src/components/account/AccountPreferencesSection.jsx';
import { regenSectionAction } from '../../src/store/settlementRegenAction.js';

const SEND = t('detail.sendToRealmCta');
const OPEN = t('detail.openRealmCta');

beforeEach(() => {
  H.open = null;
  H.store = {
    phase: 'canon', eventLog: [], aiSettlement: null, aiDailyLife: null, auth: { tier: 'free', user: null },
    isElevated: () => false, canExport: () => false, dossierEntitlements: {},
    savedSettlements: [], savedSettlementsLoaded: true, savedSettlementsOwnerId: null,
    savedSettlementsHydrationGeneration: 0, setSavedSettlements: vi.fn(), toggleLayer: vi.fn(),
    setPurchaseModalOpen: vi.fn(), setActivePricingMoment: vi.fn(),
    productPrefs: { aiPolishDefault: false, pdfStyle: 'classic', campaignMapAutosave: true }, setProductPref: vi.fn(),
    charterUserRoute: vi.fn(async () => ({ ok: true })),
    campaigns: [{ id: 'c1', settlementIds: ['a', 'b'], worldState: { tick: 1 } }],
  };
});
afterEach(() => { cleanup(); vi.clearAllMocks(); });

const railHandlers = () => ({ onPlaceOnMap: vi.fn(), onApplyEvent: vi.fn(), onSessionMode: vi.fn() });
const labels = () => [...document.querySelectorAll('button')].map((b) => b.textContent);
const hookHandlers = () => renderHook(() => useNextActionRailHandlers({
  saveId: 's1', phase: 'canon', canEdit: true, canNarrate: true, editMode: false, narrated: false,
  toggleEditMode: () => {}, canonize: () => {}, setConfirmCanonizeOpen: () => {}, openExportSheet: () => {},
})).result.current.railHandlers;
const typeInPalette = (q) => fireEvent.change(screen.getByRole('combobox'), { target: { value: q } });
const lensOptions = () => screen.queryAllByRole('option').filter((o) => /on the map/.test(o.textContent));
const charter = () => render(
  <CharterRoadCard
    currentSave={{ saveData: { id: 'a' }, settlement: { name: 'Ashford', config: {} } }}
    allSaves={[{ id: 'a', name: 'Ashford' }, { id: 'b', name: 'Brookmere', settlement: { name: 'Brookmere' } }]}
  />,
);
const linkCard = () => render(
  <LinkNeighbourCard
    currentSave={{ saveData: { id: 'a' }, settlement: { name: 'Ashford', config: {}, neighbourNetwork: [] } }}
    allSaves={[{ id: 'a', name: 'Ashford' }, { id: 'b', name: 'Brookmere', tier: 'town', settlement: { name: 'Brookmere' } }]}
    onLink={vi.fn()}
  />,
);
/** A store double that writes a fresh snapshot, as the store's immer `set` does. */
const regenState = (count) => {
  let state = {
    settlement: { name: 'Ashford', config: {} }, config: {}, locks: null, phase: 'draft',
    sessionRegenCount: count, auth: { tier: 'free' }, activeSaveId: null,
    setActivePricingMoment: vi.fn(),
  };
  const set = (recipe) => { const next = { ...state }; recipe(next); state = next; };
  return { set, get: () => state };
};

describe('closed: the Realm is offered nowhere as a next step', () => {
  test('rows 2, 3: the rail offers neither Realm step; the next rung is primary by its own order', () => {
    const { container } = render(<NextActionRail settlement={{}} save={{ id: 's1' }} handlers={railHandlers()} simulated={false} canEdit />);
    expect(labels().some((l) => l.includes(SEND))).toBe(false);
    expect(container.textContent).toContain('Apply your first event');
    cleanup();
    render(<NextActionRail settlement={{}} save={{ id: 's1' }} handlers={railHandlers()} simulated canEdit />);
    expect(labels().some((l) => l.includes(OPEN))).toBe(false);
    expect(labels().some((l) => l.includes('Apply your first event'))).toBe(true);
  });

  test("rows 2, 3: the rail's handlers carry no way into the Realm", () => {
    expect(hookHandlers().onPlaceOnMap).toBeUndefined();
  });

  test("row 7: the palette offers no map lens command; its Realm page entry stays", () => {
    render(<CommandPalette onClose={() => {}} />);
    expect(screen.getByRole('option', { name: 'Go to Realm' })).toBeTruthy();
    for (const q of ['toggle', 'on the map', 'travelers', 'roads']) {
      typeInPalette(q);
      expect(lensOptions(), q).toEqual([]);
    }
    expect(H.store.toggleLayer).not.toHaveBeenCalled();
  });

  test('row 8: the post-generate checklist offers no map step', () => {
    for (const saved of [false, true]) {
      expect(buildNextSteps({ saved, canExportNow: true, canRefineNow: true }).steps.map((s) => s.id)).toEqual(['save', 'export', 'refine']);
    }
  });

  test('row 18: the faith upsell and its control are not rendered; its moment does not fire', () => {
    const { container } = render(<FaithSection settlement={{ config: {} }} />);
    expect(screen.getByTestId('faith-teaser')).toBeTruthy();
    expect(screen.queryByTestId('faith-upsell')).toBeNull();
    expectAbsentWithAnchor(container.textContent, 'Awaken', 'Faith', 'row 18: the faith teaser');
    expect(triggerPricingMoment).not.toHaveBeenCalled();
  });

  test('row 19: the charter-road card renders nothing, so no charter can run', () => {
    const { container } = charter();
    expect(container.textContent).toBe('');
    expect(screen.queryByRole('button')).toBeNull();
    expect(H.store.charterUserRoute).not.toHaveBeenCalled();
  });

  test('row 19: the link-a-neighbour card offers no "Charter a road" tab; it shows its link list with no tab row', () => {
    const { container } = linkCard();
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(screen.queryByRole('tab')).toBeNull();
    expectAbsentWithAnchor(container.textContent, 'Charter a road', 'Link as Neighbour', 'row 19: the link card');
    expect(container.textContent).toContain('Link as Neighbour');
    expect(screen.getByRole('button', { name: /Brookmere/ })).toBeTruthy();
  });

  test('row 23: the campaign-map auto-save control is not rendered; nothing is written', () => {
    render(<AccountPreferencesSection />);
    expect(screen.queryByLabelText('Auto-save campaign map edits')).toBeNull();
    expect(screen.queryByText('Auto-save map edits in campaigns')).toBeNull();
    expect(screen.getByLabelText('Default PDF style')).toBeTruthy();
    expect(H.store.setProductPref).not.toHaveBeenCalled();
    expect(H.store.productPrefs.campaignMapAutosave).toBe(true);
  });

  test('row 28: the fifth regeneration counts as before, and its moment does not fire', async () => {
    const { set, get } = regenState(4);
    await regenSectionAction(set, get, 'none', { remote: true });
    expect(get().sessionRegenCount).toBe(5);
    await new Promise((r) => setTimeout(r, 20));
    expect(triggerPricingMoment).not.toHaveBeenCalled();
  });
});

describe('opened by the helper: each returns as before', () => {
  beforeEach(() => { H.open = [DOOR.REALM]; });

  test('rows 2, 3: the rail offers "Send it to the Realm" as primary, then "Open the Realm" once in it', () => {
    const h = railHandlers();
    render(<NextActionRail settlement={{}} save={{ id: 's1' }} handlers={h} simulated={false} canEdit />);
    const send = [...document.querySelectorAll('button')].find((b) => b.textContent.includes(SEND));
    expect(send).toBeTruthy();
    expect(labels().some((l) => l.includes('Apply your first event'))).toBe(false);
    cleanup();
    render(<NextActionRail settlement={{}} save={{ id: 's1' }} handlers={h} simulated canEdit />);
    expect(labels().some((l) => l.includes(OPEN))).toBe(true);
    expect(labels().some((l) => l.includes('Apply your first event'))).toBe(true);
  });

  test("rows 2, 3: the rail's handlers lead into the Realm", () => {
    const h = hookHandlers();
    expect(typeof h.onPlaceOnMap).toBe('function');
    h.onPlaceOnMap();
    expect(navigate).toHaveBeenCalledWith('realm');
  });

  test('row 7: the palette offers the eight lens commands, and one flips its layer', async () => {
    render(<CommandPalette onClose={() => {}} />);
    typeInPalette('toggle');
    expect(lensOptions()).toHaveLength(8);
    typeInPalette('travelers');
    fireEvent.click(await screen.findByRole('option', { name: /Toggle the travelers lens on the map/ }));
    expect(navigate).toHaveBeenCalledWith('map');
    expect(H.store.toggleLayer).toHaveBeenCalledWith('travelers');
  });

  test('row 8: the post-generate checklist offers the map step', () => {
    for (const saved of [false, true]) {
      expect(buildNextSteps({ saved, canExportNow: true, canRefineNow: true }).steps.map((s) => s.id)).toEqual(['save', 'export', 'refine', 'map']);
    }
  });

  test('row 18: the faith upsell renders and its control fires its moment', () => {
    render(<FaithSection settlement={{ config: {} }} />);
    expect(screen.getByTestId('faith-upsell')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^Awaken the pantheon/ })); // re-aimed by form: the kit's verb holds its words in a span (LOOK WORLD B 1)
    expect(triggerPricingMoment).toHaveBeenCalledWith('pantheon_preview', expect.any(Function), { tier: 'free' });
  });

  test('row 19: the charter-road card renders its chooser', () => {
    charter();
    expect(screen.getByText('Charter a road')).toBeTruthy();
    expect(screen.getByLabelText(/Where should the road run/)).toBeTruthy();
  });

  test('row 19: the link-a-neighbour card offers both tabs, and "Charter a road" opens the charter chooser', async () => {
    linkCard();
    expect(screen.getAllByRole('tab').map((n) => n.textContent)).toEqual(['Link as neighbour', 'Charter a road']);
    fireEvent.click(screen.getByRole('tab', { name: 'Charter a road' }));
    expect(await screen.findByLabelText(/Where should the road run/)).toBeTruthy();
  });

  test('row 23: the campaign-map auto-save control renders and writes its value', () => {
    render(<AccountPreferencesSection />);
    fireEvent.click(screen.getByLabelText('Auto-save campaign map edits'));
    expect(H.store.setProductPref).toHaveBeenCalledWith('campaignMapAutosave', false);
  });

  test('row 28: the fifth regeneration fires its moment', async () => {
    const { set, get } = regenState(4);
    await regenSectionAction(set, get, 'none', { remote: true });
    await waitFor(() => expect(triggerPricingMoment).toHaveBeenCalledWith('regen_burst', expect.any(Function), { tier: 'free' }));
  });
});
