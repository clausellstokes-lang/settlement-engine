/** @vitest-environment node */
/**
 * tests/domain/rumors/rumorsKeyReach.test.js: THE KEY'S REACH ON THE RUMORS (RUMORS REDESIGN 3, unit 4; the twentieth
 * chair's T-13 point 2 and T-15 point 2): NOTHING A READER'S PAGE WITHHOLDS FOLLOWS FROM WHAT A READER IS SERVED.
 *
 * (a) A LIFTED RUMOR'S KIND FOLLOWS FROM NOTHING A READER IS SERVED. Every draw of a town's rumors stands on the record's
 *     stored seed: the players' record at rest carries no seed, and two records alike but for their seeds are served the
 *     very same players' record and are dealt their rumors apart. No new stored thing is made.
 * (b) FROM ALL THE OUTCOMES A READER SEES ON ONE RECORD, NO OUTCOME THE PAGE WITHHOLDS CAN BE TOLD BY A SEARCH SMALLER THAN
 *     THE SEED'S OWN: every draw of the rumors is made whole from its own label and the seed, so no draw's outcome is a step
 *     on the way to another's.
 * (c) A TOWN THAT HOLDS NO SEED LIFTS NO RUMOR; the maker's own page deals it rumors as before, and the predicate's call does
 *     not change.
 * (d) A MARK OF LIFTING THAT NAMES NO RUMOR THE RECORD NOW DEALS LIFTS NOTHING.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';

/** The strings the rumors' draws are made from, while a case collects them. */
const { HASHED } = vi.hoisted(() => ({ HASHED: /** @type {{ on: boolean, seen: string[] }} */ ({ on: false, seen: [] }) }));
vi.mock('../../../src/kernel/proseHash.js', async (importOriginal) => {
  const m = /** @type {any} */ (await importOriginal());
  return { ...m, fnv1a32: (/** @type {string} */ x) => { if (HASHED.on) HASHED.seen.push(String(x)); return m.fnv1a32(x); } };
});

const { townRumorsOf } = await import('../../../src/domain/rumors/townRumors.js');
const { townRumorWordsOf, rumorLiftable } = await import('../../../src/domain/rumors/rumorWords.js');
const { whisperGroundOf } = await import('../../../src/domain/rumors/whisper.js');
const { playersRecordAtRest } = await import('../../../src/domain/display/playersRecordAtRest.js');
const { CULTURES } = await import('../../../src/data/worldFactOptions.js');

/** @type {Array<{ seed: string, s: Record<string, any> }>} */ const born = [];
beforeAll(async () => {
  const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  for (const culture of CULTURES) {
    for (const tier of ['town', 'city']) {
      const seed = `kr-${culture}-${tier}`;
      born.push({ seed, s: pipe.generateSettlementPipeline(dens.birthConfig({ settType: tier, culture }), null, { seed, customContent: {} }) });
    }
  }
}, 240_000);

/** @param {Record<string, any>} s @param {Record<string, any>} [over] @returns {Record<string, any>} a fresh copy of the record */
const copyOf = (s, over = {}) => ({ ...JSON.parse(JSON.stringify(s)), ...over });
/** @param {Record<string, any>} s @returns {string} what a rumor is, apart from its id */
const dealOf = (s) => JSON.stringify(townRumorsOf(s).map(({ id: _id, ...r }) => r));

describe('the key\'s reach on the rumors', () => {
  it('(a) A LIFTED RUMOR\'S KIND FOLLOWS FROM NOTHING A READER IS SERVED: records alike but for their seeds are served one players\' record and dealt apart', () => {
    let apart = 0;
    for (const { seed, s } of born) {
      expect(s._seed, seed).toBe(seed);
      const twin = copyOf(s, { _seed: `${seed}-twin` });
      const served = JSON.stringify(playersRecordAtRest(copyOf(s)));
      expect(served, `${seed}: the players' record carries the seed`).not.toContain(seed);
      expect(JSON.stringify(playersRecordAtRest(twin)), seed).toBe(served);
      expect(townRumorsOf(twin).length, seed).toBe(townRumorsOf(s).length);
      if (dealOf(twin) !== dealOf(s)) apart += 1;
    }
    expect(apart).toBe(born.length);
  });

  it('(b) FROM ALL THE OUTCOMES A READER SEES ON ONE RECORD, NO WITHHELD OUTCOME CAN BE TOLD BY A SEARCH SMALLER THAN THE SEED\'S OWN', () => {
    let draws = 0;
    for (const { seed, s } of born) {
      const town = copyOf(s);
      HASHED.on = true; HASHED.seen.length = 0;
      try {
        townRumorWordsOf(town);
        for (const n of town.npcs) whisperGroundOf(town, n);
        for (const r of townRumorsOf(town)) rumorLiftable(town, r.id);
      } finally { HASHED.on = false; }
      const mine = HASHED.seen.filter((x) => x.includes('rumors.'));
      for (const x of mine) {
        // made whole from the draw's own label and the seed: the seed closes it, once, and nothing of it comes first
        expect(x.startsWith('rumors.') && x.endsWith(`::${seed}`) && x.indexOf(seed) === x.length - seed.length, `${seed}: ${x}`).toBe(true);
      }
      draws += mine.length;
    }
    expect(draws).toBeGreaterThan(1000);
  });

  it('(c) A TOWN THAT HOLDS NO SEED LIFTS NO RUMOR, and the maker\'s own page deals it rumors as before', () => {
    let dealt = 0; let liftedWithSeed = 0;
    for (const { seed, s } of born) {
      const { _seed: _drop, ...rest } = copyOf(s);
      const seedless = /** @type {Record<string, any>} */ (rest);
      expect(seedless._seed, seed).toBeUndefined();
      const rumors = townRumorsOf(seedless);
      expect(rumors.length, seed).toBe(townRumorsOf(s).length);
      for (const r of rumors) expect(rumorLiftable(seedless, r.id), `${seed} ${r.id}`).toBe(false);
      dealt += rumors.length;
      liftedWithSeed += townRumorsOf(s).filter((r) => rumorLiftable(s, r.id)).length;
    }
    expect(dealt).toBeGreaterThan(50);
    expect(liftedWithSeed).toBeGreaterThan(10);
  });

  it('(d) A MARK OF LIFTING THAT NAMES NO RUMOR THE RECORD NOW DEALS LIFTS NOTHING', () => {
    let marks = 0;
    for (const { seed, s } of born) {
      // the marks a maker set on this town when it was dealt otherwise
      const before = copyOf(s, { _seed: `${seed}-before` });
      const now = new Set(townRumorsOf(s).map(({ id: _id, ...r }) => JSON.stringify(r)));
      for (const r of townRumorsOf(before)) {
        const { id, ...what } = r;
        if (now.has(JSON.stringify(what))) continue;
        expect(rumorLiftable(s, id), `${seed}: a mark of ${id}`).toBe(false);
        marks += 1;
      }
    }
    expect(marks).toBeGreaterThan(50);
  });
});
