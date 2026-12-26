import { STRESS_TYPE_MAP } from '../../data/stressTypes.js';
import { officeAsHeld } from '../../data/officeHolderForms.js'; // the one print door of a person's office
import { institutionHouseLabelShownIn } from '../../domain/display/institutionDisplayNameShown.js';
import { goodNamePrinted } from '../../domain/display/goodNamesPrinted.js';
import { tradeMarkOf } from '../../domain/display/tradeListDisplay.js';
import { crisisNamePrinted } from '../../domain/display/crisisNamePrinted.js';
import { CARD_KINDS } from '../../domain/display/galleryVeil.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { SIZE_LABEL } from '../../config/tierFacts.js';
import { institutionSizes } from '../../domain/townEdit/institutionSizes.js';
import { onlyPricesMoved } from '../../domain/display/priceMoves.js';
import { calledAnewBetween } from '../../domain/seat/majorPowers.js';
import { tensionOf } from '../new/tabs/historyView.js';
import { exportLine, importLine, kindSaid, leftPlace, namedPage, namesEnd, newPersonLine, partPage, powerGoneLine } from '../../copy/townPages.js';

/**
 * townPages/changeSummary.js: THE DOOR'S LINES AS A PAGE PRINTS THEM (moved whole from TownAddingPage.jsx by REMOVING 1, so that the page of
 * one part tells of a deletion by the same words without loading the pages that change a town). It reads and writes nothing.
 */

/** What the settlement is told to lack, by the tag of the institution that would be it (houseRemove.js). */
const LACKED = Object.freeze({ no_market: 'market', no_civic_seat: 'civic' });

/** A run of printed words A to Z. @param {string[]} words */
export const aToZ = (words) => orderByName(words, (w) => w);
/** The names of what comes or goes with some more among them, the kinds after them as they stand. @param {string[]} words @param {string[]} more */
export const withNames = (words, more) => [...aToZ([...words.slice(0, namesEnd(words)), ...more]), ...words.slice(namesEnd(words))];
/** An institution's name as the dossier prints it for this town (the label seam read through the door), the catalogue's figures left out ("Merchant guilds"; row 391). */
export const instName = (name, town) => institutionHouseLabelShownIn(String(name || ''), town) || String(name || '');
/** The same as a sentence about it says it (REMOVING 1, (u)). */
export const houseLabel = instName;
/** One of two sizes of an institution that print alike says which settlement it is for (row 399): "Merchant guilds, for a city". @param {string} words @param {unknown} name its stored name */
export const forItsSize = (words, name) => {
  const at = institutionSizes(String(name || ''))?.smallest;
  return at ? `${words}, for a ${String(SIZE_LABEL[/** @type {keyof typeof SIZE_LABEL} */ (at)] || at).toLowerCase()}` : words;
};
/** A role as a maker reads it ("the miller" as "Miller"). @param {unknown} role */
const roleOf = (role) => { const words = String(role || '').replace(/^the\s+/i, ''); return words.charAt(0).toUpperCase() + words.slice(1); };
/** A good by its name alone: how a crisis lets it travel ("(naval route only)") is the Economics page's to say. @param {unknown} label @param {any} [town] whose good @returns {string} */
const goodSaid = (label, town = null) => String(goodNamePrinted(tradeMarkOf(label).label, town));
const isGood = (/** @type {any} */ thing) => thing?.kind === 'export' || thing?.kind === 'import';
/** One thing of a delta by its own record, not by what it prints; a good that only took or lost a mark is the same good. @param {any} thing */
const identityOf = (thing) => isGood(thing) ? `${thing.kind}\u0000${tradeMarkOf(thing.label ?? thing.name).label}` : `${thing?.kind}\u0000${thing?.name ?? thing?.label ?? thing?.id ?? thing?.type ?? ''}`;
/** A crisis's name as the Compendium prints it (TOWN PAGES 3). @param {string} type */
// (T6, STEP 5) a crisis's name in sentence case, as the page's other labels; the stored label is not changed
export const crisisName = (type) => crisisNamePrinted(String(STRESS_TYPE_MAP[/** @type {keyof typeof STRESS_TYPE_MAP} */ (type)]?.label || type || ''));

/**
 * A CHANGE OF PRICE ALONE is no changed page (the owner's orders of 2026-12-24; "What changes" tells it in a line of its own): the steps
 * the economy keeps, and the services where nothing but their prices moved.
 * @param {any} line @param {boolean} samePage do the services differ in their prices alone?
 */
const isPriceAlone = (line, samePage) => line.thing?.kind === 'part' && ((line.thing.name === 'economicState' && ['priceSteps', 'offerSteps'].includes(line.field))
  || (line.thing.name === 'availableServices' && samePage));

/**
 * The door's delta and left, as the page prints them: what is added, changed and removed, by the name the dossier prints,
 * and what is left as it was; each list A to Z as printed, a power, an export and an import after the names, each kind said once. A part of the record is named by the dossier page that shows it.
 * @param {{ delta: any[], left: any[] }} step @param {any} before the town before @param {any} after the town after
 * @param {{ withRole?: boolean, beside?: string[] }} [options] `withRole`: a person who comes or goes is named with their role (row 396);
 *   `beside`: the institutions the page names beside these lines, by their stored names
 */
export function summary(step, before, after, options = {}) {
  const personOfId = (id) => {
    const find = (town) => (Array.isArray(town?.npcs) ? town.npcs : []).find((p) => p && String(p.id) === String(id));
    return find(after) || find(before) || null;
  };
  const personName = (id) => personOfId(id)?.name || null;
  // an entry of the history that a deletion took along, by what its card is called
  const entryOf = (kind, id, field) => [after, before].flatMap((town) => (Array.isArray(town?.history?.[field]) ? town.history[field] : [])).find((e) => CARD_KINDS[kind].idOf(e) === id);
  const named = (thing) => {
    switch (thing?.kind) {
      case 'institution': return houseLabel(thing.name, after || before);
      case 'power': return thing.name;
      case 'person': return personName(thing.id);
      case 'export': return exportLine(goodSaid(thing.label, after || before));
      case 'import': return importLine(goodSaid(thing.label, after || before));
      case 'crisis': return crisisName(thing.type);
      case 'part': return partPage(thing.name);
      case 'words': return namedPage(thing.name);
      case 'tie': return null;
      case 'event': return entryOf('event', thing.id, 'historicalEvents')?.name || null;
      case 'tension': { const t = entryOf('tension', thing.id, 'currentTensions'); return t ? tensionOf(t).label : null; }
      case 'quarrel': return null;
      default: return thing?.name || thing?.label || null;
    }
  };
  // "CHANGED" NAMES PAGES (the twenty-third chair, 09:22 UTC): a changed person, institution, power, good or crisis is named by
  // the label of the page that shows it, never by its own name; an added or removed one keeps its own name.
  const pageOf = (thing) => {
    switch (thing?.kind) {
      case 'person': return 'NPCs';
      case 'institution': return partPage('institutions');
      case 'power': return partPage('powerStructure');
      case 'export': case 'import': return partPage('economicState');
      case 'crisis': return partPage('stress');
      default: return named(thing);
    }
  };
  // a person who comes or goes says their role (row 396)
  const comes = (thing) => {
    const words = named(thing);
    if (!words) return words;
    const role = options.withRole && thing.kind === 'person' ? roleOf(officeAsHeld(personOfId(thing.id))) : '';
    return role ? newPersonLine(words, role) : words;
  };
  const lists = { add: [], change: [], remove: [] };
  /** The powers and the goods that come and go, by their kind (row 395). @type {Record<string, Record<'power' | 'export' | 'import', string[]>>} */
  const kinds = { add: { power: [], export: [], import: [] }, remove: { power: [], export: [], import: [] } };
  let ties = false;
  // WHAT STANDS THE SAME BEFORE AND AFTER is neither added nor removed (row 378), nor is a power that another size calls by another name (the Manor, the Gentry)
  const ids = (op) => new Set(step.delta.filter((l) => l.op === op && l.thing?.kind !== 'part').map((l) => identityOf(l.thing)));
  const [came, went] = [ids('add'), ids('remove')];
  const calledAnew = new Set(calledAnewBetween(before, after).flat());
  /** @type {Array<{ op: string, words: string, name: string }>} */
  const houses = [];
  const samePage = onlyPricesMoved(before, after);
  for (const line of step.delta) {
    if (line.thing?.kind === 'tie') { ties = true; continue; }
    if (isPriceAlone(line, samePage)) continue;
    const changed = line.thing?.kind === 'part' || line.op === 'change';
    const samePower = line.thing?.kind === 'power' && calledAnew.has(line.thing.name);
    if (!changed && (samePower || (came.has(identityOf(line.thing)) && went.has(identityOf(line.thing))))) {
      const page = samePower || isGood(line.thing) ? pageOf(line.thing) : null;
      if (page && !lists.change.includes(page)) lists.change.push(page);
      continue;
    }
    const ofKind = changed ? null : kinds[line.op]?.[/** @type {'power' | 'export' | 'import'} */ (line.thing?.kind)];
    if (ofKind) {
      const name = String((line.thing.kind === 'power' ? line.thing.name : goodSaid(line.thing.label, after || before)) || '');
      if (name && !ofKind.includes(name)) ofKind.push(name);
      continue;
    }
    const words = changed ? pageOf(line.cause === 'name_followed' && line.thing.kind === 'part' ? { ...line.thing, kind: 'words' } : line.thing) : line.op === 'add' || line.op === 'remove' ? comes(line.thing) : null;
    const list = lists[changed ? 'change' : line.op];
    if (words && !changed && line.thing.kind === 'institution') houses.push({ op: line.op, words, name: line.thing.name });
    if (words && list && !list.includes(words)) list.push(words);
  }
  // TWO SIZES OF ONE INSTITUTION PRINT ALIKE (row 399): each then says which settlement it is for
  for (const one of houses) {
    if (!houses.some((o) => o.op !== one.op && o.words === one.words) && !(options.beside || []).some((n) => n !== one.name && houseLabel(n, after || before) === one.words)) continue;
    lists[one.op] = lists[one.op].map((w) => (w === one.words ? forItsSize(w, one.name) : w));
  }
  if (ties && !lists.change.includes('NPCs')) lists.change.push('NPCs');
  const town = after?.name || before?.name || '';
  const left = [];
  /** @type {string[]} */
  const warn = [];
  /** @type {Map<string, Set<string>>} the people still listed in a power that is gone, by the power (row 374) */
  const gone = new Map();
  for (const line of step.left) {
    // a lack that a later choice of the same page cured is told no more
    const lack = LACKED[/** @type {keyof typeof LACKED} */ (line.cause)];
    if (lack && (after?.institutions || []).some((i) => Array.isArray(i?.tags) && i.tags.includes(lack))) continue;
    const where = typeof line.where === 'string' ? line.where : '';
    // a part of the crisis is told by its house, which the door gives by the stored name
    const place = leftPlace(line.cause, named(line.thing) || '', town, line.cause === 'lever_empty' ? where.replace(/:(.*)$/, (_all, house) => `:${houseLabel(house, after || before)}`) : where);
    if (!place) continue;
    if ('warn' in place) { if (!warn.includes(place.warn)) warn.push(place.warn); continue; }
    if ('removed' in place) { if (!lists.remove.includes(place.removed)) lists.remove.push(place.removed); continue; }
    if ('changed' in place) { if (!lists.change.includes(place.changed)) lists.change.push(place.changed); continue; }
    if ('gone' in place) { gone.set(place.gone, (gone.get(place.gone) || new Set()).add(String(line.thing?.id))); continue; }
    if (!left.includes(place.left)) left.push(place.left);
  }
  for (const [power, people] of gone) left.push(powerGoneLine(power, people.size));
  const said = (/** @type {'add' | 'remove'} */ op) => [...aToZ(lists[op]), .../** @type {const} */ (['power', 'export', 'import']).flatMap((kind) => kindSaid(kind, aToZ(kinds[op][kind])))];
  return { added: said('add'), changed: aToZ(lists.change.filter((w) => !lists.add.includes(w) && !lists.remove.includes(w))), removed: said('remove'), left: aToZ(left), warn };
}
