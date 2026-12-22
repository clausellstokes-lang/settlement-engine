/**
 * hashAndSealFindTheirExtension.pglite.test.js: migration 241, on the WHOLE chain as the hosted platform runs it
 * (tests/security/hostedDefaultHarness.js).
 *
 *   1. Each function that hashes or seals a word runs on its own road, with the extension in the schema the hosted platform
 *      keeps it in, and once more with it in public.
 *   2. The staff's report of a configuration returns the type it declares.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootHostedChain, ENVIRONMENTAL_FAILURE } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const [ANNA, FOUNDER, CASE] = [1, 2, 3].map((n) => `24100000-0000-4000-8000-${String(n).padStart(12, '0')}`);
let chain;
let db;
const q = async (sql, params = []) => (await db.query(sql, params)).rows;
const as = async (role, uid, sql, params) => {
  await db.exec(`set test.uid = '${uid ?? ''}'; set request.jwt.claim.role = '${role}'; set role ${role};`);
  try { return Object.values((await q(sql, params))[0])[0]; } finally { await db.exec('reset role; reset request.jwt.claim.role; reset test.uid;'); }
};
const server = (sql, params) => as('service_role', null, sql, params);

beforeAll(async () => {
  chain = await bootHostedChain();
  db = chain.db;
  await db.exec(`set app.settings.byok_secret = 'a passphrase of the test';
    insert into auth.users (id, email) values ('${ANNA}', 'anna@example.test'), ('${FOUNDER}', 'founder@example.test');
    update public.profiles set is_founder = true, tier = 'premium' where id = '${FOUNDER}';
    insert into public.founder_transfer_cases (id, seat_id, from_user, to_email_lower, state) values ('${CASE}', 1, '${FOUNDER}', 'nominee@example.test', 'initiated');`);
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); });

describe('the chain with 241', () => {
  it('replays; the only statements that raise are PGlite lacking pg_cron', () => {
    expect(chain.files.some((f) => f.startsWith('241_'))).toBe(true);
    expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
  });
});

describe('the functions that hash or seal a word', () => {
  for (const schema of ['extensions', 'public']) {
    describe(`with the extension in ${schema}`, () => {
      beforeAll(async () => {
        await db.exec(`alter extension pgcrypto set schema ${schema}; delete from public.security_answers; delete from public.surveyor_byok_keys;`);
        expect(await q("select n.nspname as at from pg_extension e join pg_namespace n on n.oid = e.extnamespace where e.extname = 'pgcrypto'")).toEqual([{ at: schema }]);
      });
      it('two recovery answers are saved, neither as it was written, and each is known again', async () => {
        await as('authenticated', ANNA, "select public.set_my_security_answers('first_pet', 'Rex the dog', 'first_school', 'Hill Road')");
        const rows = await q('select slot, answer_hash as h from public.security_answers where user_id = $1 order by slot', [ANNA]);
        expect(rows.map((r) => r.slot)).toEqual([1, 2]);
        for (const { h } of rows) {
          expect(h).toMatch(/\S{20,}/);
          expect(h).not.toMatch(/rex|hill/i); // anchored: the same hash is found written on the line above
        }
        const said = (slot, answer) => server('select public.verify_recovery_answer($1, $2::smallint, $3)', ['anna@example.test', slot, answer]);
        expect([await said(1, 'Rex the dog'), await said(2, 'Hill Road'), await said(1, 'Hill Road'), await said(2, 'Rex')]).toEqual([true, true, false, false]);
      });
      it('a provider key is sealed, and opened for the server alone', async () => {
        expect(await as('authenticated', FOUNDER, "select public.surveyor_byok_set('anthropic', 'key-of-the-test')")).toBe(true);
        const [{ kept }] = await q("select position(convert_to('key-of-the-test', 'UTF8') in ciphertext) as kept from public.surveyor_byok_keys where user_id = $1", [FOUNDER]);
        expect(kept, 'the stored key is not the key').toBe(0);
        expect(await server('select public.surveyor_byok_get($1, $2)', [FOUNDER, 'anthropic'])).toMatchObject({ key: 'key-of-the-test' });
      });
      it('a code for a seat\'s transfer and one for its buyback are given, kept by their hash, and taken once', async () => {
        for (const [give, take, givenTo] of [
          ["select public.issue_transfer_challenge($1, 'outgoing', 'initiate')", "select public.verify_transfer_challenge($1, 'outgoing', 'initiate', $2)", CASE],
          ['select public.issue_buyback_challenge($1)', 'select public.verify_buyback_challenge($1, $2)', FOUNDER],
        ]) {
          const { code } = await server(give, [givenTo]);
          expect(code, give).toMatch(/^\d{6}$/);
          expect(await server(take, [givenTo, code === '000000' ? '111111' : '000000']), take).toMatchObject({ ok: false });
          expect(await server(take, [givenTo, code]), take).toMatchObject({ ok: true });
          expect(await server(take, [givenTo, code]), take).toMatchObject({ ok: false });
        }
      });
    });
  }
});

describe('the staff\'s report of a configuration', () => {
  it('returns a row for each measure, in the type it declares', async () => {
    await q(`insert into public.analytics_events (seq, batch_id, event, consent_tier, props, created_at)
      select g, gen_random_uuid(), 'generation_completed', 'research', jsonb_build_object('config_signature', 'sig', 'institution_count', g, 'content_hash', 'h' || g), now() from generate_series(1, 5) g`);
    await db.exec("set request.jwt.claim.role = 'service_role'; set role service_role;");
    const rows = await q("select metric, n::int as n, mean::text as mean, p10::text as p10, p50::text as p50, p90::text as p90 from public.report_config_variance('sig') where n > 0").finally(() => db.exec('reset role; reset request.jwt.claim.role;'));
    expect(rows).toEqual([
      { metric: 'institution_count', n: 5, mean: '3.00', p10: '1.4', p50: '3', p90: '4.6' },
      { metric: 'samples', n: 5, mean: null, p10: null, p50: null, p90: null },
      { metric: 'distinct_content_hashes', n: 5, mean: null, p10: null, p50: null, p90: null },
    ]);
  });
});
