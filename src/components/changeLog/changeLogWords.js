import { TOWN_PAGE_WORDS as W } from '../../copy/townPages.js';
import { shownLabel } from '../settlement/versionsView.js';
import { PLACE_PARTS } from '../../domain/changeLog/changeLog.js';

/**
 * changeLog/changeLogWords.js: THE SENTENCES OF THE CHRONICLE (CHRONICLE 1; the twenty-sixth chair's words of 2026-12-23, letter for letter). An entry
 * holds facts (domain/changeLog/changeLog.js); its one sentence is made here, when it is read, so that a word can be cured later. A sentence is a run
 * of pieces: plain words, and names, each name with what the dossier's links know it by. Pure.
 *
 * @typedef {import('../../domain/changeLog/changeLog.js').Entry} Entry
 * @typedef {import('../../domain/changeLog/changeLog.js').Act} Act
 * @typedef {string | { name: string, id?: string }} Piece
 */

/** The page's own words. */
export const CHRONICLE_WORDS = Object.freeze({
  lead: 'Every change you save, newest first. Only you see it.',
  from: 'From', to: 'to',
  none: 'No changes here.',
  older: 'Older changes are no longer kept.',
  created: 'Created the settlement.',
  show: 'Show', hide: 'Hide',
  asItWas: 'As it was on',
  all: 'All',
});
/** The choice's words for each kind. */
export const KIND_WORDS = Object.freeze({ institutions: 'Institutions', goods: 'Trade goods', crises: 'Crises', powers: 'Powers', people: 'People', settlement: 'Settlement', texts: 'Texts' });
/** The labels over what came with a change. */
export const ALONG_WORDS = Object.freeze({ added: 'Also added', removed: 'Also removed', seat: W.whoRules, government: 'Government', ruler: 'Ruler', pages: 'Pages that changed' });

/** What of a person was changed, by the label their page gives it. */
const FIELD_WORDS = Object.freeze({ name: W.name, 'temperament:temperament': W.temperament, 'temperament:flaw': W.flaw, 'goal:short': W.wantsNow, 'goal:long': W.wantsInLife,
  secret: W.secretHead, presentation: W.dealing, hook: W.hook, tie: W.tie, constraint: W.constraint, role: W.role });
const NOTES = Object.freeze({ dmNotes: 'the DM notes', aiGuidance: 'the campaign context' });
/** The parts of a changed place, and the states of a resource, as a sentence says them. */
const PLACE_WORDS = Object.freeze({ size: 'the size', population: 'the population', terrain: 'the terrain', route: 'the trade route', threat: 'the regional threat' });
const RESOURCE_WORDS = Object.freeze({ depleted: 'to depleted', abundant: 'to abundant', there: 'back to neither' });
const NUMBERS = Object.freeze(['', 'a', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']);

/** "A, B and C", the pieces between. @param {Piece[]} names @returns {Piece[]} */
const run = (names) => names.flatMap((n, i) => (i === 0 ? [n] : i === names.length - 1 ? [' and ', n] : [', ', n]));
/** @param {Act} act @returns {Piece} */
const nameOf = (act) => ({ name: String(act.name), ...(act.id ? { id: act.id } : {}) });
/** @param {Act} act @returns {Piece[]} */
const both = (act) => [nameOf(act), ' and ', { name: String(act.other), ...(act.otherId ? { id: act.otherId } : {}) }];
const fieldWord = (/** @type {string} */ f) => (Object.hasOwn(FIELD_WORDS, f) ? FIELD_WORDS[/** @type {keyof typeof FIELD_WORDS} */ (f)].toLowerCase() : null);

/** Where words stand. @param {Act} act @returns {Piece[]} */
function placeWords(act) {
  switch (act.on) {
    case 'card': return ['on ', nameOf(act)];
    case 'tie': return ['on the tie between ', ...both(act)];
    case 'quarrel': return ['on the quarrel between ', ...both(act)];
    default: return [`in ${act.name}`];
  }
}

/** One clause for the acts of one sort, its first word small. @param {Act[]} acts @returns {Piece[]} */
function clause(acts) {
  const [act] = acts;
  const verb = act.act === 'add' ? 'added' : 'removed';
  const names = acts.map((a) => nameOf(a));
  switch (act.of) {
    case 'institution': case 'person': return [`${verb} `, ...run(names)];
    case 'backs': return acts.length > 1 ? ['changed what ', ...run(names), ' back'] : ['changed what ', ...names, ' backs'];
    case 'export': case 'import': return [`${verb} `, ...run(names), ` ${act.act === 'add' ? 'to' : 'from'} the ${act.of}s`];
    case 'crisis': return [`${verb} the ${acts.length > 1 ? 'crises' : 'crisis'} `, ...run(names)];
    case 'event': case 'tension': return [`${verb} the ${act.of}${acts.length > 1 ? 's' : ''} `, ...run(names)];
    case 'size': case 'population': case 'terrain': case 'route': case 'threat':
      return ['changed ', ...run(PLACE_PARTS.flatMap((part) => acts.filter((a) => a.of === part)).map((a) => `${PLACE_WORDS[/** @type {keyof typeof PLACE_WORDS} */ (a.of)]} from ${a.was} to ${a.name}`))];
    case 'resource':
      return act.act === 'change' ? ['set ', ...run(names), ` ${RESOURCE_WORDS[/** @type {keyof typeof RESOURCE_WORDS} */ (act.other)] || RESOURCE_WORDS.there}`]
        : [`${verb} `, ...run(names), ` ${act.act === 'add' ? 'to' : 'from'} the resources`];
    case 'ruler': return ['chose ', nameOf(act), ' to rule'];
    case 'government': return act.act === 'choose' ? ['chose ', nameOf(act), ' as the government'] : [`renamed the government from ${act.was} to `, nameOf(act)];
    case 'power': return [`renamed ${act.was} to `, nameOf(act)];
    case 'town': return [`renamed the settlement from ${act.was} to ${act.name}`];
    case 'tie': case 'quarrel': {
      const what = act.act === 'change' ? 'changed the' : `${verb} ${act.act === 'add' ? 'a' : 'the'}`;
      return [`${what} ${act.of} between `, ...both(act)];
    }
    case 'words': return [act.act === 'restore' ? 'restored the original words ' : 'changed the words ', ...placeWords(act)];
    case 'notes': return ['changed ', ...run(['dmNotes', 'aiGuidance'].filter((k) => act.fields?.includes(k)).map((k) => NOTES[/** @type {keyof typeof NOTES} */ (k)]))];
    case 'rumour': {
      const n = act.n || 1;
      return [`${act.act === 'change' ? 'changed' : verb} ${NUMBERS[n] || n} ${n > 1 ? 'rumours' : 'rumour'}`];
    }
    case 'destroyed': return ['destroyed the settlement'];
    case 'link': return [(act.n || 1) > 1 ? 'removed the neighbour links to deleted settlements' : 'removed the neighbour link to a deleted settlement'];
    default: return [`restored the snapshot ${shownLabel(act.name)}`];
  }
}
/** A person renamed, or changed in some of their page's lines. @param {Act} act @returns {Piece[]} */
function personClause(act) {
  if (act.act === 'rename') return [`renamed ${act.was} to `, nameOf(act)];
  const fields = (act.fields || []).map(fieldWord).filter((w) => w !== null);
  return ['changed ', nameOf(act), ...(fields.length ? [': ', ...run(fields)] : [])];
}

/** The things told together in one clause: of one kind, come or gone. */
const TOGETHER = Object.freeze(['institution', 'person', 'backs', 'export', 'import', 'crisis', 'event', 'tension', 'resource', ...PLACE_PARTS]);
/** Where acts of one sort stand together: the parts of a changed place in one clause, and the resources set to one state. @param {Act} act */
const sortOf = (act) => (PLACE_PARTS.some((part) => part === act.of) ? 'place' : `${act.act}:${act.of}${act.of === 'resource' ? `:${act.other || ''}` : ''}`);

/** An entry's one sentence. @param {Pick<Entry, 'acts' | 'by'>} entry @returns {Piece[]} */
export function sentenceOf(entry) {
  /** @type {Map<string, Act[]>} */
  const sorts = new Map();
  entry.acts.forEach((act, i) => {
    const alone = !TOGETHER.includes(act.of) || (act.of === 'person' && (act.act === 'rename' || act.act === 'change'));
    const key = alone ? `${i}` : sortOf(act);
    sorts.set(key, [...(sorts.get(key) || []), act]);
  });
  const clauses = [...sorts.values()].map((acts) => (acts[0].of === 'person' && !['add', 'remove'].includes(acts[0].act) ? personClause(acts[0]) : clause(acts)));
  const pieces = clauses.flatMap((c, i) => (i ? [', ', ...c] : c));
  const [first, ...rest] = pieces;
  const opening = entry.by ? [`${entry.by === 'undo' ? 'Undone' : 'Redone'}: `, first] : [typeof first === 'string' ? first.charAt(0).toUpperCase() + first.slice(1) : first];
  // two strings side by side are one piece
  return [...opening, ...rest, '.'].reduce((/** @type {Piece[]} */ out, piece) => {
    const last = out[out.length - 1];
    if (typeof piece === 'string' && typeof last === 'string') return [...out.slice(0, -1), last + piece];
    return [...out, piece];
  }, []);
}
/** The same as plain words. @param {Pick<Entry, 'acts' | 'by'>} entry @returns {string} */
export const sentenceText = (entry) => sentenceOf(entry).map((p) => (typeof p === 'string' ? p : p.name)).join('');
