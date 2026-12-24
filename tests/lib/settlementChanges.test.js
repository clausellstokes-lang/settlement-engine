/** @vitest-environment jsdom */
/**
 * tests/lib/settlementChanges.test.js: THE ONE CLIENT OF THE CHRONICLE'S TABLE (CHRONICLE 2): what it asks of the server, letter for letter; what it does
 * where the database is older than the site; and the same face without a server.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const server = vi.hoisted(() => ({ on: true, asked: /** @type {any[]} */ ([]), answer: /** @type {any} */ ({ data: [], error: null }) }));
vi.mock('../../src/lib/supabase.js', () => {
  const chain = (/** @type {any[]} */ calls) => new Proxy({}, { get: (_t, name) => (name === 'then' ? (/** @type {any} */ ok) => ok(server.answer) : (...args) => { calls.push([name, ...args]); return chain(calls); }) });
  const supabase = { from: (/** @type {string} */ t) => { const calls = [['from', t]]; server.asked.push(calls); return chain(calls); }, rpc: async (/** @type {string} */ name, /** @type {any} */ args) => { server.asked.push([name, args]); return server.answer; } };
  return { supabase, get isConfigured() { return server.on; } };
});
import { addChange, listChanges, notThereYet, PAGE_SIZE, readChange } from '../../src/lib/settlementChanges.js';

const entry = (/** @type {string} */ id, /** @type {string} */ at, /** @type {any} */ rest = {}) => /** @type {any} */ ({ id, at, kinds: ['people'], acts: [{ act: 'add', of: 'person', name: 'Ada' }], own: [], things: null, ...rest });
beforeEach(() => { server.on = true; server.asked = []; server.answer = { data: [], error: null }; localStorage.clear(); });

describe('with a server', () => {
  it('writes an entry by the one function: the head apart from what it opens to', async () => {
    await addChange('s1', entry('e1', '2026-12-24T10:00:00.000Z', { by: 'undo' }));
    expect(server.asked).toEqual([['add_settlement_change', { p_settlement: 's1', p_entry: { id: 'e1', at: '2026-12-24T10:00:00.000Z', kinds: ['people'], head: { acts: [{ act: 'add', of: 'person', name: 'Ada' }], own: [], by: 'undo' }, things: null } }]]);
    server.answer = { data: null, error: { code: '42883' } };
    await expect(addChange('s1', entry('e1', ''))).rejects.toSatisfy(notThereYet);
  });
  it('asks for a page: one settlement, one kind, the days, from the last entry of the page before, and never for what a line opens to', async () => {
    await listChanges('s1', { kind: 'people', from: 'A', to: 'B', before: { at: '2026-12-24T10:00:00.123456+00:00', id: 'e"9' } });
    expect(server.asked[0]).toEqual([['from', 'settlement_changes'], ['select', 'entry_id, at, kinds, head'], ['eq', 'settlement_id', 's1'], ['overlaps', 'kinds', ['people']], ['gte', 'at', 'A'], ['lt', 'at', 'B'],
      ['or', 'at.lt."2026-12-24T10:00:00.123456+00:00",and(at.eq."2026-12-24T10:00:00.123456+00:00",entry_id.lt."e\\"9")'], ['order', 'at', { ascending: false }], ['order', 'entry_id', { ascending: false }], ['limit', PAGE_SIZE]]);
  });
  it('a table that is not there yet is an empty list; any other failure is told', async () => {
    for (const code of ['42P01', 'PGRST205']) { server.answer = { data: null, error: { code } }; expect(await listChanges('s1')).toEqual({ entries: [], next: null }); expect(await readChange('s1', 'e')).toBeNull(); }
    server.answer = { data: null, error: { code: '500' } };
    await expect(listChanges('s1')).rejects.toEqual({ code: '500' });
  });
  it('a stored row without the form is left out, and what has it is not cut', async () => {
    const long = 'word '.repeat(60_000);
    server.answer = { data: [{ entry_id: 'a', at: 'no day', kinds: [], head: {} }, { entry_id: 'b', at: '2026-12-24T10:00:00Z', kinds: ['texts', 'x'], head: { acts: [{ act: 'change', of: 'notes', fields: ['dmNotes'] }, { act: 'burn', of: 'person' }], own: [{ was: long, now: 7 }, 'x'] } }], error: null };
    const { entries } = await listChanges('s1');
    expect(entries.map((e) => [e.id, e.kinds, e.acts.length, e.own[0].was === long])).toEqual([['b', ['texts'], 1, true]]);
  });
});

describe('without a server', () => {
  beforeEach(() => { server.on = false; });
  it('lays an entry once, fills it in once, and pages newest first', async () => {
    for (let i = 0; i < PAGE_SIZE + 3; i += 1) await addChange('s1', entry(`e${String(i).padStart(3, '0')}`, new Date(1e12 + Math.floor(i / 2) * 1000).toISOString()));
    const one = await listChanges('s1');
    expect(one.entries.length).toBe(PAGE_SIZE);
    expect(one.entries[0].id).toBe('e052');
    const two = await listChanges('s1', { before: one.next });
    expect([two.entries.map((e) => e.id), two.next]).toEqual([['e002', 'e001', 'e000'], null]);
    const thing = { op: 'add', page: 'npcs', name: 'Ada', lines: [{ now: 'Smith' }] };
    await addChange('s1', entry('e001', 'later', { things: [thing] }));
    await addChange('s1', entry('e001', 'later', { things: [] }));
    expect((await readChange('s1', 'e001'))?.things).toEqual([thing]);
    expect((await readChange('s1', 'e001'))?.at).toBe(new Date(1e12).toISOString());
    expect((await listChanges('s2')).entries).toEqual([]);
    expect((await listChanges('s1', { kind: 'goods' })).entries).toEqual([]);
    expect((await listChanges('s1', { from: new Date(1e12 + 26_000).toISOString() })).entries.length).toBe(1);
    expect(server.asked).toEqual([]);
  });
});
