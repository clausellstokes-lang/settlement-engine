/** @vitest-environment jsdom */
/**
 * LOOK PANELS B 1, part 2: THE EDIT FACE'S INLINE PANELS IN THE NEW LOOK (the guard of their mount on the saved page).
 *
 * The blocks `SettlementDetail.jsx` draws itself inside its edit face (the neighbour's link, the neighbour network, the
 * slip of a printed file's error), and the link's own card (`settlementDetail/SettlementDetailLinkNeighbourCard.jsx`),
 * each drawn with the kit on a page of the kit: no filled box, no rounded corner, no shadow, no icon, no raw colour.
 * Every word, press and choice is kept. Mounted on the pattern of `tests/ui/settlementdetail.smoke.test.jsx` (the store
 * mocked), in edit mode, the stack's other panels stubbed (each has its own guard in lookPanelsEditStack.test.jsx).
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, within } from '@testing-library/react';

afterEach(cleanup);

vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { track: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));
for (const stub of [
  '../../src/components/settlement/SystemStateBar.jsx', '../../src/components/settlement/AIInlineCard.jsx',
  '../../src/components/settlement/CoherencePanel.jsx', '../../src/components/settlement/EventComposer.jsx',
  '../../src/components/settlement/PendingIntentions.jsx', '../../src/components/settlement/Timeline.jsx',
  '../../src/components/region/RegionalImpactInbox.jsx', '../../src/components/settlement/ProvenanceBlock.jsx',
  '../../src/components/settlement/SuccessorPrompt.jsx', '../../src/components/settlement/WhatChangedPanel.jsx',
  '../../src/components/settlementDetail/SettlementDetailNetworkEffectsPanel.jsx',
  '../../src/components/settlementDetail/SettlementDetailEditNames.jsx',
  '../../src/components/settlementDetail/SettlementDossierHero.jsx',
  '../../src/components/settlementDetail/SettlementDetailActions.jsx',
]) vi.doMock(stub, () => ({ default: () => null }));
// The slip of a printed file's error (part 2.11, LOOK PANELS B 2): the export's sheet stands in as a stub that runs the
// export once on mount where a case asks it, and the printer fails, so the page sets its own error line.
const exportRun = vi.hoisted(() => ({ on: false }));
vi.doMock('../../src/components/settlement/ExportSheet.jsx', async () => {
  const { useEffect } = await import('react');
  return { default: function ExportSheetStub({ onExport }) {
    useEffect(() => { if (exportRun.on) onExport('full'); }, []); // eslint-disable-line react-hooks/exhaustive-deps
    return null;
  } };
});
vi.doMock('../../src/utils/generateSettlementPDF.js', () => ({
  generateSettlementPDF: () => Promise.reject(new Error('the press jammed')),
}));

const storeState = {
  hydrateAiFromSave: vi.fn(), hydrateFromSave: vi.fn(), revertCurrentToRaw: vi.fn(() => Promise.resolve()),
  clearAiSettlement: vi.fn(), aiSettlement: null, aiDailyLife: null, phase: 'draft', editMode: true,
  toggleEditMode: vi.fn(), isSettlementEdited: () => false, countSettlementEdits: () => 0,
  auth: { tier: 'premium', user: null }, isElevated: () => false, setPurchaseModalOpen: vi.fn(), setEditMode: vi.fn(),
  savedSettlements: [], systemState: null, eventLog: [], isFounder: () => false, markExported: vi.fn(),
  activeSaveId: 'save-1', isSettlementClockBound: () => false,
};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector ? selector(storeState) : storeState; }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore, default: useStore };
});

/** A drawn box: an inline fill, an edge all round, a rounded corner or a shadow. */
function boxedInline(/** @type {Element} */ root) {
  return [root, ...root.querySelectorAll('*')].filter((n) => {
    const s = /** @type {HTMLElement} */ (n).style;
    if (!s) return false;
    return (s.background && s.background !== 'none') || (s.backgroundColor && s.backgroundColor !== 'transparent')
      || (s.border && !/^(none|0(px)?( none)?)$/.test(s.border)) || s.borderRadius || s.boxShadow;
  });
}
const RAW_HEX = /#[0-9a-f]{3,8}\b/i;

const NEIGHBOUR = { id: 'save-2', name: 'Hillcrest', relationshipType: 'trade_partner' };

async function mountEditFace({ linking = false, network = [NEIGHBOUR] } = {}) {
  const SettlementDetail = (await import('../../src/components/SettlementDetail.jsx')).default;
  const props = {
    detail: { name: 'Stoneford', settlement: { name: 'Stoneford', npcs: [], factions: [], neighbourNetwork: network },
      saveData: { id: 'save-1' }, config: {}, institutionToggles: {}, categoryToggles: {} },
    setDetail: vi.fn(), saves: [{ id: 'save-1', name: 'Stoneford' }, { id: 'save-3', name: 'Marrowgate', tier: 'town' }],
    _setSaves: vi.fn(), linking, setLinking: vi.fn(), editNamesOpen: false, setEditNamesOpen: vi.fn(),
    handleLink: vi.fn(), removeNeighbour: vi.fn(), applyRename: vi.fn(), onLoad: vi.fn(),
  };
  const view = render(<SettlementDetail {...props} />);
  return { view, props };
}

describe("the neighbour's link and the neighbour network on the edit face, in the new look", () => {
  // RE-AIMED (the owner's order of 13:15 UTC, the chair's ruling of 14:02 UTC on 2026-12-20: the old paid editor left the site, EDITOR OUT 1):
  // old, with the store's bit on the link stood as a verb of the kit on a page of the kit and a press toggled it; new, with the bit set
  // by force the page draws no link at all and nothing calls the toggle.
  test('the link is drawn no more, the store\'s bit set by force', async () => {
    const { view, props } = await mountEditFace();
    expect(view.queryByRole('button', { name: /Link a Neighbouring Settlement/ })).toBeNull();
    expect(view.container.textContent).toContain('@keyframes spin');
    expect(view.container.textContent).not.toMatch(/Connect to another saved settlement/); // anchored: the same face is found mounted (its own style text) on the line above
    expect(props.setLinking).not.toHaveBeenCalled();
  });

  // RE-AIMED (the owner's order of 13:15 UTC, the chair's ruling of 14:02 UTC on 2026-12-20: the old paid editor left the site, EDITOR OUT 1):
  // old, the network stood under its section head, each neighbour named, with "Remove"; new, with the bit set by force the page draws
  // no network, no neighbour's name and no "Remove".
  test("the network is drawn no more, the store's bit set by force", async () => {
    const { view, props } = await mountEditFace();
    expect([...view.container.querySelectorAll('h2.lk-sechead__text')].filter((h) => /Neighbour network/i.test(h.textContent))).toEqual([]);
    expect(view.container.textContent).toContain('@keyframes spin');
    expect(view.container.textContent).not.toMatch(/Hillcrest/); // anchored: the same face is found mounted (its own style text) on the line above
    expect(view.queryByRole('button', { name: 'Remove link' })).toBeNull();
    expect(props.removeNeighbour).not.toHaveBeenCalled();
  });
});

describe("the link's own card (SettlementDetailLinkNeighbourCard.jsx) in the new look", () => {
  async function mountCard(allSaves) {
    const LinkNeighbourCard = (await import('../../src/components/settlementDetail/SettlementDetailLinkNeighbourCard.jsx')).default;
    const onLink = vi.fn();
    const view = render(<LinkNeighbourCard currentSave={{ saveData: { id: 'save-1' }, settlement: { neighbourNetwork: [] } }}
      allSaves={allSaves} onLink={onLink} />);
    return { view, onLink };
  }

  test('a pick, the relationship, Confirm: no box, no raw colour, every word kept', async () => {
    const { view, onLink } = await mountCard([{ id: 'save-1', name: 'Stoneford' }, { id: 'save-3', name: 'Marrowgate', tier: 'town' }]);
    const root = view.container.firstChild;
    expect(root.classList.contains('lk-edit-link'), "the card's own form").toBe(true);
    expect(root.textContent).toContain('Link as Neighbour');
    const pick = view.getByRole('button', { name: /Marrowgate/ });
    expect(pick.textContent).toContain('town');
    fireEvent.click(pick);
    expect(pick.getAttribute('aria-pressed')).toBe('true');
    expect(root.textContent).toContain('Link: Marrowgate');
    expect(root.textContent).toContain('Relationship:');
    fireEvent.change(view.getByRole('combobox'), { target: { value: 'allied' } });
    expect(boxedInline(root).map((n) => n.outerHTML.slice(0, 80)), 'no drawn box').toEqual([]);
    expect(RAW_HEX.test(root.innerHTML), 'no raw colour').toBe(false);
    fireEvent.click(view.getByRole('button', { name: 'Confirm' }));
    expect(onLink).toHaveBeenCalledWith(expect.objectContaining({ id: 'save-3' }), 'allied');
  });

  test('with no other save it says so in words, on no box', async () => {
    const { view } = await mountCard([{ id: 'save-1', name: 'Stoneford' }]);
    const root = view.container.firstChild;
    expect(root.textContent).toBe('No other saved settlements to link.');
    expect(boxedInline(root).map((n) => n.outerHTML.slice(0, 80)), 'no drawn box').toEqual([]);
  });
});

describe("the slip of a printed file's error on the saved page, in the new look", () => {
  for (const editMode of [true, false]) {
    test(`on the ${editMode ? 'edit' : 'read'} face: the error in words (RE-AIMED, row 453: the page's own, never the program's) on a page of the kit, in the rubric ink, no box`, async () => {
      exportRun.on = true; storeState.editMode = editMode; storeState.canExport = () => true;
      try {
        const { view } = await mountEditFace();
        const line = await view.findByText('The PDF was not made. Try again.');
        const page = line.closest('.lk-page');
        expect(page, 'a page of the kit').not.toBeNull();
        expect(line.classList.contains('lk-edit-alert'), 'the rubric ink, by class').toBe(true);
        expect(boxedInline(page).map((n) => n.outerHTML.slice(0, 80)), 'no drawn box').toEqual([]);
        expect(RAW_HEX.test(page.innerHTML), 'no raw colour').toBe(false);
        // RE-AIMED (the owner's order of 13:15 UTC, the chair's ruling of 14:02 UTC on 2026-12-20, EDITOR OUT 1): old, on the edit
        // face the slip stood among the stack; new, the bit set by force, the slip stands alone and nothing of the stack is drawn.
        expect(view.container.textContent).not.toMatch(/Link a Neighbouring Settlement|Neighbour network/i); // anchored: the error's own words are found on this same view above
      } finally { exportRun.on = false; storeState.editMode = true; delete storeState.canExport; }
    });
  }
});
