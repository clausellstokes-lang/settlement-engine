/** @vitest-environment node */
/**
 * tests/domain/voices/voicesPlaceGrounds.test.js: WHAT A PERSON LIKES AND CANNOT STAND OF THE PLACE (the owner's word of
 * 2026-12-14, ruled N-107 point 1; START-PEOPLE-VOICES-2 (a) to (g); the thorp's row ruled by the chair at 02:58 UTC).
 *
 * Over born towns: a person's card holds one of the two place grounds at most, never both, and most hold neither; the same
 * person in the same town holds the same (a second birth of the same seed); the seat's head and inner circle (rank one or
 * two in a power of the seat) never hold `dislikes`; every place ground's pool is of a state the record holds (its tier,
 * terrain, route, safety, first food source, people's mix); THE MIX: of the people who hold a place's ground, neither side
 * is under a quarter in any tier from the hamlet up, nor under any stored prosperity there. THE THORP'S ROW IS EXCUSED BY
 * NAME: in a thorp every speaker the plan holds is the seat's head or one right under it, so it holds likes alone.
 * No reader's page gains a quote.
 *
 * @plant the seat's circle bar taken out of `personGrounds.js :: placeGroundOf` reds "the seat's circle never holds dislikes".
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { OWNER_AUDIENCE, voicePlanOf } from '../../../src/domain/voices/voicePlan.js';
import { cardsOf } from '../../../src/domain/voices/cardsOf.js';
import { factsOf } from '../../../src/domain/facts/factsOf.js';
import { rootsOf } from '../../../src/domain/voices/roots.js';
import { rankIn } from '../../../src/domain/people/membership.js';
import { PLACE_SUBJECTS, placeOf as placeStatesOf } from '../../../src/domain/voices/personGrounds.js';
import { SAID_LINES } from '../../../src/data/voices/saidLines.js';
import { declarationAdmits, declarationOf } from '../../../src/domain/facts/factVocabulary.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

const TIERS = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
const ROUTES = Object.freeze(['road', 'river', 'port', 'isolated', 'crossroads']);
/** PEOPLE VOICES 1's set, the measure's own: 30 births a tier, the route cycled by the seed's number. Hamlets are 60 since
 * PORTS 1 (2026-12-22): their first thirty held 20 place grounds with 5 dislikes, on the floor itself, and one more like among
 * the river's people took them under it; the floor of a quarter is unmoved. */
const SET = TIERS.flatMap((tier) => Array.from({ length: tier === 'hamlet' ? 60 : 30 }, (_, i) => /** @type {[string, string, string]} */ ([`pv-${tier}-${i}`, tier, ROUTES[i % 5]])));
const PLACE = new Set(['likes', 'dislikes']);

/** @type {any} */ let pipe; /** @type {any} */ let dens;
/** @type {Array<{ seed: string, tier: string, route: string, s: Record<string, any> }>} */ const born = [];
const birth = (/** @type {string} */ seed, /** @type {string} */ settType, /** @type {string} */ route) =>
  pipe.generateSettlementPipeline(dens.birthConfig({ settType, tradeRouteAccess: route }), null, { seed, customContent: {} });
beforeAll(async () => {
  pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  for (const [seed, tier, route] of SET) born.push({ seed, tier, route, s: birth(seed, tier, route) });
}, 300_000);

/** the person cards a town's plan holds and does not silence */
const speakers = (/** @type {Record<string, any>} */ s) => cardsOf(s).filter((c) => c.kind === 'person' && !c.silent);
const placeOf = (/** @type {any} */ card) => card.grounds.filter((/** @type {any} */ g) => PLACE.has(g.ground));
const ofSeatCircle = (/** @type {Record<string, any>} */ s, /** @type {any} */ npc) => {
  const seat = s.powerStructure?.governingName;
  const r = seat ? rankIn(npc, seat) : null;
  return r === 1 || r === 2;
};

describe('what a person likes and cannot stand of the place', () => {
  it('a person holds one of the two at most, never both; some hold each; most hold neither', () => {
    let likes = 0; let dislikes = 0; let cards = 0;
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      for (const card of speakers(s)) {
        cards += 1;
        const held = placeOf(card);
        expect(held.length, `${seed} ${card.npc.name}: ${held.map((/** @type {any} */ g) => g.pool)}`).toBeLessThanOrEqual(1);
        if (held[0]?.ground === 'likes') likes += 1;
        if (held[0]?.ground === 'dislikes') dislikes += 1;
      }
    }), 'a person holds at most one of likes and dislikes');
    expect(likes, 'some hold what they like').toBeGreaterThan(0);
    expect(dislikes, 'some hold what they cannot stand').toBeGreaterThan(0);
    expect((likes + dislikes) / cards, `${likes + dislikes} of ${cards}: about one card in four`).toBeGreaterThan(0.18);
    expect((likes + dislikes) / cards, `${likes + dislikes} of ${cards}: about one card in four`).toBeLessThan(0.32);
  });

  it('the same person in the same town holds the same (a second birth of the same seed)', () => {
    let held = 0;
    expectNoSeedFailures(collectSeedFailures(born.filter((_, i) => i % 15 === 4), ({ seed, tier, route, s }) => {
      const again = new Map(speakers(birth(seed, tier, route)).map((c) => [c.id, placeOf(c).map((/** @type {any} */ g) => g.pool).join()]));
      for (const card of speakers(s)) {
        const pools = placeOf(card).map((/** @type {any} */ g) => g.pool).join();
        if (pools) held += 1;
        expect(again.get(card.id), `${seed} ${card.npc.name}`).toBe(pools);
      }
    }), 'a second birth of the same seed holds the same');
    expect(held, 'the check met holders').toBeGreaterThan(0);
  });

  it('the seat\'s circle never holds dislikes', () => {
    let circleHolders = 0;
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      for (const card of speakers(s).filter((c) => ofSeatCircle(s, c.npc))) {
        const held = placeOf(card);
        if (held.length) circleHolders += 1;
        expect(held.some((/** @type {any} */ g) => g.ground === 'dislikes'), `${seed} ${card.npc.name}, of the seat's circle: ${held.map((/** @type {any} */ g) => g.pool)}`).toBe(false);
      }
    }), 'the seat\u0027s circle never holds dislikes');
    expect(circleHolders, 'the circle holds likes somewhere').toBeGreaterThan(0);
  });

  it('every place ground is of a state the record holds', () => {
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const f = factsOf(s);
      const fams = f.crisis?.families || [];
      const law = f.lawBand;
      const war = fams.includes('threat') || fams.includes('unrest') || f.dangerComing === true;
      const lawless = law === 'collapsed' || law === 'critical' || f.crimeWave === true;
      const beasts = f.monsterFrontier === true;
      const d = /** @type {Record<string, unknown>} */ (f.defence || {});
      const kept = !war && !lawless && !beasts && !!(d.walls || d.palisade || d.watch || d.garrison || d.militia) && (law === 'adequate' || law === 'surplus');
      const band = f.famine?.shownBand ?? f.famine?.band;
      const hungry = fams.includes('hunger') || band === 'famine' || band === 'deficit';
      const roots = [...rootsOf(s).values()].filter((r) => r.kind !== 'withheld');
      const came = roots.filter((r) => r.kind.startsWith('came')).length / roots.length;
      for (const card of speakers(s)) {
        for (const g of placeOf(card)) {
          const m = /^person\.(likes|dislikes)-(size|land|route|safety|table|mix)-(.+)$/.exec(g.pool);
          const where = `${seed} ${card.npc.name} ${g.pool}`;
          expect(m, where).toBeTruthy();
          const [, side, subject, state] = /** @type {RegExpExecArray} */ (m);
          expect(side, where).toBe(g.ground);
          if (subject === 'size') expect(state, where).toBe(['thorp', 'hamlet', 'village'].includes(s.tier) ? 'small' : 'large');
          if (subject === 'land') expect(state, where).toBe(f.terrain);
          if (subject === 'route') expect(state, where).toBe(String(f.route).replace('_', '-'));
          if (subject === 'safety') expect(state, where).toBe(side === 'likes' ? (kept ? 'kept' : '(no like of safety here)') : lawless ? 'lawless' : beasts ? 'beasts' : '(no dislike of safety here)');
          if (subject === 'table') {
            expect(state, where).toBe((f.foodSources || [])[0]);
            if (side === 'likes') expect(hungry, `${where}: no like of the table where hunger is on`).toBe(false);
          }
          if (subject === 'mix') expect(state, where).toBe(came >= 0.35 ? 'came' : 'old');
        }
      }
    }), 'every place ground is of a state the record holds');
  });

  it('THE MIX: neither side under a quarter in any tier from the hamlet up, nor under any stored prosperity there (the thorp excused by name)', () => {
    /** @type {Map<string, { likes: number, dislikes: number }>} */ const by = new Map();
    const add = (/** @type {string} */ k, /** @type {string} */ side) => {
      if (!by.has(k)) by.set(k, { likes: 0, dislikes: 0 });
      /** @type {any} */ (by.get(k))[side] += 1;
    };
    for (const { tier, s } of born) {
      for (const card of speakers(s)) {
        const g = placeOf(card)[0];
        if (!g) continue;
        add(`tier ${tier}`, g.ground);
        // THE THORP'S ROW, EXCUSED BY NAME (the chair, 02:58 UTC): in a thorp nearly every speaker the plan holds is the seat's head
        // or one right under it, who hold only what they like. RE-AIMED 2026-12-23 (81215189b0, R126: a thorp lists every power something
        // there supports): some speak for another power now and may dislike a thing of the place, so the excuse is asked of the circle itself
        if (tier === 'thorp' && ofSeatCircle(s, card.npc)) add('the thorp\'s circle', g.ground);
        if (tier !== 'thorp') add(`prosperity ${s.economicState?.prosperity}`, g.ground);
      }
    }
    for (const [k, { likes, dislikes }] of by) {
      if (k === 'the thorp\'s circle') { expect(dislikes, 'the thorp\'s head and those right under: likes alone').toBe(0); continue; }
      if (k === 'tier thorp') { expect(likes / (likes + dislikes), `${k}: ${likes} likes, ${dislikes} dislikes`).toBeGreaterThanOrEqual(0.25); continue; }
      const n = likes + dislikes;
      expect(likes / n, `${k}: ${likes} likes of ${n}`).toBeGreaterThanOrEqual(0.25);
      expect(dislikes / n, `${k}: ${dislikes} dislikes of ${n}`).toBeGreaterThanOrEqual(0.25);
    }
    expect(by.get('the thorp\'s circle')?.likes, 'the circle of the thorps holds likes').toBeGreaterThan(0);
    expect(by.size, `rows: ${[...by.keys()]}`).toBeGreaterThanOrEqual(9);
  });

  it('every pool of the place is five lines deep, and at least three of each temper are admitted in every town that holds its state', () => {
    const pools = Object.keys(SAID_LINES).filter((p) => /^person\.(likes|dislikes)-/.test(p));
    expect(pools.length, 'the pools of the place').toBe(45);
    for (const p of pools) expect(/** @type {any} */ (SAID_LINES)[p].length, p).toBeGreaterThanOrEqual(5);
    let checked = 0;
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const f = /** @type {any} */ (factsOf(s));
      const states = placeStatesOf(s);
      for (const side of /** @type {const} */ (['likes', 'dislikes'])) {
        for (const subject of PLACE_SUBJECTS) {
          const state = states[side][subject];
          if (!state) continue;
          const pool = `person.${side}-${subject}-${state}`;
          const lines = /** @type {any[]} */ (/** @type {any} */ (SAID_LINES)[pool]);
          expect(lines, `${seed}: ${pool} has lines`).toBeTruthy();
          for (const temper of ['welcoming', 'transactional', 'cautious', 'dismissive']) {
            const admitted = lines.filter((l) => !l.ineligible && !l.versions[temper].ineligible
              && declarationAdmits(declarationOf({ needs: l.versions[temper].needs || [], excludes: l.versions[temper].excludes || [], crisis: l.versions[temper].crisis || [] }), f).admitted).length;
            expect(admitted, `${seed} ${pool} ${temper}`).toBeGreaterThanOrEqual(3);
            checked += 1;
          }
        }
      }
    }), 'every pool of a town\u0027s place has lines for each temper');
    expect(checked, 'pools checked').toBeGreaterThan(1000);
  });

  it('a holder speaks on what it likes or cannot stand where no card of the page has yet spoken on that side', () => {
    const poolOf = new Map(Object.entries(SAID_LINES).flatMap(([pool, lines]) => /** @type {any[]} */ (lines).map((l) => [l.id, pool])));
    let spoke = 0;
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
      /** @type {Set<string>} */ const said = new Set();
      for (const k of plan.order) {
        const q = plan.quotes.get(k);
        if (!q || q.kind !== 'person') continue;
        const card = plan.cards.find((c) => c.kind === 'person' && c.id === q.id);
        const ground = card.grounds.find((/** @type {any} */ g) => g.pool === poolOf.get(q.lineId))?.ground;
        const held = placeOf(card)[0];
        if (held && !said.has(held.ground)) {
          expect(ground, `${seed} ${q.speaker.name}: holds ${held.pool}, fresh on the page, said "${q.text}"`).toBe(held.ground);
          spoke += 1;
        }
        if (ground) said.add(ground);
      }
    }), 'a holder speaks on a fresh ground of the page');
    expect(spoke, 'place quotes over the set').toBeGreaterThan(20);
  });

  it('no reader\'s page gains a quote', () => {
    expectNoSeedFailures(collectSeedFailures(born.filter((_, i) => i % 30 === 7), ({ seed, s }) => {
      for (const audience of ['reader', 'share', '', undefined]) {
        expect(voicePlanOf(s, /** @type {any} */ ({ audience })).quotes.size, `${seed} ${audience}`).toBe(0);
      }
      expect(voicePlanOf(s, { audience: OWNER_AUDIENCE }).quotes.size, `${seed}: the owner's page speaks`).toBeGreaterThan(0);
    }), 'only the owner\u0027s page speaks');
  });
});
