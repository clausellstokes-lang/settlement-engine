/**
 * versionsTab.test.js: THE LIST BEHIND THE PAGE "Versions" (VERSIONS, 2026-12-24): what is asked of the server and how a line reads
 * (lib/settlementVersions.js, settlement/versionsView.js). The page itself: versionsTab.test.jsx.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ configured: true, answer: /** @type {any} */ ({ data: [], error: null }), asked: /** @type {any[]} */ ([]) }));
vi.mock('../../src/lib/supabase.js', () => {
  /** A query that remembers each word asked of it. */
  const query = () => {
    /** @type {any} */ const q = { then: (/** @type {any} */ ok, /** @type {any} */ bad) => Promise.resolve(h.answer).then(ok, bad) };
    for (const word of ['select', 'eq', 'order', 'limit']) q[word] = (/** @type {any[]} */ ...given) => { h.asked.push([word, ...given]); return q; };
    return q;
  };
  return { get isConfigured() { return h.configured; },
    supabase: { from: (/** @type {string} */ table) => { h.asked.push(['from', table]); return query(); }, rpc: async (/** @type {string} */ name, /** @type {any} */ given) => { h.asked.push(['rpc', name, given]); return h.answer; } } };
});

import { listVersions, nameVersion, readVersionCopy, refusalOf, takeSnapshot } from '../../src/lib/settlementVersions.js';
import { formatTs, nameOf, wordsOf } from '../../src/components/settlement/versionsView.js';

beforeEach(() => { Object.assign(h, { configured: true, answer: { data: [], error: null }, asked: [] }); });

describe('the list', () => {
  it('is asked for by the settlement, the newest first, without a copy', async () => {
    h.answer = { data: [{ id: 'b', taken_at: '2024-03-10T12:00:00Z', kind: 'hand', name: '  ' }, { id: 'a', taken_at: '2024-03-09T13:00:00Z', kind: 'daily', name: null }], error: null };
    expect(await listVersions('s1')).toEqual([{ id: 'b', at: '2024-03-10T12:00:00Z', kind: 'hand', name: null }, { id: 'a', at: '2024-03-09T13:00:00Z', kind: 'daily', name: null }]);
    expect(h.asked).toEqual([['from', 'settlement_versions'], ['select', 'id, taken_at, kind, name'], ['eq', 'settlement_id', 's1'], ['order', 'taken_at', { ascending: false }], ['order', 'id', { ascending: false }]]);
  });

  it.each(['42P01', 'PGRST205', '42883', 'PGRST202'])('a server without versions (%s) keeps nothing: the list is empty', async (code) => {
    h.answer = { data: null, error: { code, message: 'not there' } };
    expect(await listVersions('s1')).toEqual([]);
  });

  it('any other fault is a fault', async () => {
    h.answer = { data: null, error: { code: '57014', message: 'timeout' } };
    await expect(listVersions('s1')).rejects.toMatchObject({ code: '57014' });
  });

  it('a library on this device alone asks nothing', async () => {
    h.configured = false;
    expect(await listVersions('s1')).toEqual([]);
    expect(h.asked).toEqual([]);
  });

  it('one copy is read by its version, and one no longer kept is null', async () => {
    h.answer = { data: [{ copy: { data: { name: 'A' } } }], error: null };
    expect(await readVersionCopy('v1')).toEqual({ data: { name: 'A' } });
    h.answer = { data: [], error: null };
    expect(await readVersionCopy('v1')).toBeNull();
  });
});

describe('a snapshot and its name', () => {
  it('the answer is the new line; an answer without one is a fault', async () => {
    h.answer = { data: { id: 'v9', taken_at: '2024-03-10T12:00:00Z', kind: 'hand', name: null }, error: null };
    expect(await takeSnapshot('s1')).toEqual({ id: 'v9', at: '2024-03-10T12:00:00Z', kind: 'hand', name: null });
    expect(h.asked).toEqual([['rpc', 'take_settlement_snapshot', { p_settlement: 's1' }]]);
    h.answer = { data: null, error: null };
    await expect(takeSnapshot('s1')).rejects.toThrow();
  });

  it('the name is the one the server kept', async () => {
    h.answer = { data: 'Before the siege', error: null };
    expect(await nameVersion('v9', ' Before the siege ')).toBe('Before the siege');
    expect(h.asked).toEqual([['rpc', 'name_settlement_version', { p_version: 'v9', p_name: ' Before the siege ' }]]);
    h.answer = { data: null, error: null };
    expect(await nameVersion('v9', '')).toBeNull();
  });

  it('two refusals have a sentence of their own', () => {
    expect([{ message: 'version_full' }, { message: 'version_limit' }, { message: 'version_state' }, new Error('offline'), null].map(refusalOf)).toEqual(['many', 'fast', null, null, null]);
  });
});

describe('a line\'s words', () => {
  const at = '2024-03-10T12:00:00Z';
  it('a daily version is its time alone; a snapshot has its name, or the word for one', () => {
    expect([nameOf({ id: 'a', at, kind: 'daily', name: null }), nameOf({ id: 'b', at, kind: 'hand', name: null }), nameOf({ id: 'c', at, kind: 'hand', name: 'Before the siege' })]).toEqual(['', 'Snapshot', 'Before the siege']);
    expect(wordsOf({ id: 'a', at, kind: 'daily', name: null })).toBe(formatTs(at));
    expect(wordsOf({ id: 'c', at, kind: 'hand', name: 'Before the siege' })).toBe(`${formatTs(at)} · Before the siege`);
  });
  it('a copy stored before a restoring keeps its stored name and is turned as it is printed', () => {
    expect(nameOf({ id: 'd', at, kind: 'earlier', name: 'Before revert to The siege' })).toBe('Before restoring The siege');
  });
});
