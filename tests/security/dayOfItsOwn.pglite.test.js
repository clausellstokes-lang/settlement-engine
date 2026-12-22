/**
 * dayOfItsOwn.pglite.test.js: migration 247, on the WHOLE chain as the hosted platform runs it
 * (tests/security/hostedDefaultHarness.js).
 *
 *   Each account's calls of a day, with what it has reserved, stay under that account's own number: one for an account that has
 *   paid, one for an account that has not. The site's own day and month stand as 086 states them. The numbers of these cases
 *   are the cases' own, written to the row the server reads.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bootHostedChain, ENVIRONMENTAL_FAILURE } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const uid = (n) => `24700000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [NEW, OTHER, PAID, BACK, ADMIN, DEVELOPER, HELPER, FOUNDER] = [1, 2, 3, 4, 5, 6, 7, 8].map(uid);
let chain;
let db;
const q = async (sql, params = []) => (await db.query(sql, params)).rows;
const config = (key, value) => q('insert into public.system_config (key, value) values ($1, $2::jsonb) on conflict (key) do update set value = excluded.value', [key, JSON.stringify(value)]);
const reserve = async (id, usd) => {
  await db.exec("set request.jwt.claim.role = 'service_role'; set role service_role;");
  try { return (await q('select public.reserve_ai_spend($1, $2) as r', [id, usd]))[0].r; } finally { await db.exec('reset role; reset request.jwt.claim.role;'); }
};
const spent = (id, usd, at = 'now()') => q(`insert into public.ai_usage_events (user_id, feature, provider, model, estimated_cost_usd, ok, created_at)
  values ($1, 'narrative', 'p', 'm', $2, true, ${at})`, [id, usd]);
const money = (id, kind, cents, status = 'paid') => q(`insert into public.money_events (event_key, user_id, occurred_at, kind, amount_cents, description, status)
  values (gen_random_uuid()::text, $1, now(), $2, $3, 'a line', $4)`, [id, kind, cents, status]);

let shipped;
beforeAll(async () => {
  chain = await bootHostedChain();
  db = chain.db;
  shipped = (await q("select value from public.system_config where key = 'ai_account_day'"))[0]?.value;
  await db.exec(`insert into auth.users (id, email) values ${[NEW, OTHER, PAID, BACK, ADMIN, DEVELOPER, HELPER, FOUNDER].map((id) => `('${id}', '${id}@example.test')`).join(', ')};
    update public.profiles set role = 'admin' where id = '${ADMIN}'; update public.profiles set role = 'developer' where id = '${DEVELOPER}';
    update public.profiles set role = 'support' where id = '${HELPER}'; update public.profiles set tier = 'premium' where id = '${FOUNDER}';`);
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); });
beforeEach(async () => {
  await db.exec('truncate public.ai_usage_events; truncate public.ai_spend_reservations; truncate public.money_events;');
  await config('ai_spend_cap', { daily_usd: 100, monthly_usd: 1000, enabled: true });
  await config('ai_account_day', { unpaid_usd: 4, paid_usd: 20 });
});

it('the chain replays with 247; the only statements that raise are PGlite lacking pg_cron', () => {
  expect(chain.files.some((f) => f.startsWith('247_'))).toBe(true);
  expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
  expect(shipped.unpaid_usd).toBeGreaterThan(0);
  expect(shipped.paid_usd).toBeGreaterThan(shipped.unpaid_usd);
});

describe("an account's own day", () => {
  it('what it spent today and what it now asks for stay under its own number, and another account is not touched by it', async () => {
    await spent(NEW, 3);
    expect(await reserve(NEW, 0.5)).toMatchObject({ allowed: true });
    expect(await reserve(NEW, 0.6)).toMatchObject({ allowed: false, reservation_id: null });
    expect(await reserve(OTHER, 3.9)).toMatchObject({ allowed: true });
  });

  it('two runs at once are counted together; one given back is free again, and one that lapsed no longer counts', async () => {
    const first = await reserve(NEW, 3);
    expect(first.allowed).toBe(true);
    expect((await reserve(NEW, 3)).allowed).toBe(false);
    await q('select public.release_ai_spend_reservation($1)', [first.reservation_id]);
    expect((await reserve(NEW, 3)).allowed).toBe(true);
    await q("update public.ai_spend_reservations set expires_at = now() - interval '1 minute'");
    expect((await reserve(NEW, 3)).allowed).toBe(true);
  });

  it('it is a day: what was spent before today does not count', async () => {
    await spent(NEW, 50, "date_trunc('day', now() at time zone 'UTC') at time zone 'UTC' - interval '1 second'");
    expect((await reserve(NEW, 3)).allowed).toBe(true);
  });

  it('an account that has paid has the second number', async () => {
    await money(PAID, 'credit_pack', 500);
    await spent(PAID, 15);
    expect((await reserve(PAID, 4)).allowed).toBe(true);
    expect((await reserve(PAID, 2)).allowed).toBe(false);
    // Another's payment is another's: this account has the first number still.
    expect((await reserve(NEW, 5)).allowed).toBe(false);
  });

  it('a developer and an admin have the second number; a helper and a plan given have the first', async () => {
    for (const id of [ADMIN, DEVELOPER]) expect((await reserve(id, 15)).allowed, id).toBe(true);
    for (const id of [ADMIN, DEVELOPER]) expect((await reserve(id, 6)).allowed, id).toBe(false);
    for (const id of [HELPER, FOUNDER]) expect((await reserve(id, 5)).allowed, id).toBe(false);
  });

  it('a refusal says whose day was full: the account\'s own only where the site had room', async () => {
    expect((await reserve(NEW, 1)).reason).toBeNull();
    expect((await reserve(NEW, 3.5)).reason).toBe('account_day');
    await spent(OTHER, 98);
    expect((await reserve(NEW, 3.5)).reason).toBe('site');
    await config('ai_spend_cap', { daily_usd: 1000, monthly_usd: 100, enabled: true });
    expect((await reserve(NEW, 3.5)).reason).toBe('site');
  });

  it('money given back, money paid out to it, and a line of nothing are no payment', async () => {
    await money(BACK, 'credit_pack', 500, 'refunded');
    await money(BACK, 'subscription_start', 0);
    await money(BACK, 'seat_transfer_payout', 900);
    await money(BACK, 'seat_buyback', 900);
    await money(BACK, 'refund_note', 500);
    expect((await reserve(BACK, 5)).allowed).toBe(false);
    expect((await reserve(BACK, 3)).allowed).toBe(true);
  });

  it('the two numbers are read from their row at each call; without the row there is still a number', async () => {
    await config('ai_account_day', { unpaid_usd: 1, paid_usd: 20 });
    expect((await reserve(NEW, 1.5)).allowed).toBe(false);
    await q("delete from public.system_config where key = 'ai_account_day'");
    expect((await reserve(NEW, 90)).allowed).toBe(false);
  });
});

describe("the site's own day stands", () => {
  it('it refuses an account whose own day is free, and the month does', async () => {
    await spent(OTHER, 99);
    expect((await reserve(NEW, 2)).allowed).toBe(false);
    await config('ai_spend_cap', { daily_usd: 1000, monthly_usd: 100, enabled: true });
    expect((await reserve(NEW, 2)).allowed).toBe(false);
    expect((await reserve(NEW, 0.5)).allowed).toBe(true);
  });

  it('the operator\'s switch off holds nothing back, and says the same things', async () => {
    await config('ai_spend_cap', { daily_usd: 100, monthly_usd: 1000, enabled: false });
    const r = await reserve(NEW, 90);
    expect(r).toMatchObject({ allowed: true, enabled: false, reservation_id: null });
    expect(Object.keys(r).sort()).toEqual(['allowed', 'daily_cap', 'daily_spend', 'enabled', 'monthly_cap', 'monthly_spend', 'reservation_id']);
  });
});

it('the server alone reserves, and no page reads the two numbers', async () => {
  const may = (role) => q(`select has_function_privilege('${role}', 'public.reserve_ai_spend(uuid,numeric)', 'execute') as x`).then((r) => r[0].x);
  expect([await may('service_role'), await may('authenticated'), await may('anon')]).toEqual([true, false, false]);
  for (const role of ['anon', 'authenticated']) {
    await db.exec(`set role ${role}`);
    try { expect(await q("select value from public.system_config where key = 'ai_account_day'")).toEqual([]); } finally { await db.exec('reset role'); }
  }
});

it("an account's own day is read by its own rows, by the plan", async () => {
  await db.exec(`insert into auth.users (id) select ('24700000-0000-4000-8000-' || lpad((1000 + g)::text, 12, '0'))::uuid from generate_series(1, 2000) g;
    insert into public.ai_usage_events (user_id, feature, provider, model, estimated_cost_usd, ok)
      select ('24700000-0000-4000-8000-' || lpad((1000 + g)::text, 12, '0'))::uuid, 'narrative', 'p', 'm', 0.01, true from generate_series(1, 2000) g;
    analyze public.ai_usage_events;`);
  const plan = (await q(`explain select sum(estimated_cost_usd) from public.ai_usage_events
    where user_id = '${NEW}' and created_at >= date_trunc('day', now())`)).map((r) => r['QUERY PLAN']).join('\n');
  expect(plan).toContain('ai_usage_events_user_created_idx');
});
