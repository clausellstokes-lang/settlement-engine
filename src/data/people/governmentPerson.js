/**
 * data/people/governmentPerson.js: A GOVERNMENT NAMED FOR A PERSON IS NOT AN "IT". The grid gives some boxes two forms, one for a man and
 * one for a woman ("Warrior King", "Warrior Queen"; "High Priest", "High Priestess"): such a name is the ruler's own, so a sentence that
 * takes it says "her standing" and never "its standing". "Headman's Authority" has two forms too, but names an authority: it stays "it".
 * The one reading, off the printed name alone, held to the grid by its test. Light: the first page loads it with the powers' names.
 * @enforced-by tests/data/people/governmentPerson.test.js
 */
const HERS = /^(?:(?:Ruling|Merchant|Priest|Warrior|Wizard|Artisan) (?:Lady|Queen)|Lady of the Manor|High Priestess)$/;
const HIS = /^(?:(?:Ruling|Merchant|Priest|Warrior|Wizard|Artisan) (?:Lord|King)|Lord of the Manor|High Priest)$/;

/** @typedef {Readonly<{ it: string, them: string, its: string, itself: string }>} PersonWords `it` the subject, `them` the object */
const HER = Object.freeze({ it: 'she', them: 'her', its: 'her', itself: 'herself' });
const HIM = Object.freeze({ it: 'he', them: 'him', its: 'his', itself: 'himself' });

/** The words for a government that names a person; null for every other name. @param {unknown} name @returns {PersonWords | null} */
export function governmentPersonOf(name) {
  const said = String(name ?? '').trim().replace(/^the /i, '');
  return HERS.test(said) ? HER : HIS.test(said) ? HIM : null;
}

/**
 * A sentence's word in one number ("it", "its", "is itself"), where the name is a person's. "it" is the subject where its plural is
 * "they", else the object. @param {string} one @param {string} many @param {PersonWords} person @returns {string}
 */
export function personWord(one, many, person) {
  return one.replace(/\b(itself|its|it)\b/g, (word) => (word === 'it' ? (/\bthey\b/.test(many) ? person.it : person.them) : person[/** @type {'its' | 'itself'} */ (word)]));
}
