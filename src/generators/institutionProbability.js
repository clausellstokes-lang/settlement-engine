// institutionProbability.js — Institution base chance calculation
// Extracted from structuralValidator.js.
// Pure function: given a base chance, applies priority/resource/config multipliers.

import {TIER_ORDER, magicLicenceAtLeast} from '../data/constants.js';
import {GOODS_MODIFIERS_BY_TIER} from '../data/goods/chains.js';
import {ECONOMY_MODE_MARKET_MULT} from './neighbourGenerator.js';
import {
  nativeSemanticResourceKeys,
} from '../domain/content/customContentSemanticAuthority.js';
import { cultureInstitutionMultiplier } from '../domain/cultureProfiles.js';
import {
  institutionCatalogMagicLicence,
  isArcaneInstitution,
} from '../domain/arcaneInstitutionIdentity.js';

const getPriorityModifiers = (tier, goodsToggles = {}) => {
  const tierGoods = GOODS_MODIFIERS_BY_TIER[tier] || {};
  const penalties = {};
  Object.entries(tierGoods).forEach(([goodName, good]) => {
    if (goodsToggles[`${tier}_good_${goodName}`] === false && good.institutionKeywords) {
      good.institutionKeywords.forEach(keyword => {
        penalties[keyword] = (penalties[keyword] || 1) * 0.35;
      });
    }
  });
  return penalties;
};

export const getBaseChance = (
  baseChance,
  category,
  name,
  config,
  neighbor,
  goodsToggles = {},
) => {
  const cat  = category.toLowerCase();
  const inst = name.toLowerCase();
  let chance = baseChance;

  // ── MF-CH2B — THE DECLARED MAGIC LICENCE, READ ONCE ──────────────────────
  // Two gates below used to ask "is this magical?" by looking at the SHELF the
  // catalog author filed the row on. A shelf is a display bucket: it filed
  // `Great library` (authored `tags: ['education']`) and `Alchemist shop` (a
  // chemical trade) beside `Planar embassy`, and then multiplied all three by the
  // magic dial. Where a catalog row declares `magicLicense`, that declaration is
  // now the whole answer. Where it does NOT — a custom institution, an imported
  // roster, a direct caller passing a name the catalog never heard of — the old
  // shelf-and-substring reading stands untouched as the fallback, which is why
  // every non-catalog behaviour here is unchanged. The licence is keyed by NAME,
  // so a row answers the same whichever shelf or tier it is filed under.
  // (`magicLicenceAtLeast` answers false for a null licence, so `licensedForMagic` is only
  // ever consulted behind a `declaredLicence !== null` test below.)
  const declaredLicence = institutionCatalogMagicLicence(name);
  const licensedForMagic = magicLicenceAtLeast(declaredLicence, 'low');

  // Resolve the real tier. config.settType may be the sentinel 'random'/'custom'
  // (DEFAULT_CONFIG.settType is 'random'), in which case resolveConfig has already
  // written the resolved tier to config.tier. Prefer config.tier so tier-scaled
  // logic below isn't silently keyed off a sentinel — mirrors the tier-first
  // pattern in economicGenerator.js. Drops the old 'custom'→'village'/'town'
  // hardcodes: popToTier resolved the true tier into config.tier.
  const resolvedTier =
    config.tier ||
    (TIER_ORDER.includes(config.settType) ? config.settType : null);

  // ── Priority-based category multipliers ───────────────────────────────────

  // Economy institutions scale with economy priority
  if (cat.includes('economy') || inst.includes('market') || inst.includes('guild') ||
      inst.includes('merchant') || inst.includes('bank')) {
    chance *= config.priorityEconomy / 50;
  }

  // Government institutions scale differently by gov type
  if (cat.includes('government')) {
    if (inst.includes("lord's") || inst.includes('noble') || inst.includes('royal seat')) {
      // Feudal gov: high military, low economy
      const milMult  = config.priorityMilitary / 50;
      const econMod  = Math.max(0.4, 1 - (config.priorityEconomy - 50) / 150);
      chance *= milMult * econMod;
    } else if (inst.includes('guild') || inst.includes('merchant oligarchy') || inst.includes('mayor and council')) {
      // Merchant/democratic gov: high economy, low military
      const econMult = config.priorityEconomy / 50;
      const milMod   = Math.max(0.4, 1 - (config.priorityMilitary - 50) / 150);
      chance *= econMult * milMod;
    } else if (inst.includes('cathedral') || inst.includes('prelate')) {
      // Theocratic gov: religion priority
      chance *= config.priorityReligion / 50;
    } else if (inst.includes('democratic') || inst.includes('city-state')) {
      // Democratic: economy-leaning
      chance *= Math.max(0.5, config.priorityEconomy / 70);
    }
  }

  // Defense/military institutions scale with military priority
  if (cat.includes('defense') || cat.includes('military') ||
      inst.includes('wall') || inst.includes('garrison') || inst.includes('watch') ||
      inst.includes('guard') || inst.includes('fortif') || inst.includes('citadel') ||
      inst.includes('barracks') || inst.includes('armory')) {
    chance *= config.priorityMilitary / 50;
  }

  // Magic institutions scale with magic priority
  // Small tiers need higher magic priority to support arcane infrastructure
  // P1 (MF-CH2B): the declared licence decides for a catalog row; the shelf and the
  // eight name substrings are the NON-CATALOG fallback and nothing else.
  // ⚠ The druid route boost below stays INSIDE this branch, as the packet built and
  // measured it: a druid-family row licensed `none` no longer rides the magic dial,
  // and so no longer takes the route/magical-node boost either.
  const magicPriorityScaled = declaredLicence !== null ? licensedForMagic : (
    cat.includes('magic') || // @non-catalog-fallback MF-CH2
    inst.includes('wizard') || inst.includes('mage') ||
    inst.includes('alchemist') || inst.includes('enchant') || inst.includes('spell') ||
    inst.includes('arcane') || inst.includes('teleportation') || inst.includes('planar'));
  if (magicPriorityScaled) {
    const magicMult = config.priorityMagic / 50;
    // Small settlements need magic priority well above average to sustain arcane institutions
    const tierMagicPenalty = {
      thorp: 0.15, hamlet: 0.25, village: 0.40, town: 0.75, city: 1.0, metropolis: 1.0
    }[resolvedTier || 'town'] ?? 0.75;
    chance *= magicMult * tierMagicPenalty;

    // Druid/nature institutions: boost on natural routes, but not excluded from others
    // A sewer druid or urban grove druid can exist anywhere — just less likely
    const isDruidInst = inst.includes('druid') || inst.includes('grove shrine') ||
                        inst.includes('sacred grove') || // J33: Warden's Lodge is defence, not druid (the owner, 2026-10-01)
                        inst.includes('elder grove');
    if (isDruidInst) {
      const route = config.tradeRouteAccess || 'road';
      const hasMagicalNode = nativeSemanticResourceKeys(config)
        .includes('magical_node');
      const routeBoost = { isolated: 1.8, road: 1.4, river: 1.5, crossroads: 0.9, port: 0.8 }[route] ?? 1.0;
      const nodeBoost = hasMagicalNode ? 1.5 : 1.0;
      chance *= routeBoost * nodeBoost;
    }
  }

  // Religious institutions scale with religion priority
  if (cat.includes('religious') || inst.includes('church') || inst.includes('cathedral') ||
      inst.includes('monastery') || inst.includes('temple') || inst.includes('priest') ||
      inst.includes('shrine') || inst.includes('abbey') || inst.includes('friary') ||
      inst.includes('hospital')) {
    chance *= config.priorityReligion / 50;
  }

  // Criminal institutions scale with criminal priority
  if (cat.includes('criminal') || inst.includes('thieves') || inst.includes('assassin') ||
      inst.includes('smuggl') || inst.includes('black market') || inst.includes('fence') ||
      inst.includes('underground') || inst.includes('criminal') || inst.includes('outlaw') ||
      inst.includes('bandit')) {
    chance *= config.priorityCriminal / 50;
  }

  // Houses of vice follow crime and shy from religion; houses of luxury follow the economy. A slider pulls from half to one and a half.
  const pullOf = (dial) => 0.5 + (typeof dial === 'number' ? dial : 50) / 100;
  if (/gambling|brothel|red light|fighting pits/.test(inst)) chance *= pullOf(config.priorityCriminal) * (1.5 - pullOf(config.priorityReligion) / 2);
  if (/theater|opera house|luxury goods quarter|jeweller/.test(inst)) chance *= pullOf(config.priorityEconomy);

  // ── Trade route modifiers ─────────────────────────────────────────────────

  // Port/crossroads boost commercial institutions
  if ((config.tradeRouteAccess === 'port' || config.tradeRouteAccess === 'crossroads') &&
      (inst.includes('market') || inst.includes('merchant') || inst.includes('warehouse') ||
       inst.includes('dock') || inst.includes('customs'))) {
    chance *= 1.5;
  }

  // Isolated settlements penalise trade-facing institutions
  if (config.tradeRouteAccess === 'isolated' &&
      (inst.includes('market') || inst.includes('merchant') ||
       inst.includes('international') || inst.includes('bank'))) {
    chance *= 0.3;
  }

  // Isolated high-magic settlements: heavily boost teleportation/planar infrastructure
  // This allows isolated town+ to self-resolve via magic — the violation check will
  // detect the infrastructure and downgrade from critical to warning.
  const isHighMagicIsolated = config.tradeRouteAccess === 'isolated' &&
    (config.priorityMagic || 0) >= 70 &&
    ['town','city','metropolis'].includes(resolvedTier || '');
  if (isHighMagicIsolated &&
      (inst.includes('teleportation') || inst.includes('planar') || inst.includes('airship'))) {
    chance = Math.min(1, chance * 4); // 4× boost for isolation-solving magic infra
  }

  // Port boosts maritime institutions
  if (config.tradeRouteAccess === 'port' &&
      (inst.includes('dock') || inst.includes('port') || inst.includes('ship') ||
       inst.includes('warehouse') || inst.includes('navy'))) {
    chance *= 2;
  }

  // Non-port removes port-only institutions
  if (config.tradeRouteAccess !== 'port' &&
      (inst === 'major port' || inst === 'navy (if coastal)')) {
    chance *= 0;
  }
  if (config.tradeRouteAccess !== 'port' && config.tradeRouteAccess !== 'river' &&
      inst === 'docks/port facilities') {
    chance *= 0;
  }

  // ── Magic priority gates ──────────────────────────────────────────────────
  // Institutions requiring high magic are zeroed out below the threshold
  const magPriority = config.priorityMagic ?? 50;
  // P2 (MF-CH2B, G7's LITERAL cure — and only that). Three members of this list were
  // GOODS vocabulary or dead letters, each measured against every catalog NAME:
  // 'magical banking', 'enchanting quarter' and 'magic item consignment' match none,
  // and the last is a member of magicFilter's ARCANE_GOODS — a goods vocabulary living
  // inside an INSTITUTION gate. All three are removed and no row's hard-zero verdict
  // moves. ⛔ THE REST OF THIS LIST DELIBERATELY STAYS A NAME LIST. Replacing it with
  // `magicLicenceAtLeast(licence, 'high')` would remove the enchanter, the academy and
  // the mages' district from low-magic cities — a decision about what a low-magic world
  // CONTAINS, which is content work and not hygiene (J-TECH2-4, carried to the chair).
  const hiMagicInsts = [
    'airship', 'golem', 'undead labor', 'dream parlor',
    'message network', 'planar', 'teleportation', 'high magic',
  ];
  if (magPriority < 66 && hiMagicInsts.some(kw => inst.includes(kw))) {
    chance *= 0;
  }

  // P3 (MF-CH2B): the exotic scaler. Same seam as P1 — the licence decides for a catalog
  // row, the shelf is the non-catalog fallback. The old name-exemption list for the two
  // "geographical, not magical" exotics is gone with the shelf test it existed to patch:
  // `Dragon resident` declares its licence (`high` since 2026-11-04) and needs no exemption, and its
  // other member `'underground city'` was INERT — no catalog row of that name sits on a
  // Magic or Exotic shelf, so the test it exempted from never fired.
  const isMagicOrExoticCategory = declaredLicence !== null ? licensedForMagic
    : (cat.includes('magic') || cat === 'exotic'); // @non-catalog-fallback MF-CH2
  if (magPriority >= 66 && isMagicOrExoticCategory) {
    chance *= 1.8;
  } else if (magPriority <= 25 && isMagicOrExoticCategory) {
    chance *= 0.3;
  }

  // ── Adventurers' hall / monster threat ───────────────────────────────────
  if (inst.includes("adventurers' charter hall")) {
    chance *= config.monsterThreat === 'plagued'   ? 5   :
              config.monsterThreat === 'frontier'  ? 3   : 0.3;
  }

  // ── Monster threat modifiers ──────────────────────────────────────────────
  if (config.monsterThreat === 'plagued') {
    if (cat.includes('defense') || inst.includes('wall') || inst.includes('garrison') ||
        inst.includes('barracks') || inst.includes('citadel')) {
      chance *= 2;
    }
    if (inst.includes('adventurer') || inst.includes('hireling')) {
      chance *= 1.5;
    }
  } else if (config.monsterThreat === 'frontier') {
    if (cat.includes('defense') || inst.includes('wall') || inst.includes('garrison')) {
      chance *= 1.35;
    }
  } else if (config.monsterThreat === 'heartland') {
    if (cat.includes('defense')) {
      chance *= 0.5;
    }
  }

  // ── Neighbour relationship modifiers ──────────────────────────────────────
  if (neighbor) {
    // Support both legacy raw neighbour objects and new neighbourProfile format
    const profile = neighbor.dynamics ? neighbor : null; // neighbourProfile has .dynamics
    if (profile) {
      const dyn = profile.dynamics || {};
      const ownTier    = resolvedTier || 'village';
      const tierDiff   = TIER_ORDER.indexOf(ownTier) - TIER_ORDER.indexOf(profile.tier || 'village');

      // Tier-based government suppression (patron is much larger)
      if (tierDiff < -1 &&
          (cat.includes('government') || inst.includes('court') || inst.includes('mint'))) {
        chance *= 0.4;
      }

      // H13/H14 join repair (R3): this branch used to read dyn.defense/
      // dyn.market/dyn.craft/dyn.criminal/dyn.espionage/dyn.government —
      // keys REL_DYNAMICS never defined — so every relationship type
      // multiplied by the same 1.0 and the picker's promised effect was a
      // no-op. It now reads ONLY keys the table defines (militaryBias,
      // economyMode); the craft/criminal/government reads are gone because
      // the table carries no magnitudes for those axes (they were identity
      // no-ops, and inventing numbers for them is redesign, not wiring).

      // Defense / military — a hostile neighbour militarizes (militaryBias
      // 0.5 → ×1.5), an allied one barely (0.05 → ×1.05), trade/neutral not
      // at all (0 → ×1.0).
      if (cat.includes('defense') || cat.includes('military') ||
          inst.includes('garrison') || inst.includes('barracks') ||
          inst.includes('fortif') || inst.includes('guard')) {
        chance *= (1 + (dyn.militaryBias || 0)) * (0.7 + (profile.militaryStrength || 0.5) * 0.6);
      }

      // Market / economy — trade orientation flows through economyMode
      // (complement ×1.4, dependent ×1.6, compete ×1.2, suppress ×0.4).
      if (cat.includes('economy') || inst.includes('market') ||
          inst.includes('guild') || inst.includes('merchant')) {
        chance *= (ECONOMY_MODE_MARKET_MULT[dyn.economyMode] ?? 1.0) * (0.8 + (profile.economicStrength || 0.5) * 0.4);
      }

    } else {
      // Legacy path: raw neighbour object (old format)
      const neighborTier = neighbor.tier || 'village';
      const ownTier      = resolvedTier || 'village';
      const tierDiff     = TIER_ORDER.indexOf(ownTier) - TIER_ORDER.indexOf(neighborTier);
      const relType      = (neighbor?.relationshipType || neighbor?.neighborRelationship?.relationshipType || '').toLowerCase();
      if (tierDiff < -1 && (cat.includes('government') || inst.includes('court'))) chance *= 0.4;
      if (Math.abs(tierDiff) <= 1 && cat.includes('defense')) chance *= 1.5;
      if ((relType.includes('hostile') || relType.includes('rival') || relType.includes('cold_war')) &&
          (cat.includes('defense') || cat.includes('military'))) chance *= 1.4;
    }
  }

  // ── Goods-toggle penalties ────────────────────────────────────────────────
  const modifiers = getPriorityModifiers(
    resolvedTier || 'town',
    goodsToggles
  );
  Object.entries(modifiers).forEach(([keyword, multiplier]) => {
    if (inst.includes(keyword)) chance *= multiplier;
  });

  // Culture is a bounded probability influence, never an eligibility rule.
  // This is the mechanical half of the cultural-identity contract: a profile
  // can make locally characteristic institutions somewhat more common, while
  // tier, world law, route, resources, and explicit toggles still decide what
  // is possible. The helper clamps even stacked matches to a narrow band.
  chance *= cultureInstitutionMultiplier(config.culture, category, name);

  // ── MG-3h / L11 — THE DIRECT WORLD-FACT GATE ─────────────────────────────
  // Every magic suppression above is INDIRECT: it rides `config.priorityMagic`, which
  // resolveConfig zeroes when magic does not exist (resolveConfig.js:79). That holds only
  // for a RESOLVED config. A caller handing this function the RAW config keeps the dial's
  // 50 default, and an arcane institution then survives a dead-magic world at full
  // probability — the leak the register recorded. `magicExists:false` is a hard world
  // fact, so it gates directly and last, after every multiplier.
  //
  // Arcane-ness is read from the canonical detector (R-BLD-5): since MF-CH2A that detector
  // reads the catalog row's DECLARED LICENCE first, then the authored tag, then
  // magicFilter's keyword vocabulary as the fallback — so P4 needs no edit of its own here.
  // On the resolved path this line changes NOTHING — the dial is already 0 there and the
  // chance is already 0 — which is why no same-seed generation golden moves.
  if (config.magicExists === false && isArcaneInstitution(name, category)) {
    return 0;
  }

  return Math.min(Math.max(chance, 0), 1);
};
