/** @vitest-environment node */
/**
 * tests/build/voicesLinesChunk.test.js — THE LINES RIDE A CHUNK OF THEIR OWN (S-G1; the chair's ruling V-8 (8), 22:14 UTC
 * 2026-11-28: "the lines leave `data-lazy`").
 *
 * The said and liar lines (`src/data/voices/`) are pinned by `vite.config.js :: manualChunks` to the `voices-lines` chunk,
 * which ONLY the plan's chunk imports: so the 106-odd lazy surfaces that statically import `data-lazy` no longer fetch
 * 130 kB of quoted speech with it, and `data-lazy` is back to its base bytes but for hashed names. On a fresh dist:
 *   1. one `voices-lines-*.js` chunk holds the lines (a said line's id and text, a liar line's id);
 *   2. no other chunk holds them (`data-lazy` among them);
 *   3. the chunks that statically import `voices-lines` are the plan's own (`voicePlan-*.js`), and any chunk that
 *      statically imports the plan's chunk (Rollup hoists a chunk's imports into its importers: the PDF's caller-thread
 *      `generateSettlementPDF`, G1-5), which loads not a byte more; nothing else. A preload map may name it beside the plan.
 * Under VERIFY_DIST=1 a missing dist/ is a HARD failure (bootSmoke's idiom); without it the dist arms skip.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const ASSETS = join(ROOT, 'dist', 'assets');
const requireDist = process.env.VERIFY_DIST === '1';
const distExists = existsSync(ASSETS);

/** A said line, a re-worded version of it (V-7 (13)), and a liar line: three marks only the lines carry. */
const MARKS = Object.freeze(['SAID.inst.workshop-ordinary.2', 'Nobody here shows an outsider how it', 'LIE.smuggling.1']);

describe('the voices lines in the built dist', () => {
  it('dist/assets exists when VERIFY_DIST=1 (a skipped build gate is green-on-nothing)', () => {
    if (requireDist) expect(distExists, 'VERIFY_DIST=1 but dist/assets is absent: run `npm run build` first').toBe(true);
    else expect(typeof distExists).toBe('boolean');
  });

  const run = distExists ? it : it.skip;
  /** @type {Map<string, string>} */ const chunks = new Map();
  if (distExists) for (const f of readdirSync(ASSETS).filter((x) => x.endsWith('.js'))) chunks.set(f, readFileSync(join(ASSETS, f), 'utf8'));
  const holders = (/** @type {string} */ mark) => [...chunks].filter(([, src]) => src.includes(mark)).map(([f]) => f).sort();
  const own = () => [...chunks.keys()].filter((f) => /^voices-lines-[\w-]+\.js$/.test(f));

  run('one voices-lines chunk holds every mark of the lines, and no other chunk holds any', () => {
    expect(own(), 'the dist holds exactly one voices-lines chunk').toHaveLength(1);
    for (const mark of MARKS) expect(holders(mark), mark).toEqual(own());
  });

  run('only the plan\'s chunk statically imports the voices-lines chunk', () => {
    const [lines] = own();
    expect(lines, 'the voices-lines chunk was built').toBeTruthy();
    const importers = [...chunks].filter(([f, src]) => f !== lines && new RegExp(`(?:from|import)\\s*"\\./${lines.replace(/[.*+?^$()|[\]\\]/g, '\\$&')}"`).test(src)).map(([f]) => f);
    expect(importers.length, 'the lines are imported by someone (the plan)').toBeGreaterThan(0);
    // Rollup HOISTS a chunk's static imports into the chunks that statically import it (`hoistTransitiveImports`, its
    // default), so a chunk that already loads the plan's chunk may name the lines too: it loads not a byte more. Any
    // other importer is a leak.
    const imports = (/** @type {string} */ src, /** @type {string} */ re) => new RegExp(`(?:from|import)\\s*"\\./${re}"`).test(src);
    const leaks = importers.filter((f) => !/^voicePlan-[\w-]+\.js$/.test(f) && !imports(/** @type {string} */ (chunks.get(f)), 'voicePlan-[\\w-]+\\.js'));
    expect(leaks, 'a chunk that neither is the plan\'s nor loads it imports the lines').toEqual([]);
  });
});
