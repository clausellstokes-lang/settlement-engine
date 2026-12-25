/**
 * people/yearsForOffice.js: THE YEARS BEHIND THE FAMILY TIES. No page, print or line says how old a person is. The rough age on a
 * card (`physical.age`) stays inside and only keeps a family straight: a parent is older than their child. An office people
 * come to late in life never falls to somebody in their twenties, so an elder is not the child of a younger neighbour.
 */
import { cultureTrueFaceOfRole, cultureTrueFaceOfTitle } from '../../data/holderTitleForms.js';

/** @type {ReadonlyArray<Readonly<{ held: RegExp, tooYoung: RegExp, years: string }>>} the offices, by the words of a card's role or title */
const LATE_OFFICES = Object.freeze([
  Object.freeze({ held: /\b(?:elder|eldest|headman|headwoman)\b/i, tooYoung: /twenties|thirties|forties/, years: 'fifties' }),
  Object.freeze({ held: /\b(?:bishop|abbot|abbess|prior|prioress|high priest|high priestess|dean|judge|magistrate|archmage|guildmaster|guild master)\b/i, tooYoung: /twenties/, years: 'forties' }),
]);

/**
 * Lifts the inner age of a card that holds such an office. Draw-free, idempotent; writes a new `physical`.
 * @param {Record<string, any>} card
 */
export function yearsForOffice(card) {
  const age = card?.physical?.age;
  if (typeof age !== 'string') return;
  const office = LATE_OFFICES.find((row) => row.held.test(`${cultureTrueFaceOfRole(card) || ''} | ${cultureTrueFaceOfTitle(card) || ''}`)); // through the door: a dean is a dean where the culture says "the senior priest"
  if (office && office.tooYoung.test(age)) card.physical = { ...card.physical, age: age.replace(office.tooYoung, office.years) };
}
