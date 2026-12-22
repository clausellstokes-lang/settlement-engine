/**
 * limits.pglite.test.js: migration 244, on the WHOLE chain as the hosted platform runs it
 * (tests/security/hostedDefaultHarness.js).
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { BLOCKED_VECTORS, CLEAN_VECTORS } from '../fixtures/civilityVectors.js';
import { bootHostedChain, ENVIRONMENTAL_FAILURE } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const uid = (n) => `24400000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [ANNA, BRAM, CORA, STOPPED, FOUNDER] = [1, 2, 3, 4, 5].map(uid);

let chain;
let db;

const q = async (sql, params = []) => (await db.query(sql, params)).rows;
/** One statement in a browser's or the server's own session; a refusal comes back as its code and words. */
async function as(who, sql, params = [], role = 'authenticated') {
  await db.exec(`savepoint one; set local test.uid = '${who ?? ''}'; set local request.jwt.claim.role = '${role}'; set local role ${role};`);
  try {
    const { rows } = await db.query(sql, params);
    await db.exec('reset role; release savepoint one;');
    return rows;
  } catch (error) {
    await db.exec('rollback to savepoint one; release savepoint one; reset role;');
    return `${error.code} ${error.message}`;
  }
}

beforeAll(async () => {
  chain = await bootHostedChain();
  db = chain.db;
  await db.exec(`insert into auth.users (id, email) values ${[ANNA, BRAM, CORA, STOPPED, FOUNDER].map((id, i) => `('${id}', 'member${i}@example.test')`).join(', ')};
    set app.settings.byok_secret = 'a passphrase of the test';`);
  await q('update public.profiles set is_founder = true where id = any($1)', [[STOPPED, FOUNDER]]);
  await q('update public.profiles set banned_at = now() where id = $1', [STOPPED]);
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); });
beforeEach(async () => { await db.exec('begin'); });
afterEach(async () => { await db.exec('rollback'); });

describe('the chain with 244', () => {
  it('replays; the only statements that raise are PGlite lacking pg_cron', () => {
    expect(chain.files.some((f) => f.startsWith('244_'))).toBe(true);
    expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
  });
});

describe("a free account's active settlements", () => {
  const lay = async (who, name) => (await q("insert into public.settlements (user_id, name, tier, data) values ($1, $2, 'village', '{}') returning id", [who, name]))[0].id;
  const rest = (who) => q("update public.settlements set access_state = 'inactive_plan' where user_id = $1", [who]);
  const open = (who, id) => as(who, 'select public.reactivate_free_settlement($1) as r', [id]);
  const advisory = () => q("select classid, objid from pg_locks where locktype = 'advisory' order by 1, 2");

  it('are three, and the fourth is refused with the count', async () => {
    const ids = [];
    for (let i = 0; i < 4; i += 1) { ids.push(await lay(ANNA, `town ${i}`)); await rest(ANNA); }
    for (const n of [1, 2, 3]) expect((await open(ANNA, ids[n - 1]))[0].r).toEqual({ ok: true, active_count: n });
    expect((await open(ANNA, ids[3]))[0].r).toEqual({ ok: false, reason: 'free_limit_reached', active_count: 3 });
  });

  it('are answered with their true count where the settlement asked for is active already', async () => {
    const ids = [await lay(ANNA, 'one'), await lay(ANNA, 'two')];
    for (const id of ids) expect((await open(ANNA, id))[0].r).toEqual({ ok: true, active_count: 2 });
    await q("update public.settlements set access_state = 'inactive_plan' where id = $1", [ids[0]]);
    expect((await open(ANNA, ids[0]))[0].r).toEqual({ ok: true, active_count: 2 });
  });

  it('are counted under the lock that a new save takes for the same account', async () => {
    const id = await lay(ANNA, 'town');
    const saved = await advisory();
    expect(saved).toHaveLength(1);
    await db.exec('rollback; begin;');
    expect(await advisory()).toEqual([]);
    await db.exec('set local session_replication_role = replica');
    await q("insert into public.settlements (id, user_id, name, tier, data, access_state) values ($1, $2, 'town', 'village', '{}', 'inactive_plan')", [id, ANNA]);
    await db.exec('set local session_replication_role = origin');
    expect(await advisory()).toEqual([]);
    expect((await open(ANNA, id))[0].r).toEqual({ ok: true, active_count: 1 });
    expect(await advisory()).toEqual(saved);
  });

  it('of another account are neither opened nor held', async () => {
    const id = await lay(BRAM, 'town');
    await rest(BRAM);
    await db.exec('commit; begin;');
    try {
      const held = async () => (await q('select xmax::text as by from public.settlements where id = $1', [id]))[0].by;
      const before = await held();
      expect(await open(ANNA, id)).toBe('P0001 settlement not found');
      expect(await held()).toBe(before);
      expect(await open(ANNA, uid(99))).toBe('P0001 settlement not found');
      expect((await open(BRAM, id))[0].r.ok).toBe(true);
      expect(await held()).not.toBe(before);
    } finally {
      await db.exec('rollback; begin;');
      await q('delete from public.settlements where id = $1', [id]);
      await db.exec('commit; begin;');
    }
  });
});

describe('a referral', () => {
  const ask = async (who, number) => (await as(who, 'select public.record_referral_intent($1) as r', [number]))[0].r;
  const numberOf = async (who) => (await q('select account_number as n from public.profiles where id = $1', [who]))[0].n;

  it('is asked ten times an hour at most by one account, whatever is asked, and another account asks on', async () => {
    const right = await numberOf(BRAM);
    for (let i = 0; i < 10; i += 1) expect((await ask(ANNA, i % 2 ? 'SF-0000000' : await numberOf(ANNA))).reason).toBe(i % 2 ? 'unknown_account_number' : 'self_referral');
    for (const number of [right, 'SF-0000000', await numberOf(ANNA)]) expect(await ask(ANNA, number)).toEqual({ ok: false, reason: 'too_many_tries' });
    expect((await ask(CORA, right)).ok).toBe(true);
    await q("update public.user_action_rate_limits set window_start = window_start - interval '1 hour' where user_key = $1", [ANNA]);
    expect((await ask(ANNA, right)).ok).toBe(true);
  });

  it("answers a stopped account's number as it answers no number", async () => {
    expect(await ask(ANNA, await numberOf(STOPPED))).toEqual({ ok: false, reason: 'unknown_account_number' });
    expect(await q('select 1 from public.referrals where referee_user_id = $1', [ANNA])).toEqual([]);
  });

  it('is the fiftieth of an account at most, and an ended one frees its place', async () => {
    const number = await numberOf(BRAM);
    await q("insert into auth.users (id, email) select ('24400000-0000-4000-8001-' || lpad(n::text, 12, '0'))::uuid, 'friend' || n || '@example.test' from generate_series(1, 50) n");
    await q("insert into public.referrals (referrer_user_id, referee_user_id, referrer_account_number, status) select $1, ('24400000-0000-4000-8001-' || lpad(n::text, 12, '0'))::uuid, $2, case when n % 2 = 0 then 'granted' else 'pending' end from generate_series(1, 50) n", [BRAM, number]);
    expect(await ask(ANNA, number)).toEqual({ ok: false, reason: 'referrer_cap_reached' });
    await q("update public.referrals set status = 'clawed_back' where referee_user_id = '24400000-0000-4000-8001-000000000001'");
    expect((await ask(ANNA, number)).ok).toBe(true);
    expect(await ask(CORA, number)).toEqual({ ok: false, reason: 'referrer_cap_reached' });
  });

  it('already recorded answers so before the number is read, and an empty number is no try', async () => {
    for (let i = 0; i < 12; i += 1) expect((await ask(ANNA, '  ')).reason).toBe('unknown_account_number');
    expect((await ask(ANNA, await numberOf(BRAM))).ok).toBe(true);
    for (const number of ['SF-0000000', await numberOf(ANNA), await numberOf(STOPPED), await numberOf(BRAM), '']) {
      expect(await ask(ANNA, number)).toEqual({ ok: false, reason: 'already_referred' });
    }
    expect(await q('select count from public.user_action_rate_limits where user_key = $1', [ANNA])).toEqual([{ count: 1 }]);
  });
});

describe('a public name', () => {
  const name = (who, wanted) => as(who, 'select public.update_external_name($1) as r', [wanted]);
  it('passes the word guard of the display name, in the refusal the page reads', async () => {
    const asName = (v) => String(Array.isArray(v) ? v[0] : v?.text ?? v);
    const fits = (v) => /^[A-Za-z0-9_]{3,24}$/.test(v);
    const kept = await q('select name from public.reserved_external_names');
    const refused = [...BLOCKED_VECTORS.map(asName).filter(fits), ...(await q('select term from public.civility_terms')).map((r) => `the_${r.term}`).filter(fits)]
      .filter((v) => !kept.some((r) => r.name === v.toLowerCase()));
    expect(refused.length).toBeGreaterThan(8);
    const before = await q('select external_name from public.profiles where id = $1', [ANNA]);
    for (const wanted of refused) expect(await name(ANNA, wanted)).toBe('P0001 That name is reserved');
    expect(await q('select external_name from public.profiles where id = $1', [ANNA])).toEqual(before);
    const clean = CLEAN_VECTORS.map(asName).filter(fits);
    expect(clean.length).toBeGreaterThan(3);
    for (const wanted of clean) expect(await name(ANNA, wanted)).toEqual([{ r: wanted }]);
    expect(await name(ANNA, 'Marta_Quill')).toEqual([{ r: 'Marta_Quill' }]);
  });
  it('keeps its other answers', async () => {
    expect(await name(ANNA, 'ab')).toBe('P0001 Display author name must be 3 to 24 characters');
    expect(await name(ANNA, 'no spaces')).toBe('P0001 Display author name may use only letters, numbers, and underscores');
    await name(BRAM, 'Marta_Quill');
    expect(await name(ANNA, 'marta_quill')).toBe('P0001 That name is taken');
  });
});

describe('the end of a Surveyor plan', () => {
  const server = (sql, params) => as(null, sql, params, 'service_role');
  /** A step before the table's own: whether the owner's profile is held when the plan's row is written. */
  const watch = () => db.exec(`create temp table held (by text);
    create function pg_temp.look() returns trigger language plpgsql as $f$ begin
      insert into pg_temp.held select xmax::text from public.profiles where id = new.user_id; return new; end; $f$;
    create trigger aaa_look before update on public.surveyor_entitlements for each row execute function pg_temp.look();
    grant all on pg_temp.held to public;`);
  it.each([
    ['by its account', 'select public.revoke_surveyor_entitlement($1) as r', ANNA],
    ['by its subscription', 'select public.revoke_surveyor_entitlement_by_subscription($1) as r', 'sub_a'],
  ])('%s holds the profile before the plan is written, and answers as before', async (_, sql, key) => {
    await q("insert into public.surveyor_entitlements (user_id, status, source, stripe_subscription_id) values ($1, 'active', 'subscription', 'sub_a')", [ANNA]);
    await db.exec('commit; begin;');
    const [{ by }] = await q('select xmax::text as by from public.profiles where id = $1', [ANNA]);
    try {
      await watch();
      expect(await server(sql, [key])).toEqual([{ r: true }]);
      const seen = await q('select by from pg_temp.held');
      expect(seen).toHaveLength(1);
      expect(seen[0].by).not.toBe(by);
      expect(await q('select status, revoked_at is not null as ended from public.surveyor_entitlements where user_id = $1', [ANNA])).toEqual([{ status: 'revoked', ended: true }]);
      expect(await server(sql, [key])).toEqual([{ r: false }]);
    } finally {
      await db.exec('rollback; begin;');
      await q('delete from public.surveyor_entitlements where user_id = $1', [ANNA]);
      await db.exec('commit; begin;');
    }
  });
});

describe('a stored key', () => {
  const set = (who, provider, key) => as(who, 'select public.surveyor_byok_set($1, $2) as r', [provider, key]);
  const kept = () => q('select user_id, provider from public.surveyor_byok_keys order by 1, 2');
  it('has a provider the Surveyor knows', async () => {
    for (const provider of ['openai', 'Anthropic', 'x'.repeat(4000)]) expect(await set(FOUNDER, provider, 'k')).toMatch(/^P0001 That provider/);
    expect(await kept()).toEqual([]);
    for (const provider of ['anthropic', ' anthropic ', '', null]) expect(await set(FOUNDER, provider, 'k')).toEqual([{ r: true }]);
    expect(await kept()).toEqual([{ user_id: FOUNDER, provider: 'anthropic' }]);
  });
  it('has 500 letters at most', async () => {
    expect(await set(FOUNDER, 'anthropic', 'k'.repeat(500))).toEqual([{ r: true }]);
    expect(await set(FOUNDER, 'anthropic', 'k'.repeat(501))).toMatch(/^P0001 A key holds at most 500/);
  });
  it('belongs to an active account', async () => {
    expect(await set(STOPPED, 'anthropic', 'k')).toBe('P0001 account is not active');
    expect(await kept()).toEqual([]);
  });
});

describe("the count of a map's imports", () => {
  it("is the server's own: neither a visitor nor a signed-in user writes it", async () => {
    const [{ id }] = await q("insert into public.saved_maps (user_id, name, is_public, public_slug, gallery_importable) values ($1, 'm', true, 'limits-map', true) returning id", [BRAM]);
    for (const role of ['anon', 'authenticated']) expect(await as(role === 'anon' ? null : ANNA, "select public.bump_map_import('limits-map')", [], role)).toMatch(/^42501 permission denied/);
    expect(await q('select import_count from public.saved_maps where id = $1', [id])).toEqual([{ import_count: 0 }]);
  });
});
