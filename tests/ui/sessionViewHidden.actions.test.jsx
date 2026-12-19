/** @vitest-environment jsdom */
/**
 * THE SESSION VIEW HIDDEN: NO "SESSION MODE" IN THE BOOKMARK'S ACTIONS (CURES AFTER 1, job (A); the owner's word of about 23:25
 * UTC on 2026-12-16, "I think you should remove the session view", and at about 23:33 UTC, "I agree with you").
 *
 * A saved settlement's page (`SettlementDetail.jsx`) hands its bookmark the opener of Session mode in two places: the read face's
 * Actions (`openSessionMode`) and edit mode's box (`editVerbs.sessionModeEnabled`). With the switch of `config/sessionView.js` as
 * it ships (off) it hands neither, so no line "Session mode" (nor its "?") is drawn and `session/SessionMode.jsx` never mounts;
 * with the switch on (the control) it hands both exactly as before. Mounted on the pattern of lookPanelsPageHead.test.jsx.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { setSessionViewShown, SHIPPED } from '../helpers/sessionViewSwitch.js';

vi.mock('../../src/config/sessionView.js', async () => (await import('../helpers/sessionViewSwitch.js')).SWITCH_MODULE);
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
const { heroProps } = vi.hoisted(() => ({ heroProps: { current: null } }));
vi.mock('../../src/components/settlementDetail/SettlementDossierHero.jsx', () => ({
  default: (props) => { heroProps.current = props; return null; },
}));

const storeState = {
  hydrateAiFromSave: vi.fn(), hydrateFromSave: vi.fn(), revertCurrentToRaw: vi.fn(() => Promise.resolve()), clearAiSettlement: vi.fn(),
  aiSettlement: null, aiDailyLife: null, phase: 'draft', editMode: false, toggleEditMode: vi.fn(), isSettlementEdited: () => false,
  countSettlementEdits: () => 0, auth: { tier: 'anon', user: null }, isElevated: () => false, setPurchaseModalOpen: vi.fn(),
  setEditMode: vi.fn(), savedSettlements: [], systemState: {}, eventLog: [], isFounder: () => false,
  requestNarrative: vi.fn(() => Promise.resolve()), markExported: vi.fn(), canonize: vi.fn(), uncanonize: vi.fn(),
  activeSaveId: 'save-1', isSettlementClockBound: () => false,
};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

afterEach(() => { cleanup(); setSessionViewShown(SHIPPED); heroProps.current = null; });

const detail = {
  name: 'Stoneford', settlement: { name: 'Stoneford', npcs: [], factions: [], neighbourNetwork: [] },
  saveData: { id: 'save-1' }, config: {}, institutionToggles: {}, categoryToggles: {},
};
const noop = () => {};
async function handed() {
  const SettlementDetail = (await import('../../src/components/SettlementDetail.jsx')).default;
  render(<SettlementDetail detail={detail} setDetail={noop} saves={[]} _setSaves={noop} linking={false} setLinking={noop}
    editNamesOpen={false} setEditNamesOpen={noop} handleLink={noop} removeNeighbour={noop} applyRename={noop} onLoad={noop} />);
  expect(heroProps.current, 'anti-vacuity: the page handed its bookmark its props').toBeTruthy();
  return heroProps.current;
}

describe('the session view hidden: the bookmark is handed no way into Session mode', () => {
  test('the switch ships off', async () => {
    const { SESSION_VIEW_SHOWN } = await vi.importActual('../../src/config/sessionView.js');
    expect(SESSION_VIEW_SHOWN).toBe(false);
  });

  test('switch off (as shipped): no opener for the read face, none for edit mode\'s box', async () => {
    const p = await handed();
    expect(p.openSessionMode, 'the read face\'s Actions draw no "Session mode"').toBeUndefined();
    expect(p.editVerbs.sessionModeEnabled, 'edit mode\'s box draws no "Session mode"').toBe(false);
  });

  test('switch on (the control): both openers handed exactly as before', async () => {
    setSessionViewShown(true);
    const p = await handed();
    expect(typeof p.openSessionMode).toBe('function');
    expect(p.editVerbs.sessionModeEnabled).toBe(true);
    expect(typeof p.editVerbs.onOpenSession).toBe('function');
  });
});
