/**
 * tests/lib/changeLogRow.test.js: THE ONE WRITE OF THE CHANGE LOG (CHRONICLE 1, B and E): one request where the row stands as this device knew it; where another
 * device has written since, the row is read once, the two logs joined, and nothing of the row's own state lost; nothing written for another's row.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({ row: /** @type {any} */ (null), asked: /** @type {string[]} */ ([]), refuse: false }));
/** The one table, answering the reads and writes asked of it by the filters they carry. */
vi.mock('../../src/lib/supabase.js', () => {
  const at = (/** @type {any} */ row, /** @type {string} */ path) => {
    if (path === 'campaign_state->>editedAt') return row.campaign_state?.editedAt ?? null;
    if (path === 'campaign_state->changeLog->-1->>id') return row.campaign_state?.changeLog?.at(-1)?.id ?? null;
    return row[path] ?? null;
  };
  return { isConfigured: true, supabase: { from: () => {
    const q = /** @type {any} */ ({ filters: [], change: null });
    const run = async () => {
      db.asked.push(q.change ? 'write' : 'read');
      if (db.refuse) return { data: null, error: new Error('offline') };
      const held = q.filters.every((/** @type {any} */ [k, v]) => at(db.row, k) === v);
      if (held && q.change) db.row = { ...db.row, ...JSON.parse(JSON.stringify(q.change)) };
      return { data: held ? [q.change ? { id: db.row.id } : JSON.parse(JSON.stringify(db.row))] : [], error: null };
    };
    Object.assign(q, { update: (/** @type {any} */ c) => { q.change = c; return q; }, eq: (/** @type {string} */ k, /** @type {any} */ v) => { q.filters.push([k, v]); return q; }, is: (/** @type {string} */ k) => { q.filters.push([k, null]); return q; },
      select: () => (q.change ? run() : q), limit: run });
    return q;
  } } };
});
vi.mock('../../src/lib/saves.js', () => ({ saves: { isConfigured: true, read: vi.fn(), update: vi.fn() } }));

import { writeChangeLog } from '../../src/lib/changeLogRow.js';
import { joinLogs, readChangeLog, withEntry } from '../../src/domain/changeLog/changeLog.js';

const line = (/** @type {number} */ i) => ({ id: `e${i}`, at: `2026-12-23T10:00:0${i}.000Z`, kinds: ['institutions'], acts: [{ act: 'add', of: 'institution', name: `House ${i}` }] });
const fold = (/** @type {number} */ i) => (/** @type {unknown[]} */ stored) => withEntry(stored.map(readChangeLog).reduce(joinLogs), /** @type {any} */ (line(i)));
const STATE = { phase: 'canon', editedAt: '2026-12-23T09:00:00.000Z', eventLog: [{ id: 'x' }] };

beforeEach(() => { Object.assign(db, { row: { id: 's', user_id: 'me', campaign_state: STATE }, asked: [], refuse: false }); });

describe('the write of the log', () => {
  it('is one request, and leaves the rest of the state as it stands', async () => {
    expect((await writeChangeLog({ saveId: 's', ownerId: 'me', known: STATE, fold: fold(1) }))?.map((e) => e.id)).toEqual(['e1']);
    expect(db.asked).toEqual(['write']);
    expect(db.row.campaign_state).toEqual({ ...STATE, changeLog: [line(1)] });
    await writeChangeLog({ saveId: 's', ownerId: 'me', known: db.row.campaign_state, fold: fold(2) });
    expect(db.asked).toEqual(['write', 'write']);
  });
  it('a row that holds no state yet takes it', async () => {
    db.row.campaign_state = null;
    await writeChangeLog({ saveId: 's', ownerId: 'me', known: null, fold: fold(1) });
    expect([db.asked, db.row.campaign_state]).toEqual([['write'], { changeLog: [line(1)] }]);
  });
  it('another device has written a line: both stand', async () => {
    db.row.campaign_state = { ...STATE, changeLog: [line(1)] };
    expect((await writeChangeLog({ saveId: 's', ownerId: 'me', known: STATE, fold: fold(2) }))?.map((e) => e.id)).toEqual(['e1', 'e2']);
    expect(db.asked).toEqual(['write', 'read', 'write']);
    expect(db.row.campaign_state.changeLog.map((/** @type {any} */ e) => e.id)).toEqual(['e1', 'e2']);
  });
  it('another device has moved the state: its state stands and takes the line', async () => {
    const theirs = { ...STATE, editedAt: '2026-12-23T09:30:00.000Z', eventLog: [{ id: 'x' }, { id: 'y' }] };
    db.row.campaign_state = theirs;
    await writeChangeLog({ saveId: 's', ownerId: 'me', known: STATE, fold: fold(1) });
    expect(db.row.campaign_state).toEqual({ ...theirs, changeLog: [line(1)] });
  });
  it('never another maker\'s row; and a failure is the caller\'s to hold', async () => {
    db.row.user_id = 'other';
    expect(await writeChangeLog({ saveId: 's', ownerId: 'me', known: STATE, fold: fold(1) })).toBeNull();
    expect(db.row.campaign_state).toEqual(STATE);
    await expect(writeChangeLog({ saveId: 's', ownerId: null, known: STATE, fold: fold(1) })).rejects.toThrow();
    db.refuse = true;
    await expect(writeChangeLog({ saveId: 's', ownerId: 'me', known: STATE, fold: fold(1) })).rejects.toThrow('offline');
  });
});
