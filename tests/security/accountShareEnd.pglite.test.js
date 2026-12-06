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

describe('the take-down chain fixtures exist (guards against a silent vacuous skip)', () => {
  it('002, 008, 059, 148 and 168 are present', () => {
    for (const f of ALL) expect(existsSync(f), `migration missing: ${f}`).toBe(true);
  });
});

describe.runIf(present)('ending a share from the Account page — the chain, executed (pglite)', () => {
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
  }, PGLITE_BOOT_TIMEOUT_MS);

  beforeEach(async () => {
    await db.exec(`
      reset role; set test.active = 'true';
      delete from public.saved_maps;
      insert into public.saved_maps (id, user_id, name, map_data, share_kind) values
        ('${M_LISTED}', '${OWNER}', 'Listed Campaign', '${MAP_DATA}', 'map_with_campaign'),
        ('${M_LINKED}', '${OWNER}', 'Linked Map', '${MAP_DATA}', 'map'),
        ('${M_BOTH}', '${OWNER}', 'Both Ways', '${MAP_DATA}', 'map'),
        ('${M_PRIVATE}', '${OWNER}', 'Kept Private', '${MAP_DATA}', 'map'),
        ('${M_OTHERS}', '${OTHER}', 'Not Yours', '${MAP_DATA}', 'map');
    `);
    // Every share is made by its owner through the server's own share calls.
    await as(OWNER, async () => {
      await db.query(`select public.publish_map($1, 'map_with_campaign')`, [M_LISTED]);
      await db.query(`select public.share_map_unlisted($1)`, [M_LINKED]);
      await db.query(`select public.share_map_unlisted($1)`, [M_BOTH]);
      await db.query(`select public.publish_map($1, 'map')`, [M_BOTH]);
    });
    await as(OTHER, () => db.query(`select public.publish_map($1, 'map')`, [M_OTHERS]));
  });

  it('one row can be listed and linked at once: publish_map keeps the party link', async () => {
    const both = await snapshotOf(M_BOTH);
    expect(both.is_public).toBe(true);
    expect(both.visibility).toBe('unlisted');
    expect(both.unlisted_slug).toBeTruthy();
    expect(await listing()).toContain(both.public_slug);
    expect((await linkRead(both.unlisted_slug))?.id).toBe(M_BOTH);
    expect(await as(OWNER, () => listedRead(OWNER))).toEqual(expect.arrayContaining([M_LISTED, M_BOTH]));
    expect(await as(OWNER, myLinks)).toEqual(expect.arrayContaining([M_LINKED, M_BOTH]));
  });

  it("revoke_map_unlisted, as the owner: the link answers nothing, the owner's list omits it, the map is private and untouched", async () => {
    const before = await snapshotOf(M_LINKED);
    await as(OWNER, () => db.query(`select public.revoke_map_unlisted($1)`, [M_LINKED]));
    expect(await linkRead(before.unlisted_slug)).toBeNull();
    // anchored: the owner's link list held this row before the call (the first arm and the share in beforeEach)
    expect(await as(OWNER, myLinks)).not.toContain(M_LINKED);
    // anchored: the owner's listed read returns the owner's listed rows (pinned by the row-security arm)
    expect(await as(OWNER, () => listedRead(OWNER))).not.toContain(M_LINKED);
    const after = await snapshotOf(M_LINKED);
    expect(after).toEqual({ ...before, visibility: 'public', unlisted_slug: null });
    expect(after.is_public).toBe(false);
    expect(after.map_data).toBe(before.map_data);
  });

  it('unpublish_map, as the owner: the public listing omits the row and the map is untouched', async () => {
    const before = await snapshotOf(M_LISTED);
    expect(await listing()).toContain(before.public_slug);
    await as(OWNER, () => db.query(`select public.unpublish_map($1)`, [M_LISTED]));
    // anchored: the listing held this slug one line above the call
    expect(await listing()).not.toContain(before.public_slug);
    // anchored: the owner's listed read held this row before the call (pinned by the row-security arm)
    expect(await as(OWNER, () => listedRead(OWNER))).not.toContain(M_LISTED);
    expect(await snapshotOf(M_LISTED)).toEqual({ ...before, is_public: false });
  });

  it('on a row both listed and linked, each call ends its own share and leaves the other', async () => {
    const before = await snapshotOf(M_BOTH);
    await as(OWNER, () => db.query(`select public.unpublish_map($1)`, [M_BOTH]));
    // anchored: the listing held this slug before the call (the first arm)
    expect(await listing()).not.toContain(before.public_slug);
    expect((await linkRead(before.unlisted_slug))?.id).toBe(M_BOTH);
    await as(OWNER, () => db.query(`select public.publish_map($1, 'map')`, [M_BOTH]));
    await as(OWNER, () => db.query(`select public.revoke_map_unlisted($1)`, [M_BOTH]));
    expect(await linkRead(before.unlisted_slug)).toBeNull();
    expect(await listing()).toContain(before.public_slug);
    await as(OWNER, () => db.query(`select public.unpublish_map($1)`, [M_BOTH]));
    // anchored: the same listing holds this slug again three lines above
    expect(await listing()).not.toContain(before.public_slug);
    const after = await snapshotOf(M_BOTH);
    expect([after.is_public, after.visibility, after.unlisted_slug]).toEqual([false, 'public', null]);
    expect(after.map_data).toBe(before.map_data);
  });

  for (const [who, label] of [[OTHER, 'another signed-in person'], [null, 'a visitor']]) {
    it(`${label} is refused by each and nothing changes`, async () => {
      const linked = await snapshotOf(M_LINKED);
      const listed = await snapshotOf(M_LISTED);
      const both = await snapshotOf(M_BOTH);
      for (const [fn, id] of [['revoke_map_unlisted', M_LINKED], ['revoke_map_unlisted', M_BOTH],
        ['unpublish_map', M_LISTED], ['unpublish_map', M_BOTH]]) {
        await expect(as(who, () => db.query(`select public.${fn}($1)`, [id])), `${fn} on ${id}`).rejects.toThrow();
      }
      expect(await snapshotOf(M_LINKED)).toEqual(linked);
      expect(await snapshotOf(M_LISTED)).toEqual(listed);
      expect(await snapshotOf(M_BOTH)).toEqual(both);
      expect((await linkRead(linked.unlisted_slug))?.id).toBe(M_LINKED);
      expect(await listing()).toEqual(expect.arrayContaining([listed.public_slug, both.public_slug]));
    });
  }

  it("row security confines the listed read to its owner: another person and a visitor get none of the owner's rows", async () => {
    expect((await as(OWNER, () => listedRead(OWNER))).sort()).toEqual([M_LISTED, M_BOTH].sort());
    expect(await as(OTHER, () => listedRead(OWNER))).toEqual([]);
    expect(await as(null, () => listedRead(OWNER))).toEqual([]);
    // Unfiltered by person, the table still answers each caller with their own rows alone.
    const all = `select id from public.saved_maps where is_public = true`;
    expect((await as(OTHER, () => rows(all))).map((r) => r.id)).toEqual([M_OTHERS]);
    expect(await as(null, () => rows(all))).toEqual([]);
  });
});
