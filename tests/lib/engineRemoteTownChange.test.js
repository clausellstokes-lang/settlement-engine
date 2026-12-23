/**
 * engineRemoteTownChange.test.js: A CHANGE OF A SAVED SETTLEMENT OVER THE ENGINE SERVICE (EDIT SERVICE, 2026-12-23): the transport
 * (`engineRemote.js :: runRemoteTownChange`), the code each failure is told by (`townChangeRefusal.js`) and the line each code prints.
 *
 * The guarantee: the door's answer comes back as the server gave it, a refusal of the door among them; a server that asks for more is
 * asked again with the workings it made and the version that made them, six times at most; every failure rejects typed; a request
 * nobody answers is ended after its time; and each line is the chair's, letter for letter.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { runRemoteTownChange, TOWN_CHANGE_WAIT_MS } from '../../src/lib/engineRemote.js';
import { isUnanswered, townChangeCode } from '../../src/lib/townChangeRefusal.js';
import { refusalLine } from '../../src/copy/townPages.js';

const CALL = { save: { settlement: { name: 'Ashford' } }, change: { kind: 'add-crisis', type: 'famine' } };
const DONE = { ok: true, settlement: { name: 'Ashford', stress: {} }, delta: [], left: [], engineVersion: 'v1' };

/** A server that answers from a list, the last again and again. @param {Array<[number, any]>} replies */
function serverOf(replies) {
  /** @type {any[]} */
  const bodies = [];
  const fetchImpl = async (/** @type {string} */ _url, /** @type {any} */ init) => {
    bodies.push(JSON.parse(init.body));
    const [status, body] = replies[Math.min(bodies.length, replies.length) - 1];
    return { ok: status >= 200 && status < 300, status, json: async () => body };
  };
  return { bodies, opts: { fetchImpl, url: 'https://engine.example/x', getAccessToken: async () => 'mine' } };
}
/** The code a failure is told by. @param {Array<[number, any]>} replies */
const codeOf = (replies) => runRemoteTownChange(CALL, serverOf(replies).opts).then(() => 'answered', townChangeCode);

afterEach(() => { vi.useRealTimers(); });

describe('the change over the wire', () => {
  it('one answer: the door\'s own, with nothing of the envelope', async () => {
    const { bodies, opts } = serverOf([[200, DONE]]);
    expect(await runRemoteTownChange(CALL, opts)).toEqual({ ok: true, settlement: DONE.settlement, delta: [], left: [] });
    expect(bodies).toEqual([{ op: 'townChange', ...CALL }]);
  });

  it('a refusal of the door is an answer, with its detail', async () => {
    expect(await runRemoteTownChange(CALL, serverOf([[200, { ok: false, code: 'crisis_held', engineVersion: 'v1' }]]).opts)).toEqual({ ok: false, code: 'crisis_held' });
    expect(await runRemoteTownChange(CALL, serverOf([[200, { ok: false, code: 'larger_form_held', detail: ['Cathedral'], engineVersion: 'v1' }]]).opts))
      .toEqual({ ok: false, code: 'larger_form_held', detail: ['Cathedral'] });
  });

  it('a server that asks for more is sent the same body with what it made, and the version that made it', async () => {
    const { bodies, opts } = serverOf([[200, { more: [{ a: 1 }], engineVersion: 'v1' }], [200, { more: [{ a: 1 }, { a: 2 }], engineVersion: 'v1' }], [200, DONE]]);
    expect((await runRemoteTownChange(CALL, opts)).ok).toBe(true);
    expect(bodies).toEqual([{ op: 'townChange', ...CALL }, { op: 'townChange', ...CALL, workings: [{ a: 1 }], engineVersion: 'v1' },
      { op: 'townChange', ...CALL, workings: [{ a: 1 }, { a: 2 }], engineVersion: 'v1' }]);
  });

  it('twenty-five requests at most, and a reply that is no answer is none', async () => {
    const { bodies, opts } = serverOf([[200, { more: [], engineVersion: 'v1' }]]);
    await expect(runRemoteTownChange(CALL, opts)).rejects.toMatchObject({ code: 'engine_reply_invalid' });
    expect(bodies).toHaveLength(25);
    for (const reply of [{ engineVersion: 'v1' }, { ...DONE, settlement: null }, { ...DONE, delta: null }, { ...DONE, left: undefined }]) {
      await expect(runRemoteTownChange(CALL, serverOf([[200, reply]]).opts)).rejects.toMatchObject({ code: 'engine_reply_invalid' });
    }
  });

  it('a request nobody answers is ended after thirty seconds and counts as not reached, each with a time of its own', async () => {
    vi.useFakeTimers();
    expect(TOWN_CHANGE_WAIT_MS).toBe(30_000);
    let signal = /** @type {any} */ (null);
    let asked = 0;
    const fetchImpl = async (/** @type {string} */ _url, /** @type {any} */ init) => {
      asked += 1;
      signal = init.signal;
      if (asked === 1) return new Promise((done) => { setTimeout(() => done(/** @type {any} */ ({ ok: true, status: 200, json: async () => ({ more: [{}], engineVersion: 'v1' }) })), 29_000); });
      return new Promise(() => {});
    };
    let told = '';
    runRemoteTownChange(CALL, { fetchImpl: /** @type {any} */ (fetchImpl), url: 'https://engine.example/x', getAccessToken: async () => null }).catch((error) => { told = townChangeCode(error); });
    await vi.advanceTimersByTimeAsync(58_500);
    expect([asked, told, signal.aborted]).toEqual([2, '', false]);
    await vi.advanceTimersByTimeAsync(1_000);
    expect([asked, told, signal.aborted]).toEqual([2, 'server_unreached', true]);
  });
});

describe('what a press is told when no door answered it', () => {
  it('each failure has its code, and none is a code of the door', async () => {
    const told = {
      busy: await codeOf([[429, { error: 'rate_limited' }]]), down: await codeOf([[503, null]]),
      later: await codeOf([[200, { more: [{}], engineVersion: 'v1' }], [409, { error: 'engine_version_retired', engineVersion: 'v2' }]]),
      out: await codeOf([[401, { error: 'sign_in_required' }]]), moved: await codeOf([[401, { error: 'session_superseded' }]]),
      inactive: await codeOf([[403, { error: 'Account is not active' }]]), large: await codeOf([[413, { error: 'payload_too_large' }]]),
      odd: await codeOf([[422, { error: 'generation_failed' }]]), unread: await codeOf([[200, null]]),
      lost: await runRemoteTownChange(CALL, { url: 'https://engine.example/x', getAccessToken: async () => null, fetchImpl: async () => { throw new TypeError('Failed to fetch'); } }).then(() => '', townChangeCode),
    };
    expect(told).toEqual({ busy: 'server_busy', down: 'server_unreached', later: 'server_version', out: 'signed_out', moved: 'session_superseded',
      inactive: 'account_inactive', large: 'settlement_too_large', odd: 'server_unanswered', unread: 'server_unanswered', lost: 'server_unreached' });
    expect(Object.values(told).every(isUnanswered)).toBe(true);
    expect(isUnanswered('door_unavailable')).toBe(true);
    for (const code of ['crisis_held', 'institution_held', 'kind_failed', 'canon_locked', 'no_edit', undefined]) expect(isUnanswered(code)).toBe(false);
  });

  it('each code prints its line', () => {
    const line = (/** @type {string} */ code, /** @type {unknown} */ detail) => refusalLine(code, 'Ashford', detail);
    expect(line('server_busy')).toBe('Too many changes were made from here. Wait a while, then press it again.');
    expect(line('server_unreached')).toBe('This was not changed. Check your connection, then try again.');
    expect(line('server_version', true)).toBe('SettlementForge was updated. Press \u201cSave\u201d to keep what you have, then reload the page.');
    expect(line('server_version', false)).toBe('SettlementForge was updated. Reload the page.');
    expect(line('signed_out')).toBe('You are signed out. Sign in, then try again.');
    expect(line('session_superseded')).toBe(line('signed_out'));
    expect(line('account_inactive')).toBe('Account not active. The settlement is unchanged. If this is wrong, write to Support.');
    expect(line('settlement_too_large')).toBe('This settlement is too large to change here. Trying again meets the same limit.');
    expect(line('server_unanswered')).toBe('This was not changed. Try again.');
  });
});
