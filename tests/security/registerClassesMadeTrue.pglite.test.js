/**
 * registerClassesMadeTrue.pglite.test.js — migration 232, on the WHOLE chain as the hosted platform runs it
 * (tests/security/hostedDefaultHarness.js), through the calls the pages, the row rules and the server make.
 *
 *   1. The four functions 232 classes answer their rightful callers and the server, and no other caller.
 *   2. Nothing that runs with its caller's rights needs the two that no client role executes.
 *   3. The pages' own calls and the row rules of settlements, saved_maps and profiles are answered as before.
 *   4. The public lists read three stored values within their type: a listed row holding an odd value is served
 *      with every other row.
 *   5. The public lists read a long value once and never grow it: held by lengths and counts, never by a clock; and the
 *      tiles of towns within the site's own fields are letter for letter what the chain before 232 serves.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootHostedChain, ENVIRONMENTAL_FAILURE, migrationFiles } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget

const MAKER = '23200000-0000-4000-8000-000000000001';
const OTHER = '23200000-0000-4000-8000-000000000002';
const SUPPORT = '23200000-0000-4000-8000-000000000003';
const TICKET = '23200000-0000-4000-8000-0000000000d1';
const TOWNS = ['Ashford', 'Birchham', 'Cresswell'].map((name, i) => ({ name, id: `23200000-0000-4000-8000-0000000000a${i + 1}` }));
const [ASH, BIRCH, CRESS] = TOWNS;
const MAPS = ['North', 'South'].map((name, i) => ({ name, id: `23200000-0000-4000-8000-0000000000b${i + 1}`, slug: `map-232-${i + 1}` }));

let chain;
let db;

/** Run `sql` as `role` with `uid` as auth.uid(): { rows } or { error }. */
async function as(role, uid, sql, params = []) {
  await db.exec(`set test.uid = '${uid ?? ''}'; set request.jwt.claim.role = '${role}'; set role ${role};`);
  try {
    const r = await db.query(sql, params);
    return { rows: r.rows, count: r.affectedRows ?? 0 };
  } catch (e) {
    return { error: String(e?.message || e) };
  } finally {
    await db.exec('reset role; reset request.jwt.claim.role; reset test.uid;');
  }
}
const visitor = (sql, params) => as('anon', null, sql, params);
const signedIn = (uid, sql, params) => as('authenticated', uid, sql, params);
const server = (sql, params) => as('service_role', null, sql, params);
const refusal = (name) => new RegExp(`^permission denied for function ${name}$`);

const THREAD = `select kind, visibility, body from public.list_ticket_thread('${TICKET}')`;
const listed = async (sort = 'relevant') => {
  const r = await visitor("select name, population, updated_at::text as updated_at, total_count from public.list_gallery_dossiers(0, 24, $1, '', '{}'::jsonb, false)", [sort]);
  expect(r.error, `the list by ${sort}`).toBeUndefined();
  return r.rows;
};
const names = (rows) => rows.map((r) => r.name).sort();
const ALL_TOWNS = TOWNS.map((t) => t.name).sort();

/** The maker presses Update shared page, as the page does. */
const press = async (id) => {
  const r = await signedIn(MAKER, 'select public.update_shared_page($1)', [id]);
  expect(r.error, 'the press').toBeUndefined();
};
/** Lay a stored population (raw JSON text) on a town and press it. */
const population = async (id, json) => {
  await db.query("update public.settlements set data = jsonb_set(data, '{population}', $2::jsonb) where id = $1", [id, json]);
  await press(id);
};

beforeAll(async () => {
  chain = await bootHostedChain();
  db = chain.db;
  await db.exec(`
    insert into auth.users (id, email) values ('${MAKER}', 'maker@example.test'), ('${OTHER}', 'other@example.test'), ('${SUPPORT}', 'support@example.test');
    update public.profiles set tier = 'premium' where id = '${MAKER}';
    update public.profiles set role = 'support' where id = '${SUPPORT}';
    insert into public.support_messages (id, user_id, email, subject, message) values ('${TICKET}', '${MAKER}', 'maker@example.test', 'A question', 'How do I print it?');
    insert into public.support_ticket_events (ticket_id, kind, visibility, body) values
      ('${TICKET}', 'user_reply', 'user', 'Press Print.'), ('${TICKET}', 'internal_note', 'internal', 'Seen before.');
  `);
  for (const [i, t] of TOWNS.entries()) {
    await db.query("insert into public.settlements (id, user_id, name, tier, data) values ($1, $2, $3, 'village', $4::jsonb)", [t.id, MAKER, t.name, JSON.stringify({ name: t.name, population: 100 * (i + 1) })]);
    const r = await signedIn(MAKER, 'select public.publish_settlement($1)', [t.id]);
    expect(r.error, `${t.name} is listed`).toBeUndefined();
    await press(t.id);
  }
  for (const m of MAPS) {
    await db.query(`insert into public.saved_maps (id, user_id, name, map_data, is_public, public_slug, published_at, share_kind, gallery_share_campaign)
      values ($1, $2, $3, $4::jsonb, true, $5, now(), 'map_with_campaign', true)`,
    [m.id, MAKER, m.name, JSON.stringify({ campaign: { settlementIds: [ASH.id, BIRCH.id] } }), m.slug]);
  }
}, PGLITE_BOOT_TIMEOUT_MS);

afterAll(async () => { await db?.close(); });

describe('the chain with 232', () => {
  it('replays; the only statements that raise are PGlite lacking pg_cron', () => {
    expect(chain.files.some((f) => f.startsWith('232_'))).toBe(true);
    expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
  });
});

describe('list_ticket_thread: the ticket\'s owner and staff', () => {
  it('its owner reads the thread, never an internal note', async () => {
    expect((await signedIn(MAKER, THREAD)).rows.map((r) => r.body)).toEqual(['How do I print it?', 'Press Print.']);
  });
  it('a support agent reads the whole thread', async () => {
    expect((await signedIn(SUPPORT, THREAD)).rows.map((r) => r.body).sort()).toEqual(['How do I print it?', 'Press Print.', 'Seen before.']);
  });
  it('another signed-in user, and a caller with no account behind it, read nothing', async () => {
    expect(await signedIn(OTHER, THREAD)).toMatchObject({ rows: [] });
    expect(await signedIn(null, THREAD)).toMatchObject({ rows: [] });
    expect(await server(THREAD)).toMatchObject({ rows: [] });
  });
  it('a signed-out caller may not call it', async () => {
    expect((await visitor(THREAD)).error).toMatch(refusal('list_ticket_thread'));
  });
});

describe('has_role and profile_has_premium_access: the server and functions that run with their owner\'s rights', () => {
  const calls = {
    has_role: `select public.has_role('${SUPPORT}', array['support']) as ok`,
    profile_has_premium_access: `select public.profile_has_premium_access('${MAKER}') as ok`,
  };
  for (const [name, sql] of Object.entries(calls)) {
    it(`${name}: signed out and signed in alike may not call it; the server is answered`, async () => {
      expect((await visitor(sql)).error).toMatch(refusal(name));
      for (const uid of [MAKER, OTHER, SUPPORT]) expect((await signedIn(uid, sql)).error).toMatch(refusal(name));
      expect((await server(sql)).rows).toEqual([{ ok: true }]);
    });
    it(`${name}: no rule, view, default, constraint or trigger holds it, and no function that runs with its caller's rights names it`, async () => {
      expect((await db.query(`select pg_describe_object(classid, objid, objsubid) as holder from pg_depend
        where refclassid = 'pg_proc'::regclass and refobjid in (select oid from pg_proc where proname = $1 and pronamespace = 'public'::regnamespace)`, [name])).rows).toEqual([]);
      // The same by the text each rule, view, default and constraint prints, so one that comes later and names it reds here.
      expect((await db.query(`select what from (
          select 'rule ' || schemaname || '.' || tablename || ': ' || policyname as what, concat_ws(' ', qual, with_check) as says from pg_policies
          union all select 'view ' || schemaname || '.' || viewname, definition from pg_views where schemaname not in ('pg_catalog', 'information_schema')
          union all select 'default of ' || adrelid::regclass, pg_get_expr(adbin, adrelid) from pg_attrdef
          union all select 'constraint ' || conname, pg_get_constraintdef(oid) from pg_constraint) t
        where says ~ ('\\m' || $1 || '\\M') order by 1`, [name])).rows).toEqual([]);
      const named = (await db.query(`select p.oid::regprocedure::text as sig, p.prosecdef as definer from pg_proc p
        where p.pronamespace = 'public'::regnamespace and p.proname <> $1 and p.prosrc ~ ('\\m' || $1 || '\\M')`, [name])).rows;
      expect(named.filter((f) => !f.definer).map((f) => f.sig)).toEqual([]);
      if (name === 'has_role') expect(named.length, 'the read finds the functions that do name it').toBeGreaterThan(10);
    });
  }
  it('the role tests that read it still answer', async () => {
    const mine = 'select public.current_user_is_support_or_higher() as staff, public.current_user_has_role(array[\'support\']) as role';
    expect((await signedIn(SUPPORT, mine)).rows).toEqual([{ staff: true, role: true }]);
    expect((await signedIn(MAKER, mine)).rows).toEqual([{ staff: false, role: false }]);
  });
});

describe('account_is_active: a signed-in caller and the server', () => {
  const sql = `select public.account_is_active('${MAKER}') as ok`;
  it('a signed-out caller may not call it; a signed-in one and the server are answered', async () => {
    expect((await visitor(sql)).error).toMatch(refusal('account_is_active'));
    expect((await signedIn(MAKER, sql)).rows).toEqual([{ ok: true }]);
    expect((await server(sql)).rows).toEqual([{ ok: true }]);
  });
  it('one function that runs with its caller\'s rights names it, and only after it has refused a signed-out caller', async () => {
    // 238: a ticket filed from a page; requestsAndTickets.pglite.test.js holds the order
    expect((await db.query(`select p.oid::regprocedure::text as sig from pg_proc p where p.pronamespace = 'public'::regnamespace
      and not p.prosecdef and p.prosrc ~ '\\maccount_is_active\\M'`)).rows).toEqual([{ sig: 'support_ticket_assign_number()' }]);
  });
  it('no rule a signed-out read passes through holds it', async () => {
    expect((await db.query(`select tablename || ': ' || policyname as rule from pg_policies
      where cmd in ('SELECT', 'ALL') and coalesce(qual, '') || coalesce(with_check, '') ~ 'account_is_active'`)).rows).toEqual([]);
  });
});

describe('the row rules and the pages\' own calls are answered as before', () => {
  it('a signed-in maker writes their own settlement, map and profile, and no one else\'s', async () => {
    const id = '23200000-0000-4000-8000-0000000000e1';
    const map = '23200000-0000-4000-8000-0000000000e2';
    expect((await signedIn(MAKER, "insert into public.settlements (id, user_id, name, tier, data) values ($1, $2, 'Draft', 'village', '{}'::jsonb)", [id, MAKER])).count).toBe(1);
    expect((await signedIn(MAKER, "update public.settlements set name = 'Draft two' where id = $1", [id])).count).toBe(1);
    expect((await signedIn(OTHER, "update public.settlements set name = 'Theirs' where id = $1", [id]))).toMatchObject({ count: 0 });
    expect((await signedIn(MAKER, 'delete from public.settlements where id = $1', [id])).count).toBe(1);
    expect((await signedIn(MAKER, "insert into public.saved_maps (id, user_id, name, map_data) values ($1, $2, 'Draft map', '{}'::jsonb)", [map, MAKER])).count).toBe(1);
    expect((await signedIn(MAKER, "update public.saved_maps set name = 'Draft map two' where id = $1", [map])).count).toBe(1);
    expect((await signedIn(MAKER, 'delete from public.saved_maps where id = $1', [map])).count).toBe(1);
    expect((await signedIn(MAKER, 'update public.profiles set avatar_url = null where id = $1', [MAKER])).count).toBe(1);
  });
  it('a signed-out reader reads the tables through their rules, and nothing raises', async () => {
    for (const t of ['settlements', 'saved_maps']) expect((await visitor(`select id from public.${t}`)).error, t).toBeUndefined();
  });
  it('every open page\'s read is answered signed out, and signed in', async () => {
    const slug = (await db.query('select public_slug as s from public.settlements where id = $1', [ASH.id])).rows[0].s;
    const calls = {
      get_ai_pricing: ['select public.get_ai_pricing() as r'],
      list_gallery_dossiers: ['select name from public.list_gallery_dossiers()'],
      list_gallery_maps: ['select name from public.list_gallery_maps()'],
      list_gallery_from_maker: ['select name from public.list_gallery_from_maker($1)', [slug]],
      list_gallery_more_by_creator: ['select name from public.list_gallery_more_by_creator($1)', [slug]],
      get_gallery_dossier: ['select name from public.get_gallery_dossier($1)', [slug]],
      get_gallery_map: ['select public.get_gallery_map($1) as r', [MAPS[0].slug]],
      get_gallery_summaries: ['select public_slug from public.get_gallery_summaries($1)', [[slug]]],
    };
    for (const [name, [sql, params]] of Object.entries(calls)) {
      for (const [who, r] of [['signed out', await visitor(sql, params)], ['signed in', await signedIn(OTHER, sql, params)]]) {
        expect(r.error, `${name}, ${who}`).toBeUndefined();
        expect(r.rows.length, `${name}, ${who}`).toBeGreaterThan(0);
      }
    }
  });
  it('the lists that may be empty answer without raising', async () => {
    for (const sql of [`select * from public.list_gallery_comments('${ASH.id}')`, 'select * from public.list_featured_dossiers()',
      'select * from public.list_featured_maps()', 'select public.founders_roll()', 'select public.founder_seats_taken()']) {
      expect((await visitor(sql)).error, sql).toBeUndefined();
    }
    // RE-AIMED (253, the second chair's named change of 2026-12-22): these two answer no client
    for (const sql of ['select * from public.list_curated_dossiers()', 'select * from public.list_founder_seats_public()']) {
      expect(String((await visitor(sql)).error), sql).toMatch(/permission denied for function/);
    }
  });
});

describe('the public lists read three stored values within their type', () => {
  it('a population of one to nine digits is served as it stands; any other leaves the row listed with none', async () => {
    expect(Object.fromEntries((await listed()).map((r) => [r.name, r.population]))).toEqual({ Ashford: 100, Birchham: 200, Cresswell: 300 });
    for (const [json, served] of [['999999999', 999999999], ['1000000000', null], ['2147483648', null], ['99999999999999999999', null], ['1e30', null], ['-5', null], ['12.5', null], ['"many"', null], ['"42"', 42], ['{}', null], ['null', null]]) {
      await population(BIRCH.id, json);
      const rows = await listed();
      expect(names(rows), `population ${json}`).toEqual(ALL_TOWNS);
      expect(rows.find((r) => r.name === 'Birchham').population, `population ${json}`).toBe(served);
      const slug = (await db.query('select public_slug as s from public.settlements where id = $1', [ASH.id])).rows[0].s;
      expect(names((await visitor('select name from public.list_gallery_from_maker($1)', [slug])).rows ?? []), `population ${json}`).toEqual(['Birchham', 'Cresswell']);
      expect(names((await visitor('select name from public.list_gallery_more_by_creator($1)', [slug])).rows ?? []), `population ${json}`).toEqual(['Birchham', 'Cresswell']);
    }
    await population(BIRCH.id, '200');
  });
  it('a stored time that is not finite leaves the whole list served, in every order, that row included', async () => {
    for (const at of ['infinity', '-infinity']) {
      await db.query('update public.settlements set gallery_updated_at = $2::timestamptz where id = $1', [CRESS.id, at]);
      for (const sort of ['relevant', 'top_voted', 'most_viewed', 'most_commented', 'newest', 'recently_updated', 'population_desc', 'population_asc', 'name_asc', 'most_alive']) {
        const rows = await listed(sort);
        expect(names(rows), `${at}, ${sort}`).toEqual(ALL_TOWNS);
        expect(rows.every((r) => Number(r.total_count) === 3)).toBe(true);
      }
      expect((await listed()).find((r) => r.name === 'Cresswell').updated_at, 'the value itself is not changed').toBe(at);
    }
    await db.query('update public.settlements set gallery_updated_at = now() where id = $1', [CRESS.id]);
  });
  it('a time ahead of today earns the age term of today, and no more', async () => {
    await db.query("update public.settlements set gallery_updated_at = now(), published_at = now() - interval '1 day' where id = any($1)", [[ASH.id, BIRCH.id]]);
    await db.query("update public.settlements set gallery_updated_at = '3000-01-01', published_at = now() - interval '2 days' where id = $1", [CRESS.id]);
    expect((await listed()).map((r) => r.name).at(-1), 'level on the age term, the last one shared stands last').toBe('Cresswell');
    await db.query('update public.settlements set gallery_updated_at = now(), published_at = now() where id = $1', [CRESS.id]);
  });
  it('the age term still orders a finite time: the newer row before the older', async () => {
    await db.query("update public.settlements set gallery_updated_at = now() - interval '100 days' where id = $1", [CRESS.id]);
    await db.query('update public.settlements set gallery_updated_at = now() where id = any($1)', [[ASH.id, BIRCH.id]]);
    const order = (await listed()).map((r) => r.name);
    expect(order.at(-1)).toBe('Cresswell');
  });
  it('a map whose member list is not a list counts no member, and every map is served', async () => {
    const maps = async () => {
      const r = await visitor('select name, member_count from public.list_gallery_maps()');
      expect(r.error).toBeUndefined();
      return Object.fromEntries(r.rows.map((m) => [m.name, m.member_count]));
    };
    expect(await maps()).toEqual({ North: 2, South: 2 });
    for (const json of ['{}', '"x"', '7', 'true', 'null']) {
      await db.query("update public.saved_maps set map_data = jsonb_set(map_data, '{campaign,settlementIds}', $2::jsonb) where id = $1", [MAPS[1].id, json]);
      expect(await maps(), `settlementIds ${json}`).toEqual({ North: 2, South: 0 });
    }
    await db.query("update public.saved_maps set map_data = map_data #- '{campaign,settlementIds}' where id = $1", [MAPS[1].id]);
    expect(await maps(), 'no settlementIds at all').toEqual({ North: 2, South: 0 });
  });
});

const PHRASE = 'an unseen interest';
const row = async (name) => {
  const r = await visitor("select * from public.list_gallery_dossiers(0, 24, 'name_asc', '', '{}'::jsonb, false)");
  expect(r.error).toBeUndefined();
  return r.rows.find((x) => x.name.startsWith(name));
};
/** Lay a whole record on a town and press it. */
const record = async (id, data) => {
  await db.query('update public.settlements set data = $2::jsonb where id = $1', [id, JSON.stringify(data)]);
  await press(id);
};
const hiddenPowers = (all) => ({ factions: all.map((faction) => ({ faction, power: 5, hidden: true })) });

/** Each of a tile's nine labels, laid alone where its reader looks first in the record. */
const LABELS = {
  terrain: (v) => ({ config: { terrainType: v } }), government_type: (v) => ({ powerStructure: { government: v } }), magic_level: (v) => ({ config: { magicLevel: v } }),
  stability: (v) => ({ powerStructure: { stability: v } }), primary_resource: (v) => ({ config: { nearbyResources: [v] } }), threat_level: (v) => ({ threatProfile: { level: v } }),
  culture: (v) => ({ config: { culture: v } }), prosperity: (v) => ({ economicState: { prosperity: v } }), primary_deity: (v) => ({ config: { primaryDeitySnapshot: { name: v } } }),
};

describe('the public lists read a long value once and never grow it', () => {
  it('a ten-letter label holding eight one-letter names comes back at ten phrases, 180 letters', async () => {
    await record(CRESS.id, { name: 'Cresswell', config: { terrainType: 'anuseitran' }, powerStructure: hiddenPowers([...'anuseitr']) });
    const { terrain } = await row('Cresswell');
    expect(terrain).toBe(PHRASE.repeat(10));
    expect(terrain.length).toBe(180);
  });
  it('the mask writes the phrase once where a name lies inside it, and is as it was where none does', async () => {
    const mask = async (t, all) => (await db.query('select public._gallery_mask_text($1, $2::text[]) as t', [t, all])).rows[0].t;
    expect(await mask('The Quiet Hand and the interest', ['The Quiet Hand', 'interest', 'unseen'])).toBe(`${PHRASE} and the ${PHRASE}`);
    expect(await mask('Under THE QUIET HAND, near Ashen Circle', ['The Quiet Hand', 'ashen circle', ''])).toBe(`Under ${PHRASE}, near ${PHRASE}`);
    expect(await mask('Forest', ['The Quiet Hand'])).toBe('Forest');
    expect(await mask(null, ['x'])).toBe(null);
  });
  it('a label of 200 characters is served whole; a longer one is left out whole, and the row stays', async () => {
    for (const [n, served] of [[200, 'x'.repeat(200)], [201, null], [5000, null]]) {
      await record(CRESS.id, { name: 'Cresswell', population: 300, config: { terrainType: 'x'.repeat(n), magicLevel: 'low' } });
      expect(await row('Cresswell'), `${n} characters`).toMatchObject({ terrain: served, magic_level: 'low', population: 300 });
    }
  });
  it('each of the nine labels, alone: the hidden name it holds is masked; past 200 characters it is left out whole, never cut', async () => {
    for (const [column, lay] of Object.entries(LABELS)) {
      for (const [value, served] of [['Rule of THE QUIET HAND', `Rule of ${PHRASE}`], [`${'x'.repeat(190)} The Quiet Hand`, null]]) {
        const data = lay(value);
        await record(CRESS.id, { name: 'Cresswell', ...data, powerStructure: { ...data.powerStructure, ...hiddenPowers(['The Quiet Hand']) } });
        // 234: a label is the served record's, which holds no threat
        expect((await row('Cresswell'))[column], `${column}: ${value.length} characters`).toBe(column === 'threat_level' ? null : served);
      }
    }
  });
  it('names the labels do not hold are folded once each, and reach no mask', async () => {
    await record(CRESS.id, { name: 'Cresswell', config: { terrainType: 'Forest', culture: 'Norse' }, powerStructure: hiddenPowers(Array.from({ length: 30 }, (_, i) => `Hand ${i}`)) });
    await db.exec(`begin;
      create sequence public._folds;
      alter function public._gallery_fold_case(text) rename to _fold_as_it_is;
      create function public._gallery_fold_case(t text) returns text language plpgsql volatile as $f$ begin perform nextval('public._folds'); return public._fold_as_it_is(t); end $f$;`);
    try {
      await db.query('select * from public._gallery_public_tile_rows()');
      expect(Number((await db.query('select case when is_called then last_value else 0 end as n from public._folds')).rows[0].n)).toBe(0); // 234: the tile holds the labels as they are served (31 before it)
    } finally {
      await db.exec('rollback');
    }
  });
  it('a tile\'s name, picture text and tags are served to a length', async () => {
    const long = `Cresswell${'n'.repeat(991)}`;
    await db.query('update public.settlements set name = $2, gallery_title = null, gallery_image_alt = $3, gallery_tags = $4 where id = $1',
      [CRESS.id, long, 'a'.repeat(1000), Array.from({ length: 30 }, (_, i) => `${String(i).padStart(2, '0')}${'t'.repeat(98)}`)]);
    await press(CRESS.id);
    const tile = await row('Cresswell');
    expect(tile.name).toBe(long.slice(0, 480));
    expect(tile.gallery_image_alt.length).toBe(500);
    expect(tile.gallery_tags.map((t) => [t.slice(0, 2), t.length])).toEqual(Array.from({ length: 20 }, (_, i) => [String(i).padStart(2, '0'), 64]));
    await db.query("update public.settlements set name = 'Cresswell', gallery_image_alt = null, gallery_tags = '{}' where id = $1", [CRESS.id]);
    await press(CRESS.id);
  });
  it('a tile\'s size word is served to a length; a description or a picture address past its length is left out whole', async () => {
    const lay = async (set, ...values) => {
      await db.query(`update public.settlements set ${set} where id = $1`, [CRESS.id, ...values]);
      await press(CRESS.id);
      return row('Cresswell');
    };
    expect((await lay('tier = $2', 't'.repeat(5000))).tier).toBe('t'.repeat(64));
    for (const [n, served] of [[25_000, true], [25_001, false]]) expect((await lay('gallery_description = $2', '<br>'.repeat(n))).gallery_description, `${n * 4} characters`).toBe(served ? '<br>'.repeat(n) : null);
    for (const [n, served] of [[1000, true], [1001, false]]) expect((await lay('gallery_image_url = $2', 'https://example.test/'.padEnd(n, 'p'))).gallery_image_url, `${n} characters`).toBe(served ? 'https://example.test/'.padEnd(n, 'p') : null);
    await lay("tier = 'village', gallery_description = null, gallery_image_url = null");
  });
  it('a map\'s tags are served to a length; a cover address past its length is left out whole', async () => {
    const map = async (set, ...values) => {
      await db.query(`update public.saved_maps set ${set} where id = $1`, [MAPS[1].id, ...values]);
      return (await visitor('select * from public.list_gallery_maps()')).rows.find((m) => m.slug === MAPS[1].slug);
    };
    const tags = (await map('gallery_tags = $2', Array.from({ length: 30 }, (_, i) => `${String(i).padStart(2, '0')}${'t'.repeat(98)}`))).tags;
    expect(tags.map((t) => [t.slice(0, 2), t.length])).toEqual(Array.from({ length: 20 }, (_, i) => [String(i).padStart(2, '0'), 64]));
    expect((await map("gallery_tags = '{}'")).tags).toEqual([]);
    expect((await map('gallery_tags = null')).tags).toBe(null);
    for (const [n, served] of [[1000, true], [1001, false]]) expect((await map('gallery_image_url = $2', 'https://example.test/'.padEnd(n, 'c'))).image_url, `${n} characters`).toBe(served ? 'https://example.test/'.padEnd(n, 'c') : null);
    await map('gallery_image_url = null');
  });
  it('a map\'s name, description, picture text and backdrop address are served to a length', async () => {
    const url = `https://example.test/${'b'.repeat(2000)}`;
    await db.query("update public.saved_maps set name = $2, gallery_description = $3, gallery_image_alt = $4, map_data = jsonb_set(map_data, '{campaign,mapState}', $5::jsonb) where id = $1",
      [MAPS[1].id, 'm'.repeat(1000), 'd'.repeat(9000), 'a'.repeat(1000), JSON.stringify({ customBackdrop: { imageUrl: url } })]);
    const r = await visitor('select * from public.list_gallery_maps()');
    const map = r.rows.find((m) => m.slug === MAPS[1].slug);
    expect([map.name.length, map.description.length, map.image_alt.length, map.thumb_url]).toEqual([480, 8000, 220, url.slice(0, 1000)]);
    expect(map.backdrop_kind).toBe('image');
  });
});

describe('towns and maps within the site\'s own fields are served letter for letter as before 232', () => {
  /** The same towns and maps on a chain, and every column its public lists serve. */
  const served = async (on) => {
    await on.exec(`insert into auth.users (id, email) values ('${MAKER}', 'maker@example.test') on conflict do nothing;
      delete from public.saved_maps; delete from public.settlements;`);
    const towns = [
      { name: 'Alder', tier: 'town', tags: ['river', 'old walls'], alt: 'A ford at dusk', title: 'Alder on the Water', data: { population: 4200, config: { terrainType: 'river', culture: 'norse', magicLevel: 'low', nearbyResources: ['timber'] }, powerStructure: { government: 'Council of Guilds', stability: 'Stable', factions: [{ faction: 'The Guilds', power: 50 }] }, economicState: { prosperity: 'Comfortable' } } },
      { name: 'Bracken', tier: 'city', tags: [], alt: '', title: null, data: { population: 18000, config: { terrainType: 'forest', primaryDeitySnapshot: { name: 'The quiet hand' } }, powerStructure: { government: 'Rule of The Quiet Hand', stability: 'Shaken by ASHEN CIRCLE and the quiet hand', factions: [{ faction: 'The Quiet Hand', power: 40, hidden: true }, { name: 'Ashen Circle', hidden: true, formerNames: ['Forest Watch'] }] }, threatProfile: { level: 'high' } } },
      { name: 'Ćirić Žabljak', tier: 'village', tags: ['ždrelo'], alt: null, title: ' ', data: { config: { terrainType: 'Ždrelo planina' }, powerStructure: { factions: [{ faction: 'ždrelo', hidden: true }] } } },
    ];
    for (const [i, t] of towns.entries()) {
      const id = `23200000-0000-4000-8000-0000000001a${i}`;
      await on.query("insert into public.settlements (id, user_id, name, tier, data, gallery_title, gallery_image_alt, gallery_tags) values ($1, $2, $3, $4, $5::jsonb, $6, $7, $8)", [id, MAKER, t.name, t.tier, JSON.stringify(t.data), t.title, t.alt, t.tags]);
      await on.exec(`set test.uid = '${MAKER}';`);
      await on.query('select public.publish_settlement($1)', [id]);
      await on.query('select public.update_shared_page($1)', [id]);
      await on.exec('reset test.uid;');
      await on.query("update public.settlements set public_slug = $2, published_at = '2026-01-01T00:00:00Z'::timestamptz + $3 * interval '1 day', gallery_updated_at = '2026-02-01T00:00:00Z' where id = $1", [id, `town-232-${i}`, i]);
    }
    await on.query(`insert into public.saved_maps (id, user_id, name, map_data, is_public, public_slug, published_at, share_kind, gallery_share_campaign, gallery_description, gallery_image_alt, gallery_tags)
      values ('23200000-0000-4000-8000-0000000001b0', $1, 'The Marches', $2::jsonb, true, 'marches-232', '2026-01-01T00:00:00Z', 'map_with_campaign', true, '<p>Three towns.</p>', 'The river lands', array['war']),
             ('23200000-0000-4000-8000-0000000001b1', $1, 'Bare', '{}'::jsonb, true, 'bare-232', '2026-01-02T00:00:00Z', 'map', false, null, null, null)`,
    [MAKER, JSON.stringify({ campaign: { settlementIds: ['23200000-0000-4000-8000-0000000001a0', 'local-1'], mapState: { customBackdrop: { imageUrl: 'https://example.test/marches.webp' } } } })]);
    const out = {};
    for (const [what, sql] of Object.entries({
      list_gallery_dossiers: "select * from public.list_gallery_dossiers(0, 24, 'relevant', '', '{}'::jsonb, false)",
      list_gallery_from_maker: "select * from public.list_gallery_from_maker('town-232-0')",
      list_gallery_more_by_creator: "select * from public.list_gallery_more_by_creator('town-232-0', 12)",
      list_gallery_maps: 'select * from public.list_gallery_maps()',
    })) out[what] = (await on.query(sql)).rows.map((r) => ({ ...r, author_name: null })); // a new account's public name is drawn at random
    return out;
  };
  it('every column of every list is the same on the chain before 232 and on the whole chain', async () => {
    const before = await bootHostedChain({ upTo: Math.max(...migrationFiles().map((f) => Number(f.slice(0, 3))).filter((n) => n < 232)) });
    try {
      const [old, now] = [await served(before.db), await served(db)];
      expect(old.list_gallery_dossiers.map((r) => r.name).sort()).toEqual(['Alder on the Water', 'Bracken', 'Ćirić Žabljak']);
      expect(old.list_gallery_dossiers.find((r) => r.name === 'Bracken')).toMatchObject({ government_type: `Rule of ${PHRASE}`, stability: `Shaken by ${PHRASE} and ${PHRASE}`, primary_deity: PHRASE, gallery_tags: [] });
      expect(old.list_gallery_maps.length).toBe(2);
      // 234: the served record holds no threat, so that cell alone is empty; every other column is as it was
      expect(now).toEqual(Object.fromEntries(Object.entries(old).map(([list, rows]) => [list, rows.map((r) => ('threat_level' in r ? { ...r, threat_level: null } : r))])));
    } finally {
      await before.db.close();
    }
  }, PGLITE_BOOT_TIMEOUT_MS);
});
