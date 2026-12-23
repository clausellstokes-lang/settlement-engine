/**
 * domain/editKit/sentenceHomes.js: EVERY PLACE A SETTLEMENT'S RECORD KEEPS A SENTENCE IN, the forge's or the maker's, for the two hands that lay a new
 * name there (R119): a thing's (wordsFollowNames.js) and the settlement's own (townRename.js, which the first page loads: so this file is a list
 * and its walker, and no table of the editing page). A card's title, an event's `name` or a conflict's `issue`, is none: it is a name itself.
 * @enforced-by tests/domain/editKit/wordsFollowNames.test.js (every field of the table of parts stands here)
 */
import { deepClone } from '../clone.js';
import { rekeyUserEdit, rekeyUserEditOriginal, walkUserEdits } from '../userEdits.js';

/** Each place by its keys; `*` is every entry of a list or a record, and a list of sentences is named by itself. */
export const SENTENCE_HOMES = Object.freeze([
  'arrivalScene', 'settlementReason', 'pressureSentence', 'prominentRelationship.*',
  'history.historicalCharacter', 'history.founding.*', 'history.historicalEvents.*.description', 'history.historicalEvents.*.lastingEffects',
  'history.historicalEvents.*.plotHooks', 'history.eventsTimeline.*.description', 'history.currentTensions.*.description', 'history.currentTensions.*.plotHooks',
  'npcs.*.goal.short', 'npcs.*.goal.long', 'npcs.*.secret.what', 'npcs.*.secret.stakes', 'npcs.*.presentation.*', 'npcs.*.personality.*', 'npcs.*.plotHooks', 'npcs.*.activeConstraint',
  'relationships.*.description', 'relationships.*.tension', 'conflicts.*.stakes', 'conflicts.*.plotHooks', 'powerStructure.conflicts.*.stakes', 'powerStructure.conflicts.*.plotHooks',
  'powerStructure.factions.*.desc', 'powerStructure.factions.*.description', 'powerStructure.recentConflict', 'powerStructure.factionRelationships.*.narrative',
  'economicState.incomeSources.*.desc', 'economicState.safetyProfile.safetyDesc', 'economicState.safetyProfile.guardEffectivenessDesc', 'economicState.safetyProfile.economicDragDesc',
  'economicState.safetyProfile.crimeTypes.*.desc', 'economicState.safetyProfile.plotHooks', 'economicViability.summary', 'economicViability.plotHooks.*.hook', 'institutions.*.desc',
  'dmNotes.rumours.edits.*.words', 'dmNotes.rumours.edits.*.truth', 'dmNotes.rumours.added.*.words', 'dmNotes.rumours.added.*.truth',
]);

/** What an older edit keeps that is names and no sentence: the powers an institution backs, a crisis's roles, a person's own name. */
const NAMES_IN_THE_BOOK = new Set(['name', 'backs', 'castRoles', 'role']);

/** @typedef {Array<string|number>} Path */
/** Whether a sentence may change: its path, the entry of the list it stands in as it is and as it would be, and how deep that entry is. @typedef {(path: Path, item: any, changed: any, depth: number) => boolean} May */

/** One value with `say` over the sentences its keys lead to; the same value where none changed. @param {any} value @param {string[]} keys @param {(words: string, path: Path) => string} say @param {Path} path @returns {any} */
function over(value, keys, say, path) {
  if (typeof value === 'string') return keys.length ? value : say(value, path);
  if (!value || typeof value !== 'object') return value;
  if (!keys.length && !Array.isArray(value)) return value;
  const [key, ...rest] = keys;
  let out = value;
  for (const at of !keys.length || key === '*' ? (Array.isArray(value) ? value.keys() : Object.keys(value)) : [key]) {
    const next = over(value[at], rest, say, [...path, at]);
    if (next === value[at]) continue;
    if (out === value) out = Array.isArray(value) ? [...value] : { ...value };
    out[at] = next;
  }
  return out;
}
const at = (/** @type {any} */ value, /** @type {Path} */ path) => path.reduce((held, key) => (held && typeof held === 'object' ? held[key] : undefined), value);

/**
 * A record with `say` over every sentence that stands, letter for letter, as it stood in `before`: what a change has already written is left as it
 * wrote it, so no sentence is said twice. Neither record handed in is changed; the same one comes back where nothing did.
 * @template T @param {any} before @param {T} after @param {(words: string) => string} say @param {May} [may] @returns {T}
 */
export function sayInRecord(before, after, say, may = () => true) {
  /** @type {any} */
  let out = after;
  // an older settlement's edits keep a book of their own beside the words: the maker's words, and the forge's own for "Put back the original"
  const turns = (/** @type {unknown} */ words) => typeof words === 'string' && say(words) !== words;
  const anew = (/** @type {unknown} */ words) => (typeof words === 'string' ? say(words) : words);
  const older = walkUserEdits(before);
  if (older.some(({ path, record }) => !NAMES_IN_THE_BOOK.has(path) && (turns(record?.value) || turns(record?.originalValue)))) {
    out = deepClone(after);
    walkUserEdits(out).forEach(({ entity, path, record }, i) => {
      const was = older[i]?.path === path && !NAMES_IN_THE_BOOK.has(path) ? older[i].record : null;
      if (was && turns(was.value) && record?.value === was.value) rekeyUserEdit(entity, path, anew);
      if (was && turns(was.originalValue) && record?.originalValue === was.originalValue) rekeyUserEditOriginal(entity, path, anew);
    });
  }
  for (const home of SENTENCE_HOMES) {
    out = over(out, home.split('.'), (words, path) => {
      if (at(before, path) !== words) return words;
      const said = say(words);
      if (said === words) return words;
      const deep = path.findIndex((key) => typeof key === 'number') + 1;
      const item = deep ? at(out, path.slice(0, deep)) : null;
      return may(path, item, deep ? over(item, path.slice(deep).map(String), () => said, []) : null, deep) ? said : words;
    }, []);
  }
  return out;
}
