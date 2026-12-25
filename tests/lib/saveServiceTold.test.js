/** @vitest-environment jsdom */
/**
 * saveServiceTold.test.js - WHAT FAILS OF THE LIBRARY THROUGH OUR FAULT IS TOLD, and a limit, an ended sign-in and a lost connection are not.
 * The real save service over a stubbed table; the reports are read off the wire.
 */
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { catchReports } from '../helpers/reportsSent.js';

const db = vi.hoisted(() => ({ /** @type {any} */ answer: null }));
vi.mock('../../src/lib/supabase.js', () => {
  const chain = () => {
    /** @type {any} */
    const at = {};
    for (const step of ['select', 'order', 'eq', 'in', 'is', 'limit', 'insert', 'update', 'upsert', 'delete', 'single', 'maybeSingle']) at[step] = () => at;
    at.then = (/** @type {any} */ ok, /** @type {any} */ no) => Promise.resolve(db.answer).then(ok, no);
    return at;
  };
  const session = { data: { session: { user: { id: 'owner-1' } }, user: { id: 'owner-1' } }, error: null };
  return {
    isConfigured: true,
    supabase: { from: chain, rpc: async () => db.answer, auth: { getUser: async () => session, getSession: async () => session, onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } },
  };
});

const SEED = 'mbz1k2x4001a1b2c3d4e5f6g';
const TOWN = { name: 'Marlow Quill', tier: 'village', _seed: SEED };
/** @type {ReturnType<typeof catchReports>} */ let sent;
/** @type {any} */ let saves;
beforeEach(async () => {
  vi.resetModules();
  sent = catchReports();
  ({ saves } = await import('../../src/lib/saves.js'));
});
/** What was sent, once the door that loads when something broke (src/lib/tellLate.js) has come and said it. */
const told = async () => { await import('../../src/lib/brokenDossier.js'); await new Promise((done) => { setTimeout(done, 0); }); return sent.bodies(); };
const failsWith = async (/** @type {() => Promise<any>} */ act, /** @type {any} */ error) => {
  db.answer = { data: null, error };
  await expect(act()).rejects.toBeTruthy(); // the caller has the failure as before
  return told();
};

describe('the one door of the Library', () => {
  test('a first save and a later one that the server refuses, each once with its own seed', async () => {
    const fault = { message: 'null value in column "Marlow Quill"', code: '23502' };
    const first = await failsWith(() => saves.save({ name: 'Marlow Quill', tier: 'village', settlement: TOWN }), fault);
    expect(first.map((r) => [r.kind, r.forensics.seed])).toEqual([['dossier.save.first', SEED]]);
    expect(first[0].message).toContain('23502');
    const again = await failsWith(() => saves.update('row-1', { settlement: TOWN }), { ...fault });
    expect(again.map((r) => r.kind)).toEqual(['dossier.save.first', 'dossier.save.again']);
    expect(sent.wire.join('')).not.toMatch(/Marlow|Quill/);
  });

  test('the list that does not come', async () => {
    const reports = await failsWith(() => saves.list(), { message: 'canceling statement due to statement timeout', code: '57014' });
    expect(reports.map((r) => [r.kind, r.forensics.seed])).toEqual([['dossier.library.list', undefined]]);
  });

  test('rows turned away: how many, by which rule, and the seed; the others stand', async () => {
    const good = { id: 'a', name: 'A', tier: 'village', data: { name: 'A', tier: 'village', institutions: [], npcs: [] } };
    db.answer = { data: [good, { id: 'b', name: 'Marlow Quill', seed: SEED, data: 'broken' }, { id: 'c', name: 'C', data: { name: 'C' }, version_history: 'x' }], error: null };
    const rows = await saves.list();
    expect(rows.map((/** @type {any} */ r) => r.id)).toEqual(['a']);
    const reports = await told();
    expect(reports.map((r) => [r.kind, r.forensics.seed])).toEqual([['dossier.library.turned_away', SEED]]);
    for (const code of ['rows_2', 'data_jsonb_invalid', 'version_history_jsonb_invalid']) expect(reports[0].message).toContain(code);
    await saves.list();
    await told();
    expect(sent.wire).toHaveLength(1); // the same rows, read again
    expect(sent.wire[0]).not.toContain('Marlow');
  });

  test('no fault of ours is told', async () => {
    for (const error of [
      { message: 'save limit reached: free allows 5 active saves.', code: 'P0001' }, { message: 'JWT expired', code: 'PGRST301' },
      { message: 'TypeError: Failed to fetch', code: '' }, { message: 'too many requests', status: 429 },
    ]) await failsWith(() => saves.save({ name: 'x', tier: 'village', settlement: TOWN }), error);
    expect(sent.wire).toEqual([]);
  });
});
