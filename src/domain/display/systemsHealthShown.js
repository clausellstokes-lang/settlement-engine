/**
 * systemsHealthShown.js: the block "Systems health" in words, one reading for the settlement's
 * page and the print (row 1489). The rows and their names are the page's; the words are the
 * bands' own.
 */
import { magicRowsGated, deriveMagicRelianceView } from './dossierViewModel.js';
import { defenceAsManned } from '../facts/worksManned.js'; // ROUND 2 (6): the defence as the people there are could man it
import { scoreBand } from './defenseScoreBands.js';
import { statusCase } from './labelCase.js';
import { foodWordShown } from './foodWordShown.js';
import { foodWordPrinted, scoreWordPrinted } from './townText.js';
import { printedGroupingOf } from '../../data/categoryVocabulary.js';
import { scoresAsShown } from '../facts/beastsReadiness.js';

/**
 * The scored rows, keyed by the `defenseProfile.scores` field each one bands. A list, so the
 * magic gate (`magicRowsGated`) reads every row; the magic row's key names magic. The last row
 * is the world's magic as the engine scores it, another fact than the arcane support of the
 * Defence chapter.
 * @type {ReadonlyArray<{ key: string, label: string }>}
 */
export const SYSTEMS_HEALTH_ROWS = Object.freeze([
  { key: 'monster', label: 'Monster defence' },
  { key: 'economic', label: 'Economic resilience' },
  { key: 'magical', label: 'Magical capability' },
]);

/** A score's band word, cased as a status is. @param {unknown} score */
export function scoreWordOf(score) {
  return scoreWordPrinted(scoreBand(Math.min(100, Math.max(0, Number(score) || 0))));
}

/**
 * The block's rows as a printed copy lists them, each a name and a word; a row with no word is
 * left out. Prosperity and Safety stand at the chapter's head already.
 * @param {any} r the settlement @returns {Array<{ label: string, word: string }>}
 */
export function systemsHealthWords(r) {
  const dp = defenceAsManned(r) || {};
  const scores = scoresAsShown(r, dp.scores) || {};
  const viable = r?.economicViability?.viable;
  const food = r?.economicState?.foodSecurity ? foodWordShown(r) : null;
  const rows = [
    { label: 'Outlook', word: viable === true ? 'Viable' : viable === false ? 'Not Viable' : null },
    { label: printedGroupingOf('Defense'), word: dp.readiness?.label },
    ...magicRowsGated(r, [{ key: 'magicReliance' }]).map(() => ({ label: 'Reliance on magic', word: deriveMagicRelianceView(r).word })),
    ...magicRowsGated(r, SYSTEMS_HEALTH_ROWS)
      .filter(({ key }) => dp.scores?.[key] != null)
      .map(({ label, key }) => ({ label, word: scoreWordOf(scores[key]) })),
    { label: 'Food security', word: food ? foodWordPrinted(food.label) : undefined },
  ];
  return rows.filter((row) => row.word).map((row) => ({ label: String(row.label), word: String(statusCase(row.word)) }));
}
