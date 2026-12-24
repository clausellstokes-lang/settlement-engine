/**
 * institutions/defenseInstitutionBuckets.js — THE ONE DEFENCE PARTITION, and the typed
 * STANDING projection that replaced a grader nobody could see was broken.
 *
 * ── THE DEFECT THIS MODULE EXISTS TO MAKE UNREACHABLE (F2, measured) ─────────────────
 * `defenseStateProse.js` graded a settlement's defences with
 *
 *     function flag(v) { return v === true || (typeof v === 'number' && v > 0); }
 *
 * while its producer, `getDefenseInstitutions`, writes ARRAYS. Executed at the tip before
 * the cure, on a town holding `Massive Walls`, `Inner Citadel` and `Garrison Barracks`:
 *
 *     flag(["Massive Walls","Inner Citadel"])  ->  false     <-- WHAT SHIPPED
 *     flag([])                                 ->  false
 *
 * so a walled, garrisoned town and an empty field produced BYTE-IDENTICAL prose — "The
 * town's plan for an army is to not be interesting to one" — and the Beasts & Monsters
 * row went silent on every settlement in the product. The desk's own suite was 24/24
 * green throughout, because its fixture handed the grader BOOLEANS, a shape the producer
 * has never once returned. ⭐⭐ A FIXTURE THAT HAND-BUILDS A SHAPE THE PRODUCER NEVER
 * RETURNS IS THE SPECIFICATION, AND IT IS LYING.
 *
 * The cure is not a wider `flag`. A shape-agnostic truthiness test grades `{}` and the
 * string `"no"` as defended, which is the same class of wrong one turn later. It is a
 * TYPED, NAMED projection: `standingDefenseForces` answers `present` / `count` / `names`,
 * so a caller CANNOT ask the vague question — there is no vague question left to ask.
 *
 * ── AND WHY CURING THAT READ ALONE WOULD HAVE SHIPPED A CONFIDENT FALSEHOOD (F3) ─────
 * ⭐⭐ THE LAW: WHEN A DEAD READ MASKS A BAD PRODUCER, CURING THE READ ACTIVATES THE
 * PRODUCER'S DEFECT. `getDefenseInstitutions` partitions by NAME KEYWORD ONLY and consults
 * no ruin status, so a calamity-flattened citadel still lands in the `walls` bucket. That
 * was harmless only while `flag()` was false for every array. Teaching the desk to read
 * arrays, and nothing else, would have turned a silence into "the walls are kept up" about
 * a heap of rubble — worse than the silence it replaced.
 *
 * ⛔⛔ AND THE RUIN QUESTION IS DEEPER THAN THE PARTITIONER, measured while curing it.
 * `generateDefenseProfile` has exactly ONE caller — `steps/assembleSettlement.js` — so
 * `defenseProfile.institutions` is a GENERATION-TIME SNAPSHOT that is never rebuilt. Every
 * ruin path (calamityKernel, institutionLifecycle, tierOutcomeApply,
 * settlementLifecycleFirstClass, magicRegimeLifecycle) stamps its row IMMUTABLY —
 * `{ ...inst, status: 'ruined', _worldPulseInactive: true }` — replacing the object in
 * `settlement.institutions` rather than mutating it. The buckets therefore hold the
 * PRE-RUIN objects by reference, and the ruin stamp can never reach them. ⇒ Filtering
 * inside the generator would have been a NO-OP against the live hazard: at generation
 * nothing is ruined yet, and after generation the buckets are unreachable.
 *
 * So the truth-telling consumer must re-derive from the LIVE roster, which is what
 * `standingDefenseForces` does — `liveInstitutions(settlement)` first, partition second.
 * The generator keeps its snapshot semantics unchanged (byte-identical output, no golden
 * movement, the force cards on DefenseTab still list what the town built), and it now
 * delegates its partition HERE so the keyword table has ONE writer instead of two copies
 * free to drift.
 *
 * ── WHY THIS FILE SITS IN src/domain/institutions/ ───────────────────────────────────
 * The old partitioner lived in `src/generators/`, OUTSIDE the `src/domain` scan root of
 * `tests/lint/ruinFilterRoster.walker.test.js` — so no arm of the estate's own ruin-filter
 * ratchet could reach the one function whose ruin-blindness mattered. A producer outside
 * every scan root is a HABITAT, not an oversight. Moving the partition here puts it inside
 * the walker's reach: this file routes its roster read through the canonical accessor, so
 * it is compliant by construction, and a later hand that re-spells a raw `.institutions`
 * read in here enrols it and owes the walker a disposition.
 *
 * PURE, HEADLESS: no state, no clock, no RNG, no store. Every projection is frozen.
 *
 * @enforced-by tests/domain/defenseStateProseDesk.test.js
 */
import { nativeSemanticName } from '../content/customContentSemanticAuthority.js';
import { liveInstitutions } from './institutionRoster.js';

/**
 * THE KEYWORD TABLE — the single writer. Moved VERBATIM from `defenseGenerator.js`'s
 * `getDefenseInstitutions` so the generator's output is unchanged to the byte; the key
 * ORDER is load-bearing for the same reason, being the property order of a persisted
 * object the golden master compares.
 *
 * ⚠ These are SUBSTRING matches over the institution's native semantic name, which is
 * why several entries look redundant ('inner citadel' under a table that already carries
 * 'citadel'): they document the catalogue rows the bucket was written for. Left as they
 * were rather than minimised — a "tidy" that changed one match is a defence changing
 * hands in silence.
 * @type {Readonly<Record<string, ReadonlyArray<string>>>}
 */
export const DEFENSE_BUCKET_KEYWORDS = Object.freeze({
  walls: Object.freeze([
    'wall', 'citadel', 'palisade', 'earthwork',
    'inner citadel', 'massive walls',
  ]),
  garrison: Object.freeze([
    'garrison', 'barracks', 'professional guard',
    'multiple garrison', // UPKEEP-CAPACITY C2 (the chair's G1): the professional city watch is the watch only
  ]),
  militia: Object.freeze([
    'citizen militia', 'militia', 'household levy', // 'household levy': the thorp's militia row (lane DEFENSE-2)
  ]),
  watch: Object.freeze([
    'town watch', 'city watch', 'professional city watch',
    'village watch', // F1: the village rung (institutionalCatalog.js, the Village watch row)
  ]),
  mercenary: Object.freeze([
    'mercenary company', 'mercenary quarter', 'hired muscle',
  ]),
  charter: Object.freeze([
    "adventurers' charter hall", "adventurers' guild hall",
    "multiple adventurers'",
  ]),
  magicDef: Object.freeze([
    'wizard', "mages' guild", 'mage', 'academy of magic',
    'golem workforce', // UPKEEP-CAPACITY C6 (the chair's G5): the alchemist's shop and quarter are a trade
    'scroll scribe', "enchanter's shop", // UPKEEP-13 (the chair's ruling of 2026-11-14 10:40 on UPKEEP-12's M3/M5): both practise wards
  ]),
});

/**
 * Every bucket this module partitions into, exported so a consumer can be TOTAL over the
 * vocabulary without re-spelling it (the label-trap rule, applied to bucket names).
 * @type {ReadonlyArray<string>}
 */
export const DEFENSE_BUCKET_KEYS = Object.freeze(Object.keys(DEFENSE_BUCKET_KEYWORDS));

/**
 * Partition an institution list into the defence buckets. RUIN-BLIND BY CONTRACT: it
 * classifies whatever list it is handed and takes no view on whether those buildings still
 * stand. The caller chooses the roster, and that is the honest split — the generator wants
 * the roster as built, the desk wants the roster as it stands today.
 *
 * ⚠ THE MEMBER TYPE IS `unknown` ON PURPOSE, and it is the accurate width rather than a
 * placeholder. This module asks an institution exactly ONE question — `nativeSemanticName`,
 * which itself takes `unknown` — so there is nothing narrower to honestly claim. `any[]` said
 * the opposite: it told every caller that any field it cared to name was there and correctly
 * typed, which is how a bucket member gets read for a property nothing writes. Under
 * `unknown` a caller must prove a field before reading it, which is the whole point.
 *
 * ⚡ ONE NAME READING PER INSTITUTION PER CALL (GEN-SPEED cure 1, 2026-11-10). The name was read
 * and lowercased once PER KEYWORD per bucket — up to 34 times per institution per call, and this
 * runs for every candidate line of every hook draw (a third of the CPU of the wizard's heaviest
 * request). It is now read once, before the buckets, and every bucket tests that one string.
 * EXACT: `nativeSemanticName` is a pure read of the member's own fields, and nothing runs between
 * the reading and the last bucket's test but `String.prototype.includes` on that reading, so the
 * string each keyword is tested against is the string it was tested against before. Members are
 * still kept by identity and in roster order (one walk of the list, each member put in its buckets).
 * `tests/domain/defenseInstitutionBucketsWork.test.js` counts the reads.
 *
 * @param {unknown} institutions the roster to classify
 * @returns {Record<string, unknown[]>} one array per bucket, in DEFENSE_BUCKET_KEYS order
 */
export function partitionDefenseInstitutions(institutions) {
  /** @type {ReadonlyArray<unknown>} */
  const list = Array.isArray(institutions) ? institutions : [];
  /** @type {Record<string, unknown[]>} */
  const buckets = {};
  for (const bucket of DEFENSE_BUCKET_KEYS) buckets[bucket] = [];
  for (const inst of list) for (const bucket of bucketsOfName(nativeSemanticName(inst).toLowerCase())) buckets[bucket].push(inst);
  return buckets;
}

/** The answers given, by the lower-cased name: an answer follows from the name and the table alone, and a birth asks the same few hundred names thousands of times. @type {Map<string, ReadonlyArray<string>>} */
const ANSWERS = new Map();
const MOST_ANSWERS = 4000;
/** The buckets a lower-cased name stands in. @param {string} name @returns {ReadonlyArray<string>} */
function bucketsOfName(name) {
  let held = ANSWERS.get(name);
  if (!held) {
    held = DEFENSE_BUCKET_KEYS.filter((bucket) => DEFENSE_BUCKET_KEYWORDS[bucket].some((kw) => name.includes(kw)));
    if (ANSWERS.size >= MOST_ANSWERS) ANSWERS.clear();
    ANSWERS.set(name, held);
  }
  return held;
}

/**
 * THE BUCKETS THAT HOLD A PLACE (UPKEEP-12, the chair's ruling (a)): walls, or a force under arms (a
 * garrison, a militia or levy, a watch, a contracted company). A town holding any of them is never
 * labelled "Undefended" (`bandLadders.js :: readinessBandOf`). The charter hall and the arcane bucket
 * are not in it: the ruling names walls and forces.
 * @type {ReadonlyArray<string>}
 */
export const DEFENCE_HOLDING_BUCKETS = Object.freeze(['walls', 'garrison', 'militia', 'watch', 'mercenary']);

/**
 * Whether a partition (`partitionDefenseInstitutions`'s result, or the record's stored
 * `defenseProfile.institutions`) holds walls or a force.
 * @param {unknown} buckets @returns {boolean}
 */
export function defenceHeldOf(buckets) {
  const b = /** @type {Record<string, unknown>} */ (buckets && typeof buckets === 'object' ? buckets : {});
  return DEFENCE_HOLDING_BUCKETS.some((key) => Array.isArray(b[key]) && b[key].length > 0);
}

/**
 * One bucket's standing reading.
 * @typedef {object} StandingForce
 * @property {boolean} present whether the town has at least one STANDING member
 * @property {number} count how many stand
 * @property {ReadonlyArray<string>} names their names, for a surface that lists them
 */

/**
 * ⭐ THE TYPED PROJECTION — what a settlement can actually field TODAY.
 *
 * Total over `DEFENSE_BUCKET_KEYS`: every bucket is present on the result, so a consumer
 * can never read `undefined` off a typo'd key and coerce it to "undefended". Frozen, so a
 * surface cannot edit the reading it was handed.
 *
 * It reads `liveInstitutions(settlement)` — the settlement's CURRENT roster, ruin-filtered
 * through the canonical accessor — and never `defenseProfile.institutions`, which is the
 * generation-time snapshot the ruin stamp cannot reach (see the header).
 *
 * @param {{ institutions?: unknown } | null | undefined} settlement
 * @returns {Readonly<Record<string, StandingForce>>}
 */
export function standingDefenseForces(settlement) {
  const buckets = partitionDefenseInstitutions(liveInstitutions(settlement));
  /** @type {Record<string, StandingForce>} */
  const out = {};
  for (const bucket of DEFENSE_BUCKET_KEYS) {
    const members = buckets[bucket];
    out[bucket] = Object.freeze({
      present: members.length > 0,
      count: members.length,
      names: Object.freeze(members.map((inst) => nativeSemanticName(inst))),
    });
  }
  return Object.freeze(out);
}

/**
 * THE DEFENCE TRADITIONS' AND THE SMALL PLACE'S NAME QUESTIONS (COHERENCE-UPKEEP-5, the addendum's
 * SOURCE table): moved VERBATIM from `defenseGenerator.js :: computeDefenseScores`, where they were
 * a second reading of the roster outside its home. Same keywords, same substring test over the
 * same lowered native semantic name, so every answer is the answer the generator gave. The
 * dials that open a tradition (the magic and religion sliders) are defence's own weights, not
 * names, and stay with defence.
 * @type {Readonly<Record<string, ReadonlyArray<string>>>}
 */
export const DEFENSE_TRADITION_KEYWORDS = Object.freeze({
  arcane: Object.freeze(['wizard', 'mages', 'arcane', 'enchant', 'spellcasting', 'academy of magic', "mages' district", 'mage', 'scroll scribe']), // UPKEEP-CAPACITY C6 (G5): the casters, with no alchemist
  arcaneGuild: Object.freeze(["mages' guild", "wizard's tower", 'arcane academy', "mages' district", 'academy of magic']),
  divine: Object.freeze(['cathedral', 'monastery', 'monasteries', 'great cathedral', 'parish church']), // UPKEEP-MEASURE-2 X5: the monastery's ladder (L4)
  divineShrine: Object.freeze(['temple', 'friary']), // UPKEEP-CAPACITY C4b (the chair's G3s): a wayside shrine has no clergy
  divineStrong: Object.freeze(['cathedral', 'monastery', 'monasteries', 'great cathedral']),
  druid: Object.freeze(['druid circle', 'grove shrine', 'elder grove', 'sacred grove']),
  wardens: Object.freeze(["warden's lodge"]), // a ranger post, defence in every world (J31)
  alchemy: Object.freeze(['alchemist', 'apothecary district', 'alchemist quarter']),
  tower: Object.freeze(["wizard's tower"]),
  teleport: Object.freeze(['teleportation', 'teleport']),
  elders: Object.freeze(['reeve', 'steward', 'elder', 'household council', 'free elder']),
  criminalDen: Object.freeze(['fence', 'smuggl', 'gang', 'outlaw']),
  actualMagic: Object.freeze(['healer', 'monastery', 'monasteries', 'cathedral', 'divine', 'healing', 'druid', 'elder grove', 'wizard', 'mage', 'arcane', 'enchant']),
});

/**
 * Whether the roster holds a house of each defence tradition (and the small place's elders and
 * criminal den, and the houses that count as actual magic), by name. RUIN-BLIND, as the
 * partition: the generator hands the roster as built. One name reading per institution.
 * @param {unknown} institutions
 * @returns {Readonly<Record<string, boolean>>} one answer per key of DEFENSE_TRADITION_KEYWORDS
 */
export function defenseTraditionNamesOf(institutions) {
  /** @type {ReadonlyArray<unknown>} */
  const list = Array.isArray(institutions) ? institutions : [];
  const text = list.map((inst) => nativeSemanticName(inst).toLowerCase()).join('\n'); // one name to a line: no keyword holds a line break
  /** @type {Record<string, boolean>} */
  const out = {};
  for (const [key, keywords] of Object.entries(DEFENSE_TRADITION_KEYWORDS)) {
    out[key] = keywords.some((kw) => text.includes(kw));
  }
  return Object.freeze(out);
}

/**
 * THE WALL'S KIND (the chair's R17, optional): read from the walls row's name by the same keyword
 * discipline, stone by default. NO term of the defence profile reads it, and no record stores it;
 * it is the home's answer, ready for a later reader.
 * @type {Readonly<Record<string, ReadonlyArray<string>>>}
 */
export const WALL_KIND_KEYWORDS = Object.freeze({
  // An earthwork reads as a palisade (the chair's ruling of 2026-11-13 13:1x, COHERENCE-UPKEEP-6): no roster row
  // names an earthwork of its own, so defence weighs no kind it cannot reach; the facts home reads it the same way.
  palisade: Object.freeze(['palisade', 'earthwork']),
});

/**
 * Whether the roster holds a wall, and of which kind ('stone' or 'palisade'; an earthwork reads as a palisade),
 * read from the first walls row. RUIN-BLIND, as the partition.
 * @param {unknown} institutions
 * @returns {Readonly<{ present: boolean, kind: 'stone' | 'palisade' | null }>}
 */
export function defenseWallOf(institutions) {
  const walls = partitionDefenseInstitutions(institutions).walls;
  if (!walls.length) return Object.freeze({ present: false, kind: null });
  const name = nativeSemanticName(walls[0]).toLowerCase();
  const hit = Object.entries(WALL_KIND_KEYWORDS).find(([, keywords]) => keywords.some((kw) => name.includes(kw)));
  return Object.freeze({ present: true, kind: /** @type {'palisade' | 'stone'} */ (hit ? hit[0] : 'stone') });
}
