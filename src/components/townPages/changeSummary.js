import { STRESS_TYPE_MAP } from '../../data/stressTypes.js';
import { institutionDisplayNameShownIn, institutionHouseLabelShownIn } from '../../domain/display/institutionDisplayNameShown.js';
import { goodNamePrinted } from '../../domain/display/goodNamesPrinted.js';
import { crisisNamePrinted } from '../../domain/display/crisisNamePrinted.js';
import { CARD_KINDS } from '../../domain/display/galleryVeil.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { tensionOf } from '../new/tabs/historyView.js';
import { exportLine, importLine, leftPlace, partPage } from '../../copy/townPages.js';

/**
 * townPages/changeSummary.js: THE DOOR'S LINES AS A PAGE PRINTS THEM (moved whole from TownAddingPage.jsx by REMOVING 1, so that the page of
 * one part tells of a deletion by the same words without loading the pages that change a town). It reads and writes nothing.
 */

/** A run of printed words A to Z. @param {string[]} words */
export const aToZ = (words) => orderByName(words, (w) => w);
/** An institution's name as the dossier prints it for this town (the label seam read through the door). */
export const instName = (name, town) => institutionDisplayNameShownIn(String(name || ''), town) || String(name || '');
/** The same as a sentence about it says it, the catalogue's figures left out ("Merchant guilds"; REMOVING 1, (u)). */
export const houseLabel = (name, town) => institutionHouseLabelShownIn(String(name || ''), town) || String(name || '');
/** A crisis's name as the Compendium prints it (TOWN PAGES 3). @param {string} type */
// (T6, STEP 5) a crisis's name in sentence case, as the page's other labels; the stored label is not changed
export const crisisName = (type) => crisisNamePrinted(String(STRESS_TYPE_MAP[/** @type {keyof typeof STRESS_TYPE_MAP} */ (type)]?.label || type || ''));

/**
 * The door's delta and left, as the page prints them: what is added, changed and removed, by the name the dossier prints,
 * and what is left as it was; each list A to Z as printed. A part of the record is named by the dossier page that shows it.
 * @param {{ delta: any[], left: any[] }} step @param {any} before the town before @param {any} after the town after
 */
export function summary(step, before, after) {
  const personName = (id) => {
    const find = (town) => (Array.isArray(town?.npcs) ? town.npcs : []).find((p) => p && String(p.id) === String(id));
    return (find(after) || find(before))?.name || null;
  };
  // an entry of the history that a deletion took along, by what its card is called
  const entryOf = (kind, id, field) => [after, before].flatMap((town) => (Array.isArray(town?.history?.[field]) ? town.history[field] : [])).find((e) => CARD_KINDS[kind].idOf(e) === id);
  const named = (thing) => {
    switch (thing?.kind) {
      case 'institution': return houseLabel(thing.name, after || before);
      case 'power': return thing.name;
      case 'person': return personName(thing.id);
      case 'export': return exportLine(String(goodNamePrinted(thing.label)));
      case 'import': return importLine(String(goodNamePrinted(thing.label)));
      case 'crisis': return crisisName(thing.type);
      case 'part': return partPage(thing.name);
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
  const lists = { add: [], change: [], remove: [] };
  let ties = false;
  for (const line of step.delta) {
    if (line.thing?.kind === 'tie') { ties = true; continue; }
    const changed = line.thing?.kind === 'part' || line.op === 'change';
    const words = changed ? pageOf(line.thing) : named(line.thing);
    const list = lists[changed ? 'change' : line.op];
    if (words && list && !list.includes(words)) list.push(words);
  }
  if (ties && !lists.change.includes('NPCs')) lists.change.push('NPCs');
  const town = after?.name || before?.name || '';
  const left = [];
  /** @type {string[]} */
  const warn = [];
  for (const line of step.left) {
    const where = typeof line.where === 'string' ? line.where : '';
    // a part of the crisis is told by its house, which the door gives by the stored name
    const place = leftPlace(line.cause, named(line.thing) || '', town, line.cause === 'lever_empty' ? where.replace(/:(.*)$/, (_all, house) => `:${houseLabel(house, after || before)}`) : where);
    if (!place) continue;
    if ('warn' in place) { if (!warn.includes(place.warn)) warn.push(place.warn); continue; }
    if ('changed' in place) { if (!lists.change.includes(place.changed)) lists.change.push(place.changed); continue; }
    if (!left.includes(place.left)) left.push(place.left);
  }
  return { added: aToZ(lists.add), changed: aToZ(lists.change.filter((w) => !lists.add.includes(w) && !lists.remove.includes(w))), removed: aToZ(lists.remove), left: aToZ(left), warn };
}
