/** @vitest-environment jsdom */
/**
 * keptAsWrittenAndAsRemoved.pglite.test.js: migration 242, on the WHOLE chain as the hosted platform runs it
 * (tests/security/hostedDefaultHarness.js), each write the one the page itself makes.
 *
 *   1. A closed account's name and address stay removed, whatever the sign-in
 *      service writes afterwards.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { bootHostedChain, ENVIRONMENTAL_FAILURE, MIGRATIONS_DIR, migrationFiles } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const uid = (n) => `24200000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [MAKER, CLOSED] = [1, 2].map(uid);
let chain;
let db;
const q = async (sql, params = []) => (await db.query(sql, params)).rows;
const as = async (role, id, sql, params) => {
  await db.exec(`set test.uid = '${id ?? ''}'; set request.jwt.claim.role = '${role}'; set role ${role};`);
  try { return await q(sql, params); } finally { await db.exec('reset role; reset request.jwt.claim.role; reset test.uid;'); }
};
const profileOf = async (id) => (await q('select display_name as name, email, avatar_url as picture from public.profiles where id = $1', [id]))[0];
const GOOGLE = { full_name: 'Ann Example', picture: 'https://pictures.example/ann.jpg' };

beforeAll(async () => {
  chain = await bootHostedChain();
  db = chain.db;
  await db.exec(`insert into auth.users (id, email, raw_user_meta_data) values
      ('${MAKER}', 'maker@example.test', '{}'), ('${CLOSED}', 'closed@example.test', '${JSON.stringify(GOOGLE)}');
    update public.profiles set tier = 'premium' where id = '${MAKER}';`);
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); });

it('the chain replays with 242; the only statements that raise are PGlite lacking pg_cron', () => {
  expect(chain.files.some((f) => f.startsWith('242_'))).toBe(true);
  expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
});

describe('what a person removed stays removed', () => {
  it('a closed account\'s name and address, through the whole closing', async () => {
    expect((await profileOf(CLOSED)).name, 'the account had a name').toBe('Ann Example');
    await q("insert into public.deletion_requests (user_id, email, status, requested_at) values ($1, 'closed@example.test', 'requested', now() - interval '8 days')", [CLOSED]);
    await as('service_role', null, 'select public.process_account_deletions(null, 7, 500)');
    expect(await profileOf(CLOSED)).toMatchObject({ name: null, email: null });
    await q("update auth.users set email = 'a-word-in-place-of-the-address' where id = $1", [CLOSED]);
    await q("update auth.users set raw_user_meta_data = '{}' where id = $1", [CLOSED]);
    expect(await profileOf(CLOSED)).toMatchObject({ name: null, email: null });
  });
  it('an account closed before 242 whose name came back: 242 clears it once, and touches no open account', async () => {
    const once = readFileSync(join(MIGRATIONS_DIR, migrationFiles().find((f) => f.startsWith('242_'))), 'utf8').match(/^update public\.profiles set [^;]*;/m);
    expect(once, 'the statement is found').not.toBe(null);
    await q("update public.profiles set display_name = 'Ann Example', email = 'a-word' where id = $1", [CLOSED]);
    const open = await q('select id, display_name, email from public.profiles where deleted_at is null order by id');
    await db.exec(once[0]);
    expect(await profileOf(CLOSED)).toMatchObject({ name: null, email: null });
    expect(await q('select id, display_name, email from public.profiles where deleted_at is null order by id')).toEqual(open);
    expect(open.length).toBeGreaterThan(0);
  });
});