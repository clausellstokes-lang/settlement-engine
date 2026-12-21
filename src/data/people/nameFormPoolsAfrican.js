/**
 * data/people/nameFormPoolsAfrican.js - THE PEOPLES OF THE TWO AFRICAN-INSPIRED CULTURES, THEIR POOLS (CULTURES WIRE 1; N-145
 * point 8, the owner's word of about 19:32 UTC on 2026-12-21). Every name as the owner was shown it, letter for letter, from
 * `docs/chair/2026-12-21/twenty-fifth/second/cultures-west/ROWS.md` and `cultures-east/ROWS.md` (each row names its two
 * sources); nothing derived, invented, or filled. ONE PEOPLE A TOWN: a culture of more than one people is a row of blocks,
 * one block a people, read by the town's birth (`nameFormRows.js`). A name's two parts come from one class (DATED or NOT
 * DATED), as the rows keep them apart. Data only.
 * @enforced-by tests/generators/people/culturesAfrican.test.js
 */

/** THE HAUSA (ROWS west, HAUSA). Men's given names, 23: the first four DATED (the Kano Chronicle), the rest NOT DATED. */
const HAUSA_MEN_DATED = Object.freeze(['Umaru', 'Dauda', 'Abdulahi', 'Shekarau']);
const HAUSA_MEN_NOT_DATED = Object.freeze(['Danladi', 'Danjuma', 'Danasabe', 'Haruna', 'Danlami', 'Sabo', 'Dogo', 'Jatau', 'Barau',
  'Bako', 'Balarabe', 'Gajere', 'Musa', 'Yusufu', 'Adamu', 'Abubakar', 'Nuhu', 'Isa', 'Maitama']);
/** Women's given names, 25: the first nine DATED (eight ROYAL KIN), the rest NOT DATED. */
const HAUSA_WOMEN_DATED = Object.freeze(['Auta', 'Maganarku', 'Aunaka', 'Lamis', 'Kursu', 'Mariamma', 'Salmata', 'Zama', 'Baiwa']);
const HAUSA_WOMEN_NOT_DATED = Object.freeze(['Lami', 'Balaraba', 'Hauwa', 'Halima', 'Hafsatu', 'Saratu', 'Azumi', 'Hasana', 'Husaina',
  'Maryamu', 'Altine', 'Ladi', 'Talatu', 'Jummai', 'Asabe', 'Binta']);

/** THE YORUBA (ROWS west, YORUBA). Every name NOT DATED. The praise names (oriki) are the rows marked "an oriki, a man's/woman's". */
const YORUBA_PRAISE_MEN = Object.freeze(['Akanni', 'Adigun', 'Ajadi', 'Ariyo', 'Ajani', 'Ajala', 'Adio']);
const YORUBA_PRAISE_WOMEN = Object.freeze(['Ajoke', 'Adunni', 'Abebi', 'Abeke', 'Ajike', 'Asake', 'Abike', 'Arike', 'Akanke', 'Ayoka',
  'Atunke', 'Alake', 'Apeke', 'Amoke', 'Agbeke', 'Anike']);
/** The given names: the rest of each sex's rows (men 23 in all, women 28 in all, with the praise names above). */
const YORUBA_GIVEN_MEN = Object.freeze(['Ojo', 'Ajayi', 'Ige', 'Taiwo', 'Kehinde', 'Dada', 'Idowu', 'Alaba', 'Adisa', 'Kayode', 'Iyanda',
  'Taye', 'Kolade', 'Isola', 'Akinleye', 'Ilori']);
const YORUBA_GIVEN_WOMEN = Object.freeze(['Aina', 'Ige', 'Taiwo', 'Kehinde', 'Talabi', 'Atinuke', 'Abeni', 'Funke', 'Motunrayo', 'Taye',
  'Wuraola', 'Abosede']);

/**
 * THE WEST-AFRICAN-INSPIRED CULTURE'S PEOPLES (the chair's rulings 1 and 7: the Hausa and the Yoruba; the Mande not wired).
 * `title`: the people's own word before a name, by office (ROWS west, Titles; TITLES.tsv's sizes); every other office the plain word.
 * `townHalves`: each half to its people. `refusedTowns`: a joined whole that is a real town's (research STATE, FOR THE BUILDER).
 */
export const WEST_AFRICAN_PEOPLES = Object.freeze({
  hausa: Object.freeze({
    people: 'hausa',
    classes: Object.freeze([
      Object.freeze({ male: HAUSA_MEN_DATED, female: HAUSA_WOMEN_DATED }),
      Object.freeze({ male: HAUSA_MEN_NOT_DATED, female: HAUSA_WOMEN_NOT_DATED }),
    ]),
    joiner: ', ', // "Umaru, son of Dauda" (OWNER-CULTURES.md, Hausa)
    titles: Object.freeze({ sovereign: 'Sarki' }), // "Sarki Dauda, son of Shekarau"; town and up
    prefixes: Object.freeze(['Birnin-', 'Garin-', 'Tudun-', 'Rafin-', 'Gidan-', 'Unguwar-']),
    suffixes: Object.freeze(['kuka', 'tsamiya', 'ruwa', 'dutse', 'dawa']),
  }),
  yoruba: Object.freeze({
    people: 'yoruba',
    given: Object.freeze({ male: YORUBA_GIVEN_MEN, female: YORUBA_GIVEN_WOMEN }),
    praise: Object.freeze({ male: YORUBA_PRAISE_MEN, female: YORUBA_PRAISE_WOMEN }),
    // "Oba Ajayi" (the ruler), "Baale Idowu Adigun" (the headman), "Bashorun Kolade" (of the council); Ajele the governor
    titles: Object.freeze({ sovereign: 'Oba', headman: 'Baale', council: 'Bashorun', appointed: 'Ajele' }),
    prefixes: Object.freeze(['Ile-', 'Oke-', 'Okiti-']),
    suffixes: Object.freeze(['pupa']),
    refusedTowns: Object.freeze(['Okiti-pupa']), // the real town Okitipupa (ROWS west, Yoruba place names)
  }),
});

/** Every given name of a people's sex, each once (the birth's draw reads the culture's union; the row re-picks within the people). */
export const peopleGivens = (/** @type {Record<string, any>} */ people, /** @type {'male' | 'female'} */ sex) => [...new Set(people.classes
  ? people.classes.flatMap((/** @type {Record<string, readonly string[]>} */ c) => c[sex])
  : [...people.given[sex], ...people.praise[sex]])];
