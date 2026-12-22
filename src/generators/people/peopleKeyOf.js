/**
 * generators/people/peopleKeyOf.js: WHICH PEOPLE OF ITS CULTURE A TOWN IS, by the key a table of words is read by: the block its people's
 * names are made from, read from the town's birth by the maker's own hash and stored nowhere.
 *
 *   'east' | 'south'            the Slavic-inspired culture's two
 *   'nahua' | 'maya' | 'day'    the Mesoamerican-inspired culture's three
 *   'hausa' | 'yoruba'          the West-African-inspired culture's two
 *   'highland'                  the East-African-inspired culture's one
 *   null                        a culture of one unnamed people; and the Celtic-inspired, whose two peoples live in one town: there a
 *                               person's own given name tells which they are, and no town does
 *
 * A row that gains blocks is answered with no change here. Pure: no draw.
 * @enforced-by tests/data/seatTitles.test.js
 */
import { NAME_FORM_ROWS } from '../../data/people/nameFormRows.js';
import { peopleOfTown, mesoamericanBlockOf } from './nameMaker.js';

/** @param {string | null | undefined} culture @param {unknown} birth the record's seed @returns {string | null} */
export function peopleKeyOf(culture, birth) {
  const row = culture && Object.hasOwn(NAME_FORM_ROWS, culture) ? NAME_FORM_ROWS[culture] : undefined;
  if (!row) return null;
  if (culture === 'mesoamerican') return mesoamericanBlockOf(birth);
  return peopleOfTown(row, birth) ?? row.pools?.african?.people ?? null;
}
