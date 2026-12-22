/** @vitest-environment jsdom */
/**
 * EDITOR OUT 1, STAGE ONE (the owner's order of about 13:18 UTC on 2026-12-20, "Remove the old paid editor"; the chair's ruling of
 * 14:02 UTC): the old paid editor is gone from a saved town's page. No control turns its switch (the store's `editMode`) on, and the
 * page mounts nothing of its stack even when the store's bit is set by force. A town marked canon draws no "Apply an event" and no
 * "Apply your first event" (that rung entered the editor). Today's Edit mode is not this editor and is not touched.
 *
 * The page is mounted on the pattern of `tests/components/lookPanelsEditFace.test.jsx` (the store mocked); every panel the stack
 * mounted is stubbed by a marker, so a mount of any of them is seen; the dossier's hero is stubbed and records what it is handed.
 * The browser's census of every tab at three widths is `e2e/editor-out.spec.js`.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, renderHook } from '@testing-library/react';

afterEach(cleanup);

vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { track: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

/** Every panel the old stack mounted, by the path the page imported it from. */
const STACK = [
  'settlement/SystemStateBar.jsx', 'settlement/AIInlineCard.jsx', 'settlement/CoherencePanel.jsx', 'settlement/EventComposer.jsx',
  'settlement/PendingIntentions.jsx', 'settlement/Timeline.jsx', 'region/RegionalImpactInbox.jsx', 'settlement/ProvenanceBlock.jsx',
  'settlement/SuccessorPrompt.jsx', 'settlement/WhatChangedPanel.jsx', 'ChroniclePanel.jsx', 'settlement/NarrativeArchivePanel.jsx',
  'settlementDetail/SettlementDetailNetworkEffectsPanel.jsx', 'settlementDetail/SettlementDetailLinkNeighbourCard.jsx',
  'settlementDetail/SettlementDetailEditNames.jsx',
];
for (const p of STACK) vi.doMock(`../../src/components/${p}`, () => ({ default: () => <i data-stack={p} /> }));
const sheets = vi.hoisted(() => ({ count: 0 }));
vi.doMock('../../src/components/settlement/ExportSheet.jsx', () => ({ default: () => { sheets.count += 1; return <i data-export-sheet="" />; } }));
const hero = vi.hoisted(() => ({ last: null }));
vi.doMock('../../src/components/settlementDetail/SettlementDossierHero.jsx', () => ({ default: (props) => { hero.last = props; return null; } }));

const storeState = {
  hydrateAiFromSave: vi.fn(), hydrateFromSave: vi.fn(), revertCurrentToRaw: vi.fn(() => Promise.resolve()),
  clearAiSettlement: vi.fn(), aiSettlement: null, aiDailyLife: null, phase: 'draft', editMode: true,
  toggleEditMode: vi.fn(), isSettlementEdited: () => false, countSettlementEdits: () => 0,
  auth: { tier: 'premium', user: { id: 'maker' } }, isElevated: () => false, setPurchaseModalOpen: vi.fn(), setEditMode: vi.fn(),
  savedSettlements: [{ id: 'save-1', name: 'Stoneford', aiData: { aiSettlement: { x: 1 }, chronicle: [{ id: 'c1' }] } }],
  savedSettlementsOwnerId: 'maker', systemState: null, eventLog: [], isFounder: () => false, markExported: vi.fn(),
  activeSaveId: 'save-1', isSettlementClockBound: () => false,
};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector ? selector(storeState) : storeState; }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore, default: useStore };
});

const NEIGHBOUR = { id: 'save-2', name: 'Hillcrest', relationshipType: 'trade_partner' };

async function mountPage() {
  const SettlementDetail = (await import('../../src/components/SettlementDetail.jsx')).default;
  sheets.count = 0; hero.last = null;
  return render(<SettlementDetail
    detail={{ name: 'Stoneford', settlement: { name: 'Stoneford', npcs: [], factions: [], neighbourNetwork: [NEIGHBOUR] },
      saveData: { id: 'save-1' }, config: {}, institutionToggles: {}, categoryToggles: {} }}
    setDetail={vi.fn()} saves={[{ id: 'save-1', name: 'Stoneford' }, { id: 'save-3', name: 'Marrowgate', tier: 'town' }]}
    _setSaves={vi.fn()} linking setLinking={vi.fn()} editNamesOpen setEditNamesOpen={vi.fn()}
    handleLink={vi.fn()} removeNeighbour={vi.fn()} applyRename={vi.fn()} onLoad={vi.fn()} />);
}

describe('the old paid editor is gone from a saved town\'s page (EDITOR OUT 1, stage one)', () => {
  for (const tier of ['premium', 'free']) {
    for (const phase of ['draft', 'canon']) {
      test(`a ${tier} maker, a ${phase} town, the store's bit set by force: nothing of the stack is mounted`, async () => {
        storeState.auth = { tier, user: { id: 'maker' } }; storeState.phase = phase; storeState.editMode = true;
        const view = await mountPage();
        const mounted = [...view.container.querySelectorAll('[data-stack]')].map((n) => n.getAttribute('data-stack'));
        expect(mounted, 'no panel of the stack').toEqual([]);
        for (const words of [/Link a Neighbouring Settlement/, /Neighbour network/i, /Edit Names/, /Hillcrest/]) {
          expect(view.container.textContent).toContain('@keyframes spin');
          expect(view.container.textContent, `${words} not drawn`).not.toMatch(words); // anchored: the same page is found mounted (its own style text) above
        }
        expect(sheets.count > 0 && view.container.querySelectorAll('[data-export-sheet]').length, 'the export sheet, mounted once').toBe(1);
        expect(hero.last && hero.last.editMode, 'the dossier is handed the read face').toBe(false);
      });
    }
  }
});

describe('no rung enters the old editor (S1, S4)', () => {
  test('a paid maker\'s handlers hand no way into the editor, and a canon town draws no "Apply an event"', async () => {
    const { useNextActionRailHandlers } = await import('../../src/components/settlementDetail/useNextActionRailHandlers.js');
    const { computeItems } = await import('../../src/components/settlement/NextActionRail.jsx');
    const h = renderHook(() => useNextActionRailHandlers({
      saveId: 's1', phase: 'canon', canEdit: true, canNarrate: true, editMode: false, narrated: false,
      toggleEditMode: vi.fn(), canonize: vi.fn(), setConfirmCanonizeOpen: vi.fn(), openExportSheet: vi.fn(),
      setPurchaseModalOpen: vi.fn(),
    })).result.current.railHandlers;
    expect(h.onApplyEvent, 'S4').toBeUndefined();
    expect(h.onEdit, 'S1').toBeUndefined();
    for (const eventCount of [0, 3]) {
      const words = computeItems({ phase: 'canon', eventCount, narrated: false, simulated: false, settlement: {}, save: { id: 's1' },
        handlers: h, canEdit: true }).map((it) => it.label);
      expect(words.filter((w) => /^Apply (your first|an) event$/.test(w)), `no rung into the editor at ${eventCount} events`).toEqual([]);
      expect(words.filter((w) => /^Full editor$/.test(w)), 'no "Full editor" rung').toEqual([]);
    }
  });
});
