/** @vitest-environment jsdom */
/**
 * editKitOneEye.test.jsx (security, by guarantee): G-P11's first half in the kit (EDIT KIT 2; the chair's relay of 19:47 UTC on
 * 2026-12-18). A press on one eye changes that eye alone: the eye's door asks the server's `set_dossier_eye` to move that one eye
 * on the row as it stands, and takes the row's hides from its answer, never from the page's memory. And Edit mode's door stays
 * shut on a town the plan has locked.
 */
import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useEditKitState, overridesAfterEye, closedCardAddresses, editKitOwnerOf } from '../../src/components/editKit/editKitState.js';

const FLOOD = 'card:event:event.the-long-flood';
const QUARREL = 'card:event:event.the-toll-quarrel';

/** A row on the server: the eye's function moves one eye on the row as it stands; the old whole-row write replaces the row. */
function serverRow() {
  const row = { overrides: null };
  return {
    row,
    setEye: vi.fn(async (_id, address, closed) => {
      if (closedCardAddresses(row.overrides).has(address) !== closed) row.overrides = overridesAfterEye(row.overrides, address);
      return row.overrides;
    }),
    write: vi.fn(async (_id, { memberOverrides }) => { row.overrides = memberOverrides; return {}; }),
  };
}

describe('G-P11: one press moves one eye', () => {
  it('two pages from one old state each press a different eye: both end as pressed', async () => {
    const server = serverRow();
    const a = renderHook(() => useEditKitState({ owner: true, saveId: 's1', overrides: null, edits: [], setEye: server.setEye, write: server.write }));
    const b = renderHook(() => useEditKitState({ owner: true, saveId: 's1', overrides: null, edits: [], setEye: server.setEye, write: server.write }));
    await act(async () => { await a.result.current.toggleHide(FLOOD); });
    await act(async () => { await b.result.current.toggleHide(QUARREL); });
    expect([...closedCardAddresses(server.row.overrides)].sort()).toEqual([FLOOD, QUARREL].sort());
    expect(server.write).not.toHaveBeenCalled();
  });
  it('the eye asks for the state it wants, never a toggle, and lays the row\'s answer into the store', async () => {
    const server = serverRow();
    server.row.overrides = overridesAfterEye(null, QUARREL); // another page closed this eye since this page read the row
    const updateSavedSettlement = vi.fn();
    const { result } = renderHook(() => useEditKitState({ owner: true, saveId: 's1', overrides: null, edits: [], setEye: server.setEye, updateSavedSettlement }));
    await act(async () => { await result.current.toggleHide(FLOOD); });
    expect(server.setEye).toHaveBeenCalledWith('s1', FLOOD, true);
    const laid = updateSavedSettlement.mock.calls[0][1].gallery_member_overrides;
    expect([...closedCardAddresses(laid)].sort()).toEqual([FLOOD, QUARREL].sort());
    expect(result.current.isHidden(QUARREL)).toBe(true);
    // pressed again, it asks for the open state, not a toggle
    await act(async () => { await result.current.toggleHide(FLOOD); });
    expect(server.setEye).toHaveBeenLastCalledWith('s1', FLOOD, false);
  });
});

describe('a town the plan has locked', () => {
  it('Edit mode\'s door is shut: the maker of a locked town is no owner to the kit', () => {
    const base = { saveId: 's1', authId: 'u1', libraryOwnerId: 'u1' };
    expect(editKitOwnerOf({ ...base, entry: { id: 's1', access_state: 'active' } })).toBe(true);
    expect(editKitOwnerOf({ ...base, entry: { id: 's1' } })).toBe(true);
    expect(editKitOwnerOf({ ...base, entry: { id: 's1', access_state: 'inactive_plan' } })).toBe(false);
    expect(editKitOwnerOf({ ...base, entry: { id: 's1', accessState: 'pending_delete' } })).toBe(false);
    expect(editKitOwnerOf({ ...base, libraryOwnerId: 'u2', entry: { id: 's1' } })).toBe(false);
    expect(editKitOwnerOf({ ...base, entry: null })).toBe(false);
  });
});
