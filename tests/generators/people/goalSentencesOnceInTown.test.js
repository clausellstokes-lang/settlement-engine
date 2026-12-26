/**
 * goalSentencesOnceInTown.test.js — THE GATE'S COUNT (GOALS-3, builder 7, 2026-11-20; the chair's gate of 12:32 UTC and
 * rulings of 13:17 UTC): no goal SENTENCE printed twice in one town, short and long pooled.
 *
 * (p) The measure's towns (`docs/chair/2026-11-20/content/goals/measures/goals-final.mjs`): seeds `hxd-<size>-<i>`, i < 50,
 * every size of `tests/components/pageCensusWalk.shared.mjs :: SIZES`, born through the pipeline at the default settings
 * after `loadGenerationLawPayloads()`. Every sentence a town prints twice is held by a card whose goal receipt says
 * `'exhausted'` (generators/people/goals.js: its cell and its reserve all printed), and the count by size (k − 1 per sentence
 * held k times) is at or below the base's 3 (835fabd2d: city 1, metropolis 2, every other size 0). A failure names each town,
 * sentence and card. The receipts are read off the deal and its post-pass as the pipeline calls them (the module wrapped
 * here, every export the same function).
 * (t) The chair's test (13:32 UTC): every PERSONALITY cell's draw modulus (its drawn line count, what `fork.pick` sees) is
 * d3937c3f8's, 4, at both vantages, with the reserve beside it; no pick ever holds a reserve line; and on the 300 towns no
 * pass-one wording (`receipt[v].drawn`) is a PERSONALITY reserve line.
 * (u) A GOAL WITH NO MARK IS THE LINE ITS CARD DREW, asked of the birth itself on all 300 towns, under both laws: the wording of the goal as
 * printed (read off the cells: `tests/helpers/goalWording.mjs`) is the pass-one wording of its receipt (`receipt[v].drawn`), EXCEPT where the
 * receipt marks a repeat the deal's pass two placed (`receipt.repeat[v]`) or a line the post-pass refused (`receipt[v].refusedBy`, whose walk
 * reads the town), and where the goal itself says that a crisis gave it (2026-12-24: `goal.intent[v]`, `crisisWants.js`); any other mover is named. And the question bites: a planted repeat and a planted refusal, their marks taken off, are named.
 * RE-AIMED 2026-12-23 (the chair's ruling): (u) read this off a stored reference, the goal hashes of d3937c3f8, and set towns aside whose rosters
 * were no longer that tree's. Three merges moved births under every law (d0a27cabb5 births, 9af6cb786e ties, 3d8c3ae687 names), so it read 126
 * towns of 300; the reference and its set-asides are retired and nothing is set aside.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { SIZES } from '../../components/pageCensusWalk.shared.mjs';
import { GOAL_FAMILY_LINES, GOAL_RESERVE_LINES, PERSONALITY_CLUSTERS, PERSONALITY_CLUSTER_OF } from '../../../src/data/people/goalFamilies.js';
import { dealGoals } from '../../../src/generators/people/goals.js';
import { createPRNG } from '../../../src/kernel/prng.js';
import { wordingOf } from '../../helpers/goalWording.mjs';
import { wantOnPrices } from '../../../src/domain/display/wantOnPrices.js';

/** Every receipt list the deal and the post-pass returned, in call order (reset per town). */
const log = vi.hoisted(() => /** @type {{ lists: any[][] }} */ ({ lists: [] }));
vi.mock('../../../src/generators/people/goals.js', async (importOriginal) => {
  const real = /** @type {any} */ (await importOriginal());
  const kept = (/** @type {any} */ out) => { log.lists.push(real.goalReceiptsOf(out)); return out; };
  const post = (/** @type {any[]} */ ...a) => kept(real.refuseWantsBesideSecrets(...a));
  return { ...real, dealGoals: (/** @type {any[]} */ ...a) => kept(real.dealGoals(...a)), refuseWantsBesideSecrets: post, refuseAfterRareSecrets: post };
});

/** RE-AIMED 2026-12-25 (R1 TIES): the wants that a birth's last pass says over beside the finished record (`wantsThatFit.js`), as `<id>.<short|long>` (reset per town). */
const fitted = vi.hoisted(() => /** @type {{ ids: Set<string> }} */ ({ ids: new Set() }));
vi.mock('../../../src/domain/people/wantsThatFit.js', async (importOriginal) => {
  const real = /** @type {any} */ (await importOriginal());
  return { ...real, wantsThatFit: (/** @type {any} */ s, /** @type {any[]} */ cards, /** @type {any} */ facts) => {
    const out = real.wantsThatFit(s, cards, facts);
    out.forEach((/** @type {any} */ c, /** @type {number} */ i) => { for (const v of ['short', 'long']) if (c.goal?.[v] !== cards[i].goal?.[v]) fitted.ids.add(`${c.id}.${v}`); });
    return out;
  } };
});

/** RE-AIMED 2026-12-26 (round 2, after, class 2): a want that a birth's finished record refuses is dealt again once more (`wantsStand.js :: settleWantsToRecord`), and is
 * marked likewise; the other want of the same person keeps the receipt of the deal it came from. (p) holds them all, and holds as it did. */
vi.mock('../../../src/generators/people/wantsStand.js', async (importOriginal) => {
  const real = /** @type {any} */ (await importOriginal());
  return { ...real, settleWantsToRecord: (/** @type {any} */ town) => {
    const [was, dealt] = [new Map((town?.npcs || []).map((/** @type {any} */ c) => [String(c.id), c.goal])), log.lists.length];
    real.settleWantsToRecord(town);
    log.lists.length = dealt;
    for (const c of town?.npcs || []) for (const v of ['short', 'long']) if (c.goal?.[v] !== was.get(String(c.id))?.[v]) fitted.ids.add(`${c.id}.${v}`);
  } };
});

/** The base's count by size (835fabd2d, `goals-final.base-835fabd2d.out.txt`): the gate's ceiling. */
const CEILING = Object.freeze({ city: 1, metropolis: 2 });
const TOWNS = 50;
/** @typedef {{ seed: string, id: string, v: 'short' | 'long', wording: string, drawn: string | null, mark: string }} Held one goal as printed, beside its receipt */
/** (u) per size and law, filled by the size arms: every goal its hundred births print. @type {Map<string, Held[]>} */
const U_HELD = new Map();
/**
 * The mark of a goal that is not the line its card drew; '' where there is none: the receipt's, or the crisis's (the owner's yes of
 * 2026-12-23: the people a crisis hits hardest want something because of it, `crisisWants.js`, whose want says `<crisis>:<part>`).
 * @param {any} r @param {'short' | 'long'} v @param {any} [goal] @returns {string}
 */
const markOf = (r, v, goal) => (/^\w+:\w+$/.test(goal?.intent?.[v]?.kind ?? '') && goal.intent[v].family === 'CRISIS' ? `crisis: ${goal.intent[v].kind}`
  : r?.repeat?.[v] ? `repeat: ${r.repeat[v]}` : r?.[v]?.refusedBy ? `refused: ${r[v].refusedBy}` : '');
/** (u)'s rule: the goals with no mark that are not the line their card drew. @param {ReadonlyArray<Held>} held @returns {string[]} */
const unmarkedMovers = (held) => held.filter((h) => !h.mark && h.wording !== h.drawn)
  .map((h) => `${h.seed} ${h.id}.${h.v}: drew "${h.drawn}", prints "${h.wording}", and its receipt marks neither a repeat nor a refusal`);
const RESTS_ON_GOOD_TIMES = ['short', 'long'].flatMap((v) => /** @type {any} */ (GOAL_FAMILY_LINES).SUPPLY.expansion[v].map((/** @type {any} */ l) => (typeof l === 'string' ? l : l.line)));
/** RE-AIMED 2026-12-25: a want to buy "while the price is still fair" -> said over where the settlement's own prices have the good dear (2162e3583d): it is read as
 * the line the card drew, only where the record's prices make that very sentence of it. @param {string} goal @param {any} town @param {string | null} [drawn] @param {unknown} [own] the holder's house @returns {string} */
const beforeItsPrice = (goal, town, drawn = null, own = undefined) => {
  // R1 TIES: every want that rests on good times is said over where trade is slow at its house, so the one the card drew is looked for among them
  const slow = /^Keep (.+) going until trade picks up, and put something by\.$/.exec(goal);
  const rested = slow ? RESTS_ON_GOOD_TIMES.find((line) => line.replace('{house}', '\u00a7') === drawn && wantOnPrices(line.replace('{house}', slow[1]), town, own) === goal) : null;
  if (slow && rested) return rested.replace('{house}', slow[1]);
  const fair = goal.replace(/, before it costs even more\.$/, ', while the price is still fair.')
    // the two more that slips-economy says over (2026-12-25): a good that is not to be had, and good times where trade is slow
    .replace(/^Find someone who will bring (.+) here, and buy it in bulk\.$/, 'Buy $1 at the market in bulk this season, while the price is still fair.')
    .replace(/^Keep (.+) going until trade picks up, and put something by\.$/, 'Make the most of the good times at $1, and put something by.');
  return fair !== goal && wantOnPrices(fair, town) === goal ? fair : goal;
};
/** A line's text (a bare string, or a declared `{ line }`). @param {any} l @returns {string} */
const textOf = (l) => (typeof l === 'string' ? l : l.line);
/** Every PERSONALITY reserve line. */
const PERSONALITY_RESERVE = new Set(Object.values(/** @type {any} */ (GOAL_RESERVE_LINES).PERSONALITY || {}).flatMap((vs) => Object.values(/** @type {any} */ (vs)).flat().map(textOf)));

/**
 * One size's fifty towns and what (p), (t) and (u) read on them. `law1`: born with both the seat and the fortune law forced to 1 in this arm's own
 * config; otherwise the product's lit birth.
 * @param {string} size @param {boolean} law1
 */
function measure(size, law1) {
  let count = 0; let holdings = 0;
  /** @type {Held[]} */ const held = []; /** @type {string[]} */ const drawnReserve = [];
  /** @type {string[]} */ const unexhausted = []; /** @type {string[]} */ const named = [];
  for (let i = 0; i < TOWNS; i += 1) {
    const seed = `hxd-${size}-${i}`;
    log.lists = [];
    fitted.ids = new Set();
    const cfg = { ...DEFAULT_CONFIG, settType: size };
    const town = generateSettlementPipeline(law1 ? { ...birthConfig(cfg), _seatLawVersion: 1, _fortuneLawVersion: 1 } : birthConfig(cfg), null, { seed, customContent: {} });
    /** @type {Map<string, any>} */ const receipts = new Map();
    for (const list of log.lists) for (const r of list) receipts.set(String(r.id), r); // the post-pass's receipts replace the deal's
    // (u) each goal as printed beside what its card drew; the want's `{self}` is read as the deal holds it ("themselves")
    for (const c of town.npcs || []) for (const v of /** @type {const} */ (['short', 'long'])) {
      const r = receipts.get(String(c.id));
      if (c.goal?.[v]) held.push({ seed, id: String(c.id), v, wording: wordingOf(beforeItsPrice(String(c.goal[v]), town, r?.[v]?.drawn ?? null, c.institution?.key).replace(/\b(?:him|her)self\b/g, 'themselves')), drawn: r?.[v]?.drawn ?? null, mark: markOf(r, v, c.goal) || (fitted.ids.has(`${c.id}.${v}`) ? 'fitted: the finished record' : '') });
    }
    // (t) no pass-one wording is a PERSONALITY reserve line
    for (const r of receipts.values()) for (const v of ['short', 'long']) if (PERSONALITY_RESERVE.has(r?.[v]?.drawn)) drawnReserve.push(`${seed} ${r.id}.${v}: ${r[v].drawn}`);
    /** @type {Map<string, Array<{ id: string, v: string, rung: string }>>} */ const by = new Map();
    for (const c of town.npcs || []) for (const v of ['short', 'long']) {
      const text = c.goal?.[v]; if (!text) continue;
      holdings += 1;
      by.set(text, [...(by.get(text) || []), { id: String(c.id), v, rung: receipts.get(String(c.id))?.repeat?.[v] ?? '-' }]);
    }
    for (const [text, hs] of by) {
      if (hs.length < 2) continue;
      count += hs.length - 1;
      const line = `${seed} (${town.name}) x${hs.length} "${text}": ${hs.map((h) => `${h.id}.${h.v} rung=${h.rung}`).join(', ')}`;
      named.push(line);
      if (!hs.some((h) => h.rung === 'exhausted')) unexhausted.push(line);
    }
  }
  return { count, holdings, held, drawnReserve, unexhausted, named };
}

describe("the gate's count: no goal sentence printed twice in one town (p)", () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 60_000);

  for (const size of SIZES) {
    it(`(p) ${size}: every sentence printed twice is held by an 'exhausted' card, and the count is at most ${/** @type {any} */ (CEILING)[size] ?? 0}`, () => {
      // (p) and (t) on the product's LIT births, then on the law-1 births; (u) reads both below
      for (const law1 of [false, true]) {
        const { count, holdings, held, drawnReserve, unexhausted, named } = measure(size, law1);
        U_HELD.set(`${size}, ${law1 ? 'law 1' : 'lit'}`, held);
        const law = law1 ? 'under law 1' : 'lit';
        expect(holdings, `anti-vacuity (${law}): the towns print goals`).toBeGreaterThan(TOWNS);
        expect(unexhausted, `a sentence printed twice with no exhausted holder (${law})`).toEqual([]);
        expect(count, `identical goal sentences in ${size}, ${law} (${named.join(' | ') || 'none'})`).toBeLessThanOrEqual(/** @type {any} */ (CEILING)[size] ?? 0);
        expect(drawnReserve, `(t) a reserve line drawn (${law})`).toEqual([]);
      }
    }, 240_000); // its own budget, carrying the measured figure (CI-FIT-3, CLOSE-5, 2026-11-23): each tier now births twice (lit, and law 1: the chair's N66); the slowest of the six (metropolis) 52.3 s here on the flipped tree (075fbdd89, --maxWorkers=3; 30.1 s born once); about 96.2 s on a CI runner (the measured factor), past three quarters of its old 120 s; was 120_000 (one budget covers all six)
  }

  it('(u) on every one of the 300 towns, under both laws, a goal with no mark of a repeat or a refusal is the line its card drew', () => {
    expect([...U_HELD.keys()].sort(), '(u) every size arm ran, under both laws').toEqual(SIZES.flatMap((size) => [`${size}, law 1`, `${size}, lit`]).sort());
    for (const [arm, held] of U_HELD) {
      expect(new Set(held.map((h) => h.seed)).size, `(u) ${arm}: every town is read, none set aside`).toBe(TOWNS);
      expect(unmarkedMovers(held), `(u) ${arm}: only repeats and refused cards move`).toEqual([]);
      expect(held.filter((h) => !h.mark).length, `(u) ${arm}: anti-vacuity: most goals carry no mark, so the rule reads them`).toBeGreaterThan(held.length / 2);
      if (/^(?:city|metropolis)/.test(arm)) expect(held.filter((h) => h.mark && h.wording !== h.drawn).length, `(u) ${arm}: anti-vacuity: the cure moved repeats here`).toBeGreaterThan(0);
    }
  });

  it('(u) bites: a planted repeat and a planted refusal are each named (on the towns just born)', () => {
    for (const law of ['law 1', 'lit']) {
      const held = [...U_HELD].filter(([arm]) => arm.endsWith(law)).flatMap(([, h]) => h);
      const moved = (/** @type {RegExp} */ mark) => /** @type {Held} */ (held.find((h) => mark.test(h.mark) && h.wording !== h.drawn));
      const [repeat, refusal] = [moved(/^repeat/), moved(/^refused/)];
      expect(repeat && refusal, `anti-vacuity (${law}): a moved repeat and a refused goal`).toBeTruthy();
      const planted = (/** @type {Held} */ at, /** @type {Partial<Held>} */ as) => unmarkedMovers(held.map((h) => (h === at ? { ...h, ...as } : h)));
      // (i) a repeat the deal moved and (ii) a line the post-pass refused, each with its mark lost
      expect(planted(repeat, { mark: '' }), `(i) ${law}`).toEqual([expect.stringContaining(`${repeat.seed} ${repeat.id}.${repeat.v}: `)]);
      expect(planted(refusal, { mark: '' }), `(ii) ${law}`).toEqual([expect.stringContaining(`${refusal.seed} ${refusal.id}.${refusal.v}: `)]);
      // (iii) a goal with no mark that takes the wording another card holds
      const plain = /** @type {Held} */ (held.find((h) => !h.mark));
      const other = /** @type {Held} */ (held.find((h) => h.seed === plain.seed && h.wording !== plain.wording));
      expect(planted(plain, { wording: other.wording }), `(iii) ${law}`).toEqual([expect.stringContaining(`${plain.seed} ${plain.id}.${plain.v}: `)]);
    }
  });
});

describe('the draw never reaches the PERSONALITY reserve (t)', () => {
  it("(t) every PERSONALITY cell draws among d3937c3f8's 4 lines at each vantage; the reserve is beside it; no pick holds a reserve line", () => {
    for (const k of PERSONALITY_CLUSTERS) for (const v of ['short', 'long']) expect(/** @type {any} */ (GOAL_FAMILY_LINES.PERSONALITY)[k][v].length, `${k}.${v}`).toBe(4);
    expect(PERSONALITY_RESERVE.size, 'anti-vacuity: the reserve has lines').toBeGreaterThan(0);
    // one card per cluster, each the ally of its own kept card (TIES or PERSONALITY, one a vantage), dealt on a stream that
    // records every pick: the first holder of a cluster finds nothing held, so its PERSONALITY pick is the whole cell
    const traitOf = Object.fromEntries(Object.entries(PERSONALITY_CLUSTER_OF).map(([t, k]) => [k, t]).reverse());
    /** @type {any[][]} */ const picks = [];
    const recorded = (/** @type {any} */ r) => ({ ...r, pick: (/** @type {any[]} */ a) => { picks.push(a); return r.pick(a); },
      weightedPick: (/** @type {any[]} */ a, /** @type {number[]} */ w) => { picks.push(a); return r.weightedPick(a, w); }, fork: (/** @type {string} */ l) => recorded(r.fork(l)) });
    /** @type {Map<string, Set<number>>} */ const seen = new Map();
    const cellOf = (/** @type {string} */ k, /** @type {string} */ text) => (['short', 'long'].find((v) => /** @type {any} */ (GOAL_FAMILY_LINES.PERSONALITY)[k][v].map(textOf).includes(text)));
    for (let s = 0; s < 40 && seen.size < PERSONALITY_CLUSTERS.length * 2; s += 1) {
      const kept = PERSONALITY_CLUSTERS.map((k) => ({ id: `k-${k}`, name: `Keeper ${k}`, goal: null }));
      const cards = PERSONALITY_CLUSTERS.map((k) => ({ id: `c-${k}`, name: `Card ${k}`, goal: null, personality: { dominant: traitOf[k] } }));
      const ties = cards.map((c, i) => ({ from: c.id, to: kept[i].id, type: 'ally' }));
      const settlement = { name: 'Testholm', tier: 'village', institutions: [], config: { magicExists: false, priorityMagic: 0 } };
      picks.length = 0;
      dealGoals(settlement, [...kept, ...cards], ties, recorded(createPRNG(`goals3-modulus-${s}`)), { keep: new Set(kept.map((c) => c.id)) });
      for (const a of picks) {
        expect(a.filter((c) => PERSONALITY_RESERVE.has(c?.text)).map((c) => c.text), 'a pick holds a reserve line').toEqual([]);
        if (!a.length || !a.every((c) => c?.family === 'PERSONALITY' && c.kind === a[0].kind)) continue;
        const key = `${a[0].kind}.${cellOf(a[0].kind, a[0].text)}`;
        seen.set(key, new Set([...(seen.get(key) || []), a.length]));
      }
    }
    expect(seen.size, 'every cluster at both vantages was drawn').toBe(PERSONALITY_CLUSTERS.length * 2);
    expect(Object.fromEntries([...seen].map(([k, n]) => [k, [...n]]))).toEqual(Object.fromEntries([...seen.keys()].map((k) => [k, [4]])));
  });
});
