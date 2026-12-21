/**
 * tests/data/namingSignedSwaps.test.js: THE SIGNED LISTS, BUILT (N-124 point 5, the nineteenth chair, 2026-12-14).
 *
 * Three lists of `src/data/namingData.js` were read twice and signed, cell by cell, and never built: LISTS CHECK 1's
 * `docs/chair/2026-12-13/nineteenth/lists-check/FOR-THE-BUILDER.md` (on `lane/lists-check-2026-12-13` at `f91673f4037f`),
 * with the chair's moves of N-41 point 7 and N-43 point 10. EACH CELL LEAVES IN PLACE, BY A SWAP AT ITS OWN INDEX, THE
 * LIST'S LENGTH KEPT, so no other cell's index moves and only the people (or towns) who drew that index change. This pins
 * every signed cell after its swap: the swap at its index, the old name gone from the list, the length kept, no name twice.
 */
import { describe, expect, it } from 'vitest';
import { NAMING_DATA } from '../../src/data/namingData.js';

/** @typedef {[number, string, string]} Cell index, the name that left, its swap */

/**
 * @param {string} culture @param {string} key @param {number} length @param {Cell[]} cells
 */
function pinned(culture, key, length, cells) {
  const list = /** @type {string[]} */ (/** @type {any} */ (NAMING_DATA)[culture][key]);
  it(`${culture}.${key}: ${cells.length} cells swapped in place, the length ${length} kept`, () => {
    expect(list.length, 'the length kept').toBe(length);
    expect(cells.filter(([i, , swap]) => list[i] !== swap).map(([i, old, swap]) => `${i}: ${old} -> ${swap}, found ${list[i]}`), 'each swap at its index').toEqual([]);
    const standing = new Set(list.filter((_, i) => !cells.some(([j]) => j === i)));
    expect(cells.filter(([, old]) => list.includes(old) && !standing.has(old)).map(([i, old]) => `${i}: ${old}`), 'each old name gone from the list, save where a cell that stands holds it').toEqual([]);
    expect(list.filter((x, i) => list.indexOf(x) !== i), 'no name twice').toEqual([]);
  });
}

describe('the signed lists, built (N-124 point 5)', () => {
  // RE-AIMED 2026-12-21 by NAMES WIRE 2 (the owner's order to quadruple the pools; WIRE-STATE kind (i)): each length moves by exactly the rows
  // wired after the signed cells (south_asian.settlementSuffixes 30 to 132, greek.maleNames 89 to 366, greek.femaleNames 82 to 328); every cell kept.
  // RE-AIMED 2026-12-21 by NAMES 4 (the owner's order of 18:39 UTC on 2026-12-20; ROWS-1b, shown to the owner): two signed swaps were of
  // another tongue and leave in place for Sanskrit: index 11 "kudi" to "dvara", index 23 "mangalam" to "durga"; the length and every other cell kept
  // N-38's entry and N-41 point 7 (f): fifteen cells signed, 26 "vasaka" and 14 "vati" signed as thin.
  pinned('south_asian', 'settlementSuffixes', 132, [[0, 'pur', 'kheta'], [3, 'nagar', 'nagara'], [6, 'ghat', 'ghatta'], [9, 'garh', 'kuta'], [10, 'kot', 'kataka'], [11, 'halli', 'dvara'], [13, 'wadi', 'vataka'], [14, 'bagh', 'vati'], [20, 'ganj', 'hatta'], [21, 'peth', 'samudra'], [23, 'mandal', 'durga'], [24, 'peta', 'pattana'], [26, 'abad', 'vasaka'], [27, 'grad', 'parvata'], [29, 'gram', 'grama']]);
  // N-41 point 7 (a) to (d): 72 of 89 leave, 17 stand; 39 and 87 on the chair's own reading, 84 spelt as the chair's.
  pinned('greek', 'maleNames', 366, [[0, 'Achilles', 'Kallias'], [48, 'Prokopios', 'Lysanias'], [4, 'Alexios', 'Hipponikos'], [49, 'Romanos', 'Aristodemos'], [5, 'Anastasios', 'Lysimachos'], [50, 'Sabbas', 'Aristokles'], [7, 'Angelos', 'Megakles'], [51, 'Sebastianos', 'Leagros'], [8, 'Argyros', 'Xanthippos'], [52, 'Simeon', 'Ameinias'], [10, 'Athanasios', 'Kallikrates'], [53, 'Sisinnios', 'Sophanes'], [11, 'Basileios', 'Hagnon'], [54, 'Sofokles', 'Leokrates'], [12, 'Christodoulos', 'Phormion'], [55, 'Sophronios', 'Dexileos'], [13, 'Christophoros', 'Demostratos'], [57, 'Stylianos', 'Philokles'], [14, 'Constantinos', 'Pythodoros'], [58, 'Symeon', 'Lykomedes'], [18, 'Emmanuel', 'Nikostratos'], [59, 'Thodoros', 'Hippokrates'], [19, 'Eustathios', 'Euthydemos'], [61, 'Theofanis', 'Kallippos'], [20, 'Filippos', 'Kephalos'], [62, 'Theophanes', 'Hegesippos'], [21, 'Georgios', 'Polemarchos'], [63, 'Theophylaktos', 'Aristarchos'], [22, 'Gregorios', 'Glaukon'], [64, 'Thomas', 'Antimachos'], [23, 'Heracles', 'Adeimantos'], [65, 'Tryphon', 'Nikodemos'], [25, 'Ioannes', 'Ariston'], [66, 'Vasileios', 'Eryximachos'], [26, 'Ioannikios', 'Apollodoros'], [68, 'Xristos', 'Akoumenos'], [27, 'Isaakios', 'Pasion'], [69, 'Alexandros', 'Androtion'], [28, 'Kallinikos', 'Archestratos'], [70, 'Alexios II', 'Lamachos'], [29, 'Konstantinos', 'Eukrates'], [71, 'Andronikos I', 'Laches'], [30, 'Kyriakos', 'Lysikles'], [72, 'Christos', 'Charmides'], [31, 'Kyr', 'Androkles'], [73, 'Demetrios', 'Timotheos'], [33, 'Loukas', 'Peisandros'], [74, 'Elias', 'Menon'], [34, 'Manasses', 'Thrasyllos'], [75, 'Georgios II', 'Hermippos'], [35, 'Manouel', 'Kallistratos'], [77, 'Ioasaph', 'Agathon'], [36, 'Markos', 'Diodotos'], [78, 'Katakalon', 'Gylippos'], [37, 'Michael', 'Philon'], [79, 'Laskaris', 'Hermokrates'], [38, 'Michail', 'Nikomachos'], [80, 'Melissenos', 'Kriton'], [42, 'Pankratios', 'Lykon'], [81, 'Niketas', 'Chairephon'], [43, 'Panteleimon', 'Meletos'], [82, 'Phokas', 'Kynegeiros'], [44, 'Pavlos', 'Anytos'], [83, 'Raoul', 'Tolmides'], [45, 'Petros', 'Epikrates'], [84, 'Sarantenos', 'Euboulos'], [47, 'Photios', 'Kleitophon'], [85, 'Tornikes', 'Phaidros'], [39, 'Nikephoros', 'Thrasyboulos'], [86, 'Vranas', 'Thrasymachos'], [87, 'Zournaras', 'Archidamos'], [88, 'Apokaukos', 'Demades']]);
  // N-43 point 10 (a) to (c): 69 swaps and the three spares at 40, 46 and 72; index 17 stands, its swap not used.
  pinned('greek', 'femaleNames', 328, [[0, 'Aikaterine', 'Agariste'], [1, 'Anastasia', 'Koisyra'], [2, 'Angelina', 'Lysistrate'], [3, 'Anna', 'Lysimache'], [4, 'Ariadne', 'Hegeso'], [5, 'Athanasia', 'Phanostrate'], [6, 'Barbara', 'Eukoline'], [7, 'Basilissa', 'Myrto'], [8, 'Charis', 'Kallippe'], [9, 'Christodoulaki', 'Archestrate'], [10, 'Chrysoberge', 'Chilonis'], [11, 'Chrysostomissa', 'Bacchis'], [12, 'Despoina', 'Melitta'], [13, 'Dimitra', 'Mika'], [15, 'Eire', 'Kallisto'], [16, 'Eirenika', 'Nikoboule'], [18, 'Ekaterini', 'Hipparete'], [19, 'Elektra', 'Deinomache'], [20, 'Eleni', 'Phainarete'], [21, 'Eudokia', 'Periktione'], [22, 'Eudoxia', 'Potone'], [23, 'Euphemia', 'Kleoboule'], [24, 'Euphrosyne', 'Archedike'], [25, 'Evanthia', 'Myrrhine'], [26, 'Evdokia', 'Chrysis'], [27, 'Georgia', 'Theano'], [28, 'Helene', 'Archippe'], [29, 'Hypatia', 'Mnesarete'], [30, 'Ioanna', 'Ampharete'], [31, 'Irene', 'Phrasikleia'], [32, 'Kalliope', 'Mnesagora'], [34, 'Kassandra', 'Nikarete'], [35, 'Komnenissa', 'Philinna'], [36, 'Konstantina', 'Habrotonon'], [37, 'Kyriake', 'Phano'], [38, 'Laskarina', 'Plangon'], [39, 'Loudovika', 'Pythias'], [41, 'Manuela', 'Herpyllis'], [42, 'Maria', 'Lampito'], [43, 'Maroula', 'Timaia'], [47, 'Palaiologissa', 'Stratonike'], [48, 'Panteleimonissa', 'Nikandre'], [49, 'Penelope', 'Gongyla'], [50, 'Photeine', 'Atthis'], [51, 'Platytera', 'Anaktoria'], [52, 'Podromissa', 'Kleis'], [53, 'Poulcheria', 'Kynane'], [54, 'Pulcheria', 'Phila'], [55, 'Roxane', 'Nikesipolis'], [56, 'Sebastiane', 'Demainete'], [57, 'Sevaste', 'Myia'], [59, 'Symeonissa', 'Lastheneia'], [60, 'Thaleia', 'Pythionike'], [63, 'Theophano', 'Elpinike'], [64, 'Thomais', 'Neaira'], [65, 'Trifena', 'Telesilla'], [66, 'Tyche', 'Praxilla'], [67, 'Vasileia', 'Myrtis'], [69, 'Xenia', 'Kyniska'], [70, 'Zoe', 'Hipparchia'], [73, 'Christofora', 'Axiothea'], [74, 'Despoina', 'Kleoboulina'], [75, 'Eirenaion', 'Damo'], [76, 'Glykeria', 'Glykera'], [77, 'Hypatia', 'Aristokleia'], [78, 'Irini', 'Timycha'], [79, 'Juliana', 'Timandra'], [80, 'Komnenou', 'Kleonike'], [81, 'Matrona', 'Ladike'], [40, 'Makedonissa', 'Phye'], [46, 'Nikomedissa', 'Pheretime'], [72, 'Akakisa', 'Thargelia']]);
});
