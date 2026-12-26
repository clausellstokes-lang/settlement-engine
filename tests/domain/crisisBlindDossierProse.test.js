/**
 * F12 CRISIS-BLIND PROSE (rung 2, 2026-11-04), unit 2: the cure through the desks' state
 * selection.
 *
 * A dossier-state variant that asserts a calm an active crisis denies carries the family's
 * `no …` mark (`crisis/crisisFacts.js :: CRISIS_FAMILIES`; the kernel's five crisis
 * dimensions, `stateProseKernel.js :: STATE_MARK_DIMENSIONS`), and every desk answers the five
 * at its entry (`crisisAnswered`). A pool the marks would leave mute under a crisis gains a
 * crisis-safe variant carrying the crisis word, so no state goes silent and the eligible set
 * of a crisis-free place is untouched (its draw is index-stable, law 6).
 *
 * The births are rung 2's §3c seeds, born the soak's way (`scripts/audit/soak-review/corpus.mjs
 * :: birth`): `soak1k-5404` (city, under siege) printed DS-DEF-1's "nothing presses" line,
 * `soak1k-3600` (thorp, under siege) DS-DEF-11's "safety is its neighbours" line, `soak1k-2`
 * (village, occupied) DS-DEF-2's "never needed to think about what is outside it" line. The
 * claims are read by the instrument itself (`coherence/crisisBlindFindings.js`), never quoted
 * (`tests/lint/proseDrawnAnchors.walker.test.js`).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { birth, ensureLaws } from '../../scripts/audit/soak-review/corpus.mjs';
import { crisisBlindFindings } from '../../src/domain/coherence/crisisBlindFindings.js';
import { CRISIS_FAMILIES, crisisAnswered, crisisDimensionsOf } from '../../src/domain/crisis/crisisFacts.js';
import { eligibleVariants, STATE_MARK_DIMENSIONS, variantFactDeclaration } from '../../src/domain/display/stateProse/stateProseKernel.js';
import { atomHolds, declarationAdmits, declarationOfTags, FACT_DIMENSIONS, parseAtom } from '../../src/domain/facts/factVocabulary.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import {
  defensePostureProse, defenseThreatProse, defenseWallRationaleProse,
} from '../../src/domain/display/stateProse/defenseStateProse.js';
import { UNMOUNTED_BLOCKS } from '../../src/domain/display/stateProse/dossierMounts.js';
import { tierNounFor } from '../../src/domain/display/stateProse/weaveBlock.js';
import { DOSSIER_STATE_PROSE_POWER } from '../../src/data/dossierStateProse/power.generated.js';
import { DOSSIER_STATE_PROSE_GENERAL } from '../../src/data/dossierStateProse/general.generated.js';
import { DOSSIER_STATE_PROSE_ECONOMY } from '../../src/data/dossierStateProse/economy.generated.js';
import { DOSSIER_STATE_PROSE_STRESSORS } from '../../src/data/dossierStateProse/stressors.generated.js';
import { DOSSIER_STATE_PROSE_WAR_FAITH } from '../../src/data/dossierStateProse/warFaith.generated.js';
import { DOSSIER_STATE_PROSE_DEFENSE } from '../../src/data/dossierStateProse/defense.generated.js';

const LEAVES = Object.freeze({
  ...DOSSIER_STATE_PROSE_POWER, ...DOSSIER_STATE_PROSE_GENERAL, ...DOSSIER_STATE_PROSE_ECONOMY,
  ...DOSSIER_STATE_PROSE_STRESSORS, ...DOSSIER_STATE_PROSE_WAR_FAITH, ...DOSSIER_STATE_PROSE_DEFENSE,
});

/** Every family's crisis types, one representative each, for a place under it. */
const UNDER = Object.freeze({
  threat: 'under_siege', hunger: 'famine', succession: 'succession_void', unrest: 'insurgency', crisis: 'indebted',
});

/** @param {string} type */
const placeUnder = (type) => ({ stress: [{ type }] });

/** Every string a desk returned, flattened. @param {unknown} v @returns {string[]} */
function stringsOf(v) {
  if (typeof v === 'string') return [v];
  if (!v || typeof v !== 'object') return [];
  return Object.values(v).flatMap(stringsOf);
}

/**
 * The pool's own brace group (CENSUS-5): a pool opted into the crisis dimension reads silence as
 * calm, and its pool-level atoms gate it, exactly as the composer hands them to the kernel.
 * @param {any} block @param {string} poolKey
 */
const poolReadOf = (block, poolKey) => {
  const meta = (block.poolMeta || {})[poolKey] || {};
  return { crisisScoped: meta.crisisScoped === true, ...(Array.isArray(meta.declares) && meta.declares.length ? { poolDeclares: meta.declares } : {}) };
};

/**
 * Does this variant carry its denial of the family? Either F12's kernel mark (`no threat`, …),
 * or (CENSUS-5) a census crisis declaration the ONE rule refuses under a place in that family —
 * `no crisis: threat, unrest`, or silence in a `{crisis-scoped}` pool. A refusal for a non-crisis
 * atom (a gate the minimal place lacks) is not a denial of the family.
 */
const deniesFamily = (variant, family, place, read) => (variant.marks || []).includes(CRISIS_FAMILIES[family].off)
  || declarationAdmits(variantFactDeclaration(variant), factsOf(place), { crisisScoped: read.crisisScoped })
    .refused.some((atom) => /^(no )?crisis/.test(atom));

/** Does this pool carry a crisis denial in either channel? */
const poolDeniesFamily = (pool, family, place, read) => read.crisisScoped || pool.some((v) => deniesFamily(v, family, place, read));

/**
 * ⭐ THE POOL'S OWN RECORD (the chair's ruling (2) of 2026-11-07 06:1x, ODQ §934.105): the place
 * under test is the stress PLUS every fact the pool declares it reads, made to hold — each
 * presence atom a line or the pool's brace group NEEDS made true (the institution on the roster,
 * the value set), each presence atom it EXCLUDES and no line needs answered false (fail-closed:
 * an unanswered exclusion refuses) — so "mute" means mute on a record where every fact the pool
 * declares holds, which is a real finding, and never "the minimal place lacked a gate".
 * The crisis dimension is the stress under test and is never touched.
 *
 * One setter per FACT HOME (`factsOf.js`), each checked by the vocabulary's own reader
 * (`atomHolds`) after it writes: a setter that cannot make its atom read as wanted is a bug here,
 * and reds by name. A COMPOUND fact — a composite of other homes (`guardPresence`, `soldiers`,
 * `commander`, `sacredHouse`, `clergy`, `guild`) or a per-line context fact (`other npc`) — has
 * no setter: which constituent holds is a choice the record would make, not the pool, so it is
 * not synthesised generically and the pool that reads one is SET ASIDE below, by name.
 */
const BAND_FIELD = Object.freeze({
  tier: (f, v) => ({ ...f, tier: v }),
  population: (f, v) => ({ ...f, populationBand: v }),
  'magic level': (f, v) => ({ ...f, magic: { ...f.magic, level: v } }),
  food: (f, v) => ({ ...f, famine: { ...f.famine, band: v } }),
  prosperity: (f, v) => ({ ...f, prosperity: v }),
  crime: (f, v) => ({ ...f, crime: v }),
  law: (f, v) => ({ ...f, lawBand: v }), // BAR5-SAFETY (2026-11-16): the `law` band (`lawBand.js`)
  stores: (f, v) => ({ ...f, storesMonths: v }),
});
const withInstitution = (f, kind, want) => {
  const prior = f.hasInstitution;
  return { ...f, hasInstitution: (k) => (k === kind ? want : prior(k)) };
};
const otherKey = (keys, key) => keys.find((k) => k !== key);
/** @type {Record<string, (f: any, atom: any, want: boolean) => any>} */
/** The prices with one answer of them set; the rest as they stood, or as where every ware is at its usual price. */
const withPrices = (f, over) => ({ ...f, prices: { dear: [], veryDear: [], cheap: [], dearFood: false, dearAny: false, steady: true, ...f.prices, ...over } });
const PRESENCE_SETTER = {
  // the prices (2026-12-24; `facts/prices.js`), declared by the state lines that state one: `dear: bread` and the three without a ware
  dear: (f, a, want) => withPrices(f, { dear: want ? [a.key] : [] }),
  'dear food': (f, _a, want) => withPrices(f, { dearFood: want }),
  'dear any': (f, _a, want) => withPrices(f, { dearAny: want }),
  'prices steady': (f, _a, want) => withPrices(f, { steady: want }),
  ...Object.fromEntries(['walls', 'palisade', 'gate', 'watch', 'militia', 'garrison', 'hospital', 'healer', 'mercenary']
    .map((k) => [k, (f, _a, want) => ({ ...f, defence: { ...f.defence, [k]: want } })])),
  market: (f, _a, want) => ({ ...f, market: want }),
  ...Object.fromEntries(['navigable', 'coast', 'river'].map((k) => [k, (f, _a, want) => ({ ...f, water: { ...f.water, [k]: want } })])),
  port: (f, _a, want) => ({ ...f, route: want ? 'port' : 'road' }),
  magic: (f, _a, want) => ({ ...f, magic: { ...f.magic, functions: want } }),
  temple: (f, _a, want) => withInstitution(f, 'temple', want),
  docks: (f, _a, want) => withInstitution(f, 'docks', want),
  institution: (f, a, want) => withInstitution(f, a.key, want),
  famine: (f, _a, want) => ({ ...f, famine: { ...f.famine, famine: want } }),
  starving: (f, _a, want) => ({ ...f, famine: { ...f.famine, starvingAllowed: want } }),
  ...Object.fromEntries(['fish', 'grain', 'game', 'livestock'].map((k) => [k, (f, _a, want) => ({
    ...f, foodSources: [...(f.foodSources || []).filter((x) => x !== k), ...(want ? [k] : [])] })])),
  // BAR4-CORPUS-ECO (2026-11-16): the two atoms added beside the food sources (`leadingSourceSpent.js`, `ownPlots.js`)
  'source spent': (f, _a, want) => ({ ...f, leadingSourceSpent: want }),
  'own plots': (f, _a, want) => ({ ...f, ownPlots: want }),
  'seat outranked': (f, _a, want) => ({ ...f, seatOutranked: want }), // 2026-12-25: DS-POW-4's Holding lines deny unrest now, so this arm writes that pool
  // BAR4-CLOSE-SWEEP (2026-11-16): the round's other one-home presence atoms (`factVocabulary.js`: BAR4-CORPUS-DEF 6f8081add's
  // `magic supply`, `danger coming`, `criminal income`, which DS-DEF / DS-GEN lines exclude; BAR4-HOUSES 3cf213071's `timber at hand`)
  'magic supply': (f, _a, want) => ({ ...f, magicSupply: want }),
  'danger coming': (f, _a, want) => ({ ...f, dangerComing: want }),
  'criminal income': (f, _a, want) => ({ ...f, criminalIncome: want }),
  'timber at hand': (f, _a, want) => ({ ...f, timberAtHand: want }),
  // BAR6-POWERS (2026-11-16): `seat members` (`seatMembers.js`), declared by DS-POW-5 › council's counterforce line and its twin
  'seat members': (f, _a, want) => ({ ...f, seatMembers: want }),
  // RULING CURE-118-5 (8): `ruling body` (G1, the three DS-POW-5 council lines' mark; factVocabulary's home `rulingBody`), set as its sibling is
  'ruling body': (f, _a, want) => ({ ...f, rulingBody: want }),
  // DEBT-1 (2026-11-17): the presence atoms state pools declare since the table's last extension (one-home facts each):
  // BAR6-CRIME's `crime wave` (`lawBand.js :: crimeWaveStands`) and `rival rings` (`rivalRings.js`), BAR6-DEFDESK's `monster
  // frontier` (`monsterFrontier.js`), and `food surplus` (the food record's `growsMoreThanEats`)
  // ROUND 2 (force, 8), 2026-12-25: `force: paid` and `force: volunteers` (`orderForce.js`), declared by the lines of a crisis pool now: one force is one or the other
  force: (f, a, want) => ({ ...f, orderForce: { ...f.orderForce, [a.key]: want, ...(want && { kept: true }), ...(want && a.key === 'paid' && { volunteers: false }), ...(want && a.key === 'volunteers' && { paid: false }) } }),
  'crime wave': (f, _a, want) => ({ ...f, crimeWave: want }),
  'rival rings': (f, _a, want) => ({ ...f, rivalRings: want }),
  'monster frontier': (f, _a, want) => ({ ...f, monsterFrontier: want }),
  'food surplus': (f, _a, want) => ({ ...f, growsMoreThanEats: want }),
  'food brought in': (f, _a, want) => ({ ...f, foodBroughtIn: want }),
  'lowered by crisis': (f, _a, want) => ({ ...f, loweredByCrisis: want }),
  // BAR8-DESKS-2 (2026-11-18, ruling BR28 (1)): the round BAR8's two presence atoms (one-home facts each): DESKS-ECO's
  // `critical import brought in` (`criticalImportBroughtIn.js`, DS-ECO-12 CRITICAL IMPORT v2 and its twin v4) and DESKS-DEF's
  // `uprising` (`uprising.js`, DS-POW-4 Stable v3)
  'critical import brought in': (f, _a, want) => ({ ...f, criticalImportBroughtIn: want }),
  uprising: (f, _a, want) => ({ ...f, uprising: want }),
  // FAULTS-DESKS (2026-11-18, FR6): `court or gaol` (`factsOf.js :: courtOrGaol`), declared by the seven record-of-crimes lines of DS-DEF-3
  'court or gaol': (f, _a, want) => ({ ...f, courtOrGaol: want }),
  // LAST-VARIETY (2026-11-18): `prison` (the defence home's own atom), declared by DS-DEF-3 › Safe v6 (`no prison`)
  prison: (f, _a, want) => ({ ...f, defence: { ...f.defence, prison: want } }),
  // FAULTS-NEED (FR2): `need not brought in` (keyed; `needNotBroughtIn.js`), declared by DS-ECO-8 POOR v1; the key's answer set,
  // every other key as it was
  'need not brought in': (f, a, want) => ({ ...f, needNotBroughtIn: { ...(f.needNotBroughtIn || {}), [a.key]: want } }),
  // FAULTS-ROWS (FR12 (3)): `fish bought in` (`fishBoughtIn.js`), declared by the fish market's card (DESC_LATE_SIBLINGS)
  'fish bought in': (f, _a, want) => ({ ...f, fishBoughtIn: want }),
  // SURVEY S-B (2026-11-28, RULING S-B-1): the two missing claims, one-home facts each, declared (excludes) by DS-ECO-8 COMFORTABLE
  // v1 v2, MODERATE v3 and DS-ECO-1 C3 v2: `place debt` (answered at the desks' door, `factsAnswered.js`) and `nothing laid by`
  'place debt': (f, _a, want) => ({ ...f, placeDebt: want }),
  'nothing laid by': (f, _a, want) => ({ ...f, nothingLaidBy: want }),
  // ROUND 2, wealth: how the work goes by the marks, theft for want of food, and a famine that failed a lesser source
  'work held up': (f, _a, want) => ({ ...f, workHeldUp: want }), 'hands idle': (f, _a, want) => ({ ...f, handsIdle: want }),
  'theft for want': (f, _a, want) => ({ ...f, theftForWant: want }), 'minor source failed': (f, _a, want) => ({ ...f, minorSourceFailed: want }),
  // ROUND 1, wealth (2026-12-25): `deep reserves`, declared (excludes) by DS-ECO-8 MODERATE v2 now
  'deep reserves': (f, _a, want) => ({ ...f, deepReserves: want }),
  // BAR8-DESKS-2 (2026-11-18, the chair's ruling BR34): `trade at work` (keyed; `tradeAtWork.js`), now declared by a crisis-scoped
  // pool (DS-ECO-8 POOR v3: `no trade at work: building`); the key's answer set, every other key as it was
  'trade at a stand': (f, a, want) => { const prior = f.tradeAtAStand; return { ...f, tradeAtAStand: (k) => (k === a.key ? want : (typeof prior === 'function' ? prior(k) : undefined)) }; }, // ROUND 2, trade 15
  'grows nearly all': (f, _a, want) => ({ ...f, growsNearlyAll: want }), // ROUND 2, trade 9
  'trade at work': (f, a, want) => { const prior = f.tradeAtWork; return { ...f, tradeAtWork: (k) => (k === a.key ? want : (typeof prior === 'function' ? prior(k) : undefined)) }; },
  imports: (f, _a, want) => ({ ...f, imports: want ? ['X'] : [] }),
  exports: (f, _a, want) => ({ ...f, exports: want ? ['X'] : [] }),
  priest: (f, _a, want) => ({ ...f, faith: { ...f.faith, seniorCleric: want ? { name: 'X' } : null } }),
  'organised crime': (f, _a, want) => ({ ...f, crime: want ? 'organized' : 'none' }),
  culture: (f, a, want) => ({ ...f, culture: want ? a.key : otherKey(FACT_DIMENSIONS.culture.keys, a.key) }),
  ruler: (f, a, want) => ({ ...f, rulerKind: want ? a.key : otherKey(FACT_DIMENSIONS.ruler.keys, a.key) }),
  war: (f, a, want) => ({ ...f, warState: want ? a.key : otherKey(FACT_DIMENSIONS.war.keys, a.key) }),
  migration: (f, a, want) => ({ ...f, migration: want ? { active: true, direction: a.key } : { active: false } }),
  terrain: (f, a, want) => ({ ...f, terrain: want ? a.key : otherKey(FACT_DIMENSIONS.terrain.keys, a.key) }),
  route: (f, a, want) => ({ ...f, route: want ? a.key : otherKey(FACT_DIMENSIONS.route.keys, a.key) }),
};
/** The compound facts: no setter, by the ruling's own exception. */
const COMPOUND_FACTS = Object.freeze(['guardPresence', 'soldiers', 'commander', 'sacredHouse', 'clergy', 'guild', 'other npc']);

/** Every non-crisis atom the pool declares it reads: its brace group's and each line's. @returns {{ needs: Set<string>, excludes: Set<string> }} */
const poolReads = (pool, read) => {
  const needs = new Set(); const excludes = new Set();
  const decls = [declarationOfTags(read.poolDeclares || []), ...pool.map((v) => variantFactDeclaration(v))];
  for (const d of decls) {
    for (const a of d.needs) if (parseAtom(a)?.dimension !== 'crisis') needs.add(a);
    for (const a of d.excludes) if (parseAtom(a)?.dimension !== 'crisis') excludes.add(a);
  }
  return { needs, excludes };
};

/** The compound reads a pool declares, as written. */
const compoundReadsOf = (pool, read) => {
  const { needs, excludes } = poolReads(pool, read);
  return [...needs, ...[...excludes].map((a) => `no ${a}`)].filter((w) => COMPOUND_FACTS.includes(parseAtom(w.replace(/^no /, ''))?.dimension));
};

/**
 * The facts of the place under `type` with every synthesisable read of the pool made to hold.
 * Needs win over excludes (a pool whose lines need X and exclude X across two lines is given X).
 */
const factsForPool = (pool, read, type) => {
  const base = factsOf(placeUnder(type));
  /** @type {any} */ let f = { ...base, hasInstitution: base.hasInstitution, hasOtherNpc: base.hasOtherNpc };
  const { needs, excludes } = poolReads(pool, read);
  const set = (word, want) => {
    const atom = parseAtom(word);
    if (!atom || COMPOUND_FACTS.includes(atom.dimension)) return;
    const dim = FACT_DIMENSIONS[atom.dimension];
    if (dim.shape === 'band') {
      const write = BAND_FIELD[atom.dimension];
      const values = dim.numeric ? [atom.value - 1, atom.value, atom.value + 1] : dim.order;
      const hit = values.find((v) => atomHolds(word, write(f, v)) === true);
      if (hit !== undefined) f = write(f, hit);
    } else {
      f = PRESENCE_SETTER[atom.dimension](f, atom, want);
    }
    expect(atomHolds(word, f), `the synthesised record must answer \`${word}\` ${want}`).toBe(want);
  };
  for (const a of excludes) if (!needs.has(a)) set(a, false);
  for (const a of needs) set(a, true);
  return f;
};

/**
 * THE POOLS SET ASIDE, each with the read the synthesis cannot make hold, counted: 1. The
 * ruling's mechanism is the sibling arms' (`UNMOUNTED_BLOCKS`): a named list skipped by `continue`,
 * never a predicate that could widen silently; and the arm reds if a listed pool stops being mute.
 * At the ruling (2026-11-07) NO pool is mute for want of a COMPOUND read (the synthesis measured
 * 46 mute cells -> 8 with every declared fact held; none of the 8 reads a compound fact). The one
 * entry is not a compound read: it is an EXEMPTION BY CONSTRUCTION, RATIFIED by the chair's ruling
 * of 2026-11-07 06:5x (ODQ §934.105): DS-STR-1's no-banner rung is KEYED on the crisis's own
 * absence (the owner's order of 2026-09-17: it composes only on a town with NO crisis banner,
 * R-DST-K), so no record holds its key and a stress together.
 * @type {Readonly<Record<string, string>>}
 */
const SET_ASIDE = Object.freeze({
  // RATIFIED (the chair, 2026-11-07 06:5x, ODQ §934.105): an exemption by construction. Its key
  // requires an EMPTY stress[] (the no-banner pool, the owner's order of 2026-09-17), so "never
  // mute under a crisis" cannot apply to it: a crisis and this key never hold on one record.
  "DS-STR-1 :: Overview's own section framing": 'the empty `stress[]` (the no-banner rung; R-DST-K): its key requires no crisis, so it cannot be mute under one — ratified by construction, the chair 2026-11-07 06:5x',
});

/**
 * THE CELLS SET ASIDE BY POOL AND FAMILY (the chair's ruling K31, 2026-11-15, vetoable by the owner; the shape the
 * crisis seat's TAIL-CRISIS-7 hand-back asked for). `SET_ASIDE` above lifts a pool WHOLE, so a pool declared mute under
 * ONE family would red when it speaks under any other. A cell here is a pool-and-family DECLARED mute, named with its
 * declaring commit: it must be mute (the arm reds if it speaks), and every other family that pool denies is still held
 * to the law below (it must speak). Keyed `<block> :: <pool> :: <family>`, exact; a listed cell the walk never reaches
 * is stale and reds. Measured by TAIL-CLOSE-POOLS-1 at the joined line 0b1248dbf: these five, each the `threat` family
 * (read under a siege), and no other mute cell.
 * @type {Readonly<Record<string, string>>}
 */
const SET_ASIDE_CELLS = Object.freeze({
  'DS-POW-6 :: operation role duty evasion :: threat': 'f8e7326ce (W2-WRITE-SIDE-REST-2 D): v1-v3 declared off a siege (nothing arrives by road to evade the gate)',
  'DS-GEN-13 :: ENTREPOT :: threat': '32ab37da (W2-WRITE-SIDE-REST-2 D): the siege Overview\'s road lines, v1 among them, declared off a siege',
  'DS-ECO-10 :: POSTURE: vulnerable :: threat': 'c21abdd5 (W2-WRITE-SIDE-ECO-3 E ww500): v1-v3 declared off a siege (the way out is closed, not unreliable)',
  'DS-DEF-2 :: Beasts & Monsters: settled, nothing organized :: threat': '35acb7794 (W2-WRITE-5 A, H4): the threat twins v4-v6 declared off a siege and an occupation; v1-v3 speak only with no threat at hand',
  'DS-ECO-12 :: INCOME WEIGHT: the religious houses :: threat': '13c6618e0 (W2-WRITE-5 A, H5): the no-house lines v3, v4 declared off a siege; the house lines v1, v2 read the compound `sacredHouse` the synthesised place cannot hold, and they still speak under a siege where a house stands (w5-village-under_siege-3 draws v1, v2, TAIL-CLOSE-POOLS-1\'s census)',
});

/** The instrument's claims about one variant's text under one place. */
const claimsOf = (text, place) => crisisBlindFindings(place, { page: text });

/** @type {Record<number, any>} */
const BIRTHS = {};
beforeAll(async () => {
  await ensureLaws();
  for (const i of [5404, 3600, 2]) BIRTHS[i] = birth(i).settlement;
}, 180_000);

describe('F12 · the crisis dimensions on the state-prose desks', () => {
  it('the five crisis families are the kernel\'s five crisis dimensions, word for word', () => {
    for (const [family, def] of Object.entries(CRISIS_FAMILIES)) {
      expect(STATE_MARK_DIMENSIONS[family]).toEqual([def.on, def.off]);
    }
  });

  it('crisisAnswered keeps every dimension the caller answered and adds the five', () => {
    const answered = crisisAnswered(placeUnder('under_siege'), { seed: 's', dimensions: { walls: 'no walls' } });
    expect(answered).toMatchObject({ seed: 's', dimensions: { walls: 'no walls', ...crisisDimensionsOf(placeUnder('under_siege')) } });
  });

  it('every mounted variant that makes a calm claim carries the mark of the family it denies', () => {
    const unmarked = [];
    let claims = 0;
    for (const [blockId, block] of Object.entries(LEAVES)) {
      if (UNMOUNTED_BLOCKS.includes(blockId)) continue;
      for (const [poolKey, pool] of Object.entries(block.pools || {})) {
        for (const variant of pool) {
          for (const [family, type] of Object.entries(UNDER)) {
            const hit = claimsOf(variant.text, placeUnder(type)).find((f) => f.family === family);
            if (!hit) continue;
            claims += 1;
            if (!deniesFamily(variant, family, placeUnder(type), poolReadOf(block, poolKey))) unmarked.push(`${blockId} :: ${poolKey} :: v${variant.vid} :: ${family}`);
          }
        }
      }
    }
    expect(unmarked).toEqual([]);
    // Non-vacuity, measured at the cure: 29 variants carry a claim (some read by more than one family's representative).
    // ⭐ THE FLOOR FOLLOWS THE CURES (the chair's K30 (a), 2026-11-15, vetoable by the owner): a LIVENESS pin of the finder,
    // not a golden; the writing seats cured calm claims AT THE SOURCE and emptied what it counts: 23 by JOIN-4 · 6
    // (1c01bdda, the first point measured; the earlier fall from 29 not located), 22 at 9eb08470a (corpus-def), 21 at
    // 38a21278 (corpus-eco), 17 at 31a6f72e (corpus-def). Re-measured 17 at TAIL-CRISIS-7's tip (the joined line at 74688857c). No planted case holds it, so
    // more cures can take it to zero: the pin then needs a plant, not a floor (the hand-back says so).
    // 16 at BAR2-CORPUS batch 1 (2026-11-15, measured on the merged tree af120bdd4): a calm claim cured at the source.
    // 15 at BAR3-CORPUS batch 1 (2026-11-15, measured on lane/bar3-corpus-2026-11-15 over 59185b62a): a calm claim cured at the source.
    // 14 at BAR3-CORPUS-3 batch 3 (2026-11-15, measured on lane/bar3-corpus-2026-11-15 over 52f0a1684): DS-DEF-4 organized v4's "very little street violence" cured at the source.
    // 13 at BAR4-CORPUS-DEF 6f8081add (2026-11-16, measured by BAR4-CLOSE-SWEEP on the joined line f19c3b28b against c4ac1ef84a; the
    // seat's DECLARED rewording, its hand-back's inventory diff): DS-DEF-11 WALLED-QUIET v3's threat claim cured at the source (14 - 1).
    // still 13 after the wording pass of 2026-12-25: the finder knows DS-ECO-8 MODERATE v3 by its new words too (crisisBlindFindings.js, `nothing to remark on`)
    // 12 at ROUND 1 (2026-12-25): DS-DEF-11 UNWALLED-SMALL v1's "safety is its neighbours, its distance" cured at the source
    expect(claims).toBeGreaterThanOrEqual(12);
  });

  it('a pool the marks partition is never mute under a crisis, and never draws a calm claim there', () => {
    const mute = [];
    const blind = [];
    const setAsideHeard = [];
    /** @type {string[]} */ const cellsSeen = [];
    for (const [blockId, block] of Object.entries(LEAVES)) {
      if (UNMOUNTED_BLOCKS.includes(blockId)) continue;
      for (const [poolKey, pool] of Object.entries(block.pools || {})) {
        for (const [family, type] of Object.entries(UNDER)) {
          const read = poolReadOf(block, poolKey);
          if (!poolDeniesFamily(pool, family, placeUnder(type), read)) continue;
          const slots = Object.fromEntries(pool.flatMap((v) => v.slots || []).map((slot) => [slot, 'X']));
          // Every other dimension the pool partitions by is answered at both values in turn.
          const dims = { walls: 'no walls', deficit: 'deficit', ...crisisDimensionsOf(placeUnder(type)) }; // a cut-off place is short of food
          const eligible = eligibleVariants(pool, { slots, audience: 'dm', dimensions: dims, facts: factsForPool(pool, read, type), ...read });
          if (`${blockId} :: ${poolKey}` in SET_ASIDE) {
            if (eligible.length > 0) setAsideHeard.push(`${blockId} :: ${poolKey} :: ${family}`);
            continue;
          }
          const cell = `${blockId} :: ${poolKey} :: ${family}`;
          if (cell in SET_ASIDE_CELLS) {
            cellsSeen.push(cell);
            if (eligible.length > 0) setAsideHeard.push(`${cell} (declared mute by ${SET_ASIDE_CELLS[cell]})`);
            continue;
          }
          const compound = compoundReadsOf(pool, read);
          if (eligible.length === 0) mute.push(`${blockId} :: ${poolKey} :: ${family}${compound.length ? ` (reads the compound ${compound.join(' · ')}: set it aside by name)` : ''}`);
          for (const v of eligible) if (claimsOf(v.text, placeUnder(type)).length) blind.push(`${blockId} :: ${poolKey} :: v${v.vid}`);
        }
      }
    }
    // The set-aside pools are each MUTE under every family they deny, or the entry is stale.
    expect(setAsideHeard, 'a set-aside pool now yields a line: lift it from SET_ASIDE').toEqual([]);
    // Every set-aside cell is a cell the walk reaches (a pool that denies that family), or the entry is stale.
    expect([...new Set(cellsSeen)].sort(), 'a set-aside cell the walk no longer reaches: lift it from SET_ASIDE_CELLS').toEqual(Object.keys(SET_ASIDE_CELLS).sort());
    // Measured at the ruling (2026-11-07): on the minimal place 46 mute cells, all but DS-STR-1's
    // and DS-CND-1's the fixture's lie (a market, a temple, a watch, a value the pool reads, absent);
    // on the pool's own record 8, of which DS-STR-1's 5 are set aside above and DS-CND-1 boom's 3
    // (threat, hunger, crisis: every line denies all three, and the key reads only the archetype)
    // were a REAL finding, owed a crisis-safe line. 8 -> 5 at the chair's ruling of 2026-11-07
    // 06:5x (ODQ §934.105): the boom pool's v4 `[street · crisis: any]`, which reads only the
    // archetype and the name, prints under every crisis; the 5 left are DS-STR-1's, set aside.
    expect({ mute, blind }).toEqual({ mute: [], blind: [] });
  });

  it('the §3c births print no calm claim under their crisis, and still print the block', () => {
    const read = {
      5404: (s, o) => defensePostureProse(s, o),
      3600: (s, o) => defenseWallRationaleProse(s, o),
      2: (s, o) => defenseThreatProse(s, o),
    };
    const blind = {};
    const crises = {};
    for (const [i, desk] of Object.entries(read)) {
      const s = BIRTHS[Number(i)];
      const opts = { seed: String(s._seed ?? s.id ?? ''), audience: 'dm', tierNoun: tierNounFor(s.tier) };
      const text = stringsOf(desk(s, opts)).join('\n');
      expect(text.length, `soak1k-${i} printed nothing`).toBeGreaterThan(0);
      blind[`soak1k-${i}`] = crisisBlindFindings(s, { defense: text }).map((f) => f.sentence);
      crises[`soak1k-${i}`] = (Array.isArray(s.stress) ? s.stress : [s.stress]).map((x) => x?.type);
    }
    // The births are what §3c read: an occupation, a siege (with a betrayal), a siege.
    expect(crises).toEqual({ 'soak1k-2': ['occupied'], 'soak1k-3600': ['under_siege', 'recently_betrayed'], 'soak1k-5404': ['under_siege'] });
    expect(blind).toEqual({ 'soak1k-2': [], 'soak1k-3600': [], 'soak1k-5404': [] });
  });
});
