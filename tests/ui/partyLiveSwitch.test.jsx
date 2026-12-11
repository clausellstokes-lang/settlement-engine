/** @vitest-environment jsdom */
/**
 * tests/ui/partyLiveSwitch.test.jsx — LIVE (2026-12-05): the game master's "Update open pages live"
 * switch on the party link's bar (src/components/gallery/UnlistedShareBar.jsx,
 * src/hooks/usePartyLiveSwitch.js, src/lib/gallery.js :: setPartyLiveUpdates).
 *
 * Guarantees: the switch is off unless the stored value says on; it renders only where its caller
 * wires it; a change is written to the owner's own row as the one column and shown only once stored;
 * a refused write (an older database included) leaves the switch as it was and says so; the stored
 * value is read only while the town has a link.
 */
import React from 'react';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent, renderHook, waitFor, act } from '@testing-library/react';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
const db = vi.hoisted(() => ({ calls: [], answer: { data: [{ party_live: true }], error: null }, read: { data: { party_live: false }, error: null } }));
vi.mock('../../src/lib/supabase.js', () => {
  const builder = (table) => {
    const call = { table, ops: [] };
    db.calls.push(call);
    const b = {};
    for (const m of ['select', 'update', 'eq', 'maybeSingle']) b[m] = vi.fn((...args) => { call.ops.push([m, ...args]); return b; });
    b.then = (resolve) => resolve(call.ops.some(([m]) => m === 'update') ? db.answer : db.read);
    return b;
  };
  return { supabase: { from: vi.fn((t) => builder(t)), rpc: vi.fn() }, isConfigured: true };
});

import UnlistedShareBar from '../../src/components/gallery/UnlistedShareBar.jsx';
import usePartyLiveSwitch, { PARTY_LIVE_WRITE_FAILED } from '../../src/hooks/usePartyLiveSwitch.js';
import { setPartyLiveUpdates, fetchPartyLiveUpdates } from '../../src/lib/gallery.js';

afterEach(() => {
  cleanup();
  db.calls.length = 0;
  db.answer = { data: [{ party_live: true }], error: null };
  db.read = { data: { party_live: false }, error: null };
});

const bar = (props = {}) => render(<UnlistedShareBar onCopy={vi.fn()} onRotate={vi.fn()} onStop={vi.fn()} {...props} />);

describe('the switch on the party link bar', () => {
  test('a caller that does not wire it renders no switch', () => {
    bar();
    expect(screen.queryByRole('checkbox')).toBeNull();
  });

  test('wired and off by default: its words, unchecked', () => {
    const onLive = vi.fn();
    bar({ onLive });
    const box = screen.getByRole('checkbox', { name: /Update open pages live/ });
    expect(box.checked).toBe(false);
    expect(screen.getByText(/Players with the link open see your changes within a few seconds\./)).toBeTruthy();
    fireEvent.click(box);
    expect(onLive).toHaveBeenCalledWith(true);
  });

  test('a refused change is said, as an alert', () => {
    bar({ onLive: vi.fn(), liveError: PARTY_LIVE_WRITE_FAILED });
    expect(screen.getByRole('alert').textContent).toBe(PARTY_LIVE_WRITE_FAILED);
  });
});

describe("the switch's state", () => {
  test('off until the stored value is read; read only while the town has a link', async () => {
    const { result, rerender } = renderHook(({ linked }) => usePartyLiveSwitch('set-1', linked), { initialProps: { linked: false } });
    expect(result.current.live).toBe(false);
    expect(db.calls).toHaveLength(0);
    db.read = { data: { party_live: true }, error: null };
    rerender({ linked: true });
    await waitFor(() => expect(result.current.live).toBe(true));
    expect(db.calls[0].ops).toEqual([['select', 'party_live'], ['eq', 'id', 'set-1'], ['maybeSingle']]);
  });

  test('a change writes the one column on the owner row and shows the stored value', async () => {
    const { result } = renderHook(() => usePartyLiveSwitch('set-1', false));
    await act(async () => { await result.current.toggle(true); });
    expect(result.current.live).toBe(true);
    expect(result.current.error).toBeNull();
    expect(db.calls[0].table).toBe('settlements');
    expect(db.calls[0].ops).toEqual([['update', { party_live: true }], ['eq', 'id', 'set-1'], ['select', 'party_live']]);
  });

  test('a refused write (an older database without the switch) leaves it as it was and says so', async () => {
    db.answer = { data: null, error: { message: 'column "party_live" does not exist' } };
    const { result } = renderHook(() => usePartyLiveSwitch('set-1', false));
    await act(async () => { await result.current.toggle(true); });
    expect(result.current.live).toBe(false);
    expect(result.current.error).toBe(PARTY_LIVE_WRITE_FAILED);
    expect(result.current.busy).toBe(false);
  });

  test('a write that reaches no row is refused too', async () => {
    db.answer = { data: [], error: null };
    await expect(setPartyLiveUpdates('not-mine', true)).rejects.toThrow();
  });

  test('a failed read reads as off', async () => {
    db.read = { data: null, error: { message: 'column "party_live" does not exist' } };
    expect(await fetchPartyLiveUpdates('set-1')).toBe(false);
  });
});
