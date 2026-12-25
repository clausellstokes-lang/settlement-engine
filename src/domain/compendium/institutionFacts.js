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
 *   core      the sizes at which the catalogue makes it Core, smallest first; null where none does
 *   backing   institutionBacking.js :: backingRowFor — archetype shares, largest first; null for a house of no weight, which backs nobody
 *   services  institutionServices.js :: INSTITUTION_SERVICES — the service names, by the key the forge itself resolves
 *             (data/serviceCatalogKey.js :: resolveServiceCatalogKey)
 *   needs, makes, flowsInto  the institution's recipe (domain/supply/institutionSupply.js): what it can't work without, the
 *             goods it makes, and the institutions that need, want or use them
 */
import { INSTITUTION_FAMILIES, INSTITUTION_TIERS, institutionalCatalog } from '../../data/institutionalCatalog.js';
import { backingRowFor } from '../../data/institutionBacking.js';
import { INSTITUTION_SERVICES } from '../../data/institutionServices.js';
import { resolveServiceCatalogKey } from '../../data/serviceCatalogKey.js';
import { getBaseChance } from '../../generators/institutionProbability.js';
import { alternativesPrinted, institutionSupply } from '../supply/institutionSupply.js';
import { compareCodepoint } from '../deterministicSort.js';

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

/** lower-cased name -> the sizes at which its row is Core, smallest first. @type {Map<string, string[]>} */
const CORE_BY_NAME = new Map();
for (const tier of INSTITUTION_TIERS) {
  for (const shelfRows of Object.values(institutionalCatalog[tier] || {})) {
    for (const [name, row] of Object.entries(shelfRows || {})) {
      if (row?.required) CORE_BY_NAME.set(name.toLowerCase(), [...(CORE_BY_NAME.get(name.toLowerCase()) || []), tier]);
    }
  }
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

/** A backer by the name the Compendium's "The powers" prints for it; military and arcane are their own names. @type {Readonly<Record<string, string>>} */
const BACKER_NAMES = Object.freeze({
  government: 'Elders and Officials', noble: 'Nobility', merchant: 'Merchants', religious: 'Religion', criminal: 'Organized Crime', craft: 'Artisans', military: 'Military', arcane: 'Arcane',
});
/** The powers a "Backs" line names, A to Z by the name printed. @param {ReadonlyArray<{ archetype: string }>} backing @returns {string[]} */
export const backingNames = (backing) => backing.map((b) => BACKER_NAMES[b.archetype] ?? b.archetype).sort(compareCodepoint);

/**
 * @typedef {Object} InstitutionFacts
 * @property {string|null} size                       a tier id (thorp … metropolis)
 * @property {string[]|null} core                     the sizes at which it is Core, smallest first
 * @property {Array<{ archetype: string, share: number }>|null} backing  largest share first
 * @property {string[]|null} services                 service names, registry order
 * @property {string|null} needs                      what it needs, as a page prints it: "Iron or iron ore, charcoal or coal"
 * @property {string|null} makes                      the goods it makes, as a page prints them
 * @property {import('../supply/institutionSupply.js').Taker[]|null} flowsInto  the institutions that take what it makes, A to Z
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
  const backing = row && row.weight > 0
    ? Object.entries(row.shares || {})
      .map(([archetype, share]) => ({ archetype, share: Number(share) }))
      .sort((a, b) => b.share - a.share || (a.archetype < b.archetype ? -1 : 1))
    : null;
  const svcKey = name ? resolveServiceCatalogKey(name) : null;
  const services = svcKey ? Object.keys(/** @type {Record<string, object>} */ (INSTITUTION_SERVICES)[svcKey] || {}) : null;
  const supply = institutionSupply(name);
  return {
    size: TIER_BY_NAME.get(key) || null,
    core: CORE_BY_NAME.get(key) || null,
    backing: backing && backing.length ? backing : null,
    services: services && services.length ? services : null,
    needs: supply?.needs.length ? alternativesPrinted(supply.needs) : null,
    makes: supply?.makes.length ? alternativesPrinted(supply.makes) : null,
    flowsInto: supply?.flowsInto.length ? supply.flowsInto : null,
    priority: inst?.required ? null : priorityLifting(name, String(inst?.category || ''), TIER_BY_NAME.get(key) || null),
  };
}
