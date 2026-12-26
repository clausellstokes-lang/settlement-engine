/**
 * economy/economicState.js — assembles the complete economic state for a settlement: income sources, trade goods, chains, dependencies, and prosperity.
 */

import { passedHere, tollTakenHere } from '../../domain/facts/tollTaken.js';
import { random as _rng } from '../../kernel/rngContext.js';
import { compareCodepoint } from '../../domain/deterministicSort.js';
import { getInstFlags, getPriorities, getStressFlags, getTradeRouteFeatures, hasTeleportationInfra, priorityToMultiplier } from '../helpers.js';
import { generateSafetyProfile } from '../safetyProfile.js';
import { TRADE_DEPENDENCY_NEEDS } from '../../data/goods/chains.js';
import { computeActiveChains, tradePassesAtForge, deriveExportsFromChains, deriveImportsFromChains, deriveLocalProductionFromChains, deriveInstitutionalServices, deriveServiceExports, strikeExcludedGood } from '../computeActiveChains.js';
import { generateTradeIncomeStreams } from './tradeGoods.js';
import { COMPLEXITY_MARKET_WORDS, computeBaseProsperity, deriveEconomicComplexity, deriveProsperityLabels, standingBaseProsperity, deriveEconomicSituationDesc } from './prosperity.js';
import { nativeSemanticName } from '../../domain/content/customContentSemanticAuthority.js';
import { resolveNativeEconomicInputs } from './nativeEconomicInputs.js';
import { applyFinishedGoodsDemandWithOwnership, applySubsistenceTradeBoundary,
  deriveEarlyTradeOwnership, normalizeFinalTradeLists, restoreStageFiveTrade } from './customTradeEndpointIntegration.js';
import { resolveGenerationContentProfile } from '../../domain/generationContentProfile.js';
import { hasWaterAccessInstitution } from '../../domain/spatial/seaLanes.js';
import { resourceShortageImport } from '../../domain/resourceSemantics.js';
import { dropExportsImportedShort } from './exportsImportedShort.js'; // BAR3-CLOSE-SWEEP-B (f): moved verbatim to its leaf
import { resolveGenerationWorldLaw } from '../generationContext.js';
import { applyNeighbourEconomicBias } from './neighbourEconomicBias.js';
import { isTradeRouteDisconnected } from '../../domain/tradeRouteSemantics.js';
import { minorRoutesReach } from '../../domain/facts/tradeReach.js'; // BAR6-RECORD (c): isolated with a minor route is a poor road
/** BAR6-RECORD (c): the isolated need where a poor road still reaches (`minorRoutesReach`); read by `viability.js`'s Outlook line. */
export const POOR_ROAD_SUPPLY_LINE = 'Poor road: supplies come in irregularly by minor routes.'; // under the Services row's 70-character clip
import { hasLocalAgriculturalSupply } from './localSupplyEvidence.js';
import { generateFoodSecurity } from '../foodGenerator.js'; import { defenseFactsOf } from '../../domain/defense/defenseFacts.js'; import { arcaneGuildHouseStands } from '../../domain/facts/magic.js'; import { criminalIncomeDesc, criminalIncomeFlags, criminalIncomeLabel } from '../../domain/criminalIncome.js'; // F1: one line, the file sits at its line cap (THE CLOSE: the cure's label rule rides this line in namesSmugglingHouse's place)
import { goodsHeldByFoodRecord } from './foodBalance.js'; import { housesNotWithheld, storedStapleOf } from '../stapleOf.js'; import { worksStapleOf } from '../../data/institutionalCatalog.js'; // STAPLE BUILD 8, K7
import { liveMaterialFor } from './localMaterials.js'; import { hasMarketInstitution } from '../../domain/facts/market.js'; import { struckFrom } from '../../domain/facts/passingHere.js';
import { GRAIN_OWN_FIELDS_LINE, GRAIN_SURPLUS_LINE, LOCAL_COAL_LINE, LOCAL_COAL_SOLD_LINE, FORGE_HOUSE_WORDS, ALCHEMY_TRADE_LINE, ALCHEMIST_SUPPLEMENTS_LINE, GRAIN_BOUGHT_LINE, WOOL_LOCAL_LINE, WOOL_BOUGHT_LINE, LOCAL_ORE_LINE, IRON_IMPORTED_LINE, FISH_EXPORT_LINE, QUARRY_LINE, MASONS_LINE, TIMBER_LINE, TIMBER_BOUGHT_LINE, trueIncomeDesc, houseOfWorkLine, keepRowsThePageBearsOut, shareIncomeRows, OWN_HARVEST_LINE, PILGRIM_HOUSE_WORDS } from './incomeLineSiblings.js'; import { offersFoodSurplus } from '../../domain/foodSurplus.js';


export const generateEconomicState = (tier, institutions, tradeRoute, goodsToggles = {}, config = {}, cultureKeys = undefined, stapleWithheld = undefined, seed = undefined, passing = undefined) => { const drawnRoster = stapleWithheld?.length ? [...institutions, ...stapleWithheld] : institutions; // STAPLE BUILD 6: `stapleWithheld`, the rows the staple withheld as the draw gave them; the food writer and the standing read the roster as drawn (A TOWN IS NOT POORER FOR A HOUSE ITS STAPLE DOES NOT NEED) // STAPLE BUILD 5, U5's second cut: `cultureKeys`, a blend's two culture keys, handed to the food writer whose record is stored (`_keptFoodSec`), for the staple's mix
  if (seed != null) config = { ...config, _fortuneSeed: seed }; // the harvest's luck is the seed's (foodGenerator.js)
  // `tradeRoute` is this generator's own resolved-route argument and is the
  // authority for every route question asked below, world law included. The
  // pipeline's effective config repeats it, but a direct caller's config need
  // not — without this the law would fall back to 'road' and a port settlement
  // would silently lose its customs income (docs/GENERATION_CONTRACTS.md §1).
  const generationWorldLaw = resolveGenerationWorldLaw(null, config, { tradeRoute });
  const generatedContentProfile =
    generationWorldLaw.generationContentProfile
    || resolveGenerationContentProfile(config);
  // The resolved roster is temporarily a mixed string array. Strip the labels
  // whose adjacent provenance says "custom" before any native resource-name
  // heuristic sees it. Authored custom effects enter through registered
  // fields and reviewed supply chains, never by impersonating a catalog key.
  const {
    institutionNames: instNames,
    institutionNamesLower: instNamesLower,
    nearbyResources: nativeNearbyResources,
    depletedResources: nativeDepletedResources,
    availableResources: nativeAvailableResources,
    resourceConfig: nativeResourceConfig,
  } = resolveNativeEconomicInputs(config, institutions);
  const hasInst = (...keywords) => keywords.some((keyword) => instNames.some((name) => name.toLowerCase().includes(keyword))),
    ecoPriorities = getPriorities(config),
    // ⛔⛔ RAW ROSTER, STAMPED ONCE (`compound:` at :883), NEVER RECOMPUTED ON ADVANCE.
    // `getInstFlags` -> `getInstitutionNames` maps `nativeSemanticNames(institutions)`
    // (priorityHelpers.js :: getInstitutionNames), NOT `liveInstitutions()` — so a ruined courthouse still
    // sets `hasCourtSystem` and a ruined prison still sets `hasPrison`, forever.
    // Measured (city seed `civic-probe`): ruin the 4 civic rows, live roster 46 -> 42, a
    // recompute over `liveInstitutions()` gives false/false, the STAMP still reads
    // true/true — and DS-DEF-2 row 3 keys on exactly that pair, so a town whose court is
    // rubble asserts a full legal chain. ⛔ LT40 car 6 REPORTS AND CURES NOTHING: both
    // cures (recompute at read, re-derive at advance) move output on every ruined town,
    // are owner-gated, and these flags also feed prosperity, safety, services, NPCs and
    // power. Trace, pricing, the §708.7 rule: docs/ENGINE_DEFECT_DISPOSITIONS.md §4.
    ecoInstFlags = getInstFlags(config, institutions),
    ecoStressFlags = getStressFlags(config, institutions),
    safetyProfile = generateSafetyProfile(config, tier, institutions),
    incomeBuild = [];
  ['thorp', 'hamlet', 'village'].includes(tier)
    ? incomeBuild.push(hasInst("lord's steward", "lord's reeve") // TAIL-DEFECON-2 (D10): rents and tenants only where a lord's man stands
      ? { source: 'Agricultural Rents', percentage: 65, desc: 'Payments in kind or coin from tenant farmers.' }
      : { source: 'Harvest', percentage: 65, desc: OWN_HARVEST_LINE })
    : tier === 'town' &&
      !hasInst('market square', 'weekly market', 'daily market') &&
      incomeBuild.push({
        source: 'Agricultural Rents',
        percentage: 30,
        desc: 'Rents from farms in the country around. With no large market here, they still count for a lot.',
      });
  const isIsolated = isTradeRouteDisconnected(tradeRoute);
  const isolatedMagicTrade = isIsolated && hasTeleportationInfra(institutions, config);
  const trulyIsolated = isIsolated && !isolatedMagicTrade;
  const magicRevenueScale = isolatedMagicTrade ? 0.4 : 1;
  // Subsistence gate: isolated thorp/hamlet/village produce for themselves only
  const SUBSISTENCE_TIERS_ECO = ['thorp', 'hamlet', 'village'];
  const isSubsistenceOnly = isIsolated && SUBSISTENCE_TIERS_ECO.includes(tier) && !isolatedMagicTrade;
  // ── Market taxes / magical trade revenue — scaled by market institution tier ──
  // COHERENCE-AGREE-3 (REVIEW-AGREE F9): whether a market stands is the market home's answer; the names below
  // say only which kind of market it is (district, daily, weekly), and so the size of its revenue.
  const hasMarketHome = hasMarketInstitution(institutions);
  if (!trulyIsolated && hasMarketHome && hasInst('district market', 'multiple market')) {
    incomeBuild.push({
      source: isolatedMagicTrade ? 'Magical Trade Revenue' : 'Market Taxes',
      percentage: Math.round(45 * magicRevenueScale),
      desc: 'Duties on goods sold in each district, one of the largest sources of public money.',
    });
  } else if (!trulyIsolated && hasMarketHome && hasInst('daily market')) {
    incomeBuild.push({
      source: isolatedMagicTrade ? 'Magical Trade Revenue' : 'Market Taxes',
      percentage: Math.round(35 * magicRevenueScale),
      desc: isolatedMagicTrade
        ? 'Goods come and go by teleportation, and each load pays a small fee and an arcane duty.'
        : 'Tolls and stall fees at the daily market, and charges for checking weights and measures.',
    });
  } else if (!trulyIsolated && hasMarketHome && hasInst('market square', 'weekly market', 'annual fair')) {
    incomeBuild.push({
      source: isolatedMagicTrade ? 'Magical Trade Revenue' : 'Market Taxes',
      percentage: Math.round(22 * magicRevenueScale),
      desc: isolatedMagicTrade
        ? 'Small fees and arcane duties on goods moved by magic.'
        : 'Market day stall fees, and a toll on goods brought into the market.',
    });
  }

  // ── Guild licensing / fees ──
  if (!trulyIsolated && hasInst('craft guilds (100', 'merchant guilds (50')) {
    incomeBuild.push({
      source: 'Guild Licensing',
      percentage: 28,
      desc: 'Every trade and craft needs a licence, and guilds pay for charters and inspections as well.',
    });
  } else if (!trulyIsolated && hasInst('guild')) {
    incomeBuild.push({
      source: 'Guild Fees',
      percentage: 18,
      desc: 'Licence fees paid once a year, and fines for breaking guild rules.',
    });
  }

  // ── Port duties / river tolls ──
  // Port Duties keys on port institutions the catalog actually generates:
  // 'Docks/port facilities', "Harbour master's office", 'Shipyard'.
  // 'docks/port' (not bare 'dock') so 'Airship docking' never reads as a
  // harbour; 'shipyard' must not match 'River boatyard'.
  const passed = passedHere(tradeRoute); // nobody lands, loads or pays a toll where no road and no ship comes: the two chains' own test (round 2 of 2026-12-25)
  if (
    passed && generationWorldLaw.supportsMaritime()
    && hasInst('docks/port', 'harbour master', 'shipyard')
  ) {
    incomeBuild.push({
      source: 'Port Duties',
      percentage: 35,
      desc: 'Ships pay to anchor, and everything landed or loaded is inspected and taxed.',
    });
  } else if (
    passed && generationWorldLaw.supportsRiverTrade()
    && hasInst('docks/port', 'port facilit', 'harbour master')
  ) {
    incomeBuild.push({
      source: 'River Tolls',
      percentage: 20,
      desc: 'Tolls on river traffic, dock fees, and ferry rights.',
    });
  }

  // ── Financial services / banking fees ──
  if (hasInst('banking district', 'stock exchange')) {
    incomeBuild.push({
      source: 'Financial Services',
      percentage: 22,
      desc: 'Taxes on the banks, and on the payments and letters of credit that pass through them.',
    });
  } else if (hasInst('banking house', 'money changer')) {
    incomeBuild.push({
      source: 'Banking Fees',
      percentage: 14,
      desc: 'Interest on loans, commission on money changed, and charges for safekeeping.',
    });
  }

  // ── Property rents — gated on the tier having built trade-route features ──
  if (getTradeRouteFeatures(tier)) {
    const propertyRentPct = tier === 'metropolis' ? 18 : tier === 'city' ? 14 : 10;
    incomeBuild.push({
      source: 'Property Rents',
      percentage: propertyRentPct,
      desc: `Ground rents on public buildings, stalls, and house plots ${defenseFactsOf({ institutions }).hasWalls ? 'within the walls' : `in the ${tier}`}.`, // F1: walls only where they stand
    });
  }
  // ── Court fees & fines ──
  const defenceHome = defenseFactsOf({ institutions }); // COHERENCE-AGREE-3 (STOP 2 b): the court's and the gate's narrower facts
  if (defenceHome.hasCourthouse) {
    incomeBuild.push({
      source: 'Court Fees & Fines',
      percentage: 10,
      desc: 'Fines, and fees for bringing a case or having a document drawn up and certified.',
    });
  }

  // ── Toll revenue / gate tolls ──
  const takesTolls = tollTakenHere({ institutions }); // a toll needs somebody to take it, as the toll chain asks (round 2 of 2026-12-25)
  const tollRow = incomeBuild.some((row) => row.source === 'Port Duties' || row.source === 'River Tolls');
  const passHere = tradeRoute === 'mountain_pass' || nativeAvailableResources.includes('defended_pass');
  if (tradeRoute === 'crossroads' && takesTolls) {
    incomeBuild.push({
      source: 'Toll Revenue',
      percentage: 20,
      desc: 'Tolls taken on the roads that cross here.',
    });
  } else if (!trulyIsolated && tradeRoute === 'road' && defenceHome.hasTollGate) {
    incomeBuild.push({
      source: 'Gate Tolls',
      percentage: 10,
      desc: speakTierNoun('Entry and exit tolls collected at the town gates from merchants and travellers.', tierNounFor(tier)),
    });
  } else if (takesTolls && !tollRow && (tradeRoute === 'port' || tradeRoute === 'river')) {
    // by the water with no docks of its own: the row opens by the toll chain's own test, under the name of the route
    incomeBuild.push(tradeRoute === 'port'
      ? { source: 'Port Duties', percentage: 20, desc: 'Duties on the goods that are landed and loaded here.' }
      : { source: 'River Tolls', percentage: 20, desc: 'Tolls on the boats and the goods that pass on the river.' });
  } else if (passed && passHere && !tollRow && (takesTolls || defenceHome.hasGarrison)) {
    incomeBuild.push({
      source: 'Toll Revenue',
      percentage: 20,
      desc: 'Tolls taken on the road over the pass.',
    });
  }

  // ── Military levy — only where a real garrison meets a militarised priority ──
  if (hasInst('garrison', 'multiple garrison', 'professional guard') && ecoPriorities.military > 55) {
    const militaryLevy = ecoStressFlags.stateCrime
      ? {
          source: 'Military Extraction',
          percentage: 20,
          desc: 'Money and goods the garrison takes from people by force. It is not called a tax.',
        }
      : {
          source: 'Military Levy',
          percentage: 12,
          desc: 'People pay a regular levy to keep the garrison, and more in an emergency.',
        };
    incomeBuild.push(militaryLevy);
  }
  const hasReligiousInst = institutions.some(function (inst) {
    var name = nativeSemanticName(inst).toLowerCase();
    return (
      (name.includes('parish church') ||
        name.includes('cathedral') ||
        name.includes('monastery') ||
        name.includes('friary') ||
        name.includes('temple') ||
        name.includes('graveyard')) &&
      !name.startsWith('access to')
    );
  });
  // ── Church tithes / pilgrim trade — gated on real religious institutions ──
  if (ecoInstFlags.religionInfluence > 55 && hasReligiousInst) {
    if (ecoStressFlags.theocraticEconomy) {
      incomeBuild.push({
        source: 'Church Tithes & Rents',
        percentage: Math.round(ecoInstFlags.religionInfluence / 4),
        desc: 'Mandatory tithes, and rents from land the faith owns. No other income here is larger.',
      });
    } else {
      incomeBuild.push({
        source: 'Church Tithes',
        percentage: Math.round(ecoInstFlags.religionInfluence / 5),
        desc: 'Tithes, offerings, and fees for burials and sacraments, taken by the clergy here.',
      });
    }
    if (ecoInstFlags.religionInfluence > 68 && (tradeRoute === 'crossroads' || tradeRoute === 'road') && hasInst(...PILGRIM_HOUSE_WORDS)) { // D14: pilgrims come to a house of pilgrimage
      incomeBuild.push({
        source: 'Pilgrim Trade',
        percentage: Math.round(ecoInstFlags.religionInfluence / 9),
        desc: 'Offerings from pilgrims, and what they spend here on lodging, relics, and other goods.',
      });
    }
  }
  // ── Three-tier magic economy ──────────────────────────────────────────────
  // Tier thresholds scale with settlement size — small settlements need higher
  // magic density to support commercial arcane activity
  const magPri = ecoInstFlags.magicInfluence; // priorityMagic value (0-100)
  const hasAlch = hasInst('alchemist', 'herbalist', 'apothecary', 'hedge wizard');
  const hasSpell = hasInst('wizard', 'mage', 'spellcasting', 'arcane');
  const hasMagesGuild = hasInst(
    "mages' guild",
    "mages' district",
    'arcane academy',
    'academy of magic',
    "wizard's tower",
    'magical academy'
  );
  const TIER_ORDER_LOCAL = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
  const tierIdx = TIER_ORDER_LOCAL.indexOf(tier);

  if (magPri > 0) {
    // LOW: apothecary / hedge magic — alchemists, herbalists, hedge wizards
    // Available from village+ when any alchemical institution present
    if (magPri >= 15 && hasAlch && tierIdx >= 2) {
      const pct = Math.round(Math.max(4, magPri / 14));
      incomeBuild.push({
        source: magPri < 35 ? 'Herbalist & Apothecary' : 'Apothecary & Alchemy',
        percentage: pct,
        desc:
          magPri < 35
            ? ALCHEMIST_SUPPLEMENTS_LINE // UPKEEP-8: the originals print by their declared constants (incomeLineSiblings.js)
            : ALCHEMY_TRADE_LINE,
      });
    }

    // MEDIUM: commercial spellcasting — identification, divination, minor enchanting
    // Available from town+ when spellcasting institutions present
    if (magPri >= 35 && hasSpell && tierIdx >= 3) {
      const pct = Math.round(Math.max(6, magPri / 10));
      incomeBuild.push({
        source: 'Spellcasting Services',
        percentage: pct,
        desc:
          magPri < 60
            ? 'Fees for identification, divination, and small enchantments. Adventurers and merchants both pay well for magic they can rely on.'
            : 'A busy market for spell services. People pay for identification, augury, messages sent by magic, and enchanting to order.', // #11426: four services, "bring"
      });
    }

    // HIGH: arcane industry — enchanting contracts, research, magical item market
    // Available from city+ when mages' guild or academy present
    if (magPri >= 65 && hasMagesGuild && tierIdx >= 4) {
      const pct = Math.round(Math.max(10, magPri / 7));
      incomeBuild.push({
        source: ecoStressFlags.magicFillsVoid ? 'Arcane Economy' : 'Arcane Industry',
        percentage: pct,
        desc: ecoStressFlags.magicFillsVoid
          ? 'Magic does much of what trade, government, and religion do elsewhere. It pays through arcane licences, guild dues, and fees for spells.'
          : arcaneIndustryLineOf(hasInst), // UPKEEP-12 (#115): the guild's sentence only where a guild or an academy stands
      });
      // Bonus: enchanting multiplier boosts metalwork/crafts income when present
      // (represented as a cross-chain enhancement note in the existing income entries)
      if (magPri >= 75 && (hasInst('armourer') || hasInst('weaponsmith') || hasInst('jewel'))) {
        incomeBuild.push({
          source: 'Enchanted Goods Premium',
          percentage: Math.round(magPri / 18),
          desc: 'Weapons, armour, and jewellery enchanted by the arcanists here, which sell for more than plain work.',
        });
      }
    }
  }
  const tradeStreams = generateTradeIncomeStreams(
    tier, institutions, tradeRoute, goodsToggles, nativeResourceConfig, tradePassesAtForge(institutions, nativeResourceConfig, { tier, route: tradeRoute, goodsToggles, allows: generationWorldLaw.allowsGeneratedContent, passing }), // E7: the one question, asked before the income is worked
  );
  // ── Trade-derived income bonuses, security surcharges, criminal economy ──
  const incomeBonuses = tradeStreams.incomeBonuses;
  if (incomeBonuses != null) incomeBonuses.forEach((bonus) => incomeBuild.push(bonus));
  if (ecoStressFlags.merchantArmy) {
    incomeBuild.push({
      source: 'Security Contracts',
      percentage: 12,
      desc: 'The guilds hire private guards and charge traders for them. In effect it is a tax on trade, paid for protection.',
    });
  }
  if (safetyProfile.blackMarketCapture > 10) {
    // Unified criminal economy income — uses raw bmc as weight so normalized % matches Shadow Economy section
    const bmc = safetyProfile.blackMarketCapture;
    // ⛔ THE LABEL RULE LIVES IN THE DOMAIN (the ledger-leak cure, unit 6d; the chair's ruling
    // LL-12, 2026-11-30). The row's `source` and its sentence are chosen from the roster's
    // criminal houses: their labels in `safetyProfile.criminalInstitutions` raise three flags
    // (a guild or thieves; a black market or underground; a smuggling house, never a front:
    // TAIL-DEFECON-2, B05884, the crime home's namesSmugglingHouse), and
    //   guild AND market       -> 'Criminal Syndicate Revenue'
    //   guild                  -> "Thieves' Guild Revenue"
    //   smuggling              -> 'Smuggling Network Revenue'
    //   none, bmc >= 20 / < 20 -> 'Shadow Economy (untaxed)' / 'Black Market Revenue'
    // and the sentence names the guild's trade, the smugglers' or the generic margins by the
    // same flags (TAIL-DEFECON-2: no criminal house, no "criminals who run them"). The gallery
    // veil judges this row at serve time by the SAME rule over the houses a reader is shown
    // (domain/display/veilWithheld.js :: withholdHiddenHousesInEconomy): a row whose label only
    // hidden houses give is withheld for that reader, unless a visible power carries the name.
    // The domain may not import src/generators (tests/lint/domainGeneratorsBoundary), so the
    // rule lives in domain/criminalIncome.js :: criminalIncomeFlags / criminalIncomeLabel /
    // criminalIncomeDesc, and this block calls it: ONE spelling (the working line's rule,
    // carried there at THE CLOSE, 2026-12-02); the line's births are byte-identical.
    //
    // This block keeps its LINE COUNT on purpose: this file's writes are cited by LINE
    // (the prose holder census cites the return object's lines), so the lines the
    // rule left are held by this note rather than closed up; the import rides line 28's one
    // shared line for the same reason. The row's key order (source, percentage, desc,
    // isCriminal) is the born order, and `criminalInstitutions` is read once, as before.
    // The weight is the raw capture share, as before; Stage 3 below normalises it.
    const crimInsts = safetyProfile.criminalInstitutions || [];
    const criminalFlags = criminalIncomeFlags(crimInsts);
    incomeBuild.push({ source: criminalIncomeLabel(criminalFlags, bmc), percentage: bmc, desc: criminalIncomeDesc(criminalFlags, bmc, crimInsts.length > 0), isCriminal: true });
  }
  if (incomeBuild.length === 0) {
    incomeBuild.push({
      source: 'Subsistence Production',
      percentage: 100,
      desc: 'People barter what they make and grow, and hardly any coin changes hands.',
    });
  }
  if (!isSubsistenceOnly) {
    // Resource trade income — only when trade routes exist
    const localProdLower = (tradeStreams.localProduction || []).map(function (good) {
        return (typeof good == 'string' ? good : good.name || '').toLowerCase();
      }),
      exportsLower = (tradeStreams.exports || []).map(function (exp) {
        return (typeof exp == 'object' ? exp.product || exp.chain || '' : exp || '').toLowerCase();
      }),
      hasInstNamed = function (keyword) {
        return institutions.some(function (inst) {
          return nativeSemanticName(inst).toLowerCase().includes(keyword);
        });
      },
      hasIncomeSource = function (keyword) {
        return incomeBuild.some(function (entry) {
          return (entry.source || '').toLowerCase().includes(keyword.toLowerCase());
        });
      },
      nearbyResources = nativeAvailableResources,
      hasNearbyResource = function () {
        var keywords = [].slice.call(arguments);
        return nearbyResources.some(function (res) {
          return keywords.some(function (kw) {
            return res.includes(kw);
          });
        });
      };
    // Each resource stream is an independent gate; earlier pushes are visible to
    // later hasIncomeSource() checks, so the evaluation order is load-bearing.
    if (
      (localProdLower.some(function (good) {
        return good.includes('grain') || good.includes('wheat') || good.includes('rye') || good.includes('barley');
      }) ||
        exportsLower.some(function (exp) {
          return exp.includes('grain') || exp.includes('cereal');
        })) &&
      !hasIncomeSource('grain') &&
      !hasIncomeSource('agricultural') && !hasIncomeSource('harvest') // D10: the rents row's harvest twin reads as the rents row did
    ) {
      incomeBuild.push({
        source: 'Grain Sales',
        percentage: Math.max(6, Math.round(ecoInstFlags.economyOutput / 9)),
        desc: hasNearbyResource('grain_field', 'fertile_flood') // the surplus words read the food record below (F7)
          ? GRAIN_SURPLUS_LINE
          : GRAIN_BOUGHT_LINE,
      });
    }
    if (
      (localProdLower.some(function (good) {
        return good.includes('wool') || good.includes('fleece') || good.includes('cloth') || good.includes('textile');
      }) ||
        exportsLower.some(function (exp) {
          return exp.includes('wool') || exp.includes('textile') || exp.includes('cloth');
        })) &&
      (hasInstNamed('weav') || hasInstNamed('fuller') || hasInstNamed('cloth')) &&
      !hasIncomeSource('wool') &&
      !hasIncomeSource('textile')
    ) {
      incomeBuild.push({
        source: 'Wool & Textile Trade',
        percentage: Math.max(8, Math.round(ecoInstFlags.economyOutput / 7)),
        desc: hasNearbyResource('grazing_land', 'alpine_pasture')
          ? WOOL_LOCAL_LINE
          : WOOL_BOUGHT_LINE,
      });
    }
    if (
      (hasNearbyResource('iron_deposit', 'coal_deposit', 'precious_metal') ||
        ((localProdLower.some(function (good) {
          return good.includes('iron') || good.includes('ore');
        }) ||
          exportsLower.some(function (exp) {
            return exp.includes('iron') || exp.includes('ore');
          })) &&
          hasInstNamed('smith'))) &&
      !hasIncomeSource('iron') &&
      !hasIncomeSource('metal')
    ) {
      incomeBuild.push({
        source: 'Iron & Metalwork',
        percentage: Math.max(8, Math.round(ecoInstFlags.economyOutput / 7)),
        // COHERENCE-AGREE: "local ore" only where the town has ore; coal fires the forges and is not ore. The smith's
        // ore is iron, the material table's one answer (COHERENCE-AGREE-3, F3): gold or silver alone buys its iron in.
        desc: liveMaterialFor('metals', nearbyResources)
          ? LOCAL_ORE_LINE
          : hasNearbyResource('coal_deposit')
            ? (FORGE_HOUSE_WORDS.some((w) => hasInstNamed(w)) ? LOCAL_COAL_LINE : LOCAL_COAL_SOLD_LINE) // declared in incomeLineSiblings.js (F13; COHERENCE-AGREE-8 T3: the twin where no forge house stands)
            : IRON_IMPORTED_LINE,
      });
    }
    // Timber income. Old needles 'forest_access'/'timber_rights' matched no
    // catalog key (hasNearbyResource is a substring test over real resource
    // keys) → only managed_forest ever fired; 'timber' catches all timber
    // resources (mountain_timber, shipbuilding_timber, timber).
    if (
      hasNearbyResource('managed_forest', 'timber') &&
      !hasIncomeSource('timber') &&
      !hasIncomeSource('lumber')
    ) {
      incomeBuild.push({
        source: 'Timber Trade',
        percentage: Math.max(7, Math.round(ecoInstFlags.economyOutput / 8)),
        desc: (hasNearbyResource('managed_forest', 'shipbuilding_timber') || ['sawmill', 'lumber', 'timber', 'carpent', 'wood', 'forest'].some((w) => hasInstNamed(w))) // COHERENCE-AGREE-8 (T2): a managed or shipbuilding forest, or a wild stand a wood house works
          ? TIMBER_LINE
          : TIMBER_BOUGHT_LINE,
      });
    }
    if (
      (localProdLower.some(function (good) {
        return good.includes('fish') || good.includes('herring') || good.includes('cod') || good.includes('salt');
      }) ||
        exportsLower.some(function (exp) {
          return exp.includes('fish') || exp.includes('herring');
        })) &&
      !hasIncomeSource('fish') &&
      // A-11: a catch lands only from water — the world law's, or a fishing landing on the roster (not aerial docks, not inland salt).
      !hasIncomeSource('maritime') && (generationWorldLaw.portKind !== 'none' || hasWaterAccessInstitution((institutions || []).filter((i) => /\bfish/i.test(nativeSemanticName(i) || ''))))
    ) {
      incomeBuild.push({
        source: generationWorldLaw.supportsMaritime()
          ? 'Fish & Maritime Produce'
          : 'Fish & Preserved Produce',
        percentage: Math.max(8, Math.round(ecoInstFlags.economyOutput / 8)),
        desc: FISH_EXPORT_LINE,
      });
    }
    if (
      (localProdLower.some(function (good) {
        return good.includes('stone') || good.includes('granite') || good.includes('marble') || good.includes('limestone');
      }) ||
        exportsLower.some(function (exp) {
          return exp.includes('stone') || exp.includes('quarry');
        })) &&
      !hasIncomeSource('stone') &&
      !hasIncomeSource('quarry')
    ) {
      incomeBuild.push({
        source: 'Stone Quarrying',
        percentage: Math.max(6, Math.round(ecoInstFlags.economyOutput / 10)),
        desc: hasNearbyResource('stone_quarry') // COHERENCE-AGREE: a gem deposit is not a quarry of dressed stone
          ? QUARRY_LINE
          : MASONS_LINE,
      });
    }
    const ownGoodLine = (/** @type {string} */ good) => ({
      source: good + ' Trade',
      percentage: Math.max(5, Math.round(ecoInstFlags.economyOutput / 12)),
      desc: 'Money from the sale of local ' + good.toLowerCase() + ' to merchants and nearby settlements.',
    });
    const earnsAlready = (/** @type {string} */ good) => incomeBuild.some((entry) => (entry.source || '').toLowerCase().includes(good.toLowerCase()));
    // Custom goods the caller has force-toggled on — one income line each.
    if (goodsToggles && Object.keys(goodsToggles).length > 0) {
      const goodTogglePattern = /_good_(.+)$/;
      Object.entries(goodsToggles).forEach(function (entry) {
        const match = entry[0].match(goodTogglePattern);
        if (!match || !entry[1].force || excludedHere(goodsToggles, tier, match[1])) return;
        const goodName = match[1];
        if (!hasIncomeSource(goodName) && !earnsAlready(goodName)) incomeBuild.push(ownGoodLine(goodName));
      });
    }
    // The exports the maker added earn too, one line each, but for those they took out again.
    const madeGoods = /** @type {{ exports?: unknown[], removed?: unknown[] }} */ (config.customTradeGoods || {});
    const takenOut = new Set(struckFrom(madeGoods, 'exports').map((label) => label.toLowerCase()));
    for (const good of (madeGoods.exports || []).map(String)) {
      if (!takenOut.has(good.toLowerCase()) && !earnsAlready(good)) incomeBuild.push(ownGoodLine(good));
    }
  } { const work = houseOfWorkLine(tier, incomeBuild, instNamesLower, (config.stressTypes || []).includes('under_siege')); if (work) incomeBuild.push(work); } // #93 (UPKEEP-8): a small place's house of work earns too. ── Stage 3: Income normalization ──
  const incomeMultiplier = priorityToMultiplier(ecoInstFlags.economyOutput);
  const incomeWeighted = incomeBuild.map((entry) => ({ ...entry, weight: entry.percentage * incomeMultiplier }));
  // ONE SHADOW FIGURE (TAIL-DEFECON-5, ruling R2): the criminal row is held at the capture it was pushed with (`shareIncomeRows`).
  const incomeNormalized = incomeWeighted.map((entry) => ({ ...entry, priorityNote: null }));
  shareIncomeRows(incomeNormalized, Math.max(0, Math.min(100, Math.round(incomeWeighted.find((entry) => 'isCriminal' in entry && entry.isCriminal)?.percentage ?? 0))));
  const stressTypes = config.stressTypes || [];
  // The pre-chain trade lists (necessity imports, the stress-shaped exports and imports, the goods toggles):
  // economy/primaryTradeLists.js, extracted verbatim for the cohesion ceiling (LANDING-3).
  const { necessityImports, primaryExports, primaryImports } = buildPrimaryTradeLists({
    stressTypes, tradeStreams, tradeRoute, goodsToggles, tier,
    supportsMaritime: () => generationWorldLaw.supportsMaritime(),
  });
  const isEntrepot = tradeStreams.isEntrepot;
  const transit = tradeStreams.transit;
  const tradeDependencies = [];
  // Stage-5 ledger: what the military/slave-trade stage actually pushed, so the
  // Stage-7 chain override (which rebuilds primaryExports/primaryImports from
  // the chain pipeline) can re-seat these entries instead of discarding them.
  const stage5PushedExports = [];
  const stage5PushedImports = [];
  {
    const tierIndex = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'].indexOf(tier),
      hasInstKeyword = function (keyword) {
        return instNamesLower.some(function (name) {
          return name.includes(keyword);
        });
      },
      stressList = config.stressTypes || [],
      militaryEff = ecoInstFlags.militaryEffective || 0,
      criminalEff = ecoInstFlags.criminalEffective || 0,
      economyOut = ecoInstFlags.economyOutput || 0;
    // Military services export — village+ with a real armed institution
    if (
      tierIndex >= 2 &&
      militaryEff >= 60 &&
      (hasInstKeyword('mercenary') || hasInstKeyword('garrison') || hasInstKeyword('barracks') || hasInstKeyword('professional guard'))
    ) {
      const militaryExport =
        militaryEff >= 80
          ? 'Military services — standing army leasing, siege engineering, garrison contracts'
          : hasInstKeyword('mercenary')
            ? 'Mercenary services — trained companies available for hire'
            : 'Military services — garrison contracts and armed escort';
      if (
        !primaryExports.some(function (exp) {
          return exp.toLowerCase().includes('military') || exp.toLowerCase().includes('mercenary');
        })
      ) {
        primaryExports.push(militaryExport);
        stage5PushedExports.push(militaryExport);
      }
    }
    // Slave trade — probabilistic at town+ scale; the _rng() draw is load-bearing
    const slaveBaseChance = tierIndex >= 4 ? 0.3 : tierIndex === 3 ? 0.1 : 0;
    if (
      generatedContentProfile.boundaries.slavery === true &&
      generatedContentProfile.boundaries.human_trafficking === true &&
      slaveBaseChance > 0 &&
      !primaryExports.some(function (exp) {
        return exp.toLowerCase().includes('slave');
      })
    ) {
      const slaveBonusChance = (criminalEff > 55 ? 0.15 : 0) + (stressList.includes('occupied') ? 0.1 : 0),
        slaveChance = Math.min(slaveBaseChance + slaveBonusChance, 0.55);
      if (_rng() < slaveChance) {
        const isSlaveMarket = economyOut > 55 && hasInstKeyword('market'),
          isCaptiveSource = stressList.includes('occupied') || criminalEff > 65,
          slaveTradeLabel =
            isSlaveMarket && isCaptiveSource
              ? 'Slave trade: human trafficking, with captives sold on and people brought in as labour'
              : isSlaveMarket
                ? 'Slave labour: people bought to work on estates, in mines, and in households'
                : isCaptiveSource
                  ? 'Captive trade: war captives and debtors sold through trafficking networks'
                  : 'Slave trade: human trafficking and forced labour, legal here';
        primaryExports.push(slaveTradeLabel);
        stage5PushedExports.push(slaveTradeLabel);
        if (
          isSlaveMarket &&
          !primaryImports.some(function (imp) {
            return imp.toLowerCase().includes('slave');
          })
        ) {
          const slaveImportLabel = 'Enslaved labour: people bought from trafficking networks in the region';
          primaryImports.push(slaveImportLabel);
          stage5PushedImports.push(slaveImportLabel);
        }
      }
    }
  }
  const nearbyResourcesArr = nativeAvailableResources;
  const hasResource = (resourceKeys) => nearbyResourcesArr.some((res) => resourceKeys.some((key) => res.includes(key)));
  const stressArr = config.stressTypes || [];
  const intendedStressArr = config.intendedStressTypes || [];
  const isUnderStress =
    stressArr.includes('under_siege') ||
    intendedStressArr.includes('under_siege') ||
    (institutions || []).some(function (inst) {
      const name = nativeSemanticName(inst).toLowerCase();
      return name.includes('war council') || name.includes('siege') || name.includes('rationing');
    });
  const isIsolatedRoute = isTradeRouteDisconnected(tradeRoute);
  // Teleportation infrastructure counts as trade access — don't treat as stockpile-only
  const _hasMagicTradeForDeps = hasTeleportationInfra(institutions || [], config);
  const isEffectivelyIsolated = isIsolatedRoute && !_hasMagicTradeForDeps;
  (institutions || []).forEach(function (inst) {
    const instName = nativeSemanticName(inst),
      need = TRADE_DEPENDENCY_NEEDS[instName];
    if (
      !need ||
      hasResource(need.resources) ||
      hasLocalAgriculturalSupply(need.label, institutions || []) ||
      tradeDependencies.some(function (dep) {
        return dep.institution === instName && dep.resource === need.label;
      })
    )
      return;
    const severity = isUnderStress || isEffectivelyIsolated ? 'critical' : 'vulnerable',
      impact = isUnderStress
        ? 'Supply route severed. Operating at minimal capacity or shut down.'
        : isEffectivelyIsolated
          // BAR6-RECORD (c) (9d.isolated, the chair's direction of BRIEF-BAR6; vetoable by the owner): an isolated village
          // or larger is a poor road, not no trade: the food balance's minor routes reach it (`facts/tradeReach.js`), so
          // its need comes in irregularly and stores carry the gaps; a thorp or a hamlet off every road runs on stores.
          // SEAM-ECON item 2 (2026-11-17): the leaf is asked with this file's own wider reading of a siege (`isUnderStress`)
          ? (minorRoutesReach({ route: tradeRoute, tier, siege: isUnderStress }) ? POOR_ROAD_SUPPLY_LINE : 'No trade access: running on existing stockpiles only.')
          : _hasMagicTradeForDeps && isIsolatedRoute
            ? 'Supplied via magical trade infrastructure: teleportation imports replace road access.'
            : 'Dependent on trade routes. Siege, road closure, or blockade would impair operations.';
    tradeDependencies.push({
      institution: instName,
      category: inst.category || '',
      resource: need.label,
      detail: need.detail,
      severity: severity,
      impact: impact,
      affectedServices: need.svcs || [],
    });
  }); // ── Stage 4: Chain derivation — compute before return object ─────────────────
  const depletedResources = nativeDepletedResources;
  // FOOD-EXPORTS: the food record is written once, here, BEFORE the export writers, so every
  // chain output and export row can read it (foodBalance.js :: offersFoodSurplus). The same
  // object is handed to computeBaseProsperity below; its crop-fortune draw is a label-keyed
  // fork (food.cropFortune), so writing it earlier moves no other stream.
  const _foodSec = generateFoodSecurity(tier, drawnRoster, { ...config, tradeRouteAccess: tradeRoute }); // STAPLE BUILD 6: the roster as drawn
  const _foodRecord = _foodSec?.foodRecord ?? null;
  // COHERENCE-AGREE-3 (F7): "surplus" only where the food record holds one; otherwise the declared twin.
  for (const entry of incomeNormalized) if (entry.desc === GRAIN_SURPLUS_LINE && !offersFoodSurplus(_foodRecord)) entry.desc = GRAIN_OWN_FIELDS_LINE;
  const activeChainsList = computeActiveChains(
    institutions || [],
    nativeNearbyResources,
    tier,
    tradeRoute,
    tradeDependencies,
    depletedResources,
    // Effective magic dial: a dead-magic world is 0 regardless of the slider
    // (mirrors magicLedger) — gates druid/divine/arcane/alchemy substitution.
    config.magicExists === false ? 0 : (config.priorityMagic ?? 50), /** @type {{ need?: string }} */ (storedStapleOf(_foodRecord)).need === 'substitute' ? [] : (stapleWithheld || []), passing, /** @type {{ _chainsHeld?: string[] }} */ (config)._chainsHeld, // STAPLE BUILD 9, K3 (N-41 point 3 (b)): a place that lives on a grain it works at home hands in the rows its staple withheld
  ).map(chain => (stapleWithheld?.length ? { ...chain, processingInstitutions: housesNotWithheld(chain.processingInstitutions, stapleWithheld, institutions, worksStapleOf) } : chain)).map(chain => { // STAPLE BUILD 8, K7 (N-33 point 2 (g)): NO STORED LIST OF A CHAIN'S HOUSES NAMES A WITHHELD HOUSE
    const outputs = goodsHeldByFoodRecord(chain.outputs || [], _foodRecord)
      .filter(generationWorldLaw.allowsGeneratedContent);
    return outputs.length === (chain.outputs || []).length
      ? chain
      : { ...chain, outputs };
  }).filter(chain => generationWorldLaw.allowsGeneratedContent(chain.label)); const goodsTerm = !hasGoodsAccount(config) ? null : goodsAtSeam({ tier, institutions, roster: drawnRoster, config: { ...config, tradeRouteAccess: tradeRoute }, foodSecurity: _foodSec, activeChains: activeChainsList }); // what each line lacks and what the trade is worth to the place, by the account of goods
  const chainStresses = (config.stressTypes || []).concat(config.intendedStressTypes || []);
  const chainExports = deriveExportsFromChains(
    activeChainsList,
    nativeNearbyResources,
    tier,
    tradeRoute,
    chainStresses,
    goodsToggles,
    depletedResources,
    institutions || [],
    generationWorldLaw,
    _foodRecord,
  );
  const _hasMagicTrade = hasTeleportationInfra(institutions || [], config);
  const chainImports = deriveImportsFromChains(
    activeChainsList,
    nativeAvailableResources,
    tier,
    tradeRoute,
    necessityImports,
    _hasMagicTrade
  );
  const chainLocalProd = deriveLocalProductionFromChains(
    activeChainsList,
    nativeNearbyResources,
    depletedResources,
    institutions || [], // TAIL-DEFECON-C (C1-A): the made list asks this town's own houses
    config?.terrainType || null, // TAIL-DEFECON-C-3 (D30 (b)): a gathered good asks the record's own exploitation
  );
  const instServices = keepServicesKnownAbroad(deriveInstitutionalServices(institutions || []), seed); // a place is known abroad for three of its services at most
  const serviceExports = deriveServiceExports(instServices, goodsOnlyRefusedChainsMake(activeChainsList)); // COHERENCE-AGREE-8 (F2's fifth writer): the services ask the leaf too

  // Depleted resources at town+ scale: settlement needs to import what it can no longer
  // produce in sufficient quantity — local exhaustion triggers trade dependency
  const TIER_DEPLETED_IMPORT_THRESHOLD = ['town', 'city', 'metropolis'];
  if (depletedResources.length > 0 && TIER_DEPLETED_IMPORT_THRESHOLD.includes(tier)) {
    depletedResources.forEach((res) => {
      const importLabel = resourceShortageImport(res);
      if (importLabel && !chainImports.includes(importLabel)) {
        chainImports.push(importLabel);
      }
    });
  }

  // Finished-goods demand joins source ownership before the flat-list merge.
  const {
    nativeTradeCandidates,
    customDemandProjection,
  } = applyFinishedGoodsDemandWithOwnership({
    tier, tradeRoute, institutions,
    nearbyResources: nativeAvailableResources,
    chainExports, chainImports, refusedOnly: goodsOnlyRefusedChainsMake(activeChainsList), // COHERENCE-AGREE-6 (F2): the export bonus reads the one predicate (domain/chainYield.js)
  });
  // Override heuristic arrays with chain-derived values (clean mutation — before return)
  primaryExports.length = 0;
  chainExports.forEach((exp) => primaryExports.push(exp));
  serviceExports.forEach((exp) => {
    if (!primaryExports.includes(exp)) primaryExports.push(exp);
  });
  nativeTradeCandidates.exports.push(...serviceExports);
  // TOGGLES (b): a good the goods panel excludes leaves the exports the service exports and the finished-goods bonus joined after deriveExportsFromChains struck it (its one predicate; no toggle, no work).
  for (const [key, val] of Object.entries(goodsToggles || {})) {
    for (const list of [primaryExports, nativeTradeCandidates.exports]) list.splice(0, list.length, ...strikeExcludedGood(list, key, val));
  }
  primaryImports.length = 0;
  chainImports.forEach((imp) => primaryImports.push(imp));
  // Re-seat pre-chain military/slave-trade streams without touching RNG.
  restoreStageFiveTrade({
    primaryExports, primaryImports, nativeTradeCandidates,
    stageFiveExports: stage5PushedExports,
    stageFiveImports: stage5PushedImports,
  });
  // ── Isolated thorp/hamlet: subsistence economy — no imports or exports ────
  // These settlements have no trade route and cannot participate in external trade.
  // Their economy is purely self-contained subsistence. Clear all trade goods.
  const _isSubsistenceIsolated = applySubsistenceTradeBoundary({
    tier, tradeRoute, primaryExports, primaryImports,
    activeChains: activeChainsList,
    localProduction: tradeStreams.localProduction,
    chainLocalProduction: chainLocalProd,
    hasMagicTrade: _hasMagicTrade,
  });
  const activeChains = activeChainsList;
  // Relationship bias is the last authored export writer before canonical
  // subsumption and ownership projection.
  applyNeighbourEconomicBias({
    bias: config._neighbourEconBias || {},
    mode: config._neighbourEconMode || 'independent',
    isSubsistenceIsolated: _isSubsistenceIsolated,
    primaryExports,
    nativeTradeCandidates,
  });

  // ── Trade-goods subsumption ──────────────────────────────────────────────
  // Several label vocabularies feed re/q (chain outputs, tier structural
  // imports, necessity imports, depleted-resource labels, demand-gap labels)
  // and dedupe only on exact strings — so "Grain" and "Bulk grain and
  // foodstuffs" coexist. Collapse each list to one entry per canonical good,
  // then drop exports the settlement simultaneously imports (transit
  // re-exports excepted). Runs after every writer above; economyReconcilePass
  // re-applies it after later passes append imports (factionCorrelationPass's
  // applySubsumption is INSTITUTION subsumption, not this).
  normalizeFinalTradeLists(primaryExports, primaryImports, tradeStreams.localProduction); dropExportsImportedShort(primaryExports, primaryImports, depletedResources); seatForcedExports(primaryExports, goodsToggles, tier); // row 321: a good the maker forced is always exported. BAR3-DEFECON-2 (the chair's word, 21:27 UTC): no good both brought in as a shortage and sent out
  sayHowLittleGrain(primaryImports, _foodSec?.foodRecord); // COHERENCE-AGREE: the import list tells the food record's story
  // Keep exact owners sparse so vanilla economies remain byte-identical.
  const earlyTradeOwnership = deriveEarlyTradeOwnership({
    primaryExports, primaryImports, nativeTradeCandidates,
    customTradeEndpoints: customDemandProjection.customTradeEndpoints,
  });
  // Sort income sources by percentage desc, then by CODEPOINT source order (NOT
  // localeCompare) — this list is persisted in the settlement, so the tiebreak
  // must resolve identically across devices/locales — must be LAST
  keepRowsThePageBearsOut(incomeNormalized, { roster: instNamesLower, ground: nativeAvailableResources, exports: primaryExports }); // UPKEEP-16 (o re-ruled, D): an income row is borne out by the page
  incomeNormalized.sort((a, b) => b.percentage - a.percentage || compareCodepoint(a.source, b.source));
  for (const entry of incomeNormalized) entry.desc = trueIncomeDesc(entry.desc, { roster: instNamesLower, besieged: stressArr.includes('under_siege'), imports: primaryImports, exports: primaryExports, chains: activeChainsList, top: entry === incomeNormalized[0], source: entry.source, managedForest: hasResource(['managed_forest']) || (hasResource(['shipbuilding_timber']) && hasInst('woodcutter')), grainFailed: _foodRecord?.failedSource === 'grain', fishFailed: _foodRecord?.failedSource === 'fish', fisheryExhausted: depletedResources.some((r) => /fish/.test(r)) && !hasResource(['fish']) }); // UPKEEP-8: each income line says only what the finished record holds
  const { label: baseProsperity } = computeBaseProsperity(
    tier,
    tradeRoute,
    drawnRoster, // STAPLE BUILD 6: the roster as drawn
    config,
    drawnRoster === institutions ? instNames : resolveNativeEconomicInputs(config, drawnRoster).institutionNames, // STAPLE BUILD 6: its names
    incomeNormalized,
    _foodSec, goodsTerm,
  );
  const { prosperity, prosperityStanding } = deriveProsperityLabels(baseProsperity, standingBaseProsperity(tier, tradeRoute, drawnRoster, config, drawnRoster === institutions ? instNames : resolveNativeEconomicInputs(config, drawnRoster).institutionNames, incomeNormalized, goodsTerm), config, drawnRoster); dropLuxuryWhereNoCoin(primaryImports, prosperity, tier); // COHERENCE-UPKEEP-5 (R3): beside the printed label, the label with no crisis in force, the one draw replayed
  // TAIL-DEFECON-4 (03703, X9 03932): a trade that 'thrives' and 'draws customers from surrounding settlements' is not
  // said of a place whose own label is Subsistence, Struggling or Poor; it keeps the alchemist's existing plain line.
  // The label is derived AFTER trueIncomeDesc (above), and nothing between reads a desc. No draw.
  if (['Subsistence', 'Struggling', 'Poor'].includes(prosperity)) for (const entry of incomeNormalized) if (entry.desc === ALCHEMY_TRADE_LINE) entry.desc = ALCHEMIST_SUPPLEMENTS_LINE;
  // COHERENCE-UPKEEP (ruling 7): the guard assessment says what the place can pay for its hired force. Since
  // COHERENCE-UPKEEP-6 (the chair's ruling A) that is written AFTER the defence profile, which it reads
  // (steps/assembleSettlement.js, beside generateDefenseProfile): one home for pay on every surface.
  // COHERENCE-UPKEEP (ruling 6): the stores are laid by at the label's share, at the stores' writer,
  // AFTER prosperity (which read the full-granary record above and reads no months). The writer's
  // only draw is a label-keyed fork, so this second call draws the same crop fortune and moves no
  // stream; every storage field (the months, the note, the resilience) follows the kept months.
  const _keptFoodSec = generateFoodSecurity(
    tier, drawnRoster, { ...config, tradeRouteAccess: tradeRoute }, boughtShare('stores', keepOf(prosperityStanding)), cultureKeys, stapleWithheld, // STAPLE BUILD 8, K9: the rows the staple withheld, for the foodways sentence; STAPLE BUILD 6: the roster as drawn; R3: laid by at the standing label's share
  );
  return {
      tier: tier,
      prosperity, prosperityStanding, // R3: the standing label sits beside the printed one
      situationDesc: deriveEconomicSituationDesc(
        config,
        tier,
        institutions,
        _keptFoodSec,
        prosperity, // COHERENCE-AGREE-3 (F11): the trade line reads the label printed beside it
      ),
      incomeSources: incomeNormalized,
      primaryExports: primaryExports,
      primaryImports: primaryImports,
      ...(earlyTradeOwnership || {}),
      transit: transit,
      isEntrepot: isEntrepot,
      localProduction: tradeStreams.localProduction,
      necessityImports: necessityImports,
      tradeAccess: tradeRoute,
      priorities: ecoPriorities,
      compound: ecoInstFlags,
      safetyProfile: safetyProfile,
      tradeDependencies: tradeDependencies,
      institutionalServices: instServices,
      activeChains: activeChains,
      foodSecurity: _keptFoodSec,
      economicComplexity: deriveEconomicComplexity(
        tier,
        incomeNormalized.length,
        primaryExports.length,
        hasInst(...COMPLEXITY_MARKET_WORDS),
        _foodSec?.foodRecord ?? null, incomeNormalized,
      ),
    };
};
import { speakTierNoun } from '../../domain/display/stateProse/stateProseKernel.js'; import { tierNounFor } from '../../domain/display/stateProse/weaveBlock.js'; // at the END on purpose: this file's writes are cited by LINE; the Gate Tolls line speaks the tier noun (lane TIER-NOUN-POOLS, tests/generators/tierNounPoolDraws.test.js)
import { buildPrimaryTradeLists, dropLuxuryWhereNoCoin, keepServicesKnownAbroad, sayHowLittleGrain } from './primaryTradeLists.js'; // at the END for the same reason: the pre-chain trade lists, extracted for the cohesion ceiling (LANDING-3)
import { excludedHere, seatForcedExports } from './forcedExports.js'; // at the END for the same reason
import { keepOf, boughtShare } from '../../domain/facts/keep.js'; import { hasGoodsAccount } from '../../domain/fortune/fortuneLaw.js'; import { goodsAtSeam } from './goodsAtSeam.js';
import { goodsOnlyRefusedChainsMake } from '../../domain/chainYield.js'; // at the END for the same reason: COHERENCE-AGREE-6 (F2), the export bonus asks the one predicate

// UPKEEP-12 (#115, the chair's step 3): an income line that names a house reads the roster. The Arcane Industry gate
// admits a wizard's tower alone; the line's second sentence (the guild's) prints only where a mages' guild or an academy
// stands, and a tower alone prints the first sentence of the same line. At the END of the file so no cited line moves.
const ARCANE_INDUSTRY_LINE = "Enchanting contracts, paid magical research, and licences for practitioners. Part of it goes into the public purse.";
/** @param {(...names: string[]) => boolean} hasInst the roster's own name test @returns {string} */
function arcaneIndustryLineOf(hasInst) {
  return arcaneGuildHouseStands(hasInst) // TAIL-CLOSE-SRC-3: the magic home's arcane houses (`facts/magic.js`)
    ? ARCANE_INDUSTRY_LINE : ARCANE_INDUSTRY_LINE.slice(0, ARCANE_INDUSTRY_LINE.indexOf('.') + 1);
}
