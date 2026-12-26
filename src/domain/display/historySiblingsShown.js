/**
 * domain/display/historySiblingsShown.js: A LINE OF THE HISTORY THAT DECLARES A CONDITION IS ASKED AGAIN AT THE PRINT (round 2 of 2026-12-25,
 * docs/chair/2026-12-25/round-2/again-place.md class 2, the chair's word). The forge settles each such line on the finished record once
 * (`data/historyData.js :: HISTORY_DESC_SIBLINGS`); a later change moves the condition (the size, a guild, an occupation) and left the line
 * as it was. Here a line that the record of today refuses takes the member of its set that it bears, with the words the birth put into it. A
 * twin stays: a place that grows gains no guild and no archive in its past. Where no member is borne, or one wants a word the stored line does not hold, the line stands. The event, its year and its name stay.
 *
 * Pure: no randomness, no clock, no write. Nothing stored moves.
 *
 * @enforced-by tests/domain/display/historySiblingsShown.test.js
 */
import { HISTORY_DESC_SIBLINGS } from '../../data/historyData.js';
import { lineText, resolveDeclared } from '../facts/drawDeclared.js';
import { factsOf } from '../facts/factsOf.js';

/** @typedef {{ re: RegExp, slots: string[], text: string, set: ReadonlyArray<unknown> }} Member */
const SLOT = /(\{\w+\})/;

/** @type {Member[] | null} */
let members = null;
/** Every line of every set, with a pattern that finds it filled. @returns {Member[]} */
function membersOf() {
  members ??= Object.values(HISTORY_DESC_SIBLINGS).flatMap((set) => set.filter((row) => !(row && typeof row === 'object' && 'twinOf' in row)).map((row) => {
    const text = String(lineText(row));
    /** @type {string[]} */
    const slots = [];
    const source = text.split(SLOT).map((part) => {
      if (SLOT.test(part)) { slots.push(part); return '(.+?)'; }
      return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }).join('');
    return { re: new RegExp(`^${source}$`), slots, text, set };
  }));
  return members;
}

/** @param {string} line a stored sentence or lasting effect @param {unknown} settlement @returns {string} */
export function historyLineToday(line, settlement) {
  for (const { re, slots, text, set } of membersOf()) {
    const found = re.exec(line);
    if (!found) continue;
    const { line: row } = resolveDeclared(/** @type {any} */ (set), { facts: factsOf(/** @type {Parameters<typeof factsOf>[0]} */ (settlement)), poolId: 'historyData:HISTORY_DESC_SIBLINGS', surface: 'history', drawKind: 'T' });
    const today = row == null ? text : String(lineText(row));
    if (today === text) return line;
    const said = slots.reduce((out, slot, i) => out.replaceAll(slot, () => found[i + 1]), today);
    return SLOT.test(said) ? line : said;
  }
  return line;
}
