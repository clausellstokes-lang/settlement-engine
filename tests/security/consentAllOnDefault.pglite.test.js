/**
 * tests/security/consentAllOnDefault.pglite.test.js: migration 267 on the whole chain.
 * A NEW ACCOUNT STARTS WITH ALL THREE SWITCHES ON, and no account opened before it is touched: neither the row nobody chose (told "off until you turn
 * it on") nor the row with a person's own choice. Accounts are made as the sign-up makes them, by a row in auth.users; choices go through the
 * browser's own call, set_my_telemetry_consent.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { chainDb, MIGRATIONS_DIR, splitStatements } from './migrationChainPglite.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const SQL = readFileSync(join(MIGRATIONS_DIR, '267_consent_all_on_default.sql'), 'utf8');

const id = (/** @type {number} */ n) => `c267c267-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [OLD, CHOSE_ON, CHOSE_OFF, FRESH, AFTER_ROLLBACK] = [1, 2, 3, 4, 5].map(id);
const BEFORE_267 = { essential: true, research: false, ai_prose: false };
const ALL_ON = { essential: true, research: true, ai_prose: false, market: true };

describe('267: a new account starts with all three switches on', () => {
  /** @type {any} */ let db;
  /** @type {any[]} */ let rowsBefore;
  const q = async (/** @type {string} */ sql, /** @type {any[]} */ params = []) => (await db.query(sql, params)).rows;
  const signUp = (/** @type {string} */ u) => q('insert into auth.users (id, email) values ($1, $2)', [u, `${u}@example.test`]);
  const row = async (/** @type {string} */ u) => (await q('select telemetry_consent as c from public.profiles where id = $1', [u]))[0].c;
  const rows = () => q('select id, telemetry_consent, updated_at::text as at from public.profiles order by id');
  const records = async (/** @type {string} */ u) => q('select consent_key, prior_value, new_value, consent_model_version as v, source from public.consent_change_records where user_id = $1 order by consent_key', [u]);
  const choose = async (/** @type {string} */ u, /** @type {object} */ consent) => {
    await db.exec(`set test.uid = '${u}'; set role authenticated;`);
    try { await q('select public.set_my_telemetry_consent($1, $2::jsonb, $3)', [u, JSON.stringify(consent), 'account']); } finally { await db.exec("reset role; set test.uid = '';"); }
  };
  const run = async (/** @type {string} */ sql) => { for (const s of splitStatements(sql)) await db.exec(s); };

  beforeAll(async () => {
    ({ db } = await chainDb({ through: 266 }));
    for (const u of [OLD, CHOSE_ON, CHOSE_OFF]) await signUp(u);
    await choose(CHOSE_ON, { v: 3, ...ALL_ON });
    await choose(CHOSE_OFF, { v: 3, essential: false, research: false, ai_prose: false, market: false });
    rowsBefore = await rows();
    await run(SQL);
  }, PGLITE_BOOT_TIMEOUT_MS);
  afterAll(async () => { await db?.close(); });

  it('CONTROL: the accounts of before stood as the old default and the two choices have them', () => {
    expect(rowsBefore.map((r) => r.telemetry_consent)).toEqual([
      BEFORE_267, { v: 3, ...ALL_ON }, { v: 3, essential: false, research: false, ai_prose: false, market: false },
    ]);
  });

  it('rewrites no row that stood, letter for letter, and writes no line into anybody\'s history', async () => {
    const was = await records(CHOSE_ON);
    await run(SQL); // and a second time
    expect((await rows()).filter((r) => rowsBefore.some((b) => b.id === r.id))).toEqual(rowsBefore);
    expect(await records(OLD)).toEqual([]);
    expect(await records(CHOSE_ON)).toEqual(was);
  });

  it('a new account has all three on, with no stamp of a choice and no line of history', async () => {
    await signUp(FRESH);
    expect(await row(FRESH)).toEqual(ALL_ON);
    expect(await records(FRESH)).toEqual([]);
  });

  it('what a new account turns off is recorded as its own change, from on to off', async () => {
    await choose(FRESH, { v: 4, essential: true, research: false, ai_prose: false, market: false });
    expect(await row(FRESH)).toEqual({ v: 4, essential: true, research: false, ai_prose: false, market: false });
    expect(await records(FRESH)).toEqual([
      { consent_key: 'market', prior_value: true, new_value: false, v: 4, source: 'account' },
      { consent_key: 'research', prior_value: true, new_value: false, v: 4, source: 'account' },
    ]);
  });

  it('the rollback the file prints sets the default of before', async () => {
    const line = SQL.match(/@rollback: `([^`]+)`/)?.[1];
    expect(line).toContain('set default');
    await run(String(line));
    await signUp(AFTER_ROLLBACK);
    expect(await row(AFTER_ROLLBACK)).toEqual(BEFORE_267);
  });
});
