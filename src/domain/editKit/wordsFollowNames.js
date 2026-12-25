/**
 * domain/editKit/wordsFollowNames.js: A THING'S NEW NAME IS TAKEN BY EVERY WORD THAT LINKS TO IT (the owner, 2026-12-22, 17:01 UTC: "if we
 * change the name of something, all of its links' names change as well?"). The forge's own sentences follow by the site's renames
 * (factionRename.js); this is the rest, wherever it stands: what a maker typed into the record or beside it, a rumour, the history.
 *
 * WHAT IS EXCHANGED is what a page made a link of (namesExchanged.js), found by the settlement as it stood before the change: an NPC, a power, the
 * government, a past event. Whose name it is today is read from the settlement after it: an NPC by their id, a power by its stored id or by the
 * name it says it bore, the government by its own name, a past event by its address. What no page links stays as it was typed: a surname alone,
 * a name two things share. Pure; the settlement handed in is never changed.
 * @enforced-by tests/domain/editKit/wordsFollowNames.test.js
 */
import { buildDossierEntityIndex, eventIdFor } from '../dossier/entityLinks.js';
import { governmentNameOf, standingGovernmentOf } from '../seat/governmentRecord.js';
import { printedGovernmentName } from '../../data/governmentGrid.js';
import { PART_KINDS, listedPartAddress } from './partFields.js';
import { sayInRecord } from './sentenceHomes.js';
import { asItStood, namesExchanged, namesExchangedIn, personInItsPlace, powerInItsPlace } from './namesExchanged.js';
import { withPrintedNames } from './namesPrinted.js';
import { readEdits } from './editEntry.js';
import { withOwnWords } from './ownWords.js';

/** @typedef {Record<string, any>} Rec */
/** @typedef {{ inText: (text: string) => string, inMarkup: (html: string) => string }} Follow  one text, or one cleaned markup, with the new names in it */

/** @param {unknown} v @returns {Rec[]} */
const rows = (v) => (Array.isArray(v) ? v.filter((one) => one && typeof one === 'object') : []);
const powersOf = (/** @type {any} */ s) => rows(s?.powerStructure?.factions);
const eventsOf = (/** @type {any} */ s) => rows(s?.history?.historicalEvents);
const powerName = (/** @type {Rec} */ power) => String(power.faction || power.name || power.label || '').trim();
/** One name in whichever way a sentence writes it: its marks straight, its first letter small. @param {string} name */
const alike = (name) => { const straight = name.replace(/\u2019/g, "'"); return straight.charAt(0).toLowerCase() + straight.slice(1); };

/**
 * Each power's name that is another now, with the new one: found by the power's stored id, else as the power that says it bore the old name and
 * did not before, so that two powers that exchange their names are told apart.
 * @param {unknown} before @param {unknown} after @returns {Map<string, string>}
 */
function powersNow(before, after) {
  const now = powersOf(after);
  const bore = (/** @type {Rec} */ power, /** @type {string} */ name) => Array.isArray(power.formerNames) && power.formerNames.includes(name);
  const out = new Map();
  for (const power of powersOf(before)) {
    const name = powerName(power);
    const found = [
      typeof power.id === 'string' && power.id ? now.filter((p) => p.id === power.id) : [],
      now.filter((p) => bore(p, name) && !powersOf(before).some((was) => powerName(was) === powerName(p) && bore(was, name))),
    ].find((some) => some.length === 1);
    if (found && powerName(found[0]) && powerName(found[0]) !== name) out.set(alike(name), powerName(found[0]));
  }
  return out;
}

/**
 * The government's names that changed, each way a page writes the old one with the new one as it is printed. A government a crisis lays over the
 * standing one is no new name for it: the standing one is followed as itself, and the crisis's only where one stands on both sides.
 * @param {any} before @param {any} after @returns {Map<string, string>}
 */
function governmentsNow(before, after) {
  const [was, now] = [before, after].map((s) => ({ standing: String(standingGovernmentOf(s)?.name || s?.powerStructure?.seat?.name || ''), said: governmentNameOf(s) }));
  const out = new Map();
  const lay = (/** @type {string} */ old, /** @type {string} */ name) => {
    if (old && name && old !== name) for (const form of [old, printedGovernmentName(old)]) out.set(alike(form), printedGovernmentName(name));
  };
  lay(was.standing || was.said, now.standing || now.said);
  if (was.standing && was.said !== was.standing && now.said !== now.standing) lay(was.said, now.said);
  return out;
}

/** Those of one list that bear another name now, by their ids. @param {Rec[]} before @param {Rec[]} after @param {(one: Rec) => unknown} idOf @returns {Map<string, { was: string, now: string }>} */
function namedAnew(before, after, idOf) {
  const byId = new Map(after.map((one) => [String(idOf(one) ?? ''), one]));
  return new Map(before.flatMap((one) => {
    const id = String(idOf(one) ?? '');
    const [was, now] = [one, byId.get(id)].map((held) => String(held?.name || '').trim());
    return id && was && now && was !== now ? [[id, { was, now }]] : [];
  }));
}

/**
 * The people and the powers that bear another name now, for a text that keeps its own copy of the settlement (the narration).
 * @param {unknown} before @param {unknown} after @returns {Array<{ kind: 'person' | 'power', oldName: string, newName: string, selfId?: string }>}
 */
export const renamedBetween = (before, after) => [
  ...[...namedAnew(rows(/** @type {any} */ (before)?.npcs), rows(/** @type {any} */ (after)?.npcs), (one) => one.id)].map(([selfId, { was, now }]) => ({ kind: /** @type {const} */ ('person'), oldName: was, newName: now, selfId })),
  ...powersOf(before).flatMap((power) => { const newName = powersNow(before, after).get(alike(powerName(power))); return newName ? [{ kind: /** @type {const} */ ('power'), oldName: powerName(power), newName }] : []; }),
];

/**
 * The names that moved between two states of one settlement, as a hand that lays them; null where none did.
 * @param {unknown} before @param {unknown} after @returns {Follow | null}
 */
export function namesMoved(before, after) {
  if (!before || !after || before === after) return null;
  const people = namedAnew(rows(/** @type {any} */ (before).npcs), rows(/** @type {any} */ (after).npcs), (one) => one.id);
  const events = namedAnew(eventsOf(before), eventsOf(after), (one) => eventIdFor(one));
  // the power in the seat is linked by the government's names too, and none of those is a name a power bears: which was said is told by the words
  const powers = new Map([...governmentsNow(before, after), ...powersNow(before, after)]);
  if (!people.size && !events.size && !powers.size) return null;
  const index = withPrintedNames(buildDossierEntityIndex(/** @type {any} */ (before)));
  /** @type {(mention: import('./namesExchanged.js').Mention, said: string) => string | import('./namesExchanged.js').Placed | null} */
  const next = ({ entityType, id, value }, said) => {
    if (entityType === 'npc') { const name = people.get(id); return name ? personInItsPlace(said, value, name.now) : null; }
    if (entityType === 'event') { const name = events.get(id); return name ? asItStood(value, name.was, name.now) : null; }
    const name = entityType === 'faction' ? powers.get(alike(value)) : null;
    return name ? powerInItsPlace(said, value, name) : null;
  };
  return { inText: (text) => namesExchanged(text, index, next), inMarkup: (html) => namesExchangedIn(html, index, next) };
}

/** The address of the item a sentence stands in, where its list knows an item by its words. @param {any} item @param {Array<string|number>} path @param {number} depth */
const addressesOf = (item, path, depth) => JSON.stringify(Object.entries(PART_KINDS).flatMap(([kind, k]) => (k.item ? [k.item] : k.lists || [])
  .filter((list) => list.length + 1 === depth && list.every((key, i) => key === path[i])).map(() => listedPartAddress(kind, item))));

/**
 * A settlement's record with the names a change moved in every sentence that still says the old one. What the change itself wrote, the
 * forge's sentences with the new name in them, is left as it wrote it (sentenceHomes.js).
 * @template T @param {any} before @param {T} after @param {Follow | null} [follow] the names that moved, where the record alone does not tell them
 * @returns {{ settlement: T, where: string[] }} `where`: the sentences that changed, each by its place as the door writes one (`npcs[0].goal.short`)
 */
export function wordsFollowInRecord(before, after, follow = namesMoved(before, after)) {
  /** @type {string[]} */
  const where = [];
  if (!follow) return { settlement: after, where };
  const settlement = sayInRecord(before, after, follow.inText, (path, item, changed, depth) => {
    // an item its list knows by its words would be another item: its own words beside the record, and its eye, would lose it
    if (addressesOf(item, path, depth) !== addressesOf(changed, path, depth)) return false;
    let place = '';
    for (const key of path) place = typeof key === 'number' ? `${place}[${key}]` : place ? `${place}.${key}` : key;
    where.push(place);
    return true;
  });
  return { settlement, where };
}

/** A place's field within its part, by the names alone ("currentTensions.plotHooks" of "history.currentTensions[0].plotHooks[1]"); '' where it is the part itself. @param {string} place */
const fieldOf = (place) => place.replace(/\[\d+\]/g, '').split('.').slice(1).join('.');

/**
 * What a page tells of them: the NPC, or the part of the record with the field, each once (`townEdit/delta.js`).
 * @param {{ settlement: any, where: string[] }} followed @returns {import('../townEdit/delta.js').DeltaLine[]}
 */
export function followLines({ settlement, where }) {
  const lines = where.map((place) => {
    const [, key, at, field] = /** @type {RegExpExecArray} */ (/^(\w+)(?:\[(\d+)\]\.(\w+))?/.exec(place));
    return key === 'npcs' ? { op: 'change', thing: { kind: 'person', id: String(settlement.npcs[Number(at)].id) }, field, cause: 'name_followed' }
      : { op: 'change', thing: { kind: 'part', name: key === 'dmNotes' ? 'rumours' : key }, ...(fieldOf(place) ? { field: fieldOf(place) } : {}), cause: 'name_followed' };
  });
  return /** @type {any} */ (lines.filter((line, i) => lines.findIndex((other) => JSON.stringify(other) === JSON.stringify(line)) === i));
}

/**
 * The maker's words that stand beside the record (`dossier_edits`), with the names a run of changes moved in them, one change after the other.
 * @param {unknown} edits the saved row's list @param {ReadonlyArray<any>} towns the record before the first change, then after each
 * @returns {import('./editEntry.js').Edit[]} the same list, each entry's words as they are now
 */
export function wordsFollowBeside(edits, towns) {
  let list = readEdits(edits);
  for (let i = 1; i < towns.length; i += 1) {
    const follow = namesMoved(withOwnWords(towns[i - 1], list), withOwnWords(towns[i], list));
    if (follow) list = list.map((edit) => ({ ...edit, html: follow.inMarkup(edit.html) }));
  }
  return list;
}
