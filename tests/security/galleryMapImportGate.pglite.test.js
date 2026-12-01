/**
 * galleryMapImportGate.pglite.test.js — THE GALLERY'S "Import map" CONSULTS THE MAP'S
 * OWN "Allow import" SWITCH (point 129, unit 6).
 *
 * A shared map carries its owner's opt-in, `saved_maps.gallery_importable` (072). The
 * server already holds the gate: `import_gallery_map` returns the payload ONLY for a
 * public, importable map, and only to a signed-in caller. The client's two import
 * actions (`importGalleryMapImpl`, `importGalleryMapWithCampaignImpl`) read the shared
 * map through the VIEW function `get_gallery_map` instead, which is open by design
 * (a public map is viewable), so the switch was never consulted on the product's road.
 *
 * THIS SUITE RUNS THE REAL CLIENT ACTIONS against the net-current SQL in an in-process
 * Postgres (pglite): the client's `supabase.rpc` is bound to the database, a second
 * account imports the first account's maps, and the result is read back off what the
 * action created. Nothing hosted is touched.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget — never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const MIGRATIONS_DIR = resolve(process.cwd(), 'supabase', 'migrations');

/** Latest-wins extraction of a `create or replace function` across all migrations. */
function netCurrentFn(name) {
  const files = readdirSync(MIGRATIONS_DIR).filter((f) => /^\d.*\.sql$/.test(f)).sort();
  const re = new RegExp(`^create\\s+or\\s+replace\\s+function\\s+public\\.${name}\\b[\\s\\S]*?\\$\\$;`, 'igm');
  let last = null;
  for (const f of files) {
    const matches = readFileSync(resolve(MIGRATIONS_DIR, f), 'utf-8').match(re);
    if (matches && matches.length) last = matches[matches.length - 1];
  }
  return last;
}

const BACKDROP_FN = netCurrentFn('_gallery_map_backdrop');
const GET_FN = netCurrentFn('get_gallery_map');
const IMPORT_FN = netCurrentFn('import_gallery_map');

const OWNER = '11111111-1111-1111-1111-111111111111';
const IMPORTER = '22222222-2222-2222-2222-222222222222';

/** @type {PGlite} */
let db;
const rpcCalls = [];

vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: {
    rpc: async (name, args) => {
      rpcCalls.push(name);
      if (name !== 'get_gallery_map' && name !== 'import_gallery_map') {
        return { data: null, error: { message: `unexpected rpc ${name}` } };
      }
      const out = (await db.query(`select public.${name}($1) as out`, [args.p_slug])).rows[0]?.out ?? null;
      return { data: out, error: null };
    },
  },
}));
vi.mock('../../src/lib/analytics.js', () => ({ track: () => {}, EVENTS: new Proxy({}, { get: (_, k) => String(k) }) }));
const savesCalls = [];
vi.mock('../../src/lib/saves.js', () => ({
  saves: {
    save: async (...a) => { savesCalls.push(['save', ...a]); return { id: `save-${savesCalls.length}` }; },
    delete: async (...a) => { savesCalls.push(['delete', ...a]); },
  },
}));

const { importGalleryMapImpl, importGalleryMapWithCampaignImpl } = await import('../../src/store/galleryImportMap.js');

/** The importing account's store, as the two actions read it. */
function importerStore() {
  const created = [];
  const mapsSaved = [];
  const state = {
    auth: { tier: 'premium', user: { id: IMPORTER } },
    campaignSessionGeneration: 0,
    savedSettlements: [],
    maxSaves: () => Infinity,
    createCampaign: (name) => { created.push(name); return `campaign-${created.length}`; },
    saveCampaignMap: (id, mapState) => { mapsSaved.push({ id, mapState }); },
  };
  const get = () => state;
  const set = () => {};
  return { get, set, created, mapsSaved };
}

afterEach(() => { rpcCalls.length = 0; savesCalls.length = 0; });

describe('the map import gate: fixtures', () => {
  it('locates the net-current function bodies', () => {
    expect(BACKDROP_FN, 'no _gallery_map_backdrop found').toBeTruthy();
    expect(GET_FN, 'no get_gallery_map found').toBeTruthy();
    expect(IMPORT_FN, 'no import_gallery_map found').toBeTruthy();
    expect(IMPORT_FN).toMatch(/gallery_importable/);
  });
});

describe('the gallery\'s "Import map" consults the map\'s own "Allow import" (pglite)', () => {
  beforeAll(async () => {
    db = new PGlite();
    await db.exec(`
      create table public.settlements (
        id uuid primary key, user_id uuid not null, name text, tier text,
        data jsonb default '{}'::jsonb, campaign_state jsonb default '{}'::jsonb,
        access_state text default 'active', is_public boolean default false, public_slug text
      );
      create table public.saved_maps (
        id uuid primary key default gen_random_uuid(), user_id uuid not null, name text,
        share_kind text default 'map', gallery_share_campaign boolean default false,
        gallery_description text, gallery_tags text[], map_data jsonb default '{}'::jsonb,
        is_public boolean default false, public_slug text, published_at timestamptz default now(),
        view_count int default 0, import_count int default 0, gallery_importable boolean default false,
        gallery_image_url text, gallery_image_alt text, gallery_share_world boolean default false,
        gallery_world_sections jsonb default '[]'::jsonb, gallery_world_snapshot jsonb,
        gallery_realm_arc_summary text, gallery_facet_member_band text, gallery_facet_at_war boolean,
        gallery_facet_dominant_culture text, gallery_facet_tier_spread text,
        gallery_facet_aliveness integer, gallery_facet_world_age text
      );
      create table public.profiles (id uuid primary key, external_name text);
      insert into public.profiles (id, external_name) values ('${OWNER}', 'QuietCartographer418');
      create or replace function public._gallery_sanitize_public_json(p jsonb)
        returns jsonb language sql immutable as $$ select coalesce(p, '{}'::jsonb) $$;
      create or replace function public._gallery_chronicle_json(p jsonb)
        returns jsonb language sql immutable as $$ select coalesce(p, '[]'::jsonb) $$;
      create schema if not exists auth;
      create or replace function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('test.uid', true), '')::uuid
      $$;
    `);
    await db.exec(BACKDROP_FN);
    await db.exec(GET_FN);
    await db.exec(IMPORT_FN);
    const blank = JSON.stringify({ mapState: { seed: 'owner-map', fmgSnapshot: '<svg/>' } });
    const withCampaign = JSON.stringify({ campaign: { settlementIds: [], mapState: { seed: 'owner-map', fmgSnapshot: '<svg/>' } } });
    await db.query(
      `insert into public.saved_maps (user_id, name, share_kind, gallery_share_campaign, map_data, is_public, public_slug, gallery_importable)
       values
         ($1, 'Closed Map',      'map',               false, $2::jsonb, true, 'closed-map',      false),
         ($1, 'Open Map',        'map',               false, $2::jsonb, true, 'open-map',        true),
         ($1, 'Closed Campaign', 'map_with_campaign', true,  $3::jsonb, true, 'closed-campaign', false),
         ($1, 'Open Campaign',   'map_with_campaign', true,  $3::jsonb, true, 'open-campaign',   true)`,
      [OWNER, blank, withCampaign],
    );
    await db.exec(`set test.uid = '${IMPORTER}';`);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('the database itself: the view is open, the import is closed, for a map whose owner never allowed import', async () => {
    const view = (await db.query(`select public.get_gallery_map('closed-map') as out`)).rows[0].out;
    const imp = (await db.query(`select public.import_gallery_map('closed-map') as out`)).rows[0].out;
    expect(view, 'anchor: the public view of the map is served').toBeTruthy();
    expect(imp).toBeNull();
  });

  it('"Import map" on a map whose owner never allowed import creates nothing', async () => {
    const store = importerStore();
    await expect(importGalleryMapImpl(store.get, 'closed-map')).rejects.toThrow(/not open to import/);
    expect(store.created, 'a campaign was created from a closed map').toEqual([]);
    expect(store.mapsSaved, 'a map was saved from a closed map').toEqual([]);
  });

  it('"Import map + settlements" on a closed campaign map creates nothing', async () => {
    const store = importerStore();
    await expect(importGalleryMapWithCampaignImpl(store.get, store.set, 'closed-campaign')).rejects.toThrow(/not open to import/);
    expect(store.created, 'a campaign was created from a closed campaign map').toEqual([]);
    expect(store.mapsSaved).toEqual([]);
    expect(savesCalls, 'a settlement was saved from a closed campaign map').toEqual([]);
  });

  it('CONTROL: a map whose owner allowed import imports as before, through the gated read', async () => {
    const store = importerStore();
    const id = await importGalleryMapImpl(store.get, 'open-map');
    expect(id).toBe('campaign-1');
    expect(store.created).toEqual(['Open Map (imported)']);
    expect(store.mapsSaved).toHaveLength(1);
    expect(rpcCalls).toEqual(['import_gallery_map']);
  });

  it('CONTROL: an open campaign map imports as before, through the gated read', async () => {
    const store = importerStore();
    const id = await importGalleryMapWithCampaignImpl(store.get, store.set, 'open-campaign');
    expect(id).toBeTruthy();
    expect(store.created).toEqual(['Open Campaign (imported)']);
    expect(rpcCalls.every((n) => n === 'import_gallery_map'), `reads: ${rpcCalls.join(', ')}`).toBe(true);
  });
});
