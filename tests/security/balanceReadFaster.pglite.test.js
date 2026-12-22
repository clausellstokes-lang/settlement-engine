/**
 * balanceReadFaster.pglite.test.js: migration 245, on the WHOLE chain as the hosted platform runs it
 * (tests/security/hostedDefaultHarness.js). Two things are held:
 *   1. the same answers: 400 random runs of grants and spends, from a fixed seed, answered by the chain's own functions and by the
 *      text of 110 and 192, compared letter for letter, with every row they leave behind;
 *   2. the reads: a balance and a spend read the asked account's own rows alone, counted by Postgres itself, never by a clock.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { bootHostedChain, ENVIRONMENTAL_FAILURE, MIGRATIONS_DIR } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const RUNS = 400;
const SEED = 245;
const FEATURES = ['chronicle', 'narrative', 'dailyLife', 'progression', 'narrative_fast', 'dailyLife_fast', 'progression_fast', 'analysis',
  'brief', 'interpret', 'parley', 'customContent', 'styleOverhaul', 'constructSettlement', 'constructRealm', 'autonomy', 'unknown'];

let chain;
let db;
const q = async (sql, params = []) => (await db.query(sql, params)).rows;
const uuid = (family, n) => `24500000-0000-4000-${family}-${String(n).padStart(12, '0')}`;

/** A function's definition as one file states it: its create line to the end of its body. */
function statedIn(file, name) {
  const m = readFileSync(join(MIGRATIONS_DIR, file), 'utf8')
    .match(new RegExp(`^create or replace function public\\.${name}\\b[\\s\\S]*?\\$\\$;`, 'm'));
  if (!m) throw new Error(`${file} states no ${name}`);
  return m[0];
}

/** mulberry32: the same numbers for the same seed, everywhere. */
function numbers(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The steps of one run, drawn before anything is asked, so both passes walk the same ones. */
function stepsOf(run) {
  const next = numbers(SEED * 100_003 + run);
  const pick = (list) => list[Math.floor(next() * list.length)];
  const steps = [];
  const count = 5 + Math.floor(next() * 8);
  for (let i = 0; i < count; i += 1) {
    const d = next();
    if (i === 0 || d < 0.3) {
      steps.push({ do: 'grant', amount: 1 + Math.floor(next() * 14), source: pick(['purchase', 'monthly_allowance', 'promo']), days: pick([null, null, -1, 3, 30, 30]) });
    } else if (d < 0.78) steps.push({ do: 'spend', feature: pick(FEATURES), profile: pick([null, null, 'standard']), tier: pick([null, null, 'master', 'other']) });
    else if (d < 0.85) steps.push({ do: 'bare spend', amount: 1 + Math.floor(next() * 3), elevated: next() < 0.3 });
    else if (d < 0.93) steps.push({ do: 'expire', nth: Math.floor(next() * 4) });
    else steps.push({ do: 'refund' });
  }
  const standing = next();
  return { steps, staff: standing < 0.04, closed: standing > 0.97 };
}

const asAccount = (id) => `set request.jwt.claim.sub = '${id}'; set request.jwt.claim.role = 'authenticated'; set role authenticated;`;
const AS_SERVER = "reset role; set request.jwt.claim.sub = ''; set request.jwt.claim.role = 'service_role';";

/**
 * One run, for one account: what each step answered, then every row the account is left with, ids read as places. It walks inside the
 * database, one call a run; each step's rows are given the step's own minute, so no two rows of an account share an instant.
 */
const WALK_SQL = `create function pg_temp.walk(who uuid, steps jsonb, staff boolean, closed boolean) returns jsonb language plpgsql as $walk$
declare
  s jsonb; a jsonb; last uuid; said text; told jsonb := '[]'; i integer := -1; n integer := jsonb_array_length(steps);
  minute constant timestamptz := '2026-01-01'; line constant timestamptz := '2026-02-01';
begin
  update public.profiles set role = case when staff then 'admin' else 'user' end where id = who;
  update public.credit_ledger set created_at = minute - interval '1 minute' where user_id = who;
  update public.credit_transactions set created_at = minute - interval '1 minute' where user_id = who;
  for s in select value from jsonb_array_elements(steps) loop
    i := i + 1;
    if s->>'do' = 'grant' then
      insert into public.credit_ledger (user_id, kind, amount, source, expires_at)
        values (who, 'grant', (s->>'amount')::int, s->>'source', now() + make_interval(days => (s->>'days')::int));
    elsif s->>'do' = 'bare spend' then
      insert into public.credit_ledger (user_id, kind, amount, source, metadata)
        values (who, 'spend', (s->>'amount')::int, 'narrative', case when (s->>'elevated')::boolean then '{"elevated":true}'::jsonb else '{}'::jsonb end);
    elsif s->>'do' = 'expire' then
      update public.credit_ledger set expires_at = now() - interval '1 minute' where id =
        (select id from public.credit_ledger where user_id = who and kind = 'grant' order by created_at, id offset (s->>'nth')::int limit 1);
    elsif s->>'do' = 'refund' then
      if last is not null then
        begin told := told || to_jsonb(public.refund_credits(last, null));
        exception when others then told := told || to_jsonb(sqlerrm); end;
      end if;
    else
      if closed and i = n - 1 then update public.profiles set banned_at = now() where id = who; end if;
      perform set_config('request.jwt.claim.sub', who::text, true), set_config('request.jwt.claim.role', 'authenticated', true), set_config('role', 'authenticated', true);
      begin
        a := public.spend_credits(s->>'feature', s->>'profile', s->>'tier');
        last := coalesce((a->>'spend_id')::uuid, last);
        told := told || jsonb_build_array(a - 'spend_id', a ? 'spend_id');
      exception when others then told := told || to_jsonb(sqlstate || ' ' || sqlerrm); end;
      told := told || to_jsonb(public.get_credit_balance(who));
      perform set_config('role', 'none', true), set_config('request.jwt.claim.sub', '', true), set_config('request.jwt.claim.role', 'service_role', true);
    end if;
    told := told || to_jsonb(public.get_credit_balance(who));
    update public.credit_ledger set created_at = minute + make_interval(mins => i) where user_id = who and created_at > line;
    update public.credit_transactions set created_at = minute + make_interval(mins => i) where user_id = who and created_at > line;
  end loop;
  return (with l as (
      select x.*, row_number() over (partition by x.kind order by x.created_at, x.id) as place from public.credit_ledger x where x.user_id = who)
    select jsonb_build_object('told', told,
      'ledger', (select jsonb_agg(jsonb_build_array(l.kind, l.place, l.amount, l.source, l.metadata - 'refund_of') order by l.kind, l.place) from l),
      'taken', (select jsonb_agg(jsonb_build_array(p.place, g.place, c.amount) order by p.place, g.place)
                  from public.credit_spend_allocations c join l p on p.id = c.spend_id join l g on g.id = c.grant_id),
      'listed', (select jsonb_agg(jsonb_build_array(t.amount, t.reason) order by t.created_at, t.id) from public.credit_transactions t where t.user_id = who),
      'shown', (select credits from public.profiles where id = who)));
end $walk$;`;

beforeAll(async () => {
  chain = await bootHostedChain();
  db = chain.db;
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); });

describe('245: the answers', () => {
  it(`are the same, letter for letter, over ${RUNS} random runs of grants and spends`, async () => {
    await db.exec(WALK_SQL);
    const standing = await q("select pg_get_functiondef(oid) as text from pg_proc where pronamespace = 'public'::regnamespace and proname in ('get_credit_balance', 'spend_credits')");
    expect(standing).toHaveLength(2);
    const passes = [];
    for (const [pass, family] of [['the chain', 'a000'], ['110 and 192', 'b000']]) {
      if (pass !== 'the chain') {
        await db.exec(statedIn('110_restrict_get_credit_balance_to_owner.sql', 'get_credit_balance'));
        await db.exec(statedIn('192_tier_credit_multiplier.sql', 'spend_credits'));
      }
      await db.exec(`${AS_SERVER} insert into auth.users (id, email) select ('24500000-0000-4000-${family}-' || lpad(n::text, 12, '0'))::uuid, '${family}' || n || '@example.test' from generate_series(0, ${RUNS - 1}) n;`);
      const answers = [];
      for (let run = 0; run < RUNS; run += 1) {
        const { steps, staff, closed } = stepsOf(run);
        answers.push((await q('select pg_temp.walk($1, $2::jsonb, $3, $4) as a', [uuid(family, run), JSON.stringify(steps), staff, closed]))[0].a);
      }
      passes.push(answers);
    }
    for (const { text } of standing) await db.exec(text);
    const [now, stated] = passes;
    for (let run = 0; run < RUNS; run += 1) expect(now[run], `run ${run}`).toEqual(stated[run]);
    // the runs hold every kind of answer, so the comparison is of something
    const said = JSON.stringify(now);
    for (const kind of ['"ok":true', '"insufficient_funds"', '"elevated":true', 'unknown feature', 'account is not active']) expect(said).toContain(kind);
    expect(now.filter((r) => (r.taken ?? []).some(([s], i, all) => all.findIndex(([t]) => t === s) !== i)).length, 'a spend taken from two grants').toBeGreaterThan(20);
  }, PGLITE_BOOT_TIMEOUT_MS);
});

describe('245: the reads of a balance and of a spend', () => {
  const ASKED = uuid('8000', 1);
  const READS = `select coalesce(sum(seq_tup_read), 0)::int as walked, coalesce(sum(seq_tup_read + coalesce(idx_tup_fetch, 0)), 0)::int as read
    from pg_stat_xact_user_tables where relname in ('credit_ledger', 'credit_spend_allocations')`;

  /** What one question reads of the two tables, inside a transaction that is taken back. */
  async function readsOf(sql) {
    await db.exec('begin');
    try {
      await db.exec(asAccount(ASKED));
      const [before] = await q(READS);
      const [{ a }] = await q(sql);
      const [after] = await q(READS);
      return { a, walked: after.walked - before.walked, read: after.read - before.read };
    } finally { await db.exec(`rollback; ${AS_SERVER}`); }
  }
  /** `count` accounts, each with one grant and `spends` spends taken from it. */
  async function others(from, count, spends) {
    // the crowd is laid without the trigger that adds up each grant; it stands again before anything is asked
    await db.exec(`alter table public.credit_spend_allocations disable trigger trg_allocation_within_grant;
      insert into auth.users (id, email) select ('24500000-0000-4000-9000-' || lpad(n::text, 12, '0'))::uuid, 'o' || n || '@example.test' from generate_series(${from}, ${from + count - 1}) n;
      insert into public.credit_ledger (user_id, kind, amount, source) select ('24500000-0000-4000-9000-' || lpad(n::text, 12, '0'))::uuid, 'grant', 1000, 'purchase' from generate_series(${from}, ${from + count - 1}) n;
      with s as (insert into public.credit_ledger (user_id, kind, amount, source)
        select ('24500000-0000-4000-9000-' || lpad(n::text, 12, '0'))::uuid, 'spend', 1, 'narrative' from generate_series(${from}, ${from + count - 1}) n, generate_series(1, ${spends}) returning id, user_id)
      insert into public.credit_spend_allocations (spend_id, grant_id, amount)
        select s.id, g.id, 1 from s join public.credit_ledger g on g.user_id = s.user_id and g.source = 'purchase' and g.kind = 'grant';
      alter table public.credit_spend_allocations enable trigger trg_allocation_within_grant;
      analyze public.credit_ledger; analyze public.credit_spend_allocations;`);
  }

  beforeAll(async () => {
    await db.exec(`insert into auth.users (id, email) values ('${ASKED}', 'asked@example.test');
      insert into public.credit_ledger (user_id, kind, amount, source, created_at) select '${ASKED}', 'grant', 100, 'purchase', timestamptz '2026-01-01' + make_interval(mins => n) from generate_series(1, 4) n;
      -- old spends that name no grant
      insert into public.credit_ledger (user_id, kind, amount, source) select '${ASKED}', 'spend', 1, 'narrative' from generate_series(1, 200);`);
    for (let i = 0; i < 12; i += 1) {
      await db.exec(asAccount(ASKED));
      await db.query("select public.spend_credits('narrative')");
      await db.exec(AS_SERVER);
    }
    await others(1, 400, 10);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('the chain replays with 245; the only statements that raise are PGlite lacking pg_cron', () => {
    expect(chain.files.some((f) => f.startsWith('245_'))).toBe(true);
    expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
  });

  it.each(['force_custom_plan', 'force_generic_plan'])('are the asked account\'s own rows, and stay so as the others grow: %s', async (mode) => {
    await db.exec(`set plan_cache_mode = ${mode}; discard plans;`);
    try {
      const balance = `select public.get_credit_balance('${ASKED}') as a`;
      const spend = "select public.spend_credits('narrative') - 'spend_id' as a";
      const first = { balance: await readsOf(balance), spend: await readsOf(spend) };
      expect(first.balance.a).toBe((await q('select credits as n from public.profiles where id = $1', [ASKED]))[0].n);
      expect(first.spend.a.ok).toBe(true);
      expect(Math.min(first.balance.read, first.spend.read), 'the counter counts').toBeGreaterThan(12);
      expect({ balance: first.balance.walked, spend: first.spend.walked }).toEqual({ balance: 0, spend: 0 });
      await others(mode === 'force_custom_plan' ? 1001 : 2001, 400, 10);
      const then = { balance: await readsOf(balance), spend: await readsOf(spend) };
      expect(then).toEqual(first);
    } finally { await db.exec('reset plan_cache_mode; discard plans;'); }
  }, PGLITE_BOOT_TIMEOUT_MS);
});
