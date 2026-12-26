// computeActiveChains.js
// Derives which supply chains are running in a settlement based on
// actual institutions present and nearby resources selected.
// Used by the economic generator to enrich the Economics tab output.

import { groundsStandingOf } from '../domain/facts/groundsStanding.js';
import { PASS_CHAIN, TOLL_CHAIN, passedHere, tollTakenHere } from '../domain/facts/tollTaken.js';
import {SUPPLY_CHAIN_NEEDS} from '../data/goods/chains.js';
import {RESOURCE_TO_CHAINS} from '../data/goods/chains.js';
import {RESOURCE_CHAINS} from '../data/goods/chains.js';
import {institutionHasAnyTag} from '../lib/entities.js';
import {TERRAIN_DATA} from '../data/geographyData.js';
import {applyMagicSubstitution} from './chainMagicSubstitution.js';
import { CHAIN_DEPS, NOT_CARRIED_NEEDS, UPSTREAM_IMPORT_LABELS } from '../data/supplyLineTables.js'; // LOOK LEDGER 6, W1 (E-87 point 3): two tables moved whole, and the things that cannot be carried
import { MAGIC_TRADITION_HOUSES } from '../data/magicTraditionHouses.js'; // W2-A-LEAVES: one tradition table, read by the leaf that names magic's source
import { chainNeedsMagic } from '../domain/magicReliance.js';
import {RESOURCE_DATA} from '../data/goods/identity.js';
import {customDeps} from '../lib/dependencyEngine.js';
// FP-G10: load (register) the prebuilt resource-chains catalog so
// customDeps.chainsFedByResource below resolves legacy `feedsChains` refs via the
// enumerated engineChainId path — exactly as before the enumerator + its ~60 KB
// SUPPLY_CHAIN_NEEDS table were split off the first-paint closure into that lazy
// leaf. This generator rides the lazy `engine` chunk, so the catalog loads with
// generation, never on first paint. (chainsFedByResource is byte-identical even
// unregistered — its slug fallback matches — this keeps the enumerated path live.)
import '../lib/prebuiltResourceChains.js';
import { compareCodepoint } from '../domain/deterministicSort.js';
import { PASSING_TRADE } from '../data/passingTrade.js';
import { passesOnly, passingHousesOf, passingTradeOf, struckFrom, withoutPassingWares } from '../domain/facts/passingHere.js';
import { getActiveRng } from '../kernel/rngContext.js';
import { createPRNG } from '../kernel/prng.js';
// The food-surplus gate is read from its home, not through economy/foodBalance.js's re-export: that
// re-export made this module (pinned to the lazy `resource-chains` chunk) evaluate foodBalance.js first,
// and since the pool census (measured: present at f5dc50c6b, absent at 1bff51c6d) Rollup keeps that order
// with a bare `import "./engine-*.js"` — an engine <-> resource-chains chunk cycle (bootSmoke.test.js).
// Same binding, same function: no generation change.
import { goodsHeldByFoodRecord, ownFoodGoodsHeldByFoodRecord } from '../domain/foodSurplus.js';
import {catalogIdForName, isFabricInstitution} from '../data/institutionalCatalog.js';
import { ALL_CATALOG_NAMES, institutionMatchesKeyword } from '../domain/institutions/institutionCategory.js';

export { institutionMatchesKeyword };
import {
  isMaterializedCustomContent,
  nativeSemanticName,
} from '../domain/content/customContentSemanticAuthority.js';
import { druidicFaithRole } from '../domain/arcaneInstitutionIdentity.js';
import { goesOnWithoutGround } from '../domain/supply/chainHeld.js';
import { resourceKeyForLabel } from '../domain/resourceSemantics.js';
import { defenseFactsOf } from '../domain/defense/defenseFacts.js'; import { namesGrainMill } from '../domain/facts/institutions.js'; import { sawnGoodFed } from '../domain/facts/houseInputAtHand.js'; // TAIL-CLOSE-SRC-4, BAR4-RECORD: one line

/**
 * A chain's printed label (F1, rung 1B): a row that names a house the place may lack declares
 * `labelNeeds` (a `defenseFactsOf` flag) and `labelOtherwise`, and takes the second where the
 * record denies the first, so "Standing Garrison" never stands over a town watch alone.
 * @param {{ label?: string, labelsByResource?: Record<string, string>, labelNeeds?: string, labelOtherwise?: string }} chain
 * @param {string | null | undefined} resourceInputKey
 * @param {() => Readonly<Record<string, unknown>>} facts
 * @returns {string | undefined}
 */
function chainLabelFor(chain, resourceInputKey, facts) {
  const label = (resourceInputKey && chain.labelsByResource?.[resourceInputKey]) || chain.label;
  if (chain.labelNeeds && chain.labelOtherwise && facts()[chain.labelNeeds] !== true) return chain.labelOtherwise;
  return label;
}

// ── Id-first processor matching (Cohesion Wave 8): moved WHOLE AND UNCHANGED to `domain/institutions/processorMatch.js`
// (ENGINE STEP 11, the chair's ruling of 12:37 UTC on 2026-12-13), re-exported here so that every import keeps its path.
import { processorPatternIdSet, institutionMatchesProcessor } from '../domain/institutions/processorMatch.js';
export { processorPatternIdSet, institutionMatchesProcessor };

// ── Keyword (substring) id-set and `institutionMatchesKeyword` (A+ generators.4) moved to
// `domain/institutions/institutionCategory.js` with the one guild reader (CENSUS-4c, the chair's
// answer 3), re-exported here so every import keeps its path. `ALL_CATALOG_NAMES` comes from there.

// ── Export-gate id-set (A+ generators.6). The export extraction/processing
// gates match by whole-name predicates with one bespoke special case: the
// 'mill' keyword must NOT match "access to external mill" (a non-local access
// note), only the real processing units. Build the gate's id-set from that
// EXACT predicate so id-match === name-predicate-match by construction, and the
// hand-rolled special case no longer has to live at every call site.
const _gateKeywordIdSets = new Map();
function gateKeywordPredicate(kw) {
  if (kw === 'mill') {
    return (n) => (n === 'mill' || n.startsWith('mills (') || n === 'maltster' || n === 'sawmill')
      && !n.includes('access to external');
  }
  // TAIL-DEFECON-C-4 (D33): the GRAIN mill alone (a Mill, Mills (2-5)): a sawmill saws and a maltster malts; neither
  // grinds flour. Read by GOOD_WORKING_HOUSES's flour rows only; the export gates' 'mill' above is not narrowed.
  if (kw === 'grain mill') return namesGrainMill; // the institutions home's grain-mill reader (TAIL-CLOSE-SRC-4)
  return (n) => n.includes(kw);
}
function gateKeywordIdSet(kw) {
  let set = _gateKeywordIdSets.get(kw);
  if (!set) {
    const pred = gateKeywordPredicate(kw);
    set = new Set();
    for (const name of ALL_CATALOG_NAMES) {
      if (pred(name.toLowerCase())) {
        const id = catalogIdForName(name);
        if (id) set.add(id);
      }
    }
    _gateKeywordIdSets.set(kw, set);
  }
  return set;
}

/** Export-gate membership: id-first for stamped, bespoke name predicate fallback. */
export function institutionMatchesGate(inst, keyword) {
  const kw = String(keyword || '').toLowerCase();
  if (inst?.catalogId) return gateKeywordIdSet(kw).has(inst.catalogId);
  if (isMaterializedCustomContent(inst)) return false;
  return gateKeywordPredicate(kw)(String(inst?.name || '').toLowerCase());
}

/**
 * Given a settlement's institutions, nearby resources, and trade route,
 * return an array of active production chains with enriched context.
 *
 * @param {Array} institutions  - settlement.institutions array
 * @param {Array} resources     - config.nearbyResources array of resource keys (e.g. ['grain_fields'])
 * @param {string} tier         - settlement tier
 * @param {string} tradeRoute   - trade route key
 * @returns {Array} activeChains
 */
// Income source labels → chain IDs for linkage display
const _INCOME_TO_CHAINS = {
  'Grain Sales':          ['food_security.grain', 'manufacturing.food_processing'],
  'Wool & Textile Trade': ['manufacturing.textiles'],
  'Iron & Metalwork':     ['manufacturing.weapons_armor', 'raw_extraction.iron'],
  'Timber Trade':         ['raw_extraction.timber'],
  'Fish Trade':           ['food_security.fishing', 'food_security.river_fishing'],
  'Entrepôt Trade':       ['trade_entrepot.spices_dyes', 'trade_entrepot.silk_luxury_textiles', 'trade_entrepot.furs_north', 'trade_entrepot.wine_spirits'],
  'Banking Fees':         ['trade_entrepot.transit_finance'],
  'Toll Revenue':         ['trade_entrepot.warehouse_logistics'],
  'Market Taxes':         ['food_security.grain', 'manufacturing.food_processing', 'manufacturing.textiles'],
  'Guild Fees':           ['manufacturing.weapons_armor', 'manufacturing.textiles', 'manufacturing.leather'],
};

/**
 * THE DRAW OF A PASSING TRADE (the owner's word 194: goods that pass through "are randomly rolled and only happen if there
 * are the appropriate market institutions"). The chance by how many institutions that trade or carry the ware stand here
 * (`domain/facts/passingHere.js :: passingHousesOf`): none never, one a half, two three quarters, three or more nine in ten.
 */
export const PASSING_CHANCE = Object.freeze([0, 0.5, 0.75, 0.9]);
/**
 * Whether this ware's trade passes through this settlement. The roll is keyed on the settlement's own seed and the chain's id
 * alone, a stream of its own, so no other draw of the forge moves and the same settlement always answers the same; one more
 * right institution can only open a trade, never close one. Without a seed nothing is drawn: an open trade passes. A record that
 * holds no seed hands in the trades it holds (`domain/facts/passingHere.js :: passingRootOf`), and those alone pass.
 * @param {string | null | undefined | ReadonlySet<string>} root the seed, or the chains whose wares pass by the record's own account
 * @param {string} chainId @param {number} houses the right institutions that stand
 */
export function passingTradeDrawn(root, chainId, houses) {
  const chance = PASSING_CHANCE[Math.min(houses, PASSING_CHANCE.length - 1)];
  if (root && typeof root === 'object') return chance > 0 && root.has(chainId);
  return chance > 0 && (!root || createPRNG(root).fork(`passingTrade.${chainId}`).random() < chance);
}
/**
 * THE ONE QUESTION, ASKED WHILE THE ECONOMY IS MADE: does a trade of the passing table pass here (`domain/facts/passingHere.js :: passingTradeOf`)? The
 * chains are worked before the income is, by the same rule and the same draw as the ones the record then holds.
 * @param {any[]} institutions @param {any} config the settlement's, its resources among it @param {{ tier: string, route: string, goodsToggles?: Record<string, any>, allows: (label: unknown) => boolean, passing?: string | ReadonlySet<string> }} at
 * @returns {boolean}
 */
export function tradePassesAtForge(institutions, config, { tier, route, goodsToggles, allows, passing }) {
  const land = groundsStandingOf(config), magic = config.magicExists === false ? 0 : (config.priorityMagic ?? 50);
  const record = { tier, institutions, config: { ...config, tradeRouteAccess: route, _goodsToggles: goodsToggles } };
  return computeActiveChains(institutions, land, tier, route, [], config.nearbyResourcesDepleted || [], magic, [], passing).some((c) => allows(c.label) && passingTradeOf(c, record) !== null);
}
/** The settlement's own seed while it is forged: a step of the pipeline runs on a fork of it, named after the step. */
function seedOfThisForge() {
  const seed = String(getActiveRng()?.seed ?? ''), step = seed.lastIndexOf('::');
  return step > 0 ? seed.slice(0, step) : seed;
}

/** @param {string | null} [seed] the settlement's own seed, for the draw of what passes through; the forge's own where it is not handed in
 * @param {ReadonlyArray<string>} [held] the chains a settlement under change had (domain/supply/chainHeld.js); a birth has none */
export function computeActiveChains(institutions = [], resources = [], tier = 'village', tradeRoute = 'road', tradeDependencies = [], depletedResources = [], magicPriority = 50, grainWithheld = [], /** @type {string | null | ReadonlySet<string>} */ seed = seedOfThisForge(), /** @type {ReadonlyArray<string>} */ held = []) { // STAPLE BUILD 9, K3 (N-41 point 3 (b)): `grainWithheld`, the rows the staple withheld in a place that lives on a grain it works at home
  const insts = institutions.filter(Boolean);
  /** @type {Readonly<Record<string, unknown>> | null} */
  let facts = null;
  const factsOnce = () => (facts ??= defenseFactsOf({ institutions: insts }));

  // Helper: does this settlement have an institution matching any of the names?
  // Id-first for stamped institutions (rename-proof), substring fallback otherwise.
  const _hasInst = (...patterns) => patterns.some(p =>
    insts.some(i => institutionMatchesKeyword(i, p))
  );

  // A resource can be present without being available. Keep both sets so a
  // depleted primary input remains visible as an impaired chain instead of
  // disappearing, while substitutes and local production consult only the
  // available subset.
  const presentResourceKeys = new Set(
    resources.map(resource => resourceKeyForLabel(resource) || resource),
  );
  const depletedResourceKeys = new Set(
    depletedResources.map(resource => resourceKeyForLabel(resource) || resource),
  );
  const availableResourceKeys = new Set(
    [...presentResourceKeys].filter(key => !depletedResourceKeys.has(key)),
  );

  const resourceCondition = (key) => {
    if (!key || !presentResourceKeys.has(key)) return 'absent';
    return depletedResourceKeys.has(key) ? 'depleted' : 'available';
  };

  // Tradition detection — which magical traditions are present? (the table: data/magicTraditionHouses.js)
  // Id-first for stamped institutions (a renamed-but-stamped "Mages' guild"
  // still enables the arcane tradition), substring fallback for unstamped.
  const hasTradition = (...kws) => insts.some(i => kws.some(kw => institutionMatchesKeyword(i, kw)));

  const traditions = {
    druid:   magicPriority >= 30 && hasTradition(...MAGIC_TRADITION_HOUSES.druid), // J33: Warden's Lodge is defence, not druid (the owner, 2026-10-01)
    // Divine PROVISION is supernatural — it needs a world where magic functions,
    // not just a church. resolveConfig zeroes the magic dial when
    // config.magicExists === false, so magicPriority > 0 is the world's magic
    // signal here: religion without magic still exists, but temple charity does
    // not magically refill granaries ('Temple granaries blessed' stays out of
    // no-magic campaigns). Any magic-enabled world (dial >= 1) is unchanged.
    divine:  magicPriority > 0 &&
             hasTradition(...MAGIC_TRADITION_HOUSES.divine) &&
             // religionInfluence check not available here, use institution presence as proxy
             hasTradition(...MAGIC_TRADITION_HOUSES.divinePriest),
    arcane:  magicPriority >= 35 && hasTradition(...MAGIC_TRADITION_HOUSES.arcane),
    alchemy: magicPriority >= 15 && hasTradition(...MAGIC_TRADITION_HOUSES.alchemy),
  };
  // Depleted: resource is present but over-exploited — chains run locally but cannot 
  // Which resource keys activate which chains (reverse lookup)
  const chainActivatedByResource = new Set();
  presentResourceKeys.forEach(rk => {
    (RESOURCE_TO_CHAINS[rk] || []).forEach(c => chainActivatedByResource.add(c));
  });

  // Custom-content extension: a custom resource (matched by NAME against
  // RESOURCE_DATA labels) may declare `feedsChains: [chainRefId, ...]`.
  // Those chain ids feed `chainActivatedByResource` directly.
  resources.forEach(rk => {
    const label = RESOURCE_DATA[rk]?.label || rk;
    customDeps.chainsFedByResource(label).forEach(c => chainActivatedByResource.add(c));
    // Also try the raw key form (custom resources stored under their own key)
    if (label !== rk) customDeps.chainsFedByResource(rk).forEach(c => chainActivatedByResource.add(c));
  });

  const activeChains = [];
  /** The chains of a ware that does not pass and has no ground here: they lack no workshop's feed, so they ask for no import. @type {Set<object>} */
  const atRest = new Set();

  Object.entries(SUPPLY_CHAIN_NEEDS).forEach(([needKey, need]) => {
    need.chains.forEach(chain => {
      const chainId = `${needKey}.${chain.id}`;

      // Check tier gate
      const TIER_ORDER = ['thorp','hamlet','village','town','city','metropolis'];
      const tierIdx = TIER_ORDER.indexOf(tier);
      const minTierIdx = TIER_ORDER.indexOf(chain.minTier || 'thorp');
      if (tierIdx < minTierIdx) return;

      // No-magic gate: suppress arcane chains entirely at magic=0. The predicate is the ONE
      // magic-dependence reading (domain/magicReliance.js :: chainNeedsMagic, lifted verbatim
      // from here by lane MAGIC, 2026-11-03), so the dossier's dependent census and this gate
      // can never disagree about which chains need magic.
      const isArcaneChain = chainNeedsMagic(chain);
      if (isArcaneChain && magicPriority === 0) return;

      // Check resource availability
      const resourceKey = resourceKeyForLabel(chain.resource);
      const primaryCondition = chain.resource
        ? resourceCondition(resourceKey)
        : 'available';
      const resourceActive = primaryCondition === 'available';
      const resourceAvailable = !chain.resource;

      // Substitution is condition-aware: a present-but-depleted primary needs a
      // live substitute just as an absent primary does. Resolve only exact
      // catalog labels/aliases; unknown prose cannot acquire mechanics through
      // RESOURCE_DATA insertion order or word overlap.
      const substitutes = chain.resourceSubstitutes || [];
      const activeSubstituteKey = !resourceActive
        ? substitutes
          .map(resourceKeyForLabel)
          .find(subKey => subKey && availableResourceKeys.has(subKey)) || null
        : null;
      const substituteActive = Boolean(activeSubstituteKey);
      const resourceInputKey = resourceActive
        ? resourceKey
        : activeSubstituteKey || resourceKey;

      // Most alternatives share processors and outputs. Heterogeneous chains
      // (the compact mining families) declare resource-specific variants so a
      // stone quarry cannot emit iron and a jeweller working gemstones cannot
      // emit precious-metal coinage.
      const processingPatterns = (
        chain.processingInstitutionsByResource?.[resourceInputKey]
        || chain.processingInstitutions
      );
      // J30 (the owner, 2026-10-01): a druid's "effect of food or defense does not exist in non
      // magic settings" — where the dial reads no magic, a druidic faith row processes no
      // food or defence chain. Its herbal remedies stay: healing can be mundane.
      const druidsIdle = magicPriority <= 0 && (needKey === 'food_security' || needKey === 'defense_security');
      // E7: a ware the settlement neither has the ground for nor a stand-in is one that passes through, or nothing. The
      // institutions that TRADE or CARRY it open that trade, and the draw says whether it runs; its makers open none.
      const wareOfNoGround = Boolean(PASSING_TRADE[chain.id]) && !substituteActive && (resourceAvailable || primaryCondition === 'absent');
      const passingHouses = wareOfNoGround ? passingHousesOf(chain.id, insts, tradeRoute) : [];
      const passes = wareOfNoGround && passingTradeDrawn(seed, chain.id, passingHouses.length);
      const workingInsts = processingPatterns.filter(pattern =>
        insts.some(institution => (
          institutionMatchesProcessor(institution, pattern)
          && !(druidsIdle && druidicFaithRole(nativeSemanticName(institution), false))
        ))
      );
      // where the ware does not pass, only its makers keep the chain (they may work goods that are brought in)
      const matchedInsts = !wareOfNoGround || (passes && workingInsts.length > 0) ? workingInsts
        : passes ? PASSING_TRADE[chain.id].trades.filter(pattern => passingHouses.some(house => institutionMatchesProcessor(house, pattern)))
          : workingInsts.filter(pattern => PASSING_TRADE[chain.id].makes.some(name => institutionMatchesProcessor({ name }, pattern)));
      if (matchedInsts.length === 0 && !(chain.id === 'grain' && processingPatterns.some((pattern) => (grainWithheld || []).some((row) => institutionMatchesProcessor(row, pattern))))) return; // STAPLE BUILD 9, K3: THE GRAIN'S CHAIN STANDS, WORKED AT HOME, where every house it names is withheld (houses none)

      // Entrepôt boost: crossroads/port settlements can run entrepôt chains
      // even without local resource, as long as they have the logistics institutions.
      // For ARCANE chains only, magical transit (teleportation circle / planar /
      // airship infrastructure) counts as the hub route: planar goods arrive
      // through the circle, not down a road — an isolated teleport metropolis
      // IS the entrepôt for them. Mundane transit goods still need real roads.
      // A chain's own processors cannot vouch for its transit: 'Planar traders'
      // match /planar/, so without this exclusion the planar chain kept itself
      // running after the settlement lost its Teleportation circle mid-campaign.
      const isOwnProcessor = (i) => processingPatterns.some(p =>
        institutionMatchesProcessor(i, p));
      const hasMagicTransit = insts.some(i =>
        (institutionMatchesKeyword(i, 'teleportation')
          || institutionMatchesKeyword(i, 'planar')
          || institutionMatchesKeyword(i, 'airship'))
        && !isOwnProcessor(i));
      const isEntrepotRoute = ['crossroads', 'port', 'river'].includes(tradeRoute)
        || (isArcaneChain && hasMagicTransit);

      // Entrepôt-only chains (entrepot:true, resource:null) are pure transit goods —
      // they REQUIRE a trade hub route (crossroads/port/river). They do NOT fire on road/isolated.
      const isEntrepotOnly = chain.entrepot && !chain.resource;
      const runnable = isEntrepotOnly
        ? (isEntrepotRoute && matchedInsts.length > 0)
        : (primaryCondition === 'depleted' || resourceActive || resourceAvailable || substituteActive ||
           (chain.entrepot && isEntrepotRoute && matchedInsts.length > 0));

      // R2-6: a chain the settlement had goes on while whoever works its raw good stands and has it; a birth holds none
      const heldOn = !runnable && !chain.entrepot && !PASSING_TRADE[chain.id] && held.includes(chain.id)
        && goesOnWithoutGround(chain.id, String(resourceKey ?? ''), insts.filter((institution) => matchedInsts.some((pattern) => institutionMatchesProcessor(institution, pattern))), availableResourceKeys, tradeRoute);
      if (!runnable && !heldOn) return;
      // a toll chain needs a road that passes and somebody who takes the toll, as the income's row does (facts/tollTaken.js)
      if (chain.id === TOLL_CHAIN && !tollTakenHere({ institutions: insts })) return;
      if ((chain.id === TOLL_CHAIN || chain.id === PASS_CHAIN) && !passedHere(tradeRoute)) return;

      // External mill detection: if the settlement has "Access to external mill" but no
      // actual local mill institution, the grain chain functions (food security is real)
      // but surplus cannot be exported — the lord's mill toll captures any excess.
      // Id-first (A+ generators.6): the local-mill gate reuses the shared
      // export-gate matcher (its 'mill' predicate already excludes "access to
      // external mill"); external-mill access is a plain keyword match. Both are
      // rename-proof for stamped institutions and id===name-predicate by
      // construction, so this check no longer hand-rolls the mill name special-case.
      const hasLocalMill = insts.some(i => institutionMatchesGate(i, 'mill'));
      const hasExternalMill = insts.some(i => institutionMatchesKeyword(i, 'access to external mill'));
      // The banalité lockout applies ONLY to a chain whose processing happens at an
      // EXTERNAL mill — i.e. the chain itself lists "Access to external mill" as a
      // processing option (today, only the grain chain). A prior fix scoped on
      // /\bmill/i over processingInstitutions, which still over-matched any chain that
      // merely uses a LOCAL 'Mills (2-5)'/'Sawmill' — e.g. floodplain_agriculture and
      // river_milling — wrongly suppressing their exports and stamping the grain-specific
      // banalité note on a non-grain chain. Keying off external-mill support is the exact
      // mechanism and stays correct if a future chain genuinely supports external milling.
      const supportsExternalMill = (chain.processingInstitutions || []).some(p =>
        /access to external mill/i.test(p)
      );
      const externalMillOnly = supportsExternalMill && hasExternalMill && !hasLocalMill;
      const effectiveExportable = externalMillOnly ? false : chain.exportable;
      // TAIL-DEFECON-C (WORKLIST3 rows 15738, 11365, 31448): the note claims no more than every town that prints it
      // bears. It named a LORD where an elder council governs a thorp of nine, said "food security is maintained" in a
      // famine, a deficit and a siege, and said there would be "no flour at all" beside the land's own flour on the
      // made list. What every such town bears: its grain is ground elsewhere, and the toll there takes the surplus.
      const externalMillNote = externalMillOnly
        ? 'Grain is carried out of the settlement to be ground, and the toll taken there leaves no surplus flour to sell on.'
        : null;
      // An output a chain ties to one processor (`outputsRequiringProcessor`) is printed only
      // where that processor matched: the arena's spectacles need the arena (A-05).
      const heldOnly = chain.outputsRequiringProcessor || null;
      const outputs = (
        chain.outputsByResource?.[resourceInputKey]
        || chain.outputs
      ).filter((output) => !heldOnly || Object.entries(heldOnly).every(([processor, tied]) => (
        !tied.includes(output) || matchedInsts.includes(processor)
      ))).filter((output) => !FINE_ARMS.includes(output) || fineArmsMadeHere(insts)).filter((output) => !(GOOD_WORKING_HOUSES[output] || []).some((kw) => (grainWithheld || []).some((row) => institutionMatchesGate(row, kw))) || goodWorkedHere(output, insts.filter((i) => !isFabricInstitution(i)))); // BAR6-RECORD (a): what a house can make; STAPLE BUILD 10, K4 (N-50 point 2): an output whose working house is a withheld row goes, where no standing house of the town works it
      const label = chainLabelFor(chain, resourceInputKey, factsOnce);

      activeChains.push({
        needKey,
        needLabel: need.label,
        needIcon: need.icon,
        needColor: need.color,
        chainId: chain.id,
        label,
        upstreamChains: chain.upstreamChains || [],
        resourceIcon: chain.resourceIcon,
        resource: heldOn ? null : chain.resource,
        resourceKey,
        resourceCondition: primaryCondition,
        resourceActive,
        resourceInputKey,
        resourceInputCondition: substituteActive ? 'available' : primaryCondition,
        resourceInputAvailable: resourceAvailable || resourceActive || substituteActive || heldOn,
        processingInstitutions: matchedInsts,
        outputs: outputs.slice(0, 4),
        services: chain.services,
        exportable: effectiveExportable,
        entrepot: wareOfNoGround ? passes : chain.entrepot,
        entrepotNote: chain.entrepotNote || null,
        externalMillNote,
        activatedByResource: chainActivatedByResource.has(chainId),
        substituteActive,
        resourceDepleted: primaryCondition === 'depleted',
      });
      if (wareOfNoGround && !passes) atRest.add(activeChains[activeChains.length - 1]);
    });
  });

  // Enrich each chain with dependency status by cross-referencing tradeDependencies
  if (tradeDependencies.length > 0) {
    activeChains.forEach(chain => {
      // Find matching trade dependency for any processing institution in this
      // chain (A+ generators.7, owner-approved). Id-first: when the dependency
      // names a catalog institution, resolve it to its id and ask whether it is
      // in the chain pattern's id-set — the same rename-proof join the chain
      // processors use. The fragile mutual 10-char-prefix substring match
      // remains ONLY as the fallback for unstamped/custom dependency
      // institutions. This is NOT output-neutral: id-match is stricter than the
      // prefix heuristic, which over-joined a "Mill" dependency onto the timber
      // chain (whose processor is a sawmill, not a flour mill) — that false
      // dependency is now correctly dropped (golden manifest updated).
      const dep = tradeDependencies.find(d => {
        const depId = catalogIdForName(d.institution);
        return chain.processingInstitutions.some(p =>
          depId
            ? processorPatternIdSet(p).has(depId)
            : (d.institution.toLowerCase().includes(p.toLowerCase().slice(0, 10)) ||
               p.toLowerCase().includes(d.institution.toLowerCase().slice(0, 10)))
        );
      });
      if (dep) {
        chain.dependency = {
          institution: dep.institution,
          resource: dep.resource,
          severity: dep.severity,
          impact: dep.impact,
          affectedServices: dep.affectedServices || [],
        };
        chain.status = chain.resourceInputCondition === 'depleted'
          ? 'impaired'
          : dep.severity === 'critical' ? 'impaired'
          : dep.severity === 'high' ? 'vulnerable'
          : 'vulnerable';
      } else {
        chain.status = chain.resourceInputCondition === 'depleted' ? 'impaired'
          : chain.substituteActive ? 'vulnerable'
          : chain.activatedByResource ? 'running'
          : chain.entrepot ? 'entrepot'
          : 'operational';
      }
    });
  } else {
    activeChains.forEach(chain => {
      chain.status = chain.resourceInputCondition === 'depleted' ? 'impaired'
        : chain.substituteActive ? 'vulnerable'
        : chain.activatedByResource ? 'running'
        : chain.entrepot ? 'entrepot'
        : 'operational';
    });
  }

  // Sort: impaired first, then running (resource-activated), then entrepôt, then operational
  activeChains.sort((a, b) => {
    const rank = { impaired: 0, vulnerable: 1, running: 2, entrepot: 3, operational: 4 };
    const ra = rank[a.status] ?? 5, rb = rank[b.status] ?? 5;
    if (ra !== rb) return ra - rb;
    if (a.activatedByResource !== b.activatedByResource)
      return a.activatedByResource ? -1 : 1;
    return compareCodepoint(a.needLabel, b.needLabel);
  });

  // ── Inter-chain dependency cascade ─────────────────────────────────────────────
  // Upstream chain status propagates to downstream chains that depend on them.
  // brewing ← grain | smelting ← fuel | leather_goods ← livestock/hunting
  // textile_finishing ← textiles | ceramics_brick ← fuel | weapons_armor ← smelting
  const chainById = Object.fromEntries(activeChains.map(c => [c.chainId, c]));

  // CHAIN_DEPS: the code's own table of feeders, moved whole to `data/supplyLineTables.js` (LOOK LEDGER 6, W1; E-87 point 3).

  Object.entries(CHAIN_DEPS).forEach(([downstreamId, upstreamIds]) => {
    const downstream = chainById[downstreamId];
    if (!downstream) return;
    const impaired = upstreamIds.some(uid => {
      const up = chainById[uid];
      return up && (up.status === 'impaired' || up.resourceInputCondition === 'depleted');
    });
    const vulnerable = !impaired && upstreamIds.some(uid => {
      const up = chainById[uid];
      return up && up.status === 'vulnerable';
    });
    if (impaired && downstream.status === 'running') {
      downstream.status = 'vulnerable';
      downstream.upstreamNote = `Upstream supply chain impaired: ${upstreamIds.join(' or ')} disrupted`;
    } else if (vulnerable && downstream.status === 'running') {
      // vulnerable upstream makes downstream slightly at risk — don't change status, just note
      downstream.upstreamNote = `Dependent on stressed upstream: ${upstreamIds.join(' or ')}`;
    }
  });

  // Magic substitution — delegated to chainMagicSubstitution.js
  applyMagicSubstitution(activeChains, traditions, magicPriority, tier);

  // ── Multi-order chain resolution ─────────────────────────────────────────────
  // For each active chain, check if its upstream dependencies are also active.
  // Missing upstream → chain is impaired (must import intermediate goods).
  // Impaired upstream → chain is vulnerable (inherits upstream weakness).
  // This runs after magic substitution so magic recovery already applied.

  const activeChainIds = new Set(activeChains.map(c => c.chainId));

  activeChains.forEach(chain => {
    const upstream = chain.upstreamChains || [];
    if (upstream.length === 0 || atRest.has(chain)) return;

    const missingUpstream = upstream.filter(uid => !activeChainIds.has(uid));
    const impairedUpstream = upstream.filter(uid => {
      const up = activeChains.find(c => c.chainId === uid);
      return up && (up.status === 'impaired' || up.status === 'vulnerable');
    });

    if (missingUpstream.length > 0) {
      // Upstream chain not present → must import intermediate goods
      // Downgrade status unless already impaired/entrepot
      if (chain.status === 'running' || chain.status === 'operational') {
        chain.status = 'vulnerable';
        chain.upstreamNote = `Needs imported ${missingUpstream.join(', ')}: no local source`;
        chain.upstreamMissing = missingUpstream;
      }
    } else if (impairedUpstream.length > 0) {
      // Upstream is active but weak → inherit vulnerability
      if (chain.status === 'running' || chain.status === 'operational') {
        chain.status = 'vulnerable';
        chain.upstreamNote = `Upstream ${impairedUpstream.join(', ')} chain is impaired`;
        chain.upstreamWeak = impairedUpstream;
      }
    }
  });
  // ─────────────────────────────────────────────────────────────────────────────

  // Second pass: propagate vulnerability from impaired upstream to dependents
  // (needed because first pass may not process chains in dependency order)
  activeChains.forEach(chain => {
    const upstream = chain.upstreamChains || [];
    if (upstream.length === 0 || atRest.has(chain)) return;
    if (chain.status === 'vulnerable' || chain.status === 'impaired') return; // already downgraded
    const impairedUpstream = upstream.filter(uid => {
      const up = activeChains.find(c => c.chainId === uid);
      return up && (up.status === 'impaired' || up.status === 'vulnerable');
    });
    if (impairedUpstream.length > 0) {
      chain.status = 'vulnerable';
      chain.upstreamNote = chain.upstreamNote ||
        `Upstream ${impairedUpstream.join(', ')} chain is impaired`;
      chain.upstreamWeak = impairedUpstream;
    }
  });

  return activeChains;
}

// ── Trade derivation from chains ──────────────────────────────────────────────
// These replace the heuristic export/import/localProduction computation in
// generateEconomicState with chain-first derivation.

/**
 * Derive primaryExports from active chains + nearby resource tradeGoods.
 * Three sources: raw resource outputs, chain processed outputs, entrepôt transit.
 */

// Institution gates for resource-derived trade goods.
// If a good appears here, it can only be exported if the settlement has
// an institution whose name includes the specified keyword.
// Goods NOT in this map are raw/extractable without processing.
const RESOURCE_GOOD_INST_GATES = {
  'shipbuilding_timber': { 'Milled lumber': 'sawmill' },
  'river_mills':         { 'Milled flour': 'mill', 'Processed grain': 'mill', 'Fulled cloth': 'fuller' },
  'river_clay':          { 'Fired brick': 'brickmaker', 'Pottery and ceramics': 'potter', 'Roof tiles': 'brickmaker' },
  // BAR6-RECORD (b): the mountain timber's planks and charcoal as the managed forest's (the half-way gap's sawmill and charcoal burner)
  'managed_forest':      { 'Milled timber': 'sawmill', 'Hardwood beams': 'carpenter', 'Charcoal': 'charcoal' }, 'mountain_timber': { 'Pine planks': 'sawmill', 'Charcoal': 'charcoal' },
  'foraging_areas':      { 'Alchemical reagents': 'alchemist' },
  'grain_fields':        { 'Milled flour': 'mill' },
  'grazing_land':        { 'Dairy products': 'dairy', 'Leather goods': 'tannery' },
  'iron_deposits':       { 'Basic metalwork': 'blacksmith', 'Weapons and armour': 'blacksmith' },
  'stone_quarry':        { 'Building materials': 'mason' },
  'precious_metals':     { 'Coin minting': 'mint', 'Jewellery': 'jewel' },
  'gemstone_deposits':   { 'Cut gemstones': 'jewel', 'Luxury goods': 'jewel' },
  'ancient_ruins':       { 'Rare texts': 'sage' },
  'magical_node':        { 'Arcane reagents': 'alchemist', 'Magical services': 'wizard' },
};

// Extraction gates for raw resource access.
// Even the raw form of a resource cannot be commercially exported unless the settlement
// has at least one institution capable of extracting it at a commercial scale.
// Surface-collectable resources (salt flats, foraging, hot springs) have no gate.
// Positional resources (crossroads, defended pass) have no gate.
const RESOURCE_EXTRACTION_GATES = {
  // Subterranean — require active mining/smithing to reach ore
  // At city+ scale: "multiple courthouses", "warehouse district" etc. don't mine.
  // Smelter, blacksmith, or any mine variant counts.
  'iron_deposits':      ['mine', 'smelter', 'blacksmith', 'forge'],
  'stone_quarry':       ['quarry', 'mason', 'stonemason', 'construction'],
  // coal_deposits: no extraction gate — resource desc explicitly 'Surface-accessible fuel'
  // Peat and surface coal seams are gathered like foraging, not mined.
  'precious_metals':    ['mine', 'smelter'],  // requires actual mining — jewellers buy refined metal, don't mine
  'gemstone_deposits':  ['mine'],                              // requires mining to extract gems from rock
  // Water — require organized fishing infrastructure at any tier.
  // Includes "fish market" (village), "fisher's landing" (hamlet), "fishmonger" (village),
  // "docks/port facilities" (town+), "harbour master's office" (city).
  'fishing_grounds':    ['fishmonger', 'dock', 'fishing', "fisher's", 'fishery', 'fish market', 'harbour', 'barge'],
  'river_fish':         ['fishmonger', "fisher's", 'fishing', 'dock', 'fish market', 'harbour', 'barge', 'ferry'],
  'river_mills':        ['mill'],  // the mill IS the extraction — without it, the mill site is unused
  'deep_harbour':       ['dock', 'port', 'harbour', 'shipyard'],
  // Timber — require organized harvesting at commercial scale
  'managed_forest':     ['sawmill', 'woodcutter', 'charcoal', 'carpenter', 'lumber'],
  'shipbuilding_timber':['sawmill', 'carpenter', 'shipyard'],
  // Hunting — require organized hunting or trapping operation
  'hunting_grounds':    ['hunter', 'wildfowl', 'warden', 'furrier'],
  // Desert terrain resources
  'camel_herds':        ['stable', 'caravanserai', 'market'],
  // Mountain timber — requires logging operation
  'mountain_timber':    ['sawmill', 'charcoal', 'carpenter', 'lumber'],
  // No gate: salt_flats, foraging_areas, ancient_grove, grain_fields, grazing_land,
  //          crossroads_position, defended_pass, ancient_ruins, hot_springs, magical_node,
  //          marshlands, fertile_floodplain, river_clay, oasis_water, date_palms,
  //          glass_sand, desert_salt, alpine_pasture, hot_springs_mineral
};

// TAIL-DEFECON-C (C1-A, the chair's rulings D6 and D7, 2026-11-14): the houses that WORK a land's good, for the MADE
// list only. The made list asks the export's own extraction gate above, widened (D7: "THE SMITH'S IRON STAYS") by the
// houses that work the good where no one digs it: a smith or a metalworker works bought iron into metalwork; a
// jeweller works gems. Every other gated resource's gate already names the houses that work its good (the sawmill,
// woodcutter and carpenter for timber; the fishers and the fish market for the catch; the mill for the mill site).
// The export gate itself is not widened: the export list does not move.
const MADE_HERE_WORKING_HOUSES = {
  'iron_deposits':     [...RESOURCE_EXTRACTION_GATES.iron_deposits, 'smith', 'metalworker'],
  'precious_metals':   [...RESOURCE_EXTRACTION_GATES.precious_metals, 'jewel'],
  'gemstone_deposits': [...RESOURCE_EXTRACTION_GATES.gemstone_deposits, 'jewel'],
};
// The same widening for a chain's outputs (CHAIN_OUTPUT_INST_GATES below, the export's own output gate): the made
// list reads 'tannery' as any tanner ("Tanners", "Tanner (established)") and 'blacksmith' as any smith.
const MADE_HERE_KEYWORD_WIDENING = {
  'tannery':    ['tannery', 'tanner'],
  'blacksmith': ['blacksmith', 'smith'],
};
// BAR6-RECORD (a) (6c-arms: "Advanced weapons and armor" made and exported by a hamlet's part-time smith, 37 instances
// of the census's 720; REVIEW-WIDE-6 C86447, C86484): THE HOUSES THAT MAKE FINE ARMS, the town-scale weapons chain's own
// processors (`supplyChainData.js`, Weapons & Armor: Specialized metalworkers, Blacksmiths (3-10)), keywords read
// id-first as every gate here. Read by the chain card's outputs (`computeActiveChains`), the made list and the exports
// (GOOD_WORKING_HOUSES). The village Blacksmith ("tools and horseshoes") and the part-time smith are not among them.
// ONE TABLE OF GOOD TO THE HOUSES THAT DIG, MAKE OR WORK IT (TAIL-DEFECON-C-2, C1-E: the chair's ruling D18,
// 2026-11-15), keywords read id-first through `institutionMatchesGate` on the town's own houses (never an "Access to
// …" row: another town's house works nothing here). Read by the made list for a chain output the export gates below
// (CHAIN_OUTPUT_INST_GATES), and by ALL THREE export steps of `deriveExportsFromChains`: a good leaves the town only
// where a house of THIS town works it. A good not named keeps the other gates alone. Coal and peat are not named:
// ungated by design (the extraction table's comment above).
export const FINE_ARMS = Object.freeze(['Advanced weapons and armor', 'Master-crafted weapons']); const FINE_ARMS_MAKERS = Object.freeze(['blacksmiths (', 'metalworker']); /** Does a house of this town make fine arms (BAR6-RECORD (a))? @param {ReadonlyArray<any>} housed */ export const fineArmsMadeHere = (housed) => FINE_ARMS_MAKERS.some(kw => (housed || []).some(i => institutionMatchesGate(i, kw))); const GOOD_WORKING_HOUSES = Object.freeze({
  // The made list's two worked goods (C1-A, D7): a cobbler works bought leather into boots; a jeweller or a
  // metalworker works bought gold and silver. (Raw gemstones stay the mine's; milled lumber the sawmill's.)
  'Boots and shoes':            ['cobbler'], // BAR6-RECORD (b): a tanner's leather is not yet boots (facts/halfWayGoods.js :: FINISHED_BY_HOUSE)
  'Precious metals':            ['mine', 'smelter', 'jewel', 'metalworker'],
  // The export side (C1-E). A toll is taken by a toll bridge, a customs house or a gate; the defended pass's toll is
  // the pass's own (the chair, 2026-11-15: the pass is its house), so that resource's goods are not asked.
  'Toll revenue':               ['toll', 'customs', 'gate', 'bridge'],
  'Toll income':                ['toll', 'customs', 'gate', 'bridge'],
  'Sea salt':                   ['salt'],
  // The flats' second good is the same salt under a twin name (D25, the chair, 2026-11-15): without it, it took Sea
  // salt's place in 21 towns with no salt works.
  'Salt for preservation':      ['salt'],
  'Pilgrim hospitality':        ['inn', 'tavern', 'alehouse', 'ale house', 'bath', 'waystation', 'caravanserai'],
  'Hospitality for travellers': ['inn', 'tavern', 'alehouse', 'ale house', 'bath', 'waystation', 'caravanserai'],
  'Glass blanks':               ['glass'],
  'Glassware':                  ['glass'],
  'Barrels and containers':     ['cooper'],
  // BAR6-RECORD (a) (LAW 6's 6c-arms, the chair's direction of BRIEF-BAR6; vetoable by the owner): WHAT A HOUSE CAN
  // MAKE. Fine arms are the forge's full trade (FINE_ARMS_MAKERS): a part-time smith or a lone village blacksmith
  // makes tools, shoes and plain weapons, never these.
  // BAR6-RECORD (b) (6c's pair lines: "none of it leaves" beside raw sand exported; "stops half-way: no leatherworkers'
  // guild finishes it" beside leather goods exported): the raw sand leaves where a glasshouse works the sand (the record's
  // exploitation reads the same house), and a tanner's leather is not yet leather goods: the cobbler finishes it
  // (`houseInputAtHand.js :: tradeFinisherIn`, the finisher by trade the half-way gap reads).
  'Advanced weapons and armor': FINE_ARMS_MAKERS, 'Master-crafted weapons': FINE_ARMS_MAKERS, 'Raw sand': ['glass'], 'Leather goods': ['cobbler'], 'Saddles and harness': ['cobbler'], 'Leather armour': ['cobbler'], 'Belts and straps': ['cobbler'],
  'Quality tools and weapons':  ['smith', 'metalwork'],
  'Bows and crossbows':         ['bowyer'],
  'Arrows (sheaf)':             ['bowyer'],
  'Dyed cloth':                 ['dyer'],
  // TAIL-DEFECON-C-4 (D33, the chair, 2026-11-15): flour, textiles, glass and pottery, read from the catalogue's houses.
  // Flour (and its export names, "Flour and meal", "Milled flour") is ground by a grain mill (Mill, Mills (2-5)); bread is baked by Bakers; cloth is woven or fulled
  // (Weavers/Textile workers, Fuller); clothing is made by a Tailor or Tailor's guild; glass by a Glassblower or
  // Glassmakers; pottery by a Potter. The raw goods of the land (the grain fields' and the mill site's "flour", the
  // mill site's "processed textiles", the glass sand's "glass", the river clay's "pottery") are rows too: a land's
  // commodity is made here only where a house that makes it stands.
  'flour': ['grain mill'], 'Flour and meal': ['grain mill'], 'Milled flour': ['grain mill'], 'Baked goods': ['baker'],
  'processed textiles': ['weaver', 'textile', 'fuller'], 'Processed textiles': ['weaver', 'textile', 'fuller'],
  'Fine wool cloth': ['weaver', 'textile', 'fuller'], 'Finished clothing': ['tailor'],
  'glass': ['glass'], 'Window glass': ['glass'], 'pottery': ['potter'],
  'River craft':                ['shipyard', 'boatyard'],
  'Ship construction':          ['shipyard', 'boatyard'],
  'Ocean-going vessels':        ['shipyard'],
  'River barges':               ['shipyard', 'boatyard'],
  'Books and manuscripts':      ['scribe', 'printing', 'librar', 'monaster', "sage's", 'chronicler', 'wizard'],
  'Fine metalwork and jewelry': ['jewel', 'metalwork', 'luxury goods'],
  'Fine textiles':              ['weaver', 'textile', 'tailor'],
  'Camel leather':              ['tann'],
});
// TAIL-DEFECON-C-4 (D34, the chair, 2026-11-15): A LAND'S GOOD THAT ONLY A HOUSE WINS FROM IT. Fishing grounds give no
// salt without a salt works (sea water is boiled or panned there); a fishery's catch does not make it. Asked by
// resource, so the salt flats' and the desert's salt keep the land's gate alone.
const LAND_GOOD_HOUSES = Object.freeze({ fishing_grounds: Object.freeze({ salt: ['salt'] }) });
/** @param {string} key @param {string} good @param {ReadonlyArray<any>} housed */
const landGoodMadeHere = (key, good, housed) => !(/** @type {any} */ (LAND_GOOD_HOUSES))[key]?.[good]
  || (/** @type {any} */ (LAND_GOOD_HOUSES))[key][good].some((/** @type {string} */ kw) => housed.some(i => institutionMatchesGate(i, kw)));
/**
 * A good is worked here where a house of this town that the table names for it stands (or the table names none).
 * @param {string} good @param {ReadonlyArray<any>} housed the town's houses, its fabric ("Access to …") left out
 */
function goodWorkedHere(good, housed) {
  const kws = GOOD_WORKING_HOUSES[good];
  return !kws || kws.some(kw => housed.some(i => institutionMatchesGate(i, kw)));
}

// Institution gates for chain-derived output goods.
// Even if a chain is active, some of its outputs are byproducts that require
// a specific additional institution to actually produce and export.
const isSawmill = (i) => institutionMatchesGate(i, 'sawmill'); const CHAIN_OUTPUT_INST_GATES = { // isSawmill: the sawn goods' house (sawnGoodFed)
  'Leather goods':          'tannery',
  'Leather armour':         'tannery',
  'Boots and shoes':        'tannery',
  'Saddles and harness':    'tannery',
  'Tanned leather':         'tannery',
  'Milled flour':           'mill',
  'Milled timber':          'sawmill',
  'Milled lumber':          'sawmill',
  'Fired brick':            'brickmaker',
  'Pottery and ceramics':   'potter',
  'Roof tiles':             'brickmaker',
  'Hardwood beams':         'carpenter',
  'Coin minting':           'mint',
  'Jewellery':              'jewel',
  'Cut gemstones':          'jewel',
  'Alchemical reagents':    'alchemist',
  'Basic metalwork':        'blacksmith',
  'Weapons and armour':     'blacksmith',
  'Building materials':     'mason',
  'Dairy products':         'dairy',
  'Fulled cloth':           'fuller',
  // Mining outputs — require active extraction, not just working purchased metal
  'Precious metals':        ['mine', 'smelter'],
  'Raw gemstones':          ['mine'],
  'Iron ore':               ['mine', 'smelter', 'blacksmith'],
  'Quarried stone':         ['quarry', 'mason', 'stonemason'],
  // Hunting outputs — require organized hunting or trapping
  'Game meat':              ['hunter', 'wildfowl', 'warden', 'furrier'],
  'Furs and pelts':         ['hunter', 'wildfowl', 'warden', 'furrier'],
  'Hunting trophies':       ['hunter', 'wildfowl', 'warden'],
  // Fish outputs — require organized fishing infrastructure
  'Salted fish':            ['fishmonger', "fisher's", 'fishing', 'dock', 'fish market', 'harbour', 'barge'],
  'Smoked seafood':         ['fishmonger', "fisher's", 'fishing', 'dock', 'fish market', 'harbour'],
  'River fish':             ['fishmonger', "fisher's", 'fishing', 'dock', 'fish market', 'harbour', 'barge', 'ferry'],
  'Freshwater catch':       ['fishmonger', "fisher's", 'fishing', 'dock', 'fish market', 'harbour', 'barge', 'ferry'],
};


/** The goods panel's toggle key, `<tier>_good_<good>` (TradeDynamicsPanel.jsx :: goodKey). */
const GOOD_TOGGLE_KEY = /_good_(.+)$/;

/**
 * THE GOODS PANEL'S EXCLUSION as an export list reads it (TOGGLES (b), 2026-12-05): a toggle whose `allow` is false strikes
 * every entry that carries its good's name, case aside ("Raw wool (transit)" carries "Raw wool"). Returns the list itself when
 * the toggle excludes nothing. Lifted out of deriveExportsFromChains so generateEconomicState strikes with the same predicate
 * after the writers that come later (the service exports, the finished-goods bonus), which never read the toggle.
 * @param {string[]} list @param {string} key @param {{ allow?: unknown }} val
 * @returns {string[]}
 */
export function strikeExcludedGood(list, key, val) {
  const name = key.match(GOOD_TOGGLE_KEY)?.[1];
  return name && val.allow === false ? list.filter(e => !e.toLowerCase().includes(name.toLowerCase())) : list;
}

/** Whether none of the chain's own institutions stands on it: the trading institutions of the passing table opened it. @param {any} c */
const openedByTradersAlone = (c) => !Object.values(SUPPLY_CHAIN_NEEDS).some((need) => need.chains.some((chain) => chain.id === c.chainId && chain.processingInstitutions.some((p) => c.processingInstitutions.includes(p))));
/**
 * THE WARES THAT PASS THROUGH, on the record's exports: each by its own name with the transit mark, once, after everything the place sells. Written
 * last of all (`generateSettlementPipeline.js`), when the lists are filled and the income is weighed, so a passing ware takes no place from a good made
 * here and moves nothing else; and written on the record, so the maker can take each off. None under a siege; taxed where the exports are; none the
 * maker excluded before the forging or took off since.
 * @param {any} economicState its exports are written @param {any} config the settlement's @param {Record<string, any>} [goodsToggles]
 */
export function seatPassingWares(economicState, config, goodsToggles) {
  const chains = (economicState?.activeChains || []).filter(passesOnly);
  const stress = [...(config?.stressTypes || []), ...(config?.intendedStressTypes || [])];
  if (chains.length === 0 || !Array.isArray(economicState.primaryExports) || stress.includes('under_siege')) return;
  const bare = (/** @type {unknown} */ x) => String(x).replace(/(?:\s*\((?:transit|naval route only|taxed by occupation)\))+$/i, '').toLowerCase();
  const wares = chains.flatMap((/** @type {any} */ c) => PASSING_TRADE[c.chainId].wares), own = withoutPassingWares(economicState.primaryExports, economicState, config);
  const held = new Set([...own, ...struckFrom(config?.customTradeGoods, 'exports')].map(bare));
  let passing = wares.filter((ware) => !held.has(bare(ware)) && held.add(bare(ware))).map((ware) => `${ware} (transit)${stress.includes('occupied') ? ' (taxed by occupation)' : ''}`);
  for (const [key, val] of Object.entries(goodsToggles || {})) passing = strikeExcludedGood(passing, key, val);
  economicState.primaryExports = [...own, ...passing];
}

export function deriveExportsFromChains(
  activeChains,
  nearbyResources,
  tier,
  route,
  stressTypes = [],
  goodsToggles = {},
  depletedResources = [],
  institutions = [],
  worldLaw = null,
  foodRecord = null,
) {
  // Isolated low-tier settlements are subsistence only — nothing leaves, no trade route exists
  const SUBSISTENCE_TIERS = ['thorp', 'hamlet', 'village'];
  if (route === 'isolated' && SUBSISTENCE_TIERS.includes(tier)) {
    return []; // no exports — produce for local consumption only
  }

  const isSieged   = stressTypes.includes('under_siege');
  const isOccupied = stressTypes.includes('occupied');
  const exports    = new Set();

  const depletedKeys = new Set(
    depletedResources.map(resource => resourceKeyForLabel(resource) || resource),
  );
  // COHERENCE-AGREE-4 (item 3′): the refusal is the leaf's (domain/chainYield.js), the one predicate every page
  // that prints a town's chain outputs reads too.
  const isDepletedResource = (resource) => depletedKeys.has(resourceKeyForLabel(resource));
  // COHERENCE-AGREE-6 (F2): a good only refused chains make is not sold, from any branch below.
  const refusedOnly = goodsOnlyRefusedChainsMake(activeChains, isDepletedResource);

  // 1. Raw material exports from nearby resources (what the land provides directly)
  // Skip depleted resources — they're consumed locally, nothing available to export
  // For processed goods (e.g. "Weapons and armour" from iron_deposits), check that the
  // settlement has the required institution before adding to exports.
  // Use actual settlement institution names for gating processed exports.
  // This prevents "Access to external mill" from passing the 'mill' keyword check —
  // we match only the institution name as a whole, not substrings of longer names.
  // Id-first for stamped institutions (rename-proof exports), with the bespoke
  // gate name-predicate — including the 'mill' ≠ "access to external mill"
  // special case — preserved as the fallback for unstamped institutions
  // (A+ generators.6). id-match === name-predicate by construction → golden-stable.
  const _hasInstForGate = (keyword) => institutions.some(i => institutionMatchesGate(i, keyword));
  // C1-E (D18): the houses that work a good, the town's own (GOOD_WORKING_HOUSES).
  const housedHere = (institutions || []).filter(i => i && !isFabricInstitution(i));

  nearbyResources.forEach(rk => {
    if (depletedKeys.has(rk)) return; // depleted: no surplus to export
    const rd = RESOURCE_DATA[rk];
    if (!rd?.tradeGoods) return;
    // Extraction gate: some resources require an institution to access at commercial scale.
    // Without a mine you can't export iron ore; without a sawmill/woodcutter you can't export timber.
    const extractionKws = RESOURCE_EXTRACTION_GATES[rk];
    if (extractionKws && !extractionKws.some(kw => _hasInstForGate(kw))) return;
    // Processing gate: finished goods within this resource require specific institutions.
    const gatesForResource = RESOURCE_GOOD_INST_GATES[rk] || {};
    // FOOD-EXPORTS: the land's food goods are offered as a surplus only when the food
    // record says the place grows more than it eats (foodBalance.js :: offersFoodSurplus).
    // F3 unit 2b: its own-food processed goods (cheese, dried fruit, dairy) only on a surplus too.
    ownFoodGoodsHeldByFoodRecord(goodsHeldByFoodRecord(rd.tradeGoods, foodRecord), rk, foodRecord).forEach(g => {
      const requiredInst = gatesForResource[g];
      if (requiredInst && !_hasInstForGate(requiredInst)) return; // institution not present
      if (refusedOnly.has(g.toLowerCase())) return; // the card says the chain does not yield it now
      if (rk !== 'defended_pass' && !goodWorkedHere(g, housedHere)) return; // C1-E: no house here works it (the pass is its toll's house)
      exports.add(g);
    });
  });

  // 2. Processed outputs from non-impaired, exportable chains
  // Skip chains whose primary resource is depleted (consumed locally, nothing left to export)
  // Also gate byproduct outputs that require a specific additional institution.
  activeChains
    .filter(ch => ch.exportable && !chainYieldRefused(ch, isDepletedResource))
    .forEach(chain => ownFoodGoodsHeldByFoodRecord(goodsHeldByFoodRecord(chain.outputs, foodRecord), chain.chainId, foodRecord).slice(0, 2).forEach(o => {
      const requiredInst = CHAIN_OUTPUT_INST_GATES[o];
      if (requiredInst) {
        const kws = Array.isArray(requiredInst) ? requiredInst : [requiredInst];
        if (!kws.some(kw => _hasInstForGate(kw))) return;
      }
      if (!goodWorkedHere(o, housedHere) || !sawnGoodFed(o, nearbyResources, depletedResources, institutions, isSawmill, RESOURCE_CHAINS)) return; // C1-E: no house here works it; R1: a sawn good needs the sawmill's timber
      exports.add(o);
    }));

  // 3. Entrepôt transit goods — flagged distinctively (COHERENCE-AGREE-6, F2: a chain the leaf refuses sends none)
  // One line for each such chain, as it always was, so that nothing after this moves by it; a trade opened by trading institutions alone, none of
  // the chain's own, writes none here. `seatPassingWares` puts every passing ware in these lines' place, by its own name, at the very end.
  activeChains
    .filter(c => c.entrepot && !(passesOnly(c) && openedByTradersAlone(c)) && !chainYieldRefused(c, isDepletedResource))
    .forEach(chain => goodsHeldByFoodRecord(chain.outputs, foodRecord).slice(0, 1).forEach(o => {
      // C1-E: a transit good passes through untouched; a toll on it is earned, and only where a house takes it.
      if (/^toll /i.test(o) && !goodWorkedHere(o, housedHere)) return;
      exports.add(`${o} (transit)`);
    }));

  // Apply stress: siege collapses exports, occupation taxes them
  let list = [...exports];
  if (isSieged) {
    const maritimeSupply =
      worldLaw?.supportsMaritime?.()
      ?? route === 'port';
    list = maritimeSupply
      ? list.slice(0, 3).map(e => `${e} (naval route only)`)
      : [];
  } else if (isOccupied) {
    list = list.slice(0, 5).map(e => `${e} (taxed by occupation)`);
  }

  // Apply forced/excluded goods from DM toggles
  if (goodsToggles && Object.keys(goodsToggles).length > 0) {
    Object.entries(goodsToggles).forEach(([key, val]) => {
      const name = key.match(GOOD_TOGGLE_KEY)?.[1];
      if (!name) return;
      if (val.force && !list.some(e => e.toLowerCase().includes(name.toLowerCase()))) list.push(name);
      else list = strikeExcludedGood(list, key, val);
    });
  }

  // Deduplicate (transit versions may duplicate raw versions)
  const seen = new Set();
  list = list.filter(e => {
    const base = e.replace(' (transit)', '').replace(' (naval route only)', '').replace(' (taxed by occupation)', '').toLowerCase();
    if (seen.has(base)) return false;
    seen.add(base);
    return true;
  });

  return seatForcedExports(list.slice(0, 12), goodsToggles, tier); // row 321: the cut never takes a good the maker forced
}

/**
 * Derive primaryImports from chain dependency gaps + tier-based necessities.
 * Imports = what chains need but the settlement doesn't have locally.
 */
export function deriveImportsFromChains(activeChains, nearbyResources, tier, route, necessityImports = [], hasMagicTrade = false) {
  // Isolated low-tier settlements have no trade route — nothing comes in
  const SUBSISTENCE_TIERS = ['thorp', 'hamlet', 'village'];
  if (
    !hasMagicTrade
    && (
      route === 'none'
      || (
        route === 'isolated'
        && SUBSISTENCE_TIERS.includes(tier)
      )
    )
  ) {
    return []; // no imports — self-sufficient or going without
  }

  const imports = new Set();

  // 1. Resources required by active chains not covered by nearby resources
  // Clean compound labels ("Iron + fuel") to the primary resource only
  activeChains.forEach(chain => {
    if (chain.dependency) {
      const raw = chain.dependency.resource || '';
      // Take only the first part if compound (e.g. "Iron + fuel" → "Iron")
      const clean = raw.split(/\s*[+/]\s*/)[0].trim();
      if (clean) imports.add(clean);
    }
  });

  // 2. Legacy necessity imports (things generator flagged as always-needed)
  necessityImports.forEach(i => imports.add(i));

  // 3. Upstream dependency imports — chains running without their upstream chain
  // These represent intermediate goods that must be imported to sustain the chain
  // UPSTREAM_IMPORT_LABELS: moved whole to `data/supplyLineTables.js` (LOOK LEDGER 6, W1; E-87 point 3).
  activeChains.forEach(chain => {
    if (!chain.upstreamMissing || chain.upstreamMissing.length === 0) return;
    if (['isolated', 'none'].includes(route) && !hasMagicTrade) return;
    chain.upstreamMissing.forEach(missingId => {
      const label = UPSTREAM_IMPORT_LABELS[missingId];
      if (label) imports.add(label);
    });
  });

  // 4. Tier-based structural imports not yet covered
  if (['town','city','metropolis'].includes(tier)) {
    const hasGrain = nearbyResources.some(r => r.includes('grain') || r.includes('floodplain'));
    if (!hasGrain) imports.add('Bulk grain and foodstuffs');
  }
  if (['city','metropolis'].includes(tier)) {
    imports.add('Luxury textiles and exotic goods');
  }
  if (tier === 'metropolis') {
    imports.add('Bulk raw materials and agricultural goods');
  }

  // Remove anything already in exports (avoid import=export duplicates)
  // Also filter abstract/internal labels that aren't real tradeable goods
  const ABSTRACT_IMPORTS = new Set([
    ...NOT_CARRIED_NEEDS, 'Trade access', // the things that cannot be carried (`data/supplyLineTables.js`, LOOK LEDGER 6, W1)
    'Trade access + grain', 'Trade access + commodities',
    'Trade access + harbour', 'Trade route access',
  ]);
  const importList = [...imports].filter(i => Boolean(i) && !ABSTRACT_IMPORTS.has(i));
  return importList.slice(0, 10);
}

/**
 * Derive localProduction from available resource commodities + locally-run chains.
 */
/** @param {string} raw */
const normalizeRaw = (raw) => String(raw || '').toLowerCase().replace(/[_\s]+/g, ' ').trim();
// D30 (b): the record's exploitation models a chain only where the terrain allows its raw. This restates
// `resourceGenerator.js :: terrainAllowsResource` (and its synonyms) because importing it closes an import cycle
// (resourceGenerator -> economicGenerator -> economic state -> this file; `scripts/boot-smoke.mjs` holds the graph
// acyclic). `tests/generators/tailDefeconMadeListWhole.test.js` holds the two equal on every terrain and every raw.
/** @type {Readonly<Record<string, string[]>>} */
const RAW_TERRAIN_SYNONYMS = Object.freeze({
  'copper ore':      ['copper'],
  'gold/silver ore': ['precious_metals'],
  'gemstones':       ['gemstone_deposits'],
  'glass sand':      ['glass_sand'],
  'animal hides':    ['hides'],
});
/** @param {ReadonlyArray<string>} allowedResources @param {string} rawResource */
export function madeListTerrainAllowsRaw(allowedResources, rawResource) {
  const raw = String(rawResource || '').toLowerCase();
  const synonyms = RAW_TERRAIN_SYNONYMS[raw] || [];
  return (allowedResources || []).some((r) => {
    const v = String(r).toLowerCase();
    return v.includes(raw) || synonyms.some((syn) => v.includes(syn));
  });
}
// D30 (b): the resource chains by the raw they take (`rawResource`, normalized as the exploitation record's own token).
/** @type {Map<string, Array<any>>} */
const RAW_CHAINS = new Map();
Object.values(RESOURCE_CHAINS).forEach((chain) => {
  const raw = normalizeRaw(/** @type {any} */ (chain).rawResource);
  if (raw) RAW_CHAINS.set(raw, [...(RAW_CHAINS.get(raw) || []), chain]);
});

export function deriveLocalProductionFromChains(
  activeChains,
  nearbyResources,
  depletedResources = [],
  institutions = null,
  terrainType = null,
) {
  // TAIL-DEFECON-C (C1-A, D6/D7): A GOOD IS MADE WHERE A HOUSE THAT DIGS IT OR WORKS IT STANDS. What the land provides
  // is made here only where a house of THIS town works it (MADE_HERE_WORKING_HOUSES, else the export's own
  // RESOURCE_EXTRACTION_GATES), and a chain makes its outputs here only where a house of THIS town processes it: the
  // fabric of the place ("Access to parish church", "Access to external mill", the dwellings, the water) is the walk
  // to another town's house, not a house (`institutionalCatalog.js :: isFabricInstitution`). A caller that passes no
  // roster (the world pulse's resource re-derivation) keeps the land's reading.
  const housed = Array.isArray(institutions)
    ? institutions.filter(i => i && !isFabricInstitution(i))
    : null;
  const landWorkedHere = (key) => {
    if (!housed) return true;
    const kws = MADE_HERE_WORKING_HOUSES[key] || RESOURCE_EXTRACTION_GATES[key];
    return !kws || kws.some(kw => housed.some(i => institutionMatchesGate(i, kw)));
  };
  const chainHeldHere = (chain) => !housed
    || (chain.processingInstitutions || []).some(p => housed.some(i => institutionMatchesProcessor(i, p)));
  // A chain's processors are wider than its outputs' makers (the river-milling chain runs on a grain Mill and names
  // "Milled lumber"; the stone chain runs on a Brickmaker and names "Quarried stone"; the brewing chain runs on a
  // Cooper and names "Barrels and containers" beside a Dyer's "Dyed cloth"): an output is made here only where a house
  // that makes or works it stands. TAIL-DEFECON-C-3 (D30 (a), the chair, 2026-11-15): THE WHOLE TABLE
  // (GOOD_WORKING_HOUSES, the one the export steps read) is asked for every good it names; a good it does not name
  // keeps the export's output gate (CHAIN_OUTPUT_INST_GATES, widened as above), else no gate.
  const outputMadeHere = (good) => {
    if (!housed) return true;
    if (GOOD_WORKING_HOUSES[good]) return goodWorkedHere(good, housed);
    const gate = CHAIN_OUTPUT_INST_GATES[good];
    if (!gate || !sawnGoodFed(good, nearbyResources, depletedResources, institutions, isSawmill, RESOURCE_CHAINS)) return !gate; // R1 (BAR4-RECORD): a sawn good needs the sawmill's timber
    const kws = (Array.isArray(gate) ? gate : [gate]).flatMap(kw => MADE_HERE_KEYWORD_WIDENING[kw] || [kw]);
    return kws.some(kw => housed.some(i => institutionMatchesGate(i, kw)));
  };
  // TAIL-DEFECON-C-3 (D30 (b), the chair, 2026-11-15): A GATHERED OR HERDED GOOD IS MADE WHERE THE LAND GIVES IT AND IT
  // IS WORKED. A land's commodity that a resource chain takes as its raw (wool, animal hides, medicinal herbs, timber,
  // clay, …: RESOURCE_CHAINS by `rawResource`) is made here only where a house of this town works that chain, asked
  // exactly as the record's own exploitation asks it (`resourceGenerator.js :: institutionSupportsChain`: a house
  // carrying one of the chain's processing tags, or named among its processors; never custom content). So the made
  // list and `resourceAnalysis.exploitation` agree: a raw the record names "unexploited" is not listed as made (D15).
  // A commodity no chain takes (honey, dates, coal, peat, …) keeps the land's gate alone; COAL AND PEAT stay as
  // designed (no chain takes them).
  const nativeHouses = Array.isArray(institutions)
    ? institutions.filter(i => i && !isMaterializedCustomContent(i))
    : null;
  const rawWorkedHere = (good) => {
    if (!nativeHouses) return true;
    const allowed = terrainType ? TERRAIN_DATA[terrainType]?.allowedResources : null;
    // the record's own activation: a chain the terrain does not allow is not modelled there, so it is not "unexploited"
    const chains = (RAW_CHAINS.get(normalizeRaw(good)) || [])
      .filter(chain => !allowed || madeListTerrainAllowsRaw(allowed, chain.rawResource));
    if (!chains.length) return true;
    return chains.some(chain => nativeHouses.some(i => (
      institutionHasAnyTag(i, chain.processingTags || [])
      || (chain.processingInstitutions || []).some(name => name === i.name)
    )));
  };
  const local = new Set();
  const depleted = new Set(
    depletedResources.map(resource => resourceKeyForLabel(resource) || resource),
  );
  // COHERENCE-AGREE-6 (F2): the one predicate (domain/chainYield.js) — a good only refused chains make is not
  // produced locally, whether the land's commodity list or a chain would name it.
  const refusedOnly = goodsOnlyRefusedChainsMake(activeChains);

  // 1. Terrain commodities — what the land intrinsically provides
  nearbyResources.forEach(rk => {
    const key = resourceKeyForLabel(rk) || rk;
    if (depleted.has(key)) return;
    if (!landWorkedHere(key)) return; // C1-A: no house here digs or works it
    const rd = RESOURCE_DATA[key];
    if (rd?.commodities) rd.commodities.forEach(c => {
      const good = c.replace(/_/g, ' ');
      if (!rawWorkedHere(good)) return; // D30 (b): the record's exploitation names no house at this raw
      // D33: a house of the table makes it, or it is not made here; D34: the coast's salt only by a salt works
      if (housed && (!goodWorkedHere(good, housed) || !landGoodMadeHere(key, good, housed))) return;
      if (!refusedOnly.has(good.toLowerCase())) local.add(good);
    });
  });

  // 2. Outputs from chains activated by an available local input. A depleted
  // primary can still be listed as an impaired chain for diagnosis, but it
  // cannot quietly contribute goods to the production ledger.
  activeChains
    .filter(c => (
      c.activatedByResource
      && !chainYieldRefused(c)
      && c.resourceInputAvailable !== false
      && chainHeldHere(c) // C1-A: a house of this town processes it
    ))
    .forEach(chain => chain.outputs.slice(0, 2).filter(outputMadeHere).forEach(o => local.add(o)));

  // TAIL-DEFECON-C (C2-A, the chair's ruling D6, 2026-11-14): a category key is not a good.
  return [...local].filter(good => !isCategoryNotGood(good));
}

// TAIL-DEFECON-C (C2-A, the chair's ruling D6): the made list names GOODS. Four of these are the resource data's
// category keys (`trade_access`, `maritime_access`, `luxury`, `water`: what the land affords, not a thing made) and
// three are chain outputs that are revenues or a position (`Toll income`, `Market taxes`, `Strategic control`). A
// declared list of seven (RECORD-MEASURE-1 row c2: 302 towns printed one of them under "Produced locally"); the
// resource card and the chain card keep them, this list alone drops them.
const CATEGORY_KEYS_NOT_GOODS = new Set([
  'trade access', 'maritime access', 'toll income', 'market taxes', 'luxury', 'strategic control', 'water',
]);
/** @param {unknown} good */
const isCategoryNotGood = (good) => CATEGORY_KEYS_NOT_GOODS.has(String(good).trim().toLowerCase());

// ── Institutional Services ────────────────────────────────────────────────────
// Tertiary economy — services generated by institutions without a production chain.
// These contribute to exports and income sources independently of the chain system.

const INSTITUTIONAL_SERVICE_MAP = [
  // Banking & Finance
  { patterns:['banking house','banking district','money changer'],
    output:'Financial services', exportLabel:'Financial services (letters of credit)',
    incomeLabel:'Banking & Finance', exportable:true, color:'#2a3a7a' },
  // Legal
  { patterns:['courthouse','multiple courthouse','court building'],
    output:'Legal services', exportLabel:'Legal services (contracts, notarial)',
    incomeLabel:'Legal Services', exportable:true, color:'#3a3a3a' },
  // Religious / Pilgrimage
  { patterns:['cathedral','major monaster','monastery','pilgrim'],
    output:'Religious services', exportLabel:'Pilgrimage & religious tourism',
    incomeLabel:'Religious Revenue', exportable:true, color:'#5a3a1a' },
  // Education
  { patterns:['university','academy of magic','academy'],
    output:'Higher education', exportLabel:'Educational services (degrees, training)',
    incomeLabel:'Education & Scholarship', exportable:true, color:'#1a3a7a' },
  // Military / Mercenary — requires substantial military infrastructure (city+)
  // TAIL-DEFECON-C (row 03905, the chair's ruling D1): a garrison or a city watch is not for hire; the service
  // stands only where a company that hires out its swords stands too (`requiresAny`). ROUND 2 (7): a hireling hall hires out porters.
  { patterns:['mercenary quarter','multiple garrison','professional city watch'],
    requiresAny:['mercenary quarter','free company hall','hired blades'],
    output:'Armed escort & mercenary hire', exportLabel:'Military contract services',
    incomeLabel:'Military Contracts', exportable:true, color:'#8b1a1a' },
  // Arcane
  { patterns:['mages\' guild','mages district','academy of magic','spellcasting service'],
    output:'Arcane & spellcasting services', exportLabel:'Arcane services (identification, enchanting)',
    incomeLabel:'Arcane Services', exportable:true, color:'#5a2a8a' },
  // Medical
  { patterns:['major hospital','hospital network','small hospital'],
    output:'Medical & surgical services', exportLabel:null,
    incomeLabel:'Medical Services', exportable:false, color:'#8b1a1a' },
  // Entertainment / Culture
  { patterns:['colosseum','arena','bardic college','opera house','multiple theater'],
    output:'Entertainment & cultural tourism', exportLabel:'Cultural tourism revenue',
    incomeLabel:'Entertainment & Culture', exportable:true, color:'#7a3a1a' },
  // Waterborne trade. A dock is valid on a river and therefore cannot, by
  // itself, prove ocean-going commerce. The projection below promotes this to
  // maritime wording only when an explicitly maritime institution survives
  // the canonical world-law filter.
  { patterns:['docks/port','major port','navy','shipyard'],
    output:'Waterborne freight services', exportLabel:'Waterborne freight services (cargo, pilotage)',
    incomeLabel:'Port Revenue', exportable:true, color:'#1a4a6a',
    waterborne:true },
  // Library / Knowledge
  { patterns:['great library','sage'],
    output:'Research & scholarly services', exportLabel:'Scholarly services (research access, rare texts)',
    incomeLabel:'Scholarly Revenue', exportable:true, color:'#2a4a2a' },
  // Alchemy
  { patterns:['alchemist quarter','alchemist shop'],
    output:'Alchemical products & services', exportLabel:'Alchemical trade (potions, reagents)',
    incomeLabel:'Alchemical Trade', exportable:true, color:'#5a2a8a' },
  // Planar
  { patterns:['planar trader','planar embassy'],
    output:'Extraplanar goods & services', exportLabel:'Planar trade access',
    incomeLabel:'Planar Commerce', exportable:true, color:'#1a1a5a' },
];

/**
 * Derive institutional service entries from the settlement's actual institutions.
 * Returns entries suitable for Economic Flows display and income source contribution.
 * @param {Array} institutions  - settlement.institutions array
 * @returns {Array} serviceEntries
 */
// D19: the houses that work water, beside which a dock is a water dock (the harbour master's office is the docks' own
// office, seated with them by the airship override, so it proves no water); and the air dock's twin of the service.
const WATER_WORKING_HOUSES = ['ferry', 'barge', 'shipyard', 'boatyard', 'fisher', 'fishing'];
const AIRSHIP_FREIGHT_OUTPUT = 'Airship freight services';
const AIRSHIP_FREIGHT_EXPORT = 'Airship freight services (cargo, mooring)';
export function deriveInstitutionalServices(institutions = []) {
  const services = [];
  const usedLabels = new Set();

  INSTITUTIONAL_SERVICE_MAP.forEach(def => {
    // Membership decided by catalog id (rename-proof) for stamped institutions,
    // substring fallback for unstamped — matched[] still reports display names.
    // id-match === substring-match for catalog institutions by construction, so
    // the derived services are byte-identical for generated rosters.
    const matched = institutions
      .filter(i => def.patterns.some(p => institutionMatchesKeyword(i, p)))
      .map(i => (i.name || '').toLowerCase());
    if (matched.length === 0) return;
    if (def.requiresAny && !institutions.some(i => def.requiresAny.some(p => institutionMatchesKeyword(i, p)))) return;
    if (usedLabels.has(def.incomeLabel)) return;
    usedLabels.add(def.incomeLabel);
    const maritime = def.waterborne === true && matched.some(name => (
      /\b(?:major port|navy|shipyard)\b/i.test(name)
    ));
    // TAIL-DEFECON-C-2 (D19, the chair's ruling, 2026-11-15): AN AIR DOCK'S DOCKS. Where an airship dock stands and no
    // house of the town works water but the docks and the harbour master (the AIRSHIP OVERRIDE of
    // `steps/cascadePass.js` seats those for the air dock whatever the route), the docks are the air dock's, and the
    // service is named for the air. On the census's 720 that state is exactly the 11 towns with no water.
    const airborne = def.waterborne === true && !maritime
      && institutions.some(i => institutionMatchesKeyword(i, 'airship docking'))
      && !institutions.some(i => WATER_WORKING_HOUSES.some(p => institutionMatchesKeyword(i, p)));

    services.push({
      type: 'institutional_service',
      label: def.incomeLabel,
      icon: def.icon,
      color: def.color,
      output: maritime ? 'Port & maritime services' : airborne ? AIRSHIP_FREIGHT_OUTPUT : def.output,
      exportLabel: maritime
        ? 'Maritime services (cargo, pilotage)'
        : airborne ? AIRSHIP_FREIGHT_EXPORT : def.exportLabel,
      exportable: def.exportable,
      institutions: matched.slice(0, 2),
      status: 'operational', // services don't impair unless institution itself is gone
    });
  });

  return services;
}

/**
 * Derive service-economy exports from institutional services.
 * Only exports from institutions that can actually attract external demand, and no service only a refused chain yields (`refusedOnly`, the leaf's goods set: COHERENCE-AGREE-8, F2's fifth writer).
 */
export function deriveServiceExports(institutionalServices, refusedOnly = new Set()) {
  return institutionalServices
    .filter(s => s.exportable && s.exportLabel && !refusedOnly.has(String(s.output).toLowerCase()) && !refusedOnly.has(String(s.exportLabel).replace(/\s*\([^)]*\)$/, '').toLowerCase()))
    .map(s => s.exportLabel);
}

// COHERENCE-AGREE-4 (item 3′): at the end of the file so no line cited above it moves.
import { chainYieldRefused, goodsOnlyRefusedChainsMake } from '../domain/chainYield.js';

/**
 * The good a service export sells (COHERENCE-AGREE-8, F2's fifth writer): the map's `output` for its export label,
 * so the receipt's member judges "Educational services (degrees, training)" by "Higher education", the good the
 * chain card names. At the end of the file so no line cited above it moves.
 * @param {unknown} label @returns {string | null}
 */
export function serviceGoodOfExportLabel(label) {
  if (label === 'Maritime services (cargo, pilotage)') return 'Port & maritime services';
  if (label === AIRSHIP_FREIGHT_EXPORT) return AIRSHIP_FREIGHT_OUTPUT; // D19
  return INSTITUTIONAL_SERVICE_MAP.find((d) => d.exportLabel === label)?.output ?? null;
}
import { seatForcedExports } from './economy/forcedExports.js'; // at the END so no cited line moves
