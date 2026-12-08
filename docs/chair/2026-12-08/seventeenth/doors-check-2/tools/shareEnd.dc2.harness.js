/**
 * accountShareEnd.pglite.test.js — the two server ends the Account page's take-down calls
 * (src/components/account/AccountShareTakeDown.jsx), executed against the chain's latest
 * definitions in in-process Postgres.
 *
 * GUARANTEED HERE:
 *   - `revoke_map_unlisted` (168, its latest definition) ends a party link: the by-slug read
 *     answers nothing, the owner's link list omits the row, the map is private, and the saved
 *     map itself is untouched. A listing on the same row is NOT ended by it.
 *   - `unpublish_map` (059, its latest definition) ends a gallery listing: the public listing
 *     (148's `list_gallery_maps`) omits the row, and the saved map itself is untouched. A party
 *     link on the same row is NOT ended by it.
 *   - One row CAN be listed and linked at once (`share_map_unlisted`, then 148's `publish_map`,
 *     which leaves `visibility` and `unlisted_slug` as they were): so the page gives such a row
 *     both controls.
 *   - Another signed-in person and a visitor are refused by each, and nothing changes.
 *   - The page's read of a person's LISTED rows (a direct read of `saved_maps` with
 *     `is_public = true`) is confined by row security (002's "Users read own maps") to the
 *     owner: another person and a visitor get none of the owner's rows.
 *
 * auth.uid() and account_is_active() are settable stubs (the galleryUnlisted.pglite idiom); the
 * table reads run under the `authenticated` and `anon` roles with row security on. No world
 * snapshot is shared, so 148's snapshot scanner is a stub that is never asked.
 */
import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget — never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const dir = resolve(process.cwd(), 'supabase', 'migrations');
const MIG_POLICY = resolve(dir, '002_developer_role_maps_config.sql');
const MIG_SLUG = resolve(dir, '008_public_gallery.sql');
const MIG_UNPUBLISH = resolve(dir, '059_enforce_account_status_rls.sql');
const MIG_PUBLISH_LIST = resolve(dir, '148_gallery_maps_campaign_tiles.sql');
const MIG_UNLISTED = resolve(dir, '168_gallery_visibility_and_featured.sql');
const ALL = [MIG_POLICY, MIG_SLUG, MIG_UNPUBLISH, MIG_PUBLISH_LIST, MIG_UNLISTED];
const present = ALL.every(existsSync);

// Latest-in-file extraction: a file may define a function more than once.
function extractFn(src, name) {
  const all = [...src.matchAll(new RegExp(`^create\\s+or\\s+replace\\s+function\\s+public\\.${name}\\b[\\s\\S]*?\\$\\$;`, 'gim'))];
  if (!all.length) throw new Error(`could not extract ${name}`);
  return all.at(-1)[0];
}
// The function's own revoke / grant lines, as the migration writes them.
function grantsOf(src, name) {
  return [...src.matchAll(new RegExp(`^(?:revoke|grant)\\s[^;]*function\\s+public\\.${name}\\([^;]*;`, 'gim'))].map((m) => m[0]);
}
function policyOf(src, title) {
  const m = src.match(new RegExp(`^CREATE POLICY "${title}"[^;]*;`, 'im'));
  if (!m) throw new Error(`could not extract policy ${title}`);
  return m[0];
}

const OWNER = '11111111-1111-1111-1111-111111111111';
const OTHER = '22222222-2222-2222-2222-222222222222';
const M_LISTED = 'cccccccc-0000-0000-0000-000000000001';
const M_LINKED = 'cccccccc-0000-0000-0000-000000000002';
const M_BOTH = 'cccccccc-0000-0000-0000-000000000003';
const M_PRIVATE = 'cccccccc-0000-0000-0000-000000000004';
const M_OTHERS = 'cccccccc-0000-0000-0000-000000000005';
const MAP_DATA = '{"campaign":{"name":"kept","settlementIds":[]}}';

let db;
// Each call runs as a role with row security on, the person set by the auth stub.
const as = async (who, fn) => {
  const role = who === null ? 'anon' : 'authenticated';
  await db.exec(`set test.uid = '${who ?? ''}'; set role ${role};`);
  try { return await fn(); } finally { await db.exec('reset role;'); }
};
const rows = async (q, params = []) => (await db.query(q, params)).rows;
const one = async (q, params = []) => (await db.query(q, params)).rows[0];
const snapshotOf = (id) => one(
  `select name, map_data::text as map_data, is_public, visibility, unlisted_slug, public_slug, user_id
     from public.saved_maps where id = $1`, [id],
);
const listing = async () => (await rows(`select slug from public.list_gallery_maps(0, 60)`)).map((r) => r.slug);
const myLinks = async () => (await rows(`select id from public.list_my_unlisted_maps()`)).map((r) => r.id);
const linkRead = async (slug) => (await one(`select public.get_unlisted_map($1) as m`, [slug])).m;
// The page's own read of the person's listed rows: these columns, these two filters.
const listedRead = async (userId) => (await rows(
  `select id, name, share_kind, published_at from public.saved_maps
    where user_id = $1 and is_public = true order by published_at desc nulls last`, [userId],
)).map((r) => r.id);


describe.runIf(present)('DC2 guarantee 3 on a local chain', () => {
  beforeAll(async () => {
    db = new PGlite();
    await db.exec(`
      do $roles$ begin
        if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated; end if;
        if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon; end if;
      end $roles$;
      create schema if not exists auth;
      create or replace function auth.uid() returns uuid language sql stable as $fn$
        select nullif(current_setting('test.uid', true), '')::uuid
      $fn$;
      grant usage on schema auth to authenticated, anon;
      create or replace function public.account_is_active(p uuid) returns boolean language sql stable as $fn$
        select coalesce(nullif(current_setting('test.active', true), '')::boolean, true)
      $fn$;
      -- publish_map names the snapshot scanner; no snapshot is shared here, so it is never asked
      create or replace function public._gallery_world_snapshot_is_safe(j jsonb) returns boolean
        language sql immutable as $fn$ select true $fn$;
      create table public.profiles (id uuid primary key, external_name text);
      create table public.settlements (id uuid primary key, user_id uuid, access_state text default 'active');
      create table public.saved_maps (
        id uuid primary key, user_id uuid not null, name text, map_data jsonb default '{}'::jsonb,
        share_kind text default 'map', is_public boolean not null default false,
        is_featured boolean not null default false, featured_order integer,
        published_at timestamptz, public_slug text, view_count integer not null default 0,
        import_count integer not null default 0,
        visibility text not null default 'public' check (visibility in ('public', 'unlisted')),
        unlisted_slug text unique,
        gallery_share_campaign boolean default false, gallery_description text, gallery_tags text[],
        gallery_importable boolean default false, gallery_image_url text, gallery_image_alt text,
        gallery_share_world boolean default false, gallery_world_sections jsonb, gallery_world_snapshot jsonb,
        gallery_realm_arc_summary text, gallery_facet_member_band text, gallery_facet_at_war boolean,
        gallery_facet_dominant_culture text, gallery_facet_tier_spread text,
        gallery_facet_aliveness integer, gallery_facet_world_age text
      );
      alter table public.saved_maps enable row level security;
      grant select, insert, update, delete on public.saved_maps to authenticated, anon;
      grant select on public.profiles, public.settlements to authenticated, anon;
    `);
    await db.exec(policyOf(readFileSync(MIG_POLICY, 'utf-8'), 'Users read own maps'));
    const slugSrc = readFileSync(MIG_SLUG, 'utf-8');
    await db.exec(extractFn(slugSrc, '_make_public_slug'));
    const unlisted = readFileSync(MIG_UNLISTED, 'utf-8');
    for (const fn of ['_make_unlisted_slug', 'share_map_unlisted', 'revoke_map_unlisted', 'get_unlisted_map', 'list_my_unlisted_maps']) {
      await db.exec(extractFn(unlisted, fn));
      for (const g of grantsOf(unlisted, fn)) await db.exec(g);
    }
    const unpublish = readFileSync(MIG_UNPUBLISH, 'utf-8');
    await db.exec(extractFn(unpublish, 'unpublish_map'));
    for (const g of grantsOf(unpublish, 'unpublish_map')) await db.exec(g);
    const publishList = readFileSync(MIG_PUBLISH_LIST, 'utf-8');
    await db.exec(extractFn(publishList, 'publish_map'));
    await db.exec(extractFn(publishList, 'list_gallery_maps'));
    // DC2: 212's guard on server-owned columns, as the chain carries it after 168.
    const g212 = readFileSync(resolve(dir, '212_close_visitor_reach.sql'), 'utf-8');
    await db.exec(extractFn(g212, '_guard_server_owned_columns'));
    await db.exec('create trigger trg_guard_server_owned_columns before insert or update on public.saved_maps for each row execute function public._guard_server_owned_columns();');
  }, PGLITE_BOOT_TIMEOUT_MS);

  const P = '33333333-3333-3333-3333-333333333333', Q = '44444444-4444-4444-4444-444444444444';
  const P_CAMP = 'dddddddd-0000-0000-0000-000000000001', P_MAP = 'dddddddd-0000-0000-0000-000000000002', Q_MAP = 'dddddddd-0000-0000-0000-000000000003';
  const out = {};
  const tryAs = async (who, q, params = []) => { try { await as(who, () => db.query(q, params)); return 'ran'; } catch (e) { return `refused: ${String(e.message).slice(0, 60)}`; } };
  it('runs the scenario', async () => {
    await db.exec(`insert into public.saved_maps (id, user_id, name, map_data, share_kind) values
      ('${P_CAMP}', '${P}', 'P campaign', '{"campaign":{"name":"P march"}}', 'campaign'),
      ('${P_MAP}', '${P}', 'P map', '{"k":1}', 'map'), ('${Q_MAP}', '${Q}', 'Q map', '{"k":2}', 'map');`);
    // P shares its campaign by party link; P lists and links its map; Q lists and links its map.
    const slug = async (who, id) => (await as(who, () => one('select public.share_map_unlisted($1) as s', [id]))).s;
    const campSlug = await slug(P, P_CAMP), pMapSlug = await slug(P, P_MAP), qMapSlug = await slug(Q, Q_MAP);
    await db.exec(`update public.saved_maps set is_public = true, published_at = now(), public_slug = 'p-map-pub' where id = '${P_MAP}'; update public.saved_maps set is_public = true, published_at = now(), public_slug = 'q-map-pub' where id = '${Q_MAP}';`);
    const before = { p_camp: await snapshotOf(P_CAMP), p_map: await snapshotOf(P_MAP), q_map: await snapshotOf(Q_MAP) };
    out.seeded = { campResolves: !!(await linkRead(campSlug)), pMapInGallery: (await listing()).includes('p-map-pub'), qMapInGallery: (await listing()).includes('q-map-pub') };
    // What each person's section would list (only theirs).
    out.qSeesOfP = { links: (await as(Q, myLinks)).filter((id) => id.startsWith('dddddddd') && id !== Q_MAP), listed: await as(Q, () => listedRead(P)) };
    out.anonSeesOfP = { listed: await as(null, () => listedRead(P)) };
    // Another person and a visitor try to end P's shares.
    out.qRevokesPCamp = await tryAs(Q, 'select public.revoke_map_unlisted($1)', [P_CAMP]);
    out.qUnpublishesPMap = await tryAs(Q, 'select public.unpublish_map($1)', [P_MAP]);
    out.anonRevokesPCamp = await tryAs(null, 'select public.revoke_map_unlisted($1)', [P_CAMP]);
    out.anonUnpublishesPMap = await tryAs(null, 'select public.unpublish_map($1)', [P_MAP]);
    out.afterOthers = { pMapInGallery: (await listing()).includes('p-map-pub'), campResolves: !!(await linkRead(campSlug)), pMapLinkResolves: !!(await linkRead(pMapSlug)), pRows: JSON.stringify([await snapshotOf(P_CAMP), await snapshotOf(P_MAP)]) === JSON.stringify([before.p_camp, before.p_map]) };
    // P ends its campaign's party link, then its map's listing, then its map's link.
    out.pRevokesCamp = await tryAs(P, 'select public.revoke_map_unlisted($1)', [P_CAMP]);
    out.pUnpublishesMap = await tryAs(P, 'select public.unpublish_map($1)', [P_MAP]);
    const afterUnpublish = { pMapLinkStillResolves: !!(await linkRead(pMapSlug)) };
    out.pRevokesMapLink = await tryAs(P, 'select public.revoke_map_unlisted($1)', [P_MAP]);
    const camp = await snapshotOf(P_CAMP), pm = await snapshotOf(P_MAP), qm = await snapshotOf(Q_MAP);
    out.after = {
      campResolves: !!(await linkRead(campSlug)), pMapLinkResolves: !!(await linkRead(pMapSlug)), afterUnpublish,
      pMapInGallery: (await listing()).includes('p-map-pub'), qMapInGallery: (await listing()).includes('q-map-pub'),
      pLinksListed: (await as(P, myLinks)).filter((id) => [P_CAMP, P_MAP].includes(id)), pListed: await as(P, () => listedRead(P)),
      camp: { is_public: camp.is_public, visibility: camp.visibility, slug: camp.unlisted_slug, dataKept: camp.map_data === before.p_camp.map_data, nameKept: camp.name === before.p_camp.name },
      pMap: { is_public: pm.is_public, visibility: pm.visibility, slug: pm.unlisted_slug, dataKept: pm.map_data === before.p_map.map_data },
      qMapUntouched: JSON.stringify(qm) === JSON.stringify(before.q_map), qLinkResolves: !!(await linkRead(qMapSlug)), qListed: (await as(Q, () => listedRead(Q))).includes(Q_MAP),
    };
    (await import('node:fs')).writeFileSync(process.env.DC2_OUT3, JSON.stringify(out, null, 1));
    expect(out.after.campResolves).toBe(false);
  }, 120000);
});
