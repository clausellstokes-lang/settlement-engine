/**
 * claimExclusions.walker.test.js — A LINE THAT ASSERTS A TABLED CLAIM DECLARES IT (SURVEY S-C (4), the eleventh chair's
 * SURVEY-DESIGN §2 (iii)).
 *
 * The table of exclusions (`src/domain/facts/claimExclusions.js`) carries, for a side that pool lines assert IN WORDS, the words
 * (`said`). Every line of the state-prose corpora (the six desks' generated leaves, every pool, every vid) whose words assert a
 * side either DECLARES that side's atom (its marks, read by the kernel's own `variantFactDeclaration`), or stands on it by its
 * POOL KEY (`scripts/census/page-clash.shared.mjs :: KEYED_POOLS`: the key is the fact), or is named below in ALLOWED with a
 * reason. A line that asserts and declares nothing is a line the door cannot refuse and the census cannot see: red.
 * RED FIRST BY A PLANT: a planted pool line that says the town pays its way and declares nothing is caught by name.
 * WHAT IT DOES NOT READ: pools outside the six state-prose leaves (Daily Life, the registries, the hooks): their claims reach the
 * census through the ledger only where they declare.
 */
import { describe, expect, test } from 'vitest';
import { CLAIM_EXCLUSIONS } from '../../src/domain/facts/claimExclusions.js';
import { variantFactDeclaration } from '../../src/domain/display/stateProse/stateProseKernel.js';
import { DOSSIER_STATE_PROSE_DEFENSE } from '../../src/data/dossierStateProse/defense.generated.js';
import { DOSSIER_STATE_PROSE_ECONOMY } from '../../src/data/dossierStateProse/economy.generated.js';
import { DOSSIER_STATE_PROSE_GENERAL } from '../../src/data/dossierStateProse/general.generated.js';
import { DOSSIER_STATE_PROSE_POWER } from '../../src/data/dossierStateProse/power.generated.js';
import { DOSSIER_STATE_PROSE_STRESSORS } from '../../src/data/dossierStateProse/stressors.generated.js';
import { DOSSIER_STATE_PROSE_WAR_FAITH } from '../../src/data/dossierStateProse/warFaith.generated.js';
import { KEYED_POOLS } from '../../scripts/census/page-clash.shared.mjs';

const CORPORA = [DOSSIER_STATE_PROSE_DEFENSE, DOSSIER_STATE_PROSE_ECONOMY, DOSSIER_STATE_PROSE_GENERAL, DOSSIER_STATE_PROSE_POWER, DOSSIER_STATE_PROSE_STRESSORS, DOSSIER_STATE_PROSE_WAR_FAITH];

/**
 * THE ALLOW-LIST: `<block>::<pool>#<vid> <row> <side>` → why it asserts the side and does not declare it. Shrink-only in spirit:
 * a line leaves it in the commit that declares it.
 */
const ALLOWED = Object.freeze({
  // SURVEY S-B2: STRONG#3 ("…the trouble is still being paid for from it") now declares `no place debt`, and left this list.
  'DS-DEF-2::Economic Survival: STRONG#14 place debt b': 'SURVEY S-B2\'s line that SAYS the debt beside the money ("has money in hand, but it is owed elsewhere"): it needs `place debt`, the row\'s other side',
  // SURVEY S-B2 (the chair's ruling S-B-2): STRONG#13 now declares `no place debt` too, and left this list.
  'DS-GEN-3::prosperity: Poverty / Impoverished#2 place debt b': '"pays its way only by doing without": the money family\'s residue, S-D\'s (RULING S-B-1: DS-GEN\'s lines to S-D); declaring it would move pages',
  'DS-GEN-3::prosperity: Moderate / Modest#1 place debt b': '"pays its way and keeps little over": S-D\'s (RULING S-B-1); declaring it would move pages',
  'DS-GEN-11::viable: true: the arithmetic closes#3 place debt b': '"The town works, and pays its way.": S-D\'s (RULING S-B-1); declaring it would move pages',
  // ── SURVEY S-B-4 (side a's words: "owes", "in debt", "the debt", "what it owes"): the lines that say a debt and stand on it by
  // their POOL KEY, the debt itself (the walker's KEYED_POOLS idiom, kept here so the census's reading does not move) ──
  'DS-DEF-8::override: UNDER TRIBUTE#2 place debt a': 'keyed on the indebted crisis (defenseStateProse.js: `indebted: \'override: UNDER TRIBUTE\'`): the pool key is the debt in force',
  'DS-DEF-8::override: UNDER TRIBUTE#3 place debt a': 'keyed on the indebted crisis (defenseStateProse.js: `indebted: \'override: UNDER TRIBUTE\'`): the pool key is the debt in force',
  'DS-DEF-8::override: UNDER TRIBUTE#4 place debt a': 'keyed on the indebted crisis (defenseStateProse.js: `indebted: \'override: UNDER TRIBUTE\'`): the pool key is the debt in force',
  'DS-STR-1::INDEBTED TO AN OUTSIDE POWER#2 place debt a': 'keyed on the indebted stress itself (the stressors desk\'s pool for that stress): the pool key is the debt in force',
  'DS-STR-2::SYNERGY: market_shock × indebtedness#1 place debt a': 'keyed on the market shock beside the indebted stress (the synergy pool): the pool key holds the debt in force',
  'DS-STR-2::SYNERGY: market_shock × indebtedness#2 place debt a': 'keyed on the market shock beside the indebted stress (the synergy pool): the pool key holds the debt in force',
  'DS-GEN-1::outside_debt#1 place debt a': 'keyed on the outside_debt tension, one of `place debt`\'s two legs (`solvencyShown.js :: owesDebtShown`): the pool key is the debt',
  // ── SURVEY S-B-4: words of debt that are not the PLACE owing now (a person's, a faction's, two places', a heading, a "would") ──
  'DS-GEN-3::prosperity: Struggling / Poor#2 place debt a': '"…one bad month would put it in debt": it says the place is NOT in debt (a would, its claim side b, S-D\'s; prints on no page, S-D-MONEY §5)',
  'DS-GEN-10::PRINT-NATIVE CHAPTER OPENERS: economics#1 place debt a': '"What {settlement} earns, what it eats, and what it owes, in that order.": a chapter\'s heading naming the topics, no debt asserted',
  'DS-GEN-9::event type: exile_return#1 place debt a': '"…what it owes them or what they owe it": a grievance between the town and its returned exiles, no money owed to a creditor',
  'DS-POW-2::recentConflict present#2 place debt a': '"The side that lost … still owes the {seat} its…": a faction\'s obligation to the seat, not the place\'s debt',
  'DS-POW-6::GM ADVISORY: officials with criminal arrangements#1 place debt a': '"each owes it something different": officials\' obligations to a faction (persons), not the place\'s debt',
  'DS-WAR-2::economic · honored#2 place debt a': 'keyed on a STATE IN FORCE: an economic treaty term on the record, honored (`warFaithStateProse.js :: treatyTermPoolKey`, `economic · honored`), which makes the debt true; it does not join `place debt` (RULING of 16:35 UTC: the atom stays the stress or the tension)',
  'DS-WAR-5::a stream: true treaty term (the installment shape)#2 place debt a': 'keyed on a STATE IN FORCE: a true treaty term of the installment shape on the record (the war\'s bill, still being paid), which makes the debt true; it does not join `place debt` (RULING of 16:35 UTC)',
});

/**
 * SURVEY S-B-4: a crisis that IS a side's atom by the table's own row (`a: crisis: K`, `b: no X`: the crisis is X, "the indebted
 * crisis is a place debt"), so a line declaring `crisis: K` declares X. Read off the table, never spelled here.
 * @returns {Record<string, string[]>} atom X → the crisis kinds that are it
 */
function crisesThatAre() {
  /** @type {Record<string, string[]>} */ const out = {};
  for (const r of CLAIM_EXCLUSIONS) {
    const k = /^crisis:\s*(\S+)$/.exec(String(r.a || '')); const x = /^no\s+(.+)$/.exec(String(r.b || ''));
    if (k && x && !/^crisis:/.test(x[1])) (out[x[1]] ||= []).push(k[1]);
  }
  return out;
}

/**
 * Every line of the corpora that asserts a tabled side in words and neither declares it nor stands on it by its key.
 * @param {ReadonlyArray<Record<string, any>>} corpora @returns {string[]}
 */
function undeclaredAssertions(corpora) {
  /** @type {string[]} */ const out = [];
  for (const row of CLAIM_EXCLUSIONS) for (const side of /** @type {const} */ (['a', 'b'])) {
    const words = row.said?.[side]; if (!words) continue;
    const re = new RegExp(words, 'i'); const atom = String(row[side]);
    for (const corpus of corpora) for (const [block, entry] of Object.entries(corpus)) for (const [key, lines] of Object.entries(entry?.pools || {})) {
      for (const l of Array.isArray(lines) ? lines : []) {
        if (!l || typeof l.text !== 'string' || !re.test(l.text)) continue;
        // the line's own marks, and its POOL's declaration (`poolMeta.declares`, which the kernel applies to every line of the pool)
        const own = variantFactDeclaration(l); const pool = variantFactDeclaration({ vid: 0, text: '', marks: entry?.poolMeta?.[key]?.declares || [] });
        const d = { needs: [...own.needs, ...pool.needs], excludes: [...own.excludes, ...pool.excludes], crisis: [...own.crisis, ...pool.crisis] };
        const declared = [...d.needs, ...d.excludes.map((x) => `no ${x}`), ...(d.crisis.length ? [`crisis: ${d.crisis.join(', ')}`] : [])];
        if (declared.includes(atom) || KEYED_POOLS[`${block}::${key}`] === atom) continue;
        if ((crisesThatAre()[atom] || []).some((k) => d.crisis.includes(k))) continue; // S-B-4: the crisis is the atom (the table's row)
        out.push(`${block}::${key}#${l.vid} ${row.id} ${side}`);
      }
    }
  }
  return out.sort();
}

describe('the table of exclusions: a line that asserts a tabled claim declares it', () => {
  test('every state-prose line that asserts a side declares it, stands on it by its key, or is allowed by name', () => {
    expect(undeclaredAssertions(CORPORA)).toEqual(Object.keys(ALLOWED).sort());
  });
  test('the allow-list names only lines that exist and still assert their side (no stale row)', () => {
    const found = new Set(undeclaredAssertions(CORPORA));
    expect(Object.keys(ALLOWED).filter((k) => !found.has(k))).toEqual([]);
    for (const why of Object.values(ALLOWED)) expect(why.length).toBeGreaterThan(20);
  });
  test('RED BY A PLANT: a planted line that says the town pays its way and declares nothing is caught by name', () => {
    const plant = { 'DS-PLANT-1': { pools: { 'a planted pool': [{ vid: 1, text: '{settlement} pays its way.', angle: 'ledger' }, { vid: 2, text: '{settlement} pays its way.', marks: ['no place debt'] }] } } };
    expect(undeclaredAssertions([plant])).toEqual(['DS-PLANT-1::a planted pool#1 place debt b']);
  });
  // SURVEY S-B-4 (the survey's reader, CONFIRMED by mutants; RULING S-B-4): the walker holds BOTH sides of every row with words.
  test('RED BY A PLANT (S-B-4): a planted line that says the town owes and declares nothing is caught by name', () => {
    const plant = { 'DS-PLANT-2': { pools: { 'a planted pool': [{ vid: 1, text: '{settlement} owes money all the same.', angle: 'ledger' }, { vid: 2, text: '{settlement} owes money all the same.', marks: ['place debt'] }] } } };
    expect(undeclaredAssertions([plant])).toEqual(['DS-PLANT-2::a planted pool#1 place debt a']);
  });
  test('THE READER\'S FIVE MUTANTS (S-B-4): each of S-B2\'s five debt lines, its `place debt` mark taken off, is caught by name', () => {
    const FIVE = /** @type {const} */ ([
      [DOSSIER_STATE_PROSE_DEFENSE, 'DS-DEF-2', 'Economic Survival: STRONG', 14], [DOSSIER_STATE_PROSE_ECONOMY, 'DS-ECO-8', 'COMFORTABLE', 5],
      [DOSSIER_STATE_PROSE_ECONOMY, 'DS-ECO-1', 'COMBINATION C3: the middle rungs', 4], [DOSSIER_STATE_PROSE_ECONOMY, 'DS-ECO-1', 'COMBINATION C3: the middle rungs', 5],
      [DOSSIER_STATE_PROSE_ECONOMY, 'DS-ECO-8', 'MODERATE', 5],
    ]);
    for (const [corpus, block, key, vid] of FIVE) {
      const entry = /** @type {any} */ (corpus)[block];
      const line = entry.pools[key].find((/** @type {any} */ v) => v.vid === vid);
      expect(line.marks, `${block}::${key}#${vid} carries the mark`).toContain('place debt');
      const mutant = { [block]: { ...entry, pools: { [key]: [{ ...line, marks: line.marks.filter((/** @type {string} */ m) => m !== 'place debt') }] } } };
      expect(undeclaredAssertions([mutant]), `${block}::${key}#${vid} without its mark`).toContain(`${block}::${key}#${vid} place debt a`);
      expect(undeclaredAssertions([{ [block]: { ...entry, pools: { [key]: [line] } } }]), `${block}::${key}#${vid} as it stands`).not.toContain(`${block}::${key}#${vid} place debt a`); // anchored: the line above proves this member IS reported for the same line with its mark removed
    }
  });
  test('the walker is not vacuous: the S-B lines are read and found declared', () => {
    const declaredHits = CLAIM_EXCLUSIONS.filter((r) => r.said).length;
    expect(declaredHits).toBeGreaterThanOrEqual(2);
    const eco = /** @type {any} */ (DOSSIER_STATE_PROSE_ECONOMY)['DS-ECO-8'].pools.COMFORTABLE.find((/** @type {any} */ v) => v.vid === 1);
    expect(new RegExp(String(CLAIM_EXCLUSIONS.find((r) => r.id === 'place debt')?.said?.b), 'i').test(eco.text)).toBe(true);
  });
});
