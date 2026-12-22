/**
 * data/seatTitles.js: THE TITLE A PLACE GIVES THE ONE IN ITS SEAT, by its government and its people (the owner's word of 2026-12-22:
 * "the titles (culturally dependent) should reflect the government type"). Asked once, at a birth or at a maker's choice, and stored on
 * the seat; a place saved before keeps the title it has.
 *
 * THE ORDER: the people's word for the box (`cultureSeatTitles.js`, 'mages.crown'), the people's general word for the way ('*.crown'),
 * the culture's two in the same order, the culture's word of the older table
 * (`cultureOfficeTitles.js`) for the family that is true of the box, the grid's own. So the answer is never blank, and never another
 * culture's word.
 *   A CROWN'S WORD STANDS UNDER A CROWN ALONE: the older table's `sovereign` row is asked for no other way. A city's and a metropolis's
 *   crown read the city's word, since no box of the grid makes an emperor.
 *   ORGANIZED CRIME reads the folk's words, as its boxes bear the folk's names: its title tells no reader whose seat it is.
 *   AN OCCUPIER'S OFFICER comes from elsewhere, so no word but one written for the occupiers is theirs.
 * Pure: no roll, no clock.
 * @enforced-by tests/data/seatTitles.test.js
 */
import { CULTURE_SEAT_TITLES } from './cultureSeatTitles.js';
import { CULTURE_OFFICE_TITLES } from './cultureOfficeTitles.js';
import { verdictsOfBox } from './governmentGrid.js';

/** @typedef {import('./governmentGrid.js').GovernmentBox} GovernmentBox */
/** @typedef {import('./cultureSeatTitles.js').SeatCell} SeatCell */

/** The way that says the family by itself; an office's and a council's is its box's own. @type {Readonly<Record<string, string>>} */
const FAMILY_OF_WAY = Object.freeze({ crown: 'sovereign', steward: 'appointed', assembly: 'assembly' });

/** @template T @param {Readonly<Record<string, T>> | null | undefined} table @param {string | null | undefined} key @returns {T | null} */
const own = (table, key) => (table && typeof key === 'string' && Object.hasOwn(table, key) ? table[key] : null);

/** @param {SeatCell | null} cell @param {string | null} sex @returns {string | null} */
const formOf = (cell, sex) => (cell && typeof cell === 'object' ? (sex === 'female' ? cell.female : cell.male) : /** @type {string | null} */ (cell));

/**
 * @param {Readonly<GovernmentBox>} box
 * @param {{ tier: string, culture?: string | null, people?: string | null, sex?: string | null }} at  `sex`: the ruler's; the older form where none is told
 * @returns {string}
 */
export function seatTitleOf(box, { tier, culture = null, people = null, sex = null }) {
  const sent = box.power === 'occupiers';
  const keys = [`${box.power === 'crime' ? 'folk' : box.power}.${box.way}`, ...(sent ? [] : [`*.${box.way}`])];
  for (const who of [people, culture]) for (const key of keys) {
    const word = formOf(own(own(own(CULTURE_SEAT_TITLES, who), key), box.band), sex);
    if (word) return word;
  }
  const family = own(FAMILY_OF_WAY, box.way) ?? verdictsOfBox(box).form.family;
  const size = box.way === 'crown' && tier === 'metropolis' ? 'city' : tier;
  const word = sent ? null : formOf(own(own(own(CULTURE_OFFICE_TITLES, culture), family), size), sex);
  return word || (sex === 'female' && box.femaleRuler) || box.ruler;
}

/**
 * A box's government with the title this place gives: on `title` where one person rules, on `first` for the first of a council or an assembly.
 * @template {{ title: string | null }} G
 * @param {G} government the box as a government @param {Readonly<GovernmentBox>} box @param {Parameters<typeof seatTitleOf>[1]} at
 * @returns {G & { first?: string }}
 */
export function withSeatTitle(government, box, at) {
  const word = seatTitleOf(box, at);
  return government.title === null ? { ...government, first: word } : { ...government, title: word };
}
