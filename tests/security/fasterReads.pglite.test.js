/**
 * fasterReads.pglite.test.js: migration 243, on the WHOLE chain as the hosted platform runs it (hostedDefaultHarness.js).
 *
 *   1. The answers of every road that serves a shared settlement are letter for letter the same before 243's file and after it.
 *   2. A read asks its small helpers a counted number of times (counts read from the server itself, never a clock).
 *   3. Each helper answers odd values as it did; the near fold is the table's fold.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { bootHostedChain, ENVIRONMENTAL_FAILURE, migrationFiles, MIGRATIONS_DIR } from './hostedDefaultHarness.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const PGLITE_BOOT_TIMEOUT_MS = 240_000; // deadlock guard, not a perf budget
const MAKER = '24300000-0000-4000-8000-000000000001';
const idOf = (n) => `24300000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const made = (settType, seed) => JSON.parse(JSON.stringify(generateSettlementPipeline({ settType, priorityCriminal: 95 }, null, { seed, customContent: {} })));
const COUNTED = ['_catalog_names', '_gallery_js_or', '_gallery_js_text', '_gallery_fold_case', '_gallery_mask_text', '_gallery_bare_user_edits',
  '_gallery_sanitize_public_json', '_closed_strings_cut', '_gallery_veil_one_rule_at', '_house_runs'];

let db;
const q = async (sql, params = []) => (await db.query(sql, params)).rows;
const maker = async (sql, params) => {
  await db.exec(`set test.uid = '${MAKER}'; set request.jwt.claim.role = 'authenticated'; set role authenticated;`);
  try { return await q(sql, params); } finally { await db.exec('reset role; reset request.jwt.claim.role; reset test.uid;'); }
};

/** The settlements: a plain one, one that hides a power and closes houses, a powers' name with an odd letter, a town with its secrets let out. */
const TOWNS = [
  { size: 'village', closes: false },
  { size: 'town', closes: true, hidden: 'The Hand of K' },
  { size: 'city', closes: true, hidden: 'Ünder_Hand', former: ['Old Watch'] },
  { size: 'town', closes: true },
  { size: 'town', closes: false, open: true },
].map((t, i) => ({ ...t, id: idOf(100 + i), slug: `faster-${i}`, record: made(t.size, `faster-reads-${i}`) }));

async function seed() {
  await db.exec(`insert into auth.users (id, email) values ('${MAKER}', 'maker@example.test');
    update public.profiles set tier = 'premium', external_name = 'maker_of_243' where id = '${MAKER}';`);
  for (const t of TOWNS) {
    const r = t.record;
    const powers = r.powerStructure.factions;
    if (t.hidden) {
      Object.assign(powers[powers.length - 1], { faction: t.hidden, hidden: true, ...(t.former ? { formerNames: t.former } : {}) });
      r.thesis = `${r.thesis || ''} Nobody names ${t.hidden.toUpperCase()} here, nor ${t.hidden.replace(/_/g, ' ')}.`;
      // the same words deep in a list of lists, so that a cut goes down every step of it
      r.history.depth = { a: [{ b: { c: [{ d: [`Told of ${t.hidden}.`] }] } }] };
    }
    // and the name of a house the share holds back to start with
    const kept = r.institutions.find((h) => String(h.category).toLowerCase() === 'criminal');
    if (kept) r.economicState.depth = { a: [{ b: { c: [{ d: [`They buy at ${kept.name}.`, 'They buy at the mill.'] }] } }] };
    await q('insert into public.settlements (id, user_id, name, tier, data, gallery_importable) values ($1, $2, $3, $4, $5::jsonb, true)', [t.id, MAKER, `${r.name} ${t.slug}`, r.tier, JSON.stringify(r)]);
    if (t.open) await q('update public.settlements set gallery_share_dm = true where id = $1', [t.id]);
    if (t.closes) {
      for (const [kind, card] of [['faction', powers[0]], ['npc', r.npcs[0]], ...r.institutions.slice(0, 3).map((h) => ['institution', h])]) {
        const [{ k }] = await q('select public._gallery_veil_card_id($1, $2::jsonb) as k', [kind, JSON.stringify(card)]);
        await maker('select public.set_dossier_eye($1, $2, true)', [t.id, `card:${kind}:${k}`]);
      }
    }
    await maker('select public.publish_settlement($1)', [t.id]);
    await maker('select public.update_shared_page($1)', [t.id]);
    await q("update public.settlements set public_slug = $2, published_at = '2026-01-01' where id = $1", [t.id, t.slug]);
  }
}

/** Every road's answer for every settlement, as text, and how often each helper is asked in one listed read. */
async function readAll() {
  const answers = {};
  const calls = {};
  const CALLS = "select funcname as f, sum(calls)::int as n from pg_stat_xact_user_functions where funcname = any($1) group by 1";
  for (const t of TOWNS) {
    await db.exec("begin; set local track_functions = 'all';");
    // the server hands its counts on about once a second, so a read may begin with those of the read before: they are taken off
    const already = Object.fromEntries((await q(CALLS, [COUNTED])).map((r) => [r.f, r.n]));
    [{ d: answers[`page ${t.slug}`] }] = await q('select to_jsonb(d)::text as d from public.get_gallery_dossier($1) d', [t.slug]);
    calls[t.slug] = Object.fromEntries((await q(CALLS, [COUNTED])).map((r) => [r.f, r.n - (already[r.f] ?? 0)]));
    await db.exec('commit');
    [{ d: answers[`link ${t.slug}`] }] = await q('select public._party_link_served(l)::text as d from public.settlements s cross join lateral public._shared_row(s) l where s.id = $1', [t.id]);
    [{ d: answers[`tile ${t.slug}`] }] = await q('select public._gallery_tile_of(s)::text as d from public.settlements s where id = $1', [t.id]);
    [{ d: answers[`import ${t.slug}`] }] = await maker('select to_jsonb(d)::text as d from public.import_gallery_dossier($1) d', [t.slug]);
  }
  return { answers, calls };
}

const ODD = [null, true, 0, '', ' ', 'the hand', 'STRAẞE and THE HAND', 'ΣΊΣΥΦΟΣ Ⓐ 𐐀 İK', `a${String.fromCodePoint(0xffff)}b the${String.fromCodePoint(0xffff)} hand`, 'tab\tand "quote" The\\Hand',
  [], {}, [null], [[1, 'a'], { id: 'q' }], { id: '' }, { id: null, name: 'Ann' }, { id: 0, refId: 'r1', name: 'Ann' }, { id: false, refId: '', name: 'Ünïcode' }, { id: 7, name: 'A--B' },
  { id: ['a', 'b'], name: ['c', null, 1.5] }, { name: '---' }, { name: '' }, { label: 'L K' }, { title: 'T' }, { faction: '', name: 'N' }, { faction: '  The Hand ' }, { faction: 5, name: ['x', 'y'] }, { faction: '!!' },
  { type: 'debt', from: 'a', to: 'b' }, { npc1Name: 'A', npc2Name: 'B', type: '' }, { parties: ['The Hand', 'B'], issue: 'x' }, { parties: [] },
  { category: 'CRIMINAL', name: 'Den', catalogId: 'gambling_den' }, { priorityCategory: 'criminal' }, { category: 7, tags: ['facet:clandestine:clandestine'] }, { tags: ['brokerage', 'criminal'], serviceKeys: ['info_feed'] },
  { tags: ['brokerage'], serviceKeys: ['info_feed'] }, { facets: { subterranean: 'subterranean' } }, { facets: { clandestine: '' }, tags: ['facet:clandestine:', 'facet:clandestine:clandestine'] },
  { catalogId: '', name: 'Black Market' }, { catalogId: 0, name: 'black market' }, { catalogId: 3, name: 'black market' }, { catalogId: ['a'], name: 'mill' }, { catalogId: 'street_gang', name: 'Mill' }, { catalogId: 'nope', name: "Thieves' guild chapter" },
  { isCustom: true, name: 'Smuggling Network' }, { custom: true, catalogId: 'black_market' }, { name: 7 }, { npc1Role: 'x', from: 'n1' },
  { _userEdits: { 'a.b': { originalValue: 1 }, '': {}, gone: {} }, a: { b: 2 }, _authored: true }, { _userEdits: null, _authored: 1 }, { x: [{ _userEdits: { y: 1 }, y: null, _authored: 2 }] }, { 'say "_userEdits"': '_userEdits' },
  { npcs: [{ id: 'n1', name: 'A', secret: 's', covert: true }, { id: 'n2', role: 'r' }, 3, null, ['z']], config: { _seed: 1, latentPantheon: 2 }, stress: [{ type: 'a', cast: 1, castRoles: 2, _userEdits: { castRoles: {} } }] },
  { npcs: [{ id: 'n1', name: 'The Hand ⟦entity:x|The Hand⟧' }, { id: 'n1', name: 'THE HAND' }], powerStructure: { factions: [{ faction: 'The Hand', hidden: true, formerNames: ['Old_Hand'] }, { faction: 'Guild' }], conflicts: [{ parties: ['the hand'] }] }, thesis: 'old hand and THE HAND, Old_hand', name: 'The Hand', institutions: [{ id: 'institution.the_hand', name: 'The Hand' }] },
  { a: { dmX: 1, landmarks: 2, note: 3, magicFoodNote: 4, covert: false } }, { factions: [{ members: [{ id: 'm', secret: 1, name: 'k' }] }] }].map((v) => JSON.stringify(v));
/** Each helper asked every odd value: one line of answers a question. */
const HELPERS = {
  'a card\'s id': "select k, public._gallery_veil_card_id(k, v) as r from odd cross join unnest(array['npc', 'institution', 'faction', 'event', 'tension', 'conflict', 'relationship', 'other', null]) with ordinality as x(k, o) order by i, o",
  'the first true value': "select public._gallery_js_or(v, array['id', 'refId', 'name']) as r, public._gallery_js_or(v, array[null, 'name']) as r2, public._gallery_js_or(v, null) as r3 from odd order by i",
  'slugs': "select public._gallery_entity_slug(v #>> '{}') as r, public._gallery_stable_part(v #>> '{}') as r2 from odd order by i",
  'the mask': "select public._gallery_mask_text(v #>> '{}', a) as r from odd cross join (values (1, array['The Hand', 'Old_Hand', 'Old Hand']), (2, array['']), (3, array[null, 'hand']), (4, '{}'::text[]), (5, null), (6, array['strasse', 'İ', 'σίσυφος']), (7, array['K', 'Ⓐ']), (8, array['The\\Hand', '\"quote\"']), (9, array[chr(65535), 'a' || chr(65535) || 'b'])) as n(o, a) order by i, o",
  'the bare facts': 'select public._gallery_bare_user_edits(v, b) as r from odd cross join unnest(array[true, false]) as x(b) order by i, b',
  'the public record': "select public._gallery_sanitize_public_json(v, p) as r from odd cross join (values (1, '{}'::text[]), (2, array['npcs']), (3, array['stress']), (4, array['powerStructure', 'factions', 'members']), (5, array['config'])) as x(o, p) order by i, o",
  'a house\'s kinds': "select public._house_runs(v, p, c) as r from odd cross join (values (1, 'black market'), (2, 'Smuggling network'), (3, 'street gang'), (4, 'gambling den'), (5, ''), (6, null)) as x(o, p) cross join unnest(array[true, false]) as y(c) order by i, o, c",
  'small questions of a house': 'select public._hideable_house(v) as r, public._crime_house_spellings(v) as r2, public._page_house_forms(v) as r3 from odd order by i',
  'a tie\'s role': "select public._gallery_carry_tie_role(o.v, l.v, s) as r, public._gallery_only_match(l.v, 'id', o.v) as r2 from odd as o cross join odd as l cross join unnest(array['1', '2']) as x(s) order by o.i, l.i, s",
  'the cuts': "select public._closed_strings_cut(v, a, array['The Hand Hand']) as r, public._closed_ids_cut(v, a) as r2, public._closed_names_cut(v, a) as r3 from odd cross join (values (1, array['The Hand']), (2, array['the hand', 'a', 'n1']), (3, '{}'::text[])) as x(o, a) order by i, o",
  'the people': "select public._gallery_apply_member_overrides(v, v, ov, dm, true, imp) as r from odd cross join (values (1, '{}'::jsonb), (2, '{\"n2\": {\"revealDm\": true}}'::jsonb)) as x(o, ov) cross join (values (true, false), (false, true), (false, false)) as y(dm, imp) order by i, o, dm, imp",
};
async function askAll() {
  const out = {};
  for (const [name, sql] of Object.entries(HELPERS)) out[name] = await q(sql);
  return out;
}

let before;
let after;
let odd;
let oddAfter;
beforeAll(async () => {
  const chain = await bootHostedChain({ upTo: 242 });
  db = chain.db;
  expect(chain.failures.filter((f) => !ENVIRONMENTAL_FAILURE.test(f.err))).toEqual([]);
  await db.exec('create table odd (i integer, v jsonb)');
  for (const [i, v] of ODD.entries()) await q('insert into odd values ($1, $2::jsonb)', [i, v]);
  await seed();
  before = await readAll();
  odd = await askAll();
  const file = migrationFiles().find((f) => f.startsWith('243_'));
  if (file) await db.exec(readFileSync(join(MIGRATIONS_DIR, file), 'utf8'));
  after = await readAll();
  oddAfter = await askAll();
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await db?.close(); });

describe('243: a shared settlement is read with less work', () => {
  // RE-AIMED (2026-12-24): nobody's age is served. It leaves each answer of before by its own letters, so every other letter is still compared
  const AGE = /("physical": \{)"age": (?:"(?:[^"\\]|\\.)*"|[^,}]+)(?:, )?/g;
  it('every road answers letter for letter as before, but for the ages, which no road tells', () => {
    expect(Object.keys(before.answers)).toHaveLength(TOWNS.length * 4);
    let ages = 0;
    for (const [road, text] of Object.entries(before.answers)) {
      expect(text, road).toBeTruthy();
      ages += (text.match(AGE) || []).length;
      expect(after.answers[road] === text.replace(AGE, '$1'), road).toBe(true);
      expect(after.answers[road].match(AGE), `${road}: no age`).toBeNull(); // anchored: the ages counted below stood in the answers of before
    }
    expect(ages, 'anchored: the answers of before told ages').toBeGreaterThan(0);
    // the roads are worth comparing: a hidden power's name is masked, a closed house's line is withheld
    expect(before.answers['page faster-1']).toContain('an unseen interest');
    expect(before.answers['page faster-1']).not.toMatch(/the hand of k/i); // anchored: the same answer is found to hold "an unseen interest" on the line above
  });

  it('the small helpers are asked a counted number of times in a read', () => {
    for (const t of TOWNS) {
      const n = (f) => after.calls[t.slug][f] ?? 0;
      const people = t.record.npcs.length;
      const houses = t.record.institutions.length;
      expect(n('_catalog_names'), `${t.slug}: the catalogue's names`).toBeLessThanOrEqual(2 + n('_house_runs'));
      expect(n('_house_runs'), `${t.slug}: a house's kinds`).toBeLessThanOrEqual(5 * houses);
      expect(n('_gallery_js_or'), `${t.slug}: the first true value`).toBeLessThanOrEqual(4 * people);
      expect(n('_gallery_veil_one_rule_at'), `${t.slug}: the one rule`).toBeLessThanOrEqual(3);
    }
  });

  it('a large settlement\'s read asks far fewer times than before', () => {
    for (const slug of ['faster-2']) {
      const of = (calls, fs) => fs.reduce((sum, f) => sum + (calls[slug][f] ?? 0), 0);
      for (const fs of [['_catalog_names', '_house_runs'], ['_gallery_js_or', '_gallery_js_text'], ['_gallery_bare_user_edits'], ['_gallery_mask_text', '_gallery_fold_case'], ['_gallery_sanitize_public_json']]) {
        expect(of(after.calls, fs) * 3, `${slug}: ${fs}`).toBeLessThan(of(before.calls, fs));
      }
      expect(of(after.calls, ['_closed_strings_cut']) * 2, `${slug}: a part is cut once`).toBeLessThan(of(before.calls, ['_closed_strings_cut']));
    }
  });

  for (const name of Object.keys(HELPERS)) {
    it(`${name}: every odd value is answered as before`, () => {
      expect(odd[name].length).toBeGreaterThan(ODD.length - 1);
      expect(oddAfter[name]).toEqual(odd[name]);
    });
  }

  it('the near fold is the table\'s fold, of every letter it does not put to the table and of letters it does', async () => {
    const [{ n, off }] = await q(`with c as (select chr(i) as c from generate_series(1, 1023) as i
        union all select chr(i) from generate_series(7680, 11519) as i union all select chr(i) from generate_series(64256, 65535) as i union all select chr(i) from generate_series(66560, 66640) as i)
      select count(*)::int as n, count(*) filter (where public._gallery_fold_near('Aa' || c || 'Z') is distinct from public._gallery_fold_case('Aa' || c || 'Z'))::int as off from c`);
    expect({ off }).toEqual({ off: 0 });
    expect(n).toBeGreaterThan(5000);
  });

  it('the two functions worked without the compiler of queries keep their search path; the new ones answer no client', async () => {
    const rows = await q("select proname as f, proconfig as c from pg_proc where pronamespace = 'public'::regnamespace and proname in ('_gallery_veil_one_rule_at', '_closed_houses_cut') order by 1");
    expect(rows).toEqual(['_closed_houses_cut', '_gallery_veil_one_rule_at'].map((f) => ({ f, c: ['search_path=public, pg_temp', 'jit=off'] })));
    for (const role of ['anon', 'authenticated']) for (const sig of ['public._gallery_fold_near(text)', 'public._houses_run_names(jsonb, boolean)']) {
      expect(await q('select has_function_privilege($1, $2, $3) as h', [role, sig, 'execute']), `${role} ${sig}`).toEqual([{ h: false }]);
    }
  });
});
