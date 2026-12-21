/**
 * firstHundredRoll.pglite.test.js: EXECUTION tests for the First Hundred read and its setter (migration 230; HUNDRED 1, the
 * owner's order of 2026-12-21: "For the first 100 it requires them to sign in." and "And it shows the avatars and names.").
 *
 * The whole migration chain under PGlite (`migrationChainPglite.js :: chainDb`), read as anon and as a signed-in caller.
 * What is guaranteed:
 *   - THE READ serves no account id, no sign-in address, and no name or picture of a holder who did not choose to be shown.
 *   - STAFF (role developer or admin) never hold a place, however early their account.
 *   - NEVER MORE THAN A HUNDRED: the count stops at 100 and no account after the hundredth is drawn.
 *   - THE SETTER changes only the caller's own row, and is refused to a non-holder (the 101st account first), to staff
 *     and to anon.
 *   - AN INACTIVE HOLDER (banned or deleted) keeps the place and the count, and is never drawn.
 *
 * LIMITATION: pglite runs single-connection; the grant posture of each function is held by the default-grants register
 * (tests/security/functionGrantClasses.js) through tests/security/hostedDefaultGrants.pglite.test.js.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { chainDb, MIGRATIONS_DIR } from './migrationChainPglite.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const MIG_230 = resolve(MIGRATIONS_DIR, '230_first_hundred_roll.sql');

const idOf = (/** @type {number} */ n) => `00000000-0000-0000-0000-${String(228_000_000_000 + n).padStart(12, '0')}`;
const STAFF_DEV = '00000000-0000-0000-0000-0000000228d1';
const STAFF_ADMIN = '00000000-0000-0000-0000-0000000228d2';
const HASH = '0123456789abcdef';
// 105 ordinary accounts, made one minute apart (n = 1 is the first); two staff accounts made before all of them.
const COUNT = 105;
const SHOWN = new Set([1, 3, 100, 101, 104]); // 101 and 104 chose, but hold no place
const PICTURED = 3; // a shown holder with an uploaded picture

/** @type {import('@electric-sql/pglite').PGlite} */
let db;
const q = async (/** @type {string} */ sql, /** @type {unknown[]} */ args = []) => (await db.query(sql, args)).rows;
async function as(/** @type {string} */ uid, /** @type {() => Promise<any>} */ fn) {
  await db.query("select set_config('test.uid', $1, false)", [uid]);
  await db.exec(uid ? 'set role authenticated' : 'set role anon');
  try { return await fn(); } finally { await db.exec('reset role'); await db.query("select set_config('test.uid', '', false)"); }
}
const roll = (/** @type {string} */ uid) => as(uid, async () => (await q('select public.first_hundred_roll() as r'))[0].r);
const setShown = (/** @type {string} */ uid, /** @type {boolean} */ v) => as(uid, async () => (await q('select public.set_first_hundred_shown($1) as v', [v]))[0].v);
const shownOf = async (/** @type {string} */ id) => (await q('select first_hundred_shown from public.profiles where id = $1', [id]))[0].first_hundred_shown;

describe('the First Hundred migration is present (guards against a silent vacuous skip)', () => {
  it('230_first_hundred_roll.sql is present', () => {
    expect(existsSync(MIG_230)).toBe(true);
  });
});

describe('the First Hundred read and its setter, on the whole chain', () => {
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
    await q('update public.profiles set first_hundred_shown = true where id = any($1::uuid[])',
      [[...[...SHOWN].map(idOf), STAFF_DEV, STAFF_ADMIN]]);
    await q("update public.profiles set avatar_url = 'https://abc.supabase.co/storage/v1/object/public/avatars/' || avatar_key::text || $2 where id = $1",
      [idOf(PICTURED), `/${HASH}.webp`]);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('anon: the read serves only the count, the caller\'s holding and the shown holders\' public name, picture and mark', async () => {
    const r = await roll('');
    expect(Object.keys(r).sort()).toEqual(['holder', 'shown', 'taken']);
    expect(r.holder).toBe(false);
    expect(r.shown.length).toBe(3);
    for (const row of r.shown) expect(Object.keys(row).sort()).toEqual(['avatar', 'mine', 'name']);
    expect(r.shown.map((x) => x.name)).toEqual(['Holder 001', 'Holder 003', 'Holder 100']);
    expect(r.shown.map((x) => x.mine)).toEqual([false, false, false]);
  });

  it('anon and signed-in: no id, no sign-in address, no other name, nothing of an unshown holder', async () => {
    for (const uid of ['', idOf(2), idOf(3)]) {
      const r = await roll(uid);
      const s = JSON.stringify(r);
      expect(r.shown.length).toBe(3);
      expect(s).not.toContain('00000000-0000-0000-0000-'); // anchored: r.shown asserted three rows on the line above
      expect(s).not.toContain('@example.test');
      expect(s).not.toContain('Private Person');
      expect(s).not.toContain('Holder 002'); // an unshown holder (2) and the caller in one pass
      expect(s).not.toContain('Holder 050');
    }
  });

  it('the picture: only its object name under the holder\'s own key, never the account id; a holder with none gets null', async () => {
    const r = await roll('');
    const key = (await q('select avatar_key::text as k from public.profiles where id = $1', [idOf(PICTURED)]))[0].k;
    expect(r.shown[1].avatar).toBe(`${key}/${HASH}.webp`);
    expect(r.shown[0].avatar).toBeNull();
  });

  it('staff never hold a place, however early, and are never drawn though they chose', async () => {
    const r = await roll('');
    expect(r.shown.length).toBe(3);
    expect(JSON.stringify(r)).not.toMatch(/Staff/); // anchored: r.shown asserted three rows on the line above
    expect((await roll(STAFF_DEV)).holder).toBe(false);
    expect((await roll(STAFF_ADMIN)).holder).toBe(false);
  });

  it('never more than a hundred: the count stops at 100 and an account after the hundredth is not drawn', async () => {
    const r = await roll('');
    expect(r.taken).toBe(100);
    expect(r.shown.map((x) => x.name)).not.toContain('Holder 101');
    expect(r.shown.map((x) => x.name)).not.toContain('Holder 104');
    expect((await roll(idOf(100))).holder).toBe(true);
    expect((await roll(idOf(101))).holder).toBe(false);
  });

  it('signed in: the caller\'s own shown row carries the mark, and no other row does', async () => {
    const r = await roll(idOf(3));
    expect(r.holder).toBe(true);
    expect(r.shown.map((x) => x.mine)).toEqual([false, true, false]);
  });

  it('the setter changes only the caller\'s own row', async () => {
    const before = await q('select id, first_hundred_shown from public.profiles order by id');
    expect(await setShown(idOf(2), true)).toBe(true);
    const after = await q('select id, first_hundred_shown from public.profiles order by id');
    expect(after.length).toBe(before.length);
    const changed = after.filter((row, i) => row.first_hundred_shown !== before[i].first_hundred_shown).map((row) => row.id);
    expect(changed).toEqual([idOf(2)]);
    expect((await roll('')).shown.map((x) => x.name)).toContain('Holder 002');
    expect(await setShown(idOf(2), false)).toBe(false);
    expect(await shownOf(idOf(2))).toBe(false);
  });

  it('the setter is refused to the 101st account, the first after the last place, and changes nothing', async () => {
    await expect(setShown(idOf(101), false)).rejects.toThrow(/first hundred/);
    expect(await shownOf(idOf(101))).toBe(true);
  });

  // READER 2, FINDING 1 (the chair's order): an inactive holder keeps the place and the count, and is never drawn.
  for (const [label, column] of [['banned', 'banned_at'], ['deleted', 'deleted_at']]) {
    it(`a shown holder, then ${label}, is absent from the shown rows; the place and the count stand`, async () => {
      expect((await roll('')).shown.map((x) => x.name)).toContain('Holder 001');
      await q(`update public.profiles set ${column} = now() where id = $1`, [idOf(1)]);
      try {
        const r = await roll('');
        expect(r.taken).toBe(100);
        expect(r.shown.length).toBe(2);
        expect(JSON.stringify(r)).not.toContain('Holder 001'); // anchored: r.shown asserted two rows on the line above
      } finally {
        await q(`update public.profiles set ${column} = null where id = $1`, [idOf(1)]);
      }
    });
  }

  it('the setter is refused to a non-holder, to staff and to anon, and changes nothing', async () => {
    await expect(setShown(idOf(102), true)).rejects.toThrow(/first hundred/);
    await expect(setShown(STAFF_DEV, false)).rejects.toThrow(/first hundred/);
    await expect(setShown('', true)).rejects.toThrow();
    expect(await shownOf(idOf(102))).toBe(false);
    expect(await shownOf(STAFF_DEV)).toBe(true);
  });
});
