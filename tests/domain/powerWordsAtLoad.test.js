/**
 * powerWordsAtLoad.test.js — POWER WORDS (the fifteenth chair's ruling P1, P2, P4 of 2026-12-05): A SAVED TOWN'S POWERS READ
 * THE LADDER'S WORD AFTER LOAD, AND LOAD REWRITES NO STORED SENTENCE.
 *   1. P2: `domain/normalizeSettlement.js :: normalizeSettlement` (every load: saves, imports, the PDF, the Foundry export)
 *      gives every power the word its stored share reads (`domain/factions/powerBands.js :: powerWordsOfShares`: the
 *      ladder, then one Dominant); a second load changes nothing; the record handed in is not mutated.
 *   2. P4, THE NAMED LIMIT (a decision, not an accident): load relabels the word only. A sentence a town saved before this
 *      release keeps (a power's description, a house's description, a stress summary) is NOT rewritten at load, even where
 *      it was written from the stale word; only a birth writes those sentences after the word is settled.
 *   3. P1: the two other ladders in the tree (`generators/power/economyReconciliation.js :: powerLabelFor`,
 *      `generators/steps/neighbourFactions.js :: powerLabelFor`, module-private, read from their files) equal the one
 *      ladder on every share from -1 to 101 by halves.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as bands from '../../src/domain/factions/powerBands.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { SCHEMA_VERSION } from '../../src/domain/settlement.schema.js';

/** A saved town whose words were written before its shares moved (the birth fault's shape), with the sentences it keeps. */
const staleTown = () => ({
  id: 'pw-saved-1', name: 'Harrowgate', tier: 'town', schemaVersion: SCHEMA_VERSION,
  powerStructure: {
    government: 'Guild Council',
    factions: [
      { faction: 'Guild Council', power: 41, powerLabel: 'Strong', isGoverning: true, desc: 'The council sits in the guildhall.' },
      { faction: 'Religious Authorities', power: 36, powerLabel: 'Dominant', desc: 'Church institutions hold direct temporal power; tithes, land, and courts are all ecclesiastical.' },
      { faction: 'Merchant Guilds', power: 15, powerLabel: 'Significant', desc: 'Dominant commercial class; their capital and networks give them leverage even formal institutions must respect.' },
      { faction: 'Craft Guilds', power: 8, powerLabel: 'Minor', desc: 'Well-organised craft guilds.' },
    ],
  },
  institutions: [{ id: 'institution.temple', name: 'Temple', category: 'religious', desc: 'A temple whose clergy hold the town\'s courts.' }],
  stress: [{ type: 'political_fracture', summary: 'The church and the council each claim the courts.' }],
});

/** The record with every `powerLabel` removed, as text: what load may not touch. */
const withoutWords = (/** @type {unknown} */ r) => JSON.stringify(r, (k, v) => (k === 'powerLabel' ? undefined : v));

describe('POWER WORDS · a saved town at load', () => {
  it('a saved town with a stale word reads the ladder\'s word after load; a second load changes nothing; the input is not mutated', () => {
    const saved = staleTown();
    const before = JSON.stringify(saved);
    const loaded = /** @type {any} */ (normalizeSettlement(saved));
    expect(loaded.powerStructure.factions.map((/** @type {any} */ f) => f.powerLabel)).toEqual(['Dominant', 'Strong', 'Minor', 'Suppressed']);
    expect(JSON.stringify(normalizeSettlement(JSON.parse(JSON.stringify(loaded))))).toBe(JSON.stringify(loaded));
    expect(JSON.stringify(saved)).toBe(before);
  });

  it('THE NAMED LIMIT: load rewrites no stored sentence, only the word', () => {
    const saved = staleTown();
    const loaded = /** @type {any} */ (normalizeSettlement(saved));
    expect(withoutWords(loaded.powerStructure)).toBe(withoutWords(saved.powerStructure));
    expect(JSON.stringify(loaded.institutions)).toBe(JSON.stringify(saved.institutions));
    expect(JSON.stringify(loaded.stress)).toBe(JSON.stringify(saved.stress));
    expect(loaded.powerStructure.factions[1].desc).toBe('Church institutions hold direct temporal power; tithes, land, and courts are all ecclesiastical.');
  });

  it('the one function: the ladder, then one Dominant; a row with no stored share keeps its word; idempotent', () => {
    expect(typeof bands.powerWordsOfShares).toBe('function');
    const rows = [
      { faction: 'A', power: 40, powerLabel: 'Minor' }, { faction: 'B', power: 40, powerLabel: 'Minor' },
      { faction: 'C', power: 18, powerLabel: 'Dominant' }, { faction: 'D', powerLabel: 'Strong' },
    ];
    const out = bands.powerWordsOfShares(rows);
    expect(out).toBe(rows);
    expect(rows.map((f) => f.powerLabel)).toEqual(['Strong', 'Strong', 'Significant', 'Strong']);
    const again = JSON.parse(JSON.stringify(rows));
    bands.powerWordsOfShares(again);
    expect(again).toEqual(rows);
    expect(bands.powerWordsOfShares(undefined)).toBe(undefined);
  });

  it('the two other ladders equal the one ladder on every share from -1 to 101 by halves', () => {
    /** @param {string} path */
    const ladderOf = (path) => {
      const src = readFileSync(new URL(path, import.meta.url), 'utf8');
      const at = src.indexOf('function powerLabelFor(power) {');
      const end = src.indexOf('\n}\n', at);
      expect(at, path).toBeGreaterThan(-1);
      return /** @type {(p: number) => string} */ (new Function(`${src.slice(at, end + 2)}; return powerLabelFor;`)());
    };
    const others = [ladderOf('../../src/generators/power/economyReconciliation.js'), ladderOf('../../src/generators/steps/neighbourFactions.js')];
    for (let p = -1; p <= 101; p += 0.5) for (const other of others) expect(other(p), String(p)).toBe(bands.powerLabelOf(p));
  });
});
