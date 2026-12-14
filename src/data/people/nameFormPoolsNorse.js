/**
 * data/people/nameFormPoolsNorse.js: THE NORSE-INSPIRED ROW'S POOLS (NAME FORMS BUILD 8; NAME FORMS MEASURE 1's Norse-inspired
 * table, the nineteenth chair's N-18 points 3 and 5, N-25 point 4, N-26 point 6, N-27 point 4, N-125 point 4, N-126 point 2).
 * DATA ONLY: the row in `nameFormRows.js` reads it.
 *
 * THE GIVEN NAMES ARE THE ROW'S OWN (start file 6, unit 5; N-116 point 3 (e) (iii); N-126 point 2 (c)): the entries of the
 * culture's naming lists that the peoples' count marks as the Norse people's own with no mark of another culture, another age,
 * a faith or an invention; with the first research lane's Norse women as the second reading let them stand, and Aslaug, of a
 * tale (N-125 point 4 (a), N-126 point 2 (b)). Held out as the record marks them: the poems' valkyries and giantesses (the
 * research's report), the names of legend and the rank and the noun N-26 point 6 (c) names, and the second spelling of one name.
 * ONE SPELLING A NAME AND ONE CONVENTION (N-127 point 2 (f)): the plain spelling of the list's majority, no accent, "th" for the
 * thorn, "d" for the eth, the nominative "-r" dropped. The naming lists themselves stay the cultures' builder's.
 */

/** THE MEN'S GIVEN NAMES: the people's own, 77 (the list's 100 less 19 marked, Domald of legend, and three second spellings). */
export const NORSE_MEN = Object.freeze(['Bjorn', 'Gunnar', 'Harald', 'Ivar', 'Knut', 'Leif', 'Magnus', 'Olaf', 'Ragnar', 'Sigurd',
  'Thorvald', 'Vidar', 'Rorik', 'Hakon', 'Brynjar', 'Birger', 'Dag', 'Egil', 'Finn', 'Gorm', 'Halfdan', 'Ingvar', 'Ketil', 'Ljot',
  'Mord', 'Njal', 'Orm', 'Palnatoke', 'Rognvald', 'Sigvald', 'Snorri', 'Ulf', 'Asmund', 'Bard', 'Eindride', 'Floki', 'Grettir',
  'Heidrek', 'Hrafn', 'Inge', 'Jormund', 'Kolbein', 'Leidolf', 'Nori', 'Randver', 'Sigmund', 'Styrkar', 'Thorir', 'Asgaut',
  'Bodvar', 'Eirik', 'Folki', 'Gudmund', 'Helgi', 'Lodmund', 'Nidud', 'Pall', 'Ref', 'Thorkel', 'Ubbi', 'Vagn', 'Amleth', 'Birkir',
  'Eyjolf', 'Frodi', 'Gisli', 'Hrolf', 'Illugi', 'Jokull', 'Kari', 'Myrkjartan', 'Ogmund', 'Raud', 'Thorstein', 'Ulfhedin', 'Vifil',
  'Yngvi']);

/**
 * THE WOMEN'S GIVEN NAMES, 76: the people's own of the list (51: its 86 less 27 marked and 8 held out), Idunn (the research's row A: borne by women, searched), the 23 the
 * second reading let stand (`names-check/FOR-THE-BUILDER.md` at `b046a89f8cde`), and Aslaug, of a tale.
 */
export const NORSE_WOMEN = Object.freeze(['Astrid', 'Brynhild', 'Gudrun', 'Helga', 'Ingrid', 'Sigrid', 'Thyra', 'Ragnhild', 'Asa',
  'Bodil', 'Estrid', 'Alfhild', 'Bergljot', 'Dalla', 'Geira', 'Hild', 'Inga', 'Jora', 'Katla', 'Magnhild', 'Oddny', 'Ranveig',
  'Thordis', 'Unn', 'Vigdis', 'Asdis', 'Bera', 'Dagny', 'Hallgerd', 'Hildigunn', 'Jorunn', 'Kolfinna', 'Ljot', 'Olof', 'Ragna',
  'Tofa', 'Valdis', 'Aud', 'Borgny', 'Dyrfinna', 'Grima', 'Hervor', 'Isgerd', 'Kjara', 'Thorbjorg', 'Alfdis', 'Bodvild', 'Hlif',
  'Kraka', 'Thrud', 'Geirthrud', 'Idunn',
  'Ingirun', 'Gunnvor', 'Ragnfrid', 'Holmfrid', 'Thorgerd', 'Hallveig', 'Hrefna', 'Thorgunna', 'Geirrid', 'Gudrid', 'Gunnhild',
  'Halla', 'Thorunn', 'Thurid', 'Thorhalla', 'Thorhild', 'Freydis', 'Gyda', 'Signy', 'Groa', 'Thora', 'Bergthora', 'Steinunn',
  'Aslaug']);

/**
 * THE FATHER'S AND THE MOTHER'S NAME IN THE POSSESSIVE (N-25 point 4 (d), N-27 point 4): a man's name in "-i" takes "-a"
 * ("Snorrason"); "-ir" takes "-is"; THE NAMES THAT TAKE "-ar" ARE DATA, below; "-bjorn" takes "-bjarnar"; a woman's name in "-a"
 * takes "-u" ("Thoruson"); a woman's name of the strong kind takes "-ar" ("Sigridarson"); else "-s", never doubled.
 */
export const NORSE_GENITIVE = Object.freeze({
  /** the men's names that take "-ar", name by name (N-25 point 4 (d): Hakon, and the chair's recalled names the check read) */
  arNames: Object.freeze(['Hakon', 'Sigurd', 'Thord', 'Bard', 'Gizur', 'Eyvind', 'Onund', 'Audun', 'Halfdan']),
  /** the men's endings that take "-ar" (the names in "-mund"; N-27 point 4's five, in the plain spelling) */
  arEndings: Object.freeze(['mund', 'end', 'fred', 'gaut', 'vard', 'vid']),
});

/**
 * N2, A BYNAME IN PLAIN ENGLISH (NAME FORMS MEASURE 1: "Ulf the Quiet"; authored, each searched for a modern derogatory sense
 * before it was written, N-25 point 9; no famous king's). Every one opens with "the", so the one reader reads it as a byname and no
 * byname reads as a family. "the Bearded" is a man's alone.
 */
export const NORSE_BYNAMES = Object.freeze(['the Tall', 'the Little', 'the Quiet', 'the Strong', 'the Fair', 'the Stately',
  'the Lucky', 'the Learned', 'the Far-Travelled', 'the Bearded', 'the Wise', 'the Wealthy', 'the Eloquent', 'the Cheerful',
  'the Hardy', 'the Handsome', 'the Slender', 'the Sly', 'the Steadfast', 'the Mild', 'the Well-liked', 'the Shrewd', 'the Calm',
  'the Swift', 'the Hasty', 'the Proud', 'the Gentle', 'the Fierce', 'the Keen', 'the Unruly', 'the Merry', 'the Faithful',
  'the Truthful', 'the Patient', 'the Watchful', 'the Thrifty', 'the Sturdy', 'the Restless', 'the Fearless', 'the Stubborn']);
export const NORSE_BYNAMES_WOMEN = Object.freeze(NORSE_BYNAMES.filter((b) => b !== 'the Bearded'));

/** N4, THE TRADE: the face's own trade by its title, in plain English (searched as N2's are). */
export const NORSE_TRADE_BYNAME_OF = Object.freeze({
  'the smith': 'the Smith', 'the master smith': 'the Smith', 'the master shipwright': 'the Shipwright',
  'the boatwright': 'the Shipwright', 'the carpenter': 'the Carpenter', 'the master carpenter': 'the Carpenter',
  'the potter': 'the Potter', 'the brewer': 'the Brewer', 'the master weaver': 'the Weaver', 'the ferryman': 'the Ferryman',
  'the head shepherd': 'the Shepherd', 'the woodcarver': 'the Carver',
});

/** N4, A HOME ELSEWHERE: of a people or a land, never "of the Fjords" (N-25 point 4 (e)). */
export const NORSE_ORIGINS = Object.freeze(['the Easterner', 'the Westerner', 'the Southerner', 'the Islander']);

/** N5, THE RULER: a byname, never a number (N-26 point 6 (a)); no famous king's. */
export const NORSE_RULER_BYNAMES = Object.freeze(['the Mighty', 'the Good', 'the Generous', 'the Peaceful', 'the Stern', 'the Just']);

/** The pools of the Norse-inspired row (`NameFormRow.pools`). */
export const NORSE_POOLS = Object.freeze({
  givens: Object.freeze({ male: NORSE_MEN, female: NORSE_WOMEN }),
  fathers: NORSE_MEN,
  mothers: NORSE_WOMEN,
  genitive: NORSE_GENITIVE,
  patronymic: Object.freeze({ male: 'son', female: 'dottir' }),
  bynames: NORSE_BYNAMES,
  bynamesWomen: NORSE_BYNAMES_WOMEN,
  tradeBynameOf: NORSE_TRADE_BYNAME_OF,
  /** "the Skald", rarely, within N4, borne by a woman as by a man (N-25 point 4 (e) as N-132 point 2 (c) amends it: no "the Poetess") */
  skald: Object.freeze({ byname: 'the Skald', share: 1 / 20 }),
  origins: NORSE_ORIGINS,
  rulerBynames: NORSE_RULER_BYNAMES,
  tradeOf: Object.freeze({}),
  officeOf: Object.freeze({}),
  originPrefixes: Object.freeze([]),
  originEndings: Object.freeze([]),
  seatPrefixes: Object.freeze([]),
  seatEndings: Object.freeze([]),
});
