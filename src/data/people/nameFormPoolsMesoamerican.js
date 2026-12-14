/**
 * data/people/nameFormPoolsMesoamerican.js: THE MESOAMERICAN-INSPIRED ROW'S POOLS (NAME FORMS D 1, the row's first push, sorted
 * again by NAME FORMS D 2 as the twentieth chair's T-2 point 8 rules them; NAME FORMS MEASURE 3's Mesoamerican-inspired table as
 * the nineteenth chair's N-19 point 8 (c) and (e) accepted it and N-34 point 3 (d) amends it). DATA ONLY: NOTHING READS THIS
 * FILE YET. THE ROWS ARE RULED (T-2 point 8); THE WIRING IS THE ROW'S SECOND PUSH.
 *
 * THE NAHUA-INSPIRED BLOCK: ONE NAME and no family name. The pools are drawn only from the entries the peoples' count marks
 * Nahua with no mark of a faith, another age or invention, with NAMES CHECK 2's Nahua entries that stand (at `998a946cc7e4`).
 * THE ZAPOTEC-INSPIRED BLOCK: the day of birth, a number and a day sign in plain English ("Six Deer"). THE MAYA-INSPIRED BLOCK
 * IS NOT BUILT (N-125 point 1 (d)); its two fifths of the towns go to the Nahua-inspired block (T-2 point 8 (a)). The naming
 * lists themselves stay the cultures' builder's.
 */

/**
 * THE POOLS ARE SORTED AGAIN BY NAME FORMS D 2, AS THE TWENTIETH CHAIR'S T-2 POINT 8 RULES THEM: ONE NAME ALONE IS GUARDED BY
 * POOLS, NOT BY A GUARD (T-2 point 8 (b)). EVERYONE'S is drawn alone at any standing; THE HIGH-BORN'S is never drawn alone, only
 * by the form that bears "-tzin" (the lords and ladies the chronicles name, each printed as the chronicles write it). The pools
 * stand short of the bar and nothing fills them (T-2 point 8 (d), N-123 point 6 (b)): men 53, women 29.
 */

/**
 * EVERYONE'S MEN, 27: the count's entries that stay (its 28 less the nine one famous person bore and "Atl") and the nine men's
 * names the research took from the census and its century. A bare day sign ("Tochtli", "Calli") is a name of the one-name pool,
 * as the age's one census has it (N-34 point 3 (d)).
 */
const EVERYONE_MEN = Object.freeze(['Chimalli', 'Coatl', 'Yaotl', 'Acatl', 'Cipactli', 'Ollin', 'Tochtli', 'Xochitl', 'Calli',
  'Itzcuintli', 'Mazatl', 'Ozomatli', 'Quiahuitl', 'Tecpatl', 'Cuauhtli', 'Huitzil', 'Iztli', 'Quetzalli',
  'Matlalihuitl', 'Nochhuetl', 'Tototl', 'Zolin', 'Matlal', 'Ocelotl', 'Cuetlachtli', 'Coyotl', 'Tecolotl']);

/** EVERYONE'S WOMEN, 16: the count's entries that stay (its 8 less "Yaocihuatl") and the nine the research took from the census. */
const EVERYONE_WOMEN = Object.freeze(['Atotoztli', 'Chimalxochitl', 'Huitzilxochitl', 'Miyahuaxochitl', 'Quetzalxochitl',
  'Teyacapan', 'Xochicueitl',
  'Tlaco', 'Teicuh', 'Necahual', 'Xoco', 'Centehua', 'Tlacoehua', 'Tepin', 'Cihuaton', 'Xochitl']);

/** THE HIGH-BORN'S MEN, 26: the lords the chronicles name, of the second reading, less the one city's four other rulers. */
const HIGH_BORN_MEN = Object.freeze(['Maxtla', 'Ixtlilxochitl', 'Cocopin', 'Acolmiztli', 'Tlacateotl', 'Xicotencatl', 'Maxixcatl',
  'Citlalpopoca', 'Tlehuexolotl', 'Cacama', 'Nezahualpilli', 'Coanacoch', 'Techotlala', 'Totoquihuaztli', 'Moquihuix',
  'Cuauhtlatoa', 'Tozcuecuex', 'Tlilpotonqui', 'Tlacahuepan', 'Macuilmalinal', 'Tetlepanquetzal', 'Cuauhpopoca', 'Tlacotzin',
  'Motelchiuh', 'Huanitl', 'Itzcuauh']);

/** THE HIGH-BORN'S WOMEN, 13: the ladies the chronicles name, of the second reading. */
const HIGH_BORN_WOMEN = Object.freeze(['Ilancueitl', 'Xiuhtomiyauh', 'Ayauhcihuatl', 'Cacamacihuatl', 'Miyahuaxihuitl',
  'Matlalcihuatl', 'Azcalxochitl', 'Tecuichpo', 'Chalchiuhnenetl', 'Matlalxochitl', 'Tlapalizquixochitl', 'Cuetlaxxochitl',
  'Papan']);

export const NAHUA_EVERYONE = Object.freeze({ male: EVERYONE_MEN, female: EVERYONE_WOMEN });
export const NAHUA_HIGH_BORN = Object.freeze({ male: HIGH_BORN_MEN, female: HIGH_BORN_WOMEN });

/**
 * THE WOMEN'S BIRTH-ORDER NAMES, of everyone's (NAME FORMS MEASURE 3's MN3; the research's rows "a birth-order name";
 * "Teyacapan", the first-born, is the count's spelling of the measure's "Tiacapan").
 */
export const NAHUA_BIRTH_ORDER = Object.freeze(['Teyacapan', 'Teicuh', 'Tlaco', 'Xoco', 'Tlacoehua']);

/**
 * "-tzin" (T-2 point 8 (f); NAME FORMS MEASURE 3's rule: the ending "-tli", "-tl" or "-li" gives way to it). An entry DECLARES
 * ITS FORM WHOLE where the chronicles write another, each by the research's own row; "Tlacotzin" is stored as the annals give it
 * and takes no second ending.
 */
export const TZIN = Object.freeze({
  ending: 'tzin',
  declared: Object.freeze({ Maxixcatl: 'Maxixcatzin', Cacama: 'Cacamatzin', Huanitl: 'Huanitzin', Itzcuauh: 'Itzquauhtzin',
    Xiuhtomiyauh: 'Xiuhtomiauhtzin', Papan: 'Papantzin' }),
  asStored: Object.freeze(['Tlacotzin']),
});

/** WHAT LEAVES THE POOLS, each with its cause (T-2 point 8 (c) and (f)). */
export const NAHUA_LEFT = Object.freeze({
  Moctezuma: 'one famous person\'s own (NAME FORMS MEASURE 3)', Cuauhtemoc: 'one famous person\'s own (NAME FORMS MEASURE 3)',
  Nezahualcoyotl: 'one famous person\'s own (NAME FORMS MEASURE 3)', Axayacatl: 'one famous person\'s own (NAME FORMS MEASURE 3)',
  Ahuitzotl: 'one famous person\'s own (NAME FORMS MEASURE 3)', Itzcoatl: 'one famous person\'s own (NAME FORMS MEASURE 3)',
  Tezozomoc: 'one famous person\'s own (NAME FORMS MEASURE 3)', Acamapichtli: 'one famous person\'s own (NAME FORMS MEASURE 3)',
  Tlacaelel: 'one famous person\'s own (NAME FORMS MEASURE 3)',
  Huitzilihuitl: 'a ruler of the one city, so that its eleven rulers are treated alike',
  Chimalpopoca: 'a ruler of the one city, so that its eleven rulers are treated alike',
  Tizoc: 'a ruler of the one city, so that its eleven rulers are treated alike',
  Cuitlahuac: 'a ruler of the one city and a town\'s name as well',
  Atl: 'under four letters (N-19 point 8 (h)); it stays the day sign',
  Yaocihuatl: 'this sitting\'s one search found it a term for figures of the cosmology, borne by no woman of the age (N-34 point 3 (e))',
});

/**
 * HELD OUT, as the record marks them: the count's FAITH ("Xolotl", "Xipe", "Ehecatl", "Tlazolteotl", "Coatlicue",
 * "Itzpapalotl", "Xochiquetzal", "Metztli"); "Quetzal" (the Spanish form of "Quetzalli"); the four the research reads as
 * doubtful ("Xipe", "Metztli", "Xiuhcoatl", "Yohualli"); "Malinalxochitl" (the research names her the war god's sister of the
 * migration tale); "Michin" (not found); every entry of another age or invented; the Maya, the Mixtec and the Spanish entries.
 */
export const MESOAMERICAN_HELD_OUT = Object.freeze(['Xolotl', 'Xipe', 'Ehecatl', 'Tlazolteotl', 'Coatlicue', 'Itzpapalotl',
  'Xochiquetzal', 'Metztli', 'Quetzal', 'Xiuhcoatl', 'Yohualli', 'Malinalxochitl', 'Michin']);

/**
 * A DAY NAME (N-19 point 8 (e)): a number word and one of the calendar's twenty day signs in plain English, nothing invented.
 * The signs in the count's order, each with its search's ground in this sitting: the 260-day count pairs a number from one to
 * thirteen with twenty signs, Crocodile, Wind, House, Lizard, Serpent, Death, Deer, Rabbit, Water, Dog, Monkey, Grass, Reed,
 * Jaguar, Eagle, Vulture, Movement, Flint, Rain, Flower (World History Encyclopedia, "The Aztec Calendar"; the encyclopaedia's
 * "Tonalpohualli"; web content read as data). Nahua-inspired: rare, about one man in twenty below the noble (N-34 point 3
 * (d)); Zapotec-inspired: everyone's.
 */
export const DAY_NUMBERS = Object.freeze(['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven',
  'Twelve', 'Thirteen']);
export const DAY_SIGNS = Object.freeze(['Crocodile', 'Wind', 'House', 'Lizard', 'Serpent', 'Death', 'Deer', 'Rabbit', 'Water',
  'Dog', 'Monkey', 'Grass', 'Reed', 'Jaguar', 'Eagle', 'Vulture', 'Movement', 'Flint', 'Rain', 'Flower']);

/** THE POOLS AS THE ROW WILL READ THEM, by block. "-tzin": a lord's or a lady's name of the first block (N-19 point 8 (e)). */
export const MESOAMERICAN_POOLS = Object.freeze({
  nahua: Object.freeze({ everyone: NAHUA_EVERYONE, highBorn: NAHUA_HIGH_BORN, birthOrder: NAHUA_BIRTH_ORDER, tzin: TZIN }),
  zapotec: Object.freeze({ dayNumbers: DAY_NUMBERS, daySigns: DAY_SIGNS }),
  dayNumbers: DAY_NUMBERS,
  daySigns: DAY_SIGNS,
});
