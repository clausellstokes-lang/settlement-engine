/**
 * domain/editKit/typedByMaker.js: WHICH PARTS OF A SAVED SETTLEMENT HOLD WORDS ITS MAKER TYPED (the owner's order of 2026-12-26: "this is your
 * work"), and how that is noted at a Save. The signature reads it (editKit/PartMarks.jsx), and so will whatever asks later whether a settlement's
 * words all come from the site's own lists.
 *
 * TYPED is a text that is neither what the forge wrote there nor a line suggested for that place, compared as the suggestions are counted
 * (wordsCompared.js: each name one sign, letters alone). So a font or a colour is not typing, nor is a name, nor a suggestion taken as it is.
 *
 * WHERE THE FACT STANDS, beside the words it is about:
 *   - an entry of `dossier_edits`: its own key `typed` (editEntry.js).
 *   - a rumour: `typed` on the maker's choice, which of its two texts were typed (`dmNotes.rumours`, rumors/rumourEdits.js).
 *   - a person's lines and the role of one who was added: `dmNotes.typed`, by the person's id and the line's place on their card, each with the
 *     code of the words it had before the first typing, so that those words put back are known again. The maker's notes on the record go wherever
 *     the record goes, and no reader's road serves them; an id moves with no name.
 *   - what the record notes itself: a prose field of its edit ledger (`_userEdits`), and a thing made in the Compendium.
 *
 * Pure; a settlement handed in is never changed but by `noteTypedLine`, which writes in the copy a change is worked on.
 * @enforced-by tests/domain/editKit/typedByMaker.test.js
 */
import { isMaterializedCustomContent } from '../content/customContentSemanticAuthority.js';
import { sameJson } from '../../kernel/sameJson.js';
import { readEdits } from './editEntry.js';
import { ownWordsText } from './ownWords.js';
import { cardPartAddress, partFields } from './partFields.js';
import { namesOf, suggestionCode, wordsCompared } from './wordsCompared.js';

/** @typedef {Record<string, any>} Rec */
/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : {});
/** @param {unknown} v @returns {Rec[]} */
const rows = (v) => (Array.isArray(v) ? v.filter((one) => one && typeof one === 'object') : []);

/** The key of the lines a maker typed, in the notes on the record (`dmNotes`). */
export const TYPED_KEY = 'typed';
/** A change's line for it (townEdit/delta.js): a page prints nothing of it. */
export const TYPED_LINE = Object.freeze({ op: /** @type {const} */ ('change'), thing: Object.freeze({ kind: 'part', name: 'dmNotes' }), cause: 'typed_by_the_maker' });

/** Whether a field holds a name and nothing else: nearly everybody renames, and a name has no next step. @param {ReadonlyArray<string|number>} field */
export const isNameField = (field) => field.length === 1 && field[0] === 'name';

/**
 * Whether these words were typed. @param {unknown} words plain words @param {ReadonlyArray<unknown>} known what the site wrote or suggested there
 * @param {ReadonlyArray<string>} names the settlement's own names @returns {boolean}
 */
export function isTyped(words, known, names) {
  const said = wordsCompared(words, names);
  // a name alone is no typing, wherever it stands
  return /[\p{L}\p{N}]/u.test(said) && !known.some((line) => wordsCompared(line, names) === said);
}

/** The words of one line of a person's card, by its place. @param {Rec} card @param {string} place @returns {string} */
export function lineWords(card, place) {
  if (place === 'secret.what' && typeof card.secret === 'string') return card.secret;
  const words = place.split('.').reduce((/** @type {any} */ at, key) => at?.[key], card);
  return typeof words === 'string' ? words.trim() : '';
}

/** The lines noted, by person. @param {any} settlement @returns {Record<string, Record<string, string>>} */
const linesOf = (settlement) => rec(rec(settlement?.dmNotes)[TYPED_KEY]);

/** Whether a line of a person's card is noted as typed. @param {any} settlement @param {string} id @param {string} place */
export const isTypedLine = (settlement, id, place) => rec(linesOf(settlement)[id])[place] !== undefined;

/** The settlement's notes with these lines and no empty shell. @param {any} settlement @param {Record<string, Record<string, string>>} lines @returns {Rec | undefined} */
function notesWith(settlement, lines) {
  const { [TYPED_KEY]: _was, ...notes } = rec(settlement.dmNotes);
  const kept = Object.fromEntries(Object.entries(lines).filter(([, places]) => Object.keys(places).length));
  const next = { ...notes, ...(Object.keys(kept).length ? { [TYPED_KEY]: kept } : {}) };
  return Object.keys(next).length ? next : undefined;
}
/** @param {any} settlement written in place @param {Record<string, Record<string, string>>} lines */
function layLines(settlement, lines) {
  const notes = notesWith(settlement, lines);
  if (notes) settlement.dmNotes = notes; else delete settlement.dmNotes;
}

/**
 * A line of a person's card written by its maker, noted on the settlement in place. Words that say what stood there move nothing.
 * @param {any} settlement @param {string} id the person's @param {string} place the line's, on the card @param {{ was: string, now: string, known: ReadonlyArray<unknown> }} words
 *   `known`: every line suggested there
 */
export function noteTypedLine(settlement, id, place, { was, now, known }) {
  const names = namesOf({ ...settlement }); // read off a copy: this one is still being written, and its names are kept by the object
  if (wordsCompared(was, names) === wordsCompared(now, names)) return;
  const lines = linesOf(settlement);
  const { [place]: forged, ...others } = rec(lines[id]);
  const typed = isTyped(now, known, names) && suggestionCode(now, names) !== forged;
  if (typed || forged !== undefined) layLines(settlement, { ...lines, [id]: { ...others, ...(typed ? { [place]: forged ?? suggestionCode(was, names) } : {}) } });
}

/**
 * The notes at the end of a change: a line that holds other words than before, and that this change did not write by the maker's hand, is typed no
 * more (another choice took its place, or what it leaned on moved). A new name in it is no other word. Whoever is away keeps their lines, for they
 * may come back with them.
 * @template T @param {any} before @param {T} after @param {ReadonlyArray<import('../townEdit/delta.js').DeltaLine>} delta @returns {T}
 */
export function typedAfterChange(before, after, delta) {
  const lines = linesOf(after);
  if (!Object.keys(lines).length) return after;
  const people = (/** @type {any} */ s) => new Map(rows(s?.npcs).map((p) => [String(p.id), p]));
  const [was, now] = [people(before), people(after)];
  const names = [...new Set([...namesOf(before), ...namesOf(after)])];
  const written = new Set(delta.filter((l) => l.cause === 'attribute_typed').map((l) => `${l.thing.id}|${l.field}`));
  const next = Object.fromEntries(Object.entries(lines).map(([id, places]) => {
    const [then, card] = [was.get(id), now.get(id)];
    if (!then || !card) return [id, places];
    return [id, Object.fromEntries(Object.entries(rec(places)).filter(([place]) => {
      const words = lineWords(card, place);
      return words && (written.has(`${id}|${place.split('.')[0]}`) || wordsCompared(words, names) === wordsCompared(lineWords(then, place), names));
    }))];
  }));
  if (sameJson(next, lines)) return after;
  const out = /** @type {any} */ ({ ...after });
  layLines(out, next);
  return out;
}

/**
 * The notes after the people were forged anew: a line goes with the person who was kept, under the id they have now, and with nobody else.
 * @param {any} settlement as it stood @param {{ preserved?: ReadonlyArray<{ id?: string, fromId?: string }> } | null | undefined} kept the forging's own report
 * @returns {{ dmNotes?: Rec }} what the record takes of it; nothing where no line was typed
 */
export function typedAfterForging(settlement, kept) {
  const lines = linesOf(settlement);
  if (!Object.keys(lines).length) return {};
  return { dmNotes: notesWith(settlement, Object.fromEntries((kept?.preserved || []).flatMap(({ id, fromId }) => (id && fromId && lines[fromId] ? [[id, lines[fromId]]] : [])))) };
}

/** What the edit ledger of a thing holds that is no text: whom an institution backs, who plays a crisis's parts. A name is no typing. */
const NO_PROSE = new Set(['backs', 'castRoles', 'name']);
/** The lists whose rows are cards, each with the veil's word for them. */
const CARDS = Object.freeze(/** @type {Array<[string, string[]]>} */ ([
  ['npc', ['npcs']], ['institution', ['institutions']], ['faction', ['powerStructure', 'factions']], ['event', ['history', 'historicalEvents']],
  ['tension', ['history', 'currentTensions']], ['conflict', ['conflicts']], ['relationship', ['relationships']],
]));
/** Where a rumour's signature is asked for. @param {string} id */
export const rumourTypedAddress = (id) => `rumour:${id}`;
/** The same of an own thing that has no card: a resource, a service, a crisis. @param {'resource'|'service'|'crisis'} kind @param {unknown} name */
export const ownThingAddress = (kind, name) => `own:${kind}:${String(name)}`;

/**
 * THE ONE ANSWER: the parts of a saved settlement that hold words its maker typed, by address, each with the fields that do.
 * @param {{ settlement?: any, dossier_edits?: unknown } | null | undefined} saved the Library's row
 * @param {any} [shown] the record the page prints in place of the settlement's own (an enhanced text): a line that says something else there is
 *   not the maker's; the words of `dossier_edits` are printed over either
 * @returns {Map<string, Set<string>>}
 */
export function typedParts(saved, shown = null) {
  const s = saved?.settlement;
  /** @type {Map<string, Set<string>>} */
  const out = new Map();
  if (!s || typeof s !== 'object') return out;
  const add = (/** @type {string | null} */ address, /** @type {string} */ field) => { if (address) out.set(address, (out.get(address) ?? new Set()).add(field)); };

  for (const e of readEdits(saved?.dossier_edits)) {
    const field = e.field.join('.');
    if (e.typed && !isNameField(e.field) && ownWordsText(e.html) !== '' && partFields(s, e.part).some((f) => f.field.join('.') === field)) add(e.part, field);
  }

  const lines = linesOf(s);
  const printed = shown ? new Map(rows(shown.npcs).map((p) => [String(p.id), p])) : null;
  for (const card of rows(s.npcs)) {
    for (const place of Object.keys(rec(lines[String(card.id)]))) {
      const words = lineWords(card, place);
      if (words && (!printed || lineWords(printed.get(String(card.id)) ?? {}, place) === words)) add(cardPartAddress('npc', card), place);
    }
  }

  const [told, drawn] = [s, shown].map((one) => rec(rec(one?.dmNotes).rumours));
  const choices = (/** @type {Rec} */ of) => new Map([...Object.entries(rec(of.edits)), ...rows(of.added).map((a) => [a.id, a])].map(([id, c]) => [String(id), rec(c)]));
  const onPage = shown ? choices(drawn) : null;
  for (const [id, choice] of choices(told)) {
    if (Array.isArray(told.removed) && told.removed.includes(id)) continue;
    for (const field of Array.isArray(choice.typed) ? choice.typed.map(String) : []) {
      if (choice[field] && (!onPage || onPage.get(id)?.[field] === choice[field])) add(rumourTypedAddress(id), field);
    }
  }

  for (const [kind, home] of CARDS) {
    const cards = rows(home.reduce((/** @type {any} */ at, key) => at?.[key], s));
    for (const card of cards) {
      if (isMaterializedCustomContent(card)) add(cardPartAddress(kind, card), 'own');
      for (const [place, edit] of Object.entries(rec(card._userEdits))) {
        if (!NO_PROSE.has(place) && lineWords(card, place) && isTyped(lineWords(card, place), [rec(edit).originalValue], namesOf(s))) add(cardPartAddress(kind, card), place);
      }
    }
  }
  for (const key of Array.isArray(s.config?.nearbyResourcesCustom) ? s.config.nearbyResourcesCustom : []) add(ownThingAddress('resource', key), 'own');
  for (const crisis of [s.stressors, s.stress].flat()) if (isMaterializedCustomContent(crisis)) add(ownThingAddress('crisis', rec(crisis).type ?? rec(crisis).name), 'own');
  for (const service of Object.values(rec(s.availableServices)).flat()) if (isMaterializedCustomContent(service)) add(ownThingAddress('service', rec(service).name), 'own');
  return out;
}
