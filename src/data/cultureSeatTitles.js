/**
 * data/cultureSeatTitles.js: WHAT A PEOPLE CALLS THE ONE IN THE SEAT, by the box of the government (GOVERNMENT, the titles by culture; the
 * owner's word of 2026-12-22: "expand cultural titles to match ... titles correlating with both government type and role").
 *
 *   { [people or culture]: { 'mages.crown': { small, town, large }, '*.crown': { small, town, large } } }
 *
 * 'mages.crown' is a word for that power's crown; '*.crown' the general word for any power's. The key of a people is the one
 * `generators/people/peopleKeyOf.js` answers. A cell is a word, or `{ male, female }` for a word that names a sex; an absent cell falls through (`seatTitles.js :: seatTitleOf`). A
 * king's word stands under a crown alone. Pure data.
 * THREE SAMPLE CELLS stand here, each a word the older table has already; the whole table comes when the owner has seen its list.
 */

/** @typedef {string | Readonly<{ male: string, female: string }>} SeatCell */
/** @typedef {Readonly<Partial<Record<'small' | 'town' | 'large', SeatCell>>>} SeatCells */

/** @type {Readonly<Record<string, Readonly<Record<string, SeatCells>>>>} */
export const CULTURE_SEAT_TITLES = Object.freeze({
  steppe: Object.freeze({ 'mages.crown': Object.freeze({ large: Object.freeze({ male: 'Khan', female: 'Khatun' }) }) }),
  latin: Object.freeze({ 'mages.office': Object.freeze({ town: 'Magister' }) }),
  norse: Object.freeze({ 'folk.assembly': Object.freeze({ small: 'Lawspeaker' }) }),
});
