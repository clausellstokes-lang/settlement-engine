import { PLACE_PARTS } from '../../domain/changeLog/changeLog.js';

/**
 * changeLog/changeLogWords.js: THE SENTENCES OF THE CHRONICLE (CHRONICLE 1 and 2; the twenty-sixth chair's words, letter for letter). An entry holds
 * facts (domain/changeLog/changeLog.js); its one sentence is made here, when it is read, so that a word can be cured later. A sentence is a run of
 * pieces: plain words, and names, each name with what the dossier's links know it by. Pure.
 *
 * NO LIST OF LABELS IN A SENTENCE: what of a thing was changed stands on the lines beneath it.
 *
 * @typedef {import('../../domain/changeLog/changeLog.js').Head} Head
 * @typedef {import('../../domain/changeLog/changeLog.js').Act} Act
 * @typedef {string | { name: string, id?: string }} Piece
 */

/** The page's own words. */
export const CHRONICLE_WORDS = Object.freeze({
  lead: `Every change to this settlement, newest first. ${OFF_THE_RECORD}.`,
  from: 'From', to: 'to',
  none: 'No changes here.',
  before: 'Changes made before the Chronicle existed are not listed.',
  created: 'Created the settlement.',
  older: 'Show older changes',
  failed: 'The Chronicle did not load.', again: 'Try again',
  show: 'Show', hide: 'Hide',
  was: 'Before', now: 'Now', added: 'Added', removed: 'Removed',
  alsoAdded: 'Also added', alsoRemoved: 'Also removed', alsoChanged: 'Also changed',
  // the pages are read after the change, and by the browser it was made in: until then the entry holds its own lines alone
  notYet: 'The full details have not been added yet.',
  all: 'All',
});
/** The choice's words for each kind. */
export const KIND_WORDS = Object.freeze({ settlement: 'Settlement', institutions: 'Institutions', goods: 'Trade goods', crises: 'Crises', powers: 'Powers', people: 'NPCs', history: 'History',
  texts: 'Texts', sharing: 'Sharing', versions: 'Versions' });
/** The other pages that print the same. @param {ReadonlyArray<string>} pages */
export const alsoOn = (pages) => `also on ${pages.length > 1 ? `${pages.slice(0, -1).join(', ')} and ${pages[pages.length - 1]}` : pages[0]}`;
/** A page that could not be read. @param {string} page */
export const missedLine = (page) => `${page} could not be read.`;

const NOTES = Object.freeze({ dmNotes: 'the GM notes', aiGuidance: 'the enhancement instructions' });
/** The parts of a changed place, and the states of a resource, as a sentence says them. */
const PLACE_WORDS = Object.freeze({ size: 'the size', population: 'the population', terrain: 'the terrain', route: 'the trade route', threat: 'the regional threat' });
const RESOURCE_WORDS = Object.freeze({ there: 'available', depleted: 'depleted', abundant: 'abundant' });
const NUMBERS = Object.freeze(['', 'a', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']);
const FIELDS = Object.freeze({ title: 'the title', summary: 'the summary', description: 'the description' });
/** The switches of the sharing page that have a sentence of their own, on and off. @type {Readonly<Record<string, readonly [string, string]>>} */
const SWITCHES = Object.freeze({
  import: ['turned on \u201cLet others import a copy\u201d', 'turned off \u201cLet others import a copy\u201d'],
  narration: ['shared the enhancement with readers', 'stopped sharing the enhancement with readers'],
  secrets: ['turned on \u201cHide all secrets\u201d', 'turned off \u201cHide all secrets\u201d'],
});
const MONTHS = Object.freeze(['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']);
const two = (/** @type {number} */ n) => String(n).padStart(2, '0');
/** A moment in full, as a sentence says it: "24 December 2026, 14:20". @param {string | undefined} at */
export function momentWords(at) {
  const d = new Date(String(at || ''));
  return Number.isNaN(d.getTime()) ? '' : `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${two(d.getHours())}:${two(d.getMinutes())}`;
}

/** "A, B and C", the pieces between. @param {Piece[]} names @returns {Piece[]} */
const run = (names) => names.flatMap((n, i) => (i === 0 ? [n] : i === names.length - 1 ? [' and ', n] : [', ', n]));
/** The same of clauses. @param {Piece[][]} clauses @returns {Piece[]} */
const runOf = (clauses) => clauses.flatMap((c, i) => (i === 0 ? c : i === clauses.length - 1 ? [' and ', ...c] : [', ', ...c]));
/** @param {Act} act @returns {Piece} */
const nameOf = (act) => ({ name: String(act.name), ...(act.id ? { id: act.id } : {}) });
/** @param {Act} act @returns {Piece[]} */
const both = (act) => [nameOf(act), ' and ', { name: String(act.other), ...(act.otherId ? { id: act.otherId } : {}) }];
/** @param {Act} act a version of the settlement, by its name, else by its time @returns {string} */
const versionWords = (act) => (act.name ? `\u201c${act.name}\u201d` : momentWords(act.taken));

/** Where words stand. @param {Act} act @returns {Piece[]} */
function placeWords(act) {
  switch (act.on) {
    case 'card': return ['on ', nameOf(act)];
    case 'tie': return ['on the tie between ', ...both(act)];
    case 'conflict': return ['on the conflict between ', ...both(act)];
    default: return [`in ${act.name}`];
  }
}
/** What an eye was closed or opened on. @param {Act} act @returns {Piece[]} */
function eyeWords(act) {
  if (act.on === 'tie' || act.on === 'conflict') return [`the ${act.on} between `, ...both(act)];
  if (act.how === 'secret') return [nameOf(act), '\u2019s secret'];
  if (act.how === 'rumour') return [(act.n || 1) > 1 ? `${NUMBERS[act.n || 1] || act.n} rumours` : 'a rumour'];
  return [nameOf(act)];
}

/** One clause for the acts of one sort, its first word small. @param {Act[]} acts @returns {Piece[]} */
function clause(acts) {
  const [act] = acts;
  const verb = act.act === 'add' ? 'added' : 'removed';
  const names = acts.map((a) => nameOf(a));
  if (act.act === 'rename' && act.of !== 'town' && act.of !== 'campaign' && act.of !== 'snapshot') return [`renamed ${act.was} to `, nameOf(act)];
  switch (act.of) {
    case 'settlement': return [act.act === 'add' ? 'created the settlement' : 'changed the settlement'];
    case 'institution': return [`${verb} `, ...run(names)];
    case 'person': return act.act === 'change' ? ['changed ', ...run(names)] : [`${verb} `, ...run(names)];
    case 'backs': return act.act === 'restore' ? ['put back what ', ...run(names), ` backed at first`] : ['changed what ', ...run(names), acts.length > 1 ? ' back' : ' backs'];
    case 'export': case 'import': return [`${verb} `, ...run(names), ` ${act.act === 'add' ? 'to' : 'from'} the ${act.of}s`];
    case 'crisis': return [`${verb} the ${acts.length > 1 ? 'crises' : 'crisis'} `, ...run(names)];
    case 'event': case 'tension': return [`${verb} the ${act.of}${acts.length > 1 ? 's' : ''} `, ...run(names)];
    case 'size': case 'population': case 'terrain': case 'route': case 'threat':
      return ['changed ', ...run(PLACE_PARTS.flatMap((part) => acts.filter((a) => a.of === part)).map((a) => `${PLACE_WORDS[/** @type {keyof typeof PLACE_WORDS} */ (a.of)]} from ${a.was} to ${a.name}`))];
    case 'resource': {
      const state = (/** @type {string | undefined} */ s) => RESOURCE_WORDS[/** @type {keyof typeof RESOURCE_WORDS} */ (s)] || RESOURCE_WORDS.there;
      return act.act === 'change' ? ['changed ', ...run(names), ` from ${state(act.was)} to ${state(act.other)}`] : [`${verb} `, ...run(names), ` ${act.act === 'add' ? 'to' : 'from'} the resources${act.act === 'add' && act.other ? ` as ${state(act.other)}` : ''}`];
    }
    case 'ruler': return act.was ? [`changed who rules from ${act.was} to `, nameOf(act)] : ['chose ', nameOf(act), ' to rule'];
    case 'government': return act.was ? [`changed the government from ${act.was} to `, nameOf(act)] : ['chose ', nameOf(act), ' as the government'];
    case 'town': return [`renamed the settlement from ${act.was} to ${act.name}`];
    case 'tie': case 'conflict': return [`${act.act === 'change' ? 'changed' : verb} the ${act.of} between `, ...both(act)];
    case 'words': return [act.act === 'restore' ? 'restored the original words ' : act.act === 'remove' ? 'deleted the words ' : 'changed the words ', ...placeWords(act)];
    case 'notes': return ['changed ', ...run(['dmNotes', 'aiGuidance'].filter((k) => act.fields?.includes(k)).map((k) => NOTES[/** @type {keyof typeof NOTES} */ (k)]))];
    case 'rumour': {
      const n = act.n || 1;
      return [`${act.act === 'change' ? 'changed' : verb} ${NUMBERS[n] || n} ${n > 1 ? 'rumours' : 'rumour'}`];
    }
    case 'eye': return [act.act === 'hide' ? 'hid ' : 'showed ', ...runOf(acts.map(eyeWords)), act.act === 'hide' ? ' from readers' : ' to readers'];
    case 'share':
      if (act.act === 'remove') return ['stopped sharing the settlement'];
      if (act.act === 'change') return ['updated the shared page'];
      if (act.act === 'again') return ['made a new link'];
      return [act.how === 'public' ? 'shared the settlement in the Gallery' : 'shared the settlement by private link'];
    case 'way': return [`changed who can see it from ${act.was} to ${act.name}`];
    case 'switch': return [SWITCHES[String(act.how)]?.[act.act === 'on' ? 0 : 1] || 'changed the shared page'];
    case 'field': return ['changed ', ...run(acts.map((a) => FIELDS[/** @type {keyof typeof FIELDS} */ (a.how)] || 'the words')), ' on the shared page'];
    case 'cover': return [act.act === 'add' ? 'added a cover image' : act.act === 'change' ? 'replaced the cover image' : 'removed the cover image'];
    case 'campaign':
      if (act.act === 'rename') return [`the campaign ${act.was} is now called ${act.name}`];
      if (act.act === 'change') return [`moved from the campaign ${act.was} to ${act.name}`];
      return [act.act === 'add' ? `added to the campaign ${act.name}` : `removed from the campaign ${act.name}${act.how === 'deleted' ? ', which was deleted' : ''}`];
    case 'link': return acts.length > 1 ? ['removed the neighbour links to ', ...run(acts.map((a) => String(a.name))), ', which were deleted'] : [`removed the neighbour link to ${act.name}, which was deleted`];
    case 'reactivated': return ['reactivated the settlement'];
    case 'destroyed': return ['destroyed the settlement'];
    case 'narration': return [act.act === 'remove' ? 'removed the enhancement' : act.act === 'again' ? 'enhanced the settlement again' : 'enhanced the settlement'];
    case 'snapshot':
      if (act.act === 'rename') return [act.name ? `named the snapshot of ${momentWords(act.taken)} \u201c${act.name}\u201d` : `took the name off the snapshot of ${momentWords(act.taken)}`];
      return [act.name ? `took the snapshot \u201c${act.name}\u201d` : 'took a snapshot'];
    default: return act.how === 'before' || act.how === 'enhanced' ? [`restored the version of ${momentWords(act.taken)}, ${act.how === 'before' ? 'before enhancing' : 'enhanced'}`] : [`restored the ${act.name ? 'snapshot' : 'version of'} ${versionWords(act)}`];
  }
}

/** The things told together in one clause: of one kind, come or gone. */
const TOGETHER = Object.freeze(['institution', 'person', 'backs', 'export', 'import', 'crisis', 'event', 'tension', 'resource', 'eye', 'field', 'link', ...PLACE_PARTS]);
/** Where acts of one sort stand together: the parts of a changed place in one clause, and the resources that went one way. @param {Act} act */
const sortOf = (act) => (PLACE_PARTS.some((part) => part === act.of) ? 'place' : `${act.act}:${act.of}${act.of === 'resource' ? `:${act.was || ''}:${act.other || ''}` : ''}`);

/** An entry's one sentence. @param {Pick<Head, 'acts' | 'by'>} entry @returns {Piece[]} */
export function sentenceOf(entry) {
  /** @type {Map<string, Act[]>} */
  const sorts = new Map();
  entry.acts.forEach((act, i) => {
    const key = !TOGETHER.includes(act.of) || act.act === 'rename' ? `${i}` : sortOf(act);
    sorts.set(key, [...(sorts.get(key) || []), act]);
  });
  const pieces = (sorts.size ? [...sorts.values()].map(clause) : [['changed the settlement']]).flatMap((c, i) => (i ? [', ', ...c] : c));
  const [first, ...rest] = pieces;
  const opening = entry.by ? [`${entry.by === 'undo' ? 'Undone' : 'Redone'}: `, first] : [typeof first === 'string' ? first.charAt(0).toUpperCase() + first.slice(1) : first];
  const more = entry.acts.some((a) => a.of === 'share' && a.act === 'again') ? ['. The old one no longer works'] : [];
  // two strings side by side are one piece
  return [...opening, ...rest, ...more, '.'].reduce((/** @type {Piece[]} */ out, piece) => {
    const last = out[out.length - 1];
    if (typeof piece === 'string' && typeof last === 'string') return [...out.slice(0, -1), last + piece];
    return [...out, piece];
  }, []);
}
/** The same as plain words. @param {Pick<Head, 'acts' | 'by'>} entry @returns {string} */
export const sentenceText = (entry) => sentenceOf(entry).map((p) => (typeof p === 'string' ? p : p.name)).join('');
import { OFF_THE_RECORD } from '../../copy/offTheRecord.js'; // at the end of the file, so no cited line moves
