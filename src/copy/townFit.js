/**
 * copy/townFit.js: THE WORDS OF AN INSTITUTION'S FIT (TOWN FIT 1, units F4 and F5).
 *
 * The size line the Compendium's Institutions page and the adding page print; the people line of a row that asks a
 * population; the sentence of each reason `src/domain/townEdit/institutionFit.js` gives; the short note under a row in
 * a list; what an institution would take in; and the warning beside "Add anyway". Each is a function of the facts and
 * the town's name: a town is spoken of BY ITS NAME, an institution as the catalogue prints it (capitalised, no article).
 * The chair's ruling of 20:19 UTC on 2026-12-18; where the owner's drawing had words they are built as drawn.
 */
import { SIZE_LABEL } from '../config/tierFacts.js';
import { formatCount } from '../domain/formatNumber.js';
import { goodNamePrinted } from '../domain/display/goodNamesPrinted.js';
import { resourceDisplayName } from '../domain/display/resourceDisplayName.js';
import { institutionHouseLabelShownIn } from '../domain/display/institutionDisplayNameShown.js';
import { RESOURCE_DATA } from '../data/goods/identity.js';
import { orderByName } from '../design/organic/lookOrder.js';

/** @param {string} size a size id @returns {string} the size's word, capitalised */
const sizeWord = (size) => SIZE_LABEL[/** @type {keyof typeof SIZE_LABEL} */ (size)] || String(size || '');
/** @param {string} size @returns {string} the size's word in a sentence */
const sizeLower = (size) => sizeWord(size).toLowerCase();
/** @param {string} name a catalogue name @returns {string} the institution as the catalogue prints it */
// A house's name as THIS town prints it: through the door (the culture's name where its table holds a cell, else the seam's display
// name as before; a context with no record prints the seam's name). CURES AFTER 20, row 8 (the chair's ruling of 2026-12-20).
const inst = (name, record) => institutionHouseLabelShownIn(String(name || ''), record) || String(name || ''); // row 391: no catalogue brackets

/**
 * "A", "A and B", "A, B and C" (or with "or" where any one serves).
 * @param {ReadonlyArray<string>} items @param {'and' | 'or'} [word]
 * @returns {string}
 */
export function joinWords(items, word = 'and') {
  const list = items.filter(Boolean);
  if (list.length <= 1) return list[0] || '';
  return `${list.slice(0, -1).join(', ')} ${word} ${list[list.length - 1]}`;
}

/** The words of one list A to Z by what is printed (LISTS 1, rows 12 and 13); `joinWords` itself never sorts. @param {string[]} words */
const aToZ = (words) => orderByName(words, (w) => w);

const ROUTE_WORD = Object.freeze({
  road: 'road', isolated: 'isolated', river: 'river', port: 'port', mountain_pass: 'mountain pass', crossroads: 'crossroads',
});
/** @param {string} route @returns {string} */
const routeWord = (route) => ROUTE_WORD[/** @type {keyof typeof ROUTE_WORD} */ (route)] || String(route || '').replace(/_/g, ' ');
/** @param {string} terrain @returns {string} */
const terrainWord = (terrain) => String(terrain || '').replace(/_/g, ' ');
/** A terrain as a sentence names the land. @param {string} terrain @returns {string} */
const landWord = (terrain) => ({ coastal: 'the coast', riverside: 'a riverside', mountain: 'mountains' })[terrain] || terrainWord(terrain);
/** @param {string} key @returns {string} */
const resourceWord = (key) => (Object.hasOwn(RESOURCE_DATA, key) ? resourceDisplayName(key) : '') || String(key || '').replace(/_/g, ' ');

/**
 * THE SIZE LINE (as drawn): one size alone is that size's word; a span that reaches the largest size is
 * "{Smallest} and larger"; a span between two sizes is "{Smallest} to {largest}".
 * @param {{ smallest: string, largest: string }} sizes
 * @returns {string}
 */
export function sizeSpan(sizes) {
  if (sizes.smallest === sizes.largest) return sizeWord(sizes.smallest);
  if (sizes.largest === 'metropolis') return `${sizeWord(sizes.smallest)} and larger`;
  return `${sizeWord(sizes.smallest)} to ${sizeLower(sizes.largest)}`;
}

/** THE PEOPLE LINE's label and value (in the entry's fold, where the row asks a population). */
export const PEOPLE_LABEL = 'People';
/** @param {number} population @returns {string} "10,000 or more" */
export const peopleValue = (population) => `${formatCount(population)} or more`;

/** THE FILTER's first word (as drawn); the six sizes follow in SIZE_LABEL's words. */
export const ALL_SIZES = 'All sizes';

const SIZE_ORDER = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
/** @param {Record<string, any>} f a reason with its `smallest` and `largest` size @returns {string} "For a {size}" in its three forms (rows 375, 381) */
function isFor(f) {
  if (f.smallest === f.largest) return `For a ${sizeLower(f.smallest)}`;
  if (f.largest === 'metropolis') return `For a ${sizeLower(f.smallest)} or larger`;
  const each = SIZE_ORDER.slice(SIZE_ORDER.indexOf(f.smallest), SIZE_ORDER.indexOf(f.largest) + 1).map((s) => `a ${sizeLower(s)}`);
  return `For ${joinWords(each, 'or')}`;
}

/**
 * @typedef {{ townName: string, townSize: string, population: number | null, institution: string, needs?: number | null, record?: Record<string, any> | null }} SentenceContext
 *   `institution` the catalogue name the reason is about; `needs` the population the row asks, where it asks one; `record` the town's record, for the door that prints a house's name
 */

/** @param {SentenceContext} ctx @returns {string} "{Town} is a town of 3,200." */
function townIs(ctx) {
  const people = typeof ctx.population === 'number' ? ` of ${formatCount(ctx.population)}` : '';
  return `${ctx.townName} is a ${sizeLower(ctx.townSize)}${people}.`;
}

/**
 * THE SENTENCE OF A REASON.
 * @param {{ code: string } & Record<string, any>} reason a reason of `institutionFit`
 * @param {SentenceContext} ctx
 * @returns {string}
 */
export function reasonSentence(reason, ctx) {
  const name = inst(ctx.institution, ctx.record);
  switch (reason.code) {
    case 'size-above': {
      // the number stands where the institution asks one of its own, and nowhere else (row 375)
      const asks = typeof ctx.needs === 'number' ? `: ${formatCount(ctx.needs)} people or more` : '';
      return `${isFor(reason)}${asks}. ${townIs(ctx)}`;
    }
    case 'size-below': return `${isFor(reason)}. ${townIs(ctx)}`;
    case 'population': return `Needs ${formatCount(reason.needs)} people. ${ctx.townName} has ${formatCount(reason.population)}.`;
    case 'needs-institution': return `Needs ${joinWords(aToZ(reason.anyOf.map((n) => inst(n, ctx.record))), 'or')} in ${ctx.townName}.`;
    case 'route-needed': {
      const some = reason.anyOf.filter((r) => r !== 'isolated');
      const routes = some.length && some.length < reason.anyOf.length
        ? `Needs a ${joinWords(aToZ(some.map(routeWord)), 'or')} route, or no route at all`
        : `Needs a ${joinWords(aToZ(reason.anyOf.map(routeWord)), 'or')} route`;
      const land = Array.isArray(reason.orTerrain) && reason.orTerrain.length ? `, or ${joinWords(aToZ(reason.orTerrain.map(landWord)), 'or')}` : '';
      return `${routes}${land}.`;
    }
    case 'route-forbidden': return reason.route === 'isolated' ? 'Not found in an isolated settlement.' : `Not found on ${/^[aeiou]/.test(routeWord(reason.route)) ? 'an' : 'a'} ${routeWord(reason.route)} route.`;
    case 'terrain-needed': return `Needs ${joinWords(aToZ(reason.anyOf.map(landWord)), 'or')}.`;
    case 'resource-forbidden': {
      return `Not forged near ${joinWords(aToZ(reason.resources.map((r) => resourceWord(r).toLowerCase())), 'or')}.`;
    }
    case 'excluded-by': return `Cannot stand beside ${joinWords(aToZ(reason.institutions.map((n) => inst(n, ctx.record))), 'or')}.`;
    case 'group-seat-held': return `${ctx.townName} has ${inst(reason.holder, ctx.record)} instead.`;
    case 'magic-absent': return 'There is no magic here.';
    case 'sea-needed': return 'Needs the sea.';
    case 'theme': return `Outside ${ctx.townName}’s themes.`;
    case 'never-offered':
      return reason.cause === 'route' ? 'Not forged on this route.'
        : reason.cause === 'magic-level' ? 'Needs stronger magic.' : 'Not forged with these settings.';
    case 'land-withholds': return 'The land here cannot support it.';
    case 'deposit-withholds': return 'Needs a deposit the land lacks.';
    case 'planar-needs-circle': return 'Needs a teleportation circle.';
    case 'absorbed-by': {
      // only ANOTHER record that prints this one's name is left unnamed (row 399)
      const larger = reason.larger.filter((n) => n === ctx.institution || inst(n, ctx.record) !== name).map((n) => inst(n, ctx.record));
      return larger.length ? `${ctx.townName} already has its larger form, ${joinWords(aToZ(larger))}.` : `${ctx.townName} already has its larger form.`;
    }
    case 'not-in-catalogue': return `${name} is not in the Compendium.`;
    default: return '';
  }
}

/**
 * THE SHORT NOTE under a row in a list (as drawn), for an institution out of the town's size; null within it.
 * @param {number | null} steps how many sizes above (positive) or below (negative)
 * @returns {string | null}
 */
export function sizeNote(steps) {
  if (typeof steps !== 'number' || steps === 0) return null;
  return steps > 0 ? 'For a larger settlement.' : 'For a smaller settlement.';
}

/** WHAT IT WOULD TAKE IN (as drawn). @param {ReadonlyArray<string>} names @param {Record<string, any> | null} [record] the town's record, for the door
 * @param {string} [own] the institution these stand under: a smaller form that prints its name is "the smaller one" (row 399) @returns {string | null} */
export function takesInSentence(names, record, own) {
  const under = own ? inst(own, record) : '';
  return names.length ? `Takes in ${joinWords(aToZ(names.map((n) => (n !== own && inst(n, record) === under ? 'the smaller one' : inst(n, record)))))}.` : null;
}

/** THE PRESS beside the warning (the pages' builder's; named here so the words agree). */
export const ADD_ANYWAY = 'Add anyway';

/**
 * THE WARNING beside "Add anyway" (as drawn), one sentence each, `{town}` filled with the town's name: `forceWarningNotPlaced` for an
 * institution that does not fit; `forceWarningNeverPlaced` where a reason carries `forgeRefuses` (the forge's own force refuses
 * it). The warnings use no word of the machinery.
 */
export const FORCE_WARNING = Object.freeze({
  forceWarningNotPlaced: '{town} would not be forged with it, so parts of the settlement may stop adding up.',
  forceWarningNeverPlaced: '{town} is never forged with it, even when it is forced, so parts of the settlement may stop adding up.',
  // TOWN FIT 2 (the chair's word of 22:06 UTC on 2026-12-18): a crisis's warning, the institution's but for its verb.
  forceWarningCrisis: '{town} would not be forged with this crisis, so parts of the settlement may stop adding up.',
  // TOWN FIT 2 (F7; the chair's form, ruled at 22:55 UTC on 2026-12-18): a trade good's warning.
  forceWarningGood: '{town} would not be forged with this export, so parts of the settlement may stop adding up.',
  // An import's warning, parallel to the export's (the chair's form of 23:11 UTC on 2026-12-18).
  forceWarningImport: '{town} would not be forged with this import, so parts of the settlement may stop adding up.',
});

/**
 * The warning for a town, in its hard form where the forge itself refuses the institution.
 * @param {string} townName @param {boolean} forgeRefuses
 * @returns {string}
 */
export function forceWarning(townName, forgeRefuses) {
  return (forgeRefuses ? FORCE_WARNING.forceWarningNeverPlaced : FORCE_WARNING.forceWarningNotPlaced).replace('{town}', townName);
}

// THE WORDS OF A CRISIS'S FIT (TOWN FIT 2, unit F6).
// The sentence of each reason `src/domain/townEdit/crisisFit.js :: crisisFit` gives, and of each thing that would bring
// a held crisis back (`crisesHeld`). A town is spoken of by its name; a crisis as the Compendium prints it. Drafted for
// the chair and the owner's striking; none ships as final.

/** @param {number} n @returns {string} a small count in words, a larger one in figures */
const countWord = (n) => ['no', 'one', 'two', 'three', 'four', 'five'][n] || formatCount(n);

/**
 * @typedef {{ townName: string, townSize: string, population: number | null }} CrisisSentenceContext
 */

/**
 * THE SENTENCE OF A CRISIS'S REASON.
 * @param {{ code: string } & Record<string, any>} reason a reason of `crisisFit`
 * @param {CrisisSentenceContext & { crisis: string }} ctx `crisis` the crisis's key in the catalogue
 * @returns {string}
 */
export function crisisReasonSentence(reason, ctx) {
  switch (reason.code) {
    case 'already-held': return `${ctx.townName} already faces this crisis.`;
    case 'needs-size': return `Needs a ${sizeLower(reason.needs)} or larger. ${townIs({ ...ctx, institution: '' })}`;
    case 'settings-chose': return `${ctx.townName}’s crises were chosen when it was forged.`;
    case 'count-full': return `${ctx.townName} already has ${countWord(reason.held)} crises, the most that come by chance.`;
    case 'theme': return `Outside ${ctx.townName}’s themes.`;
    case 'not-in-catalogue': return 'This crisis is not in the Compendium.';
    default: return '';
  }
}

/**
 * THE SENTENCE OF WHAT BRINGS A HELD CRISIS BACK.
 * @param {{ code: string } & Record<string, any>} ret a `returns` entry of `crisesHeld`
 * @param {CrisisSentenceContext} ctx
 * @returns {string}
 */
export function crisisReturnSentence(ret, ctx) {
  switch (ret.code) {
    case 'chosen-in-settings': return `Chosen in ${ctx.townName}’s settings.`;
    case 'authored-event': return 'Added by an event.';
    case 'brought-by-isolation': return `An isolated ${sizeLower(ret.townSize)} can fall into famine.`;
    default: return '';
  }
}

/**
 * THE WARNING beside "Add anyway" for a crisis that does not fit (the chair's word of 22:06 UTC on 2026-12-18), `{town}`
 * filled with the town's name. No crisis is refused by the forge's own force, so it has no hard form.
 * @param {string} townName
 * @returns {string}
 */
export function crisisForceWarning(townName) {
  return FORCE_WARNING.forceWarningCrisis.replace('{town}', townName);
}

// THE WORDS OF A TRADE GOOD'S FIT (TOWN FIT 2, unit F7). The sentence of each reason and each fact
// `src/domain/townEdit/goodFit.js :: goodFit` gives, and the warning beside "Add anyway". Drafted for the chair's ruling,
// built into no page.

/**
 * THE SENTENCE OF A TRADE GOOD'S REASON.
 * @param {{ code: string } & Record<string, any>} reason a reason of `goodFit`
 * @param {CrisisSentenceContext} ctx the town (`townName`, `townSize`)
 * @returns {string}
 */
export function goodReasonSentence(reason, ctx) {
  const resources = (/** @type {unknown} */ list) => joinWords(aToZ((Array.isArray(list) ? list : []).map((r) => resourceWord(r).toLowerCase())), 'or');
  switch (reason.code) {
    case 'not-in-universe': return 'No trade produces this.';
    case 'already-held': return `${ctx.townName} already exports it.`;
    case 'isolated-small': return `${ctx.townName} is an isolated ${sizeLower(reason.townSize || ctx.townSize)}: nothing leaves it.`;
    case 'under-siege': return `${ctx.townName} is under siege: little or nothing leaves it.`;
    case 'theme': return `Outside ${ctx.townName}’s themes.`;
    case 'no-resource': return `No ${resources(reason.resources)} nearby.`;
    case 'resource-spent': return `${ctx.townName} has nothing left to sell from the ${resources(reason.resources)}.`;
    case 'no-house-digs': return `No institution in ${ctx.townName} works the ${resourceWord(reason.resource).toLowerCase()}.`;
    case 'no-house-finishes':
    case 'chain-not-at-work':
    case 'chain-sends-two': return `${ctx.townName} does not produce it for export.`;
    case 'eats-what-it-grows': return reason.food === false ? `${ctx.townName} does not produce it for export.` : `${ctx.townName} eats all the food it grows.`;
    default: return '';
  }
}

/** AN EXPORT OF WHAT THE SETTLEMENT IMPORTS (row 416): the line in place of the warning and the press. @param {string} townName @param {string} good */
export const goodImportedSentence = (townName, good) => `${townName} imports ${good}, so it would not normally export this.`;

/**
 * THE SENTENCE OF A TRADE GOOD'S FACT: none of them stops an add.
 * @param {{ code: string } & Record<string, any>} fact a fact of `goodFit`
 * @param {CrisisSentenceContext} ctx
 * @returns {string}
 */
export function goodFactSentence(fact, ctx) {
  switch (fact.code) {
    case 'folded': return `${ctx.townName} already exports a good of the same kind: ${goodNamePrinted(fact.under)}.`;
    case 'by-sea-only': return `${ctx.townName} is under siege: little leaves it, and only by sea.`;
    case 'occupied': return `${ctx.townName} is under occupation: it exports less, and some of it is taxed.`;
    default: return '';
  }
}

/**
 * THE WARNING beside "Add anyway" for a trade good that does not fit (the chair's form of 22:27 UTC).
 * @param {string} townName
 * @returns {string}
 */
export function goodForceWarning(townName) {
  return FORCE_WARNING.forceWarningGood.replace('{town}', townName);
}

// THE WORDS OF AN IMPORT'S FIT (TOWN FIT 2, unit F7 (d)): drafted for the chair's ruling in the forms of 22:55 UTC
// ("imports" where the Economics tab says "Imports"), built into no page.

/**
 * THE SENTENCE OF AN IMPORT'S REASON.
 * @param {{ code: string } & Record<string, any>} reason a reason of `importFit`
 * @param {CrisisSentenceContext} ctx
 * @returns {string}
 */
export function importReasonSentence(reason, ctx) {
  switch (reason.code) {
    case 'already-held': return `${ctx.townName} already imports it.`;
    case 'no-trade': return `${ctx.townName} is an isolated ${sizeLower(reason.townSize || ctx.townSize)}: it imports little or nothing.`;
    case 'theme': return `Outside ${ctx.townName}’s themes.`;
    case 'not-asked': return `${ctx.townName} does not need to import it.`;
    default: return '';
  }
}

/**
 * THE SENTENCE OF AN IMPORT'S FACT: none of them stops an add.
 * @param {{ code: string } & Record<string, any>} fact a fact of `importFit`
 * @param {CrisisSentenceContext} ctx
 * @returns {string}
 */
export function importFactSentence(fact, ctx) {
  switch (fact.code) {
    case 'folded': return `${ctx.townName} already imports a good of the same kind: ${goodNamePrinted(fact.under)}.`;
    case 'by-chance': return `One of ${ctx.townName}’s institutions may import it.`;
    default: return '';
  }
}

/**
 * THE WARNING beside "Add anyway" for an import that does not fit (the chair's form of 23:11 UTC on 2026-12-18).
 * @param {string} townName
 * @returns {string}
 */
export function importForceWarning(townName) {
  return FORCE_WARNING.forceWarningImport.replace('{town}', townName);
}
