/**
 * domain/compendium/institutionFacts.js — what the Institutions page prints under each institution
 * (COMPENDIUM-INSTITUTIONS H7).
 *
 * THE OWNER'S WORD (2026-11-10, verbatim): "Abd the institution page should show ALL
 * institutions with their native power backing and services and flows into other
 * institutions. The search bar simply ends up as a filter."
 *
 * Every line is READ from the engine's own registries (the compendium's registry-render law);
 * nothing here is authored. Where a registry holds nothing for an institution the field is
 * null and the card prints no line for it — never a guess:
 *   size      institutionalCatalog.js — the one tier the catalogue places the name at
 *   priority  the one of the Forge's five priorities that makes it likelier, asked of the rule that reads them
 *             (generators/institutionProbability.js :: getBaseChance); null where none does, and for a Core one
 *   backing   institutionBacking.js :: backingRowFor — archetype shares, largest first
 *   services  institutionServices.js :: INSTITUTION_SERVICES — the service names, exact name
 *   flowsInto supplyChainData.js :: SUPPLY_CHAIN_NEEDS and resourceChains.js :: RESOURCE_CHAINS —
 *             the OUTPUTS of every chain that lists the institution among its processing
 *             institutions, de-duplicated (case-insensitive), in registry order.
 * Flows into OTHER INSTITUTIONS is not printed: the chains list their processing institutions
 * as an unordered set, so no registry says which house feeds which (the census STOP of
 * 2026-11-10, sent to the chair with this default).
 */
import { INSTITUTION_FAMILIES, INSTITUTION_TIERS } from '../../data/institutionalCatalog.js';
import { backingRowFor } from '../../data/institutionBacking.js';
import { INSTITUTION_SERVICES } from '../../data/institutionServices.js';
import { SUPPLY_CHAIN_NEEDS } from '../../data/supplyChainData.js';
import { RESOURCE_CHAINS } from '../../data/resourceChains.js';
import { getBaseChance } from '../../generators/institutionProbability.js';
import { goodNamePrinted } from '../display/goodNamesPrinted.js';

/** lower-cased name -> the tier the catalogue places it at (first placement wins). */
const TIER_BY_NAME = new Map();
for (const fam of INSTITUTION_FAMILIES) {
  for (const tier of INSTITUTION_TIERS) {
    const at = fam.at?.[tier];
    if (!at) continue;
    const n = String(at.name || fam.shared?.name || '').toLowerCase();
    if (n && !TIER_BY_NAME.has(n)) TIER_BY_NAME.set(n, tier);
  }
}

/** lower-cased service-table key -> its key. */
const SERVICE_KEY = new Map(Object.keys(INSTITUTION_SERVICES).map((k) => [k.toLowerCase(), k]));

/** lower-cased name -> the outputs of every chain that processes through it. */
/** @type {Map<string, string[]>} */
const OUTPUTS_BY_NAME = new Map();
/** @param {string} name @param {ReadonlyArray<string> | undefined} outs */
function addOutputs(name, outs) {
  const k = String(name || '').toLowerCase();
  if (!k) return;
  let list = OUTPUTS_BY_NAME.get(k);
  if (!list) { list = []; OUTPUTS_BY_NAME.set(k, list); }
  for (const o of outs || []) {
    const s = String(o || '').trim();
    if (s && !list.some((x) => x.toLowerCase() === s.toLowerCase())) list.push(s);
  }
}
for (const need of Object.values(SUPPLY_CHAIN_NEEDS)) {
  for (const chain of need.chains || []) {
    for (const n of chain.processingInstitutions || []) addOutputs(n, chain.outputs);
  }
}
for (const chain of Object.values(RESOURCE_CHAINS)) {
  for (const n of chain.processingInstitutions || []) addOutputs(n, chain.finalProducts);
}

/** The Forge's five priorities: the setting the rule reads, and the word the Forge prints. @type {ReadonlyArray<readonly [string, string]>} */
const PRIORITIES = Object.freeze([
  ['priorityEconomy', 'Economy'], ['priorityMilitary', 'Military'], ['priorityMagic', 'Magic'], ['priorityReligion', 'Religion'], ['priorityCriminal', 'Crime'],
]);
const EVEN = Object.freeze({ priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, tradeRouteAccess: 'port' });
/** The catalogue's group a priority is the sister of: where two priorities lift a house alike, the one of its own group is named. @type {Readonly<Record<string, string>>} */
const OWN_GROUP = Object.freeze({ Economy: 'Economy', Military: 'Defense', Magic: 'Magic', Religion: 'Religious', Crime: 'Criminal' });
/** The chance a house is asked with, so small that no answer meets the rule's ceiling. */
const ASKED_WITH = 0.001;
/**
 * The priority whose raising lifts an institution's chance the most, or null where none lifts it. Asked with a chance so small
 * that no answer meets the rule's ceiling.
 * @param {string} name @param {string} category @param {string | null} tier @returns {string | null}
 */
function priorityLifting(name, category, tier) {
  const chance = (/** @type {Record<string, unknown>} */ raised) => getBaseChance(ASKED_WITH, category, name, { ...EVEN, tier, ...raised }, null, {});
  const [best] = PRIORITIES.map(([key, word]) => ({ word, lifted: chance({ [key]: 80 }) }))
    .sort((a, b) => b.lifted - a.lifted || Number(OWN_GROUP[b.word] === category) - Number(OWN_GROUP[a.word] === category));
  return best.lifted > chance({}) ? best.word : null;
}
const AMERICAN = Object.freeze({ armor: 'armour', jewelry: 'jewellery' });
/** @param {string} w */
const stem = (w) => w.replace(/s$/, '');
/**
 * Each good once, and each with a capital (the second pass's row 398): a later good whose every word an earlier one already
 * holds is left out ("pottery" after "Pottery and ceramics"), and the rest take a capital and the British spelling.
 * @param {ReadonlyArray<string>} outs @returns {string[]}
 */
function flowsPrinted(outs) {
  /** @type {string[]} */
  const out = [];
  /** @type {string[][]} */
  const held = [];
  for (const raw of outs) {
    const good = String(goodNamePrinted(raw)).replace(/\b(armor|jewelry)\b/gi, (w) => AMERICAN[/** @type {keyof typeof AMERICAN} */ (w.toLowerCase())]);
    const words = good.toLowerCase().split(/[^a-z\u00c0-\u024f]+/).filter(Boolean).map(stem);
    if (held.some((other) => words.every((w) => other.includes(w)))) continue;
    held.push(words);
    out.push(good.charAt(0).toUpperCase() + good.slice(1));
  }
  return out;
}

/**
 * @typedef {Object} InstitutionFacts
 * @property {string|null} size                       a tier id (thorp … metropolis)
 * @property {Array<{ archetype: string, share: number }>|null} backing  largest share first
 * @property {string[]|null} services                 service names, registry order
 * @property {string[]|null} flowsInto                chain outputs (goods), registry order
 * @property {string|null} priority                   the priority that makes it likelier, as the Forge prints it
 */

/**
 * @param {{ name: string, category?: string, required?: boolean }} inst  a catalogue row (InstitutionsTab's read)
 * @returns {InstitutionFacts}
 */
export function institutionFacts(inst) {
  const name = String(inst?.name || '');
  const key = name.toLowerCase();
  const row = backingRowFor(name);
  const backing = row
    ? Object.entries(row.shares || {})
      .map(([archetype, share]) => ({ archetype, share: Number(share) }))
      .sort((a, b) => b.share - a.share || (a.archetype < b.archetype ? -1 : 1))
    : null;
  const svcKey = SERVICE_KEY.get(key);
  const services = svcKey ? Object.keys(/** @type {Record<string, object>} */ (INSTITUTION_SERVICES)[svcKey] || {}) : null;
  const outs = OUTPUTS_BY_NAME.get(key);
  return {
    size: TIER_BY_NAME.get(key) || null,
    backing: backing && backing.length ? backing : null,
    services: services && services.length ? services : null,
    flowsInto: outs && outs.length ? flowsPrinted(outs) : null,
    priority: inst?.required ? null : priorityLifting(name, String(inst?.category || ''), TIER_BY_NAME.get(key) || null),
  };
}
