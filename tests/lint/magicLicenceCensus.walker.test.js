/**
 * magicLicenceCensus.walker.test.js — MF-CH2a, THE MAGIC LICENCE (declaration half).
 *
 * WHAT THE CAR IS. Six code paths decided whether an institution needs magic, and five of
 * them decided it by the SHELF the author filed the row on — `category === 'Magic'`,
 * `cat === 'exotic'` — or by a bare substring of its NAME. A shelf is a display bucket; it
 * cannot tell a chemical trade from a summoning circle, and it filed `Great library`
 * (authored `tags: ['education']`) beside `Planar embassy`. R-INST-5 §Σ.3 answered with a
 * DECLARED per-entry field in the four tokens `getMagicLevel` already emits, and this walker
 * is the guard on the declaration half: the field exists on every row that needs one, means
 * one thing, and is spelled from ONE vocabulary.
 *
 * ⚠ MF-CH2A CHANGED NO GENERATED ROSTER, AND ARM A7 WAS THAT CLAIM AS A TEST. The gates were
 * MF-CH2b's business. Measured over the golden master's own grid × the five magic cases —
 * 504 × 5 = 2,520 settlements — MF-CH2a moves ZERO rosters and 657 record hashes, and the
 * 657 are the `magicLicense` key itself being spread onto the record by `assembleInstitutions`
 * (ODQ §503.2's second law). That is a DECLARED golden re-record, not a behaviour change.
 * ⭐ MF-CH2B (2026-09-30) made the gates read the licence and RE-POINTED A7 and A10 rather than
 * deleting them: A7 now pins the rows a dead-magic world keeps, A10 the gap it closed. The
 * gate half's own walker is tests/lint/magicShelfGateCensus.walker.test.js.
 *
 * ── MF-CH6 — THE FAITH WORDS LEAVE, AND THE KEYWORD LIST WAS NEVER WHAT DECIDED (ODQ §541.8) ──
 * ODQ §541.8 recorded a shipped deity-doctrine violation: `ARCANE_INST_KW` carried
 * `'druid circle'`, `'elder grove council'`, `'elder grove'`, `'healer (divine'`,
 * `'divine healer'` and `'wandering healer'`, so the engine asserted that divine healing is
 * a species of magic. THE DEITY DOCTRINE is constitutional here — faith is CULTURE, never
 * theology — and the words are gone. But the measurement that mattered was the SECOND one:
 *
 *   at `magicExists:false` the world law strikes all 28 licensed rows, and THE KEYWORD LIST
 *   ALONE DECIDES EXACTLY ONE OF THEM (`Dragon resident`). Every other row — the two druid
 *   rows among them — is over-determined: struck two, three or four ways over by the `Magic`
 *   SHELF inside `carriesExplicitMagicMetadata`, by an `arcane` TAG, by this keyword list and
 *   by the declared licence itself. Deleting a keyword from an over-determined gate frees
 *   nothing, and A7 below was that fact as a test until MF-CH2B made the licence decide.
 *
 * So this car cures the two halves it CAN cure completely, and pins the rest as a measured
 * gap rather than a half-flipped gate:
 *   · THE FREE-TEXT HALF, which is the only half the six words ever decided alone — two of
 *     them (`'divine healer'`, `'wandering healer'`) matched NO catalog row at all, so the
 *     only names they ever struck were the ones a player typed.
 *   · THE DECLARATION, at the data: `Druid Circle` and `Elder Grove Council` drop the
 *     redundant `arcane` tag beside their `religious` one and re-licence `low` → `none`.
 *
 * ⚠ `Healer (divine, 1st level)` IS DELIBERATELY HELD AT `low`, AND THE PREMISE IS REFUTED
 * FOR THAT ROW. Executed against the estate's own prose detector,
 * `textAssertsFunctionalMagic('Basic healing spells. A closed wound costs 10 in gold.')` is TRUE: the
 * entry as authored is a first-level SPELLCASTER filed under faith, not a cultural healer
 * wrongly convicted. The doctrine gap it exposes is real but it is a CONTENT gap — the
 * catalog holds no cultural divine healer for a magic-free world to keep — and filling it is
 * new content, not a licence flip. A5 keeps its one override for exactly that reason.
 *
 * ⚠ THE 28-ROW TABLE BELOW IS EXACT ON PURPOSE. A new Magic or Exotic row that arrives
 * without a licence, or with a licence nobody ruled, reds A1 — which is the point: an arcane
 * institution's magic dependence is an authoring decision, and the estate has just spent a
 * train proving that inferring it from a bucket is how a library became a spellbook.
 *
 * @enforced-by this test file
 */
import { describe, it, expect } from 'vitest';
import { institutionalCatalog } from '../../src/data/institutionalCatalog.js';
import {
  MAGIC_LICENCE_LEVELS,
  getMagicLevel,
  magicLicenceAtLeast,
  normaliseMagicLicence,
} from '../../src/data/constants.js';
import {
  institutionCatalogArcaneTag,
  institutionCatalogMagicLicence,
  conflictingMagicLicenceCatalogNames,
  isArcaneInstitution,
  licensedCatalogInstitutionNames,
} from '../../src/domain/arcaneInstitutionIdentity.js';
import { ARCANE_IDENTITY } from '../../src/domain/arcaneIdentity.js';
import { createGenerationWorldLaw } from '../../src/generators/generationContext.js';
import { arcaneInstitutionNameFallback } from '../../src/domain/arcaneInstitutionIdentity.js';
import { ARCANE_INST_KW, ARCANE_INST_TAGS, filterServicesForMagic } from '../../src/domain/magicFilter.js';
// DEITY-LIVE-CHECK: A13 reads the estate's ONE "does this text claim magic works?" predicate
// directly, so the arm cannot drift from the thing the world law actually asks.
import { textAssertsFunctionalMagic } from '../../src/domain/magicAssertionText.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

/** Every catalog row as the generator shapes it: `{ category, name, ...entry }`. */
function catalogRows() {
  const rows = [];
  for (const [tier, shelves] of Object.entries(institutionalCatalog)) {
    for (const [category, insts] of Object.entries(shelves)) {
      for (const [name, def] of Object.entries(insts)) {
        rows.push({ tier, category, name, def });
      }
    }
  }
  return rows;
}

const ROWS = catalogRows();
const SHELF_ROWS = ROWS.filter(r => r.category === 'Magic' || r.category === 'Exotic');

/**
 * THE DECLARED LICENCE TABLE — R-INST-5 §Σ.3's verdict table restricted to the rows that sit
 * on a gated shelf. R-INST-5 records 32 verdicts; four of them (`Adventurers' charter hall`
 * at town, `Charlatan fortune tellers`, `Beast trainers`, `Multiple adventurers' guilds`) sit
 * on the Adventuring shelf, which no magic gate reads, so they carry a verdict but no field.
 * 32 − 4 = 28, and the four excluded verdicts are all NONE, which is why the distribution
 * below read 7/5/4/12 against the dossier's own 11/5/4/12 when the field was declared.
 *
 * ⭐ IT NOW READS 9/3/4/12. TE-CH-6 moved TWO rows from `low` to `none` — `Druid Circle` and
 * `Elder Grove Council`, the deity-doctrine pair — and moved nothing else. The dossier ruled
 * both `low`; it was answering how MAGICAL the entry reads, and the field asks something
 * narrower, whether the entry can stand at all in a world without functioning magic. A circle
 * of druids who "regulate the seasons, mediate disputes with wild creatures, and know which
 * streams run clean" can. See DEITY_DOCTRINE_RELICENSED.
 *
 * ⭐ RE-KEYED 2026-09-30, THE URBAN BAND (ODQ §934.86), ONE DECLARED SAME-SEED SHIFT. 28 → 39
 * declared rows, and the movement is the registry's, row for row, never a new verdict: the
 * urban-band rebuild (6efa6be61) re-shelves each institution to its natural shelf and makes
 * every tier block complete (a metropolis block is a complete city block, a city block a
 * complete town block), and MF-CH2B (94e40b900) had already made the licence govern by NAME
 * and never by shelf or tier. Measured against the previous table (13 keys left, 24 arrived):
 *  (a) EIGHT `none` rows left the gated shelves for their own and KEEP their `none` — the
 *      Adventurers' charter hall at hamlet and village (Adventuring), Druid Circle (village)
 *      and Elder Grove Council (town) (Religious), Alchemist shop (town) and Alchemist quarter
 *      (city) (Crafts), Warden's Lodge (Defense), Great library (Infrastructure);
 *  (b) FIVE Exotic rows moved from city to metropolis (Planar traders, Dragon resident, Dream
 *      parlors, Airship docking, Message network) and the registry seats Golem workforce and
 *      Undead labor at both; (c) Mages' guild and Scroll scribe now also stand at town, and
 *      Wizard's tower, Enchanter's shop, Scroll scribe and Teleportation circle at metropolis;
 *  (d) THREE `none` rows are cumulative REPEATS of a name ruled at a lower tier
 *      (CUMULATIVE_REPEATS below): Elder Grove Council at city and metropolis, Alchemist
 *      quarter at metropolis. Those, with (a), are the eleven licensed rows that sit OFF the
 *      Magic/Exotic shelves, every one `none`. The four tokens and every value for a name
 *      that existed before are unchanged: no verdict moved.
 */
const DECLARED_LICENCES = Object.freeze({
  "hamlet|Magic|Traveling hedge wizard": 'low',
  "hamlet|Adventuring|Adventurers' charter hall": 'none',
  "village|Religious|Druid Circle": 'none',
  "village|Magic|Hedge wizard": 'low',
  "village|Magic|Healer (divine, 1st level)": 'low',
  "village|Adventuring|Adventurers' charter hall": 'none',
  "town|Crafts|Alchemist shop": 'none',
  "town|Religious|Elder Grove Council": 'none',
  "town|Defense|Warden's Lodge": 'none',
  "town|Magic|Wizard's tower": 'medium',
  "town|Magic|Mages' guild": 'medium',
  "town|Magic|Scroll scribe": 'medium',
  "town|Magic|Teleportation circle": 'high',
  "city|Crafts|Alchemist quarter": 'none',
  "city|Religious|Elder Grove Council": 'none',
  "city|Magic|Wizard's tower": 'medium',
  "city|Magic|Mages' guild": 'medium',
  "city|Magic|Enchanter's shop": 'high',
  "city|Magic|Scroll scribe": 'medium',
  "city|Magic|Teleportation circle": 'high',
  "city|Exotic|Golem workforce": 'high',
  "city|Exotic|Undead labor": 'high',
  "metropolis|Crafts|Alchemist quarter": 'none',
  "metropolis|Religious|Elder Grove Council": 'none',
  "metropolis|Infrastructure|Great library": 'none',
  "metropolis|Magic|Wizard's tower": 'medium',
  "metropolis|Magic|Mages' district": 'high',
  "metropolis|Magic|Academy of magic": 'high',
  "metropolis|Magic|Enchanter's shop": 'high',
  "metropolis|Magic|Scroll scribe": 'medium',
  "metropolis|Magic|Teleportation circle": 'high',
  "metropolis|Magic|Planar embassy": 'high',
  "metropolis|Exotic|Planar traders": 'high',
  // 2026-11-04, X-04 the dragon re-licensed (chair ruling 2, 2026-11-04: "a dragon is a creature of magic in this world"): 'none' → 'high', the Exotic shelf's licence.
  "metropolis|Exotic|Dragon resident": 'high',
  "metropolis|Exotic|Golem workforce": 'high',
  "metropolis|Exotic|Undead labor": 'high',
  "metropolis|Exotic|Dream parlors (high magic)": 'high',
  "metropolis|Exotic|Airship docking (high magic)": 'high',
  "metropolis|Exotic|Message network (high magic)": 'high',
});

/**
 * THE ROWS WHERE THE DECLARED LICENCE OUTRANKS THE AUTHORED TAG, and the direction each one
 * moves. R-BLD-5 ruled the tag authoritative; a licence is the same authored semantics at four
 * rungs instead of one bit, so where both exist the licence answers. A NEW row joining this set
 * is a real decision and comes back here for it.
 *
 * ⭐ FOUR → ONE on 2026-08-24 (TE-CH-5, ODQ §541), and the shrink is the POINT of that car, not
 * a weakening of this arm. Three of the four rows were `magicLicense: 'none'` rows carrying a
 * literal `arcane` tag, and this walker was built to make that divergence impossible to ship
 * quietly. TE-CH-5 removed the divergence AT THE DATA rather than ordering it by a rule: those
 * three rows dropped the redundant `arcane` tag (`Alchemist shop` → ['alchemy'],
 * `Alchemist quarter` → ['alchemy'], `Warden's Lodge` → ['military']), so tag and licence now
 * AGREE on them and there is nothing left for a precedence rule to arbitrate. The tag reader
 * was NOT routed through the licence — see A8.
 *
 * ⚠ THE ONE SURVIVOR MOVES THE OTHER WAY and is NOT discharged. `Healer (divine, 1st level)`
 * is tagged mundane (`['divine','healing']`) and licensed `low`, so the licence pulls it ONTO
 * the arcane side — meaning a magic-free world can hold no divine healer. That is a live
 * deity-doctrine question ("faith is culture, never theological") and it is deliberately left
 * standing here for the car that owns it.
 *
 * ⭐ TE-CH-6 OWNED IT AND LEFT IT STANDING ANYWAY, WHICH IS A VERDICT AND NOT A DEFERRAL.
 * The row's own authored prose asserts functional magic — the estate's shared detector says
 * `textAssertsFunctionalMagic('Basic healing spells. A closed wound costs 10 in gold.') === true` — so
 * the entry is a first-level SPELLCASTER filed on a faith shelf. The licence is honest about
 * it and dropping it to `none` would put a healing spellcaster in a world with no spells.
 * The doctrine gap is that the catalog holds no CULTURAL divine healer at all; that is a
 * content gap and a new row, not a value in this table. Recorded in ODQ, not swallowed here.
 */
const LICENCE_OVERRIDES_TAG = Object.freeze({
  'Healer (divine, 1st level)': { tag: 'mundane', licence: 'low', arcane: true },
  // 2026-11-04, X-04 the dragon re-licensed (chair ruling 2, 2026-11-04: "a dragon is a creature of magic in this world"): its tags are empty (mundane), and the licence now makes it arcane.
  'Dragon resident': { tag: 'mundane', licence: 'high', arcane: true },
});

/**
 * THE TWO ROWS THE DEITY DOCTRINE RE-LICENSED (TE-CH-6, ODQ §541.8). Named as data so A2's
 * distribution attributes its own movement, and so a successor reading `none` on a druid
 * circle finds the reason beside the value instead of in a commit message.
 */
const DEITY_DOCTRINE_RELICENSED = Object.freeze(['Druid Circle', 'Elder Grove Council']);

/**
 * THE ROW X-04 RE-LICENSED (chair ruling 2, 2026-11-04: "a dragon is a creature of magic in this
 * world; magic off is the historical mode"): `none` → `high`, the Exotic shelf's licence.
 */
const X04_RELICENSED = Object.freeze(['Dragon resident']);

/**
 * THE THREE ROWS THE URBAN BAND ADDED ONLY BY MAKING A TIER BLOCK COMPLETE (ODQ §934.86). Each is
 * a `none` row whose NAME the dossier (R-INST-5) already ruled at a lower tier; the city and
 * metropolis blocks now repeat it. Named as data so A2's cross-check against R-INST-5 can
 * subtract exactly these and attributes the movement, rather than absorbing it.
 */
const CUMULATIVE_REPEATS = Object.freeze([
  'city|Religious|Elder Grove Council',
  'metropolis|Religious|Elder Grove Council',
  'metropolis|Crafts|Alchemist quarter',
]);

/**
 * The six words that left `ARCANE_INST_KW` with them. A magic-dependence list is no place for
 * faith: every reader of it is deciding whether a candidate may stand in a MAGIC-FREE world,
 * so a faith word there does not mis-label an institution, it DELETES that faith from every
 * such world. Two of the six matched no catalog row at all, so the only names they ever
 * decided were the ones a player typed.
 */
const FAITH_WORDS_REMOVED = Object.freeze([
  'druid circle', 'elder grove council', 'elder grove',
  'healer (divine', 'divine healer', 'wandering healer',
]);

describe('MF-CH2a — the magic licence is declared, single-vocabulary and inert on the roster', () => {
  it('A0 (non-vacuity floor) — the name index reproduces the catalog field on every row', () => {
    // A1..A5 all read the index rather than the file. If the index were empty or wrongly
    // keyed, those arms would pass over nothing. This arm holds the index live against the
    // raw catalog bytes on all 311 rows before any other arm trusts it.
    const fromFile = new Map();
    for (const { name, def } of ROWS) {
      const licence = normaliseMagicLicence(def.magicLicense);
      if (licence !== null) fromFile.set(name.trim().toLowerCase(), licence);
    }
    expect(fromFile.size).toBeGreaterThan(0);
    expect([...fromFile.keys()].sort()).toEqual([...licensedCatalogInstitutionNames()].sort());
    for (const [key, licence] of fromFile) {
      expect(institutionCatalogMagicLicence(key), key).toBe(licence);
    }
    // and a name the catalog has never heard of resolves to null rather than to a default
    expect(institutionCatalogMagicLicence('Bob’s Reasonably Priced Portals')).toBeNull();
    expect(institutionCatalogMagicLicence('')).toBeNull();
    expect(institutionCatalogMagicLicence(null)).toBeNull();
  });

  it('A1 — every Magic/Exotic row declares a licence in the four tokens, and no other row does', () => {
    const actual = {};
    for (const { tier, category, name, def } of ROWS) {
      if (!('magicLicense' in def)) continue;
      actual[`${tier}|${category}|${name}`] = def.magicLicense;
    }
    expect(actual).toEqual(DECLARED_LICENCES);
    expect(SHELF_ROWS.length).toBe(28);
    for (const { tier, category, name, def } of SHELF_ROWS) {
      expect(MAGIC_LICENCE_LEVELS, `${tier}/${category}/${name}`)
        .toContain(def.magicLicense);
    }
  });

  it('A2 — the distribution is R-INST-5 §Σ.3 restricted to the shelves, and the arithmetic closes', () => {
    // ⚠ COUNTED OFF THE CATALOG, NEVER OFF THE TABLE ABOVE. Counting the frozen table would
    // be a list compared with itself — the pin-vacuity shape this estate has been bitten by
    // — and would pass on a catalog whose values had all moved.
    const dist = { none: 0, low: 0, medium: 0, high: 0 };
    const shelfDist = { none: 0, low: 0, medium: 0, high: 0 };
    const offShelfKeys = [];
    for (const { tier, category, name, def } of ROWS) {
      const licence = normaliseMagicLicence(def.magicLicense);
      if (licence === null) continue;
      dist[licence] += 1;
      if (category === 'Magic' || category === 'Exotic') shelfDist[licence] += 1;
      else offShelfKeys.push(`${tier}|${category}|${name}`);
    }
    // ⭐ RE-MEASURED 2026-09-30, THE URBAN BAND (ODQ §934.86): whole-catalog 9/3/4/12 → 12/3/8/16.
    // The registry re-shelves each institution to its natural shelf, so the licence rows no longer
    // all sit on the Magic/Exotic shelves: the SHELF distribution is 1/3/8/16 over the 28 shelf
    // rows (the eight faith, craft, defence and library rows left them) and ELEVEN licensed rows
    // stand off-shelf, every one `none` — eight re-shelved, three cumulative repeats. Counted by
    // a walk of the catalog (above), the closure now reads: licensed = shelf rows + off-shelf rows.
    // 2026-11-04, X-04 the dragon re-licensed (chair ruling 2, 2026-11-04: "a dragon is a creature of magic in this world"): one row none → high: 12/3/8/16 → 11/3/8/17, shelf 1/3/8/16 → 0/3/8/17.
    expect(dist).toEqual({ none: 11, low: 3, medium: 8, high: 17 });
    expect(shelfDist).toEqual({ none: 0, low: 3, medium: 8, high: 17 });
    expect(shelfDist.none + shelfDist.low + shelfDist.medium + shelfDist.high).toBe(SHELF_ROWS.length);
    expect(dist.none + dist.low + dist.medium + dist.high).toBe(SHELF_ROWS.length + offShelfKeys.length);
    expect(offShelfKeys.length).toBe(11);
    for (const key of offShelfKeys) expect(DECLARED_LICENCES[key], key).toBe('none');
    // 7 → 9 and 5 → 3 on 2026-08-24 (TE-CH-6, ODQ §541.8). ATTRIBUTED, not absorbed: exactly
    // these two rows moved, each is named, and the arm reds if a third joins them quietly.
    expect(DEITY_DOCTRINE_RELICENSED.length).toBe(2);
    for (const name of DEITY_DOCTRINE_RELICENSED) {
      expect(institutionCatalogMagicLicence(name), name).toBe('none');
    }
    // The dossier's own whole-table figure stays reachable, which is what keeps this arm a
    // cross-check against R-INST-5 rather than a number copied back off the catalog: add its
    // four Adventuring hand-offs, subtract the rows the estate overruled it on — and, since the
    // urban band, subtract the three rows that are only a complete tier block repeating a name
    // the dossier had already ruled (CUMULATIVE_REPEATS, each asserted present and `none`).
    expect(CUMULATIVE_REPEATS.length).toBe(3);
    for (const key of CUMULATIVE_REPEATS) {
      expect(offShelfKeys, key).toContain(key);
      expect(DECLARED_LICENCES[key], key).toBe('none');
    }
    // 2026-11-04, X-04 the dragon re-licensed: the dossier rules it `none` and the estate now
    // overrules it to `high`, so it is ADDED back here — attributed by name, asserted `high`.
    expect(X04_RELICENSED).toEqual(['Dragon resident']);
    for (const name of X04_RELICENSED) expect(institutionCatalogMagicLicence(name), name).toBe('high');
    expect(dist.none - CUMULATIVE_REPEATS.length + 4 - DEITY_DOCTRINE_RELICENSED.length + X04_RELICENSED.length).toBe(11);
  });

  it('A3 — the licence is keyed by NAME, and every repeated name agrees across its tiers', () => {
    expect(conflictingMagicLicenceCatalogNames()).toEqual([]);
    // The three names the Magic/Exotic shelves repeat. Keying by name is only safe because
    // these agree, so the agreement is pinned rather than assumed.
    expect(institutionCatalogMagicLicence("Adventurers' charter hall")).toBe('none');
    expect(institutionCatalogMagicLicence("Wizard's tower")).toBe('medium');
    expect(institutionCatalogMagicLicence('Teleportation circle')).toBe('high');
    // DECLARED CONSEQUENCE of name-keying: the town/Adventuring `Adventurers' charter hall`
    // carries no field of its own and still resolves, because two Magic-shelf rows share its
    // name. R-INST-5 row 12 rules that row NONE as well, so the inherited answer is the
    // dossier's answer; it is written down here so no successor reads it as an accident.
    const townHall = ROWS.find(r => r.tier === 'town' && r.category === 'Adventuring'
      && r.name === "Adventurers' charter hall");
    expect(townHall).toBeTruthy();
    expect('magicLicense' in townHall.def).toBe(false);
    expect(institutionCatalogMagicLicence(townHall.name)).toBe('none');
  });

  it('A4 — magicLicenceAtLeast is total and pure over the ladder, and silence is never permission', () => {
    expect(MAGIC_LICENCE_LEVELS).toEqual(['none', 'low', 'medium', 'high']);
    for (let i = 0; i < MAGIC_LICENCE_LEVELS.length; i += 1) {
      for (let j = 0; j < MAGIC_LICENCE_LEVELS.length; j += 1) {
        expect(
          magicLicenceAtLeast(MAGIC_LICENCE_LEVELS[i], MAGIC_LICENCE_LEVELS[j]),
          `${MAGIC_LICENCE_LEVELS[i]} >= ${MAGIC_LICENCE_LEVELS[j]}`,
        ).toBe(i >= j);
      }
    }
    // An absent or unknown licence answers FALSE on both sides — a gate may not read "I do
    // not know" as "yes", and it may not read it as "no" either, which is why every gate
    // branches on `licence !== null` before it asks the ladder anything.
    for (const bad of [null, undefined, '', 'extreme', 'arcane', 'none ish', 3, {}, [], NaN]) {
      expect(magicLicenceAtLeast(bad, 'none'), String(bad)).toBe(false);
      expect(magicLicenceAtLeast('high', bad), String(bad)).toBe(false);
      expect(normaliseMagicLicence(bad), String(bad)).toBeNull();
    }
    // TOLERANT ON SHAPE, STRICT ON VOCABULARY — the same contract normTags/normName use in
    // this estate. Case and surrounding space are authoring noise and are absorbed; a token
    // outside the ladder is not noise and is refused above.
    for (const [written, token] of [['none', 'none'], ['NONE', 'none'], ['High', 'high'],
      ['  medium  ', 'medium'], ['LoW', 'low']]) {
      expect(normaliseMagicLicence(written), written).toBe(token);
    }
    expect(() => magicLicenceAtLeast(null, null)).not.toThrow();
  });

  it('A5 — the licence outranks the tag on EXACTLY two rows: the divine healer and (since 2026-11-04, X-04) the dragon', () => {
    const observed = {};
    for (const { category, name, def } of ROWS) {
      const licence = institutionCatalogMagicLicence(name);
      if (licence === null) continue;
      const tag = institutionCatalogArcaneTag(name);
      const arcane = isArcaneInstitution(name, category);
      if (arcane === (tag === ARCANE_IDENTITY.ARCANE)) continue;
      observed[name] = { tag, licence, arcane };
      void def;
    }
    expect(observed).toEqual(LICENCE_OVERRIDES_TAG);
  });

  it('A6 — getMagicLevel and the licence ladder are ONE vocabulary, spelled once', () => {
    const emitted = new Set();
    for (let priority = 0; priority <= 100; priority += 1) emitted.add(getMagicLevel(priority));
    expect([...emitted].sort()).toEqual([...MAGIC_LICENCE_LEVELS].sort());
    // and every emitted world level is a legal licence floor, which is what lets a gate ask
    // "is this entry licensed for THIS world" with one comparison
    for (const level of emitted) expect(normaliseMagicLicence(level)).toBe(level);
  });

  it('A7 — the world law admits a dead-magic world EXACTLY the licence-none rows, and strikes every other licensed row', () => {
    // ⭐ THE ARM MF-CH2B FLIPPED, AND THE WHOLE POINT OF THE PAIR IN ONE ASSERTION. At MF-CH2A
    // this read "the world law still strikes all 28" — the negative claim that made the
    // declaration inert, with mutant M11 (making the world law licence-aware, which IS
    // MF-CH2B) driving it red. MF-CH2B landed that mutant as the car, so the arm is RE-POINTED
    // rather than deleted: the striking is no longer by SHELF, it is by DECLARED LICENCE, and
    // the set that survives a world with no magic in it is exactly the rows an author licensed
    // `none`. A name moving between the two lists below is a content decision and comes back
    // here for it.
    // ⚠ KEYED ON NAME AND LICENCE, NEVER ON SHELF OR TIER. The walk covers every row that
    // DECLARES a licence, wherever it is filed, so a row re-shelved or re-tiered by a later
    // catalog car leaves this arm green and a row RE-LICENSED reds it.
    const law = createGenerationWorldLaw(
      { magicExists: false, priorityMagic: 0, tradeRouteAccess: 'port', terrainType: 'coastal' },
      { tradeRoute: 'port', terrainType: 'coastal' },
    );
    expect(law.magicEnabled).toBe(false);
    expect(law.supportsMaritime()).toBe(true);
    const key = r => `${r.tier}/${r.category}/${r.name}`;
    const record = r => ({ category: r.category, name: r.name, ...r.def });
    const LICENSED = ROWS.filter(r => normaliseMagicLicence(r.def.magicLicense) !== null);
    const allowed = LICENSED.filter(r => law.allowsInstitution(record(r)));
    const struck = LICENSED.filter(r => !law.allowsInstitution(record(r)));
    // STATED, by NAME: the seven names a magic-free world now keeps (2026-11-04, X-04 the dragon re-licensed (chair ruling 2, 2026-11-04: "a dragon is a creature of magic in this world"):
    // the dragon left the list).
    expect([...new Set(allowed.map(r => r.name))].sort()).toEqual([
      "Adventurers' charter hall",
      'Alchemist quarter',
      'Alchemist shop',
      'Druid Circle',
      'Elder Grove Council',
      'Great library',
      "Warden's Lodge",
    ]);
    // DERIVED, NOT RESTATED: the admitted rows ARE the licence-`none` rows and the struck rows
    // ARE every other licensed row, computed from the catalog rather than typed twice, so the
    // pin above and the data can never drift apart silently.
    expect(allowed.map(key)).toEqual(
      LICENSED.filter(r => normaliseMagicLicence(r.def.magicLicense) === 'none').map(key),
    );
    expect(struck.map(key)).toEqual(
      LICENSED.filter(r => normaliseMagicLicence(r.def.magicLicense) !== 'none').map(key),
    );
    expect(allowed.length).toBeGreaterThan(0);
    expect(struck.length).toBeGreaterThan(0);
    // non-vacuity, both polarities: the same law says YES to a mundane row and NO to an
    // unlicensed-for-this-world arcane one, so neither list above is a predicate that answers
    // one way to everything
    expect(law.allowsInstitution({ category: 'Defense', name: 'Citizen militia' })).toBe(true);
    expect(law.allowsInstitution({ category: 'Magic', name: 'Academy of magic' })).toBe(false);
    // ⭐ AND THE LICENCE ALONE DECIDES. At MF-CH2A this arm measured that the keyword list
    // decided exactly one row (`Dragon resident`) and the SHELF or TAG decided the rest. Now
    // every licensed row keeps its verdict with its shelf neutralised AND its tags stripped —
    // the declaration is the whole answer for a catalog name.
    const shelfAndTagDecided = LICENSED.filter(r => law.allowsInstitution(record(r))
      !== law.allowsInstitution({ ...record(r), category: 'Religious', tags: [] }));
    expect(shelfAndTagDecided.map(key)).toEqual([]);
  });

  it('A8 — the customContent seam is untouched: the TAG surface still answers from the TAG', () => {
    // customContent.js classifies USER-authored names through institutionCatalogArcaneTag.
    // A player's name is not a catalog row and the licence has no standing over it, so that
    // reader deliberately keeps the tag. If a future edit routes the tag surface through the
    // licence, these rows move and this arm says so.
    //
    // ⭐ THE THREE ALCHEMY/WARDEN ROWS NOW ANSWER MUNDANE — and the reason matters, because it
    // is the opposite of the failure this arm watches for. The reader was NOT re-routed; the
    // DATA changed. TE-CH-5 (ODQ §541) deleted the redundant `arcane` tag from three rows the
    // estate had already licensed `none`, and moved `alchemy` out of ARCANE_INST_TAGS into the
    // sibling TRADE_INST_TAGS because alchemy is a chemical trade and not a magic-dependence
    // claim. So this surface still answers strictly from the tag — the tag simply no longer
    // says arcane on a mundane row. A licence-routed reader would ALSO have moved
    // `Healer (divine, 1st level)` to ARCANE; it is still MUNDANE below, which is the control
    // that tells the two causes apart.
    expect(institutionCatalogArcaneTag('Alchemist shop')).toBe(ARCANE_IDENTITY.MUNDANE);
    expect(institutionCatalogArcaneTag("Warden's Lodge")).toBe(ARCANE_IDENTITY.MUNDANE);
    expect(institutionCatalogArcaneTag('Alchemist quarter')).toBe(ARCANE_IDENTITY.MUNDANE);
    expect(institutionCatalogArcaneTag('Healer (divine, 1st level)')).toBe(ARCANE_IDENTITY.MUNDANE);
    expect(institutionCatalogArcaneTag('Great library')).toBe(ARCANE_IDENTITY.MUNDANE);
    // ANCHOR: the reader still ANSWERS ARCANE for rows whose tag genuinely says so, so the
    // three MUNDANE verdicts above are a data change and not a classifier that stopped
    // classifying.
    expect(institutionCatalogArcaneTag("Enchanter's shop")).toBe(ARCANE_IDENTITY.ARCANE);
    expect(institutionCatalogArcaneTag('Planar embassy')).toBe(ARCANE_IDENTITY.ARCANE);
    expect(institutionCatalogArcaneTag('Wholly Invented Emporium')).toBe(ARCANE_IDENTITY.UNKNOWN);
    // TE-CH-6's own data change, on the same surface and for the same reason: the two druid
    // rows dropped a redundant `arcane` tag beside their `religious` one, so the TAG reader
    // answers MUNDANE without ever being routed through the licence.
    expect(institutionCatalogArcaneTag('Druid Circle')).toBe(ARCANE_IDENTITY.MUNDANE);
    expect(institutionCatalogArcaneTag('Elder Grove Council')).toBe(ARCANE_IDENTITY.MUNDANE);
  });

  // ── TE-CH-6 · THE FAITH WORDS (ODQ §541.8) ────────────────────────────────────────────

  it('A9 — the magic-dependence vocabulary names no faith, and free text is where that bites', () => {
    // A magic-dependence list answers "can this stand in a world without magic?", and every
    // reader of it deletes what it names from such a world. Faith is culture here, so no faith
    // word belongs in it — and after TE-CH-6 routed nothing through a new rule, THIS is the
    // surface where the removal is live: names the catalog does not know.
    for (const word of FAITH_WORDS_REMOVED) {
      // ANCHORED, not bare: `'wizard'` is a sibling member of the same list, reached through
      // the same import, so an ARCANE_INST_KW that was renamed, emptied or re-shaped fails the
      // anchor instead of passing the exclusion. Absence alone would outlive the regression.
      expectAbsentWithAnchor(ARCANE_INST_KW, word, 'wizard', `faith word: ${word}`);
      expect(ARCANE_INST_KW.some(kw => word.includes(kw)), `${word} via a shorter member`)
        .toBe(false);
    }
    for (const authored of ['Wandering healer', 'Divine healer of the pass',
      'Druid circle of the north', 'Elder grove council']) {
      expect(arcaneInstitutionNameFallback(authored), `fallback: ${authored}`).toBe(false);
      expect(filterServicesForMagic({ [authored]: { x: 1 } }, { magicExists: false }),
        `services: ${authored}`).toEqual({ [authored]: { x: 1 } });
    }
    // NON-VACUITY, both surfaces: the vocabulary still convicts what it was authored for, so
    // the verdicts above are a membership change and not a classifier that stopped answering.
    for (const authored of ['Wizard tower of Zzz', 'The Teleportation circle', 'Golem foundry']) {
      expect(arcaneInstitutionNameFallback(authored), `fallback: ${authored}`).toBe(true);
      expect(filterServicesForMagic({ [authored]: { x: 1 } }, { magicExists: false }),
        `services: ${authored}`).toEqual({});
    }
  });

  it('A10 — THE GAP CLOSED: the declaration is read by every gate, and the shelf no longer decides', () => {
    // At MF-CH2A this arm was THE MEASURED GAP: the declaration was read by ONE gate of four
    // and the world law still struck the deity-doctrine pair on the SHELF, with the keyword
    // gone. TE-CH-6 measured why it could not be closed halfway — freeing the rows in the gates
    // alone put `Magic`-shelf institutions into magic-free worlds and the `world_law_magic`
    // receipt convicted the record's own taxonomy fields. MF-CH2B closes it whole: the gates
    // read the licence (P1/P3/P5/UI) AND the receipt no longer reads a bare bucket name as a
    // claim (the sixth surface, arm B7b of tests/lint/magicShelfGateCensus.walker.test.js).
    const law = createGenerationWorldLaw({ magicExists: false, priorityMagic: 0 }, {});
    for (const name of DEITY_DOCTRINE_RELICENSED) {
      const row = ROWS.find(r => r.name === name);
      expect(row, `${name}: still in the catalog`).toBeTruthy();
      const entity = { category: row.category, name: row.name, ...row.def };
      // the DECLARATION is honest on all three of its own readers …
      expect(normaliseMagicLicence(row.def.magicLicense), `${name}: licence`).toBe('none');
      expect(institutionCatalogArcaneTag(name), `${name}: tag`).toBe(ARCANE_IDENTITY.MUNDANE);
      expect(isArcaneInstitution(entity, row.category), `${name}: identity`).toBe(false);
      // … and the world law now keeps it, on whatever shelf it is filed — the shelf is inert.
      expect(law.allowsInstitution(entity), `${name}: world law keeps it`).toBe(true);
      expect(law.allowsInstitution({ ...entity, category: 'Religious' }),
        `${name}: and on a faith shelf too`).toBe(true);
    }
    // THE CONTROL THAT MAKES THE VERDICT ATTRIBUTABLE: move the shelf on a genuinely
    // magic-dependent row and it is STILL struck, by its licence. The lines above are the
    // licence deciding, not a predicate that now answers yes to whatever it is handed.
    const tower = ROWS.find(r => r.name === "Wizard's tower");
    expect(law.allowsInstitution({
      category: 'Religious', name: tower.name, ...tower.def,
    })).toBe(false);
  });

  // ───────────────────────────────────────────────────────────────────────────
  // DEITY-LIVE-CHECK (ODQ §708.6 / §765.2) — the hole the residue charter named was
  // "a new UNLICENSED divine row leaks today", and these two arms close it at the
  // LICENCE axis rather than by making faith a species of magic.
  // ───────────────────────────────────────────────────────────────────────────

  /**
   * Catalog tags that name a SUPERNATURAL PRACTICE — a thing the row claims actually
   * happens — as opposed to the faith-CULTURE tags beside them (`religious`,
   * `monastery`, `healing`). A row carrying one is making a claim the world law has to
   * be able to answer, and the field invented to answer it is `magicLicense`.
   * ⛔ This is NOT `ARCANE_INST_TAGS` and must never be merged into it: that list means
   * "cannot exist without magic", and a divine institution can. See
   * `arcaneInstitutionVocabulary.js`'s DEITY-LIVE-CHECK block.
   */
  const SUPERNATURAL_PRACTICE_TAGS = ['divine'];

  it('A11 — a row claiming a supernatural PRACTICE declares a licence, whatever its shelf', () => {
    // A1 above holds the SHELF axis: every Magic/Exotic row declares. This arm holds the
    // TAG axis, which A1 cannot see — a `Religious`-shelf row tagged `divine` and left
    // unlicensed reaches the world law with nothing to read, and that is exactly the
    // "new unlicensed divine row" the residue charter named.
    const tagged = ROWS.filter(r => SUPERNATURAL_PRACTICE_TAGS
      .some(tag => (Array.isArray(r.def.tags) ? r.def.tags : []).includes(tag)));
    // NON-VACUITY FIRST: the catalog really does carry such a row today, so an empty
    // undeclared list below means "all declared" rather than "the filter found nothing".
    expect(tagged.map(r => `${r.tier}|${r.category}|${r.name}`))
      .toEqual(['village|Magic|Healer (divine, 1st level)']);
    const undeclared = tagged
      .filter(r => normaliseMagicLicence(r.def.magicLicense) === null)
      .map(r => `${r.tier}|${r.category}|${r.name}`);
    expect(undeclared,
      'a catalog row claims a supernatural practice in its tags and declares no magicLicense, '
      + 'so the world law has nothing to read for it. Declare one of the four tokens — do NOT '
      + 'add the tag to ARCANE_INST_TAGS, which would delete every divine institution from '
      + 'every magic-free world.').toEqual([]);
    // THE POSITIVE CONTROL, driven rather than described: a synthetic unlicensed divine row
    // IS caught by the same predicate, so the empty list above is the guard holding.
    const planted = [...tagged, {
      tier: 'town', category: 'Religious', name: 'Oracle of the Deep',
      def: { tags: ['divine', 'religious'], desc: 'Reads the future.' },
    }];
    expect(planted
      .filter(r => normaliseMagicLicence(r.def.magicLicense) === null)
      .map(r => r.name)).toEqual(['Oracle of the Deep']);
  });

  it('A12 — THE DOCTRINE PIN: `divine` is not a magic-dependence tag, and this is where that is said', () => {
    // ⛔ THE RULING, PINNED SO A LATER LANE CANNOT QUIETLY REVERSE IT. ARCANE_INST_TAGS
    // means "cannot exist without magic"; `carriesExplicitMagicMetadata` reads it for
    // CUSTOM entities, roles and services, so a `divine` member would delete a player's own
    // divine-tagged temple from their own magic-free world. Faith is CULTURE, never
    // theology — the same ruling TE-CH-6 applied to ARCANE_INST_KW's six faith words.
    expectAbsentWithAnchor([...ARCANE_INST_TAGS], 'divine', 'arcane',
      'the deity doctrine: a divine institution is culture, not a magic dependence');
    // AND THE MEASUREMENT THAT MAKES THE REFUSAL FREE RATHER THAN MERELY PRINCIPLED: the
    // one divine row is licensed, so the licence branch answers first and the tag is never
    // consulted for it. Adding the tag would have moved zero catalog rows.
    const healer = ROWS.find(r => r.name === 'Healer (divine, 1st level)');
    expect(normaliseMagicLicence(healer.def.magicLicense)).toBe('low');
    expect(isArcaneInstitution(
      { category: healer.category, name: healer.name, ...healer.def }, healer.category,
    )).toBe(true);
    // …and a divine TEMPLE with no licence is NOT arcane, which is the whole point.
    expect(isArcaneInstitution(
      { category: 'Religious', name: 'Temple of the Morning Bell', tags: ['divine', 'religious'] },
      'Religious',
    )).toBe(false);
  });

  it('A13 — the assertion vocabulary catches the divine CLAIM and spares the divine CUSTOM', () => {
    // §708.6's leak, quoted from the shipped data rather than from the ruling: these
    // sentences assert that a supernatural effect FUNCTIONS, and a magic-free world must
    // not make them. Each was measured escaping the arcane-only pattern before this car.
    for (const claim of [
      'More advanced divine healing from senior clerics.',
      'Basic divine healing. Closes cuts, reduces fever, eases pain.',
      'Treat common illnesses through divine intervention.',
      'Remove contamination from food and water through divine blessing.',
      'Resurrection services Raise dead. Expensive, not guaranteed',
      'Wounds closed and sickness lifted by magic. Slower than divine.',
      'Induce prophetic dream states. Visions are real but not always interpretable.',
    ]) expect(textAssertsFunctionalMagic(claim), claim).toBe(true);
    // AND THE OTHER POLARITY, which is the doctrine and is the reason the tokens are
    // phrases: every one of these is faith as CULTURE and survives untouched. Without this
    // half the arm above would be satisfied by a blunt `divine` token that empties every
    // mundane world of its churches.
    for (const custom of [
      'Legal protection on holy ground',
      'Blessings for crops, livestock, safe journeys.',
      'A brief blessing for travellers on the road. Costs nothing; donations welcomed.',
      'Daily prayers, blessings, and religious counsel.',
      'Accommodate and process pilgrims. Relics, blessings, and indulgences.',
      'Church legal proceedings for matters within clerical jurisdiction.',
      'Access to venerated relics and shrines for pilgrims.',
      'Crucifixes, reliquaries, saints’ images.',
      // The village Graveyard desc, re-quoted from the shipped data when the burial
      // ladder's last legacy rung was rewritten (E-RES-5). The control is kept POINTED
      // AT WHAT SHIPS: the terse predecessor was withdrawn from the catalog in the same
      // act, so leaving it here would have guarded a string no world can any longer draw.
      "Consecrated ground beside the church, on the parish's own plot, with a resident priest to close it. The rite keeps to the day of the death rather than waiting on a clergyman who comes through, and the parish has begun keeping the names in the same book as the baptisms. The ground nearest the church wall is spoken for generations ahead, and everyone here can say who holds it.",
      'Dramatic but meaningless predictions. Occasionally accidentally accurate.',
      'A claimed miracle or relic drew pilgrims in numbers the settlement was never built to hold',
      'The faith lends the ruler a measure of divine mandate.',
    ]) expect(textAssertsFunctionalMagic(custom), custom).toBe(false);
    // THE CHARLATAN ROWS, which are the sharpest control in the estate: they are AUTHORED
    // mundane and they survive `stripNegatedMagic` with the word `divination` intact, so a
    // bare `divination` token would have convicted two rows written to prove magic is not
    // needed. This is why `divination` and `miracle` are not members.
    expect(textAssertsFunctionalMagic(
      "'Divination' with no magic in it, worked by Deception. 1-5 in gold.")).toBe(false);
    expect(textAssertsFunctionalMagic(
      "Non-magical 'divination' using Deception. 1-5 in gold.")).toBe(false);
  });
});
