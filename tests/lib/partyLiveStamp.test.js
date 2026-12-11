/**
 * tests/lib/partyLiveStamp.test.js — LIVE (2026-12-05): the players' page's stamp poll
 * (src/lib/partyLiveStamp.js :: createPartyLivePoller).
 *
 * Guarantees: the first answer is the baseline; a different answer calls `onChanged` with NO
 * argument (the stamp never travels into the page); the same answer does nothing; a visible page
 * asks every PARTY_LIVE_POLL_MS; a hidden page asks nothing and keeps no timer, and asks at once
 * when it becomes visible or the network comes back; a failed ask doubles the wait up to
 * PARTY_LIVE_MAX_BACKOFF_MS and a good answer restores the cadence; a server without the stamp read stops the
 * poll quietly; stop ends every ask.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createPartyLivePoller, PARTY_LIVE_POLL_MS, PARTY_LIVE_MAX_BACKOFF_MS } from '../../src/lib/partyLiveStamp.js';

function fakeTarget(extra = {}) {
  const listeners = new Map();
  return {
    ...extra,
    addEventListener: (type, fn) => { listeners.set(type, [...(listeners.get(type) || []), fn]); },
    removeEventListener: (type, fn) => { listeners.set(type, (listeners.get(type) || []).filter((f) => f !== fn)); },
    fire: (type) => { for (const fn of listeners.get(type) || []) fn(); },
    count: (type) => (listeners.get(type) || []).length,
  };
}

let doc;
let win;
let answers;
let fetchVersion;
let onChanged;
const flush = () => vi.advanceTimersByTimeAsync(0);

function poller() {
  return createPartyLivePoller({ slug: 'u'.repeat(42), fetchVersion, onChanged, env: { document: doc, window: win } });
}

beforeEach(() => {
  vi.useFakeTimers();
  doc = fakeTarget({ visibilityState: 'visible' });
  win = fakeTarget();
  answers = [];
  fetchVersion = vi.fn(async () => {
    const next = answers.length > 1 ? answers.shift() : answers[0];
    if (next instanceof Error) throw next;
    return next;
  });
  onChanged = vi.fn();
});
afterEach(() => { vi.useRealTimers(); });

describe('the stamp poll', () => {
  it('asks at once on start; the first answer is the baseline and changes nothing', async () => {
    answers = ['v1'];
    const p = poller();
    p.start();
    await flush();
    expect(fetchVersion).toHaveBeenCalledTimes(1);
    expect(fetchVersion).toHaveBeenCalledWith('u'.repeat(42));
    expect(onChanged).not.toHaveBeenCalled();
    p.stop();
  });

  it('a different stamp calls onChanged with no argument; the same stamp does nothing', async () => {
    answers = ['v1', 'v1', 'v2', 'v2'];
    const p = poller();
    p.start();
    await flush();
    await vi.advanceTimersByTimeAsync(PARTY_LIVE_POLL_MS);
    expect(onChanged).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(PARTY_LIVE_POLL_MS);
    expect(onChanged).toHaveBeenCalledTimes(1);
    expect(onChanged.mock.calls[0]).toEqual([]);
    await vi.advanceTimersByTimeAsync(PARTY_LIVE_POLL_MS);
    expect(onChanged).toHaveBeenCalledTimes(1);
    p.stop();
  });

  it('a stamp that turns null (switched off, link gone) asks the page to re-read once', async () => {
    answers = ['v1', null, null];
    const p = poller();
    p.start();
    await flush();
    await vi.advanceTimersByTimeAsync(PARTY_LIVE_POLL_MS);
    await vi.advanceTimersByTimeAsync(PARTY_LIVE_POLL_MS);
    expect(onChanged).toHaveBeenCalledTimes(1);
    p.stop();
  });

  it('a visible page asks every PARTY_LIVE_POLL_MS (5 s)', async () => {
    expect(PARTY_LIVE_POLL_MS).toBe(5000);
    answers = ['v1'];
    const p = poller();
    p.start();
    await flush();
    await vi.advanceTimersByTimeAsync(PARTY_LIVE_POLL_MS * 3);
    expect(fetchVersion).toHaveBeenCalledTimes(4);
    p.stop();
  });

  it('a hidden page asks nothing and keeps no timer; becoming visible asks at once', async () => {
    answers = ['v1', 'v2'];
    doc.visibilityState = 'hidden';
    const p = poller();
    p.start();
    await vi.advanceTimersByTimeAsync(PARTY_LIVE_MAX_BACKOFF_MS * 2);
    expect(fetchVersion).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
    doc.visibilityState = 'visible';
    doc.fire('visibilitychange');
    await flush();
    expect(fetchVersion).toHaveBeenCalledTimes(1);
    doc.visibilityState = 'hidden';
    await vi.advanceTimersByTimeAsync(PARTY_LIVE_POLL_MS);
    expect(fetchVersion).toHaveBeenCalledTimes(1); // the timer already set finds the page hidden: no ask
    await vi.advanceTimersByTimeAsync(PARTY_LIVE_POLL_MS * 4);
    expect(fetchVersion).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
    p.stop();
  });

  it('a failed ask doubles the wait up to 60 s; a good answer restores 5 s', async () => {
    expect(PARTY_LIVE_MAX_BACKOFF_MS).toBe(60000);
    const down = new Error('offline');
    answers = [down, down, down, down, down, 'v1', 'v1'];
    const p = poller();
    p.start();
    await flush();
    const waits = [10000, 20000, 40000, 60000, 60000];
    for (const [i, ms] of waits.entries()) {
      await vi.advanceTimersByTimeAsync(ms - 1);
      expect(fetchVersion, `before wait ${i}`).toHaveBeenCalledTimes(i + 1);
      await vi.advanceTimersByTimeAsync(1);
      expect(fetchVersion, `after wait ${i}`).toHaveBeenCalledTimes(i + 2);
    }
    // the sixth ask answered 'v1': back to 5 s
    await vi.advanceTimersByTimeAsync(PARTY_LIVE_POLL_MS);
    expect(fetchVersion).toHaveBeenCalledTimes(waits.length + 2);
    expect(onChanged).not.toHaveBeenCalled();
    p.stop();
  });

  it('coming back online asks at once', async () => {
    answers = ['v1', 'v2'];
    const p = poller();
    p.start();
    await flush();
    win.fire('online');
    await flush();
    expect(fetchVersion).toHaveBeenCalledTimes(2);
    expect(onChanged).toHaveBeenCalledTimes(1);
    p.stop();
  });

  it('a server without the stamp read stops the poll quietly', async () => {
    answers = ['v1', Object.assign(new Error('no such function'), { permanent: true }), 'v2'];
    const p = poller();
    p.start();
    await flush();
    await vi.advanceTimersByTimeAsync(PARTY_LIVE_POLL_MS);
    expect(fetchVersion).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(0);
    expect(doc.count('visibilitychange')).toBe(0);
    await vi.advanceTimersByTimeAsync(PARTY_LIVE_MAX_BACKOFF_MS * 2);
    win.fire('online');
    await flush();
    expect(fetchVersion).toHaveBeenCalledTimes(2);
    expect(onChanged).not.toHaveBeenCalled();
  });

  it('stop ends every ask and removes its listeners', async () => {
    answers = ['v1', 'v2'];
    const p = poller();
    p.start();
    await flush();
    p.stop();
    expect(doc.count('visibilitychange')).toBe(0);
    expect(win.count('online')).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
    await vi.advanceTimersByTimeAsync(PARTY_LIVE_MAX_BACKOFF_MS);
    expect(fetchVersion).toHaveBeenCalledTimes(1);
    expect(onChanged).not.toHaveBeenCalled();
  });
});
