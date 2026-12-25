/**
 * viabilitySelfSufficientDraw.test.js — WORDS-2 E13a (the tenth chair's RULING G32 (1); E13 step one,
 * `docs/chair/2026-11-24/tenth/gen/words-2/e13/STEP-ONE.md`): the Outlook's self-sufficient verdict printed one line in
 * nearly every hamlet ("# feeds itself and pays its own way.", .48 of the door's hamlets against a ceiling of .29), because
 * lines 2 and 3 refuse where the printed import list marks a necessity and the old pick fell FORWARD to line 1.
 * THE RULE: each state (marked imports; none) holds at least three true lines, and the line is drawn AMONG THE ADMITTED by
 * the slot's own keyed draw.
 * THE ORACLE (written apart from the cure): the import list AS THE PAGE PRINTS IT (`tradeListsAsPrinted`), marked where an entry
 * is a necessity (`economicState.necessityImports`) or a good the terrain cannot produce (`resourceAnalysis.imports.critical`);
 * the food import share; the prosperity word. (A raw critical list the page does not print, luxuries, is not a need it marks.)
 * Births: C's hamlets (`dp-hamlet-<i>`, `birthConfig({ settType })`), 150 of them.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, test } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { deriveViability } from '../../src/domain/display/dossierViewModel.js';
import { tradeListsAsPrinted } from '../../src/domain/display/tradeListDisplay.js';
import { foodRowShown } from '../../src/domain/display/foodRowShown.js';
import { carriersOf } from '../../src/domain/display/foodCarrier.js';
import { isFoodSourceGood } from '../../src/domain/display/commoditiesShown.js';
import { birth as soakBirth, ensureLaws } from '../../scripts/audit/soak-review/corpus.mjs';

beforeAll(async () => { await loadGenerationLawPayloads(); });

/** The self-sufficient lines, by a word each (the old three and the two E13a writes). */
const LINES = [
  ['feeds', /^VIABLE: \S.* feeds itself and pays its own way\.$/],
  ['owes', /^VIABLE: \S.* grows what it eats and makes what it needs, and owes no one for either\.$/],
  ['nothing', /^VIABLE: Nothing .* needs to get through the year has to come from outside\.$/],
  ['buysIn', /^VIABLE: \S.* feeds itself and pays its way, and buys in some of what it cannot make for itself\.$/],
  ['earns', /^VIABLE: What .* eats it grows, and what it spends it earns; some of what it uses is bought in\.$/],
];
const LOW = ['Subsistence', 'Struggling', 'Poor'];
/** @param {any} s the oracle's reading of the record */
function holds(s) {
  const eco = s?.economicState || {};
  const low = (/** @type {unknown} */ l) => (Array.isArray(l) ? l : []).map((x) => String(x).toLowerCase());
  const printed = low(tradeListsAsPrinted(s).imports); const necessity = low(eco.necessityImports);
  const ra = s?.resourceAnalysis?.imports; const critical = ra && !Array.isArray(ra) ? low(ra.critical) : [];
  return {
    marked: printed.some((i) => necessity.some((n) => i.includes(n)) || critical.some((t) => i.includes(t) || t.includes(i))),
    bought: printed.length > 0, // CURE-118 (2), G45 (3)+(6): what ARRIVES, the printed arriving list alone (an unmet need is not bought)
    // VIABILITY-TRUE (the tenth chair's G61): food bought is what the PAGE prints: the Food Security row's own pounds (the
    // record's rounded share read 0% beside "+ 1 imported", and a share the row does not print is no arrival on the page), or a
    // food source's own good on the printed arriving list
    buysFood: (Number(foodRowShown(s, !!carriersOf(s, eco))?.fb?.importCoverage) || 0) > 0 || tradeListsAsPrinted(s).imports.some(isFoodSourceGood),
    low: LOW.includes(String(eco.prosperity ?? '')),
  };
}

describe('E13a: the self-sufficient verdict draws among its true lines', () => {
  const rows = [];
  beforeAll(() => {
    for (let i = 0; i < 150; i++) {
      const seed = `dp-hamlet-${i}`;
      const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'hamlet' }), null, { seed, customContent: {} });
      const t = deriveViability(s).summary; const hit = LINES.find(([, re]) => re.test(t));
      rows.push({ seed, line: hit?.[0] ?? null, h: holds(s) });
    }
  }, 600_000);

  test('no self-sufficient line says what the record denies', () => {
    const f = collectSeedFailures(rows.filter((r) => r.line), ({ seed, line, h }) => {
      expect(h.buysFood, `${seed} ${line}: food is bought in`).toBe(false);
      if (line === 'owes' || line === 'nothing') expect(h.marked, `${seed} ${line}: a necessity import is marked`).toBe(false);
      if (line === 'feeds' || line === 'buysIn' || line === 'earns') expect(h.low, `${seed} ${line}: the place is poor`).toBe(false);
      if (line === 'buysIn' || line === 'earns') expect(h.bought, `${seed} ${line}: nothing is bought in`).toBe(true);
    });
    expectNoSeedFailures(f, 'a self-sufficient line true of the record');
  });

  test('THE DRAW: among the hamlets printing a self-sufficient line, no one line holds more than half', () => {
    const tally = {}; let n = 0;
    for (const { line } of rows) if (line) { tally[line] = (tally[line] || 0) + 1; n++; }
    const top = Math.max(...Object.values(tally));
    expect(n, 'some hamlet prints a self-sufficient line').toBeGreaterThan(20);
    expect(top / n, JSON.stringify(tally)).toBeLessThanOrEqual(0.5);
  });

  test('where something is bought in and the place pays its way, the lines that say so print', () => {
    const seen = new Set(rows.filter((r) => r.line && r.h.bought && !r.h.low).map((r) => r.line));
    expect([...seen].sort(), 'the lines printed in that state').toEqual(expect.arrayContaining(['buysIn', 'earns', 'feeds']));
  });
});

// CURE-118 (2), the tenth chair's G45 (3) and (6): a line that says something is bought in asserts an arrival. The two E13a
// lines admitted on a marked need (`needsImports`), so soak1k-132 (thorp) said "some of what it needs is bought in" while
// the page printed nothing arriving (`tradeListsAsPrinted(s).imports` empty; a need not met printed apart).
describe('CURE-118 (2): "bought in" only where something arrives', () => {
  // RE-KEYED 2026-12-25: soak1k-132 -> -97, why: 132 buys flour and salt in since ea2fd379b6 (what a place sells and buys); the lowest whose page prints nothing arriving and whose verdict is plainly viable
  test('soak1k-97: nothing printed as arriving, and the verdict says nothing is bought in', async () => {
    await ensureLaws();
    const s = soakBirth(97).settlement;
    expect(tradeListsAsPrinted(s).imports, 'soak1k-97 prints nothing arriving').toEqual([]);
    const t = deriveViability(s).summary;
    expect(t.startsWith('VIABLE'), t).toBe(true);
    expect(t, 'no line says anything is bought in').not.toMatch(/\bbought in\b|\bbuys in\b|\bbuying in\b/); // anchored: the verdict is proved a printed VIABLE line on the line above
  }, 120_000);
});

// RULINGS CURE-118-3 (F) and CURE-118-4 (H): no line the self-sufficient pool can print says a NEED is bought in (line 5 says
// what it USES is bought in), and lines 4 and 5 admit on something arriving. The four states: no marked need and nothing
// arriving, lines 1-3; no marked need and something arriving, 1-5; a marked need and something arriving, 1, 4, 5; a marked
// need and nothing arriving, line 1 alone. dp-hamlet-82: incense arrives, no need is marked; dp-hamlet-13: timber is needed
// (the terrain's critical, printed as a need not met) and does not arrive, while other goods do.
describe('CURE-118 (2), amended: no line says a need is bought in', () => {
  /** the self-sufficient pool's texts, read from the source of `deriveViability` (its `pickAdmitted` list; since D13 STABLE-PICKS,
   * point 120, a list of [id, sentence] pairs written just before the verdict's return: the sentences are read) */
  const POOL = (() => {
    const src = readFileSync(resolve(import.meta.dirname, '../../src/domain/display/dossierViewModel.js'), 'utf8');
    const at = src.lastIndexOf('pickAdmitted(pick, [', src.indexOf("verdict: 'self_sufficient'"));
    const list = src.slice(at, src.indexOf('], [', at));
    return [...list.matchAll(/`([^`]*)`/g)].map((m) => m[1]);
  })();
  test('the pool holds five lines and none says a need is bought in', () => {
    expect(POOL.length, POOL.join(' | ')).toBe(5);
    expect(POOL.filter((t) => /needs?\b[^.;]*\bbought in/.test(t))).toEqual([]);
  });
  // RULING CURE-118-6 (K): line 4 says the place buys in SOME of what it cannot make, never all of it (dp-hamlet-56 prints it
  // beside "Needed, and not brought in: timber, metals.")
  test('no line says the place buys in all it cannot make', () => {
    const buys = POOL.filter((t) => /buys in [^.;]*cannot make/.test(t));
    expect(buys.length, 'line 4 is in the pool').toBe(1);
    expect(buys[0]).toMatch(/buys in some of what it cannot make/);
  });
  // RE-KEYED 2026-12-25: dp-hamlet-82 -> -23, dp-hamlet-56 -> -29, why: food comes in at both since ea2fd379b6 (what a place sells and buys), so neither feeds itself; the lowest of the same two states
  for (const [seed, allowed] of /** @type {const} */ ([['dp-hamlet-23', ['feeds', 'owes', 'nothing', 'buysIn', 'earns']], ['dp-hamlet-13', ['feeds', 'buysIn', 'earns']], ['dp-hamlet-29', ['feeds', 'buysIn', 'earns']]])) {
    test(`${seed}: something arrives, and the line printed is true of the facts by the four states`, () => {
      const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'hamlet' }), null, { seed, customContent: {} });
      const h = holds(s);
      expect(h.bought, 'something is printed as arriving').toBe(true);
      expect(h.marked, 'no ARRIVING good is a marked need').toBe(false);
      if (seed !== 'dp-hamlet-23') expect(tradeListsAsPrinted(s).needed.length, 'a need is printed as not met').toBeGreaterThan(0);
      const t = deriveViability(s).summary;
      expect(t).not.toMatch(/needs?\b[^.;]*\bbought in/); // anchored: t is proved a self-sufficient line on the next line
      expect(allowed, t).toContain(LINES.find(([, re]) => re.test(t))?.[0]);
    });
  }
});
