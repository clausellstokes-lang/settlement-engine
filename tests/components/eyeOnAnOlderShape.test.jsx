/** @vitest-environment jsdom */
/**
 * tests/components/eyeOnAnOlderShape.test.jsx: A SETTLEMENT OF AN OLDER SHAPE IS WRITTEN ONCE BEFORE ITS FIRST EYE CLOSES (UNDO 1; the
 * chair's order of 09:55 UTC on 2026-12-22). HELD: the first eye closed writes the settlement as the page holds it, once, and is asked for
 * only when that write has landed; a second eye writes nothing; where the write fails the eye says what a failed press says and nothing is
 * hidden or left to land later; an eye opened, and a settlement of today's shape, write nothing; a settlement saved on another device since is
 * never written over; "Undo" neither sees the write nor loses what it holds.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';

const server = vi.hoisted(() => ({ row: /** @type {any} */ (null), refuse: false, unread: false, asked: /** @type {any[]} */ ([]), withdrawn: 0 }));
const copy = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
vi.mock('../../src/store/campaignSliceShared.js', async (importOriginal) => ({ ...(await importOriginal()),
  persistSaveUpdate: vi.fn(async (/** @type {any} */ id, /** @type {any} */ partial) => { server.asked.push(['write', id, Object.keys(partial)]); if (server.refuse) return false; server.row = { ...server.row, ...copy(partial), stored: 'today' }; return true; }),
  waitingSaveUpdate: () => null, withdrawSaveUpdate: () => { server.withdrawn += 1; return 1; } }));
vi.mock('../../src/lib/saves.js', async (importOriginal) => ({ ...(await importOriginal()),
  saves: { isConfigured: true, read: vi.fn(async () => { if (server.unread) throw new Error('offline'); return copy(server.row); }) } }));

import { useEditKitState } from '../../src/components/editKit/editKitState.js';
import { lastChangeOf, rememberChange, stillHeld } from '../../src/store/lastChange.js';
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';

const OFFICIALS = 'card:faction:officials';
const ELDERS = 'card:faction:elders';
const TOWN = (from = 'folded') => ({ name: 'Ashford', powerStructure: { seat: { v: 1, from, name: 'Town Council' }, factions: [{ faction: 'Officials', id: 'officials' }, { faction: 'Elders', id: 'elders' }] } });
let n = 0; let id = '';
beforeEach(() => { n += 1; id = `s${n}`; Object.assign(server, { row: { id, stored: 'older', settlement: TOWN() }, refuse: false, unread: false, asked: [], withdrawn: 0 }); });
afterEach(cleanup);

/** The server takes an eye only on a settlement stored in today's shape. */
const setEye = async (/** @type {any} */ _id, /** @type {string} */ address, /** @type {boolean} */ closed) => {
  server.asked.push(['eye', address, closed]);
  if (server.row.stored !== 'today') throw new Error('unknown card');
  return writeShareVeil(null, [{ address, hidden: closed }]);
};
function kitOf(record = TOWN(), overrides = /** @type {any} */ (null)) {
  const laid = vi.fn();
  const { result } = renderHook(() => useEditKitState(/** @type {any} */ ({ owner: true, saveId: id, overrides, edits: [], record, updateSavedSettlement: laid, setEye })));
  return { laid, press: (/** @type {string} */ at) => act(async () => { await result.current.toggleHide(at); }), failed: (/** @type {string} */ at) => result.current.failedEye(at), hidden: (/** @type {string} */ at) => result.current.isHidden(at) };
}

describe('the first eye closed on a settlement of an older shape', () => {
  it('one write, then one press, then the eye is closed; a second eye writes nothing', async () => {
    const kit = kitOf();
    await kit.press(OFFICIALS);
    expect(server.asked).toEqual([['write', id, ['settlement']], ['eye', OFFICIALS, true]]);
    expect([kit.hidden(OFFICIALS), kit.failed(OFFICIALS)]).toEqual([true, null]);
    expect(server.row.settlement).toEqual(TOWN());
    server.asked = [];
    await kit.press(ELDERS);
    expect(server.asked).toEqual([['eye', ELDERS, true]]);
  });
  it('where the write fails, or the row cannot be read, the eye says so, nothing is hidden and nothing waits; the next press tries again', async () => {
    const kit = kitOf();
    server.refuse = true;
    await kit.press(OFFICIALS);
    expect(server.asked).toEqual([['write', id, ['settlement']]]);
    expect([kit.hidden(OFFICIALS), kit.failed(OFFICIALS), server.withdrawn, kit.laid.mock.calls]).toEqual([false, 'hide', 1, []]);
    Object.assign(server, { refuse: false, unread: true, asked: [] });
    await kit.press(OFFICIALS);
    expect([server.asked, kit.failed(OFFICIALS)]).toEqual([[], 'hide']);
    server.unread = false;
    await kit.press(OFFICIALS);
    expect([kit.hidden(OFFICIALS), kit.failed(OFFICIALS)]).toEqual([true, null]);
  });
  it('a settlement saved on another device since is not written over: its eye alone is asked', async () => {
    server.row = { ...server.row, stored: 'today', settlement: { ...TOWN(), signs: ['theirs'] } };
    const kit = kitOf();
    await kit.press(OFFICIALS);
    expect(server.asked).toEqual([['eye', OFFICIALS, true]]);
    expect(server.row.settlement.signs).toEqual(['theirs']);
  });
  it('an eye that opens, and a settlement of today\'s shape, write nothing', async () => {
    server.row.stored = 'today';
    await kitOf(TOWN(), writeShareVeil(null, [{ address: OFFICIALS, hidden: true }])).press(OFFICIALS);
    await kitOf(TOWN('born')).press(ELDERS);
    expect(server.asked).toEqual([['eye', OFFICIALS, false], ['eye', ELDERS, true]]);
  });
  it('"Undo" does not see the write, and what it holds stays', async () => {
    let state = /** @type {any} */ ({ savedSettlements: [{ ...server.row }] });
    rememberChange(() => state, (fn) => { state = { ...state }; fn(state); }, id, { road: 'record', before: { name: 'before' }, after: TOWN(), steps: [] });
    const was = lastChangeOf(state);
    await kitOf().press(OFFICIALS);
    expect(server.asked[0][0]).toBe('write');
    expect(lastChangeOf(state)).toBe(was);
    expect(stillHeld(/** @type {any} */ (was), server.row)).toBe(true);
  });
});
