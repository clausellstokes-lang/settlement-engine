import { keyedRoll, serviceRollSeed } from './serviceRolls.js';
import { INSTITUTION_SERVICES } from '../../data/tradeGoodsData.js';
import { LOCALE_SERVICE_OVERRIDES } from '../../data/servicesData.js';
// Custom-content dependency surface — institution.produces declarations.
import { customDeps as _customDeps } from '../../lib/dependencyEngine.js';
import {
  projectCustomDefinitionIdentity,
} from '../../domain/content/customDefinitionIdentityProjection.js';
import { passesTierGate } from '../../domain/customContentSchema.js';
import {
  isMaterializedCustomContent,
} from '../../domain/content/customContentSemanticAuthority.js';

/**
 * institutionServices.js — resolve an institution to the concrete list of
 * services it offers, applying tier-scaled probability rolls, toggle overrides
 * (allow/force), required-trade-route gates, and custom-content `produces`.
 *
 * Split out of servicesGenerator.js (F31). SERVICE_TIER_CHANCE and
 * _customProducedServices are module-private; only getServicesForInstitution
 * is consumed by the orchestrator.
 */
// SERVICE_TIER_CHANCE — base probability modifier per settlement tier
const SERVICE_TIER_CHANCE = { thorp: 0.25, hamlet: 0.35, village: 0.5, town: 0.65, city: 0.8, metropolis: 0.95 };

/**
 * Build a synthetic services array from a custom institution's `produces`
 * references. Each declared service or trade-good output becomes a service
 * entry with a tier-scaled probability roll. Returns [] if the institution is
 * not custom or has no `produces` declarations.
 */
function _customProducedServices(institution, tier, opts = {}) {
  const institutionName = typeof institution === 'string'
    ? institution
    : String(institution?.name || '');
  const produced = _customDeps.contentProducedBy(institution, tier);
  if (!produced.length) return [];
  const tierChance = SERVICE_TIER_CHANCE[tier] || 0.5;
  const seed = serviceRollSeed(opts._servicesSeed);
  // Rolled on what the author's definitions ARE, never on what they are called: a new name moves no roll.
  const houseKey = String(institution?.localUid || institution?.customDefinitionId || institutionName);
  const out = [];
  for (const producedEntry of produced) {
    const producedName = producedEntry.name;
    // `settType` can still be the random/custom sentinel when the store builds
    // its coarse eligible library. Re-check the resolved generator tier here
    // so a present institution cannot smuggle a city-only service into a
    // hamlet through its `produces` relationship.
    if (
      producedEntry.source === 'custom'
      && !passesTierGate(producedEntry.raw || {}, tier)
    ) continue;
    const target = producedEntry.raw || {};
    const activationRef = producedEntry.category === 'services'
      ? target.providedBy
      : producedEntry.category === 'tradeGoods'
        ? target.requiredInstitution
        : null;
    if (
      activationRef
      && !_customDeps.institutionRequirementIsPresent(
        activationRef,
        [institution],
        tier,
      )
    ) continue;
    const overrideKey = `${institutionName}_service_${producedName}`;
    const allow = opts[overrideKey];
    const enabled = allow !== undefined ? allow : true;
    if (!enabled) continue;
    // Custom-declared production fires more reliably than a random match.
    if (keyedRoll(seed, 'custom', houseKey, target.localUid || producedEntry.refId || producedName) < Math.max(0.6, tierChance)) {
      out.push({
        name: producedName,
        desc: `${institutionName} produces ${producedName}`,
        p: 0.7,
        institution: institutionName,
        svcKey: institutionName,
        category: target.category,
        custom: true,
        source: 'custom',
        // Internal compatibility address used only while the service
        // orchestrator deduplicates exact projections. The persisted entity
        // receives `localUid` below and never exposes this private key.
        _customServiceLocalUid: target.localUid || producedEntry.refId,
        ...(producedEntry.source === 'custom'
          ? {
              customDefinitionCategory: producedEntry.category,
              ...projectCustomDefinitionIdentity(producedEntry.raw),
            }
          : {}),
      });
    }
  }
  return out;
}

/** A name's words of more than two letters, lower-cased. @param {string} name @returns {string[]} */
const tokensOf = (name) => name.toLowerCase().split(/[\s'(),/-]+/).filter((token) => token.length > 2);
/** The menu's keys, each with its words; and by its lower-cased name, the first of two that read alike. */
const SERVICE_KEY_TOKENS = Object.keys(INSTITUTION_SERVICES).map((key) => /** @type {const} */ ([key, tokensOf(key)]));
/** @type {Map<string, string>} */
const SERVICE_KEY_LOWERED = new Map(SERVICE_KEY_TOKENS.map(([key]) => /** @type {const} */ ([key.toLowerCase(), key])).reverse());

/**
 * The catalog key an institution NAME resolves to — the one resolver (RS-20, chair grant
 * 2026-10-30). Precedence: a dedicated INSTITUTION_SERVICES entry (exact name,
 * case-insensitive) always wins; LOCALE_SERVICE_OVERRIDES only redirects a name with NO
 * dedicated entry; the token-overlap fuzzy match is the last resort. Pure: no RNG, no
 * state. getServicesForInstitution resolves through it, and ServicesTogglePanel imports it
 * so a toggle is keyed by the menu the generator will actually read.
 * @param {string} instName
 * @returns {string|null}
 */
export function resolveServiceCatalogKey(instName) {
  const localeKey = LOCALE_SERVICE_OVERRIDES[instName.toLowerCase()];
  const _exactKey = SERVICE_KEY_LOWERED.get(instName.toLowerCase());
  let resolvedKey = _exactKey || (localeKey && INSTITUTION_SERVICES[localeKey] ? localeKey : null);
  if (!resolvedKey) {
    const queryTokens = tokensOf(instName);
    let bestKey = null,
      bestScore = 0;
    for (const [candidateKey, candidateTokens] of SERVICE_KEY_TOKENS) {
      let score = 0;
      for (const candidateToken of candidateTokens)
        for (const queryToken of queryTokens)
          queryToken === candidateToken
            ? (score += 2)
            : ((candidateToken.length > 3 && queryToken.startsWith(candidateToken)) ||
                (queryToken.length > 4 && candidateToken.startsWith(queryToken))) &&
              (score += 1);
      const candidateCoverage = score / (candidateTokens.length * 2),
        bestKeyTokenCount = bestKey ? tokensOf(bestKey).length : 1,
        bestCoverage = bestScore / (bestKeyTokenCount * 2);
      (score > bestScore || (score === bestScore && score > 0 && candidateCoverage > bestCoverage)) &&
        ((bestScore = score), (bestKey = candidateKey));
    }
    resolvedKey = bestScore > 0 ? bestKey : null;
  }
  return resolvedKey;
}

/**
 * THE ONE READING of a service row's toggle, shared by the roll loop and the empty-results fallback below (TOGGLES (a),
 * 2026-12-05: the fallback had its own reading, `override ?? def.on`, which took the panel's exclude object
 * `{ allow: false, … }` for "on" and gave an excluded row back to any house left with no row). The by-name key wins over
 * the resolved catalogue key; with no override the row's authored `on` stands. `false` and `{ allow: false }` are off;
 * `force` keeps a row whatever `allow` says.
 * @param {Record<string, any>} overrides @param {string} instName @param {string} resolvedKey
 * @param {string} svcName @param {{ on?: any }} def
 * @returns {{ allow: any, force: any }}
 */
const serviceToggleOf = (overrides, instName, resolvedKey, svcName, def) => {
  const override = overrides[`${instName}_service_${svcName}`] ?? overrides[`${resolvedKey}_service_${svcName}`],
    toggle = override !== undefined ? override : def.on;
  return {
    allow: typeof toggle == 'object' ? (toggle.allow ?? true) : toggle,
    force: typeof toggle == 'object' ? (toggle.force ?? false) : false,
  };
};

// getServicesForInstitution
// Key resolution precedence: a dedicated INSTITUTION_SERVICES entry (exact
// name, case-insensitive) always wins; LOCALE_SERVICE_OVERRIDES only redirects
// institutions with NO dedicated entry; the token-overlap fuzzy match is the
// last resort. All paths share one roll block so toggle objects (allow/force),
// guaranteed p>=1 services, and requiredTradeRoute gates apply uniformly
// regardless of how the key was resolved.
export const getServicesForInstitution = (
  institution,
  tier,
  overrides = {},
) => {
  const instName = typeof institution === 'string'
    ? institution
    : String(institution?.name || '');
  // Custom-content extension: any services declared via `produces` augment
  // (or, for unknown custom institutions, replace) the prebuilt service set.
  const _customServices = _customProducedServices(
    institution,
    tier,
    overrides,
  );
  // A current custom institution has an explicit dependency vocabulary.
  // Never let its presentation label fuzzy-match a native service catalog
  // entry; authored `produces` is its sole service authority. Unstamped legacy
  // string callers retain the historical compatibility matcher below.
  if (isMaterializedCustomContent(institution)) return _customServices;
  const resolvedKey = resolveServiceCatalogKey(instName);
  if (!resolvedKey) {
    // No prebuilt service mapping, but custom institution may declare its own.
    return _customServices;
  }
  const serviceDefs = INSTITUTION_SERVICES[resolvedKey],
    tierChance = SERVICE_TIER_CHANCE[tier] || 0.5,
    seed = serviceRollSeed(overrides._servicesSeed),
    results = [],
    sortedServices = Object.entries(serviceDefs).sort((a, b) => b[1].p - a[1].p);
  if (
    (sortedServices.forEach(([svcName, def]) => {
      const { allow, force } = serviceToggleOf(overrides, instName, resolvedKey, svcName, def);
      if (!allow && !force) return;
      const rollThreshold = def.p * tierChance;
      // A-11 (soak 1000 row 7): a row that speaks of a catch names its pool's inland
      // alternative; where the world law's water fact is 'none' that row is offered in its
      // place, under the same toggle and the same roll (keyed by the entry's own name, below).
      const inland = overrides._waterAccess === 'none'
        && typeof def.inlandAlternative === 'string'
        && serviceDefs[def.inlandAlternative]
        ? def.inlandAlternative
        : null;
      const [rowName, rowDef] = inland
        ? [inland, { ...serviceDefs[inland], p: def.p }]
        : [svcName, def];
      // A forced row lies BESIDE its roll and never in place of it. The roll is keyed by the menu's key and the entry's own name.
      const rolledIn = (!force || def.on) && (def.p >= 1 || keyedRoll(seed, 'service', resolvedKey, svcName) < rollThreshold);
      (force || rolledIn) &&
        (!def.requiredTradeRoute || (overrides._tradeRoute || '').includes(def.requiredTradeRoute)) &&
        !results.some((row) => row.name === rowName) &&
        results.push({
          name: rowName,
          ...rowDef,
          institution: instName,
          svcKey: resolvedKey,
          forced: force,
          byForceAlone: Boolean(force && !rolledIn),
        });
    }),
    results.every((row) => row.byForceAlone))
  ) {
    // The fallback offers only a row the roll loop's own reading leaves on: an excluded row stays out, and a house whose
    // every row is excluded keeps no row (TOGGLES (a)). A row that stands by force alone doesn't take its place.
    const fallbackEntry = sortedServices.find(([svcName, def]) => {
      const { allow, force } = serviceToggleOf(overrides, instName, resolvedKey, svcName, def);
      return force ? def.on : allow;
    });
    fallbackEntry &&
      !results.some((row) => row.name === fallbackEntry[0]) &&
      results.push({
        name: fallbackEntry[0],
        ...fallbackEntry[1],
        institution: instName,
        svcKey: resolvedKey,
      });
  }
  // A display label is never an identity join. A native catalog service and an
  // authored service with the same name are two real entities, as are two
  // authored definitions that intentionally share a name. The orchestrator
  // deduplicates repeated projections by immutable definition identity.
  results.push(..._customServices);
  return results;
};
