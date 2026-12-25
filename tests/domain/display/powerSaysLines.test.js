/**
 * tests/domain/display/powerSaysLines.test.js: THE LINES THE POWERS SAY (src/data/powerSays/), the real files: ten speakers, every cell
 * that can be asked holds a line and no cell stands that is never asked, no line stands twice anywhere in the ten, and each is one a
 * person can say of anybody of its cell. Read over forged settlements in tests/property/powerSaysForge.test.js.
 */
import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { POWER_LINES } from '../../../src/data/powerSays/index.js';
import { SPEAKERS } from '../../../src/domain/display/powerSays.js';
import { PAIR_CELLS, restCellsOf, spokenOfBy } from '../../helpers/powerSaysStandIn.js';
import { POWER_SAYS_FILES } from '../../lint/spokenFiles.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const CELLS = SPEAKERS.flatMap((speaker) => [
  ...Object.entries(POWER_LINES[speaker]?.pairs || {}).flatMap(([of, cells]) => Object.entries(cells).map(([cell, lines]) => ({ at: `${speaker} ${of} ${cell}`, lines }))),
  ...Object.entries(POWER_LINES[speaker]?.rest || {}).map(([cell, lines]) => ({ at: `${speaker} ${cell}`, lines }))]);
const LINES = CELLS.flatMap(({ at, lines }) => lines.map((line) => ({ at, line })));
const wrong = (/** @type {(line: string) => boolean} */ is) => LINES.filter(({ line }) => is(line)).map(({ at, line }) => `${at}: ${line}`);
const wordsIn = (/** @type {string} */ line) => line.trim().split(/\s+/).length;
/** The names of powers, houses, gods and offices, by which a line would speak of one its cell does not know. "guard" is left to the verb. */
const NAMED = /\b(?:merchants?|artisans?|elders?|officials?|nobility|nobles?|gentry|manor|clergy|priests?|priestess(?:es)?|temples?|church(?:es)?|shrines?|garrisons?|guards|watchm[ae]n|soldiers?|mages?|wizards?|guilds?|councils?|councillors?|thieves|criminals?|gods?|goddess(?:es)?|lords?|mayors?|reeves?|sheriffs?|captains?|military|religion|crown|kings?|queens?|occupiers?)\b/i;

describe('the ten files', () => {
  test('ten speakers, by the names the two walkers leave out, and nothing else in their folder but the index', () => {
    expect(Object.keys(POWER_LINES).sort()).toEqual([...SPEAKERS].sort());
    expect(readdirSync(join(ROOT, 'src/data/powerSays')).sort()).toEqual([...POWER_SAYS_FILES.map((file) => file.split('/').pop()), 'index.js'].sort());
  });
  test('every cell that can be asked holds a line, and no cell stands that is never asked', () => {
    const asked = SPEAKERS.flatMap((speaker) => [...spokenOfBy(speaker).flatMap((of) => PAIR_CELLS.map((cell) => `${speaker} ${of} ${cell}`)), ...restCellsOf(speaker).map((cell) => `${speaker} ${cell}`)]);
    expect(asked.length).toBeGreaterThan(1500);
    const held = new Set(CELLS.filter(({ lines }) => lines.length > 0).map(({ at }) => at));
    expect(asked.filter((cell) => !held.has(cell))).toEqual([]);
    expect(CELLS.map(({ at }) => at).filter((at) => !asked.includes(at))).toEqual([]);
  });
  test('no line stands twice anywhere in the ten', () => {
    expect(LINES.length).toBeGreaterThan(3000);
    const seen = new Map();
    for (const { at, line } of LINES) seen.set(line, [...(seen.get(line) || []), at]);
    expect([...seen].filter(([, at]) => at.length > 1)).toEqual([]);
  });
  test('each is four to twenty-four words and ends in a full stop or a question mark', () => {
    expect(wrong((line) => line !== line.trim() || wordsIn(line) < 4 || wordsIn(line) > 24)).toEqual([]);
    expect(wrong((line) => !/[.?]$/.test(line))).toEqual([]);
  });
  test('plain letters: no slot but the one, no exclamation mark, no long dash, no figure, no curly mark', () => {
    expect(wrong((line) => /[{}]/.test(line.replaceAll('{place}', '')))).toEqual([]);
    expect(wrong((line) => /[!\d]|--/.test(line) || /[^\x20-\x7e]/.test(line))).toEqual([]);
  });
  test('the slot takes a hamlet as well as a town: no "an" stands before it', () => {
    expect(LINES.filter(({ line }) => line.includes('{place}')).length).toBeGreaterThan(100);
    expect(wrong((line) => /\ban \{place\}/i.test(line))).toEqual([]);
  });
  test('it names no power, house, god or office', () => {
    expect(NAMED.test('The council sits tonight.')).toBe(true);
    expect(wrong((line) => NAMED.test(line))).toEqual([]);
  });
});
