/**
 * doorSites.walker.test.js — THE SITES WALKER (src/lib/underDevelopment.js; the owner's
 * order of 2026-12-06).
 *
 * Every builder that cures a site behind a door lists it in ONE table under
 * tests/helpers/doorSites/ (an export `DOOR_SITES`: `{ file, doors, cure, what }`). This
 * walker reads EVERY table in that folder and holds, from the source:
 *   1. every row's file asks the registry (`doorClosed(`, or the custom-content draw helper
 *      `customContentMayDraw(`, which asks it) or mounts the mark or the door;
 *   2. every file under src/ that asks the registry or mounts the mark or the door is a row
 *      of some table, one of DOORS 1's mounts, or one of the two instruments (the registry
 *      itself and the mark), or the draw helper's own file;
 *   3. every row names doors the registry knows and one of the four cures, and points at a
 *      file under src/ that exists.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { describe, expect, test } from 'vitest';

import { DOOR } from '../../src/lib/underDevelopment.js';
import { commentsOnly } from '../helpers/codeOnlySource.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const TABLES_DIR = join(ROOT, 'tests/helpers/doorSites');
const read = (rel) => commentsOnly(readFileSync(join(ROOT, rel), 'utf8'));

/** The four cures a row may name. */
const CURES = Object.freeze(['withheld', 'marked', 'door', 'draw']);

/** DOORS 1's mounts (tests/components/doorMounts.walker.test.js holds them). */
const DOOR_MOUNTS = Object.freeze([
  'src/App.jsx',
  'src/AppViews.jsx',
  'src/components/CompendiumPanel.jsx',
  'src/components/GalleryPage.jsx',
  'src/hooks/useGalleryPageState.js',
]);
/** The two instruments: the registry defines the question; the mark asks it for its sites. */
const INSTRUMENTS = Object.freeze([
  'src/lib/underDevelopment.js',
  'src/components/UnderDevelopmentMark.jsx',
]);

/**
 * The custom-content draw helper asks the registry on its callers' behalf: a call to it counts
 * as asking. Its own file is exempt by name (it is the helper, not a site).
 */
const DRAW_HELPER = 'src/lib/customContentDraw.js';

/** Does this source ask the registry (directly or through the draw helper), or mount the mark or the door? */
const asksOrMounts = (src) => /\bdoorClosed\(/.test(src) || /\bcustomContentMayDraw\(/.test(src)
  || /<UnderDevelopment(Mark)?\b/.test(src);

function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(js|jsx|mjs)$/.test(e)) out.push(relative(ROOT, p).split('\\').join('/'));
  }
  return out;
}

const TABLE_FILES = readdirSync(TABLES_DIR).filter((f) => /\.js$/.test(f)).sort();
const TABLES = await Promise.all(TABLE_FILES.map(async (f) => {
  const mod = await import(pathToFileURL(join(TABLES_DIR, f)).href);
  return { table: f, rows: mod.DOOR_SITES };
}));
const ROWS = TABLES.flatMap(({ table, rows }) => (rows || []).map((row) => ({ ...row, table })));

describe('the door sites walker', () => {
  test('every table in the folder exports DOOR_SITES, and the folder holds rows', () => {
    expect(TABLE_FILES.length).toBeGreaterThan(0);
    for (const { table, rows } of TABLES) expect(Array.isArray(rows), `${table} exports DOOR_SITES`).toBe(true);
    expect(ROWS.length).toBeGreaterThan(0);
  });

  test('every row names known doors, one of the four cures, a few words, and a file under src/', () => {
    const known = Object.values(DOOR);
    const bad = ROWS.filter((r) => !(
      typeof r.file === 'string' && r.file.startsWith('src/') && existsSync(join(ROOT, r.file))
      && Array.isArray(r.doors) && r.doors.length > 0 && r.doors.every((d) => known.includes(d))
      && CURES.includes(r.cure)
      && typeof r.what === 'string' && r.what.trim().length > 0
    )).map((r) => `${r.table}: ${r.file} ${JSON.stringify(r.doors)} ${r.cure}`);
    expect(bad).toEqual([]);
  });

  test("every row's file asks the registry or mounts the mark or the door", () => {
    const silent = ROWS.filter((r) => existsSync(join(ROOT, r.file)) && !asksOrMounts(read(r.file)))
      .map((r) => `${r.table}: ${r.file}`);
    expect(silent).toEqual([]);
  });

  test('every file under src/ that asks the registry or mounts the mark or the door is in a table', () => {
    const listed = new Set([...ROWS.map((r) => r.file), ...DOOR_MOUNTS, ...INSTRUMENTS, DRAW_HELPER]);
    const asking = walk(join(ROOT, 'src')).filter((rel) => asksOrMounts(read(rel)));
    // Anti-vacuity: the mounts and the instruments are found by the same scan.
    for (const f of [...DOOR_MOUNTS, ...INSTRUMENTS]) expect(asking, f).toContain(f);
    expect(asking.filter((rel) => !listed.has(rel))).toEqual([]);
  });
});
