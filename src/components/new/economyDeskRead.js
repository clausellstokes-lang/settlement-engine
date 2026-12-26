/**
 * economyDeskRead.js — THE ECONOMY DESK'S ONE CALLER, and the one place §885.3 is answered.
 *
 * ── WHY THIS FILE EXISTS, AND IT IS STRUCTURAL RATHER THAN TIDINESS ──────────────────
 * `tests/lint/dossierMountRegistry.walker.test.js` ARM 2 admits EXACTLY ONE component file
 * that both imports `stateProse/economyStateProse.js` and calls `economyStateProse(`:
 *
 *     "Exactly one caller is what keeps the gate auditable: two call sites are two places
 *      to forget, and would also break the one-position reading the registry assumes."
 *
 * The economy desk was born inside `EconomicsTab.jsx`, which was correct while every one of
 * its positions sat on the economics tab. It no longer does: DS-ECO-11 renders on
 * `resources`, DS-SUP-3 on `services` and DS-ECO-8 on `daily_life`. Four tabs cannot each
 * call the desk, so the call moves here and the tabs consume drawn rungs. The
 * `WarFaithDesk.jsx` and `generalDeskRead.js` cars took the same act for the same reason.
 *
 * ── THE PAID SURFACE, ANSWERED ONCE ──────────────────────────────────────────────────
 * §885.3 rules dossier corpus prose a PAID surface, and `publicDossier` is
 * `readOnly && !saveId` — a free, anonymous gallery viewer. That gate was hand-fitted twice
 * (economics, then power) and the walker's own docblock records that as the point at which
 * the third ships broken. Here it is answered ONCE, for every tab, by returning the SILENT
 * desk: every rung null, so `drawnAtMount` answers null at every position and no corpus
 * sentence renders anywhere. The DATUM is untouched — every tile, chip, figure and
 * generator-authored paragraph is the tab's own and never reads this module.
 *
 * ── WHAT THIS MODULE MAY AND MAY NOT DERIVE ──────────────────────────────────────────
 * It calls CANONICAL readers and hands their answers to the desk; it derives nothing of its
 * own. `deriveExportPosture` (the §1d export read-model) and `deriveNotableAbsences` (the
 * services gap reader that ServicesTab and the PDF already share) are both zero-import
 * leaves, so calling them here costs no chunk weight. Everything a host already computes —
 * the food balance, the granary outlook, the live trade-flow drift, the impaired house —
 * arrives as an argument rather than being derived a second time, which is the desk's own
 * "a second derivation of the same fact is a fork that drifts".
 *
 * NOT IN `OutputContainer.jsx`: that would drag the 90 KB economy corpus leaf into the
 * eager dossier chunk. Each tab imports this leaf lazily, the way it imports its own tab.
 *
 * @enforced-by tests/lint/dossierMountRegistry.walker.test.js (ARM 2 + the reachability arm)
 * @enforced-by tests/ui/economicsTabFlow.test.js (the rendered text and the public negative)
 */
import { economyStateProse } from '../../domain/display/stateProse/economyStateProse.js';
import { deriveExportPosture } from '../../domain/display/exportPosture.js';
import { exportsAsPrinted } from '../../domain/display/tradeListDisplay.js';

/**
 * THE POSTURE AS THE PAGE PRINTS THE EXPORTS (AR-2b, the chair's ruling of 2026-12-04; vetoable by the owner). DS-ECO-10's
 * "limited" pool states ONE export as a count and its "established" pool states several; the posture's status counts the
 * record's list (`exportPosture.js :: deriveExportPosture`), which holds what the page does not print as an export
 * (revenues, services). Where the status is one of those two, it follows the count of exports the page prints
 * (`tradeListDisplay.js :: exportsAsPrinted`, AR-2's source): none -> the pool of a town that sells nothing out, one ->
 * "limited", two or more -> "established". Every other status (entrepot, vulnerable, none) is the record's, as before.
 * Display only: nothing stored is re-stamped (a saved page's stamped prose keeps its words until its owner saves again).
 * @param {object} settlement @returns {ReturnType<typeof deriveExportPosture>}
 */
function exportPostureShown(settlement, exportsFrom = settlement) {
  const posture = deriveExportPosture(settlement);
  if (posture.status !== 'limited' && posture.status !== 'established') return posture;
  const shown = exportsAsPrinted(/** @type {Parameters<typeof exportsAsPrinted>[0]} */ (exportsFrom)).length;
  const status = shown === 0 ? 'none' : shown === 1 ? 'limited' : 'established';
  return status === posture.status ? posture : { ...posture, status };
}
import { deriveNotableAbsences } from '../../domain/display/servicesDisplay.js';
import { tierNounFor } from '../../domain/display/stateProse/weaveBlock.js';
import { publicProseOf } from '../../domain/display/publicProse.js'; import { pickKeyOf } from '../../domain/display/pickKey.js';

/**
 * THE SILENT DESK — what a free, anonymous viewer gets, and what a host gets before it has
 * a settlement. Every key the desk returns, all null.
 *
 * WRITTEN OUT RATHER THAN BUILT FROM THE DESK'S OWN KEYS, deliberately: deriving it by
 * calling the desk with an empty settlement would make the gate depend on the desk staying
 * silent over garbage, which is a property nothing enforces. A frozen literal is a promise
 * the desk-key arm in the UI suite can check against the real return shape.
 * @type {Readonly<Record<string, null>>}
 */
export const SILENT_ECONOMY_DESK = Object.freeze({
  prosperityHeader: null,
  prosperityRung: null,
  foodTile: null,
  granaryTile: null,
  foodSecurityRung: null,
  incomeMix: null,
  criminalLine: null,
  tradeProfile: null,
  shadowEconomy: null,
  tradeFlow: null,
  exportPosture: null,
  terrainIdentity: null,
  economicStrengths: null,
  strategicValue: null,
  exploitation: null,
  catalogStanding: null,
  impairedService: null,
  arcaneMarket: null,
  theocraticEconomy: null,
  hiddenHouse: null,
  famineSource: null,
  foodMeans: null,
  foodSources: null,
  foodOnProsperity: null,
  resourceCondition: null,
  criticalImport: null,
  incomeWeight: null,
  upstreamWeak: null,
});

/**
 * The shipped desk for one call site on a shared page, every key the SILENT desk names and
 * nothing else; SILENT where the save shipped none.
 * @param {any} settlement @param {unknown} site @returns {Readonly<Record<string, any>>}
 */
function publicEconomyDesk(settlement, site) {
  const shipped = typeof site === 'string' ? publicProseOf(settlement, site) : null;
  if (!shipped || typeof shipped !== 'object') return SILENT_ECONOMY_DESK;
  const rungs = /** @type {Record<string, unknown>} */ (shipped);
  return Object.freeze(Object.fromEntries(Object.keys(SILENT_ECONOMY_DESK).map((key) => [key, rungs[key] ?? null])));
}

/**
 * Read the economy desk for one settlement, gated.
 *
 * THE SEED IS THE SETTLEMENT'S OWN STABLE IDENTITY, so THE PROMISE holds: same seed + same
 * state ⇒ same sentence, forever, and the same sentence on every tab that draws the block.
 *
 * THE AUDIENCE IS THE PowerTab TERM EXACTLY (`playerView ? 'player' : 'dm'`). DS-ECO-12's
 * criminal lens is `dm-only` on all five variants, so a desk called without an audience
 * could never draw it. Two tabs disagreeing about who is reading would be the real defect.
 *
 * @param {object|null|undefined} settlement
 * @param {{tierNoun?: string|null, tier?: unknown, publicDossier?: boolean, playerView?: boolean,
 *   publicSite?: string, foodBalance?: object|null, granaryOutlook?: object|null, flowDrift?: object|null,
 *   impairedInstitution?: string|null, exportsFrom?: object|null, incomeFrom?: object|null}} [options]
 *   `exportsFrom` (PDF-CURE D-13, the fifteenth chair's ruling (A), 2026-12-05): the record whose printed exports the
 *   export posture counts and its {good} names. The public composition hands it the SERVED page's record
 *   (the public projection under the party link's resting share veil, the record the players' page is built from), so the
 *   stamp's posture and the players' column count one list: the served page drops what the owner's page prints (a
 *   contraband transit, borne out by a house the resting veil hides), and a stamp counted off the owner's record said "you get one answer" over an empty column (2 of 2,100
 *   births). Absent, the settlement's own (the owner's page, the DM desk, the owner's player-view screen: unchanged).
 *   `incomeFrom` (PDF-CURE D-13b, the fifteenth chair's ruling, 2026-12-05): the record whose income rows the income-mix
 *   lens (DS-ECO-12) counts. The public composition hands it the same SERVED record: the resting veil drops a hidden
 *   house's income row, and a mix counted off the owner's rows described earnings the players' page does not show (104 of
 *   600 births at the criminal dial). The lens keys on the leader's share as each row prints it, never on a remainder.
 *   Absent, the settlement's own.
 *   `impairedInstitution` is ONE house that ServicesTab marks short
 *   (`deskHostArgs.js :: impairedInstitutionOf`); it is passed in rather than re-derived here because that
 *   derivation is the services surface's and a second copy of it would drift from the chips.
 * @returns {Readonly<Record<string, object|null>>}
 */
export function economyDeskRead(settlement, options = {}) {
  if (!settlement) return SILENT_ECONOMY_DESK;
  // ⛔ THE GATE IS IN THE READ'S OWN STATEMENT, not a guard clause above it — the
  // `warFaithDeskRungs` idiom verbatim. A preceding `if` gates correctly and is INVISIBLE to
  // the mount registry's ARM 3, which reads the statement the corpus call sits in: a gate a
  // walker cannot see is a gate the next edit can delete without anything reddening. Same
  // truth table, one statement.
  // ⭐ THE PUBLIC BRANCH (STYLE-RULINGS-2 B10(a), SW-B7b): a shared page prints the desk the
  // owner's player view drew at this call site, shipped as text at the owner's save
  // (`publicProse.js`); an absent or stale projection is the SILENT desk, never a re-draw.
  const desk = options.publicDossier ? publicEconomyDesk(settlement, options.publicSite) : economyStateProse(
    settlement,
    {
      foodBalance: options.foodBalance ?? null,
      granaryOutlook: options.granaryOutlook ?? null,
      flowDrift: options.flowDrift ?? null,
      exportPosture: exportPostureShown(settlement, options.exportsFrom ?? settlement),
      exportsFrom: options.exportsFrom ?? null,
      incomeFrom: options.incomeFrom ?? null,
      notableAbsences: deriveNotableAbsences(settlement.tier, settlement.availableServices),
      impairedInstitution: options.impairedInstitution ?? null,
    },
    {
      seed: String(pickKeyOf(settlement, settlement._seed ?? settlement.id ?? '')),
      audience: options.playerView ? 'player' : 'dm',
      // ⛔ FORWARDED, NEVER DERIVED (§934.22 addendum). The settlement's own tier noun is a
      // READER-FACING choice, and this reader has a second kind of caller: the composed-prose
      // manifest's recorder drives it through `deskReturns` to identify each cell's variant by
      // its rendered template. Deriving the noun here spoke it for the recorder too and moved
      // 4,214 of the manifest's 72,240 cells to `vid: null`. So a surface that wants the
      // settlement's voice says so in its bag, and a recorder that wants the corpus's own
      // words simply does not — which is the same rule `composeStateProse` states.
      // ⭐ A SCREEN SAYS ITS TIER (SIZE lane, 2026-11-03): every dossier tab that draws this desk
      // forwards `tier`, resolved here through `tierNounFor`, so no tab passes a raw word and no
      // tab can forget the noun by forgetting an import. Still FORWARDED: a caller that states
      // neither (the recorder) gets the corpus's own words.
      tierNoun: options.tierNoun ?? tierNounFor(options.tier),
    },
  );
  // the reader's face: a line of the maker's page alone, so the maker's look at the players' page and what a save ships leave it out alike
  return options.playerView && !options.publicDossier ? Object.freeze({ ...desk, shadowEconomy: null }) : desk;
}
