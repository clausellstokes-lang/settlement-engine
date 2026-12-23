/**
 * tests/security/gallerySearchPlainLetters.pglite.test.js: migration 261 on the whole chain. THE GALLERY'S TWO SEARCHES READ A NAME, A SUMMARY
 * AND A TAG BY THEIR PLAIN LETTERS: plain letters find a marked name, marks find a plain one, and what is served keeps its marks; over
 * plain names a search answers as it did, row for row.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { boot, OWNER } from './makersOwnWordsBench.js';
import { MIGRATIONS_DIR } from './migrationChainPglite.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const ROWS = [
  ['Cnoc B\u00e1n', 'A hill town.', ['harbour']],
  ['Cnoc Ban', 'Another hill town.', ['Harbour']],
  ['D\u00fan M\u00f3r', 'It looks down on Cnoc B\u00e1n.', ['f\u00eate']],
  ['Quill Ford', 'Mills & a ferry, 100% honest.', ['fete']],
  ['\u015eehir', 'Plain words.', []],
  ['Old_Mill', 'Plain words.', ['under_score']],
];

describe('261: the Gallery\'s searches read names by their plain letters', () => {
  let w;
  beforeAll(async () => {
    w = await boot();
    for (const [i, [name, summary, tags]] of ROWS.entries()) {
      await w.q(`insert into public.settlements(id, user_id, name, tier, data, is_public, public_slug, visibility, published_at, gallery_description, gallery_tags)
        values ($1, $2, $3, 'town', $4::jsonb, true, $5, 'public', $6, $7, $8)`, [`00000000-0000-0000-0000-00000000261${i}`, OWNER, name, JSON.stringify({ name, tier: 'town' }), `s-${i}`, `2026-01-0${9 - i}T00:00:00Z`, summary, tags]);
      await w.q(`insert into public.saved_maps(user_id, name, share_kind, map_data, is_public, public_slug, published_at, gallery_description, gallery_tags)
        values ($1, $2, 'map', '{}'::jsonb, true, $3, $4, $5, $6)`, [OWNER, name, `m-${i}`, `2026-01-0${9 - i}T00:00:00Z`, summary, tags]);
    }
  }, PGLITE_BOOT_TIMEOUT_MS);
  const settlements = async (s) => (await w.anon("select name from public.list_gallery_dossiers(0, 60, 'newest', $1)", [s])).map((r) => r.name);
  const maps = async (s) => (await w.anon("select name from public.list_gallery_maps(0, 60, 'newest', $1)", [s])).map((r) => r.name);

  it('plain letters find a marked name and marks a plain one, by the name, the Summary and the tags; each is served as it is written', async () => {
    const hill = ['Cnoc B\u00e1n', 'Cnoc Ban', 'D\u00fan M\u00f3r'];
    for (const [read, of] of [[settlements, 'settlements'], [maps, 'maps']]) {
      for (const s of ['Cnoc Ban', 'cnoc b\u00e1n', 'CNOC B\u00c1N']) expect(await read(s), `${of}: ${s}`).toEqual(hill);
      expect(await read('sehir'), of).toEqual(['\u015eehir']);
      for (const s of ['fete', 'f\u00eate']) expect(await read(s), `${of}: ${s}`).toEqual(['D\u00fan M\u00f3r', 'Quill Ford']);
      expect(await read('dun mor'), of).toEqual(['D\u00fan M\u00f3r']);
    }
  });

  it('a search is read to 100 characters', async () => {
    const inside = `ford${'%'.repeat(96)}`;
    for (const read of [settlements, maps]) {
      expect(await read(`${inside}zzqxvkj`)).toEqual(['Quill Ford']);
      expect(await read(`${inside.slice(0, 93)}zzqxvkj`), 'control: inside the 100, every letter counts').toEqual([]);
    }
  });

  it('a plain search answers as before, row for row, over plain names; so do an empty one and the two signs a search may hold', async () => {
    const asked = ['', 'ford', 'FORD', 'plain words', 'harbour', '100%', '%', '_', 'd_mill', 'under_', 'nobody', 'mills & a'];
    const after = [];
    for (const s of asked) after.push([await settlements(s), await maps(s)]);
    // the two functions as the files before 261 state them
    for (const [file, name] of [['232_register_classes_made_true.sql', 'list_gallery_dossiers'], ['253_staffs_lists_and_maps.sql', 'list_gallery_maps']]) {
      const sql = readFileSync(join(MIGRATIONS_DIR, file), 'utf8');
      const at = sql.lastIndexOf(`\ncreate or replace function public.${name}(`);
      const open = sql.indexOf('$$', at);
      await w.db.exec(sql.slice(at, sql.indexOf(';', sql.indexOf('$$', open + 2)) + 1));
    }
    for (const [i, s] of asked.entries()) expect([await settlements(s), await maps(s)], s).toEqual(after[i]);
    expect(await settlements('sehir'), 'control: before, plain letters found no marked name').toEqual([]);
    expect(after[1][0]).toEqual(['Quill Ford']);
  });
});
