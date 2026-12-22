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
const YORUBA_PRAISE_MEN = Object.freeze(['Akanni', 'Adigun', 'Ajadi', 'Ariyọ', 'Ajani', 'Ajala', 'Adio']);
const YORUBA_PRAISE_WOMEN = Object.freeze(['Ajọkẹ', 'Adunni', 'Abẹbi', 'Abẹkẹ', 'Ajikẹ', 'Ashakẹ', 'Abikẹ', 'Arikẹ', 'Akankẹ', 'Ayọka',
  'Atunkẹ', 'Alakẹ', 'Apekẹ', 'Amọkẹ', 'Agbekẹ', 'Anikẹ']);
/** The given names: the rest of each sex's rows (men 23 in all, women 28 in all, with the praise names above). */
const YORUBA_GIVEN_MEN = Object.freeze(['Ojo', 'Ajayi', 'Ige', 'Taiwo', 'Kẹhinde', 'Dada', 'Idowu', 'Alaba', 'Adisa', 'Kayọde', 'Iyanda',
  'Taye', 'Kọlade', 'Ishọla', 'Akinlẹyẹ', 'Ilọri']);
const YORUBA_GIVEN_WOMEN = Object.freeze(['Aina', 'Ige', 'Taiwo', 'Kẹhinde', 'Talabi', 'Atinukẹ', 'Abẹni', 'Funkẹ', 'Motunrayọ', 'Taye',
  'Wuraọla', 'Abọsẹde']);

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
    titles: Object.freeze({ sovereign: 'Ọba', headman: 'Baalẹ', council: 'Bashọrun', appointed: 'Ajẹlẹ' }),
    prefixes: Object.freeze(['Ile-', 'Oke-', 'Okiti-']),
    suffixes: Object.freeze(['pupa']),
    refusedTowns: Object.freeze(['Okiti-pupa']), // the real town Okitipupa (ROWS west, Yoruba place names)
  }),
});

/** THE HIGHLAND PEOPLE (ROWS east, 1; the chair's rulings 2 and 4). Men's given names DATED, 49 (Zamikael marked a saint's too). */
const HIGHLAND_MEN_DATED = Object.freeze([
  'Gabra Iyasus', 'Marqorewos', 'Gabra Masqal', 'Habta Maryam', 'Galawdewos', 'Takla Hawaryat', 'Giyorgis', 'Estifanos',
  'Tasfa Seyon', 'Tsaga Zaab', 'Anorewos', 'Yohannes', 'Samuel', 'Gabra Krestos', 'Gabra Amlak', 'Gabra Masih', 'Gabra Selus',
  'Gabra Heywat', 'Gabra Maryam', 'Takla Iyasus', 'Takla Maryam', 'Takla Giyorgis', 'Tasfa Hawaryat', 'Walda Gaber',
  'Walda Gabreel', 'Walda Giyorgis', 'Walda Maryam', 'Zara Seyon', 'Zara Buruk', 'Bakuera Seyon', 'Tansea Krestos',
  'Tawalda Madhen', 'Samra Krestos', 'Amda Mikael', 'Za Amanuel', 'Abreham', 'Endreyas', 'Ermyas', 'Awsabyos', 'Semeon',
  'Tomas', 'Tasfu', 'Kiros', 'Filpos', 'Aron', 'Matewos', 'Marqos', 'Pawlos', 'Zamikael',
]);
/** Women's given names DATED, 15 (12 ROYAL KIN; Ehta Krestos, Walatta Giyorgis and Walatta Dengel are not). */
const HIGHLAND_WOMEN_DATED = Object.freeze([
  'Egzi Kebra', 'Masqal Kebra', 'Bilen Saba', 'Lazab Warqa', 'Berhan Zamada', 'Madhin Zamada', 'Seble Maryam', 'Del Debaba',
  'Del Samra', 'Rom Ganayala', 'Amata Giyorgis', 'Ehta Krestos', 'Walatta Giyorgis', 'Walatta Dengel', 'Walatta Maryam',
]);
/** NOT DATED: traditional names of the people's own language, 6 men's and 2 women's. */
const HIGHLAND_MEN_NOT_DATED = Object.freeze([
  'Abebe', 'Tesfaye', 'Tadesse', 'Kebede', 'Bekele', 'Alemu',
]);
const HIGHLAND_WOMEN_NOT_DATED = Object.freeze([
  'Desta', 'Asmeret',
]);

/**
 * THE EAST-AFRICAN-INSPIRED CULTURE'S PEOPLE: the highland people alone (the coast and the Nile people not wired, the chair's
 * rulings 2 and 3). The ruler's title by size, a man's alone (a woman sovereign prints the plain word: "Negest" not shown);
 * the commander's at every size. One name, "son of" or "daughter of" the father's, of the bearer's own class (ruling 4).
 */
export const EAST_AFRICAN_PEOPLES = Object.freeze({
  highland: Object.freeze({
    people: 'highland',
    classes: Object.freeze([
      Object.freeze({ male: HIGHLAND_MEN_DATED, female: HIGHLAND_WOMEN_DATED }),
      Object.freeze({ male: HIGHLAND_MEN_NOT_DATED, female: HIGHLAND_WOMEN_NOT_DATED }),
    ]),
    // "Negus Habta Maryam son of Samuel" (the ruler), "Azmach Amda Mikael" (the commander); Negusa Nagast, the third title
    titles: Object.freeze({ sovereign: Object.freeze({ city: 'Negus', metropolis: 'Negusa Nagast' }), military: 'Azmach' }),
    sovereignSizes: Object.freeze(['city', 'metropolis']),
    sovereignMenOnly: true,
    prefixes: Object.freeze(['Adi', 'Amba', 'May', 'Enda']),
    suffixes: Object.freeze(['gebeya']), // "Maygebeya" (May, water; gebeya, market)
  }),
});

/** Every given name of a people's sex, each once (the birth's draw reads the culture's union; the row re-picks within the people). */
export const peopleGivens = (/** @type {Record<string, any>} */ people, /** @type {'male' | 'female'} */ sex) => [...new Set(people.classes
  ? people.classes.flatMap((/** @type {Record<string, readonly string[]>} */ c) => c[sex])
  : [...people.given[sex], ...people.praise[sex]])];

/** The titles each culture's peoples set before a name, the longest first. @type {Readonly<Record<string, ReadonlyArray<string>>>} */
const TITLES_BEFORE_NAMES = Object.freeze(Object.fromEntries(Object.entries({ west_african: WEST_AFRICAN_PEOPLES, east_african: EAST_AFRICAN_PEOPLES })
  .map(([culture, peoples]) => [culture, Object.values(peoples).flatMap((p) => Object.values(p.titles)).flatMap((t) => (typeof t === 'string' ? [t] : Object.values(t)))
    .sort((a, b) => b.length - a.length)])));

/** A name without the title its people set before it; any other name as it is. @param {string} name @param {string | null | undefined} culture @returns {string} */
export function nameWithoutPeoplesTitle(name, culture) {
  const titles = culture && Object.hasOwn(TITLES_BEFORE_NAMES, culture) ? TITLES_BEFORE_NAMES[culture] : [];
  const title = titles.find((t) => name.startsWith(`${t} `));
  return title ? name.slice(title.length + 1) : name;
}
