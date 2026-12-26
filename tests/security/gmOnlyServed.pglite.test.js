/**
 * gmOnlyServed.pglite.test.js: WHAT ONLY THE GM SEES IS NOT IN WHAT A READER IS SENT, on every road, and the server's rule is the page's rule (the
 * owner's order of 2026-12-26; migration 274, the twin of src/domain/display/gmOnly.js). The whole chain of migrations, the twelve places of the
 * pages' own proof, stored as a save stores them.
 */
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads } from './servedRecordPglite.js';
import { forged } from '../helpers/forgedTown.js';
import { GM_PLACES } from '../helpers/gmOnlyPlaces.js';
import { bare, gmSentences, stringsIn } from '../helpers/gmOnlyWords.js';
import { savedAs } from '../helpers/sampleSaved.js';
import { KEPT, governmentLineForReader, readersCopy, withReadersWords } from '../../src/domain/display/gmOnly.js';
import { buildGalleryMeta, cardFactsOf, injectGalleryMeta } from '../../api/_galleryMeta.js';
import { CARD_KINDS, writeShareVeil } from '../../src/domain/display/galleryVeil.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const plainJson = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
const FILE = readFileSync('supabase/migrations/274_what_only_the_gm_sees.sql', 'utf8');
/** @type {any} */ let s; /** @type {any[]} */ let towns;

/** Every path of a record the reader's table does not name. @param {any} v @param {any} kept @param {string} at @returns {string[]} */
const beyond = (v, kept, at = '') => {
  if (kept === true || !v || typeof v !== 'object') return [];
  if (Array.isArray(v)) return v.flatMap((x) => beyond(x, kept, at));
  return Object.entries(v).flatMap(([k, x]) => { const of = Object.hasOwn(kept, k) ? kept[k] : kept['*']; return of ? beyond(x, of, `${at}.${k}`) : [`${at}.${k}`]; });
};
const PLACED_BY_THE_ROADS = /^\.(publicProse\.(?:hides|names)|_)/;
/** @param {any} maker @param {any} record @param {string} road */
const holdsNone = (maker, record, road) => {
  expect(record, road).toBeTruthy();
  const all = ` ${stringsIn(record).map(bare).join(' | ')} `;
  for (const [kind, lines] of Object.entries(gmSentences(maker))) expect(lines.filter((l) => all.includes(` ${bare(l)} `)), `${road}: ${kind}`).toEqual([]);
  expect(maker.npcs.map((/** @type {any} */ n) => n.personality?.flaw).filter((/** @type {any} */ f) => f && record.npcs?.some((/** @type {any} */ n) => n.personality?.flaw === f)), `${road}: flaws`).toEqual([]);
  expect(beyond(record, KEPT).filter((p) => !PLACED_BY_THE_ROADS.test(p)), `${road}: beyond the table`).toEqual([]);
};

beforeAll(async () => {
  s = await servedRoads((await chainDb()).db);
  towns = [];
  for (const [size, seed, crises] of GM_PLACES) { const maker = await forged(size, seed, crises); towns.push({ at: `${size} ${seed}`, maker, saved: plainJson(savedAs(maker)) }); }
}, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await s?.db?.close?.(); });

describe('the server holds the page\'s rule', () => {
  test('the table is one table, letter for letter', async () => {
    expect((await s.q('select public._gm_only_kept() as k'))[0].k).toEqual(plainJson(KEPT));
  });
  test('the words and the cut are the page\'s own, for every place', async () => {
    for (const { at, saved } of towns) {
      const [row] = await s.q("select public._gm_only_worded($1::jsonb) as worded, public._gm_only_cut(public._gm_only_worded($1::jsonb), '[]'::jsonb) as cut", [JSON.stringify(saved)]);
      expect(row.worded, at).toEqual(plainJson(withReadersWords(saved)));
      expect(row.cut, at).toEqual(plainJson(readersCopy(withReadersWords(saved))));
      const [again] = await s.q("select public._gm_only_cut(public._gm_only_worded($1::jsonb), '[]'::jsonb) as cut", [JSON.stringify(row.cut)]);
      expect(again.cut, `${at}, cut twice`).toEqual(row.cut);
    }
  });
  test('a field that is not sent takes its entry in the ledger of edits with it', async () => {
    const saved = structuredClone(towns[6].saved); saved.npcs[0]._authored = true;
    saved.npcs[0]._userEdits = { 'personality.flaw': { originalValue: 'a', value: 'b' }, name: { originalValue: 'c', value: 'd' } };
    const [row] = await s.q("select public._gm_only_cut(public._gm_only_worded($1::jsonb), '[]'::jsonb) as cut", [JSON.stringify(saved)]);
    expect(row.cut.npcs[0]._userEdits).toEqual({ name: {} });
    expect(row.cut).toEqual(plainJson(readersCopy(withReadersWords(saved))));
  });
  test('a line of the government loses the same words', async () => {
    const lines = ['The council votes; the richer the guild, the more say it has.', 'The guilds sit together, and the richest guilds have the most say.', 'The abbot decides. Both sides of the faith are pressing the government to take a side. It has not done so yet.',
      'The reeve decides. The government says it has the revolt under control, and few believe it.', 'The elders decide together.'];
    for (const line of lines) expect((await s.q('select public._gm_only_line($1) as l', [line]))[0].l).toBe(governmentLineForReader(line));
  });
});

describe('no road sends it', () => {
  test('the Gallery, the private link and a shared map, each place', async () => {
    for (const { at, maker, saved } of towns) {
      const { gallery, member, link } = await s.roads(saved);
      for (const row of [gallery, link]) { // the description for search engines, and the head of the ready-made page
        const head = injectGalleryMeta('<!doctype html><html><head><title>x</title></head><body></body></html>', buildGalleryMeta('served', cardFactsOf(row)));
        expect(head).toContain(maker.name); const all = ` ${bare(head)} `;
        expect(Object.values(gmSentences(maker)).flat().concat(maker.npcs.map((/** @type {any} */ n) => n.personality?.flaw || '')).filter((l) => bare(l) && all.includes(` ${bare(l)} `)), `${at}: description`).toEqual([]);
      }
      holdsNone(maker, gallery.data, `${at}: Gallery`); holdsNone(maker, link.dossier, `${at}: link`); holdsNone(maker, member.settlement, `${at}: map`);
    }
  }, 120_000);

  test('a kind of eye closed or opened gives none of it back', async () => {
    const { maker, saved, at } = towns[7];
    const { gallery } = await s.roads(saved);
    for (const hidden of [true, false]) {
      const deltas = Object.entries(CARD_KINDS).flatMap(([kind, of]) => {
        const list = of.lists.filter((path) => !path.includes('*')).map((path) => path.reduce((/** @type {any} */ o, k) => o?.[k], saved)).find((v) => Array.isArray(v) && v.length);
        const id = list && of.idOf(list[0]); return id ? [{ address: `card:${kind}:${id}`, hidden }] : [];
      });
      expect(deltas.length).toBeGreaterThan(4);
      await s.q('update public.settlements set gallery_member_overrides = $2::jsonb where public_slug = $1', [gallery.public_slug, JSON.stringify(writeShareVeil({}, deltas))]);
      await s.press(gallery.public_slug);
      const [again] = await s.anon(() => s.q('select * from public.get_gallery_dossier($1)', [gallery.public_slug]));
      holdsNone(maker, again.data, `${at}: eyes ${hidden ? 'closed' : 'open'}`);
    }
  }, 60_000);
});

describe('what stays as it was', () => {
  const read = (/** @type {string} */ slug) => s.anon(() => s.q('select * from public.get_gallery_dossier($1)', [slug])).then((/** @type {any[]} */ r) => r[0]);
  test('a page whose maker shows the secrets, and a copy shared before the rules changed', async () => {
    const { saved } = towns[6];
    const { gallery } = await s.roads(saved); const slug = gallery.public_slug;
    await s.q('update public.settlements set gallery_share_dm = true where public_slug = $1', [slug]); await s.press(slug);
    const shown = await read(slug);
    await s.q("update public.settlements set gallery_share_dm = false, shared_copy = shared_copy - 'pressed' || '{\"gallery_share_dm\": false}'::jsonb where public_slug = $1", [slug]);
    const before = await read(slug);
    // the same rows, read by the bodies that stood before
    await s.db.exec('begin');
    try {
      await s.db.exec(FILE.match(/-- @rollback: ([^]*?enable trigger user)\.\n/)?.[1].replace(/^--/gm, '') ?? 'no way back');
      expect((await read(slug)).data).toEqual(before.data);
      await s.q("update public.settlements set gallery_share_dm = true, shared_copy = shared_copy || '{\"pressed\": true, \"gallery_share_dm\": true}'::jsonb where public_slug = $1", [slug]);
      expect((await read(slug)).data).toEqual(shown.data);
      expect((await s.q("select count(*)::int as n from pg_proc where proname like '\\_gm\\_only\\_%' or proname like '%\\_uncut'"))[0].n).toBe(0);
    } finally { await s.db.exec('rollback'); }
    expect(shown.data.economicState.incomeSources?.length).toBeGreaterThan(0);
    expect(before.data.economicState.incomeSources?.length).toBeGreaterThan(0);
  });
  test('the ready-made tile keeps how common magic is and what lies around, and no gauge', async () => {
    for (const { at, saved, maker } of [towns[4], towns[6]]) {
      const { gallery } = await s.roads(saved);
      const [{ t: tile }] = await s.q('select gallery_tile as t from public.settlements where public_slug = $1', [gallery.public_slug]);
      expect(tile, at).toBeTruthy(); expect(gallery.data.config.magicLevel, at).toBe(maker.config.magicLevel);
      const all = JSON.stringify(tile);
      for (const word of [maker.powerStructure.stability, maker.economicViability?.summary, maker.defenseProfile?.readiness?.label]) if (typeof word === 'string' && word) expect(all.includes(word), `${at}: ${word}`).toBe(false);
      const [{ t: again }] = await s.q('select public._gallery_tile_of(x) as t from public.settlements x where public_slug = $1', [gallery.public_slug]);
      expect(again).toEqual(tile);
    }
  });
  test('applied twice it is applied once', async () => {
    await s.db.exec('begin');
    try { await s.db.exec(FILE); expect((await s.q("select count(*)::int as n from pg_proc where proname like '%\\_uncut'"))[0].n).toBe(2); } finally { await s.db.exec('rollback'); }
  });
});
