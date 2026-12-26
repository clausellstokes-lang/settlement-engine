/**
 * hookThemeDraws.test.js — THE HK-3 PIN SET (docs/DESIGN_HOOK_NONREDUNDANCY.md
 * §3 HK-3, §6).
 *
 * HK-3 changes WHICH authored template a given roll selects. Two things therefore
 * have to be proved, and they pull in opposite directions:
 *
 *   1. THE ROLL BUDGET DID NOT MOVE (HK-LAW-6). If the theme filter cost or saved
 *      even one roll, every downstream draw in the settlement would shift and the
 *      "prose-selection-only" claim in the golden re-record would be false. The
 *      budget is pinned per ARM (a stricter tier must not cost a roll) and over a
 *      whole draw SEQUENCE, with a guard-the-guard proving the two sequences
 *      genuinely diverge — otherwise "equal roll count" would just be the equality
 *      of two identical runs.
 *   2. THE FILTER ACTUALLY BITES. Every preference pin below carries its own
 *      NEGATIVE CONTROL: the same pool, the same fixed roll, run through the
 *      family-only registry, so a pin can never pass against an inert code path.
 *
 * REAL POOLS, NOT ONLY LITERALS. The unit pins use three-letter literals because
 * they need a controlled theme layout; the source-cure pin runs the REAL
 * NPC_FACTION_LOYALTY pools through the REAL themeOfText classifier, and the
 * corpus pin boots the REAL pipeline. A pin that only ever saw literals would
 * prove the arithmetic while saying nothing about the shapes generation emits —
 * the writer/reader payload-spelling class this estate has been bitten by.
 *
 * MEASURED AT BUILD — the same 60-settlement corpus (5 tiers × 12 seeds,
 * `hk-probe-<tier>-<i>`) run in BOTH trees: the pre-HK-3 base 1a820e8c in a
 * detached worktree, and here.
 *
 *   persisted NPC hook arrays (the surface HK-3 governs)
 *     total hooks            855 -> 855    unchanged — HK-3 drops NOTHING
 *     exact duplicates        28 ->  28    unchanged — the pool-EXHAUSTION residual
 *     typed hooks            855 -> 855    unchanged — every loyalty hook is authored
 *     above-K beat repeats   187 ->  85    -54.5%, THE SOURCE CURE
 *
 *   the display aggregator's wider view (collectPlotHooks, which also carries
 *   relationship tensions and five other sources HK-3 does not draw)
 *     collected hooks       2535 -> 2535   unchanged
 *     above-K beat repeats   848 ->  771   -9.08%, diluted by the untouched sources
 *
 * The count columns being IDENTICAL is the point — HK-3 buys variety at zero cost
 * in hooks, because a stricter candidate tier is SKIPPED rather than allowed to
 * empty the candidate set. The remaining projection-side overflow is HK-2's to
 * take, and HK-2 is still dark pending the owner's K signature.
 */
import { afterEach, describe, expect, test } from 'vitest';
import { setActiveRng, clearActiveRng } from '../../src/kernel/rngContext.js';
import { createPRNG } from '../../src/kernel/prng.js';
import { drawUnique } from '../../src/generators/hookVariety.js';
import { lineText } from '../../src/domain/facts/drawDeclared.js';
import { themeOfText, UNTYPED } from '../../src/domain/hookThemes.js';
import { NPC_FACTION_LOYALTY, MANNERISMS, SPEECH_PATTERNS } from '../../src/data/npcData.js';
import { generateReligionType } from '../../src/generators/npcGenerator.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { gen } from '../simulation/simHelpers.js';

afterEach(() => clearActiveRng());

/** Seed the context with a counting wrapper so a roll BUDGET can be measured. */
function countingRng(seed) {
  const prng = createPRNG(seed);
  const state = { rolls: 0 };
  setActiveRng({ random: () => { state.rolls += 1; return prng.random(); } });
  return state;
}

/** A fixed-value RNG: with 0 every draw takes candidate[0], so any difference
 *  between two runs is the CANDIDATE SET's doing and nothing else. */
function fixedRng(value) {
  setActiveRng({ random: () => value });
}

/** Every NPC hook in a settlement, in generation order. */
const npcHooks = (s) => (s.npcs || []).flatMap((n) => n.plotHooks || []);

const CORPUS_TIERS = ['hamlet', 'village', 'town', 'city', 'metropolis'];
const genAt = (tier, i) => gen(
  { settType: tier, tradeRouteAccess: 'random_trade', terrainOverride: 'auto', monsterThreat: 'random_threat', culture: 'random_culture' },
  `hk-probe-${tier}-${i}`,
);

describe('HK-3 draws — HK-LAW-6, the roll budget is invariant', () => {
  test('pin:roll-budget — every arm of drawUnique spends exactly ONE roll', () => {
    const pool = ['a', 'b', 'c'];
    const themeOf = (x) => ({ a: 'grief', b: 'grief', c: 'betrayal' }[x] || UNTYPED);
    /** @type {Array<[string, () => unknown]>} */
    const arms = [
      ['no registry at all', () => drawUnique(pool, undefined)],
      ['family registry only', () => drawUnique(pool, new Set())],
      ['tier 1 — unused family AND unused theme', () => drawUnique(pool, new Set(), undefined, new Set(), themeOf)],
      ['tier 2 — unused family, every theme spoken', () => drawUnique(pool, new Set(), undefined, new Set(['grief', 'betrayal']), themeOf)],
      ['tier 3 — pool exhausted', () => drawUnique(pool, new Set(pool), undefined, new Set(), themeOf)],
    ];
    for (const [label, draw] of arms) {
      const state = countingRng('hk3-arm');
      const drawn = draw();
      expect(drawn, `${label} must still return a template`).toBeDefined();
      expect(state.rolls, `${label} must spend exactly one roll (HK-LAW-6)`).toBe(1);
    }
  });

  test('pin:roll-budget — an identical draw SEQUENCE costs the identical roll count, themed or not', () => {
    const pool = NPC_FACTION_LOYALTY.government;
    // Deliberately past the pool's length so the sequence crosses BOTH the
    // theme-exhausted tier and the family-exhausted tier.
    const DRAWS = pool.length + 4;
    const run = (themed) => {
      const state = countingRng('hk3-roll-budget');
      const used = new Set();
      const themes = new Set();
      const drawn = [];
      for (let i = 0; i < DRAWS; i += 1) {
        drawn.push(themed ? drawUnique(pool, used, undefined, themes, themeOfText) : drawUnique(pool, used));
      }
      return { rolls: state.rolls, drawn };
    };
    const bare = run(false);
    const themed = run(true);
    expect(bare.rolls, 'the family-only registry spends one roll per draw').toBe(DRAWS);
    expect(themed.rolls, 'the theme registry must not add or save a single roll').toBe(bare.rolls);
    // GUARD-THE-GUARD: the equal budget above is only meaningful if the two runs
    // actually chose differently. Identical runs would satisfy it vacuously.
    // anchored: both arrays are pinned to the exact length DRAWS on the line below,
    // so neither can be empty or undefined when this inequality is read.
    expect(themed.drawn).toHaveLength(bare.drawn.length);
    expect(themed.drawn).not.toEqual(bare.drawn);
  });
});

describe('HK-3 draws — the candidate preference, each with its negative control', () => {
  test('pin:theme-preference — the second draw takes an UNTOLD beat over a told one', () => {
    const pool = ['A', 'B', 'C'];
    const themeOf = (x) => ({ A: 'grief', B: 'grief', C: 'betrayal' }[x] || UNTYPED);
    const twice = (themed) => {
      fixedRng(0);
      const used = new Set();
      const themes = new Set();
      return [0, 1].map(() => (themed
        ? drawUnique(pool, used, undefined, themes, themeOf)
        : drawUnique(pool, used)));
    };
    // NEGATIVE CONTROL FIRST: the family registry alone happily retells the beat,
    // because B is simply the next unused STRING.
    expect(twice(false), 'family-only draws retell grief with a different string').toEqual(['A', 'B']);
    // …and the theme registry reaches past it for the untold beat.
    expect(twice(true), 'the theme registry prefers the untold beat').toEqual(['A', 'C']);
  });

  test('pin:untyped-untouched — free prose is never excluded and never claims a beat', () => {
    // FREE sits LAST on purpose: were it first, the mutant control below would
    // pick it for positional reasons and the pin would prove nothing.
    const pool = ['A', 'C', 'D', 'FREE'];
    const asUntyped = (x) => (x === 'FREE' ? UNTYPED : 'grief');
    const asTyped = () => 'grief';
    const twice = (themeOf) => {
      fixedRng(0);
      const used = new Set();
      const themes = new Set();
      const drawn = [0, 1].map(() => drawUnique(pool, used, undefined, themes, themeOf));
      return { drawn, themes };
    };

    const free = twice(asUntyped);
    expect(free.drawn, 'an untyped candidate is never blocked by a spoken beat').toEqual(['A', 'FREE']);
    // HK-LAW-3: drawing free prose must not teach the registry anything.
    expectAbsentWithAnchor(
      [...free.themes],
      UNTYPED,
      'grief',
      'the untyped sentinel is never registered as a beat',
    );
    expect(free.themes.size, 'only the authored draw claimed a beat').toBe(1);

    // MUTANT CONTROL: tag the identical string and the identical roll lands
    // elsewhere — proof that the pin above measures the untyped exemption rather
    // than an inert code path.
    expect(twice(asTyped).drawn, 'typing the same prose changes the answer').toEqual(['A', 'C']);
  });

  test('an exhausted pool takes the unavoidable repeat and claims no new beat', () => {
    const pool = ['A', 'B'];
    const used = new Set(pool);
    const themes = new Set();
    fixedRng(0.6);
    expect(drawUnique(pool, used, undefined, themes, () => 'grief')).toBe('B');
    expect(themes.size, 'an unavoidable repeat must not claim a beat it did not earn').toBe(0);
    expect(used.size, 'nor may it re-register a family').toBe(2);
  });

  test('a half-wired call site degrades to the family registry, never to a crash', () => {
    const pool = ['A', 'B'];
    fixedRng(0);
    expect(drawUnique(pool, new Set(), undefined, new Set(), undefined)).toBe('A');
    expect(drawUnique(pool, new Set(), undefined, undefined, () => 'grief')).toBe('A');
    // A non-Set "registry" is refused rather than trusted — `.has` on a plain
    // object would have answered undefined and silently disabled the filter.
    expect(drawUnique(pool, new Set(), undefined, /** @type {never} */ ({}), () => 'grief')).toBe('A');
  });
});

describe('HK-3 draws — the source cure over the REAL authored pools', () => {
  test('pin:source-cure — the theme registry tells at least as many beats everywhere, and strictly more overall', () => {
    let bareBeats = 0;
    let themedBeats = 0;
    const failures = collectSeedFailures(Object.keys(NPC_FACTION_LOYALTY), (category) => {
      const pool = NPC_FACTION_LOYALTY[category];
      const draws = Math.min(pool.length, 8);
      const beatsUnder = (themed) => {
        const prng = createPRNG(`hk3-source-${category}`);
        setActiveRng({ random: () => prng.random() });
        const used = new Set();
        const themes = new Set();
        const drawn = [];
        // R2-CODE-A-2 (re-keyed with its cause): a declared row is `{ text, needs }` (the size declarations of the
        // government pool, cold #6), so the pin reads a row's TEXT as the generator's own draw does
        // (npcGenerator.js :: drawLoyalty keys and themes by `lineText`); a bare row is its own text, as before.
        for (let i = 0; i < draws; i += 1) {
          drawn.push(themed ? drawUnique(pool, used, (x) => lineText(x), themes, (x) => themeOfText(lineText(x))) : drawUnique(pool, used, (x) => lineText(x)));
        }
        return new Set(drawn.map((x) => themeOfText(lineText(x)))).size;
      };
      const bare = beatsUnder(false);
      const themed = beatsUnder(true);
      bareBeats += bare;
      themedBeats += themed;
      expect(
        themed,
        `${category}: ${draws} draws told ${themed} distinct beats under HK-3 but ${bare} under the family registry alone — the theme arm must never tell FEWER`,
      ).toBeGreaterThanOrEqual(bare);
    });
    expectNoSeedFailures(failures, 'no authored loyalty pool loses beat variety under HK-3');
    // NON-VACUITY: if the pools already told a distinct beat every time, the
    // inequality above would hold against an inert filter.
    expect(
      themedBeats,
      `the corpus told ${themedBeats} distinct beats under HK-3 vs ${bareBeats} without it — the filter must actually bite somewhere`,
    ).toBeGreaterThan(bareBeats);
  });
});

describe('HK-3 draws — the corpus, through the real pipeline', () => {
  const corpus = CORPUS_TIERS.flatMap((tier) => Array.from({ length: 12 }, (_, i) => genAt(tier, i)));

  test('pin:no-hook-is-lost — the count the DM sees is byte-for-byte what it was', () => {
    // Measured in BOTH trees at base 1a820e8c and here: a stricter candidate tier
    // is SKIPPED when it would empty the set, so HK-3 can only change which
    // template is drawn, never how many.
    const total = corpus.reduce((n, s) => n + npcHooks(s).length, 0);
    const duplicates = corpus.reduce((n, s) => {
      const hooks = npcHooks(s);
      return n + hooks.length - new Set(hooks).size;
    }, 0);
    // ⭐ RE-MEASURED 2026-09-30, THE URBAN BAND (ODQ §934.86), ONE DECLARED SAME-SEED SHIFT.
    // total 855 → 861, exact duplicates 28 → 26, NPC denominator 613 → 612, hookless 52 → 51.
    // The cause is the urban-band institution rebuild, not HK-3: the same 60-settlement corpus
    // (5 tiers × 12 seeds) now seats a different institution set per tier, and the NPC census
    // follows it — hamlet 61 → 67, village 74 → 74, town 104 → 104, city 165 → 160, metropolis
    // 209 → 207 (measured by a probe copy of this file's own `genAt`). HK-3's invariant is intact:
    // every hook is still typed (typed = total = 861) and the above-K share reads 87/861 = 10.10%,
    // inside the ≤ 12% envelope below. Re-based, not re-argued.
    // ⭐ RE-KEYED BY IDENTITY 2026-11-04, THE RUNG-1 LANDING (LANDING-2; the chair's ruling: TRUTH stopped
    // storing false hooks, so the stored count is the TRUE hooks and the rest is derived at read). Bisected over
    // every first-parent step of the window by this file's own corpus (total / exact duplicates):
    //   e7925c368 the window's base                         861 / 26
    //   90dc22f18 x46-3 (the institution budget)            863 / 24   the scale re-dealt the NPC census
    //   ff4448d2e TRUTH (at 6da7d3f64)                      862 / 24   one false hook no longer stored
    //   37b1e746d PINS (at fa95f69d4)                       862 / 26   the draws moved, the count did not
    //   6ca454d2b I7 (the realised table re-measured)       861 / 26   the density table re-dealt the census
    //   5e9ffb220 RUNG1B-F1 (the defence words)             860 / 25   a hook that spoke of an absent defence is not stored
    // No step is HK-3's: its invariant (a stricter tier is skipped when it would empty the set) is intact, and
    // every drop is a TRUE-HOOKS-ONLY drop or a re-dealt census. Re-based, not re-argued.
    // ⭐ RE-KEYED 2026-11-07, PEOPLE-1 CAST (the people car's lane 1; docs/PEOPLE_1_CAST_2026-11-07.md): the cast
    // replaces the rung roster — one card per face-bearing house (hamlet 3 / village 9 / town 25 / city 59 /
    // metropolis 79 at the medians of the 1,000) — so the same 60-settlement corpus carries ~3.6× the people and
    // every card draws its hooks from TODAY'S pools (M-4: the car authors no prose; W7 HOOKS writes one hook per
    // card by house and title). HK-3's invariant is intact (a stricter tier is skipped when it would empty the
    // set); the count follows the census, as every row above: 860 / 25 → the figures below, measured by this
    // file's own corpus at the lane's tip. The exact-duplicate residual is the SAME pools drawn by a cast the
    // pools were not written for — the writing wave's debt, named in the record's §6.
    // ⭐ RE-KEYED 2026-11-07, PEOPLE-3 HOOKS (0f930ce95; the owner: "one plot hook per NPC rather than multiple"): the
    // second hook (a coin-flip, μ 0.5 per card) is retired, so the total is the cast — one hook per card — 3165 -> 2157,
    // and the exact duplicates fall with it, 1335 -> 119, measured by this file's own corpus at the car's tip.
    // RE-KEYED 2026-11-13, STYLE-2-MERGE point 46 (the COHERENCE-POWERS merge 6aeaa4154; a figure its drafted record names for the
    // merge seat, hookThemeDraws): the dual hat seats the leader from a house, so the office face is not minted where a house
    // leads: the cast, and with it the one-hook-per-card total, 2157 -> 2116, measured by this file's own corpus at the merged tree.
    // RE-KEYED 2026-11-13, STYLE-2-MERGE point 47 (2026-11-13, the COHERENCE-AGREE merge 22cc9ef7d; a figure its drafted record names for the merge seat), hookThemeDraws: the lane
    // moves the one-hook-per-card total by -9 on its base (2157 -> 2148: the re-dealt casts); composed over point 46's 2116 it
    // reads 2107, measured by this file's own corpus at the merged tree; 0 hookless still.
    // RE-KEYED 2026-11-15, the close of the tail round (TAIL-CLOSE-DOORS-4, the owner's word, 2026-11-15 06:00 UTC, in the chair's chat; record docs/shift-records/2026-11-15-the-close-of-the-tail-round.json): the round gives a face to every seat of power that had none, so the cast, and with it
    // the one-hook-per-card total, 2107 -> 2147, measured by this file's own corpus at the golden's tree 8c11f73ea; 0 hookless still.
    // RE-KEYED BY IDENTITY 2026-11-25, CLOSE-7 ANCHORS-4 (the tenth chair's R24q, point 117): THE CAUSE, B1(i) (RULING-R24 R24b; merged
    // into BATCH at f82d9d671): the desert withholds the houses that live on fish, timber and game. Bisected (green at 0ec96f13d, 2145 at
    // 6d30700e6, the tip 97c6bfc7a the same); ONE town of this file's corpus moves, hk-probe-metropolis-6 (Plavinick, desert), 75 -> 73
    // cards: the two withheld houses' faces are not minted (Milena Bykov of the Fish market, Ivan Bogdanov of the Sawmill (commercial)),
    // and the cascade's re-deal trades the Butchers (3-8) and the Veteran's lodge for a Vintner and an Enchanter's shop (two out, two in).
    // Every other town of the 60 is unmoved; no card lost a hook (HK-3's invariant holds), so the one-hook-per-card total follows the cast,
    // 2147 -> 2145, measured by this file's own corpus at 9f859467a.
    // RE-KEYED BY IDENTITY 2026-12-05 (LINE-REDS, the fifteenth chair's seat): THE CAUSE, point 119 B1(i)c-2 (7d8b79401b: the Furrier's
    // district lives on furs: own grounds, an entrepot route or the sea), bisected by the joiner and measured here by this file's own
    // corpus at 156b0ce489 (its first parent, 2145) and 7d8b79401b (2144). ONE town moves, hk-probe-metropolis-6 (Plavinick, desert):
    // the land withholds the Furrier's district, and the cascade's re-deal trades its cards: OUT Darya Golubev (Furrier's district, 1
    // hook) and Anastasia Kozlov (Vintner, 1 hook); IN Yaroslav Lazić (Academy of magic, 1 hook). Two out, one in, so the cast and
    // the one-hook-per-card total move by one, 2145 -> 2144; every standing card keeps its hook (HK-3's invariant holds). Every
    // other town of the 60 is unmoved. FAITH-CURE D-4 (the council pass) moves no card of this corpus: 2144 with and without it
    // (f4a1ca6d2b and the tip).
    // RE-AIMED 2026-12-22 (the grid of governments: each power once, a face a seat; the names by people): the cast 2146 -> 2125, the one-hook-per-
    // card total 2144 -> 2123; the moved town is Chernaene now, its Academy's face Sviatoslav Putyatin; the two withheld houses' faces are read by house
    // RE-MEASURED 2026-12-23 (RUN 15; the forge's figures were set for the opening, 3d53e4737e to d4c98b156a) by this file's own corpus: the cast 2125 -> 2140
    // (hamlet 51 -> 67, village 102 -> 136, town 308 -> 330, city 651 -> 647, metropolis 1013 -> 960), the one-hook-per-card total 2123 -> 2139, duplicates 0 as before,
    // 0 hookless as before. Chernaene (hk-probe-metropolis-6) is a desert at a crossroads now, where an entrepot's furs reach it, so its Furrier's district stands
    // by right. RE-KEYED: the town the desert withholds the house from is hk-probe-metropolis-55 (outside the sixty, so no total reads it), the lowest of the family
    // on a desert, off an entrepot, with an Academy of magic and neither withheld house
    const plavinick = genAt('metropolis', 55);
    expect(plavinick.name, 'the moved town, by identity').toBe('Sūryapitiya');
    expect([plavinick.config.terrainType, plavinick.config.tradeRouteAccess], 'premise: a desert, on a road').toEqual(['desert', 'road']);
    const cardNames = (plavinick.npcs || []).map((/** @type {any} */ c) => c.name);
    expect(cardNames, 'B1(i)c-2: the Academy of magic\'s face came in').toContain('Nandinīdevī daughter of Janakachandra');
    // anchored: her face is on the same roster, so these two absences are the withheld house's re-deal, not an empty cast
    expect((plavinick.npcs || []).filter((/** @type {any} */ c) => /^(?:Furrier|Vintner)/.test(String(c.institution?.key))).map((/** @type {any} */ c) => c.name), 'B1(i)c-2: the Furrier\'s district\'s and the Vintner\'s faces left').toEqual([]);
    expect((plavinick.npcs || []).filter((/** @type {any} */ c) => !(c.plotHooks || []).length && !String(c.id).startsWith('npc_temp_')).map((/** @type {any} */ c) => c.name), 'every standing card of the moved town carries its hook').toEqual([]);
    expect(total, 'the corpus NPC-hook total moved — HK-3 must never drop a hook').toBe(2138); // RE-MEASURED 2026-12-26 (JOIN 7): 2139 -> 2138, with the cast of the joined lanes; still one hook a card, and none hookless (below)
    expect(duplicates, 'the exact-duplicate residual is bounded pool EXHAUSTION and must not move').toBe(HOOK_DUPLICATES_AT_TIP);

    // A PRE-EXISTING CONDITION, pinned here so HK-3 cannot be blamed for it and so
    // it cannot quietly grow: 52 of the corpus's 613 generated NPCs carry NO
    // plotHooks field at all. generateSingleNPC always builds one, so something
    // downstream of generateNPCs is re-shaping these records — measured IDENTICALLY
    // (as 50/611) in the pre-HK-3 base 1a820e8c, so it is not this wave's doing and
    // not this wave's to fix. Reported to the chair rather than papered over; the
    // number is frozen here so the day it moves, a lane sees it.
    //
    // ⭐⭐ BOTH LITERALS MOVED ON 2026-09-18, AND THE MOVER WAS BISECTED RATHER THAN
    // GUESSED. 611 → 613 and 50 → 52. The count was measured at four shas in extracted
    // trees of their own (`git archive <sha> src tests package.json`, the corpus built by
    // this file's own `genAt`), and the step is exact:
    //
    //   fe021a487  611 / 50   [hamlet 60 · village 74 · town 104 · city 164 · metropolis 209]
    //   5c8a8c741  611 / 50   (the service-catalogue car: no movement)
    //   cd6ec1c49  613 / 52   [hamlet 61 · village 74 · town 104 · city 165 · metropolis 209]
    //   0e68bee62  613 / 52   (and every sha after it, to the tip)
    //   2f9f4a295  613 / 52   [hamlet 67 · village 74 · town 105 · city 160 · metropolis 207]  PR #72's merge-base
    //   a7f13fef4  613 / 52   [hamlet 67 · village 74 · town 103 · city 162 · metropolis 207]  FOOD-2, composed dd3158aab
    //   43f9c0dcc  608 / 47   [hamlet 62 · village 74 · town 103 · city 162 · metropolis 207]  SIZE-3, composed 8cd65978e
    //   8fab1dc34  608 / 47   [hamlet 62 · village 74 · town 103 · city 162 · metropolis 207]  the lane tip (REGISTERS-7 F3)
    //
    // THE MOVER IS `cd6ec1c49` — "A generalist role no longer joins any faction the
    // settlement happens to have", a SIGNED act under docs/shift-records/
    // 2026-09-18-content-coherence.json (§934, the owner's "impliment every fix"), whose
    // D1b/D2 cause names `ensureFactionStructuralNpcs`. Its own commit says what this
    // measurement sees from the other side: a generalist mis-filed into the criminal
    // faction had been covering an office and SUPPRESSING the seat, so with the misfiling
    // gone the office is honestly unled and the synthesiser seats a structural
    // placeholder. Exactly two settlements gained exactly one each (+1 hamlet, +1 city),
    // both placeholders, and a placeholder carries no plotHooks — which is why the
    // hookless count moved by the same two. No rng draw was added: the numbers move
    // because a seat that was being covered dishonestly is now visibly empty.
    //
    // ⚠ THE HOOKLESS FIGURE IS RE-BASED, NOT RE-ARGUED. 52 of 613 is the same defect at
    // the same rate; it is not evidence of a new leak, and the day it moves for any other
    // reason this comment is what a lane reads first.
    const npcTotal = corpus.reduce((n, s) => n + (s.npcs || []).length, 0);
    // RE-KEYED BY IDENTITY 2026-11-15, THE CHAIR'S RULING HK1 at the close of the tail round (TAIL-CLOSE-DOORS-4; vetoable, on the
    // owner's list): PEOPLE-3's law is that every card OF THE CAST draws its one hook at its birth seam. A TEMPORARY CRISIS STAND-IN
    // is not a card of the cast: the registered step `resolveCrisisCast` (src/generators/steps/resolveCrisisCast.js, since
    // aaa4ba4932, 2026-11-03) "may append ONE temporary person to its roster", a minimal card by design whose crisis's hook is its
    // story. In this corpus two: npc_temp_healer (hk-probe-hamlet-2, plague) and npc_temp_grain (hk-probe-hamlet-8, famine); they
    // reach it at the r2-code-b lane's merge 9e3880dd1. The exemption is by identity and anchored at 2, so it is not vacuous; a
    // hookless card that is not a stand-in reds as before. For the owner: a person who steps in for a crisis carries no personal
    // plot hook; giving one is a content decision of a later round.
    const isStandIn = (x) => x.temporary === true && String(x.id || '').startsWith('npc_temp_')
      && Array.isArray(x.crisisIds) && x.crisisIds.length > 0;
    const standIns = corpus.flatMap((s) => (s.npcs || []).filter(isStandIn).map((x) => x.id));
    const hooklessAll = corpus.flatMap((s) => (s.npcs || []).filter((x) => !(x.plotHooks || []).length));
    const hookless = hooklessAll.filter((x) => !isStandIn(x)).length;
    // the druid rulings (2026-10-01, ODQ §934.86 addendum 2, J30–J33): 612 -> 613 NPCs and 51 -> 52 hookless, and the movers were LISTED against 4b86da68a
    // rather than argued: every NPC that differs is a structural placeholder (no plotHooks). town-6's Landed Gentry
    // Lord Mayor seat is now filled (-1); town-8's Thieves' Guild Kingpin and Lieutenant seats are now honestly
    // unled (+2). No hook-bearing NPC lost its hooks (17 same-id records only re-dealt role or faction).
    // RE-BASED 2026-11-04 (REGISTERS-7 F3, door 9): 613 -> 608 NPCs and 52 -> 47 hookless, the movers LISTED by
    // identity against a full first-parent sweep of PR #72's window (each sha in its own git archive, the corpus
    // built by this file's own genAt). Two steps, and every NPC that differs is an unnamed, hookless seat placeholder:
    //  - a7f13fef4 (FOOD-2, the food base numbers; composed dd3158aab): town-8's Kingpin and Lieutenant placeholders
    //    go (-2) and city-10 gains the same two (+2). Net 0; the tiers read town 105 -> 103, city 160 -> 162.
    //  - 43f9c0dcc (SIZE-3, the small-place guild check requires a real market; composed 8cd65978e): hamlet-7's
    //    Guildmaster and Senior Trader go with the guild a market-less hamlet no longer seats, and hamlet-6's and
    //    hamlet-11's Lord Mayor and hamlet-9's Watch Captain placeholders go as well (-5, all hamlet).
    // No hook-bearing NPC lost a hook: zero same-id records re-dealt, total 861 and duplicates 26 unchanged. The
    // hookless figure fell with the denominator, so 47 of 608 is the same defect at a lower count.
    // RE-BASED 2026-11-04 (the rung-1 landing, LANDING-2): 608 -> 595 NPCs and 47 -> 34 hookless, bisected over every
    // first-parent step of the window (npcs / hookless): e7925c368 608/47 · x46-train 1264a8152 609/48 · terrain-pools
    // ac09ea83b 607/46 · x46-3 90dc22f18 596/35 · PLACE-NOT-TIER 6129c300d 594/33 · PINS 37b1e746d 589/28 · I7 6ca454d2b
    // 588/27 · RUNG1B-F6 6d84aa834 595/34. At EVERY step the hook-bearing count (npcs − hookless) is 561: each mover
    // is a hookless seat placeholder, seated or struck as the scale re-dealt the offices. Asserted below, so the
    // day a hook-bearing record is dropped this pin says so by name.
    // RE-BASED 2026-11-07 (REVIEW-INTAKE-4, "no roster carries one secret or one goal twice"): 595 -> 598 NPCs and
    // 34 -> 37 hookless, the movers LISTED against the merged review-intake tip 5fa38798a: city-2 gains The
    // Archmagister, The Kingpin and The Lieutenant, three hookless seat placeholders. The cure changes which secret a
    // figure holds, the coherence overlay's presentation draw reads the secret's text, so the npc-enrichment stream
    // re-deals city-2's faction filing (its Hedge Witch leaves the Thieves' Guild) and the guild's and the arcane
    // seat's offices are honestly unled. No hook-bearing NPC was dropped: 561 at both trees; total and duplicates
    // unchanged.
    // RE-BASED 2026-11-07 (LANDING-R2, the pool census composed): 595 -> 594 NPCs and 34 -> 33 hookless, ONE step,
    // bisected by a probe copy of this file's genAt over the census lineage (rung 1's final 1bff51c6d and the merge
    // base bf263a78d 595/34; the compose's first-parent steps to its census-1b merge 0856c09d3; census-1b's 114
    // first-parent steps): b00d3873f 595/34 -> 597866207 594/33, census-1i unit 3 (R-AX, refined: both rolls of the
    // criminal secret read the holder's role). The movers by identity, all unnamed hookless seat placeholders:
    // city-6's Kingpin and Lieutenant go (-2), hamlet-0 gains a Watch Captain (+1). Total 860 and duplicates 25
    // unchanged; the hook-bearing count is still 561.
    // 2026-11-07 PEOPLE-1 CAST: the denominator is the CAST (598 -> 2159 at the lane's tip, by this file's own corpus);
    // the hookless and hook-bearing figures below follow it and are measured the same way.
    // RE-KEYED 2026-11-07 PEOPLE-3 HOOKS (0f930ce95): every card draws its one hook at its birth seam, so the cast at
    // the car's tip is 2157 cards, 0 hookless, 2157 hook-bearing (2159 / 16 / 2143 at lane 1), and total === npcTotal.
    // 2157 -> 2116 at STYLE-2-MERGE point 46 (the dual hat: the office face not minted where a house leads; 0 hookless still).
    // 2116 -> 2107 at STYLE-2-MERGE point 47 (the COHERENCE-AGREE re-dealt casts, -9 as on the lane's base; 0 hookless still).
    // 2107 -> 2149 at the close of the tail round, 2026-11-15 (TAIL-CLOSE-DOORS-4, the owner's word of 06:00 UTC: a face for every seat of power),
    // measured by this file's own corpus at the golden's tree 8c11f73ea; the hook total above reads 2147 (the hookless arm below is the law's, not re-taken).
    // 2149 -> 2147 at CLOSE-7 ANCHORS-4 (R24q, point 117), RE-KEYED BY IDENTITY: B1(i)'s desert metropolis hk-probe-metropolis-6, 75 -> 73 cards (the note above).
    // 2147 -> 2146 at point 119 B1(i)c-2 (7d8b79401b), RE-KEYED BY IDENTITY: the same town, two cards out and one in (the note above).
    expect(npcTotal, 'the NPC denominator must be a real corpus').toBe(2139); // RE-MEASURED 2026-12-26 (JOIN 7): 2140 -> 2139
    expect(hookless, 'hookless NPCs grew — a hook-bearing record is being dropped downstream').toBe(0);
    expect(hooklessAll.filter((x) => !isStandIn(x)).map((x) => x.id), 'every hookless card is a crisis stand-in').toEqual([]);
    expect([...standIns].sort(), 'the crisis stand-ins of this corpus (HK1: the exemption is not vacuous)').toEqual(['npc_temp_grain']);
    // 2026-12-23 (RUN 15; the forge's figures were set for the opening, 3d53e4737e to d4c98b156a): the plagued hamlet of this corpus (hamlet-2) has a healer of its own now. The healer's stand-in is
    // held on the lowest hamlet of the family that calls one in, hk-probe-hamlet-38: a stand-in by the same reading, and with no hook
    const healers = (genAt('hamlet', 38).npcs || []).filter((x) => x.id === 'npc_temp_healer');
    expect(healers.map((x) => [isStandIn(x), (x.plotHooks || []).length]), 'the healer who steps in, hookless by design (HK1)').toEqual([[true, 0]]);
    expect(npcTotal - standIns.length - hookless, 'a hook-bearing NPC was dropped (561 at every step of the rung-1 window; 2157 = the cast at the car\'s tip; 2116 at STYLE-2-MERGE point 46; 2107 at point 47; 2147 at the close of the tail round; 2145 at CLOSE-7 ANCHORS-4, B1(i)\'s desert metropolis; 2144 at point 119 B1(i)c-2, the same town)').toBe(2138); // 2026-12-26 (JOIN 7), with the cast
    expect(total, 'one plot hook per card (PEOPLE-3): the hook total is the cast').toBe(npcTotal - standIns.length);
  });

  test('pin:same-seed-survivors — the same seed draws the same hooks, forever', () => {
    const failures = collectSeedFailures(CORPUS_TIERS, (tier) => {
      const once = npcHooks(genAt(tier, 0));
      const twice = npcHooks(genAt(tier, 0));
      expect(once.length, `${tier}: a settlement with no hooks proves nothing`).toBeGreaterThan(0);
      expect(JSON.stringify(twice), `${tier}: same seed, different hooks`).toBe(JSON.stringify(once));
    });
    expectNoSeedFailures(failures, 'every tier replays its hooks byte-identically from its seed');
  });

  test('pin:independent-census — above-K beat repeats fell, counted from the RAW draws', () => {
    // The denominator is the settlement's OWN typed hooks, censused from the
    // persisted NPC arrays — never from a deduped or retained projection (the
    // self-referential-pin class). K mirrors HK-2's band table: 2 at city and
    // above, 1 below.
    let typed = 0;
    let overflow = 0;
    for (const s of corpus) {
      const k = ['city', 'metropolis'].includes(s.tier) ? 2 : 1;
      const counts = new Map();
      for (const text of npcHooks(s)) {
        const theme = themeOfText(text);
        if (theme === UNTYPED) continue;
        counts.set(theme, (counts.get(theme) || 0) + 1);
      }
      typed += [...counts.values()].reduce((a, b) => a + b, 0);
      overflow += [...counts.values()].reduce((n, c) => n + Math.max(0, c - k), 0);
    }
    const share = (overflow / typed) * 100;
    const diag = `above-K beat repeats ${overflow}/${typed} = ${share.toFixed(2)}% `
      + '(HK-3 measured 9.94% = 85/855; the pre-HK-3 base 1a820e8c measured 21.87% = 187/855; envelope ≤ 12%)';
    expect(typed, 'the census denominator must be a real corpus').toBeGreaterThan(500);
    // ⭐ RE-KEYED 2026-11-07, PEOPLE-1 CAST: the cast is ~3.6× the rung roster against the SAME hook pools (M-4:
    // no new prose until W7 HOOKS), so the above-K share is the pools' exhaustion, measured at the lane's tip:
    // 2077/3143 = 66.08%. The envelope of ≤ 12% was HK-3's claim over the old census and is NOT the claim here;
    // the pin is the measured figure, so a move either way is seen, and W7 HOOKS re-keys it downward.
    expect(share, diag).toBeLessThanOrEqual(ABOVE_K_SHARE_AT_TIP);
    // NON-VACUITY: the pools are smaller than the settlements that draw from
    // them, so some overflow ALWAYS survives. An envelope met by a corpus with
    // nothing to measure would be worthless.
    expect(overflow, 'no overflow at all — this envelope would be vacuous').toBeGreaterThan(0);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// CS-A1 (gen-1a) — the no-replacement TELL/SPEECH draw.
//
// §72.3 refuses a pure-function pin for this defect, and rightly: drawUnique is
// already pinned as a function above. What was never pinned is the REGISTRY
// FILLING ACROSS A WHOLE SETTLEMENT'S NPC POPULATION — the accumulator. A pin
// that only inspected the finished roster would pass against a registry that
// stopped accumulating partway, which is why arm 1 walks every PREFIX.
//
// Measured at base eab6eba0 over 240 settlements (6 tiers × 40 seeds):
//   settlements repeating a tell    120/240 -> 0   (metropolis 40/40 -> 0)
//   settlements repeating a speech  128/240 -> 0   (metropolis 40/40 -> 0)
//   seeds shifting their roll total   0/32           rosters resized 0/240
//   corpus-wide field delta          personality.tell + .speech ONLY
// ─────────────────────────────────────────────────────────────────────────────
/** 2026-11-07 PEOPLE-1 CAST: the two figures the cast moved, measured by this file's own corpus at the lane's tip. */
// W7 HOOKS (2026-11-07, WAVE-RULINGS item 15): 119 -> 0. The person hook pool BY TITLE (data/personHooksByTitle.js) is
// walked first when a card's drawn line is already held, so the exhaustion residual is cured; the total is unchanged.
const HOOK_DUPLICATES_AT_TIP = 0; // was 119 at // PEOPLE-3 HOOKS (0f930ce95): 1335 -> 119, one hook per card. MEASURED at the lane's tip by this file's own corpus (the arm's received value): the pools' exhaustion by a 3.6× cast, W7 HOOKS' debt
const ABOVE_K_SHARE_AT_TIP = 66.1;

describe('CS-A1 draws — the tell/speech registry accumulates across the population', () => {
  test('pin:tell-speech-accumulator — no repeat at EVERY prefix, while the pool can still supply one', () => {
    // A metropolis is the worst case: ~18 NPCs against 30-entry pools, where the
    // birthday bound made a base collision near-certain (40/40 metropolises).
    const s = genAt('metropolis', 0);
    // 2026-11-07 PEOPLE-1 CAST: the stored roster is re-sorted by relevance (npcStructure.js), while the cast is DRAWN
    // in roster order (one card per face-bearing house, people/representatives.js) — the prefix below must be the
    // DRAW order, so the cards are put back in the order of their house on the roster (the mints last, as drawn).
    const houseIndex = new Map((s.institutions || []).map((h, i) => [String(h?.name || ''), i]));
    const drawOrder = (n) => (n.institution?.kind === 'house' ? (houseIndex.get(String(n.institution.key)) ?? 1e6) : 1e6 + 1);
    const npcs = (s.npcs || []).filter((n) => n && n.personality).sort((a, b) => drawOrder(a) - drawOrder(b));
    expect(npcs.length, 'a metropolis with no NPCs would make this pin vacuous').toBeGreaterThan(2);

    // Pool sizes are READ, never written as literals — the cure's whole claim is
    // relative to the authored pool, so a pool edit must move this pin's bound
    // rather than silently invalidate it.
    for (const [field, pool] of [['tell', MANNERISMS], ['speech', SPEECH_PATTERNS]]) {
      const drawn = npcs.map((n) => n.personality[field]).filter(Boolean);
      expect(drawn.length, `${field}: no ${field} values drawn at all`).toBeGreaterThan(2);
      // THE ACCUMULATOR ARM. k = 2..n, so a registry that fills for the first few
      // NPCs and then stops reds here even though the full roster might not.
      for (let k = 2; k <= drawn.length; k += 1) {
        const prefix = drawn.slice(0, k);
        if (prefix.length > pool.length) break; // past exhaustion a repeat is unavoidable BY DESIGN
        expect(
          new Set(prefix).size,
          `${field}: the first ${k} draws repeat while the ${pool.length}-entry pool could still supply a fresh one`,
        ).toBe(prefix.length);
      }
    }
  });

  test('pin:tell-speech-negative-control — with no registry the same draw repeats', () => {
    // NON-VACUITY. generateReligionType reached with no registry is exactly the
    // pre-cure code path (a plain seeded pick with replacement), so this arm
    // reproduces the defect the arm above asserts is gone. Without it, arm 1
    // would pass against a pool that simply never collides.
    const DRAWS = MANNERISMS.length; // 30 draws from a 30-entry pool, with replacement
    const seen = { tell: new Set(), speech: new Set() };
    let tellDrawn = 0;
    let speechDrawn = 0;
    const state = countingRng('cs-a1-negative-control');
    for (let i = 0; i < DRAWS; i += 1) {
      const r = generateReligionType(); // NO registry — the degraded path :82 documents
      if (r.tell) { seen.tell.add(r.tell); tellDrawn += 1; }
      if (r.speech) { seen.speech.add(r.speech); speechDrawn += 1; }
    }
    expect(state.rolls, 'the control must actually have drawn').toBeGreaterThan(0);
    expect(tellDrawn, 'no tells drawn — the control would be vacuous').toBe(DRAWS);
    expect(speechDrawn, 'no speech drawn — the control would be vacuous').toBe(DRAWS);
    // With replacement over a 30-entry pool, 30 draws collide with overwhelming
    // probability; the seed is fixed, so this is a fact about THIS run, not a
    // probabilistic hope.
    expect(
      seen.tell.size < tellDrawn || seen.speech.size < speechDrawn,
      'the registry-less path drew no duplicate at all — the accumulator pin above would be vacuous',
    ).toBe(true);
  });

  test('pin:tell-speech-roll-budget — threading the registry costs and saves ZERO rolls', () => {
    // HK-LAW-6 at the two new draw sites. drawUnique spends exactly one _rng() in
    // every arm and pick() spends exactly one _roll(), so the swap must be
    // roll-for-roll identical — the property that keeps 0 of 32 corpus seeds from
    // shifting their total. ⛔ A future secrets wiring must red THIS arm.
    const DRAWS = MANNERISMS.length + 4; // deliberately past exhaustion, crossing every arm
    const run = (withRegistry) => {
      const state = countingRng('cs-a1-roll-budget');
      const reg = withRegistry ? { tells: new Set(), speech: new Set() } : undefined;
      const drawn = [];
      for (let i = 0; i < DRAWS; i += 1) {
        drawn.push(drawUnique(MANNERISMS, reg?.tells));
        drawn.push(drawUnique(SPEECH_PATTERNS, reg?.speech));
      }
      return { rolls: state.rolls, drawn };
    };
    const bare = run(false);
    const registered = run(true);
    expect(bare.rolls, 'the registry-less path spends one roll per draw').toBe(DRAWS * 2);
    expect(registered.rolls, 'the registry must not add or save a single roll').toBe(bare.rolls);
    // GUARD-THE-GUARD: equal budgets mean nothing if the two runs chose alike.
    // anchored: both arrays are pinned to the exact length DRAWS * 2 on the line
    // below, so neither can be empty or undefined when this inequality is read.
    expect(registered.drawn).toHaveLength(bare.drawn.length);
    expect(registered.drawn).not.toEqual(bare.drawn);
  });
});
