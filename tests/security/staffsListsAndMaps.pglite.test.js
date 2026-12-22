/**
 * staffsListsAndMaps.pglite.test.js: migration 253, on the WHOLE chain as the hosted platform runs it (hostedDefaultHarness.js): staff's
 * lists and maps, one block for each point of the file, in the file's order.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootHostedChain, ENVIRONMENTAL_FAILURE } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 240_000; // deadlock guard, not a perf budget
const uid = (n) => `25300000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [MAKER, READER, SECOND, ADMIN, LAPSED] = [1, 2, 3, 4, 5].map(uid);
let made = 100;
const next = () => { made += 1; return uid(made); };

let db;
const q = async (sql, params = []) => (await db.query(sql, params)).rows;
const one = async (sql, params) => (await q(sql, params))[0];
const as = async (role, who, sql, params) => {
  await db.exec(`set test.uid = '${who || ''}'; set request.jwt.claim.role = '${role}'; set role ${role};`);
  try { return await q(sql, params); } finally { await db.exec('reset role; reset request.jwt.claim.role; reset test.uid;'); }
};
const signedIn = (who, sql, params) => as('authenticated', who, sql, params);
const visitor = (sql, params) => as('anon', '', sql, params);
const server = (sql, params) => as('service_role', '', sql, params);

/** A settlement of `who`, shared in the Gallery as its page shares it (`listed`), by its private link (`link`), or not at all. */
async function town(who, { name = 'Ashford', data = {}, way = 'listed', more = {} } = {}) {
  const id = next();
  await q('insert into public.settlements (id, user_id, name, tier, data) values ($1, $2, $3, $4, $5::jsonb)', [id, who, name, 'town', JSON.stringify({ name, tier: 'town', ...data })]);
  for (const [column, value] of Object.entries(more)) await q(`update public.settlements set ${column} = $2 where id = $1`, [id, value]);
  if (way === 'listed') {
    await signedIn(who, 'select public.publish_settlement($1)', [id]);
    await signedIn(who, 'select public.update_shared_page($1)', [id]);
  } else if (way === 'link') await signedIn(who, 'select public.share_settlement_unlisted($1)', [id]);
  return id;
}
const row = (id) => one('select * from public.settlements where id = $1', [id]);
async function map(who, { name = 'The Vale', data = {}, more = {} } = {}) {
  const id = next();
  await q('insert into public.saved_maps (id, user_id, name, map_data) values ($1, $2, $3, $4::jsonb)', [id, who, name, JSON.stringify(data)]);
  for (const [column, value] of Object.entries(more)) await q(`update public.saved_maps set ${column} = $2 where id = $1`, [id, value]);
  return id;
}
const mapRow = (id) => one('select * from public.saved_maps where id = $1', [id]);
const sharedMap = async (slug) => (await visitor('select public.get_gallery_map($1) as d', [slug]))[0].d;

beforeAll(async () => {
  const chain = await bootHostedChain();
  db = chain.db;
  expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
  for (const [i, who] of [MAKER, READER, SECOND, ADMIN, LAPSED].entries()) {
    await q('insert into auth.users (id, email) values ($1, $2)', [who, `someone${i}@example.test`]);
    await q("update public.profiles set tier = 'premium', external_name = $2 where id = $1", [who, `someone_${i}`]);
  }
  await q("update public.profiles set role = 'admin' where id = $1", [ADMIN]);
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); });

describe('1. a map staff took down is shared by no way, and one set private keeps no link', () => {
  const linkOf = async (s) => (await visitor('select public.get_unlisted_map($1) as d', [s]))[0]?.d ?? null;
  it("taken down: its link and its listing end, its maker opens neither, and staff's restore lifts it", async () => {
    const id = await map(MAKER);
    const [{ s }] = await signedIn(MAKER, 'select public.share_map_unlisted($1) as s', [id]);
    expect(await linkOf(s)).toMatchObject({ id });
    await server('select public.admin_soft_delete_map($1, $2, true)', [ADMIN, id]);
    expect(await linkOf(s)).toBeNull();
    expect(await mapRow(id)).toMatchObject({ is_public: false, unlisted_slug: null, visibility: 'public' });
    for (const road of ['publish_map', 'share_map_unlisted']) await expect(signedIn(MAKER, `select public.${road}($1)`, [id]), road).rejects.toThrow(/taken down/);
    await signedIn(MAKER, "update public.saved_maps set name = 'Renamed' where id = $1", [id]);
    expect((await mapRow(id)).name, 'the maker keeps their map').toBe('Renamed');
    await server('select public.admin_soft_delete_map($1, $2, false)', [ADMIN, id]);
    expect(await mapRow(id), 'a restore shares nothing by itself').toMatchObject({ is_public: false, unlisted_slug: null });
    const [{ slug }] = await signedIn(MAKER, 'select public.publish_map($1) as slug', [id]);
    expect(await sharedMap(slug)).toMatchObject({ slug, kind: 'map' });
    await server('select public.admin_soft_delete_map($1, $2, true)', [ADMIN, id]);
    expect(await sharedMap(slug), 'a listed map leaves the Gallery').toBeNull();
  });
  it('set private: its private link ends; its maker may share it anew, at another address', async () => {
    const id = await map(MAKER);
    const [{ s }] = await signedIn(MAKER, 'select public.share_map_unlisted($1) as s', [id]);
    await server('select public.admin_remove_gallery_map($1, $2)', [ADMIN, id]);
    expect(await linkOf(s)).toBeNull();
    expect(await mapRow(id)).toMatchObject({ is_public: false, unlisted_slug: null, visibility: 'public', admin_deleted_at: null });
    const [{ s: anew }] = await signedIn(MAKER, 'select public.share_map_unlisted($1) as s', [id]);
    expect(anew).not.toBe(s);
    expect(await linkOf(s)).toBeNull();
    expect(await linkOf(anew)).toMatchObject({ id });
  });
});

describe('2. a map its plan no longer covers begins no share and changes none', () => {
  it('neither road writes it; its maker still ends its share', async () => {
    const id = await map(LAPSED, { name: 'Kept' });
    const [{ slug }] = await signedIn(LAPSED, "select public.publish_map($1, 'map', 'As it was') as slug", [id]);
    await q("update public.saved_maps set access_state = 'inactive_plan' where id = $1", [id]);
    const was = await mapRow(id);
    for (const road of ["publish_map($1, 'map', 'Rewritten')", 'share_map_unlisted($1)']) await expect(signedIn(LAPSED, `select public.${road}`, [id]), road).rejects.toThrow(/Not found or not owned/);
    expect(await mapRow(id)).toEqual(was);
    await signedIn(LAPSED, 'select public.unpublish_map($1)', [id]);
    expect(await sharedMap(slug)).toBeNull();
  });
});
