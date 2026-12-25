/** @vitest-environment node */
/**
 * tests/domain/rumors/rumorsKindBlind.test.js: THE WORDS ARE MADE BLIND TO THE KIND (RUMORS REDESIGN 1, unit 3; the
 * twentieth chair's T-1 point 3 (a), N-145 point 2).
 *
 * A telling's frame is drawn with no regard to its kind: for a rumor of an opened subject, the pool its line is drawn
 * from and the line's keyed place are the same whatever its kind, and over born towns every opened subject is told by a
 * rumor of every kind. Nothing is written to the record; the maker's page keeps its three kinds and their mix
 * (`townRumors.test.js`). A DEAD WRONG RUMOR STAYS WRONG (T-2 point 5 (b)): it never says by chance what the record
 * holds of the one it names, measured at none over born towns. ITS AIM IS WIDENED WHEREVER NO LIMIT FORBIDS IT (T-2 point 5
 * (c)): a dead wrong rumor may name every person the set may name but the seat's head. THE SECOND STEP (RUMORS REDESIGN 2;
 * T-6 point 3): a trouble of the town and who gains by it, and bad blood between two powers, are each told from one pool at
 * one keyed place by a rumor of every kind, over a field of every culture; a dead wrong one of a trouble speaks of a trouble
 * the town holds and names a power of its roster THE RECORD GIVES AS NEITHER GAINING NOR LOSING BY IT (T-7 point 2: its
 * stake in it the record's "no stake yet", `crisisCast.js :: STAKE_REASONS.untouched`, or none; one that named a loser would
 * be half right by chance); a dead wrong one of bad blood
 * between two powers names two of the roster between which the record holds none; neither names a person.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { townRumorsOf, deadWrongDrawOf, rumorFactsOf, OPEN_MATTERS, RUMOR_KINDS, NO_STAKE_YET, CARD_SAYS_OWES } from '../../../src/domain/rumors/townRumors.js';
import { FAVOUR_OF, TIE_GROUP } from '../../../src/domain/voices/personGrounds.js';
import { CULTURES } from '../../../src/data/worldFactOptions.js';
import { rumorFrameOf, townRumorWordsOf } from '../../../src/domain/rumors/rumorWords.js';
import { RUMOR_LINES } from '../../../src/data/rumors/rumorLines.js';
import { STAKE_REASONS } from '../../../src/domain/crisis/crisisCast.js';
import { secretOwes, NPC_CRIMINAL_SECRETS, NPC_FACTION_LOYALTY } from '../../../src/data/npcData.js';
import { RARE_SECRET_ROWS } from '../../../src/data/rareSecrets.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

const TIERS = Object.freeze(['hamlet', 'village', 'town', 'city', 'metropolis']);
const PER_TIER = 4;
/** @type {Array<{ seed: string, s: Record<string, any> }>} */ const born = [];
/** THE SECOND STEP'S FIELD: every culture, the tiers that hold the most of a town's troubles and powers. */
/** @type {Array<{ seed: string, s: Record<string, any> }>} */ const second = [];
/** The two subjects the second step opens (T-6 point 3 (a)). */
const SECOND = Object.freeze(['trouble', 'cold-power']);
/** Two births of the measure's field whose dead wrong debt named, before the cure, one whose own card says they owe. */
/** @type {Array<{ seed: string, s: Record<string, any> }>} */ const owing = [];
beforeAll(async () => {
  const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  for (const tier of TIERS) {
    for (let i = 0; i < PER_TIER; i += 1) {
      const seed = `kb-${tier}-${i}`;
      born.push({ seed, s: pipe.generateSettlementPipeline(dens.birthConfig({ settType: tier }), null, { seed, customContent: {} }) });
    }
  }
  for (const culture of CULTURES) {
    for (const tier of ['town', 'city', 'metropolis']) {
      for (let i = 0; i < 2; i += 1) {
        const seed = `ss-${culture}-${tier}-${i}`;
        second.push({ seed, s: pipe.generateSettlementPipeline(dens.birthConfig({ settType: tier, culture }), null, { seed, customContent: {} }) });
      }
    }
  }
  for (const [seed, culture] of [['rr-latin-town-4', 'latin'], ['rr-east_asian-town-6', 'east_asian']]) {
    owing.push({ seed, s: pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town', culture }), null, { seed, customContent: {} }) });
  }
}, 240_000);

/** @param {Record<string, any>} s the town's roster, the troubles it holds, who gains by each, and the bad blood between two */
const powersOf = (s) => {
  const roster = (s.powerStructure?.factions || []).map((/** @type {any} */ f) => f?.faction).filter(Boolean);
  const stresses = Array.isArray(s.stress) ? s.stress : s.stress ? [s.stress] : [];
  const held = stresses.map((/** @type {any} */ st) => st?.type).filter(Boolean);
  // SAID BY CHANCE (T-7 point 2): any stake but the record's "no stake yet" (one that gains outright, a loss, a split that
  // gains and loses, a power the trouble raised): a dead wrong rumor names none of them
  const gains = (/** @type {string} */ type, /** @type {string} */ p) => stresses.some((/** @type {any} */ st) => st?.type === type
    && (st?.cast?.stakes || []).some((/** @type {any} */ k) => k.factionId === p && !(k.stake === 'split' && k.reason === STAKE_REASONS.untouched)));
  const cold = (/** @type {string} */ p, /** @type {string} */ q) => (s.powerStructure?.factionRelationships || [])
    .some((/** @type {any} */ x) => Array.isArray(x?.pair) && FAVOUR_OF[x.type] === 'cold' && x.pair.includes(p) && x.pair.includes(q))
    || (s.conflicts || []).some((/** @type {any} */ c) => (c?.parties || []).includes(p) && (c?.parties || []).includes(q)); // or a conflict its pages list
  return { roster, held, gains, cold };
};

describe('the words are blind to the kind', () => {
  it('a rumor of an opened subject draws its frame from one pool and one keyed place, whatever its kind', () => {
    let seen = 0;
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      for (const r of townRumorsOf(s).filter((x) => OPEN_MATTERS.includes(x.matter))) {
        const frame = rumorFrameOf(s, r);
        expect(frame && RUMOR_LINES[frame.pool]?.length, `${seed} ${r.id}`).toBeGreaterThanOrEqual(5);
        for (const kind of RUMOR_KINDS) expect(rumorFrameOf(s, { ...r, kind }), `${seed} ${r.id} as ${kind}`).toEqual(frame);
        seen += 1;
      }
    }), 'a rumor of an opened subject draws its frame from one pool and one keyed place');
    expect(seen).toBeGreaterThan(40);
  });

  it('over born towns every opened subject is told by a rumor of every kind, each in its own pool\'s words', () => {
    /** @type {Record<string, Set<string>>} */ const kinds = Object.fromEntries(OPEN_MATTERS.map((m) => [m, new Set()]));
    // the second step's subjects are read over the second step's own field too (RUMORS REDESIGN 3: the rumors dealt on the
    // stored seed)
    expectNoSeedFailures(collectSeedFailures([...born, ...second], ({ seed, s }) => {
      const words = new Map(townRumorWordsOf(s).map((w) => [w.id, w]));
      for (const r of townRumorsOf(s).filter((x) => OPEN_MATTERS.includes(x.matter))) {
        kinds[r.matter].add(r.kind);
        const pool = /** @type {{ pool: string }} */ (rumorFrameOf(s, r)).pool;
        const telling = String(words.get(r.id)?.telling);
        const shapes = RUMOR_LINES[pool].map((l) => new RegExp(`^${l.text.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{[^}]*\}/g, '.+')}$`, 'i'));
        expect(shapes.some((re) => re.test(telling)), `${seed} ${r.id} ${r.kind}: ${telling}`).toBe(true);
      }
    }), 'every opened subject is told in its own pool\'s words');
    for (const m of OPEN_MATTERS) expect([...kinds[m]].sort(), m).toEqual([...RUMOR_KINDS].sort());
  });

  it('A DEAD WRONG RUMOR STAYS WRONG: it never says by chance what the record holds (T-2 point 5 (b))', () => {
    let seen = 0; let said = 0;
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const ties = /** @type {any[]} */ (s.relationships || []);
      const byId = new Map(s.npcs.map((/** @type {any} */ n) => [n.id, n]));
      for (const r of /** @type {any[]} */ (townRumorsOf(s).filter((x) => x.kind === 'false'))) {
        const so = (r.matter === 'secret' && !!byId.get(r.target)?.secret)
          || (r.matter === 'debt' && ties.some((t) => t.type === 'debtor_creditor' && t.from === r.target))
          || (r.matter === 'cold-tie' && ties.some((t) => TIE_GROUP[t.type] === 'rival' && [t.from, t.to].includes(r.target) && [t.from, t.to].includes(r.other)));
        if (so) { said += 1; expect(so, `${seed} ${r.id} ${r.matter}`).toBe(false); }
        if (OPEN_MATTERS.includes(r.matter)) seen += 1;
      }
    }), 'a dead wrong rumor never says by chance what the record holds');
    expect(said).toBe(0);
    expect(seen).toBeGreaterThan(5);
  });

  it('THE AIM IS WIDENED WHEREVER NO LIMIT FORBIDS IT: a dead wrong rumor may name every person but the seat\'s head (T-2 point 5 (c))', () => {
    let people = 0;
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const facts = rumorFactsOf(s);
      const may = [...facts.people.keys()].filter((id) => !facts.seatHeads.has(id)).sort();
      expect([...deadWrongDrawOf(s)].sort(), seed).toEqual(may);
      people += may.length;
    }), 'a dead wrong rumor may name every person but the seat\'s head');
    expect(people).toBeGreaterThan(100);
  });
  it('THE SECOND STEP: a trouble and who gains by it, and bad blood between two powers, are each told from one pool at one keyed place by a rumor of every kind (T-6 point 3 (a))', () => {
    /** @type {Record<string, Set<string>>} */ const kinds = Object.fromEntries(SECOND.map((m) => [m, new Set()]));
    expectNoSeedFailures(collectSeedFailures(second, ({ seed, s }) => {
      const words = new Map(townRumorWordsOf(s).map((w) => [w.id, w]));
      for (const r of townRumorsOf(s).filter((x) => SECOND.includes(x.matter))) {
        kinds[r.matter].add(r.kind);
        const frame = rumorFrameOf(s, r);
        expect(frame?.pool, `${seed} ${r.id} ${r.kind}`).toBe(`tell.${r.matter}`);
        for (const kind of RUMOR_KINDS) expect(rumorFrameOf(s, { ...r, kind }), `${seed} ${r.id} as ${kind}`).toEqual(frame);
        const telling = String(words.get(r.id)?.telling);
        const shapes = RUMOR_LINES[`tell.${r.matter}`].map((l) => new RegExp(`^${l.text.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{[^}]*\}/g, '.+')}$`, 'i'));
        expect(shapes.some((re) => re.test(telling)), `${seed} ${r.id} ${r.kind}: ${telling}`).toBe(true);
      }
    }), 'the second step\'s subjects are told from one pool at one keyed place');
    for (const m of SECOND) expect([...kinds[m]].sort(), m).toEqual([...RUMOR_KINDS].sort());
  });

  it('A DEAD WRONG RUMOR OF EITHER SUBJECT STAYS WRONG: a trouble the town holds and a power the record gives as neither gaining nor losing by it; two powers with no bad blood between them; no person named (T-6 point 3 (a); T-7 point 2)', () => {
    // the rumors' own reading of "no stake yet" is the crisis module's, letter for letter
    expect(NO_STAKE_YET).toBe(STAKE_REASONS.untouched);
    /** @type {Record<string, number>} */ const seen = { trouble: 0, 'cold-power': 0 };
    let said = 0;
    expectNoSeedFailures(collectSeedFailures(second, ({ seed, s }) => {
      const { roster, held, gains, cold } = powersOf(s);
      for (const r of /** @type {any[]} */ (townRumorsOf(s).filter((x) => x.kind === 'false' && SECOND.includes(x.matter)))) {
        const where = `${seed} ${r.id} ${r.matter}`;
        expect([r.person, r.other, r.target, r.wrong].filter(Boolean), where).toEqual([]);
        if (r.matter === 'trouble') {
          expect(held, where).toContain(r.trouble);
          expect(roster, where).toContain(r.power);
          if (gains(r.trouble, r.power)) said += 1;
        } else {
          expect(roster, where).toContain(r.power);
          expect(roster, where).toContain(r.otherPower);
          expect(r.otherPower, where).not.toBe(r.power);
          if (cold(r.power, r.otherPower)) said += 1;
        }
        seen[r.matter] += 1;
      }
    }), 'a dead wrong rumor of either subject stays wrong');
    expect(said).toBe(0);
    for (const m of SECOND) expect(seen[m], m).toBeGreaterThan(1);
  });

  it('THE MAKER\'S LINE UNDER A DEAD WRONG DEBT SAYS NOTHING THE TARGET\'S OWN CARD CONTRADICTS: no dead wrong debt names one whose own card says they owe (T-2 point 5 (b))', () => {
    // the rumors' reading of a card's own word, pinned to the pools the card's lines are drawn from
    const pools = JSON.stringify([NPC_CRIMINAL_SECRETS, NPC_FACTION_LOYALTY, Object.values(RARE_SECRET_ROWS).flat().map((/** @type {any} */ r) => r.what)]);
    for (const line of [...CARD_SAYS_OWES.secrets, ...CARD_SAYS_OWES.hooks]) expect(pools, line).toContain(JSON.stringify(line).slice(1, -1));
    const shape = (/** @type {string} */ line) => new RegExp(`^${line.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{[^}]*\}/g, '.+')}$`);
    /** THE CARD SAYS ITS HOLDER OWES: its secret by the record's own reader (`npcData.js :: secretOwes`) or a line of the pools */
    const owes = (/** @type {Record<string, any>} */ s, /** @type {any} */ n) => !!n && (s.npcs.some((/** @type {any} */ y) => y !== n && secretOwes(n, y))
      || CARD_SAYS_OWES.secrets.some((l) => shape(l).test(String(n.secret?.what || '')))
      || (n.plotHooks || []).some((/** @type {unknown} */ h) => CARD_SAYS_OWES.hooks.includes(String(h))));
    let seen = 0; let said = 0; let cards = 0;
    expectNoSeedFailures(collectSeedFailures([...born, ...second, ...owing], ({ seed, s }) => {
      const byId = new Map(s.npcs.map((/** @type {any} */ n) => [n.id, n]));
      for (const r of /** @type {any[]} */ (townRumorsOf(s).filter((x) => x.kind === 'false' && x.matter === 'debt'))) {
        if (owes(s, byId.get(r.target))) { said += 1; expect(false, `${seed} ${r.id}`).toBe(true); }
        seen += 1;
      }
    }), 'no dead wrong debt names one whose own card says they owe');
    for (const { s } of owing) cards += s.npcs.filter((/** @type {any} */ n) => owes(s, n)).length;
    expect(said).toBe(0);
    expect(seen).toBeGreaterThan(5);
    expect(cards).toBeGreaterThan(1);
  });
});
