/**
 * neighbourGenerator.js
 * Extracts structured relationship data from an imported settlement object
 * and computes how that relationship affects the generating settlement's
 * institutions, economics, government type, and factions.
 *
 * Key design principles:
 * - Rivals mirror economically (competing for same space) but diverge ideologically
 * - Patrons pull clients toward their government type; clients develop resistance factions
 * - Cold war produces both surface similarity AND underground antithesis simultaneously
 * - Hostile relationships militarize both sides but antithesis in government/ideology
 * - Trade partners are complementary, not competing
 */

import { prosperityLabelOf, prosperityRank01 } from '../domain/prosperityRank.js';
import { governmentNameOf } from '../domain/seat/governmentRecord.js'; // GOVERNMENT ONE 11

// ── Government antithesis map ─────────────────────────────────────────────────
// For each government archetype, what is its ideological opposite?
const GOV_ANTITHESIS = {
  theocracy:          ['merchant republic', 'secular council', 'military council'],
  'merchant republic':['theocracy', 'feudal lordship', 'military autocracy'],
  'military autocracy':['merchant republic', 'peasant commune', 'ecclesiastical council'],
  'noble oligarchy':  ['peasant commune', 'merchant republic', 'free city council'],
  'feudal lordship':  ['free city council', 'merchant republic', 'peasant commune'],
  'free city council':['feudal lordship', 'noble oligarchy', 'military autocracy'],
  'peasant commune':  ['noble oligarchy', 'feudal lordship', 'military autocracy'],
  'ecclesiastical council':['military council', 'merchant republic'],
  'military council': ['ecclesiastical council', 'merchant republic'],
};

// ── Relationship dynamics table ───────────────────────────────────────────────
// Defines how each relationship type biases generation axes.
// economyMode: how we relate economically to the neighbour
//   'complement' = fill their gaps, 'compete' = mirror their exports,
//   'dependent' = produce what they need, 'suppress' = minimal trade, 'independent' = neutral
// govMirrorW / govAntithesisW: probability weights for mirroring or opposing
//   the neighbour's dominant power structure (consumed by the faction
//   mirror/oppose rolls in the neighbourFactions step)
// militaryBias: additive militarization bias 0..0.5 — defense/military
//   institution chances multiply by (1 + militaryBias)
//
// VOCABULARY CONTRACT (H13/H14, R3): these four keys are the ONLY dyn.* keys
// any consumer may read. The original join snapped exactly here — the
// institution-probability path read dyn.defense/market/craft/criminal/
// espionage/government, keys this table never defined, so every relationship
// multiplied by the same 1.0. tests/generators/neighbourRelDynamics.test.js
// pins reads ⊆ definitions so the join cannot re-snap.
export const REL_DYNAMICS = {
  neutral: {
    economyMode:      'independent',
    govMirrorW:       0.05,
    govAntithesisW:   0.05,
    militaryBias:     0,
  },
  allied: {
    economyMode:      'complement',
    govMirrorW:       0.20,
    govAntithesisW:   0.02,
    militaryBias:     0.05,
  },
  trade_partner: {
    economyMode:      'complement',
    govMirrorW:       0.10,
    govAntithesisW:   0.03,
    militaryBias:     0,
  },
  patron: {
    economyMode:      'dependent',
    govMirrorW:       0.35,
    govAntithesisW:   0.15,
    militaryBias:     0.10,
  },
  client: {
    economyMode:      'dependent',
    govMirrorW:       0.25,
    govAntithesisW:   0.10,
    militaryBias:     0.05,
  },
  rival: {
    economyMode:      'compete',
    govMirrorW:       0.05,
    govAntithesisW:   0.25,
    militaryBias:     0.20,
  },
  cold_war: {
    economyMode:      'compete',
    govMirrorW:       0.10,
    govAntithesisW:   0.30,
    militaryBias:     0.30,
  },
  hostile: {
    economyMode:      'suppress',
    govMirrorW:       0.02,
    govAntithesisW:   0.40,
    militaryBias:     0.50,
  },
};

// ── Economy mode → market-institution multiplier ──────────────────────────────
// The H13 join repair (R3 decision: WIRE the existing table, do not redesign
// it). institutionProbability's market/economy branch used to read dyn.market —
// a key REL_DYNAMICS never defined — so every relationship multiplied market
// odds by 1.0. The table's economy magnitudes already live in
// getNeighbourEconomicBias below; this map routes each mode's existing figure
// into market/guild/merchant institution chances: 'complement' reuses its 1.4
// import-opportunity boost, 'dependent' its 1.6 produce-what-they-need boost,
// 'compete' its 1.2 import-capture figure, 'suppress' its 0.4 minimal-trade
// cut, 'independent' is the identity.
export const ECONOMY_MODE_MARKET_MULT = Object.freeze({
  complement:  1.4,
  compete:     1.2,
  dependent:   1.6,
  suppress:    0.4,
  independent: 1.0,
});

// ── Extract neighbour profile from settlement object ──────────────────────────
export function extractNeighbourProfile(neighbour, relationshipType = 'neutral') {
  if (!neighbour) return null;

  const econ    = neighbour.economicState || {};
  const power   = neighbour.powerStructure || {};
  // The powers only (PEOPLE-5A, M-2): the NPC grouping's fallback is deleted.
  const factions= neighbour.powerStructure?.factions || [];
  const config  = neighbour.config || {};

  // Primary exports/imports from economic state
  const primaryExports  = econ.primaryExports  || [];
  const primaryImports  = econ.primaryImports  || [];

  // Active supply chain IDs
  const activeChains    = econ.activeChains    || [];

  // Prosperity → economic strength 0–1, through the ONE ladder (domain/prosperityRank.js).
  //
  // ⭐ THIS LADDER IS THE ONE THAT WON. It used to live here as a private `PROSPERITY_RANK`
  // literal, one of FOUR private re-quantifications of the same categorical on three
  // different scales (§759.3). The leaf carries these values UNCHANGED — this consumer is
  // byte-identical across the unification — because it was the only ladder keyed on the exact
  // vocabulary `deriveProsperityLabel` emits, the only one monotone across all six emitted
  // labels, and the only one already carrying the legacy aliases (`Modest` reaches readers
  // through historyGenerator's default). The leaf's header records the argument in full.
  //
  // `prosperityLevel` stays as the legacy fallback SHAPE; `prosperityRank01` reads the
  // string / `{label|tier|level}` object shapes the estate's four readers between them saw.
  const economicStrength = prosperityRank01(prosperityLabelOf(econ.prosperity) || econ.prosperityLevel);

  // Military strength from config priority
  const militaryStrength = ((config.priorityMilitary ?? 50) / 100);

  // Government type — extract from powerStructure
  const governmentType = extractGovernmentType(power);

  // Dominant faction types (top 2 by influence)
  const dominantFactionTypes = extractDominantFactionTypes(factions);

  // ⚠ NO `magicLevel` HERE, DELIBERATELY, AND IT IS A TOMBSTONE. This profile used to carry
  // `magicLevel: (config.priorityMagic ?? 0) / 100` — a NUMBER under a name that is
  // canonically a BAND STRING ('none'|'low'|'medium'|'high', magicLedger.js). Nothing read
  // it; it was a dead write waiting for a consumer to import the wrong unit, and the
  // canonical field's own vocabulary had already been bitten once by exactly that class
  // (capacityModel.js:371, customContent.js:304). Deleted at §759.3/§763.2; the row lives in
  // fieldManifest.REMOVED_DEAD_FIELDS, whose walker asserts this file no longer mentions it.

  // Trade route connectivity
  const tradeRoute = config.tradeRouteAccess || 'road';

  // Tier
  const tier = neighbour.tier || config.settType || 'village';

  return {
    name:                neighbour.name || 'Unknown',
    tier,
    relationshipType,
    primaryExports,
    primaryImports,
    activeChains,
    economicStrength,
    militaryStrength,
    governmentType,
    dominantFactionTypes,
    tradeRoute,
    // Raw dynamics for the relationship type
    dynamics: REL_DYNAMICS[relationshipType] || REL_DYNAMICS.neutral,
    // Include NPC and power data for cross-settlement conflict generation (PEOPLE-5A: the
    // partner's POWERS, carried where every place carries them — never its NPC grouping)
    npcs:     neighbour.npcs     || [],
    powerStructure: { factions },
  };
}

function extractGovernmentType(power) {
  if (!power) return null;
  if (power.seat) return governmentNameOf({ powerStructure: power }).toLowerCase() || null; // GOVERNMENT ONE 11: the record says it
  // Try institutions array first
  const insts = power.institutions || [];
  const govInst = insts.find(i =>
    (i.category || '').toLowerCase().includes('government') ||
    (i.category || '').toLowerCase().includes('council') ||
    i.required
  );
  if (govInst) return (govInst.label || govInst.name || '').toLowerCase();
  // Try dominant label
  return (power.dominantLabel || power.summary || '').toLowerCase() || null;
}

function extractDominantFactionTypes(factions) {
  if (!factions?.length) return [];
  // factions here are powerStructure factions: {faction, power, category, ...}
  const sorted = [...factions].sort((a, b) => (b.power || 0) - (a.power || 0));
  const types = [];
  for (const f of sorted.slice(0, 5)) {
    const cat = (f.category || '').toLowerCase();
    if (cat && cat !== 'other' && !types.includes(cat)) types.push(cat);
    if (types.length >= 2) break;
  }
  return types;
}

// ── Economic complementarity / competition ────────────────────────────────────
// Returns export category biases for the generating settlement based on
// what the neighbour exports.
export function getNeighbourEconomicBias(neighbourProfile) {
  if (!neighbourProfile) return {};
  const { primaryExports, primaryImports, dynamics, _relationshipType } = neighbourProfile;
  const mode = dynamics.economyMode || 'independent';
  const bias = {};

  if (mode === 'complement') {
    // Neighbour's imports are our export opportunity
    for (const imp of primaryImports) {
      bias[imp] = (bias[imp] || 1.0) * 1.4;
    }
    // Neighbour's exports we should NOT duplicate — complementarity means specializing elsewhere
    for (const exp of primaryExports) {
      bias[exp] = (bias[exp] || 1.0) * 0.6;
    }
  } else if (mode === 'compete') {
    // Rivals compete in the same space — elevated chance of same exports
    for (const exp of primaryExports) {
      bias[exp] = (bias[exp] || 1.0) * 1.35;
    }
    // But also capture their import needs (undercut their suppliers)
    for (const imp of primaryImports) {
      bias[imp] = (bias[imp] || 1.0) * 1.2;
    }
  } else if (mode === 'dependent') {
    // Client/patron: we produce what they need
    for (const imp of primaryImports) {
      bias[imp] = (bias[imp] || 1.0) * 1.6;
    }
  } else if (mode === 'suppress') {
    // Hostile: minimal trade, focus on self-sufficiency
    for (const exp of primaryExports) {
      bias[exp] = (bias[exp] || 1.0) * 0.4;
    }
  }

  return bias;
}

// ── Government type bias ───────────────────────────────────────────────────────
// Returns { mirrorType, antithesisTypes, mirrorWeight, antithesisWeight }
export function getNeighbourGovernmentBias(neighbourProfile) {
  if (!neighbourProfile?.governmentType) return null;
  const { governmentType, dynamics } = neighbourProfile;
  const antithesisTypes = GOV_ANTITHESIS[governmentType] || [];

  return {
    mirrorType:      governmentType,
    antithesisTypes,
    mirrorWeight:    dynamics.govMirrorW    || 0.1,
    antithesisWeight:dynamics.govAntithesisW|| 0.05,
  };
}

// ── Faction cross-contamination ────────────────────────────────────────────────
// Returns { mirrorFactions, opposeFactions, mirrorWeight, opposeWeight }
export function getNeighbourFactionBias(neighbourProfile) {
  if (!neighbourProfile?.dominantFactionTypes?.length) return null;
  const { dominantFactionTypes, dynamics } = neighbourProfile;

  // Opposition faction types — inverse of neighbour's dominant types
  const FACTION_OPPOSITION = {
    military:   ['criminal', 'economy'],
    religious:  ['economy', 'government'],
    criminal:   ['military', 'government'],
    magic:      ['religious', 'government'],
    economy:    ['military', 'religious'],
    government: ['criminal', 'economy'],
  };
  const opposeFactions = dominantFactionTypes
    .flatMap(t => FACTION_OPPOSITION[t] || [])
    .filter((v, i, a) => a.indexOf(v) === i)
    .filter(t => !dominantFactionTypes.includes(t));

  // H13 join repair: this used to read dynamics.factionMirrorW/.factionOpposeW —
  // keys REL_DYNAMICS never defined — so every relationship rolled the same
  // 0.1/0.05 faction-mirror odds. The table's existing mirror/antithesis
  // magnitudes (govMirrorW/govAntithesisW: "probability weights for mirroring
  // or opposing their power structure") now flow: allied mirrors at 0.20 and
  // barely opposes (0.02); hostile barely mirrors (0.02) and breeds
  // resistance factions at 0.40.
  return {
    mirrorFactions:  dominantFactionTypes,
    opposeFactions,
    mirrorWeight:    dynamics.govMirrorW     ?? 0.1,
    opposeWeight:    dynamics.govAntithesisW ?? 0.05,
  };
}

// ── Faction label generators ───────────────────────────────────────────────────
export function getMirrorFactionLabel(factionType, relType, neighbourName) {
  const n = neighbourName || 'the neighbour';
  const labels = {
    allied: {
      military:   `Joint Defence Compact (with ${n})`,
      economy:    `Merchants of the ${n} Alliance`,
      religious:  `Faithful of the Shared Covenant`,
      government: `Allied Administrative Council`,
      criminal:   `Cross-border Syndicate`,
      magic:      `Arcane Exchange Circle`,
    },
    trade_partner: {
      military:   null,
      economy:    `${n} Trading House`,
      religious:  null,
      government: `Trade Liaison Office`,
      criminal:   `Smugglers running the ${n} route`,
      magic:      null,
    },
    patron: {
      military:   `${n} Garrison Overseer`,
      economy:    `${n} Revenue Collectors`,
      religious:  `${n} Temple Authority`,
      government: `${n} Administrative Prefects`,
      criminal:   null,
      magic:      `${n} Arcane Envoys`,
    },
    client: {
      economy:    `Suppliers to ${n}`,
      military:   null,
      religious:  `Pilgrims bound for ${n}`,
      government: `${n} Liaison Office`,
      criminal:   null,
      magic:      null,
    },
    rival: {
      military:   `${n} Intelligence Agents (embedded)`,
      economy:    `${n} Merchant Spies`,
      criminal:   `${n}-backed Saboteurs`,
      government: `${n} Diplomatic Mission`,
      religious:  `${n} Proselytizers`,
      magic:      `${n} Arcane Observers`,
    },
    cold_war: {
      military:   `${n} Deep Cover Operatives`,
      economy:    `${n} Commercial Front`,
      criminal:   `${n} Clandestine Network`,
      government: `${n} Official Delegation`,
      religious:  `${n} Cultural Mission`,
      magic:      `${n} Arcane Observers`,
    },
    hostile: {
      military:   null,
      economy:    `${n} Black Market Contacts`,
      criminal:   `${n}-backed Insurgents`,
      government: `${n} Collaborators`,
      religious:  null,
      magic:      null,
    },
  };
  return (labels[relType] || labels.allied || {})[factionType] || null;
}

// ── MG-3c / leak L4 — THE MUNDANE TWIN OF THE ARCANE SLOT ─────────────────────
// Every `magic:` label above ('Arcane Exchange Circle', '<N> Arcane Envoys',
// '<N> Arcane Observers', 'Anti-<N> Arcane Resistance', 'Arcane Counter-intelligence',
// 'Arcane Defenders') was minted with ZERO reads of the world's magic law, so a
// settlement in a world without functioning magic still grew arcane orders out of its
// neighbour's influence.
//
// The cure is SUBSTITUTION, not deletion (MG-LAW-3 — a mundane world is not a thinner
// world). The arcane slot exists because a neighbour's influence reaches the settlement
// through people who KNOW things; strip the sorcery and that role does not vanish, it
// becomes lettered: scholars, chroniclers, archivists, surveyors, correspondents. The
// faction still lands, still carries the same category, still weighs the same power —
// it simply reads as a world where knowledge is won rather than cast.
//
// FOUR VARIANTS PER SLOT (the SP-6 content-depth floor): the caller supplies a seeded
// pick, so two mundane realms with the same neighbour relationship do not grow the same
// order twice. None of these names trips the world law's own magic-assertion vocabulary
// — that is the point, and generationCoherence's receipt re-checks it.
const MUNDANE_LORE_LABELS = {
  mirror: {
    allied: [
      n => `Shared Lore Athenaeum (with ${n})`,
      n => `Compact of Letters (with ${n})`,
      n => `Joint Scriveners' Chapter (with ${n})`,
      n => `Fellowship of Shared Records (with ${n})`,
    ],
    patron: [
      n => `${n} Lettered Envoys`,
      n => `${n} Chancery Scholars`,
      n => `${n} Archivists in Residence`,
      n => `${n} Surveyors and Reckoners`,
    ],
    rival: [
      n => `${n} Chartered Observers`,
      n => `${n} Naturalists Abroad`,
      n => `${n} Almanac-Keepers`,
      n => `${n} Itinerant Lecturers`,
    ],
    cold_war: [
      n => `${n} Quiet Correspondents`,
      n => `${n} Cartographic Survey`,
      n => `${n} Antiquarian Society`,
      n => `${n} Reading Circle`,
    ],
  },
  oppose: {
    rival: [
      n => `Anti-${n} Scholars' League`,
      n => `Counter-${n} Chroniclers`,
      n => `The ${n} Refutation Society`,
      n => `Anti-${n} Almanac Guild`,
    ],
    cold_war: [
      () => 'Cipher and Post Office',
      () => 'The Quiet Reading Room',
      () => 'Chapter of Careful Records',
      () => 'The Unsigned Correspondents',
    ],
    hostile: [
      () => 'Keepers of the Muniments',
      () => 'The Wardens of Record',
      () => 'Chapter of the Sealed Archive',
      () => 'The Last Librarians',
    ],
  },
};

/**
 * The mundane twin of a neighbour-influence faction label the world law refuses.
 * Returns null when the slot has no authored mundane form — the caller then skips the
 * faction rather than inventing one, which is honest: not every arcane role has a
 * lettered counterpart.
 *
 * @param {'mirror'|'oppose'} kind
 * @param {string} relType         the neighbour relationship type.
 * @param {string} neighbourName
 * @param {number} pick            seeded 0..3 variant index (wrapped defensively).
 * @returns {string|null}
 */
export function getMundaneLoreFactionLabel(kind, relType, neighbourName, pick = 0) {
  const n = neighbourName || 'the neighbour';
  const pool = MUNDANE_LORE_LABELS[kind]?.[relType];
  if (!Array.isArray(pool) || !pool.length) return null;
  const index = ((Number(pick) || 0) % pool.length + pool.length) % pool.length;
  return pool[index](n);
}

export function getOpposeFactionLabel(factionType, relType, neighbourName) {
  const n = neighbourName || 'the neighbour';
  const labels = {
    rival: {
      military:   `Anti-${n} Militia`,
      economy:    `Counter-${n} Merchant Brotherhood`,
      criminal:   `Anti-${n} Vigilantes`,
      government: `${n} Opposition Council`,
      religious:  `Anti-${n} Reform Movement`,
      magic:      `Anti-${n} Arcane Resistance`,
    },
    cold_war: {
      military:   `${n} Resistance Cell`,
      economy:    `Anti-${n} Economic Bloc`,
      criminal:   `Underground ${n} Opposition`,
      government: `Shadow Council Against ${n}`,
      religious:  `Theological Opposition to ${n}`,
      magic:      `Arcane Counter-intelligence`,
    },
    hostile: {
      military:   `Resistance Against ${n}`,
      economy:    `Self-sufficiency League (anti-${n})`,
      criminal:   `Anti-${n} Underground`,
      government: `Exile Government`,
      religious:  `Faith-driven Resistance`,
      magic:      `Arcane Defenders`,
    },
    patron: {
      military:   `${n} Liberation Front`,
      economy:    `Anti-tribute Merchant Brotherhood`,
      criminal:   null,
      government: `Independence Movement`,
      religious:  `Religious Freedom Movement`,
      magic:      null,
    },
    client: {
      military:   `Autonomy Militia`,
      economy:    `Free Market Advocates`,
      criminal:   null,
      government: `Sovereign Council`,
      religious:  null,
      magic:      null,
    },
  };
  return (labels[relType] || {})[factionType] || null;
}
