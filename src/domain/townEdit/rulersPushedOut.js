/**
 * domain/townEdit/rulersPushedOut.js: AN OCCUPATION THAT A MAKER LAYS ON SPEAKS OF WHO RULED UNTIL TODAY (ROUND 3, COPIES). The Occupiers take the seat,
 * so the working of the change is the one that asks anew who ruled before them, and it answers with the government of the birth. The seat's own record is
 * put right (`seat/changeOfRuler.js`), and two lines the working wrote were not: the line of the crisis on the first page, and the recent conflict.
 * Both name the government the seat's record holds. Only a line the working itself has just written is told so; every other line stays.
 *
 * Pure: no draw, no clock.
 * @enforced-by tests/domain/coherence/round3CopiesChanges.test.js
 */
import { powerNameWithArticle } from '../display/powerSentenceName.js';
import { seatOfRecord } from '../seat/seatRead.js';

/** @typedef {Record<string, any>} Rec */
/** The government that ruled before the Occupiers, by the seat's record. @param {Rec} s @returns {string} */
const pushedOut = (s) => String(seatOfRecord(s)?.standing?.government?.name ?? '');

/**
 * @param {Rec} settlement the record the change is laid on, written in place @param {Rec} worked the working its new lines came from
 */
export function tellWhoWasPushedOut(settlement, worked) {
  const [was, is] = [pushedOut(worked), pushedOut(settlement)];
  if (!was || !is || was === is) return;
  /** The line under the other name, within a sentence and at its head. @param {string} line */
  const told = (line) => [false, true].reduce((said, head) => said.split(powerNameWithArticle(was, head)).join(powerNameWithArticle(is, head)), line);
  if (typeof settlement.pressureSentence === 'string' && settlement.pressureSentence === worked.pressureSentence) settlement.pressureSentence = told(settlement.pressureSentence);
  const conflict = settlement.powerStructure?.recentConflict;
  if (typeof conflict === 'string' && conflict === worked.powerStructure?.recentConflict) settlement.powerStructure = { ...settlement.powerStructure, recentConflict: told(conflict) };
}
