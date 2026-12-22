/**
 * @vitest-environment jsdom
 *
 * tests/ui/savedSettlementTitleContract.test.jsx: an open saved settlement's tab carries the settlement's name, and the
 * Library's own tab says Library (NEW WORDS 2, row 71). The page is mounted as App mounts it: its effects first, then
 * the per-route head. The store's stand-in is the smoke test's (settlementdetail.smoke.test.jsx).
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { useEffect } from 'react';
import { render, cleanup } from '@testing-library/react';

afterEach(cleanup);

vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { track: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

const storeState = {
  hydrateAiFromSave: vi.fn(),
  hydrateFromSave: vi.fn(),
  revertCurrentToRaw: vi.fn(() => Promise.resolve()),
  clearAiSettlement: vi.fn(),
  aiSettlement: null,
  aiDailyLife: null,
  phase: 'draft',
  editMode: false,
  toggleEditMode: vi.fn(),
  isSettlementEdited: () => false,
  countSettlementEdits: () => 0,
  auth: { tier: 'anon', user: null },
  isElevated: () => false,
  setPurchaseModalOpen: vi.fn(),
  setEditMode: vi.fn(),
  savedSettlements: [],
  systemState: {},
  eventLog: [],
  isFounder: () => false,
  requestNarrative: vi.fn(() => Promise.resolve()),
  markExported: vi.fn(),
};

vi.mock('../../src/store/index.js', () => {
  function useStore(selector) {
    return selector(storeState);
  }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

const detail = {
  name: 'Stoneford',
  settlement: { name: 'Stoneford', npcs: [], factions: [], neighbourNetwork: [] },
  saveData: { id: 'save-1' },
  config: {},
  institutionToggles: {},
  categoryToggles: {},
};

const noop = () => {};

import { applyDocumentHead } from '../../src/lib/seo.js';
import SettlementDetail from '../../src/components/SettlementDetail.jsx';

function AsApp({ of }) {
  useEffect(() => { applyDocumentHead('settlements', { id: 'save-1' }); });
  return (
    <SettlementDetail detail={of} setDetail={noop} saves={[]} _setSaves={noop} linking={false} setLinking={noop}
      editNamesOpen={false} setEditNamesOpen={noop} handleLink={noop} removeNeighbour={noop} applyRename={noop} onLoad={noop} />
  );
}

describe('a saved settlement\'s tab (row 71)', () => {
  test('it carries the settlement\'s name, a new name follows, and the Library has its own back', () => {
    const view = render(<AsApp of={detail} />);
    expect(document.title).toBe('Stoneford · SettlementForge');
    view.rerender(<AsApp of={{ ...detail, name: 'Millbrook', settlement: { ...detail.settlement, name: 'Millbrook' } }} />);
    applyDocumentHead('settlements', { id: 'save-1' });
    expect(document.title).toBe('Millbrook · SettlementForge');
    view.unmount();
    applyDocumentHead('settlements', {});
    expect(document.title).toBe('Library · SettlementForge');
  });
});
