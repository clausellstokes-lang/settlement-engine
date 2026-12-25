/**
 * domain/display/crisisLinePrinted.js: A CRISIS'S OWN SENTENCE AS A PAGE PRINTS IT (second pass, rows 1277, 1281 and 1282). A saved
 * settlement holds the sentence the forge wrote and it is matched by its words, so the stored one stays and the page prints it here,
 * whether a person's name has filled its slot or not. A sentence that holds none of these words is printed letter for letter.
 */

/** @type {ReadonlyArray<readonly [string, string]>} */
const PRINTED = Object.freeze([
  ['has not admitted this publicly, and one of them is attempting to open a back channel.', 'has not admitted this publicly, and one of its people is attempting to open a back channel.'],
  ['healer who identified the outbreak first', 'healer who first named the outbreak'],
  ['Accessing them means navigating a quarantine', 'Reaching them means crossing a quarantine'],
  ['without legitimising the insurgency', 'without legitimizing the insurgency'],
]);

/** @param {string} line the sentence as the record or the catalogue holds it @returns {string} */
export function crisisLinePrinted(line) {
  return PRINTED.reduce((text, [stored, printed]) => text.split(stored).join(printed), line);
}
