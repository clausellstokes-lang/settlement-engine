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
import { REFUSED_ROW, countRows, registerRowIds } from '../../scripts/page-clash-census.mjs';
import { refusedOnFinal } from '../../scripts/census/page-clash.shared.mjs'; // SURVEY JOIN (2026-11-29): S-E-3-c's reader, held in memory
import * as V from '../../src/domain/facts/factVocabulary.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const REGISTER = JSON.parse(readFileSync(join(ROOT, 'scripts/.page-clash-census.json'), 'utf8'));

describe('the page clash census holds its register', () => {
  test('every row of the table has its register row, banked on the 1,800, each with its towns', () => {
    expect(REGISTER.pages).toBe(1800);
    expect(Object.keys(REGISTER.rows).sort()).toEqual(registerRowIds(CLAIM_EXCLUSIONS).sort()); // SURVEY S-B2: and the empty solvency slots
    for (const [id, row] of Object.entries(REGISTER.rows)) {
      expect(row.towns.length, id).toBe(row.pages);
      expect(row.C + row.V, id).toBe(row.pages);
      expect(row.pages === 0 || (row.reason || '').length > 40, `${id}: a banked row says why it stands`).toBe(true); // THE RECORDING, 2026-12-23
    }
  });
  test('the fixed sample, rendered as the app renders it, prints exactly the register\'s rows', () => {
    const run = spawnSync(process.execPath, [join(ROOT, 'scripts/page-clash-census.mjs'), '--sample', '--workers=2'], { cwd: ROOT, encoding: 'utf8', timeout: 900000 });
    expect(run.stdout, run.stderr).toMatch(/--sample: equals the register/);
    expect(run.status).toBe(0);
    // SURVEY JOIN (the twelfth chair's ruling of 2026-11-29, 22:52 UTC): S-E-3-c's wire, end to end. The renderer writes each page's
    // refused notes; V dp-hamlet-84 prints the guild row's one note, the table's own. A renderer that writes `refused: []` (the
    // reader's M7) prints no line here and reds this, where the row list above stays green.
    const refused = run.stdout.split('\n').filter((l) => l.startsWith('SAMPLE REFUSED ')).map((l) => l.slice('SAMPLE REFUSED '.length));
// THE RECORDING (2026-12-23): V dp-hamlet-84 is another town and prints none; the two lines the chair banked are held by a page
    // each, the founding line beside a guild (the table's own) and the late house line beside a rival power (outside the table).
    expect(refused).toEqual([
      'C:dp-metropolis-30 [{"note":"institutionDescVariants:DESC_LATE_SIBLINGS#0","refused":["no rival power"],"own":false}]',
      'V:dp-hamlet-124 [{"note":"historyData:HISTORY_DESC_SIBLINGS#1","refused":["no guild"],"own":true}]',
    ]);
  }, 900000);
  test('not vacuous: the sample carries rows, and the two late writes are banked as they print', () => {
    expect(Object.values(REGISTER.sample).flat().length).toBeGreaterThan(0);
    // S-D U1 (the chair's ruling of 13:45 UTC): the purse clause declares the band's atom it reads, so the prosperity row's 29 fell
    // to 0 and dp-hamlet-33, the measure's worked example, carries it no more (the cure, pinned where the instance stood)
    expect([REGISTER.rows.prosperity.pages, (REGISTER.sample['C:dp-hamlet-33'] || []).includes('prosperity')]).toEqual([0, false]);
    // SURVEY JOIN (the twelfth chair's word of 2026-11-29): on the join C dp-hamlet-26 prints no guild clash (`[]`, as S-E-3-b and
    // the reader's scratch join both measured); the guild row's one banked instance is V dp-hamlet-84, added to the fixed sample
    // so the sample still carries a row. (It stood here as `C:dp-hamlet-26 toContain guild` from S-C (3) to the join.)
// THE RECORDING (2026-12-23, the chair's ruling): the names moved every town; V dp-hamlet-84 prints none, and each row the chair
    // banked is held by a page of the sample that is in its towns.
    expect([REGISTER.sample['C:dp-hamlet-26'], REGISTER.sample['V:dp-hamlet-84']]).toEqual([[], []]);
    expect([REGISTER.rows.guild.towns.includes('V:dp-hamlet-124'), REGISTER.sample['V:dp-hamlet-124']]).toEqual([true, ['guild']]);
    expect([REGISTER.rows.presence.towns, REGISTER.rows[REFUSED_ROW].towns.includes('C:dp-metropolis-30'), REGISTER.sample['C:dp-metropolis-30']])
      .toEqual([['C:dp-metropolis-30'], true, ['presence', REFUSED_ROW]]);
  });
  // SURVEY JOIN (the twelfth chair's ruling of 22:16 UTC, 2026-11-29, on the reader's attack 3): S-E-3-c's row is banked at 0 and the
  // door refuses only a RISE, so a regression that BLINDS its reader (returns nothing, calls every refused note the table's own,
  // or admits every note) would pass the door and the sample. These in-memory plants hold the reader itself: a note refused
  // outside every row of the table counts in the row; the same note on a page the guild row already counts is the table's own;
  // a note the record admits is no refusal. Each of the reader's three blinding mutants reds here, and so does its fourth
  // (`own` always false).
  test('S-E-3-c: the property row\'s reader is held by in-memory plants (refused outside, the table\'s own, admitted)', () => {
    const line = 'The guild hall sets the price of every loaf sold in the market square.';
    const note = { pool: 'PLANT', lineId: 1, drawKind: 'T', atoms: ['guild'], text: line };
    const outside = refusedOnFinal([note], line, new Map(), V, { guild: false }, CLAIM_EXCLUSIONS, {});
    expect(outside).toEqual([{ note: 'PLANT#1', refused: ['guild'], own: false }]);
    const own = refusedOnFinal([note], line, new Map(), V, { guild: false }, CLAIM_EXCLUSIONS, { guild: { a: 'PLANT#1 (guild)', b: 'the record: no guild', confirmed: true } });
    expect(own).toEqual([{ note: 'PLANT#1', refused: ['guild'], own: true }]);
    expect(refusedOnFinal([note], line, new Map(), V, { guild: true }, CLAIM_EXCLUSIONS, {})).toEqual([]);
    // and the door counts the page with the refusal outside the table in the row, not the page whose refusal is the table's own
    const counted = countRows([{ corpus: 'C', seed: 'plant-out', clashes: {}, refused: outside }, { corpus: 'V', seed: 'plant-own', clashes: { guild: { a: '', b: '', confirmed: true } }, refused: own }]);
    expect(counted[REFUSED_ROW]).toEqual({ pages: 1, C: 1, V: 0, unconfirmed: 0, towns: ['C:plant-out'] });
  });
});
