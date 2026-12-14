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
 * (c)): a dead wrong rumor may name every person the set may name but the seat's head.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { townRumorsOf, deadWrongDrawOf, rumorFactsOf, OPEN_MATTERS, RUMOR_KINDS } from '../../../src/domain/rumors/townRumors.js';
import { TIE_GROUP } from '../../../src/domain/voices/personGrounds.js';
import { rumorFrameOf, townRumorWordsOf } from '../../../src/domain/rumors/rumorWords.js';
import { RUMOR_LINES } from '../../../src/data/rumors/rumorLines.js';

const TIERS = Object.freeze(['hamlet', 'village', 'town', 'city', 'metropolis']);
const PER_TIER = 4;
/** @type {Array<{ seed: string, s: Record<string, any> }>} */ const born = [];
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
}, 240_000);

describe('the words are blind to the kind', () => {
  it('a rumor of an opened subject draws its frame from one pool and one keyed place, whatever its kind', () => {
    let seen = 0;
    for (const { seed, s } of born) {
      for (const r of townRumorsOf(s).filter((x) => OPEN_MATTERS.includes(x.matter))) {
        const frame = rumorFrameOf(s, r);
        expect(frame && RUMOR_LINES[frame.pool]?.length, `${seed} ${r.id}`).toBeGreaterThanOrEqual(5);
        for (const kind of RUMOR_KINDS) expect(rumorFrameOf(s, { ...r, kind }), `${seed} ${r.id} as ${kind}`).toEqual(frame);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(40);
  });

  it('over born towns every opened subject is told by a rumor of every kind, each in its own pool\'s words', () => {
    /** @type {Record<string, Set<string>>} */ const kinds = Object.fromEntries(OPEN_MATTERS.map((m) => [m, new Set()]));
    for (const { seed, s } of born) {
      const words = new Map(townRumorWordsOf(s).map((w) => [w.id, w]));
      for (const r of townRumorsOf(s).filter((x) => OPEN_MATTERS.includes(x.matter))) {
        kinds[r.matter].add(r.kind);
        const pool = /** @type {{ pool: string }} */ (rumorFrameOf(s, r)).pool;
        const telling = String(words.get(r.id)?.telling);
        const shapes = RUMOR_LINES[pool].map((l) => new RegExp(`^${l.text.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{[^}]*\}/g, '.+')}$`, 'i'));
        expect(shapes.some((re) => re.test(telling)), `${seed} ${r.id} ${r.kind}: ${telling}`).toBe(true);
      }
    }
    for (const m of OPEN_MATTERS) expect([...kinds[m]].sort(), m).toEqual([...RUMOR_KINDS].sort());
  });

  it('A DEAD WRONG RUMOR STAYS WRONG: it never says by chance what the record holds (T-2 point 5 (b))', () => {
    let seen = 0; let said = 0;
    for (const { seed, s } of born) {
      const ties = /** @type {any[]} */ (s.relationships || []);
      const byId = new Map(s.npcs.map((/** @type {any} */ n) => [n.id, n]));
      for (const r of /** @type {any[]} */ (townRumorsOf(s).filter((x) => x.kind === 'false'))) {
        const so = (r.matter === 'secret' && !!byId.get(r.target)?.secret)
          || (r.matter === 'debt' && ties.some((t) => t.type === 'debtor_creditor' && t.from === r.target))
          || (r.matter === 'cold-tie' && ties.some((t) => TIE_GROUP[t.type] === 'rival' && [t.from, t.to].includes(r.target) && [t.from, t.to].includes(r.other)));
        if (so) { said += 1; expect(so, `${seed} ${r.id} ${r.matter}`).toBe(false); }
        if (OPEN_MATTERS.includes(r.matter)) seen += 1;
      }
    }
    expect(said).toBe(0);
    expect(seen).toBeGreaterThan(5);
  });

  it('THE AIM IS WIDENED WHEREVER NO LIMIT FORBIDS IT: a dead wrong rumor may name every person but the seat\'s head (T-2 point 5 (c))', () => {
    let people = 0;
    for (const { seed, s } of born) {
      const facts = rumorFactsOf(s);
      const may = [...facts.people.keys()].filter((id) => !facts.seatHeads.has(id)).sort();
      expect([...deadWrongDrawOf(s)].sort(), seed).toEqual(may);
      people += may.length;
    }
    expect(people).toBeGreaterThan(100);
  });
});
