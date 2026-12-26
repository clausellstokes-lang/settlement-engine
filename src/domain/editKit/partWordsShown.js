/**
 * domain/editKit/partWordsShown.js: A FIELD'S WORDS AS THE PAGE PRINTS THEM (NEW WORDS 16, sheet 10 row 1210).
 *
 * The page mends a few stored words as it prints them (a current tension's description; a tie's two lines and the arrival
 * scene in a town of the five cultures; the stop at the end of a past event and of a hook; the house's spelling and its curly marks),
 * and the editing page must open with those same words, so that a maker who changes one word and saves does not put the unmended
 * ones on the page. Print-time only, as the tabs' own mends are: no record moves.
 */
import { churchLineShown } from '../display/churchLinesElsewhere.js'; import { arrivalSceneShown } from '../display/arrivalSceneShown.js';
import { tensionDescriptionShown } from '../display/tensionDescriptionShown.js';
import { townPrinted } from '../display/townPrinted.js';
import { withStop } from '../display/townText.js';
import { partAt } from './partFields.js';
import { writtenField } from '../display/writtenWords.js';

/**
 * @param {any} record the saved record @param {string} address the part's address
 * @param {Array<string|number>} field the keys from the part to the words @param {string} words the stored words
 * @returns {string}
 */
export function partWordsShown(record, address, field, words) {
  return townPrinted(mended(record, address, field, words));
}

/** @type {typeof partWordsShown} */
function mended(record, address, field, words) {
  const found = partAt(record, address);
  if (!found) return words;
  const written = writtenField(found.part, field);
  if (written) return written; // SAMPLE WORDS: the text that stands on the page is the one the maker finds here
  const [key] = field;
  if (key === 'plotHooks' || (found.kind === 'event' && key === 'description')) return withStop(words);
  if (found.kind === 'tension' && key === 'description') return String(tensionDescriptionShown(record, found.part));
  if (found.kind === 'arrival' && key === 'arrivalScene') return arrivalSceneShown(words, record);
  if (found.kind === 'tie') return churchLineShown(words, record);
  return words;
}
