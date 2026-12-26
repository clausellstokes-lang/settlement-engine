/**
 * houseDescBritish.test.js — SPELLING 3, GROUP (B) of the chair's ruling on the count (01:49 UTC on 2026-12-20): A HOUSE's
 * DESCRIPTION PRINTS IN THE ONE SPELLING, THE BRITISH ONE (the owner's word of 2026-12-19, the -ize ending kept), BY MEANING,
 * AT THE ONE READER (`src/domain/display/institutionDescShown.js`), and only for a line the catalogue's tables know.
 * Since 2026-12-23 (the owner's word: every pool British at its source) the tables hold the British line; a settlement saved before
 * holds the older one (`tests/fixtures/poolLinesBeforeOneSpelling.json`), and the reader finds it as the same line. A DM's own words, a custom house's words and the fail-closed road (no audience) print as stored.
 *   ARM 1. THE WALK: every line the tables hold, printed through the reader on a born town, holds no American form of the
 *          one spelling's table (`tests/lint/oneSpelling.table.json`) and no -ise form.
 *   ARM 2. BY MEANING: a floor's storey, a beast's and a hull's draught; a tale's story, the noun practice and the verb
 *          checks stay.
 *   ARM 3. TOWNS SAVED BEFORE, every tier, the owner's page and a reader's: every description put back in the older spelling
 *          prints British, letter for letter as today's line does; the record is equal before and after printing.
 *   ARM 4. AS STORED: a DM's own words, a custom house's words, no audience stated.
 *   ARM 5. THE KEYS: the tables key their sets by the British lines, and hold no older one.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import BEFORE from '../fixtures/poolLinesBeforeOneSpelling.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { institutionDescShown } from '../../src/domain/display/institutionDescShown.js';
import { DESC_LATE_SIBLINGS, DESC_VARIANT_DECLARATIONS, DESC_VARIANT_SIBLINGS, INSTITUTION_DESC_VARIANTS } from '../../src/data/institutionDescVariants.js';
import { DESC_VARIANT_COLOUR_DECLARATIONS } from '../../src/data/institutionDescColour.js';
import { institutionalCatalog } from '../../src/data/institutionalCatalog.js';
import { lineText } from '../../src/domain/facts/drawDeclared.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const TABLE = JSON.parse(readFileSync(new URL('../lint/oneSpelling.table.json', import.meta.url), 'utf8'));
const ISE = /\b(organis|monopolis|standardis|recognis|specialis)(e|ed|es|ing|ation|ations)\b/i;
/** @param {string} line @returns {string[]} the American forms of the table, and the -ise forms, the line holds */
const americanIn = (line) => [
  ...(line.match(/[A-Za-z]+/g) || []).filter((w) => Object.prototype.hasOwnProperty.call(TABLE.forms, w.toLowerCase())),
  ...(ISE.test(line) ? [line.match(ISE)[0]] : []),
  ...(/\bmulti-story\b|\bdraft (horses|animals|work)\b|\bshallow draft\b|\bin the draft\b/i.test(line) ? ['draft/story'] : []),
];

/** Every line the catalogue's tables hold, and each as an older settlement stores it. */
const tableLines = () => {
  const out = [];
  for (const tier of Object.values(institutionalCatalog)) for (const cat of Object.values(tier || {})) for (const row of Object.values(cat || {})) {
    if (row && typeof row.desc === 'string') out.push(row.desc);
  }
  for (const table of [INSTITUTION_DESC_VARIANTS, DESC_VARIANT_SIBLINGS, DESC_LATE_SIBLINGS]) for (const set of Object.values(table)) {
    for (const l of Array.isArray(set) ? set : []) { const t = lineText(l); if (typeof t === 'string') out.push(t); }
  }
  return [...new Set(out.map((l) => l.trim()))];
};
/** Today's line → the same line as it was stored before the pools were turned. @type {Map<string, string>} */
const OLDER = new Map(BEFORE.lines.map(([was, is]) => [is.trim(), was.trim()]));

/** @param {string} seed */
const bornTown = (seed) => {
  const row = TOWNS.find((t) => t.seed === seed);
  const town = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
  return withPublicProse(town, composePublicProse(town));
};
/** The town with every description put back as it was stored before the pools were turned. @param {any} town */
const savedBefore = (town) => {
  for (const inst of town.institutions) if (typeof inst.desc === 'string' && OLDER.has(inst.desc.trim())) inst.desc = OLDER.get(inst.desc.trim());
  return town;
};
const SEEDS = ['dp-thorp-2', 'dp-hamlet-12', 'dp-village-0', 'dp-town-36', 'dp-city-1', 'dp-metropolis-4'];

describe('SPELLING 3 (B): a house\'s description prints British at the one reader; the stored line stays', () => {
  /** @type {Record<string, any>} */ const t = {};
  /** @type {Record<string, any>} */ const now = {};
  /** @type {Record<string, string>} */ const before = {};
  /** @type {string[]} */ let lines = [];
  /** @type {Map<string, string>} */ const walked = new Map();
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    for (const seed of SEEDS) { t[seed] = savedBefore(bornTown(seed)); now[seed] = bornTown(seed); before[seed] = JSON.stringify(t[seed]); }
    const today = tableLines();
    lines = [...today, ...today.filter((l) => OLDER.has(l)).map((l) => /** @type {string} */ (OLDER.get(l)))];
    const town = t['dp-town-36'];
    // round 2 of 2026-12-25: a line is printed where the place bears it, so the walk goes over the town as it lies and over it by a river and by the sea
    for (const at of [{}, { terrainType: 'riverside', tradeRouteAccess: 'river' }, { terrainType: 'coastal', tradeRouteAccess: 'port' }]) {
      const place = { ...town, config: { ...town.config, ...at } };
      for (const desc of lines) walked.set(`${at.terrainType ?? 'as it lies'}: ${desc}`, institutionDescShown({ name: 'A house', desc }, place, { audience: 'owner' }));
    }
  }, 240000);

  it('ARM 1: every line the tables hold prints with no American form (not vacuous: the older lines hold them)', () => {
    const stored = lines.filter((l) => americanIn(l).length);
    // 60 -> 40 on 2026-12-25 (the chair's ruling): an older line whose words the pass over every sentence replaced is no line of the
    // tables any more, and nothing has shipped that holds one; the lines that moved in spelling alone are still found and turned.
    expect(stored.length).toBeGreaterThan(40);
    const left = [...walked].filter(([, shown]) => americanIn(shown).length).map(([l, shown]) => `${americanIn(shown).join(',')} :: ${shown}`);
    expect(left).toEqual([]);
  });

  it('ARM 2: by meaning', () => {
    const shown = [...walked.values()];
    expect(shown.some((s) => /\bMulti-storey\b/.test(s))).toBe(true);
    expect(shown.some((s) => /\bdraught horses\b/.test(s))).toBe(true);
    expect(shown.some((s) => /\bshallow draught\b/i.test(s))).toBe(true);
    expect(shown.some((s) => /\bput a story into circulation\b/.test(s))).toBe(true); // a tale stays
    expect(shown.some((s) => /\bin practice\b/.test(s))).toBe(true); // the noun stays
    expect(shown.some((s) => /\bIt checks raiders\b/.test(s))).toBe(true); // the verb stays
    expect(shown.some((s) => /\bmonopolize\b/.test(s))).toBe(true); // -ise to -ize
    expect(shown.some((s) => /\bDefence\b|\bdefence\b/.test(s))).toBe(true);
  });

  it('ARM 3: towns saved before, every tier, both audiences: printed British, letter for letter as the line of today; the record unmoved', () => {
    let storedAmerican = 0;
    const left = [];
    expectNoSeedFailures(collectSeedFailures(SEEDS, (seed) => {
      const town = t[seed];
      for (const [at, inst] of town.institutions.entries()) {
        if (typeof inst.desc !== 'string' || !inst.desc.trim()) continue;
        if (americanIn(inst.desc).length) storedAmerican++;
        for (const audience of /** @type {const} */ (['owner', 'reader'])) {
          const shown = institutionDescShown(inst, town, { audience });
          if (americanIn(shown).length || shown !== institutionDescShown(now[seed].institutions[at], now[seed], { audience })) left.push(`${seed} ${audience} ${inst.name}: ${shown}`);
        }
      }
      expect(JSON.stringify(town), `${seed}: the record is unmoved by printing`).toBe(before[seed]);
    }), 'each born town prints British and its record is unmoved');
    expect(storedAmerican, 'not vacuous: the stored descriptions are in their American forms').toBeGreaterThan(5);
    expect(left).toEqual([]);
  });

  it('ARM 4: a DM\'s words, a custom house\'s words and no audience print as stored', () => {
    const town = t['dp-town-36'];
    const known = lines.find((l) => /\bdraft horses\b/.test(l));
    expect(known).toBeTruthy();
    expect(institutionDescShown({ name: 'Customs house', desc: known, _userEdits: { desc: { originalValue: 'x' } } }, town, { audience: 'owner' })).toBe(known);
    expect(institutionDescShown({ name: 'Our hall', desc: 'Our defense of the travelers, organised by color.' }, town, { audience: 'owner' })).toBe('Our defense of the travelers, organised by color.');
    expect(institutionDescShown({ name: 'Our hall', desc: 'Our defense of the travelers, organised by color.' }, town, { audience: 'reader' })).toBe('Our defense of the travelers, organised by color.');
    expect(institutionDescShown({ name: 'A house', desc: known }, town)).toBe(known);
    expect(institutionDescShown({ name: 'A house', desc: known }, town, { audience: 'owner' })).not.toBe(known); // the control: printed British
  });

  it('ARM 5: the tables key their sets by the British lines, and hold no older one', () => {
    const keys = [DESC_VARIANT_SIBLINGS, DESC_LATE_SIBLINGS, DESC_VARIANT_DECLARATIONS, DESC_VARIANT_COLOUR_DECLARATIONS].flatMap((o) => Object.keys(o));
    expect(keys.some((k) => /\bmonopolize\b/.test(k))).toBe(true);
    expect(keys.some((k) => /\bMulti-storey\b/.test(k))).toBe(true);
    expect(keys.some((k) => /\bdraught horses\b/.test(k))).toBe(true);
    expect(tableLines().some((l) => /\bdraught horses\b/.test(l))).toBe(true);
    expect([...keys, ...tableLines()].filter((l) => americanIn(l).length)).toEqual([]);
  });
});
