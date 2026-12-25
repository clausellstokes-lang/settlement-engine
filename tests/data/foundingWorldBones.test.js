/**
 * tests/data/foundingWorldBones.test.js — EVERY PROMISE ON A FOUNDING WORLD'S CARD IS
 * CARRIED BY ITS CANONICAL SEED AND BY THE TOWNS ITS VISITORS ACTUALLY GET.
 *
 * src/data/sampleSettlements.js's own law (NARRATIVE PARITY, the owner's order of
 * 2026-07-21): each card is a REAL generation, its teaser written to the generated truth.
 * Nothing re-ran that as the engine moved, so by 2026-11-10 Black Crag's canonical seed
 * generated a city ruled by a "Noble Governorship" under a teaser that said "ruled by its
 * guild-masters", and nothing reddened. The owner's word that day: "Also after everything
 * has merged, you need to regeenrate mossgate, cnocby, and black crag vwith the updated
 * system".
 *
 * ⛔ WHAT A VISITOR OPENS IS THE FIRST THING HELD (the owner, 2026-12-25: "Visit" opens the
 * sample's own settlement, the same for everybody; lib/sampleVisit.js). Before that day it forked
 * the card with a seed suffixed by who was forking (forkSeedFor); the forks stay measured, so a
 * card's promise is one of its settings and no accident of one seed. The chair's ruling N8
 * (2026-11-10): every clause of every teaser and every tag HOLDS IN AT LEAST 19 OF 20
 * FORKS AT THE CARD'S DIALS, or is pinned by a real wizard dial, or leaves the card.
 * Measured that day, the guild government held in 1 of 20 Black Crag forks, Cnocby's
 * criminal pressure in 1 of 20, and Mossgate's council quarrel in 14 of 20; those
 * clauses left the cards.
 *
 * Each card's PROMISES row quotes its teaser and tags verbatim (so a re-worded card reds
 * here until its promises are re-measured) and sets a predicate on a generated field
 * beside every clause. Each predicate must hold at the canonical seed AND in at least
 * FORK_LINE of FORK_SAMPLE seeded forks, generated the way a fork reaches the pipeline:
 * DEFAULT_CONFIG + the card's config minus its seed (the card's own dials, which a fork
 * keeps since N5b), through birthConfig, the law payloads loaded.
 *
 * Cost: three canonical generations and sixty forks (a village, a town, a city), measured
 * in the FOUNDING-WORLDS record.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { SAMPLE_SETTLEMENTS, forkConfigFor, forkSeedFor } from '../../src/data/sampleSettlements.js';
import { visitOf } from '../../src/lib/sampleVisit.js';
import { FORK_PRIORITIES_ROLLED } from '../../src/lib/generationIntent.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';

const FORK_SAMPLE = 20;
const FORK_LINE = 19;

/** @param {string} id */
const card = (id) => {
  const sample = SAMPLE_SETTLEMENTS.find((s) => s.id === id);
  if (!sample) throw new Error(`no curated sample ${id}`);
  return sample;
};

/** @param {any} sample @param {string} seed */
const generateAt = (sample, seed) => generateSettlementPipeline(
  birthConfig({ ...DEFAULT_CONFIG, ...forkConfigFor(sample) }),
  null,
  { seed, customContent: {} },
);

/** The settlement "Visit <name>" opens, on the forge's own road. @param {any} sample */
const visited = (sample) => {
  const { seed, options } = visitOf(sample);
  return generateSettlementPipeline(
    birthConfig({ ...DEFAULT_CONFIG, ...options.config, ...(options.forkPriorities === FORK_PRIORITIES_ROLLED ? { _randomizePriorities: true } : {}) }),
    null,
    { seed, customContent: {} },
  );
};

/** The fork seeds: forkSeedFor's own shape, with a fixed, spread-out forker per index. */
const forkSeeds = (/** @type {any} */ sample) => Array.from({ length: FORK_SAMPLE }, (_, i) =>
  String(forkSeedFor(sample, `f${String(i).padStart(2, '0')}x${((i * 2654435761) >>> 0).toString(16)}`)));

/** @param {any} s @param {string} key */
const conditionOf = (s, key) => (s.resourceAnalysis?.resourceConditions || []).find((/** @type {any} */ r) => r.key === key)?.condition;
/** @param {any} s @param {RegExp} re */
const hasInstitution = (s, re) => (s.institutions || []).some((/** @type {any} */ i) => re.test(String(i.name)));
/** The strongest powers, by the names the site prints. @param {any} s @param {number} n @returns {string[]} */
const strongest = (s, n) => [...(s.powerStructure?.factions || [])].sort((a, b) => b.power - a.power).slice(0, n).map((f) => String(f.faction));
/** The names of one of the economy's lists of goods. @param {any} s @param {'primaryImports' | 'localProduction'} list @returns {string[]} */
const goodNames = (s, list) => (s.economicState?.[list] || []).map((/** @type {any} */ g) => String(typeof g === 'string' ? g : g?.name));

/**
 * @typedef {{ clause: string, holds: (s: any) => boolean }} Promise
 * @type {Record<string, { teaser: string, tags: string[], promises: Promise[] }>}
 */
const PROMISES = {
  'sample-cnocby': {
    teaser: 'A mountain village on a through road, where the good timber has been cut faster than it can grow back, and the farms, the common grazing and the mill keep the place.',
    tags: ['Mountain road', 'Exhausted timber', 'Farms and grazing'],
    promises: [
      { clause: 'a mountain village on a through road · tag Mountain road', holds: (s) => s.tier === 'village' && s.config.terrainType === 'mountain' && s.config.tradeRouteAccess === 'road' },
      { clause: 'the good timber has been cut faster than it can grow back · tag Exhausted timber', holds: (s) => conditionOf(s, 'mountain_timber') === 'depleted' },
      { clause: 'the farms, the common grazing and the mill keep the place · tag Farms and grazing', holds: (s) => hasInstitution(s, /^Farmland$/) && hasInstitution(s, /^Common grazing land$/) && hasInstitution(s, /^Mill$/) },
    ],
  },
  'sample-mossgate': {
    teaser: 'A harbour town with docks and a harbour master, where the merchants and the church hold power and all the iron comes from elsewhere.',
    tags: ['Coastal trade', 'Merchants and church', 'Imported iron'],
    promises: [
      { clause: 'a harbour town · tag Coastal trade', holds: (s) => s.tier === 'town' && s.config.terrainType === 'coastal' && s.config.tradeRouteAccess === 'port' },
      { clause: 'with docks and a harbour master', holds: (s) => hasInstitution(s, /^Docks\/port facilities$/) && hasInstitution(s, /^Harbour master's office$/) },
      { clause: 'the merchants and the church hold power (both among the three strongest) · tag Merchants and church', holds: (s) => ['Merchants', 'Religion'].every((name) => strongest(s, 3).includes(name)) && hasInstitution(s, /^Parish churches/) },
      // RE-AIMED 2026-12-24 (the account of goods): a town whose smith smelts for himself buys the ore and no iron, and that is iron from elsewhere too.
      { clause: 'all the iron comes from elsewhere (Iron or Iron ore among the imports, no deposit, no ore or iron among its own goods) · tag Imported iron', holds: (s) => goodNames(s, 'primaryImports').some((name) => /^Iron(?: ore)?$/.test(name)) && conditionOf(s, 'iron_deposits') == null && !goodNames(s, 'localProduction').some((name) => /\b(?:iron|ore)\b/i.test(name)) },
    ],
  },
  'sample-blackcrag': {
    teaser: 'A mountain city at a crossroads, where the merchants are a power and the iron mines are worked out.',
    tags: ['Crossroads', 'Merchant power', 'Exhausted iron'],
    promises: [
      // RE-AIMED 2026-12-23: "built on iron" left the card (the city tells that it was built where roads meet, and lives on
      // its market, its guilds and its tolls), and "are a power" is measured by strength, not by the name being there.
      { clause: 'a mountain city at a crossroads · tag Crossroads (the dial, and the city\'s own words on its origin)', holds: (s) => s.tier === 'city' && s.config.terrainType === 'mountain' && s.config.tradeRouteAccess === 'crossroads' && /crossroads|roads (?:cross|meet)|meeting of roads/i.test(String(s.settlementReason)) },
      { clause: 'where the merchants are a power (among the four strongest) · tag Merchant power', holds: (s) => strongest(s, 4).includes('Merchants') },
      // RE-KEYED BY IDENTITY (COHERENCE-AGREE-3, the chair's ruling of 2026-11-12): the card's promise is its own words
      // and unchanged; only the dossier label it quotes is re-spelled, the shortage label naming its own land.
      { clause: 'the iron mines are worked out (the dossier\'s "Iron ore (local iron mines exhausted)")', holds: (s) => JSON.stringify(s.economicState).includes('Iron ore (local iron mines exhausted)') },
      { clause: 'tag Exhausted iron (iron depleted)', holds: (s) => conditionOf(s, 'iron_deposits') === 'depleted' },
    ],
  },
};

/** @type {Record<string, { visit: any, canonical: any, forks: any[] }>} */
const towns = {};

beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const id of Object.keys(PROMISES)) {
    const sample = card(id);
    towns[id] = { visit: visited(sample), canonical: generateAt(sample, sample.config.seed), forks: forkSeeds(sample).map((seed) => generateAt(sample, seed)) };
  }
}, 120_000);

describe('every Founding World keeps every promise on its card', () => {
  it('the table covers the three cards and quotes each one verbatim', () => {
    expect(SAMPLE_SETTLEMENTS.map((s) => s.id).sort()).toEqual(Object.keys(PROMISES).sort());
    for (const [id, row] of Object.entries(PROMISES)) {
      expect(card(id).teaser, `${id}: the teaser changed; re-measure its promises against the forks`).toBe(row.teaser);
      expect(card(id).tags, `${id}: the tags changed; re-measure them against the forks`).toEqual(row.tags);
      expect(row.promises.length, `${id}: a card with no measured promise`).toBeGreaterThan(0);
    }
  });

  it('every promise holds in the settlement its "Visit" opens', () => {
    const broken = Object.entries(PROMISES).flatMap(([id, row]) => row.promises
      .filter((p) => !p.holds(towns[id].visit))
      .map((p) => `${card(id).name}: ${p.clause}`));
    expect(broken).toEqual([]);
  });

  it('every promise holds at the card\'s canonical seed', () => {
    const broken = Object.entries(PROMISES).flatMap(([id, row]) => row.promises
      .filter((p) => !p.holds(towns[id].canonical))
      .map((p) => `${card(id).config.seed}: ${p.clause}`));
    expect(broken).toEqual([]);
  });

  it(`every promise holds in at least ${FORK_LINE} of ${FORK_SAMPLE} forks at the card's dials`, () => {
    // Anchored: each card's forks were generated, and they are distinct towns.
    for (const id of Object.keys(PROMISES)) {
      expect(towns[id].forks).toHaveLength(FORK_SAMPLE);
      expect(new Set(towns[id].forks.map((s) => s.population)).size, `${id}: the forks are not distinct towns`).toBeGreaterThan(1);
    }
    const under = Object.entries(PROMISES).flatMap(([id, row]) => row.promises
      .map((p) => ({ p, n: towns[id].forks.filter((s) => p.holds(s)).length }))
      .filter(({ n }) => n < FORK_LINE)
      .map(({ p, n }) => `${card(id).name}: ${p.clause} — ${n}/${FORK_SAMPLE}`));
    expect(under).toEqual([]);
  });
});
