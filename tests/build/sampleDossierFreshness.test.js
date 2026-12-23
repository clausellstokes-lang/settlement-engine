/**
 * tests/build/sampleDossierFreshness.test.js: THE THREE EXAMPLES ARE WHAT THE FORGE GIVES TODAY.
 *
 * src/data/samples/<slug>.json is written by scripts/generate-sample-dossiers.mjs. The forge moves and a
 * written file does not, so the script's own `--check` is run here, as landingFixtureFreshness does for the
 * home page; and a copy with one word changed is run through the same check, so the check cannot rot into one
 * that passes whatever it finds.
 */
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { SAMPLE_SETTLEMENTS } from '../../src/data/sampleSettlements.js';
import { sampleSlug } from '../../src/lib/samplePages.js';
import { fixture } from '../../src/components/home/landingFixture.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const DIR = join(ROOT, 'src', 'data', 'samples');
const read = (/** @type {string} */ slug) => JSON.parse(readFileSync(join(DIR, `${slug}.json`), 'utf8'));

function check(/** @type {string[]} */ args = []) {
  try {
    const out = execFileSync(process.execPath, ['scripts/generate-sample-dossiers.mjs', '--check', ...args], { cwd: ROOT, encoding: 'utf8', stdio: 'pipe' });
    return { status: 0, out };
  } catch (e) {
    return { status: e.status ?? 1, out: `${e.stdout || ''}${e.stderr || ''}` };
  }
}

describe('the finished examples are the forge of today', () => {
  it('the script\'s own check passes on the files that ship', () => {
    const { status, out } = check();
    expect(status, out).toBe(0);
    expect(out).toMatch(/check OK/);
  }, 120_000);

  it('a file with one word changed is stale, by its name', () => {
    const dir = mkdtempSync(join(tmpdir(), 'sf-samples-'));
    try {
      cpSync(DIR, dir, { recursive: true });
      const path = join(dir, 'mossgate.json');
      writeFileSync(path, readFileSync(path, 'utf8').replace('Mossgate', 'Mossgates'));
      const { status, out } = check(['--out', dir]);
      expect(status).toBe(1);
      expect(out).toMatch(/STALE: .*mossgate\.json/);
      expect(out).not.toMatch(/STALE: .*cnocby\.json/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 120_000);

  it('each card has its example, under its own name and size', () => {
    for (const sample of SAMPLE_SETTLEMENTS) {
      const record = read(sampleSlug(sample));
      expect([record.name, record.tier]).toEqual([sample.name, sample.tier]);
    }
  });

  it('Cnocby is the home page\'s village', () => {
    const cnocby = read('cnocby');
    const { name, tier, population, prose } = fixture.town;
    expect([cnocby.name, cnocby.tier, cnocby.population]).toEqual([name, tier, population]);
    expect(cnocby.arrivalScene.startsWith(prose)).toBe(true);
  });

  it('no example carries its seed', () => {
    const landing = fixture.seed;
    for (const sample of SAMPLE_SETTLEMENTS) {
      const text = readFileSync(join(DIR, `${sampleSlug(sample)}.json`), 'utf8');
      for (const seed of [landing, sample.config.seed]) expect(text.includes(seed), `${sample.name} carries ${seed}`).toBe(false);
      expect(text).not.toMatch(/"_seed"/);
    }
  });
});
