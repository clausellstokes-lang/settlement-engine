/**
 * domain/magicProfile.js — Magic as a structured system.
 *
 * Tier 4.8 of the roadmap. Until now magic existed as a single
 * config flag (`config.magicLevel`: low / moderate / high / pervasive)
 * plus a Phase 17 substrate variable (`magical_stability`). The
 * roadmap calls for 10 facets covering availability, legality,
 * institutional control, cost, risk, religious acceptance, and four
 * role facets (economic / military / medical / infrastructure).
 *
 *   deriveMagicProfile(settlement) -> {
 *     availability, legality, institutionalControl,
 *     cost, risk, religiousAcceptance,
 *     roles: { economic, military, medical, infrastructure },
 *     contributors[],
 *   }
 *
 * Pure read-only. Composes Phase 9 factions, Phase 17 substrate,
 * Phase 21 magical capacity. No mutation.
 */

import { deriveAllFactionProfiles } from './factionProfile.js';
import { liveInstitutions } from './institutions/institutionRoster.js';
import { deriveCausalState } from './causalState.js';
import { deriveCapacityProfile } from './capacityModel.js';
import { magicLedger } from './magicLedger.js';
// Lane MAGIC (chair rulings 2 and 3, 2026-11-03): WHO PRACTISES is the one census in
// magicReliance.js (catalogue identity, never this module's old private name regex), and
// HOW MUCH THE PLACE RELIES ON MAGIC is its one reading, which caps every role line below.
import { deriveMagicReliance, magicDialAbsent, magicPractitioners, practisingInstitutions } from './magicReliance.js';
import { HEALING_INSTITUTION_PATTERN as HEALING_PATTERN } from './healingLedger.js';
import { nativeSemanticName } from './content/customContentSemanticAuthority.js';
// Phase 4 W-F5 stage 2 (axis retirement re-plumb): temper is DERIVED from the
// alignment axes — never read off the stored temperamentAxis field — so the
// regulatory-orthodoxy read can no longer disagree with the niche/warbound/
// mandate temper. deityAxes is a dependency-free leaf (no cycle; its bytes ride
// the aiGrounding edge bundle, rebuilt with this change).
import { deityTemper } from './worldPulse/deityAxes.js';
import { keepOf, buysLessMagic } from './facts/keep.js';
import { hasGoodsAccount } from './fortune/fortuneLaw.js';

const MAGIC_LEVEL_VALUES = Object.freeze({
  // Canonical bands the GENERATOR emits (getMagicLevel: 0=none, <=25 low, <=65 medium, else high).
  none:      { availability: 'rare',       baseRisk: 'low' },
  medium:    { availability: 'moderate',   baseRisk: 'moderate' },
  // Legacy / manual vocabulary (6-tier) — preserved so old saves + manual configs are unchanged.
  rare:      { availability: 'rare',       baseRisk: 'low' },
  low:       { availability: 'limited',    baseRisk: 'low' },
  moderate:  { availability: 'moderate',   baseRisk: 'moderate' },
  common:    { availability: 'common',     baseRisk: 'moderate' },
  high:      { availability: 'broad',      baseRisk: 'elevated' },
  pervasive: { availability: 'pervasive',  baseRisk: 'high' },
});

// 'absent' is the dead-magic floor (config.magicExists === false): magic does not
// function in the world, so there is nothing to band. Only the dead-magic short
// circuit assigns it — up/down band steps never reach it.
const AVAILABILITY_BANDS = Object.freeze([
  'absent', 'rare', 'limited', 'moderate', 'common', 'broad', 'pervasive',
]);

/** One person who works magic, not an institution of it. */
const LONE_PRACTITIONER = /hedge wizard|druid circle|healer/i;
/** The institutions that serve a whole town or more by themselves. */
const GREAT_HOUSE_OF_MAGIC = /academy of magic|mages' district|teleportation circle/i;
/** From how much of a place's power, in percent, a faith makes the rules without holding the seat. */
const FAITH_MAKES_THE_RULES = 40;
/** What magic costs by how easily it is had: easy is cheap, brought in is dear. */
const COST_BY_AVAILABILITY = /** @type {Readonly<Record<string, { cost: string, reason: string }>>} */ (Object.freeze({
  pervasive: { cost: 'cheap', reason: 'Magic is everywhere here: services cheap.' },
  common: { cost: 'moderate', reason: 'Magic is easy to come by here: services priced moderately.' },
  broad: { cost: 'moderate', reason: 'Magic is easy to come by here: services priced moderately.' },
  moderate: { cost: 'costly', reason: 'Magic is not easy to come by here: services costly.' },
}));

const LEGALITY_BANDS = Object.freeze([
  'absent', 'forbidden', 'restricted', 'regulated', 'tolerated', 'celebrated',
]);

const RISK_BANDS = Object.freeze([
  'absent', 'low', 'moderate', 'elevated', 'high', 'extreme',
]);

const ROLE_BANDS = Object.freeze([
  'absent', 'occasional', 'common', 'integral',
]);

// HEALING_PATTERN imported (single canonical matcher). The arcane side reads the practitioner
// census (`practisingInstitutions`), not a name pattern.

/** @typedef {import('./factionProfile.js').FactionProfile} FactionProfile */
/** @typedef {{ source: string, effect: string, reason: string }} MagicContributor */
/** @typedef {{ name?: string }} MagicInstitution */
/** @typedef {{ _deityRef?: string, name?: string, alignmentAxis?: string, temperamentAxis?: string, rankAxis?: string }} DeitySnapshot */
/**
 * @typedef {Object} MagicSettlement
 * @property {{ magicLevel?: string, magicExists?: boolean, primaryDeitySnapshot?: DeitySnapshot | null }} [config]
 * @property {MagicInstitution[]} [institutions]
 */
/**
 * @typedef {Object} MagicProfile
 * @property {boolean} magicExists
 * @property {string} availability
 * @property {string} legality
 * @property {string} institutionalControl
 * @property {string} cost
 * @property {string} risk
 * @property {string} religiousAcceptance
 * @property {{ economic: string, military: string, medical: string, infrastructure: string }} roles
 * @property {MagicContributor[]} contributors
 */

/**
 * @param {MagicSettlement | null | undefined} s
 * @param {RegExp} pattern
 * @returns {MagicInstitution[]}
 */
function institutionsByPattern(s, pattern) {
  // LIVE roster only — a calamity-ruined mage-tower/temple confers no magic capability
  // (availability / institutional control / roles) (ruin-filter class).
  const inst = liveInstitutions(s);
  return inst.filter(i => pattern.test(nativeSemanticName(i)));
}

// ── Derivers ─────────────────────────────────────────────────────────────

/**
 * @param {MagicSettlement} settlement
 * @param {MagicContributor[]} contributors
 * @returns {string}
 */
function deriveAvailability(settlement, contributors) {
  const magic = settlement.config?.magicLevel || 'low';
  const tmpl = MAGIC_LEVEL_VALUES[/** @type {keyof typeof MAGIC_LEVEL_VALUES} */ (magic)] || MAGIC_LEVEL_VALUES.low;
  contributors.push({ source: 'config.magicLevel', effect: 'baseline', reason: `Magic level: ${magic}.` });

  // Arcane institutions raise availability one step
  const arcane = practisingInstitutions(settlement);
  if (arcane.length >= 1) {
    contributors.push({
      source: 'institutions',
      effect: 'arcane_present',
      reason: `${arcane.length} arcane institution(s) extend public availability.`,
    });
    // One wizard or healer serves few people. A shop, a guild or a tower serves more, a school, a mages' district, a teleportation
    // circle or two institutions together the most.
    const names = arcane.map((i) => nativeSemanticName(/** @type {MagicInstitution} */ (i))).filter((name) => !LONE_PRACTITIONER.test(name));
    if (names.length === 0) return buyable(settlement, noMoreThan(tmpl.availability, 'moderate'), contributors);
    const steps = names.length >= 2 || names.some((name) => GREAT_HOUSE_OF_MAGIC.test(name)) ? 2 : 1;
    return buyable(settlement, upBand(AVAILABILITY_BANDS, tmpl.availability, steps), contributors);
  }
  // Nobody here works magic, so what there is comes from outside. A record without institutions doesn't say who lives there.
  if (magic !== 'pervasive' && liveInstitutions(settlement).length > 0 && magicPractitioners(settlement).length === 0) {
    contributors.push({ source: 'institutions', effect: 'nobody_practises', reason: 'Nobody here works magic: it has to be brought in.' });
    return 'rare'; // SLIPS (144): Defence says that nobody here works magic, so what there is, is hard to come by
  }
  return buyable(settlement, tmpl.availability, contributors);
}

/** @param {MagicSettlement} settlement @returns {boolean} whether a power of faith holds the seat */
function faithGoverns(settlement) {
  const powers = /** @type {{ powerStructure?: { factions?: Array<{ category?: string, isGoverning?: boolean }> } }} */ (settlement).powerStructure?.factions;
  return (powers || []).some((power) => power?.category === 'religious' && power.isGoverning === true);
}

/** @param {string} band @param {string} most @returns {string} the lower of the two */
function noMoreThan(band, most) {
  return AVAILABILITY_BANDS.indexOf(band) > AVAILABILITY_BANDS.indexOf(most) ? most : band;
}

/**
 * COHERENCE-UPKEEP (the chair's ruling 5 of 2026-11-12): magic is bought, and a place that keeps
 * too little to buy it (`buysLessMagic(keepOf(prosperity))`, the one home) finds it one band less
 * available. A pervasive world does not move: there the magic is in the air, not on the shelf.
 * @param {MagicSettlement} settlement @param {string} availability @param {MagicContributor[]} contributors
 * @returns {string}
 */
function buyable(settlement, availability, contributors) {
  if ((settlement.config?.magicLevel || 'low') === 'pervasive') return availability;
  const prosperity = /** @type {{ economicState?: { prosperity?: unknown } }} */ (settlement).economicState?.prosperity;
  if (!buysLessMagic(keepOf(prosperity))) return availability;
  contributors.push({ source: 'economicState.prosperity', effect: 'short_of_coin', reason: 'Too poor to keep magic stocked: one step less available.' });
  return downBand(AVAILABILITY_BANDS, availability, 1);
}

/**
 * @param {MagicSettlement} settlement
 * @param {FactionProfile[]} profiles
 * @param {MagicContributor[]} contributors
 * @returns {string}
 */
function deriveLegality(settlement, profiles, contributors) {
  // Religious faction with strong power tends toward restricted/regulated.
  const religious = profiles.find(p => p.archetype === 'religious');
  const arcane = profiles.find(p => p.archetype === 'arcane');

  // Default: regulated if magic is moderate+, tolerated if low.
  const magic = settlement.config?.magicLevel || 'low';
  let legality = (magic === 'high' || magic === 'pervasive') ? 'tolerated' :
                 (magic === 'moderate' || magic === 'common' || magic === 'medium') ? 'regulated' :
                 'restricted';

  if (religious && religious.power >= 40) {
    legality = downBand(LEGALITY_BANDS, legality, 1);
    contributors.push({
      source: religious.id,
      effect: 'restricts',
      reason: `${religious.name} (power ${religious.power}) restricts arcane practice.`,
    });
  }
  if (arcane && arcane.power >= 35) {
    legality = upBand(LEGALITY_BANDS, legality, 1);
    contributors.push({
      source: arcane.id,
      effect: 'normalizes',
      reason: `${arcane.name} (power ${arcane.power}) normalizes arcane practice.`,
    });
  }

  // A dominant major deity regulates magic (a theocracy polices arcane power).
  // One band tighter for any major god; a WARLIKE/EVIL orthodoxy tightens a second
  // step (it treats free magic as a rival authority). Gated on the embedded deity
  // snapshot ⇒ a deity-free settlement is byte-identical.
  const deity = dominantDeityOf(settlement);
  if (deity) {
    const steps = deityIsRegulatory(deity) ? DEITY_MAGIC_LEGALITY_STEPS.regulatory : DEITY_MAGIC_LEGALITY_STEPS.major;
    legality = downBand(LEGALITY_BANDS, legality, steps);
    contributors.push({
      source: deity._deityRef || 'primaryDeity',
      effect: 'theocratic_regulation',
      reason: `${deity.name || 'The patron deity'} (major${deityIsRegulatory(deity) ? `, ${deityTemper(deity) === 'warlike' ? 'warlike' : 'evil'}` : ''}) regulates arcane practice as a rival authority.`,
    });
  }
  return legality;
}

/**
 * @param {MagicSettlement} settlement
 * @param {FactionProfile[]} profiles
 * @param {MagicContributor[]} contributors
 * @returns {string}
 */
function deriveInstitutionalControl(settlement, profiles, contributors) {
  const arcane = profiles.find(p => p.archetype === 'arcane');
  const arcaneInst = practisingInstitutions(settlement);
  if (arcane && arcane.power >= 30 && arcaneInst.length >= 1) {
    contributors.push({
      source: arcane.id,
      effect: 'controls',
      reason: `${arcane.name} controls arcane training and practice through institutional presence.`,
    });
    return 'guild_controlled';
  }
  if (arcaneInst.length >= 1) {
    contributors.push({
      source: 'institutions',
      effect: 'institutional',
      reason: `Arcane institution(s) without dominant faction presence: fragmented control.`,
    });
    return 'fragmented';
  }
  contributors.push({
    source: 'config',
    effect: 'unregulated',
    reason: 'No arcane institutions. Practice is informal or absent.',
  });
  return 'unregulated';
}

/**
 * @param {MagicSettlement} settlement
 * @param {MagicContributor[]} contributors
 * @param {string} [availability] how easily magic is had here
 * @returns {string}
 */
function deriveCost(settlement, contributors, availability = '') {
  const magic = settlement.config?.magicLevel || 'low';
  // What this place has decides before the world's own level does.
  const here = COST_BY_AVAILABILITY[['limited', 'rare'].includes(availability) && !['low', 'rare', 'none'].includes(magic) ? 'moderate' : availability];
  if (here) {
    contributors.push({ source: 'availability', effect: here.cost, reason: here.reason });
    return here.cost;
  }
  if (magic === 'pervasive')                    { contributors.push({ source: 'config.magicLevel', effect: 'cheap', reason: 'Pervasive magic: services cheap.' }); return 'cheap'; }
  if (magic === 'high' || magic === 'common')   { contributors.push({ source: 'config.magicLevel', effect: 'moderate', reason: 'Magic widespread: services priced moderately.' }); return 'moderate'; }
  if (magic === 'moderate' || magic === 'medium') { contributors.push({ source: 'config.magicLevel', effect: 'costly', reason: 'Moderate magic: services costly.' }); return 'costly'; }
  contributors.push({ source: 'config.magicLevel', effect: 'extortionate', reason: 'Rare magic: services extortionate.' });
  return 'extortionate';
}

/**
 * @param {MagicSettlement} settlement
 * @param {import('./causalState.js').CausalState} causal
 * @param {MagicContributor[]} contributors
 * @returns {string}
 */
function deriveRisk(settlement, causal, contributors) {
  const magic = settlement.config?.magicLevel || 'low';
  const base = MAGIC_LEVEL_VALUES[/** @type {keyof typeof MAGIC_LEVEL_VALUES} */ (magic)]?.baseRisk || 'low';
  contributors.push({ source: 'config.magicLevel', effect: 'baseline', reason: `Baseline risk for ${magic} magic: ${base}.` });

  const stabBand = causal.bands?.magical_stability;
  if (stabBand === 'strained' || stabBand === 'critical' || stabBand === 'collapsed') {
    contributors.push({
      source: 'var.magical_stability',
      effect: 'destabilized',
      reason: `Magical stability is ${stabBand}. Risks rise.`,
    });
    return upBand(RISK_BANDS, base, 1);
  }
  return base;
}

/**
 * @param {MagicSettlement} settlement
 * @param {FactionProfile[]} profiles
 * @param {MagicContributor[]} contributors
 * @returns {string}
 */
function deriveReligiousAcceptance(settlement, profiles, contributors) {
  const religious = profiles.find(p => p.archetype === 'religious');
  const arcane = profiles.find(p => p.archetype === 'arcane');
  const deity = dominantDeityOf(settlement);

  // A dominant WARLIKE/EVIL major deity forces OPEN hostility toward magic
  // regardless of the faction balance (the orthodoxy treats arcane power as a rival
  // it must suppress). This OVERRIDES the faction-derived band. Gated on the deity
  // snapshot ⇒ a deity-free settlement is byte-identical.
  if (deity && deityIsRegulatory(deity)) {
    contributors.push({
      source: deity._deityRef || 'primaryDeity',
      effect: 'hostile',
      reason: `${deity.name || 'The patron deity'} (major, ${deityTemper(deity) === 'warlike' ? 'warlike' : 'evil'}) brooks no rival to its authority. Magic is openly opposed.`,
    });
    return 'hostile';
  }

  if (!religious) {
    // A benevolent major deity with no formal religious faction still makes the realm
    // wary of magic (the orthodoxy exists in the snapshot even without a power bloc).
    if (deity) {
      contributors.push({ source: deity._deityRef || 'primaryDeity', effect: 'wary', reason: `${deity.name || 'The patron deity'} (major) lends the realm a wary orthodoxy towards arcane practice.` });
      return 'wary';
    }
    contributors.push({ source: 'powerStructure', effect: 'no_religious', reason: 'No religious faction: acceptance defaults to indifferent.' });
    return 'indifferent';
  }
  const relPower = religious.power || 0;
  const arcPower = arcane?.power || 0;
  // Open opposition needs somebody here who works magic, or a faith strong enough to make the rules.
  const opposed = !!arcane || relPower >= FAITH_MAKES_THE_RULES || faithGoverns(settlement)
    || liveInstitutions(settlement).length === 0 || magicPractitioners(settlement).length > 0;
  if (relPower > arcPower + 20 && !opposed) {
    contributors.push({ source: religious.id, effect: 'wary', reason: 'The faith is strong, but nobody here works magic: there is nothing to oppose.' });
    return 'wary';
  }
  if (relPower > arcPower + 20) {
    contributors.push({ source: religious.id, effect: 'hostile', reason: `${religious.name} dominates arcane influence. Opposition is open.` });
    return 'hostile';
  }
  if (arcPower > relPower + 20) {
    // A benevolent major deity tempers a syncretic balance into wary coexistence.
    if (deity) {
      contributors.push({ source: deity._deityRef || 'primaryDeity', effect: 'wary', reason: `${deity.name || 'The patron deity'} (major) keeps the realm wary even where arcane power runs strong.` });
      return 'wary';
    }
    contributors.push({ source: arcane?.id || 'powerStructure', effect: 'syncretic', reason: 'Arcane power dwarfs religious: magic woven into ritual.' });
    return 'syncretic';
  }
  contributors.push({ source: religious.id, effect: 'wary', reason: 'Religious and arcane powers in rough balance: wary coexistence.' });
  return 'wary';
}

/**
 * @param {MagicSettlement} settlement
 * @param {FactionProfile[]} profiles
 * @param {import('./settlement.schema.js').CapacityProfile | null} capacity
 * @param {MagicContributor[]} contributors
 * @returns {{ economic: string, military: string, medical: string, infrastructure: string }}
 */
function deriveRoles(settlement, profiles, capacity, contributors) {
  const magic = settlement.config?.magicLevel || 'low';
  // The 'integral' role tier keyed on magic === 'pervasive', a band the GENERATOR
  // never emits (getMagicLevel tops out at 'high'), so every procedurally-generated
  // settlement's economic/military/infrastructure roles capped at 'common'. Route the
  // top-band check through magicLedger's canonical band — which folds the generator's
  // 'high' AND the legacy/manual 'pervasive' into the same top tier — the same fix
  // capacityModel.deriveMagical already uses. 'high'-magic generated content can now
  // reach 'integral'; legacy 'pervasive' configs are unchanged (both canon to 'high').
  const topBand = magicLedger(settlement).magicLevel === 'high';
  const arcanePower = profiles.find(p => p.archetype === 'arcane')?.power || 0;
  const arcaneInstCount = practisingInstitutions(settlement).length;
  const practitionerCount = magicPractitioners(settlement).length;
  const healingInstCount = institutionsByPattern(settlement, HEALING_PATTERN).length;
  // ⛔ THE SLIDER ALONE NEVER SAYS INTEGRAL (lane MAGIC, chair ruling 2). A role reaches
  // 'integral' only where the one reliance reading is 'integral' — a practitioner AND a
  // dependent on the record. Before, the dial at 66 turned "occasional" into "integral" in a
  // thorp with no practitioner, no arcane institution and no arcane faction.
  const relianceIntegral = deriveMagicReliance(settlement).reading === 'integral';

  /**
   * @param {string} name
   * @param {boolean} present
   * @param {boolean} integral
   * @returns {string}
   */
  function role(name, present, integral) {
    if (integral && relianceIntegral) {
      contributors.push({ source: 'magicProfile', effect: `${name}_integral`, reason: `${name} role of magic is integral to settlement function.` });
      return 'integral';
    }
    if (present) {
      contributors.push({ source: 'magicProfile', effect: `${name}_common`, reason: `${name} role of magic is regular but not foundational.` });
      return 'common';
    }
    if (magic !== 'rare' && magic !== 'low' && magic !== 'none') {
      return 'occasional';
    }
    return 'absent';
  }

  const economic     = role('economic',     arcanePower >= 30 || practitionerCount >= 1, topBand);
  const military     = role('military',     arcanePower >= 35, topBand && arcanePower >= 50);
  const medical      = role('medical',      healingInstCount >= 1 && magic !== 'rare' && magic !== 'low', healingInstCount >= 2 && topBand);
  const infrastructure = role('infrastructure', arcaneInstCount >= 1, topBand && arcaneInstCount >= 1);

  return { economic, military, medical, infrastructure };
}

// ── Band step helpers ───────────────────────────────────────────────────

/** @param {readonly string[]} bands @param {string} current @param {number} steps @returns {string} */
function upBand(bands, current, steps) {
  const idx = bands.indexOf(current);
  if (idx === -1) return current;
  return bands[Math.min(bands.length - 1, idx + steps)];
}

/** @param {readonly string[]} bands @param {string} current @param {number} steps @returns {string} */
function downBand(bands, current, steps) {
  const idx = bands.indexOf(current);
  if (idx === -1) return current;
  return bands[Math.max(0, idx - steps)];
}

// ── Composer ─────────────────────────────────────────────────────────────

/**
 * Derive the structured MagicProfile for a settlement.
 *
 * @param {MagicSettlement | null | undefined} settlement
 * @returns {MagicProfile | null}
 */
export function deriveMagicProfile(settlement) {
  if (!settlement) return null;

  // Dead-magic world (config.magicExists === false): magic does not function,
  // so there is no availability/cost/risk envelope to fabricate — even if a
  // legacy magicLevel band, slider, or 'Wizard's Tower' survives on the record.
  // Say so honestly instead of profiling a system that does not exist.
  if (settlement.config?.magicExists === false) {
    return {
      magicExists: false,
      availability: 'absent',
      legality: 'absent',
      institutionalControl: 'unregulated',
      cost: 'absent',
      risk: 'absent',
      religiousAcceptance: 'indifferent',
      roles: { economic: 'absent', military: 'absent', medical: 'absent', infrastructure: 'absent' },
      contributors: [{
        source: 'config.magicExists',
        effect: 'no_magic',
        reason: 'Magic does not function in this world. No availability, legality, cost, or risk to profile.',
      }],
    };
  }

  // MG-3d (leak L7) — THE DISPLAY ASYMMETRY.
  //
  // A settlement whose world HAS magic but whose own dial is zero (magicExists true,
  // priorityMagic 0 ⇒ canonical band 'none') fell straight past the dead-magic
  // short-circuit above into the band ladder, where MAGIC_LEVEL_VALUES.none reads
  // availability 'rare' and deriveLegality's else-arm reads legality 'restricted'. The
  // page therefore claimed a rare, restricted magic trade in a town where generation
  // produced no magic at all — and restricted-ness implies an authority bothering to
  // restrict something. Nothing is not rare; it is nothing.
  //
  // TWO GUARDS, both load-bearing:
  //   • PRESENT — magicLedger's neutral envelope for a settlement with NO magic axis is
  //     itself band 'none'. Without this guard every axis-less legacy record would flip
  //     from its long-standing 'limited' profile to 'absent'. Only a settlement that
  //     actually carries the axis and reads zero is short-circuited.
  //   • AUTHORED PREMISE (MG-LAW-4, JUDGMENT — vetoable) — a zero dial with an arcane
  //     institution standing in the roster is a DM's deliberate act, not a generator
  //     artefact (world law refuses to MINT arcane institutions at a zero dial). Magic
  //     plainly is available there, so the ladder still runs and the tower still shows;
  //     MG-3e's validator warning is what carries the strangeness. Erasing an authored
  //     premise to satisfy a display rule would trade one lie for another.
  // The one predicate, `magicReliance.js :: magicDialAbsent` (lane RUNG1B-F9 unit 2).
  if (magicDialAbsent(/** @type {import('./magicReliance.js').MagicRelianceSource} */ (settlement))) {
    return {
      magicExists: true,
      availability: 'absent',
      legality: 'absent',
      institutionalControl: 'unregulated',
      cost: 'absent',
      risk: 'absent',
      religiousAcceptance: 'indifferent',
      roles: { economic: 'absent', military: 'absent', medical: 'absent', infrastructure: 'absent' },
      contributors: [{
        source: 'config.priorityMagic',
        effect: 'no_practice',
        reason: 'Magic works in this world, but none of it is practised here: nothing to profile.',
      }],
    };
  }

  const profiles = deriveAllFactionProfiles(/** @type {any} */ (settlement));
  const causal = deriveCausalState(/** @type {any} */ (settlement));
  const capacity = deriveCapacityProfile('magical', /** @type {any} */ (settlement));
  /** @type {MagicContributor[]} */
  const contributors = [];
  const availability = deriveAvailability(settlement, contributors);

  return {
    magicExists:          true,
    availability,
    legality:             deriveLegality(settlement, profiles, contributors),
    institutionalControl: deriveInstitutionalControl(settlement, profiles, contributors),
    cost:                 deriveCost(settlement, contributors, availability),
    risk:                 deriveRisk(settlement, causal, contributors),
    religiousAcceptance:  deriveReligiousAcceptance(settlement, profiles, contributors),
    roles:                deriveRoles(settlement, profiles, capacity, contributors),
    contributors,
  };
}

// ── Diagnostic helpers ───────────────────────────────────────────────────

export function magicAvailabilityBands() { return [...AVAILABILITY_BANDS]; }
export function magicLegalityBands()     { return [...LEGALITY_BANDS]; }
export function magicRiskBands()         { return [...RISK_BANDS]; }
export function magicRoleBands()         { return [...ROLE_BANDS]; }

/**
 * Human-readable summary.
 * @param {MagicSettlement | null | undefined} settlement
 * @param {(role: string, band: string) => string} [bandShown] how a use of magic is said (the Magic page's own reader)
 * @param {(word: string) => unknown} [religionShown] how the faith's view is said (the Magic page's own reader)
 * @returns {string[]}
 */
export function summarizeMagic(settlement, bandShown = (_role, band) => band, religionShown = (word) => word) {
  const m = deriveMagicProfile(settlement);
  if (!m) return [];
  const inUse = (/** @type {'economic' | 'military' | 'medical' | 'infrastructure'} */ role) => capped(bandShown(role, m.roles[role]));
  return [
    `Availability: ${m.availability}.`,
    `Legality: ${m.legality}.`,
    `Control: ${magicFacetShown('institutionalControl', controlHeldBy(m))}.`,
    // a settlement that states what its services cost says it there alone
    hasGoodsAccount(settlement) ? `Risk: ${m.risk}.` : `Price: ${magicFacetShown('cost', m.cost)}. Risk: ${m.risk}.`,
    `Religion: ${capped(String(magicFacetShown('religiousAcceptance', religionShown(m.religiousAcceptance))))}.`,
    `Uses of magic. Economy: ${inUse('economic')}; Defence: ${inUse('military')}; Healing: ${inUse('medical')}; Infrastructure: ${inUse('infrastructure')}.`,
  ];
}

/** Control, Price and Religion as the page and the print say them (sheet 10, row 1134). The stored words are keys. */
const FACET_SHOWN = /** @type {Readonly<Record<string, Readonly<Record<string, string>>>>} */ (Object.freeze({
  institutionalControl: Object.freeze({ guild_controlled: 'Guild', fragmented: 'Divided', unregulated: 'None', governed: 'The government' }),
  cost: Object.freeze({ cheap: 'Low', moderate: 'Moderate', costly: 'High', extortionate: 'Extortionate' }),
  religiousAcceptance: Object.freeze({ indifferent: 'Indifferent', wary: 'Wary', hostile: 'Hostile', syncretic: 'Uses it in its rites' }),
}));

/** The rungs of the law on magic at which somebody makes rules for it. */
const RULES_ON_MAGIC = Object.freeze(['forbidden', 'restricted', 'regulated']);
/**
 * WHO OVERSEES MAGIC, AS PRINTED (SLIPS: 15, 30, 42, 93, 143, 189). A settlement whose law restricts magic has somebody who keeps
 * that law. Where no institution of magic does, it is the settlement's own government, and "None" is said only where the law
 * lets magic be. The profile's own word (`unregulated`) stays the key every reader holds.
 * @param {{ institutionalControl?: unknown, legality?: unknown } | null | undefined} m the magic profile @returns {string}
 */
export const controlHeldBy = (m) => (m?.institutionalControl === 'unregulated' && RULES_ON_MAGIC.includes(String(m?.legality)) ? 'governed' : String(m?.institutionalControl ?? ''));

/** @param {string} word @returns {string} */
const capped = (word) => String(word ?? '').charAt(0).toUpperCase() + String(word ?? '').slice(1);

/**
 * A facet's word as printed; a word the table does not hold (a value naming where it holds) is returned as handed.
 * @param {string} key @param {unknown} value @returns {unknown}
 */
export function magicFacetShown(key, value) {
  const table = FACET_SHOWN[key];
  return (table && typeof value === 'string' && Object.prototype.hasOwnProperty.call(table, value)) ? table[value] : value;
}

// ─────────────────────────────────────────────────────────────────────────────
// W2a-main — ACTIVE deity ⇄ magic-legality/acceptance coupling. deriveLegality and
// deriveReligiousAcceptance now consult the embedded major-deity snapshot. Gated on
// config.primaryDeitySnapshot ⇒ a deity-free save is byte-identical (proven by
// z2MagicDeity's absent-deity suite). DEITY_MAGIC_LEGALITY_STEPS is the single source
// the shared deityEffects coupling re-exports.
// ─────────────────────────────────────────────────────────────────────────────

/** The embedded major-deity snapshot, or null. ONLY a MAJOR god regulates a realm's
 *  magic — a minor god or fringe cult lacks the institutional reach.
 *  @param {MagicSettlement | null | undefined} settlement
 *  @returns {DeitySnapshot | null} */
function dominantDeityOf(settlement) {
  const deity = settlement?.config?.primaryDeitySnapshot;
  if (!deity || deity.rankAxis !== 'major') return null;
  return deity;
}

/** True when the major deity is the kind that REGULATES magic hard — a warlike or
 *  evil orthodoxy polices arcane power as a rival authority. A good/neutral peacelike
 *  major god still tightens legality one notch (the theocracy term) but is not hostile.
 *  @param {DeitySnapshot} deity
 *  @returns {boolean} */
export function deityIsRegulatory(deity) {
  // Temper via the DERIVATION (axis retirement, W-F5): a stored temperamentAxis
  // is inert to this read. Under the current derivation weights warlike ⟺ evil
  // alignment, so a regulatory orthodoxy is exactly the evil-aligned major god;
  // the disjunction stays for the day derivation weights let temper diverge.
  return deityTemper(deity) === 'warlike' || deity.alignmentAxis === 'evil';
}

// The number of band-steps a MAJOR deity tightens magic legality by: one for any
// major god (the theocracy term), a second for a WARLIKE/EVIL orthodoxy that
// polices arcane power as a rival authority. Exported as the single source the
// shared deityEffects coupling reads (proven equal to deriveLegality's inline use).
export const DEITY_MAGIC_LEGALITY_STEPS = Object.freeze({ regulatory: 2, major: 1 });
