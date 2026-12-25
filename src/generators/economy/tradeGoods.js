/**
 * economy/tradeGoods.js — trade-goods streams: local commodities, necessity imports, entrepot detection, tier export/upgrade goods, and salt-preservation classification.
 */

import { random as _rng } from '../../kernel/rngContext.js';
import { customDeps as _customDeps } from '../../lib/dependencyEngine.js';
import { COMMODITY_CATEGORY_MAP, GOODS_CATEGORIES, GOODS_MODIFIERS_BY_TIER } from '../../data/goods/chains.js';
import { RESOURCE_DATA } from '../../data/goods/identity.js';
import { TIER_ORDER } from '../../data/constants.js';
import { tradeRouteTier, routeMakesEntrepot } from '../../domain/tradeRouteSemantics.js'; // B1(i)c: the entrepot route's one home
import {
  nativeSemanticName,
  nativeSemanticNames,
} from '../../domain/content/customContentSemanticAuthority.js';
import { availableNativeResourceKeys } from '../../domain/resourceSemantics.js';
import { ENTREPOT_LINE } from './incomeLineSiblings.js';
import { stapleOfLand } from '../foodLand.js';


// deriveLocalCommodities
const deriveLocalCommodities = (nearbyResources = [], institutions = []) => {
  const instNames = nativeSemanticNames(institutions)
    .map(name => name.toLowerCase());
  const commodities = new Set();
  getCommoditiesForResources(nearbyResources).forEach((commodity) => {
    const mapped = COMMODITY_CATEGORY_MAP[commodity];
    if (mapped) commodities.add(mapped);
    commodities.add(commodity.toLowerCase());
  });
  // Institution-driven commodity bonus keywords
  if (instNames.some((n) => n.includes('mill') || n.includes('baker'))) commodities.add('flour');
  if (instNames.some((n) => n.includes('smith') || n.includes('metalwork'))) commodities.add('ironwork');
  if (instNames.some((n) => n.includes('tanner') || n.includes('leather'))) commodities.add('leather');
  if (instNames.some((n) => n.includes('weaver') || n.includes('textile'))) commodities.add('cloth');
  if (instNames.some((n) => n.includes('butcher'))) commodities.add('meat');
  if (instNames.some((n) => n.includes('carpenter') || n.includes('sawmill'))) commodities.add('lumber');
  if (instNames.some((n) => n.includes('dock') || n.includes('port') || n.includes('fishmonger')))
    commodities.add('salt');
  return [...commodities];
};


// getCommoditiesForResources
const getCommoditiesForResources = (resources = []) => {
  const commodities = new Set();
  resources.forEach((resource) => {
    const resourceData = RESOURCE_DATA[resource];
    resourceData && resourceData.commodities.forEach((commodity) => commodities.add(commodity));
  });
  return [...commodities];
};


// deriveNecessityImports
const deriveNecessityImports = (tier, route, localProduction, institutions = [], nearbyResources = [], stapleNeed = 'farmed') => {
  // Isolated settlements cannot import anything — they are self-contained by definition.
  // Return empty to avoid showing imports that contradict the "no external trade" description.
  if (route === 'isolated') return [];

  const instNames = nativeSemanticNames(institutions)
    .map(name => name.toLowerCase());
  const needed = [];
  const isPort = route === 'port';
  const isRiver = route === 'river';
  const hasSalt = nearbyResources.some(
    (r) => r.includes('salt_flat') || r.includes('salt_deposit') || r.includes('salt_mine')
  );
  if (!localProduction.includes('salt') && !isPort && !isRiver && !hasSalt) needed.push('Salt');
  if (
    !localProduction.includes('iron') &&
    !instNames.some((n) => n.includes('smith') || n.includes('metalwork')) &&
    ['city', 'metropolis'].includes(tier)
  )
    needed.push('Iron');
  if (
    stapleNeed !== 'substitute' && // STAPLE BUILD 1 U3: a place that lives on a substitute its land gives is not asked for grain
    !localProduction.includes('grain') &&
    (isPort || ['city', 'metropolis'].includes(tier)) &&
    !instNames.some((n) => n.includes('farm') || n.includes('granar'))
  )
    needed.push('Grain');
  if (
    !localProduction.includes('timber') &&
    ['city', 'metropolis'].includes(tier) &&
    !instNames.some((n) => n.includes('carpenter') || n.includes('sawmill'))
  )
    needed.push('Timber');
  return needed;
};


// standsOnHubRoute: whether the settlement can buy salt cheaply enough to sell what is preserved in it. What passes through is asked of the chains.
const standsOnHubRoute = (route, institutions = []) => {
  const instNames = nativeSemanticNames(institutions)
    .map(name => name.toLowerCase());
  return (
    routeMakesEntrepot(route) ||
    (route === 'port' && instNames.some((name) => name.includes('international trade') || name.includes('warehouse district')))
  );
};


// isSaltPreserved
export const isSaltPreserved = (goodName) =>
  SALT_PRESERVATIVES.some((keyword) => (goodName || '').toLowerCase().includes(keyword));

const hasEconomicKeyword = isSaltPreserved;


// SALT_PRESERVATIVES
const SALT_PRESERVATIVES = ['preserv', 'salted', 'pickled', 'cured', 'smoked', 'brined', 'salt fish', 'salt meat'];


// generateTradeIncomeStreams
export const generateTradeIncomeStreams = (tier, institutions = [], route = 'road', goodsToggles = {}, config = {}, passesHere = false) => {
  const nativeResources = availableNativeResourceKeys(config);
  const localProduction = deriveLocalCommodities(nativeResources, institutions);
  const necessityImports = deriveNecessityImports(
    tier,
    route,
    localProduction,
    institutions,
    nativeResources,
    stapleOfLand(tier, institutions, config, route).need, // STAPLE BUILD 1 U3: the staple's need, read of the land as the food writer reads it
  );
  const onHub = standsOnHubRoute(route, institutions);
  const isEntrepot = passesHere; // E7: a trade of the passing table passes here (`computeActiveChains.js :: tradePassesAtForge`)
  const hasSaltLocal = necessityImports.some((i) => i.toLowerCase() === 'salt');
  const exports = getGoodsModifiers(tier, institutions, goodsToggles)
    .filter((item) => !necessityImports.includes(item.name))
    .filter((item) => {
      const name = typeof item === 'string' ? item : item?.name || '';
      return !(hasSaltLocal && !onHub && hasEconomicKeyword(name));
    });
  // Tier-connectivity: is this settlement plugged into a higher-tier trading
  // partner? True when a bound imported neighbour outranks it, or when it sits
  // on a major-artery route (crossroads/port) that by construction reaches
  // higher-tier hubs. This is the real isFromHigher signal that selects the
  // fromHigher/fromCityOrMetropolis/fromMetropolis upgrade-import pools.
  const _neighbourTierIdx = TIER_ORDER.indexOf(config._importedNeighbor?.tier ?? '');
  const isFromHigher = _neighbourTierIdx > TIER_ORDER.indexOf(tier) || tradeRouteTier(route) === 'major';
  const imports = getUpgradeChain(tier, route, isFromHigher, goodsToggles);
  const bonuses = [];
  if (isEntrepot && route === 'crossroads' && !['thorp', 'hamlet'].includes(tier))
    bonuses.push({
      source: 'Entrepôt Trade',
      percentage: tier === 'metropolis' ? 25 : tier === 'city' ? 20 : 18,
      desc: ENTREPOT_LINE, // its twin where no house of transit stands: incomeLineSiblings.js :: trueIncomeDesc
    });
  if (
    route === 'port'
    && institutions.some(
      institution => nativeSemanticName(institution)
        .toLowerCase()
        .includes('international trade'),
    )
  )
    bonuses.push({
      source: 'International Commerce',
      percentage: 25,
      desc: 'Revenue from international trade: licensing fees, currency exchange, and commodity brokerage.',
    });
  return {
    exports,
    imports,
    isEntrepot,
    transit: onHub && isEntrepot ? imports.filter((i) => !necessityImports.includes(i)).slice(0, 4) : [],
    incomeBonuses: bonuses,
    localProduction,
    necessityImports,
  };
};


// getGoodsModifiers
const getGoodsModifiers = (tier, institutions = [], goodsToggles = {}) => {
  const tierData = GOODS_MODIFIERS_BY_TIER[tier] || {};
  const exports = [];
  // Static catalog requirements are native semantic keys. A current custom
  // entity may share the same display label, but its mechanics must come from
  // admitted dependency fields rather than inheriting a built-in export.
  const nativeInstitutionNames = nativeSemanticNames(institutions);
  Object.entries(tierData).forEach(([goodName, spec]) => {
    const toggleKey = `${tier}_good_${goodName}`;
    // Custom-content extension: resolve `requiredInstitution` refIds
    const reqInst = spec.requiredInstitution
      ? _customDeps.resolveInstitutionRequirement(spec.requiredInstitution)
      : '';
    (goodsToggles[toggleKey] !== void 0 ? goodsToggles[toggleKey] : spec.on) &&
      ((reqInst &&
        !nativeInstitutionNames.some(
          name => name === reqInst || name.includes(reqInst),
        )) ||
        (_rng() < spec.p && exports.push(goodName)));
  });
  return exports;
};


// UPGRADE_GOODS_BY_TIER — goods available as upgrades per tier
const UPGRADE_GOODS_BY_TIER = {
  thorp: {
    basic: [
      {
        name: 'Salt',
        category: GOODS_CATEGORIES.FOOD_PROCESSED,
        on: true,
        desc: 'Food preservation',
      },
      {
        name: 'Metal tools',
        category: GOODS_CATEGORIES.MANUFACTURED,
        on: true,
        desc: 'Simple implements',
      },
      {
        name: 'Cloth',
        category: GOODS_CATEGORIES.MANUFACTURED,
        on: true,
        desc: 'Basic textiles',
      },
    ],
  },
  hamlet: {
    basic: [
      {
        name: 'Metal goods',
        category: GOODS_CATEGORIES.MANUFACTURED,
        on: true,
        desc: 'Tools, nails, horseshoes',
      },
      {
        name: 'Salt',
        category: GOODS_CATEGORIES.FOOD_PROCESSED,
        on: true,
        desc: 'Food preservation',
      },
      {
        name: 'Quality cloth',
        category: GOODS_CATEGORIES.MANUFACTURED,
        on: true,
        desc: 'Better textiles',
      },
    ],
  },
  village: {
    basic: [
      {
        name: 'Metal goods',
        category: GOODS_CATEGORIES.MANUFACTURED,
        on: true,
        desc: 'Tools, nails, horseshoes',
      },
      {
        name: 'Quality cloth and clothing',
        category: GOODS_CATEGORIES.MANUFACTURED,
        on: true,
        desc: 'Finished garments',
      },
      {
        name: 'Salt for preservation',
        category: GOODS_CATEGORIES.FOOD_PROCESSED,
        on: true,
        desc: 'Essential preservative',
      },
      {
        name: 'Specialized tools',
        category: GOODS_CATEGORIES.MANUFACTURED,
        on: true,
        desc: 'Advanced implements',
      },
    ],
    fromHigher: [
      {
        name: 'Legal services',
        category: GOODS_CATEGORIES.SERVICES,
        on: true,
        desc: 'Contracts, court access',
      },
      {
        name: 'Advanced medical care',
        category: GOODS_CATEGORIES.SERVICES,
        on: true,
        desc: 'Skilled physicians',
      },
      {
        name: 'Manufactured goods',
        category: GOODS_CATEGORIES.MANUFACTURED,
        on: true,
        desc: 'Wide variety of crafts',
      },
    ],
  },
  town: {
    fromCityOrMetropolis: [
      {
        name: 'Luxury textiles',
        category: GOODS_CATEGORIES.LUXURY,
        on: true,
        desc: 'Fine cloth, silk',
      },
      {
        name: 'Spices and exotic dyes',
        category: GOODS_CATEGORIES.LUXURY,
        on: true,
        desc: 'Imported rarities',
      },
      {
        name: 'Banking services',
        category: GOODS_CATEGORIES.SERVICES,
        on: true,
        desc: 'Letters of credit',
      },
      {
        name: 'Advanced legal expertise',
        category: GOODS_CATEGORIES.SERVICES,
        on: true,
        desc: 'Specialized law',
      },
      {
        name: 'Rare materials',
        category: GOODS_CATEGORIES.LUXURY,
        on: true,
        desc: 'Exotic goods',
      },
    ],
    fromHinterland: [
      {
        name: 'Food surplus',
        category: GOODS_CATEGORIES.AGRICULTURAL,
        on: true,
        desc: 'Agricultural hinterland',
      },
      {
        name: 'Raw wool and hides',
        category: GOODS_CATEGORIES.RAW_MATERIALS,
        on: true,
        desc: 'For processing',
      },
      {
        name: 'Timber',
        category: GOODS_CATEGORIES.RAW_MATERIALS,
        on: true,
        desc: 'Construction material',
      },
    ],
  },
  city: {
    fromMetropolis: [
      {
        name: 'International banking',
        category: GOODS_CATEGORIES.SERVICES,
        on: true,
        desc: 'Global connections',
      },
      {
        name: 'Highest luxury goods',
        category: GOODS_CATEGORIES.LUXURY,
        on: true,
        desc: 'Rarities and masterworks',
      },
      {
        name: 'Political legitimacy',
        category: GOODS_CATEGORIES.SERVICES,
        on: true,
        desc: 'Royal/imperial connections',
      },
    ],
    fromHinterland: [
      {
        name: 'Bulk food',
        category: GOODS_CATEGORIES.AGRICULTURAL,
        on: true,
        desc: 'Massive agricultural needs',
      },
      {
        name: 'Raw materials',
        category: GOODS_CATEGORIES.RAW_MATERIALS,
        on: true,
        desc: 'Ore, timber, wool',
      },
      {
        name: 'Basic goods for resale',
        category: GOODS_CATEGORIES.MANUFACTURED,
        on: true,
        desc: 'Market redistribution',
      },
    ],
  },
  metropolis: {
    basic: [
      {
        name: 'Massive food requirements',
        category: GOODS_CATEGORIES.AGRICULTURAL,
        on: true,
        desc: 'Regional network',
      },
      {
        name: 'Raw materials',
        category: GOODS_CATEGORIES.RAW_MATERIALS,
        on: true,
        desc: 'Entire regional supply',
      },
      {
        name: 'Luxury imports',
        category: GOODS_CATEGORIES.LUXURY,
        on: true,
        desc: 'From distant lands',
      },
    ],
  },
};


// getUpgradeChain — exported for the focused unit tests (tier-connectivity pool
// selection); production callers go through generateTradeIncomeStreams.
export const getUpgradeChain = (tier, route, isFromHigher = false, goodsToggles = {}) => {
  // Isolated settlements have no trade access — no upgrade goods come in from outside
  if (route === 'isolated') return [];
  const tierData = UPGRADE_GOODS_BY_TIER[tier] || {};
  const result = [];
  // Pool selection is driven by tier-CONNECTIVITY (isFromHigher: the settlement
  // is connected to a higher-tier trading partner), NOT by the route category.
  // `route` here is a route type (road/river/crossroads/port/isolated) and can
  // never equal a tier name — the old `route === 'city' || route === 'metropolis'`
  // guards made the fromCityOrMetropolis/fromMetropolis pools unreachable, so
  // fromHinterland always shadowed them for town/city. The higher-tier pools are
  // tested BEFORE fromHinterland so a real higher-tier connection selects them.
  let source = 'basic';
  if (isFromHigher && tierData.fromHigher) source = 'fromHigher';
  else if (isFromHigher && tierData.fromCityOrMetropolis) source = 'fromCityOrMetropolis';
  else if (isFromHigher && tierData.fromMetropolis) source = 'fromMetropolis';
  else if (tierData.fromHinterland) source = 'fromHinterland';
  (tierData[source] || []).forEach((item) => {
    const toggleKey = `${tier}_import_${item.name}`;
    const isService =
      item.category === 'services' ||
      item.category === 'SERVICES' ||
      (item.category?.key || item.category) === 'services';
    if (!isService && (goodsToggles[toggleKey] !== undefined ? goodsToggles[toggleKey] : item.on))
      result.push(item.name);
  });
  return result;
};
