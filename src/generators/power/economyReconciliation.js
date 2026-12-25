/**
 * Final economy -> power reconciliation.
 *
 * Power has to exist before factionCorrelationPass because faction pressure can
 * pull one institution onto the roster. That pull can change the economy, so
 * the first power structure is necessarily provisional. This module closes the
 * loop once, after the final economy exists, without reopening the
 * faction -> institution edge:
 *
 *   1. Capture the original power inputs in a detached, immutable intent.
 *   2. Replay the exact named power RNG stream against the final economy.
 *   3. Assert that replay did not invent or discard generated faction identities.
 *   4. Preserve neighbour-faction rolls, then re-normalize the combined roster.
 *   5. Stamp the exact economy-input fingerprint the projection consumed.
 *
 * The same seam is reused when assembly replaces the provisional defense label
 * with the real defense profile. Reconciliation is therefore bounded and
 * idempotent: no institution writer runs again and no new random intent is
 * created.
 */

import { fingerprintPowerEconomyInput } from '../../data/economyFingerprint.js';
import { deepClone } from '../../domain/clone.js';
import { deriveFactionProfile } from '../../domain/factionProfile.js';
import { createPRNG } from '../../kernel/prng.js';
import { clearActiveRng, setActiveRng } from '../../kernel/rngContext.js';
import { withLedgerBlock } from '../../domain/facts/presumptionLedger.js';
import { FACTION_LABEL_SIBLINGS } from '../../data/factionLabelSiblings.js';
import {
  generatePowerStructure,
  renormalizeFactionPower,
} from './rulingStructure.js';
// The runner's pin primitive, at its one exported home. `pipeline.js` is already inside the
// generation worker's closure and imports nothing from `src/generators/power/**`, so this edge
// adds no module to any bundle and opens no cycle.
import { chooseOrPin } from '../pipeline.js';
import { ruledByTheGrid } from '../../domain/seat/seatLaw.js';
import { decisionOf } from '../../domain/seat/governmentRecord.js';
import { heldSeatOf, layTheSeat } from './seatDecision.js';
import { warPays, wartimeGoesWell } from '../stressNarrative.js';
import { factsOf } from '../../domain/facts/factsOf.js';

// v2: the neighbour-relationship slot was renamed off its old `tradeRoute`
// misnomer. The intent is transient, so the version exists only to reject a
// stale intent object handed across the seam mid-run — nothing is persisted.
// v3: under the grid's law the seat is decided in the last power pass and held on the structure, and the schism's pick rides the
// crisis's entry.
const POWER_INTENT_VERSION = 3;
const POWER_PROJECTION_VERSION = 1;
const POWER_STREAM = 'power-structure';
const NEIGHBOUR_SOURCES = new Set([
  'neighbour_mirror',
  'neighbour_opposition',
]);
// ALLEGIANCE-CAR2 (J-13): `captureState` left this list — the governing row's birth seed is written once, at the coherence
// seam (domain/people/hallCapture.js :: writeHallCapture), after this re-projection; no projection carries it now.
const TRANSIENT_PROJECTION_FIELDS = [
  'legitimacyCrisis',
  'crisisNote',
];

const ROSTER_CHANGED = 'Power intent replay changed the generated faction identity roster. '
  + 'Only economy-dependent projections may change during finalization.';

// THE UNPINNED SENTINEL. `chooseOrPin` returns the thunk's value only when the key is ABSENT
// from the bag, and a held power structure is an object a `null`/`undefined` sentinel could
// collide with; a unique Symbol cannot.
const UNPINNED = Symbol('economyReconciliation:unpinned');

// A DECLARED LABEL TWIN IS THE SAME BLOC (CENSUS-1i R-AW). The birth's close relabels a refused
// label to its declared twin (`Military/Guard` -> `Military Party`, `twinOf` in the sibling table)
// through the rename cascade; the organization is unchanged. Keyed lower-case, twin -> original.
const LABEL_TWIN_OF = new Map(
  /** @type {ReadonlyArray<{ text: string, twinOf?: string }>} */ (Object.values(FACTION_LABEL_SIBLINGS).flat())
  .filter((row) => typeof row.twinOf === 'string')
  .map((row) => [row.text.toLowerCase(), row.twinOf.toLowerCase()]));

/**
 * THE ONE SITE THIS CONDITION IS SPELLED. The key is the RECORD PATH the producer writes, per
 * `runPipeline`'s own `Pins` typedef — never a step name, and never a second spelling of the
 * runner's own-property rule. The bag is the runner's clone, so nothing here can reach an object
 * the caller owns.
 */
function isHeldPowerStructure(pins) {
  return chooseOrPin(pins, 'powerStructure', () => UNPINNED) !== UNPINNED;
}

function deepFreeze(value, seen = new WeakSet()) {
  if (!value || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  for (const child of Object.values(value)) deepFreeze(child, seen);
  return Object.freeze(value);
}

function normalizedFactionName(faction) {
  const name = String(faction?.faction || faction?.name || '')
    .trim()
    .toLowerCase();
  // Prosperity projects merchant dominance as a display suffix. It is a state
  // label, not a different organization, so both forms share one intent key. A declared label
  // twin (LABEL_TWIN_OF) is the same rule for R-AW's close-time relabel.
  const base = name.replace(/\s+\(dominant\)$/, '');
  return LABEL_TWIN_OF.get(base) || base;
}

function factionIntentKey(faction) {
  if (faction?.isGoverning === true) return 'governing-seat';
  return [
    String(faction?.category || 'other').toLowerCase(),
    normalizedFactionName(faction),
  ].join('::');
}

/** Under the grid's law a row is its category and its name; which row is marked is the seat's matter, not the row's. */
const gridRowKey = (faction) => factionIntentKey({ ...faction, isGoverning: false });
/** @param {any} intent */
const rowKeyOf = (intent) => (ruledByTheGrid(intent?.config) ? gridRowKey : factionIntentKey);

function isNeighbourFaction(faction) {
  return NEIGHBOUR_SOURCES.has(faction?.source);
}

function powerLabelFor(power) {
  return power >= 35 ? 'Dominant'
    : power >= 25 ? 'Strong'
      : power >= 18 ? 'Significant'
        : power >= 10 ? 'Minor'
          : 'Suppressed';
}

/**
 * Capture the exact inputs and RNG stream used to establish political intent.
 * The snapshot is transient pipeline state; it is deliberately not persisted
 * on the settlement.
 */
export function createPowerGenerationIntent({
  stepRng,
  tier,
  neighbourRelationship,
  config,
  institutions,
  stressEntries = null,
}) {
  if (!stepRng || typeof stepRng.fork !== 'function') {
    throw new TypeError(
      'Power generation intent requires the generatePower step RNG.',
    );
  }
  const snapshot = deepClone({
    version: POWER_INTENT_VERSION,
    rngSeed: stepRng.fork(POWER_STREAM).seed,
    tier,
    neighbourRelationship: neighbourRelationship || null,
    config: config || {},
    institutions: institutions || [],
    // CENSUS-1b unit B (the chair's ruling; F13's census debt): the power step is handed the
    // stress ENTRIES, not only `config.stressTypes`, so the migration direction is the entry's
    // (`crisis/migrationDirection.js`). The kind and the direction are what the step reads; a held
    // intent written before this field reads `null` and falls back to the config's kinds.
    stressEntries: stressEntriesOf(stressEntries),
  });
  return deepFreeze(snapshot);
}

/** The war's coin: as the birth rolled it; in a saved settlement, where only the sentence it chose is kept, as that sentence says. @param {any} e @returns {boolean | null} */
const coinOf = (e) => (e.summaryRoll ? e.summaryRoll.profit === true : wartimeGoesWell(e));

/**
 * The stress container as the power step reads it: one `{ type, direction?, profit? }` per entry (`profit`: the war's own coin), or
 * `null` when the caller handed none (a legacy caller; the config's kinds then govern).
 * @param {unknown} stress the pipeline's `stress` (an entry, an array of entries, or nothing)
 * @returns {Array<{ type: string, direction?: string, profit?: boolean }> | null}
 */
function stressEntriesOf(stress) {
  if (stress == null) return null;
  const list = Array.isArray(stress) ? stress : [stress];
  return list
    .filter((e) => e && typeof e === 'object' && typeof e.type === 'string')
    .map((e) => ({
      type: e.type,
      ...(typeof e.direction === 'string' ? { direction: e.direction } : {}),
      ...(e.type === 'wartime' && coinOf(e) !== null ? { profit: coinOf(e) } : {}),
    }));
}

/** The intent over the houses as they stand now. @param {any} intent @param {ReadonlyArray<any>} institutions */
export const intentOver = (intent, institutions) => deepFreeze({ ...intent, institutions: deepClone(institutions) });

function assertIntent(intent) {
  if (!intent || intent.version !== POWER_INTENT_VERSION) {
    throw new Error(
      'Power reconciliation requires a current power-generation intent.',
    );
  }
}

/**
 * Replay the original power calculation without consuming the active pipeline
 * step's stream. The named seed reproduces every power-local roll even if later
 * code adds draws elsewhere in generatePower.
 *
 * Every power pass runs through here (the generatePower step, then
 * reconcilePowerStructure at powerEconomyReconcilePass and at assembly), so the
 * projection runs as the `powerStructure` block of the presumption ledger, as
 * the economy runs as `economicState` (RUNG-2 LANDING phase E, R-E2; phase D's
 * R-D1): a later pass replaces the notes the earlier pass drew, so the ledger
 * holds one power note set. No draw moves; the ledger is not persisted.
 */
export function projectPowerGenerationIntent(
  intent,
  economicState,
  options = {},
) {
  return withLedgerBlock('powerStructure', () => projectPower(intent, economicState, options));
}

/** The projection itself (see projectPowerGenerationIntent). */
function projectPower(
  intent,
  economicState,
  { defenseLabel = null, militaryGate = null, forces = null, sentenceInstitutions = null, seat = null, told = null } = {}, // PP11 (BAR2-PEOPLE-3): the funding gate rides beside the readiness label; BAR5-POWERS (PW1): the settled defence atoms; BIRTH-1 D3: the settled roster, for the sentence alone
) {
  assertIntent(intent);
  const previousRng = setActiveRng(createPRNG(intent.rngSeed));
  try {
    const powerStructure = generatePowerStructure(
      intent.tier,
      economicState,
      intent.neighbourRelationship,
      intent.config,
      intent.institutions,
      {
        ...(defenseLabel ? { defenseLabel } : {}), ...(militaryGate != null ? { militaryGate } : {}), ...(forces ? { forces } : {}), ...(sentenceInstitutions ? { sentenceInstitutions } : {}),
        ...(Array.isArray(intent.stressEntries) ? { stressEntries: crisesAsTold(intent, economicState) } : {}),
        ...(seat ? { seat } : {}), ...(told ? { told } : {}), // the grid's law: the decided seat, replayed; or the contest's telling
      },
    );
    powerStructure.powerProjectionVersion = POWER_PROJECTION_VERSION;
    powerStructure.economyInputFingerprint = fingerprintPowerEconomyInput(
      economicState,
      intent.tier,
    );
    return powerStructure;
  } finally {
    clearActiveRng(previousRng);
  }
}

/**
 * THE SCHISM'S STORY, UNDER THE GRID'S LAW: one number of a stream of its own, read by every writer that tells it (the powers, the
 * way of ruling, the crisis's own summary). Under the old laws they read it off the length of a name: null here. The intent's own
 * stream is not touched.
 * @param {any} intent @returns {number | null}
 */
export const schismOf = (intent) => (intent?.rngSeed != null && ruledByTheGrid(intent.config) ? createPRNG(`${intent.rngSeed}::schism`).randInt(0, 2) : null);

/**
 * The crises as the powers' writers read them: the change of faith with its one story, the war with whether it pays the place, so
 * that both are told one way on every page.
 * @param {any} intent @param {any} economicState @returns {Array<any>}
 */
function crisesAsTold(intent, economicState) {
  const schism = schismOf(intent);
  return intent.stressEntries.map((/** @type {any} */ entry) => {
    if (entry.type === 'religious_conversion' && schism !== null) return { ...entry, schism };
    if (typeof entry.profit !== 'boolean') return entry;
    const facts = factsOf({ tier: intent.tier, config: intent.config, institutions: intent.institutions, economicState });
    return { ...entry, pays: warPays(entry, facts) };
  });
}

function factionKeyCounts(factions, keyOf = factionIntentKey) {
  const counts = new Map();
  for (const faction of factions) {
    const key = keyOf(faction);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return [...counts.entries()]
    .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0));
}

/**
 * The row that stands only while the war does not pay the place (`stressFactions.js`): a war won at the birth pays a town that lives
 * and none that is poor, so where the last economy reads the town better or worse than the first, the row goes or comes with it.
 * @param {any} f @returns {boolean}
 */
const followsTheWarsPay = (f) => f?.isGoverning !== true && normalizedFactionName(f) === 'peace movement';

/**
 * @param {Array<any>} currentFactions @param {Array<any>} projectedFactions
 * @param {{ keyOf?: (f: any) => string, deciding?: boolean }} [law] the grid's law: rows keyed without the mark, and, IN THE
 *   DECIDING PASS ALONE, one difference accepted: a row that stands by the office only (the Officials, the Elders, a lord with
 *   no weight of its own) comes or goes with the seat, so it is the marked row of the side that holds it. Under every law the row
 *   that follows the war's pay may come or go with the economy (`followsTheWarsPay`)
 */
function assertStableGeneratedRoster(currentFactions, projectedFactions, { keyOf = factionIntentKey, deciding = false } = {}) {
  /** @param {Array<any>} mine @param {Array<any>} other */
  const kept = (mine, other) => {
    const theirs = new Set(other.map(keyOf));
    return mine.filter((f) => theirs.has(keyOf(f)) || !(followsTheWarsPay(f) || (deciding && f.isGoverning === true)));
  };
  const current = factionKeyCounts(kept(currentFactions, projectedFactions), keyOf);
  const projected = factionKeyCounts(kept(projectedFactions, currentFactions), keyOf);
  if (JSON.stringify(current) !== JSON.stringify(projected)) {
    throw new Error(ROSTER_CHANGED);
  }
}

function queueByFactionKey(factions, keyOf = factionIntentKey) {
  const queues = new Map();
  for (const faction of factions) {
    const key = keyOf(faction);
    const queue = queues.get(key) || [];
    queue.push(faction);
    queues.set(key, queue);
  }
  return queues;
}

/**
 * Merge a fresh economy/defense projection into the live power structure.
 * Generated factions come from replay; neighbour factions retain their names,
 * prose, sources, and raw random weights.
 *
 * UNDER THE GRID'S LAW a structure that carries its `seat` is replayed with that seat held and laid again as it stands: nothing
 * is asked. Where it carries none and the caller hands `options.decide` (the last power pass alone), the contest is told over
 * this economy, `decide` answers once, and the answer is laid.
 *
 * @returns {{ beforeFactions: Array<any>, afterFactions: Array<any> }}
 */
export function reconcilePowerStructure(
  powerStructure,
  economicState,
  intent,
  options = {},
) {
  assertIntent(intent);
  if (!powerStructure || !Array.isArray(powerStructure.factions)) {
    throw new Error('Power reconciliation requires an existing faction roster.');
  }

  // A HELD POWER STRUCTURE IS FINAL: the replay does not run, so `assertStableGeneratedRoster`
  // (which lives inside it) never sees the DM's seat change and the roster comes back untouched.
  // `assertIntent` still ran above: heldness excuses the REPLAY, never a malformed seam. The
  // return shape is exactly the unheld path's, which is what keeps `refreshPowerGenerationTraces`
  // a measured no-op here instead of a second branch.
  if (isHeldPowerStructure(options.pins)) {
    const heldFactions = powerStructure.factions.map(faction => ({ ...faction }));
    return { beforeFactions: heldFactions, afterFactions: powerStructure.factions };
  }

  const beforeFactions = powerStructure.factions.map(faction => ({ ...faction }));
  const generatedFactions = powerStructure.factions.filter(
    faction => !isNeighbourFaction(faction),
  );
  const neighbourFactions = powerStructure.factions.filter(isNeighbourFaction);
  const { decide = null, ...projecting } = options;
  const keyOf = rowKeyOf(intent);
  const held = decisionOf(powerStructure);
  // a seat that stands is held by the row the record names: a mark that moved since the decision is a fault, never an answer
  if (held && held.power !== powerStructure.governingName) throw new Error(ROSTER_CHANGED);
  const deciding = !held && decide !== null && keyOf === gridRowKey;
  let decision = held;
  if (deciding) {
    /** @type {any} */ let told = null;
    projectPowerGenerationIntent(intent, economicState, { ...projecting, told: (/** @type {any} */ t) => { told = t; } });
    decision = decide(told);
  }
  const projected = projectPowerGenerationIntent(
    intent,
    economicState,
    decision ? { ...projecting, seat: heldSeatOf(decision) } : projecting,
  );

  if (!options.housesMoved) assertStableGeneratedRoster(generatedFactions, projected.factions, { keyOf, deciding });
  const currentByKey = queueByFactionKey(generatedFactions, keyOf);
  const transient = keyOf === gridRowKey ? [...TRANSIENT_PROJECTION_FIELDS, 'isGoverning'] : TRANSIENT_PROJECTION_FIELDS;
  const reconciledGenerated = projected.factions.map((projection) => {
    const current = currentByKey.get(keyOf(projection))?.shift();
    const merged = { ...current, ...projection };
    for (const field of transient) {
      if (!(field in projection)) delete merged[field];
    }
    return merged;
  });

  // Neighbour factions were rolled after the original legitimacy pass. Restore
  // their retained raw draw beside the newly projected base roster, then repeat
  // the same largest-remainder normalization as neighbourFactions.
  const reconciledNeighbours = neighbourFactions.map((faction) => ({
    ...faction,
    power: Number.isFinite(faction.rawPower)
      ? faction.rawPower
      : faction.power,
  }));
  const combinedFactions = [
    ...reconciledGenerated,
    ...reconciledNeighbours,
  ];
  if (reconciledNeighbours.length) {
    renormalizeFactionPower(combinedFactions);
    for (const faction of combinedFactions) {
      faction.powerLabel = powerLabelFor(faction.power);
    }
    combinedFactions.sort((left, right) => (
      (right.power || 0) - (left.power || 0)
    ));
  }

  powerStructure.factions = combinedFactions;
  powerStructure.governingName = projected.governingName;
  powerStructure.government = projected.government;
  powerStructure.publicLegitimacy = projected.publicLegitimacy;
  // POWERS-14 (the chair's ruling of 2026-11-14, NEW1): the stability label's defence word reads the record's readiness
  // label, which only this replay holds (`defenseLabel`); the first pass's label stood before and could contradict it
  powerStructure.stability = projected.stability;
  // BIRTH-1 D3 (the tenth chair's PRERELEASE-LIST D3, intake 2): the power step wrote the sentence over its own roster, before
  // the coherence repair added houses; where the replay is handed the settled roster (the assembly's, only) it is re-written
  // over it, so it never tells the branch of a roster the place no longer has (governanceLabelRoster.js)
  if (options.sentenceInstitutions || deciding) powerStructure.recentConflict = projected.recentConflict;
  powerStructure.factionRelationships = projected.factionRelationships;
  if (keyOf === gridRowKey) { if (projected.crisisMoves) powerStructure.crisisMoves = projected.crisisMoves; else delete powerStructure.crisisMoves; } // the answers go with the figures they made
  powerStructure.powerProjectionVersion = projected.powerProjectionVersion;
  powerStructure.economyInputFingerprint =
    projected.economyInputFingerprint;
  if (decision) layTheSeat(powerStructure, decision);

  return {
    beforeFactions,
    afterFactions: powerStructure.factions,
  };
}

/**
 * Keep the original generatePower receipts aligned with the final projection.
 * This mutates existing trace entries instead of emitting duplicate faction
 * identities later in the pipeline.
 */
export function refreshPowerGenerationTraces(
  traceCarrier,
  beforeFactions,
  powerStructure,
  intent,
) {
  const traces = (traceCarrier?.simulationTrace || []).filter(
    trace => trace.step === 'generatePower',
  );
  if (!traces.length) return;

  const keyOf = rowKeyOf(intent);
  const beforeByKey = queueByFactionKey(
    (beforeFactions || []).filter(faction => !isNeighbourFaction(faction)), keyOf,
  );
  const usedTraces = new Set();
  for (const faction of powerStructure.factions.filter(
    item => !isNeighbourFaction(item),
  )) {
    const previousFaction = beforeByKey.get(keyOf(faction))?.shift();
    if (!previousFaction) continue;
    const previousId = deriveFactionProfile(previousFaction, {
      powerStructure,
    })?.id;
    const trace = traces.find(
      candidate => !usedTraces.has(candidate)
        && candidate.targetId === previousId,
    );
    if (!trace) continue;
    usedTraces.add(trace);

    const profile = deriveFactionProfile(faction, { powerStructure });
    if (!profile) continue;
    trace.targetId = profile.id;

    const tierCause = trace.causes?.find(
      cause => cause.source === `tier.${intent.tier}`,
    );
    if (tierCause) tierCause.effect = `power ${profile.power}`;

    if (faction.isGoverning === true) {
      const legitimacyCause = trace.causes?.find(
        cause => cause.source === 'governingFaction',
      );
      if (legitimacyCause) {
        legitimacyCause.reason =
          `As the governing power, ${profile.name} inherits the settlement's `
          + `public-legitimacy score (${profile.legitimacy}).`;
      }
    }
  }
}

/**
 * Fail closed if any later step mutates the economic facts after power was
 * projected. The persisted fingerprint is evidence, not a best-effort note.
 */
export function assertPowerEconomyFreshness(
  powerStructure,
  economicState,
  tier,
  options = {},
) {
  // A HELD RECEIPT IS THE RECORD'S. Under a held power structure the fingerprint is the one the
  // record was generated with, the world may legitimately have moved since, and that is §14's
  // "incoherence is consequence" rather than a throw. With no pins the comparison below is
  // today's behaviour byte for byte, which is what keeps the fail-closed arm meaning what it
  // means; the recompute over the MERGED record belongs to the merge, not here.
  if (isHeldPowerStructure(options.pins)) return true;
  const expected = fingerprintPowerEconomyInput(economicState, tier);
  const received = powerStructure?.economyInputFingerprint;
  if (received !== expected) {
    throw new Error(
      'Power/economy freshness invariant failed: the final power structure '
      + `consumed ${received || 'no economy fingerprint'}, expected ${expected}.`,
    );
  }
  return true;
}
