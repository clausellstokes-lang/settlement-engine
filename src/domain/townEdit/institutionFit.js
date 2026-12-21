/**
 * domain/townEdit/institutionFit.js: THE FIT OF AN INSTITUTION (TOWN FIT 1, unit F1).
 *
 * For a saved town and a catalogue institution it answers whether the simulator could have seated that institution
 * there BY ITS RULES and, where not, EVERY reason, each a code with the facts it needs. It also answers how many sizes
 * the institution stands above or below the town (nought where the catalogue lists it at the town's size).
 *
 * It DRAWS NOTHING and changes nothing: it reads the town and the catalogue, and asks the simulator's own predicates
 * (the world's law, the hard noughts of a row's chance, the land and the ladders) only questions they answer without a
 * draw. A CHANCE IS NOT A REASON: an institution the simulator might or might not have seated FITS. Where a rule
 * cannot be answered from the saved town, the institution fits (STATE lists those rules). Nothing is excluded by this
 * function: a maker may force what does not fit, and the page says why. Two reasons carry `forgeRefuses: true`: the
 * forge's own force does not step over them (magic in a world with none; a sea-only house off the sea), so the page
 * warns hardest there (the chair's ruling of 19:39 UTC on 2026-12-18).
 */
import { institutionalCatalog, INSTITUTION_TIERS, institutionRowGuards } from '../../data/institutionalCatalog.js';
import { institutionLadderEvicts } from '../../data/institutionLadders.js';
import { createGenerationWorldLaw } from '../../generators/generationContext.js';
import { getBaseChance } from '../../generators/structuralValidator.js';
import { threatDefensePlan } from '../../generators/threatDefensePolicy.js';
import { landWithholdsHouse } from '../landWithholding.js';
import { depositWithholdsHouse } from '../supply/depositWithholding.js';
import { nativeSemanticResourceKeys } from '../content/customContentSemanticAuthority.js';
import { GATE_FEATURES } from '../../data/spatialData.js';
import { institutionSizes, sizeSteps } from './institutionSizes.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';

/**
 * @typedef {{ code: string } & Record<string, unknown>} FitReason
 * @typedef {{ name: string, fits: boolean, reasons: FitReason[], sizeSteps: number | null }} InstitutionFit
 */

/** The reason codes, in the order a fit lists them. */
export const FIT_REASON_CODES = Object.freeze([
  'not-in-catalogue', 'size-above', 'size-below', 'population', 'needs-institution', 'route-needed',
  'route-forbidden', 'terrain-needed', 'resource-forbidden', 'excluded-by', 'group-seat-held', 'magic-absent',
  'sea-needed', 'theme', 'never-offered', 'land-withholds', 'deposit-withholds', 'planar-needs-circle', 'absorbed-by',
]);

const AIRSHIP_DOCKS = new Set(['Docks/port facilities', "Harbour master's office"]);

/**
 * The facts of a saved town the fit reads, gathered once.
 * @param {Record<string, any>} town a saved town record
 */
export function townFacts(town) {
  const config = (town && typeof town.config === 'object' && town.config) || {};
  const tier = String(town?.tier || config.tier || '');
  const tradeRoute = String(config.tradeRouteAccess || config.tradeRoute || 'road').toLowerCase();
  const terrainType = String(config.terrainType || config.terrainOverride || '').toLowerCase();
  const institutions = liveInstitutions(town); // a ruined house does not count (CURES AFTER 20, R6)
  return {
    config,
    tier,
    tradeRoute,
    terrainType,
    population: typeof town?.population === 'number' ? town.population : null,
    threat: String(config.threat || config.monsterThreat || ''),
    nearbyResources: nativeSemanticResourceKeys(config, config.nearbyResources),
    names: institutions.map((inst) => String(inst?.name ?? '')).filter(Boolean),
    institutions,
  };
}

/** The catalogue row of a name at a size, with its shelf, or null. @param {string} tier @param {string} name */
function rowAt(tier, name) {
  for (const [category, rows] of Object.entries(institutionalCatalog[tier] || {})) {
    if (rows && Object.hasOwn(rows, name)) return { category, row: /** @type {Record<string, any>} */ (rows[name]) };
  }
  return null;
}

/**
 * The names the threat's defence repair may seat at this size (from any smaller size's block).
 * @param {{ tier: string, threat: string }} facts
 * @returns {Set<string>}
 */
function threatDefenceNames(facts) {
  const plan = threatDefensePlan({ tier: facts.tier, threat: facts.threat, institutions: [] });
  return new Set(plan.flatMap((step) => step.names || []));
}

/**
 * Could the simulator have seated this catalogue institution in this town by its rules? Draws nothing.
 * @param {Record<string, any>} town a saved town record (read, never changed)
 * @param {string} name a catalogue institution's name
 * @param {{ rng?: unknown }} [_options] a source of chance is accepted and never asked
 * @returns {InstitutionFit}
 */
export function institutionFit(town, name, _options = {}) {
  const facts = townFacts(town);
  const key = String(name ?? '');
  /** @type {FitReason[]} */
  const reasons = [];
  const sizes = institutionSizes(key);
  const steps = sizeSteps(key, facts.tier);
  if (!sizes) return { name: key, fits: false, reasons: [{ code: 'not-in-catalogue' }], sizeSteps: null };

  const holdsAirship = facts.names.some((n) => /airship/i.test(n));
  const airshipDocks = holdsAirship && AIRSHIP_DOCKS.has(key);
  const sizeFacts = { townSize: facts.tier, smallest: sizes.smallest, largest: sizes.largest, steps };
  if (steps !== null && steps > 0) reasons.push({ code: 'size-above', ...sizeFacts });
  if (steps !== null && steps < 0 && !threatDefenceNames(facts).has(key)) reasons.push({ code: 'size-below', ...sizeFacts });

  // The row read for the other rules: the town's own size where the catalogue lists it, else the nearest size.
  const rowTier = steps === 0 ? facts.tier : (steps !== null && steps > 0 ? sizes.smallest : sizes.largest);
  const found = rowAt(rowTier, key);
  const row = found?.row || {};
  const category = found?.category || '';

  const guards = institutionRowGuards(rowTier, key);
  // The dependency repair (coherenceRepairPass.js) seats a support that a house of the town requires without asking
  // its population floor, so the floor yields where a house of the town requires this one.
  const requiredBySome = facts.names.some((n) => (/** @type {Record<string, { requires?: string[] }>} */ (GATE_FEATURES)[n]?.requires || []).includes(key));
  if (typeof guards?.minPopulation === 'number' && facts.population !== null && facts.population < guards.minPopulation && !requiredBySome) {
    reasons.push({ code: 'population', population: facts.population, needs: guards.minPopulation });
  }
  if (Array.isArray(guards?.requiresAny) && guards.requiresAny.length > 0 && !guards.requiresAny.some((n) => facts.names.includes(n))) {
    reasons.push({ code: 'needs-institution', anyOf: [...guards.requiresAny] });
  }
  if (Array.isArray(row.tradeRouteRequired) && !airshipDocks) {
    const routeOk = row.tradeRouteRequired.includes(facts.tradeRoute);
    const terrainOk = Array.isArray(row.terrainAccess) && row.terrainAccess.includes(facts.terrainType);
    if (!routeOk && !terrainOk) reasons.push({ code: 'route-needed', route: facts.tradeRoute, anyOf: [...row.tradeRouteRequired], terrain: facts.terrainType, orTerrain: [...(row.terrainAccess || [])] });
  }
  if (Array.isArray(row.forbiddenTradeRoutes) && row.forbiddenTradeRoutes.includes(facts.tradeRoute)) {
    reasons.push({ code: 'route-forbidden', route: facts.tradeRoute });
  }
  if (Array.isArray(row.terrainRequired) && !row.terrainRequired.includes(facts.terrainType)) {
    reasons.push({ code: 'terrain-needed', terrain: facts.terrainType, anyOf: [...row.terrainRequired] });
  }
  if (Array.isArray(row.forbiddenResources)) {
    const near = row.forbiddenResources.filter((r) => facts.nearbyResources.includes(r));
    if (near.length) reasons.push({ code: 'resource-forbidden', resources: near });
  }
  if (Array.isArray(row.exclusionConditions)) {
    const present = row.exclusionConditions.filter((n) => facts.names.includes(n));
    if (present.length) reasons.push({ code: 'excluded-by', institutions: present });
  }
  if (row.exclusiveGroup && !row.exclusiveGroupCoexists) {
    const groupOf = (/** @type {any} */ inst) => inst?.exclusiveGroup ?? rowAt(facts.tier, String(inst?.name ?? ''))?.row?.exclusiveGroup;
    const holder = facts.institutions.find((inst) => inst?.name !== key && groupOf(inst) === row.exclusiveGroup);
    if (holder) reasons.push({ code: 'group-seat-held', group: row.exclusiveGroup, holder: String(holder.name) });
  }

  // THE WORLD'S LAW, asked as the forge asks it: a forced row passes the theme profile, a drawn row does not.
  const law = createGenerationWorldLaw(facts.config, { tradeRoute: facts.tradeRoute, terrainType: facts.terrainType });
  const candidate = { category, name: key, ...row };
  if (!law.allowsInstitution({ ...candidate, source: 'forced', forcedByToggle: true })) {
    const magicOn = createGenerationWorldLaw({ ...facts.config, magicExists: true, priorityMagic: 100 }, { tradeRoute: facts.tradeRoute, terrainType: facts.terrainType });
    reasons.push(magicOn.allowsInstitution({ ...candidate, source: 'forced', forcedByToggle: true })
      ? { code: 'magic-absent', forgeRefuses: true }
      : { code: 'sea-needed', forgeRefuses: true, route: facts.tradeRoute, terrain: facts.terrainType });
  } else if (!law.allowsInstitution({ ...candidate, source: 'generated' })) {
    reasons.push({ code: 'theme', profile: String(facts.config.contentProfile || '') });
  }

  // THE HARD NOUGHTS of a row's chance: a row the town's settings give no chance at all is a rule, not a chance.
  if (!row.required && !airshipDocks) {
    const chance = (/** @type {Record<string, any>} */ config) => getBaseChance(typeof row.baseChance === 'number' ? row.baseChance : 0, category, key, config, null, {});
    if (!(chance(facts.config) > 0)) {
      const cause = chance({ ...facts.config, tradeRouteAccess: 'port' }) > 0 ? 'route'
        : chance({ ...facts.config, priorityMagic: 100, magicExists: true }) > 0 ? 'magic-level'
          : 'settings';
      reasons.push({ code: 'never-offered', cause, route: facts.tradeRoute, magic: facts.config.priorityMagic ?? null });
    }
  }

  const land = { terrainType: facts.terrainType, tradeRoute: facts.tradeRoute, nearbyResources: facts.nearbyResources };
  if (landWithholdsHouse(land, key)) reasons.push({ code: 'land-withholds', terrain: facts.terrainType, route: facts.tradeRoute });
  if (depositWithholdsHouse(land, key)) reasons.push({ code: 'deposit-withholds' });
  const lower = key.toLowerCase();
  if ((lower.includes('planar trader') || lower.includes('planar embassy')) && !facts.names.some((n) => n.toLowerCase().includes('teleportation circle'))) {
    reasons.push({ code: 'planar-needs-circle' });
  }
  const larger = facts.names.filter((n) => n !== key && institutionLadderEvicts(n, key));
  if (larger.length) reasons.push({ code: 'absorbed-by', larger });

  return { name: key, fits: reasons.length === 0, reasons, sizeSteps: steps };
}

/** The sizes the fit reads, re-exported for a caller that holds only this file. */
export { INSTITUTION_TIERS };
