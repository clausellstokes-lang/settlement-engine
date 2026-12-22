/**
 * makersKeyFromTheVault.pglite.test.js: migration 251, on the WHOLE chain as the hosted platform runs it
 * (tests/security/hostedDefaultHarness.js, whose vault holds the platform's one view as a table). The word that seals a maker's own key is
 * read from the vault's entry first, the setting second; no word and no key is ever in an answer to a page or in an error's words.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { bootHostedChain, ENVIRONMENTAL_FAILURE } from './hostedDefaultHarness.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const MAKER = '25100000-0000-4000-8000-000000000001';
const ENTRY = 'surveyor_byok_secret';
const [KEY, VAULT_WORD, SETTING_WORD] = ['the-key-of-the-test', 'the word of the vault', 'the word of the setting'];
let chain;
let db;
/** Everything Postgres says while a case runs: each error's every field, and each notice. */
let said = [];
const q = async (sql, params = []) => (await db.query(sql, params, { onNotice: (n) => said.push(JSON.stringify(n)) })).rows;
const as = async (role, sql, params) => {
  await db.exec(`set test.uid = '${role === 'authenticated' ? MAKER : ''}'; set request.jwt.claim.role = '${role}'; set role ${role};`);
  try { return Object.values((await q(sql, params))[0])[0]; } catch (e) {
    said.push([e.message, e.detail, e.hint, e.where, e.internalQuery].join(' '));
    return `refused: ${e.message}`;
  } finally { await db.exec('reset role; reset request.jwt.claim.role; reset test.uid;'); }
};
const save = () => as('authenticated', "select public.surveyor_byok_set('anthropic', $1)", [KEY]);
const open = () => as('service_role', "select public.surveyor_byok_get($1, 'anthropic')", [MAKER]);
const entry = async (word) => {
  await db.query('delete from vault.decrypted_secrets where name = $1', [ENTRY]);
  if (word != null) await db.query('insert into vault.decrypted_secrets (name, decrypted_secret) values ($1, $2)', [ENTRY, word]);
};
const setting = (word) => db.query("select set_config('app.settings.byok_secret', $1, false)", [word ?? '']);

beforeAll(async () => {
  chain = await bootHostedChain();
  db = chain.db;
  await db.exec(`insert into auth.users (id, email) values ('${MAKER}', 'maker@example.test');
    update public.profiles set is_founder = true, tier = 'premium' where id = '${MAKER}';
    insert into vault.decrypted_secrets (name, decrypted_secret) values ('another entry', 'another word');`);
}, PGLITE_BOOT_TIMEOUT_MS);
beforeEach(async () => { said = []; await db.exec('delete from public.surveyor_byok_keys;'); await entry(null); await setting(null); });
afterAll(async () => { await db?.close(); });

const quiet = async () => {
  // the catch is shown live first: a notice raised now is heard
  await q("do $$ begin raise notice 'zq listening'; end $$");
  for (const word of [KEY, VAULT_WORD, SETTING_WORD]) expectAbsentWithAnchor(said.join('\n'), word, 'zq listening');
};

describe('251: the word that seals a maker\'s own key', () => {
  it('the chain replays with 251; the only statements that raise are PGlite lacking pg_cron', () => {
    expect(chain.files.some((f) => f.startsWith('251_'))).toBe(true);
    expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
  });

  it('the vault\'s entry alone: a key is saved and opened', async () => {
    await entry(VAULT_WORD);
    expect(await save()).toBe(true);
    expect(await open()).toMatchObject({ key: KEY });
    await quiet();
  });

  it('the entry comes before the setting: what was saved with both opens with the entry alone', async () => {
    await entry(VAULT_WORD); await setting(SETTING_WORD);
    expect(await save()).toBe(true);
    await setting(null);
    expect(await open()).toMatchObject({ key: KEY });
    await quiet();
  });

  it.each([['no entry', null], ['an empty entry', '  ']])('%s: the setting is read', async (_, word) => {
    await entry(word); await setting(SETTING_WORD);
    expect(await save()).toBe(true);
    expect(await open()).toMatchObject({ key: KEY });
    await setting(null);
    expect(await save()).toMatch(/^refused: BYOK is not configured/);
    await quiet();
  });

  it('where no vault stands the setting is read, and without it a key is refused', async () => {
    await db.exec('alter schema vault rename to vault_away;');
    try {
      expect(await save()).toBe('refused: BYOK is not configured (app.settings.byok_secret unset)');
      await setting(SETTING_WORD);
      expect(await save()).toBe(true);
      expect(await open()).toMatchObject({ key: KEY });
    } finally { await db.exec('alter schema vault_away rename to vault;'); }
    await quiet();
  });

  it('a vault that cannot be read refuses, whatever the setting holds, and the refusal says no word of it', async () => {
    await setting(SETTING_WORD);
    await db.exec(`alter table vault.decrypted_secrets rename to away;
      create view vault.decrypted_secrets as select name, (decrypted_secret || (1 / 0)::text) as decrypted_secret from vault.away;`);
    await db.query('insert into vault.away (name, decrypted_secret) values ($1, $2)', [ENTRY, VAULT_WORD]);
    try {
      expect(await save()).toBe('refused: BYOK is not configured (the vault could not be read)');
    } finally { await db.exec('drop view vault.decrypted_secrets; alter table vault.away rename to decrypted_secrets;'); }
    await quiet();
  });

  it('a key saved under the setting\'s word is refused aloud under another word, and opens when the entry holds the same', async () => {
    await setting(SETTING_WORD);
    expect(await save()).toBe(true);
    await entry(VAULT_WORD);
    expect(await open()).toMatch(/^refused: /);
    await entry(SETTING_WORD); await setting(null);
    expect(await open()).toMatchObject({ key: KEY });
    await quiet();
  });

  it('no role can ask for the word; the key is opened for the server alone', async () => {
    await entry(VAULT_WORD);
    expect(await save()).toBe(true);
    for (const role of ['anon', 'authenticated', 'service_role']) expect(await as(role, 'select public._surveyor_byok_secret()'), role).toMatch(/^refused: permission denied/);
    expect(await open()).toMatchObject({ key: KEY });
    for (const role of ['anon', 'authenticated']) {
      expect(await as(role, "select public.surveyor_byok_get($1, 'anthropic')", [MAKER])).toMatch(/^refused: permission denied/);
    }
    await quiet();
  });
});
