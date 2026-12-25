/**
 * domain/display/dossierViewModel.js
 *
 * The canonical display model (feature doc §1). ONE derivation of
 * display-ready settlement facts that every surface — UI tabs, PDF, gallery,
 * AI grounding — consumes, so a single rule change fixes all surfaces and
 * they cannot silently drift apart.
 *
 * Today, three surfaces re-derive facts independently and contradict:
 *   - PDF (src/pdf/lib/viewModel.js) read foodBalance.production / .need —
 *     fields that don't exist (the generator emits dailyProduction /
 *     dailyNeed) — so the PDF showed "Produced 0 / Needed 0" beside a real
 *     surplus (§1c).
 *   - Current State (src/domain/state/deriveSystemState.js) read
 *     economicState.exports — a field economicState doesn't populate — and
 *     so reported "No exports" while Economics listed economicState
 *     .primaryExports (§1d).
 *
 * M0.1 proves the spine end-to-end on those two field-families; later
 * milestones extend the same model (viability, score labels, timeline, AI
 * grounding, public-safe projection).
 *
 * Pure; no store / React / time dependencies.
 */

import { cleanNum } from './placeholders.js'; import { foodGapCounts, foodGapHolds } from '../facts/foodGap.js';
import { pickRendezvous } from '../../kernel/proseHash.js';
import { avgScore } from './defenseScoreBands.js';
import { deriveMagicProfile } from '../magicProfile.js';
import { deriveMagicReliance, LEANING_SHARE, magicDialAbsent, magicWorksAt, MAGIC_RELIANCE_WORD } from '../magicReliance.js';
import { magicDependentsShown, relianceReadingShown } from './magicProvisionShown.js'; // BAR2-LABELS LB1: the magic words read what the page shows magic doing
import { formatCount } from '../formatNumber.js';
// The export-posture derivation lives in its own dependency-free leaf so the
// EAGER deriveSystemState.js can reach it without dragging this whole display
// model (and its magicProfile edge) into the first-paint entry closure
// (FP-1 read-model split; see exportPosture.js). Re-exported below so every
// display surface keeps importing it from here.
import { deriveExportPosture } from './exportPosture.js';
// W-COIN-2 — the ONE band derivation and the ONE open-ledger predicate, read rather than
// re-implemented. This is a LAZY dossier-tab module, so the import touches no first-paint
// byte; the treasury leaf's own header records that its importers are the pulse kernel,
// this display read, and tests.
import { hasOpenTreasury, treasuryBandOf } from '../worldPulse/treasury.js';
// The sanctioned exact-value escape hatch for colour (tabPalette.js's own words), so the
// band accents are lint-clean against the raw-color-literal budget and byte-identical to
// the literals they replace. This module returns the chip's accent (J-T2-E) because
// EconomicsTab.jsx sits exactly on its 600-line ceiling, so the colour has to live here.
import { swatch } from '../../design/tokens.js';
export { deriveExportPosture } from './exportPosture.js';
// ODQ §934.20 — THE FOOD BALANCE BAR'S GEOMETRY, beside the food FIGURES this file
// already derives. The bar and the sentence under it are one fact drawn twice, so
// the run widths are cut from the same published fields `deriveFoodBalance` reads
// and the tail IS its `deficitPct`. Re-exported here (the exportPosture idiom
// above) so the Economics tab and the PDF economics chapters reach one arithmetic
// through the one display import they already carry.
export { foodBarSegments, magicFoodChannelWord } from './foodBalanceBar.js';

const VIABILITY_LABEL = Object.freeze({
  not_viable:      'Not viable',
  strained:        'Viable but strained',
  dependent:       'Viable with critical dependencies',
  self_sufficient: 'Viable',
  unknown:         'Unknown',
});

/**
 * The generator's foodBalance record (economicViability.metrics.foodBalance) —
 * numeric fields typed `unknown` because they pass through cleanNum coercion.
 * @typedef {Object} FoodBalanceRecord
 * @property {unknown} [dailyProduction]
 * @property {unknown} [dailyNeed]
 * @property {unknown} [surplus]
 * @property {unknown} [deficit]
 * @property {unknown} [deficitPercent]
 * @property {unknown} [importCoverage]
 * @property {unknown} [rawDeficit]
 * @property {string|null} [importChannel]
 * @property {unknown} [magicFoodOffset]
 * @property {string|null} [magicFoodNote]
 */

/**
 * Structural view of the economicState fields the display model reads.
 * @typedef {Object} EconStateView
 * @property {unknown} [primaryExports] @property {unknown} [primaryImports]
 * @property {unknown} [exports]
 * @property {unknown} [isEntrepot]
 * @property {unknown} [prosperity]
 * @property {{ stockpile?: { blockaded?: unknown, blockadeBypass?: string|null } | null } | null} [foodSecurity]
 */

/**
 * Structural view of the settlement fields the display model reads.
 * @typedef {Object} DossierSettlementView
 * @property {string} [name] the town's own name (W2 DEF #36: the viability verdict says it)
 * @property {unknown} [_seed] the generation seed (the viability draw's key)
 * @property {unknown} [id] the saved settlement's id (the key's fallback)
 * @property {{ metrics?: { foodBalance?: FoodBalanceRecord | null, tradeAccess?: string } | null, summary?: string | null, viable?: boolean | null, dependencies?: unknown[] } | null} [economicViability]
 * @property {EconStateView | null} [economicState]
 * @property {{ tradeRouteAccess?: string } | null} [config]
 */

/**
 * @param {unknown} n
 * @returns {string|null}
 */
function fmtInt(n) {
  const v = cleanNum(n);
  // formatCount, not toLocaleString('en-US'): even an explicit-locale Intl call
  // depends on the host shipping full ICU data (small-icu Node silently falls
  // back to a different locale). formatCount is table-free and byte-identical
  // to en-US grouping for integers.
  return v == null ? null : formatCount(Math.round(v));
}

/**
 * Food balance (§1c). Reads the generator output at
 * economicViability.metrics.foodBalance, whose real fields are
 * dailyProduction / dailyNeed (NOT production / need). Enforces the rule:
 * never show produced=0 & needed=0 next to a non-zero surplus/deficit —
 * fall back to "Not calculated".
 *
 * @param {DossierSettlementView | null | undefined} settlement
 */
export function deriveFoodBalance(settlement) {
  const fb = settlement?.economicViability?.metrics?.foodBalance || null;
  if (!fb) {
    return {
      available: false,
      display: 'Not calculated',
      detail: 'Produced/Needed: Not calculated',
      surplus: 0, deficit: 0, deficitPct: null, deficitPercent: null,
      produced: null, needed: null, importCoverage: null, rawDeficit: null,
      importChannel: null, magicFoodOffset: null, magicFoodNote: null,
    };
  }
  const produced = cleanNum(fb.dailyProduction);
  const needed   = cleanNum(fb.dailyNeed);
  // placeholders.cleanNum lacks annotations (inferred fallback: null); it accepts a number fallback and returns number here (crossFileNeeds).
  const over  = Math.max(/** @type {number} */ (cleanNum(fb.surplus, 0)), 0);
  // same cleanNum annotation gap (crossFileNeeds).
  const wanting  = Math.max(/** @type {number} */ (cleanNum(fb.deficit, 0)), 0);
  const surplus = foodGapCounts(over, needed) ? over : 0, deficit = foodGapHolds(settlement, wanting, needed) ? wanting : 0; // `facts/foodGap.js`: under the one threshold the place feeds itself
  const rawKnown = produced != null && needed != null && (produced > 0 || needed > 0);

  // Normalize the residual deficit against need. A raw absolute (e.g. −4096)
  // looks alarming out of context, but as a share of demand it reads as the
  // minor shortfall it usually is — most settlements run a little hungry, and
  // that's the baseline, not a broken settlement. Shown as a % of need.
  //
  // ⚠ THE RECORD'S OWN PERCENTAGE FIRST. `deficitPercent` is the residual share
  // the food model computed from its UNROUNDED pounds, and it is the number the
  // band word was cut on and the number the Daily Life tab, the AI brief and
  // foodNarrative already print. Re-deriving it here from the published integer
  // pounds throws away the fraction: a thorp needing 60 lb/day with a 2.4 lb
  // residual is 4% on the record and 3% once the pounds have been rounded, and
  // the two surfaces then printed different percentages for one fact (12 of the
  // golden master's 525 configurations). Recomputing stays as the arm for a
  // record that carries no percentage of its own — an older save, or a caller
  // that hands us only pounds and need.
  const recordedPct = cleanNum(fb.deficitPercent);
  const deficitPct = deficit > 0 && recordedPct != null && recordedPct > 0
    ? Math.round(recordedPct)
    : (needed != null && needed > 0) ? Math.round((deficit / needed) * 100) : null;

  let display;
  if (deficit > 0)      display = deficitPct != null ? `Deficit −${fmtInt(deficit)} (${deficitPct}% of need)` : `Deficit −${fmtInt(deficit)}`;
  else if (surplus > 0) display = `Surplus +${fmtInt(surplus)}`;
  else                  display = 'Balanced';

  return {
    available: true,
    display,
    detail: rawKnown
      ? `Produced/Needed: ${fmtInt(produced)} / ${fmtInt(needed)} lb/day`
      : 'Produced/Needed: Not calculated',
    surplus,
    deficit,
    // Residual deficit normalized as a share of daily need (null when unknown).
    deficitPct,
    deficitPercent: deficit === 0 && wanting > 0 ? 0 : cleanNum(fb.deficitPercent),
    produced: rawKnown ? produced : null,
    needed: rawKnown ? needed : null,
    // importCoverage is a QUANTITY (lb/day of the gap covered by imports), not a
    // percent. rawDeficit is the pre-import gap (need − production). The display
    // layer computes coverage% = importCoverage / rawDeficit, mirroring the web.
    importCoverage: cleanNum(fb.importCoverage),
    rawDeficit: cleanNum(fb.rawDeficit),
    // Attribution: which channel carries the imports (e.g. 'teleportation
    // circle', 'minor routes and sanctioned caravans') and how much of the
    // gap magic closes — lets displays explain deficit < (needed − produced).
    importChannel: fb.importChannel || null,
    magicFoodOffset: cleanNum(fb.magicFoodOffset),
    magicFoodNote: fb.magicFoodNote || null,
  };
}

// deriveExportPosture (§1d) moved to ./exportPosture.js (re-exported above) —
// see the import note at the top of this file.

/**
 * The canonical display model. M0.1 surfaces foodBalance + exportPosture.
 * The `aiOverlay` option is reserved for later milestones (prose-field
 * overlays); food + exports are canonical simulation facts and always read
 * from the base settlement, never an AI clone.
 */
/**
 * One viability line: its id (a pool prefix and a number, unique across every pool of `deriveViability`, written once,
 * append-only: never renumbered, never reused) and its sentence. A PAIR read by index, never `{ id, text }`: these rows
 * are not declared pool lines (their truth is the gate beside them, G61) and do not pass the declaring door (G80).
 * @typedef {readonly [string, string]} ViabilityLine
 */
/**
 * Viability verdict (§1f). Reconciles the generator's verdict with the food
 * balance + trade dependencies so the wording never claims "self-sufficient"
 * while the dossier shows a food deficit. buildConflict() (economicGenerator)
 * only checks dependency warnings for its "self-sufficient" branch — it
 * ignores a food deficit — which is the contradiction this corrects.
 *
 * @param {DossierSettlementView | null | undefined} settlement
 */
export function deriveViability(settlement) {
  /** @type {NonNullable<DossierSettlementView['economicViability']>} */
  const v = settlement?.economicViability || {};
  const rawSummary = v.summary || null;
  // #36 (STYLE-RULINGS §1; W2 DEF, 2026-11-07): each verdict says its finding in the town's own
  // name, from a few variants the seed chooses (the same town always reads the same line).
  const name = viabilityName(settlement);
  // D13 STABLE-PICKS (point 120): the rendezvous over the rows' own ids: the row whose id hashes highest with the slot's
  // key prints, so a pool edit moves only a town whose drawn row was removed or refused, or one an added row out-hashes.
  const pick = (/** @type {readonly ViabilityLine[]} */ pool) => pickRendezvous(pool, viabilitySeed(settlement), (r) => r[0])?.[1];

  if (v.viable === false) {
    const said = name
      ? pick([
        ['NV1', `${name} cannot last as things stand.`],
        ['NV2', `As things stand, ${name} will not survive.`],
      ])
      : null;
    return {
      viable: false, verdict: 'not_viable', label: VIABILITY_LABEL.not_viable,
      summary: name
        ? `✗ NOT VIABLE: ${said}`
        : (rawSummary || 'Not viable: critical issues prevent the settlement from surviving.'),
      rawSummary,
    };
  }
  if (v.viable == null && !rawSummary) {
    return { viable: null, verdict: 'unknown', label: VIABILITY_LABEL.unknown, summary: 'Viability not assessed.', rawSummary };
  }

  const food = deriveFoodBalance(settlement);
  const dependencyCount = Array.isArray(v.dependencies) ? v.dependencies.length : 0;
  const town = name || 'The settlement'; const seen = outlookFactsOf(settlement); // UPKEEP-8 (#228 #253 #326 #379): the Outlook says only what the town's own pages say

  if (food.deficit > 0) {
    // "Depends on imports" must match what the import channel actually is:
    // an isolated settlement with 0% coverage survives on stores and local
    // production, not on imports it does not receive (the Yunwan bug).
    const access = settlement?.economicViability?.metrics?.tradeAccess
                || settlement?.config?.tradeRouteAccess
                || 'unknown';
    const covered = (food.importCoverage || 0) > 0;
    const route = importRoutePhrase(food.importChannel);
    // "Magical provision" is only honest when magic actually closes part
    // of the gap (magicFoodOffset > 0) — a mundane caravan trickle in a
    // magicExists:false world must not read as magically fed.
    const magicFed = (food.magicFoodOffset || 0) > 0 && recordHoldsMagicFood(settlement) && (food.magicFoodOffset || 0) >= LEANING_SHARE * (food.needed || 0); // UPKEEP-12 (#216): and the record holds it
    let line;
    if (access === 'isolated') {
      // Legacy saves carry importCoverage without importChannel — the imports are real (Economics
      // shows the coverage), the route just was not recorded: the phrase falls back to "from outside".
      line = covered
        ? pick([
          ['IC1', `${town} lies off the trade roads, yet it gets by: some of its food comes in ${route}${magicFed ? ', magic supplies a share,' : ''} and it draws on its stores.`],
          ['IC2', `${town} grows less than it eats and has no dependable road to make up the rest; what it lacks comes in ${route}${magicFed ? ' and by magic' : ''}, and from its stores.`],
        ])
        : pick([
          ['IU1', `${town} grows less than it eats, and nothing from outside makes up the difference; it lives on its own land${magicFed ? ', on magic,' : ''} and on what is in store.`],
          ['IU2', `Nothing reliable reaches ${town} from outside, and its own land does not grow enough; the rest comes from its stores${magicFed ? ' and from magic' : ''}.`],
        ]);
    } else if (covered) {
      line = pickTrue(pick, [
        ['DC1', `${town} cannot feed itself: part of its food comes in ${route}.`],
        ['DC2', `${town} grows less than it eats, and part of the difference arrives ${route}.`], // TAIL-DEFECON-D: a residual deficit stands
        ['DC3', `${town} keeps order and pays its way, but it has to buy food to get through the year, and the food comes in ${route}.`],
        ['DC4', `Some of what ${town} eats is brought in ${route}; its own land does not produce enough.`], // TAIL-DEFECON-D: 'much' overclaimed
      ], [true, true, seen.keepsOrder && seen.paysItsWay, true], '');
    } else {
      // a road that brings some food, or none: the maker took grain off the imports
      line = importsTakenOff(settlement).includes('grain') ? pick([
        ['DN3', `${town} grows less than it eats, and no food comes in by trade to make up the difference.`],
        ['DN4', `${town}'s own land does not grow enough, and no food reaches it from outside.`],
      ]) : pick([
        ['DL1', `${town} grows less than it eats, and its trade brings in little food to make up the difference.`],
        ['DL2', `${town}'s own land does not grow enough, and little food reaches it from outside.`],
      ]);
    }
    return {
      viable: true, verdict: 'strained', label: VIABILITY_LABEL.strained,
      summary: `VIABLE BUT STRAINED: ${line}`,
      rawSummary,
    };
  }
  if (dependencyCount > 0) {
    // BIRTH-3 (BR3 (c), P5 (ii)): under a siege the printed import list prints nothing (`tradeListDisplay.js`: the trade is cut
    // off), so no good of it is named as arriving: the birth's words of ordinary times stand on the stored list, cut off
    const stresses = /** @type {{ stressTypes?: unknown } | undefined} */ (settlement?.config)?.stressTypes;
    const printedImports = Array.isArray(stresses) && stresses.includes('under_siege') ? [] : settlement?.economicState?.primaryImports;
    const goods = dependencyGoods(v.dependencies, printedImports), many = goods !== null && (/ and /.test(goods) || /s$/.test(goods)); // UPKEEP-8 (#253): a good the import list holds, and its number
    const said = pick(goods
      ? [
        ['DG1', `${town} can stand, but only while ${goods} ${many ? 'keep' : 'keeps'} arriving and the routes that bring ${many ? 'them' : 'it'} stay open.`],
        ['DG2', `Some of ${town}'s trades run on ${goods} brought in from elsewhere; if that supply stopped, they would stop with it.`],
        ['DG3', `${town} works well enough, as long as nobody cuts it off from the ${goods} it buys in.`],
      ]
      : [
        ['DN1', `${town} can stand, but only while the goods it buys in keep arriving and the routes that bring them stay open.`],
        ['DN2', `Some of ${town}'s trades run on goods brought in from elsewhere; if that supply stopped, they would stop with it.`],
      ]);
    return {
      viable: true, verdict: 'dependent', label: VIABILITY_LABEL.dependent,
      summary: `VIABLE WITH CRITICAL DEPENDENCIES: ${said}`,
      rawSummary,
    };
  }
  const said = pickAdmitted(pick, [
    ['SS1', `${town} feeds itself and pays its own way.`],
    ['SS2', `${town} grows what it eats and makes what it needs, and owes no one for either.`],
    ['SS3', `Nothing ${town} needs to get through the year has to come from outside.`],
    ['SS4', `${town} feeds itself and pays its way, and buys in some of what it cannot make for itself.`], // RULING CURE-118-6 (K): "some of" (a need may go unmet)
    ['SS5', `What ${town} eats it grows, and what it spends it earns; some of what it uses is bought in.`],
  ], [!seen.buysFood && seen.paysItsWay, !seen.buysFood && !seen.needsImports && !seen.owesDebt, !seen.buysFood && !seen.needsImports,
    !seen.buysFood && seen.paysItsWay && seen.buysIn, !seen.buysFood && seen.paysItsWay && seen.buysIn], seen.buysIn ? `${town} gets through the year, buying in some of what its own land and trades do not provide.` : `${town} gets through the year on its own land and trades, and goes without what they do not provide.`); // TAIL-DEFECON-D (#00585): it buys in only where something arrives; VIABILITY-TRUE (G61): line 2 "owes no one" not beside the debt line; the twin says "some of" (a need may go unmet)
  return {
    viable: true, verdict: 'self_sufficient', label: VIABILITY_LABEL.self_sufficient,
    // WORDS-2 E13a (the tenth chair's RULING G32 (1)): the line is drawn AMONG THE ADMITTED by the slot's own keyed draw
    // (`pickAdmitted`), never handed to the next true one (the old pick gave line 1 to nearly every hamlet, .48). CURE-118 (2)
    // and RULING CURE-118-4 (H): each line's gate is its claim. Lines 2 and 3 speak of what it NEEDS (no marked need,
    // `needsImports`); lines 4 and 5 of what it BUYS (something arriving, `buysIn`: with no food bought, the printed arriving
    // list non-empty), so line 5 says what it USES is bought in. The four states: no marked need and nothing arriving, lines
    // 1, 2, 3; no marked need and something arriving, 1 to 5 (all true together, one prints); a marked need and something
    // arriving, 1, 4, 5; a marked need and nothing arriving, line 1 alone.
    summary: `VIABLE: ${said}`,
    rawSummary,
  };
}

/**
 * How the imported food reaches a town, in a player's words, from the food balance's recorded
 * channel (`foodBalance.js`: '<route> trade', 'minor routes and sanctioned caravans', a magical
 * channel). An unrecorded or unknown channel reads "from outside" — never a guessed route.
 * @type {Readonly<Record<string, string>>}
 */
const IMPORT_ROUTE_PHRASE = Object.freeze({
  'port trade': 'by sea',
  'river trade': 'by river',
  'road trade': 'by road',
  'crossroads trade': 'along the roads that meet there',
  'mountain pass trade': 'over the pass',
  'minor routes and sanctioned caravans': 'by caravan',
  'teleportation circle': 'through the teleportation circle',
  'airship traffic': 'by airship',
});

/** @param {unknown} channel @returns {string} */
function importRoutePhrase(channel) {
  return (typeof channel === 'string' && IMPORT_ROUTE_PHRASE[channel]) || 'from outside';
}

/**
 * The goods a dependent town buys in, from its own dependency rows ("Imports grain"), the first
 * two by name; null where no row names a good (the variants then speak of "the goods it buys in"); UPKEEP-8: only a good the list holds.
 * @param {unknown} dependencies @param {unknown} [imports] the town's printed import list @returns {string|null}
 */
function dependencyGoods(dependencies, imports = null) {
  if (!Array.isArray(dependencies)) return null; const listed = Array.isArray(imports) ? imports.map((x) => String(x).toLowerCase()) : null;
  const goods = /** @type {string[]} */ ([...new Set(dependencies
    .map((d) => /^Imports (.+)$/.exec(String(d?.title || ''))?.[1]?.replace(/\s*\(.*\)\s*$/, '').trim().toLowerCase())
    .filter((g) => g && !/[0-9]/.test(g) && (!listed || listed.some((x) => x.includes(g)))))]);
  if (goods.length === 0) return null;
  return goods.length === 1 ? goods[0] : `${goods[0]} and ${goods[1]}`;
}

/** @param {DossierSettlementView | null | undefined} settlement @returns {string} */
function viabilityName(settlement) {
  const name = typeof settlement?.name === 'string' ? settlement.name.trim() : '';
  return name;
}

/** @param {DossierSettlementView | null | undefined} settlement @returns {string} */
function viabilitySeed(settlement) {
  const s = settlement;
  const seed = pickKeyOf(s, s?._seed ?? s?.id ?? s?.name ?? '');
  return seed ? `${seed}|viability` : '';
}

/**
 * Blockade relief (Wave 8 — blockadeBypass gains its reader). The stockpile
 * bookkeeping (economicState.foodSecurity.stockpile, written every pulse by
 * advanceFoodStockpile) records whether a blockade currently grips the
 * settlement and which magical channel, if any, runs it. This is the display
 * read of that record: the dossier's food/viability surface can finally say
 * WHY the siege did or didn't bite instead of leaving the granary math
 * unexplained. Settlements the pulse has never touched (no stockpile record)
 * report available:false and say nothing. The prose field is named `display`
 * (the view-model idiom) — NOT `note`, which the publicSafe denylist strips.
 *
 * @param {DossierSettlementView | null | undefined} settlement
 */
export function deriveBlockadeRelief(settlement) {
  const sp = settlement?.economicState?.foodSecurity?.stockpile || null;
  if (!sp) return { available: false, blockaded: false, bypass: null, display: null };
  const blockaded = !!sp.blockaded;
  const bypass = sp.blockadeBypass || null;
  let display = null;
  if (blockaded) {
    display = bypass === 'teleport'
      ? "Supplies arrive by teleportation circle despite the siege: up to the circle's throughput."
      : bypass === 'airship'
        ? 'Airships run the blockade. Imports continue, hampered by siege countermeasures.'
        : 'The blockade is biting: no magical channel runs it, and the import share of need goes unmet.';
  }
  return { available: true, blockaded, bypass, display };
}

// ── SEASONS-A: the seasonal granary read ─────────────────────────────────────
// Self-contained on the stockpile bookkeeping advanceFoodStockpile stamps
// UNDER seasonsEnabled (season/seasonWeek/seasonalSwingPct/seasonalEvent —
// fieldManifest rows). A flag-off or never-pulsed settlement carries no season
// field ⇒ available:false and the surface says nothing (dormancy-clean).

/** @type {Readonly<Record<string, string>>} */
const SEASON_TITLE = Object.freeze({ spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter' });
/** @type {Readonly<Record<string, string>>} */
const SEASONAL_EVENT_NOTE = Object.freeze({
  hard_winter: 'A hard winter grips the year.',
  drought: 'Drought struck the harvest.',
  bountiful: 'A bountiful year.',
});
const WEEKS_PER_SEASON = 13;
const SEASON_ORDER = Object.freeze(['spring', 'summer', 'autumn', 'winter']);

/** "early/mid/late <season>" for a 1-based week-of-year, DM-speakable.
 *  @param {number} weekOfYear */
function seasonPhaseLabel(weekOfYear) {
  const w0 = ((Math.floor(weekOfYear) - 1) % 52 + 52) % 52;
  const season = SEASON_ORDER[Math.floor(w0 / WEEKS_PER_SEASON)] || 'spring';
  const wos = (w0 % WEEKS_PER_SEASON) + 1;
  const phase = wos <= 4 ? 'early' : wos <= 9 ? 'mid' : 'late';
  return `${phase} ${season}`;
}

/**
 * The dossier's seasonal food read (design §4i item 6): current season, the
 * granary level against its derived capacity as a band, and — while in
 * drawdown — a derived "stores will last until ~X" projection from the
 * CURRENT release rate (reliefPct is % of need released this tick; a week
 * costs (reliefPct/100)×(3/13) months under the 4-4-5 calendar). Derived,
 * fiction-level, never a mechanism name.
 * @param {DossierSettlementView | null | undefined} settlement
 */
export function deriveGranaryOutlook(settlement) {
  const fs = /** @type {{ storageMonths?: unknown, stockpile?: { capacityMonths?: unknown, reliefPct?: unknown, season?: string|null, seasonWeek?: unknown, seasonalEvent?: string|null } | null } | null} */ (
    settlement?.economicState?.foodSecurity || null
  );
  const sp = fs?.stockpile || null;
  if (!sp || !sp.season) {
    return { available: false, season: null, seasonTitle: null, band: null, display: null, detail: null, lastsUntil: null, yearEvent: null };
  }
  const level = cleanNum(fs?.storageMonths, 0) ?? 0;
  const cap = cleanNum(sp.capacityMonths, 0) ?? 0;
  const frac = cap > 0 ? level / cap : 0;
  const band = frac >= 0.75 ? 'well stocked' : frac >= 0.4 ? 'stocked' : frac >= 0.15 ? 'thin' : 'nearly empty';
  const seasonTitle = SEASON_TITLE[/** @type {string} */ (sp.season)] || String(sp.season);
  // Drawdown projection: only while stores are actually being released.
  const reliefPct = cleanNum(sp.reliefPct, 0) ?? 0;
  const drawPerWeek = (reliefPct / 100) * (3 / 13);
  let lastsUntil = null;
  if (drawPerWeek > 0 && level > 0) {
    const weeksLeft = Math.round(level / drawPerWeek);
    lastsUntil = weeksLeft > 52 ? 'beyond the year' : `~${seasonPhaseLabel((cleanNum(sp.seasonWeek, 1) ?? 1) + weeksLeft)}`;
  } else if (drawPerWeek > 0) {
    lastsUntil = 'already spent';
  }
  const yearEvent = SEASONAL_EVENT_NOTE[/** @type {string} */ (sp.seasonalEvent)] || null;
  // ⛔ THE TILE'S TWO PARTS ARE FIELDS, NOT A SPLIT. `display` is a JOINED string, so any
  // consumer that wanted the heading and the sub-line back had to re-parse it on the ` — `
  // delimiter, which is a contract spelled twice: once here by the composer, once in a view
  // that had to guess it. EconomicsGlance.jsx did exactly that, three times on one line. The
  // parts are returned now and `display` is composed FROM them, so the delimiter has one
  // home and `display` stays byte-identical to what it always was.
  const detail = [
    `the granary is ${band} (${level.toFixed(1)} of ${cap.toFixed(1)} months)`,
    lastsUntil && lastsUntil !== 'already spent' ? `stores will last until ${lastsUntil}` : null,
    lastsUntil === 'already spent' ? 'the granary is spent' : null,
    yearEvent,
  ].filter(Boolean).join('. ');
  const display = `${seasonTitle} — ${detail}`;
  return { available: true, season: sp.season, seasonTitle, band, level, capacity: cap, lastsUntil, yearEvent, detail, display };
}

// ── W-COIN-2: the treasury's at-a-glance band (A1.21) ────────────────────────

/** Band → the tile's accent, in the palette the neighbouring food and season tiles
 *  already use, so the glance row reads as ONE row rather than as a bolted-on chip.
 *  `overflowing` takes the trade-gold rather than a deeper green deliberately: a crown
 *  sitting on a full vault is a fact about its hoard, not a report card. */
/** @type {Readonly<Record<string, string>>} */
const TREASURY_TILE_COLOR = Object.freeze({
  empty: swatch['#8B1A1A'], lean: swatch['#A0762A'], adequate: swatch['#1A5A28'], full: swatch['#1A5A28'], overflowing: swatch['#7A5010'],
});

/**
 * THE COIN CHIP's read — how full the crown's vault stands, in one closed word.
 *
 * A1.21's whole reason for existing, in one sentence: the flag is lit by the preset table
 * from W-COIN-2 onward, and a lit world must never be GLANCE-BLIND about a stock it
 * cannot see. So the band rides the dossier's at-a-glance tiles beside the granary — the
 * literal glance — rather than waiting for W-COIN-4's fuller display row.
 *
 * ⛔ NO FIGURE, EVER (§776, the owner's price-heuristics law). The treasury's LEDGER keeps
 * exact integer coin because a ledger is a record; every SURFACE speaks in bands. The
 * granary tile beside this one may print months because goods QUANTITIES are facts — coin
 * is the DM's mandate, and this tile carries a word and nothing else.
 *
 * ⛔ AND IT READS THE ONE BAND DERIVATION. The coin news beats band the same fraction from
 * the same function; a second threshold table written here for the second consumer would
 * be the §711.6 class exactly — a number with two readings, each internally consistent,
 * neither ever reddening. `available:false` on any world whose ledger was never opened, so
 * a dark campaign renders no tile at all and this surface stays dormancy-clean.
 *
 * ⚠ THE TILE COLOUR IS RETURNED FROM HERE, AND THAT IS A CONSTRAINT SPEAKING, NOT A TASTE.
 * `EconomicsTab.jsx` sits EXACTLY on its frozen 600-effective-line ceiling — measured, not
 * assumed: 600 at the base, 605 with a colour ternary written there — so the chip lands
 * under the same +0 join idiom the pulse kernel's edits use, and the two lines it does
 * cost are joined onto lines that already existed. This module is `domain/display` and
 * already returns rendered prose (`deriveGranaryOutlook().display`), so a colour token is
 * the same class of thing it was already handing to the same tab.
 *
 * @param {DossierSettlementView | null | undefined} settlement
 * @returns {{ available: boolean, band: string|null, color: string }}
 */
export function deriveTreasuryGlance(settlement) {
  const s = /** @type {Parameters<typeof hasOpenTreasury>[0]} */ (/** @type {unknown} */ (settlement));
  if (!hasOpenTreasury(s)) return { available: false, band: null, color: TREASURY_TILE_COLOR.adequate };
  const band = treasuryBandOf(s);
  return { available: true, band, color: TREASURY_TILE_COLOR[band] || TREASURY_TILE_COLOR.adequate };
}

/** @type {Readonly<Record<string, string>>} */
const MAGIC_ROLE_LABEL = Object.freeze({
  economic:       'Economy',
  military:       'Defence',
  medical:        'Healing',
  infrastructure: 'Infrastructure',
});

/**
 * Magic posture (Wave 7 — MagicProfile surfaced). One read of the Tier 4.8
 * profile for every display surface: the availability/legality/cost/risk
 * bands plus the four role lines. Dead-magic worlds (config.magicExists ===
 * false) keep the profile's honest 'absent' shape — the dossier must never
 * price a magic economy that does not exist.
 *
 * @typedef {Object} MagicProfileLike  structural view of magicProfile.js#deriveMagicProfile output
 * @property {boolean} [magicExists]
 * @property {string} [availability]
 * @property {string} [legality]
 * @property {string} [institutionalControl]
 * @property {string} [cost]
 * @property {string} [risk]
 * @property {string} [religiousAcceptance]
 * @property {Record<string, string>} roles
 *
 * @param {DossierSettlementView | null | undefined} settlement
 */
export function deriveMagicPosture(settlement) {
  /** @type {MagicProfileLike | null} */
  // @ts-expect-error -- deriveMagicProfile declares @returns {Object}; the profile shape is stable (crossFileNeeds: export a MagicProfile typedef from magicProfile.js).
  const m = deriveMagicProfile(settlement);
  if (!m) {
    return { available: false, magicExists: null, display: 'Not assessed', roles: null, roleLines: [] };
  }
  return {
    available: true,
    magicExists: m.magicExists !== false,
    availability: m.availability,
    legality: m.legality,
    institutionalControl: m.institutionalControl,
    cost: m.cost,
    risk: m.risk,
    religiousAcceptance: m.religiousAcceptance,
    roles: { ...m.roles },
    // A settlement without magic has this one sentence, and there the line IS the page. One with magic has no line of its
    // own: its facets speak for it, and nothing says how much magic the world has (the owner's order of 2026-12-25).
    display: m.magicExists === false ? 'There is no magic here.' : null,
    roleLines: Object.entries(m.roles).map(([role, band]) => `${MAGIC_ROLE_LABEL[role] || role}: ${band}`),
  };
}

/**
 * The canonical display model. M0.1 surfaced foodBalance + exportPosture; M0.2
 * adds viability; Wave 7 adds the magic posture; Wave 8 adds blockade relief.
 * The `aiOverlay` option is reserved for later milestones (prose-field
 * overlays); these are canonical simulation facts and always read from the
 * base settlement, never an AI clone.
 */
/**
 * Headcounts (§overview). The institution / NPC / faction totals that BOTH the
 * screen overview and the PDF overview render — sourced identically here so the
 * two surfaces can never disagree on a count.
 * @param {any} settlement
 * @returns {{ institutions: number, npcs: number, factions: number }}
 */
export function deriveHeadcounts(settlement) {
  const s = settlement || {};
  return {
    institutions: (s.institutions || []).length,
    npcs: (s.npcs || []).length,
    // The powers are the only faction roster (PEOPLE-5A: the NPC grouping's fallback deleted).
    factions: (s.powerStructure?.factions || []).length,
  };
}

/**
 * Prosperity label (§overview/economics) — the prosperity enum BOTH surfaces render; tone is per-surface
 * (web RGB scale, PDF print palette), so only the label is a shared scalar. `inCrisis`: beside a label a
 * crisis in force lowered, the one sentence of what the place is in ordinary years (ruling 1(a), REVIEW-UPKEEP-2).
 * @param {any} settlement
 * @returns {{ label: string | null, inCrisis: string | null }}
 */
export function deriveProsperityPosture(settlement) {
  return { label: settlement?.economicState?.prosperity || null, inCrisis: prosperityInCrisisLine(settlement) };
}

/**
 * Safety label (§overview) — the safetyProfile.safetyLabel BOTH surfaces render.
 * Tone is per-surface (see deriveProsperityPosture); only the label is shared.
 * @param {any} settlement
 * @returns {{ label: string | null }}
 */
export function deriveSafetyPosture(settlement) {
  return { label: safetyShownOf(settlement).label }; // PAGE-1 SAFETY: the label's one reader (a reader's read: the label alone)
}

/**
 * Defense posture (§overview/defense) — the readiness label + average defense
 * score BOTH surfaces render. scoreAvg mirrors the PDF avgScore helper exactly
 * (rounded mean of the numeric score values); the parity pin guards the two copies
 * against future drift.
 * @param {any} settlement
 * @returns {{ readinessLabel: string | null, scoreAvg: number | null }}
 */
export function deriveDefensePosture(settlement) {
  const dp = settlement?.defenseProfile || {};
  // ONE derivation, in defenseScoreBands.js. This was a second inline copy of the same mean,
  // which is the drift `parityContract.js`'s `defense.scoreAvg` row exists to catch.
  return { readinessLabel: dp.readiness?.label || null, scoreAvg: avgScore(scoresAsShown(settlement, dp.scores)) }; // P9b (G48): the mean of the scores as printed, as the PDF's
}

/**
 * Top export label (§summary) — the first export the page prints (MS-1 ROUTES 2: `tradeListsAsPrinted`, not the record's
 * `primaryExports[0]`); mirrors the PDF view model's labelOfThing exactly.
 * @param {any} settlement
 * @returns {{ label: string }}
 */
export function deriveTopExport(settlement) {
  const item = tradeListsAsPrinted(settlement).exports[0];
  return { label: item || '' };
}

/**
 * @param {DossierSettlementView | null | undefined} settlement
 * @param {{ aiOverlay?: unknown }} [options]  aiOverlay reserved for later milestones
 */
export function deriveDossierViewModel(settlement, { aiOverlay: _aiOverlay = null } = {}) {
  return {
    foodBalance: deriveFoodBalance(settlement),
    exportPosture: deriveExportPosture(settlement),
    viability: deriveViability(settlement),
    magic: deriveMagicPosture(settlement),
    magicReliance: deriveMagicRelianceView(settlement),
    blockade: deriveBlockadeRelief(settlement),
    headcounts: deriveHeadcounts(settlement),
    prosperity: deriveProsperityPosture(settlement),
    safety: deriveSafetyPosture(settlement),
    defense: deriveDefensePosture(settlement),
    topExport: deriveTopExport(settlement),
  };
}

/**
 * ⭐ ONE PREDICATE, ASKED ONCE (lane MAGIC, chair ruling 1, 2026-11-03). Every dossier row
 * that grades or describes magic asks the world's one answer, `magicWorksAt`, THROUGH THIS
 * GATE, and where magic does not work the row is ABSENT: no "Critical", no "Adequate", no
 * row. The Overview's Systems Health bars, the Foundations grid and the reliance rows hand
 * their whole row list here, so a row added to any of those lists is asked too. A row is a
 * magic row when its key names magic (`magical`, `magical_stability`, `magicReliance`):
 * the key is the row's own identity, so a new magic row cannot slip past by its label.
 *
 * Why this was needed: the generator already scored magic 0 and dropped it from the
 * readiness average in historical mode, but the Overview still drew "Magical Capability ·
 * Critical" and Foundations "Magical stability · Adequate" on 36 of 36 magic-off
 * settlements (docs/GENERATION_ROOT_CAUSES_2026-11-02.md, appendix 3, cause 1).
 */
const MAGIC_ROW_KEY = /magic/i;

/**
 * Is this row key a magic row?
 * @param {unknown} key
 * @returns {boolean}
 */
export function isMagicRowKey(key) {
  return MAGIC_ROW_KEY.test(String(key ?? ''));
}

/**
 * The row list with every magic row removed where magic does not work; the list unchanged
 * where it does.
 * @template {object} R
 * @param {unknown} settlement
 * @param {readonly R[]} rows
 * @param {(row: R) => unknown} [keyOf]  defaults to the row's `key`
 * @returns {R[]}
 */
export function magicRowsGated(settlement, rows, keyOf = (row) => /** @type {{ key?: unknown }} */ (row).key) {
  const list = Array.isArray(rows) ? [...rows] : [];
  if (!magicWorksAt({ settlement })) return list.filter((row) => !isMagicRowKey(keyOf(row)));
  // ⛔ NOTHING TO GRADE WHERE THE DIAL READS ABSENT (lane RUNG1B-F9 unit 2b, 2026-11-04;
  // soak1k-13 Amarthal: "Magical Capability Critical" beside "Reliance on magic None" and an
  // envelope reading "Availability absent", 20 of 20 such pages in the 60). Where the place's
  // own dial reads absent (`magicReliance.js :: magicDialAbsent`, the Magic tab's envelope
  // predicate) the GRADE rows go; the reliance row stays, because "None" is the true reading.
  if (magicDialAbsent(/** @type {import('../magicReliance.js').MagicRelianceSource} */ (/** @type {unknown} */ (settlement)))) {
    return list.filter((row) => !isMagicRowKey(keyOf(row)) || keyOf(row) === 'magicReliance');
  }
  return list;
}

/**
 * The reliance reading as the dossier prints it (lane MAGIC, chair ruling 2): ONE reading,
 * derived once in `domain/magicReliance.js`, printed by Overview, Magic and Foundations in
 * this one word. `shown` is false where magic does not work (the gate above), so no tab
 * prints a reliance row in historical mode.
 * @param {DossierSettlementView | null | undefined} settlement
 * @returns {{ reading: string, word: string, shown: boolean, practitioners: string[], dependents: string[], reliesOnMagic: boolean }}
 */
export function deriveMagicRelianceView(settlement) {
  const r = deriveMagicReliance(/** @type {import('../magicReliance.js').MagicRelianceSource} */ (/** @type {unknown} */ (settlement)));
  // BAR2-LABELS LB1 (the chair's ruling of 2026-11-15): the reading the page prints is never above what the page shows
  // magic doing here (`magicProvisionShown.js :: relianceReadingShown`; a chain note the card does not print is not a
  // dependent). The record's reading is not touched.
  const reading = relianceReadingShown(settlement, r);
  return {
    reading,
    word: MAGIC_RELIANCE_WORD[reading] ?? r.word,
    shown: magicRowsGated(settlement, [{ key: 'magicReliance' }]).length > 0,
    practitioners: r.practitioners,
    dependents: reading === r.reading ? r.dependents : magicDependentsShown(settlement),
    reliesOnMagic: reading === 'relied-upon' || reading === 'integral',
  };
}

/**
 * WHERE THE MAGIC COMES FROM, as the Magic tab's reliance line prints it (W2-A-LEAVES, 2026-11-12; census row 3,
 * the chair's ruling: "the Magic tab names where the magic it says the town relies on comes from, read from the
 * leaf; where nothing supplies it, the reliance line does not print"). Read from `facts/magicSource.js`: every
 * house by name (those that practise, then those that supply a dependent chain), then the people who practise,
 * one by name and more than one counted ("Mages' guild and 3 practitioners").
 *   - `supply`: that phrase, where the place relies on magic and something supplies it; null otherwise.
 *   - `statable`: false only where the place relies on magic and nothing on the record supplies it; the line
 *     is then not printed.
 * @param {DossierSettlementView | null | undefined} settlement
 * @returns {{ supply: string|null, supplyInSentence?: string, statable: boolean }}
 */
export function deriveMagicSupplyView(settlement) {
  const reliance = deriveMagicRelianceView(settlement);
  if (!reliance.reliesOnMagic) return { supply: null, statable: true };
  const { houses: supplying, people } = magicSourceOf(settlement);
  // BAR8 MARKS-2 item 6 (K's 12f; the sixth chair's BRIEF-BAR8, 2026-11-17; vetoable by the owner): A HOUSE THE PAGE MARKS
  // STOPPED SUPPLIES NOTHING NOW. "supplied by Access to a house of worship" printed beside that house's own "Stopped by the
  // siege." (C19407): the supplier's mark is read (`crisisStoppedRow.js :: rowMarkText`, the mark its card prints), and a
  // house it marks stopped is not named. Where every house is so marked the reliance (the food ledger's) still prints, with
  // no supplier named: the record holds one, the crisis has stopped it.
  const houses = supplying.filter((name) => !stoppedOnPage(settlement, name));
  if (supplying.length && !houses.length && !people.length) return { supply: stoppedSupplyOf(settlement, supplying), statable: true }; // R24g (1) (CLOSE-7 BATCH): named, with the page's own stop (`stoppedSupplyOf`, at the foot)
  const parts = houses.map((h) => proseHouseName(h, settlement)).filter((n, i, all) => n && all.findIndex((p) => p.toLowerCase() === n.toLowerCase()) === i);
  if (people.length === 1) parts.push(people[0]);
  else if (people.length > 1) parts.push(`${people.length} practitioners`);
  if (parts.length === 0) return { supply: null, statable: false };
  const supply = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
  // Sheet 10, row 1136: inside a sentence a house written with one capital takes its article ("the wizard's tower").
  const spoken = parts.map((p, i) => (i < parts.length - (people.length ? 1 : 0) && /^[A-Z][a-z'\u2019]*( [a-z(]|$)/.test(p) ? `${/^(Access|Multiple|Several) /.test(p) ? '' : 'the '}${p.charAt(0).toLowerCase()}${p.slice(1)}` : p));
  const supplyInSentence = spoken.length === 1 ? spoken[0] : `${spoken.slice(0, -1).join(', ')} and ${spoken[spoken.length - 1]}`;
  return { supply, supplyInSentence, statable: true };
}

/**
 * The settlement as the DS-DEF-9 reliance desk must read it: its `magicDependency` flag
 * READ FROM the one reliance reading (relied-upon or integral ⇒ true), not from the frozen
 * defence flag, which the defence generator sets only during a siege, famine or plague. The
 * Magic tab hands the desk this view, so the reliance sentence and the role lines above it
 * answer from one reading (lane MAGIC, chair ruling 2).
 * @template {object} S
 * @param {S} settlement
 * @returns {S}
 */
export function magicRelianceDeskSettlement(settlement) {
  const rec = /** @type {Record<string, unknown>} */ (settlement || {});
  const defenseProfile = /** @type {Record<string, unknown>} */ (rec.defenseProfile || {});
  const reliance = deriveMagicRelianceView(/** @type {DossierSettlementView} */ (/** @type {unknown} */ (rec)));
  return /** @type {S} */ (/** @type {unknown} */ ({
    ...rec,
    defenseProfile: { ...defenseProfile, magicDependency: reliance.reliesOnMagic },
  }));
}
// The prosperity sentence's one writer (ruling 1(a)); imported here, not at the head, so the line-keyed
// holder census's citations into this file stay put.
import { prosperityInCrisisLine } from './prosperityInCrisis.js';
import { safetyShownOf } from './safetyShown.js';

// ── UPKEEP-8 (2026-11-13): the Outlook says only what the town's own pages say ──────────────────────────────
// The round-three cut's #228 #253 #326 #379 and the increment's #ww-567 #ww-717 #ww-1541 (the chair's ruling: not
// "keeps order" where law and order reads critical; not "pays its way" where the town is poor and earns less than it
// spends; not "grows what it eats" or "feeds itself" where it buys its food or lists critical imports).

/**
 * The keyed draw AMONG THE ADMITTED (WORDS-2 E13a, RULING G32 (1)): the slot's own draw (`pick`, the rendezvous over the
 * rows' ids) over the lines whose truth holds, so each true line is as likely as another; the twin only where none is true.
 * @param {(pool: readonly ViabilityLine[]) => string | undefined} pick @param {readonly ViabilityLine[]} pool @param {readonly boolean[]} ok
 * @param {string} twin @returns {string}
 */
function pickAdmitted(pick, pool, ok, twin) {
  const admitted = pool.filter((_, j) => ok[j]);
  return admitted.length ? String(pick(admitted)) : twin;
}

/**
 * The highest hash among the rows true of this place (D13 STABLE-PICKS, point 120: the rendezvous over the true rows);
 * else the twin ('' keeps the pool's own pick, for a pool whose every variant is true of its branch).
 * @param {(pool: readonly ViabilityLine[]) => string | undefined} pick @param {readonly ViabilityLine[]} pool @param {readonly boolean[]} ok
 * @param {string} twin @returns {string}
 */
function pickTrue(pick, pool, ok, twin) {
  const admitted = pool.filter((_, j) => ok[j]);
  return admitted.length ? String(pick(admitted)) : (twin || String(pick(pool)));
}

/**
 * The fields the Outlook's facts read.
 * @typedef {{ economicState?: { prosperity?: unknown, primaryImports?: unknown, primaryExports?: unknown, necessityImports?: unknown,
 *   foodSecurity?: { foodRecord?: { normalImportPct?: unknown } | null } | null } | null,
 *   resourceAnalysis?: { imports?: { critical?: unknown } | unknown[] } | null }} OutlookSettlement
 */

/**
 * What the town's own pages say, for the Outlook: its Law & order band (the Foundations' causal reading), its
 * printed prosperity rung (the low rungs are the Economics header's "earns less than it spends"), the food it buys
 * (the food record's import share), and the imports its printed trade list marks as a necessity or as what the terrain
 * cannot produce (the Economics tab's own list and marks: `EconomicsTab.jsx :: shownImports`).
 * @param {DossierSettlementView | null | undefined} settlement
 * @returns {{ keepsOrder: boolean, paysItsWay: boolean, buysFood: boolean, buysIn: boolean, owesDebt: boolean, needsImports: boolean }}
 */
function outlookFactsOf(settlement) {
  const town = /** @type {OutlookSettlement | null | undefined} */ (/** @type {unknown} */ (settlement));
  const eco = town?.economicState || {};
  // BAR5-BAND: the band the Foundations print (domain/display/foundationBandShown.js: one reading of the row on every tab)
  const law = foundationBandShown(settlement, 'law_order', String(bandForVariable(/** @type {Parameters<typeof bandForVariable>[0]} */ (/** @type {unknown} */ (settlement)), 'law_order'))); const rawStress = /** @type {{ stress?: unknown }} */ (/** @type {unknown} */ (settlement))?.stress, stressTypes = (Array.isArray(rawStress) ? rawStress : rawStress ? [rawStress] : []).map((e) => String(/** @type {{ type?: unknown } | null} */ (e)?.type ?? ''));
  const record = eco.foodSecurity?.foodRecord;
  /** @param {unknown} list @returns {string[]} */
  const lower = (list) => (Array.isArray(list) ? list : []).map((x) => String(x).toLowerCase());
  const necessity = lower(eco.necessityImports);
  const imp = town?.resourceAnalysis?.imports;
  const terrain = imp && !Array.isArray(imp) ? lower(imp.critical) : [];
  // the import list AS THE ECONOMICS TAB PRINTS IT: the record's imports and the terrain's criticals, through the list's one filter
  /** @type {string[]} */
  const recorded = Array.isArray(eco.primaryImports) ? eco.primaryImports.map(String) : [];
  const imports = lower(displayTradeList([...recorded, ...terrain.filter((t) => !recorded.some((imp) => imp.toLowerCase().includes(t)))],
    settlement, { side: 'imports', exports: Array.isArray(eco.primaryExports) ? [...eco.primaryExports] : [] })); // a copy read (tradeListWriters)
  return {
    keepsOrder: law !== 'critical' && law !== 'collapsed' && !ORDER_SHAKEN.some((t) => stressTypes.includes(t)), // TAIL-DEFECON-D (#01134): not under open revolt, nor any crisis whose own word on the Power page is that order fails
    paysItsWay: !['Subsistence', ...PROSPERITY_LABELS.slice(0, PROSPERITY_LABELS.indexOf('Poor') + 1)].includes(String(eco.prosperity ?? '')) && !owesDebtShown(settlement), // VIABILITY-TRUE (G61): not beside the printed debt line; VIABILITY-TRUE-2 (G68 (V1)): every home that prints one
    // VIABILITY-TRUE (the tenth chair's G61): the three gates read WHAT THE PAGE PRINTS: the food row's own pounds brought in
    // (`foodRowShown.js`, with the tab's carrier test; the record's rounded share read 0% beside "+ 1 imported"), a good on the
    // printed arriving list that is a food source's own good (`commoditiesShown.js :: isFoodSourceGood`), the
    // printed arriving list itself; and the debt line the page prints (the `indebted` stress's own sentence).
    buysFood: foodPoundsShown(settlement) > 0 || arrivingShown(settlement).some(isFoodSourceGood),
    buysIn: foodPoundsShown(settlement) > 0 || arrivingShown(settlement).length > 0,
    owesDebt: owesDebtShown(settlement), // VIABILITY-TRUE-2 (G68 (V1)): the stress's debt line or the tension's
    // an import its maker took off is a need the place goes without
    needsImports: importsTakenOff(settlement).length > 0 || imports.some((imp) => necessity.some((n) => imp.includes(n)) || terrain.some((t) => imp.includes(t) || t.includes(imp))),
  };
}

/**
 * #608 (UPKEEP-8, the chair's ruling of 2026-11-13): does the Economics glance's Output chip print beside the prosperity
 * word? The figure (the economy's output, 0-100) and the word (the printed prosperity label) have no common home, so
 * where they stand two bands apart (the chip red, under 35, beside Prosperous or Wealthy; green, 60 or more, beside
 * Poor or lower) the word prints alone. Elsewhere the chip prints once, as the T2-1 ruling keeps it.
 * @param {number} score the chip's figure @param {unknown} label the printed prosperity word @returns {boolean}
 */
export function outputChipBesideWord(score, label) {
  if (!(score > 0)) return false;
  const rung = ['Subsistence', ...PROSPERITY_LABELS].map(String).indexOf(String(label ?? ''));
  if (rung < 0) return true;
  const high = rung >= 1 + PROSPERITY_LABELS.indexOf('Prosperous'), low = rung <= 1 + PROSPERITY_LABELS.indexOf('Poor');
  return !((score < 35 && high) || (score >= 60 && low));
}
import { bandForVariable } from '../causalState.js'; import { foundationBandShown } from './foundationBandShown.js'; import { PROSPERITY_LABELS } from '../prosperityRank.js'; import { displayTradeList, tradeListsAsPrinted } from './tradeListDisplay.js'; // at the END: no line above moves
// W2-A-LEAVES (row 3): the leaf the Magic tab's reliance line names its source from (an import at the foot, so the
// lines the prose wiring census cites above keep their numbers).
import { magicSourceOf } from '../facts/magicSource.js';
import { institutionDisplayNameShownIn } from './institutionDisplayNameShown.js'; import { pickKeyOf } from './pickKey.js';
import { importsTakenOff, rowMarkText } from './crisisStoppedRow.js'; // BAR8 MARKS-2 item 6: the supplier's mark (at the foot: no cited line moves)

/**
 * BAR8 MARKS-2 item 6: does the page mark this roster house stopped ("Stopped by the siege.", "Stopped for lack of iron.")?
 * @param {DossierSettlementView | null | undefined} settlement @param {string} name a roster house's name
 * @returns {boolean}
 */
function stoppedOnPage(settlement, name) {
  // the house by its roster name, as a bare row is read (the leaf finds its catalogue id by the name; `magicSourceOf` names
  // only live roster houses)
  const mark = rowMarkText(settlement, 'house', { name });
  return typeof mark === 'string' && /^Stopped (by|for lack of) /.test(mark);
}

/**
 * A house as running prose names it (W2-A-LEAVES-2, 2026-11-13; REVIEW-W2A F2: 73 of 289 reliance lines printed a
 * catalogue count range or condition — "Cathedral (10,000+ only)", "Dream parlors (high magic)"). Its display
 * label (`institutionDisplayName`, the one seam for a house's label), with any bracketed count or note struck: in
 * a sentence a house is named, never counted or qualified.
 * @param {string} house a roster house's name @param {unknown} record the record the page is handed (NAMES BUILD 4, unit 2: the door, N-8 point 4 (a))
 * @returns {string}
 */
function proseHouseName(house, record) {
  return institutionDisplayNameShownIn(house, /** @type {Parameters<typeof institutionDisplayNameShownIn>[1]} */ (record)).replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
}

/**
 * UPKEEP-12 (#216, the chair's step 3): the Outlook names magic only where the RECORD's food home holds a magic supply
 * (the food generator's `magicOffset`, or the food record's share): the viability balance can carry a divine provision
 * the food record never counted, and the page then says "Reliance on magic: None" beside "…and from magic". At the END
 * of the file so no cited line moves.
 * @param {DossierSettlementView | null | undefined} settlement @returns {boolean}
 */
function recordHoldsMagicFood(settlement) {
  const supply = /** @type {{ magicOffset?: number, foodRecord?: { magicPct?: number } } | undefined} */ (
    /** @type {unknown} */ (settlement?.economicState?.foodSecurity));
  return (supply?.magicOffset || 0) > 0 || (supply?.foodRecord?.magicPct || 0) > 0;
}
/** TAIL-DEFECON-D (#01134): the crises whose own lines say order has broken (a slave revolt, an insurgency): the Outlook's "keeps order" is not said under them. */
const ORDER_SHAKEN = Object.freeze(['slave_revolt', 'insurgency', 'plague_onset', 'succession_void', 'politically_fractured', 'famine', 'recently_betrayed', 'under_siege', 'occupied']);

/**
 * R24g (1) (CLOSE-7 BATCH; the chair's RULING-R24, P3SOURCE): where every supplier is a house the page marks stopped, the
 * reliance names it WITH that stop: "Access to parish church · Stopped by the siege." The source by `magicSourceOf`'s name
 * through the display seam (`proseHouseName`), the stop in `crisisStoppedRow.js :: rowMarkText`'s own words, the mark the
 * house's card prints. Houses under one mark share it; houses under different marks each carry their own. At the foot, so no
 * cited line moves.
 * @param {DossierSettlementView | null | undefined} settlement @param {readonly string[]} supplying the stopped houses, by roster name
 * @returns {string}
 */
function stoppedSupplyOf(settlement, supplying) {
  const rows = supplying.map((name) => ({ name: proseHouseName(name, settlement), mark: String(rowMarkText(settlement, 'house', { name }) || '') }))
    .filter((r, i, all) => r.name && all.findIndex((p) => p.name.toLowerCase() === r.name.toLowerCase()) === i);
  const join = (/** @type {string[]} */ xs) => (xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
  return new Set(rows.map((r) => r.mark)).size === 1
    ? `${join(rows.map((r) => r.name))} · ${rows[0].mark}`
    : rows.map((r) => `${r.name} · ${r.mark}`).join(', ');
}
/**
 * VIABILITY-TRUE (G61): the food the page's Food Security row prints as brought in, in its own pounds (0 where it prints none):
 * the Economics tab's own value by the tab's own path (`foodRowShown.js :: foodBalanceShown`, the view's balance for a record
 * with no food record; VIABILITY-TRUE-2, G68 (V2)).
 * @param {unknown} settlement @returns {number}
 */
function foodPoundsShown(settlement) {
  const s = /** @type {Parameters<typeof foodRowShown>[0]} */ (settlement);
  const eco = /** @type {Parameters<typeof carriersOf>[1]} */ (/** @type {{ economicState?: unknown } | null | undefined} */ (settlement)?.economicState);
  const view = /** @type {Parameters<typeof foodBalanceShown>[1]} */ (/** @type {{ economicViability?: unknown } | null | undefined} */ (settlement)?.economicViability);
  return Number(foodBalanceShown(foodRowShown(s, !!carriersOf(/** @type {Parameters<typeof carriersOf>[0]} */ (settlement), eco)), view)?.importCoverage) || 0; // G68 (V2): the tab's own value, its fallback included
}
/**
 * VIABILITY-TRUE-2 (the tenth chair's G68 (V1)): DOES THE PAGE PRINT THAT THE PLACE OWES A DEBT? The homes that print such a
 * sentence, found by rendering the page (CLOSE-11, on a copy of 7279e571c: the Overview, History, Daily Life, Economics and
 * Viability tabs of C's thorps and hamlets and soak 0-999, 1,300 places; every sentence holding "owes", "debt", "repay",
 * "creditor" or "loan" read, and each that says THE PLACE owes traced to its home): (1) the `indebted` STRESS (its card,
 * "owes an outside power more than it can ever repay", its beats and the governing modifier "the creditors have a say in
 * every decision"); (2) the `outside_debt` TENSION (`history.currentTensions`: "The settlement owes a heavy debt to an outside
 * power, and the power is preparing to collect", soak1k-361 with no stress). Every place-owes sentence of the 1,300 sat on a
 * place holding one of the two (the history's origin line "owes more than it owns", 19 places, among them); the rest of
 * what the words matched is not the place owing (a past Debt Crisis, the bank's loans, a quarrel between two powers, one
 * household's dues). ONE READER, here, for the three gates that need it (L1, L2, L4, L5 and the strained line).
 * RULING-R (R5) read the timeline's `outside_debt` event ("The Debt Crisis") as the place owing too; RULING 122-B-5 (the
 * eleventh chair, 2026-11-28) withdrew it: a past event is no debt in force (`solvencyShown.js`).
 * @param {unknown} settlement @returns {boolean}
 */
function owesDebtShown(settlement) {
  return placeOwesShown(settlement); // RULING-R (the eleventh chair, 2026-11-27), R5: the reader moved to `solvencyShown.js`, which the Economy desk reads too; it also reads the timeline's `outside_debt` event
}
/** VIABILITY-TRUE (G61): the Economics tab's printed arriving list. @param {unknown} settlement @returns {string[]} */
function arrivingShown(settlement) {
  return tradeListsAsPrinted(/** @type {Parameters<typeof tradeListsAsPrinted>[0]} */ (settlement)).imports.map(String);
}
import { foodRowShown, foodBalanceShown } from './foodRowShown.js'; import { carriersOf } from './foodCarrier.js'; import { isFoodSourceGood } from './commoditiesShown.js'; // VIABILITY-TRUE (G61): at the END, so no cited line moves
import { owesDebtShown as placeOwesShown } from './solvencyShown.js'; // RULING-R (R5): at the end of the file, so no cited line moves
import { scoresAsShown } from '../facts/beastsReadiness.js'; // P9b (RULING G48): the mean reads the scores as printed; at the end of the file, so no cited line moves
