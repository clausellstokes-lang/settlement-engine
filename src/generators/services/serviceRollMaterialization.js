/**
 * Materialize institution-owned services into the public category buckets.
 *
 * This is the seeded portion of available-service generation. Its ordering is
 * deliberately self-contained: institutions are visited in roster order and
 * each provider resolves its services once. Every roll stands on its own key
 * (`serviceRolls.js`), so none waits on another. Post-roll criminal overlays remain
 * in the public orchestrator because they consume the completed bucket state.
 */

import { getActiveRng } from '../../kernel/rngContext.js';
import { getInstFlags } from '../helpers.js';
import { classifyService } from './serviceClassifier.js';
import { getServiceTierInfo, serviceDomainOf } from './serviceAvailability.js';
import { keepOf, boughtShare } from '../../domain/facts/keep.js';
import { keyedRoll, serviceRollSeed } from './serviceRolls.js';
import { getServicesForInstitution } from './institutionServices.js';
import {
  clearCustomDefinitionIdentity,
  mergeCustomDefinitionIdentity,
  projectCustomDefinitionIdentity,
} from '../../domain/content/customDefinitionIdentityProjection.js';
import {
  isMaterializedCustomContent,
  nativeSemanticName,
} from '../../domain/content/customContentSemanticAuthority.js';
import { idOfHouse } from '../../domain/facts/supplyStory.js';
import { birthFactsOf } from '../../domain/facts/factsOf.js';
import { courtHoldersOf, defenceOf } from '../../domain/facts/defence.js'; // BAR6-CRIME (e): the court and the gaol; BAR8-K-WATCH (13a): the court the Legal row prints
import { drawDeclared, lineText } from '../../domain/facts/drawDeclared.js'; import { SERVICE_DESC_SIBLINGS } from '../../data/institutionServices.js';

const CRIMINAL_INSTITUTION_KEYWORDS = Object.freeze([
  'thieves',
  'black market',
  'smuggl',
  'street gang',
  'front business',
  'assassin',
  'gambling den',
  'underground',
  'red light',
  'criminal faction',
]);

/**
 * The crime-scaled gate models illicit supply from criminal providers. A
 * legitimate provider's service must not disappear merely because the wider
 * settlement is lawful.
 *
 * @param {Record<string, unknown>} institution
 */
function isCriminalProvider(institution) {
  const category = String(institution.category || '').toLowerCase();
  if (
    isMaterializedCustomContent(
      /** @type {unknown} */ (institution),
    )
  ) return false;
  if (category === 'criminal') return true;
  const name = nativeSemanticName(institution).toLowerCase();
  return CRIMINAL_INSTITUTION_KEYWORDS.some(keyword => (
    name.includes(keyword)
  ));
}

/**
 * Whether the roster holds a criminal house BY NAME (a keyword of the same list; a custom house never counts). The
 * orchestrator's informal-crime fallback reads it over the whole roster (moved from `servicesGenerator.js`, whose copy
 * of the keyword list was this one, word for word). Unlike `isCriminalProvider`, a house's `category` alone is no
 * criminal house here: the fallback has always read names only.
 *
 * @param {ReadonlyArray<unknown>} institutions
 * @returns {boolean}
 */
export function hasCriminalInstitution(institutions) {
  return institutions.some((inst) => {
    if (isMaterializedCustomContent(inst)) return false;
    const name = nativeSemanticName(inst).toLowerCase();
    return CRIMINAL_INSTITUTION_KEYWORDS.some((kw) => name.includes(kw));
  });
}

// THE LAWLESS ROW'S DESCRIPTION (BAR8-K-WATCH-2, BR29: moved here from `servicesGenerator.js`; the row's NAME stays there,
// spelled once beside the overlay's two push sites, which write `{ name, ...lawlessRow(...), institution }`: the same keys in
// the same order).
export const THERE_IS_NO_OFFICIAL_RECOURSE_HERE_DISPUTES_END_WITH_WHOEVER_CAN_APPLY_MORE_VIOLENCE_OR_PAY_MORE_FOR_PROTECTION = 'The law here is slow and easily outbid. A quarrel goes to whoever can hit harder or pay more for protection.';
// BAR6-CRIME (BRIEF-BAR6 (e), LAW 9's 9a.lawless; the wide read's C172465; vetoable by the owner): "easily outbid" and
// "disputes end with whoever can apply more violence" are false where the town keeps its own court and its own gaol (the
// defence home's `court` and `prison`, `facts/defence.js`), beside "A functioning court and prison mean crimes carry real
// consequences". There the row keeps its draw, its place and its name (the name is the service's identity, declared in
// `crisisDependence.js :: SERVICE_DEPENDENCE`) and takes its twin description: the law is slow, and coin buys it quicker.
// BAR8-K-WATCH (13a, BAR8-AUDIT-K's 13a.court; C39616): "The court sits" is the LEGAL ROW'S court, the atom `court sits`
// (`defence.js :: courtHoldersOf`: a courthouse, or a live house that drew a court service), not the `court` atom's name
// test (every town hall): beside "Legal Infrastructure · Prison only / Detention without process." the line was false.
// The drawn services are read as they stand when this row is added (the court services are the houses' own rolls,
// materialised above), the same rows the record keeps; where no court sits the row takes its other description.
export const SLOW_LAW_DESC = lineText({ text: 'The court sits and the gaol holds, but both are slow, and coin buys a quicker answer.', needs: ['court sits', 'prison'] });
/** @param {Array<{ name?: unknown }>} institutions @param {Record<string, unknown[]>} drawn the services drawn so far @returns {{ desc: string }} */
export const lawlessRow = (institutions, drawn) => {
  const d = defenceOf({ institutions });
  const courtSits = courtHoldersOf({ institutions, availableServices: drawn }).length > 0;
  return { desc: courtSits && d.prison ? SLOW_LAW_DESC : THERE_IS_NO_OFFICIAL_RECOURSE_HERE_DISPUTES_END_WITH_WHOEVER_CAN_APPLY_MORE_VIOLENCE_OR_PAY_MORE_FOR_PROTECTION }; // the name is the caller's, said once (275ce166f made both branches one name)
};

/**
 * THE PER-DEFINITION SERVICE ROLL, RESOLVED (CENSUS-1f unit 1c; Appendix B site 15, R). A service
 * that SURVIVED its rolls (the catalogue roll in `getServicesForInstitution`, the two gates here —
 * none moved, none added) is resolved through `drawDeclared` against the declarations CENSUS-4c
 * placed on its definition (`institutionServices.js`, 49 rows, carried onto the row by the
 * catalogue's `...rowDef`). Admitted: kept, byte-identical. Refused: its desc's walls twin
 * (CENSUS-1c's `SERVICE_DESC_SIBLINGS`, the same resolution as before) when the record admits it;
 * else the service is NOT materialized (a list printed whole: kind A's filter). A custom service
 * declares nothing and is never touched.
 * @param {Record<string, unknown>} service
 * @param {object | (() => object) | null} facts the birth's facts at the roll
 * @returns {Record<string, unknown> | null}
 */
export function resolveServiceRow(service, facts) {
  if (service.custom === true || service.source === 'custom') return service;
  const r = drawDeclared([service], {
    draw: (p) => p[0],
    facts,
    poolId: `institutionServices:${String(service.svcKey ?? service.institution ?? '')}.${String(service.name ?? '')}`, key: `${getActiveRng()?.seed ?? ''}::institutionServices:${String(service.svcKey ?? service.institution ?? '')}.${String(service.name ?? '')}`, // R-AT (CENSUS-1i unit 5)
    surface: 'services',
    drawKind: 'R',
    twin: (line) => {
      const set = /** @type {Record<string, ReadonlyArray<any>>} */ (SERVICE_DESC_SIBLINGS)[String(line?.desc ?? '')];
      const t = set ? set.find((l) => l && typeof l.twinOf === 'string') : null;
      return t ? { ...line, desc: t.text, needs: [...(t.needs ?? [])], excludes: [...(t.excludes ?? [])], crisis: [...(t.crisis ?? [])] } : null;
    },
  });
  return r.line ?? null;
}

/**
 * Project one catalog-resolution record into the persisted settlement shape
 * without dropping exact custom-definition identity.
 *
 * @param {Record<string, unknown>} service the RESOLVED row (`resolveServiceRow`)
 * @param {string} institutionName
 */
function projectAvailableService(service, institutionName) {
  /** @type {Record<string, unknown>} */
  const projected = {
    name: service.name,
    desc: service.desc,
    institution: institutionName,
    ...projectCustomDefinitionIdentity(service),
  };
  if (service.custom === true) projected.custom = true;
  if (service.source === 'custom') projected.source = 'custom';
  if (typeof service.customDefinitionCategory === 'string') {
    projected.customDefinitionCategory = service.customDefinitionCategory;
  }
  if (
    typeof service.localUid === 'string'
    || typeof service._customServiceLocalUid === 'string'
  ) {
    projected.localUid = service.localUid
      || service._customServiceLocalUid;
  }
  return projected;
}

/**
 * Native services deduplicate by catalog display key. Current custom services
 * deduplicate only by immutable definition identity; a shared presentation
 * label never becomes an identity join.
 *
 * @param {Record<string, unknown>} service
 */
function availableServiceIdentityKey(service) {
  const identity = projectCustomDefinitionIdentity(service);
  if (identity.customDefinitionId) {
    return `custom-definition:${identity.customDefinitionId}`;
  }
  const custom = service.source === 'custom' || service.custom === true;
  if (custom) {
    const localUid = String(
      service.localUid
      || service._customServiceLocalUid
      || '',
    ).trim();
    return localUid
      ? `custom-local:${localUid}`
      : `custom-legacy-name:${String(service.name || '')}`;
  }
  return `native:${String(service.name || '')}`;
}

/**
 * COHERENCE-UPKEEP (the chair's ruling 4 of 2026-11-12): the service categories a place buys
 * outright. With the commercial services (`serviceDomainOf` 'commercial'), each keeps
 * `boughtShare('services', keepOf(prosperity))` of its rows — 0.82 at Struggling, the identity at
 * Prosperous and Wealthy.
 */
const BOUGHT_CATEGORIES = new Set(['healing', 'lodging', 'food', 'equipment', 'transport']);

/**
 * COHERENCE-UPKEEP-5 (the review's F2; the proposal's §c.6 "never scaled: … a vocation"): A HOUSE'S
 * OWN SERVICE IS NEVER SCALED. A burial ground buries, a market square holds its market, a temple
 * keeps its rites; only what a house offers beyond its vocation is kept as far as the place can pay.
 * Its own service is every row its catalogue GUARANTEES (`p >= 1`: offered at every tier, by the
 * catalogue's own word) and every rite (`serviceDomainOf` 'religion').
 * @param {any} service @param {string} institutionName @returns {boolean}
 */
const isOwnService = (service, institutionName) => Number(service.p) >= 1
  || serviceDomainOf(service.name, institutionName) === 'religion';

/** Services that two kinds of institution offer, and who of them lives by it: a potter fires a brick beside the pots, a brickmaker nothing else. By catalogue id. */
const LIVES_BY = Object.freeze({
  'Fired brick': Object.freeze({ makers: Object.freeze(['brickmaker']), beside: Object.freeze(['potter']) }),
  'Mercenary hire': Object.freeze({ makers: Object.freeze(['free_company_hall', 'mercenary_quarter']), beside: Object.freeze(['garrison']) }),
});
/** Whether this institution lives by a service that stands under one of the others. @param {any} service @param {any} institution @param {any} held the row as it stands */
function livesByIt(service, institution, held) {
  const row = Object.hasOwn(LIVES_BY, service.name) ? LIVES_BY[/** @type {keyof typeof LIVES_BY} */ (service.name)] : null;
  if (!row || service.custom === true || service.source === 'custom' || held.custom === true || isMaterializedCustomContent(institution)) return false;
  return row.makers.includes(idOfHouse(institution)) && row.beside.includes(idOfHouse({ name: held.institution }));
}

/**
 * @param {{
 *   buckets:Record<string, Array<Record<string, unknown>>>,
 *   tier:string,
 *   institutions:Array<Record<string, unknown>>,
 *   opts:Record<string, unknown>,
 *   config:Record<string, unknown>,
 *   worldLaw:{
 *     magicFunctions:()=>boolean,
 *     allowsInstitution:(institution:unknown)=>boolean,
 *     allowsService:(service:unknown,provider?:unknown,category?:string)=>boolean,
 *     portKind?:'maritime'|'river'|'none',
 *   },
 *   upkeep?:{ prosperity?:unknown, seed?:string }|null,
 * }} input
 * @returns {{criminalEffective:number,seen:Set<string>,criminalByForceAlone:number}}
 */
export function materializeInstitutionServiceRolls(input) {
  const {
    buckets,
    tier,
    institutions,
    opts,
    config,
    worldLaw,
  } = input;
  const flags = getInstFlags(config, institutions); // one reading for the pass: the config, the roster and its houses stand still in it
  const { criminalEffective } = flags;
  const seen = new Set();
  const materializedByIdentity = new Map();
  const ambiguousDefinitionKeys = new Set();
  /** @type {Array<{ rows: any[], service: any, maker: string }>} */ const madeByAnother = []; // R1 ECONOMY, 10
  /** @type {Map<string, number>} */ const rowsOfHouse = new Map();
  let criminalByForceAlone = 0; // the criminal rows no roll gave: the overlay after this pass reads the others alone
  // The rolls' own seed: the birth's, which the record holds.
  const rollSeed = serviceRollSeed(input.upkeep?.seed);
  const mergedOpts = Object.assign({}, opts, {
    _servicesSeed: rollSeed,
    _tradeRoute: config._tradeRoute || '',
    // A-11: the world law's water fact, for a row that names its inland alternative.
    _waterAccess: worldLaw.portKind || '',
  });
  const filteredInstitutions =
    institutions.filter(worldLaw.allowsInstitution);
  // F10 unit 4, CENSUS-1f: the birth's facts at the roll (the roster, the tier, the config's
  // terrain, the world law's water and magic law), read lazily, for the declared rows. Draw-free.
  const facts = () => birthFactsOf({ institutions, config, tier }, worldLaw);

  // COHERENCE-UPKEEP (ruling 4): what the place can pay for, from the one home.
  const keep = keepOf(input.upkeep?.prosperity);

  for (const institution of filteredInstitutions) {
    const services = getServicesForInstitution(
      institution,
      tier,
      mergedOpts,
    );
    // The floor (ruling 4): a standing institution keeps at least one row. The first row the upkeep
    // roll held back is kept for it if every other row of its own was held back too.
    let placedRows = 0;
    /** @type {{ row: any, category: string, identityKey: string, customService: boolean, service: any } | null} */
    let heldBack = null;
    /** @param {any} row @param {string} category @param {string} identityKey @param {boolean} customService @param {any} service */
    const place = (row, category, identityKey, customService, service) => {
      const projected = projectAvailableService(
        row,
        String(institution.name || ''),
      );
      buckets[category].push(projected);
      materializedByIdentity.set(identityKey, [projected]);
      if (service.byForceAlone !== true) placedRows += 1;
      else if (category === 'criminal') criminalByForceAlone += 1;

      // Cross-list, do not move. Lodging provisions still prove the
      // settlement has food, preventing a contradictory notable absence.
      if (
        !customService
        && category === 'lodging'
        && /food|drink|provision|meal/i.test(String(service.name || ''))
      ) {
        const foodProjection = projectAvailableService(
          row,
          String(institution.name || ''),
        );
        buckets.food.push(foodProjection);
        const tracked = materializedByIdentity.get(identityKey);
        if (tracked) tracked.push(foodProjection);
      }
    };
    for (const service of services) {
      if (!worldLaw.allowsService(
        service,
        institution,
        service.category,
      )) continue;
      const identityKey = availableServiceIdentityKey(service);
      // A SERVICE THE DM FORCED IS OFFERED wherever the world's own law allows it: every roll below is made as for any row, none for a
      // row that stands by force alone, and none of them, nor a like-named service another house's roll left out, holds a forced one back.
      const forced = service.forced === true;
      const leftOutBefore = seen.has(identityKey) && !materializedByIdentity.has(identityKey);
      if (seen.has(identityKey) && !(forced && leftOutBefore)) {
        const materialized = materializedByIdentity.get(identityKey) || [];
        if (materialized.length > 0 && !forced && livesByIt(service, institution, materialized[0])) madeByAnother.push({ rows: materialized, service, maker: String(institution.name || '') });
        for (const existing of materialized) {
          if (ambiguousDefinitionKeys.has(identityKey)) {
            clearCustomDefinitionIdentity(existing);
            delete existing.customDefinitionCategory;
            continue;
          }
          const mergeResult =
            mergeCustomDefinitionIdentity(existing, service);
          if (mergeResult === 'conflict') {
            ambiguousDefinitionKeys.add(identityKey);
            for (const candidate of materialized) {
              clearCustomDefinitionIdentity(candidate);
              delete candidate.customDefinitionCategory;
            }
            break;
          }
          if (service.custom === true) existing.custom = true;
          if (service.source === 'custom') existing.source = 'custom';
          if (
            mergeResult !== 'absent'
            && typeof service.customDefinitionCategory === 'string'
          ) {
            existing.customDefinitionCategory =
              service.customDefinitionCategory;
          }
        }
        continue;
      }

      seen.add(identityKey);
      const customService =
        service.source === 'custom' || service.custom === true;
      // Current custom services declare their bounded category explicitly.
      // Native name heuristics remain a legacy catalog mechanism, not
      // authority granted by a presentation label.
      const demandMultiplier = customService
        ? 1
        : getServiceTierInfo(
            service.name,
            institution.name,
            flags,
          );
      const category = customService
        ? (
            buckets[String(service.category || '')]
              ? String(service.category)
              : 'information'
          )
        : classifyService(service.name, institution.name);
      if (!worldLaw.allowsService(service, institution, category)) continue;

      // Each on its own key: the house's by the menu it reads, which no name a maker gives the house moves.
      const houseKey = service.svcKey ?? institution.name;
      const rolled = leftOutBefore || service.byForceAlone === true || (
        !(
          category === 'criminal'
          && isCriminalProvider(institution)
          && keyedRoll(rollSeed, 'criminal', houseKey, service.name) > Math.min(1, (criminalEffective / 100) * 1.5)
        )
        && !(
          (service.p || 1) < 1
          && demandMultiplier < 1
          && keyedRoll(rollSeed, 'demand', houseKey, service.name) > demandMultiplier
        )
      );
      if ((rolled || forced) && buckets[category]) {
        // CENSUS-1f (site 15): resolved AFTER the rolls, so no roll moves.
        const row = resolveServiceRow(service, facts) ?? (forced ? service : null);
        if (!row) continue;
        // COHERENCE-UPKEEP (ruling 4): a bought service is kept as far as the place can pay, by a
        // roll of its own beside the ones above.
        const bought = !forced && !customService && !isOwnService(service, String(institution.name || '')) && (BOUGHT_CATEGORIES.has(category)
          || serviceDomainOf(service.name, institution.name) === 'commercial');
        const share = bought ? boughtShare('services', keep) : 1;
        if (share < 1 && keyedRoll(rollSeed, 'upkeep', institution.name || '', service.name || '') >= share) {
          if (!heldBack) heldBack = { row, category, identityKey, customService, service };
          continue;
        }
        place(row, category, identityKey, customService, service);
      }
    }
    if (placedRows === 0 && heldBack) {
      place(heldBack.row, heldBack.category, heldBack.identityKey, heldBack.customService, heldBack.service);
    }
    rowsOfHouse.set(String(institution.name || ''), placedRows);
  }
  // Every roll is made: a service that stands under whoever stood first on the roster goes to whoever lives by it, as that one tells it. A house's only row stays its own.
  for (const { rows, service, maker } of madeByAnother) {
    const first = String(rows[0].institution || ''), left = rowsOfHouse.get(first) || 0;
    const row = left > 1 ? resolveServiceRow(service, facts) : null;
    if (!row) continue;
    rowsOfHouse.set(first, left - 1);
    for (const held of rows) {
      for (const key of Object.keys(held)) delete held[key];
      Object.assign(held, projectAvailableService(row, maker));
    }
  }

  return { criminalEffective, seen, criminalByForceAlone };
}
