/**
 * pageClashCensus.walker.test.js — THE PAGE CLASH CENSUS IN THE SUITE (SURVEY S-C (3), the eleventh chair's SURVEY-DESIGN §2 (ii)).
 *
 * The census (`scripts/page-clash-census.mjs`) counts, for every row of the table of exclusions
 * (`src/domain/facts/claimExclusions.js`), the owner pages of the corpora C and V that print both sides; its register
 * (`scripts/.page-clash-census.json`) banks the 1,800 SHRINK-ONLY through its door (`--write`), and carries `sample`, the rows
 * each birth of THE FIXED SAMPLE prints (the script's `SAMPLE`: the measure's worked examples of E-clashes rows 10 to 14, C
 * dp-thorp-120, dp-village-141, dp-thorp-99, dp-hamlet-33, dp-hamlet-26, with C dp-thorp-3, V dp-town-7 and V dp-city-12; and, since the survey's join, V dp-hamlet-84, the guild row's one banked instance).
 * HERE the sample is rendered as the app renders it (the script's own renderer, `--sample`, built at run time by vitest) and its
 * rows must EQUAL the register's: a page that newly prints both sides of a row reds in the lane that prints it; a cure lowers
 * the register through the door in its own commit. Measured: about two minutes on a 4-core container. The 1,800 are the door's
 * and the chair's to run.
 * Anti-vacuity: the register's 1,800 must still bank the two late writes the sample holds (prosperity, guild) until another
 * seat's unit cures them, and every row of the table has its register row.
 */
import { describe, expect, test } from 'vitest';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLAIM_EXCLUSIONS } from '../../src/domain/facts/claimExclusions.js';
import { registerRowIds } from '../../scripts/page-clash-census.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const REGISTER = JSON.parse(readFileSync(join(ROOT, 'scripts/.page-clash-census.json'), 'utf8'));

describe('the page clash census holds its register', () => {
  test('every row of the table has its register row, banked on the 1,800, each with its towns', () => {
    expect(REGISTER.pages).toBe(1800);
    expect(Object.keys(REGISTER.rows).sort()).toEqual(registerRowIds(CLAIM_EXCLUSIONS).sort()); // SURVEY S-B2: and the empty solvency slots
    for (const [id, row] of Object.entries(REGISTER.rows)) {
      expect(row.towns.length, id).toBe(row.pages);
      expect(row.C + row.V, id).toBe(row.pages);
    }
  });
  test('the fixed sample, rendered as the app renders it, prints exactly the register\'s rows', () => {
    const run = spawnSync(process.execPath, [join(ROOT, 'scripts/page-clash-census.mjs'), '--sample', '--workers=2'], { cwd: ROOT, encoding: 'utf8', timeout: 900000 });
    expect(run.stdout, run.stderr).toMatch(/--sample: equals the register/);
    expect(run.status).toBe(0);
  }, 900000);
  test('not vacuous: the sample carries rows, and the two late writes are banked as they print', () => {
    expect(Object.values(REGISTER.sample).flat().length).toBeGreaterThan(0);
    // S-D U1 (the chair's ruling of 13:45 UTC): the purse clause declares the band's atom it reads, so the prosperity row's 29 fell
    // to 0 and dp-hamlet-33, the measure's worked example, carries it no more (the cure, pinned where the instance stood)
    expect([REGISTER.rows.prosperity.pages, (REGISTER.sample['C:dp-hamlet-33'] || []).includes('prosperity')]).toEqual([0, false]);
    // SURVEY JOIN (the twelfth chair's word of 2026-11-29): on the join C dp-hamlet-26 prints no guild clash (`[]`, as S-E-3-b and
    // the reader's scratch join both measured); the guild row's one banked instance is V dp-hamlet-84, added to the fixed sample
    // so the sample still carries a row. (It stood here as `C:dp-hamlet-26 toContain guild` from S-C (3) to the join.)
    expect([REGISTER.sample['C:dp-hamlet-26'], REGISTER.rows.guild.towns, REGISTER.sample['V:dp-hamlet-84']]).toEqual([[], ['V:dp-hamlet-84'], ['guild']]);
  });
});
