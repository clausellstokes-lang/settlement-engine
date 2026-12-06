/**
 * customContentDrawEntries.test.js — PATH E'S STORE ENTRIES UNDER THE CUSTOM CONTENT
 * DOOR (src/lib/customContentDraw.js; the owner's order of 2026-12-06).
 *
 * Guarantees, at the store's own deity entry points (`settlementDeityHelpers.js ::
 * setPrimaryDeityImpl`, `imposeCultImpl`), whoever calls them:
 *   CLOSED — a library deity is neither set as patron nor imposed as a cult (nothing is
 *            dispatched), and a restore from the world's record is refused too; clearing
 *            the patron and removing a cult still dispatch.
 *   OPENED — with the door opened by the shared helper, the assign dispatches as today.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const doors = vi.hoisted(() => ({ open: false }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const opened = (await import('../helpers/openDoors.js')).openDoors(actual);
  return {
    ...actual,
    doorClosed: (name) => (doors.open ? opened.doorClosed(name) : actual.doorClosed(name)),
  };
});

import { imposeCultImpl, setPrimaryDeityImpl } from '../../src/store/settlementDeityHelpers.js';
import { buildRegistry } from '../../src/lib/customRegistry.js';

const DEITY = { id: 'd1', localUid: 'd1', name: 'Oru of the Ford', alignmentAxis: 'good', rankAxis: 'lesser', domain: 'rivers' };
const CULT = { _deityRef: 'deity:d2:the-reed', name: 'The Reed' };
const PATRON = { _deityRef: 'deity:d3:the-hearth', name: 'The Hearth' };

function makeState() {
  const applyEvent = vi.fn(() => ({ ok: true }));
  const state = {
    settlement: { tier: 'city', config: { primaryDeityRef: PATRON._deityRef, primaryDeitySnapshot: PATRON, cultDeitySnapshots: [CULT] } },
    customContent: { deities: [DEITY] },
    activeCampaignId: null,
    campaigns: [],
    canUseCustomContent: () => true,
    applyEvent,
  };
  return { state, get: () => state, applyEvent };
}

const refOfLibraryDeity = (state) => buildRegistry(state.customContent).listCustom('deities')[0].refId;

beforeEach(() => { doors.open = false; });

describe('path E at the store while the custom content page is closed', () => {
  it('closed: a library deity is not set as patron; nothing is dispatched', () => {
    const { state, get, applyEvent } = makeState();
    expect(setPrimaryDeityImpl(get, refOfLibraryDeity(state))).toBeNull();
    expect(setPrimaryDeityImpl(get, PATRON._deityRef, { fromWorld: true })).toBeNull();
    expect(applyEvent).not.toHaveBeenCalled();
  });

  it('closed: a library deity is not imposed as a cult; nothing is dispatched', () => {
    const { state, get, applyEvent } = makeState();
    expect(imposeCultImpl(get, refOfLibraryDeity(state))).toBeNull();
    expect(applyEvent).not.toHaveBeenCalled();
  });

  it('closed: clearing the patron and removing a cult still dispatch', () => {
    const { get, applyEvent } = makeState();
    setPrimaryDeityImpl(get, null);
    imposeCultImpl(get, null, CULT._deityRef);
    imposeCultImpl(get, null);
    expect(applyEvent.mock.calls.map(([e]) => [e.type, e.payload.snapshot])).toEqual([
      ['SET_PRIMARY_DEITY', null], ['IMPOSE_CULT', null], ['IMPOSE_CULT', null],
    ]);
  });

  it('opened: a library deity is set as patron and imposed as a cult as today', () => {
    doors.open = true;
    const { state, get, applyEvent } = makeState();
    setPrimaryDeityImpl(get, refOfLibraryDeity(state));
    imposeCultImpl(get, refOfLibraryDeity(state));
    expect(applyEvent.mock.calls.map(([e]) => e.type)).toEqual(['SET_PRIMARY_DEITY', 'IMPOSE_CULT']);
    expect(applyEvent.mock.calls[0][0].payload.snapshot.name).toBe('Oru of the Ford');
  });
});
