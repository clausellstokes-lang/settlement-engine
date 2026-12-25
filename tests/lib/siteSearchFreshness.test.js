/**
 * siteSearchFreshness.test.js: THE SEARCH READS THE PAGES AS THEY ARE. The text of the Guide, About, Terms, Privacy and the Roadmap
 * stands in one generated file; this draws the pages again and reds while the file is older than they are. The cure is
 * `npm run gen:site-search`, never an edit of the file.
 */
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { ABOUT_UNITS, isPublished } from '../../src/lib/aboutMapping.js';
import { ROADMAP_LEDGER } from '../../src/data/roadmapLedger.js';
import { SITE_SECTIONS } from '../../src/lib/siteSearch/siteSections.generated.js';
import { SITE_SWITCHES, standsNow } from '../../src/lib/siteSearch/siteSwitches.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');

describe('the text the site’s search reads', () => {
  test('is as the pages are: run `npm run gen:site-search` where this is red', () => {
    const run = spawnSync(process.execPath, ['scripts/generate-site-search.mjs', '--check'], { cwd: ROOT, encoding: 'utf8' });
    expect(run.stderr).toBe('');
    expect(run.status).toBe(0);
  }, 60_000);

  test('every published section of the Guide and About is in it, and every entry of the Roadmap', () => {
    const held = new Set(SITE_SECTIONS.filter((s) => standsNow(s.when)).map((s) => `${s.view}#${s.id}`));
    expect(ABOUT_UNITS.filter((u) => isPublished(u.id) !== held.has(`${u.view}#${u.anchor}`)).map((u) => u.id)).toEqual([]);
    expect(ROADMAP_LEDGER.filter((e) => !held.has(`roadmap#${e.id}`))).toEqual([]);
  });

  test('no part is without a line, no address is there twice, and every switch it names exists', () => {
    expect(SITE_SECTIONS.filter((s) => !s.lines.length).map((s) => s.id)).toEqual([]);
    const at = SITE_SECTIONS.map((s) => `${s.view}#${s.id}`);
    expect(at.filter((a, i) => at.indexOf(a) !== i)).toEqual([]);
    const named = SITE_SECTIONS.flatMap((s) => [...(s.when || []), ...s.lines.flatMap((l) => (Array.isArray(l) ? l.slice(1) : []))]);
    expect(named.length).toBeGreaterThan(10);
    expect([...new Set(named.map((w) => w.slice(1)))].filter((n) => !(n in SITE_SWITCHES))).toEqual([]);
  });
});
