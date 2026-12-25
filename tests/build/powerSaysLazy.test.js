/** @vitest-environment node */
/**
 * tests/build/powerSaysLazy.test.js: WHAT THE POWERS SAY NEVER RIDES THE FIRST PAINT, and the PDF worker carries none of it. The lines
 * (`src/data/powerSays/`) and the choosing (`src/domain/display/powerSays.js`) are read by `src/lib/powerSaysRead.js` alone, which the pages reach
 * through the one dynamic import of `src/lib/powerSays.js` and the print's caller, itself loaded late, by its name; the builder lays the lines in a chunk of their own (`vite.config.js :: manualChunks`).
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { FOLLOW_ALL, chainTo, importClosure, moduleSpecifiers } from '../helpers/routeClosure.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const rel = (/** @type {string} */ f) => f.slice(ROOT.length + 1).replace(/\\/g, '/');
const ofTheirs = (/** @type {string} */ f) => rel(f).startsWith('src/data/powerSays/') || ['src/domain/display/powerSays.js', 'src/lib/powerSaysRead.js'].includes(rel(f));

describe('what the powers say is loaded late', () => {
  it('the first paint reaches neither the lines nor the choosing', () => {
    const { seen, parent } = importClosure([join(ROOT, 'src/main.jsx')]);
    expect(seen.size).toBeGreaterThan(100);
    expect([...seen].filter(ofTheirs).map((f) => chainTo(parent, f, ROOT))).toEqual([]);
  });
  it('the page Power, the search and the Chronicle\'s reader reach them by no static import, and by the one door', () => {
    const door = join(ROOT, 'src/lib/powerSays.js');
    for (const entry of ['src/components/new/tabs/PowerTab.jsx', 'src/components/dossier/DossierSearchResults.jsx', 'src/components/changeLog/readPages.jsx']) {
      const { seen, parent } = importClosure([join(ROOT, entry)]);
      expect(seen.has(door), entry).toBe(true);
      expect([...seen].filter(ofTheirs).map((f) => chainTo(parent, f, ROOT)), entry).toEqual([]);
    }
    // the walker cannot read the print's caller (a line comment of its own holds the two marks that open a block): read by its words
    const print = readFileSync(join(ROOT, 'src/utils/generateSettlementPDF.js'), 'utf8');
    expect(print).toContain("from '../lib/powerSaysRead.js'");
    const code = readFileSync(door, 'utf8');
    expect(moduleSpecifiers(code, FOLLOW_ALL).filter((x) => /powerSays/.test(x))).toEqual(['./powerSaysRead.js']);
    expect(moduleSpecifiers(code).filter((x) => /powerSays/.test(x)), 'and never by a static import').toEqual([]);
  });
  it('the PDF worker carries none of it, by any edge', () => {
    const { seen, parent } = importClosure([join(ROOT, 'src/utils/pdfRender.worker.js')], FOLLOW_ALL);
    expect(seen.has(join(ROOT, 'src/pdf/primitives/PowerSays.jsx'))).toBe(true);
    expect([...seen].filter(ofTheirs).map((f) => chainTo(parent, f, ROOT))).toEqual([]);
  });
});

describe('the built site', () => {
  const ASSETS = join(ROOT, 'dist', 'assets');
  const built = existsSync(ASSETS);
  it('dist/assets stands where VERIFY_DIST=1 asks for it', () => { if (process.env.VERIFY_DIST === '1') expect(built).toBe(true); else expect(typeof built).toBe('boolean'); });
  (built ? it : it.skip)('one chunk holds the lines, index.html does not name it, and no chunk imports it but the reading\'s own and the print\'s', () => {
    const chunks = readdirSync(ASSETS).filter((f) => f.endsWith('.js'));
    const own = chunks.filter((f) => /^power-says-lines-[\w-]+\.js$/.test(f));
    expect(own).toHaveLength(1);
    const html = readFileSync(join(ROOT, 'dist/index.html'), 'utf8');
    expect(html).toContain('/assets/');
    expect(html).not.toContain(own[0]); // anchored: the page names its chunks above
    const importers = chunks.filter((f) => f !== own[0] && new RegExp(`(?:from|import)\\s*"\\./${own[0].replaceAll('.', '\\.')}"`).test(readFileSync(join(ASSETS, f), 'utf8')));
    expect(importers.map((f) => f.replace(/-[\w-]{8}\.js$/, '')).filter((f) => !['powerSaysRead', 'generateSettlementPDF'].includes(f))).toEqual([]);
    expect(importers.length).toBeGreaterThan(0);
  });
});
