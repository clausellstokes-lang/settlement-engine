/**
 * domain/townEdit/rulersPushedOut.js: AN OCCUPATION THAT A MAKER LAYS ON SPEAKS OF WHO RULED UNTIL TODAY (ROUND 3, COPIES). The Occupiers take the seat,
 * so the working of the change is the one that asks anew who ruled before them, and it answers with the government of the birth. The seat's own record is
 * put right (`seat/changeOfRuler.js`), and two lines the working wrote were not: the line of the crisis on the first page, and the recent conflict.
 * Both are told again of the government the seat's record holds. Only a line the working itself has just written is told so; every other line stays.
 *
 * Pure of any store, browser, network and clock: the row that was drawn is found again, not drawn.
 * @enforced-by tests/domain/coherence/round3CopiesChanges.test.js
 */
import { generatePressureSentence } from '../../generators/narrativeGenerator.js';
import { powerNameWithArticle } from '../display/powerSentenceName.js';
import { textOf } from '../facts/textOf.js';
import { seatOfRecord } from '../seat/seatRead.js';
import { wholeNameTest } from './wholeName.js';

/** @typedef {Record<string, any>} Rec */
/** The government that ruled before the Occupiers, by the seat's record. @param {Rec} s @returns {string} */
const pushedOut = (s) => String(seatOfRecord(s)?.standing?.government?.name ?? '');
/** A line without the government's name and without the number of its words, to know a row by. @param {unknown} line @param {string} name */
const rowOf = (line, name) => String(textOf(line) ?? '').toLowerCase().split(powerNameWithArticle(name).toLowerCase()).join('').replace(/(?:es|s)\b/g, '');

/**
 * @param {Rec} settlement the record the change is laid on, written in place @param {Rec} worked the working its new lines came from
 */
export function tellWhoWasPushedOut(settlement, worked) {
  const [was, is] = [pushedOut(worked), pushedOut(settlement)];
  if (!was || !is || was === is) return;
  const [old, now] = [powerNameWithArticle(was), powerNameWithArticle(is)];
  /** @param {string} line */
  const renamed = (line) => line.split(old).join(now).split(powerNameWithArticle(was, true)).join(powerNameWithArticle(is, true));
  const line = settlement.pressureSentence;
  if (typeof line === 'string' && line === worked.pressureSentence && wholeNameTest(was)?.test(line)) {
    let found = false;
    const told = generatePressureSentence(settlement, (/** @type {any[]} */ pool) => { const row = pool.find((t) => rowOf(t, is) === rowOf(line, was)); found = !!row; return row ?? pool[0]; });
    settlement.pressureSentence = found && told ? told : renamed(line);
  }
  const conflict = settlement.powerStructure?.recentConflict;
  if (typeof conflict === 'string' && conflict === worked.powerStructure?.recentConflict && wholeNameTest(was)?.test(conflict)) settlement.powerStructure = { ...settlement.powerStructure, recentConflict: renamed(conflict) };
}
