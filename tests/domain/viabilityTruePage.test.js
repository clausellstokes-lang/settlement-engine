/**
 * viabilityTruePage.test.js — VIABILITY-TRUE (the tenth chair's G53, G56 (4), G61): EVERY LINE OF THE OUTLOOK'S VIABILITY SLOT
 * AND BOTH FALLBACKS HOLDS TO ITS CLAIM AGAINST WHAT THE SAME PAGE PRINTS.
 * THE ORACLE (the page's own leaves, read here, not the cure's gates): the Food Security row's pounds brought in
 * (`foodRowShown.js`, with the tab's carrier test), the Economics tab's printed arriving list (`tradeListsAsPrinted`) and its
 * "Needed, and not brought in" list (`needed`), a food source's own good on that list (`commoditiesShown.js ::
 * isFoodSourceGood`), and the debt line (the `indebted` stress's own sentence, "owes an outside power more than it can ever
 * repay"). RED FIRST at the line 9d22f040e: the named places each printed a line its own page denied.
 * Also G56 (1): the engine's OLDER safety sentence ("which faction controls a district", written until 2026-11-09) is trimmed
 * as the current one is (`guardLineUnderTheLaw.js :: safetyLineSaidOnce`).
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { deriveViability } from '../../src/domain/display/dossierViewModel.js';
import { tradeListsAsPrinted } from '../../src/domain/display/tradeListDisplay.js';
import { foodRowShown } from '../../src/domain/display/foodRowShown.js';
import { carriersOf } from '../../src/domain/display/foodCarrier.js';
import { isFoodSourceGood } from '../../src/domain/display/commoditiesShown.js';
import { generalDeskLines } from '../../src/components/new/generalDeskRead.js';
import { economyDeskRead } from '../../src/components/new/economyDeskRead.js';
import { DOSSIER_STATE_PROSE_POWER } from '../../src/data/dossierStateProse/power.generated.js';
import { safetyLineSaidOnce } from '../../src/domain/display/guardLineUnderTheLaw.js';
import { owesDebtShown, nothingLaidByShown } from '../../src/domain/display/solvencyShown.js';
import { economicSurvivalBandOf } from '../../src/domain/display/defenseScoreBands.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { collectPlotHooks } from '../../src/domain/dossier/plotHooks.js';
import { DOSSIER_STATE_PROSE_ECONOMY } from '../../src/data/dossierStateProse/economy.generated.js';
import { variantByVid } from '../helpers/drawnProse.js';
import { birth as soakBirth, ensureLaws } from '../../scripts/audit/soak-review/corpus.mjs';
import { readFileSync, readdirSync } from 'node:fs'; // SURVEY S-B: the pin's scan
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOSSIER_STATE_PROSE_ECONOMY as DOSSIER_STATE_PROSE_ECONOMY_SB } from '../../src/data/dossierStateProse/economy.generated.js';
import { variantFactDeclaration } from '../../src/domain/display/stateProse/stateProseKernel.js';
import { FACT_DIMENSIONS, atomHolds, parseAtom } from '../../src/domain/facts/factVocabulary.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { factsAnswered } from '../../src/domain/facts/factsAnswered.js';
import { withPresumptionLedger } from '../../src/domain/facts/presumptionLedger.js'; // SURVEY S-B2: the slots' vids, read from the ledger
import { defenseDeskRead } from '../../src/components/new/defenseDeskRead.js';
import { DOSSIER_STATE_PROSE_DEFENSE as DOSSIER_STATE_PROSE_DEFENSE_SB4 } from '../../src/data/dossierStateProse/defense.generated.js'; // SURVEY S-B-4
import { declarationAdmits } from '../../src/domain/facts/factVocabulary.js'; // SURVEY S-B-4

/** C's birth (`birthConfig({ settType })`, the close's make-plan.mjs) @param {string} seed */
const c = (seed) => generateSettlementPipeline(birthConfig({ settType: seed.split('-')[1] }), null, { seed, customContent: {} });

/** What the page prints, by its own leaves. @param {any} s */
function page(s) {
  const lists = tradeListsAsPrinted(s);
  const pounds = Number(foodRowShown(s, !!carriersOf(s, s?.economicState))?.fb?.importCoverage) || 0;
  const arriving = lists.imports.map(String);
  return {
    food: pounds > 0 || arriving.some(isFoodSourceGood), any: pounds > 0 || arriving.length > 0, needed: lists.needed.length > 0,
    debt: JSON.stringify(s?.stress || []).includes('more than it can ever repay'),
  };
}
/** The lines and what makes each false on its page. */
const LINES = /** @type {Array<[string, RegExp, (p: ReturnType<typeof page>) => boolean]>} */ ([
  ['L1 feeds itself, pays its own way', /feeds itself and pays its own way\./, (p) => p.food || p.debt],
  ['L2 grows and makes what it needs, owes no one', /grows what it eats and makes what it needs, and owes no one/, (p) => p.food || p.needed || p.debt],
  ['L3 nothing needed comes from outside', /^VIABLE: Nothing .* needs to get through the year has to come from outside\./, (p) => p.food || p.needed],
  ['L4 feeds itself and buys in part', /feeds itself and pays its way, and buys in some of what it cannot make/, (p) => p.food || p.debt || !p.any],
  ['L5 some of what it uses is bought in', /it grows, and what it spends it earns; some of what it uses is bought in/, (p) => p.food || p.debt || !p.any],
  ['twin A buying in', /gets through the year, buying in (some of )?what its own land and trades do not provide/, (p) => !p.any],
  ['twin A universal', /gets through the year, buying in what its own land and trades do not provide/, (p) => p.needed],
  ['twin B goes without', /on its own land and trades, and goes without/, (p) => p.any],
  ['strained: keeps order and pays its way', /keeps order and pays its way, but it has to buy food/, (p) => p.debt],
]);
/** @param {any} s @returns {string[]} the lines false on the page, by name */
function falseLines(s) {
  const t = String(deriveViability(s).summary); const p = page(s);
  /** @type {string[]} */ const out = LINES.filter(([, re, bad]) => re.test(t) && bad(p)).map(([n]) => n);
  // DS-GEN-18 BOUGHT-IN v2, computed from its pool (never a literal anchor): "buys in some of what it cannot make" holds only
  // where something arrives (its unmet-need fault is cured by its words, G61 (2))
  const name = String(s?.name ?? '');
  const bought = variantByVid({ leaf: 'general', blockId: 'DS-GEN-18', poolKey: 'BOUGHT-IN', vid: 2, slots: { settlement: name } });
  if (name && JSON.stringify(generalDeskLines(s)).includes(bought) && !p.any) out.push('general: buys in, nothing arrives');
  return out;
}

beforeAll(async () => { await loadGenerationLawPayloads(); await ensureLaws(); }, 120000);

// RE-KEYED on 2026-12-23 (RUN 21): the forge was set again (3d53e4737e what stands where, 3f08e515fe the past, 967fc90e9b what a place
// sells and buys), and the towns marked RUN 21 below no longer hold the fact their case is about. Each new one stands on the lowest town of its own family
// (C or V, its size) that holds it AND on which the line would be drawn with its cure taken off (scratch mutants, one line at a time,
// tried first on the old towns of the old forge, which they all show); where no town of its size among four hundred does, the next size or
// family this file uses. The old town stands beside each new one.
describe('VIABILITY-TRUE: the named places print no line their own page denies', () => {
  /** each named place, the line it printed at the line 9d22f040e, and why the page denied it */
  const NAMED = /** @type {Array<[string, () => any, string]>} */ ([
    ['C dp-thorp-0 (L4 beside the debt line)', () => c('dp-thorp-0'), 'L4'],
    ['C dp-village-89 (L1 beside food arriving)', () => c('dp-village-89'), 'L1'],
    ['C dp-thorp-81 (twin A beside "Needed, and not brought in")', () => c('dp-thorp-81'), 'twin A'],
    ['C dp-hamlet-105 (the general line beside an unmet need)', () => c('dp-hamlet-105'), 'general'],
    ['soak1k-276 (L2 "owes no one" beside the debt line)', () => soakBirth(276).settlement, 'L2'],
  ]);
  for (const [name, born, line] of NAMED) {
    test(name, () => {
      const s = born();
      expect(String(deriveViability(s).summary)).toMatch(/VIABLE/); // the place is read, its verdict printed
      expect(falseLines(s)).toEqual([]);
      expect(line.length).toBeGreaterThan(1);
    }, 120000);
  }
});

describe('VIABILITY-TRUE: every birth of C\'s thorps and hamlets (300): no line false on its page', () => {
  test('false lines 0', () => {
    /** @type {string[]} */ const bad = [];
    let printed = 0;
    for (const size of ['thorp', 'hamlet']) for (let i = 0; i < 150; i++) {
      const s = c(`dp-${size}-${i}`);
      if (deriveViability(s).summary) printed++;
      for (const l of falseLines(s)) bad.push(`dp-${size}-${i}: ${l}`);
    }
    expect(printed).toBe(300);
    expect(bad).toEqual([]);
  }, 900000);
});

describe('G56 (1): the engine\'s older safety sentence is trimmed as the current one is', () => {
  const record = { powerStructure: { stability: 'No stable governing authority' } };
  test('the older wording (written until 2026-11-09) drops its opening clause', () => {
    const old = 'No stable governing authority. Enforcement is inconsistent; which faction controls a district determines what rules apply.';
    expect(safetyLineSaidOnce(old, record, { audience: 'owner' })).toBe('Enforcement is inconsistent; which faction controls a district determines what rules apply.');
  });
  test('control: the current wording is trimmed as before, and an owner\'s own line is not', () => {
    expect(safetyLineSaidOnce('No stable governing authority. Enforcement is inconsistent; which power controls a district determines what rules apply.', record, { audience: 'owner' }))
      .toBe('Enforcement is inconsistent; which power controls a district determines what rules apply.');
    const own = 'No stable governing authority; the three farms each keep their own peace.';
    expect(safetyLineSaidOnce(own, record, { audience: 'owner' })).toBe(own);
  });
});

/*
 * G72 (6) (CURE-119): FOOD THAT ARRIVES UNDER OTHER NAMES. `commoditiesShown.js :: isFoodSourceGood` also answers yes to the
 * whole words `provisions` and `game`. The oracle here is the page's printed arriving list read by NAME ("Preserved
 * provisions"), not the leaf under test. RED FIRST (ef10a71f3a + cures 1, 2, 4, 5): both towns failed: r7x-town-68
 * "Flachsteig feeds itself and pays its own way." (L1), C dp-town-101 "What Breitenfeld eats it grows, and what it spends it
 * earns; some of what it uses is bought in." (L5); and the word list ([false, false, false, true]).
 */
describe('G72 (6): no feeds-itself line beside an arriving "Preserved provisions"', () => {
  /** The second reader's dials (its `r7x` corpus). */
  const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
  /** The lines that say the place feeds itself (the reader's L1, L2, L4, L5). */
  const FEEDS_ITSELF = /feeds itself|eats it grows|grows what it eats/;
  // RE-KEYED (RUN 21): r7x-town-68 to -145, C dp-town-101 to dp-town-5, the lowest where Preserved provisions are the only food that arrives
  test('r7x-town-145 and C dp-town-5 print a viability line, and not one that says the place feeds itself', () => {
    const towns = [
      generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: 'town' }), null, { seed: 'r7x-town-145', customContent: {} }),
      c('dp-town-5'),
    ];
    for (const s of towns) {
      expect(tradeListsAsPrinted(s).imports.map(String), 'the premise: Preserved provisions arrive').toContain('Preserved provisions');
      expect(tradeListsAsPrinted(s).imports.map(String).filter(isFoodSourceGood), 'the premise: and no other food does').toEqual(['Preserved provisions']);
      const summary = String(deriveViability(s).summary);
      expect(summary, 'the slot prints a viability line').toMatch(/^VIABLE: /);
      expect(FEEDS_ITSELF.test(summary), `${s.name}: ${summary}`).toBe(false);
    }
  }, 120_000);
  test('provisions and game are food by the whole word; provisioning, gaming, salt and hides are not', () => {
    expect(['Preserved provisions', 'Game and hides (furs, leather)', 'Provisions', 'game meat', 'Gaming tables', 'Salt', 'Hides', 'Ship provisioning'].map(isFoodSourceGood))
      .toEqual([true, true, true, true, false, false, false, false]);
  });
});

// RULING-R (the eleventh chair, 2026-11-27), R5 / R10 / R12 (unit B2): a line that says the place HAS SAVINGS (DS-ECO-8
// COMFORTABLE v1 "money laid by", v2 "put things by"; MODERATE v3 "a little in hand") stands down where the record holds a
// present place debt (the indebted stress, the outside_debt tension or the timeline's outside_debt event) or an Economic
// Survival row of Weak or Critical (DS-DEF-2's "nothing laid by" / "would have to borrow"); a line that says it PAYS ITS WAY
// or OWES NO ONE (DS-ECO-1 C3 v2; the Outlook's L1, L2, L4, L5) stands down on the debt alone (beside the Weak grade alone it
// is ruled no fault). The forbidden words are computed from the pools (never a literal anchor). The named places are the
// measure's own (rmeasure/R-REPORT.md, R5): each printed the savings or pays-its-way line beside the other side at 42883b5c4.
/** @param {any} s the record with every hook of its outside_debt events taken off */
const withoutDebtHooks = (s) => {
  const t = structuredClone(s);
  for (const e of t.history?.historicalEvents || []) if (e?.templateType === 'outside_debt') e.plotHooks = [];
  return t;
};
describe('RULING-R B2: no savings or pays-its-way line beside a present place debt or nothing laid by', () => {
  /** @param {string} blockId @param {string} poolKey @param {number} vid @param {any} s */
  const words = (blockId, poolKey, vid, s) => variantByVid({ leaf: 'economy', blockId, poolKey, vid, slots: { settlement: String(s.name) } }).split('. ')[0];
  /** @param {any} s @returns {string} every economy desk line the owner's page draws, and the Outlook's verdict */
  const printed = (s) => `${JSON.stringify(economyDeskRead(s))} ${deriveViability(s).summary}`;
  const NAMED = /** @type {Array<[string, string, Array<[string, string, number]>]>} */ ([
    // [seed, the other side the record holds, the lines it printed beside it]
    ['dp-thorp-3', 'Economic Survival Weak', [['DS-ECO-8', 'COMFORTABLE', 1]]],
    // RE-POINTED by RULING 122-B-5: its timeline's outside_debt event is the town's past, not a debt in force, so only its
    // Weak Economic Survival row stands the savings line down; its pays-its-way line may print again
    ['dp-thorp-42', 'Economic Survival Weak (a past Debt Crisis is not owing)', [['DS-ECO-8', 'COMFORTABLE', 2]]],
    // dp-thorp-99 to -264 and dp-village-141 to -295 (RUN 21): neither holds the tension now
    // RE-KEYED 2026-12-25: dp-thorp-264 -> dp-town-52, dp-village-295 -> dp-city-27, why: neither holds the tension now; the lowest C places that hold it and would draw the line with its cure taken off
    ['dp-town-52', 'the outside_debt tension', [['DS-ECO-1', 'COMBINATION C3: the middle rungs', 2]]],
    ['dp-city-27', 'the outside_debt tension', [['DS-ECO-8', 'COMFORTABLE', 1]]],
    // RULING 122-B-2 (F6, UNIT 2 (c)): the MODERATE row and the CRITICAL band, each held by a town its removal moves (the
    // measure at this tip: without the MODERATE row these print v3, "pays its own way and has a little in hand"; with
    // CRITICAL not counted as nothing laid by, dp-thorp-107 prints COMFORTABLE v2, "put things by")
    ['dp-hamlet-14', 'Economic Survival Weak (the MODERATE row)', [['DS-ECO-8', 'MODERATE', 3]]],
    ['dp-village-45', 'a place debt in force (the MODERATE row)', [['DS-ECO-8', 'MODERATE', 3]]],
    ['dp-thorp-107', 'Economic Survival Critical', [['DS-ECO-8', 'COMFORTABLE', 1], ['DS-ECO-8', 'COMFORTABLE', 2]]],
  ]);
  for (const [seed, side, lines] of NAMED) {
    test(`C ${seed} (${side}): the savings and pays-its-way lines stand down, and the rung still speaks`, () => {
      const s = c(seed);
      if (side === 'the outside_debt tension') expect(s.history.currentTensions.map((/** @type {any} */ t) => t.type), 'the premise: the tension stands').toContain('outside_debt');
      const page = printed(s);
      expect(lines.map(([b, k, v]) => [b, v, page.includes(words(b, k, v, s))])).toEqual(lines.map(([b, , v]) => [b, v, false]));
      expect(economyDeskRead(s).prosperityRung).toBeTruthy(); // another line of the rung prints in its place
    }, 120000);
  }
  test('C dp-thorp-107: its Economic Survival row reads Critical, and that is "nothing laid by"', () => {
    const s = c('dp-thorp-107');
    expect([economicSurvivalBandOf(s), owesDebtShown(s), nothingLaidByShown(s)]).toEqual(['CRITICAL', false, true]);
  }, 120000);
  // RE-POINTED by RULING 122-B-5 (the chair, 2026-11-28, overturning 122-B-1 (i) in that part): THE PLACE OWES WHERE THE
  // RECORD HOLDS THE DEBT IN FORCE, the indebted stress or the outside_debt tension; a past event never makes a present
  // debt, whether or not its hook prints. dp-thorp-42's Debt Crisis (its hook printed) leaves the Outlook as it reads with
  // the event's hooks taken off.
  test('C dp-thorp-42 (the outside_debt event alone): not owing; the Outlook reads as with the event\'s hooks off', () => {
    const s = c('dp-thorp-42');
    expect((s.history.historicalEvents || []).map((/** @type {any} */ e) => e.templateType)).toContain('outside_debt');
    expect(owesDebtShown(s)).toBe(false);
    expect(String(deriveViability(s).summary)).toMatch(/^VIABLE/);
    expect(String(deriveViability(s).summary)).toBe(String(deriveViability(withoutDebtHooks(s)).summary));
  }, 120000);
  // RE-KEYED (RUN 21; 3f08e515fe, the past): dp-thorp-105 (64 years back) holds no Debt Crisis now; dp-thorp-8 is the lowest whose hook prints
  test('C dp-thorp-8 (a Debt Crisis 73 years back whose hook prints): not owing; its solvent header line prints again', () => {
    const s = c('dp-thorp-8');
    const ev = (s.history.historicalEvents || []).filter((/** @type {any} */ e) => e.templateType === 'outside_debt');
    expect(ev.map((/** @type {any} */ e) => e.yearsAgo)).toContain(73);
    expect(collectPlotHooks(s).some((h) => h.category === 'history' && (h.parties || []).some((p) => p.kind === 'history' && ev.some((e) => e.name === String(/** @type {any} */ (p).eventId)))), 'the premise: its hook prints').toBe(true);
    expect(owesDebtShown(s)).toBe(false);
    const header = economyDeskRead(s).prosperityHeader;
    expect([header?.provenance?.poolKey, typeof header?.sentence === 'string' && header.sentence.length > 0]).toEqual(['COMBINATION C3: the middle rungs', true]);
  }, 120000);
  // RULING 122-B-1 (i), the chair, 2026-11-27: the timeline's outside_debt event is the place owing only where its page says
  // the creditor is collecting NOW, its hook printed on the Plot Hooks tab (`collectPlotHooks`). An old Debt Crisis whose
  // event carries no hook prints only its past in the History timeline: there "pays its way" still prints.
  // RE-KEYED 2026-12-25: dp-thorp-4 -> dp-hamlet-138, dp-town-99 -> dp-town-6, why: ea2fd379b6 (what a place sells and buys) moved what the places earn; the lowest C place with an old, hookless Debt Crisis that draws the first line, and the lowest C town that draws the second
  test('C dp-hamlet-138 and dp-town-6 (an old Debt Crisis, no hook printed): "pays its way" still prints', () => {
    const thorp = c('dp-hamlet-138');
    const ev = (thorp.history.historicalEvents || []).filter((/** @type {any} */ e) => e.templateType === 'outside_debt');
    expect(ev.map((/** @type {any} */ e) => [e.yearsAgo, (e.plotHooks || []).length])).toEqual([[100, 0]]);
    // point 124 (the keyed draw stands on the town's id): the pays-its-way row drawn is now SS5 (gate `paysItsWay` as SS1's), not SS1
    expect(String(deriveViability(thorp).summary)).toMatch(/what it spends it earns; some of what it uses is bought in\./);
    // point 124 (the desk keys on the town's id): dp-town-120 no longer draws C3 v2; dp-town-99 (an old Debt Crisis 178 years ago,
    // no hook) is the first C town of the case that does (probed dp-town-0..149)
    const town = c('dp-town-6');
    expect(printed(town).includes(words('DS-ECO-1', 'COMBINATION C3: the middle rungs', 2, town))).toBe(true);
  }, 120000);
  test('DS-POW-6 "operation role unlicensed revenue" v2 no longer says the town owes (re-worded in place, its vid kept)', () => {
    const pool = /** @type {any} */ (DOSSIER_STATE_PROSE_POWER)['DS-POW-6'].pools['operation role unlicensed revenue'];
    expect(pool.map((/** @type {any} */ v) => v.vid)).toEqual([1, 2, 3]);
    const v2 = String(pool.find((/** @type {any} */ v) => v.vid === 2).text);
    expect([/^The town's debts/.test(v2), /^Debts run up in one house here/.test(v2)]).toEqual([false, true]);
  });
});

// SURVEY S-B (the eleventh chair's SURVEY-DESIGN §5; RULING S-B-1 of 2026-11-28): THE TWO MISSING CLAIMS ARE ATOMS. `place debt`
// (the page says the place owes a debt now: `solvencyShown.js :: owesDebtShown`, called, never re-spelled) and `nothing laid by`
// (the Economic Survival row Weak or Critical: `nothingLaidByShown`, moved to its fact home). The savings and pays-its-way lines
// DECLARE them on the excludes side in their own pools, so the door refuses them; the economy desk's code table is retired.
// `place debt` is answered at the desks' door (`factsAnswered.js`) ONLY, so plain `factsOf` answers it UNKNOWN (fail-closed). S-B put
// it there to avoid an import cycle through `plotHooks.js`; since RULING 122-B-5 the reader no longer reaches it (moving the atom
// onto plain `factsOf` is the chair's to rule).
describe('SURVEY S-B: `place debt` and `nothing laid by`, two atoms with one reader each, declared by the lines that say otherwise', () => {
  const ECO = /** @type {any} */ (DOSSIER_STATE_PROSE_ECONOMY_SB);
  /** @param {string} b @param {string} k @param {number} vid */
  const decl = (b, k, vid) => variantFactDeclaration(ECO[b].pools[k].find((/** @type {any} */ v) => v.vid === vid));
  test('both atoms parse, and each dimension has its reader', () => {
    expect([parseAtom('place debt')?.dimension, parseAtom('nothing laid by')?.dimension]).toEqual(['place debt', 'nothing laid by']);
    expect([typeof FACT_DIMENSIONS['place debt']?.reader, typeof FACT_DIMENSIONS['nothing laid by']?.reader]).toEqual(['function', 'function']);
  });
  test('the readers ARE the page\'s two functions, on every side of each (planted records and C births)', () => {
    const debtStress = { stress: [{ type: 'indebted' }] };
    const debtTension = { history: { currentTensions: [{ type: 'outside_debt' }] } };
    const weak = { defenseProfile: { scores: { economic: 1 } } };
    const strong = { defenseProfile: { scores: { economic: 99 } } };
    const records = [debtStress, debtTension, weak, strong, {}, ...['dp-thorp-3', 'dp-thorp-42', 'dp-thorp-99', 'dp-village-141', 'dp-thorp-4'].map(c)];
    for (const r of records) {
      const facts = factsAnswered(r, {}).facts;
      expect([atomHolds('place debt', facts), atomHolds('nothing laid by', facts)]).toEqual([owesDebtShown(r), nothingLaidByShown(r)]);
    }
    expect(records.map((r) => atomHolds('place debt', factsAnswered(r, {}).facts)).slice(0, 5)).toEqual([true, true, false, false, false]);
    expect(records.map((r) => atomHolds('nothing laid by', factsAnswered(r, {}).facts)).slice(0, 5)).toEqual([false, false, true, false, false]);
  }, 240000);
  test('plain `factsOf` answers `place debt` UNKNOWN (fail-closed) and `nothing laid by` from its home', () => {
    const r = { stress: [{ type: 'indebted' }], defenseProfile: { scores: { economic: 1 } } };
    expect([atomHolds('place debt', factsOf(r)), atomHolds('nothing laid by', factsOf(r))]).toEqual([undefined, true]);
  });
  test('the savings and pays-its-way lines declare them (excludes) in their own pools; the savings street line is no longer colour', () => {
    expect([...decl('DS-ECO-8', 'COMFORTABLE', 1).excludes].sort()).toEqual(['crisis: indebted', 'nothing laid by', 'place debt']);
    expect([...decl('DS-ECO-8', 'COMFORTABLE', 2).excludes].sort()).toEqual(['nothing laid by', 'place debt']);
    expect(ECO['DS-ECO-8'].pools.COMFORTABLE.find((/** @type {any} */ v) => v.vid === 2).marks).toEqual(['no place debt', 'no nothing laid by']); // was ['colour']
    expect([...decl('DS-ECO-8', 'MODERATE', 3).excludes].sort()).toEqual(['nothing laid by', 'place debt']);
    expect([...decl('DS-ECO-1', 'COMBINATION C3: the middle rungs', 2).excludes]).toEqual(['place debt']); // beside the Weak grade alone it is no fault
  });
  // THE PIN (RULING S-B-1 (1)): a pool drawn through plain `factsOf` (a birth draw) that declared `place debt` on either side
  // would be refused there SILENTLY (the atom is unanswered off the desks' door). So the atom is declared only in the state-prose
  // leaves, which every desk draws through `factsAnswered`. The plant below proves the scan sees a declaration.
  test('THE PIN: `place debt` is declared only where the desks\' door answers it (red by a plant)', () => {
    const plant = { 'src/data/somePool.js': "export const POOL = [{ text: 'The place is in hock.', needs: ['place debt'] }];" };
    expect(placeDebtDeclaredOffTheDoor(plant)).toEqual(['src/data/somePool.js']);
    expect(placeDebtDeclaredOffTheDoor({})).toEqual([]);
  }, 60000);
});

/** Every source file of `src/` (and the planted ones) that spells `place debt` as an atom, outside the homes that answer it and
 * the state-prose leaves every desk draws through `factsAnswered`. @param {Record<string, string>} planted */
function placeDebtDeclaredOffTheDoor(planted) {
  const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
  // SURVEY S-C: the table of exclusions names the atom as DATA (`claimExclusions.js`); it is never drawn, so it declares nothing
  const DOOR = /^src\/data\/dossierStateProse\/[a-z]+\.generated\.js$|^src\/domain\/facts\/(factVocabulary|claimExclusions)\.js$/;
  /** @param {string} d @param {string[]} out */
  const walk = (d, out) => { for (const e of readdirSync(join(ROOT, d), { withFileTypes: true })) { const p = `${d}/${e.name}`; if (e.isDirectory()) walk(p, out); else if (/\.(js|jsx|mjs)$/.test(e.name)) out.push(p); } return out; };
  const files = Object.fromEntries(walk('src', []).map((p) => [p, readFileSync(join(ROOT, p), 'utf8')]));
  Object.assign(files, planted);
  /** @param {string} t a source text without its comments (a comment may name the atom; only code declares it) */
  const code = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '');
  return Object.entries(files).filter(([p, s]) => !DOOR.test(p) && /['"`](?:no\s+)?place debt['"`]/.test(code(s))).map(([p]) => p).sort();
}

// SURVEY S-B2 (the eleventh chair's message of 2026-11-28 06:05 UTC; RULING 122-B-2 F2, F3): BESIDE A PLACE DEBT NO LINE CLAIMS
// MONEY IN HAND, A YEARLY SURPLUS, A BALANCE UNTOUCHED BY THE CRISIS OR FREEDOM FROM DEBT, AND NO SOLVENCY SLOT IS LEFT EMPTY.
// The four slots (the header DS-ECO-1, the standing-of-living and treasury tiles' one draw DS-ECO-8, the Defense desk's Economic
// Survival row DS-DEF-2), read by the vid each draws (the presumption ledger around the two desks). The towns are the measure's
// (`docs/chair/2026-11-27/eleventh/survey/table/S-B2-slots.tsv`).
describe('SURVEY S-B2: the solvency slots beside a place debt, and beside nothing laid by alone', () => {
  /** @param {string} key `C:<seed>` or `V:<seed>` */
  const born = (key) => {
    const [corpus, seed] = key.split(':'); const size = seed.split('-')[1];
    return generateSettlementPipeline(birthConfig(corpus === 'C' ? { settType: size } : { ...DEFAULT_CONFIG, settType: size, _randomizePriorities: true }), null, { seed, customContent: {} });
  };
  const RUNGS = /^DS-ECO-8::(SUBSISTENCE|STRUGGLING|POOR|MODERATE|COMFORTABLE|PROSPEROUS|WEALTHY)$/;
  /** @param {any} s @returns {{ header: string, rung: string, survival: string }} each slot's `<pool key>#<vid>`, or EMPTY */
  const slots = (s) => {
    const { ledger } = withPresumptionLedger(() => { economyDeskRead(s); defenseDeskRead(s); });
    const k = ledger.filter((n) => n.drawKind === 'K');
    /** @param {RegExp} re */
    const at = (re) => { const n = k.find((x) => re.test(x.pool)); return n ? `${n.pool.split('::').slice(1).join('::')}#${n.lineId}` : 'EMPTY'; };
    return { header: at(/^DS-ECO-1::/), rung: at(RUNGS), survival: at(/^DS-DEF-2::Economic Survival: /) };
  };
  const SOLVENT = new Set(['COMBINATION C3: the middle rungs#1', 'COMBINATION C3: the middle rungs#2', 'MODERATE#1', 'MODERATE#3', 'COMFORTABLE#1', 'COMFORTABLE#2',
    ...[1, 3, 4, 8, 9, 10, 11, 12].map((v) => `Economic Survival: STRONG#${v}`)]);
  test('a place that owes prints no solvency claim in any of the four slots, and none of them is empty', () => {
    // RE-POINTED by RULING 122-B-5 at the merge of points 122 and 123: C dp-thorp-8 and dp-town-48 and V dp-village-6 owed by the
    // Debt Crisis hook alone, which is no debt in force; they leave the list (the line's 122-B-4 block pins that C's two owe for no
    // one; V dp-village-6 now prints C3 v1, a margin line beside no debt).
    // RE-AIMED 2026-12-22 (the grid's law): C dp-town-133 owes no one now; the family's first town that owes, dp-town-13
    // RE-KEYED (RUN 21): C dp-town-83 to -23 and V dp-city-2 to -7, which owe no one now
    const OWE = ['C:dp-thorp-0', 'C:dp-thorp-29', 'C:dp-town-23', 'C:dp-town-13', 'V:dp-city-7'];
    const got = OWE.map((key) => { const s = born(key); const r = slots(s); return [key, owesDebtShown(s), Object.values(r).filter((v) => SOLVENT.has(v) || v === 'EMPTY')]; });
    expect(got).toEqual(OWE.map((key) => [key, true, []]));
  }, 240000);
  test('where the debt is the crisis in force, the treasury tile does not say the accounts still balance', () => {
    const got = ['C:dp-thorp-0', 'C:dp-thorp-34'].map((key) => { const s = born(key); return [key, atomHolds('crisis: indebted', factsAnswered(s, {}).facts), slots(s).rung]; });
    expect(got.map(([key, debt, rung]) => [key, debt, rung === 'MODERATE#4'])).toEqual([['C:dp-thorp-0', true, false], ['C:dp-thorp-34', true, false]]);
  }, 120000);
  test('the comfortable towns whose standing tile was EMPTY now speak (their rung is drawn)', () => {
    // RE-KEYED (RUN 21): C dp-village-5 and -13 are not comfortable now, and no C village of four hundred shows the case: C dp-thorp-306 and
    // dp-hamlet-190 are the first of the other sizes whose tile is empty without the fill lines
    // RE-KEYED 2026-12-25: C dp-thorp-306 and dp-hamlet-190 -> C dp-city-9 and dp-metropolis-14, V dp-thorp-107 -> -68, V dp-village-6 -> -27, V dp-city-2 -> V dp-hamlet-9, why: ea2fd379b6 (what a place sells and buys) moved what the places earn;
    // the lowest places of C and V whose tile is empty without the fill lines (no C place under a city is one now)
    const EMPTIED = ['C:dp-city-9', 'C:dp-metropolis-14', 'V:dp-thorp-68', 'V:dp-thorp-129', 'V:dp-village-27', 'V:dp-hamlet-9'];
    expect(EMPTIED.map((key) => { const r = slots(born(key)).rung; return [key, /^COMFORTABLE#/.test(r)]; })).toEqual(EMPTIED.map((key) => [key, true]));
  }, 240000);
  // THE SURVEY'S JOIN (the twelfth chair's ruling of 2026-11-30 00:00 UTC): RE-POINTED under point 124's id key (52d8d175a, the line's
  // `pickKeyOf`: the desks' draws key on the town's id, not `_seed`; probed: with the old key this case passes on the join unchanged).
  // dp-thorp-19 draws MODERATE v4 under it; dp-thorp-13 is the first C town (thorps, then hamlets, from 0) holding "nothing laid by"
  // alone that prints MODERATE v1, the line's own pick for RULING 122-B-2's edge (K2-7). dp-hamlet-84's Economic Survival row moves
  // ADEQUATE v2 -> v3 by the same key; its header and tile hold.
  test('THE EDGE: nothing laid by ALONE may still print the margin line (MODERATE v1); a town with neither prints what it printed', () => {
    // ROUND 1, wealth (2026-12-25): -13 was Comfortable before its crisis, and v1 is not said of a place a crisis has lowered; -18 is the lowest C thorp that shows the edge
    const edge = born('C:dp-thorp-18'); // RE-KEYED (RUN 21): dp-thorp-13 is comfortable now; RE-KEYED 2026-12-25: back from -24, which struggles now, to -13, the first C town that shows the edge again
    expect([owesDebtShown(edge), nothingLaidByShown(edge), slots(edge).rung]).toEqual([false, true, 'MODERATE#1']);
    // ROUND 1, wealth (2026-12-25): dp-village-82 is lowered by its crisis; dp-town-34 is the lowest C town with neither fact that prints MODERATE v1
    const innocent = born('C:dp-town-34'); // RE-KEYED 2026-12-25: was C dp-hamlet-84, which has nothing laid by now; the lowest C place with neither fact that prints both margin lines
    expect([owesDebtShown(innocent), nothingLaidByShown(innocent), slots(innocent)]).toEqual([false, false,
      { header: 'COMBINATION C3: the middle rungs#3', rung: 'MODERATE#1', survival: 'Economic Survival: STRONG#1' }]);
  }, 120000);
});

// SURVEY S-B-3 (the chair's ruling of 2026-11-28, on the independent reader's fault): COMFORTABLE v6 said "keeps nothing back for a
// bad one" beside the Economics tab's food line "…with some to put by against a bad year" on 94 of its 97 towns of C. It names
// the money: "with no money set aside for a bad one". The id keeps its place (a correction in place, WORD_CORRECTIONS).
describe('SURVEY S-B-3: the nothing-laid-by tile line names the money, so it cannot read against the food put by', () => {
  test('COMFORTABLE v6 says no money is set aside, and never that nothing is kept back', () => {
    const v6 = /** @type {any} */ (DOSSIER_STATE_PROSE_ECONOMY_SB)['DS-ECO-8'].pools.COMFORTABLE.find((/** @type {any} */ v) => v.vid === 6);
    expect([v6.text, v6.marks]).toEqual(['The town lives comfortably from year to year, with no money set aside for a bad one.', ['nothing laid by']]);
  });
  test('C dp-thorp-3 (Khansaray), the reader\'s page: its tile prints the money line beside the food put by', () => {
    const s = c('dp-thorp-3');
    const rung = JSON.stringify(economyDeskRead(s).prosperityRung);
    expect([/no money set aside for a bad one/.test(rung), /keeps nothing back/.test(rung)]).toEqual([true, false]);
  }, 120000);
});

// RULING 122-B-2 (the eleventh chair, 2026-11-28; the independent reader's F2): BESIDE A PLACE DEBT IN FORCE
// (`owesDebtShown`) NO LINE CLAIMS MONEY IN HAND, A YEARLY SURPLUS, OR FREEDOM FROM DEBT. A yearly surplus is the same claim
// as "pays its way": on `owes`, DS-ECO-1 C3 refuses v1 AND v2, DS-ECO-8 MODERATE refuses v1 as well as v3. MODERATE v1 beside
// "nothing laid by" alone is ruled no fault (RULING-R R5's soft pair), and a place with neither fact prints what it printed.
// The vid a rung prints is read off the pool's own templates (never a literal anchor). RED FIRST at 003fd3b07: C dp-thorp-0
// printed C3 v1 and MODERATE v1, dp-thorp-29 MODERATE v1, dp-metropolis-138 and dp-town-83 C3 v1, each beside a place debt.
describe('RULING 122-B-2: no yearly-surplus line beside a place debt in force', () => {
  const C3 = 'COMBINATION C3: the middle rungs';
  /** @param {string} blockId @param {string} poolKey @param {any} rung @returns {number|null} the vid the rung prints */
  const vidOf = (blockId, poolKey, rung) => {
    if (!rung?.sentence || rung.provenance?.poolKey !== poolKey) return null;
    const esc = (/** @type {string} */ t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\{\w+\\\}/g, '.*?');
    const hits = (/** @type {any} */ (DOSSIER_STATE_PROSE_ECONOMY)[blockId].pools[poolKey])
      .filter((/** @type {any} */ v) => new RegExp(`^${esc(String(v.text))}$`).test(rung.sentence));
    return hits.length === 1 ? hits[0].vid : -1;
  };
  /** @param {any} s */
  const slots = (s) => {
    const d = economyDeskRead(s);
    return { header: [d.prosperityHeader?.provenance?.poolKey ?? null, vidOf('DS-ECO-1', C3, d.prosperityHeader)],
      rung: [d.prosperityRung?.provenance?.poolKey ?? null, vidOf('DS-ECO-8', 'MODERATE', d.prosperityRung)] };
  };
  // [seed, the slot's pool at the tip, the slot]: each printed a refused vid beside a place debt at 003fd3b07
  const OWES = /** @type {Array<[string, 'header'|'rung']>} */ ([
    // RE-KEYED 2026-12-25: were dp-thorp-0 (both slots), dp-thorp-29, dp-metropolis-0 and dp-town-13 (the header), why: ea2fd379b6 (what a place sells and buys) moved what the places earn; each the lowest C place of its size that owes and would draw a refused
    // line with its cure taken off
    ['dp-village-2', 'header'], ['dp-thorp-34', 'rung'], ['dp-town-13', 'rung'], ['dp-metropolis-75', 'header'], ['dp-town-23', 'header'], // RE-KEYED (RUN 21): dp-metropolis-138 and dp-town-83 owe no one now
  ]);
  test('C dp-village-2, dp-thorp-34, dp-town-13, dp-metropolis-75, dp-town-23 (a place debt in force): no C3 v1/v2 header, no MODERATE v1/v3 tile', () => {
    /** @type {Array<[string, string, boolean, boolean]>} */ const got = [];
    for (const [seed, slot] of OWES) {
      const s = c(seed);
      const [pool, vid] = slots(s)[slot];
      const refused = slot === 'header' ? [1, 2] : [1, 3];
      // the premise: the place owes, and the slot keys the pool (or stands empty: a refusal may leave no line, UNIT 1's count)
      got.push([seed, slot, owesDebtShown(s) && [slot === 'header' ? C3 : 'MODERATE', null].includes(pool), refused.includes(Number(vid))]);
    }
    expect(got).toEqual(OWES.map(([seed, slot]) => [seed, slot, true, false]));
  }, 300000);
  // RE-POINTED AT THE JOIN (the chair's ruling K2-7): under point 124's id key (`dossierViewModel.js :: viabilitySeed` ->
  // `pickKeyOf`) dp-thorp-19 draws MODERATE v4, so it no longer shows the edge. dp-thorp-13 is the first C town (thorps,
  // then hamlets, from 0) that under the id key holds "nothing laid by" alone (no place debt) and prints MODERATE v1: the
  // same meaning, that the cure still lets v1 print beside "nothing laid by" alone. A mutant (the v1 refusal widened to
  // `nothingLaidBy`) reds it.
  // RE-KEYED (RUN 21): dp-thorp-13 is comfortable now; dp-thorp-24 is the first C town that shows the edge
  // RE-KEYED 2026-12-25: dp-thorp-24 -> dp-thorp-13, why: 24 struggles now; 13 is the first C town that shows the edge again
  // ROUND 1, wealth (2026-12-25): re-keyed with THE EDGE above, dp-thorp-13 -> -18
  test('the edge: C dp-thorp-18 (nothing laid by alone) still prints MODERATE v1', () => {
    const s = c('dp-thorp-18');
    expect([owesDebtShown(s), nothingLaidByShown(s), slots(s).rung]).toEqual([false, true, ['MODERATE', 1]]);
  }, 120000);
  // RE-KEYED (RUN 21): dp-village-19 has nothing laid by now; dp-village-82 is the lowest with neither fact that prints both
  // ROUND 1, wealth (2026-12-25): no one place of the C towns read prints both now, so each line has its own: the header at dp-village-82, the tile at dp-town-34
  test('a place with neither fact: C dp-village-82 prints C3 v1 and C dp-town-34 MODERATE v1', () => {
    const [head, tile] = [c('dp-village-82'), c('dp-town-34')];
    expect([head, tile].map((s) => [owesDebtShown(s), nothingLaidByShown(s)])).toEqual([[false, false], [false, false]]);
    expect([slots(head).header, slots(tile).rung]).toEqual([[C3, 1], ['MODERATE', 1]]);
  }, 120000);
});

// RULING 122-B-4 (the eleventh chair, 2026-11-28; the survey's independent reader): THE HOOK LEG IS THE OWNER's EYE ONLY.
// `owesDebtShown` reads a past Debt Crisis as owing where its HOOK prints; a plot hook never travels on a player share, so
// what is composed FOR A READER (the shared page's stamp, `composePublicProse`; the player view) answers `owes` from the
// stress and the tension alone, while the owner's own tabs keep all three legs. On a town that owes by the hook alone the
// stamp is byte-equal with the Debt Crisis hook on the record and taken off (the plant); the owner's desk still moves.
// RED FIRST at 3f3e17099: the stamp of both towns moved with the hook.
describe('RULING 122-B-4: the shared page does not learn the hook', () => {
  /** @param {any} s the record with every hook of its outside_debt events taken off (the plant) */
  const unhooked = (s) => {
    const t = structuredClone(s);
    for (const e of t.history?.historicalEvents || []) if (e?.templateType === 'outside_debt') e.plotHooks = [];
    return t;
  };
  /** @param {any} s @returns {string} the stamp's economy desk and Outlook verdict sites */
  const stamped = (s) => {
    const blocks = /** @type {Record<string, unknown>} */ (composePublicProse(s)?.blocks || {});
    return JSON.stringify(Object.entries(blocks).filter(([k]) => k.startsWith('economy:') || k === 'viewModel:viability'));
  };
  // RE-POINTED by RULING 122-B-5: the hook leg is withdrawn for every audience (a past event is no debt in force), so the
  // reader takes no audience and dp-thorp-8, whose Debt Crisis hook prints, does not owe for anyone.
  test('C dp-thorp-8: the debt reader reads no past event, for any caller', () => {
    const s = c('dp-thorp-8');
    expect([owesDebtShown(s), owesDebtShown(s, { audience: 'player' }), owesDebtShown(s, { audience: 'dm' })]).toEqual([false, false, false]);
  }, 120000);
  for (const seed of ['dp-thorp-8', 'dp-town-48']) {
    // THE GUARD STAYS (RULING 122-B-5): the stamp is byte-equal with the Debt Crisis hook on and off, now by construction;
    // RE-POINTED: the owner's desk is byte-equal too, the hook no longer counting for the owner either.
    test(`C ${seed} (a past Debt Crisis whose hook prints): the stamp and the owner's desk are byte-equal with the hook on and off`, () => {
      const s = c(seed);
      const off = unhooked(s);
      expect(collectPlotHooks(s).length > collectPlotHooks(off).length, 'the premise: the record holds a printing debt hook').toBe(true);
      expect(stamped(s)).toBe(stamped(off));
      expect(JSON.stringify(economyDeskRead(s))).toBe(JSON.stringify(economyDeskRead(off)));
    }, 120000);
  }
});

// SURVEY S-B-4 (the survey's reader, CONFIRMED by mutants; RULING S-B-4 of 2026-11-28): S-B2's five DEBT lines NEED `place debt`,
// and a case per line holds it: each PRINTS on a born town that owes (its slot draws it, read off the presumption ledger), and is
// REFUSED BY `place debt` on a born town of the same pool that owes nothing. With the mark taken off (the reader's mutant), the
// refusal names no `place debt` and the case reds. The towns are the merged tree's (points 122 and 123, RULING 122-B-5).
describe('SURVEY S-B-4: each of S-B2\'s five debt lines prints where the place owes, and is refused by `place debt` where it does not', () => {
  const POOLS = { 'DS-DEF-2': /** @type {any} */ (DOSSIER_STATE_PROSE_DEFENSE_SB4)['DS-DEF-2'], 'DS-ECO-1': /** @type {any} */ (DOSSIER_STATE_PROSE_ECONOMY_SB)['DS-ECO-1'], 'DS-ECO-8': /** @type {any} */ (DOSSIER_STATE_PROSE_ECONOMY_SB)['DS-ECO-8'] };
  /** @param {any} s @param {RegExp} re @returns {string} the slot's `<pool key>#<vid>` (the ledger's K draw), or EMPTY */
  const drawn = (s, re) => {
    const { ledger } = withPresumptionLedger(() => { economyDeskRead(s); defenseDeskRead(s); });
    const n = ledger.find((x) => x.drawKind === 'K' && re.test(x.pool));
    return n ? `${n.pool.split('::').slice(1).join('::')}#${n.lineId}` : 'EMPTY';
  };
  // [block, pool key, vid, the slot's pool, a C town that owes and prints it, a C town of the same pool that owes nothing]
  // THE SURVEY'S JOIN (the twelfth chair's ruling of 2026-11-30 00:00 UTC): RE-POINTED under point 124's id key (52d8d175a, the line's
  // `pickKeyOf`: the desks' draws key on the town's id, not `_seed`; probed: with the old key this case passes on the join unchanged):
  // STRONG v14 dp-town-83 -> dp-town-16, COMFORTABLE v5 dp-village-39 -> dp-village-141, C3 v4 dp-thorp-106 -> dp-thorp-0, each the first
  // C town of the old town's size (0..149) that owes and prints the line on the join (scanned); the three others hold.
  // RE-KEYED (RUN 21): STRONG v14 dp-town-16 to -52, COMFORTABLE v5 dp-village-141 to -9, C3 v5 dp-thorp-99 to -6, which owe no one now.
  // RE-KEYED 2026-12-25: COMFORTABLE v5 dp-village-9 -> dp-city-9, C3 v4 dp-thorp-0 -> dp-village-13, C3 v5 dp-thorp-6 -> -34, MODERATE v5 dp-thorp-29 -> -34 (clean: -19 -> -5), why: ea2fd379b6 (what a place sells and buys) moved what the places earn;
  // each the first C place that owes and prints the line
  // ROUND 1, wealth (2026-12-25): C3 v4 dp-village-13 -> dp-thorp-0: 13 was Prosperous before its crisis, so its header is of the high rung
  const FIVE = /** @type {const} */ ([
    ['DS-DEF-2', 'Economic Survival: STRONG', 14, /^DS-DEF-2::Economic Survival: /, 'dp-town-52', 'dp-town-2'],
    ['DS-ECO-8', 'COMFORTABLE', 5, /^DS-ECO-8::(SUBSISTENCE|STRUGGLING|POOR|MODERATE|COMFORTABLE|PROSPEROUS|WEALTHY)$/, 'dp-city-106', 'dp-thorp-2'], // RE-KEYED 2026-12-25: -9 -> -106, why: -9 has no gap of food now (facts/foodGap.js) and draws v3; the lowest C place that owes and prints v5
    ['DS-ECO-1', 'COMBINATION C3: the middle rungs', 4, /^DS-ECO-1::/, 'dp-thorp-0', 'dp-thorp-2'],
    ['DS-ECO-1', 'COMBINATION C3: the middle rungs', 5, /^DS-ECO-1::/, 'dp-thorp-34', 'dp-thorp-2'],
    ['DS-ECO-8', 'MODERATE', 5, /^DS-ECO-8::(SUBSISTENCE|STRUGGLING|POOR|MODERATE|COMFORTABLE|PROSPEROUS|WEALTHY)$/, 'dp-thorp-34', 'dp-thorp-5'],
  ]);
  for (const [block, key, vid, slot, owes, clean] of FIVE) {
    test(`${block}::${key}#${vid}: printed on C ${owes} (owes), refused by \`place debt\` on C ${clean} (owes nothing)`, () => {
      const line = POOLS[block].pools[key].find((/** @type {any} */ v) => v.vid === vid);
      const decl = variantFactDeclaration(line);
      const a = c(owes); const b = c(clean);
      expect([owesDebtShown(a), drawn(a, slot)]).toEqual([true, `${key}#${vid}`]);
      const onA = declarationAdmits(decl, factsAnswered(a, {}).facts);
      const onB = declarationAdmits(decl, factsAnswered(b, {}).facts);
      expect([owesDebtShown(b), drawn(b, slot).split('#')[0], onA.admitted, onB.refused.includes('place debt')]).toEqual([false, key, true, true]);
    }, 240000);
  }
});


// SURVEY S-D U2, THE MONEY FAMILY (the eleventh chair's rulings of 13:45 and 15:01 UTC on `survey/table/S-D-MONEY.md` §1 and §6):
// the lines that claim a surplus, money in hand or reserves EXCLUDE `place debt` (the atom, 122-B-5's two legs), not only the
// indebted crisis; those that claim the town can afford anything at a Critical or Weak row exclude `nothing laid by` too. Each
// is refused on a born town of the merged tree that printed it beside the fact that rules it out (the measure's towns).
// RED FIRST: the lines declared `no crisis: indebted` or nothing at all.
describe('S-D U2: the money lines of the high rungs stand down beside a place debt (and beside nothing laid by where ruled)', () => {
  const ECO = /** @type {any} */ (DOSSIER_STATE_PROSE_ECONOMY_SB);
  const C1 = 'COMBINATION C1: a high rung on a working approach';
  /** @param {string} key `C:<seed>` or `V:<seed>` */
  const bornAt = (key) => {
    const [corpus, seed] = key.split(':'); const size = seed.split('-')[1];
    return generateSettlementPipeline(birthConfig(corpus === 'C' ? { settType: size } : { ...DEFAULT_CONFIG, settType: size, _randomizePriorities: true }), null, { seed, customContent: {} });
  };
  /** @param {any} s @param {RegExp} re */
  const drawnAt = (s, re) => {
    const { ledger } = withPresumptionLedger(() => { economyDeskRead(s); });
    const n = ledger.find((x) => x.drawKind === 'K' && re.test(x.pool));
    return n ? `${n.pool.split('::').slice(1).join('::')}#${n.lineId}` : 'EMPTY';
  };
  // [block, pool, vid, the atoms it must exclude]
  const LINES = /** @type {const} */ ([
    ['DS-ECO-1', C1, 2, ['place debt']], ['DS-ECO-1', C1, 7, ['place debt']], ['DS-ECO-8', 'MODERATE', 4, ['place debt']],
    ['DS-ECO-8', 'PROSPEROUS', 1, ['place debt', 'nothing laid by']], ['DS-ECO-8', 'PROSPEROUS', 3, ['place debt', 'nothing laid by']],
    ['DS-ECO-8', 'PROSPEROUS', 5, ['place debt']], ['DS-ECO-8', 'PROSPEROUS', 7, ['place debt']],
    ['DS-ECO-8', 'WEALTHY', 1, ['place debt']], ['DS-ECO-8', 'WEALTHY', 3, ['place debt', 'nothing laid by']],
  ]);
  test('each money line excludes the atoms ruled (and no longer leans on the indebted crisis alone)', () => {
    const got = LINES.map(([b, k, v]) => { const d = variantFactDeclaration(ECO[b].pools[k].find((/** @type {any} */ x) => x.vid === v)); return [`${k}#${v}`, [...d.excludes].sort()]; });
    expect(got.map(([id, ex], i) => [id, LINES[i][3].every((a) => ex.includes(a)), ex.includes('crisis: indebted')])).toEqual(LINES.map(([, k, v]) => [`${k}#${v}`, true, false]));
  });
  // [the slot's pool, the line it printed at the merged tree, the town (it owes, or has nothing laid by)]
  // RE-POINTED BY MEANING (THE SURVEY'S JOIN, the twelfth chair's ruling A as widened at 00:55 UTC, K2-7's method): under point 124's id
  // key (52d8d175a) nine of these towns no longer drew the line at all, so `d !== line` held by itself (the survey reader's mutants).
  // Each now stands on a town of the 1,800 (C and V, every size, 0..149, scanned on the join) where the UNCURED line IS drawn: its
  // mutant (the line's U2 cure taken off: `no place debt`, and `no nothing laid by` where U2 excluded both) reds the case, and it is
  // green with the cure on. C1 v2 dp-thorp-113 -> dp-village-94; C1 v7 dp-village-21 -> dp-thorp-17; PROSPEROUS v1 dp-thorp-143 ->
  // dp-thorp-5; v3 dp-thorp-14 -> dp-thorp-17 (v3 at dp-village-94 already bites); v5 dp-thorp-113 -> dp-village-94; v7 dp-village-27
  // -> dp-village-94; WEALTHY v1 V dp-city-126 -> V dp-metropolis-121; v3 V dp-hamlet-130 -> V dp-hamlet-118, V dp-village-133 ->
  // V dp-village-138.
  // RE-KEYED (RUN 21), by the same method, the mutant tried one line at a time: C1 v2 C dp-village-94 -> V dp-village-94 (no C town of the
  // small sizes' four hundred, none of the large ones' hundred and fifty); C1 v7 C dp-thorp-17 -> C dp-hamlet-19; PROSPEROUS v5 C dp-village-94
  // -> -299; v7 and v3 (the debt side) C dp-village-94 -> C dp-town-141 (no C village); WEALTHY v1 V dp-metropolis-121 -> -85.
  const MOVED = /** @type {const} */ ([
    // RE-KEYED 2026-12-25, by the same method (each line's cure taken off in scratch, the lowest place where it is then drawn): C1 v7 C dp-hamlet-19 -> V dp-city-7, PROSPEROUS v1 C dp-thorp-5 -> V dp-thorp-62,
    // v3 C dp-thorp-17 -> V dp-hamlet-74, v7 C dp-town-141 -> V dp-city-7, v3 beside a debt C dp-town-141 -> C dp-metropolis-44, why: ea2fd379b6 (what a place sells and buys) moved what the places earn; the four others still bite
    [/^DS-ECO-1::/, `${C1}#2`, 'V:dp-village-94'], [/^DS-ECO-1::/, `${C1}#7`, 'V:dp-city-7'],
    [/^DS-ECO-8::PROSPEROUS$/, 'PROSPEROUS#1', 'V:dp-thorp-62'], [/^DS-ECO-8::PROSPEROUS$/, 'PROSPEROUS#3', 'V:dp-hamlet-74'],
    [/^DS-ECO-8::PROSPEROUS$/, 'PROSPEROUS#5', 'C:dp-village-299'], [/^DS-ECO-8::PROSPEROUS$/, 'PROSPEROUS#7', 'V:dp-city-7'],
    // S-E-6 (the chair's ruling of 19:55 UTC on the reader's ruling-check): PROSPEROUS v3 and WEALTHY v1 beside a debt in force (C 2,
    // V 1). Built in U2 (4ff4979d7) before the ruling, so this case lands GREEN: the place-debt side of PROSPEROUS v3 at C dp-village-94
    // (dp-town-141 since RUN 21).
    [/^DS-ECO-8::PROSPEROUS$/, 'PROSPEROUS#3', 'C:dp-metropolis-44'],
    [/^DS-ECO-8::WEALTHY$/, 'WEALTHY#1', 'V:dp-metropolis-85'], [/^DS-ECO-8::WEALTHY$/, 'WEALTHY#3', 'V:dp-hamlet-118'], [/^DS-ECO-8::WEALTHY$/, 'WEALTHY#3', 'V:dp-village-138'],
  ]);
  for (const [slot, line, key] of MOVED) {
    test(`${key}: ${line} no longer prints beside the fact that rules it out, and the tile is not empty`, () => {
      const s = bornAt(key);
      const f = factsAnswered(s, {}).facts;
      const d = drawnAt(s, slot);
      expect([atomHolds('place debt', f) || atomHolds('nothing laid by', f), d === line, d === 'EMPTY']).toEqual([true, false, false]);
    }, 240000);
  }
  // THE WEALTHY TILE'S TWO FILL LINES (the chair's words, for the owner's veto; S-B-4: a case per new line): each PRINTS where its
  // atom holds, and is REFUSED by that atom on a Wealthy town that holds neither (which prints v3, as it did)
  // The words are COMPUTED from the leaf by vid (proseDrawnAnchors: a literal state-prose sentence is never a test anchor; the
  // twelfth chair's word of 2026-11-29), so this case holds each fill line's vid, its declaration and its draw, not its text.
  const FILLS = /** @type {const} */ ([
    [4, 'nothing laid by', 'V:dp-hamlet-130'],
    [5, 'place debt', 'V:dp-city-126'],
  ]);
  for (const [vid, atom, where] of FILLS) {
    const text = variantByVid({ leaf: 'economy', blockId: 'DS-ECO-8', poolKey: 'WEALTHY', vid, slots: { settlement: 'X' } });
    test(`WEALTHY#${vid} ("${text}") prints on ${where} (${atom}) and is refused by \`${atom}\` on V dp-thorp-24 (neither)`, () => {
      const line = ECO['DS-ECO-8'].pools.WEALTHY.find((/** @type {any} */ x) => x.vid === vid);
      expect([...variantFactDeclaration(line).needs]).toEqual([atom]);
      const on = bornAt(where); const off = bornAt('V:dp-thorp-24');
      expect([atomHolds(atom, factsAnswered(on, {}).facts), drawnAt(on, /^DS-ECO-8::WEALTHY$/)]).toEqual([true, `WEALTHY#${vid}`]);
      const r = declarationAdmits(variantFactDeclaration(line), factsAnswered(off, {}).facts);
      expect([r.refused.includes(atom), drawnAt(off, /^DS-ECO-8::WEALTHY$/)]).toEqual([true, 'WEALTHY#3']);
    }, 240000);
  }
});

// SURVEY S-D U2-b (the twelfth chair's ruling of 2026-11-29 on READER SURVEY DELTA finding 6, `survey/table/F6-MEASURE.md`): U2 made
// PROSPEROUS v1 and v3 exclude `nothing laid by`, and the towns it turned away landed on v5 or v7, which make THE SAME CLAIM (money in
// hand for the town's works: "…left to fall into disrepair for want of money", "…the upkeep never waits on it"; C 49 | V 19 rendered).
// EVERY LINE THAT MAKES THE CLAIM DECLARES THE SAME EXCLUSION: v5 and v7, and WEALTHY v1 ("reserves deep enough"), which moves no born
// town today (no Wealthy town of the 1,800 holds `stores: ≥ 3` beside nothing laid by), so its case is a PLANTED record.
// RED FIRST: v5, v7 and WEALTHY v1 excluded `place debt` alone.
describe('S-D U2-b: every money-in-hand line of the high rungs stands down beside nothing laid by', () => {
  const ECO = /** @type {any} */ (DOSSIER_STATE_PROSE_ECONOMY_SB);
  /** @param {string} key `C:<seed>` or `V:<seed>` */
  const bornAt = (key) => {
    const [corpus, seed] = key.split(':'); const size = seed.split('-')[1];
    return generateSettlementPipeline(birthConfig(corpus === 'C' ? { settType: size } : { ...DEFAULT_CONFIG, settType: size, _randomizePriorities: true }), null, { seed, customContent: {} });
  };
  /** @param {any} s @param {string} rung */
  const tile = (s, rung) => {
    const { ledger } = withPresumptionLedger(() => { economyDeskRead(s); });
    const n = ledger.find((x) => x.drawKind === 'K' && x.pool === `DS-ECO-8::${rung}`);
    return n ? `${rung}#${n.lineId}` : 'EMPTY';
  };
  test('PROSPEROUS v5, v7 and WEALTHY v1 exclude `nothing laid by` (and still `place debt`), as PROSPEROUS v1 and v3 do', () => {
    const got = [['PROSPEROUS', 1], ['PROSPEROUS', 3], ['PROSPEROUS', 5], ['PROSPEROUS', 7], ['WEALTHY', 1]].map(([k, v]) => {
      const d = variantFactDeclaration(ECO['DS-ECO-8'].pools[k].find((/** @type {any} */ x) => x.vid === v));
      return [`${k}#${v}`, d.excludes.includes('nothing laid by'), d.excludes.includes('place debt')];
    });
    expect(got).toEqual([['PROSPEROUS#1', true, true], ['PROSPEROUS#3', true, true], ['PROSPEROUS#5', true, true], ['PROSPEROUS#7', true, true], ['WEALTHY#1', true, true]]);
  });
  // [the town (nothing laid by, no place debt), the line U2 left it on, the line it now prints (F6-MEASURE.md)]
  // THE SURVEY'S JOIN (the twelfth chair's ruling of 2026-11-30 00:00 UTC): RE-POINTED under point 124's id key (52d8d175a, the line's
  // `pickKeyOf`: the desks' draws key on the town's id, not `_seed`; probed: with the old key this case passes on the join unchanged).
  // Each row RE-MEASURED on the join both ways, U2-b's three exclusions taken out (a scratch probe) and in: C dp-thorp-10 draws v2
  // either way, so it leaves the case for C dp-thorp-18 (v5 -> v6); C dp-thorp-5 v7 -> v6, V dp-thorp-39 v7 -> v4, V dp-thorp-11 v5 -> v4.
  const MOVED = /** @type {const} */ ([
    // RE-KEYED 2026-12-25: were C dp-thorp-18 and -5, V dp-thorp-39 and -11, none of them prosperous now (ea2fd379b6 (what a place sells and buys) moved what the places earn); re-measured both ways, the exclusions out and in. NO TILE IS EMPTY:
    // of 6600 births 76 thorps, hamlets and villages are prosperous with nothing laid by, and each prints a line
    ['V:dp-thorp-131', 'PROSPEROUS#5', 'PROSPEROUS#4'], ['V:dp-hamlet-74', 'PROSPEROUS#7', 'PROSPEROUS#6'],
    ['C:dp-village-37', 'PROSPEROUS#7', 'PROSPEROUS#6'], ['C:dp-village-36', 'PROSPEROUS#5', 'PROSPEROUS#4'],
  ]);
  for (const [key, was, now] of MOVED) {
    test(`${key}: nothing laid by, so ${was} gives way to ${now}`, () => {
      const s = bornAt(key);
      const f = factsAnswered(s, {}).facts;
      expect([atomHolds('nothing laid by', f), atomHolds('place debt', f), tile(s, 'PROSPEROUS')]).toEqual([true, false, now]);
    }, 240000);
  }
  // A PLANTED record: V dp-town-6 is Wealthy, holds `stores: ≥ 3` and prints v1; its Economic Survival score is set into the Weak
  // band, so `nothing laid by` holds beside the food stores. v1 is refused, and the tile still speaks (v4, the fill for that case).
  test('WEALTHY#1 ("reserves deep enough") is refused by `nothing laid by` on a planted Wealthy town with stores of three months', () => {
    const born = bornAt('V:dp-town-70'); // RE-KEYED 2026-12-25: was V dp-town-6, which is not Wealthy now; the lowest V place that prints v1 beside neither fact
    const line = ECO['DS-ECO-8'].pools.WEALTHY.find((/** @type {any} */ x) => x.vid === 1);
    expect([atomHolds('nothing laid by', factsAnswered(born, {}).facts), atomHolds('stores: ≥ 3', factsAnswered(born, {}).facts), tile(born, 'WEALTHY')]).toEqual([false, true, 'WEALTHY#1']);
    const planted = { ...born, defenseProfile: { ...born.defenseProfile, scores: { ...born.defenseProfile.scores, economic: 25 } } };
    const f = factsAnswered(planted, {}).facts;
    const r = declarationAdmits(variantFactDeclaration(line), f);
    const t = tile(planted, 'WEALTHY');
    expect([economicSurvivalBandOf(planted), atomHolds('nothing laid by', f), atomHolds('stores: ≥ 3', f), atomHolds('place debt', f), r.refused.includes('no nothing laid by'), t === 'WEALTHY#1', t === 'EMPTY'])
      .toEqual(['WEAK', true, true, false, true, false, false]);
  }, 240000);
});

// SURVEY S-D U3 (the eleventh chair's ruling of 13:45 UTC on `survey/table/S-D-MONEY.md` §1): DS-ECO-8 STRUGGLING v5 says the town's
// purse pays a debt ("…pays the most pressing debt each month…"), on 27 towns that owe nothing: it NEEDS `place debt` (its siblings
// fill). A case (S-B-4): printed on a born town that owes, refused by `place debt` on one that owes nothing, whose tile still speaks.
// RED FIRST: the line was `colour` and declared nothing.
describe('S-D U3: STRUGGLING v5 says a debt only where the place owes one', () => {
  /** @param {string} key */
  const bornAt = (key) => {
    const [corpus, seed] = key.split(':'); const size = seed.split('-')[1];
    return generateSettlementPipeline(birthConfig(corpus === 'C' ? { settType: size } : { ...DEFAULT_CONFIG, settType: size, _randomizePriorities: true }), null, { seed, customContent: {} });
  };
  /** @param {any} s */
  const tile = (s) => { const { ledger } = withPresumptionLedger(() => { economyDeskRead(s); }); const n = ledger.find((x) => x.drawKind === 'K' && /^DS-ECO-8::STRUGGLING$/.test(x.pool)); return n ? `STRUGGLING#${n.lineId}` : 'EMPTY'; };
  // THE SURVEY'S JOIN (the twelfth chair's ruling of 2026-11-30 00:00 UTC): RE-POINTED under point 124's id key (52d8d175a, the line's
  // `pickKeyOf`; probed: with the old key this case passes on the join unchanged). V dp-thorp-88 now draws STRUGGLING v7, and under the
  // id key v5 prints on NO owing town of the 1,800 (scanned, C and V, every size, 0..149); V dp-thorp-311 is the first owing V thorp
  // past them (thorps, hamlets and villages 150..599 scanned) that prints it. C dp-thorp-122 holds (owes nothing, prints v7).
  test('printed on V dp-thorp-311 (owes), refused by `place debt` on C dp-thorp-122 (owes nothing), whose tile still speaks', () => {
    const line = /** @type {any} */ (DOSSIER_STATE_PROSE_ECONOMY_SB)['DS-ECO-8'].pools.STRUGGLING.find((/** @type {any} */ v) => v.vid === 5);
    expect([...variantFactDeclaration(line).needs]).toEqual(['place debt']);
    const owes = bornAt('V:dp-thorp-311'); const clean = bornAt('C:dp-thorp-122');
    expect([owesDebtShown(owes), tile(owes)]).toEqual([true, 'STRUGGLING#5']);
    const r = declarationAdmits(variantFactDeclaration(line), factsAnswered(clean, {}).facts);
    const t = tile(clean);
    expect([owesDebtShown(clean), r.refused.includes('place debt'), t === 'STRUGGLING#5', t === 'EMPTY']).toEqual([false, true, false, false]);
  }, 240000);
});
