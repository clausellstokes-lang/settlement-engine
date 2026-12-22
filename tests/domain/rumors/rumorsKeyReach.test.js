/** @vitest-environment node */
/**
 * tests/domain/rumors/rumorsKeyReach.test.js: THE KEY'S REACH ON THE RUMORS (RUMORS REDESIGN 3, unit 4; RUMORS REDESIGN 4,
 * unit 4: the draws on the one door; the twentieth chair's T-13 point 2, T-15 point 2 and T-18 point 2): NOTHING A READER'S
 * PAGE WITHHOLDS FOLLOWS FROM WHAT A READER IS SERVED.
 *
 * (a) A LIFTED RUMOR'S KIND FOLLOWS FROM NOTHING A READER IS SERVED. Every draw of a town's rumors stands on the record's
 *     stored seed through the one door (`display/seedDraw.js`): the players' record at rest carries no seed, and two
 *     records alike but for their seeds are served the very same players' record and are dealt their rumors apart. No new
 *     stored thing is made.
 * (b) FROM ALL THE OUTCOMES A READER SEES ON ONE RECORD, NO OUTCOME THE PAGE WITHHOLDS CAN BE TOLD BY A SEARCH SMALLER THAN
 *     THE SEED'S OWN: where the record holds a seed, every draw of the rumors (the deal, the words, where a rumor is heard,
 *     the whisper's, the mark in a rumor's id) is the door's, made whole from its own label and the seed, so no draw's
 *     outcome is a step on the way to another's; and no other hash in the rumors takes the seed.
 * (c) A TOWN THAT HOLDS NO SEED LIFTS NO RUMOR; the maker's own page deals it its rumors on the town's key, its ids as
 *     before, and the predicate's call does not change.
 * (d) A MARK OF LIFTING THAT NAMES NO RUMOR THE RECORD NOW DEALS LIFTS NOTHING.
 * (e) IN THE RUMORS' FILES THE STORED SEED IS READ BY THE DOOR ALONE: no source file of the rumors reads it, the facts carry
 *     no copy of it, and whether a record holds one is asked of the door.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

/** The strings hashed while a case collects them: by the rumors' own hash, and by the door's. */
const { HASHED } = vi.hoisted(() => ({ HASHED: /** @type {{ on: boolean, fnv: string[], door: string[] }} */ ({ on: false, fnv: [], door: [] }) }));
vi.mock('../../../src/kernel/proseHash.js', async (importOriginal) => {
  const m = /** @type {any} */ (await importOriginal());
  return { ...m, fnv1a32: (/** @type {string} */ x) => { if (HASHED.on) HASHED.fnv.push(String(x)); return m.fnv1a32(x); } };
});
vi.mock('../../../src/domain/content/contentFingerprint.js', async (importOriginal) => {
  const m = /** @type {any} */ (await importOriginal());
  return { ...m, sha256Hex: (/** @type {string} */ x) => { if (HASHED.on) HASHED.door.push(String(x)); return m.sha256Hex(x); } };
});

const { townRumorsOf, rumorFactsOf } = await import('../../../src/domain/rumors/townRumors.js');
const { townRumorWordsOf, rumorLiftable } = await import('../../../src/domain/rumors/rumorWords.js');
const { whisperGroundOf } = await import('../../../src/domain/rumors/whisper.js');
const { playersRecordAtRest } = await import('../../../src/domain/display/playersRecordAtRest.js');
const { CULTURES } = await import('../../../src/data/worldFactOptions.js');
const { readFileSync, readdirSync } = await import('node:fs');
const { collectSeedFailures, expectNoSeedFailures } = await import('../../helpers/seedFailures.js');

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
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      expect(s._seed, seed).toBe(seed);
      const twin = copyOf(s, { _seed: `${seed}-twin` });
      const served = JSON.stringify(playersRecordAtRest(copyOf(s)));
      expectAbsentWithAnchor(served, seed, '"npcs"', `${seed}: the players' record carries the seed`);
      expect(JSON.stringify(playersRecordAtRest(twin)), seed).toBe(served);
      expect(townRumorsOf(twin).length, seed).toBe(townRumorsOf(s).length);
      if (dealOf(twin) !== dealOf(s)) apart += 1;
    }), '(a) records alike but for their seeds are served one players\' record and dealt apart');
    expect(apart).toBe(born.length);
  });

  it('(b) FROM ALL THE OUTCOMES A READER SEES ON ONE RECORD, NO WITHHELD OUTCOME CAN BE TOLD BY A SEARCH SMALLER THAN THE SEED\'S OWN', () => {
    let draws = 0;
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const town = copyOf(s);
      HASHED.on = true; HASHED.fnv.length = 0; HASHED.door.length = 0;
      try {
        townRumorWordsOf(town);
        for (const n of town.npcs) whisperGroundOf(town, n);
        for (const r of townRumorsOf(town)) rumorLiftable(town, r.id);
      } finally { HASHED.on = false; }
      // no draw of the rumors stands on the rumors' own hash, and no string that hash is handed holds the seed
      expectNoSeedFailures(collectSeedFailures(HASHED.fnv, (x) => expect(!x.includes('rumors.') && !x.includes(seed), `${seed}: ${x}`).toBe(true)),
        `${seed}: no string the rumors' own hash is handed is a draw of the rumors or holds the seed`);
      const mine = HASHED.door.filter((x) => x.startsWith('rumors.'));
      for (const x of mine) {
        // the door's: made whole from the draw's own label and the seed; the seed closes it, once, and nothing of it comes first
        expect(x.endsWith(`::${seed}`) && x.indexOf(seed) === x.length - seed.length, `${seed}: ${x}`).toBe(true);
      }
      draws += mine.length;
    }), '(b) every draw of the rumors is the door\'s, made whole from its own label and the seed');
    expect(draws).toBeGreaterThan(1000);
  });

  it('(c) A TOWN THAT HOLDS NO SEED LIFTS NO RUMOR, and the maker\'s own page deals it rumors on the town\'s key', () => {
    let dealt = 0; let liftedWithSeed = 0;
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const { _seed: _drop, ...rest } = copyOf(s);
      const seedless = /** @type {Record<string, any>} */ (rest);
      expect(seedless._seed, seed).toBeUndefined();
      const rumors = townRumorsOf(seedless);
      expect(rumors.length, seed).toBe(townRumorsOf(s).length);
      // its ids as before: a rumor's place in the set, with no mark of the door
      expect(rumors.map((r) => r.id), seed).toEqual(rumors.map((_, i) => `rumor.${i + 1}`));
      expectNoSeedFailures(collectSeedFailures(rumors, (r) => expect(rumorLiftable(seedless, r.id), `${seed} ${r.id}`).toBe(false)),
        `${seed}: a town that holds no seed lifts none of its rumors`);
      dealt += rumors.length;
      liftedWithSeed += townRumorsOf(s).filter((r) => rumorLiftable(s, r.id)).length;
    }), '(c) a town that holds no seed lifts no rumor and is dealt on the town\'s key');
    expect(dealt).toBeGreaterThan(50);
    expect(liftedWithSeed).toBeGreaterThan(10);
  });

  it('(d) A MARK OF LIFTING THAT NAMES NO RUMOR THE RECORD NOW DEALS LIFTS NOTHING', () => {
    let marks = 0;
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      // the marks a maker set on this town when it was dealt otherwise
      const before = copyOf(s, { _seed: `${seed}-before` });
      const now = new Set(townRumorsOf(s).map(({ id: _id, ...r }) => JSON.stringify(r)));
      for (const r of townRumorsOf(before)) {
        const { id, ...what } = r;
        if (now.has(JSON.stringify(what))) continue;
        expect(rumorLiftable(s, id), `${seed}: a mark of ${id}`).toBe(false);
        marks += 1;
      }
    }), '(d) a mark of lifting that names no rumor the record now deals lifts nothing');
    expect(marks).toBeGreaterThan(50);
  });

  it('(e) IN THE RUMORS\' FILES THE STORED SEED IS READ BY THE DOOR ALONE: no source file of the rumors reads it, the facts carry no copy of it', () => {
    const files = ['src/domain/rumors', 'src/data/rumors'].flatMap((d) => readdirSync(d).filter((f) => f.endsWith('.js')).map((f) => `${d}/${f}`));
    expect(files).toContain('src/domain/rumors/townRumors.js');
    expectNoSeedFailures(collectSeedFailures(files, (f) => expect(/_seed\b/.test(readFileSync(f, 'utf8')), f).toBe(false)),
      'no source file of the rumors reads the stored seed');
    expect(readFileSync('src/domain/rumors/townRumors.js', 'utf8')).toContain("import { seedDrawOf } from '../display/seedDraw.js';");
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const { s: _record, ...facts } = rumorFactsOf(copyOf(s));
      const held = JSON.stringify(facts, (_k, v) => (v instanceof Map ? [...v.keys()] : v instanceof Set ? [...v] : v));
      expect(held.includes(seed), `${seed}: the facts carry the seed`).toBe(false);
    }), '(e) the facts carry no copy of the seed');
  });
});
