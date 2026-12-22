/**
 * tests/security/partyLiveVersion.pglite.test.js — migration 215, the party link's live stamp, on the WHOLE
 * chain (the owner's request of 2026-12-05: a players' page open on a party link follows the game master's
 * saves without a reload, when the game master turns "Update open pages live" on).
 *
 * The guarantees pinned here:
 *   - get_unlisted_dossier_version(slug) answers ONE opaque value (a random uuid) or null, nothing else; null
 *     while the switch is off, for an unknown slug, and for a revoked link; the same one lookup for any save.
 *   - the stamp moves exactly when what the party link serves changes: a save that changes only what the link
 *     withholds leaves it unchanged, and so do a gallery view, a gallery description, a gallery snapshot's refresh
 *     and the gallery page's mode; it stays so after a function of the chain is re-created between two saves.
 *   - the comparison runs within its bounds on the base the link would serve (the town, or its narration when the
 *     link serves it); above any of them it is skipped, the stamp stays, and an open page follows at its next reload.
 *   - off returns null; a later on draws a fresh value, never an earlier one; a town that is not live runs no
 *     comparison on any save.
 *   - the stamp's private record is readable and writable by no client role; the owner alone turns the switch;
 *     a live save by the signed-in owner runs through every trigger of the table.
 *   - at 215 every other function's definition is unchanged; get_unlisted_dossier keeps its rights, definer,
 *     volatility and search_path, and for a visitor, a signed-in user and the owner: 215's answer minus `live`,
 *     `$veil.at` and `$veil.mode` is byte-equal to 214's (whatever 214 is on the tree), and `live` is false on
 *     every row.
 * Each withheld edit is anchored: the stored row is shown to carry the edit and the served read shown not to.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { chainDb, MIGRATIONS_DIR } from './migrationChainPglite.js';
import { bootHostedChain } from './hostedDefaultHarness.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget — never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const files = readdirSync(MIGRATIONS_DIR).filter((f) => /^\d+.*\.sql$/.test(f)).sort();
const M215 = files.find((f) => f.startsWith('215_'));
const lastDefiner = (fn) => {
  const re = new RegExp(`^create\\s+or\\s+replace\\s+function\\s+public\\.${fn}\\(`, 'm');
  return files.filter((f) => re.test(readFileSync(join(MIGRATIONS_DIR, f), 'utf8'))).pop();
};
const sorted = (v) => JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x)
  ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]])) : x));
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const clone = (v) => JSON.parse(JSON.stringify(v));
/** The answer less the keys 215 adds or removes: `live`, and `$veil.at` and `$veil.mode` inside the overrides. */
const comparable = (answer) => {
  const out = clone(answer);
  delete out.live;
  if (out.gallery_member_overrides?.$veil) {
    delete out.gallery_member_overrides.$veil.at;
    delete out.gallery_member_overrides.$veil.mode;
  }
  return out;
};

const OWNER = '00000000-0000-0000-0000-000000002150';
const OTHER = '00000000-0000-0000-0000-000000002151';
const SLUG = 'live-ford-link';
const SNAP_SLUG = 'live-born-0';

// one town carrying a served fact and each withheld kind: a veiled face's role, a DM-only field, a covert tie,
// an allegiance
const TOWN = {
  name: 'Live Ford', tier: 'town',
  npcs: [
    { id: 'n1', name: 'Ana', role: 'Ferry warden', secret: 'DM ONLY ALPHA', institution: { kind: 'house', key: 'ferry', name: 'Ferry', veiled: false } },
    { id: 'n2', name: 'Bo', role: 'Toll keeper', institution: { kind: 'house', key: 'toll', name: 'Toll', veiled: false } },
    { id: 'n3', name: 'Cass', role: 'VEILED ROLE ALPHA', institution: { kind: 'house', key: 'den', name: 'Den', veiled: true } },
  ],
  relationships: [
    { id: 'tie_n1', from: 'n1', to: 'n2', type: 'rivals' },
    { id: 'tie_cov', from: 'n2', to: 'n1', type: 'handler', covert: true, note: 'COVERT NOTE ALPHA' },
  ],
};

/** A gallery share in snapshot mode: the veil's record with its frozen copy and the copy's time. */
const snapshotOverrides = (at) => writeShareVeil({}, [], { mode: 'snapshot', at, snapshot: { name: 'FROZEN COPY' } });

async function seed(q, born) {
  const rows = [[SLUG, TOWN, null], [SNAP_SLUG, born[0], snapshotOverrides('2026-12-01T10:00:00.000Z')], ['live-born-1', born[1], null]];
  for (const [i, [slug, data, overrides]] of rows.entries()) {
    const owner = i === 0 ? OWNER : `00000000-0000-0000-0000-00000000216${i}`;
    await q('insert into auth.users(id) values ($1) on conflict do nothing', [owner]);
    await q('insert into public.profiles(id) values ($1) on conflict do nothing', [owner]);
    // a fixed id per row, so the two chains serve the same town
    await q(`insert into public.settlements(id, user_id, name, tier, data, unlisted_slug, visibility, is_public, public_slug, gallery_member_overrides)
      values ($6, $1, 'T', 'town', $2::jsonb, $3, 'unlisted', $4, $5, coalesce($7::jsonb, '{}'::jsonb))`,
    [owner, JSON.stringify(data), slug, i === 0, i === 0 ? 'live-ford-public' : null, `00000000-0000-0000-0000-0000000217${i}0`, overrides ? JSON.stringify(overrides) : null]);
  }
}

const BORN = ['town', 'city'].map((settType, i) => clone(generateSettlementPipeline({ settType }, null, { seed: `live-215-${i}`, customContent: {} })));

async function boot(through) {
  const { db } = await chainDb({ through });
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  await q('insert into auth.users(id) values ($1)', [OTHER]);
  await q('insert into public.profiles(id) values ($1) on conflict do nothing', [OTHER]);
  await seed(q, BORN);
  const as = async (role, uid, fn) => {
    await db.exec(`set test.uid = '${uid}'`);
    await db.exec(`set role ${role}`);
    try { return await fn(); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
  };
  const servedAs = (role, uid, slug) => as(role, uid, async () => (await q('select public.get_unlisted_dossier($1) as d', [slug]))[0].d);
  const served = (slug) => servedAs('anon', '', slug);
  const version = (slug) => as('anon', '', async () => (await q('select public.get_unlisted_dossier_version($1) as v', [slug]))[0].v);
  const stored = async (slug = SLUG) => (await q('select data from public.settlements where unlisted_slug = $1', [slug]))[0].data;
  const save = async (mutate, slug = SLUG) => {
    const next = clone(await stored(slug));
    mutate(next);
    await q('update public.settlements set data = $1::jsonb where unlisted_slug = $2', [JSON.stringify(next), slug]);
  };
  const setLive = (on, slug = SLUG) => q('update public.settlements set party_live = $1 where unlisted_slug = $2', [on, slug]);
  return { db, q, as, servedAs, served, version, stored, save, setLive };
}

it('PRESENCE: 215 exists, re-states get_unlisted_dossier and creates the version read', () => {
  expect(M215, '215 on disk').toBeTruthy();
  // RE-AIMED (EDIT MODE 2, the chair's word of 05:36 UTC on 2026-12-17): 225 re-states the players' read to serve the copy
  // the maker's press took (was: 215 for get_unlisted_dossier, 217 for _party_link_served); the version read stays 215's
  const M225 = files.find((f) => f.startsWith('225_'));
  expect(lastDefiner('get_unlisted_dossier')).toBe(M225);
  expect(lastDefiner('get_unlisted_dossier_version')).toBe(M215);
  // SERVER-VEIL 13 (217, (11)): 217 re-stated the served object's overrides line; 225 re-states it through the copy
  // RE-AIMED (the chair's named change (2)(c) of 2026-12-21): 226 and then 227, the chain's newest file that states it, re-state
  // the players' read (was: 225)
  // RE-AIMED, by the second chair's word of 2026-12-22: 243 re-states it with two fences (was: 227)
  // RE-AIMED, by the second chair's word of 2026-12-22: 248 re-states it with the maker's words in place (was: 243)
  // RE-AIMED, by the second chair's word of 2026-12-22: 254 lays the reader's face round it, 248's body kept under a second name (was: 248)
  const M254 = files.find((f) => f.startsWith('254_'));
  expect(lastDefiner('_party_link_served')).toBe(M254);
});

describe('215 on the whole chain', () => {
  let w;
  let cut;
  beforeAll(async () => { w = await boot(215); }, PGLITE_BOOT_TIMEOUT_MS); // 215 itself (216, the log's mask, re-states two gallery reads)
  beforeAll(async () => { cut = await boot(214); }, PGLITE_BOOT_TIMEOUT_MS);

  it('switch off (the default): the version read answers null and the served read says live: false', async () => {
    expect(await w.version(SLUG)).toBeNull();
    expect((await w.served(SLUG)).live).toBe(false);
    expect(await w.version('no-such-link')).toBeNull();
  });

  it("at 215 every other function's definition is unchanged, and the reader keeps its rights, definer, volatility and search_path", async () => {
    const defs = async (x) => new Map((await x.q(`select p.oid::regprocedure::text as sig, md5(pg_get_functiondef(p.oid)) as h,
        p.proacl::text as acl, p.prosecdef, p.provolatile, p.proconfig::text as cfg
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prokind = 'f'`)).map((r) => [r.sig, r]));
    const [at214, at215] = [await defs(cut), await defs(w)];
    const added = [...at215.keys()].filter((k) => !at214.has(k)).sort();
    expect(added).toEqual(['_party_link_served(settlements)', '_party_live_base(settlements)', '_party_live_stamp()', '_party_live_within_bounds(jsonb)', 'get_unlisted_dossier_version(text)']);
    expect([...at214.keys()].filter((k) => !at215.has(k))).toEqual([]);
    const changed = [...at214.keys()].filter((k) => at214.get(k).h !== at215.get(k).h);
    expect(changed).toEqual(['get_unlisted_dossier(text)']);
    const reader = 'get_unlisted_dossier(text)';
    for (const field of ['acl', 'prosecdef', 'provolatile', 'cfg']) expect(at215.get(reader)[field], field).toEqual(at214.get(reader)[field]);
  });

  it("215's answer minus `live`, `$veil.at` and `$veil.mode` is byte-equal to 214's, and `live` is false on every row, for a visitor, a signed-in user and the owner", async () => {
    const viewers = [['anon', ''], ['authenticated', OTHER], ['authenticated', OWNER]];
    for (const slug of [SLUG, SNAP_SLUG, 'live-born-1']) {
      for (const [role, uid] of viewers) {
        const whole = await w.servedAs(role, uid, slug);
        const at214 = await cut.servedAs(role, uid, slug);
        expect(whole.live, `${slug} ${role} ${uid}`).toBe(false);
        expect(Object.keys(whole).filter((k) => !(k in at214))).toEqual(['live']);
        // author_name is the owner's profile name, drawn when each chain's profile row is made
        const a = comparable(whole);
        const b = comparable(at214);
        expect(typeof a.author_name).toBe(typeof b.author_name);
        delete a.author_name;
        delete b.author_name;
        expect(sorted(a), `${slug} ${role} ${uid}`).toBe(sorted(b));
      }
    }
    // the arm is live: at 214 the snapshot share's time and mode are served, at 215 neither is
    const veil214 = (await cut.served(SNAP_SLUG)).gallery_member_overrides.$veil;
    expect([veil214.at, veil214.mode]).toEqual(['2026-12-01T10:00:00.000Z', 'snapshot']);
    expect(Object.keys((await w.served(SNAP_SLUG)).gallery_member_overrides.$veil).filter((k) => k === 'at' || k === 'mode')).toEqual([]);
    expect((await w.q('select count(*)::int as n from public.settlements where party_live'))[0].n).toBe(0);
  });

  it('switch on: the version read answers one opaque uuid and nothing else', async () => {
    await w.setLive(true);
    const res = await w.as('anon', '', () => w.db.query('select * from public.get_unlisted_dossier_version($1)', [SLUG]));
    expect(res.fields.map((f) => f.name)).toEqual(['get_unlisted_dossier_version']);
    expect(res.rows).toHaveLength(1);
    expect(String(res.rows[0].get_unlisted_dossier_version)).toMatch(UUID);
    expect((await w.served(SLUG)).live).toBe(true);
  });

  it('a change to a served fact moves the stamp', async () => {
    const before = await w.version(SLUG);
    const servedBefore = await w.served(SLUG);
    await w.save((d) => { d.npcs[0].name = 'Anabel'; });
    expect(JSON.stringify(await w.served(SLUG))).not.toBe(JSON.stringify(servedBefore));
    const after = await w.version(SLUG);
    expect(after).toMatch(UUID);
    expect(after).not.toBe(before);
  });

  it('a re-save of what is already served leaves the stamp unchanged', async () => {
    const before = await w.version(SLUG);
    await w.save(() => {});
    expect(await w.version(SLUG)).toBe(before);
  });

  // Each withheld edit: the stored row carries the new token, the served read is byte-identical, the stamp holds.
  const WITHHELD = [
    ["a veiled face's role", (d) => { d.npcs[2].role = 'VEILED ROLE BRAVO'; }, 'VEILED ROLE BRAVO'],
    ['a DM-only field', (d) => { d.npcs[0].secret = 'DM ONLY BRAVO'; }, 'DM ONLY BRAVO'],
    ['a covert tie', (d) => { d.relationships[1].note = 'COVERT NOTE BRAVO'; }, 'COVERT NOTE BRAVO'],
    ['a covert allegiance', (d) => { d.npcs[1].allegiance = { power: 'ALLEGIANCE BRAVO', house: 'den' }; }, 'ALLEGIANCE BRAVO'],
  ];
  for (const [what, mutate, token] of WITHHELD) {
    it(`an edit to ${what} (withheld from the served read) leaves the stamp unchanged`, async () => {
      const before = await w.version(SLUG);
      const servedBefore = JSON.stringify(await w.served(SLUG));
      await w.save(mutate);
      const servedAfter = JSON.stringify(await w.served(SLUG));
      expectPresentThenAbsent(JSON.stringify(await w.stored()), servedAfter, token, `${what}: stored, then served`);
      expect(servedAfter).toBe(servedBefore);
      expect(await w.version(SLUG)).toBe(before);
    });
  }

  it('a gallery view and a gallery description leave the stamp unchanged', async () => {
    const before = await w.version(SLUG);
    const views = async () => (await w.q('select view_count from public.settlements where unlisted_slug = $1', [SLUG]))[0].view_count;
    const viewsBefore = await views();
    await w.as('anon', '', () => w.q("select public.bump_public_view('live-ford-public', 'device-215')"));
    expect(await views()).toBe(viewsBefore + 1);
    await w.q("update public.settlements set gallery_description = 'A new blurb' where unlisted_slug = $1", [SLUG]);
    expect(await w.version(SLUG)).toBe(before);
  });

  it("a gallery snapshot's refresh (its copy and its time) leaves the stamp unchanged", async () => {
    await w.setLive(true, SNAP_SLUG);
    const before = await w.version(SNAP_SLUG);
    expect(before).toMatch(UUID);
    const servedBefore = JSON.stringify(await w.served(SNAP_SLUG));
    await w.q('update public.settlements set gallery_member_overrides = $1::jsonb where unlisted_slug = $2',
      [JSON.stringify(writeShareVeil({}, [], { mode: 'snapshot', at: '2026-12-05T03:00:00.000Z', snapshot: { name: 'FROZEN COPY TWO' } })), SNAP_SLUG]);
    expect(JSON.stringify((await w.q('select gallery_member_overrides as o from public.settlements where unlisted_slug = $1', [SNAP_SLUG]))[0].o)).toContain('2026-12-05T03:00:00.000Z');
    expect(JSON.stringify(await w.served(SNAP_SLUG))).toBe(servedBefore);
    expect(await w.version(SNAP_SLUG)).toBe(before);
  });

  it("the gallery page's mode (snapshot or live) leaves the stamp unchanged", async () => {
    const before = await w.version(SNAP_SLUG);
    const servedBefore = JSON.stringify(await w.served(SNAP_SLUG));
    await w.q('update public.settlements set gallery_member_overrides = $1::jsonb where unlisted_slug = $2',
      [JSON.stringify(writeShareVeil({}, [], { mode: 'live', at: '2026-12-05T04:00:00.000Z', snapshot: null })), SNAP_SLUG]);
    expect((await w.q('select gallery_member_overrides as o from public.settlements where unlisted_slug = $1', [SNAP_SLUG]))[0].o.$veil.mode).toBe('live');
    expect(JSON.stringify(await w.served(SNAP_SLUG))).toBe(servedBefore);
    expect(await w.version(SNAP_SLUG)).toBe(before);
  });

  it('the stamp moves exactly when the served read changes', async () => {
    const before = await w.version(SLUG);
    await w.save((d) => { d.institutions = [{ name: 'Night market', category: 'Criminal', desc: 'Stalls at dusk.', tags: ['criminal'] }]; });
    const s1 = JSON.stringify(await w.served(SLUG));
    const mid = await w.version(SLUG);
    expect(mid).not.toBe(before);
    await w.save((d) => { d.institutions[0].desc = 'Stalls at midnight.'; });
    const s2 = JSON.stringify(await w.served(SLUG));
    const after = await w.version(SLUG);
    expect(s2).not.toBe(s1); // the arm is live: the served read changed
    expect(after).not.toBe(mid);
    // the page's own projection of the two reads (the party link's road in gallery.js :: sanitizeDossier)
    const page = (served) => JSON.stringify(projectShareVeil(toPublicSafe(served.dossier, { full: false, memberOverrides: null }), writeShareVeil(served.gallery_member_overrides, [])));
    expect(page(JSON.parse(s2))).toBe(page(JSON.parse(s1)));
  });

  it('a function of the chain re-created between two saves: a save that serves nothing new still leaves the stamp unchanged', async () => {
    // the chain moves: the public sanitizer now also withholds a key it served before
    await w.db.exec('alter function public._gallery_sanitize_public_json(jsonb, text[]) rename to _gallery_sanitize_public_json_215_prev');
    await w.db.exec(`create function public._gallery_sanitize_public_json(value jsonb, path text[] default '{}')
      returns jsonb language sql immutable as $fn$
        select case when jsonb_typeof(r) = 'object' then r - 'tier' else r end
        from (select public._gallery_sanitize_public_json_215_prev(value, path) as r) x $fn$`);
    try {
      // the first save after the move changes only what the link withholds
      const before = await w.version(SLUG);
      const servedBefore = JSON.stringify(await w.served(SLUG));
      await w.save((d) => { d.npcs[0].secret = 'DM ONLY CHARLIE'; });
      expect(JSON.stringify(await w.stored())).toContain('DM ONLY CHARLIE');
      expect(JSON.stringify(await w.served(SLUG))).toBe(servedBefore);
      expect(await w.version(SLUG)).toBe(before);
      // and a served save under the moved chain still moves it
      await w.save((d) => { d.npcs[0].name = 'Anabel the Steady'; });
      expect(await w.version(SLUG)).not.toBe(before);
    } finally {
      await w.db.exec('drop function public._gallery_sanitize_public_json(jsonb, text[])');
      await w.db.exec('alter function public._gallery_sanitize_public_json_215_prev(jsonb, text[]) rename to _gallery_sanitize_public_json');
    }
  });

  it('switching off answers null; a later on draws a fresh value, never an earlier one', async () => {
    const seen = new Set([await w.version(SLUG)]);
    await w.setLive(false);
    expect(await w.version(SLUG)).toBeNull();
    await w.save((d) => { d.npcs[0].name = 'Anabel the Second'; });
    expect(await w.version(SLUG)).toBeNull();
    await w.setLive(true);
    const again = await w.version(SLUG);
    expect(again).toMatch(UUID);
    expect(seen.has(again)).toBe(false);
  });

  it('a revoked link answers null', async () => {
    await w.setLive(true, 'live-born-1');
    expect(await w.version('live-born-1')).toMatch(UUID);
    const id = (await w.q("select id from public.settlements where unlisted_slug = 'live-born-1'"))[0].id;
    await w.as('authenticated', '00000000-0000-0000-0000-000000002162', () => w.q('select public.revoke_settlement_unlisted($1)', [id]));
    expect(await w.version('live-born-1')).toBeNull();
  });

  it('the private record holds the stamp alone, and the version read does the same work for any save (one lookup, no projection)', async () => {
    const cols = (await w.q(`select column_name from information_schema.columns
      where table_schema = 'public' and table_name = 'settlement_party_live' order by ordinal_position`)).map((r) => r.column_name);
    expect(cols).toEqual(['settlement_id', 'version']);
    const src = (await w.q("select prosrc from pg_proc where proname = 'get_unlisted_dossier_version'"))[0].prosrc;
    expect(src).toMatch(/settlement_party_live/);
    // anchored: `src` is the live body (the line above reads it); the reader's own body names what this one must not
    expect(src).not.toMatch(/sanitize|get_unlisted_dossier\(|apply_member_overrides|_party_link_served|md5/i);
  });
});

describe('215: a town that is not live pays nothing on a save', () => {
  let db;
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  const calls = async () => (await q('select n from public._live_215_calls'))[0].n;
  const save = (name) => q(`update public.settlements set data = jsonb_set(data, '{npcs,0,name}', to_jsonb($1::text)) where unlisted_slug = 'paid-link'`, [name]);
  beforeAll(async () => {
    ({ db } = await chainDb());
    // count every run of the served row's function, the comparison's only work
    await q('create table public._live_215_calls (n int not null)');
    await q('insert into public._live_215_calls values (0)');
    await q('alter function public._party_link_served(public.settlements) rename to _party_link_served_215_counted');
    await q(`create function public._party_link_served(s public.settlements) returns jsonb language plpgsql as $f$
      begin update public._live_215_calls set n = n + 1; return public._party_link_served_215_counted(s); end $f$`);
    await q('insert into auth.users(id) values ($1)', [OWNER]);
    await q('insert into public.profiles(id) values ($1) on conflict do nothing', [OWNER]);
    await q(`insert into public.settlements(user_id, name, tier, data, unlisted_slug, visibility)
      values ($1, 'T', 'town', $2::jsonb, 'paid-link', 'unlisted')`, [OWNER, JSON.stringify(TOWN)]);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('switch off: a save it serves runs no comparison; turning on runs none; live: a save it serves runs two (OLD and NEW); turning off runs none', async () => {
    await save('Ana Unshared');
    expect(await calls()).toBe(0);
    await q("update public.settlements set party_live = true where unlisted_slug = 'paid-link'");
    expect(await calls()).toBe(0);
    await save('Ana Shared');
    expect(await calls()).toBe(2); // the arm is live: the counter sees the comparison when there is one
    await q("update public.settlements set party_live = false where unlisted_slug = 'paid-link'");
    expect(await calls()).toBe(2);
    await save('Ana Unshared Again');
    expect(await calls()).toBe(2);
  });

  it('a live town above a bound: a save it serves runs no comparison', async () => {
    await q("update public.settlements set party_live = true where unlisted_slug = 'paid-link'");
    const before = await calls();
    const big = clone(TOWN);
    big.npcs = [...big.npcs, ...Array.from({ length: 200 }, (_, i) => ({ id: `g${i}`, name: `Hand ${i}`, role: 'Hand' }))];
    await q("update public.settlements set data = $1::jsonb where unlisted_slug = 'paid-link'", [JSON.stringify(big)]);
    await save('Ana Large');
    expect(await calls()).toBe(before);
    await q("update public.settlements set party_live = false where unlisted_slug = 'paid-link'");
  });
});

/** The comparison's bounds in 215, on the base it compares (the town, or its narration when the link serves it). */
const BOUND = Object.freeze({ bytes: 1500000, npcs: 182, relationships: 182, institutions: 200, factions: 100, chains: 100, values: 31000 });

describe("215: the comparison's bounds, on what the link would serve", () => {
  let db;
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  const SLUG_B = 'bounded-link';
  const version = async () => { await db.exec('set role anon'); try { return (await q('select public.get_unlisted_dossier_version($1) as v', [SLUG_B]))[0].v; } finally { await db.exec('reset role'); } };
  const served = async () => { await db.exec('set role anon'); try { return (await q('select public.get_unlisted_dossier($1) as d', [SLUG_B]))[0].d; } finally { await db.exec('reset role'); } };
  // 225 (EDIT MODE 2, the chair's word of 05:36 UTC on 2026-12-17): a save reaches the link at the maker's press
  const press = async () => {
    const [{ id }] = await q('select id from public.settlements where unlisted_slug = $1', [SLUG_B]);
    await db.exec(`set test.uid = '${OWNER}'`); await db.exec('set role authenticated');
    try { await q('select public.update_shared_page($1)', [id]); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
  };
  const setData = (d) => q('update public.settlements set data = $1::jsonb where unlisted_slug = $2', [JSON.stringify(d), SLUG_B]);
  const setNarration = (n, shared) => q('update public.settlements set ai_data = $1::jsonb, gallery_share_narrated = $2 where unlisted_slug = $3',
    [JSON.stringify(n ? { aiSettlement: n } : null), shared, SLUG_B]);
  const values = async (j) => (await q(`select count(*)::int as n from jsonb_path_query($1::jsonb, 'strict $.**')`, [JSON.stringify(j)]))[0].n;
  const textBytes = async (j) => (await q('select octet_length($1::jsonb::text) as n', [JSON.stringify(j)]))[0].n;
  const named = (d, name) => { const o = clone(d); o.npcs[0].name = name; return o; };
  const growTo = (d, path, n, make) => {
    const o = clone(d);
    let at = o;
    for (const k of path.slice(0, -1)) at = (at[k] ||= {});
    const key = path.at(-1);
    at[key] = [...(at[key] || [])];
    for (let i = at[key].length; at[key].length < n; i++) at[key].push(make(i));
    return o;
  };
  const LISTS = {
    npcs: [['npcs'], (i) => ({ id: `g${i}`, name: `Hand ${i}`, role: 'Hand' })],
    relationships: [['relationships'], (i) => ({ id: `t${i}`, from: 'n1', to: 'n2', type: 'rivals' })],
    institutions: [['institutions'], (i) => ({ name: `Hall ${i}`, category: 'Civic', desc: 'A hall.' })],
    factions: [['powerStructure', 'factions'], (i) => ({ faction: `Guild ${i}`, power: 1 })],
    chains: [['economicState', 'activeChains'], (i) => ({ chainId: `c${i}`, label: 'A chain' })],
  };
  /** The town padded with withheld text to exactly `target` bytes as text. */
  const toBytes = async (d, target) => {
    const o = clone(d);
    o.dmNotes = '';
    o.dmNotes = 'x'.repeat(Math.max(0, target - (await textBytes(o))));
    o.dmNotes = 'x'.repeat(o.dmNotes.length + target - (await textBytes(o)));
    expect(await textBytes(o)).toBe(target);
    return o;
  };
  /** The town padded with withheld values to exactly `target` of them. */
  const toValues = async (d, target) => {
    const o = clone(d);
    o.dmScratch = [];
    o.dmScratch = Array(Math.max(0, target - (await values(o)))).fill(1);
    expect(await values(o)).toBe(target);
    return o;
  };
  /**
   * Just under: a visible change is compared and moves the stamp. Just over: it stays, and a reload serves the change.
   * `under` and `over` build the town for a given first card name (so a size is taken after the name is set).
   */
  async function bothSides(under, over) {
    try {
      await setData(await under('Ana Under'));
      const v0 = await version();
      await setData(await under('Ana Under, Moved'));
      expect(await version(), 'just under: the visible change moves the stamp').not.toBe(v0);
      await setData(await over('Ana Over'));
      const v2 = await version();
      await setData(await over('Ana Over, Moved'));
      expect(await version(), 'just over: the stamp stays').toBe(v2);
      await press(); // RE-AIMED (225): a press, then a reload, serves the change
      expect((await served()).dossier.npcs[0].name, 'a press, then a reload, serves the change').toBe('Ana Over, Moved');
    } finally {
      await setData(TOWN);
    }
  }
  beforeAll(async () => {
    ({ db } = await chainDb());
    await q('insert into auth.users(id) values ($1)', [OWNER]);
    await q('insert into public.profiles(id) values ($1) on conflict do nothing', [OWNER]);
    await q(`insert into public.settlements(user_id, name, tier, data, unlisted_slug, visibility, party_live)
      values ($1, 'T', 'town', $2::jsonb, $3, 'unlisted', true)`, [OWNER, JSON.stringify(TOWN), SLUG_B]);
  }, PGLITE_BOOT_TIMEOUT_MS);

  for (const [bound, [path, make]] of Object.entries(LISTS)) {
    it(`${bound}: at most ${BOUND[bound]} the comparison runs; above, the stamp stays and a reload serves the change`, async () => {
      await bothSides(async (n) => named(growTo(TOWN, path, BOUND[bound], make), n), async (n) => named(growTo(TOWN, path, BOUND[bound] + 1, make), n));
    });
  }

  it(`the base's values: at most ${BOUND.values} the comparison runs; above, the stamp stays and a reload serves the change`, async () => {
    await bothSides((n) => toValues(named(TOWN, n), BOUND.values), (n) => toValues(named(TOWN, n), BOUND.values + 1));
  });

  it(`the base's bytes: at most ${BOUND.bytes} the comparison runs; above, the stamp stays and a reload serves the change`, async () => {
    await bothSides((n) => toBytes(named(TOWN, n), BOUND.bytes), (n) => toBytes(named(TOWN, n), BOUND.bytes + 1));
  });

  it('a narration the link does not serve never counts: a visible change on the town moves the stamp', async () => {
    const narration = await toBytes({ ...clone(TOWN), name: 'Narrated Ford' }, BOUND.bytes + 100000);
    await setNarration(narration, false);
    try {
      const v0 = await version();
      await setData(named(TOWN, 'Ana Beside A Long Narration'));
      expect(await version()).not.toBe(v0);
    } finally { await setNarration(null, false); await setData(TOWN); }
  });

  it('a narration the link serves is the base: above the bound the stamp stays and a reload serves the change', async () => {
    const narration = await toBytes(clone(TOWN), BOUND.bytes + 100000);
    await setNarration(named(narration, 'Ana Narrated'), true);
    try {
      const v0 = await version();
      await setNarration(named(narration, 'Ana Narrated Moved'), true);
      expect(await version()).toBe(v0);
      await press(); // RE-AIMED (225): a press, then a reload, serves the change
      expect((await served()).dossier.npcs[0].name).toBe('Ana Narrated Moved');
    } finally { await setNarration(null, false); await setData(TOWN); }
  });
});

describe("215 under the hosted platform's default privileges", () => {
  let db;
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  const as = async (role, uid, fn) => {
    await db.exec(`set test.uid = '${uid}'`);
    await db.exec(`set role ${role}`);
    try { return await fn(); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
  };
  const version = () => as('anon', '', async () => (await q('select public.get_unlisted_dossier_version($1) as v', [SLUG]))[0].v);
  const ownerSave = async (mutate) => {
    const data = clone((await q('select data from public.settlements where unlisted_slug = $1', [SLUG]))[0].data);
    mutate(data);
    await as('authenticated', OWNER, () => db.query('update public.settlements set data = $1::jsonb where unlisted_slug = $2', [JSON.stringify(data), SLUG]));
  };
  beforeAll(async () => {
    ({ db } = await bootHostedChain());
    for (const id of [OWNER, OTHER]) {
      await q('insert into auth.users(id) values ($1)', [id]);
      await q('insert into public.profiles(id) values ($1) on conflict do nothing', [id]);
    }
    await q(`insert into public.settlements(user_id, name, tier, data, unlisted_slug, visibility)
      values ($1, 'T', 'town', $2::jsonb, $3, 'unlisted')`, [OWNER, JSON.stringify(TOWN), SLUG]);
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('the private record keeps row level security on and has no policy', async () => {
    expect((await q("select relrowsecurity from pg_class where oid = 'public.settlement_party_live'::regclass"))[0].relrowsecurity).toBe(true);
    expect((await q("select count(*)::int as n from pg_policies where schemaname = 'public' and tablename = 'settlement_party_live'"))[0].n).toBe(0);
  });

  it("the stamp's private record is readable and writable by no client role", async () => {
    for (const [role, uid] of [['anon', ''], ['authenticated', OWNER]]) {
      await as(role, uid, async () => {
        await expect(db.query('select * from public.settlement_party_live')).rejects.toThrow(/permission denied/);
        await expect(db.query('insert into public.settlement_party_live values (gen_random_uuid(), gen_random_uuid())')).rejects.toThrow(/permission denied/);
      });
    }
  });

  it("the served row's function is closed to every client role; the version read is open to a visitor and a signed-in user", async () => {
    const can = async (role, fn) => (await q('select has_function_privilege($1, $2, \'execute\') as ok', [role, fn]))[0].ok;
    for (const role of ['anon', 'authenticated']) {
      expect(await can(role, 'public._party_link_served(public.settlements)'), role).toBe(false);
      expect(await can(role, 'public._party_live_stamp()'), role).toBe(false);
      expect(await can(role, 'public.get_unlisted_dossier_version(text)'), role).toBe(true);
      expect(await can(role, 'public.get_unlisted_dossier(text)'), role).toBe(true);
    }
  });

  it('the owner alone turns the switch; anon and another user change nothing', async () => {
    await as('anon', '', () => db.query('update public.settlements set party_live = true where unlisted_slug = $1', [SLUG]).catch(() => null));
    await as('authenticated', OTHER, () => db.query('update public.settlements set party_live = true where unlisted_slug = $1', [SLUG]).catch(() => null));
    expect(await version()).toBeNull();
    await as('authenticated', OWNER, () => db.query('update public.settlements set party_live = true where unlisted_slug = $1', [SLUG]));
    expect(String(await version())).toMatch(UUID);
    await as('authenticated', OTHER, () => db.query('update public.settlements set party_live = false where unlisted_slug = $1', [SLUG]).catch(() => null));
    expect(String(await version())).toMatch(UUID);
  });

  it("the signed-in owner's save of a live town runs through every trigger of the table: a served change moves the stamp, a withheld one does not", async () => {
    const triggers = (await q(`select tgname, tgtype from pg_trigger where tgrelid = 'public.settlements'::regclass and not tgisinternal`)).map((r) => r.tgname);
    expect(triggers).toContain('trg_guard_server_owned_columns');
    expect(triggers).toContain('trg_party_live_stamp_update');
    const v0 = await version();
    await ownerSave((d) => { d.npcs[0].secret = 'DM ONLY DELTA'; });
    expect(await version()).toBe(v0);
    await ownerSave((d) => { d.npcs[0].name = 'Ana of the Ford'; });
    const v1 = await version();
    expect(String(v1)).toMatch(UUID);
    expect(v1).not.toBe(v0);
  });
});
