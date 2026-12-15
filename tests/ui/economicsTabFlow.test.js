/**
 * @vitest-environment jsdom
 *
 * economicsTabFlow.test.js — M6d FLOW-DERIVED ECONOMICS, the EconomicsTab thread.
 *
 * The tab reads the owning campaign's worldState from the store (the RumorsTab
 * store-selector pattern) and projects the arrivals tally through the marker-gated
 * selector. Proves:
 *   - DORMANT (no campaign / no tally) ⇒ the tab renders WITHOUT the "Live Trade
 *     Flow" section (byte-identical to today);
 *   - FLOW PRESENT (a campaign carrying a tradeFlow ledger) ⇒ the additive live-flow
 *     section renders BESIDE the generation baseline (which still renders).
 */
import React from 'react';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';
import { pricesMoved } from '../../src/components/new/tabs/MarketPricesSection.jsx';
import { expectAbsentWithAnchor, expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';
import { drawnMembers } from '../helpers/drawnProse.js';
import { crisisDimensionsOf } from '../../src/domain/crisis/crisisFacts.js';
import { deskFactsOf } from '../../src/domain/facts/factsAnswered.js'; // SURVEY S-B: the desks' door (`place debt` is answered there only)
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { useStore } from '../../src/store/index.js';

/**
 * ⭐⭐ THE DESK OVERRIDE, AND WHY THE ARMS AT THE END OF THIS FILE NEED ONE.
 *
 * The stand-down `DeskLines` performs is INVISIBLE unless a position draws TWO lines whose
 * second OPENS on the settlement's name, and on this file's fixture only ONE of the five
 * economy positions does. Review 10 measured the consequence: the arm that drives all five
 * "renders its WOVEN paragraph" compared the DOM against `weaveBlock`'s own output, and for
 * four of them `weaveBlock` returns the lone line VERBATIM — so the comparison held with the
 * props and without them. A structural claim, asserted vacuously.
 *
 * ⛔ AND A BETTER FIXTURE CANNOT FIX IT, which is why the desk is overridden rather than the
 * settlement re-shaped. WHICH variant a pool draws is a function of the seed, so an arm built
 * from the corpus would prove nothing today and would start proving something on a seed
 * nobody chose. The rungs are HAND-BUILT instead — the `dossierMountRegistry` idiom
 * (`warFaithDeskFlow.test.js`) — and pushed through the REAL call sites by intercepting the
 * one function every one of these tabs reads its desk from.
 *
 * ⚠ IT IS A PASSTHROUGH UNTIL A TEST ASKS FOR IT. `current` is null for every other arm in
 * this file, so they run against the shipped desk exactly as before; and the public-dossier
 * gate is honoured even while overridden, so the §885.3 arms cannot be softened by it.
 */
const deskOverride = vi.hoisted(() => ({ current: null }));
vi.mock('../../src/components/new/economyDeskRead.js', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    economyDeskRead: (settlement, options = {}) => (
      deskOverride.current && !options.publicDossier
        ? deskOverride.current
        : actual.economyDeskRead(settlement, options)
    ),
  };
});

const e = React.createElement;

const ECO = {
  prosperity: 'modest', economicComplexity: 'a market town', tradeAccess: 'road',
  primaryImports: ['Wrought iron'], primaryExports: ['Timber'],
  tradeDependencies: [{ resource: 'iron', severity: 'critical' }],
  activeChains: [], incomeSources: [],
};
const SETTLEMENT = { id: 'forge_town', name: 'Forge Town', economicState: ECO };

const initialCampaigns = useStore.getState().campaigns;
afterEach(() => {
  cleanup();
  deskOverride.current = null;
  useStore.setState({ campaigns: initialCampaigns });
});

describe('EconomicsTab M6d thread', () => {
  test('DORMANT: no campaign in the store ⇒ no Live Trade Flow section (baseline only)', () => {
    useStore.setState({ campaigns: [] });
    const { container } = render(e(EconomicsTab, { economicState: ECO, settlement: SETTLEMENT, saveId: 'forge_town' }));
    // anchored: the same render is proven live on the next line (the "modest" prosperity header).
    expect(container.textContent).not.toContain('Live trade flow');
    // The generation baseline still renders (prosperity header).
    expect(container.textContent).toContain('modest');
  });

  test('FLOW PRESENT: a campaign carrying a tradeFlow tally ⇒ the additive live-flow section renders', () => {
    useStore.setState({
      campaigns: [{
        id: 'c1', settlementIds: ['forge_town'],
        worldState: { tick: 6, spatialLedgers: { tradeFlow: { forge_town: { in: 2, out: 1, lastTick: 6 } } } },
      }],
    });
    const { container } = render(e(EconomicsTab, { economicState: ECO, settlement: SETTLEMENT, saveId: 'forge_town' }));
    expect(container.textContent).toContain('Live trade flow');
    // The generation baseline is UNTOUCHED beside it.
    expect(container.textContent).toContain('modest');
  });

  test('a CHOKED trade-dependent town surfaces the shortage reading', () => {
    useStore.setState({
      campaigns: [{
        id: 'c1', settlementIds: ['forge_town'],
        worldState: { tick: 6, spatialLedgers: { tradeFlow: { forge_town: { in: 0.1, out: 0.05, lastTick: 6 } } } },
      }],
    });
    const { container } = render(e(EconomicsTab, { economicState: ECO, settlement: SETTLEMENT, saveId: 'forge_town' }));
    expect(container.textContent).toContain('Trade choked');
  });

  test('does not throw when saveId is absent (falls back to settlement.id, no store campaign)', () => {
    useStore.setState({ campaigns: [] });
    expect(() => render(e(EconomicsTab, { economicState: ECO, settlement: SETTLEMENT }))).not.toThrow();
  });
});

/**
 * ── THE PUBLIC GATE (O2GATE, §885.3) ────────────────────────────────────────────────
 * §885.2/§885.3 rule that the conservative PAID-SURFACE default is `publicDossier ⇒ no
 * state prose`. The economy desk did not implement it: `OutputContainer` computed
 * `publicDossier` and never handed it to the tab, so the anonymous gallery dossier
 * (`PublicDossierView` mounts `OutputContainer` readOnly with NO saveId) drew the corpus
 * sentences for free.
 *
 * TWO mounts carry a `sentence` rung, not one — `economics.prosperityHeader` (DS-ECO-1,
 * drawn in EconomicsGlance) and `economics.foodSecurity` (DS-ECO-9, drawn here) — so the
 * gate is placed at the single DRAW that feeds both, and both are asserted below.
 *
 * Each arm asserts BOTH DIRECTIONS on the SAME settlement, so it cannot pass vacuously:
 * a settlement that simply had nothing to say would fail the non-public half.
 */
const HERE = dirname(fileURLToPath(import.meta.url));
const ROUTER_SRC = join(HERE, '../../src/components/OutputContainer.jsx');

/**
 * A town whose state genuinely DRAWS both sentence mounts. `Comfortable` is on the
 * prosperity ladder (an OFF-ladder spelling ranks -1 and draws nothing, which is why the
 * M6d fixture above — `prosperity: 'modest'` — never caught the leak), and the food
 * balance carries a real DEFICIT so the Food Security section is `defaultOpen` and its
 * mount is actually in the DOM rather than behind a collapsed header.
 */
const SPEAKING = {
  // Both pins below are LIVENESS ANCHORS on a DRAWN member of a pool, and which member a pool
  // draws is a function of this `_seed` (`stateProseKernel.js` `drawVariant`) — which is why
  // car 8a-1's index-stable draw moved DS-ECO-9's member without moving one byte of the
  // corpus, the desk or the gate this file exists to prove, and why car 8a-12 had to search
  // this seed. Since car 8a-13 both anchors are COMPUTED from this seed through the shipped
  // read path (`tests/helpers/drawnProse.js`), so the seed is no longer load-bearing and the
  // next draw change moves the member and the anchor together. `id` and `saveId` stay
  // `forge_town`; since point 124 the draw keys on the id first (`pickKeyOf`), and the anchors are drawn on that same key.
  id: 'forge_town', name: 'Forge Town', _seed: 'forge_town-b', tier: 'town',
  economicState: {
    prosperity: 'Comfortable', economicComplexity: 'a market town', tradeAccess: 'road',
    situationDesc: 'The market square keeps its hours.',
    activeChains: [], incomeSources: [], institutionalServices: [],
    foodSecurity: { label: 'Deficit', stockpile: {} },
  },
  economicViability: {
    metrics: {
      foodBalance: {
        dailyProduction: 600, dailyNeed: 1000, deficit: 400, surplus: 0,
        importCoverage: 0, rawDeficit: 400, agricultureModifier: 1,
      },
    },
  },
};

/**
 * The DS-ECO-1 header sentence and the DS-ECO-9 food-security sentence this town draws,
 * computed through the shipped read path at this fixture's seed (car 8a-13).
 *
 * ⚠ THE BAG IS THE ECONOMY DESK'S ONE SHARED BAG, and only two of its seams have a fill on
 * this town: `{settlement}` and `{access}` (`ACCESS_NOUN.road`). `{complexity}` is UNFILLED
 * because `COMPLEXITY_NOUN` is keyed on the producer's eleven display strings and this
 * fixture's `'a market town'` is not one of them — which is the desk's own §0c-3 refusal, and
 * dropping the variants that name it is what makes this pool's draw what it is.
 */
const ECO_SLOTS = Object.freeze({ settlement: 'Forge Town', access: 'road' });
const { HEADER_SENTENCE, FOOD_SENTENCE } = drawnMembers({
  HEADER_SENTENCE: { blockId: 'DS-ECO-1', poolKey: 'COMBINATION C3: the middle rungs' },
  FOOD_SENTENCE: { blockId: 'DS-ECO-9', poolKey: 'DEFICIT' },
  // F12 CRISIS-BLIND (2026-11-04): DS-ECO-1 partitions by the crisis dimensions, which the desk
  // answers at its entry from the stress record; this town carries none, so the spec answers the same.
  // CENSUS-3c unit 4 (e3295d168): DS-ECO-1's pools now declare fact atoms (and C3 is crisis-scoped),
  // which the kernel reads against `facts` fail-closed — so the spec hands in the desks' facts (`deskFactsOf(SPEAKING)`),
  // exactly what the desk hands in at its entry (`economyStateProse.js` → `factsAnswered`). RE-POINTED (SURVEY S-B, ruled S-B-1):
  // `place debt` is answered at that door only, and plain `factsOf` answers it UNKNOWN, so C3's lines that declare it refused.
}, {
  leaf: 'economy', seed: pickKeyOf(SPEAKING, SPEAKING._seed), slots: ECO_SLOTS,
  dimensions: crisisDimensionsOf(SPEAKING), facts: deskFactsOf(SPEAKING),
});

describe('THE PUBLIC GATE — the economy desk stays silent on a public dossier', () => {
  test('a PUBLIC dossier draws ZERO state-prose sentences, and the SAME town drawn non-public draws BOTH', () => {
    useStore.setState({ campaigns: [] });
    // Direction 1 — the private dossier SPEAKS. Captured BEFORE cleanup: the container's
    // textContent empties when the tree unmounts, so reading it later would make the
    // liveness anchor below assert against an empty string.
    const priv = render(e(EconomicsTab, { settlement: SPEAKING, saveId: 'forge_town', publicDossier: false }));
    const privText = priv.container.textContent;
    cleanup();
    // Direction 2 — the SAME town on a public dossier says NOTHING from the corpus.
    const pub = render(e(EconomicsTab, { settlement: SPEAKING, saveId: null, publicDossier: true }));
    const pubText = pub.container.textContent;
    // Each sentence is proved PRESENT privately and ABSENT publicly in ONE anchored act. A
    // public render that silently produced nothing now reds on the liveness anchor instead
    // of passing a bare exclusion (tests/helpers/anchoredNegatives.js).
    expectPresentThenAbsent(privText, pubText, HEADER_SENTENCE, 'public dossier gate: the DS-ECO-1 header sentence');
    expectPresentThenAbsent(privText, pubText, FOOD_SENTENCE, 'public dossier gate: the DS-ECO-9 food-security sentence');
  });

  test('the gate removes ONLY the corpus sentences — every datum tile survives, and the legacy lead has LEFT', () => {
    useStore.setState({ campaigns: [] });
    const { container } = render(e(EconomicsTab, { settlement: SPEAKING, saveId: null, publicDossier: true }));
    // RE-KEYED BY CAUSE (SW-B7b, STYLE-RULINGS-2 B10(a)): the generator's `situationDesc` was the
    // public lead only because the desk was silent there. The shared page now prints the owner's
    // shipped DS-ECO-1 draw, and an UNSTAMPED record (this one) prints silence, never the legacy
    // line (no owner view reached it: 0 of 300 towns). The tiles below anchor the render.
    expectAbsentWithAnchor(container.textContent, 'The market square keeps its hours.', 'lbs/day', 'the legacy situationDesc lead');
    // The glance tiles and their sub-lines are untouched.
    expect(container.textContent).toContain('Comfortable');
    expect(container.textContent).toContain('a market town');
    expect(container.textContent).toContain('Food');
    expect(container.textContent).toContain('lbs/day');
    // And the tab's OWN arithmetic readout below the balance bar is untouched.
    // re-keyed by identity at SW-B6 (2026-11-09, STYLE-RULINGS-2 B6): the narrative is in words, its residual figure
    // moved to the stat line's "Short:" label (ODQ §934.15/§934.20's sum still closes there).
    expect(container.textContent).toMatch(/Short[\d,]+/);
  });

  /**
   * ODQ §934.15, the chair's second ruling — THE NARRATIVE UNDER THE BAR MUST NOT
   * STATE AN ARITHMETIC THAT DOES NOT CLOSE. Three states, three arms, and each
   * fixture is chosen so the numbers the tab prints can be recomputed from it.
   *
   * ⛔ NO NEW INTERPOLATED FIGURE REACHES THIS PROSE, and no frozen row moved to
   * build it: the prose-numerics law refuses a new numeral in reader prose, and
   * `tests/lint/.prose-numerics-baseline.json` pins EconomicsTab.jsx:542/544/545/546
   * by path + line + category + snippet. The magic clauses are number-free and land
   * past the 237-character truncation on 542 and 544, and the balanced branch wraps
   * the surplus template without touching its bytes, so the live census is 224 rows
   * at base and 224 at tip with 0 added and 0 removed — measured, not assumed.
   */
  const withFood = (foodBalance) => ({
    ...SPEAKING,
    economicViability: { metrics: { foodBalance } },
  });

  test('a gap the town does not close itself is never called a surplus', () => {
    useStore.setState({ campaigns: [] });
    // Production short of need, the whole gap carried by imports: deficit 0 AND
    // surplus 0. The tab used to fall through to the surplus template and print
    // "Agricultural surplus of 0% above daily needs." to a town that does not feed
    // itself — while the tile beside it already computed the word "Balanced".
    const { container } = render(e(EconomicsTab, {
      settlement: withFood({ dailyProduction: 800, dailyNeed: 1000, deficit: 0, surplus: 0, importCoverage: 200, rawDeficit: 200, agricultureModifier: 1 }),
      saveId: null, publicDossier: true,
    }));
    // ⭐ THE FOOD SECTION OPENS ON EVERY TOWN (UX consolidation 2026-10-30, T2-1: the Food
    // tile was cut and this section is the food fact's one home). It used to be
    // `defaultOpen={!!fb.deficit}`, which hid this very narrative from every fed town
    // until the reader opened it; the sentence is now on first paint with no click.
    // re-keyed with the line's rewrite (W1 ECO second seat, the owner's style law of 2026-11-07); the claim kept: met, nothing spare.
    expect(container.textContent).toContain("What is grown here and brought in covers each day's food, with nothing to spare against a bad year.");
    // The sentence above is read out of this very render, so the exclusion below
    // measures the wording rather than an empty tree. // anchored: positive toContain on this same textContent
    expect(container.textContent).not.toContain('Agricultural surplus of');
  });

  test('the three-clause deficit sentence closes, because magic no longer covers the gap in silence', () => {
    useStore.setState({ campaigns: [] });
    // 600 produced against 1000 needed is a 400 lb gap; imports carry 200 of it and
    // magic 80, leaving 120 — twelve per cent of need. Read without the magic
    // clause, "covers 60%" and "imports cover 50% of the gap" read out to a 20%
    // residual beside a printed 12%, which is the defect.
    const fb = { dailyProduction: 600, dailyNeed: 1000, deficit: 120, deficitPercent: 12, surplus: 0, importCoverage: 200, magicFoodOffset: 80, rawDeficit: 400, agricultureModifier: 1 };
    const { container } = render(e(EconomicsTab, { settlement: withFood(fb), saveId: null, publicDossier: true }));
    const text = container.textContent;
    // re-keyed by identity at SW-B6 (2026-11-09, STYLE-RULINGS-2 B6): the sentence says it in WORDS (60% grown,
    // half the gap by trade, 12% short), and every FIGURE sits in the stat line, the label row above it.
    expect(text).toContain('Forge Town grows about three parts in five of what it needs, and carts bring in about half the rest.'); // re-keyed by identity at W2-C-LEAVES-5 (item 3's bands: 600 of 1,000 is about three parts in five, not two in three)
    expect(text).toContain('Some households still go short, and a bad season would leave more of them hungry.');
    // ODQ §934.20 — the magic clause still speaks; its figure is the stat line's, beside the residual, so a
    // reader adds production, imports, provision and the shortfall in one row and lands on the need. The
    // fixture names no channel, so the neutral word stands rather than a guessed adjective.
    expect(text).toContain('Magical provision makes up less than a fifth of what it needs.'); // re-keyed by identity at W2-C-LEAVES-5 (item 3: the provision states its own share, 80 of 1,000)
    expect(text).toContain(`By magical provision${fb.magicFoodOffset}`);
    expect(text).toContain(`Short${fb.deficit}`);
    expect(text).not.toContain('of the food people need'); // anchored: the words sentence is pinned PRESENT above
    // The arithmetic the three clauses plus the magic clause now describe.
    expect((fb.dailyNeed - fb.dailyProduction - fb.importCoverage - fb.magicFoodOffset) / fb.dailyNeed * 100)
      .toBe(fb.deficitPercent);
  });

  test('the magic clause is silent when no magic closes the gap, and speaks on the import-less branch', () => {
    useStore.setState({ campaigns: [] });
    // Same gap, carried by trade alone: the clause must not appear.
    const mundane = render(e(EconomicsTab, {
      settlement: withFood({ dailyProduction: 600, dailyNeed: 1000, deficit: 200, deficitPercent: 20, surplus: 0, importCoverage: 200, rawDeficit: 400, agricultureModifier: 1 }),
      saveId: null, publicDossier: true,
    })).container.textContent;
    expect(mundane).toContain('Many households go short, and a bad season would bring real hunger.'); // re-keyed by identity at SW-B6 (2026-11-09): the 20% in words; the figure is the stat line's
    expect(mundane).toContain('Short200');
    // anchored: the deficit sentence is pinned PRESENT on this same `mundane` payload one line above
    expect(mundane).not.toContain('comes by');
    cleanup();
    // A severed route takes the OTHER branch — "No trade brings food in here, and X% …" — where the
    // same silence understated the gap: 40% of need is missing and magic closes half.
    const severed = render(e(EconomicsTab, {
      settlement: withFood({ dailyProduction: 600, dailyNeed: 1000, deficit: 200, deficitPercent: 20, surplus: 0, rawDeficit: 400, magicFoodOffset: 200, agricultureModifier: 1 }),
      saveId: null, publicDossier: true,
    })).container.textContent;
    expect(severed).toContain('No food comes into Forge Town by trade. Magical provision makes up about a fifth of what it needs. Many households go short'); // re-keyed by identity at SW-B6 (2026-11-09): words in the sentence, figures in the stat line; again at W2-C-LEAVES-5 (item 3: the provision states its own share, 200 of 1,000)
    expect(severed).toContain('By magical provision200');
    expect(severed).toContain('Short200');
  });

  /**
   * ODQ §934.15 — "make sure that the food deficit math and the band visual are
   * correct". The balance bar is the band visual on this tab, and a bar drawn from
   * a different number than the sentence beside it is the defect class this pins:
   * the filled run IS production ÷ need, the figure the readout states, and the
   * blue import run that sits on top of it IS the imported quantity against the
   * same need — never a share of the gap, which would overrun the track.
   */
  test('the food balance bar is drawn from the same arithmetic the readout states', () => {
    useStore.setState({ campaigns: [] });
    const { container } = render(e(EconomicsTab, { settlement: SPEAKING, saveId: null, publicDossier: true }));
    const fb = SPEAKING.economicViability.metrics.foodBalance;
    // The track is the only 10px-high bar on the tab; its first child is the
    // production run. Addressing it by geometry keeps the pin off class names the
    // tab does not carry.
    const track = [...container.querySelectorAll('div')]
      .find((node) => node.style.height === '10px' && node.style.position === 'relative');
    expect(track, 'the food balance track did not render').toBeTruthy();
    const production = track.firstElementChild;
    expect(production.style.width).toBe(`${Math.round((fb.dailyProduction / fb.dailyNeed) * 100)}%`);
    expect(production.style.width).toBe('60%'); // 600 / 1000 — the ratio, spelled out
    // The readout's own percentage is the residual share of NEED, and it is the
    // one the dossier model publishes rather than a second derivation.
    expect(container.textContent).toContain(`Short: ${fb.deficit} lbs/day`); // re-keyed by identity at SW-B6 (2026-11-09): the residual is the stat line's label now, the sentence says it in words
  });

  /**
   * ODQ §934.20 — THE PICTURE AND THE FIGURE ARE FED FROM ONE FIELD, in the owner's own
   * numbers. The bar drew production and imports and stopped, so the THIRD channel the
   * record credits — `foodBalance.magicFoodOffset`, the druidic/divine/arcane provision
   * the writer applies to what trade leaves uncovered — fell into the undrawn tail: a
   * world at 773 of 1,014 lb/day with 169 imported drew a 7% tail beside a sentence
   * stating a 4% residual. Both were honest about their own arithmetic; only one of them
   * could be true of the settlement.
   *
   * ⛔ THE PIN IS THE SUM, not three separate widths. A per-run assertion passes on a bar
   * whose runs are individually right and collectively wrong, which is exactly the state
   * this car found. So the runs are read off the rendered track, pinned to the record's
   * own channels, and their complement is pinned to the number the sentence prints.
   */
  const FOOD_TRACK = (container) => [...container.querySelectorAll('div')]
    .find((node) => node.style.height === '10px' && node.style.position === 'relative');
  const RUN_WIDTHS = (track) => [...track.children].map((node) => Number(node.style.width.replace('%', '')));

  test("the bar draws every channel the record credits, and its tail is the residual the sentence states", () => {
    useStore.setState({ campaigns: [] });
    // 1,014 lb/day needed against 773 grown: a 241 lb gap. Trade lands 169 of it and a
    // divine provision closes 31 more, leaving 41 lb uncovered — 4% of need, which is
    // what `deficitPercent` carries and what every surface prints.
    const fb = {
      dailyProduction: 773, dailyNeed: 1014, deficit: 41, deficitPercent: 4, surplus: 0,
      importCoverage: 169, magicFoodOffset: 31, rawDeficit: 241, agricultureModifier: 1,
      magicFoodNote: 'Divine provision supplements food shortfall',
    };
    const { container } = render(e(EconomicsTab, { settlement: withFood(fb), saveId: null, publicDossier: true }));
    const track = FOOD_TRACK(container);
    expect(track, 'the food balance track did not render').toBeTruthy();
    const runs = RUN_WIDTHS(track);
    // Production, trade, magical provision — each run the share of NEED its own label states.
    expect(runs).toEqual([76, 17, 3]);
    expect(runs[0]).toBe(Math.round((fb.dailyProduction / fb.dailyNeed) * 100));
    expect(runs[1]).toBe(Math.round((fb.importCoverage / fb.dailyNeed) * 100));
    // THE TAIL IS THE SENTENCE'S OWN NUMBER. This is the owner's finding, as an equation.
    expect(100 - runs.reduce((sum, run) => sum + run, 0)).toBe(fb.deficitPercent);
    // The runs TILE: each starts where the last ended, so nothing is drawn twice and no
    // beige shows between two channels that are both credited.
    expect([...track.children].slice(1).map((node) => node.style.left)).toEqual(['76%', '93%']);

    const text = container.textContent;
    // The label under the bar names the channel in the "+ 169 imported" idiom...
    expect(text).toContain(`+ ${fb.importCoverage} imported`);
    expect(text).toContain(`+ ${fb.magicFoodOffset} by divine provision`);
    // ...and the label row states every figure the reader needs to close the arithmetic:
    // 773 grown, + 169 imported, + 31 by provision, need 1,014, short 41 — 241 − 169 − 31 = 41.
    // re-keyed by identity at SW-B6 (2026-11-09, STYLE-RULINGS-2 B6): the sentence says the same in words.
    expect(text).toContain(`Short: ${fb.deficit} lbs/day`);
    expect(text).toContain('Forge Town grows about three parts in four of what it needs, and carts bring in about three parts in four of the rest.'); // re-keyed by identity at W2-C-LEAVES-5 (item 3's bands: 169 of the 241 gap is not "most")
    expect(text).toContain('Divine provision makes up less than a fifth of what it needs. A few households still go short'); // re-keyed by identity at W2-C-LEAVES-5 (item 3: 31 of 1,014)
    expect(fb.rawDeficit - fb.importCoverage - fb.magicFoodOffset).toBe(fb.deficit);
  });

  test('a gap carried by trade alone draws no magic run and names no channel', () => {
    useStore.setState({ campaigns: [] });
    // The same world without a magical channel: the whole covered gap is trade's, and
    // the tail is the larger residual that follows. A magic run drawn here would be a
    // channel the record does not credit.
    const fb = {
      dailyProduction: 773, dailyNeed: 1014, deficit: 72, deficitPercent: 7, surplus: 0,
      importCoverage: 169, rawDeficit: 241, agricultureModifier: 1,
    };
    const { container } = render(e(EconomicsTab, { settlement: withFood(fb), saveId: null, publicDossier: true }));
    const runs = RUN_WIDTHS(FOOD_TRACK(container));
    expect(runs).toEqual([76, 17]);
    expect(100 - runs.reduce((sum, run) => sum + run, 0)).toBe(fb.deficitPercent);
    // The channel is named nowhere — anchored on the import chip, which travels the same
    // label row and would vanish under the same drift.
    expectAbsentWithAnchor(container.textContent, 'provision', `+ ${fb.importCoverage} imported`, 'no magic credited');
  });

  /**
   * ODQ §934.23 — AUTHORED TEXT IS NEVER CLAMPED ON THE DOSSIER. The revenue rows carried
   * `overflow:hidden` + `textOverflow:ellipsis` + `whiteSpace:nowrap` on the source AND its
   * description inside a 210px desktop side column, so every desktop reader got "Payments in
   * kind or coin from tenant farmers;…" and never the clause that says what it means. The
   * 2026-09-18 car had already cured the PHONE by stacking the row; this arm pins the cure at
   * BOTH widths, because the defect was never a width — it was a clamp on a written sentence.
   *
   * ⚠ THE VIEWPORT IS ONE CONTROLLED SOURCE. `hooks/useIsMobile.js` caches a MODULE-LEVEL
   * store per breakpoint, so replacing `window.matchMedia` with a fresh mock cannot reach a
   * store already built (the finding recorded at dossierPhoneFloorAllViews.test.jsx:145). The
   * helper below is ONE MediaQueryList-shaped object whose `matches` is a live getter, and it
   * NOTIFIES the store's own listener on flip — which is what carries the new width in.
   */
  const viewport = { matches: false, listeners: new Set() };
  const atWidth = (matches) => {
    viewport.matches = matches;
    if (!window.matchMedia?.SF_ECON_CONTROLLED) {
      const mock = vi.fn((query) => ({
        media: query,
        get matches() { return viewport.matches; },
        addEventListener: (_t, fn) => viewport.listeners.add(fn),
        removeEventListener: (_t, fn) => viewport.listeners.delete(fn),
        addListener: (fn) => viewport.listeners.add(fn),
        removeListener: (fn) => viewport.listeners.delete(fn),
      }));
      mock.SF_ECON_CONTROLLED = true;
      window.matchMedia = mock;
    }
    for (const fn of viewport.listeners) fn({ matches });
  };

  // Eighty characters exactly — the length the owner's screenshot was cut at.
  const LONG_DESC = 'Payments in kind or coin from tenant farmers; the primary revenue at this scale.';
  const WITH_INCOME = {
    ...SPEAKING,
    economicState: {
      ...SPEAKING.economicState,
      incomeSources: [{ source: 'Agricultural Rents', percentage: 46, desc: LONG_DESC }],
    },
  };

  test('the revenue description renders WHOLE, with no clamp, at desktop and at phone width', () => {
    expect(LONG_DESC.length).toBe(80);
    for (const mobile of [false, true]) {
      useStore.setState({ campaigns: [] });
      atWidth(mobile);
      const { container } = render(e(EconomicsTab, { settlement: WITH_INCOME, saveId: null, publicDossier: true }));
      const where = mobile ? 'phone' : 'desktop';
      // THE WHOLE SENTENCE IS IN THE DOM. An ellipsis is painted by CSS, so the old markup
      // would have satisfied a textContent check — which is why the clamp is asserted absent
      // from the style of every element in the same breath.
      expect(container.textContent, `${where}: the description is not rendered whole`).toContain(LONG_DESC);
      expect(container.textContent, `${where}: the source name is not rendered whole`).toContain('Agricultural Rents');
      const clamped = [...container.querySelectorAll('*')]
        .filter((node) => node.style?.textOverflow === 'ellipsis' || node.style?.webkitLineClamp);
      // anchored: the two positive assertions above read this very container, so an empty
      // clamp list measures the markup rather than a tree that failed to render.
      expect(clamped.map((n) => n.textContent.slice(0, 40)), `${where}: a clamp survives`).toEqual([]);
      // ONE LINE, NOT TWO COLUMNS: the title and the description share a parent, which is the
      // gazetteer shape the owner asked for and the thing a re-split would break.
      const line = [...container.querySelectorAll('div')]
        .find((node) => node.textContent === `Agricultural Rents ${LONG_DESC}`);
      expect(line, `${where}: the title and the description are not one running line`).toBeTruthy();
      cleanup();
    }
    atWidth(false);
  });

  test('the ROUTER threads the public condition — OutputContainer hands publicDossier to the tab', () => {
    const router = readFileSync(ROUTER_SRC, 'utf8');
    // The condition is still computed where it always was...
    expect(router).toContain('const publicDossier = readOnly && !saveId;');
    // ...and the economics route now actually PASSES it. Without this line the render
    // arms above would pass while the live gallery dossier still leaked.
    const economicsCase = router.split('\n').find((l) => l.includes("case 'economics':"));
    expect(economicsCase).toBeTruthy();
    expect(economicsCase).toContain('publicDossier={publicDossier}');
  });
});

/**
 * ── DESK-ECON2: THE ECONOMY DESK ON ITS THREE OTHER TABS ─────────────────────────────
 *
 * ⚠ THIS FILE IS NOW THE ECONOMY DESK'S UI HOME, NOT THE ECONOMICS TAB'S. The desk's leaf
 * was never an economics-TAB leaf: DS-ECO-11 is the resources page, DS-SUP-3 the services
 * page, and DS-ECO-8's one speaking position is on daily life. The arms live here rather
 * than in three new files on purpose — a new test file moves the lighting census and two
 * ratchet floors, and one desk's rendered proof is one subject.
 *
 * WHAT THESE ARMS ARE FOR, restated because the walker cannot do it: the reachability arm
 * in dossierMountRegistry.walker.test.js only checks that a mount id appears as a string
 * literal at exactly ONE site under src/components. It cannot tell a real draw from a
 * decorative literal. A mount is real only if the rendered DOM carries the corpus sentence,
 * and that is what every arm below asserts — in both directions, on the SAME settlement,
 * so a fixture that simply had nothing to say fails the liveness half.
 */
import { ResourcesTab } from '../../src/components/new/tabs/ResourcesTab.jsx';
import { ServicesTab } from '../../src/components/new/tabs/ServicesTab.jsx';
import { DailyLifeTab } from '../../src/components/new/tabs/DailyLifeTab.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { economyDeskRead } from '../../src/components/new/economyDeskRead.js';
import { drawnAtMount } from '../../src/domain/display/stateProse/dossierMounts.js';
import { tierNounFor, weaveBlock } from '../../src/domain/display/stateProse/weaveBlock.js';
import { speakTierNoun } from '../../src/domain/display/stateProse/tierVoice.js';
import { legibilityRung } from '../../src/domain/display/stateProse/legibilityRung.js';
import { SILENT_ECONOMY_DESK } from '../../src/components/new/economyDeskRead.js';
import { pickKeyOf } from '../../src/domain/display/pickKey.js'; // point 124: every anchor is drawn on the desk's own key

/**
 * THE FIXTURE CARRIES NO `_seed` AND NO `id`, so every draw is CANONICAL-AT-ZERO (kernel law
 * 4): the desk reads index 0 of each pool's eligible list and the expected sentences below
 * are literal rather than seed-dependent. Its FIELD SHAPES are pinned against a really
 * generated settlement by the SHAPE PIN arm at the end, which is trap 4 of the desk-car law:
 * a fixture that is the only writer of the shape it grades is a desk green on nothing.
 */
const GROUND = {
  name: 'Thornwall',
  tier: 'village',
  config: { terrainType: 'plains' },
  economicState: {
    prosperity: 'Comfortable',
    tradeAccess: 'road',
    primaryExports: ['Timber', 'Wool'],
    activeChains: [],
    incomeSources: [],
    institutionalServices: [],
  },
  resourceAnalysis: {
    terrain: 'Plains',
    strategicValue: 'Medium - agricultural heartland, but exposed to raids',
    economicStrengths: ['Grain production', 'Livestock'],
    exploitation: {
      // RE-KEYED BY IDENTITY (W2-C-LEAVES-3, P1-b and P1-c): the unexploited card was the timber, beside an export of
      // 'Timber': a resource whose own raw good the town sells is worked (P1-b), so the cards print it Partial and the
      // desk's "nothing in the town takes it out of the ground" no longer speaks of it. The lens's case is a resource the
      // town does not sell: the iron ore, which no house here smelts.
      unexploited: [{
        rawResource: 'iron ore',
        exportValue: 'very high',
        processingInstitutions: ['Smelter'],
        intermediateGoods: ['pig iron'],
        finalProducts: ['tools'],
      }],
      partiallyExploited: [],
      fullyExploited: [],
    },
  },
  availableServices: {
    food: [{ name: 'Inn', desc: 'A bed and a meal', institution: 'The Broken Wheel' }],
    equipment: [{ name: 'Smithy', desc: 'Ironwork', institution: 'Blacksmith' }],
  },
};

/**
 * The canonical-at-zero sentence each mounted position draws over GROUND, computed through the
 * shipped read path with NO SEED — kernel law 4, which is a real and stable answer and not a
 * fallback (car 8a-13).
 *
 * ⚠ WHY THESE ARE COMPUTED TOO, when no draw rule can move a seedless read. A draw rule
 * cannot, but the REWRITE can: NEVER TRIM lets a pool GROW and Shift 1 rewrites the wordings
 * themselves, and index 0's own text moving is exactly as fatal to a literal pin as a re-index
 * was. The `{resource}` and `{institution}` fills ride the exploitation lens's per-lens
 * override; `{access}` is the shared bag's, and `{good}` and `{complexity}` have no fill on
 * this town (`bareCommonFill` refuses a title-cased export, and the fixture carries no
 * `economicComplexity`) — that refusal is part of what each pool's eligible set is.
 */
const GROUND_SLOTS = Object.freeze({ settlement: 'Thornwall', access: 'road' });
const GROUND_LINES = Object.freeze(drawnMembers({
  terrain: { blockId: 'DS-ECO-11', poolKey: 'TERRAIN: Plains' },
  strengths: { blockId: 'DS-ECO-11', poolKey: 'ECONOMIC STRENGTHS: the roster is populated' },
  worth: { blockId: 'DS-ECO-11', poolKey: "STRATEGIC VALUE: the generator's assessment, framed" },
  workings: {
    blockId: 'DS-ECO-11',
    poolKey: 'EXPLOITATION: unexploited, exportValue: high',
    slots: { ...GROUND_SLOTS, resource: 'iron ore', institution: 'Smelter' },
  },
  catalog: { blockId: 'DS-SUP-3', poolKey: 'THE HEALING GAP' },
  posture: { blockId: 'DS-ECO-10', poolKey: 'POSTURE: established' },
  standing: { blockId: 'DS-ECO-8', poolKey: 'COMFORTABLE' },
  // CENSUS-3c unit 4 (e3295d168): the economy pools now declare fact atoms and crisis marks (DS-ECO-10's
  // `no hunger`), which the kernel reads fail-closed — so the spec answers both exactly as the desk
  // does at its entry (`economyStateProse.js` → `factsAnswered(crisisAnswered(...))`): the crisis
  // dimensions from the stress record (this town carries none) and the desks' facts (`deskFactsOf(GROUND)`, SURVEY S-B).
}, {
  leaf: 'economy', seed: '', slots: GROUND_SLOTS,
  dimensions: crisisDimensionsOf(GROUND), facts: deskFactsOf(GROUND),
}));

/**
 * ⭐ THE ANCHOR AS THE PAGE PRINTS IT (the block weave, 2026-09-18). Every `DeskLines` position
 * renders ONE woven paragraph, and from the second sentence on an opening settlement name is
 * stood down to the tier noun. The anchor is therefore put through THE SHIPPED WEAVE at the
 * index the DESK hands the renderer — the claim is unchanged in force and gains one more: the
 * sentence reaches the DOM in the form the reader actually meets. A line that is not in the
 * position's own list comes back UNCHANGED and still fails loudly.
 * @param {string} sentence @param {ReadonlyArray<string|null|undefined>} lines
 * @param {{name?: unknown, tier?: unknown}} settlement
 */
function onPage(sentence, lines, settlement) {
  const noun = tierNounFor(settlement.tier);
  // ⭐ AND BOTH SIDES ARE SPOKEN BEFORE THE LOOKUP (§934.22 addendum). `drawnMembers` reads
  // the CORPUS, which writes "the town" about a settlement of any size; the desk returns that
  // line in the settlement's OWN noun when its caller's bag asks for it, and in the corpus's
  // when it does not. Speaking both here is idempotent, so the anchor is found — and rendered
  // — in the form the page prints it whichever bag the desk was called with.
  const kept = (lines || []).filter(Boolean).map((line) => speakTierNoun(line, noun));
  const index = kept.indexOf(speakTierNoun(sentence, noun));
  if (index < 0) return sentence;
  return weaveBlock(kept, { settlementName: settlement.name, tierNoun: noun }).sentences[index];
}

/**
 * The four economy-desk positions `DeskLines` renders, each with the desk keys its call site
 * hands over IN ORDER. Named once so the arm below drives exactly what the tabs drive.
 */
const DESK_LINE_MOUNTS = Object.freeze({
  // TWO KEYS SINCE THE UX CONSOLIDATION (2026-10-30, RULINGS-T2 T2-9): the terrain lens (the
  // Overview owns the ground) and the strengths lens (the chips are the strengths) are cut.
  'resources.groundAndWorkings': ['strategicValue', 'exploitation'],
  // ⭐ ONE KEY SINCE 2026-09-19, AND THE SECOND ONE DID NOT DIE — it MOVED. DS-SUP-3's
  // `impairedService` lens names ONE HOUSE by name, and the owner's order ("some other
  // sections need the same adjustment") put it under that house's own service row, the way
  // `defense.threatAssessment` renders under the bar it is about. It is the SAME position
  // (`services.catalogStanding`, one registry row, one reachability literal) drawn where each
  // of its two lenses belongs, so this table — which is about what ONE `DeskLines` call site
  // hands over — now lists the catalog lens alone.
  'services.catalogStanding': ['catalogStanding'],
  'economics.exportPosture': ['exportPosture'],
  'daily_life.standingOfLiving': ['prosperityRung'],
  // The trade-profile lens left this site in the UX consolidation (T2-4).
  'economics.commercialProfile': ['incomeMix', 'criminalLine'],
});

/** The sentences one position draws for a settlement, in the order its call site lists them. */
function positionLines(mount, settlement) {
  const desk = economyDeskRead(settlement, { publicDossier: false, playerView: false });
  return DESK_LINE_MOUNTS[mount]
    .map((key) => drawnAtMount(mount, desk[key])?.sentence)
    .filter(Boolean);
}

describe('DESK-ECON2 — the mounted positions are DRAWS, not citations', () => {
  test('resources.groundAndWorkings: two lenses render, the cut two do not, and a public dossier renders none', () => {
    const priv = render(e(ResourcesTab, { settlement: GROUND, publicDossier: false }));
    const privText = priv.container.textContent;
    cleanup();
    const pub = render(e(ResourcesTab, { settlement: GROUND, publicDossier: true }));
    const pubText = pub.container.textContent;
    // COLLECT-THEN-ASSERT (car 8a-13): both lenses run, so a red names every one that moved.
    const lines = positionLines('resources.groundAndWorkings', GROUND);
    expectNoSeedFailures(collectSeedFailures(Object.entries({
      worth: GROUND_LINES.worth,
      workings: GROUND_LINES.workings,
    }), ([lens, line]) => expectPresentThenAbsent(
      privText, pubText, onPage(line, lines, GROUND), `resources.groundAndWorkings :: ${lens}`,
    )), 'both resources lenses draw privately and neither reaches a public dossier');
    // ⭐ UX CONSOLIDATION 2026-10-30 (T2-9): the terrain and strengths lenses are no longer
    // drawn, in either their raw or their stood-down form.
    for (const [lens, line] of Object.entries({ terrain: GROUND_LINES.terrain, strengths: GROUND_LINES.strengths })) {
      expect(privText, `the cut ${lens} lens is on the page`).not.toContain(line); // anchored: the worth/workings lenses were asserted present on this render above
      expect(privText, `the cut ${lens} lens is on the page, stood down`).not.toContain(line.slice(GROUND.name.length)); // anchored: same render as above
    }
    // The DATUM is untouched by the gate — the terrain word and the strengths chips are the
    // page's and are not corpus prose.
    expect(pubText).toContain('Plains');
    expect(pubText).toContain('Grain production');
    // ONE strategic-value sentence, DS-ECO-11's: the generator's rated line LEFT (SW-B7b; no owner
    // view reached it, 0 of 300 towns), so it is on neither page; the record still carries it.
    expect(GROUND.resourceAnalysis.strategicValue).toContain('agricultural heartland');
    expectAbsentWithAnchor(pubText, 'agricultural heartland', 'Plains', 'the rated line, public');
    expectAbsentWithAnchor(privText, 'agricultural heartland', GROUND_LINES.worth.slice(-24), 'the rated line, private');
  });

  test('services.catalogStanding: the gap sentence renders, and a public dossier renders none', () => {
    const priv = render(e(ServicesTab, {
      services: GROUND.availableServices, settlement: GROUND, publicDossier: false,
    }));
    const privText = priv.container.textContent;
    cleanup();
    const pub = render(e(ServicesTab, {
      services: GROUND.availableServices, settlement: GROUND, publicDossier: true,
    }));
    expectPresentThenAbsent(privText, pub.container.textContent, GROUND_LINES.catalog,
      'services.catalogStanding');
    // The village tier expects food, healing and equipment; this town keeps two of the
    // three, so the DATUM the sentence bands is on the page beside it, said ONCE, in the
    // Not-available line (RS-15: the "1 missing" header chip that also said it is cut).
    expect(pub.container.textContent).toContain('Not available for a village: Healing.');
    // anchored: the line above proves this public render carries its Not-available line.
    expect(pub.container.textContent).not.toContain('1 missing');
  });

  test('economics.exportPosture: the posture sentence renders, and a public dossier renders none', () => {
    useStore.setState({ campaigns: [] });
    const priv = render(e(EconomicsTab, { settlement: GROUND, saveId: null, publicDossier: false }));
    const privText = priv.container.textContent;
    cleanup();
    const pub = render(e(EconomicsTab, { settlement: GROUND, saveId: null, publicDossier: true }));
    const pubText = pub.container.textContent;
    // RE-KEYED BY IDENTITY (W2-WRITE-11, the lane's red of HANDBACK-9): the corpus writes "the town" of any size and the
    // desk speaks it in the record's own noun; GROUND is a village, so the page prints "beyond the village" (right for the
    // size). The anchor is spoken in the record's noun as onPage() speaks every other anchor here; the line is unchanged.
    expectPresentThenAbsent(privText, pubText, speakTierNoun(GROUND_LINES.posture, tierNounFor(GROUND.tier)), 'economics.exportPosture');
    // The Trade Profile section itself is the surface and survives the gate.
    expect(pubText).toContain('Timber');
    expect(pubText).toContain('Exports');
  });

  test('daily_life.standingOfLiving: DS-ECO-8 speaks HERE, and nowhere else on the page-set', () => {
    useStore.setState({ campaigns: [] });
    const priv = render(e(DailyLifeTab, { settlement: GROUND, publicDossier: false }));
    const privText = priv.container.textContent;
    cleanup();
    const pub = render(e(DailyLifeTab, { settlement: GROUND, publicDossier: true }));
    const pubText = pub.container.textContent;
    expectPresentThenAbsent(privText, pubText, GROUND_LINES.standing, 'daily_life.standingOfLiving');
    // The band word is no longer an anchor fact here (chair ruling D1: the Overview's glance
    // owns it); the public page still renders its own strip.
    expect(pubText).toContain('Food');
    cleanup();
    // ⭐ THE ONE-FACT-ONE-SENTENCE LAW, DRIVEN RATHER THAN ASSERTED FROM THE TABLE: the same
    // rung is mounted at `economics.economyTile` as a GLANCE, so the economics page must NOT
    // carry this sentence even though the desk built the rung for it.
    const econ = render(e(EconomicsTab, { settlement: GROUND, saveId: null, publicDossier: false }));
    // The daily-life render above proved this exact string is drawable from this exact
    // fixture, so its absence here is the GLANCE rung and not an empty page.
    // anchored: the same string was asserted PRESENT on daily_life from this same fixture
    expect(econ.container.textContent).not.toContain(GROUND_LINES.standing);
    expect(econ.container.textContent, 'the economics page did not render at all')
      .toContain('Comfortable');
  });

  /**
   * ⛔ THIS ARM NO LONGER CLAIMS TO PROVE THE NAME THREAD, and the retitling is the fix
   * (review 12). It used to compare each mount's DOM against `weaveBlock`'s output and say
   * that proved `settlementName`/`tier` had reached the call site. It did not: four of these
   * five positions draw a SINGLE line on this fixture, and a one-line weave is the line —
   * so the comparison held identically with the props and without them. An arm that cannot
   * fail for the reason it names is worse than no arm, because it is counted as coverage.
   *
   * What it really measures is a DRAW, and that is worth keeping: every mount the tabs list
   * is reached, its desk speaks, and the page prints what was drawn. So it asserts the FIRST
   * drawn sentence, which the weave never renames whatever else it does — a claim with no
   * dependency on the thread at all. The thread is proven at the end of this file, where a
   * hand-built two-line block makes a dropped prop visible.
   */
  test('every DeskLines mount the tabs list draws, and the page prints what was drawn', () => {
    useStore.setState({ campaigns: [] });
    /** @type {Array<[string, any, object]>} */
    const renders = [
      ['resources.groundAndWorkings', ResourcesTab, { settlement: GROUND, publicDossier: false }],
      ['services.catalogStanding', ServicesTab, { settlement: GROUND, services: GROUND.availableServices, publicDossier: false }],
      ['economics.exportPosture', EconomicsTab, { settlement: GROUND, saveId: null, publicDossier: false }],
      ['daily_life.standingOfLiving', DailyLifeTab, { settlement: GROUND, publicDossier: false }],
      ['economics.commercialProfile', EconomicsTab, { settlement: GROUND, saveId: null, publicDossier: false }],
    ];
    let judged = 0;
    const failures = collectSeedFailures(renders, ([mount, Tab, props]) => {
      const lines = positionLines(mount, GROUND);
      if (lines.length === 0) return; // R-DST-K: a position the corpus is silent about.
      judged += 1;
      const text = render(e(Tab, props)).container.textContent;
      cleanup();
      // The FIRST line keeps its NAME under every weave, so this is a DRAW claim and cannot
      // be mistaken for a thread claim by a later reader.
      //
      // ⭐ THROUGH `onPage` SINCE ODQ §934.22 item 3, AND THE CLAIM IS UNCHANGED IN FORCE.
      // The raw drawn sentence used to reach the DOM byte for byte at index 0; `tierVoice`
      // now speaks the corpus's generic 'the town' in the settlement's own noun, and it does
      // so on sentence 0 like every other. Thornwall is a VILLAGE, so its terrain line stopped
      // matching itself. `onPage` is this file's own existing answer to exactly this question
      // — it puts the anchor through THE SHIPPED WEAVE at the index the desk hands over — and
      // a sentence that is not in the position's list still comes back unchanged and still
      // fails loudly.
      expect(text, `${mount}: the page does not carry the first sentence its desk drew`)
        .toContain(onPage(lines[0], lines, GROUND));
    });
    expectNoSeedFailures(failures, 'every DeskLines mount draws and reaches the page');
    expect(judged, 'no mount spoke on this fixture, so the arm judged nothing').toBeGreaterThan(0);
  });

  test('…and the position draws exactly the lenses its call site hands over, in order', () => {
    // ⭐ REWRITTEN IN THE UX CONSOLIDATION (2026-10-30, T2-9). This arm used the strengths lens
    // (the one that opened on the town's name) to watch the stand-down fire inside the tab.
    // That lens is cut; the stand-down at this call site is now proven by the hand-built
    // two-line arm at the end of this file (the SITES table drives `resources.groundAndWorkings`
    // with its two surviving keys). What this arm keeps is the ORDER claim: the page prints the
    // drawn lenses as ONE paragraph in the order the call site lists them.
    useStore.setState({ campaigns: [] });
    const lines = positionLines('resources.groundAndWorkings', GROUND);
    expect(lines.length, 'the position stopped drawing both lenses').toBe(2);
    const text = render(e(ResourcesTab, { settlement: GROUND, publicDossier: false })).container.textContent;
    const first = text.indexOf(onPage(lines[0], lines, GROUND));
    const second = text.indexOf(onPage(lines[1], lines, GROUND));
    expect(first, 'the strategic-value lens is not on the page').toBeGreaterThanOrEqual(0);
    expect(second, 'the exploitation lens does not follow the strategic-value lens').toBeGreaterThan(first);
  });

  test('the ROUTER threads the public condition to all three new tabs', () => {
    const router = readFileSync(ROUTER_SRC, 'utf8');
    for (const tab of ['resources', 'services', 'daily_life']) {
      const line = router.split('\n').find((l) => l.includes(`case '${tab}':`));
      expect(line, `the router has no ${tab} case`).toBeTruthy();
      expect(line, `case '${tab}' does not receive publicDossier`).toContain('publicDossier={publicDossier}');
    }
  });

  /**
   * ⛔ TRAP 4 OF THE DESK-CAR LAW: a fixture can be the only writer of the FIELD or the
   * SHAPE it grades. Every field GROUND carries is checked against a really generated
   * settlement — same key, same JS shape — so a desk green on this fixture is a desk that
   * would be green on a real world.
   */
  test('SHAPE PIN: every field the fixture carries has the shape the real generator writes', () => {
    const real = generateSettlementPipeline(
      { settType: 'village', culture: 'germanic', terrainOverride: 'plains', tradeRouteAccess: 'road' },
      null, { seed: 'econ2-shape-pin', customContent: {} },
    );
    const shape = (v) => (Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v);
    expect(shape(real.config?.terrainType)).toBe(shape(GROUND.config.terrainType));
    expect(shape(real.tier)).toBe(shape(GROUND.tier));
    expect(shape(real.resourceAnalysis?.terrain)).toBe(shape(GROUND.resourceAnalysis.terrain));
    expect(shape(real.resourceAnalysis?.strategicValue)).toBe(shape(GROUND.resourceAnalysis.strategicValue));
    expect(shape(real.resourceAnalysis?.economicStrengths)).toBe('array');
    expect(shape(real.resourceAnalysis?.exploitation)).toBe('object');
    for (const bucket of ['unexploited', 'partiallyExploited', 'fullyExploited']) {
      expect(shape(real.resourceAnalysis?.exploitation?.[bucket]), bucket).toBe('array');
    }
    // availableServices is an OBJECT of arrays, not an array — the shape the desk's absence
    // reader depends on, and the one a hand fixture most easily gets wrong.
    expect(shape(real.availableServices)).toBe('object');
    for (const list of Object.values(real.availableServices || {})) expect(shape(list)).toBe('array');
    expect(shape(real.economicState?.primaryExports)).toBe('array');
    // And the exploitation ROW shape, taken from a settlement that has one.
    const anyRow = ['unexploited', 'partiallyExploited', 'fullyExploited']
      .flatMap((b) => real.resourceAnalysis?.exploitation?.[b] || [])[0];
    if (anyRow) {
      expect(shape(anyRow.rawResource)).toBe('string');
      expect(shape(anyRow.processingInstitutions)).toBe('array');
      expect(shape(anyRow.finalProducts)).toBe('array');
    }
    // The terrain TOKEN and the terrain NAME are different strings on a real settlement —
    // the label trap, pinned in the UI suite as well as the desk suite.
    expect(real.config.terrainType).toBe('plains');
    expect(real.resourceAnalysis.terrain).toBe('Plains');
  });
});

/**
 * ── ⭐⭐ THE NAME THREAD, PROVEN WHERE IT CAN FAIL (review 10, 2026-09-18) ──────────────
 *
 * The arm above ("every DeskLines mount renders its WOVEN paragraph") is STRUCTURAL and it
 * is vacuous at four of its five sites, because `weaveBlock` returns a lone line verbatim and
 * this fixture draws exactly one line at four of them. These arms cannot be: each drives its
 * real call site with a TWO-LINE hand-built block whose second line opens on the town's name,
 * so dropping `settlementName`/`tier` at that site puts the raw sentence in the DOM and reds
 * the anchored negative.
 *
 * ⛔ THREE OF THE FIVE ECONOMY SITES ARE ABSENT FROM THIS SUITE, AND THAT IS A FINDING RATHER
 * THAN AN OMISSION. `economics.exportPosture` (`rungs={[deskProse.exportPosture]}`),
 * `daily_life.standingOfLiving` (`rungs={[deskProse.prosperityRung]}`) and — since
 * 2026-09-19 — `services.catalogStanding` (`rungs={[deskProse.catalogStanding]}`) pass
 * exactly ONE rung BY CONSTRUCTION, and `weaveBlock` returns a single line verbatim. The two
 * props are therefore provably INERT at those sites today — no rung list, hand-built or
 * drawn, can make them change a character — so no behavioural arm is possible there and the
 * structural one above is the whole of what can be claimed. The day any of the three call
 * sites grows a second lens, it belongs in the table below.
 *
 * ⚠ THE SERVICES SITE JOINED THAT LIST BY A DELIBERATE MOVE, NOT BY LOSING A LENS. DS-SUP-3
 * still draws both of its lenses; the second one now renders under the row of the house it
 * names (the owner's 2026-09-19 order, the DefenseTab idiom), which is a second one-rung
 * `DeskLines` rather than a second sentence in this paragraph. A consequence worth stating
 * plainly: that sentence no longer stands its opening name down against the catalog line,
 * because a one-line weave is the line. The shipped pool opens on `{institution}` rather than
 * on the settlement, so no shipped wording moves; a future wording that opened on the town's
 * name would print it, and re-homing it is the act that would owe an arm here.
 */
describe('DeskLines — the name props reach the real call sites, non-vacuously', () => {
  const NAME = GROUND.name;
  const line = (blockId, text) => legibilityRung('', { blockId, poolKey: 'hand-built', angle: 'plain', text }, []);

  /** The first sentence keeps its name; the SECOND is the one that must stand down. */
  const OPENER = `${NAME} sits where two cart roads meet.`;
  const REPEAT = `${NAME} keeps a market on the green and a smith at the ford.`;
  const STOOD_DOWN = `The ${GROUND.tier} keeps a market on the green and a smith at the ford.`;

  /**
   * Each row is [mount, blockId, the desk keys the call site hands over, the Tab, its props].
   * The keys are read off the call site itself, so a site that re-orders or renames its rungs
   * reds here rather than silently testing a position nobody renders.
   */
  const SITES = [
    ['resources.groundAndWorkings', 'DS-ECO-11', ['strategicValue', 'exploitation'],
      ResourcesTab, { settlement: GROUND, publicDossier: false }],
    ['economics.commercialProfile', 'DS-ECO-12', ['incomeMix', 'criminalLine'],
      EconomicsTab, { settlement: GROUND, saveId: null, publicDossier: false }],
  ];

  /**
   * ⚠ A PLAIN TEST LOOPING OVER THE ROWS, NEVER `test.each` — the sovereignty lighting
   * walker's own prescription. An `each` call would park this file on the each-family debt,
   * whose ceiling is frozen and may only shrink. `collectSeedFailures` keeps what `each`
   * was for: every site is driven, and a red names all of them rather than the first.
   */
  test('every multi-rung economy call site stands the repeated opening name down, through its own tab', () => {
    const failures = collectSeedFailures(SITES, ([mount, blockId, keys, Tab, props]) => {
    useStore.setState({ campaigns: [] });
    const rungs = [line(blockId, OPENER), line(blockId, REPEAT)];

    // ⛔ THE LIVENESS ANCHOR IS THE PAGE ITSELF, DRIVEN WITH ONE RUNG (review 12). It used to
    // be a bare `DeskLines` render, which proves the RENDERER can print the sentence and says
    // nothing about whether the TAB still mounts the position — so a tab that had stopped
    // mounting it entirely passed the absence half vacuously. Driving the same tab with a
    // single rung puts the raw sentence on the page verbatim (a one-line weave is the line),
    // which is the exact claim the anchor needs: this page, at this mount, can print this.
    deskOverride.current = Object.freeze({ ...SILENT_ECONOMY_DESK, [keys[0]]: rungs[1] });
    const oneRung = render(e(Tab, props)).container.textContent;
    cleanup();
    expect(oneRung, `${mount}: the tab does not mount this position at all`).toContain(REPEAT);

    deskOverride.current = Object.freeze({
      ...SILENT_ECONOMY_DESK, [keys[0]]: rungs[0], [keys[1]]: rungs[1],
    });
    const text = render(e(Tab, props)).container.textContent;
    expectPresentThenAbsent(oneRung, text, REPEAT, `${mount}: the raw name-opening sentence`);
    expect(text, `${mount}: the tier-noun stand-down is not on the page`).toContain(STOOD_DOWN);
    // …and the FIRST line keeps its name, so the paragraph still says who it is about.
    expect(text, `${mount}: the opening sentence lost its name`).toContain(OPENER);
    // …and the whole position reads as the ONE paragraph the weave produces.
    expect(text, `${mount}: the position did not render the woven paragraph`)
      .toContain(weaveBlock([OPENER, REPEAT], {
        settlementName: NAME, tierNoun: tierNounFor(GROUND.tier),
      }).paragraph);
    });
    expect(SITES.length, 'the site table emptied, so the loop judged nothing').toBe(2);
    expectNoSeedFailures(failures, 'every multi-rung DeskLines call site threads the name');
  });

  test('THE THREE SINGLE-RUNG SITES ARE INERT BY CONSTRUCTION, and the source says so', () => {
    // The claim the describe's header makes, executed rather than asserted in prose: each of
    // these call sites passes a one-element rung list, and a one-line weave is the line.
    const econ = readFileSync(join(HERE, '../../src/components/new/tabs/EconomicsTab.jsx'), 'utf8');
    const daily = readFileSync(join(HERE, '../../src/components/new/tabs/DailyLifeTab.jsx'), 'utf8');
    const services = readFileSync(join(HERE, '../../src/components/new/tabs/ServicesTab.jsx'), 'utf8');
    expect(econ).toContain('mount="economics.exportPosture" settlementName={name} tier={tier} rungs={[deskProse.exportPosture]}');
    // W1 ECO (2026-11-07): the standing-of-living site spells its mount as a const too (a second
    // single-rung draw, food's grip on prosperity, shares the position), so the arm reads the rung lists.
    expect(daily).toContain('mount={STANDING_MOUNT} settlementName={r?.name} tier={r?.tier} rungs={[deskProse.prosperityRung]}');
    expect(daily).toContain('rungs={[deskProse.foodOnProsperity]}');
    // ⚠ THE SERVICES SITE SPELLS ITS MOUNT AS A CONST, and the reason is the mount registry's
    // own reachability arm: that id may appear ONCE as a whole string literal under
    // src/components, and this tab now draws the position at two places. So the assertion is
    // over the rung list, which is what inertness is about.
    expect(services).toContain('mount={CATALOG_MOUNT} settlementName={settlement?.name} tier={settlement?.tier} rungs={[deskProse.catalogStanding]}');
    expect(services).toContain('rungs={[deskProse.impairedService]}');
    // …and the weave really does return a lone line verbatim, which is what makes them inert.
    expect(weaveBlock([REPEAT], { settlementName: NAME, tierNoun: tierNounFor(GROUND.tier) }).paragraph)
      .toBe(REPEAT);
    // ANCHOR: the same weave with TWO lines does stand the second down, so the identity above
    // is the one-line rule and not the weave having stopped working.
    expect(weaveBlock([OPENER, REPEAT], { settlementName: NAME, tierNoun: tierNounFor(GROUND.tier) }).paragraph)
      .toContain(STOOD_DOWN);
  });
});

/**
 * DAILY LIFE, CONSOLIDATED (chair rulings D1, D3+D6, X-1, X-3; 2026-10-30). The anchor strip
 * carries the four facts no other page owns (Food, Access, Culture, Active stress); the
 * stress is said once, as its own anchor; the unsaved hint and the empty state are one plain
 * line; the product marketing is gone.
 */
describe('DAILY LIFE — the four anchors, no offer line, no marketing', () => {
  const STRESSED = () => ({
    ...GROUND,
    config: { ...(GROUND.config || {}), culture: 'germanic', tradeRouteAccess: 'river' },
    stress: [{ type: 'mass_migration', label: 'Mass Migration' }],
  });

  test('the strip carries Food, Access, Culture and Active stress, and nothing the Overview or Power owns', () => {
    useStore.setState({ campaigns: [] });
    const text = render(e(DailyLifeTab, { settlement: STRESSED(), publicDossier: true })).container.textContent;
    for (const label of ['Food', 'Access', 'Culture', 'Active stress']) expect(text).toContain(label);
    expect(text).toContain('Mass Migration');
    // Said once: the anchor, never again as a Safety suffix.
    expect(text.split('Mass Migration').length - 1).toBe(1);
    for (const gone of ['Settlement', 'Economy', 'Safety', 'Governed by', 'Terrain', 'Defense', 'Magic']) {
      expectAbsentWithAnchor(text, gone, 'Active stress', `the ${gone} anchor (D1)`);
    }
  });

  // DAILY-PAGE-1 (the owner's order of 2026-11-22): the offer line and its button are gone; the engine's own lines print
  // instead. What this arm kept is its other half: no offer, no pitch, no marketing, saved or not.
  test('no offer line; no pitch, no marketing', () => {
    useStore.setState({ campaigns: [] });
    for (const view of [{ publicDossier: false }, { publicDossier: false, saveId: 's1' }]) {
      const { container } = render(e(DailyLifeTab, { settlement: STRESSED(), ...view }));
      const text = container.textContent;
      expect(container.querySelectorAll('[data-testid="daily-life-offer"]')).toHaveLength(0);
      for (const gone of ['Ordinary life here in prose', 'Save this settlement', 'Generate Daily Life', 'Opus-grade', 'evocative', 'five paragraphs', 'Five paragraphs', 'What is daily life like here?', 'Anchor facts above remain available']) {
        expectAbsentWithAnchor(text, gone, 'Active stress', 'the offer and the D3/D6 marketing');
      }
      cleanup();
    }
  });
});

/**
 * ⭐ UX CONSOLIDATION 2026-10-30 — THE ECONOMICS PAGE SAYS EACH FACT ONCE (RULINGS-T2
 * T2-1..T2-8; RUBRIC R2, R6; RULINGS-CROSS X-2). Each arm pins the post-consolidation shape
 * and carries a liveness anchor on the same render, so an absence cannot pass on an empty tab.
 */
describe('UX consolidation — the Economics page says each fact once', () => {
  const line = (blockId, text) => legibilityRung('', { blockId, poolKey: 'hand-built', angle: 'plain', text }, []);

  test('T2-1: ONE prosperity home, and no Output score (PAGE-1 OUTPUT, F3b) — the Economy and Food tiles are gone', () => {
    useStore.setState({ campaigns: [] });
    // PAGE-1 OUTPUT (2026-11-20): the chip's "n/100" left every surface; the figure and its dial print as words
    // (domain/display/outputInWords.js), once, under the prosperity word.
    const town = { ...SPEAKING, economicState: { ...SPEAKING.economicState, compound: { economyOutput: 55, raw: { economy: 55 } } } };
    const { container } = render(e(EconomicsTab, { settlement: town, saveId: null, publicDossier: true }));
    const text = container.textContent;
    expect(text, 'the header says the output in words').toContain('It gets all its work could yield.');
    expect(text.split('It gets all its work could yield.').length - 1, 'the words are printed once').toBe(1);
    expect(text, 'no grade out of 100').not.toContain('55/100'); // anchored: the words above, same render
    expect(text, 'the tile sub-line is gone').not.toContain('Output score'); // anchored: the words above, same render
    const exact = (word) => [...container.querySelectorAll('div,span,p')].filter((n) => n.children.length === 0 && n.textContent === word).length;
    expect(exact('Comfortable'), 'the prosperity word is printed once').toBe(1);
    expect(exact('Economy'), 'no Economy tile label').toBe(0);
    expect(exact('Food'), 'no Food tile label').toBe(0);
    // The Food Security section is the food home and opens on first paint.
    expect(text).toMatch(/Short[\d,]+/); // re-keyed by identity at SW-B6 (2026-11-09): the residual figure is the stat line's label
  });

  test('T2-2: the Trade chip stays, because tradeAccess follows the route', () => {
    useStore.setState({ campaigns: [] });
    const town = { ...SPEAKING, economicState: { ...SPEAKING.economicState, tradeAccess: 'mountain_pass' } };
    const { container } = render(e(EconomicsTab, { settlement: town, saveId: null, publicDossier: true }));
    expect(container.textContent).toContain('Trade');
    expect(container.textContent).toContain('mountain pass');
  });

  test('T2-3: ONE header paragraph — DS-ECO-1, and the legacy situationDesc lead on no view (SW-B7b)', () => {
    useStore.setState({ campaigns: [] });
    const priv = render(e(EconomicsTab, { settlement: SPEAKING, saveId: 'forge_town', publicDossier: false })).container.textContent;
    cleanup();
    const pub = render(e(EconomicsTab, { settlement: SPEAKING, saveId: null, publicDossier: true })).container.textContent;
    expect(priv, 'the DM header speaks DS-ECO-1').toContain(HEADER_SENTENCE);
    expectAbsentWithAnchor(priv, 'The market square keeps its hours.', HEADER_SENTENCE, 'situationDesc yields to DS-ECO-1 on the DM view');
    expectAbsentWithAnchor(pub, 'The market square keeps its hours.', 'lbs/day', 'situationDesc no longer stands on an unstamped public page');
  });

  test('T2-4: the commercial profile draws no trade-profile lens, and the food narrative drops its generic trade-dependence sentence', () => {
    useStore.setState({ campaigns: [] });
    deskOverride.current = Object.freeze({
      ...SILENT_ECONOMY_DESK,
      incomeMix: line('DS-ECO-12', 'The tolls carry the town.'),
      tradeProfile: line('DS-ECO-12', 'The same carts go out and come back.'),
    });
    const fed = {
      ...SPEAKING,
      economicViability: { metrics: { foodBalance: { dailyProduction: 700, dailyNeed: 1000, deficit: 100, surplus: 0, importCoverage: 200, rawDeficit: 300, agricultureModifier: 1 } } },
    };
    const text = render(e(EconomicsTab, { settlement: fed, saveId: 'forge_town', publicDossier: false })).container.textContent;
    expect(text, 'the income-mix lens still draws').toContain('The tolls carry the town.');
    expect(text, 'the trade-profile lens is not drawn').not.toContain('The same carts go out and come back.'); // anchored: toContain income-mix on this render
    expect(text).toContain('Forge Town grows about three parts in four of what it needs, and carts bring in about two parts in three of the rest.'); // re-keyed by identity at SW-B6 (2026-11-09): the food narrative in words (700 of 1,000 grown; 200 of the 300 gap by trade); again at W2-C-LEAVES-5 (item 3's bands)
    expect(text).not.toContain('trade-dependent for food security'); // anchored: the words sentence is pinned PRESENT on this render
  });

  test('T2-5: Market Prices renders only when a quote moved or the crier has a highlight', () => {
    expect(pricesMoved(null)).toBe(false);
    expect(pricesMoved({ highlight: null, exports: [{ movement: 'usual' }], imports: [{ movement: 'usual' }] })).toBe(false);
    expect(pricesMoved({ highlight: null, exports: [{ movement: 'usual' }], imports: [{ movement: 'dear' }] })).toBe(true);
    expect(pricesMoved({ highlight: { id: 'x' }, exports: [], imports: [] })).toBe(true);
    useStore.setState({ campaigns: [] });
    // Off-campaign every quote is `usual`, so the tab prints the chips and no price section.
    const { container } = render(e(EconomicsTab, { economicState: ECO, settlement: SETTLEMENT, saveId: 'forge_town' }));
    expect(container.textContent).toContain('Timber');
    expect(container.textContent).not.toContain('Market Prices'); // anchored: toContain('Timber') on this render
    expect(container.textContent).not.toContain('At their usual prices'); // anchored: toContain('Timber') on this render
  });

  test('T2-6: Economic Flows is the ONE chain rendering and carries the diagram\'s four facts', () => {
    useStore.setState({ campaigns: [] });
    const town = {
      ...SPEAKING,
      institutions: [{ name: 'Smelter' }],
      economicState: {
        ...SPEAKING.economicState,
        activeChains: [{
          chainId: 'iron_test', status: 'impaired', label: 'Iron working', needLabel: 'Tools', needColor: '#555',
          resource: 'Iron ore', resourceDepleted: true,
          processingInstitutions: ['Smelter', 'Foundry'], outputs: ['Ingots'],
          upstreamMissing: ['grain'], upstreamNote: 'Charcoal arrives by cart.',
        }],
      },
    };
    const { container } = render(e(EconomicsTab, { settlement: town, saveId: null, publicDossier: true }));
    const text = container.textContent;
    expect(text).toContain('Economic flows');
    expect(text, 'the resource node, depleted').toContain('Iron ore (depleted)');
    // R2-CODE-B-SIDE item 2: a chain's label is not a good; the From line names no "Import: <a chain's label>".
    expect(text, 'no upstream import by a chain\'s label').not.toContain('Import: Grain & Bread'); // anchored: toContain('Iron ore (depleted)') on this render
    // R2-CODE-B-SIDE item 3: the card names the roster's houses that do the work; a template name the town lacks
    // ("Foundry") is not named, and no house is marked missing.
    expect(text, 'the house the roster holds is named').toMatch(/Via:? Smelter\b/); // the entry's line: its label, then the house
    expect(text, 'a template house the roster lacks is not').not.toContain('Foundry'); // anchored: toMatch(/Via:? Smelter/) on this render
    expect(text, 'a present house is not').not.toContain('Smelter (missing)'); // anchored: toMatch(/Via:? Smelter/) on this render
    // R2-CODE-B-SIDE item 1: the generator's upstream note leaves the card (no read the card holds makes it true).
    expect(text, 'the upstream note leaves the card').not.toContain('Charcoal arrives by cart.'); // anchored: toContain('Iron ore (depleted)') on this render
    expect(text, 'the duplicate section is gone').not.toContain('Supply chains'); // anchored: toContain('Economic flows') on this render
  });

  test('T2-7: no Economic Plot Hooks, no Resource Exploitation, no Defense pointer on this page', () => {
    useStore.setState({ campaigns: [] });
    const town = {
      ...SPEAKING,
      economicState: { ...SPEAKING.economicState, safetyProfile: { blackMarketCapture: 20, criminalInstitutions: ['Smugglers\' Den'] } },
      economicViability: { ...SPEAKING.economicViability, plotHooks: [{ category: 'Trade', hook: 'The bridge toll is skimmed.' }] },
      resourceAnalysis: { exploitation: { fullyExploited: [{ rawResource: 'timber' }], partiallyExploited: [], unexploited: [] } },
    };
    const text = render(e(EconomicsTab, { settlement: town, saveId: null, publicDossier: true })).container.textContent;
    expect(text, 'the shadow economy section stays').toContain('Shadow economy: 20% of trade unrecorded');
    expect(text, 'its operations list moved to Defense, the capture stays').toContain('Shadow economy: 20% of trade unrecorded');
    for (const gone of ['Economic Plot Hooks', 'The bridge toll is skimmed.', 'Resource Exploitation', 'Fully Exploited', '→ Defense tab', 'Economic operations', 'Smugglers\' Den']) {
      expect(text, `${gone} is still on the page`).not.toContain(gone); // anchored: toContain('Shadow economy: 20% of trade unrecorded') on this render
    }
  });
});

describe('UX consolidation — Resources (RULINGS-T2 T2-9, T2-10)', () => {
  test('T2-10: the Nearby Resources labels name the state and stop asserting export potential', () => {
    const town = {
      ...GROUND,
      config: { ...GROUND.config, nearbyResources: ['timber', 'iron_ore'], nearbyResourcesDepleted: ['iron_ore'] },
    };
    const text = render(e(ResourcesTab, { settlement: town, publicDossier: true })).container.textContent;
    expect(text).toContain('Depleted');
    expect(text).toContain('Abundant');
    expect(text).toContain('Iron Ore');
    expect(text).not.toContain('export potential reduced'); // anchored: toContain('Depleted') on this render
    expect(text).not.toContain('Full export potential'); // anchored: toContain('Abundant') on this render
  });
});

/**
 * ⭐ WRITER REACH (composition red at the merged tip, 2026-10-30): the T2-6 fold of Supply Chains
 * into Economic Flows and the T2-7 cut of Economics' Resource Exploitation dropped the only readers
 * of two generated facts — a chain's `needIcon` and an exploitation row's `dependsOn` — and
 * check-writer-reach reported both DARK. They are LIT on the surviving homes, red-first: the
 * Economic Flows card shows the need icon exactly as the retired diagram did, and the Resources
 * exploitation card (the one home, T2-10) names what each resource draws on.
 */
describe('writer reach — the facts the folded sections carried stay on a page', () => {
  test('the Economic Flows card renders the chain\'s need icon, from the chain record', () => {
    useStore.setState({ campaigns: [] });
    const town = {
      ...SPEAKING,
      economicState: {
        ...SPEAKING.economicState,
        activeChains: [{
          chainId: 'mill_test', status: 'impaired', label: 'Milling', needLabel: 'Food', needIcon: '⚙', needColor: '#555',
          processingInstitutions: ['Mill'], outputs: ['Flour'],
        }],
      },
    };
    const { container } = render(e(EconomicsTab, { settlement: town, saveId: null, publicDossier: true }));
    const icon = container.querySelector('[data-testid="flow-need-icon"]');
    expect(icon, 'the need icon is not on the Economic Flows card').toBeTruthy();
    expect(icon.textContent.trim()).toBe('⚙');
  });

  test('the Resources exploitation card names what each resource draws on (dependsOn)', () => {
    const town = {
      ...GROUND,
      resourceAnalysis: {
        ...GROUND.resourceAnalysis,
        exploitation: {
          fullyExploited: [{ rawResource: 'livestock', exportValue: 'medium', dependsOn: ['grazing land'] }],
          partiallyExploited: [{ rawResource: 'wool', exportValue: 'high', dependsOn: ['sheep', 'grazing land'] }],
          unexploited: [{ rawResource: 'animal hides', exportValue: 'low', dependsOn: ['livestock', 'game'], processingInstitutions: ['Tannery'] }],
        },
      },
    };
    const text = render(e(ResourcesTab, { settlement: town, publicDossier: true })).container.textContent;
    expect(text).toContain('Draws on: grazing land');
    expect(text).toContain('Draws on: sheep, grazing land');
    expect(text).toContain('Draws on: livestock, game');
  });
});
