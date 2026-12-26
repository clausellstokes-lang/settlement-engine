/**
 * historyTemplate.js
 *
 * Draw-free rendering utilities shared by historical timelines and current
 * tensions. Keeping template totality separate from event selection prevents
 * prose fixes from changing seeded RNG order.
 */
import { bornNameOf } from '../data/basePowerNames.js';

/**
 * Replace every occurrence of every supplied history token.
 *
 * Several authored descriptions legitimately use the same token more than
 * once. String.replace only resolves the first occurrence, so this helper makes
 * total substitution an explicit contract.
 */

// Shared phrases hoisted once (train EM-T16's worker buy-back, judgment 214c): each is spelled here and referenced below; every emitted value is byte-identical.
const THE_LOWER_DISTRICT = 'the lower district';
const THE_MARKET_QUARTER = 'the merchants\' quarter'; // COHERENCE-PRESUME (2026-11-11): the town may have no market
const THE_RIVERSIDE_QUARTER = 'the riverside quarter';
export const renderHistoryTemplate = (template, tokens = {}) =>
  Object.entries(tokens).reduce(
    (rendered, [token, value]) => rendered.split(token).join(String(value)),
    String(template || ''),
  );

/**
 * WHAT A RISING ASKED FOR, AND HOW SOMEBODY TOOK POWER: one answer for both writers (R2 PERSONS, class 1). A past event
 * (`history/historyEventStrands.js`) and the tension of today that remembers it are one story, and each filled these two
 * slots from a table of its own. A dock is a harbour in both; `\b` keeps "export" and "transport" out of the ports.
 * @param {ReadonlyArray<unknown>} [incomeSources] @returns {string}
 */
export const demandsOf = (incomeSources = []) => {
  const incomes = incomeSources.map((source) => String(source || '').toLowerCase());
  if (incomes.some((source) => source.includes('guild'))) return 'guild recognition and fair wages';
  return incomes.some((source) => /\b(?:ports?|docks?|docking|harbours?)\b/.test(source)) ? 'docking rights and fair tariffs' : 'better working conditions';
};
/** @param {unknown} dominantFaction @returns {string} */
export const methodOf = (dominantFaction) => {
  const power = String(bornNameOf(/** @type {any} */ (dominantFaction)) || '').toLowerCase(); // POWER LAW 5: a base power's new name reads as its old name
  if (power.includes('merchant')) return 'economic pressure';
  if (power.includes('military') || power.includes('garrison')) return 'armed coercion';
  return power.includes('guild') ? 'guild coalition' : 'legal manoeuvring';
};

/**
 * Build the complete token vocabulary used by current-tension templates.
 * Current tensions draw from the whole catalog, unlike category-specific
 * timeline events, so they need one total and settlement-grounded vocabulary.
 */
export const buildCurrentTensionTokens = (context = {}) => {
  const route = context.tradeRouteAccess || 'road';
  const commodity =
    context.tradeCommodity ||
    context.primaryExports?.[0] ||
    'trade goods';

  const routeType = context.historyRouteType || {
    port: 'coastal',
    river: 'river',
    crossroads: 'overland',
    road: 'overland',
    isolated: 'remote overland',
    mountain_pass: 'mountain',
  }[route] || 'overland';

  const location = context.disasterLocation || {
    port: 'the harbour district',
    river: THE_RIVERSIDE_QUARTER,
    crossroads: THE_MARKET_QUARTER,
    isolated: THE_LOWER_DISTRICT,
    mountain_pass: THE_LOWER_DISTRICT,
  }[route] || THE_LOWER_DISTRICT;

  const quarter = context.disasterQuarter || {
    port: 'the dock quarter',
    river: THE_RIVERSIDE_QUARTER,
    crossroads: THE_MARKET_QUARTER,
    isolated: 'the old quarter',
    mountain_pass: 'the old quarter',
  }[route] || THE_MARKET_QUARTER;

  const buildingType = context.disasterBuildingType || (
    route === 'port'
      ? 'ships, warehouses, and dock buildings'
      : route === 'river'
        ? 'mills, storehouses, and timber buildings'
        : 'wooden buildings and merchant stalls'
  );

  return {
    '{resource}': String(commodity).toLowerCase(),
    '{route_type}': routeType,
    '{location}': location,
    '{building_type}': buildingType,
    '{duration}': 'three',
    '{demands}': demandsOf(context.incomeSources),
    '{method}': methodOf(context.dominantFaction),
    '{quarter}': quarter,
  };
};
