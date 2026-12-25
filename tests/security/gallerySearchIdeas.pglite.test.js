/**
 * tests/security/gallerySearchIdeas.pglite.test.js: migration 269 on the whole chain. THE GALLERY'S SEARCH FINDS BY THE WORDS TYPED, THEN BY
 * ANOTHER WORD FOR THEM, THEN BY WHAT ONLY BELONGS TO THEM: the words the page sends in `filters` are read as plain text, twelve at most, 40
 * characters each; under "relevant" the match decides before the votes; what is only related stands last, at most five; and with no such
 * words the function answers as 261's, row for row.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { galleryAsDatabase } from '../fixtures/searchIdeas/galleryAsDatabase.js';
import { boot, OWNER, READER } from './makersOwnWordsBench.js';
import { MIGRATIONS_DIR } from './migrationChainPglite.js';
import { galleryWordsSoon, onlyRelated } from '../../src/domain/search/searchGalleryWords.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

/** [name, size, terrain, summary, tags, votes] */
const ROWS = [
  ['Tavern Hill', 'town', 'hills', 'Plain words.', [], 0],
  ['Old Bree', 'village', 'forest', 'Its tavern never shuts.', [], 0],
  ['Quill Ford', 'town', 'riverside', '<p>An alehouse, and a ferry.</p>', ['ferry'], 1],
  ['Cnoc B\u00e1n', 'hamlet', 'coastal', 'Gulls and rope.', ['alehouse'], 0],
  ['Vault End', 'city', 'plains', 'A bank with one door.', ['bank'], 1],
  ['Under_score', 'city', 'desert', '100% sand.', [], 0],
  ...Array.from({ length: 7 }, (_, i) => [`Gold Row ${i + 1}`, 'thorp', 'mountain', 'They guard the gold.', [], 0]),
];

describe('269: the Gallery\'s search also finds by another word and by what belongs to it', () => {
  let w;
  beforeAll(async () => {
    w = await boot();
    for (const [i, [name, tier, terrain, summary, tags, votes]] of ROWS.entries()) {
      const id = `00000000-0000-0000-0000-0000002690${String(i).padStart(2, '0')}`;
      await w.q(`insert into public.settlements(id, user_id, name, tier, data, is_public, public_slug, visibility, published_at, gallery_description, gallery_tags)
        values ($1, $2, $3, $4, $5::jsonb, true, $6, 'public', $7, $8, $9)`, [id, OWNER, name, tier, JSON.stringify({ name, tier, config: { terrainType: terrain } }), `s-${i}`, `2026-01-${String(28 - i).padStart(2, '0')}T00:00:00Z`, summary, tags]);
      if (votes) await w.q('insert into public.gallery_votes(settlement_id, user_id) values ($1, $2) on conflict do nothing', [id, READER]);
    }
  }, PGLITE_BOOT_TIMEOUT_MS);
  const rows = async (typed, filters = {}, sort = 'relevant', size = 60, page = 0) => w.anon('select * from public.list_gallery_dossiers($1, $2, $3, $4, $5::jsonb)', [page, size, sort, typed, JSON.stringify(filters)]);
  const find = async (...a) => (await rows(...a)).map((r) => r.name);

  it('the typed words first (a name, then a summary), then another word for them, a tag before a summary, whatever the votes', async () => {
    expect(await find('tavern', { words: ['alehouse'] })).toEqual(['Tavern Hill', 'Old Bree', 'Cnoc B\u00e1n', 'Quill Ford']);
    expect(await find('tavern'), 'control: without the words, the typed ones alone').toEqual(['Tavern Hill', 'Old Bree']);
  });

  it('what is only related stands last in every order, at most five, the best first, and only beside three answers or fewer', async () => {
    const related = ['bank', 'gold', 'guard'];
    const got = await find('tavern', { related });
    expect(got.slice(0, 2)).toEqual(['Tavern Hill', 'Old Bree']);
    expect(got.slice(2)).toHaveLength(5);
    for (const sort of ['newest', 'top_voted', 'name_asc']) {
      const all = await find('tavern', { related }, sort);
      expect(new Set(all.slice(0, 2)), sort).toEqual(new Set(got.slice(0, 2)));
      expect(all, sort).toHaveLength(7);
    }
    expect((await rows('tavern', { related }))[0].total_count).toBe(7);
    expect(await find('heist', { related }), 'an idea alone').toHaveLength(5);
    expect(await find('tavern', { words: ['alehouse'], related }), 'four answers want nothing beside them').toEqual(['Tavern Hill', 'Old Bree', 'Cnoc B\u00e1n', 'Quill Ford']);
  });

  it('one related word is a chance: a name or a tag holds one and the text another, or the text three', async () => {
    const only = async (related) => (await find('zzzz', { related })).length;
    expect(await only(['rope'])).toBe(0);
    expect(await only(['gold'])).toBe(0);
    expect(await only(['gold', 'guard'])).toBe(5);
  });

  it('the stand-in the proof asks (galleryAsDatabase.js) finds and orders as the database does', async () => {
    const shelf = (await rows('')).map((r) => ({ name: r.name, tier: r.tier, terrain: r.terrain, description: r.gallery_description, tags: r.gallery_tags, votes: r.net_votes }));
    for (const typed of ['tavern', 'heist', 'robbery', 'seaside', 'rich city', 'gold', 'rope', 'village', 'gold rope', 'a bank with gold', 'guarded gold', 'ferry tavern']) {
      const more = await galleryWordsSoon(typed);
      const said = galleryAsDatabase(shelf, typed, more);
      const got = await find(typed, more);
      expect(new Set(got), typed).toEqual(new Set(said.map((x) => x.n)));
      expect(got.slice(0, 1), typed).toEqual(said.slice(0, 1).map((x) => x.n));
    }
  });

  it('of a longer question one word alone answers in a name or a tag; in a text it is only related, and two words answer', async () => {
    expect(await find('gulls on guard', { words: ['gull', 'guard'] }), 'one word, in a text').toHaveLength(5);
    const f = { words: ['guard', 'gold'], related: [] };
    expect(await find('guard the gold', f), 'two words').toHaveLength(7);
    expect((await find('old hill', { words: ['old', 'hill'] })).sort()).toEqual(['Old Bree', 'Tavern Hill']);
    // another word for the one thing asked is no part of a longer question
    expect(await find('a tavern', { words: ['tavern', 'alehouse'] })).toEqual(['Tavern Hill', 'Cnoc B\u00e1n', 'Old Bree', 'Quill Ford']);
  });

  it('an order a reader chose stays as chosen among what is found', async () => {
    const rest = { words: ['alehouse'] };
    expect(await find('tavern', rest, 'name_asc')).toEqual(['Cnoc B\u00e1n', 'Old Bree', 'Quill Ford', 'Tavern Hill']);
    expect((await find('tavern', rest, 'top_voted'))[0]).toBe('Quill Ford');
    expect(await find('tavern', rest, 'newest')).toEqual(['Tavern Hill', 'Old Bree', 'Quill Ford', 'Cnoc B\u00e1n']);
  });

  it('a size and a terrain count like a tag, and a size is looked for in no text', async () => {
    expect((await find('seaside', { words: ['coast'] }))).toEqual(['Cnoc B\u00e1n']);
    expect(await find('small', { words: ['hamlet'] })).toEqual(['Cnoc B\u00e1n']);
  });

  it('the words are plain text: no sign is a pattern, plain letters find marked ones, a short word is taken whole', async () => {
    for (const sign of ['%', '_', '%%%%', '.*', "'; drop table x; --", '\\', '']) expect(await find('zzzz', { words: [sign], related: [sign] }), sign).toEqual([]);
    expect(await find('zzzz', { words: ['cnoc ban'] })).toEqual(['Cnoc B\u00e1n']);
    expect(await find('zzzz', { words: ['one'] })).toEqual(['Vault End']);
    expect(await find('zzzz', { words: ['ope'] }), '"ope" is no part of "rope"').toEqual([]);
  });

  it('twelve words at most and 40 characters of each are read; what is no list of words is none', async () => {
    const none = Array.from({ length: 12 }, (_, i) => `nothing${i}`);
    expect(await find('zzzz', { words: [...none, 'gold'] })).toEqual([]);
    expect(await find('zzzz', { words: none.slice(2), related: ['gold', 'guard'] })).toHaveLength(5);
    expect(await find('zzzz', { words: none, related: ['gold'] }), 'twelve together').toEqual([]);
    expect(await find('zzzz', { words: [`gold${' '.repeat(36)}zzzz`] }), 'cut at 40').toHaveLength(7);
    for (const odd of ['gold', 7, null, { gold: 1 }, [null], [['gold', 'x']]]) expect((await rows('zzzz', { words: odd, related: odd })).length, JSON.stringify(odd)).toBeGreaterThanOrEqual(0);
    expect(await find('zzzz', { words: 'gold' })).toEqual([]);
  });

  it('without a typed word they do nothing, and the other filters still narrow', async () => {
    expect(await find('', { words: ['gold'], related: ['bank'] })).toHaveLength(ROWS.length);
    expect(await find('tavern', { words: ['alehouse'], tier: ['town'] })).toEqual(['Tavern Hill', 'Quill Ford']);
  });

  it('pages run on without a row twice', async () => {
    const f = { words: ['alehouse'], related: ['gold', 'bank'] };
    const whole = await find('tavern', f);
    expect([...await find('tavern', f, 'relevant', 4, 0), ...await find('tavern', f, 'relevant', 4, 1), ...await find('tavern', f, 'relevant', 4, 2)]).toEqual(whole);
  });

  it('the page and the database tell alike what is only related', async () => {
    for (const typed of ['tavern', 'heist', 'robbery', 'seaside', 'rich city', 'gold rope', 'a bank with gold', 'guarded gold']) {
      const { words, related } = await galleryWordsSoon(typed);
      const all = await rows(typed, { words, related });
      const strong = new Set((await rows(typed, { words })).map((r) => r.name));
      for (const r of all) expect(onlyRelated({ name: r.name, description: r.gallery_description, tags: r.gallery_tags, tier: r.tier, terrain: r.terrain }, typed, words), `${typed}: ${r.name}`).toBe(!strong.has(r.name));
    }
  });

  it('with no words of the table it finds what 261 finds, and with no typed word it answers row for row', async () => {
    const asked = ['', 'ford', 'TAVERN', 'plain words', 'alehouse', '100%', '%', '_', 'under_', 'nobody'];
    const read = async (s) => [new Set(await find(s)), await find(s, {}, 'newest'), await find(s, {}, 'top_voted')];
    const after = [];
    for (const s of asked) after.push(await read(s));
    const atRest = await rows('');
    const sql = readFileSync(join(MIGRATIONS_DIR, '261_gallery_search_plain_letters.sql'), 'utf8');
    const at = sql.lastIndexOf('\ncreate or replace function public.list_gallery_dossiers(');
    const open = sql.indexOf('$$', at);
    await w.db.exec(sql.slice(at, sql.indexOf(';', sql.indexOf('$$', open + 2)) + 1));
    for (const [i, s] of asked.entries()) expect(await read(s), s).toEqual(after[i]);
    expect(await rows('')).toEqual(atRest);
    expect(await find('tavern', { words: ['alehouse'], related: ['gold'] }), 'the database of today ignores the two keys').toEqual(expect.arrayContaining(['Tavern Hill', 'Old Bree']));
    expect(await find('tavern', { words: ['alehouse'], related: ['gold'] })).toHaveLength(2);
  });
});
