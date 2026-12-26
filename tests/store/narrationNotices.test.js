/**
 * MEND 2 (R), sheet 10: what the page says when a narration does not start, is refused, or stands unsaved. Through the real transport
 * and slice; the wire, the sign-in and the save's own write alone are stubbed.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

const H = vi.hoisted(() => ({ token: 'test-token', save: true, kinds: /** @type {any[]} */ ([]) }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { auth: { getSession: vi.fn(async () => ({ data: { session: H.token ? { access_token: H.token } : null } })) } },
}));
vi.mock('../../src/store/campaignSliceShared.js', async (real) => ({ ...(await real()), persistSaveUpdate: vi.fn(async () => H.save) }));
vi.mock('../../src/lib/researchCapture.js', () => ({ captureFingerprint: vi.fn() }));
vi.mock('../../src/lib/analytics.js', async (real) => {
  const all = await real();
  return { ...all, track: (event, props) => { if (event === all.EVENTS.AI_GENERATION_FAILED) H.kinds.push(props.error_kind); } };
});

import { createAiSlice } from '../../src/store/aiSlice.js';

const TOWN = { id: 's1', name: 'Testburg' };
const NOT_NARRATED = 'The settlement was not enhanced. Try again.';
function storeOf(over = {}) {
  return create(immer((...a) => ({
    settlement: TOWN, activeSaveId: 'a', creditBalance: 9, auth: {}, isElevated: () => true, getCampaignForSettlement: () => null,
    savedSettlements: [{ id: 'a', settlement: TOWN, aiData: {} }], updateSavedSettlement: () => {}, setCreditBalance: () => {}, ...createAiSlice(...a), _appendChronicleEntry: async () => {}, ...over,
  })));
}
const answer = (status, body) => { global.fetch = vi.fn(async () => ({ ok: false, status, text: async () => body })); };
const stream = (...lines) => {
  global.fetch = vi.fn(async () => {
    const left = lines.map((l) => new TextEncoder().encode(`${JSON.stringify(l)}\n`));
    return { ok: true, body: { getReader: () => ({ read: async () => (left.length ? { done: false, value: left.shift() } : { done: true }) }) } };
  });
};
const told = async (store = storeOf(), id = 'a') => { await store.getState().requestNarrative(id); return store.getState().aiError; };

beforeEach(() => { Object.assign(H, { token: 'test-token', save: true, kinds: [] }); });
afterEach(() => { delete global.fetch; });

describe('a narration that does not start (row 1183)', () => {
  it.each([
    ['a bare status', 502, '<html>Bad Gateway</html>', 'server'],
    ['a code of the service', 401, '{"error":"session_superseded"}', null],
    ['a program\'s words', 400, '{"error":"Invalid JSON in request body"}', null],
  ])('%s is not printed', async (_n, status, body, kind) => {
    answer(status, body);
    expect(await told()).toBe(NOT_NARRATED);
    if (kind) expect(H.kinds).toEqual([kind]); // what is counted is still what happened
  });

  it('nor the browser\'s own words when the connection drops, whole sentence or not', async () => {
    for (const words of ['Failed to fetch', 'NetworkError when attempting to fetch resource.']) {
      global.fetch = vi.fn(async () => { throw new TypeError(words); });
      expect(await told()).toBe(NOT_NARRATED);
    }
  });

  it('nor a program\'s words in the stream\'s own failure line', async () => {
    stream({ error: 'AI API error: 500 {"type":"overloaded_error"}', refunded: true });
    expect(await told()).toBe(NOT_NARRATED);
  });

  it('a whole sentence the service wrote for a reader is', async () => {
    const limit = 'You have reached today\u2019s limit for enhancements. No credits were charged. Try again tomorrow.';
    answer(400, JSON.stringify({ error: limit }));
    expect(await told()).toBe(limit);
  });
});

// RE-AIMED 2026-12-26 (the owner's order: a paid run goes on without its reader): once the server has begun, a line that ends is no failure. Nothing is
// said of one, and the desk asks the server how the run stands (store/enhanceDesk.js :: takeUpRun).
it('text that comes back broken once the server has begun (row 1193): no failure is said, the run is looked after', async () => {
  stream({ status: 'started', totalFields: 3 });
  const store = storeOf();
  expect(await store.getState().requestNarrative('a')).toEqual({ away: true });
  expect(store.getState().aiError ?? '').toBe('');
  expect(store.getState().aiSettlement ?? null).toBeNull();
  expect(H.kinds).toEqual([]);
});

it('written, but the account has not got it yet (row 1188); and a run given back whole lays nothing and says so', async () => {
  const kept = 'The enhancement is written, but it is not in your account yet. This browser keeps it and tries again.';
  H.save = false;
  const done = { done: true, result: { ...TOWN, thesis: 'T' }, creditsRemaining: 4 };
  stream({ field: 'thesis', value: 'T' }, done);
  expect(await told()).toBe(kept);
  stream({ field: 'thesis', value: 'T' }, { ...done, refunded: true, mostMissing: true });
  const store = storeOf();
  expect(await told(store)).toBe('The enhancement was not finished. Your credits are back.');
  expect(store.getState().aiSettlement ?? null).toBeNull();
});

it('a settlement that is not saved (row 1190)', async () => {
  expect(await told(storeOf(), null)).toBe('Save this settlement to enhance it.');
});

it('removed here, but not from the account yet (row 1198)', async () => {
  H.save = false;
  const store = storeOf();
  store.setState((s) => { s.aiSettlement = { ...TOWN, thesis: 'T' }; s.savedSettlements[0].aiData = { aiSettlement: { thesis: 'T' } }; });
  await store.getState().revertCurrentToRaw('a');
  expect(store.getState().aiSettlement).toBeNull();
  expect(store.getState().aiError).toBe('The enhancement is removed here, but not from your account yet. This browser tries again.');
});

it('nobody is signed in (row 1189): the page asks for the one act, and nothing is sent', async () => {
  H.token = '';
  answer(500, '');
  expect(await told()).toBe('Sign in to enhance this settlement.');
  expect(global.fetch).not.toHaveBeenCalled();
});

it('the credits do not reach (row 1191): one sentence, the page\'s own and the service\'s', async () => {
  const short = storeOf({ isElevated: () => false, creditBalance: 1 });
  await short.getState().requestNarrative('a', { quotedCredits: 5 }); // RE-AIMED 2026-12-26: the price is the server's, handed in by the order
  expect(short.getState().aiError).toMatch(/^You need \d+ credits for this\. You have 1\.$/);
  answer(400, JSON.stringify({ error: 'You need 5 credits for this. You have 0.' }));
  expect(await told()).toBe('You need 5 credits for this. You have 0.');
  expect(H.kinds).toEqual(['credits', 'credits']);
});

it('a narration that cannot begin (row 1199): each of the service\'s three sentences reaches the reader whole', async () => {
  const service = readFileSync('supabase/functions/generate-narrative/index.ts', 'utf8');
  for (const [line, thrown, times] of [
    ['The enhancement is unavailable for now. No credits were charged. Try again later.', 'UNAVAILABLE', 4],
    ['You have reached today\u2019s limit for enhancements. No credits were charged. Try again tomorrow.', null, 1],
    ['Your credits could not be used, and none were charged. Try again.', null, 2],
  ]) {
    if (thrown) expect(service).toContain(`const ${thrown} = '${line}';`);
    expect(service.split(`new Error(${thrown ?? `'${line}'`})`).length - 1).toBe(times);
    answer(400, JSON.stringify({ error: line }));
    expect(await told()).toBe(line);
  }
});
