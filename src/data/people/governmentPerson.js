/**
 * data/people/governmentPerson.js: A GOVERNMENT NAMED FOR A PERSON IS NOT AN "IT". Some names of the grid are the ruler's own ("Warrior
 * Queen", "Town Mayor"), so a sentence that takes one says "her standing" and never "its standing". One row a government that names a
 * person: whom the name itself says, a man or a woman, or 'either', which takes its word from the one in the seat. A name with no row is a
 * body, a council or an authority ("Headman's Authority" too), and stays "it".
 *
 * Whom a record's government names, and what a sentence calls it where nobody is seen in the seat: `domain/seat/seatRead.js :: ruleSaidOf`.
 * @enforced-by tests/data/people/governmentPerson.test.js
 */
/** @type {Readonly<Record<string, 'male' | 'female' | 'either'>>} */
export const NAMES_A_PERSON = Object.freeze({
  'Lord of the Manor': 'male', 'Lady of the Manor': 'female',
  'Ruling Lord': 'male', 'Ruling Lady': 'female',
  'Merchant Lord': 'male', 'Merchant Lady': 'female',
  'Merchant King': 'male', 'Merchant Queen': 'female',
  'Priest Lord': 'male', 'Priest Lady': 'female',
  'Priest King': 'male', 'Priest Queen': 'female',
  'High Priest': 'male', 'High Priestess': 'female',
  'Warrior Lord': 'male', 'Warrior Lady': 'female',
  'Warrior King': 'male', 'Warrior Queen': 'female',
  'Wizard Lord': 'male', 'Wizard Lady': 'female',
  'Wizard King': 'male', 'Wizard Queen': 'female',
  'Artisan Lord': 'male', 'Artisan Lady': 'female',
  'Artisan King': 'male', 'Artisan Queen': 'female',
  'Merchant Warden': 'either',
  'Merchant Governor': 'either',
  'High Commander': 'either',
  'Mage Warden': 'either',
  'Archmage': 'either',
  'Guild Warden': 'either',
  'High Guildmaster': 'either',
  'Chieftain': 'either',
  'Elected Overseer': 'either',
  'Town Mayor': 'either',
  'City Mayor': 'either',
});

/** @typedef {Readonly<{ it: string, them: string, its: string, itself: string }>} PersonWords `it` the subject, `them` the object */
const HER = Object.freeze({ it: 'she', them: 'her', its: 'her', itself: 'herself' });
const HIM = Object.freeze({ it: 'he', them: 'him', its: 'his', itself: 'himself' });
/** The one in the seat is shown and the sex is not known. */
const THEM = Object.freeze({ it: 'they', them: 'them', its: 'their', itself: 'themselves' });

/** @param {unknown} name @returns {boolean} */
export const governmentNamesAPerson = (name) => Object.hasOwn(NAMES_A_PERSON, String(name ?? ''));

/** The words for a government that names a person; null for every other, and where nobody is seen in the seat. @param {unknown} name @param {unknown} [seated] the sex of the one in the seat, 'unsaid' where they are shown without it @returns {PersonWords | null} */
export function governmentPersonOf(name, seated = null) {
  if (!governmentNamesAPerson(name)) return null;
  const said = NAMES_A_PERSON[String(name)];
  const sex = said === 'either' ? seated : said;
  return sex === 'female' ? HER : sex === 'male' ? HIM : sex ? THEM : null;
}

/**
 * A sentence's word in one number ("it", "its", "is itself"), for a person. "it" is the subject where its plural is "they", else the object.
 * @param {string} one @param {string} many @param {PersonWords} person @returns {string}
 */
export function personWord(one, many, person) {
  return one.replace(/\b(itself|its|it)\b/g, (word) => (word === 'it' ? (/\bthey\b/.test(many) ? person.it : person.them) : person[/** @type {'its' | 'itself'} */ (word)]));
}
