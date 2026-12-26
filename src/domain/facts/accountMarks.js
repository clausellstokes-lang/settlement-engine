/**
 * domain/facts/accountMarks.js: WHAT THE ACCOUNT OF GOODS SAYS AN INSTITUTION LACKS, as the facts read it. A settlement that keeps an
 * account stores its answer once (`economicState.supplyMarks`, supply/supplyMarks.js): the pages print it (display/supplyLack.js), and every
 * fact that asks "is it short", "is its trade at a stand" or "is this brought in" reads the same rows here. Null where nothing is stored: a
 * settlement saved before the account, or one still in the making; such a one is read by its gap rows, as it always was.
 *
 *   stopped  none is there, and the work stands still
 *   short    too little is there, and the work goes on with less
 *   bought   it comes from outside
 *
 * Pure: no draw, no clock, no write.
 * @enforced-by tests/domain/facts/oneFactForShort.test.js
 */
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { plainlyHad } from './plainlyHad.js';
import { wareNameOf } from '../display/wareNames.js';

/** @typedef {'stopped' | 'short' | 'bought'} MarkState */
/** @typedef {{ house: string, state: MarkState, nouns: string[] }} AccountMark the nouns are the printed ones ("iron", "glass sand") */

/** The rows of the institutions that stand, or null where no account is stored. @param {unknown} record @returns {AccountMark[] | null} */
export function accountMarksOf(record) {
  const marks = /** @type {{ economicState?: { supplyMarks?: unknown } | null } | null | undefined} */ (record)?.economicState?.supplyMarks;
  if (!Array.isArray(marks)) return null;
  const standing = new Set(liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (record)).map((i) => i?.name));
  const had = plainlyHad(record);
  return marks.filter((m) => m && standing.has(m.house)).flatMap(({ house, state, wares }) => {
    const all = Array.isArray(wares) ? wares : [], lacks = state === 'bought' ? all : all.filter((ware) => !had.has(ware));
    return all.length > 0 && lacks.length === 0 ? [] : [{ house, state, nouns: lacks.map(wareNameOf).filter((noun) => noun !== null) }];
  });
}

/**
 * The goods of the rows in one of these states, each once, or null where no account is stored.
 * @param {unknown} record @param {ReadonlyArray<MarkState>} states
 * @param {string} [venture] the failed venture's name: the pages tell its story, and no mark of it
 * @returns {string[] | null}
 */
export function goodsMarked(record, states, venture) {
  const marks = accountMarksOf(record);
  return marks && [...new Set(marks.filter(({ house, state }) => house !== venture && states.includes(state)).flatMap(({ nouns }) => nouns))];
}
