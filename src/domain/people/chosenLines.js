/**
 * domain/people/chosenLines.js: A LINE OF A PERSON'S CARD THAT ITS MAKER CHOSE OR TYPED STANDS AS IT IS. The page of one person writes the line on the
 * card and the choice in the card's own ledger of edits (`userEdits.js`), at the line's own path; every pass that says a stored line anew
 * asks here first and leaves such a line alone.
 *
 *   markChosen(card, paths, before, how)   the lines at these paths are the maker's now, one they left empty by hand among them
 *   markAgain(card, path, mark)       a mark that went with its line, back with it
 *   unmark(card, path)                the line is the engine's again: it was dealt anew below another choice
 *   isChosen(card, path)              whether the line at the path, or a whole it is part of, is the maker's
 *   isPicked(card, path)              whether it is one the maker took from the list, and not their own words
 *   withChosenKept(card, said)        a card said anew, with those lines put back
 *   writeWant(card, part, words)      a want in the maker's own words, with none of the forge's left beside it; no words, no want
 *
 * PICKED OR TYPED. Both stand, whatever the settlement comes to give. A typed line is nobody's but the maker's and is never dealt again; where it names
 * what is gone, the maker is told. A picked one is a line of a list, so one that names a person, a house or a power that is gone is dealt again, and
 * its mark goes with its words. The page of one person says which it was (`picked`); a line of the card's own editor is typed. AND A LINE LEFT EMPTY BY
 * HAND is typed too: nothing is dealt into its place (`townEdit/linesToday.js`, `mayDealAgain`). Not a hook: the next one of the list stands there then.
 *
 * THE PATHS are the card's own: `secret.what`, `secret.stakes`, `goal.short`, `goal.long`, `presentation.impression`, `presentation.disposition`,
 * `presentation.behaviour`, `plotHooks.0`, `activeConstraint`. Writes in place on a card the caller owns; no clock, no randomness.
 * @enforced-by tests/domain/coherence/round1VoicesChosen.test.js
 */
import { forgetUserEdit, getAtPath, getEditedPaths, getEditRecord, isEdited, markUserEdit } from '../userEdits.js';

/** @typedef {Record<string, unknown>} Card */
/** A change is made at no hour the record holds (the door has no clock). */
const NO_TIME = '1970-01-01T00:00:00.000Z';

/** @param {Card} card @param {string} path @returns {boolean} */
export function isChosen(card, path) {
  const keys = path.split('.');
  return keys.some((_, i) => isEdited(card, keys.slice(0, i + 1).join('.')));
}

/** @param {Card} card @param {string} path @returns {boolean} */
export const isPicked = (card, path) => getEditRecord(card, path)?.picked === true;

/** @param {Card} card @param {string} path */
export const unmark = (card, path) => forgetUserEdit(card, path);

/** @param {Card} card written already @param {readonly string[]} paths @param {Card} before the card as it stood, whose line a revert brings back
 * @param {{ picked?: boolean }} [how] picked from the list the page offers; else typed */
export function markChosen(card, paths, before, how = {}) {
  const said = (/** @type {string} */ path) => { const now = getAtPath(card, path); return typeof now === 'string' && !!now; };
  const emptied = !how.picked && !paths.some(said); // the whole line, and not a half that the maker's words go without
  for (const path of paths) {
    const words = said(path);
    if (words || (emptied && !/\.\d+$/.test(path))) markUserEdit(card, path, getAtPath(before, path), NO_TIME, words && how.picked === true); else forgetUserEdit(card, path);
  }
}

/** The mark there was, on the line that stands at the path now. @param {Card} card written in place @param {string} path @param {ReturnType<typeof getEditRecord>} mark */
export const markAgain = (card, path, mark) => { if (mark) markUserEdit(card, path, mark.originalValue, mark.editedAt ?? NO_TIME, mark.picked === true); };

/** @param {Card} card @param {'short' | 'long'} part @param {string} words */
export function writeWant(card, part, words) {
  const was = { goal: card.goal };
  const { [part]: _said, intent, ...goal } = /** @type {Card} */ (card.goal ?? {});
  const { [part]: _dealt, ...others } = /** @type {Card} */ (intent ?? {});
  card.goal = { ...goal, ...(words ? { [part]: words } : {}), ...(Object.keys(others).length ? { intent: others } : {}) };
  markChosen(card, [`goal.${part}`], was);
}

/**
 * A card said anew, with every line its maker chose put back as it stood. @template {Card} C @param {C} card as it stood @param {C} said @returns {C}
 */
export function withChosenKept(card, said) {
  if (card === said) return said;
  /** @type {Card} */ let out = said;
  for (const path of getEditedPaths(card)) {
    const [key, end] = path.split('.');
    if (end === undefined || getAtPath(out, path) === getAtPath(card, path)) continue;
    out = { ...out, [key]: Array.isArray(out[key]) ? out[key].map((/** @type {unknown} */ x, /** @type {number} */ i) => (String(i) === end ? getAtPath(card, path) : x)) : { .../** @type {Card} */ (out[key]), [end]: getAtPath(card, path) } };
  }
  return /** @type {C} */ (out);
}
