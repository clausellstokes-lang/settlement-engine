/**
 * domain/facts/factVocabulary.js — THE CLOSED ATOM VOCABULARY (CENSUS-1b wave 1, item 1;
 * `docs/DESIGN_POOL_CENSUS.md` §1, §3.1, §3.2).
 *
 * A pool line or a table row DECLARES the atomic facts it presumes — never a combination: "a
 * walled market town" is three atoms, `walls`, `market` and `tier: ≥ town`. Every atom word is
 * written ONCE, here, beside its dimension's polarity, and every atom is answered by ONE reader
 * over `factsOf(record)` (`./factsOf.js`, CENSUS-1's fourteen homes). The draw function
 * (`./drawDeclared.js`) and the birth self-check (`cert:false-presumption`) both ask
 * `atomHolds` / `declarationAdmits` below, so a line is refused and re-asserted by the same rule.
 *
 * THE THREE SHAPES (one per dimension, §3.2; never written on a line):
 *   presence  a boolean fact. A line `needs` it (the record must hold it) or `excludes` it (the
 *             record must not: the twin's side). Silence is neutral. In the annex tag slot and
 *             a registry's `tags`, `X` reads as needs and `no X` as excludes (the kernel's
 *             `walls` / `no walls`). A KEYED presence atom names a value: `institution: mill`,
 *             `ruler: lord`, `terrain: hills`, `route: port`, `war: front`, `migration: exodus`.
 *   band      an ordered fact with ONE comparator per dimension: `tier: ≥ town`,
 *             `stores: < 3`, `population: small`. The operators are ≥ > ≤ < = (ASCII >= <= too);
 *             a bare value means `=`. Silence means every band.
 *   crisis    THE INVERSE DEFAULT. Values: the crisis record's kinds (`CRISIS_KIND_WORDS`,
 *             `factsOf(record).crisis`), F12's families as named GROUPS (`threat`, `hunger`,
 *             `succession`, `unrest`; expanded through the crisis-kind home's ONE kind → family
 *             map, `familyActiveIn`), `calm` (no active crisis) and `any` (every condition).
 *             Within the dimension the values are a disjunction (`crisis: under_siege, wartime`):
 *             at least one must be active (R-H, 2026-11-05) — under several active crises a
 *             line needs ONE of its values on, and its `excludes: crisis: F` refuses it if any
 *             active crisis is in F.
 *             Silence is neutral EXCEPT in a pool that opted in with `{crisis-scoped}` (the
 *             chair's ruling 4; the grow-only register), where silence reads as `calm`.
 * A line's atoms across dimensions are a CONJUNCTION.
 *
 * FAIL-CLOSED (§3.3). An atom whose dimension has no reader yet (`reader: null`) cannot be
 * declared: `assertDeclarable` throws, and the census walker reds. Its NAME is listed anyway, so
 * the lanes annotating lines against §1 meet one spelling (CENSUS-2/3/4 annotate in parallel).
 * Climate and season have no record field and so no atom at all (the chair's ruling 8): a line
 * that presumes one is listed in the undeclared register under "needs a field".
 * `walls` means the PERIMETER only (ruling 3): a building's own walls declare nothing.
 *
 * ⚠ IMPORT-FREE ON PURPOSE. The kernel (`display/stateProse/stateProseKernel.js`) is a display
 * leaf that imports nothing; its `STATE_MARK_DIMENSIONS` is a re-export of this module's mark
 * half, so this module imports nothing either. The crisis kinds and the tier ladder are spelled
 * here and held equal to `data/stressTypes.js :: STRESS_TYPE_MAP` and `data/constants.js ::
 * TIER_ORDER` by `tests/domain/facts/factVocabulary.test.js`. Readers are functions over the
 * `factsOf` object a caller hands in, so no fact module is imported here.
 *
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/facts/factVocabulary.test.js
 * @enforced-by tests/data/dossierStateProseProjection.contract.test.js
 */

// ── THE MARK HALF (the kernel's channel) ─────────────────────────────────────────────────────

/**
 * The second STATE dimensions and FACT dimensions the kernel's `marks` channel carries: the
 * three demoted state keys (`severity`, `deficit`, `anchor`), F10's `walls` and F12's five crisis
 * families. Moved here VERBATIM from `stateProseKernel.js` (CENSUS-1b wave 1); the kernel
 * re-exports it, so the contract test that refuses an unknown mark word refuses an unknown atom.
 * @type {Readonly<Record<string, ReadonlyArray<string>>>}
 */
export const STATE_MARK_DIMENSIONS = Object.freeze({
  severity: Object.freeze(['minor', 'major', 'catastrophic']),
  deficit: Object.freeze(['deficit', 'no deficit']),
  anchor: Object.freeze(['anchored', 'not anchored']),
  walls: Object.freeze(['walls', 'no walls']),
  threat: Object.freeze(['threat', 'no threat']),
  hunger: Object.freeze(['hunger', 'no hunger']),
  succession: Object.freeze(['succession open', 'succession settled']),
  unrest: Object.freeze(['unrest', 'no unrest']),
  crisis: Object.freeze(['crisis', 'no crisis']),
});

/**
 * The kernel's FACT mark dimensions, each onto this vocabulary's dimensions (wave 1: `walls`;
 * wave 2, CENSUS-1i unit 8, R-O: F12's five crisis families). A variant marked with the
 * dimension's first word declares the atom on its `needs` side (a family: the crisis dimension's
 * GROUP value, `crisis: threat`; the bare `crisis` family: "a crisis is active"), one marked with
 * its second word on its `excludes` side (`no walls`, `no crisis: threat`, `no crisis`). The
 * kernel's eligibility still reads the caller's answered dimension (law 5: `wallsAnswered`,
 * `crisisAnswered`) — this mapping is what the ledger notes and the birth self-check re-asserts
 * against the final record, through the same reader every declared line uses (`familyActiveIn`
 * via `factsOf(record).crisis`). The three demoted state keys are a desk's own reading, not facts.
 * @type {Readonly<Record<string, string>>}
 */
export const MARK_DIMENSION_ATOM = Object.freeze({
  walls: 'walls',
  threat: 'crisis: threat',
  hunger: 'crisis: hunger',
  succession: 'crisis: succession',
  unrest: 'crisis: unrest',
  crisis: 'crisis',
});

/**
 * The declaration a kernel variant's marks carry, in this vocabulary (`walls` → needs walls,
 * `no walls` → excludes walls; `threat` → crisis: threat, `no threat` → excludes crisis: threat;
 * `crisis` → needs crisis, `no crisis` → excludes crisis). The demoted state keys declare nothing.
 * A family's positive mark is a crisis GROUP value; no shipped variant carries two (the vocabulary
 * test holds that), so the dimension's disjunction never widens a variant's two-dimension law 5.
 * @param {ReadonlyArray<unknown> | null | undefined} marks
 * @returns {Readonly<Declaration>}
 */
export function declarationOfMarks(marks) {
  /** @type {string[]} */ const needs = []; /** @type {string[]} */ const excludes = []; /** @type {string[]} */ const crisis = [];
  for (const [dimension, atom] of Object.entries(MARK_DIMENSION_ATOM)) {
    const [on, off] = STATE_MARK_DIMENSIONS[dimension];
    if ((marks || []).includes(on)) {
      if (atom.startsWith('crisis: ')) crisis.push(atom.slice('crisis: '.length));
      else needs.push(atom);
    }
    if ((marks || []).includes(off)) excludes.push(atom);
  }
  return needs.length || excludes.length || crisis.length
    ? Object.freeze({ needs: Object.freeze(needs), excludes: Object.freeze(excludes), crisis: Object.freeze(crisis) })
    : EMPTY_DECLARATION;
}

// ── THE SPELLED LADDERS (held equal to their data homes by the vocabulary test) ─────────────

/** The crisis record's kinds — `STRESS_TYPE_MAP`'s keys, in its order. */
export const CRISIS_KIND_WORDS = Object.freeze([
  'under_siege', 'famine', 'occupied', 'politically_fractured', 'indebted', 'recently_betrayed',
  'infiltrated', 'plague_onset', 'succession_void', 'monster_pressure', 'insurgency',
  'religious_conversion', 'slave_revolt', 'wartime', 'mass_migration',
]);

/** F12's families as declarable GROUPS (ruling 2), each expanded by the crisis-kind home. */
export const CRISIS_GROUP_WORDS = Object.freeze(['threat', 'hunger', 'succession', 'unrest']);

/**
 * family → its kinds: `crisisKind.js :: CRISIS_FAMILIES`' types, spelled here (held equal by the
 * vocabulary test). `hunger` is also on under ANY crisis while the food record reads a deficit
 * (`familyActiveIn`), which `crisisAdmits` honours through `facts.crisis.families`.
 */
export const CRISIS_FAMILY_KINDS = Object.freeze({
  threat: Object.freeze(['under_siege', 'occupied', 'monster_pressure']),
  hunger: Object.freeze(['famine', 'under_siege']),
  succession: Object.freeze(['succession_void', 'politically_fractured']),
  unrest: Object.freeze(['insurgency', 'slave_revolt', 'wartime']),
});

/** The short spellings the vocabulary rulings' table writes (`crisis: siege, famine`) → the record's kinds. */
/** @type {Readonly<Record<string, string>>} */
export const CRISIS_KIND_ALIASES = Object.freeze({
  siege: 'under_siege', occupation: 'occupied', plague: 'plague_onset', war: 'wartime', migration: 'mass_migration', debt: 'indebted',
});

/** The tier ladder, `TIER_ORDER`. */
export const TIER_WORDS = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);

/** The population bands (`facts/populationBand.js :: POPULATION_BANDS`). */
export const POPULATION_WORDS = Object.freeze(['small', 'middling', 'large']);

/** The magic level bands (`magicLedger.js`). */
export const MAGIC_LEVEL_WORDS = Object.freeze(['none', 'low', 'medium', 'high']);

/** BAR5-MAGIC (LAW 1 rule 1a): the reliance readings, weakest first (`magicReliance.js :: MAGIC_RELIANCE_READINGS`). */
export const MAGIC_RELIANCE_WORDS = Object.freeze(['none', 'present', 'relied-upon', 'integral']);

/** How much magic is at hand, least first (`magicAtHand.js :: MAGIC_AT_HAND_WORDS`). */
export const MAGIC_AT_HAND_WORDS = Object.freeze(['none', 'little', 'some', 'plenty']);

/** The food record's bands (`data/bandLadders.js :: FOOD_SECURITY_BANDS` keys), scarce → plenty. */
export const FOOD_BAND_WORDS = Object.freeze(['famine', 'deficit', 'importDependent', 'pressured', 'secure', 'surplus']);

/** The ruler kinds (`facts/rulerKind.js :: RULER_KINDS`). */
export const RULER_WORDS = Object.freeze(['elder', 'lord', 'priest', 'mayor', 'occupier', 'council']);

/** The war states (`facts/warState.js :: WAR_STATES`). */
export const WAR_WORDS = Object.freeze(['front', 'aggressor', 'at war', 'peace']);

/** The migration directions (`crisis/migrationDirection.js`). */
export const MIGRATION_WORDS = Object.freeze(['influx', 'exodus']);

/** The institution kinds (`facts/institutions.js :: INSTITUTION_KINDS`). */
export const INSTITUTION_WORDS = Object.freeze([
  'hospital', 'healer', 'monastery', 'mill', 'smith', 'bathhouse', 'docks', 'quarry', 'mine',
  'tavern', 'school', 'temple', 'granary', 'bank',
  // DAILY-1/DAILY-2 (rulings 8 and 12 of 2026-11-20; vetoable by the owner): the 13 appended rows of `INSTITUTION_KIND_PATTERNS`
  'waterSource', 'dwellings', 'farmland', 'commonGrazing', 'bridge', 'square', 'bakery', 'warehouse', 'theatre',
  'fishingLanding', 'rootCellar', 'shepherd', 'craftGuild',
  // WORDS-2 E6 (the tenth chair's leave, RULING G9 (3); vetoable by the owner): the steward's own house, for L12
  'lordsSteward',
  // R2 PERSONS, class 6: the brewer a maltster's line names
  'brewery',
]);

/** The terrain classes (`steps/resolveConfig.js`). */
export const TERRAIN_WORDS = Object.freeze(['plains', 'hills', 'forest', 'riverside', 'coastal', 'mountain', 'desert']);

/** The culture keys (`cultureProfiles.js :: CULTURE_PROFILE_KEYS`; CENSUS-3b, ruling R-E). */
export const CULTURE_WORDS = Object.freeze([
  'germanic', 'latin', 'celtic', 'arabic', 'norse', 'slavic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe', 'greek',
  'west_african', 'east_african', // CULTURES WIRE 1
]);

/** The criminal structure, none → organized (`defenseDisplay.js :: deriveCriminalStructure`'s keys). */
export const CRIME_WORDS = Object.freeze(['none', 'diffuse', 'semi-organized', 'organized']);

/** BAR5-SAFETY (BRIEF-BAR5 amendment 5b; vetoable by the owner): the law's band as the Foundations row prints it, worst first
 * (`causalState.js :: CAUSAL_BANDS`, reversed; read by `lawBand.js :: lawBandOf`). */
export const LAW_ORDER_RUNGS = Object.freeze(['collapsed', 'critical', 'strained', 'adequate', 'surplus']);

/** CLOSE-7 THE MIRROR (R24d; vetoable by the owner): the food capacity's band, worst first (`capacityModel.js :: CAPACITY_BANDS`'
 * five bands, reversed; read by `foodProduction.js :: foodProductionOf`). */
export const FOOD_PRODUCTION_RUNGS = Object.freeze(['collapsed', 'critical', 'strained', 'adequate', 'surplus']);

/** BAR6-CRIME (BRIEF-BAR6 (d) and B6; vetoable by the owner): the force that keeps order (`orderForce.js :: orderForceOf`). */
export const ORDER_FORCE_WORDS = Object.freeze(['kept', 'paid', 'volunteers']);
/**
 * `house: <key>` → its `causeHouses.js` group (PAGE-12, CAUSES-PARITY-2 H; the chair's leave of 23:39 UTC 2026-11-21): the
 * one table the `house` dimension's reader reads.
 * @type {Readonly<Record<string, string>>}
 */
const HOUSE_KEY_GROUPS = Object.freeze({
  thieves_guild: 'thievesGuild',
  smuggling: 'smuggling',
  caravans: 'caravans',
  black_market: 'blackMarket',
  assassins: 'assassins',
  underground: 'underground',
  whisper_market: 'whisperMarket',
  outlaws: 'outlaws',
});

/** The prosperity ladder (`prosperityRank.js :: PROSPERITY_LABELS`, below it the generator's own bottom rung `Subsistence`), lower-cased. */
export const PROSPERITY_WORDS = Object.freeze(['subsistence', 'struggling', 'poor', 'moderate', 'comfortable', 'prosperous', 'wealthy']);

/** The food record's sources (`foodGenerator.js`), the four the vocabulary names as atoms. */
const FOOD_SOURCE_ATOMS = Object.freeze(['fish', 'grain', 'game', 'livestock']);

/**
 * The goods a price is known of (the owner's order on prices of 2026-12-24): the wares of the account of goods, by key, in the
 * account's order. `dear: bread`, `very dear: bar_iron`, `cheap: ale` name one of them.
 */
export const PRICE_WARE_WORDS = Object.freeze([
  'grain', 'livestock', 'wool', 'flax', 'hops', 'animal_feed', 'raw_hides', 'tallow', 'beeswax', 'honey', 'furs', 'feathers',
  'fish', 'herbs', 'dates', 'camels', 'pack_animals', 'timber', 'firewood', 'peat', 'coal', 'charcoal', 'clay', 'stone',
  'glass_sand', 'iron_ore', 'precious_ore', 'gems', 'salt', 'yew_wood', 'reeds', 'sacred_wood', 'ritual_components',
  'recovered_artefacts', 'rare_texts', 'healing_waters', 'mineral_salts', 'alum', 'sulfur', 'hunting_trophies', 'dyes',
  'paper', 'incense', 'precious_metals', 'bar_iron', 'leather', 'linen', 'cloth', 'sawn_timber', 'cut_stone',
  'finished_cloth', 'rope', 'malt', 'flour', 'bread', 'ale', 'meat', 'cheese', 'salted_fish', 'wine', 'vinegar', 'tools',
  'clothing', 'boots', 'furniture', 'pottery', 'bricks', 'barrels', 'candles', 'soap', 'herbal_remedies', 'glassware',
  'books', 'broadsheets', 'jewellery', 'decorative_items', 'arms', 'fine_arms', 'hunting_equipment', 'bows', 'reagents',
  'potions', 'alchemical_products', 'trained_horses', 'hunting_dogs', 'trained_falcons', 'river_craft', 'ships', 'maps',
  'extraplanar_goods',
]);

/** The trade-route kinds (`tradeRouteSemantics.js`). */
export const ROUTE_WORDS = Object.freeze(['road', 'river', 'port', 'crossroads', 'isolated', 'mountain_pass']);

// ── THE DIMENSIONS ───────────────────────────────────────────────────────────────────────────

/**
 * @typedef {object} FactsLike the object `factsOf(record)` returns (or a test double)
 * @property {Readonly<import('./crisisKind.js').CrisisFacts>} [crisis] @property {number|null} [storesMonths]
 * @property {Readonly<import('./defence.js').DefenceFacts>} [defence]
 * @property {ReturnType<typeof import('./water.js').waterOfKind>} [water] @property {boolean} [market]
 * @property {ReturnType<typeof import('./famine.js').famineOf>} [famine]
 * @property {ReturnType<typeof import('./magic.js').magicOf>} [magic]
 * @property {string|null} [rulerKind] @property {ReturnType<typeof import('./migration.js').migrationOf>} [migration]
 * @property {string} [warState]
 * @property {boolean} [goodsByWater] `water.js :: goodsByWaterOf`
 * @property {boolean} [severalSmithies] `institutions.js :: severalStand` @property {boolean} [severalMills] the same @property {boolean} [severalTaverns] `institutions.js :: severalTavernsStand` @property {boolean} [olderThanMemory] `olderThanMemory.js` @property {boolean} [stewardRules] the seat's way
 * @property {(kind: string) => boolean|undefined} [hasInstitution] @property {string|null} [populationBand]
 * @property {string} [terrain] @property {string} [route] @property {string} [tier]
 * @property {(npc: unknown) => boolean|undefined} [hasOtherNpc]
 * @property {(pair: unknown) => boolean|undefined} [sharesPower]
 * @property {(pair: unknown) => boolean|undefined} [sharesPlace] BAR4-PEOPLE (TI1): `pairPlace.js :: pairSharesPlaceOf`
 * @property {(pair: unknown) => boolean|undefined} [loneTie] BAR4-PEOPLE (TI1): `pairPlace.js :: pairIsLoneOf`
 * @property {(pair: unknown) => boolean|undefined} [seatHeld] BAR6-PEOPLE (10d-seat): `seatHeld.js :: pairSeatHeld`
 * @property {boolean} [paidWatch] BAR6-PEOPLE (10e-house): `guardPay.js :: paidWatchOf`
 * @property {boolean} [rulingBody]
 * @property {boolean} [soldiers] @property {boolean} [commander]
 * @property {Readonly<import('../dossier/faithReading.js').FaithReading>} [faith] @property {boolean} [guardPresence]
 * @property {boolean} [guild] @property {boolean} [sacredHouse] @property {boolean} [rivalPower] @property {(key: string) => boolean|undefined} [crisisBody] @property {boolean} [seatOutranked] @property {boolean} [forceWalksByDay] @property {boolean} [sovereign] @property {boolean} [seatMembers] @property {boolean} [ironAtHand] @property {boolean} [timberAtHand]
 * @property {boolean} [timberReachesSawmill] @property {boolean} [enchanting] @property {(key: string) => boolean|undefined} [tradeAtWork] @property {(key: string) => boolean|undefined} [tradeAtAStand] @property {(key: string) => boolean|undefined} [goodExported] @property {boolean} [legitimacyCrisis] @property {boolean} [legalHouse] @property {boolean} [appointedPost]
 * @property {boolean} [dangerComing] @property {boolean} [uprising] @property {boolean} [legacyRuin] @property {boolean} [courtSits] @property {boolean} [courtOrGaol] @property {boolean} [sickCare] @property {boolean} [placeDebt] @property {boolean} [nothingLaidBy] @property {boolean} [deepReserves] @property {(capacities: unknown) => string|undefined} [foodProduction] @property {boolean} [magicSupply] @property {string} [magicRelianceShown] @property {boolean} [criminalIncome]
 * @property {ReadonlyArray<string>} [foodSources] @property {string|null} [failedSource] @property {boolean} [leadingSourceSpent] @property {boolean} [ownPlots] @property {ReadonlyArray<unknown>} [imports]
 * @property {ReadonlyArray<unknown>} [exports] @property {string|null} [culture] @property {string} [crime]
 * @property {string} [lawBand] BAR5-SAFETY: `lawBand.js :: lawBandOf`
 * @property {boolean} [growsMoreThanEats] BAR6-DEFDESK: `growsMoreThanEats.js`
 * @property {boolean} [foodBroughtIn] `foodBroughtIn.js :: foodBroughtInOf`
 * @property {boolean} [growsNearlyAll] `growsMoreThanEats.js :: growsNearlyAllOf`
 * @property {boolean} [loweredByCrisis] `display/prosperityInCrisis.js :: loweredByCrisisOf`
 * @property {boolean} [workHeldUp] @property {boolean} [handsIdle] `workHeldUp.js` @property {boolean} [theftForWant] `theftForWant.js` @property {boolean} [minorSourceFailed] `foodByYield.js`
 * @property {boolean} [monsterFrontier] BAR6-DEFDESK: `monsterFrontier.js`
 * @property {boolean} [crimeWave] BAR6-CRIME: `lawBand.js :: crimeWaveStands`
 * @property {boolean} [rivalRings] BAR7-DESKS: `rivalRings.js :: rivalRingsStand`
 * @property {boolean} [criticalImportBroughtIn] BAR8-DESKS-ECO: `criticalImportBroughtIn.js :: criticalImportBroughtInOf`
 * @property {Readonly<Record<string, boolean>>} [needNotBroughtIn] FAULTS-NEED: `needNotBroughtIn.js :: needNotBroughtInOf`
 * @property {boolean} [fishBoughtIn] FAULTS-ROWS (FR12 (3)): `fishBoughtIn.js :: fishBoughtIn`
 * @property {{ kept?: boolean, paid?: boolean, volunteers?: boolean }} [orderForce] BAR6-CRIME: `orderForce.js :: orderForceOf`
 * @property {string} [prosperity]
 * @property {Readonly<Record<string, boolean>>} [office] DAILY-3 B3 L8: `officeForms.js :: officesOf`, office key -> holds
 * @property {'hunted'|'preached'|null} [heresy] FAITH-CURE AR-10: `heresyStance.js :: heresyStanceOf`
 * @property {ReturnType<typeof import('./prices.js').pricesOf>} [prices] what costs more or less than usual (`prices.js`)
 * @property {boolean} [caster] `magicAtHand.js :: casterHere` @property {string} [magicAtHand] `magicAtHand.js :: magicAtHandOf`
 * @property {boolean} [magicPractitioner] FAITH-CURE AR-15b: `magicReliance.js :: magicPractitioners`
 */
/**
 * @typedef {object} Dimension
 * @property {'presence'|'band'|'crisis'} shape
 * @property {ReadonlyArray<string>} [keys] a keyed presence dimension's legal keys (`institution: <key>`)
 * @property {ReadonlyArray<string>} [order] a band's ladder, low → high; absent for a numeric band
 * @property {boolean} [numeric] a band whose values are numbers (`stores`, months)
 * @property {string} home the fact home that answers it (`factsOf(record).<home>`), or '' when none
 * @property {((facts: FactsLike, key: string|null, ctx: Record<string, unknown>) => unknown) | null} reader
 *   the ONE reader; `null` = no home yet, so the atom cannot be declared
 * @property {boolean} [oldLineStands] where the record doesn't answer the atom, a line that needs it stands as it did before the atom was
 *   written on it (and its twin, which excludes it, stays out); every other dimension refuses an unanswered atom
 * @property {string} [needsContext] the ctx field the reader needs (a per-line fact: `npc`; a pair's: `pair`)
 */

/** @param {unknown} v @returns {boolean|undefined} a boolean, or undefined when the fact is unanswered */
const bool = (v) => (typeof v === 'boolean' ? v : undefined);

/**
 * One dimension, frozen; the JSDoc parameter types each reader (`FactsLike`, key, ctx).
 * @param {Dimension} d @returns {Readonly<Dimension>}
 */
const dim = (d) => Object.freeze(d);
/** BAR4-PEOPLE (TI1): a pair's fact the tie draw hands its lines (`people/ties.js :: withPairTies`); unanswered elsewhere. @param {unknown} read @param {Record<string, unknown> | null | undefined} ctx */
const pairFact = (read, ctx) => (typeof read === 'function' && ctx && 'pair' in ctx ? read(ctx.pair) : undefined);

/** @param {FactsLike} f @param {'dear'|'veryDear'|'cheap'} side @param {string|null} key @returns {boolean|undefined} */
const priced = (f, side, key) => (f.prices && key ? f.prices[side].includes(key) : undefined);

/**
 * THE VOCABULARY. Atom names are EXACTLY the design's §1 table and §3.2 lists.
 * @type {Readonly<Record<string, Readonly<Dimension>>>}
 */
export const FACT_DIMENSIONS = Object.freeze({
  // ── presence: defence (fact 3; `facts/defence.js`) ──
  walls: dim({ shape: 'presence', home: 'defence', reader: (f) => bool(f.defence?.walls) }),
  palisade: dim({ shape: 'presence', home: 'defence', reader: (f) => bool(f.defence?.palisade) }),
  gate: dim({ shape: 'presence', home: 'defence', reader: (f) => bool(f.defence?.gate) }),
  watch: dim({ shape: 'presence', home: 'defence', reader: (f) => bool(f.defence?.watch) }),
  // BAR6-PEOPLE (LAW 10 rule 10e-house; BRIEF-BAR6 fact (f), amendment B6; vetoable by the owner, on the veto list as new
  // vocabulary): beside the watch: someone is paid to keep order, false where the village's unpaid rota is the whole watch
  // (`guardPay.js :: paidWatchOf`). A line of pay drawn for a watch presumes it.
  'paid watch': dim({ shape: 'presence', home: 'paidWatch', reader: (f) => bool(f.paidWatch) }),
  militia: dim({ shape: 'presence', home: 'defence', reader: (f) => bool(f.defence?.militia) }),
  garrison: dim({ shape: 'presence', home: 'defence', reader: (f) => bool(f.defence?.garrison) }),
  hospital: dim({ shape: 'presence', home: 'defence', reader: (f) => bool(f.defence?.hospital) }),
  healer: dim({ shape: 'presence', home: 'defence', reader: (f) => bool(f.defence?.healer) }),
  // DAILY-2 B1b (the chair's ruling 12 (2) of 2026-11-20 18:56, "an atom is granted in advance" where its home is an existing
  // getter; vetoable by the owner, on the veto list as new vocabulary): `sick house` = a hospital or a healer stands (the
  // defence home's two atoms, one composite: a daily-life line naming the sick-house or a healer needs one or the other).
  'sick house': dim({ shape: 'presence', home: 'defence', reader: (f) => (f.defence ? bool(f.defence.hospital === true || f.defence.healer === true) : undefined) }),
  // R24-A1 (CLOSE-7; the chair's RULING-R24 and R24a of 2026-11-24, vetoable by the owner; on the veto list as new vocabulary, a
  // fact the record already holds): `sick care` = SICK CARE AT HAND, the one reading: a sick house by name, OR a resident service
  // (its house on the live roster, never an "Access to" row) whose catalogue row tends the sick (`facts/sickCare.js ::
  // sickCareOf`). A line that says no healer stands here excludes it.
  'sick care': dim({ shape: 'presence', home: 'sickCare', reader: (f) => bool(f.sickCare) }),
  // FAITH-CURE AR-15b (the fifteenth chair's grant of 2026-12-04, on ACCEPT A STOP-18): someone here works magic, by the
  // Defense tab's Arcane Support row's own census (`magicReliance.js :: magicPractitioners`: "No arcane practitioners on the
  // rolls" where it holds none). A line that speaks of people who work magic HERE needs it.
  'magic practitioner': dim({ shape: 'presence', home: 'magicPractitioner', reader: (f) => bool(f.magicPractitioner) }),
  // new vocabulary, vetoable by the owner. `caster`: somebody who is no healer works magic here (a wizard, a guild, a scribe of spells).
  // Magic that is possible in the world (`magic`) puts no spell on a weapon and compels no truth in a place where nobody casts one.
  // A house's line is drawn before its settlement is whole: there nobody can say yet, the line stands, and the last re-read answers it.
  caster: dim({ shape: 'presence', home: 'caster', oldLineStands: true, reader: (/** @type {FactsLike} */ f) => bool(f.caster) }),
  // COHERENCE-AGREE-4 (2026-11-12, the chair's ruling on STOP 3): a court sits, and somewhere holds the guilty —
  // two facts, each the defence home's own atom (`defence.js :: court`, `prison`), so a line naming one
  // and not the other declares both.
  court: dim({ shape: 'presence', home: 'defence', reader: (f) => bool(f.defence?.court) }),
  // BAR6-CULTURE (LAW 6 rule 6d-court; BRIEF-BAR6 B6; vetoable by the owner, on the veto list as new vocabulary), beside the
  // court: a court sits ON THE LIVE ROSTER, the one reading the Defense tab's Legal Infrastructure row prints (`defence.js ::
  // courtHoldersOf`: a courthouse, or a house that drew a court service). The `court` atom's name test takes every town hall
  // for a court and disagrees with that row by design; a line that says the town has a hall of justice presumes this (C161931).
  'court sits': dim({ shape: 'presence', home: 'courtSits', reader: (f) => bool(f.courtSits) }),
  // FAULTS-DESKS (13d; the chair's ruling FR6; vetoable by the owner, on the veto list as new vocabulary): ONE atom, not a
  // disjunctive form: a court sits on the live roster (`court sits`) or somewhere holds the guilty (`prison`), so the Defense
  // tab's Legal Infrastructure row prints anything but "None". A line that presumes a record of crimes kept presumes one or
  // the other ("The town's record of crimes at {settlement} …" beside "keeps no court and no gaol", C16222).
  'court or gaol': dim({ shape: 'presence', home: 'courtOrGaol', reader: (f) => bool(f.courtOrGaol) }),
  prison: dim({ shape: 'presence', home: 'defence', reader: (f) => bool(f.defence?.prison) }),
  // BAR5-THINGS (LAW 4 "the notary"; BRIEF-BAR5; amendment 5b; vetoable by the owner, on the veto list as new vocabulary):
  // beside the court: a house that writes, witnesses or tries the law stands, by catalogue identity (`legalHouse.js`). A
  // line naming a notary, a lawyer or an advocate presumes it; the register's word `notary` reads it.
  'legal house': dim({ shape: 'presence', home: 'legalHouse', reader: (f) => bool(f.legalHouse) }),
  // the rulings §2's delegated getters CENSUS-1c owns (R-E): `soldiers` = a garrison or a hired
  // company (the twin table's and `forceWordsOf`'s meaning); `commander` = a garrison stands, so
  // someone commands it (`hasCommander`); `mercenary` = a hired company.
  soldiers: dim({ shape: 'presence', home: 'soldiers', reader: (f) => bool(f.soldiers) }),
  commander: dim({ shape: 'presence', home: 'commander', reader: (f) => bool(f.commander) }),
  mercenary: dim({ shape: 'presence', home: 'defence', reader: (f) => bool(f.defence?.mercenary) }),
  // THE ONE COMPOSITE (the vocabulary rulings §3): watch ∨ garrison ∨ militia ∨ hired company,
  // defined once in `factsOf` (`guardPresence`); a line never composes atoms itself.
  guardPresence: dim({ shape: 'presence', home: 'guardPresence', reader: (f) => bool(f.guardPresence) }),
  // ── presence: market (fact 5), water (fact 4), magic (fact 7) ──
  market: dim({ shape: 'presence', home: 'market', reader: (f) => bool(f.market) }),
  navigable: dim({ shape: 'presence', home: 'water', reader: (f) => bool(f.water?.navigable) }),
  coast: dim({ shape: 'presence', home: 'water', reader: (f) => bool(f.water?.coast) }),
  river: dim({ shape: 'presence', home: 'water', reader: (f) => bool(f.water?.river) }),
  // the rulings §4: the water atoms are the readers' values; `lake` is dropped (no record field
  // carries a lake: the terrain classes have none); `port` is the trade-route reader's.
  port: dim({ shape: 'presence', home: 'route', reader: (f) => (typeof f.route === 'string' ? f.route === 'port' : undefined) }),
  magic: dim({ shape: 'presence', home: 'magic', reader: (f) => bool(f.magic?.functions) }),
  // BAR4-SCENES (kind A1; amendment 5b; vetoable by the owner): `enchanting`: some house offers enchanting or
  // identification among the record's services (`sceneSupply.js`). Beside `magic`: magic real is not magic for hire.
  enchanting: dim({ shape: 'presence', home: 'enchanting', reader: (f) => bool(f.enchanting) }),
  // BAR4-CORPUS-DEF (BRIEF-BAR4 amendment 5b; vetoable by the owner, on the veto list as new vocabulary): goods the town lives
  // on arrive by magic, an isolated route whose trade needs are met (`magicSupply.js`). "Nothing it lives by would stop without
  // it" presumes its absence (REVIEW-BAR-4 C36862).
  'magic supply': dim({ shape: 'presence', home: 'magicSupply', reader: (f) => bool(f.magicSupply) }),
  // ── presence: institutions (fact 11; `facts/institutions.js`) ──
  temple: dim({ shape: 'presence', home: 'hasInstitution', reader: (f) => (typeof f.hasInstitution === 'function' ? f.hasInstitution('temple') : undefined) }),
  docks: dim({ shape: 'presence', home: 'hasInstitution', reader: (f) => (typeof f.hasInstitution === 'function' ? f.hasInstitution('docks') : undefined) }),
  // R-AE (CENSUS-1f, 2026-11-05): ONE composite, defined once because more than one spatial line
  // needs it — a sacred house of any kind the roster names (`factsOf.js :: sacredHouse`: temple ∨
  // monastery); `temple` stays narrow. A line never composes atoms itself.
  sacredHouse: dim({ shape: 'presence', home: 'sacredHouse', reader: (f) => bool(f.sacredHouse) }),
  institution: dim({ shape: 'presence', home: 'hasInstitution', keys: INSTITUTION_WORDS,
    reader: (f, key) => (typeof f.hasInstitution === 'function' && key ? f.hasInstitution(key) : undefined) }),
  // ROUND 2, road (new vocabulary, vetoable by the owner): goods come and go by water: the trade route is a river or a port, or the
  // docks stand at water a boat can use (`water.js :: goodsByWaterOf`). Docks kept where the water is gone bring nothing
  'goods by water': dim({ shape: 'presence', home: 'goodsByWater', reader: (f) => bool(f.goodsByWater) }),
  // ROUND 2, road (new vocabulary, vetoable by the owner): how many smiths' houses, or mills, stand, read from the houses and never from the
  // size: "the forges" presumes several, "has one smithy" that there are not
  'several smithies': dim({ shape: 'presence', home: 'severalSmithies', reader: (f) => bool(f.severalSmithies) }),
  'several mills': dim({ shape: 'presence', home: 'severalMills', reader: (f) => bool(f.severalMills) }),
  // ROUND 2, place (new vocabulary, vetoable by the owner): the way the seat is held is a steward's, for an owner who is elsewhere
  'a steward rules': dim({ shape: 'presence', home: 'stewardRules', reader: (f) => bool(f.stewardRules) }),
  // ROUND 1, place (new vocabulary, vetoable by the owner): more than one tavern or alehouse stands. An inn answers `institution: tavern`, and no line may call it a tavern
  // ROUND 3, lands (new vocabulary, vetoable by the owner): nobody living saw the founding (`olderThanMemory.js`). While a place is being born its
  // years aren't written yet: there a line that needs it stands, and the last re-read answers it
  'older than memory': dim({ shape: 'presence', home: 'olderThanMemory', oldLineStands: true, reader: (/** @type {FactsLike} */ f) => bool(f.olderThanMemory) }),
  'several taverns': dim({ shape: 'presence', home: 'severalTaverns', reader: (f) => bool(f.severalTaverns) }),
  // ── presence: the rest of §1 / §3.2, homed or not ──
  // CENSUS-4b (the chair's answer 4): ONE composite — a live guild-type institution ∨ a guild power
  // (`facts/guild.js :: guildOf`); a criminal guild is `organised crime`'s, never this.
  guild: dim({ shape: 'presence', home: 'guild', reader: (f) => bool(f.guild) }),
  // TAIL-CRISIS-2, THE CHAIR'S RULING K6 of 2026-11-15 ("THE THIRD ATOM IS GRANTED"; vetoable by the owner): the record
  // holds a power OTHER THAN THE GOVERNING ONE whose own standing is Significant or above (`rivalPower.js`: the power's
  // own label, one leaf). A line naming "a strong power" that defies the government needs one. The family (shared
  // power, ruling body, rival power) is named: no fourth without the chair.
  'rival power': dim({ shape: 'presence', home: 'rivalPower', reader: (f) => bool(f.rivalPower) }),
  // BIRTH-1 D7, THE TENTH CHAIR'S RULING G18 of 2026-11-25 (vetoable by the owner): the settled roster holds a power of the
  // crisis's OWN (the body the crisis pushes, by the stress-power table or by name; `crisisBody.js`), not the governing one. A
  // crisis line that names such a body (the creditor's agent; a second congregation) needs one. Keyed by the crisis kind.
  'crisis body': dim({ shape: 'presence', home: 'crisisBody', keys: ['indebted', 'religious_conversion'],
    reader: (/** @type {FactsLike} */ f, /** @type {string|null} */ key) => (typeof f.crisisBody === 'function' && key ? f.crisisBody(key) : undefined) }),
  // FAITH-CURE AR-10 (the fifteenth chair's grant of 2026-12-04, on ACCEPT B STOP 3): the town's PRESENT faith read is a heresy
  // hunt, by the one reader DS-FTH-4's own pool key bands with (`heresyStance.js :: heresyStanceOf`; no second threshold). The
  // hunted band only. A line calling the heresy danger past excludes it (`narrativeText.js :: POLITICAL_FLAVOR.religious_heavy`).
  heresy: dim({ shape: 'presence', home: 'heresy', keys: ['hunted'],
    reader: (/** @type {FactsLike} */ f, /** @type {string|null} */ key) => (f.heresy === undefined ? undefined : f.heresy === key) }),
  // BAR5-POWERS, THE CHAIR'S RULING SO1 of 2026-11-16 (the family's fourth; vetoable by the owner): some power not the governing
  // one stands ABOVE the seat by its own standing (`seatOutranked.js`, the label the Power tab prints; the settled record only,
  // K10). A line saying the seat holds because no rival outweighs it presumes none (DS-POW-4 › Holding v3, its one line).
  'seat outranked': dim({ shape: 'presence', home: 'seatOutranked', reader: (f) => bool(f.seatOutranked) }),
  // BAR6-POWERS (the brief BAR6's fact (f), on the veto list as new vocabulary): the governing power is a body of MORE THAN ONE,
  // as the page counts its members (`seatMembers.js`: two or more on the roster; with none cast, the government's label). A line
  // saying "its members cannot agree" presumes it (DS-POW-5 › council, its counterforce line; the wide read's C91256).
  'seat members': dim({ shape: 'presence', home: 'seatMembers', reader: (f) => bool(f.seatMembers) }),
  // ── BAR2-PLACES, THE CHAIR'S GRANT VW2 of 2026-11-15 (vetoable by the owner; on the veto list as new vocabulary): two atoms ──
  // `patrol`: a force that keeps patrol stands: a watch or a garrison (the defence home's own atoms). A militia is not one:
  // the record's own guard reading says the citizen militia "musters when needed but cannot maintain consistent patrol"
  // (REVIEW-BAR-2 C34241, bar0-village-famine-rand-5: a militia alone, "A guard patrol passes").
  // Homed on the defence record (no getter of its own: the defence object is the layer map's bundled leaf, and its atoms are
  // read there); the defence walker knows it by the words of its two parts (`defenceFactReaders.shared.mjs`).
  patrol: dim({ shape: 'presence', home: 'defence', reader: (f) => (f.defence ? bool(f.defence.watch === true || f.defence.garrison === true) : undefined) }),
  // BAR8-K-WATCH (13e; BRIEF-BAR8 K-WATCH item 2, the chair's ruling BR14 (c); vetoable by the owner, on the veto list as new
  // vocabulary), beneath the force: the town's force walks BY DAY, as its own text says (`forceHours.js`: some live order-keeping
  // house not kept to "the night" or "after dark" by its description). A line that has the watch seen "on the rounds most hours
  // of the day" presumes it (`safetyProfile.js :: STANDARD_PATROL`, #18; the seventh read's C42053).
  'force walks by day': dim({ shape: 'presence', home: 'forceWalksByDay', reader: (f) => bool(f.forceWalksByDay) }),
  // `iron at hand`: the town's smiths have iron to work: worked here, or brought in where no siege stops it (`ironAtHand.js`).
  'iron at hand': dim({ shape: 'presence', home: 'ironAtHand', reader: (f) => bool(f.ironAtHand) }),
  // BAR4-HOUSES (H1 (ii)) and BAR4-SCENES (kind A1), BRIEF-BAR4 amendment 5b; vetoable by the owner, on the veto list as new
  // vocabulary. ONE ATOM, ONE HOME (BAR4-SCENES-2, the chair's ruling of 2026-11-16 12:16 UTC): both seats named an atom
  // `timber at hand`; it survives once, read through BAR4-RECORD's `houseInputAtHand.js` (`timberAtHand.js`).
  // `timber at hand`: the town works timber of its own (the input's kind `local`: a live timber ground, not spent). A house
  // that supplies the region's building from "timber to hand" presumes it (REVIEW-BAR-4 C40862: the woodland cleared,
  // timber imported). Beside its kin `iron at hand`.
  'timber at hand': dim({ shape: 'presence', home: 'timberAtHand', reader: (f) => bool(f.timberAtHand) }),
  // `timber reaches the saws`: timber reaches the town's sawyers by either kind (`local`, or `imported` by its own name),
  // the page's own gap line "No timber reaches the saws." denied. A scene that shows the whole place sawing presumes it
  // (REVIEW-BAR-4 C45961).
  'timber reaches the saws': dim({ shape: 'presence', home: 'timberReachesSawmill', reader: (f) => bool(f.timberReachesSawmill) }),
  // BAR4-SCENES-2 (kind A1's `house at work`; the chair's ruling HW1 of 2026-11-16; amendment 5b; vetoable by the owner, on the
  // veto list as new vocabulary): `trade at work: <trade>`: some house of the arrival sense's trade stands and is not short
  // (`tradeAtWork.js`, on the one fact `houseInputAtHand.js :: housesShortOf` the page's mark reads). Beside its kin `iron at
  // hand`: a scene that shows a trade at work presumes it (r2r-hamlet-10: "Half of Bellanovum seems to be gutting, salting or
  // selling fish." beside a fish house "Short of fish.").
  // BAR5-THINGS (LAW 4 "the kilns"; BRIEF-BAR5; amendment 5b; vetoable by the owner, on the veto list as new vocabulary): the
  // kiln trade split by what its kilns fire, beside `kilns`: `clay kilns` (a potter, a brickmaker) and `charcoal kilns` (a
  // charcoal burner), each unanswered where no house of its kind stands (`tradeAtWork.js :: KILN_KINDS`)
  // BAR6-SCENES (LAW 6 rule 6b; BRIEF-BAR6 B6; vetoable by the owner, on the veto list as new vocabulary): the GOODS a scene
  // shows, beside the trades: `dairy`, `cloth`, `ironwork`, `herbs`, `spice`, `cut stone`, `woodwork`, each read from the page's
  // own lists (`tradeAtWork.js :: GOOD_TRADES`): "Someone is churning butter" beside "Common grazing land" and no dairy
  // BAR8-SCENES (BRIEF-BAR8 seat SCENES item 1; the chair's ruling BR17; vetoable by the owner, on the veto list as new
  // vocabulary): two keys more, `ironwork in full` (the trade at work and no house of it marked: the boom scenes) and `fish
  // taken here` (a taker of fish at work on a live ground: the racks and the gutting) (`tradeAtWork.js :: IN_FULL`, `FISH_TAKEN_HERE`)
  // BAR8-DESKS-2 (K's 15e; the chair's ruling BR34; vetoable by the owner, on the veto list as new vocabulary): `building`, a
  // house whose own service is building stands and is not short (`tradeAtWork.js :: BUILDING_HOUSE_IDS`, by catalogue id);
  // false where none stands. "Nothing new goes up" presumes its absence.
  // `livestock`: a house that keeps, drives or slaughters animals has them, or their goods are sold: full pens presume it
  'trade at work': dim({ shape: 'presence', home: 'tradeAtWork', keys: ['fish', 'kilns', 'clay kilns', 'charcoal kilns', 'stone', 'arcane', 'dairy', 'cloth', 'ironwork', 'herbs', 'spice', 'cut stone', 'woodwork', 'leather', 'dyed cloth', 'ironwork in full', 'fish taken here', 'building', 'livestock', 'milling', 'baking'],
    reader: (/** @type {FactsLike} */ f, /** @type {string|null} */ key) => (typeof f.tradeAtWork === 'function' && key ? f.tradeAtWork(key) : undefined) }),
  // ROUND 2, trade 15 (vetoable by the owner, new vocabulary): `trade at a stand: <trade>`: every house of the trade here is stopped, by the account of goods or by a
  // siege (`tradeAtWork.js :: tradeAtAStandOf`). A line that tells of work under way presumes its absence; a trade that is only short goes on.
  'trade at a stand': dim({ shape: 'presence', home: 'tradeAtAStand', keys: ['ironwork', 'cloth', 'woodwork', 'herbs'],
    reader: (/** @type {FactsLike} */ f, /** @type {string|null} */ key) => (typeof f.tradeAtAStand === 'function' && key ? f.tradeAtAStand(key) : undefined) }),
  // FAULTS-ROWS (the sixth chair's rulings FR4 and FR12 (3), 2026-11-18; vetoable by the owner, on the veto list as new
  // vocabulary), beneath `trade at work`'s fish key: `fish bought in` = the town's fish ground is used up AND the imports hold
  // its shortage word ("Salted fish (local … exhausted)"): the condition of BAR8-FISH-ROWS's swap, read by the swap itself
  // (`fishBoughtIn.js`, the one reader). "Where the day's catch is sold" presumes its absence; an idle town (nothing brought
  // in) and a live fishery answer false.
  'fish bought in': dim({ shape: 'presence', home: 'fishBoughtIn', reader: (/** @type {FactsLike} */ f) => bool(f.fishBoughtIn) }),
  // BAR4-CORPUS-DEF (BRIEF-BAR4 amendment 5b; vetoable by the owner, on the veto list as new vocabulary), beside the crisis
  // states the record holds as presences (famine, starving): a danger from outside is on its way, a live external-threat
  // tension of the history (`dangerComing.js`), which the crisis record's threat family does not see. "Nothing threatens it"
  // presumes its absence (REVIEW-BAR-4 C18744, C45642).
  'danger coming': dim({ shape: 'presence', home: 'dangerComing', reader: (f) => bool(f.dangerComing) }),
  // SURVEY S-B (the eleventh chair's RULING S-B-1 of 2026-11-28; vetoable by the owner, on the veto list as new vocabulary for
  // two facts the page already prints), beside the crisis states held as presences: THE TWO MISSING CLAIMS of the survey's
  // measure (E-clashes rows 10 to 12). `place debt`: the page says the PLACE owes a debt now (the `indebted` stress, the
  // `outside_debt` tension, a Debt Crisis whose hook prints: `display/solvencyShown.js :: owesDebtShown`, the one reader; never
  // a person's debt). ANSWERED AT THE DESKS' DOOR ONLY (`factsAnswered.js`): plain `factsOf` answers it UNKNOWN, so a birth draw
  // refuses it fail-closed and no birth pool may declare it (the pin: `tests/domain/viabilityTruePage.test.js`, SURVEY S-B).
  // `nothing laid by`: the Economic Survival row reads Weak or Critical (`facts/nothingLaidBy.js`). A savings or pays-its-way
  // line excludes them.
  'place debt': dim({ shape: 'presence', home: 'placeDebt', reader: (/** @type {FactsLike} */ f) => bool(f.placeDebt) }),
  'nothing laid by': dim({ shape: 'presence', home: 'nothingLaidBy', reader: (/** @type {FactsLike} */ f) => bool(f.nothingLaidBy) }),
  // S-D (the eleventh chair's ruling of 13:45 UTC, 2026-11-28; vetoable by the owner, on the veto list as a new word): `deep
  // reserves`, the same row read Strong (`facts/nothingLaidBy.js :: deepReservesShown`). The guard assessment's "as far as the
  // purse runs" lines exclude it: their reader is the band, never the prosperity rung.
  'deep reserves': dim({ shape: 'presence', home: 'deepReserves', reader: (/** @type {FactsLike} */ f) => bool(f.deepReserves) }),
  // BAR8-DESKS-DEF (BAR8-AUDIT-K rule 12e; the chair's ruling BR14 (c); vetoable by the owner, on the veto list as new
  // vocabulary), beneath `danger coming`, the history's other live tension: the common people are pressing, or have risen,
  // against those in charge (`uprising.js`: a live `popular_uprising` tension), which the desk's `unrest` dimension (three crisis
  // kinds) does not see. "Nobody stands ready to lead them against the {seat}" presumes its absence (the seventh read's C16668).
  uprising: dim({ shape: 'presence', home: 'uprising', reader: (f) => bool(f.uprising) }),
  // BAR6-DEFDESK (LAW 7's `7a-nothreat`; BRIEF-BAR6 B6; vetoable by the owner, on the veto list as new vocabulary), beside
  // `danger coming`: the page itself prints the country's beasts as a threat (`monsterFrontier.js`: plagued country, or frontier
  // country under a Beasts & Monsters band Weak or Critical), a frontier condition and no crisis. "Nothing threatens it now that a
  // wall would keep out" presumes its absence.
  'monster frontier': dim({ shape: 'presence', home: 'monsterFrontier', reader: (f) => bool(f.monsterFrontier) }),
  // BAR6-CULTURE (LAW 10 rule 10g-legacy; BRIEF-BAR6 B6; vetoable by the owner, on the veto list as new vocabulary), beside the
  // history's other presence: the event the record's top legacy names pulled something down (a fire, a flood, a sickness, a
  // siege or raid, an occupation: `legacyRuin.js`). "Much of what stands now was built after the X" presumes it (C55011).
  'legacy ruin': dim({ shape: 'presence', home: 'legacyRuin', reader: (f) => bool(f.legacyRuin) }),
  famine: dim({ shape: 'presence', home: 'famine', reader: (f) => bool(f.famine?.famine) }),
  starving: dim({ shape: 'presence', home: 'famine', reader: (f) => bool(f.famine?.starvingAllowed) }),
  'other npc': dim({ shape: 'presence', home: 'hasOtherNpc', needsContext: 'npc',
    reader: (f, _key, ctx) => (typeof f.hasOtherNpc === 'function' && ctx && 'npc' in ctx ? f.hasOtherNpc(ctx.npc) : undefined) }),
  // R2-CODE-A-14, THE CHAIR'S RULING (s1) of 2026-11-14 ("THE WORD IS GRANTED"; vetoable by the owner): ONE atom,
  // a PAIR's fact — the two cards a tie line names share a power (any membership in common), read by the tie
  // generator's own rule (`sharedPower.js :: sharesPower`, the weight `people/ties.js` draws a target by). A line
  // about a bloc needs the pair to share a power; the draw hands the pair as `ctx.pair` (`[from, to]`).
  'shared power': dim({ shape: 'presence', home: 'sharesPower', needsContext: 'pair',
    reader: (f, _key, ctx) => (typeof f.sharesPower === 'function' && ctx && 'pair' in ctx ? f.sharesPower(ctx.pair) : undefined) }),
  // BAR4-PEOPLE, THE CHAIR'S RULING TI1 of 2026-11-16 (vetoable by the owner): two more PAIR facts (`pairPlace.js`), read by
  // the tie draw. `shared place`: the first card may name the second its successor (one house's trade or face, or the head's
  // seat of a power the second sits in). `lone tie`: the two carry no other tie (a line that says they do not speak).
  'shared place': dim({ shape: 'presence', home: 'sharesPlace', needsContext: 'pair', reader: (f, _key, ctx) => pairFact(f.sharesPlace, ctx) }),
  'lone tie': dim({ shape: 'presence', home: 'loneTie', needsContext: 'pair', reader: (f, _key, ctx) => pairFact(f.loneTie, ctx) }),
  // BAR6-PEOPLE (LAW 10 rule 10d-seat; BRIEF-BAR6 fact (d), amendment B6; vetoable by the owner, on the veto list as new vocabulary):
  // beside the pair's facts: a card of the pair outside the government's category already sits, unveiled, on the governing power
  // (`seatHeld.js`). A tie line in which that card asks for a seat on the council presumes it does not.
  'seat held': dim({ shape: 'presence', home: 'seatHeld', needsContext: 'pair', reader: (f, _key, ctx) => pairFact(f.seatHeld, ctx) }),
  // TAIL-TIES, THE CHAIR'S RULING (T5) of 2026-11-14 ("THE WORD IS GRANTED"; vetoable by the owner): ONE atom, the
  // town is ruled by a BODY OF MORE THAN ONE (`rulingBody.js :: rulingBodyOf`, hookTruth.js's `ruledByCouncil` rule
  // moved to its home). A line about THE council (a session, a vote of it, "the council has asked") needs it: under a
  // lone headman, a priest-king, a lord, a mayor or an occupier the line is refused. Unanswered with no government.
  // BAR5-THINGS (LAW 4 "the patron"; BRIEF-BAR5; amendment 5b; vetoable by the owner, on the veto list as new vocabulary):
  // beside the ruling body: the town keeps a post someone is named to, false where its civic voice is a household head
  // nobody named (`appointedPost.js`). A hook that gives its holder a post owed to a patron presumes it.
  'appointed post': dim({ shape: 'presence', home: 'appointedPost', reader: (f) => bool(f.appointedPost) }),
  'ruling body': dim({ shape: 'presence', home: 'rulingBody', reader: (f) => bool(f.rulingBody) }),
  // `priest` = a senior cleric stands among the named people (`faithReadingOf(record).seniorCleric`;
  // the rulings §2, CENSUS-1c).
  priest: dim({ shape: 'presence', home: 'faith', reader: (f) => (f.faith && typeof f.faith === 'object' ? f.faith.seniorCleric != null : undefined) }),
  // R-AE (CENSUS-1h, the chair's 08:3x item on CENSUS-5d): ONE composite `clergy` = a named senior
  // cleric (`priest`) ∨ a sacred house (`sacredHouse`), defined once because two DS-FTH lines need
  // it (CENSUS-5e declares them). True if either holds; false only when both are answered false.
  clergy: dim({ shape: 'presence', home: 'faith', reader: (f) => {
    const cleric = f.faith && typeof f.faith === 'object' ? f.faith.seniorCleric != null : undefined;
    const house = bool(f.sacredHouse);
    if (cleric === true || house === true) return true;
    return cleric === false && house === false ? false : undefined;
  } }),
  // W2-B-DECLARE item 4 (the class table §5.1, "an access-only church", home `faithReading.js`): the faith
  // reading's own two answers, read through the `faith` getter it already has. `church` = a house of worship
  // that is a church stands here (`hasChurch`: a wayside shrine is not one); `church access` = no church
  // here, and the people go to a neighbour's (`accessOnly`). Pattern 8's access wording declares the second,
  // so a line that speaks of the walk to another parish is refused where a church stands.
  church: dim({ shape: 'presence', home: 'faith', reader: (f) => (f.faith && typeof f.faith === 'object' ? bool(f.faith.hasChurch) : undefined) }),
  'church access': dim({ shape: 'presence', home: 'faith', reader: (f) => (f.faith && typeof f.faith === 'object' ? bool(f.faith.accessOnly) : undefined) }),
  // CENSUS-3b unit 1 (ruling R-E): the delegated getters. Organised crime = a structure at
  // `semi-organized` or above (routes and territory, or a hierarchy); a diffuse presence is not one.
  'organised crime': dim({ shape: 'presence', home: 'crime',
    reader: (/** @type {FactsLike} */ f) => (typeof f.crime === 'string' ? CRIME_WORDS.indexOf(f.crime) >= CRIME_WORDS.indexOf('semi-organized') : undefined) }),
  // BAR7-DESKS (LAW 9's `9i.crews`, BRIEF-BAR7 item 6; vetoable by the owner, on the veto list as new vocabulary): `rival
  // rings` = the rings the criminal structure's key reads (`rivalRings.js`: two criminal powers that do not govern, or the
  // roster's "Multiple criminal factions", and no one organisation rules). "Rival crews are fighting over who runs the
  // streets" presumes them.
  'rival rings': dim({ shape: 'presence', home: 'rivalRings', reader: (/** @type {FactsLike} */ f) => bool(f.rivalRings) }),
  // BAR4-CORPUS-DEF (BRIEF-BAR4 amendment 5b; vetoable by the owner, on the veto list as new vocabulary): the income list
  // carries a criminal revenue (`criminalIncome.js`), which the structure's key does not read. "The books record no gang, guild
  // or racket" presumes its absence (BAR3-CORPUS-3's C24893: 4 of 64).
  'criminal income': dim({ shape: 'presence', home: 'criminalIncome', reader: (/** @type {FactsLike} */ f) => bool(f.criminalIncome) }),
  ...Object.fromEntries(FOOD_SOURCE_ATOMS.map((src) => [src, dim({ shape: 'presence', home: 'foodSources',
    reader: (/** @type {FactsLike} */ f) => (Array.isArray(f.foodSources) ? f.foodSources.includes(src) : undefined) })])),
  // BAR4-SCENES (kind A1; amendment 5b; vetoable by the owner): `failed: <source>`, the food source the famine failed
  // (`sceneSupply.js`). Beside the source atoms, which a failed source does not leave: the food record keeps it.
  failed: dim({ shape: 'presence', home: 'failedSource', keys: FOOD_SOURCE_ATOMS,
    reader: (/** @type {FactsLike} */ f, /** @type {string|null} */ key) => (f.failedSource === undefined ? undefined : f.failedSource === key) }),
  // BAR4-CORPUS-ECO (BRIEF-BAR4 amendment 5b, beside the food-source atoms): `source spent` = the food record's leading source
  // has grounds on the resource record and none is available (`leadingSourceSpent.js`). A line that says the town leans on that
  // source for its food presumes the opposite (REVIEW-BAR-4 C26403, C30469).
  'source spent': dim({ shape: 'presence', home: 'leadingSourceSpent', reader: (/** @type {FactsLike} */ f) => bool(f.leadingSourceSpent) }),
  // BAR4-CORPUS-ECO (the chair's FW1 of 2026-11-16): `own plots` = a subsistence house tills for the table while the food
  // record names no grain (`ownPlots.js`): a line that gives the record's one source as what every table leans on first refuses it.
  'own plots': dim({ shape: 'presence', home: 'ownPlots', reader: (/** @type {FactsLike} */ f) => bool(f.ownPlots) }),
  imports: dim({ shape: 'presence', home: 'imports', reader: (/** @type {FactsLike} */ f) => (Array.isArray(f.imports) ? f.imports.length > 0 : undefined) }),
  // DAILY-2 B1b (the chair's ruling 12 (2) of 2026-11-20 18:56, "an atom is granted in advance" where its home is an existing
  // getter; vetoable by the owner, on the veto list as new vocabulary): `grain imported` = an import of the stored list names
  // grain, string imports only (`canonImports` returns the stored strings). A daily-life line about grain brought in needs it.
  'grain imported': dim({ shape: 'presence', home: 'imports', reader: (/** @type {FactsLike} */ f) => (Array.isArray(f.imports)
    ? f.imports.some((g) => typeof g === 'string' && /\bgrain\b/i.test(g))
    : undefined) }),
  // BAR8-DESKS-ECO (J's 11c.needed, 11c.venture, 11c.idle; BRIEF-BAR8 DESKS-ECO item 2, the chair's BR17 (3); vetoable by the
  // owner, on the veto list as new vocabulary), beneath `imports`: `critical import brought in` = the good DS-ECO-12's critical
  // import lens fills `{good}` with (a house needs it and the land lacks it) is one an import of the stored list brings
  // (`criticalImportBroughtIn.js`, held equal to the page's need list). "A good part of the {good} … must come from elsewhere"
  // presumes it ("copper ore" beside "Needed, and not brought in: copper ore.", bar0-city-wartime-rand-47).
  'critical import brought in': dim({ shape: 'presence', home: 'criticalImportBroughtIn', reader: (/** @type {FactsLike} */ f) => bool(f.criticalImportBroughtIn) }),
  // FAULTS-NEED (the sixth chair's BRIEF-FAULTS ruling FR2, 2026-11-18; vetoable by the owner, on the veto list as new
  // vocabulary), beneath `critical import brought in`: `need not brought in: <family>` = the page's own need list ("Needed,
  // and not brought in: …", `tradeListDisplay.js :: importsAsPrinted().needed`) names a need of that family; `any`: the list
  // is not empty (`needNotBroughtIn.js`, held equal to the page's list). A line that presumes the good is had refuses it.
  'need not brought in': dim({ shape: 'presence', home: 'needNotBroughtIn', keys: ['luxury', 'spice', 'silk', 'precious', 'salt', 'fuel', 'livestock', 'any'], // `needNotBroughtIn.js :: NEED_KEYS`, held equal by its guard
    reader: (/** @type {FactsLike} */ f, /** @type {string|null} */ key) => (f.needNotBroughtIn && typeof f.needNotBroughtIn === 'object' && key ? f.needNotBroughtIn[key] : undefined) }),
  exports: dim({ shape: 'presence', home: 'exports', reader: (/** @type {FactsLike} */ f) => (Array.isArray(f.exports) ? f.exports.length > 0 : undefined) }),
  // BAR6-SCENES (LAW 6 rule 6b "out"; BRIEF-BAR6 B6; vetoable by the owner, on the veto list as new vocabulary), beneath
  // `exports`: `exported: <good>`, the export list names the good a scene sends out (`goodExported.js`): "Bolts of cloth and
  // bales of wool fill the carts waiting on the road out." beside exports that carry no cloth (bar0-city-wartime-rand-27)
  exported: dim({ shape: 'presence', home: 'goodExported', keys: ['cloth', 'flour', 'hides', 'ale', 'arms'],
    reader: (/** @type {FactsLike} */ f, /** @type {string|null} */ key) => (typeof f.goodExported === 'function' && key ? f.goodExported(key) : undefined) }),
  culture: dim({ shape: 'presence', home: 'culture', keys: CULTURE_WORDS,
    reader: (/** @type {FactsLike} */ f, /** @type {string|null} */ key) => (f.culture === undefined ? undefined : f.culture === key) }),
  // ── keyed presence: one value of a categorical fact ──
  ruler: dim({ shape: 'presence', home: 'rulerKind', keys: RULER_WORDS,
    reader: (f, key) => (f.rulerKind === undefined ? undefined : f.rulerKind === key) }),
  // DAILY-2 B1b (the chair's ruling 12 (2) of 2026-11-20 18:56, "an atom is granted in advance" where its home is an existing
  // getter; vetoable by the owner, on the veto list as new vocabulary): `government named` = the record names a
  // government of some kind (`rulerKindOf` not null). A daily-life line naming the government by its label needs it.
  'government named': dim({ shape: 'presence', home: 'rulerKind', reader: (f) => (f.rulerKind === undefined ? undefined : f.rulerKind !== null) }),
  // DAILY-3 B3 L8 (the chair's E72 and E82 of 2026-11-22, on the measure `measures/OFFICE`; vetoable by the owner, new
  // vocabulary): `office: <key>` = the place is governed by that office's FORM: the governing ROW's name (`rulingPower.js ::
  // nameOf(governingFactionOf(record))`, the read `seat/holderOfSeat.js :: holderOf` makes) is one of the key's forms, each a
  // KEY of its row of `seat/seatTable.js :: SEAT_TABLE` (row `government`; row `noble` for the steward), read through
  // `formKindOf`. Answered by `factsOf(record).office` (the lazy leaf `facts/officeForms.js :: officesOf`, which holds the
  // map); NEVER `powerStructure.government`, never a name test on a label (ruling 10). FAIL CLOSED: no governing row, or one
  // stamped `hidden: true` (a shared read drops such a row), and every key is false; dark and lit read the same (the office,
  // not the holder). FOR THE VEIL'S READER: NOT hideable by an owner. A faction card's floor keeps its name and `isGoverning`;
  // the one writer of `hidden: true` is the infiltrator in `generators/power/stressFactions.js`.
  office: dim({ shape: 'presence', home: 'office', keys: [
    // ATOM office: elders : seat (seatTable.js :: formKindOf) : the place is governed by the elders's form (Elder Council, Free Elder Council, Elder Consensus, Household Council)
    'elders',
    // ATOM office: headman : seat (seatTable.js :: formKindOf) : the place is governed by the headman's form (Headman's Authority)
    'headman',
    // ATOM office: mayor : seat (seatTable.js :: formKindOf) : the place is governed by the mayor's form (Town Mayor)
    'mayor',
    // ATOM office: reeve : seat (seatTable.js :: formKindOf) : the place is governed by the reeve's form (Elected Reeve)
    'reeve',
    // ATOM office: lord's steward : seat (seatTable.js :: formKindOf) : the place is governed by the lord's steward's form (Feudal Stewardship)
    "lord's steward",
  ],
    reader: (/** @type {FactsLike} */ f, /** @type {string|null} */ key) => {
      const o = f.office;
      return o && typeof o === 'object' && key && Object.hasOwn(o, key) ? bool(o[key]) : undefined;
    } }),
  // BAR6-HOUSES, THE CHAIR'S RULING SV1 of 2026-11-16 (new vocabulary; vetoable by the owner): the record gives the town a
  // sovereign (a lord, a liege, an overlord, a crown): the government, a power, a house, a person or the founding names one, or a
  // war or an occupation supplies the realm's (`sovereign.js`). A line that names a sovereign declares it, or takes a twin naming none.
  sovereign: dim({ shape: 'presence', home: 'sovereign', reader: (/** @type {FactsLike} */ f) => bool(f.sovereign) }),
  // BAR6-SCENES (LAW 9 rule 9f; BRIEF-BAR6 B6; vetoable by the owner, on the veto list as new vocabulary), beneath `ruler`:
  // `legitimacy crisis`, the public legitimacy in its crisis band (`legitimacyCrisis.js`). "The settlement is loyal." presumes
  // its absence (REVIEW-WIDE-6 C76517)
  'legitimacy crisis': dim({ shape: 'presence', home: 'legitimacyCrisis', reader: (/** @type {FactsLike} */ f) => bool(f.legitimacyCrisis) }),
  war: dim({ shape: 'presence', home: 'warState', keys: WAR_WORDS,
    reader: (f, key) => (typeof f.warState === 'string' ? f.warState === key : undefined) }),
  migration: dim({ shape: 'presence', home: 'migration', keys: MIGRATION_WORDS,
    reader: (f, key) => (f.migration ? f.migration.active === true && f.migration.direction === key : undefined) }),
  terrain: dim({ shape: 'presence', home: 'terrain', keys: TERRAIN_WORDS,
    reader: (f, key) => (typeof f.terrain === 'string' ? f.terrain === key : undefined) }),
  route: dim({ shape: 'presence', home: 'route', keys: ROUTE_WORDS,
    reader: (f, key) => (typeof f.route === 'string' ? f.route === key : undefined) }),
  // DAILY-2 B1b (the chair's ruling 12 (2) of 2026-11-20 18:56, "an atom is granted in advance" where its home is an existing
  // getter; vetoable by the owner, on the veto list as new vocabulary): `route open` = the trade-route kind
  // is a route at all (`tradeRouteOf`: not empty, `isolated` or `none`). A daily-life line naming the road or its traffic needs it.
  'route open': dim({ shape: 'presence', home: 'route', reader: (f) => (typeof f.route === 'string' ? !['', 'isolated', 'none'].includes(f.route) : undefined) }),
  // ── bands: one comparator each ──
  tier: dim({ shape: 'band', home: 'tier', order: TIER_WORDS, reader: (f) => f.tier }),
  population: dim({ shape: 'band', home: 'populationBand', order: POPULATION_WORDS, reader: (f) => f.populationBand }),
  'magic level': dim({ shape: 'band', home: 'magic', order: MAGIC_LEVEL_WORDS, reader: (f) => f.magic?.level }),
  // new vocabulary, vetoable by the owner: how much magic is at hand HERE, as the Magic page's Availability says it (`magicAtHand.js`)
  'magic at hand': dim({ shape: 'band', home: 'magicAtHand', order: MAGIC_AT_HAND_WORDS, reader: (/** @type {FactsLike} */ f) => f.magicAtHand }),
  // BAR5-MAGIC (LAW 1 rule 1a; BRIEF-BAR4 amendment 5b; vetoable by the owner, on the veto list as new vocabulary): how far the
  // town relies on magic, AS THE PAGE PRINTS IT ("Reliance on magic: …", `magicProvisionShown.js :: relianceShownOf`). Beside
  // `magic` and `magic level`: magic that works is not magic relied upon ("relies on arcane workings" under None).
  'magic reliance': dim({ shape: 'band', home: 'magicRelianceShown', order: MAGIC_RELIANCE_WORDS, reader: (f) => f.magicRelianceShown }),
  // BAR5-FOOD (the chair's FD1 of 2026-11-16, vetoable by the owner): the band THE PAGE PRINTS (`foodBandShown.js`), the
  // ledger's raw band where a facts object carries no printed one
  food: dim({ shape: 'band', home: 'famine', order: FOOD_BAND_WORDS, reader: (f) => f.famine?.shownBand ?? f.famine?.band }),
  // BAR6-DEFDESK (LAW 9's `9c.nothing-over`; BRIEF-BAR6 B6; vetoable by the owner, on the veto list as new vocabulary), beside `food`:
  // the town grows more than it eats (`growsMoreThanEats.js`, the food record's flag the Economics tab prints). "An ordinary year
  // leaves nothing over" presumes its absence; the printed band does not carry it (such towns print Secure).
  'food surplus': dim({ shape: 'presence', home: 'growsMoreThanEats', reader: (/** @type {FactsLike} */ f) => bool(f.growsMoreThanEats) }),
  // food comes from outside (`foodBroughtIn.js`, the food record's own pounds): a line that says food is bought or carted in needs it
  'food brought in': dim({ shape: 'presence', home: 'foodBroughtIn', oldLineStands: true, reader: (/** @type {FactsLike} */ f) => bool(f.foodBroughtIn) }),
  // ROUND 2, trade 9 (new vocabulary, vetoable by the owner): the place grows nearly all it eats (`growsMoreThanEats.js :: growsNearlyAllOf`). A line that
  // calls what is lacking "a little" needs it, and one that says "a good deal" needs its absence.
  'grows nearly all': dim({ shape: 'presence', home: 'growsNearlyAll', reader: (/** @type {FactsLike} */ f) => bool(f.growsNearlyAll) }),
  // CLOSE-7 THE MIRROR (the chair's RULING-R24 R24d of 2026-11-24; vetoable by the owner, on the veto list as new vocabulary),
  // beside `food`: the place's OWN production band, the food capacity as the capacity model writes it (production against need,
  // imports not counted; `foodProduction.js`), read off the capacity profile handed as the context (`ctx.capacities`: the
  // model cannot be imported by a fact home, `foodProduction.js` says why). Where the page prints Famine over production
  // adequate or surplus, a line that says the source failed excludes `food production: ≥ adequate`, and the chair's line in
  // its place needs it. No profile handed: undefined, so the line is refused (fail-closed).
  'food production': dim({ shape: 'band', home: 'foodProduction', needsContext: 'capacities', order: FOOD_PRODUCTION_RUNGS,
    reader: (/** @type {FactsLike} */ f, _key, ctx) => (typeof f.foodProduction === 'function' && ctx && 'capacities' in ctx ? f.foodProduction(ctx.capacities) : undefined) }),
  stores: dim({ shape: 'band', home: 'storesMonths', numeric: true, reader: (f) => f.storesMonths }),
  prosperity: dim({ shape: 'band', home: 'prosperity', order: PROSPERITY_WORDS, reader: (/** @type {FactsLike} */ f) => f.prosperity }),
  // ROUND 1, wealth (new vocabulary, vetoable by the owner): a crisis in force has lowered the word for prosperity, as the header says it ("Comfortable
  // before the famine; ..."). A line that says what the place always is ("short more often than not") excludes it.
  'lowered by crisis': dim({ shape: 'presence', home: 'loweredByCrisis', reader: (/** @type {FactsLike} */ f) => bool(f.loweredByCrisis) }),
  // ROUND 2, wealth (new vocabulary, vetoable by the owner): `work held up` = more than a third of the institutions that work with goods are short or stopped,
  // `hands idle` = one has stopped or a ground is given up (both `workHeldUp.js`); `theft for want` = the crime page tells of food stolen by people with too
  // little (`theftForWant.js`); `minor source failed` = the source a famine failed is not the one that gives the place most of its food (`foodByYield.js`).
  'work held up': dim({ shape: 'presence', home: 'workHeldUp', reader: (/** @type {FactsLike} */ f) => bool(f.workHeldUp) }),
  'hands idle': dim({ shape: 'presence', home: 'handsIdle', reader: (/** @type {FactsLike} */ f) => bool(f.handsIdle) }),
  'theft for want': dim({ shape: 'presence', home: 'theftForWant', reader: (/** @type {FactsLike} */ f) => bool(f.theftForWant) }),
  'minor source failed': dim({ shape: 'presence', home: 'minorSourceFailed', reader: (/** @type {FactsLike} */ f) => bool(f.minorSourceFailed) }),
  crime: dim({ shape: 'band', home: 'crime', order: CRIME_WORDS, reader: (/** @type {FactsLike} */ f) => f.crime }),
  // BAR6-CRIME (LAW 9's `9a.wave`, BRIEF-BAR6 (b) and B6; vetoable by the owner, on the veto list as new vocabulary): `crime
  // wave` = the live tensions hold a crime wave (`lawBand.js :: crimeWaveStands`, the one reading). A line that says crime is
  // kept down or the streets are quiet presumes its absence; every crime wave carries the hook "The crime wave is coordinated"
  // (`lawBand.js :: crimeWaveCoordinated`), so a line that says nobody runs the crime excludes it too (the chair's HK1).
  'crime wave': dim({ shape: 'presence', home: 'crimeWave', reader: (/** @type {FactsLike} */ f) => bool(f.crimeWave) }),
  // BAR5-SAFETY (LAW 2's `L2.law.collapsed`; amendment 5b; vetoable by the owner): `law: > collapsed` = the page's own
  // `Law & order` band (`lawBand.js`). A line that says how a wrong is answered presumes it above Collapsed.
  law: dim({ shape: 'band', home: 'lawBand', order: LAW_ORDER_RUNGS, reader: (/** @type {FactsLike} */ f) => f.lawBand }),
  // BAR6-CRIME (BRIEF-BAR6 (d) and B6; vetoable by the owner, on the veto list as new vocabulary): `force: kept` = a garrison,
  // a watch or a militia stands; `force: paid` = a garrison, a paid watch or a hired company stands; `force: volunteers` = a
  // force is kept and nobody in it is paid (`orderForce.js :: orderForceOf`). "The law is present" presumes the first; "forces
  // are present and paid" the second.
  force: dim({ shape: 'presence', home: 'orderForce', keys: ORDER_FORCE_WORDS,
    reader: (/** @type {FactsLike} */ f, /** @type {string|null} */ key) => (f.orderForce && typeof f.orderForce === 'object' && key ? bool(/** @type {Record<string, unknown>} */ (f.orderForce)[key]) : undefined) }),
  // ── prices (the owner's order of 2026-12-24; `prices.js`, off the prices the economy stores): `dear: <ware>` from one and a half
  // times the usual price, `very dear: <ware>` from double, `cheap: <ware>` from a quarter less down; `dear food` = grain, flour,
  // bread, meat or fish is dear; `dear any` = some ware is; `prices steady` = every ware is from a quarter less to a quarter more.
  // A settlement that stores no prices answers none of them, and there a line that needs one stands as it did (`oldLineStands`).
  dear: dim({ shape: 'presence', home: 'prices', keys: PRICE_WARE_WORDS, oldLineStands: true, reader: (f, key) => priced(f, 'dear', key) }),
  'very dear': dim({ shape: 'presence', home: 'prices', keys: PRICE_WARE_WORDS, oldLineStands: true, reader: (f, key) => priced(f, 'veryDear', key) }),
  cheap: dim({ shape: 'presence', home: 'prices', keys: PRICE_WARE_WORDS, oldLineStands: true, reader: (f, key) => priced(f, 'cheap', key) }),
  'dear food': dim({ shape: 'presence', home: 'prices', oldLineStands: true, reader: (f) => bool(f.prices?.dearFood) }),
  'dear any': dim({ shape: 'presence', home: 'prices', oldLineStands: true, reader: (f) => bool(f.prices?.dearAny) }),
  'prices steady': dim({ shape: 'presence', home: 'prices', oldLineStands: true, reader: (f) => bool(f.prices?.steady) }),
  // ── the crisis dimension (the inverse default) ──
  crisis: dim({ shape: 'crisis', home: 'crisis', reader: (f) => f.crisis }),
  // PAGE-7 (CAUSES-DATA addendum 3, item 2: the chair's ruling of 16:30; addendum 4 adds `caravans`; vetoable by the owner,
  // new vocabulary): `house: thieves_guild`, `house: smuggling` and `house: caravans` = a house of the group stands on the live roster by catalogue identity
  // (`causeHouses.js :: causeHouseStands`): the troubles' causes that name a thieves' guild or smuggling presume one.
  // PAGE-12 (CAUSES-PARITY-2 H, the chair's leave of 23:39 UTC 2026-11-21; vetoable by the owner, new vocabulary): five keys
  // more, each the crime_wave row of the hideable house it names (`black_market`, `assassins`, `underground`,
  // `whisper_market`, `outlaws`), mapped to its `causeHouses` group by HOUSE_KEY_GROUPS.
  house: dim({ shape: 'presence', home: 'causeHouses', keys: ['thieves_guild', 'smuggling', 'caravans', 'black_market', 'assassins', 'underground', 'whisper_market', 'outlaws'],
    reader: (/** @type {FactsLike} */ f, /** @type {string|null} */ key) => {
      const houses = /** @type {Record<string, unknown>} */ (f).causeHouses;
      const group = key && Object.hasOwn(HOUSE_KEY_GROUPS, key) ? HOUSE_KEY_GROUPS[key] : null;
      return houses && typeof houses === 'object' && group ? bool(/** @type {Record<string, unknown>} */ (houses)[group]) : undefined;
    } }),
  // PAGE-7 (CAUSES-DATA addendum 4: the chair's 17:32; vetoable by the owner, new vocabulary): `house: caravans` (above: a
  // caravan house on the live roster, `causeHouses.js`) and `entrepot` = goods pass through here on their way elsewhere, the
  // economy's stored mark (`entrepot.js`): a line that calls the place a waypoint of passing trade presumes it.
  entrepot: dim({ shape: 'presence', home: 'entrepot', reader: (/** @type {FactsLike} */ f) => bool(/** @type {Record<string, unknown>} */ (f).entrepot) }),
  'own house': dim({ shape: 'presence', home: 'hasOtherNpc', needsContext: 'npc', reader: (_f, _key, ctx) => { if (!ctx || !('npc' in ctx)) return undefined; const inst = /** @type {{ institution?: { kind?: unknown, key?: unknown, veiled?: unknown } } | null} */ (ctx.npc)?.institution; return inst?.kind === 'house' && inst.veiled === false && typeof inst.key === 'string' && inst.key.trim() !== ''; } }), // PEOPLE-1 B1, THE CHAIR'S RULING 4 of 2026-11-20 16:41 UTC (vetoable by the owner, new vocabulary): the card handed as `ctx.npc` keeps a house of its own (its `institution`, kind 'house'), stamped public at birth (`veiled: false`: no criminal or clandestine house, `cardVeil.js :: isHideableHouse`); a line naming {house} needs it
  'export good': dim({ shape: 'presence', home: 'exports', reader: (/** @type {FactsLike} */ f) => (Array.isArray(f.exports) ? f.exports.some((x) => String(typeof x === 'string' ? x : /** @type {{ name?: unknown } | null} */ (x)?.name ?? '').replace(/\([^)]*\)/g, '').trim() !== '') : undefined) }), // PEOPLE-1 B1, THE CHAIR'S RULING 4 (vetoable by the owner, new vocabulary): the export list (`canonExports`, the list `goodExported.js` reads) names a good; a line naming {export} needs it
  'import good': dim({ shape: 'presence', home: 'imports', reader: (/** @type {FactsLike} */ f) => (Array.isArray(f.imports) ? f.imports.some((x) => typeof x === 'string' && x.replace(/\([^)]*\)/g, '').trim() !== '') : undefined) }), // PEOPLE-1 B1, THE CHAIR'S RULING 4 (vetoable by the owner, new vocabulary): the import list (`canonImports`, the list `criticalImportBroughtIn.js` reads) names a good; a line naming {import} needs it
});

/** The crisis dimension's legal values. */
export const CRISIS_VALUES = Object.freeze([...CRISIS_KIND_WORDS, ...CRISIS_GROUP_WORDS, 'calm', 'any']);

/** The pool-level rulings a heading or table may carry (never a line). */
export const POOL_RULINGS = Object.freeze(['crisis-scoped', 'colour']);

/**
 * THE PER-LINE COLOUR MARK (R-AO, CENSUS-1g unit 1). `{colour}` on a pool says every line presumes
 * nothing; a MIXED pool's read-but-presumes-nothing line says it alone: the annex tag slot carries
 * `colour` (`[angle · colour]`, or `[colour]` in a canonical row's slot) and a table row carries
 * `{ text, colour: true }`. It is a no-atom declaration — "read; presumes nothing" — which the
 * projector and the undeclared register count as declared; the draw, the kernel and the ledger
 * read it as silence (it is no atom: `parseAtom('colour')` is null), so it moves no birth. A colour
 * line declares nothing else: `colour` beside an atom is an error.
 */
export const COLOUR_MARK = 'colour';

/**
 * Is this table row marked colour (`{ text, colour: true }`)? Throws on a row that is marked
 * colour AND declares (or is a twin): a colour line declares nothing else.
 * @param {unknown} line
 * @returns {boolean}
 */
export function isColourLine(line) {
  if (!line || typeof line !== 'object' || /** @type {{colour?: unknown}} */ (line).colour !== true) return false;
  const o = /** @type {Record<string, unknown>} */ (line);
  if (declares(declarationOf(o)) || typeof o.twinOf === 'string') {
    throw new Error(`factVocabulary: the row '${String(o.text)}' is marked colour and declares: a colour line declares nothing else (R-AO)`);
  }
  return true;
}

const BAND_OPS = Object.freeze(['≥', '>', '≤', '<', '=']);
/** @param {string} op @returns {string} */
const normOp = (op) => ({ '>=': '≥', '<=': '≤', '==': '=' })[op] || op;

// ── PARSING ──────────────────────────────────────────────────────────────────────────────────

/**
 * @typedef {object} Atom
 * @property {string} raw the atom as written
 * @property {string} dimension
 * @property {string|null} key a keyed presence atom's value (`institution: mill` → `mill`)
 * @property {string|null} op a band's operator
 * @property {string|number|null} value a band's operand
 * @property {ReadonlyArray<string>|null} values the crisis dimension's values
 */

/**
 * Parse one atom word, or return null when it is not in the vocabulary. Never throws.
 * @param {unknown} word
 * @returns {Readonly<Atom> | null}
 */
export function parseAtom(word) {
  if (typeof word !== 'string') return null;
  const raw = word.trim();
  if (!raw) return null;
  const colon = raw.indexOf(':');
  const written = (colon < 0 ? raw : raw.slice(0, colon)).trim();
  const head = FACT_DIMENSIONS[written] ? written : written.toLowerCase();
  const tail = colon < 0 ? '' : raw.slice(colon + 1).trim();
  const dim = FACT_DIMENSIONS[head];
  if (!dim) return null;
  if (dim.shape === 'crisis') {
    // bare `crisis` (in needs / excludes): "a crisis is active" (the rulings §1)
    if (colon < 0) return Object.freeze({ raw, dimension: head, key: null, op: null, value: null, values: null });
    const values = tail.split(',').map((v) => v.trim()).filter(Boolean).map((v) => CRISIS_KIND_ALIASES[v] || v);
    if (!values.length || !values.every((v) => CRISIS_VALUES.includes(v))) return null;
    return Object.freeze({ raw, dimension: head, key: null, op: null, value: null, values: Object.freeze(values) });
  }
  if (dim.shape === 'presence') {
    if (dim.keys) {
      if (!dim.keys.includes(tail)) return null;
      return Object.freeze({ raw, dimension: head, key: tail, op: null, value: null, values: null });
    }
    if (colon >= 0) return null;
    return Object.freeze({ raw, dimension: head, key: null, op: null, value: null, values: null });
  }
  // band
  const m = /^(>=|<=|==|≥|≤|>|<|=)?\s*(.+)$/.exec(tail);
  if (!m) return null;
  const op = normOp(m[1] || '=');
  if (!BAND_OPS.includes(op)) return null;
  const operand = m[2].replace(/\s*months?$/i, '').trim();
  if (dim.numeric) {
    const n = Number(operand);
    if (!Number.isFinite(n)) return null;
    return Object.freeze({ raw, dimension: head, key: null, op, value: n, values: null });
  }
  if (!dim.order || !dim.order.includes(operand)) return null;
  return Object.freeze({ raw, dimension: head, key: null, op, value: operand, values: null });
}

/** @param {unknown} word @returns {boolean} */
export const isKnownAtom = (word) => parseAtom(word) !== null;

/**
 * Throw unless the atom is in the vocabulary AND its dimension has a reader (§3.3: a dimension
 * with no reader yet cannot be declared).
 * @param {unknown} word
 * @returns {Readonly<Atom>}
 */
export function assertDeclarable(word) {
  const atom = parseAtom(word);
  if (!atom) throw new Error(`factVocabulary: '${String(word)}' is not an atom of the vocabulary`);
  if (FACT_DIMENSIONS[atom.dimension].reader === null) {
    throw new Error(`factVocabulary: '${atom.raw}' has no reader yet (no fact home): it cannot be declared`);
  }
  return atom;
}

// ── DECLARATIONS ─────────────────────────────────────────────────────────────────────────────

/**
 * @typedef {object} Declaration
 * @property {ReadonlyArray<string>} needs presence and band atoms the record must hold
 * @property {ReadonlyArray<string>} excludes presence atoms the record must not hold
 * @property {ReadonlyArray<string>} crisis the crisis dimension's values (a disjunction)
 */

/** @type {Readonly<Declaration>} */
export const EMPTY_DECLARATION = Object.freeze({ needs: Object.freeze([]), excludes: Object.freeze([]), crisis: Object.freeze([]) });

/** @param {unknown} v @returns {string[]} */
const list = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : typeof v === 'string' ? [v] : []);

/**
 * Fold a tag list (the annex slot, a registry's `tags`) into a declaration: `X` → needs,
 * `no X` → excludes, `crisis: …` → crisis. Words that are not atoms are not declarations (the
 * annex slot also carries angles, `dm-only` and grammar marks) and are skipped HERE; the census
 * walker is what refuses an unknown word in a declaration field.
 * @param {ReadonlyArray<unknown>} tags
 * @returns {Readonly<Declaration>}
 */
export function declarationOfTags(tags) {
  /** @type {string[]} */ const needs = []; /** @type {string[]} */ const excludes = []; /** @type {string[]} */ const crisis = [];
  for (const t of list(tags)) {
    const w = t.trim();
    const neg = /^no\s+(.+)$/i.exec(w);
    const atom = parseAtom(neg ? neg[1] : w);
    if (!atom) continue;
    if (atom.dimension === 'crisis' && atom.values && !neg) crisis.push(...atom.values);
    else if (atom.dimension === 'crisis' && neg) excludes.push(atom.raw);
    else if (neg && FACT_DIMENSIONS[atom.dimension].shape === 'presence') excludes.push(atom.raw);
    else if (!neg) needs.push(atom.raw);
  }
  return needs.length || excludes.length || crisis.length
    ? Object.freeze({ needs: Object.freeze(needs), excludes: Object.freeze(excludes), crisis: Object.freeze(crisis) })
    : EMPTY_DECLARATION;
}

/**
 * The declaration a pool line carries. A bare string declares nothing; an object's sibling
 * column `{ text, needs?, excludes?, crisis? }` is read; a registry entry's `tags` is read only
 * when the site says the table is tagged (`{ tagged: true }`), because unrelated tables carry a
 * `tags` field of their own (the institution catalogue's `market`, `guild`).
 * @param {unknown} line
 * @param {{ tagged?: boolean }} [options]
 * @returns {Readonly<Declaration>}
 */
export function declarationOf(line, options = {}) {
  if (!line || typeof line !== 'object') return EMPTY_DECLARATION;
  const o = /** @type {Record<string, unknown>} */ (line);
  const needs = list(o.needs); const excludes = list(o.excludes);
  /** @type {string[]} */ const crisis = [];
  for (const c of list(o.crisis)) crisis.push(...c.replace(/^crisis:\s*/i, '').split(',').map((v) => v.trim()).filter(Boolean).map((v) => CRISIS_KIND_ALIASES[v] || v));
  let decl = needs.length || excludes.length || crisis.length
    ? Object.freeze({ needs: Object.freeze(needs), excludes: Object.freeze(excludes), crisis: Object.freeze(crisis) })
    : EMPTY_DECLARATION;
  if (options.tagged && Array.isArray(o.tags)) {
    const t = declarationOfTags(o.tags);
    if (t !== EMPTY_DECLARATION) {
      decl = Object.freeze({
        needs: Object.freeze([...decl.needs, ...t.needs]),
        excludes: Object.freeze([...decl.excludes, ...t.excludes]),
        crisis: Object.freeze([...decl.crisis, ...t.crisis]),
      });
    }
  }
  return decl;
}

/** @param {Readonly<Declaration>} d @returns {boolean} */
export const declares = (d) => d.needs.length > 0 || d.excludes.length > 0 || d.crisis.length > 0;

/**
 * Every atom a declaration names, as written (`no X` for an exclusion, `crisis: a, b` for the
 * crisis disjunction) — the ledger's and the census's spelling.
 * @param {Readonly<Declaration>} d
 * @returns {string[]}
 */
export function atomsOf(d) {
  return [...d.needs, ...d.excludes.map((a) => `no ${a}`), ...(d.crisis.length ? [`crisis: ${d.crisis.join(', ')}`] : [])];
}

// ── ANSWERS ──────────────────────────────────────────────────────────────────────────────────

/**
 * Does the record hold this presence or band atom? `undefined` = UNANSWERED (no facts, a
 * reader that returned nothing, a context atom without its context, a dimension with no home):
 * the caller treats it as a refusal (fail-closed), never as "absent".
 * @param {string} word
 * @param {FactsLike|null|undefined} facts
 * @param {Record<string, unknown>} [ctx]
 * @returns {boolean|undefined}
 */
export function atomHolds(word, facts, ctx = {}) {
  const atom = parseAtom(word);
  if (!atom || !facts) return undefined;
  if (atom.dimension === 'crisis') {
    const c = /** @type {FactsLike} */ (facts).crisis;
    if (!c || typeof c.has !== 'function') return undefined;
    if (!atom.values) return c.active === true; // `crisis`: a crisis is active
    return atom.values.some((v) => v === 'any' ? c.active === true : v === 'calm' ? c.active !== true : c.has(v));
  }
  const dim = FACT_DIMENSIONS[atom.dimension];
  if (!dim.reader) return undefined;
  const answer = dim.reader(facts, atom.key, ctx);
  if (dim.shape === 'presence') return typeof answer === 'boolean' ? answer : undefined;
  // band
  if (dim.numeric) {
    if (typeof answer !== 'number' || !Number.isFinite(answer)) return undefined;
    return compare(answer, /** @type {number} */ (atom.value), /** @type {string} */ (atom.op));
  }
  const order = /** @type {ReadonlyArray<string>} */ (dim.order);
  const have = order.indexOf(String(answer));
  if (have < 0) return undefined;
  return compare(have, order.indexOf(String(atom.value)), /** @type {string} */ (atom.op));
}

/** @param {number} a @param {number} b @param {string} op @returns {boolean} */
function compare(a, b, op) {
  switch (op) {
    case '≥': return a >= b;
    case '>': return a > b;
    case '≤': return a <= b;
    case '<': return a < b;
    default: return a === b;
  }
}

/**
 * Does the record admit this crisis declaration? `values` empty = silence: neutral, unless the
 * pool is crisis-scoped (then silence reads `calm`). `undefined` = unanswered.
 *
 * THE DISJUNCTION (R-H, the chair's correction of the vocabulary rulings §1, 2026-11-05; CENSUS-2b
 * caught the contradiction): a line declaring `crisis: [values]` is admitted when AT LEAST ONE
 * declared kind or family is active — `c.has` answers both, and `hunger` is on by a food-record
 * deficit too (`crisisKind.js :: familyActiveIn`). `calm` holds only with no crisis active; `any`
 * everywhere. So `crisis: K` is a presence requirement in every pool (R-I). The calm a line
 * asserts about one family is its `excludes: crisis: F`, read against EVERY active crisis by
 * `atomHolds` in `declarationAdmits`, never by this function. The conjunction this replaces
 * refused a famine line under famine + siege and muted a siege-keyed heading under a famine.
 * @param {ReadonlyArray<string>} values
 * @param {FactsLike|null|undefined} facts
 * @param {{ crisisScoped?: boolean }} [options]
 * @returns {boolean|undefined}
 */
export function crisisAdmits(values, facts, options = {}) {
  const vs = values.length ? values : options.crisisScoped ? ['calm'] : [];
  if (!vs.length) return true;
  if (vs.includes('any')) return true;
  const c = facts?.crisis;
  if (!c || typeof c.has !== 'function') return undefined;
  if (!c.active) return vs.includes('calm');
  return vs.some((v) => v !== 'calm' && c.has(v));
}

/**
 * THE ONE RULE. Is this declaration admitted by this record? `refused` names every atom the
 * record contradicts or that is unanswered (fail-closed), in the declaration's own spelling. One exception: a needed atom of a
 * dimension marked `oldLineStands` that the record doesn't answer is no refusal.
 * @param {Readonly<Declaration>} decl
 * @param {FactsLike|null|undefined} facts
 * @param {{ crisisScoped?: boolean, ctx?: Record<string, unknown> }} [options]
 * @returns {{ admitted: boolean, refused: string[] }}
 */
export function declarationAdmits(decl, facts, options = {}) {
  /** @type {string[]} */ const refused = [];
  for (const a of decl.needs) {
    const held = atomHolds(a, facts, options.ctx);
    if (held !== true && !(held === undefined && FACT_DIMENSIONS[parseAtom(a)?.dimension ?? '']?.oldLineStands)) refused.push(a);
  }
  for (const a of decl.excludes) if (atomHolds(a, facts, options.ctx) !== false) refused.push(`no ${a}`);
  if (crisisAdmits(decl.crisis, facts, options) !== true) refused.push(decl.crisis.length ? `crisis: ${decl.crisis.join(', ')}` : 'crisis: calm');
  return { admitted: refused.length === 0, refused };
}
