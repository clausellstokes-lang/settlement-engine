/**
 * servedVeilHelperGrants.pglite.test.js — NO CLIENT ROLE EXECUTES A HELPER OF THE SERVED VEIL DIRECTLY (SERVER-VEIL 7,
 * unit K; migration 217 (6), (8) and (9)).
 *
 * THE GUARANTEE: neither a visitor nor a signed-in user may execute the public sanitizer or the per-member reveal; a
 * visitor may not execute the save's checker, and a signed-in user still may (the invoker guard of saved_maps calls it as
 * the writing user: tests/security/savedMapsGuardGrant.pglite.test.js holds the owner's saves); and every served reader
 * that runs them still answers, as a visitor and as a signed-in reader, on a chain with the hosted default privileges and
 * on one without them. The served readers are SECURITY DEFINER: the helpers run inside them as their owner.
 *
 * THE CHAINS (tests/security/hostedDefaultHarness.js :: bootHostedChain, every migration on disk): one with the hosted
 * defaults, one with none.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootHostedChain, ENVIRONMENTAL_FAILURE } from './hostedDefaultHarness.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const PGLITE_TWO_BOOTS_TIMEOUT_MS = 360_000; // the one hook boots two chains: deadlock guard, not a perf budget

const OWNER = '5e7a1c0d-2b4f-4c1a-9e3d-5f6a7b8c9d11';
const READER = '5e7a1c0d-2b4f-4c1a-9e3d-5f6a7b8c9d12';
const ROW = '5e7a1c0d-2b4f-4c1a-9e3d-5f6a7b8c9d13';
const HIDDEN = 'Thornwood Compact';
const RECORD = {
  name: 'Ashford', tier: 'town', population: 900,
  powerStructure: { factions: [{ faction: HIDDEN, hidden: true, category: 'criminal' }, { faction: 'The Town Council', category: 'civic' }] },
  thesis: `The ${HIDDEN.toUpperCase()} keeps its ledgers out of sight.`,
  npcs: [{ id: 'n1', name: 'Mara Vell', role: 'Reeve', title: 'Reeve' }],
};

const CALLS = {
  sanitizer: `select public._gallery_sanitize_public_json('{"name":"x"}'::jsonb) as out`,
  memberReveal: `select public._gallery_apply_member_overrides('{"name":"x"}'::jsonb, '{"name":"x"}'::jsonb, '{}'::jsonb, false, false, false) as out`,
  checker: `select public._gallery_world_snapshot_is_safe('{"schemaVersion":1}'::jsonb) as out`,
};

const chains = {};

async function boot(hostedDefaults) {
  const chain = await bootHostedChain({ hostedDefaults });
  const { db } = chain;
  for (const u of [OWNER, READER]) {
    await db.query('insert into auth.users (id) values ($1) on conflict do nothing', [u]);
    await db.query('insert into public.profiles (id) values ($1) on conflict do nothing', [u]);
    await db.query("update public.profiles set tier = 'premium' where id = $1", [u]);
  }
  // 222 (one way at a time): stored shared in the Gallery; its players' link k-ashford-link is taken for the link road (onLink)
  await db.query(`insert into public.settlements (id, user_id, name, tier, data, is_public, public_slug, unlisted_slug, visibility,
      gallery_share_dm, gallery_importable, published_at)
    values ($1, $2, 'Ashford', 'town', $3::jsonb, true, 'k-ashford', null, 'public', false, true, now())`,
  [ROW, OWNER, JSON.stringify(RECORD)]);
  // the sharer's other work, so the creator's works have a row to serve
  await db.query(`insert into public.settlements (user_id, name, tier, data, is_public, public_slug, gallery_share_dm, published_at)
    values ($1, 'Brindle', 'town', $2::jsonb, true, 'k-brindle', false, now())`, [OWNER, JSON.stringify({ ...RECORD, name: 'Brindle' })]);
  await db.query(`insert into public.saved_maps (user_id, name, share_kind, gallery_share_campaign, map_data, is_public, public_slug, gallery_importable)
    values ($1, 'Realm', 'map_with_campaign', true, $2::jsonb, true, 'k-realm', true)`, [OWNER, JSON.stringify({ campaign: { settlementIds: [ROW] } })]);
  return chain;
}

/** The same stored row on its players' link for `fn` (222: one way at a time), then back in the Gallery. */
async function onLink(db, fn) {
  await db.query(`update public.settlements set is_public = false, unlisted_slug = 'k-ashford-link', visibility = 'unlisted' where id = $1`, [ROW]);
  try { return await fn(); } finally {
    await db.query(`update public.settlements set unlisted_slug = null, visibility = 'public', is_public = true where id = $1`, [ROW]);
  }
}

/** One statement as `role` (the signed-in reader's id for authenticated), in its own transaction: { rows } or { error }. */
async function as(db, role, sql, params = []) {
  await db.exec(`begin; set local role ${role}; select set_config('test.uid', '${role === 'authenticated' ? READER : ''}', true);
                 select set_config('request.jwt.claim.role', '${role}', true);`);
  try {
    const { rows } = await db.query(sql, params);
    await db.exec('commit');
    return { rows };
  } catch (e) {
    await db.exec('rollback');
    return { error: String(e?.message || e) };
  }
}

const SERVED = [
  ['the dossier', 'select * from public.get_gallery_dossier($1)', ['k-ashford'], 1, 'Ashford'],
  ['the party link', 'select public.get_unlisted_dossier($1) as d', ['k-ashford-link'], 1, 'Ashford'],
  ['the map', 'select public.get_gallery_map($1) as m', ['k-realm'], 1, 'Ashford'],
  ['the listing', 'select * from public.list_gallery_dossiers()', [], 2, 'Brindle'],
  ['the creator\'s other works', 'select * from public.list_gallery_more_by_creator($1)', ['k-ashford'], 1, 'Brindle'],
];

beforeAll(async () => {
  chains.hosted = await boot(true);
  chains.none = await boot(false);
}, PGLITE_TWO_BOOTS_TIMEOUT_MS);

afterAll(async () => {
  await chains.hosted?.db.close();
  await chains.none?.db.close();
});

describe.each([
  ['with the hosted default privileges', 'hosted'],
  ['without default privileges', 'none'],
])('the served veil\'s helpers, on the chain %s', (_label, key) => {
  it('the chain replays; the only statements that raise are PGlite lacking pg_cron', () => {
    expect(chains[key].failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
  });

  for (const role of ['anon', 'authenticated']) {
    it(`${role} may not execute the public sanitizer`, async () => {
      expect((await as(chains[key].db, role, CALLS.sanitizer)).error).toMatch(/permission denied for function _gallery_sanitize_public_json/);
    });
    it(`${role} may not execute the per-member reveal`, async () => {
      expect((await as(chains[key].db, role, CALLS.memberReveal)).error).toMatch(/permission denied for function _gallery_apply_member_overrides/);
    });
  }

  it('a visitor may not execute the save\'s checker', async () => {
    expect((await as(chains[key].db, 'anon', CALLS.checker)).error).toMatch(/permission denied for function _gallery_world_snapshot_is_safe/);
  });

  it('a signed-in user still executes the save\'s checker (the guard calls it as the writing user)', async () => {
    expect(await as(chains[key].db, 'authenticated', CALLS.checker)).toEqual({ rows: [{ out: true }] });
  });

  for (const role of ['anon', 'authenticated']) {
    for (const [name, sql, params, rows, town] of SERVED) {
      it(`${name} still answers for ${role}, and serves the hidden power's name in no letter case`, async () => {
        const r = name === 'the party link'
          ? await onLink(chains[key].db, () => as(chains[key].db, role, sql, params))
          : await as(chains[key].db, role, sql, params);
        expect(r.error).toBeUndefined();
        expect(r.rows.length).toBe(rows);
        const text = JSON.stringify(r.rows);
        expect(text).toContain(town);
        expectAbsentWithAnchor(text.toLowerCase(), HIDDEN.toLowerCase(), town.toLowerCase(), `${name} as ${role}`);
      });
    }
  }

  it('a signed-in premium reader\'s import of the record still answers', async () => {
    const r = await as(chains[key].db, 'authenticated', 'select * from public.import_gallery_dossier($1)', ['k-ashford']);
    expect(r.error).toBeUndefined();
    expect(r.rows.length).toBe(1);
    expectAbsentWithAnchor(JSON.stringify(r.rows).toLowerCase(), HIDDEN.toLowerCase(), 'ashford', 'the import');
  });
});
