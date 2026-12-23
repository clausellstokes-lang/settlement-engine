/**
 * priorityHelpers.js
 * Settlement priority scoring: getPriorities, getInstFlags, getStressFlags.
 * Extracted from helpers.js to keep it focused.
 */

import {clamp} from './helpers.js'; import { gangHousesOf } from '../domain/crimeSignal.js'; import { DEFENCE_TUNING } from '../data/defenceWeights.js'; import { defenseFactsOf } from '../domain/defense/defenseFacts.js'; import { hasMarketInstitution } from '../domain/facts/market.js';
import {
  isMaterializedCustomContent,
  nativeSemanticNames,
  nativeSemanticResourceKeys,
} from '../domain/content/customContentSemanticAuthority.js';
// Shared phrases hoisted once (train EM-T16's worker buy-back, judgment 214c): each is spelled here and referenced below; every emitted value is byte-identical.
const PROFESSIONAL_CITY_WATCH = 'professional city watch';
const RELIGIOUS_CONVERSION = 'religious_conversion';


export const getPriorities = (config = {}) => ({
  economy:  config.priorityEconomy  ?? 50,
  military: config.priorityMilitary ?? 50,
  religion: config.priorityReligion ?? 50,
  magic:    config.priorityMagic    ?? 50,
  criminal: config.priorityCriminal ?? 50,
});

/**
 * THE NEIGHBOUR FACTOR on a town's will to arms (COHERENCE-UPKEEP-5, the chair's R14): the
 * neighbour relationship's type, read by name, against the weight table's row
 * (`DEFENCE_TUNING.neighbour`, checked in its order: hostile or rival, cold war, tense, allied,
 * trade partner). 1 with no neighbour. One home: `militaryEffective` below and the defence
 * profile's martial will both read it here.
 * @param {any} [config] @returns {number}
 */
export const neighbourMilitaryFactorOf = (config = {}) => {
  const { neighborRelationship } = config ?? {}, neighborType = (neighborRelationship?.relationshipType || '').toLowerCase(); // written by steps/resolveNeighbour.js where a neighbour is bound
  for (const [kind, factor] of Object.entries(DEFENCE_TUNING.neighbour)) if (neighborType.includes(kind)) return factor;
  return 1;
};

// ─── Institution classification ──────────────────────────────────────────────

/** True if any name contains any of the keywords. `names`: the lower-cased names, one to a line (no keyword holds a line
 *  break, so a match lies inside one name). @param {string} names @param {ReadonlyArray<string>} keywords */
const hasAny = (names, keywords) => keywords.some(k => names.includes(k));

// Real port infrastructure only — word-bounded so 'Barge and river transport
// company' and 'Teleportation circle' never read as harbours, and 'Airship
// docking' never reads as docks. Matches 'Docks/port facilities',
// "Harbour master's office", 'Shipyard' (and Major port/Navy if ever cataloged).
const PORT_INFRA_RE = /\b(?:port|docks?|harbou?r|shipyard|navy)\b/;

/**
 * Classify a settlement's institution list into boolean presence flags.
 * All comparisons are lowercase; call this once and pass the result around.
 *
 * @param {Array<{name:string}>} institutions
 * @returns {Object} Boolean presence flags
 */
export const getInstitutionNames = (institutions = []) => {
  const nameList = nativeSemanticNames(institutions).map(name => name.toLowerCase());
  const names = nameList.join('\n'); // one name to a line, for `hasAny`
  const home = defenseFactsOf({ institutions });
  return {
    hasMilitaryInst:  hasAny(names, ['garrison','barracks','guard','watch','citadel','walls','militia','mercenary','navy','charter hall']),
    // UPKEEP-CAPACITY C2 (the chair's G1): the professional city watch is the watch, the top of the watch's ladder,
    // and not a garrison: it opens the watch alone (`hasWatch`), on every home (the defence buckets read the same).
    hasGarrison:      hasAny(names, ['garrison','barracks','professional guard','multiple garrison']),
    // UPKEEP-CAPACITY C3 (the chair's G2): the thorp's Household levy is its militia (the catalogue's militia family
    // row at the thorp), as the defence bucket and the facts home already read it: the rating counts the force the page shows.
    hasMilitia:       hasAny(names, ['citizen militia','militia','household levy']),
    hasWatch:         hasAny(names, ['town watch','city watch',PROFESSIONAL_CITY_WATCH,'village watch']), // F1: the village rung
    // COHERENCE-AGREE: a hired company and a gate are the defence home's answers (defenseFactsOf):
    // this list counted a hireling hall and a veteran's lodge as a company, and a palisade as gates.
    hasMercenary:     home.hasMercenary,
    hasFreeCompany:   hasAny(names, ['free company hall']),
    hasCharterHall:   hasAny(names, ["adventurers' charter hall","adventurers' guild hall","multiple adventurers'","adventurers' guild","hireling hall"]),
    hasWalls:         hasAny(names, ['walls','citadel','gates (if walled)','inner citadel','massive walls','palisade','earthwork']),
    hasGates:         home.hasGate,
    hasPrison:        home.hasPrison, // COHERENCE-AGREE-6 (F8 (ii)): the prison is the defence home's atom (defenseFactsOf.hasPrison)
    // COHERENCE-AGREE: the court is the defence home's answer (defenseFactsOf.hasCourt), the same names
    // off the live roster — a ruined courthouse tries no case.
    hasCourtSystem:   home.hasCourt,
    hasMarket:        hasMarketInstitution(institutions), // CENSUS-1 fact 5: the market home ('black market' and 'stock exchange' are not markets)
    hasGuild:         hasAny(names, ['guild','guild consortium','guild governance']),
    hasMerchantGuild: hasAny(names, ['merchant guild','merchant oligarchy']),
    hasBank:          hasAny(names, ['bank','money changer','counting','stock exchange']),
    hasWarehouse:     hasAny(names, ['warehouse']),
    hasPort:          nameList.some(n => PORT_INFRA_RE.test(n)),
    hasNavy:          hasAny(names, ['navy','major port']),
    hasGranary:       hasAny(names, ['granar']),
    hasHospital:      home.hasHospital || home.hasHealer, // COHERENCE-AGREE-7 (P1): the defence home's hospital or healer (the plural monasteries tend the sick; a ruined hospital does not)
    hasChurch:        hasAny(names, ['church','cathedral','temple','monastery','friary','shrine','priest','abbey']),
    hasCathedral:     hasAny(names, ['cathedral','great cathedral']),
    hasMonastery:     hasAny(names, ['monastery','friary','major monasteries']),
    hasMagicInst:     hasAny(names, ['wizard','mage','alchemist','enchant','arcane','academy of magic','scroll scribe','spellcasting','hedge wizard']),
    hasMagesGuild:    hasAny(names, ["mages' guild",'mages district','enchanting quarter']),
    hasWizardTower:   hasAny(names, ["wizard's tower",'multiple wizard towers']),
    hasAlchemist:     hasAny(names, ['alchemist shop','alchemist quarter']),
    hasCriminalInst:  hasAny(names, ["thieves' guild",'black market','smuggling','assassins','street gang','front business','gambling den','underground city','multiple criminal']),
    hasThievesGuild:  hasAny(names, ["thieves' guild chapter","thieves' guild (powerful)"]),
    hasBlackMarket:   hasAny(names, ['black market','black market bazaar']),
    hasSmuggling:     hasAny(names, ['smuggling network','smuggling operation']),
    // UPKEEP-9 (#1082): a gang is a gang house (the two GANG_HOUSES_OF counts); a criminal front is not a gang.
    hasGangInfra:     gangHousesOf(nameList) > 0, // TAIL-CLOSE-SRC-3: the crime home's gang houses (`crimeSignal.js :: gangHousesOf`)
    names: nameList,
  };
};

// ─── Teleportation infrastructure ───────────────────────────────────────────

/**
 * True if the settlement has a teleportation/planar institution AND magic
 * functions in the world (config.magicExists !== false). See
 * hasTeleportationInfra below.
 *
 * @param {Array<{name:string}>} institutions
 * @param {Object} config
 */

// ─── Effective magic presence ────────────────────────────────────────────────

/**
 * computeEffectiveMagicPresence
 *
 * Single source of truth for magic level across Daily Life, Defense, and Power.
 * Three inputs interact:
 *   1. World slider (priorityMagic) — ambient baseline + ceiling
 *   2. Institution presence — weighted by sophistication tier
 *   3. Nearby magical resources — land-level amplifier
 *
 * Returns { score (0–100), band ('none'|'low'|'moderate'|'high'), label, primarySources }
 */
export const computeEffectiveMagicPresence = (institutions = [], config = {}) => {
  if (config.magicExists === false || (config.priorityMagic ?? 50) === 0) {
    return { score: 0, band: 'none', label: 'No Magic', primarySources: [] };
  }

  const slider = config.priorityMagic ?? 50;

  // ── 1. World slider contribution (0–55) ────────────────────────────────────
  const sliderContrib = slider * 0.55;

  // ── 2. Institution contribution (0–40) ────────────────────────────────────
  // Weighted by sophistication tier — what matters is depth, not headcount.
  const INST_WEIGHTS = {
    folk:         { weight:  5, keywords: ["hedge wizard","traveling hedge wizard","healer (divine","druid circle","wayside shrine"] }, // J33: Warden's Lodge is defence, not druid (the owner, 2026-10-01)
    practitioner: { weight: 10, keywords: ["alchemist shop","scroll scribe","apothecary","village scribe"] },
    institutional:{ weight: 18, keywords: ["wizard's tower","mages' guild","alchemist quarter","elder grove council"] },
    advanced:     { weight: 28, keywords: ["enchanter's shop","academy of magic","mages' district","teleportation circle","airship docking","great library"] },
    exotic:       { weight: 35, keywords: ["golem workforce","undead labor","dream parlors","planar traders","planar embassy","message network","dragon resident"] },
  };

  // Also treat entire Magic/Exotic category institutions with minimum practitioner weight
  const nativeInstitutions = institutions.filter(
    institution => !isMaterializedCustomContent(institution),
  );
  const instNames = nativeSemanticNames(nativeInstitutions)
    .join('\n').toLowerCase(); // one name to a line: no keyword holds a line break
  const instCategories = nativeInstitutions
    .map(institution => (institution.category || '').toLowerCase());

  let rawInstScore = 0;
  const instSources = [];

  for (const [tier, { keywords, weight }] of Object.entries(INST_WEIGHTS)) {
    for (const kw of keywords) {
      if (instNames.includes(kw)) {
        rawInstScore += weight;
        instSources.push({ name: kw, tier, weight });
      }
    }
  }

  // Any Magic/Exotic category institution not already caught by keywords gets folk weight
  const hasMagicCat = instCategories.some(c => c === 'magic' || c === 'exotic');
  if (hasMagicCat && rawInstScore === 0) rawInstScore += 5;

  // Normalize institution score to 0–40 cap
  // Assumes a ~full mages-district city has raw score ~100
  const instContrib = Math.min(40, rawInstScore * 0.4);

  // ── 3. Resource bonus (0–22) ──────────────────────────────────────────────
  const resources = nativeSemanticResourceKeys(config);
  let resourceBonus = 0;
  const resourceSources = [];

  if (resources.includes('magical_node'))   { resourceBonus += 15; resourceSources.push('ley line node'); }
  if (resources.includes('ancient_grove'))  { resourceBonus +=  5; resourceSources.push('ancient grove'); }
  if (resources.includes('ancient_ruins'))  { resourceBonus +=  3; resourceSources.push('ancient ruins'); }
  if (resources.includes('foraging_areas')) { resourceBonus +=  2; resourceSources.push('foraging areas'); }

  // ── 4. Combine with ceiling ───────────────────────────────────────────────
  // Local density can exceed world baseline by at most +30 (anomalous hub)
  // but cannot go above 100 or exceed slider+30
  const rawScore = sliderContrib + instContrib + resourceBonus;
  const ceiling  = Math.min(100, slider + 30);
  const score    = Math.round(Math.min(rawScore, ceiling));

  // ── 5. Band and label ────────────────────────────────────────────────────
  const band  = score === 0 ? 'none'
              : score < 25  ? 'low'
              : score < 55  ? 'moderate'
              :               'high';

  const label = band === 'none'     ? 'No Magic'
              : band === 'low'      ? 'Low Magic'
              : band === 'moderate' ? 'Moderate Magic'
              :                      'High Magic';

  const primarySources = [
    ...instSources.slice(0, 3).map(s => s.name),
    ...resourceSources,
  ];

  return { score, band, label, primarySources };
};

export const hasTeleportationInfra = (institutions = [], config = {}) => {
  // Dead-magic world: a legacy 'Teleportation circle' on the roster is inert
  // masonry — no magic, no magical trade. Checked BEFORE _magicTradeOnly so a
  // stale injected flag can never resurrect magical transit in a no-magic
  // campaign. Internal guard: call sites no longer need to re-check magicExists.
  const { magicExists } = config ?? {}; if (magicExists === false) return false;
  // _magicTradeOnly flag is set by isolationGenerator after injection, or pre-derived
  // by generateSettlement before the structural validator runs — trust it explicitly.
  if (config?._magicTradeOnly === true) return true;
  // Check actual institution presence
  const hasInstitution = institutions.some(inst => {
    if (isMaterializedCustomContent(inst)) return false;
    const n = String(inst?.name || '').toLowerCase();
    return n.includes('teleportation') || n.includes('planar') || n.includes('extradimensional') || n.includes('airship');
  });
  return hasInstitution;
};

// ─── Trade / water dependency evaluation ────────────────────────────────────

/**
 * Determine whether a settlement's craft industries are buffered against
 * lacking local water or raw materials by trade access and economic strength.
 *
 * Previously in sharedConstants.js (now deleted).
 *
 * @param {Object} config       - Settlement config
 * @param {Array}  institutions - Settlement institution objects
 * @returns {{ buffered: boolean, strength: string, note: string }}
 */
export const evaluateWaterDependency = (config = {}, institutions = []) => {
  const tradeRoute = config?.tradeRouteAccess || 'road';
  const economy    = config?.priorityEconomy   ?? 50;
  const criminal   = config?.priorityCriminal  ?? 50;
  const magic      = config?.priorityMagic     ?? 50;

  // Economy is penalised by crime and boosted slightly by magic presence
  const crimeEffect      = Math.max(0.58, 1 - (Math.max(2, criminal * 0.55) - 30) / 310);
  const magicBonus       = 1 + (magic - 50) / 290;
  const effectiveEconomy = Math.min(100, economy * crimeEffect * magicBonus);

  if (tradeRoute === 'isolated') {
    return hasTeleportationInfra(institutions, config)
      ? { buffered: true,  strength: 'moderate',
          note: 'No trade route reaches this place, but magic brings in a little of what its crafts need.' }
      : { buffered: false, strength: 'none',
          note: 'No trade route reaches this place, so its crafts get no materials from outside.' };
  }

  if (effectiveEconomy < 40) {
    return { buffered: false, strength: 'none',
      note: 'Trade here is too weak to bring in craft materials in any quantity.' };
  }
  if ((tradeRoute === 'port' || tradeRoute === 'crossroads') && effectiveEconomy >= 55) {
    const label = tradeRoute === 'port' ? 'Port' : 'Crossroads';
    return { buffered: true, strength: 'strong',
      note: `${label} trade is strong, and it brings in the materials the crafts work.` };
  }
  if ((tradeRoute === 'river' || tradeRoute === 'road') && effectiveEconomy >= 65) {
    return { buffered: true, strength: 'moderate',
      note: `The ${tradeRoute} trade is steady, and it brings in enough for the crafts to keep working.` };
  }
  return { buffered: false, strength: 'none',
    note: `The ${String(tradeRoute).replace(/_/g, ' ')} trade is too thin to keep the crafts supplied without materials of their own.` };
};

// ─── Core influence scoring ──────────────────────────────────────────────────

/**
 * Compute effective influence scores for the five power domains.
 *
 * Accounts for priority sliders, institution presence, active stress conditions,
 * monster threat level, and neighbor relationship type. These 0–100 scores are
 * consumed by nearly every downstream generator.
 *
 * @param {Object} config        - Settlement config (priorities, stress, threat, neighbor, …)
 * @param {Array}  institutions  - Settlement institution objects
 * @returns {{
 *   criminalEffective: number,
 *   criminalPreStress: number,
 *   militaryEffective: number,
 *   economyOutput:     number,
 *   religionInfluence: number,
 *   magicInfluence:    number,
 *   raw:  Object,   // raw priority values {economy, military, religion, magic, criminal}
 *   inst: Object,   // institution presence flags from getInstitutionNames
 * }}
 */
export const getInstFlags = (config = {}, institutions = []) => {
  const pri  = getPriorities(config);
  const inst = getInstitutionNames(institutions);

  // ── Monster threat multiplier (affects military score) ───────────────────
  const threat     = config.monsterThreat || 'frontier';
  const threatMult = threat === 'plagued' ? 1.35 : threat === 'heartland' ? 0.75 : 1.0;

  // ── Active stress types ──────────────────────────────────────────────────
  const stresses  = config.stressTypes?.length
    ? config.stressTypes
    : config.stressType ? [config.stressType] : [];
  const s = (type) => stresses.includes(type);  // shorthand: "is stress active?"

  // ── Stress → economy suppression multipliers ─────────────────────────────
  // Most crises reduce economic output; occupation nearly halts it.
  const economyStressMult =
    (s('under_siege')          ? 0.45 : 1) *
    (s('famine')               ? 0.60 : 1) *
    (s('occupied')             ? 0.70 : 1) *
    (s('plague_onset')         ? 0.75 : 1) *
    (s('indebted')             ? 0.85 : 1) *
    (s('politically_fractured')? 0.85 : 1) *
    (s('insurgency')           ? 0.88 : 1) *
    (s('mass_migration')       ? 0.90 : 1) *
    (s('wartime')              ? 0.88 : 1) *
    (s(RELIGIOUS_CONVERSION) ? 0.92 : 1) *
    (s('slave_revolt')         ? 0.72 : 1);

  // ── Stress → crime: NO MULTIPLIER (CRIME 5, step (v); the chair's ruling (B) to CRIME 4, under the owner's words of
  // 2026-12-21, 06:59 and 07:02 UTC): a crisis reaches crime by the opening's lift alone (`safetyProfile.js`), never by a
  // multiplier on the crime strength; defence's crisis table keeps its `crime` column as data only.

  // ── Stress → military capability multipliers ──────────────────────────────
  // Occupation transfers command; succession void creates confusion; wartime boosts readiness.
  const militaryStressMult =
    (s('occupied')             ? 0.40 : 1) *
    (s('under_siege')          ? 0.85 : 1) *
    (s('succession_void')      ? 0.75 : 1) *
    (s('recently_betrayed')    ? 0.80 : 1) *
    (s('insurgency')           ? 0.82 : 1) *
    (s('mass_migration')       ? 0.95 : 1) *
    (s('wartime')              ? 1.35 : 1) *
    (s(RELIGIOUS_CONVERSION) ? 0.95 : 1) *
    (s('slave_revolt')         ? 1.25 : 1);

  // ── Stress → religion influence multipliers ───────────────────────────────
  // Plague and siege drive religious fervour; occupation and debt suppress it.
  const religionStressMult =
    (s('plague_onset')         ? 1.40 : 1) *
    (s('under_siege')          ? 1.20 : 1) *
    (s('succession_void')      ? 1.25 : 1) *
    (s('famine')               ? 1.10 : 1) *
    (s('occupied')             ? 0.65 : 1) *
    (s('indebted')             ? 0.90 : 1) *
    (s('wartime')              ? 1.15 : 1) *
    (s(RELIGIOUS_CONVERSION) ? 1.35 : 1) *
    (s('slave_revolt')         ? 1.10 : 1);

  // ── Criminal effective score (0–100) ─────────────────────────────────────
  // High military suppresses crime; high economy/low religion can amplify it.
  // Minimum 2 — some crime always exists.
  const militarySuppressCrime = Math.max(0.12, 1 - (pri.military - 50) / 170);
  const economyModCrime       = 1 + (pri.economy - 50) / 240;
  const religionSuppressCrime = Math.max(0.72, 1 - (pri.religion - 50) / 290);
  const criminalInstMult      = inst.hasCriminalInst ? 1.0 : 0.55;

  // The crime reading BEFORE any crisis (COHERENCE-UPKEEP-6, the chair's ruling 3 on REVIEW-UPKEEP-2); since step (v) of
  // the crime lane it is also the strength every reader reads (no crisis multiplies it).
  const criminalPreStress =
    pri.criminal      *
    militarySuppressCrime *
    economyModCrime   *
    religionSuppressCrime *
    criminalInstMult;
  const criminalEffective = Math.max(2, clamp(criminalPreStress));

  // ── Military effective score (0–100) ─────────────────────────────────────
  // Garrison quality scales with economic investment; high crime degrades effectiveness.
  const garrisonBase = inst.hasGarrison
    ? Math.max(0.55, 0.80 + pri.economy / 210)
    : Math.max(0.35, 0.55 + pri.economy / 250);

  const crimeDegradeMilitary = Math.min(1, Math.max(0.42, 1 - (criminalEffective - 50) / 170));
  const militaryInstMult     = inst.hasMilitaryInst ? 1.0 : 0.4;

  const { neighborRelationship } = config, neighborType = (neighborRelationship?.relationshipType || '').toLowerCase();
  const neighborMilMult = neighbourMilitaryFactorOf(config); // COHERENCE-UPKEEP-5 (R14): the one reading, shared with defence

  const militaryEffective = clamp(
    pri.military         *
    garrisonBase         *
    crimeDegradeMilitary *
    militaryInstMult     *
    threatMult           *
    militaryStressMult   *
    neighborMilMult
  );

  // ── Economy output score (0–100) ─────────────────────────────────────────
  const crimeDegradeEconomy = Math.max(0.58, 1 - (criminalEffective - 30) / 310);
  const magicBoostEconomy   = 1 + (pri.magic - 50) / 290;
  const marketInstMult      = inst.hasMarket ? 1.0 : 0.75;

  const neighborEconMult =
    (neighborType.includes('hostile') || neighborType.includes('rival')) ? 0.88 :
     neighborType.includes('cold_war')      ? 0.93 :
     neighborType.includes('tense')         ? 0.97 :
     neighborType.includes('trade_partner') ? 1.08 :
     neighborType.includes('allied')        ? 1.05 : 1.0;

  const economyOutput = clamp(
    pri.economy         *
    crimeDegradeEconomy *
    magicBoostEconomy   *
    marketInstMult      *
    economyStressMult   *
    neighborEconMult
  );

  // ── Religion influence score (0–100) ─────────────────────────────────────
  const crimeDegradeReligion = Math.min(1, Math.max(0.68, 1 - (criminalEffective - 40) / 370));
  const economyModReligion   = Math.min(1, Math.max(0.82, 1 - (pri.economy - 65) / 340));
  const churchInstMult       = inst.hasChurch ? 1.0 : 0.5;

  const religionInfluence = clamp(
    pri.religion        *
    crimeDegradeReligion *
    economyModReligion  *
    churchInstMult      *
    religionStressMult
  );

  // ── Magic influence score (0–100) ────────────────────────────────────────
  // Now driven by computeEffectiveMagicPresence — single source of truth.
  // Economic prosperity and crime still modulate the institutional score.
  const _effectiveMagic   = computeEffectiveMagicPresence(institutions, config);
  const economyBaseMagic  = Math.max(0.52, 0.72 + pri.economy / 240);
  const crimeDegradeMagic = Math.max(0.38, 1 - Math.max(0, criminalEffective - 55) / 175);
  // Apply economic and crime modifiers to effective score (not raw slider)
  const magicInfluence = clamp(
    _effectiveMagic.score * economyBaseMagic * crimeDegradeMagic
  );

  return {
    criminalEffective,
    criminalPreStress,
    militaryEffective,
    economyOutput,
    religionInfluence,
    magicInfluence,
    raw:  pri,
    inst,
  };
};

// ─── Stress flag computation ─────────────────────────────────────────────────

/**
 * Derive boolean flags for named socio-political archetypes.
 *
 * Each flag represents a structural condition (e.g. "stateCrime" = garrison
 * operating as extraction apparatus) that unlocks specific narrative text across
 * all generators. The same config always produces the same flags.
 *
 * The "fires(n)" threshold uses a deterministic hash of the five priority values
 * mod 97 so variation occurs across different settlements, not within the same one.
 *
 * ── ⭐ `fires(n)` IS A RARITY DIAL WITH DENOMINATOR 97 — THE VERDICT, LT40 car 5 ──────
 *
 * It was asked whether the ceiling here is an OFF-BY-ONE in shipped flag logic. IT IS NOT,
 * and the finding that prompted the question is true about the fact and wrong about the
 * cause. Stated plainly so nobody re-derives it, and so nobody "fixes" it:
 *
 *  1. `threshold` is `|hash % 97|`, so its range is 0…96, and ALL NINETY-SEVEN residues are
 *     reachable — measured over the 21^5 slider lattice (every priority 0,5,…,100): 97 of 97.
 *  2. `fires(n)` is `threshold < n`, so a flag whose CONDITIONS hold fires on exactly `n` of
 *     the 97 reachable hashes. n IS A PROBABILITY NUMERATOR, not a comparison against a
 *     score. The thirteen dials are 62, 55, 52, `heresyIntensity*65` (≤65), 55, 52, 55, 48,
 *     45, 50, 55, 50, 45 — i.e. rarities from 45/97 to 65/97.
 *  3. THE CONSEQUENCE, WHICH IS ARITHMETIC AND NOT A BUG: because the most permissive dial
 *     is 65, thresholds 65…96 — THIRTY-TWO of 97 — can fire NO compound flag at all, and
 *     thresholds 62…96 (thirty-five) can fire no FIXED dial. A settlement in that band shows
 *     no compound stressor however well its structure qualifies. That is what a rarity dial
 *     with a ceiling below its denominator MEANS.
 *  4. THE DIAL IS MEASURED DOING EXACTLY THAT. Over 69 configs that ALL satisfy
 *     `secularBrutalism`'s conditions (economy 32…100, military 75, religion 20, a garrison,
 *     no church): it fired on 36 of the 36 whose threshold is < 50, and on 0 of the 33 whose
 *     threshold is ≥ 50. One condition set, one dial, both sides walked.
 *  5. ⛔ THE STRICT `<` IS LOAD-BEARING AND MUST NOT BECOME `<=`. `stateCrime` is written
 *     `fires(stateCrimeCond && stateCrimeInst ? 62 : 0)` — it uses `fires(0) === false` AS
 *     ITS GUARD. Under `<=`, `fires(0)` would be TRUE at threshold 0 and stateCrime would
 *     fire on settlements whose conditions fail. Executed: at a config failing
 *     `stateCrimeCond`, `stateCrime === false` with threshold 24.
 *  6. ⚠ AND THE ALL-50 OBSERVATION IS OVERDETERMINED — the correction this verdict carries.
 *     At the RATE grid's all-50 sliders the threshold is 50×79 mod 97 = 70, inside the dead
 *     band, so it is true that no compound flag can fire there. But EVERY ONE of the thirteen
 *     CONDITION gates already fails at all-50 on its own: each demands a priority ≥ 60–70 or
 *     ≤ 28–42, and 50 is neither. Driven with a maximal roster (garrison, prison, courthouse,
 *     market, merchant guild, bank, cathedral, monastery, wizard tower, mages' guild,
 *     criminal infrastructure, walls…), all-50 yields `anyActive: false` and NO flag true.
 *     So the hash is NOT what silences the flags at the default sliders; the CONDITIONS are.
 *     A record that blames the ceiling for the all-50 silence has the wrong cause.
 *
 * ⛔ NOTHING HERE LICENSES A CHANGE. Moving any `fires(n)` constant, or the `% 97` modulus,
 * changes thirteen compound-stress flags on EVERY settlement and is owner-gated under §764.3.
 * The verdict is recorded in docs/ENGINE_DEFECT_DISPOSITIONS.md §3.
 *
 * ⚠ COVERAGE, NAMED NOT CURED: no suite in the estate exercises this function's dial.
 * `tests/generators/stressPriority.test.js` is about `STRESS_PRIORITY`, a different thing
 * entirely, and the only tests that name any of these flags
 * (narrativeQualityCorpus, governanceNarrative) read them as inputs downstream. A dial
 * nobody tests is how a constant moves unnoticed; that arm is owed and is not car 5's.
 *
 * @param {Object} config       - Settlement config
 * @param {Array}  institutions - Settlement institution objects
 * @returns {Object} Boolean flags + anyActive summary
 */
export const getStressFlags = (config = {}, institutions = []) => {
  const pri   = getPriorities(config);
  const flags = getInstFlags(config, institutions);
  const inst  = flags.inst;

  // Deterministic pseudo-random threshold per settlement (0–96).
  const threshold = Math.abs(
    (pri.economy  *  7 +
     pri.military * 13 +
     pri.religion * 17 +
     pri.magic    * 19 +
     pri.criminal * 23) % 97
  );
  const fires = (n) => threshold < n;

  // ── stateCrime ───────────────────────────────────────────────────────────
  // Military dominates, economy suppressed, no commercial counterweight.
  // → The garrison functions as an extraction apparatus, not a protector.
  const stateCrimeCond = pri.military >= 70 && pri.economy <= 32 &&
                         pri.criminal <= 38 && pri.religion <= 48;
  const stateCrimeInst = inst.hasGarrison && !inst.hasBank && !inst.hasMerchantGuild;
  const stateCrime     = fires(stateCrimeCond && stateCrimeInst ? 62 : 0);

  const stateCrimeIntensity = stateCrime
    ? clamp((pri.military - 70) / 30 + (32 - pri.economy) / 32 + (38 - pri.criminal) / 38, 0, 1) / 3
    : 0;

  // ── merchantArmy ─────────────────────────────────────────────────────────
  // Trade-funded private security fills the gap left by low state military.
  const merchantArmyCond = pri.economy >= 68 && pri.military <= 38;
  const merchantArmyInst = (inst.hasMerchantGuild || inst.hasBank) &&
                           (inst.hasMercenary || inst.hasGangInfra);
  const merchantArmy     = merchantArmyCond && merchantArmyInst && fires(55);

  // ── crusaderSynthesis ────────────────────────────────────────────────────
  // High military + high religion + viable economy: garrison and church are allies.
  const crusaderCond     = pri.military >= 68 && pri.religion >= 68 && pri.economy >= 32;
  const crusaderInst     = inst.hasGarrison && inst.hasChurch;
  const crusaderSynthesis = crusaderCond && crusaderInst && fires(52);

  // ── heresySuppression ────────────────────────────────────────────────────
  // Religion-magic gap is wide enough that the church actively suppresses arcane practice.
  const heresyCond      = pri.religion >= 65 && pri.magic <= 38 &&
                          (pri.religion - pri.magic) >= 28;
  const heresyInst      = inst.hasChurch && (inst.hasMilitaryInst || inst.hasCourtSystem);
  const heresyIntensity = heresyCond && heresyInst
    ? clamp((pri.religion - pri.magic - 28) / 55, 0, 1)
    : 0;
  const heresySuppression = heresyCond && heresyInst && fires(heresyIntensity * 65);

  // ── crimeIsGovt ──────────────────────────────────────────────────────────
  // Criminal network fills the authority vacuum left by weak/absent state.
  const crimeGovtCond = flags.criminalEffective >= 62 && flags.militaryEffective <= 32;
  // PDF-CURE D-7b (the fifteenth chair's ruling, 2026-12-05; VETOABLE by the owner): a lone smuggling waypoint is a
  // criminal house (a stop on someone else's route) and no criminal body of the town's own, so it does not make crime the
  // government: the house test reads the estate without its waypoints (`crimeSignal.js :: isSmugglingWaypoint`, the crime
  // home). Measured over 2,000 births: the flag stood on a waypoint alone in 3 towns, none holding a criminal power, which
  // printed "Unstable — criminal governance", "Dangerous — Criminal Governance" and the gang's dispute court; every other
  // birth byte-equal. The waypoint stays a criminal house everywhere else (`hasCriminalInst`).
  const bodyOfItsOwn = getInstFlags(config, institutions.filter((i) => !isSmugglingWaypoint(i?.name))).inst;
  const crimeGovtInst = bodyOfItsOwn.hasCriminalInst && !inst.hasGarrison && !inst.hasWalls;
  const crimeIsGovt   = crimeGovtCond && crimeGovtInst && fires(55);

  // ── arcaneBlackMarket ────────────────────────────────────────────────────
  // Magic and crime are both well-resourced; their overlap produces a
  // sophisticated underground market for arcane goods and services.
  const arcaneCond       = flags.magicInfluence >= 52 && flags.criminalEffective >= 58;
  const arcaneInst       = inst.hasMagicInst && inst.hasCriminalInst;
  const arcaneBlackMarket = arcaneCond && arcaneInst && fires(52);

  // ── theocraticEconomy ────────────────────────────────────────────────────
  // Religion dominates economy — tithing, religious markets, church-owned land.
  const theoCond         = pri.religion >= 70 && pri.economy <= 42 &&
                           (pri.religion - pri.economy) >= 28;
  const theoInst         = (inst.hasCathedral || inst.hasMonastery) && inst.hasMarket;
  const theocraticEconomy = theoCond && theoInst && fires(55);

  // ── magicFillsVoid ───────────────────────────────────────────────────────
  // Arcane power fills the vacuum left by absent religion and weak economy.
  const magicVoidCond  = pri.magic >= 68 && pri.religion <= 38 && pri.economy <= 42;
  const magicVoidInst  = (inst.hasMagesGuild || inst.hasWizardTower) && !inst.hasChurch;
  const magicFillsVoid = magicVoidCond && magicVoidInst && fires(48);

  // ── religiousFraud ───────────────────────────────────────────────────────
  // Elevated religion + elevated crime with both institutions present:
  // the church's moral authority is being exploited for profit.
  const fraudCond     = pri.religion >= 60 && flags.criminalEffective >= 48;
  const fraudInst     = inst.hasChurch && inst.hasCriminalInst;
  const religiousFraud = fraudCond && fraudInst && fires(45);

  // ── secularBrutalism ─────────────────────────────────────────────────────
  // High military with no religious counterweight: rule by force, no moral framework.
  const secularCond      = pri.military >= 70 && pri.religion <= 28 && pri.economy >= 32;
  const secularInst      = inst.hasGarrison && !inst.hasChurch;
  const secularBrutalism = secularCond && secularInst && fires(50);

  // ── merchantCriminalBlur ─────────────────────────────────────────────────
  // Prosperous economy + strong criminal network: the boundary is academic.
  const blurCond             = pri.economy >= 65 && flags.criminalEffective >= 55;
  const blurInst             = inst.hasMerchantGuild && inst.hasCriminalInst;
  const merchantCriminalBlur = blurCond && blurInst && fires(55);

  // ── magicMilitarized ────────────────────────────────────────────────────
  // Military leads magic — arcane resources are directed toward warfare.
  const magMilCond       = pri.military >= 65 && pri.magic >= 55 && pri.military > pri.magic;
  const magMilInst       = inst.hasMilitaryInst && inst.hasMagicInst;
  const magicMilitarized = magMilCond && magMilInst && fires(50);

  // ── mageTheocracy ────────────────────────────────────────────────────────
  // Magic and religion are near-peers; arcane institutions and church are entwined.
  const mageTheoCond  = pri.magic >= 68 && pri.religion >= 65 &&
                        pri.magic >= (pri.religion - 10);
  const mageTheoInst  = inst.hasMagicInst && inst.hasChurch;
  const mageTheocracy = mageTheoCond && mageTheoInst && fires(45);

  return {
    stateCrime,
    stateCrimeIntensity,
    merchantArmy,
    crusaderSynthesis,
    heresySuppression,
    heresyIntensity,
    crimeIsGovt,
    arcaneBlackMarket,
    theocraticEconomy,
    magicFillsVoid,
    religiousFraud,
    secularBrutalism,
    merchantCriminalBlur,
    magicMilitarized,
    mageTheocracy,
    anyActive:
      stateCrime || merchantArmy || crusaderSynthesis || heresySuppression ||
      crimeIsGovt || arcaneBlackMarket || theocraticEconomy || magicFillsVoid ||
      religiousFraud || secularBrutalism || merchantCriminalBlur ||
      magicMilitarized || mageTheocracy,
  };
};

// ─── NPC secret tables ───────────────────────────────────────────────────────
// Kept here because this data is tightly coupled to stress types and shared
// between npcGenerator.js and defenseGenerator.js.
import { isSmugglingWaypoint } from '../domain/crimeSignal.js'; // PDF-CURE D-7b
