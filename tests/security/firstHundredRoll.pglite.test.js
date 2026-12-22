/**
 * firstHundredRoll.pglite.test.js: EXECUTION tests for the First Hundred read and its setter (migration 230; HUNDRED 1, the
 * owner's order of 2026-12-21: "For the first 100 it requires them to sign in." and "And it shows the avatars and names.").
 *
 * The whole migration chain under PGlite (`migrationChainPglite.js :: chainDb`), read as anon and as a signed-in caller.
 * RE-AIMED (MAKERS 1, THE CHAIR'S NAMED CHANGE, the owner's word of 2026-12-21: no show-me switch; the roll draws every active
 * holder with a public name). What is guaranteed:
 *   - THE READ serves no account id, no sign-in address, no other name, and nothing of a holder with no public name but
 *     the count of the place; it draws every other active holder.
 *   - STAFF (role developer or admin) never hold a place, however early their account.
 *   - NEVER MORE THAN A HUNDRED: the count stops at 100 and no account after the hundredth is drawn.
 *   - NO SWITCH: no setter and no column exist; no call of any kind hides a holder's row, and no write to profiles by anon,
 *     a non-holder or the holder changes what the roll draws.
 *   - AN INACTIVE HOLDER (banned or deleted) keeps the place and the count, and is never drawn.
 *
 * LIMITATION: pglite runs single-connection; the grant posture of each function is held by the default-grants register
 * (tests/security/functionGrantClasses.js) through tests/security/hostedDefaultGrants.pglite.test.js.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chainDb, MIGRATIONS_DIR } from './migrationChainPglite.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const MIG_230 = resolve(MIGRATIONS_DIR, '230_first_hundred_roll.sql');

const idOf = (/** @type {number} */ n) => `00000000-0000-0000-0000-${String(228_000_000_000 + n).padStart(12, '0')}`;
const STAFF_DEV = '00000000-0000-0000-0000-0000000228d1';
const STAFF_ADMIN = '00000000-0000-0000-0000-0000000228d2';
const HASH = '0123456789abcdef';
// 105 ordinary accounts, made one minute apart (n = 1 is the first); two staff accounts made before all of them.
const COUNT = 105;
// RE-AIMED (the chair's named change): no one chooses; two holders have no public name, so they are counted and not drawn
const NAMELESS = new Set([2, 50]);
const PICTURED = 3; // a holder with an uploaded picture

/** @type {import('@electric-sql/pglite').PGlite} */
let db;
const q = async (/** @type {string} */ sql, /** @type {unknown[]} */ args = []) => (await db.query(sql, args)).rows;
async function as(/** @type {string} */ uid, /** @type {() => Promise<any>} */ fn) {
  await db.query("select set_config('test.uid', $1, false)", [uid]);
  await db.exec(uid ? 'set role authenticated' : 'set role anon');
  try { return await fn(); } finally { await db.exec('reset role'); await db.query("select set_config('test.uid', '', false)"); }
}
const roll = (/** @type {string} */ uid) => as(uid, async () => (await q('select public.first_hundred_roll() as r'))[0].r);
/** A write tried as `uid`; a refusal is as good as no change (the roll is read after it either way). */
const tryWrite = (/** @type {string} */ uid, /** @type {string} */ sql, /** @type {unknown[]} */ args = []) => as(uid, async () => { try { await q(sql, args); } catch { /* refused */ } });
const DRAWN = Array.from({ length: 100 }, (_, i) => i + 1).filter((n) => !NAMELESS.has(n)).map((n) => `Holder ${String(n).padStart(3, '0')}`);

describe('the First Hundred migration is present (guards against a silent vacuous skip)', () => {
  it('230_first_hundred_roll.sql is present', () => {
    expect(existsSync(MIG_230)).toBe(true);
  });
});

describe('the First Hundred read, on the whole chain (no switch)', () => {
  beforeAll(async () => {
    ({ db } = await chainDb());
    const accounts = [
      { id: STAFF_DEV, at: '2025-01-01T00:00:00Z', role: 'developer', name: 'Staff Developer' },
      { id: STAFF_ADMIN, at: '2025-01-01T00:00:01Z', role: 'admin', name: 'Staff Admin' },
    ];
    for (let n = 1; n <= COUNT; n += 1) {
      accounts.push({ id: idOf(n), at: new Date(Date.UTC(2026, 0, 1, 0, n)).toISOString(), role: 'user', name: `Holder ${String(n).padStart(3, '0')}` });
    }
    for (const a of accounts) {
      await q('insert into auth.users(id, email) values ($1, $2) on conflict do nothing', [a.id, `${a.id.slice(-6)}@example.test`]);
      await q('insert into public.profiles(id) values ($1) on conflict do nothing', [a.id]);
      await q("update public.profiles set created_at = $2, role = $3, external_name = $4, display_name = 'Private Person' where id = $1",
        [a.id, a.at, a.role, a.name]);
    }
    await q('update public.profiles set external_name = null where id = any($1::uuid[])', [[...NAMELESS].map(idOf)]);
    await q("update public.profiles set avatar_url = 'https://abc.supabase.co/storage/v1/object/public/avatars/' || avatar_key::text || $2 where id = $1",
      [idOf(PICTURED), `/${HASH}.webp`]);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('anon: the read serves only the count, the caller\'s holding and every active holder\'s public name, picture and mark', async () => {
    const r = await roll('');
    expect(Object.keys(r).sort()).toEqual(['holder', 'shown', 'taken']);
    expect(r.holder).toBe(false);
    expect(r.shown.length).toBe(98);
    for (const row of r.shown) expect(Object.keys(row).sort()).toEqual(['avatar', 'mine', 'name']);
    expect(r.shown.map((x) => x.name)).toEqual(DRAWN);
    expect(r.shown.every((x) => x.mine === false)).toBe(true);
  });

  it('anon and signed-in: no id, no sign-in address, no other name, nothing of a holder with no public name', async () => {
    for (const uid of ['', idOf(2), idOf(3)]) {
      const r = await roll(uid);
      const s = JSON.stringify(r);
      expect(r.shown.length).toBe(98);
      expect(s).not.toContain('00000000-0000-0000-0000-'); // anchored: r.shown asserted 98 rows on the line above
      expect(s).not.toContain('@example.test');
      expect(s).not.toContain('Private Person'); // anchored: the same answer is found to show its ninety-eight rows above
      expect(s).not.toContain('Holder 101'); // anchored: the same answer is found to show its ninety-eight rows above
    }
  });

  it('the picture: only its object name under the holder\'s own key, never the account id; a holder with none gets null', async () => {
    const r = await roll('');
    const key = (await q('select avatar_key::text as k from public.profiles where id = $1', [idOf(PICTURED)]))[0].k;
    expect(r.shown.find((x) => x.name === 'Holder 003').avatar).toBe(`${key}/${HASH}.webp`);
    expect(r.shown.find((x) => x.name === 'Holder 001').avatar).toBeNull();
  });

  it('staff never hold a place, however early, and are never drawn', async () => {
    const r = await roll('');
    expect(r.shown.length).toBe(98);
    expect(JSON.stringify(r)).not.toMatch(/Staff/); // anchored: r.shown asserted 98 rows on the line above
    expect((await roll(STAFF_DEV)).holder).toBe(false);
    expect((await roll(STAFF_ADMIN)).holder).toBe(false);
  });

  it('never more than a hundred: the count stops at 100 and an account after the hundredth is not drawn', async () => {
    const r = await roll('');
    expect(r.taken).toBe(100);
    expectAbsentWithAnchor(r.shown.map((x) => x.name), 'Holder 101', 'Holder 003');
    expectAbsentWithAnchor(r.shown.map((x) => x.name), 'Holder 104', 'Holder 003');
    expect((await roll(idOf(100))).holder).toBe(true);
    expect((await roll(idOf(101))).holder).toBe(false);
  });

  it('signed in: the caller\'s own row carries the mark, and no other row does', async () => {
    const r = await roll(idOf(3));
    expect(r.holder).toBe(true);
    expect(r.shown.filter((x) => x.mine).map((x) => x.name)).toEqual(['Holder 003']);
  });

  // RE-AIMED (the chair's named change): was "the setter changes only the caller's own row"
  it('own row: no call of any kind hides a holder\'s row; the setter and the column are absent and the roll still draws them', async () => {
    const [{ fn, col }] = await q(`select to_regprocedure('public.set_first_hundred_shown(boolean)') as fn,
      exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'profiles' and column_name = 'first_hundred_shown') as col`);
    expect([fn, col]).toEqual([null, false]);
    await tryWrite(idOf(3), 'select public.set_first_hundred_shown(false)');
    await tryWrite(idOf(3), 'update public.profiles set avatar_url = null, email_notifications = false where id = $1', [idOf(3)]);
    await q("update public.profiles set avatar_url = 'https://abc.supabase.co/storage/v1/object/public/avatars/' || avatar_key::text || $2, email_notifications = true where id = $1", [idOf(3), `/${HASH}.webp`]);
    expect((await roll('')).shown.map((x) => x.name)).toContain('Holder 003');
  });

  // RE-AIMED (the chair's named change): was "the setter is refused to the 101st account ... and changes nothing"
  it('the 101st account, the first after the last place, stays off the roll whatever it calls', async () => {
    await tryWrite(idOf(101), 'select public.set_first_hundred_shown(true)');
    await tryWrite(idOf(101), 'update public.profiles set email_notifications = true where id = $1', [idOf(101)]);
    const r = await roll(idOf(101));
    expect(r.holder).toBe(false);
    expect(r.shown.length).toBe(98);
    expect(r.shown.map((x) => x.name)).not.toContain('Holder 101'); // anchored: the roll is asserted 98 rows above
  });

  // READER 2, FINDING 1 (the chair's order): an inactive holder keeps the place and the count, and is never drawn.
  for (const [label, column] of [['banned', 'banned_at'], ['deleted', 'deleted_at']]) {
    it(`a drawn holder, then ${label}, is absent from the drawn rows; the place and the count stand`, async () => {
      expect((await roll('')).shown.map((x) => x.name)).toContain('Holder 001');
      await q(`update public.profiles set ${column} = now() where id = $1`, [idOf(1)]);
      try {
        const r = await roll('');
        expect(r.taken).toBe(100);
        expect(r.shown.length).toBe(97);
        expect(JSON.stringify(r)).not.toContain('Holder 001'); // anchored: r.shown asserted 97 rows on the line above
      } finally {
        await q(`update public.profiles set ${column} = null where id = $1`, [idOf(1)]);
      }
    });
  }

  // READER 3's nit, the chair's named order (stricter): a DISABLED holder keeps its place and is not drawn; a plant that drops
  // only the disabled check (banned and deleted still checked) reds it, and is taken out
  it('a drawn holder, then disabled, is absent from the drawn rows; the place and the count stand', async () => {
    const check = async () => {
      const r = await roll('');
      expect(r.taken).toBe(100);
      expect(r.shown.length).toBe(97);
      expect(JSON.stringify(r)).not.toContain('Holder 001'); // anchored: r.shown asserted 97 rows on the line above
    };
    expect((await roll('')).shown.map((x) => x.name)).toContain('Holder 001');
    await q('update public.profiles set disabled_at = now() where id = $1', [idOf(1)]);
    try {
      await check();
      const source = readFileSync(MIG_230, 'utf8');
      const guard = '        and public.account_is_active(h.id)';
      expect(source.split(guard).length - 1, 'the plant\'s text is in 230 once').toBe(1);
      await db.exec(source.replace(guard, '        and exists (select 1 from public.profiles z where z.id = h.id and z.banned_at is null and z.deleted_at is null)'));
      try {
        await expect(check()).rejects.toThrow();
      } finally {
        await db.exec(source);
      }
      await check();
    } finally {
      await q('update public.profiles set disabled_at = null where id = $1', [idOf(1)]);
    }
  });

  // RE-AIMED (the chair's named change): was "the setter is refused to a non-holder, to staff and to anon, and changes nothing"
  it('refusals: a write to profiles by anon, by a non-holder or by the holder changes nothing the roll draws', async () => {
    const before = JSON.stringify(await roll(''));
    for (const [uid, target] of [['', idOf(5)], [idOf(102), idOf(5)], [idOf(5), idOf(5)]]) {
      await tryWrite(uid, "update public.profiles set external_name = 'Zq Renamed', avatar_url = null, banned_at = now() where id = $1", [target]);
      await tryWrite(uid, 'select public.set_first_hundred_shown(false)');
    }
    const after = JSON.stringify(await roll(''));
    expect(after).toContain('Holder 005');
    expect(after).toBe(before);
  });
});
