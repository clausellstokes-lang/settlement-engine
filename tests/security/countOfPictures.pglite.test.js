/**
 * countOfPictures.pglite.test.js: migration 249, on the WHOLE chain as the hosted platform runs it
 * (tests/security/hostedDefaultHarness.js; storage.objects is the harness's model of the platform's table, its rules the chain's own).
 * An account holds 300 files at most in each of the three buckets of pictures, and only an active account adds or changes one.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { bootHostedChain, ENVIRONMENTAL_FAILURE, MIGRATIONS_DIR } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const [ANNA, BERTA] = [1, 2].map((n) => `24900000-0000-4000-8000-${String(n).padStart(12, '0')}`);
const BUCKETS = ['gallery-images', 'map-backdrops', 'avatars'];
const RULES = ['pictures: a count for each account, changed', 'pictures: a count for each account, new'];
const MOST = 300;
let chain;
let db;
const folders = {};
const q = async (sql, params = []) => (await db.query(sql, params)).rows;
/** Runs one statement as the role; what it answers, or 'refused' where a rule or a grant refuses it. */
const as = async (role, uid, sql, params) => {
  await db.exec(`set test.uid = '${uid ?? ''}'; set request.jwt.claim.role = '${role}'; set role ${role};`);
  try { return (await q(sql, params)).length; } catch (e) {
    if (e.code !== '42501') throw e;
    return 'refused';
  } finally { await db.exec('reset role; reset request.jwt.claim.role; reset test.uid;'); }
};
const nameOf = (uid, bucket, n) => `${bucket === 'avatars' ? folders[uid] : uid}/${n}.webp`;
const add = (uid, bucket, n, name = nameOf(uid, bucket, n)) => as('authenticated', uid, 'insert into storage.objects (bucket_id, name, owner) values ($1, $2, $3)', [bucket, name, uid]);
const again = (uid, bucket, n) => as('authenticated', uid, `insert into storage.objects (bucket_id, name, owner) values ($1, $2, $3)
  on conflict (bucket_id, name) do update set metadata = '{"again":true}'::jsonb`, [bucket, nameOf(uid, bucket, n), uid]);
const lay = (uid, bucket, count) => q(`insert into storage.objects (bucket_id, name, owner) select $1, $2 || '/laid-' || n || '.webp', $3 from generate_series(1, $4::int) n`,
  [bucket, nameOf(uid, bucket, 0).split('/')[0], uid, count]);
const held = async (uid, bucket) => (await q('select count(*)::int as n from storage.objects where bucket_id = $1 and owner = $2', [bucket, uid]))[0].n;

beforeAll(async () => {
  chain = await bootHostedChain();
  db = chain.db;
  await db.exec(`grant select, insert, update, delete on storage.objects to anon, authenticated, service_role;
    create unique index storage_objects_bucket_name on storage.objects (bucket_id, name);
    insert into auth.users (id, email) values ('${ANNA}', 'anna@example.test'), ('${BERTA}', 'berta@example.test');`);
  for (const { id, k } of await q('select id, avatar_key::text as k from public.profiles')) folders[id] = k;
}, PGLITE_BOOT_TIMEOUT_MS);
beforeEach(async () => { await db.exec('delete from storage.objects; update public.profiles set banned_at = null;'); });
afterAll(async () => { await db?.close(); });

describe('249: a count of pictures an account', () => {
  it('the chain replays with 249; the only statements that raise are PGlite lacking pg_cron; two restrictive rules stand', async () => {
    expect(chain.files.some((f) => f.startsWith('249_'))).toBe(true);
    expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
    expect(await q("select policyname as rule, cmd, roles::text as roles from pg_policies where schemaname = 'storage' and permissive = 'RESTRICTIVE' order by 1"))
      .toEqual(RULES.map((rule, i) => ({ rule, cmd: ['UPDATE', 'INSERT'][i], roles: '{authenticated}' })));
  });

  it.each(BUCKETS)('%s: the 300th is taken and the next refused; one removed makes room for one', async (bucket) => {
    await lay(ANNA, bucket, MOST - 1);
    expect(await add(ANNA, bucket, 'a')).toBe(0);
    expect(await add(ANNA, bucket, 'b')).toBe('refused');
    expect(await held(ANNA, bucket)).toBe(MOST);
    expect(await as('authenticated', ANNA, 'delete from storage.objects where bucket_id = $1 and name = $2 returning name', [bucket, nameOf(ANNA, bucket, 'a')])).toBe(1);
    expect(await add(ANNA, bucket, 'b')).toBe(0);
    expect(await add(ANNA, bucket, 'c')).toBe('refused');
  });

  it('each account and each bucket has a count of its own', async () => {
    await lay(ANNA, 'gallery-images', MOST);
    expect(await add(ANNA, 'gallery-images', 'a')).toBe('refused');
    for (const bucket of BUCKETS) expect(await add(BERTA, bucket, 'a'), bucket).toBe(0);
    for (const bucket of BUCKETS.slice(1)) expect(await add(ANNA, bucket, 'a'), bucket).toBe(0);
  });

  it.each(BUCKETS)('%s: at the full count a stored file is written again, and none is added by it', async (bucket) => {
    await lay(ANNA, bucket, MOST - 1);
    expect(await add(ANNA, bucket, 'a')).toBe(0);
    expect(await again(ANNA, bucket, 'a')).toBe(0);
    expect(await as('authenticated', ANNA, "update storage.objects set metadata = '{}'::jsonb where bucket_id = $1 and name = $2 returning name", [bucket, nameOf(ANNA, bucket, 'a')])).toBe(1);
    expect(await again(ANNA, bucket, 'b')).toBe('refused');
    expect(await held(ANNA, bucket)).toBe(MOST);
  });

  it('a file does not pass from one full bucket into another', async () => {
    await lay(ANNA, 'gallery-images', MOST);
    expect(await add(ANNA, 'map-backdrops', 'a')).toBe(0);
    expect(await as('authenticated', ANNA, "update storage.objects set bucket_id = 'gallery-images' where bucket_id = 'map-backdrops' returning name")).toBe('refused');
  });

  it('an account that is not active adds and changes none, and may still remove its own', async () => {
    for (const bucket of BUCKETS) expect(await add(ANNA, bucket, 'a')).toBe(0);
    await q('update public.profiles set banned_at = now() where id = $1', [ANNA]);
    for (const bucket of BUCKETS) {
      expect(await add(ANNA, bucket, 'b'), bucket).toBe('refused');
      expect(await again(ANNA, bucket, 'a'), bucket).toBe('refused');
      expect(await as('authenticated', ANNA, "update storage.objects set metadata = '{}'::jsonb where bucket_id = $1 returning name", [bucket]), bucket).toBe('refused');
      expect(await as('authenticated', ANNA, 'delete from storage.objects where bucket_id = $1 returning name', [bucket]), bucket).toBe(1);
    }
  });

  it('the older rules stand: no file in another\'s folder, none by a visitor; the server and every other bucket are not counted', async () => {
    for (const bucket of BUCKETS) {
      expect(await add(ANNA, bucket, 'a', nameOf(BERTA, bucket, 'a')), bucket).toBe('refused');
      expect(await as('anon', null, 'insert into storage.objects (bucket_id, name) values ($1, $2)', [bucket, nameOf(ANNA, bucket, 'a')]), bucket).toBe('refused');
    }
    await lay(ANNA, 'gallery-images', MOST);
    expect(await as('service_role', null, 'insert into storage.objects (bucket_id, name) values ($1, $2)', ['gallery-images', nameOf(ANNA, 'gallery-images', 's')])).toBe(0);
    await db.exec("create policy zz_other on storage.objects for insert to authenticated with check (bucket_id = 'other');");
    try {
      await lay(ANNA, 'other', MOST);
      expect(await add(ANNA, 'other', 'a')).toBe(0);
    } finally { await db.exec('drop policy zz_other on storage.objects;'); }
  });

  it('the count is told to a signed-in account alone, and about itself alone', async () => {
    const ask = 'select where public._picture_has_room($1, $2)';
    await lay(ANNA, 'gallery-images', MOST);
    expect(await as('anon', null, ask, ['gallery-images', 'x'])).toBe('refused');
    expect(await as('authenticated', ANNA, ask, ['gallery-images', 'x'])).toBe(0);
    expect(await as('authenticated', BERTA, ask, ['gallery-images', `${ANNA}/x`])).toBe(1);
  });
});

describe('249: where the role may not change the rules of storage', () => {
  const SRC = readFileSync(join(MIGRATIONS_DIR, '249_count_of_pictures.sql'), 'utf8');
  const rules = async () => (await q("select policyname as r from pg_policies where schemaname = 'storage' order by 1")).map(({ r }) => r);
  /** The file as a whole, inside a transaction that is taken back; its warnings, and the rules it leaves. */
  const paste = async (src, before = '') => {
    const warnings = [];
    await db.exec('begin');
    try {
      await db.exec(`drop policy "${RULES[0]}" on storage.objects; drop policy "${RULES[1]}" on storage.objects; drop function public._picture_has_room(text, text); ${before}`);
      await db.exec(src, { onNotice: (n) => { if (n.severity === 'WARNING') warnings.push(n.message); } });
      return { warnings, rules: await rules(), count: (await q("select to_regprocedure('public._picture_has_room(text, text)') is not null as c"))[0].c };
    } finally { await db.exec('rollback'); }
  };
  const REFUSE = `create function public.zz_refuse() returns event_trigger language plpgsql as $f$ begin raise exception 'must be owner of table objects' using errcode = '42501'; end $f$;
    create event trigger zz_refuse on ddl_command_end when tag in ('CREATE POLICY') execute function public.zz_refuse();`;

  it('they are left as they are, one warning says so, and the rest of the file stands', async () => {
    const standing = await rules();
    const out = await paste(SRC, REFUSE);
    expect(out.warnings).toHaveLength(1);
    expect(out.warnings[0]).toMatch(/^249: the count of pictures was NOT set: this role may not change storage\.objects\./);
    expect(out.rules).toEqual(standing.filter((r) => !RULES.includes(r)));
    expect(out.count).toBe(true);
    expect(await paste(SRC)).toEqual({ warnings: [], rules: standing, count: true });
  });

  it('that refusal alone is caught: a misspelt name in a rule fails the paste', async () => {
    const misspelt = SRC.replaceAll('account_is_active(auth.uid())', 'account_is_activ(auth.uid())');
    expect(misspelt).not.toBe(SRC);
    await expect(paste(misspelt)).rejects.toThrow(/does not exist/);
  });
});
