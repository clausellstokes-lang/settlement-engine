/**
 * galleryListsReadATile.pglite.test.js: migration 234, on the WHOLE chain as the hosted platform runs it
 * (tests/security/hostedDefaultHarness.js).
 *
 *   1. The lists print, letter for letter, what they printed before 234, over settlements the generator makes and settlements laid
 *      by hand; the settlements shared before it take their tile in the migration, and nothing else of any row moves.
 *   2. The plan of every list names the tile and never the shared copy, nor a function that reads it.
 *   3. A tile's labels are the served record's: a name the share holds back is on no tile, and on no label of the page.
 *   4. The tile is written in the same write as every change of what it is made from, and in no other; no client writes it.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootHostedChain, ENVIRONMENTAL_FAILURE, migrationFiles, MIGRATIONS_DIR } from './hostedDefaultHarness.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const PGLITE_BOOT_TIMEOUT_MS = 240_000; // deadlock guard, not a perf budget
const MAKER = '23400000-0000-4000-8000-000000000001';
const READER = '23400000-0000-4000-8000-000000000002';
const NAME = 'maker_of_234';
const PHRASE = 'an unseen interest';
const LABELS = ['terrain', 'government_type', 'magic_level', 'stability', 'primary_resource', 'threat_level', 'culture', 'prosperity', 'primary_deity'];
const idOf = (n) => `23400000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const plain = (v) => JSON.parse(JSON.stringify(v));

let db; // the whole chain
let old; // the chain up to 233, then 234's file run on it with settlements already shared

const run = (on) => {
  const q = async (sql, params = []) => (await on.query(sql, params)).rows;
  const as = async (role, uid, sql, params) => {
    await on.exec(`set test.uid = '${uid}'; set request.jwt.claim.role = '${role}'; set role ${role};`);
    try { return await q(sql, params); } finally { await on.exec('reset role; reset request.jwt.claim.role; reset test.uid;').catch(() => {}); } // in a transaction, the call's own error is the one shown
  };
  return { q, as, maker: (sql, params) => as('authenticated', MAKER, sql, params), anon: (sql, params) => as('anon', '', sql, params) };
};
const accounts = `insert into auth.users (id, email) values ('${MAKER}', 'maker@example.test'), ('${READER}', 'reader@example.test');
  update public.profiles set tier = 'premium', external_name = '${NAME}' where id = '${MAKER}';`;

const factions = (...all) => all.map(([faction, more]) => ({ faction, power: 20, ...more }));
/** Every label at the place its reader looks first, one value for each. */
const labelled = (v) => ({
  population: 900,
  config: { terrainType: v('terrain'), magicLevel: v('magic'), nearbyResources: [v('resource')], culture: v('culture'), primaryDeitySnapshot: { name: v('deity') } },
  powerStructure: { government: v('government'), stability: v('stability') },
  economicState: { prosperity: v('prosperity') },
});
const HIDDEN = factions(['The Quiet Hand', { hidden: true }], ['Ashen Circle', { hidden: true, formerNames: ['Forest Watch'] }], ['The Guilds', {}]);
const withFactions = (record, rows) => ({ ...record, powerStructure: { ...record.powerStructure, factions: rows } });

/** The settlements of the lists: the generator's own, and those laid by hand. `lay` is the row's own columns. */
const TOWNS = [
  ...['thorp', 'hamlet', 'village', 'town', 'city'].map((settType, i) => {
    const record = plain(generateSettlementPipeline({ settType }, null, { seed: `gallery-tile-${i}`, customContent: {} }));
    return { name: `${record.name} ${i}`, tier: record.tier, record, lay: i === 1 ? { gallery_title: `  ${record.name} by the Water `, gallery_summary: 'Three lines.', gallery_description: '<p>A <b>ford</b>.</p>', gallery_image_url: 'https://example.test/ford.webp', gallery_image_alt: 'A ford at dusk', gallery_tags: ['river', 'old walls'], gallery_importable: true, gallery_facet_at_war: true, gallery_facet_aliveness: 40 } : {} };
  }),
  { name: 'Bracken', tier: 'city', record: withFactions(labelled((k) => `${k} of THE QUIET HAND and Forest Watch`), HIDDEN), lay: { gallery_tags: [], gallery_summary: '' } },
  { name: 'Open', tier: 'town', record: withFactions(labelled((k) => `${k} of The Quiet Hand`), HIDDEN), lay: { gallery_share_dm: true } },
  { name: 'Narrated', tier: 'town', record: withFactions(labelled((k) => `${k} told`), HIDDEN), ai: withFactions(labelled((k) => `${k} told`), HIDDEN), lay: { gallery_share_narrated: true, gallery_title: '   ' } },
  { name: 'Odd', tier: 'village', record: { population: 'many', config: { terrainType: '', terrainOverride: 'marsh', magicLevel: 'x'.repeat(201) }, powerStructure: { governingName: 'Reeve' } }, lay: { gallery_title: 'T'.repeat(480), gallery_tags: Array.from({ length: 24 }, (_, i) => `tag ${i}`) } },
  { name: 'Bare', tier: 'village', record: {}, lay: {} },
].map((t, i) => ({ ...t, id: idOf(100 + i), slug: `tile-${i}` }));
const FACETS = (r) => ({ gallery_facet_culture: r.config?.culture ?? null, gallery_facet_prosperity: r.economicState?.prosperity ?? null, gallery_facet_deity: r.config?.primaryDeitySnapshot?.name ?? null });

/** Insert each settlement and share it as the page does: the Sharing fields and the facets, then the share, then a press. */
async function seed(on, towns) {
  const { q, maker } = run(on);
  for (const [i, t] of towns.entries()) {
    await q('insert into public.settlements (id, user_id, name, tier, data, ai_data) values ($1, $2, $3, $4, $5::jsonb, $6::jsonb)', [t.id, MAKER, t.name, t.tier, JSON.stringify(t.record), JSON.stringify(t.ai ? { aiSettlement: t.ai } : {})]);
    const lay = { ...FACETS(t.record), ...t.lay };
    for (const [column, value] of Object.entries(lay)) await q(`update public.settlements set ${column} = $2 where id = $1`, [t.id, value]);
    await maker('select public.publish_settlement($1)', [t.id]);
    await maker('select public.update_shared_page($1)', [t.id]);
    await q("update public.settlements set public_slug = $2, published_at = '2026-01-01T00:00:00Z'::timestamptz + $3 * interval '1 day', gallery_updated_at = '2026-02-01T00:00:00Z'::timestamptz + $4 * interval '1 day', view_count = $3 where id = $1", [t.id, t.slug, i, -i]);
  }
}
const SORTS = ['relevant', 'top_voted', 'most_viewed', 'most_commented', 'newest', 'recently_updated', 'population_desc', 'population_asc', 'name_asc', 'most_alive'];
/** Every list, and the label columns of every page, as a visitor (or the maker, their own list) is sent them. */
async function lists(on) {
  const { anon, maker } = run(on);
  const list = (sort, search, filters) => anon('select to_jsonb(d) as r from public.list_gallery_dossiers(0, 60, $1, $2, $3::jsonb, false) d', [sort, search, JSON.stringify(filters)]);
  const out = {};
  for (const sort of SORTS) out[sort] = await list(sort, '', {});
  Object.assign(out, {
    search: await list('name_asc', 'ford', {}),
    terrain: await list('name_asc', '', { terrain: [TOWNS[4].record.config.terrainType] }),
    culture: await list('name_asc', '', { culture: [TOWNS[3].record.config.culture] }),
    prosperity: await list('name_asc', '', { prosperity: [TOWNS[3].record.economicState.prosperity], populationMin: 10 }),
    deity: await list('name_asc', '', { hasDeity: true }),
    picture: await list('name_asc', '', { hasImage: true, atWar: true, importable: true }),
    byName: await anon('select public.list_gallery_by_maker_name($1) as r', [NAME]),
    fromMaker: await anon('select to_jsonb(d) as r from public.list_gallery_from_maker($1) d', [TOWNS[0].slug]),
    moreByCreator: await anon('select to_jsonb(d) as r from public.list_gallery_more_by_creator($1, 12) d', [TOWNS[0].slug]),
    mine: await maker('select to_jsonb(d) as r from public.list_my_gallery_dossiers() d'),
    summaries: await anon('select to_jsonb(d) as r from public.get_gallery_summaries($1) d order by d.public_slug', [TOWNS.map((t) => t.slug)]),
  });
  for (const t of TOWNS) out[`page ${t.name}`] = await anon(`select name, tier, population, ${LABELS.slice(0, 6).join(', ')}, gallery_description, gallery_image_url, gallery_image_alt, gallery_tags, net_votes, comment_count, aliveness from public.get_gallery_dossier($1)`, [t.slug]);
  return out;
}

beforeAll(async () => {
  const chain = await bootHostedChain();
  db = chain.db;
  expect(chain.files.some((f) => f.startsWith('234_'))).toBe(true);
  expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
  await db.exec(accounts);
  await seed(db, TOWNS);
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); await old?.close(); });

describe('the lists print what they printed, and the settlements shared before take their tile', () => {
  it('every list and every page\'s labels are letter for letter the same before 234, after it, and on the whole chain', async () => {
    old = (await bootHostedChain({ upTo: Math.max(...migrationFiles().map((f) => Number(f.slice(0, 3))).filter((n) => n < 234)) })).db;
    await old.exec(accounts);
    await seed(old, TOWNS);
    const { q } = run(old);
    // a settlement shared by its private link alone, one never shared, and one whose copy is from before 225
    await q("insert into public.settlements (id, user_id, name, tier, data) values ($1, $3, 'Linked', 'village', '{}'::jsonb), ($2, $3, 'Kept', 'village', '{}'::jsonb)", [idOf(201), idOf(202), MAKER]);
    await run(old).maker('select public.share_settlement_unlisted($1)', [idOf(201)]);
    await q("update public.settlements set shared_copy = (shared_copy - 'pressed') || '{\"before_225\": true}' where id = $1", [TOWNS[5].id]);
    const rows = () => q("select to_jsonb(s) - 'gallery_tile' as r from public.settlements s order by id");
    const triggers = () => q("select tgname, tgenabled from pg_trigger where tgrelid = 'public.settlements'::regclass order by 1");
    const [was, printed, on] = [await rows(), await lists(old), await triggers()];
    await old.exec(readFileSync(join(MIGRATIONS_DIR, migrationFiles().find((f) => f.startsWith('234_'))), 'utf8'));
    expect(await rows(), 'no other column of any row moves').toEqual(was);
    expect((await triggers()).filter((t) => t.tgname !== 'trg_gallery_tile_kept')).toEqual(on);
    expect((await q('select name from public.settlements where gallery_tile is null order by name')).map((r) => r.name)).toEqual(['Kept', 'Linked']);
    expect(await lists(old), 'after 234').toEqual(printed);
    // 263 adds one field to a person's settlements by name: whether they take messages
    const whole = JSON.parse(JSON.stringify(printed));
    whole.byName[0].r.takes_messages = true;
    expect(await lists(db), 'the whole chain').toEqual(whole);
    expect(printed.newest).toHaveLength(TOWNS.length);
    const bracken = printed.newest.map((x) => x.r).find((r) => r.name === 'Bracken');
    expect([bracken.government_type, bracken.primary_deity]).toEqual([`government of ${PHRASE} and ${PHRASE}`, `deity of ${PHRASE} and ${PHRASE}`]);
    const open = printed.newest.map((x) => x.r).find((r) => r.name === 'Open');
    expect([open.stability, open.gallery_tags]).toEqual([`stability of ${PHRASE}`, []]);
  }, PGLITE_BOOT_TIMEOUT_MS);
});

/** The plan of a function's body, its parameters laid as one outer row, so every call it makes is planned as it runs. */
async function planOf(on, name, args) {
  const { q } = run(on);
  const [f] = await q("select p.prosrc, p.oid::regprocedure::text as sig from pg_proc p join pg_language l on l.oid = p.prolang where p.proname = $1 and p.pronamespace = 'public'::regnamespace and l.lanname = 'sql'", [name]);
  const from = args ? `(select ${args}) as args cross join lateral ` : '';
  const rows = await q(`explain (verbose, costs off) select * from ${from}(${f.prosrc.replace(/;[^;]*$/, '')}) as body`);
  return rows.map((r) => r['QUERY PLAN']);
}
const READS_THE_COPY = /shared_copy|_shared_row|_gallery_served_record|_gallery_tile_of|\bs0?\.(data|ai_data|campaign_state|gallery_member_overrides|version_history)\b/;
const LISTS = {
  _gallery_public_tile_rows: null,
  list_gallery_dossiers: "0 as page_number, 24 as page_size, 'relevant'::text as sort_key, 'ford'::text as search_query, '{\"terrain\": [\"river\"], \"culture\": [\"norse\"]}'::jsonb as filters, false as exclude_curated",
  list_gallery_by_maker_name: `'${NAME}'::text as maker_name, null::bigint as after_score, null::timestamptz as after_published, null::uuid as after_id`,
  list_gallery_from_maker: `'${TOWNS[0].slug}'::text as source_slug, null::bigint as after_score, null::timestamptz as after_published, null::uuid as after_id`,
  list_gallery_more_by_creator: `'${TOWNS[0].slug}'::text as source_slug, 12 as limit_count`,
  list_my_gallery_dossiers: null,
  get_gallery_summaries: `array['${TOWNS[0].slug}'] as p_slugs`,
};

describe('a list never reads the whole copy, by its plan', () => {
  for (const [name, args] of Object.entries(LISTS)) {
    it(`${name}: its plan reads the tile, and no line of it the copy`, async () => {
      const plan = await planOf(db, name, args);
      expect(plan.filter((line) => /gallery_tile/.test(line)).length, 'the tile').toBeGreaterThan(0);
      expect(plan.filter((line) => READS_THE_COPY.test(line))).toEqual([]);
    });
  }
  it('the curated list reads the row\'s own columns alone; the featured list reads the tile\'s title beside them (253), and never the copy', async () => {
    expect((await planOf(db, 'list_curated_dossiers', null)).filter((line) => READS_THE_COPY.test(line) || /gallery_tile/.test(line))).toEqual([]);
    const featured = await planOf(db, 'list_featured_dossiers', null);
    expect(featured.filter((line) => READS_THE_COPY.test(line))).toEqual([]);
    expect(featured.some((line) => /gallery_tile ->> 'title'/.test(line))).toBe(true);
  });
  it('every function a visitor may call that reads the rows of the lists is one of these, or the page itself', async () => {
    const { q } = run(db);
    const readers = (await q("select distinct proname as n from pg_proc where pronamespace = 'public'::regnamespace and prosrc ~ '_gallery_public_tile_rows' order by 1")).map((r) => r.n);
    expect(readers).toEqual(['get_gallery_dossier', ...Object.keys(LISTS).filter((n) => n.startsWith('list_'))].sort());
  });
  it('the control: the same read of the plan finds the copy where a list reads it', async () => {
    await db.exec('begin');
    try {
      await db.exec(readFileSync(join(MIGRATIONS_DIR, migrationFiles().find((f) => f.startsWith('232_'))), 'utf8').match(/^create or replace function public\._gallery_public_tile_rows\(\)[\s\S]*?\n\$\$;/m)[0]);
      for (const name of ['list_gallery_dossiers', 'list_gallery_by_maker_name']) {
        expect((await planOf(db, name, LISTS[name])).some((line) => READS_THE_COPY.test(line)), name).toBe(true);
      }
    } finally { await db.exec('rollback'); }
  });
  it('another copy laid under the same tiles changes no list', async () => {
    const { q } = run(db);
    const was = await lists(db);
    const lines = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => !k.startsWith('page ')));
    await db.exec('begin; alter table public.settlements disable trigger user;');
    try {
      await q(`update public.settlements set shared_copy = shared_copy || '{"gallery_title": "SWAPPED", "gallery_summary": "SWAPPED", "gallery_description": "SWAPPED", "data": {"powerStructure": {"government": "SWAPPED"}, "population": 1}}'`);
      expect(lines(await lists(db))).toEqual(lines(was));
    } finally { await db.exec('rollback'); }
  });
});

const page = async (slug) => (await run(db).anon('select to_jsonb(d) as d from public.get_gallery_dossier($1) d', [slug]))[0].d;
const tile = async (id) => (await run(db).q('select gallery_tile as t from public.settlements where id = $1', [id]))[0].t;
let made = 300;
const share = async (record, more = {}) => {
  made += 1;
  const t = { id: idOf(made), slug: `tile-${made}`, name: `Town ${made}`, tier: 'town', record, lay: {}, ...more };
  await seed(db, [t]);
  return t;
};

describe('a tile\'s labels are the served record\'s', () => {
  it('of every settlement above, the record worked out for the tile is the record its page serves', async () => {
    const { q } = run(db);
    for (const t of TOWNS) {
      const [{ r }] = await q('select public._gallery_served_record(s) as r from public.settlements s where id = $1', [t.id]);
      expect(r, t.name).toEqual((await page(t.slug)).data);
    }
  });
  const HOUSE = 'The Ferret Cellar';
  const POWER = 'The Salt Table';
  for (const key of ['government', 'governingName', 'stability']) {
    it(`powerStructure.${key} naming a house the share holds back to start with: on no tile, no list and no label of the page`, async () => {
      const t = await share({ institutions: [{ id: 'h1', name: HOUSE, category: 'criminal' }, { id: 'h2', name: 'Town mill', category: 'trade' }],
        powerStructure: { [key]: `Rule of ${HOUSE}`, factions: factions([POWER, {}]) } });
      expectAbsentWithAnchor(JSON.stringify(await page(t.slug)), 'Ferret', 'Town mill', 'the page');
      expectAbsentWithAnchor(JSON.stringify(await tile(t.id)), 'Ferret', '"summary"', 'the tile');
      expectAbsentWithAnchor(JSON.stringify(await run(db).anon("select to_jsonb(d) as r from public.list_gallery_dossiers(0, 60, 'newest', '', '{}'::jsonb, false) d")), 'Ferret', t.slug, 'the list');
    });
    it(`powerStructure.${key} naming such a house, on a copy from before 225: the same`, async () => {
      const t = await share({ institutions: [{ id: 'h1', name: HOUSE, category: 'criminal' }, { id: 'h2', name: 'Town mill', category: 'trade' }],
        powerStructure: { [key]: `Rule of ${HOUSE}`, factions: factions([POWER, {}]) } });
      await run(db).q("update public.settlements set shared_copy = (shared_copy - 'pressed') || '{\"before_225\": true}' where id = $1", [t.id]);
      const label = key === 'stability' ? 'stability' : 'government_type';
      const read = await page(t.slug);
      const served = read.data.powerStructure?.[key] || null;
      expect([(await tile(t.id))[label] ?? null, read[label]], 'the label is the served record\'s').toEqual([served, served]);
      expectAbsentWithAnchor(JSON.stringify([await tile(t.id), read]), 'Ferret', 'Town mill');
    });
  }
  it('a label the hide of a person takes leaves the tile in the same write as the hide, and returns in the write that opens the card', async () => {
    const t = await share({ ...labelled((k) => (['government', 'stability'].includes(k) ? 'reeve' : `${k} kept`)), npcs: [{ id: 'reeve', name: 'Ada Thorn', role: 'Reeve' }, { id: 'n2', name: 'Bo Marsh', role: 'Miller' }] });
    const { q, maker, anon } = run(db);
    const labels = (r) => ['government_type', 'stability', 'terrain'].map((l) => r[l] ?? null);
    const listed = async () => labels((await anon("select to_jsonb(d) as r from public.list_gallery_dossiers(0, 60, 'newest', '', '{}'::jsonb, false) d")).map((x) => x.r).find((r) => r.public_slug === t.slug));
    const [open, closed] = [['reeve', 'reeve', 'terrain kept'], [null, null, 'terrain kept']];
    expect([labels(await tile(t.id)), await listed(), labels(await page(t.slug))], 'before').toEqual([open, open, open]);
    const [{ k }] = await q("select public._gallery_veil_card_id('npc', $1::jsonb) as k", [JSON.stringify(t.record.npcs[0])]);
    // every write of the row as it was stored: the hides and the tile together
    await db.exec(`begin; create table public._writes (n serial, tile jsonb);
      create function public._write_seen() returns trigger language plpgsql security definer as $f$ begin insert into public._writes (tile) values (new.gallery_tile); return null; end $f$;
      create trigger zz_write_seen after update on public.settlements for each row execute function public._write_seen();`);
    try {
      for (const [hide, words] of [[true, closed], [false, open]]) {
        await q('delete from public._writes');
        await maker('select public.set_dossier_eye($1, $2, $3)', [t.id, `card:npc:${k}`, hide]);
        expect((await q('select tile from public._writes order by n')).map((w) => labels(w.tile)), `hide ${hide}: one write, and its tile`).toEqual([words]);
        expect([await listed(), labels(await page(t.slug))], `hide ${hide}: the list and the page`).toEqual([words, words]);
      }
    } finally { await db.exec('rollback'); }
  });
});

describe('the tile is written with what it is made from, and by the server alone', () => {
  const T = TOWNS[2];
  it('a record the page cannot serve gives no label, and the write that asked stands', async () => {
    await db.exec(`begin; create or replace function public._gallery_served_record(s0 public.settlements) returns jsonb language plpgsql stable as $f$ begin raise exception 'no record'; end $f$;`);
    try {
      await run(db).maker('select public.update_shared_page($1)', [T.id]);
      expect(await tile(T.id)).toEqual({ tags: [], summary: '' });
    } finally { await db.exec('rollback'); }
  });
  it('a press, a hide, a share that begins by any road; a share that ends takes it away; nothing else works it out', async () => {
    const { q, maker } = run(db);
    await db.exec(`begin; create sequence public._worked;
      alter function public._gallery_tile_of(public.settlements) rename to _tile_as_it_is;
      create function public._gallery_tile_of(s public.settlements) returns jsonb language plpgsql volatile as $f$ begin perform nextval('public._worked'); return public._tile_as_it_is(s); end $f$;`);
    const worked = async (what, times, sql, params, by = maker) => {
      const n = async () => Number((await q('select case when is_called then last_value else 0 end as n from public._worked'))[0].n);
      const before = await n();
      await by(sql, params);
      expect(await n() - before, what).toBe(times);
    };
    try {
      await worked('a save', 0, "update public.settlements set name = 'Saved', data = jsonb_set(data, '{population}', '7') where id = $1", [T.id]);
      await worked('its Sharing fields, before the press', 0, "update public.settlements set gallery_title = 'Later', gallery_facet_culture = 'later', gallery_updated_at = now() where id = $1", [T.id]);
      expect((await tile(T.id)).title).toBeUndefined();
      await worked('a visit', 0, "select public.bump_public_view($1, 'a-viewer')", [T.slug], run(db).anon);
      const [{ k }] = await q("select public._gallery_veil_card_id('faction', $1::jsonb) as k", [JSON.stringify(T.record.powerStructure.factions[0])]);
      await worked('a hide', 1, 'select public.set_dossier_eye($1, $2, true)', [T.id, `card:faction:${k}`]);
      await worked('a press', 1, 'select public.update_shared_page($1)', [T.id]);
      expect(await tile(T.id)).toMatchObject({ title: 'Later', population: 7, culture: T.record.config.culture });
      await worked('a press that copies nothing new', 0, 'select public.update_shared_page($1)', [T.id]);
      await q("update public.settlements set gallery_title = 'Sooner' where id = $1", [T.id]);
      await worked('a second press in one transaction', 1, 'select public.update_shared_page($1)', [T.id]);
      expect((await tile(T.id)).title).toBe('Sooner');
      await worked('the server\'s own write of the copy', 1, `update public.settlements set shared_copy = shared_copy || '{"gallery_title": "Theirs"}' where id = $1`, [T.id], q);
      expect((await tile(T.id)).title).toBe('Theirs');
      await worked('a private link in place of the listing', 0, 'select public.share_settlement_unlisted($1)', [T.id]);
      expect(await tile(T.id)).toBe(null);
      await worked('listed again', 1, 'select public.publish_settlement($1)', [T.id]);
      await worked('the listing ended', 0, 'select public.stop_sharing_settlement($1)', [T.id]);
      expect(await tile(T.id)).toBe(null);
      await worked('a page\'s own write that begins a share', 1, 'update public.settlements set is_public = true where id = $1', [T.id]);
      expect(await tile(T.id)).toMatchObject({ title: 'Sooner' });
    } finally { await db.exec('rollback'); }
  });
  it('the culture, the prosperity and the deity wait for the press', async () => {
    const t = await share(labelled((k) => k));
    const { maker } = run(db);
    const three = async () => { const r = await tile(t.id); return [r.culture, r.prosperity, r.primary_deity]; };
    expect(await three()).toEqual(['culture', 'prosperity', 'deity']);
    await maker("update public.settlements set data = $2::jsonb, gallery_facet_culture = 'new', gallery_facet_prosperity = 'new', gallery_facet_deity = 'new' where id = $1", [t.id, JSON.stringify(labelled(() => 'new'))]);
    expect(await three()).toEqual(['culture', 'prosperity', 'deity']);
    await maker('select public.update_shared_page($1)', [t.id]);
    expect(await three()).toEqual(['new', 'new', 'new']);
  });
  it('no client writes it, on a row that stands and on a new row; its functions answer no client', async () => {
    const { as, q } = run(db);
    const was = await tile(TOWNS[0].id);
    for (const [sql, params] of [["update public.settlements set gallery_tile = '{\"title\": \"Mine\"}' where id = $1", [TOWNS[0].id]], ['update public.settlements set gallery_tile = null where id = $1', [TOWNS[0].id]],
      ["insert into public.settlements (id, user_id, name, tier, data, gallery_tile) values ($1, $2, 'New', 'village', '{}'::jsonb, '{\"title\": \"Mine\"}')", [idOf(290), MAKER]]]) {
      await expect(as('authenticated', MAKER, sql, params), sql).rejects.toThrow(/written by the server alone/);
    }
    expect(await tile(TOWNS[0].id)).toEqual(was);
    expect(await q('select 1 from public.settlements where id = $1', [idOf(290)])).toEqual([]);
    for (const role of ['anon', 'authenticated']) for (const f of ['_gallery_tile_of', '_gallery_served_record']) {
      await expect(as(role, role === 'anon' ? '' : MAKER, `select public.${f}(s) from public.settlements s limit 1`), `${role} ${f}`).rejects.toThrow(new RegExp(`permission denied for function ${f}`));
    }
  });
});

// What is proven here stands beneath the last cut, and is read there (tests/helpers/beneathGmOnly.js says why).
import { vi } from 'vitest';
import { proveBeneath } from '../helpers/beneathGmOnly.js';
proveBeneath();
vi.mock('../../src/domain/display/gmOnly.js', async (original) => (await import('../helpers/beneathGmOnly.js')).beneath(original));
