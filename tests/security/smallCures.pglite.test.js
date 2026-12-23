/**
 * smallCures.pglite.test.js: migration 257, on the WHOLE chain as the hosted platform runs it (tests/security/hostedDefaultHarness.js).
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { bootHostedChain, ENVIRONMENTAL_FAILURE, MIGRATIONS_DIR } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
const MAKER = '25700000-0000-4000-8000-000000000001';
let chain;
let db;
const q = async (sql, params = []) => (await db.query(sql, params)).rows;

beforeAll(async () => {
  chain = await bootHostedChain();
  db = chain.db;
  await q("insert into auth.users (id, email) values ($1, 'maker@example.test')", [MAKER]);
  await q("insert into public.settlements (user_id, name, tier, data, is_public, public_slug) values ($1, 'town', 'village', '{}', true, 'small-cures')", [MAKER]);
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); });
beforeEach(async () => { await db.exec('begin'); });
afterEach(async () => { await db.exec('rollback'); });

it('the chain replays with 257; the only statements that raise are PGlite lacking pg_cron', () => {
  expect(chain.files.some((f) => f.startsWith('257_'))).toBe(true);
  expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
});

/** One look at the settlement by a visitor whose request carries these headers. */
const look = async (headers, token = 'a-token-of-the-page') => {
  await q("select set_config('request.headers', $1, true)", [JSON.stringify(headers)]);
  await q("select public.bump_public_view('small-cures', $1)", [token]);
};
const counted = async () => (await q("select view_count::int as n from public.settlements where public_slug = 'small-cures'"))[0].n;
const keys = async () => (await q('select viewer_key from public.gallery_views order by created_at, viewer_key')).map((r) => r.viewer_key);

describe('a view of a shared settlement', () => {
  it("holds the settlement's row before it is written down, and is counted once a day", async () => {
    await db.exec(`create temp table held (by text);
      create function pg_temp.look() returns trigger language plpgsql as $f$ begin insert into pg_temp.held select xmax::text from public.settlements where id = new.settlement_id; return new; end; $f$;
      create trigger aaa_look before insert on public.gallery_views for each row execute function pg_temp.look();`);
    const [{ by }] = await q("select xmax::text as by from public.settlements where public_slug = 'small-cures'");
    for (const address of ['203.0.113.7', '203.0.113.8', '203.0.113.7']) await look({ 'cf-connecting-ip': address });
    expect((await q('select by from pg_temp.held'))[0].by).not.toBe(by);
    expect(await counted()).toBe(2);
  });

  it('is counted once a day for an address, whatever else the caller sends, and no address is written down', async () => {
    for (let i = 0; i < 5; i += 1) await look({ 'cf-connecting-ip': '203.0.113.7', 'x-forwarded-for': `198.51.100.${i}`, 'x-real-ip': `198.51.100.${i}`, 'user-agent': `Reader ${i}` }, `token-number-${i}`);
    expect(await counted()).toBe(1);
    expect(await keys()).toEqual([expect.stringMatching(/^h:[0-9a-f]{64}$/)]);
    // the hash needs the key: with the key read as another, the same address is another visitor
    await q("update public.system_config set value = to_jsonb(repeat('k', 64)) where key = 'gallery_view_key'");
    await look({ 'cf-connecting-ip': '203.0.113.7' });
    expect(await counted()).toBe(2);
  });

  it('counts the newer kind of address by its first 64 bits', async () => {
    for (const address of ['2001:db8:1:2::1', '2001:db8:1:2:ffff::9', '2001:DB8:1:2:0:0:0:3']) await look({ 'cf-connecting-ip': address });
    expect(await counted()).toBe(1);
    await look({ 'cf-connecting-ip': '2001:db8:1:3::1' });
    expect(await counted()).toBe(2);
    for (const address of ['::ffff:203.0.113.7', '::ffff:203.0.113.8']) await look({ 'cf-connecting-ip': address });
    expect(await counted()).toBe(4);
  });

  it('with no address is counted twenty times a day for everybody together, and an address beside them still counts', async () => {
    for (let i = 0; i < 25; i += 1) await look(i % 2 ? { 'user-agent': `Reader ${i}` } : { 'cf-connecting-ip': 'none' }, `token-number-${i}`);
    expect(await counted()).toBe(20);
    await look({ 'cf-connecting-ip': '203.0.113.7' });
    expect(await counted()).toBe(21);
  });

  it('of a person signed in is counted by the account, wherever they are', async () => {
    await q("select set_config('request.jwt.claims', $1, true), set_config('request.jwt.claim.sub', $2, true)", [JSON.stringify({ sub: MAKER, role: 'authenticated' }), MAKER]);
    for (const address of ['203.0.113.7', '203.0.113.8']) await look({ 'cf-connecting-ip': address });
    expect(await keys()).toEqual([`u:${MAKER}`]);
    expect(await counted()).toBe(1);
  });

  it('has a key of its own that no page can read', async () => {
    const [{ key }] = await q("select value #>> '{}' as key from public.system_config where key = 'gallery_view_key'");
    expect(key).toMatch(/^[0-9a-f]{64}$/);
    await db.exec('set local role anon');
    expect(await q("select 1 as r from public.system_config where key = 'gallery_view_key'")).toEqual([]);
  });
});

it('the one count of everybody who forges without an account has its row, with the numbers of the function', async () => {
  const [{ value }] = await q("select value from public.system_config where key = 'engine_signed_out_rate_limit'");
  const own = readFileSync(join(MIGRATIONS_DIR, '../functions/engine-generate/index.ts'), 'utf8').match(/SIGNED_OUT_BUCKET = Object\.freeze\(\{ capacity: (\d+), refillPerSec: (\d+) \}\)/);
  expect(value).toEqual({ capacity: Number(own[1]), refill_per_sec: Number(own[2]) });
  await db.exec('set local role anon');
  expect(await q("select 1 as r from public.system_config where key = 'engine_signed_out_rate_limit'")).toEqual([]);
});

describe("a picture's address", () => {
  it('that is no web address is emptied, and its settlement can be saved again; a web address stays', async () => {
    const emptying = readFileSync(join(MIGRATIONS_DIR, '257_small_cures.sql'), 'utf8').match(/^update public\.settlements[^;]*;/m)?.[0] ?? 'select 1';
    const rule = "check (gallery_image_url is null or gallery_image_url ~* '^https?://') not valid";
    await db.exec('alter table public.settlements drop constraint settlements_gallery_image_url_http');
    for (const [name, url] of [['odd', '/pictures/one.png'], ['web', 'HTTPS://example.test/one.png']]) await q("insert into public.settlements (user_id, name, tier, data, gallery_image_url) values ($1, $2, 'village', '{}', $3)", [MAKER, name, url]);
    await db.exec(`alter table public.settlements add constraint settlements_gallery_image_url_http ${rule}`);
    await db.exec(emptying);
    expect(await q("select name, gallery_image_url as url from public.settlements where name in ('odd', 'web') order by name")).toEqual([{ name: 'odd', url: null }, { name: 'web', url: 'HTTPS://example.test/one.png' }]);
    await q("update public.settlements set name = 'saved' where name = 'odd'");
    expect(await q("select 1 as r from public.settlements where name = 'saved'")).toEqual([{ r: 1 }]);
  });
});
