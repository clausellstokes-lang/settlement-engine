/**
 * domain/display/tieLineShown.js: THE LINE UNDER A TIE BETWEEN TWO POWERS, AS IT IS PRINTED (row 1079 of sheet 10, approved by
 * the owner's word of 2026-12-22). The Merchants' line was written with the pronoun of one ("The Merchants ... pay for a hearing
 * in the hall when it wants something"); its verb says how many they are, so the slip is mended where the line is printed and
 * nothing stored moves. A power that "pays" keeps "it wants". Pure.
 * @enforced-by tests/domain/display/stabilityWords.test.js
 */

const PAY_FOR_A_HEARING = /\bpay for a hearing in the hall when it wants something\b/g;

/** @template T @param {T} line @returns {T | string} */
export function tieLineShown(line) {
  return typeof line === 'string' ? line.replace(PAY_FOR_A_HEARING, 'pay for a hearing in the hall when they want something') : line;
}
