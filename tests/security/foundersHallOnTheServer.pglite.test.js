/**
 * foundersHallOnTheServer.pglite.test.js: migration 255, on the WHOLE chain as the hosted platform runs it (hostedDefaultHarness.js):
 * the Founders' Hall reads its chairs from the server, and a holder writes their own line.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { bootHostedChain } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 240_000; // deadlock guard, not a perf budget
const uid = (n) => `25500000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [NAMED, QUIET, BARRED, STAFF, STRANGER, NEXT] = [1, 2, 3, 4, 5, 6].map(uid);
const LINE = 'I kept the first ledger of this place.';

const H = vi.hoisted(() => ({ rpc: null }));
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true, supabase: { rpc: (fn, args) => H.rpc(fn, args) } }));
import { fetchFounderChairs } from '../../src/lib/foundersHall.js';

let db;
const q = async (sql, params = []) => (await db.query(sql, params)).rows;
const as = async (role, who, sql, params) => {
  await db.exec(`set test.uid = '${who || ''}'; set request.jwt.claim.role = '${role}'; set role ${role};`);
  try { return await q(sql, params); } finally { await db.exec('reset role; reset request.jwt.claim.role; reset test.uid;'); }
};
const visitor = (sql) => as('anon', '', sql);
const write = (who, line) => as('authenticated', who, 'select public.set_founder_chair_bio($1) as r', [line]);
const hall = () => visitor('select * from public.list_founder_chairs_public()');

beforeAll(async () => {
  ({ db } = await bootHostedChain());
  H.rpc = async (fn) => ({ data: JSON.parse(JSON.stringify(await visitor(`select * from public.${fn}()`))), error: null });
  for (const [i, who] of [NAMED, QUIET, BARRED, STAFF, STRANGER, NEXT].entries()) {
    await q('insert into auth.users (id, email) values ($1, $2)', [who, `holder${i}@example.test`]);
    await q('update public.profiles set is_founder = $2, external_name = $3, display_name = $4 where id = $1', [who, who !== STRANGER, `holder_${i}`, `Private Name ${i}`]);
  }
  await q('update public.profiles set founder_credit_listed = true where id = any($1)', [[NAMED, BARRED, STAFF, NEXT]]);
  await q("update public.profiles set role = 'admin' where id = $1", [STAFF]);
  await q('update public.profiles set banned_at = now() where id = $1', [BARRED]);
  await q("insert into public.founder_seats (seat_id) select generate_series(1, 30) on conflict do nothing");
  for (const [seat, who] of [[1, NAMED], [2, QUIET], [3, BARRED], [4, STAFF]]) await q("update public.founder_seats set holder_user_id = $2, held_since = '2026-03-01' where seat_id = $1", [seat, who]);
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); });

describe("255: the Founders' Hall reads its chairs from the server", () => {
  it('a holder writes their own line; a visitor, a reader with no chair and a barred holder write none', async () => {
    expect(await write(NAMED, `  ${LINE}\n`)).toEqual([{ r: LINE }]);
    await write(QUIET, 'A line of a holder who is not named.');
    await expect(as('anon', '', 'select public.set_founder_chair_bio($1)', [LINE])).rejects.toThrow(/permission denied/);
    await expect(write(STRANGER, LINE)).rejects.toThrow(/only the holder/);
    await expect(write(BARRED, LINE)).rejects.toThrow(/not active/);
    for (const [line, why] of [['Too short', /20 to 600/], ['x'.repeat(601), /20 to 600/], [`${LINE} <b>bold</b>`, /plain text/]]) await expect(write(NAMED, line), line.slice(0, 20)).rejects.toThrow(why);
    const [{ term }] = await q('select term from public.civility_terms where public.civility_blocked(term) limit 1');
    await expect(write(NAMED, `A word of mine, ${term}, and more words`)).rejects.toThrow(/cannot be used/);
    await expect(as('authenticated', NAMED, "update public.profiles set founder_bio = 'Written past the function' where id = $1", [NAMED])).rejects.toThrow(/permission denied/);
    expect((await as('authenticated', NAMED, 'select founder_bio from public.profiles where id = $1', [NAMED]))[0].founder_bio, "the account page's own read").toBe(LINE);
  });
  it('a visitor is sent the chairs of holders who agreed and whose account stands, by their public name, and nothing else', async () => {
    const rows = await hall();
    expect(rows.map((r) => ({ ...r, seated_at: new Date(r.seated_at).getUTCFullYear() }))).toEqual([
      { chair_number: 1, display_name: 'holder_0', bio: LINE, seated_at: 2026, role: null },
      { chair_number: 4, display_name: 'holder_3', bio: null, seated_at: 2026, role: 'admin' }]);
    expect(JSON.stringify(rows)).not.toMatch(/example\.test|25500000|Private Name|holder_1|holder_2|not named/); // anchored: the same rows are held equal to the two seated chairs above
  });
  it("the page's own reader draws the server's answer", async () => {
    expect(await fetchFounderChairs()).toEqual([
      { chair: 1, displayName: 'holder_0', bio: LINE, seatedAt: expect.stringMatching(/^2026-03-01/) },
      { chair: 4, displayName: 'holder_3', seatedAt: expect.stringMatching(/^2026-03-01/), ringRole: 'admin' }]);
  });
  it('a chair passed on carries no line of its former holder, who writes it no longer; a line taken away is gone', async () => {
    await q('update public.founder_seats set holder_user_id = $1 where seat_id = 1', [NEXT]);
    expect((await hall())[0]).toMatchObject({ chair_number: 1, display_name: 'holder_5', bio: null });
    await expect(write(NAMED, LINE)).rejects.toThrow(/only the holder/);
    await write(NEXT, LINE);
    await write(NEXT, '');
    expect((await hall())[0].bio).toBeNull();
  });
  it('one function of each name stands', async () => {
    expect(await q("select proname as f, count(*)::int as n from pg_proc where pronamespace = 'public'::regnamespace and proname in ('list_founder_chairs_public', 'set_founder_chair_bio') group by 1 order by 1")).toEqual([{ f: 'list_founder_chairs_public', n: 1 }, { f: 'set_founder_chair_bio', n: 1 }]);
  });
});
