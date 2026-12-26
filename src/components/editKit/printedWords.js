import { itemPartAddress, partAt, partFields } from '../../domain/editKit/partFields.js';
import { hookPlace } from '../../domain/editKit/hookSlots.js';
import { churchLineShown, constraintShown } from '../../domain/display/churchLinesElsewhere.js'; import { arrivalSceneShown } from '../../domain/display/arrivalSceneShown.js'; import { crimeLineShown } from '../../domain/display/crimeKindsShown.js';
import { tensionDescriptionShown } from '../../domain/display/tensionDescriptionShown.js';
import { tieLineShown } from '../../domain/display/tieLineShown.js';
import { deriveGuardAssessment, deriveSafetyLine } from '../../domain/display/defenseDisplay.js';
import { safetyLineSaidOnce } from '../../domain/display/guardLineUnderTheLaw.js';
import { incomeDescShown } from '../../domain/display/economicsCrisisMarks.js';
import { incomeRowsToday } from '../../domain/display/incomesToday.js';
import { powerDescShownOf } from '../../domain/dossier/powerStrata.js';
import { npcOnImportsOf } from '../../domain/display/npcInteriorityRead.js';
import { collectPlotHooksShown } from '../../domain/dossier/storedHookShown.js';
import { isFixedConflictHook } from '../../domain/dossier/plotHooks.js';
import { writtenField } from '../../domain/display/writtenWords.js';
import { normalizePlotHook } from '../../lib/proseSeams.js';
import { ordinaryIncomeLineOf } from '../../generators/economy/incomeLineSiblings.js';
import { withPeopleShown } from '../../domain/people/linesThatFit.js';
import { withHistoryShown } from '../../domain/display/historyShown.js';

/**
 * editKit/printedWords.js: A PART'S FIELDS WITH THEIR WORDS AS THE SETTLEMENT'S PAGE PRINTS THEM (QUILLS 1, (c)): a name put in, a
 * figure put right, one paragraph, by the very readers the pages call. The record keeps the forged words; what the maker sees on
 * the page is what they find on the editing page, and what "Put back" gives. Loaded with the editing page alone.
 */

/** How each kind's page prints a field; a field not named here is printed as the record keeps it. @type {Readonly<Record<string, (words: string, part: any, record: any) => unknown>>} */
const SAID = Object.freeze({
  'arrival.arrivalScene': (words, _part, s) => arrivalSceneShown(words, s), 'pressure.pressureSentence': (words, _part, s) => churchLineShown(words, s),
  'tension.description': (_words, part, s) => tensionDescriptionShown(s, part),
  'tie.description': (words, _part, s) => churchLineShown(words, s),
  'tie.tension': (words, _part, s) => churchLineShown(words, s),
  'power.desc': (words, part, s) => powerDescShownOf(s, part, words),
  'recentConflict.recentConflict': (words, _part, s) => churchLineShown(words, s),
  'powerTie.narrative': (words, part, s) => churchLineShown(tieLineShown(words, part, s), s),
  'guard.guardEffectivenessDesc': (_words, _part, s) => deriveGuardAssessment(s, { audience: 'owner' }),
  'order.safetyDesc': (_words, _part, s) => safetyLineSaidOnce(deriveSafetyLine(s, { audience: 'owner' }), s, { audience: 'owner' }),
  'crimePattern.desc': (words, _part, s) => crimeLineShown(words, s),
  'person.activeConstraint': (words, part, s) => constraintShown(npcOnImportsOf(s, { ...part, activeConstraint: words }).activeConstraint || words, s),
  'income.desc': (_words, part, s) => { const rows = incomeRowsToday(s), at = itemPartAddress('income', part); return incomeDescShown(s, rows.find((row) => itemPartAddress('income', row) === at) ?? part, ordinaryIncomeLineOf, rows); },
});
const HOOKS = new Set(['plotHooks', 'hook', 'line']);

/**
 * The part's fields (partFields.js), each with the words its page prints. A quarrel's two fixed hooks print as one drawn line: the
 * second is no field here, since its page has no such line.
 * @param {any} stored the settlement's record @param {string} address @returns {ReturnType<typeof partFields>}
 */
export function printedFields(stored, address) {
  const record = withPeopleShown(withHistoryShown(stored)); // the history's lines, the people's and their ties' as every page prints them
  const found = partAt(record, address);
  const fields = partFields(record, address);
  if (!found) return fields;
  /** @type {Map<string, string>|null} */
  let hooks = null;
  return fields.flatMap((f) => {
    const key = String(f.field[0]);
    if (HOOKS.has(key)) {
      hooks ??= new Map(collectPlotHooksShown(record, { own: () => null }).flatMap((h) => {
        const place = h.at ? hookPlace(record, h.at) : null;
        return place?.part === address ? [[place.field.join('.'), h.text]] : [];
      }));
      const said = hooks.get(f.field.join('.'));
      if (!said && found.kind === 'quarrel' && isFixedConflictHook(f.words) && [...hooks.keys()].length) return [];
      return [{ ...f, words: oneParagraph(said || normalizePlotHook(f.words)) }];
    }
    const written = writtenField(found.part, f.field); // SAMPLE WORDS: as the page prints it
    if (written) return [{ ...f, words: oneParagraph(written) }];
    const said = SAID[`${found.kind}.${key}`]?.(f.words, found.part, record);
    return [{ ...f, words: oneParagraph(typeof said === 'string' && said.trim() ? said : f.words) }];
  });
}

/** @param {string} words */
const oneParagraph = (words) => words.replace(/\s*\n\s*/g, ' ').trim();
