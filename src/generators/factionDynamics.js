/**
 * factionDynamics.js
 * Computes public legitimacy, performance multipliers, and faction
 * relationship matrix for the power structure.
 *
 * Three pillars of power:
 *   1. Raw power          — what a faction can physically do
 *   2. Institutional legitimacy — recognized right to act (from powerGenerator)
 *   3. Demonstrated legitimacy — earned through outcomes (computed here)
 *
 * Outputs:
 *   computePublicLegitimacy → score 0-100, label, breakdown, multipliers
 *   computeFactionRelationships → array of pair-wise relationship objects
 *   computeCriminalCaptureState → adversarial / equilibrium / corrupted / capture
 *   applyLegitimacyMultipliers → mutates faction array in place
 */

import { bornNameOf } from '../data/basePowerNames.js'; // POWER LAW 5: a base power's new name reads as its old name
import { LEGITIMACY_CUTS, READINESS_BANDS, legitimacyBandOf } from '../data/bandLadders.js'; import { NOT_THE_RULERS_DOING } from '../data/crisisMoves.js'; import { STRESS_POWER_FACES } from '../data/stressPowerFaces.js'; import { powerNameAfterArticle, powerNameWithArticle, powerPossessive } from '../domain/display/powerSentenceName.js'; import { pluralPowerName } from '../domain/display/governanceAccount.js'; /** TAIL-POWERS-B (P3 + the agreement law): a power in a relation line takes its prose form (`say`) and the verb its number (`verb`). NAMES-1 (CN1): the form with its article, "the Elder Council" (`opening` raises a sentence's first "the"), and its possessive "the Guard's" (`sayOf`). @param {{faction?: string} | null | undefined} f */ const say = (f) => powerNameWithArticle(f?.faction); /** @param {{faction?: string}} f @param {string} one @param {string} many */ const verb = (f, one, many) => (pluralPowerName(say(f)) ? many : one); /** @param {{faction?: string}} f */ const sayOf = (f) => (say(f).startsWith('the ') ? `the ${powerPossessive(powerNameAfterArticle(f?.faction))}` : powerPossessive(say(f))); /** The power that works in secret against an occupation (data/stressPowerFaces.js, its veiled row): it carries out no one's orders and hunts no thief. @param {{faction?: string} | null | undefined} f */ const isRebels = (f) => STRESS_POWER_FACES.some((row) => row.stress === 'occupied' && row.veiled && row.power === f?.faction); /** @param {unknown} t @returns {any} */ const opening = (t) => (typeof t === 'string' ? t.replace(/(^|[.!?]\s+)the /g, '$1The ') : t); import { DEFAULT_FORTUNE_LAW_VERSION, FORTUNE_LAW_TUNING, SIZE_RELATIVE_FORTUNE_LAW_VERSION, readFortuneLawVersion } from '../domain/fortune/fortuneLaw.js'; // one line: the holder census keys this file by line (FORTUNE-1 U3: the fortune law's import rides it, and its helpers sit below computePublicLegitimacy)
// ── Public legitimacy contributions ──────────────────────────────────────────
// Prosperity → ±20
const PROSPERITY_CONTRIB = {
  'Struggling': -20, 'Subsistence': -20,
  'Poor':       -10,
  'Moderate':     0,
  'Comfortable': +8,
  'Prosperous': +15,
  'Wealthy':    +20,
};

// Safety label → ±20 (matches by substring to handle stress-compound labels)
function safetyContrib(label) {
  if (!label) return 0;
  const l = label.toLowerCase();
  if (l.includes('critical')   || l.includes('desperate')
      || l.includes('dangerous') || l.includes('famine'))                             return -20;
  if (l.includes('restricted') || l.includes('volatile')
      || l.includes('tense') || l.includes('strained'))                               return -12;
  if (l.includes('quarantined') || l.includes('suspicious') || l.includes('unsafe'))   return  -8;
  // An authoritarian peace suppresses ordinary crime but exacts legitimacy:
  // order without consent is deliberately worse than Moderate, not a crisis.
  if (l.includes('controlled'))                                                           return  -5;
  if (l.includes('moderate'))                                                          return  0;
  if (l.includes('very safe') || l.includes('orderly'))                               return +20;
  if (l.includes('safe'))                                                              return +15;
  return 0;
}

// Defense readiness label → ±10. Exported as the SINGLE canonical map —
// assembleSettlement's legitimacy patch consumes this same table (it used to
// carry a stale local copy that lacked 'Lightly Defended', so the patch
// actively reverted that band's contribution to 0 on generated settlements).
export const DEFENSE_CONTRIB = {
  'Undefended':        -10,
  'Vulnerable':         -5,
  'Lightly Defended':   -2,  // readiness 24-37 — was missing, so the most common
                             // marginal band silently contributed 0 (same as Defensible)
  'Defensible':          0,
  'Well-Defended':      +7,
  'Fortress':          +10,
};

// Food security label → ±10
function foodContrib(label) {
  if (!label) return 0;
  const l = label.toLowerCase();
  if (l.includes('famine') || l.includes('deficit')) return -10;
  if (l.includes('dependent'))                       return  -5;
  if (l.includes('pressured'))                       return  -3;
  if (l.includes('surplus'))                         return +10;
  return 0; // Secure
}

// Tier scale for the defense contribution to public legitimacy. Exported so
// assembleSettlement's real-readiness patch applies the SAME scale — the
// unscaled patch stamped spurious small-tier legitimacy crises (a thorp being
// "Vulnerable" is normal life, not governance failure).
export const legitimacyDefScale = (tier) =>
  tier === 'thorp'   ? 0.3
  : tier === 'hamlet'  ? 0.4
  : tier === 'village' ? 0.6
  : tier === 'town'    ? 0.85
  : 1.0;

/**
 * The SINGLE public-legitimacy band derivation (cycle-3 Wave 2, chokepoint for
 * the M5 class). score → { label, color, bg, multipliers, boolean flags }. This
 * band map used to be hand-rolled in TWO places — computePublicLegitimacy (below)
 * and assembleSettlement's defense-readiness patch — which is exactly how the
 * patch drifted: it re-stamped label/color/multipliers on a band crossing but
 * forgot `bg` (M5). Both now delegate here, so the (label, color, bg, multiplier,
 * flag) tuple can never disagree across the band boundary again.
 *
 * NOTE (deferred): src/domain/timeProgression.js reBand() re-derives the same band
 * at PLAY time. It is intentionally NOT unified here: it lives in src/domain and
 * importing this generator export would trip the domain→generators boundary ratchet
 * (tests/build/domainGeneratorsBoundary.test.js), and its output feeds the parked
 * worldPulse goldens — a play-time change belongs to a worldPulse lane, not this
 * generation-side, golden-neutral wave. Documented, not a missed instance.
 *
 * @param {number} score  a 0..100 legitimacy score (already clamped by the caller).
 * @returns {{ label: string, color: string, bg: string, govMultiplier: number,
 *   crimMultiplier: number, isEndorsed: boolean, isApproved: boolean,
 *   isTolerated: boolean, isContested: boolean, isLegitimacyCrisis: boolean,
 *   governanceFractured: boolean }}
 */
export function legitimacyBandFor(score) {
  const { label, color, bg, govMultiplier, crimMultiplier } = legitimacyBandOf(score);
  return {
    label, color, bg, govMultiplier, crimMultiplier,
    isEndorsed:          score >= LEGITIMACY_CUTS.endorsed,
    isApproved:          score >= LEGITIMACY_CUTS.approved,
    isTolerated:         score >= LEGITIMACY_CUTS.tolerated && score < LEGITIMACY_CUTS.approved,
    isContested:         score >= LEGITIMACY_CUTS.contested && score < LEGITIMACY_CUTS.tolerated,
    isLegitimacyCrisis:  score <  LEGITIMACY_CUTS.contested,
    governanceFractured: score <  LEGITIMACY_CUTS.contested,
  };
}

/**
 * Compute the public legitimacy score (0-100) from settlement outcomes.
 * High score = population consents to governance. Low = legitimacy crisis.
 *
 * @param {Object} economicState   - from generateEconomicState
 * @param {string} defenseLabel    - readiness label from defenseProfile (may be null)
 * @param {string} tier
 * @returns {{ score:number, label:string, color:string, bg:string, breakdown:Object, govMultiplier:number, crimMultiplier:number, isEndorsed:boolean, isApproved:boolean, isTolerated:boolean, isContested:boolean, isLegitimacyCrisis:boolean, governanceFractured:boolean }}
 */
export function computePublicLegitimacy(economicState, defenseLabel, tier, fortuneLaw = DEFAULT_FORTUNE_LAW_VERSION) { // FORTUNE-1 U3 (FS2): the fortune law's version, see `sizeRelativeStanding` below
  const prosperity    = economicState?.prosperity      || 'Moderate';
  const safetyLabel   = economicState?.safetyProfile?.safetyLabel || 'Moderate';
  const foodLabel     = economicState?.foodSecurity?.label || 'Secure';

  // Defense and food contributions are tier-scaled:
  // Small settlements being "Vulnerable" or "food pressured" is NORMAL, not governance failure.
  // Only at city+ scale do these represent actual policy failures.
  const defScale  = legitimacyDefScale(tier);
  const foodScale = tier === 'thorp'   ? 0.4
                  : tier === 'hamlet'  ? 0.5
                  : tier === 'village' ? 0.65
                  : tier === 'town'    ? 0.85
                  : 1.0;

  const pContrib = sizeRelativeStanding(fortuneLaw) ? fortuneProsperityContrib(prosperity) : PROSPERITY_CONTRIB[prosperity] ?? 0;
  const sContrib = sizeRelativeStanding(fortuneLaw) ? sizeRelativeSafetyContrib(safetyLabel, tier) : safetyContrib(safetyLabel);
  const dContrib = sizeRelativeStanding(fortuneLaw) ? sizeRelativeDefenceContrib(defenseLabel, tier, defScale) : Math.round((DEFENSE_CONTRIB[defenseLabel] ?? 0) * defScale);
  const fContrib = Math.round(foodContrib(foodLabel) * foodScale);

  const score = Math.max(0, Math.min(100, 50 + pContrib + sContrib + dContrib + fContrib));

  // Label / colour / bg / multipliers / flags — via the single band derivation
  // (legitimacyBandFor), the chokepoint assembleSettlement's patch also uses.
  const band = legitimacyBandFor(score);

  // Key order preserved verbatim (this object is JSON.stringify-hashed in the
  // generator golden master): score, label, color, bg, breakdown, then the rest.
  return {
    score,
    label:              band.label,
    color:              band.color,
    bg:                 band.bg,
    breakdown: { prosperity: pContrib, safety: sContrib, defense: dContrib, food: fContrib },
    govMultiplier:      band.govMultiplier,
    crimMultiplier:     band.crimMultiplier,
    isEndorsed:         band.isEndorsed,
    isApproved:         band.isApproved,
    isTolerated:        band.isTolerated,
    isContested:        band.isContested,
    isLegitimacyCrisis: band.isLegitimacyCrisis,
    // Governing authority fracture — internal cohesion breaks below 30
    governanceFractured: band.governanceFractured,
  };
}

// ── FORTUNE-1 U3 (FS2): standing judged against the place's own size — THE FORTUNE LAW ONLY ──
// Placed BELOW computePublicLegitimacy, and its import riding line 18, so no line the holder
// census cites above moves (the census keys this file by line).

/**
 * Was this standing born under the fortune law (version 2 or later)? `computePublicLegitimacy`'s fourth
 * argument is the law's version, handed by its one caller (`power/rulingStructure.js`, from
 * `resolveFortuneLawVersion(config)`), and read here through the law's closed reader: absent or
 * garbage is version 1, and under version 1 every line computes exactly as before the law. Under
 * a later version the prosperity term reads the law's table, and the defence term and a calm safety label
 * are judged against the size's usual range (U5s); food, the base 50, the cuts and the bands are unchanged.
 * @param {unknown} fortuneLaw @returns {boolean}
 */
function sizeRelativeStanding(fortuneLaw) {
  return readFortuneLawVersion(fortuneLaw) >= SIZE_RELATIVE_FORTUNE_LAW_VERSION;
}

/** The prosperity term under the fortune law: the law's DRAFT table (equal to `PROSPERITY_CONTRIB`
 *  but for `Poor`, so the owner's second-column figure changes in one place); an unknown label is 0.
 *  @param {string} prosperity @returns {number} */
function fortuneProsperityContrib(prosperity) {
  return /** @type {Record<string, number>} */ (FORTUNE_LAW_TUNING.standing.prosperityPoints)[prosperity] ?? 0;
}

/** The readiness bands LOWEST FIRST, read off the one ladder (`READINESS_BANDS`, held highest
 *  first), never re-spelled. */
const READINESS_ORDER = READINESS_BANDS.map((band) => band.label).reverse();

/**
 * The defence term under the fortune law (the proposal's section 3 item 7): defence judged against
 * what is USUAL for the size. So many points (`defencePointsPerBand`) a band the label stands
 * above the size's usual range's top or below its bottom (0 inside it), within plus or minus
 * `defenceBound`, weighed by the size's existing scale (`legitimacyDefScale`, unchanged). Every
 * figure is the law's DRAFT table (`FORTUNE_LAW_TUNING.standing`). A label off the ladder
 * contributes 0, as today; a size off the table reads the town's range (the prototype's fallback,
 * `instruments/rule.mjs`, patch fs2-defence).
 *
 * @param {string|null|undefined} defenseLabel
 * @param {string} tier
 * @param {number} defScale  `legitimacyDefScale(tier)`
 * @returns {number}
 */
function sizeRelativeDefenceContrib(defenseLabel, tier, defScale) {
  const { defenceUsualRange, defencePointsPerBand, defenceBound } = FORTUNE_LAW_TUNING.standing;
  const index = READINESS_ORDER.indexOf(String(defenseLabel));
  if (index < 0) return 0;
  const range = /** @type {Record<string, ReadonlyArray<string>>} */ (defenceUsualRange)[tier] ?? defenceUsualRange.town;
  const [low, high] = range.map((band) => READINESS_ORDER.indexOf(band));
  const offset = index > high ? index - high : index < low ? index - low : 0;
  return Math.round(Math.max(-defenceBound, Math.min(defenceBound, defencePointsPerBand * offset)) * defScale);
}

/**
 * The safety term under the fortune law (FORTUNE-3 U5s, the chair's ruling of 2026-11-20 15:58
 * UTC): safety judged against what is USUAL for the size. A label on the calm ladder
 * (`safetyCalmLadder`, lowest first) inside the size's usual range (`safetyUsualRange`) is worth 0;
 * outside it, its own points (`safetyContrib`) LESS those of the range's nearest band. Every
 * figure is today's `safetyContrib`; the ladder and the ranges are the law's DRAFT table
 * (`FORTUNE_LAW_TUNING.standing`). A label off the ladder (a crisis strain, the two governance
 * labels) keeps today's points; a size off the table reads the town's range, as defence does.
 *
 * @param {string} safetyLabel
 * @param {string} tier
 * @returns {number}
 */
function sizeRelativeSafetyContrib(safetyLabel, tier) {
  const { safetyCalmLadder, safetyUsualRange } = FORTUNE_LAW_TUNING.standing;
  const index = safetyCalmLadder.indexOf(safetyLabel);
  if (index < 0) return safetyContrib(safetyLabel);
  const range = /** @type {Record<string, ReadonlyArray<string>>} */ (safetyUsualRange)[tier] ?? safetyUsualRange.town;
  const [low, high] = range.map((band) => safetyCalmLadder.indexOf(band));
  return safetyContrib(safetyLabel) - safetyContrib(safetyCalmLadder[Math.max(low, Math.min(high, index))]);
}


/**
 * Classify the criminal faction's relationship with formal power structures.
 * Three inflection points based on criminal power vs enforcement capacity.
 *
 * Wave 7 #1 — birth-scale reconciliation with the play-time capture ladder
 * (domain/corruption.js CAPTURE_LADDER, same vocabulary):
 *  • The criminal finder EXCLUDES the governing seat. 'Corrupt Council' /
 *    'Shadow Senate' carry category 'criminal' (the 'Corrupt'/'Shadow'
 *    keywords), so the old finder compared the government against ITSELF —
 *    ratio exactly 1.0, which read 'corrupted' whenever safety was low,
 *    an artifact rather than a classification.
 *  • A criminal-flavoured GOVERNMENT is classified deliberately instead:
 *    the council is purchased at birth → at least 'corrupted'. Those names
 *    only mint when criminal is the dominant priority (>65), so ordinary
 *    settlements can't reach this branch.
 *  • Gates are calibrated to what the mint actually produces (criminal
 *    power ≈ 12×criminalEffective/50, ceiling ~24 before legitimacy
 *    multipliers ~31 after, vs governing ~26-61): deeply criminal births
 *    read equilibrium/corrupted; full capture — the underworld overtopping
 *    even its purchased government with enforcement broken — stays
 *    extraordinary (the play-time ladder is how a campaign gets there).
 *
 * @param {Array}  factions   - faction array
 * @param {number} safetyRatio
 * @param {Object} _instFlags
 * @returns {'none'|'adversarial'|'equilibrium'|'corrupted'|'capture'}
 */
export function computeCriminalCaptureState(factions, safetyRatio, _instFlags) {
  const isCrim = f => f.category === 'criminal' || f.faction?.toLowerCase().includes('thiev');
  const crim = factions.find(f => !f.isGoverning && isCrim(f));
  const gov  = factions.find(f => f.isGoverning);
  const govPurchased = !!(gov && isCrim(gov));
  if (!crim || crim.power < 5) {
    // No independent underworld faction, but the government itself is
    // criminal-flavoured: the purchase happened before the founding charter
    // was dry. Enforcement still has to be compromised for it to matter.
    return govPurchased && safetyRatio < 0.65 ? 'corrupted' : 'none';
  }

  const mil  = factions.find(f => f.faction?.toLowerCase().includes('military') || f.faction?.toLowerCase().includes('guard'));
  const crimP = crim.power;
  const milP  = mil?.power  || 0;
  const govP  = gov?.power  || 1;

  // Capture: a REAL underworld (crimP ≥ 24 needs the legitimacy/stress
  // multipliers on top of a maxed criminal mint) DOMINATES a still-standing
  // government (govP ≥ 15 — a single-digit government is a power vacuum,
  // not a capture: there is nothing left to wear as a front), with
  // enforcement broken. Measured ~1-2% across 90-criminal-priority seed
  // sweeps (380 seeds); ordinary sweeps read 0.
  if (crimP > govP * 1.5 && crimP >= 24 && govP >= 15 && safetyRatio < 0.35) return 'capture';

  // Corrupted: the council is purchased — born criminal-flavoured, or the
  // underworld's weight approaches the government's with enforcement bought.
  if (govPurchased && safetyRatio < 0.65) return 'corrupted';
  if (crimP > govP * 0.8 && safetyRatio < 0.55 && milP > 0)  return 'corrupted';

  // Equilibrium: criminal coexists with enforcement — tacit tolerance
  if (crimP > govP * 0.4 && safetyRatio < 0.9)  return 'equilibrium';

  // Adversarial: criminal is present but enforcement is winning
  if (crimP >= 5) return 'adversarial';

  return 'none';
}


/**
 * The governing ↔ criminal relation row for a capture rung (the row computeFactionRelationships adds; ALLEGIANCE-CAR2
 * extracted it unchanged so the coherence seam re-reads it from the DERIVED state, the chair's ruling on STOP 3).
 * @param {{faction: string}} gov @param {{faction: string}} crim @param {string} crimCapture the capture rung
 * @param {{isLegitimacyCrisis?: boolean, isEndorsed?: boolean}} publicLeg
 */
export function govCriminalRelation(gov, crim, crimCapture, publicLeg) {
  let type, direction, narrative;

  if (crimCapture === 'capture') {
    type = 'corrupted';
    narrative = `${say(gov)} ${verb(gov, 'is', 'are')} a front. ${say(crim)} decides the taxes, who gets arrested and who gets office; the hall keeps up appearances because that suits ${say(crim)}.`;
  } else if (crimCapture === 'corrupted') {
    type = 'corrupted';
    narrative = `${say(crim)} has bought key people in ${say(gov)}. Its own crimes go unpunished, and its rivals are the ones who get arrested.`;
  } else if (crimCapture === 'equilibrium') {
    type = 'tense';
    narrative = `${say(gov)} ${verb(gov, 'leaves', 'leave')} ${say(crim)} alone because stamping it out would cost more than it saves. ${say(crim)} keeps its head down, because it needs the hall standing to feed off it.`;
  } else {
    type = 'competitive';
    narrative = `${say(gov)} ${verb(gov, 'is', 'are')} hunting ${say(crim)} in earnest but not catching all of it; ${say(crim)} pulls back and regroups, and does not go away.`;
  }

  // TAIL-POWERS-B (the chair's ruling P13(2)): THE DIRECTION READS THE CAPTURE RUNG: the truce rung (equilibrium: the two
  // tolerate each other) is 'stable' whatever the legitimacy; a crisis escalates only a rung the hall is fighting or losing.
  direction = crimCapture === 'equilibrium' ? 'stable'
            : publicLeg.isLegitimacyCrisis ? 'escalating'    // governance crisis empowers crime
            : publicLeg.isEndorsed          ? 'declining'     // strong governance suppresses crime
            : 'stable';

  return { pair: [gov.faction, crim.faction], type, direction,
    captureState: crimCapture, narrative: opening(narrative),
    dmNote: crimCapture !== 'adversarial' && crimCapture !== 'none'
      ? `Ask: which specific officials have arrangements with ${say(crim)}? The answer drives dozens of plot hooks.`
      : null };
}

/**
 * The criminal ↔ military relation row for a capture rung (extracted unchanged, as above).
 * @param {{faction: string}} crim @param {{faction: string}} mil @param {string} crimCapture the capture rung
 * @param {{isContested?: boolean, isLegitimacyCrisis?: boolean}} publicLeg
 */
export function criminalMilitaryRelation(crim, mil, crimCapture, publicLeg) {
  let type, direction, narrative;
  if (isRebels(mil)) return { pair: [crim.faction, mil.faction], type: 'tense', direction: 'stable', captureState: crimCapture, narrative: opening(`${say(mil)} and ${say(crim)} both keep out of the occupiers' sight, and neither hunts the other.`) };
  if (crimCapture === 'corrupted' || crimCapture === 'capture') {
    type = 'corrupted';
    narrative = `${say(mil)} and ${say(crim)} have a working arrangement: patrols keep out of some streets, and some arrests are never made. Those in command know about it, but the rank and file may not.`;
  } else if (crimCapture === 'equilibrium') {
    type = 'tense';
    // TAIL-POWERS-B: where the row is escalating (contested, or a legitimacy crisis) the line says "yet"
    if (publicLeg.isContested || publicLeg.isLegitimacyCrisis) {
      narrative = `${say(mil)} knows where ${say(crim)} works, and ${say(crim)} knows the patrol rota. Neither has yet pushed the other hard enough to start a fight.`;
    } else {
      narrative = `${say(mil)} knows where ${say(crim)} works, and ${say(crim)} knows the patrol rota. Neither pushes the other hard enough to start a fight.`;
    }
  } else {
    type = 'competitive';
    narrative = `${say(mil)} is making real arrests in the hunt for ${say(crim)}, but ${say(crim)} knows the streets and the people better. Those who go into hiding come back.`;
  }

  direction = publicLeg.isContested || publicLeg.isLegitimacyCrisis ? 'escalating' : 'stable';

  return { pair: [crim.faction, mil.faction], type, direction, captureState: crimCapture, narrative: opening(narrative) };
}

/**
 * THE CAPTURE ROWS READ THE ONE STATE (ALLEGIANCE-CAR2; J-13 read with the chair's ruling on STOP 3: "a relation row that
 * carries a `captureState` or 'is a front' is a reader … the rows must read the one writer"). A copy of `powerStructure`
 * whose relation rows that carry a `captureState` are rebuilt for `state` — the derived hall-capture state the coherence
 * seam just wrote — by the same two builders, so their type, rung, narrative and DM note follow it. A row whose powers
 * are no longer on the roster is kept as it is. Draw-free; never mutates its input.
 * @param {any} powerStructure @param {string} state @returns {any}
 */
export function withCaptureRelations(powerStructure, state) {
  const rows = Array.isArray(powerStructure?.factionRelationships) ? powerStructure.factionRelationships : null;
  if (!rows || !rows.some((r) => r && r.captureState !== undefined)) return powerStructure;
  const factions = Array.isArray(powerStructure.factions) ? powerStructure.factions : [];
  const byName = (name) => factions.find((f) => f?.faction === name) || null;
  const publicLeg = powerStructure.publicLegitimacy || {};
  const factionRelationships = rows.map((row) => {
    if (!row || row.captureState === undefined || !Array.isArray(row.pair)) return row;
    const [a, b] = row.pair.map(byName);
    if (!a || !b) return row;
    return (isCrime(b) && !isCrime(a)) || (a.isGoverning && !isCrime(a)) ? govCriminalRelation(a, b, state, publicLeg) : criminalMilitaryRelation(a, b, state, publicLeg);
  });
  return { ...powerStructure, factionRelationships };
}

/**
 * TAIL-POWERS-B-2 (the chair's P13(1)/P19, vetoable by the owner): ONE HOME FOR A PAIR'S STANDING. The relation rows are
 * drawn before the conflicts exist, so a row can call a pair symbiotic or dependent, and 'stable', where the conflicts hold
 * the same pair at HIGH. Called once on the final record, where both are final: such a row keeps its kind and its
 * structural bargain (true beside a named quarrel) and takes a twin that names the quarrel, its direction escalating.
 * Every other row is kept as it is. Draw-free; never mutates its input.
 * @param {any} powerStructure @param {Array<{ parties?: string[], intensity?: string, issue?: string }>} conflicts
 * @returns {any}
 */
export function withConflictRelations(powerStructure, conflicts) {
  const rows = Array.isArray(powerStructure?.factionRelationships) ? powerStructure.factionRelationships : null;
  // BAR3-POWERS (C21481, C51168; the chair's P3): a bargain ("each props up the other", "each needs the other") is false beside an open
  // conflict of the same pair at ANY intensity, not only HIGH: every such row names the quarrel; only a HIGH one also turns the direction
  const high = (Array.isArray(conflicts) ? conflicts : []).filter((c) => Boolean(c?.intensity) && Array.isArray(c.parties) && c.parties.length === 2 && c.issue);
  if (!rows || !high.length) return powerStructure;
  const ofPair = (/** @type {any} */ c, /** @type {string[]} */ pair) => (c.parties[0] === pair[0] && c.parties[1] === pair[1]) || (c.parties[0] === pair[1] && c.parties[1] === pair[0]);
  const quarrelOf = (/** @type {string[]} */ pair) => high.find((c) => c.intensity === 'high' && ofPair(c, pair)) || high.find((c) => ofPair(c, pair)) || null; // the gravest first
  let moved = false;
  const factionRelationships = rows.map((row) => {
    if (!row || !Array.isArray(row.pair)) return row;
    const quarrel = quarrelOf(row.pair);
    if (!quarrel) return row;
    const issue = String(quarrel.issue).toLowerCase();
    // TAIL-POWERS-B-4 (the chair's P31 (3), vetoable by the owner): the merchants' and craftsmen's vote ("side together whenever
    // trade is at stake") is false of a pair the conflicts hold at HIGH; it takes its twin, which names the quarrel
    const narrative = sidesTogether(row.narrative);
    if (narrative === MERCHANT_CRAFT_VOTE.sibling(row.pair[0], row.pair[1]) || narrative.startsWith(`${powerNameWithArticle(row.pair[0], true)} and ${powerNameWithArticle(row.pair[1])} side together against `)) {
      moved = true;
      return { ...row, direction: quarrel.intensity === 'high' ? 'escalating' : row.direction, narrative: MERCHANT_CRAFT_VOTE.atOdds(row.pair[0], row.pair[1], issue) };
    }
    if (row.type !== 'symbiotic' && row.type !== 'dependent') return row;
    moved = true;
    // TAIL-POWERS-B-4 (P31 (5)): the seat and the faith that "props up" its rule are not said to prop each other up beside a HIGH quarrel
    const ordained = ORDAINED_SEAT.exec(narrative) ?? (powerStructure.seat?.from === 'born' ? ORDAINED_BY_MANY.exec(narrative) : null);
    const direction = quarrel.intensity === 'high' ? 'escalating' : row.direction;
    if (ordained) return { ...row, direction, narrative: `${ordained[1]}; ${ordained[2]} ${ordained[3] === 'tells' ? 'has' : 'have'} long told people that ${ordained[4]} rule is right and ordained, but the two are now at odds over ${issue}.` };
    return { ...row, direction, narrative: `${narrative} Even so, the two are now at odds over ${issue}.` };
  });
  return moved ? { ...powerStructure, factionRelationships } : powerStructure;
}

/**
 * BAR3-POWERS (C27440, the chair's P3, vetoable by the owner): "The merchants have stopped attending the sessions. Both sides are
 * now acting as if the other has already lost." (governanceNarrative.js :: deriveBaselineConflict) beside the seat's relation row
 * with a merchant power that holds the pair settled ("subordinate", "symbiotic" or "dependent", and "stable"): the relation row is
 * the pair's one home, so the boycott takes its twin, the same levy debate with no walk-out. Draw-free; text only.
 * @param {unknown} recentConflict @param {ReadonlyArray<any>} relations @param {unknown} seat @returns {any}
 */
export function boycottReadsRelation(recentConflict, relations, seat, merchants = null) { // `merchants`: the grid's law, their power's own name; it read a tie before, or its own twins of a record that moved
  const [BOYCOTT, ARGUED, SPARED] = LEVY_SENTENCES; const said = typeof recentConflict === 'string' ? [ARGUED, SPARED].reduce((/** @type {string} */ line, twin) => line.replace(twin, BOYCOTT), recentConflict) : '';
  if (typeof recentConflict !== 'string' || !said.includes(BOYCOTT) || !seat) return recentConflict;
  const settled = (Array.isArray(relations) ? relations : []).some((row) => Array.isArray(row?.pair) && row.pair.includes(seat)
    && row.pair.some((name) => name !== seat && (merchants ? name === merchants : /merchant/i.test(String(name))))
    && ['subordinate', 'symbiotic', 'dependent'].includes(row.type) && row.direction === 'stable');
  return said.replace(BOYCOTT, seat === merchants ? SPARED : settled ? ARGUED : BOYCOTT);
}

/**
 * Compute pairwise faction relationships.
 *
 * @param {Array}  factions
 * @param {string} tier
 * @param {Object} instFlags    - from getInstFlags
 * @param {Object} publicLeg   - from computePublicLegitimacy
 * @param {Array}  stressTypes
 * @param {{ hasGarrison?: boolean, hasMercenary?: boolean, hasHospital?: boolean } | null} [defenseFacts]
 *   the place's standing forces (`domain/defense/defenseFacts.js :: defenseFactsOf`); null keeps
 *   the line unconditional for a caller that holds no roster
 * @returns {Array} relationship objects
 */

/**
 * THE MERCHANTS' AND CRAFTSMEN'S VOTE, A DECLARED PAIR (COHERENCE-POWERS-3, F2; the chair's ruling (a)). `against` names
 * the landholding power and NEEDS it on the page; `sibling` names no third power. The relationship is drawn here, at the
 * power step; the density law may trim the landholding power afterwards, and the assembly's settling pass
 * (power/rosterText.js :: settleNarrativesToRoster) then takes the sibling by the refused-winner rule, with no roll.
 */
export const MERCHANT_CRAFT_VOTE = Object.freeze({
  needs: 'the landholding power it names',
  // NAMES-1 (CN1): each power by its article form, the first opening the sentence; the callers hand the roster's labels
  against: (/** @type {string} */ merchants, /** @type {string} */ craft, /** @type {string} */ landholders) => `${powerNameWithArticle(merchants, true)} and ${powerNameWithArticle(craft)} side together against ${powerNameWithArticle(landholders)}, then fight over who keeps the profit.`,
  sibling: (/** @type {string} */ merchants, /** @type {string} */ craft) => `${powerNameWithArticle(merchants, true)} and ${powerNameWithArticle(craft)} side together whenever trade is at stake, then fight over who keeps the profit.`,
  // TAIL-POWERS-B-4 (P31 (3)): the twin where the conflicts hold the pair at HIGH (withConflictRelations)
  atOdds: (/** @type {string} */ merchants, /** @type {string} */ craft, /** @type {string} */ issue) => `${powerNameWithArticle(merchants, true)} and ${powerNameWithArticle(craft)} fight over who keeps the profit of the trade, and they are at odds over ${issue}.`,
});

/** A stored line of the merchants and the craftsmen in today's words: they sit in no council to vote in, and a settlement saved before says that they vote. @param {unknown} narrative @returns {string} */
export const sidesTogether = (narrative) => String(narrative || '').replace(/ vote together (against |whenever trade is at stake)/, ' side together $1');

/** The seat-and-faith row's dependent line (computeFactionRelationships), in either of its seat forms: its parts, for the
 * HIGH twin (withConflictRelations). */
const ORDAINED_SEAT = /^(.+ holds the seat(?: and collects the taxes)?); (.+) (tells|tell) people that (.+) rule is right and ordained\. Each props up the other\.$/;

import { SEAT_HOLDER_LINES, standingSaysSeated } from '../data/seatHolderLines.js'; // SEAT-10 U6 (CS12): the holder's lines, the chair's wordings; these imports sit here, below the lines the holder census cites by number (tests/lint/proseWiringCensus.walker.test.js)
import { fillAgreement } from '../data/people/powerSentenceName.js';
import { pickVariantMixed } from '../kernel/proseHash.js';
import { getActiveRng } from '../kernel/rngContext.js';
import { ruledByTheGrid, seatsByHolder } from '../domain/seat/seatLaw.js';
import { holderOf } from '../domain/seat/holderOfSeat.js';
import { isVeiledRow, pairLicense } from '../domain/seat/seatTable.js';
import { isSeatVacant } from '../domain/people/seatKeeper.js'; // VACANT (CLOSE-3 unit (1)): the one reader of the empty seat

/**
 * THE HOLDER APART (SEAT-10 U6, CS12; the chair's rulings of 2026-11-22): the power that holds the seat, read off the
 * roster as the seat law reads it (`holderOf`, the owner's audience), where the world was born under the seat law
 * (`seatsByHolder`, off the born config), that power stands APART from the form (the governing row), and it is not
 * veiled (`isVeiledRow`). Else null, and every line stays as it is: a hidden or criminal holder exposes nothing, and
 * under law 1 this answers null before it reads anything else. `vacant` (VACANT, CLOSE-3 unit (1), the chair's E131): the
 * seat stands empty, read by its one reader (`domain/people/seatKeeper.js :: isSeatVacant`) off the record handed, else the
 * roster, so the holder's lines say that it held the seat (`seatHolderLineOf`).
 * @param {ReadonlyArray<Record<string, any>>} factions @param {unknown} config the born config
 * @param {unknown} [record] the final record (the final-record pass, `power/factionStanding.js :: settleSeatHolderToRecord`), else the roster alone
 * @returns {{ form: Record<string, any>, holder: Record<string, any>, licensed: boolean, vacant: boolean } | null}
 */
export function seatHolderApartOf(factions, config, record = null) {
  if (!seatsByHolder(config) || ruledByTheGrid(config) || !Array.isArray(factions)) return null; // the grid's law: the holder IS the marked row
  const form = factions.find((f) => f?.isGoverning) || null;
  if (!form) return null;
  // the power step reads the roster alone (no one is cast yet); the final-record pass hands the record, so R2 (the person's first power) reads too
  const held = holderOf(/** @type {any} */ (record || { powerStructure: { factions }, config }), { audience: 'owner' });
  const holder = /** @type {Record<string, any> | null} */ (held.holder);
  if (!holder || holder === form || holder.faction === form.faction || isVeiledRow(holder)) return null;
  return { form, holder, licensed: pairLicense(String(held.kind || ''), form.faction).pair === 'licensed', vacant: isSeatVacant(record || { powerStructure: { factions } }) };
}

/** The vacant twin each drawn pool takes where the seat stands empty (`data/seatHolderLines.js`, W1v and W3v). */
const VACANT_TWIN = Object.freeze({ relation: 'relationVacant', standing: 'standingVacant' });

/**
 * One of the holder's lines (`data/seatHolderLines.js`), drawn through the kernel's mixed key from what every read
 * serves (the record's seed and the two names), its slots filled: the form after its article, the holder with its
 * article, the verb in the holder's number. A sentence that opens on the holder opens "The" (`opening`). Where the seat
 * stands empty (`apart.vacant`) the pool's vacant twin is drawn in its place (`VACANT_TWIN`) through the SAME key, which
 * names the base pool: only the pool handed to the pick differs.
 * @param {'relation' | 'standing'} pool @param {{ form: Record<string, any>, holder: Record<string, any>, vacant?: boolean }} apart
 * @param {unknown} [seed] the record's seed: the birth's stream seed at the power step, the record's `_seed` on the final record
 * @param {{ seated?: boolean }} [options] `seated: false` where none of the holder's members sits on the form's roster (FAITH-CURE AR-13b)
 * @returns {string}
 */
export function seatHolderLineOf(pool, apart, seed = getActiveRng()?.seed, { seated = true } = {}) {
  const key = seed ? `${seed}::seatHolder:${pool}:${apart.form.faction}:${apart.holder.faction}` : null;
  const lines = SEAT_HOLDER_LINES[apart.vacant ? VACANT_TWIN[pool] : pool];
  const drawn = String(pickVariantMixed(lines, key) ?? lines[0]);
  // FAITH-CURE AR-13b: a held standing that says the holder SITS in the form, where none of its members sits on the form's
  // roster (`seated: false`, read by the final-record pass), resolves through the SAME key to a line that claims no
  // sitting; a pick that claims none is kept as drawn, so no other town moves (`seatHolderLines.js :: standingSaysSeated`)
  if (seated || pool !== 'standing' || apart.vacant || !standingSaysSeated(drawn)) return seatHolderFill(drawn, apart);
  const unseated = lines.filter((l) => !standingSaysSeated(l));
  return seatHolderFill(String(pickVariantMixed(unseated, key) ?? unseated[0]), apart);
}

/**
 * Every line of a pool, filled for this pair (no draw): what the final-record pass finds already written. The pool is any
 * drawn pool BY NAME, a base pool or its vacant twin (`relationVacant`, `standingVacant`), so a caller lists both by naming both.
 * @param {'relation' | 'standing' | 'relationVacant' | 'standingVacant'} pool @param {{ form: Record<string, any>, holder: Record<string, any> }} apart @returns {string[]}
 */
export function seatHolderLinesOf(pool, apart) {
  return SEAT_HOLDER_LINES[pool].map((line) => seatHolderFill(line, apart));
}

/** @param {string} line @param {{ form: Record<string, any>, holder: Record<string, any> }} apart @returns {string} */
function seatHolderFill(line, apart) {
  const form = powerNameAfterArticle(apart.form.faction);
  return opening(fillAgreement(line, { holder: say(apart.holder) })
    .replace(/\{form's\}/g, powerPossessive(form))
    .replace(/\{form\}/g, form)
    .replace(/\{holder\}/g, say(apart.holder)));
}

/** W1, and W2 after it on a licensed pair: the form<->holder row's line. @param {{ form: Record<string, any>, holder: Record<string, any>, licensed: boolean }} apart @param {unknown} [seed] @returns {string} */
export function seatHolderRelationLineOf(apart, seed = getActiveRng()?.seed) {
  return `${seatHolderLineOf('relation', apart, seed)}${apart.licensed ? ` ${SEAT_HOLDER_LINES.licensed[0]}` : ''}`;
}

export function computeFactionRelationships(factions, tier, instFlags, publicLeg, stressTypes = [], defenseFacts = null, courtSits = null, seatConfig = null) { // FAULTS-WATCH FR25 (c): `courtSits`, the roster's court (`defence.js :: courtHoldersOf`, `court sits` at the draw); false strikes "courts" from the standing's rights; null keeps the line; SEAT-10 U6: `seatConfig`, the born config (the seat law's), absent the old law
  const rels = [];
  // SEAT-10 U6 (CS12, W1 and W2): the form<->holder row says the holder holds the office, never that it works under it
  const apart = seatHolderApartOf(factions, seatConfig);
  const stressed = t => stressTypes.includes(t);

  // Helper: find faction by category or name keywords (EXCLUDING the governing faction
  // when looking for secondary factions, to prevent self-relationships)
  const find = (...keys) => factions.find(f => {
    const n = governmentMatchName(bornNameOf(f.faction || '')).toLowerCase();
    const c = (f.category || '').toLowerCase();
    return keys.some(k => n.includes(k) || c.includes(k));
  });
  // Find a faction that is NOT the governing authority
  const findNonGov = (...keys) => factions.find(f => {
    if (f.isGoverning) return false;
    const n = governmentMatchName(bornNameOf(f.faction || '')).toLowerCase();
    const c = (f.category || '').toLowerCase();
    return keys.some(k => n.includes(k) || c.includes(k));
  });
  // Guard: skip if pair would be self-referential
  const addRel = (obj) => {
    if (obj.pair?.[0] === obj.pair?.[1]) return; // skip self-relationships
    const held = apart && obj.pair?.includes(apart.form.faction) && obj.pair?.includes(apart.holder.faction);
    const narrative = held ? seatHolderRelationLineOf(apart) : obj.narrative;
    rels.push({ ...obj, narrative: opening(narrative) }); // NAMES-1 (CN1): a sentence that opens on a power opens "The …"
  };

  const gov  = factions.find(f => f.isGoverning);
  const mil  = (gov?.faction === 'The Occupiers' ? findNonGov : find)('military', 'guard');
  const merc = findNonGov('merchant guild', 'merchant guilds', 'merchant oligarchy', 'grand guild', 'guild council');
  const craft= find('craft guild', 'artisan');
  const rel  = find('religious', 'church', 'clergy');
  const crim = findNonGov(...CRIME_WORDS);
  const noble= find('noble', 'landed gentry', 'manor');
  const _arcane=find('arcane', 'wizard', 'mage');

  const safetyRatio  = instFlags?.safetyRatio || 1.0;
  const crimCapture  = computeCriminalCaptureState(factions, safetyRatio, instFlags);

  // ── Governing ↔ Military ────────────────────────────────────────────────────
  if (gov && mil) {
    const ratio = mil.power / Math.max(1, gov.power);
    let type, direction, narrative;

    // R3-CODE-C (ROUND-3-CUT #1074, HIGH: "Merchant Guild Council gives the orders and Occupation Authority carries
    // them out" beside the crisis's "its own officials take their orders"): a power an occupation sends in (the
    // table's appointed row, data/stressPowerFaces.js) is filed under the military category, so `mil` can be the
    // occupier. Its row says what the crisis is at every band: the hall carries out what the occupier decides (the
    // subordinate frame, its parties the other way round). Its kind never says the hall commands (subordinate) or
    // that each needs the other (symbiotic); the bands above those (tense, competitive) stand.
    const occupier = STRESS_POWER_FACES.some((row) => row.appointed && row.power === mil.faction && stressed(row.stress));

    if (ratio <= 0.5) {
      type = 'subordinate';
      // R6 (soak 1000 rung 1, kind 4): the soldiers sentence needs soldiers on the record, a
      // garrison or a hired company (the defence-words check's own reading of the word).
      const soldiersStand = !defenseFacts || defenseFacts.hasGarrison || defenseFacts.hasMercenary;
      narrative = `${say(mil)} carries out what ${say(gov)} ${verb(gov, 'decides', 'decide')}.${soldiersStand ? ' The soldiers enforce the law and have no part in making it.' : ''}`;
    } else if (ratio <= 0.85) {
      type = 'symbiotic';
      narrative = `${say(gov)} ${verb(gov, 'gives', 'give')} the orders and ${say(mil)} carries them out, and both are stronger for it.`;
    } else if (ratio <= 1.2) {
      type = 'tense';
      narrative = `${say(mil)} is now about as strong as ${say(gov)}. The hall asks for ${sayOf(mil)} agreement instead of giving orders, and less and less is decided without it.`;
    } else {
      type = 'competitive';
      // R3-CODE-C-2 (ROUND-3-CUT-INCREMENT #pf-591): "makes the decisions that matter" only where the force is the
      // strongest power; beside a stronger one (Religious Authorities 47 to the Guard's 19) the first sentence stands alone.
      const strongest = factions.every((f) => f === mil || (f.power || 0) <= (mil.power || 0));
      narrative = `${say(mil)} no longer takes orders from ${say(gov)}.${strongest ? ` ${say(gov)} ${verb(gov, 'keeps', 'keep')} the title, but ${say(mil)} decides.` : ''}`;
    }
    // The occupier's row (#1074): its kind from the same bands, never subordinate or symbiotic; its words the crisis's.
    if (occupier) {
      type = type === 'competitive' ? 'competitive' : 'tense';
      narrative = `${say(gov)} ${verb(gov, 'carries', 'carry')} out what ${say(mil)} decides.`;
    }
    if (isRebels(mil)) { type = type === 'competitive' ? 'competitive' : 'tense'; narrative = `${say(mil)} takes no orders from ${say(gov)}. It works in secret against the occupation.`; }
    direction = stressed('under_siege') ? 'escalating'  // military power rising in crisis
              : stressed('indebted')    ? 'declining'    // underfunded military weakening
              : ratio > 1.0             ? 'escalating'   // military gaining on governance
              : 'stable';

    addRel({ pair: [gov.faction, mil.faction], type, direction, ratio: Math.round(ratio*100)/100, narrative,
      dmNote: type === 'competitive' && !isRebels(mil) ? 'The military commander is a political actor. Their cooperation must be maintained, purchased, or circumvented.' : null });
  }

  // ── Governing ↔ Merchant ────────────────────────────────────────────────────
  if (gov && merc) {
    const ratio = merc.power / Math.max(1, gov.power);
    let type, direction, narrative;

    if (ratio >= 1.2) {
      type = 'competitive';
      // TAIL-POWERS-B: under an occupation the occupier orders the levy, so no bargained taxes are said
      narrative = `Day-to-day trade here is run by ${say(merc)} more than by ${say(gov)}, and taxes are bargained over.`;
      if (stressed('occupied')) narrative = `Day-to-day trade here is run by ${say(merc)} more than by ${say(gov)}.`;
    } else if (ratio >= 0.6) {
      type = 'dependent';
      narrative = `${say(gov)} ${verb(gov, 'needs', 'need')} the taxes and loans of ${say(merc)}, and ${say(merc)} ${verb(merc, 'needs', 'need')} ${say(gov)} to enforce ${verb(merc, 'its', 'their')} contracts and uphold the law.`;
    } else {
      type = 'subordinate';
      narrative = `${say(merc)} ${verb(merc, 'works', 'work')} under the rules ${say(gov)} ${verb(gov, 'sets', 'set')}, and ${verb(merc, 'pays', 'pay')} for a hearing in the hall when ${verb(merc, 'it wants', 'they want')} something.`;
    }

    direction = (instFlags?.economyOutput > 65) ? 'escalating'    // merchant wealth growing
              : stressed('plague_onset') || stressed('indebted') ? 'declining'
              : 'stable';

    addRel({ pair: [gov.faction, merc.faction], type, direction, ratio: Math.round(ratio*100)/100, narrative });
  }

  // ── Governing ↔ Religious ───────────────────────────────────────────────────
  if (gov && rel) {
    const ratio = rel.power / Math.max(1, gov.power);
    let type, direction, narrative;

    // If governing authority IS theocratic — special case
    const govIsTheocratic = governmentMatchName(gov.faction || '').toLowerCase().includes('church') ||
                            (gov.faction || '').toLowerCase().includes('theocrat') ||
                            governmentMatchName(gov.faction || '').toLowerCase().includes('ecclesiast');

    // R3-CODE-C-2 (#pf-590): a religious power that is not the governing one is another body; "the same people in
    // practice" is said of none (their members are not shared), so a church government reads the same bands.
    if (govIsTheocratic && rel === gov) {
      type = 'symbiotic';
      narrative = `${say(rel)} and ${say(gov)} are the same people in practice; the hall rules because the faith says it may.`;
    } else if (ratio >= 1.1) {
      type = 'tense';
      // TAIL-POWERS-B: the standing, not a quarrel the record may not hold (were "and the two keep quarrelling over who decides what")
      narrative = `People take their marriages, inheritances and hard times to ${say(rel)}, not to ${say(gov)}, and the two do not agree on who decides what.`;
    } else if (ratio >= 0.5) {
      type = 'dependent';
      // TAIL-POWERS-B: the seat, not an order a siege, a famine, an insurgency or an occupation denies (was "keeps order")
      // TAIL-POWERS-B-4 (P31 (5)): under an occupation the occupier takes the levy; the seat is said held, and no taxes are said
      narrative = `${say(gov)} ${verb(gov, 'holds', 'hold')} the seat${stressed('occupied') ? '' : ` and ${verb(gov, 'collects', 'collect')} the taxes`}; ${say(rel)} ${verb(rel, 'tells', 'tell')} people that ${sayOf(gov)} rule is right and ordained. Each props up the other.`;
    } else {
      type = 'subordinate';
      narrative = `${rel.faction} answers to ${gov.faction}. Its priests look after their flocks and have no say in the hall.`;
    }

    direction = stressed('religious_conversion') ? 'escalating'  // religious tension rising
              : stressed('plague_onset')         ? 'escalating'  // church gains legitimacy in crisis
              : 'stable';

    // R3-CODE-C-9 (the bar's n240; the chair's ruling of 2026-11-14, vetoable by the owner: the line reads the
    // relationship's own standing, the fact the record prints beside it, and is not drawn where the record contradicts
    // it; 77f0e6792's form). The subordinate line says the faith has "no say in the hall"; World/Faith gives the
    // strongest religious power a voice in the town's affairs wherever one stands (dossier/faithReading.js ::
    // factionLine: a small voice below 15, a voice, real weight from 30), and its own card on the Power tab gives it
    // civic reach in every band (rulingStructure.js's religious desc: "limited" at the least). So it is not drawn.
    // Gortfell (bar0-town-calm-rand-1): beside "A voice in the town's affairs belongs to the Religious Authorities."
    // 149 of the reader's 1,722 births.
    if (type !== 'subordinate') addRel({ pair: [gov.faction, rel.faction], type, direction, ratio: Math.round(ratio*100)/100, narrative });
  }

  // ── Governing ↔ Criminal ────────────────────────────────────────────────────
  if (gov && crim) addRel(govCriminalRelation(gov, crim, crimCapture, publicLeg));

  // ── Merchant ↔ Craft ────────────────────────────────────────────────────────
  if (merc && craft) {
    const ratio = merc.power / Math.max(1, craft.power);
    let type, direction, narrative;

    if (ratio >= 1.8) {
      type = 'competitive';
      narrative = `${say(merc)} ${verb(merc, 'buys', 'buy')} the materials, ${verb(merc, 'sets', 'set')} the prices and ${verb(merc, 'sells', 'sell')} the goods; ${say(craft)} only ${verb(craft, 'makes', 'make')} them, and ${verb(craft, 'its', 'their')} masters are becoming hired hands in all but name.`;
    } else if (ratio >= 0.7) {
      type = 'tense';
      // STYLE-2 B7 (SW-7, P9): "the landlords" was a fixed noun the roster did not hold; the line names the
      // landholding power when one stands, and otherwise names none.
      narrative = noble && noble !== merc && noble !== craft
        ? MERCHANT_CRAFT_VOTE.against(merc.faction, craft.faction, noble.faction)
        : MERCHANT_CRAFT_VOTE.sibling(merc.faction, craft.faction);
    } else {
      type = 'tense';
      narrative = `Nobody else here can make what ${say(craft)} ${verb(craft, 'makes', 'make')}, so the merchants pay their price.`;
    }

    direction = (instFlags?.economyOutput > 65) ? 'escalating'  // expanding economy; who captures the surplus?
              : 'stable';

    addRel({ pair: [merc.faction, craft.faction], type, direction, ratio: Math.round(ratio*100)/100, narrative });
  }

  // ── Criminal ↔ Military ─────────────────────────────────────────────────────
  if (crim && mil) addRel(criminalMilitaryRelation(crim, mil, crimCapture, publicLeg));

  // ── Merchant ↔ Religious (at town+ scale) ──────────────────────────────────
  if (merc && rel && ['town','city','metropolis'].includes(tier)) {
    const merP = merc.power, relP = rel.power;
    let type, _direction, narrative;

    if (merP >= 20 && relP >= 15) {
      type = 'tense';
      narrative = `${say(merc)} and ${say(rel)} want the same households' money: tithes on one side, debts and contracts on the other. Church land exemptions and the church's rules on lending are a standing grievance with the merchants.`;
    } else if (merP > relP * 1.5) {
      type = 'competitive';
      narrative = `${say(merc)} now ${verb(merc, 'has', 'have')} more say here than ${say(rel)} ${verb(rel, 'has', 'have')}. Merchants pay for churches, ${!defenseFacts || defenseFacts.hasHospital ? 'hospitals' : 'charities'} and indulgences, and they set the terms.`; // F1: a hospital only where one stands
    } else {
      type = 'dependent';
      narrative = `The money of ${say(merc)} pays for the charity of ${say(rel)}, and the charity helps the poor through a bad week. Neither side likes the arrangement.`;
    }

    addRel({ pair: [merc.faction, rel.faction], type, direction: 'stable', narrative });
  }

  // ── Noble ↔ Governing (feudal dynamics) ────────────────────────────────────
  // R3-CODE-C-8 (the reader's L14; the chair's ruling (c) of 2026-11-14, vetoable by the owner): the subordinate line
  // ("still have their titles, but ... have taken most of their power") is not drawn of the indebted crisis's own
  // creditor power (data/stressPowerFaces.js, the indebted row): beside it the Power tab prints "Strained — the creditors
  // have a say in every decision" (governanceNarrative.js). r2r-metropolis-33, 1 of 128 subordinate lines.
  const nobleIsCreditor = !!noble && stressed('indebted')
    && STRESS_POWER_FACES.some((row) => row.stress === 'indebted' && row.power === noble.faction);
  if (noble && gov && !gov.faction?.toLowerCase().includes('feudal')) {
    const ratio = noble.power / Math.max(1, gov.power);
    let type, narrative; const weak = powerLabelOf(noble.power) === 'Suppressed'; // TAIL-POWERS-B (P1): a Suppressed house neither bargains nor holds a veto

    type = ratio >= 0.9 && !weak ? 'tense'
         : ratio >= 0.5 && !weak ? 'dependent'
         : 'subordinate';

    narrative = type === 'tense'
      ? `${say(noble)} ${verb(noble, 'holds', 'hold')} old rights ${say(gov)} cannot take away; nothing about land, inheritance or levies gets done without ${verb(noble, 'its', 'their')} agreement.`
      : type === 'dependent'
      ? `${say(noble)} ${verb(noble, 'lives', 'live')} under the rule of ${say(gov)} but ${verb(noble, 'keeps', 'keep')} enough rights of ${verb(noble, 'its', 'their')} own (${courtSits === false ? 'land, levies' : 'land, courts, levies'}) to bargain.` // FR25 (c): the twin, "courts" struck, where no court sits
      : `${say(noble)} still ${verb(noble, 'has', 'have')} ${verb(noble, 'its', 'their')} titles, but ${merc && merc !== gov && (merc.power || 0) > (noble.power || 0) ? `merchant money and ${say(gov)} have` : `${say(gov)} ${verb(gov, 'has', 'have')}`} taken most of ${verb(noble, 'its', 'their')} power.`; // R3-CODE-C-2 (#pf-90): merchant money only where a merchant power outranks them

    if (!(type === 'subordinate' && nobleIsCreditor)) addRel({ pair: [noble.faction, gov.faction], type, direction: 'declining', ratio: Math.round(ratio*100)/100, narrative });
  }

  // nobody votes against a power it is bound to (SLIPS POWER): beside such a tie the pair votes together on trade alone
  const vote = rels.find((r) => merc && craft && noble && r.narrative === MERCHANT_CRAFT_VOTE.against(merc.faction, craft.faction, noble.faction));
  if (vote && rels.some((r) => r !== vote && r.pair.includes(noble.faction) && (r.pair.includes(merc.faction) || r.pair.includes(craft.faction)) && ['dependent', 'symbiotic'].includes(r.type))) {
    vote.narrative = MERCHANT_CRAFT_VOTE.sibling(merc.faction, craft.faction);
  }

  // Deduplicate by pair (sorted key) — prevents double-relationships
  const seen = new Set();
  return rels.filter(r => {
    const key = [...(r.pair || [])].sort().join('||');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}


// Largest-remainder renormalisation to integer points summing to exactly 100.
// File-local copy of power/rulingStructure's renormalizeFactionPower:
// factionDynamics must NOT import from the power modules (rulingStructure
// already imports THIS module, so importing back would close an import cycle
// the architecture test bans).
function renormTo100(factions) {
  if (!factions || !factions.length) return;
  const total = factions.reduce((s, f) => s + (f.power || 0), 0);
  if (total <= 0) return;
  const shares = factions.map((f, i) => {
    const exact = ((f.power || 0) / total) * 100;
    const floor = Math.floor(exact);
    return { i, floor, remainder: exact - floor };
  });
  let leftover = 100 - shares.reduce((s, x) => s + x.floor, 0);
  shares.slice().sort((a, b) => b.remainder - a.remainder || a.i - b.i)
    .forEach((s) => { if (leftover > 0) { s.floor += 1; leftover -= 1; } });
  shares.forEach((s) => { factions[s.i].power = s.floor; });
}

/**
 * A POWER'S LABEL FROM ITS FINAL SHARE (TAIL-POWERS batch 2: one home for the ladder the multipliers set, so a sentence
 * that measures a power by its strength (the chair's ruling P1) reads the same bands the card prints).
 * @param {number} power the renormalised share @returns {'Dominant' | 'Strong' | 'Significant' | 'Minor' | 'Suppressed'}
 */
export { powerLabelOf } from '../domain/factions/powerBands.js'; // FIGURES: the band ladder's one home, which the players' page reads too
// (moved verbatim; the lines below keep this file's cited line numbers)
//
//

/**
 * Apply performance legitimacy multipliers to faction powers in place.
 * Governing faction gets govMultiplier. Criminal faction gets crimMultiplier.
 * All other factions get minor friction adjustments.
 * Applies a power floor of 5 to existing factions.
 *
 * @param {Array}  factions
 * @param {Object} publicLeg   - from computePublicLegitimacy
 * @param {string} _tier
 * @param {{ seatWeighed?: boolean }} [law] seatWeighed: the grid's law weighed the seat by legitimacy in its contest, so the
 *   seat's own row is not multiplied a second time (the others' small shifts stay)
 */
export function applyLegitimacyMultipliers(factions, publicLeg, _tier, { seatWeighed = false } = {}) {
  const POWER_FLOOR = 5;

  factions.forEach(f => {
    const n = governmentMatchName(bornNameOf(f.faction || '')).toLowerCase();
    const isGov   = f.isGoverning;
    const isCrim  = n.includes('thiev') || n.includes('criminal') || n.includes('underworld') || f.category === 'criminal';
    const isMil   = n.includes('military') || n.includes('guard');
    const isMerc  = n.includes('merchant') || n.includes('guild consortium');
    const isRel   = n.includes('religious') || n.includes('church') || n.includes('clergy');

    let mult = 1.0;

    if (isGov) {
      mult = seatWeighed ? 1 : publicLeg.govMultiplier;
      // Tag legitimacy crisis on governing faction
      if (publicLeg.governanceFractured) {
        f.legitimacyCrisis = true;
        // The owner's style law of 2026-11-07 (W3 POW #189): the note no longer repeats the Power tab's fracture banner and
        // DS-POW-1's fractured line; it says the one thing they do not, which powerStrata.crisisNoteFor names or drops.
        if (!seatWeighed) f.crisisNote = 'Holds the title, but the decisions that matter are made elsewhere.';
      }
    } else if (isCrim) {
      mult = publicLeg.crimMultiplier;
    } else if (isMil && publicLeg.isLegitimacyCrisis) {
      mult = 1.10; // Military gains in governance vacuum
    } else if (isRel && (publicLeg.isContested || publicLeg.isLegitimacyCrisis)) {
      mult = 1.08; // Church gains legitimacy relative to struggling governance
    } else if (isMerc && publicLeg.isEndorsed) {
      mult = 1.05; // Prosperous conditions benefit merchants
    }

    f.rawPower = f.power; // preserve original for display
    f.power    = Math.max(POWER_FLOOR, Math.round(f.power * mult));
  });

  // Restore the share invariant. The multipliers above change each faction's
  // RELATIVE power but leak the roster total off 100 — worst on small rosters
  // where a penalised governing faction is a large share (a thorp council could
  // sum to ~85%). Renormalise to integer points summing to exactly 100,
  // preserving the relative shifts; rawPower keeps the pre-dynamics value for the
  // raw→effective display. (Audit finding: faction-power leak.)
  renormTo100(factions);

  // Labels read the FINAL renormalised share so a faction's band matches its
  // displayed percentage.
  factions.forEach(f => { f.powerLabel = powerLabelOf(f.power); });

  // Sort by effective power descending
  factions.sort((a, b) => (b.power || 0) - (a.power || 0));
}

/**
 * RECORD-MEASURE-2 G1 (candidate): ONE DOMINANT POWER. "Dominant" is the strongest power's word alone: a second power at
 * the Dominant share reads "Strong", and where the two strongest hold the same share neither dominates (both "Strong").
 * Labels only; no share moves. @param {Array<{ power?: number, powerLabel?: string }>} factions
 */
export { keepOneDominant } from '../domain/factions/powerBands.js'; // FIGURES: the one-Dominant pass's one home
//
//
//
//
//

/**
 * THE TIE READS BOUGHT (13G, the ninth chair's N97, 2026-11-23): the relation rows say the guild has bought the hall or the
 * force, as the page prints them: a capture row (one that carries a `captureState`; the coherence seam rebuilds these rows
 * for the derived hall-capture state, `withCaptureRelations` above, by `govCriminalRelation` / `criminalMilitaryRelation`)
 * whose type is `corrupted`. Its ONE definition, beside the rows' builders: the standing settles after the seam
 * (`power/rosterText.js :: settleStandingToRoster`, `settleStandingToLegitimacy`) hand the rows to the standing writer
 * (`power/factionStanding.js :: annotateFactionStanding`), whose war-of-arrests notes read it. Pure; reads nothing else.
 * @param {unknown} rows a power structure's `factionRelationships` @returns {boolean}
 */
export function tieReadsBought(rows) {
  return Array.isArray(rows) && rows.some((/** @type {any} */ r) => r?.captureState !== undefined && r?.type === 'corrupted');
}

import { governmentMatchName } from '../data/governmentNameAliases.js'; // CULTURE-TRUE 127 (U6b, 127-11 (4)): a renamed government matches as its old name
import { keepOneDominant, powerLabelOf } from '../domain/factions/powerBands.js'; // FIGURES: at the end, so no cited line moves

/**
 * REMOVING 1, (q): THE NOTE BETWEEN TWO POWERS AS IT STOOD WITHOUT A QUARREL THE MAKER DELETED: `withConflictRelations` taken back for that
 * pair, then laid again for that pair's quarrels that stand. Each form it writes goes back to the form it read; the vote of the merchants and the
 * craftsmen to the one that names no other power. A HIGH quarrel had turned the row's direction: it goes back to the direction its writer
 * gives such a row in a quiet year (a landholding power's "declining", else "stable"). Draw-free; the same object where no note names it.
 * @param {any} powerStructure @param {{ parties?: string[], intensity?: string, issue?: string }} quarrel
 * @param {Array<{ parties?: string[], intensity?: string, issue?: string }>} standing the quarrels that stand after it @returns {any}
 */
export function withoutQuarrel(powerStructure, quarrel, standing) {
  const rows = Array.isArray(powerStructure?.factionRelationships) ? powerStructure.factionRelationships : null;
  const [a, b] = quarrel?.parties ?? [];
  const issue = String(quarrel?.issue ?? '').toLowerCase();
  if (!rows || !a || !b || !issue) return powerStructure;
  const odds = `the two are now at odds over ${issue}.`;
  let moved = false;
  const factionRelationships = rows.map((row) => {
    if (!row || !Array.isArray(row.pair) || !row.pair.includes(a) || !row.pair.includes(b)) return row;
    const said = String(row.narrative || '');
    /** @type {string | null} */ let narrative = null;
    if (said === MERCHANT_CRAFT_VOTE.atOdds(row.pair[0], row.pair[1], issue)) narrative = MERCHANT_CRAFT_VOTE.sibling(row.pair[0], row.pair[1]);
    else if (said.endsWith(` Even so, ${odds}`)) narrative = said.slice(0, -` Even so, ${odds}`.length);
    else if (said.endsWith(`, but ${odds}`)) {
      const faith = /^(.+); (.+) (has|have) long told people that (.+)$/.exec(said.slice(0, -`, but ${odds}`.length));
      if (faith) narrative = `${faith[1]}; ${faith[2]} ${faith[3] === 'has' ? 'tells' : 'tell'} people that ${faith[4]}. Each props up the other.`;
    }
    if (narrative === null) return row;
    moved = true;
    const landed = /noble|gentry|manor/i.test(`${row.pair[0]} ${(powerStructure.factions || []).find((/** @type {any} */ f) => f?.faction === row.pair[0])?.category ?? ''}`);
    // this pair's note alone is laid again: another pair's names its own quarrel already
    const quiet = { ...row, direction: quarrel.intensity !== 'high' ? row.direction : landed ? 'declining' : 'stable', narrative };
    return withConflictRelations({ seat: powerStructure.seat, factionRelationships: [quiet] }, standing).factionRelationships[0];
  });
  return moved ? { ...powerStructure, factionRelationships } : powerStructure;
}

/**
 * R121: THE NOTE BETWEEN TWO POWERS ONCE A MAKER HAS PUT A QUARREL BETWEEN THEM, or given theirs another cause: that pair's note is laid as
 * `withConflictRelations` lays it on the final record, for the gravest of the pair's quarrels that stand. A note names one quarrel, so what
 * it says of another of the pair's is taken back first. Every other pair's note is kept as it is. Draw-free; the same object where no note
 * of theirs names a quarrel.
 * @param {any} powerStructure @param {{ parties?: string[] }} quarrel the one laid, among `standing`
 * @param {Array<{ parties?: string[], intensity?: string, issue?: string }>} standing the quarrels that stand @returns {any}
 */
export function withQuarrel(powerStructure, quarrel, standing) {
  const [a, b] = quarrel?.parties ?? [];
  const theirs = (/** @type {{ parties?: string[], pair?: string[] }} */ row) => [row?.parties, row?.pair].some((two) => Array.isArray(two) && two.includes(a) && two.includes(b));
  const others = standing.filter(theirs);
  const bare = others.reduce((ps, one) => withoutQuarrel(ps, one, []), powerStructure);
  const rows = Array.isArray(bare?.factionRelationships) ? bare.factionRelationships : null;
  if (!rows || !a || !b || a === b) return powerStructure;
  const factionRelationships = rows.map((/** @type {any} */ row) => (theirs(row) ? withConflictRelations({ seat: bare.seat, factionRelationships: [row] }, others).factionRelationships[0] : row));
  return factionRelationships.every((/** @type {any} */ row, /** @type {number} */ i) => row === rows[i]) ? bare : { ...bare, factionRelationships };
}

/** The same line of a seat whose power is many ("The Officials hold the seat and collect the taxes"), where the ranking decided the seat: an older town's words stand as they were written. */
const ORDAINED_BY_MANY = /^(.+ hold the seat(?: and collect the taxes)?); (.+) (tells|tell) people that (.+) rule is right and ordained\. Each props up the other\.$/;

/**
 * WHAT THE CONTEST FOR THE SEAT READS OF A RULER'S STANDING IN A CRISIS (R131; the owner, 2026-12-23: "not necessarily that they take the seat?
 * Though they could"). Where the crisis is not the ruler's doing the contest asks how far they were trusted before it came: the standing the
 * place's prosperity without the crisis gives them, never less than today's. The legitimacy the page prints falls all the same.
 * @param {{ govMultiplier: number }} publicLegitimacy @param {ReadonlyArray<string>} crises the types that stand
 * @param {{ prosperityStanding?: unknown, prosperity?: unknown } | null | undefined} economicState @param {string} defenseLabel @param {string} tier
 * @param {typeof DEFAULT_FORTUNE_LAW_VERSION} fortuneLaw
 * @returns {number} the factor of the band
 */
export function trustInTheContest(publicLegitimacy, crises, economicState, defenseLabel, tier, fortuneLaw) {
  if (!crises.length || !crises.every((type) => NOT_THE_RULERS_DOING.includes(type))) return publicLegitimacy.govMultiplier;
  const before = computePublicLegitimacy({ prosperity: economicState?.prosperityStanding ?? economicState?.prosperity }, defenseLabel, tier, fortuneLaw);
  return Math.max(publicLegitimacy.govMultiplier, before.govMultiplier);
}

/** The levy's quarrel with the merchants, who stay away; the same where their tie with the ruler is settled; and where they rule themselves (2026-12-24: nobody stays away from their own sessions). */
const LEVY_SENTENCES = Object.freeze(/** @type {const} */ ([
  'The merchants have stopped attending the sessions. Each side behaves as if it had already won.',
  'The merchants have argued against every one of them, and nothing has been settled yet.',
  'The smaller traders say the rich ones mean to pay the least, so there is no agreement yet.',
]));

/** The words the criminals' own power is found by, in the rows' writer and in its reader below alike. */
const CRIME_WORDS = Object.freeze(['thiev', 'criminal', 'underworld', 'shadow']);
/**
 * Are these the criminals, by the words the writer of the rows finds them by? Their place in a pair says what the row is: second beside the hall,
 * first beside the soldiers. (By the seat, a hall whose ruler had changed since stood in the criminals' place, and they hunted it.)
 * @param {{ faction?: unknown, category?: unknown }} row @returns {boolean}
 */
function isCrime(row) {
  const said = [governmentMatchName(bornNameOf(String(row.faction || ''))), String(row.category || '')].map((words) => words.toLowerCase());
  return CRIME_WORDS.some((word) => said.some((words) => words.includes(word)));
}
