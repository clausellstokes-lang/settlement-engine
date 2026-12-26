/**
 * domain/display/stateProse/economyStateProse.js — LANE P: THE ECONOMY DESK.
 *
 * The reference desk. Four corpus blocks, four rendered surfaces, and the shape every
 * other desk copies:
 *
 *   DS-ECO-1  Economics › Prosperity header — the rung read AGAINST the approach
 *   DS-ECO-8  LADDER › the prosperity rung read on its own
 *   DS-ECO-2  Economics › the food and season tiles
 *   DS-ECO-9  LADDER › the food-security rung, and the two blockade states
 *   DS-ECO-12 Economics › the commercial profile — how the town earns, and what it trades
 *   DS-ECO-6  Economics › the shadow economy, by capture tier
 *   DS-ECO-3  Economics › the LIVE trade-flow drift, read against trade dependency
 *   DS-ECO-10 Economics › the export posture (DESK-ECON2)
 *   DS-ECO-11 Resources › the ground, the strengths, the worth and the workings (DESK-ECON2)
 *   DS-SUP-3  Services › the tier-expected catalog and its absences (DESK-ECON2)
 *
 * ── WHAT THIS DESK DELIBERATELY DOES NOT SERVE, AND THE MEASUREMENT ──────────────────
 * DS-ECO-5, DS-SUP-1 and DS-SUP-2 are the SUPPLY-CHAIN family, and all three are DARK for
 * one measured reason rather than three: `{chain}`, `{resource}` and `{good}` are declared
 * `bare-common` in §0c, and the only producer for them on those blocks is
 * `economicState.activeChains[]`, whose `label`, `resource` and `outputs` are TITLE-CASED
 * DISPLAY strings. Measured over 24 generated settlements: `{chain}` conformant 0 of 318,
 * `{resource}` 0 of 123, `{good}` 0 of 314. Thirty-eight of this leaf's variants name
 * `{chain}` and every one of them is unreachable while that holds. The same fact darkens
 * `{good}` on the blocks this desk DOES serve: `leadingGoodNoun` fills 0 of 48 generated
 * settlements, because all 99 distinct export labels the generator writes are capitalised.
 * THE ONE ACT THAT LIGHTS THEM is the §0c-3 act applied to those slots — either an authored
 * bare-common form per canonical token, or an annex ruling that the slot's shape is wrong —
 * and both are reader-facing word decisions, so neither is a wiring lane's.
 * DS-ECO-4 and DS-ECO-7 are dark for their own reasons; see the receipt and the mount
 * registry's dark half.
 *
 * ── DS-ECO-12: THREE LENSES AT ONE POSITION (the DS-POW-1 shape, not an exception) ────
 * DS-ECO-12 is one block over one record — `economicState`'s commercial identity — read
 * through three lenses: the INCOME CONCENTRATION, the CRIMINAL LINE, and the OUTWARD /
 * INWARD trade read. One position draws all three, because the C3 law is one SENTENCE
 * RUNG per block per page-set and a second mount would be the same block speaking twice.
 * `power.criminalUnderside` already draws three lenses at one position for exactly this
 * reason; this is that shape, not a new one.
 *
 * ⚠ THE CRIMINAL LENS IS `dm-only` IN THE CORPUS, ALL FIVE VARIANTS. It therefore draws
 * NOTHING on a player's page, by law 2 of the kernel, and that is the intended reading
 * rather than a dead lens: a player's dossier must be byte-identical over a town with an
 * underworld and a town without one. It reaches a reader through the DM's own audience,
 * which the caller supplies — so a desk called with no audience can never draw it.
 *
 * ── WHAT A DESK IS RESPONSIBLE FOR ───────────────────────────────────────────────────
 *
 * A desk maps LIVE STATE to a POOL KEY, and nothing else. It does not select prose (the
 * kernel draws), it does not compose sections (the panel does), and it never derives a
 * number a canonical reader already owns — `deriveFoodBalance` and `deriveGranaryOutlook`
 * stay the view model's, and their readings arrive here as arguments. A second
 * derivation of the same fact is a fork that drifts, and this file would be the place it
 * started.
 *
 * ── R-DST-A, HELD ────────────────────────────────────────────────────────────────────
 * A SURFACE block frames a section; a LADDER block reads a band value. A composed page
 * draws at most one of each and never both about the same fact. So the prosperity HEADER
 * takes DS-ECO-1 (rung × approach) and the economy TILE takes DS-ECO-8 (the rung alone) —
 * the census's own pairing, and the reason the two blocks are non-redundant.
 *
 * ── R-DST-B, THE FILE'S CENTRAL LAW, HELD BY THE CORPUS AND NOT BY THIS FILE ──────────
 * A prosperity rung is a DERIVED READING with no provenance trail, so no variant in
 * these pools carries a historical clause and this desk supplies no cause. Where a cause
 * exists it belongs to a JOIN family and comes through causalDossierProse.js, which
 * renders only joins with records behind them.
 *
 * ── §0d, THE DIGIT BAN ───────────────────────────────────────────────────────────────
 * The tile keeps its `Deficit 12% of need`; the prose bands the same fact. Nothing this
 * desk puts in a slot is ever a figure, and the kernel rejects a numeric fill outright.
 *
 * @enforced-by tests/domain/economyStateProseDesk.test.js
 */
import { strengthsShown } from '../strengthsShown.js';
import { prosperityRank } from '../../../data/constants.js';
import { compareCodepoint } from '../../deterministicSort.js'; import { LEANING_SHARE } from '../../magicReliance.js';
import { DOSSIER_STATE_PROSE_ECONOMY } from '../../../data/dossierStateProse/economy.generated.js';
import { composeStateProse } from './composeStateProse.js';
import { economyStateProseCandidates } from './economyStateProseCandidates.js';
import { legibilityRung } from './legibilityRung.js';
import { COMPLEXITY_LABEL } from '../labelBands.js';
import { wallsAnswered } from '../../defense/defenseFacts.js';
import { crisisAnswered } from '../../crisis/crisisFacts.js';
import { factsAnswered } from '../../facts/factsAnswered.js';
import { isLiveInstitution } from '../../institutions/institutionRoster.js';
import { isSizeRelativeFortune } from '../../fortune/fortuneLaw.js';

/**
 * The desk's corpus, typed at the import boundary. The generated leaves stay PURE DATA
 * with no import of any kind — including a JSDoc type import, which would couple
 * src/data to a domain module path — so the shape assertion lives here, once, where the
 * reader that depends on it can be read beside it.
 * @type {import('./stateProseKernel.js').StateProseCorpus}
 */
const CORPUS = /** @type {import('./stateProseKernel.js').StateProseCorpus} */ (
  /** @type {unknown} */ (DOSSIER_STATE_PROSE_ECONOMY)
);

/**
 * The narrow slice of a settlement this desk reads. Declared rather than cast: the
 * any-cast ratchet is right that a desk which types its input `any` has given up the
 * one check that would catch a renamed field, and every field below is a real read.
 * @typedef {object} FoodSecurityView
 * @property {string} [label]
 * @property {{blockaded?: unknown, blockadeBypass?: unknown}|null} [stockpile]
 * @property {unknown} [activeChainsCount]
 * @property {{type?: unknown}|null} [prosperityMod]
 * @property {{band?: unknown, failedSource?: unknown, famineCutPct?: unknown, normalImportPct?: unknown,
 *   magicPct?: unknown, foodSources?: unknown}|null} [foodRecord]
 */
/**
 * @typedef {object} IncomeSourceView
 * @property {unknown} [percentage]
 * @property {unknown} [isCriminal]
 */
/**
 * @typedef {object} EconomicStateView
 * @property {string|{tier?: string}} [prosperity]
 * @property {string} [tradeAccess]
 * @property {string} [economicComplexity]
 * @property {FoodSecurityView|null} [foodSecurity]
 * @property {ReadonlyArray<IncomeSourceView>} [incomeSources]
 * @property {ReadonlyArray<unknown>} [primaryExports]
 * @property {ReadonlyArray<unknown>} [primaryImports]
 * @property {ReadonlyArray<unknown>} [localProduction]
 * @property {unknown} [isEntrepot]
 * @property {ReadonlyArray<{upstreamWeak?: unknown}>} [activeChains]
 * @property {{blackMarketCapture?: unknown, flags?: {arcaneBlackMarket?: unknown, theocraticEconomy?: unknown}|null,
 *   compound?: {religionInfluence?: unknown, magicInfluence?: unknown}|null}|null} [safetyProfile]
 */
/**
 * One row of `resourceAnalysis.exploitation.*`, as the resource generator writes it.
 * @typedef {object} ExploitationRow
 * @property {string} [rawResource]
 * @property {string} [exportValue]
 * @property {ReadonlyArray<string>} [processingInstitutions]
 * @property {ReadonlyArray<string>} [finalProducts]
 */
/** @typedef {'unexploited'|'partiallyExploited'|'fullyExploited'} ExploitationBucket */
/**
 * @typedef {object} ResourceAnalysisView
 * @property {string} [terrain]
 * @property {string} [error]
 * @property {string} [strategicValue]
 * @property {ReadonlyArray<string>} [economicStrengths]
 * @property {{unexploited?: ReadonlyArray<ExploitationRow>,
 *   partiallyExploited?: ReadonlyArray<ExploitationRow>,
 *   fullyExploited?: ReadonlyArray<ExploitationRow>}|null} [exploitation]
 * @property {ReadonlyArray<{condition?: unknown, recoveryMode?: unknown, label?: unknown}>} [resourceConditions]
 * @property {{critical?: unknown, reasons?: Record<string, unknown>|null}|null} [imports]
 */
/**
 * @typedef {object} EconomyDeskSettlement
 * @property {string} [name]
 * @property {EconomicStateView|null} [economicState]
 * @property {{metrics?: {tradeAccess?: string}|null}|null} [economicViability]
 * @property {ResourceAnalysisView|null} [resourceAnalysis]
 * @property {{terrainType?: string}|null} [config]
 * @property {string} [tier]
 * @property {ReadonlyArray<{name?: unknown, facets?: {clandestine?: unknown, subterranean?: unknown}|null}>} [institutions]
 */
/**
 * The two canonical derived readings, as the view model returns them.
 * @typedef {object} FoodBalanceView
 * @property {unknown} [available]
 * @property {unknown} [deficit]
 * @property {unknown} [surplus]
 * @property {string} [display]
 * @property {string} [detail]
 */
/**
 * @typedef {object} GranaryOutlookView
 * @property {unknown} [available]
 * @property {string|null} [band]
 * @property {string|null} [season]
 */

/**
 * `tradeAccess` → the `{access}` fill: a BARE noun, the shape §0c declares for this slot.
 *
 * `isolated` HAS NO FILL, deliberately and per the annex: a town nothing reaches has no
 * approach to name, so every variant needing `{access}` becomes ineligible on it and the
 * pool degrades to the variants that never needed one. This is the anchored-liveness law
 * doing its work on a real enum rather than on a missing record.
 * @type {Readonly<Record<string, string>>}
 */
export const ACCESS_NOUN = Object.freeze({
  road: 'road',
  river: 'river',
  port: 'port',
  crossroads: 'crossroads',
  mountain_pass: 'pass',
});

/**
 * `economicComplexity` → the `{complexity}` fill: a BARE common-noun phrase (§0c-3, CLOSED
 * 2026-09-05). THE WORDS ARE THE CHAIR'S, authored against the eleven producer values and
 * transcribed here byte-for-byte; the owner's veto is open by name.
 *
 * WHY A TABLE AND NOT A TRANSFORM. `deriveEconomicComplexity` emits eleven TITLE-CASED
 * display strings, five of them em-dashed glosses, and §0c-3 refused both mechanical routes
 * on evidence: lower-casing yields *"a agricultural surplus with trade links"*, and
 * splitting at the em dash yields adjectives (*highly diversified*, *concentrated*) that no
 * seam can take. So the vocabulary is AUTHORED, and this is its one home.
 *
 * KEYED ON THE PRODUCER'S OWN STRING, TAKEN FROM `labelBands.js`'s `COMPLEXITY_LABEL`
 * RATHER THAN TRANSCRIBED A SECOND TIME. That leaf already had to name all eleven for
 * `COMPLEXITY_BAND_BY_LABEL`, and two independent transcriptions of eleven authored strings
 * are the duplicated-constant hazard in its exact shape: a re-wording of one producer label
 * desynchronises them silently, each side still passing its own totality arm. It stays a
 * DOMAIN leaf read and not a generator read, for this file's own reason recorded below.
 * The key rule itself is unchanged, and is this file's own label-trap rule applied to
 * the one case where the producer HAS no token: `economicState.economicComplexity` is the
 * display string and there is no coarser enum behind it, so the string IS the canonical
 * value. The desk test imports `deriveEconomicComplexity`, exhausts its input space, and
 * asserts this map TOTAL IN BOTH DIRECTIONS — every producer value has a fill and every
 * fill has a producer — so a branch added to the producer reds here rather than going
 * silently prose-less. The desk does NOT import the generator: a display leaf that reached
 * into src/generators would drag the economy generator into every tab chunk that draws.
 *
 * EVERY PHRASE BEGINS WITH A CONSONANT (the seams say both *"a {complexity}"* and
 * *"the {complexity}"*), has a singular head noun (*"the {complexity} keeps"*), and names no
 * place, people or creed. The map is INJECTIVE, so a reader can tell the eleven rungs apart.
 * @type {Readonly<Record<string, string>>}
 */
export const COMPLEXITY_NOUN = Object.freeze({
  [COMPLEXITY_LABEL.HIGHLY_DIVERSIFIED]: 'spread of trades',
  [COMPLEXITY_LABEL.DIVERSIFIED]: 'broad base of trades',
  [COMPLEXITY_LABEL.CONCENTRATED]: 'handful of trades',
  [COMPLEXITY_LABEL.MARKET_ECONOMY]: 'market trade',
  [COMPLEXITY_LABEL.SPECIALIZED]: 'specialist trade',
  [COMPLEXITY_LABEL.LIMITED]: 'narrow trade',
  [COMPLEXITY_LABEL.MIXED]: 'mix of field and market',
  [COMPLEXITY_LABEL.AGRICULTURAL]: 'surplus farm trade',
  [COMPLEXITY_LABEL.MINOR_SURPLUS]: 'small farm surplus',
  [COMPLEXITY_LABEL.SURPLUS]: 'farm surplus',
  [COMPLEXITY_LABEL.SUBSISTENCE]: 'subsistence living',
});

/**
 * THE SHAPES THIS DESK BELIEVES ITS SLOTS HAVE, mirroring §0c's Shape column.
 *
 * The ANNEX is the authority and this is a checked mirror, not a second home: the
 * projection contract test asserts this map equals the register parsed out of the annexes,
 * slot for slot, so a desk that drifts from the corpus reds rather than rendering. A
 * runtime module cannot read markdown, and the alternative — no declaration at all — is
 * exactly the hole `{access}` fell through.
 * @type {Readonly<Record<string, string>>}
 */
export const SLOT_FILL_SHAPES = Object.freeze({
  settlement: 'proper',
  access: 'bare-common',
  complexity: 'bare-common',
  season: 'bare-common',
  good: 'bare-common',
  resource: 'bare-common',
  institution: 'proper',
});

/**
 * Every LITERAL fill table this desk owns, by the slot it fills. The guard walks this
 * directory, treats every exported string map as a candidate fill table, and refuses one
 * that is not declared here — so the next desk cannot land a table the shape check has
 * never seen, which is how a one-table check becomes a one-of-six check.
 * @type {Readonly<Record<string, Readonly<Record<string, string>>>>}
 */
export const SLOT_FILL_TABLES = Object.freeze({
  access: ACCESS_NOUN,
  complexity: COMPLEXITY_NOUN,
});

// RULING 122-B-2 (F7): the bare-common and proper fills live in the leaf `display/criticalImportRow.js` (so the scarcity
// tension's helper reads the critical import without carrying this desk); this desk imports them back.
import { resourceDisplayName } from '../resourceDisplayName.js';
import { bareCommonFill, properFill, criticalImportRow, TERRAIN_ONLY_RE, slashInProse } from '../criticalImportRow.js';

/**
 * A `bare-common` fill that must also take a SINGULAR verb and a singular pronoun.
 *
 * ⛔ FOUND IN THE RENDERED SENTENCE, NOT IN REASONING, AND IT IS THE REASON THIS EXISTS.
 * Every `{resource}` seam in DS-ECO-11 was authored around a mass noun — *"The {resource}
 * SITS at the edge…"*, *"…can point at the {resource}, and nobody in this town is working
 * IT"*, *"A stranger who knows what {resource} FETCHES elsewhere"* — and
 * `exploitation[].rawResource` writes plurals beside its mass nouns. The first render over
 * real settlements printed *"The animal hides sits at the edge of being worth a great deal"*
 * and *"point at the medicinal herbs, and nobody in this town is working it"*: fluent,
 * grammatical-looking, and wrong about number in front of a reader.
 *
 * THE SCREEN IS A TRAILING `s`, AND ITS REACH IS STATED RATHER THAN ASSUMED. Measured over
 * 48 generated settlements, `rawResource` takes 13 shape-conformant values: `medicinal
 * herbs`, `gemstones` and `animal hides` end in `s` and are the three plurals; the other ten
 * (`timber`, `glass sand`, `fish`, `iron ore`, `grain`, `clay`, `wool`, `livestock`,
 * `stone`, `gold/silver ore`) do not. So over the shipped vocabulary the screen is exact.
 * It is a HEURISTIC beyond that vocabulary and would also refuse a mass noun ending in `s`
 * (`grass`, `moss`) — which is the SAFE direction: a refusal is silence under anchored
 * liveness, and the alternative is a false sentence. A producer that adds one of those reds
 * nothing and costs one variant; a producer that adds a plural is caught.
 *
 * THE OTHER HALF OF THE FINDING IS THE CORPUS'S AND IS RAISED, NOT PATCHED: four of
 * DS-ECO-11's `{resource}` variants could be authored number-neutral, at which point this
 * screen could go. That is a reader-facing word decision and not a wiring lane's.
 * @param {string|undefined} value
 * @returns {string|undefined}
 */
function singularBareCommonFill(value) {
  const fill = bareCommonFill(value);
  if (!fill) return undefined;
  return /s$/i.test(fill) ? undefined : fill;
}


/** The two approaches DS-ECO-1 calls narrow. */
const NARROW_ACCESS = Object.freeze(['isolated', 'mountain_pass']);

/**
 * DS-ECO-1's five combinations, by rung band and approach width.
 *
 * JUDGMENT (vetoable): the annex names the bands — "a high rung", "the middle rungs", "a
 * low rung" — and leaves the cut to the implementer. The cut here is
 * low = Subsistence/Struggling/Poor · middle = Moderate/Comfortable · high =
 * Prosperous/Wealthy, chosen because the annex says "the middle rungs" in the plural and
 * because C3's variants ("manages", "a thin margin", "nothing striking in either
 * direction") read as Moderate and Comfortable rather than as Moderate alone. Say
 * "veto" to move it.
 */
const HIGH_RUNG_FROM = 5;
const LOW_RUNG_TO = 2;

/** @param {unknown} value @returns {string} */
function text(value) {
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * The DS-ECO-1 pool key for a rung and an approach, or null when the rung is unknown —
 * an unrecognised prosperity spelling must render NOTHING rather than fall into a band.
 * @param {number} rank
 * @param {string} access
 * @returns {string|null}
 */
export function prosperityHeaderPoolKey(rank, access) {
  if (rank < 0) return null;
  const narrow = NARROW_ACCESS.includes(access);
  if (rank >= HIGH_RUNG_FROM) {
    return narrow
      ? 'COMBINATION C2: a high rung on a narrow approach (isolated / mountain_pass)'
      : 'COMBINATION C1: a high rung on a working approach';
  }
  if (rank <= LOW_RUNG_TO) {
    return narrow
      ? 'COMBINATION C5: a low rung on a narrow approach'
      : 'COMBINATION C4: a low rung on a working approach';
  }
  return 'COMBINATION C3: the middle rungs';
}

/**
 * DS-ECO-9's pool key. The blockade states OVERRIDE the ladder: a blockaded town's food
 * story is the blockade, and the rung underneath it is the wrong sentence to tell.
 * @param {unknown} foodSecurityLabel
 * @param {{blockaded?: unknown, blockadeBypass?: unknown}|null|undefined} stockpile
 * @returns {string|null}
 */
export function foodSecurityPoolKey(foodSecurityLabel, stockpile) {
  if (stockpile?.blockadeBypass) return 'BLOCKADE BYPASSED';
  if (stockpile?.blockaded) return 'BLOCKADED';
  const label = text(foodSecurityLabel);
  if (!label) return null;
  const key = label.toUpperCase();
  return CORPUS['DS-ECO-9'].pools[key] ? key : null;
}

/**
 * DS-ECO-2's food-tile key from the canonical food balance. `available: false` means the
 * tile itself does not render, and R-DST-K says the absence of a surface is the absence
 * of a sentence.
 * @param {{available?: unknown, deficit?: unknown, surplus?: unknown}|null|undefined} foodBalance
 * @returns {string|null}
 */
export function foodTilePoolKey(foodBalance) {
  if (!foodBalance?.available) return null;
  if (Number(foodBalance.deficit) > 0) return 'FOOD: deficit';
  if (Number(foodBalance.surplus) > 0) return 'FOOD: surplus';
  return 'FOOD: balanced';
}

/**
 * DS-ECO-2's granary key. Seasons off ⇒ no tile ⇒ no sentence (R-DST-K).
 * @param {{available?: unknown, band?: unknown}|null|undefined} granaryOutlook
 * @returns {string|null}
 */
export function granaryPoolKey(granaryOutlook) {
  if (!granaryOutlook?.available) return null;
  const band = text(granaryOutlook.band);
  return band ? `GRANARY: ${band}` : null;
}

/**
 * DS-ECO-12's income-concentration bands.
 *
 * JUDGMENT (vetoable). The annex names the three states in words — "one source carries
 * the town", "two or three sources between them", "a broad spread, no leader" — and
 * leaves the cut to the implementer. The cut here reads the LEADER'S SHARE, because that
 * is what every variant in the three pools is actually about: C1's ledger line says "well
 * past half", C2's says "no one of them could carry the town alone", C3's says "nothing
 * earns a real portion of the whole". Say "veto" to move either number.
 */
const SOLE_EARNER_FROM = 50;
const LEADER_FROM = 20;

/** @param {unknown} value @returns {number} */
function share(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/**
 * DS-ECO-12 lens A — how concentrated the town's earnings are. Null on a settlement with
 * no income roster at all: an unrecorded income mix is silence, not "a broad spread",
 * which would be a fail-soft default wearing a reading's clothes.
 * @param {ReadonlyArray<{percentage?: unknown, isCriminal?: unknown}>|null|undefined} incomeSources
 * @returns {string|null}
 */
export function incomeMixPoolKey(incomeSources) {
  if (!Array.isArray(incomeSources) || incomeSources.length === 0) return null;
  const leader = incomeSources.reduce((best, row) => Math.max(best, share(row?.percentage)), 0);
  if (leader >= SOLE_EARNER_FROM) return 'INCOME MIX: one source carries the town';
  if (leader >= LEADER_FROM) return 'INCOME MIX: two or three sources between them';
  return 'INCOME MIX: a broad spread, no leader';
}

/**
 * DS-ECO-12 lens B — the criminal line, when the roster carries one.
 *
 * Keyed on the record's own `isCriminal` FLAG, never on the source LABEL. The generator
 * spells that line five different ways ("Criminal Syndicate Revenue", "Thieves' Guild
 * Revenue", "Smuggling Network Revenue", "Shadow Economy (untaxed)", "Black Market
 * Revenue"), so a label route would drop four of five and do it without an error
 * anywhere — the label trap, one layer up from the value.
 *
 * "LEADS" means the criminal line is the largest single earner, which is what the pool's
 * own variants say ("The largest single earner at {settlement} is the one that is not
 * written down"). A tie is NOT a lead: the strict comparison is deliberate, because a
 * criminal line level with a lawful one is the "present" reading, not the "leads" one.
 * @param {ReadonlyArray<{percentage?: unknown, isCriminal?: unknown}>|null|undefined} incomeSources
 * @returns {string|null}
 */
export function criminalIncomePoolKey(incomeSources) {
  if (!Array.isArray(incomeSources)) return null;
  const criminal = incomeSources.filter((row) => row?.isCriminal);
  if (criminal.length === 0) return null;
  const dirtiest = criminal.reduce((best, row) => Math.max(best, share(row?.percentage)), 0);
  const cleanest = incomeSources
    .filter((row) => !row?.isCriminal)
    .reduce((best, row) => Math.max(best, share(row?.percentage)), 0);
  return dirtiest > cleanest
    ? 'INCOME MIX: the criminal line leads'
    : 'INCOME MIX: a criminal line is present';
}

/**
 * DS-ECO-12 lens C — the OUTWARD / INWARD read, as a total partition of the
 * (exports, imports) cross with the entrepôt override on top.
 *
 *   entrepôt with transit goods marked   → the transit pool
 *   nothing out, something in            → imports only, nothing outward
 *   nothing out, nothing in              → no significant exports
 *   something out, something in          → both present
 *   something out, nothing in            → local production listed, IF there is local
 *                                          production to point at
 *
 * THE ONE HOLE, DECLARED RATHER THAN FILLED. A town that exports, imports nothing and
 * lists no local production has NO pool in this block, and this returns null. The corpus
 * authored five states and that is the sixth; routing it into "local production listed"
 * would print "a good portion of what the town consumes is made inside its own walls"
 * over a settlement with no recorded local production, which is a sentence with no
 * evidence under it. Silence is R-DST-K and is the true statement here.
 *
 * The transit marker is the generator's own ` (transit)` suffix
 * (`economicState.js` builds it), not a re-derivation of entrepôt status from the route.
 * @param {{primaryExports?: unknown, primaryImports?: unknown, localProduction?: unknown,
 *   isEntrepot?: unknown}|null|undefined} eco
 * @returns {string|null}
 */
export function tradeProfilePoolKey(eco) {
  // NO RECORD IS NOT AN EMPTY RECORD, and the difference is the whole of law 2. A
  // settlement whose economicState carries none of the three trade rosters has not been
  // measured as trading nothing — it has not been measured. Reading that as "no
  // significant exports" would print a confident sentence about a town off the back of an
  // absent field, which is the fail-soft default this subsystem exists to refuse. An
  // EMPTY array is a real reading and keeps its pool.
  if (!Array.isArray(eco?.primaryExports) && !Array.isArray(eco?.primaryImports)
    && !Array.isArray(eco?.localProduction)) return null;
  const exports_ = Array.isArray(eco?.primaryExports) ? eco.primaryExports : [];
  const imports_ = Array.isArray(eco?.primaryImports) ? eco.primaryImports : [];
  const local = Array.isArray(eco?.localProduction) ? eco.localProduction : [];
  const transit = exports_.some((good) => typeof good === 'string' && good.includes('(transit)'));
  if (eco?.isEntrepot && transit) {
    return 'TRADE PROFILE: isEntrepot, transit goods marked among the exports';
  }
  if (exports_.length === 0) {
    return imports_.length > 0
      ? 'TRADE PROFILE: imports only, nothing outward'
      : 'TRADE PROFILE: no significant exports';
  }
  if (imports_.length > 0) return 'TRADE PROFILE: exports and imports both present';
  return local.length > 0 ? 'TRADE PROFILE: local production listed' : null;
}

/**
 * DS-ECO-6's capture tiers. THE NUMBERS ARE THE ANNEX'S OWN, spelled in the pool keys
 * themselves (`≥30`, `≥15`, `≥3`), so there is no implementer's cut to veto here — only a
 * transcription, and the desk test walks 0..100 against the corpus to prove it is faithful.
 *
 * BELOW THREE IS NOT A TIER, IT IS NO SURFACE. `EconomicsTab` renders no Shadow Economy
 * section under 3 % capture, and R-DST-K says the absence of a surface is the absence of a
 * sentence — so this returns null there rather than reaching for the minor pool.
 *
 * A MISSING `blackMarketCapture` IS ALSO NULL, and that is the sharper of the two. A
 * settlement with no safety profile has not been measured as having no shadow economy; it
 * has not been measured. `Number(undefined)` is NaN and every comparison against it is
 * false, so a bare ladder would have fallen through to null by luck rather than by
 * decision — this says it out loud so a later `|| 0` cannot quietly turn "unmeasured" into
 * "clean".
 *
 * A SMALL FIGURE THAT IS A LARGE PLACE (ROUND 2, trade 8): where the row of crime stands among the first three of the incomes the page prints, and above
 * another that earns, the trade is not "small" beside them: it is told by the pool of a good part. The place is asked, not the figure.
 * @param {{blackMarketCapture?: unknown}|null|undefined} safetyProfile
 * @param {boolean} [amongFirst] `shadowAmongTheFirst` of the incomes as printed
 * @returns {string|null}
 */
export function shadowEconomyPoolKey(safetyProfile, amongFirst = false) {
  const capture = Number(safetyProfile?.blackMarketCapture);
  if (!Number.isFinite(capture)) return null;
  if (capture >= 30) return 'TIER: a large share off the books (≥30)';
  if (capture >= 15 || (capture >= 3 && amongFirst)) return 'TIER: significant off-book activity (≥15)';
  if (capture >= 3) return 'TIER: minor shadow activity (≥3)';
  return null;
}

/**
 * DS-ECO-6's two compound-flag lenses (W1 ECO, construction C1 and C2, 2026-11-07). Each pool
 * is said ONLY when its flag is true on the stored safety profile (R-W1: a fact worth saying
 * only when it is not the default is said only then); a false or missing flag is silence.
 * @param {{arcaneBlackMarket?: unknown}|null|undefined} flags `safetyProfile.flags`
 * @returns {string|null}
 */
export function arcaneMarketPoolKey(flags) {
  return flags?.arcaneBlackMarket === true ? 'FLAG: arcaneBlackMarket' : null;
}

/**
 * @param {{theocraticEconomy?: unknown}|null|undefined} flags `safetyProfile.flags`
 * @returns {string|null}
 */
export function theocraticEconomyPoolKey(flags) {
  return flags?.theocraticEconomy === true ? 'FLAG: theocraticEconomy' : null;
}

/**
 * DS-ECO-6's hidden house (construction C14): the FIRST named house on the roster whose facets
 * mark it underground or clandestine. The economy half only: the siege half of these facets
 * (DS-WAR-5) reads `clandestineFacet.js` under worldPulse and is SIMULATION, deferred.
 * @param {ReadonlyArray<{name?: unknown, facets?: {clandestine?: unknown, subterranean?: unknown}|null}>|null|undefined} institutions
 * @returns {{name?: unknown, facets?: {clandestine?: unknown, subterranean?: unknown}|null}|null}
 */
export function hiddenHouseRow(institutions) {
  if (!Array.isArray(institutions)) return null;
  // A ruined house is never spoken as standing (the ruin-filter roster's law; MERGE-WAVE, the chair's ruling
  // on W1 ECO's 725b62eb5): only a LIVE hidden house keys the lens.
  return institutions.find((row) => isLiveInstitution(row) && properFill(text(row?.name))
    && (row?.facets?.subterranean || row?.facets?.clandestine)) || null;
}

/**
 * The hidden house's pool. Underground outranks clandestine because it is the facet a visitor
 * can see evidence of (a cellar door, a tunnel); a house carrying both takes the underground pool.
 * @param {{facets?: {clandestine?: unknown, subterranean?: unknown}|null}|null} row
 * @returns {string|null}
 */
export function hiddenHousePoolKey(row) {
  if (row?.facets?.subterranean) return 'FACET: an underground house';
  if (row?.facets?.clandestine) return 'FACET: a clandestine house';
  return null;
}

/**
 * The food-source words the DS-ECO-9 seams take (`the {good} failed`, `lives off its {good}`),
 * by the food record's own source token. PRIVATE: a pool's slot words, not a fill table any
 * other block shares; the same five tokens the food record declares (`FoodRecord.foodSources`).
 * @type {Readonly<Record<string, string>>}
 */
const FOOD_SOURCE_WORDS = Object.freeze({
  grain: 'grain harvest', livestock: 'livestock', fish: 'fishing', mill: 'mill', game: 'hunting',
});

/** The famine cut, banded: at or past this share of the harvest the pool says "most". */
const FAMINE_MOST_FROM = 50;

/**
 * DS-ECO-9's famine-source lens (construction C3): only on the famine band and only when the
 * record names the source the famine failed. The cut is a BAND in the pool key, never a figure.
 * ROUND 2, wealth: a source that never gave most of the food took no "most" with it, whatever the cut on the whole of it was.
 * @param {{band?: unknown, failedSource?: unknown, famineCutPct?: unknown}|null|undefined} foodRecord
 * @param {boolean} [minor] the source that failed is not the one that gives most (`foodByYield.js :: minorSourceFailedOf`)
 * @returns {string|null}
 */
export function famineSourcePoolKey(foodRecord, minor = false) {
  if (text(foodRecord?.band) !== 'famine') return null;
  if (!FOOD_SOURCE_WORDS[text(foodRecord?.failedSource)]) return null;
  return !minor && share(foodRecord?.famineCutPct) >= FAMINE_MOST_FROM
    ? 'ACTIVE FAMINE: the failed source, most of the harvest'
    : 'ACTIVE FAMINE: the failed source, part of the harvest';
}

/** The ordinary-supply share at which "much of it is brought in" is worth saying. */
const BROUGHT_IN_FROM = 20;

/**
 * DS-ECO-9's how-the-need-is-met lens (construction C4). Magic first: a share a place leans on (`magicReliance.js ::
 * LEANING_SHARE`) is the rarer and more telling fact; less than that would be missed by nobody, and is not said here. The brought-in pool is withheld where the food-security rung is
 * already IMPORT-DEPENDENT, because that rung's own pool says the same thing (one fact, one
 * sentence at one position).
 * @param {{normalImportPct?: unknown, magicPct?: unknown}|null|undefined} foodRecord
 * @param {string|null} securityKey the DS-ECO-9 rung key drawn beside it
 * @returns {string|null}
 */
export function foodMeansPoolKey(foodRecord, securityKey) {
  if (!foodRecord) return null;
  if (share(foodRecord.magicPct) >= LEANING_SHARE * 100) return 'HOW THE NEED IS MET: part of it by magic';
  if (share(foodRecord.normalImportPct) >= BROUGHT_IN_FROM && securityKey !== 'IMPORT-DEPENDENT') {
    return 'HOW THE NEED IS MET: much of it brought in';
  }
  return null;
}

/**
 * DS-ECO-9's food-sources lens (constructions C5 and C11): the food record's own source list
 * (FOOD-3, the truth `activeChainsCount` now derives from), largest first. An empty list, or
 * a leading source with no seam word, is silence.
 * @param {unknown} foodSources `foodRecord.foodSources`
 * @returns {string|null}
 */
export function foodSourcesPoolKey(foodSources) {
  if (!Array.isArray(foodSources) || foodSources.length === 0) return null;
  if (!FOOD_SOURCE_WORDS[text(foodSources[0])]) return null;
  if (foodSources.length === 1) return 'FOOD SOURCES: one source';
  return foodSources.length >= 4 ? 'FOOD SOURCES: four or more' : 'FOOD SOURCES: several, the largest named';
}

/**
 * DS-ECO-8's food-and-prosperity lens (construction C12), keyed on the coupled food field's
 * own type token (`foodSecurity.prosperityMod.type`); null when the food record lays no
 * modifier on prosperity. The reason string is the generator's and is never restated.
 * @param {{type?: unknown}|null|undefined} prosperityMod
 * @returns {string|null}
 */
export function foodProsperityPoolKey(prosperityMod) {
  const type = text(prosperityMod?.type);
  if (type === 'cap') return 'FOOD AND PROSPERITY: hunger holds the town down';
  if (type === 'penalty') return 'FOOD AND PROSPERITY: the cost of food weighs on the town';
  if (type === 'bonus') return 'FOOD AND PROSPERITY: full stores lift the town';
  return null;
}

/**
 * DS-ECO-11's resource condition (constructions C7 and C8): the first resource the analysis
 * marks `depleted` with a recovery mode the corpus speaks to and a label that fills `{resource}`
 * in bare-common form (the seams are number-neutral).
 * @param {ReadonlyArray<{condition?: unknown, recoveryMode?: unknown, label?: unknown}>|null|undefined} conditions
 * @returns {{condition?: unknown, recoveryMode?: unknown, label?: unknown}|null}
 */
export function depletedResourceRow(conditions) {
  if (!Array.isArray(conditions)) return null;
  return conditions.find((row) => text(row?.condition) === 'depleted'
    && ['natural', 'manual'].includes(text(row?.recoveryMode))
    && !!bareCommonFill(text(row?.label).toLowerCase())) || null;
}

/**
 * The depleted resource's pool, by its recovery mode.
 * @param {{condition?: unknown, recoveryMode?: unknown}|null} row
 * @returns {string|null}
 */
export function resourceConditionPoolKey(row) {
  if (text(row?.condition) !== 'depleted') return null;
  if (text(row?.recoveryMode) === 'natural') return 'RESOURCE CONDITION: worked out, recovers in time';
  if (text(row?.recoveryMode) === 'manual') return 'RESOURCE CONDITION: worked out, recovers only with work';
  return null;
}


// DS-ECO-12's critical import (construction C6): `criticalImportRow` is the leaf's (imported above), exported here by its name.
export { criticalImportRow };

/**
 * The critical import's pool, by the form of its reason.
 * @param {{reason?: string, institution?: string}|null} row
 * @returns {string|null}
 */
export function criticalImportPoolKey(row) {
  if (row?.institution) return 'CRITICAL IMPORT: a house needs what the land lacks';
  if (TERRAIN_ONLY_RE.test(text(row?.reason))) return 'CRITICAL IMPORT: the land cannot give it';
  return null;
}

/** The influence score (0..100) at which faith or magic is said to weigh on the town's money. */
const INFLUENCE_WEIGHS_FROM = 60;

/**
 * The score of magic rests on what the world allows; it weighs on a place's dealings only where much of it is at hand.
 * @param {string|null} key @param {unknown} settlement @returns {string|null}
 */
const weighsHere = (key, settlement) => (key?.endsWith('the practice of magic') && magicAtHandOf(settlement) !== 'plenty' ? null : key);

/**
 * DS-ECO-12's income-weight lens (construction C10): the compound's religion and magic
 * influence scores, read where the income lines rest on them. Faith first when both weigh.
 * @param {{religionInfluence?: unknown, magicInfluence?: unknown}|null|undefined} compound
 * @returns {string|null}
 */
export function incomeWeightPoolKey(compound) {
  if (share(compound?.religionInfluence) >= INFLUENCE_WEIGHS_FROM) return 'INCOME WEIGHT: the religious houses';
  if (share(compound?.magicInfluence) >= INFLUENCE_WEIGHS_FROM) return 'INCOME WEIGHT: the practice of magic';
  return null;
}

/**
 * DS-SUP-2's upstream-weak lens (construction C9, mounted by this lane at
 * `economics.upstreamSupply`): the first active chain whose upstream the record marks weak.
 * `{chain}` is the UPSTREAM chain's own token in bare-common form (`smelting`), never the
 * title-cased display label that keeps the rest of this block dark.
 * @param {ReadonlyArray<{upstreamWeak?: unknown}>|null|undefined} chains `economicState.activeChains`
 * @returns {string|undefined} the upstream chain's bare noun, or undefined
 */
export function weakUpstreamNoun(chains) {
  if (!Array.isArray(chains)) return undefined;
  for (const chain of chains) {
    const weak = Array.isArray(chain?.upstreamWeak) ? chain.upstreamWeak : [];
    for (const token of weak) {
      const noun = bareCommonFill(text(token).replace(/_/g, ' '));
      if (noun) return noun;
    }
  }
  return undefined;
}

/**
 * @param {string|undefined} upstreamNoun
 * @returns {string|null}
 */
export function upstreamWeakPoolKey(upstreamNoun) {
  return upstreamNoun ? "UPSTREAM WEAK: a chain the town's work draws on is failing" : null;
}

/**
 * DS-ECO-3's pool key, from the canonical live-flow reading.
 *
 * A DRIFT IS A MEASUREMENT OR IT IS NOTHING. `flowDerivedDependency` returns null on
 * every world with no measured throughput — dormant, isolated, decayed away, or below the
 * kernel's own epsilon — and this returns null with it. There is deliberately no "assume
 * adequate" arm: a town whose roads were never measured has not been measured as busy,
 * and "Caravans keep to their rounds" over an unmeasured world is a default wearing a
 * reading's clothes. `LiveTradeFlowSection` does not render there either, so R-DST-K makes
 * the same answer twice.
 *
 * KEYED ON THE PRODUCER'S OWN BAND TOKEN, never on its `label` ("Trade choked", "Trade
 * steady", "Trade brisk"), which is the display word and not the datum — the label trap.
 * An unrecognised band is null rather than a fall into `ADEQUATE`, on the same reasoning
 * `prosperityHeaderPoolKey` refuses an unknown rung.
 *
 * ⛔ ONE OF THE FIVE POOLS IS UNREACHABLE IN EVERY WORLD THE ENGINE CAN BUILD, and this
 * is a FINDING declared here rather than a hole papered over. `throughputBand`'s
 * non-dependent branch is `throughput > ABUNDANT_CEIL ? SURPLUS : ADEQUATE` — it has no
 * shortage arm at all — so `SHORTAGE × not trade-dependent` can never be keyed. MEASURED
 * by exhaustion over the producer: of 361 (inflow, outflow) points, 63 reach a shortage
 * band WITH dependency and 0 reach one without.
 *
 * THE CORPUS IS NOT WRONG, AND NEITHER IS THE PRODUCER — they disagree about one word.
 * The corpus wrote for empty roads on a town that does not need them ("in a town that
 * lives off its own fields, quiet roads are a matter of company rather than supply"); the
 * producer folds that state into `ADEQUATE` alongside ordinary traffic. THE ONE ACT THAT
 * LIGHTS IT is a shortage arm on the non-dependent branch of `throughputBand`, which
 * moves a shipped band distribution and is a tuning call, not a desk's. It is pinned in
 * the desk test as an EXPOSURE of the producer's shape, so the day that arm lands the pin
 * reds and someone reads this paragraph instead of rediscovering it.
 *
 * ONLY THE TWO EXTREME BANDS SPLIT BY DEPENDENCY. That is the corpus's shape, not a
 * simplification: a town's dependency changes what quiet roads MEAN and does not change
 * what ordinary ones mean, so `ADEQUATE` is one pool and the other two are two each.
 * @param {{band?: unknown, tradeDependent?: unknown}|null|undefined} drift
 * @returns {string|null}
 */
export function tradeFlowPoolKey(drift) {
  const band = text(drift?.band);
  if (band === 'adequate') return 'ADEQUATE';
  if (band !== 'shortage' && band !== 'surplus') return null;
  return drift?.tradeDependent
    ? `${band.toUpperCase()} \u00d7 trade-dependent`
    : `${band.toUpperCase()} \u00d7 not trade-dependent`;
}

/**
 * DS-ECO-10 lens A — the EXPORT POSTURE, keyed on `deriveExportPosture`'s own status token.
 *
 * KEYED ON THE TOKEN, never on the label. `deriveExportPosture` returns both, and its labels
 * are display sentences ("Exports exist but trade routes are vulnerable"); the corpus pools
 * are named for the tokens. The desk test walks the producer's whole input space and asserts
 * the map total, so a status added there reds rather than going silently prose-less.
 *
 * ⛔ ONE OF THE SIX POOLS HAS NO PRODUCER AT ALL, and this is a FINDING rather than a hole.
 * `POSTURE: import_dependent` is authored, and `deriveExportPosture`'s ladder never assigns
 * that status: `import_dependent` exists in that module ONLY as a key of its
 * `EXPORT_STATUS_LABEL` table, and the if-chain that sets `status` has five arms
 * (none / entrepot / vulnerable / limited / established) and no sixth. So the label is
 * reachable by a caller that constructs the status by hand and unreachable by the derivation.
 * THE ONE ACT THAT LIGHTS IT is an import-dependence arm on that ladder, which changes a
 * shipped read-model's output on every import-heavy settlement and is therefore a product
 * call, not a desk's. It is pinned in the desk test as an EXPOSURE of the producer's shape.
 * @param {{status?: unknown}|null|undefined} posture
 * @returns {string|null}
 */
export function exportPosturePoolKey(posture) {
  const status = text(posture?.status);
  if (!status) return null;
  const key = `POSTURE: ${status}`;
  return CORPUS['DS-ECO-10'].pools[key] ? key : null;
}

/**
 * The seven terrains the generator can build, by the token, to the corpus's own pool word.
 * PRIVATE: an exported string map in this directory is a candidate FILL TABLE to the
 * projection guard, and this is a pool ROUTE — nothing in it ever reaches a `{slot}`.
 * @type {Readonly<Record<string, string>>}
 */
const TERRAIN_POOL_BY_KEY = Object.freeze({
  coastal: 'TERRAIN: Coastal',
  riverside: 'TERRAIN: River',
  mountain: 'TERRAIN: Mountains',
  forest: 'TERRAIN: Forest',
  plains: 'TERRAIN: Plains',
  hills: 'TERRAIN: Hills',
  desert: 'TERRAIN: Desert',
});

/**
 * DS-ECO-11 lens A — the TERRAIN accent, keyed on the producer's canonical terrain TOKEN.
 *
 * ⭐ THE LABEL TRAP, MEASURED, AND IT IS LIVE IN THE TREE ALREADY. `resourceAnalysis.terrain`
 * is `TERRAIN_DATA[key].name` — a DISPLAY name — and the seven names it can hold are
 * `Coastal · Riverside · Mountain · Forest · Plains · Hills · Desert/Arid`, while the corpus
 * authored its pools as `Coastal · Plains · Forest · Hills · Mountains · River · Desert ·
 * Swamp · Tundra`. Three of the seven names do not equal their pool (`Riverside`/`River`,
 * `Mountain`/`Mountains`, `Desert/Arid`/`Desert`), so a route on the display name would
 * darken three terrains of seven WITHOUT AN ERROR ANYWHERE. `ResourcesTab.jsx`'s own
 * `terrainColor` map already keys on the corpus words and already loses those three to its
 * default accent; that shipped defect is this trap in the same file this block draws in.
 *
 * TWO POOLS HAVE NO PRODUCER: `TERRAIN: Swamp` and `TERRAIN: Tundra` are authored and
 * `TERRAIN_DATA` has seven keys, none of them swamp or tundra. A config naming one produces
 * `resourceAnalysis.error: 'Invalid terrain type'` and no terrain at all, so the surface
 * shows `Unknown` and this desk stays silent rather than reaching for the default accent —
 * which is why `TERRAIN: anything else (the default accent)` is unreachable too.
 * @param {unknown} terrainKey `config.terrainType`, the canonical token
 * @returns {string|null}
 */
export function terrainPoolKey(terrainKey) {
  const key = TERRAIN_POOL_BY_KEY[text(terrainKey)];
  return key && CORPUS['DS-ECO-11'].pools[key] ? key : null;
}

/**
 * DS-ECO-11 lens B — whether the town has a recorded speciality.
 *
 * NO ROSTER IS NOT AN EMPTY ROSTER. A settlement whose `resourceAnalysis` failed carries no
 * `economicStrengths` array at all, and "nothing about this town stands out as a strength"
 * over an unmeasured record is a fail-soft default wearing a reading's clothes. An EMPTY
 * array is a real reading and keeps its pool.
 * @param {unknown} strengths
 * @returns {string|null}
 */
export function economicStrengthsPoolKey(strengths) {
  if (!Array.isArray(strengths)) return null;
  return strengths.length > 0
    ? 'ECONOMIC STRENGTHS: the roster is populated'
    : 'ECONOMIC STRENGTHS: none recorded';
}

/**
 * DS-ECO-11 lens C — the strategic-value framing. The pool FRAMES the generator's own
 * assessment and never restates it, so the only question is whether an assessment exists.
 * @param {unknown} strategicValue
 * @returns {string|null}
 */
export function strategicValuePoolKey(strategicValue) {
  return strategicValueNamed(strategicValue) ? "STRATEGIC VALUE: the generator's assessment, framed" : null;
}

/**
 * DS-ECO-11 lens D — the exploitation ladder, over ONE selected line.
 *
 * JUDGMENT (vetoable), and it is a SELECTION rather than a filter. `resourceAnalysis
 * .exploitation` holds three buckets and a real town can carry rows in all three; the block
 * has one position, so one row speaks. The order is UNEXPLOITED first (ResourcesTab's own
 * comment calls that bucket "most interesting for DMs" and renders it first), then
 * partially, then fully — the reader's own top-to-bottom order on the page. Within a bucket
 * the row is the FIRST after the tab's own `rawResource` sort, so the sentence is about the
 * line the reader's eye reaches first rather than about an arbitrary one.
 *
 * THE HIGH/LOW SPLIT IS THE CORPUS'S. `exportValue` is a generator word (`very high`,
 * `high`, `medium`, `low`); the two unexploited pools are "high" and "medium or low", so
 * anything beginning `high`/`very high` takes the first and everything else takes the second.
 * @param {ExploitationRow|null|undefined} row
 * @param {'unexploited'|'partiallyExploited'|'fullyExploited'} bucket
 * @returns {string|null}
 */
export function exploitationPoolKey(row, bucket) {
  if (!row) return null;
  if (bucket === 'partiallyExploited') return 'EXPLOITATION: partiallyExploited';
  if (bucket === 'fullyExploited') return 'EXPLOITATION: fullyExploited';
  if (bucket !== 'unexploited') return null;
  return /^(?:very )?high\b/i.test(text(row.exportValue))
    ? 'EXPLOITATION: unexploited, exportValue: high'
    : 'EXPLOITATION: unexploited, exportValue: medium or low';
}

/**
 * The one exploitation line that speaks, with the bucket it came from. Returns null on a
 * settlement whose three buckets are all empty — which is most of them (MEASURED: 19 of 48
 * generated settlements carry an unexploited row, 15 a partial one, 11 a full one), and the
 * tab renders no Resource Exploitation section there either (R-DST-K).
 * @param {ResourceAnalysisView|null|undefined} analysis
 * @returns {{row: ExploitationRow, bucket: ExploitationBucket}|null}
 */
export function leadingExploitation(analysis) {
  /** @type {ReadonlyArray<[ExploitationBucket, ReadonlyArray<ExploitationRow>|undefined]>} */
  const buckets = [
    ['unexploited', analysis?.exploitation?.unexploited],
    ['partiallyExploited', analysis?.exploitation?.partiallyExploited],
    ['fullyExploited', analysis?.exploitation?.fullyExploited],
  ];
  for (const [bucket, rows] of buckets) {
    if (!Array.isArray(rows) || rows.length === 0) continue;
    // The tab sorts by rawResource before rendering; the row that speaks is the row the
    // reader meets first, so the ORDER is taken from the surface rather than invented here.
    // ⚠ THE COMPARATOR IS NOT the surface's. `ResourcesTab.jsx` sorts with `localeCompare`,
    // which collates through the host's ICU tables and is banned in src/domain by the
    // determinism guard — THE PROMISE is that the same seed reads the same on every device.
    // So this sorts by CODEPOINT. Over the thirteen lowercase-ASCII `rawResource` values the
    // generator writes the two orders are identical; they could part on a non-ASCII resource
    // name, and if they ever do it is the TAB that is wrong, not this.
    const sorted = [...rows].sort((a, b) => compareCodepoint(text(a?.rawResource), text(b?.rawResource)));
    return { row: sorted[0], bucket };
  }
  return null;
}

/**
 * DS-SUP-3 lens A — the tier-expected catalog and its absences.
 *
 * THE ABSENCES ARRIVE AS A READING. `deriveNotableAbsences(tier, availableServices)` in
 * domain/display/servicesDisplay.js is the canonical answer and ServicesTab already renders
 * it; a second derivation here would be the fork that drifts, and this desk derives nothing
 * a canonical reader owns.
 *
 * A NAMED GAP OUTRANKS THE COUNT, and the order inside that is a JUDGMENT (vetoable): FOOD
 * first, because the corpus itself says a town with nowhere to buy a meal is "unusual at any
 * size", then HEALING, whose pool says "at a size where one is assumed" and is therefore the
 * tier-conditional one of the two.
 *
 * TWO POOLS ARE CLOSED (ROUND 2, trade 5): a catalogue counts the empty KINDS of service, and says nothing of the houses the other pages miss (a market, a
 * wall, a granary, a court). So "one thing is missing" was printed over a dozen, and "the town can do what a town this size ought to do" over the same.
 * One empty kind has no line.
 * @param {ReadonlyArray<{key?: string}>|null|undefined} absences
 * @param {unknown} tier
 * @returns {string|null}
 */
export function serviceCatalogPoolKey(absences, tier) {
  if (!Array.isArray(absences)) return null;
  const keys = absences.map((row) => text(row?.key));
  if (keys.includes('food')) return 'THE FOOD GAP';
  if (keys.includes('healing')) return 'THE HEALING GAP';
  return keys.length > 1 ? 'SEVERAL EXPECTED CATEGORIES MISSING' : null;
}

/**
 * DS-SUP-3 lens B — a category that is PRESENT and whose supply line is short. The house is
 * named, so the lens is silent without a name: all three variants of that pool are about a
 * particular building being open and unable to do its work, and a nameless version of that
 * sentence would be about nothing.
 * @param {unknown} impairedInstitution the house ServicesTab's own impairment sets name
 * @returns {string|null}
 */
export function impairedServicePoolKey(impairedInstitution) {
  return properFill(text(impairedInstitution))
    ? 'A CATEGORY PRESENT BUT ITS CHAIN IMPAIRED'
    : null;
}

/**
 * One DS-ECO-12 lens as a rung, or NOTHING.
 *
 * A sentence-less rung is NULL here, and that is a departure from the file's other four
 * surfaces rather than an inconsistency. `legibilityRung`'s asymmetry — "a rung with no
 * sentence is still a rung" — is earned by the glance and the detail standing on their
 * own, and the prosperity header has both. These three lenses have NEITHER: the position
 * is a paragraph under a heading the page already prints, so a rung whose corpus went
 * silent has nothing at any depth, and handing the component an object that renders
 * nothing invites it to render an empty paragraph. Silence is R-DST-K, and `null` is how
 * this subsystem spells it.
 *
 * This is also what keeps the criminal lens honest on a player's page: the pool's five
 * variants are all `dm-only`, the kernel returns null for the player audience, and this
 * returns null rather than a hollow rung a caller could mistake for a covert seam.
 * @param {{blockId: string, poolKey: string, angle: string, text: string}|null} line
 * @returns {object|null}
 */
function commercialRung(line) {
  return line ? legibilityRung('', line, []) : null;
}

/**
 * The `{good}` fill: the town's own leading export as a BARE noun.
 *
 * The transit suffix is stripped because a transit good is not the town's own trade, and
 * the seam says "sends {good} out" — so the fill is taken from the first export the
 * generator did NOT mark as passing through. Everything else is the shared bare-common
 * refusal: an export the generator spelled with a capital, a digit, an em dash or a
 * snake_case token is not a noun phrase, so the slot goes unfilled and anchored liveness
 * drops the one variant that names it rather than rendering broken English.
 * @param {unknown} exports_
 * @returns {string|undefined}
 */
export function leadingGoodNoun(exports_) {
  if (!Array.isArray(exports_)) return undefined;
  const own = exports_.find((good) => typeof good === 'string' && good !== ''
    && !good.includes('(transit)'));
  return typeof own === 'string' ? bareCommonFill(own.trim()) : undefined;
}

/**
 * THE DESK. Returns one legibility rung per surface, or null where the surface itself
 * does not render.
 *
 * @param {EconomyDeskSettlement|null|undefined} settlement
 * @param {{foodBalance?: FoodBalanceView|null, granaryOutlook?: GranaryOutlookView|null,
 *   flowDrift?: {band?: unknown, tradeDependent?: unknown}|null,
 *   exportPosture?: {status?: unknown}|null, exportsFrom?: object|null, incomeFrom?: EconomyDeskSettlement|null,
 *   notableAbsences?: ReadonlyArray<{key?: string}>|null,
 *   impairedInstitution?: string|null}} [readings] the canonical
 *   derived readings, as their own owners return them — this desk derives none of them.
 *   `exportPosture` is `deriveExportPosture`'s, `notableAbsences` is
 *   `deriveNotableAbsences`'s, and `impairedInstitution` is one name that the page marks
 *   short (`components/new/deskHostArgs.js :: impairedInstitutionOf`).
 * @param {{seed?: string, audience?: string, tierNoun?: string|null}} [options]
 * The last key is `foodSecurityRung`, NOT `foodSecurity`, and the difference is load
 * bearing rather than cosmetic. Every other key here names a SURFACE or a RUNG; that one
 * named an ENGINE RECORD — `economicState.foodSecurity`, a real container with `label`
 * and `stockpile` and no `sentence` anywhere on it. The reader-with-no-writer walker
 * binds a shape by member-access name and follows it through a function's return into
 * its callers, so the old spelling handed every consumer of this desk a value whose NAME
 * promised a record it is not, and the first consumer to read `.sentence` off it was
 * convicted for it. A key that lies about its own shape is a defect at the seam, not at
 * the call site.
 * @returns {Readonly<{prosperityHeader: object|null, prosperityRung: object|null, foodTile: object|null, granaryTile: object|null, foodSecurityRung: object|null, incomeMix: object|null, criminalLine: object|null, tradeProfile: object|null, shadowEconomy: object|null, tradeFlow: object|null, exportPosture: object|null, terrainIdentity: object|null, economicStrengths: object|null, strategicValue: object|null, exploitation: object|null, catalogStanding: object|null, impairedService: object|null, arcaneMarket: object|null, theocraticEconomy: object|null, hiddenHouse: object|null, famineSource: object|null, foodMeans: object|null, foodSources: object|null, foodOnProsperity: object|null, resourceCondition: object|null, criticalImport: object|null, incomeWeight: object|null, upstreamWeak: object|null}>}
 */
export function economyStateProse(settlement, readings = {}, options = {}) {
  // F10 + F12: the walls and the five crisis dimensions answered once, from the defence and crisis readers (stateProseKernel law 5).
  options = factsAnswered(settlement, crisisAnswered(settlement, wallsAnswered(settlement, options)));
  const eco = settlement?.economicState || {};
  const name = text(settlement?.name);
  const prosperity = typeof eco.prosperity === 'string' ? eco.prosperity : text(eco.prosperity?.tier);
  // The CANONICAL ladder reader, never a hand-rolled band match: a second spelling of
  // the rung ladder in this file is exactly the fork that drifts.
  const rank = prosperityRank(eco.prosperity);
  const access = text(eco.tradeAccess)
    || text(settlement?.economicViability?.metrics?.tradeAccess);
  const granary = readings.granaryOutlook;
  const foodBalance = readings.foodBalance;

  // The generator's display string is the right thing for a LABEL ROW and the wrong thing
  // for a SEAM: its eleven values are title-cased and five carry an em-dashed gloss. The
  // row keeps the datum; the seam takes the authored bare-common form from COMPLEXITY_NOUN.
  const complexityDisplay = text(eco.economicComplexity);

  const slots = {
    settlement: name,
    // `isolated` deliberately contributes no fill — see ACCESS_NOUN.
    access: ACCESS_NOUN[access],
    // §0c-3, CLOSED. The producer's own string is the KEY, never the fill: an unrecognised
    // spelling contributes NOTHING rather than falling into a neighbouring phrase, so a
    // producer branch this table has not been told about goes silent under anchored
    // liveness instead of stating something false. `bareCommonFill` still stands behind
    // the table — the shape contract is enforced at the FILL, not at the lookup.
    complexity: bareCommonFill(COMPLEXITY_NOUN[complexityDisplay]),
    season: bareCommonFill(text(granary?.season)),
    good: leadingGoodNoun(eco.primaryExports),
    // `{faction}` IS DELIBERATELY UNFILLED, and this is the finding rather than an
    // omission. DS-ECO-12's one criminal `counterforce` variant names it, and the acting
    // party there is a criminal organisation — but the raw settlement's factions carry
    // `{faction, power, desc}` and NO archetype: `archetype` exists only on the DERIVED
    // FactionProfile that `deriveFactionProfile` builds. A desk never derives what a
    // canonical reader owns, and reading `.archetype` off the raw roster would be a read
    // of a key no writer produces — the reader-with-no-writer defect, which is removed
    // rather than shipped. Filling it from the income LABEL instead ("Thieves' Guild
    // Revenue") would name a revenue LINE where the sentence names a HOUSE: the label
    // trap, one layer up. So the slot stays empty, anchored liveness drops that single
    // variant, and its pool keeps 2 of 3 — MEASURED in the desk test, not assumed.
  };

  /**
   * ⭐ ROUTED THROUGH THE COMPOSER (SEAM car 3c). The spine key is this desk's own key
   * function and the per-lens `extra` override still reaches the kernel unchanged; the
   * candidates leaf offers the modifier pools the state earned, and is EMPTY until car 9
   * authors them. An empty list composes to the kernel's own draw, which is why the
   * manifest cannot move on this routing.
   * @param {string} blockId
   * @param {string|null} poolKey
   * @param {Record<string, string|undefined>|null} [extra] a PER-LENS slot override
   * @param {Record<string, unknown>|null} [known] a fact as this lens reads it, where that is not the record's first reading
   * @returns {import('./composeStateProse.js').ComposedUnit|null}
   */
  const line = (blockId, poolKey, extra = null, known = null) => (poolKey
    ? composeStateProse(CORPUS, blockId, {
      ...options, ...(known ? { facts: factsWith(options, known) } : {}),
      slots: extra ? { ...slots, ...extra } : slots,
      spineKey: poolKey,
      candidates: economyStateProseCandidates(blockId, readings),
    })
    : null);

  // The ROW composes its own article from the one noun table rather than a second table
  // carrying its own. Byte-identical to what this row has always rendered: the SEAM form
  // and the LABEL-ROW form are different facts and one table was serving both.
  const accessRow = access
    ? {
      label: 'Approach',
      value: ACCESS_NOUN[access] ? `the ${ACCESS_NOUN[access]}` : 'nothing that reaches it easily',
    }
    : null;

  /** @type {Array<{label: string, value: string}>} */
  const headerDetail = [];
  if (accessRow) headerDetail.push(accessRow);
  if (complexityDisplay) headerDetail.push({ label: 'Economy', value: complexityDisplay });

  const headerKey = lastingHeaderKey(settlement, rank, access);
  // FS7 F1 (FORTUNE-1's U4, the fortune law ONLY): the high rung credits its money to the economy `{complexity}` names
  // ("lives on a {complexity} and ends each year with money to spare"); under the law a thorp or hamlet reaches it on the
  // size ladder's bottom rung, and "subsistence living" is no source of that money. There the slot is left unfilled, so the
  // variants naming it are not drawn (anchored liveness) and the pool keeps the lines that never needed it. Law 1 fills it.
  // ROUND 1, wealth: nor is it filled where the grade and the income shares below it tell of another economy (`gradeFitsShares`).
  const incomeRows = incomeRowsToday(readings.incomeFrom ?? settlement); // each with its share of today's money, as the page prints it; PDF-CURE D-13b: the rows the served page shows, on the public road
  const headerSlots = (complexityDisplay === COMPLEXITY_LABEL.SUBSISTENCE && (headerKey === MIDDLE_HEADER || (isSizeRelativeFortune(settlement) && HIGH_HEADERS.includes(String(headerKey)))))
    || !gradeFitsShares(complexityDisplay, incomeRows) ? { complexity: undefined } : null;
  const foodKey = foodTilePoolKey(foodBalance);
  const granaryKey = granaryPoolKey(granary);
  // BAR5-FOOD (BRIEF-BAR5 fact (c); AUDIT-A 1b): the rung keys on the food word THE PAGE PRINTS (`foodWordShown.js`: the band's
  // word, "Pressured" where the stored label says "Secure" over a daily gap), never the stored label it lowers.
  const securityKey = foodSecurityPoolKey(foodWordShown(settlement)?.label ?? eco.foodSecurity?.label, eco.foodSecurity?.stockpile);
  const mixKey = incomeMixPoolKey(incomeRows);
  const crimeKey = criminalIncomePoolKey(incomeRowsToday(settlement));
  const tradeKey = tradeProfilePoolKey(eco);
  const shadowKey = shadowEconomyPoolKey(eco.safetyProfile, shadowAmongTheFirst(incomeRowsToday(settlement)));
  const flowKey = tradeFlowPoolKey(readings.flowDrift);
  const exportKey = entrepotUnderNoImport(exportPosturePoolKey(readings.exportPosture), readings.exportsFrom ?? settlement, readings.exportPosture); // BAR7-DESKS (9h.entrepot); on the players' page of what that page serves: a trade its hidden institutions carry is not told by this line

  // ── DS-ECO-11, the ground and its workings ─────────────────────────────────────────
  // The TOKEN routes and the DISPLAY NAME gates. `config.terrainType` is the canonical
  // value; `resourceAnalysis.terrain` is the word the Resources tab prints. A settlement
  // whose analysis failed carries the token and NO name, and the tab shows `Unknown` there
  // — so the sentence is withheld rather than asserting a terrain the page does not name.
  const analysis = settlement?.resourceAnalysis || null;
  const terrainNamed = !analysis?.error && !!text(analysis?.terrain);
  const terrainKey = terrainNamed ? terrainPoolKey(settlement?.config?.terrainType) : null;
  const strengthsKey = terrainNamed ? economicStrengthsPoolKey(Array.isArray(analysis?.economicStrengths) ? strengthsShown(settlement) : null) : null;
  const strategicKey = strategicValuePoolKey(analysis?.strategicValue);
  const leading = leadingExploitation(/** @type {ResourceAnalysisView} */ (exploitationForDesk(/** @type {Parameters<typeof exploitationForDesk>[0]} */ (settlement)))); // W2-C-LEAVES-3 P1-c (SHARED FILE, this one read): the grade the cards print
  const exploitKey = leading ? partialUnderNoExport(exploitationPoolKey(leading.row, leading.bucket), settlement) : null; // BAR6-ECON (9d.no-exports): the export list the page prints
  // ⚠ THE EXPLOITATION LENS CARRIES ITS OWN SLOT BAG, and that is the whole of finding
  // R-DST-ROLE. `{good}` in the shared bag means THE TOWN'S LEADING EXPORT (DS-ECO-12's
  // seams say "sends {good} out"); here it means the finished article at the far end of one
  // resource line. One bag serving both would put a chain's output into a sentence about
  // the export column — a proper-name slot filled from the wrong ROLE, which reads fluent
  // and is false. So the row's fills override the bag for this lens and for no other.
  const exploitSlots = leading
    ? {
      resource: slashInProse(singularBareCommonFill(text(leading.row?.rawResource))), // RULING 122-B-3: the fill in prose; the sort keeps the key
      good: bareCommonFill(text(leading.row?.finalProducts?.[0])),
      institution: properFill(text(leading.row?.processingInstitutions?.[0])),
    }
    : null;

  // ── DS-SUP-3, the catalog and its absences ──────────────────────────────────────────
  const catalogKey = serviceCatalogPoolKey(readings.notableAbsences, settlement?.tier);
  const impairedKey = houseStoppedWhole(impairedServicePoolKey(readings.impairedInstitution), settlement, readings.impairedInstitution); // BAR6-ECON (8e.open)
  const impairedSlots = impairedKey
    ? { institution: properFill(text(readings.impairedInstitution)) }
    : null;

  // ── W1 ECO CONSTRUCTION (2026-11-07): generation facts said, each lens at its block's own
  // mount, each with its own slot bag where its slot means something else than the shared one.
  const arcaneKey = arcaneMarketPoolKey(eco.safetyProfile?.flags);
  const theocraticKey = theocraticEconomyPoolKey(eco.safetyProfile?.flags);
  const hiddenRow = hiddenHouseRow(settlement?.institutions);
  const hiddenKey = hiddenHousePoolKey(hiddenRow);
  const foodRecord = eco.foodSecurity?.foodRecord || null;
  const famineKey = famineSourcePoolKey(foodRecord, minorSourceFailedOf(settlement) === true);
  const meansKey = foodMeansPoolKey(foodRecord, securityKey);
  // The count is the food security's own `activeChainsCount` (W0 cause 4b: it now derives from
  // the record's sources); the NAME is the record's largest source. They agree by construction.
  const recordSources = Array.isArray(foodRecord?.foodSources) ? foodRecord.foodSources : null;
  const chainsCount = Number(eco.foodSecurity?.activeChainsCount);
  // ROUND 1, wealth: the source named is the one that yields most (`facts/foodByYield.js`), never the first word of the record's set list.
  const byYield = foodSourcesByYield(settlement, { ownGrainSold: sellsOwnGrain(settlement) });
  const sourcesKey = oneSourceUnderFoodways(recordSources && (!Number.isFinite(chainsCount) || chainsCount === recordSources.length)
    && !(recordSources.length === 1 && byYield.length > 1) // one source beside fields the record doesn't name: the foodways line tells both
    ? foodSourcesPoolKey(byYield)
    : null, settlement, byYield[0]); // BAR7-DESKS (9g.source): one reading of the first source
  const foodProsperityKey = foodProsperityPoolKey(eco.foodSecurity?.prosperityMod);
  const depletedRow = depletedResourceRow(analysis?.resourceConditions);
  const conditionKey = resourceConditionPoolKey(depletedRow);
  const criticalRow = criticalImportRow(analysis?.imports, shortestGoodOf(settlement));
  const criticalKey = criticalImportPoolKey(criticalRow);
  const weightKey = weighsHere(incomeWeightPoolKey(eco.safetyProfile?.compound), settlement);
  const upstreamNoun = weakUpstreamNoun(eco.activeChains);
  const upstreamKey = upstreamWeakPoolKey(upstreamNoun);
  // Each lens's own slot bag (the R-DST-ROLE rule the exploitation lens set): the slot means
  // THIS lens's fact here, never the shared bag's leading export.
  const hiddenSlots = hiddenKey ? { institution: properFill(text(hiddenRow?.name)) } : null;
  const famineSlots = famineKey ? { good: FOOD_SOURCE_WORDS[text(foodRecord?.failedSource)] } : null;
  const sourcesSlots = sourcesKey ? { good: FOOD_SOURCE_WORDS[text(byYield[0])] } : null;
  const conditionSlots = conditionKey ? { resource: bareCommonFill(resourceDisplayName(text(depletedRow?.label)).toLowerCase()) } : null;
  const criticalSlots = criticalKey ? { good: slashInProse(criticalRow?.good), institution: criticalRow?.institution } : null; // RULING 122-B-3: a fill, said in prose
  const upstreamSlots = upstreamKey ? { chain: upstreamNoun } : null;

  return Object.freeze({
    prosperityHeader: headerKey
      ? legibilityRung(prosperity, line('DS-ECO-1', headerKey, headerSlots), headerDetail)
      : null,
    prosperityRung: rank >= 0
      ? legibilityRung(prosperity, line('DS-ECO-8', prosperity.toUpperCase()), [])
      : null,
    foodTile: foodKey
      ? legibilityRung(text(foodBalance?.display), line('DS-ECO-2', foodKey),
        [{ label: 'Produced against need', value: text(foodBalance?.detail) }])
      : null,
    granaryTile: granaryKey
      ? legibilityRung(text(granary?.band), line('DS-ECO-2', granaryKey),
        [{ label: 'Season', value: text(slots.season) }])
      : null,
    foodSecurityRung: securityKey
      ? legibilityRung(text(eco.foodSecurity?.label) || securityKey,
        line('DS-ECO-9', securityKey), [])
      : null,
    // THE COMMERCIAL PROFILE — three lenses over one record, drawn at ONE position. The
    // GLANCE is empty on all three on purpose: the position is a paragraph under a
    // section heading the page already prints, not a band tile, and `rungSpeaks` is
    // satisfied by the sentence. The detail rows stay with the bars and the chips the
    // section already renders; a rung that repeated them would be the page saying one
    // fact twice at one position.
    incomeMix: commercialRung(line('DS-ECO-12', mixKey)),
    criminalLine: commercialRung(line('DS-ECO-12', crimeKey)),
    tradeProfile: commercialRung(line('DS-ECO-12', tradeKey)),
    // THE SHADOW ECONOMY. Same shape as the three above and for the same reason: the
    // position is a paragraph inside a section that already prints the capture figure and
    // its band, so the rung has no glance and no detail of its own to stand on.
    //
    // ⚠ THE `canonical` ANGLE IS THE LIVE STRING. Two of this block's variants are
    // byte-identical hand copies of EconomicsTab's own `scaleNote`, which is why the tab
    // draws this sentence INSTEAD OF that one rather than under it — a corpus line and its
    // own twin an inch apart is the page saying one thing twice. The tab keeps `scaleNote`
    // as the standing text for every reader this desk does not draw for, so the public
    // dossier is byte-identical.
    shadowEconomy: commercialRung(line('DS-ECO-6', shadowKey)),
    // THE LIVE FLOW. Same `canonical`-angle hazard as the shadow economy above: three of
    // this block's variants are copies of tradeFlowEconomics.js's own BAND_COPY headlines,
    // and they have ALREADY drifted (the corpus spells a period where the live string has
    // an em dash). The section draws this line instead of that one, never under it.
    tradeFlow: commercialRung(line('DS-ECO-3', flowKey)),
    // THE EXPORT POSTURE (DS-ECO-10). A paragraph inside the Trade Profile section, which
    // already prints the export chips and the entrepôt legend, so the rung has no glance
    // and no detail of its own — the `commercialRung` shape, for the same reason.
    exportPosture: commercialRung(line('DS-ECO-10', exportKey, { good: exportGoodAsPrinted(readings.exportsFrom ?? settlement) })), // PDF-CURE D-8; D-13: the served projection on the public road
    // THE GROUND AND ITS WORKINGS (DS-ECO-11), four lenses over one record at ONE position:
    // what the country is, what the town is good at, what the ground is worth to somebody
    // else, and the one resource line the reader's eye reaches first. The DS-ECO-12 shape.
    terrainIdentity: commercialRung(line('DS-ECO-11', terrainKey)),
    economicStrengths: commercialRung(line('DS-ECO-11', strengthsKey)),
    strategicValue: commercialRung(line('DS-ECO-11', strategicKey)),
    exploitation: commercialRung(line('DS-ECO-11', exploitKey, exploitSlots)),
    // THE CATALOG AND ITS ABSENCES (DS-SUP-3), two lenses at one position: where the town
    // stands against what its rung is expected to keep, and the one house that is open and
    // short of what it works with.
    // RS-15 (chair ruling 2026-10-30): the catalog lens speaks ONLY when the catalog is
    // incomplete. On a complete one it carried nothing the page did not (R4), and gating it
    // HERE is what keeps the screen (ServicesTab) and the print (printProse.js) in step.
    catalogStanding: Array.isArray(readings.notableAbsences) && readings.notableAbsences.length > 0
      ? commercialRung(line('DS-SUP-3', catalogKey))
      : null,
    impairedService: commercialRung(line('DS-SUP-3', impairedKey, impairedSlots)),
    // W1 ECO construction lenses (2026-11-07), each drawn at its block's existing mount.
    arcaneMarket: commercialRung(line('DS-ECO-6', arcaneKey)),
    theocraticEconomy: commercialRung(line('DS-ECO-6', theocraticKey)),
    hiddenHouse: commercialRung(line('DS-ECO-6', hiddenKey, hiddenSlots)),
    famineSource: commercialRung(line('DS-ECO-9', famineKey, famineSlots)),
    foodMeans: commercialRung(line('DS-ECO-9', meansKey)),
    foodSources: commercialRung(line('DS-ECO-9', sourcesKey, sourcesSlots, { leadingSourceSpent: sourceSpentOf(/** @type {Parameters<typeof sourceSpentOf>[0]} */ (settlement ?? {}), byYield[0]) })),
    foodOnProsperity: commercialRung(line('DS-ECO-8', foodProsperityKey)),
    resourceCondition: commercialRung(line('DS-ECO-11', conditionKey, conditionSlots)),
    criticalImport: commercialRung(line('DS-ECO-12', criticalKey, criticalSlots)),
    incomeWeight: commercialRung(line('DS-ECO-12', weightKey)),
    upstreamWeak: commercialRung(line('DS-SUP-2', upstreamKey, upstreamSlots)),
  });
}

// W2-C-LEAVES-3 P1-c: the grade the Resources tab's cards print (at the end of the file, so no line-keyed row above moves).
import { exploitationForDesk } from '../validationOnPage.js';
import { foodWordShown } from '../foodWordShown.js'; // BAR5-FOOD (c): the page's food word
import { incomeRowsToday, shadowAmongTheFirst } from '../incomesToday.js';

/**
 * "THE RAW MATERIAL MOVES" READS THE EXPORT LIST THE PAGE PRINTS (BAR6-ECON, LAW 9's rule 9d.no-exports of BRIEF-BAR6;
 * the wide read's C211337 C217617; vetoable by the owner). The Economics tab prints its export column from ONE filtered
 * list (`tradeListDisplay.js :: tradeListsAsPrinted`: each export borne out, a famine's failed herds' wool among those it
 * leaves out) and says "No significant exports." where it holds none; the Resources tab's partial-exploitation line said
 * of the same town "the raw material moves" (and its siblings "sends its {resource} out", "sells the rest of it"). Where
 * the printed list holds no export at all and trade is not stopped (a siege has its own line, variant 5 of the pool), the
 * line is drawn from its twin pool, which says the work is begun and nothing of it leaves.
 * @param {string | null} key the exploitation pool key (`exploitationPoolKey`)
 * @param {unknown} settlement the town
 * @returns {string | null}
 */
export function partialUnderNoExport(key, settlement) {
  if (key !== 'EXPLOITATION: partiallyExploited' || !settlement || typeof settlement !== 'object' || tradeStoppedHere(settlement)) return key;
  return tradeListsAsPrinted(/** @type {Parameters<typeof tradeListsAsPrinted>[0]} */ (settlement)).exports.length === 0 ? PARTIAL_NO_EXPORT_KEY : key;
}
/** The twin pool's key in DS-ECO-11 (the annex). */
export const PARTIAL_NO_EXPORT_KEY = 'EXPLOITATION: partiallyExploited, nothing exported';
import { tradeListsAsPrinted, exportsAsPrinted } from '../tradeListDisplay.js';
import { waresPassHere } from '../chainsOnPage.js'; import { magicAtHandOf } from '../../magicAtHand.js';
/**
 * DS-ECO-10's {good} IS AN EXPORT THE PAGE PRINTS (PDF-CURE D-8, the fifteenth chair's ruling, 2026-12-05; CLOSE 2's
 * finding at AR-2b). The posture's pool is chosen by the count of exports the page prints (`economyDeskRead.js ::
 * exportPostureShown`), and its "limited" lines name the one export; the fill read the RECORD's first export
 * (`leadingGoodNoun(eco.primaryExports)`), which can be one the page does not print (a revenue, a service, a good every
 * maker of is short). It reads the printed list (`tradeListDisplay.js :: exportsAsPrinted`) by the same rule, so the
 * line and the column cannot name two different goods. Measured over 600 births: the two fills equal in 600 of 600.
 * @param {unknown} settlement @returns {string|undefined}
 */
function exportGoodAsPrinted(settlement) {
  return settlement && typeof settlement === 'object'
    ? leadingGoodNoun(exportsAsPrinted(/** @type {Parameters<typeof exportsAsPrinted>[0]} */ (settlement))) : undefined;
}
import { tradeStoppedHere } from '../chainStateShown.js';

/**
 * "OPEN BUT SHORT OF SUPPLIES" READS THE HOUSE'S OWN MARKS (BAR6-ECON, LAW 8's rule 8e.open of BRIEF-BAR6; the wide read's
 * C25827; vetoable by the owner). The Services tab's closing line said of a besieged city's caravan exchange that it "is
 * open but short of supplies, and it can do less than it used to", while its card and both tabs print its every service
 * "Stopped by the siege.". Where every service row the house keeps (`dossier/entityLinks.js :: serviceRowsOf`, joined by
 * `institution`) is stopped by the siege (`crisisStoppedRow.js :: rowStoppedBy`, kind 'service', the siege's own stop and
 * not its partial kind), the line is drawn from the twin pool, which says the siege has stopped all its work.
 * @param {string | null} key the impaired-service pool key (`impairedServicePoolKey`)
 * @param {unknown} settlement @param {unknown} name the house the Services tab names
 * @returns {string | null}
 */
export function houseStoppedWhole(key, settlement, name) {
  if (key !== 'A CATEGORY PRESENT BUT ITS CHAIN IMPAIRED' || !settlement || typeof settlement !== 'object') return key;
  const house = text(name);
  const rows = serviceRowsOf(/** @type {{ availableServices?: unknown }} */ (settlement).availableServices).map(({ svc }) => svc)
    .filter((row) => row && row.institution === house);
  return rows.length > 0 && rows.every((row) => rowStoppedBy(settlement, 'service', row) === 'under_siege') ? HOUSE_STOPPED_KEY : key;
}
/** The twin pool's key in DS-SUP-3 (the annex). */
export const HOUSE_STOPPED_KEY = 'A CATEGORY PRESENT BUT ITS HOUSE STOPPED';
import { serviceRowsOf } from '../../dossier/entityLinks.js';
import { rowStoppedBy } from '../crisisStoppedRow.js';

/**
 * THE FOOD-SOURCES LENS READS THE FOODWAYS LINE THE PAGE PRINTS (BAR7-DESKS, LAW 9's rule 9g.source of BRIEF-BAR7 item 4; the
 * sixth read's C41850; vetoable by the owner). DS-ECO-9's "FOOD SOURCES" pools name the food record's first source ("its own
 * food comes first of all from its fishing") while the Economics tab's foodways sentence, read by `foodways.js :: foodwaysLineOf`
 * (the one reader every surface hands), can name another first: "Its own fields give it grain, and beyond that its food is fish"
 * (the roster's farmland read at print, `farmedOneFrame`). ONE READING: the lens is drawn only where the first source the
 * printed line names (by the line's own source words, `foodways.js :: SOURCE_WORDS`, the earliest in the sentence) is the
 * record's; a town with no foodways line, or one whose line names no source, is read as before. ONLY THE ONE-SOURCE POOL: the
 * pools of several sources say "the {good} most of all" or speak of the famine, and a famine's failed source leaves the
 * printed line by design (`foodways.js :: fedLineOf`): "Having more than its fishing to rely on has not kept the famine out"
 * stays true beside "Its own food is flour from the mill." (bar0-village-famine-rand-42).
 * @param {string | null} key the food-sources pool key (`foodSourcesPoolKey`)
 * @param {unknown} settlement @param {unknown} recordFirst the food record's first source token
 * @returns {string | null}
 */
export function oneSourceUnderFoodways(key, settlement, recordFirst) {
  return key === 'FOOD SOURCES: one source' && !foodwaysFirstAgrees(settlement, recordFirst) ? null : key;
}

/**
 * Does the printed foodways line name the record's first source first (or name none)? The reading `oneSourceUnderFoodways` takes.
 * @param {unknown} settlement @param {unknown} recordFirst the food record's first source token
 * @returns {boolean}
 */
export function foodwaysFirstAgrees(settlement, recordFirst) {
  const printed = foodwaysLineOf(settlement);
  if (!printed) return true;
  let first = null;
  let at = Infinity;
  for (const [source, re] of Object.entries(SOURCE_WORDS)) {
    const m = re.exec(printed);
    if (m && m.index < at) { at = m.index; first = source; }
  }
  return first === null || first === text(recordFirst);
}
import { foodwaysLineOf, sellsOwnGrain, SOURCE_WORDS } from '../../foodways.js';

/**
 * "SELLS ON GOODS IT NEVER MADE" READS THE IMPORT LIST THE PAGE PRINTS (BAR7-DESKS, LAW 9's rule 9h.entrepot of BRIEF-BAR7
 * item 5; the sixth read's C32912; vetoable by the owner), as `partialUnderNoExport` above made "the raw material moves" read
 * the printed export list. The posture's `entrepot` status comes from the record's `isEntrepot`, while the Economics tab's
 * Imports row (`tradeListDisplay.js :: tradeListsAsPrinted`) can print "No recorded imports.": the pool then says goods leave
 * "that entered it as imports the same season" two lines below a page that names none. Where the printed list holds no
 * import and trade is not stopped (a siege has its own lines in the pool, of the ordinary trade it stopped), the posture is
 * read as the posture ladder reads a town that is no entrepôt (`exportPosture.js :: deriveExportPosture`'s other arms, over the
 * export list the page prints: none, an isolated approach, one export, or more), so the line names only the trade printed.
 * The same holds where no ware passes through here (`chainsOnPage.js :: waresPassHere`, the one question).
 * @param {string | null} key the posture pool key (`exportPosturePoolKey`)
 * @param {unknown} settlement @param {unknown} posture the derived posture (`deriveExportPosture`)
 * @returns {string | null}
 */
export function entrepotUnderNoImport(key, settlement, posture) {
  if (key !== 'POSTURE: entrepot' || !settlement || typeof settlement !== 'object' || tradeStoppedHere(settlement)) return key;
  const printed = tradeListsAsPrinted(/** @type {Parameters<typeof tradeListsAsPrinted>[0]} */ (settlement));
  const sold = printed.exports.length;
  if (printed.imports.length > 0 && waresPassHere(settlement)) return key;
  const p = /** @type {{ access?: unknown }} */ (posture || {});
  return sold === 0 ? 'POSTURE: none' : p.access === 'isolated' ? 'POSTURE: vulnerable' : sold === 1 ? 'POSTURE: limited' : 'POSTURE: established';
}

// RULING-R (the eleventh chair, 2026-11-27), R5 / R10 / R12 (unit B2): A LINE THAT SAYS THE PLACE HAS SAVINGS OR PAYS ITS WAY
// STANDS DOWN WHERE THE PAGE'S OTHER SIDE SAYS IT OWES OR HAS NOTHING LAID BY. SURVEY S-B (RULING S-B-1, 2026-11-28): the code
// table that refused those vids here (SOLVENT_LINES) is retired: the lines DECLARE the two facts as atoms of the vocabulary
// (`no place debt`, `no nothing laid by`) in their own pools, and the kernel's one rule refuses them (`eligibleVariants`, the
// same pre-filter, then the same argmax by vid); the desks' door answers `place debt` (`facts/factsAnswered.js`).

/**
 * THE HEADER'S LASTING WORD (ROUND 1, wealth): every line of DS-ECO-1 but the siege's says what the place always is, so where a crisis in
 * force has lowered the word for prosperity the pool is chosen by the ordinary standing the header prints beside it ("Comfortable before the famine").
 * The siege's own lines, in the pool of a low rung on a working approach, say what is so today: there today's word stays.
 * @param {EconomyDeskSettlement|null|undefined} settlement @param {number} rank today's rung @param {string} access
 * @returns {string|null}
 */
export function lastingHeaderKey(settlement, rank, access) {
  const today = prosperityHeaderPoolKey(rank, access);
  if (!loweredByCrisisOf(settlement) || (today === LOW_ON_A_WORKING_APPROACH && besiegedHere(settlement))) return today;
  return prosperityHeaderPoolKey(prosperityRank(standingLabelOf(settlement?.economicState)), access);
}
const LOW_ON_A_WORKING_APPROACH = 'COMBINATION C4: a low rung on a working approach';
/** The header's middle pool: its line that names the economy says that money is left over, which no subsistence living leaves. */
const MIDDLE_HEADER = 'COMBINATION C3: the middle rungs';
/** The header's pools of a high rung, by the rung that chose them. */
const HIGH_HEADERS = Object.freeze([prosperityHeaderPoolKey(HIGH_RUNG_FROM, 'road'), prosperityHeaderPoolKey(HIGH_RUNG_FROM, 'isolated')].map(String));

/**
 * ONE TRADE OR MANY (ROUND 1, wealth): the header says how broad the economy is by its stored grade ("a specialist trade"), and the line under the
 * incomes counts their shares ("lives on more than one trade"). The grade is said only where the shares bear it out: one trade where one source
 * carries the place, several where none does, and a handful only where a few of them lead.
 * @param {string} grade `economicState.economicComplexity` @param {Parameters<typeof incomeMixPoolKey>[0]} rows the income rows the page prints
 * @returns {boolean}
 */
export function gradeFitsShares(grade, rows) {
  const mix = incomeMixPoolKey(rows);
  if (!mix) return true;
  const one = mix === 'INCOME MIX: one source carries the town';
  if (grade === COMPLEXITY_LABEL.SPECIALIZED || grade === COMPLEXITY_LABEL.LIMITED) return one;
  if (grade === COMPLEXITY_LABEL.CONCENTRATED) return mix === 'INCOME MIX: two or three sources between them';
  return !one || (grade !== COMPLEXITY_LABEL.HIGHLY_DIVERSIFIED && grade !== COMPLEXITY_LABEL.DIVERSIFIED);
}
/** @param {unknown} settlement @returns {boolean} */
const besiegedHere = (settlement) => activeCrisisTypes(/** @type {object} */ (settlement)).some((type) => crisisKindOf(type) === 'under_siege');
import { loweredByCrisisOf } from '../prosperityInCrisis.js';
import { standingLabelOf } from '../../facts/keep.js';
import { activeCrisisTypes, crisisKindOf } from '../../facts/crisisKind.js';
import { foodSourcesByYield, minorSourceFailedOf } from '../../facts/foodByYield.js';
import { sourceSpentOf } from '../../facts/leadingSourceSpent.js';

/** The desk's facts with one of them as a lens reads it. @param {object} options @param {Record<string, unknown>} known @returns {object} */
function factsWith(options, known) {
  const facts = /** @type {{ facts?: object | null }} */ (options).facts ?? {};
  return Object.freeze(Object.defineProperties({}, {
    ...Object.getOwnPropertyDescriptors(facts),
    ...Object.fromEntries(Object.entries(known).map(([key, value]) => [key, { value, enumerable: true }])),
  }));
}
import { shortestGoodOf } from '../shortestGood.js';
import { strategicValueNamed } from '../strategicValuePrinted.js'; // the one reader, shared with the Defence page; at the end, so no cited line moves
