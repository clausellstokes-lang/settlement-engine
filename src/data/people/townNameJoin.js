/**
 * data/people/townNameJoin.js: HOW THE TWO HALVES OF A TOWN'S NAME ARE JOINED, by how the culture's list writes its second half (the
 * twenty-fifth chair's point (g2) of 22:54 UTC on 2026-12-21). The one join: the birth's town, a founded steading and the editor's
 * offered names all read it, so no draw and no list moves with it.
 *   - a second half with a capital is a word of its own (the Irish and the Welsh): "Machaire Sionnach", never "MachaireSionnach";
 *   - an Arabic second half with its article is a word of its own: "Burj al-Fawqa"; after a first half that already ends in the
 *     article it stands without its own (NAMES 4: "Bab-al-Hayr");
 *   - a Norse second half listed with a leading hyphen is an ending, and the hyphen is the list's, not the name's: "Nordrud";
 *   - every other second half closes the word: "Steinbach", "Neapolis", "Novgorod", "Dunmor".
 * @enforced-by tests/generators/people/townNameJoin.test.js
 * @param {string} first @param {string} second @returns {string}
 */
export function joinTownHalves(first, second) {
  if (/^ ?al-/.test(second)) return /al-$/i.test(first) ? `${first}${second.trimStart().slice(3)}` : `${first} ${second.trimStart()}`;
  if (second.startsWith('-')) return `${first}${second.slice(1)}`;
  return /^\p{Lu}/u.test(second) ? `${first} ${second}` : `${first}${second}`;
}
