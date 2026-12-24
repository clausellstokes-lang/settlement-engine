/**
 * @vitest-environment jsdom
 *
 * tests/components/chronicleKeeper.test.jsx: WHAT THE SITE'S FRAME DOES FOR THE CHRONICLE (CHRONICLE 2; the order's "an open entry is finished at the next
 * opening").
 *
 * HELD: nothing is asked for where nothing waits; what an earlier visit left is taken up once the account is known, and again when the connection comes
 * back; what waits under one account is not taken up in another's session; with a settlement open the writer is here before the first press. The last case
 * holds two sentences of a snapshot's name.
 */
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ state: /** @type {any} */ ({}), resumed: /** @type {any[]} */ ([]), writer: 0 }));
vi.mock('../../src/store/index.js', () => ({ useStore: Object.assign((/** @type {any} */ pick) => pick(h.state), { getState: () => h.state }) }));
vi.mock('../../src/store/lineAfter.js', () => ({ resumeLines: () => { h.resumed.push(h.state.auth?.user?.id ?? null); } }));
vi.mock('../../src/store/pressKept.js', () => ({ writer: () => { h.writer += 1; return Promise.resolve({}); } }));

import ChronicleKeeper from '../../src/components/changeLog/ChronicleKeeper.jsx';
import { sentenceText } from '../../src/components/changeLog/changeLogWords.js';
import { changeWaiting, forgetHeld } from '../../src/lib/changesWaiting.js';

const as = (/** @type {string | null} */ id, more = {}) => ({ auth: { loading: false, user: id ? { id } : null }, settlement: null, activeSaveId: null, ...more });
beforeEach(() => { localStorage.clear(); forgetHeld(); h.resumed = []; h.writer = 0; h.state = as('maker'); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('the keeper', () => {
  it('asks for nothing where nothing waits, and draws nothing', () => {
    const { container } = render(<ChronicleKeeper />);
    act(() => { window.dispatchEvent(new Event('online')); });
    expect(h.resumed).toEqual([]);
    expect(h.writer).toBe(0);
    expect(container.innerHTML).toBe('');
  });
  it.each(/** @type {const} */ (['pressed', 'sending', 'reading', 'gathering']))('takes up what waits in "%s" once the account is known, and again when the connection comes back', (box) => {
    changeWaiting(box, 'maker', () => [{ id: 'one', saveId: 'save-1' }]);
    h.state = { ...as(null), auth: { loading: true, user: null } };
    const { rerender } = render(<ChronicleKeeper />);
    expect(h.resumed).toEqual([]);
    h.state = as('maker');
    rerender(<ChronicleKeeper />);
    expect(h.resumed).toEqual(['maker']);
    act(() => { window.dispatchEvent(new Event('online')); });
    expect(h.resumed).toEqual(['maker', 'maker']);
  });
  it('leaves alone what waits for another account', () => {
    changeWaiting('sending', 'maker', () => [{ id: 'one', saveId: 'save-1' }]);
    h.state = as('someone else');
    render(<ChronicleKeeper />);
    act(() => { window.dispatchEvent(new Event('online')); });
    expect(h.resumed).toEqual([]);
  });
  it('has the writer here before the first press once a settlement stands open', () => {
    vi.useFakeTimers();
    h.state = as('maker', { settlement: { name: 'Cnocby' } });
    render(<ChronicleKeeper />);
    expect(h.writer).toBe(0);
    act(() => { vi.advanceTimersByTime(1500); });
    expect(h.writer).toBe(1);
  });
});

describe("a snapshot's name", () => {
  const named = (/** @type {string} */ name) => sentenceText(/** @type {any} */ ({ acts: [{ act: 'rename', of: 'snapshot', taken: '2026-12-20T14:00:00Z', name }] }));
  it('given and taken off are told as what they are', () => {
    expect(named('Two gates')).toMatch(/^Named the snapshot of .+ “Two gates”\.$/);
    expect(named('')).toMatch(/^Took the name off the snapshot of .+\.$/);
  });
});
