/**
 * data/people/nameFormPoolsCeltic.js: THE CELTIC-INSPIRED ROW'S POOLS (NAME FORMS B 1; NAME FORMS MEASURE 1's Celtic-inspired
 * table, the nineteenth chair's N-18 points 3 (c) and 5 (b), (e) and (f), N-27 point 3 (a) to (e), N-28 point 4, N-125 point 4,
 * N-126 point 2 (c)). DATA ONLY: the row in `nameFormRows.js` reads it.
 *
 * THE GIVEN NAMES ARE THE ROW'S OWN: the culture's naming lists' entries that the peoples' count (`PEOPLES.tsv`) marks as a Celtic
 * people's own (no mark of another age, another culture, a faith or invention), less the goddesses and the woman of the sídh that
 * the research names (`names-research/gaels.md`), with the Gaels the second reading let stand (`names-check/FOR-THE-BUILDER.md`).
 * ONE SPELLING A NAME AND ONE CONVENTION: the Gaels' names in the early medieval standard forms, IN ENGLISH LETTERS (NAMES 4, the
 * owner's words of 05:54 UTC on 2026-12-21: no accent is printed), the research's own
 * convention, each a list's entry in its early form (old beside new in the lane's STATE); a name whose early form this seat does
 * not know stands as the list spells it. The maker re-picks every given name from these pools by its keyed hash (the reading the
 * Norse-inspired row's builder signed, N-128 point 2 (c)). The Welsh and the Breton names stand apart (`CELTIC_BRITTONIC`): a
 * Welsh-named person bears no Gaelic kindred's name (N-27 point 3 (b)). The lists themselves stay the cultures' builder's; nothing leaves them here.
 */

/** THE GAELS' MEN'S GIVEN NAMES: the list's own, in the convention, then the Gaels of the second reading (N-126 point 2 (c)). */
const GAELIC_MEN = Object.freeze(['Cael', 'Declan', 'Finn', 'Mael Coluim', 'Niall', 'Patraic', 'Ruaidri', 'Tadc', 'Aedan', 'Brian',
  'Domnall', 'Eogan', 'Fergus', 'Imar', 'Lorcan', 'Rian', 'Tormod', 'Uilleam', 'Fergal', 'Ciaran', 'Diarmait', 'Garban', 'Illann',
  'Mael Sechnaill', 'Noisiu', 'Oisin', 'Ronan', 'Ultan', 'Oengus', 'Bairre', 'Donnchad', 'Eochaid', 'Fiachra', 'Irial', 'Cilline',
  'Loegaire', 'Mael Muire', 'Niamhan', 'Odran', 'Amalgaid', 'Ragallach', 'Scandlan', 'Tigernach', 'Amairgin', 'Baethgalach', 'Coirpre',
  'Daig', 'Eanan', 'Flann', 'Gilla Crist', 'Muirchertach', 'Nechtan', 'Congalach', 'Senchan', 'Toirdelbach', 'Ualgarg',
  'Aed', 'Cathal', 'Conchobar', 'Cormac', 'Murchad', 'Tuathal', 'Feidlimid', 'Flaithbertach', 'Conall', 'Cinaed', 'Mac Bethad',
  'Lulach', 'Crinan', 'Muiredach', 'Colman', 'Cellach']);

/**
 * THE GAELS' WOMEN'S GIVEN NAMES: the list's own, in the convention; of the six the research names as goddesses or women of the
 * tales, the goddesses and the woman of the sídh leave (Tailtiu and its Tailte, Clíodhna, Tlachtga, Fuamnach: N-125 point 4 (b))
 * and the women of the tales stand (Cesair, Scáthach: N-125 point 4 (a)); then the Gaels of the second reading.
 */
const GAELIC_WOMEN = Object.freeze(['Brigit', 'Ciar', 'Derdriu', 'Grainne', 'Niam', 'Siobhan', 'Sorcha', 'Una', 'Aife', 'Blathnat',
  'Caoimhe', 'Eithne', 'Finnguala', 'Gobnat', 'Ite', 'Lasairfhiona', 'Medb', 'Ness', 'Orlaith', 'Rignach', 'Affraic', 'Clothru',
  'Derbiled', 'Etain', 'Liadain', 'Muirenn', 'Ronnat', 'Sadb', 'Be Binn', 'Crede', 'Mugain', 'Aine', 'Dairine', 'Lasair',
  'Saidhbhin', 'Uathach', 'Mongfind', 'Cesair', 'Scathach',
  'Be Fail', 'Gormlaith', 'Derbforgaill', 'Mor', 'Derbail', 'Muirgel', 'Lann', 'Samthann', 'Cacht', 'Duinsech', 'Dunlaith',
  'Tuathflaith', 'Dub Choblaig', 'Uallach', 'Uasal', 'Bethoc', 'Gruoch', 'Sarnat', 'Caintigern', 'Slaine', 'Fedelm', 'Cobflaith']);

/**
 * THE WELSH AND THE BRETON NAMED (N-27 point 3 (b)): such a person bears the father's name with "ap" (a woman "ferch") or an
 * epithet, never a Gaelic kindred's name, a noble too. The fathers are the list's Welsh men; the block stands at what the record
 * gives (N-123 point 6 (b)): the report's authored Welsh block of about twenty is NAMED, NOT BUILT.
 */
export const CELTIC_BRITTONIC = Object.freeze({
  givens: Object.freeze(['Owain', 'Gwalchmai', 'Gwrtheyrn', 'Yves', 'Rhiannon', 'Olwen']),
  fathers: Object.freeze(['Owain', 'Gwalchmai', 'Gwrtheyrn']),
  particle: 'ap',
  womanParticle: 'ferch',
  noForms: Object.freeze(['kindred', 'lordsKin', 'tradeInherited', 'house']),
  /** C5 in Welsh (NAMES 4; ROWS-1 (iii)), in the order of the Gaels' below; the four with no Welsh form of the age found stay as they are */
  nicknames: Object.freeze(['Goch', 'Ddu', 'Gwyn', 'Bach', 'Hir', 'Llwyd', 'the Brown', 'the Strong', 'the Quiet', 'the Swift', 'Hael', 'Doeth']),
  nicknamesWomen: Object.freeze(['Goch', 'Ddu', 'Wen', 'Fach', 'Hir', 'Llwyd', 'the Brown', 'the Strong', 'the Quiet', 'the Swift', 'Hael', 'Ddoeth']),
});

/**
 * C2, A KINDRED'S NAME OF DESCENT: the list's names whose count reads only the later spelling ("anglicized, a later age's
 * form"), in the one register N-27 point 3 (a) rules for both sexes, with the eight the report gives back their "O'"; the
 * Norman-Irish, the Lowland and the later Scottish kindreds are not this row's.
 */
export const CELTIC_KINDREDS = Object.freeze(["O'Kelly", "O'Quinn", "O'Byrne", "O'Reilly", "O'Daly", "O'Farrell", "O'Hennessy",
  "O'Lynch", "O'Dwyer", "O'Gorman", "O'Halloran", "O'Leary", "O'Meara", "O'Riordan", 'MacCormack']);

/**
 * C6, A GREAT KINDRED (the noble's, a great kindred's younger child's, and by descent the town's lord's poorer kin's, N-18 point 5
 * (b)): the list's ruling kindreds of the age; O'Donnell, MacDonald and MacLachlan are of a later age (N-27 point 3 (g)).
 */
export const CELTIC_GREAT_KINDREDS = Object.freeze(["O'Brien", 'MacCarthy', "O'Connor", "O'Neill", "O'Sullivan", "O'Flaherty",
  "O'Mahony", 'MacNamara']);

/**
 * C4, A CRAFT'S KINDRED, THE CRAFTSMAN'S CHILD'S (N-27 point 3 (c)): never the card's own trade; the learned kindreds hereditary.
 * Authored by the report and ruled by name.
 */
export const CELTIC_CRAFT_KINDREDS = Object.freeze(['MacGowan', 'MacIntyre', 'MacWard', 'MacTaggart', 'MacPherson']);

/**
 * C4, THE CARD'S OWN TRADE AS A BYNAME IN PLAIN ENGLISH (N-27 point 3 (c): "Donnchadh the Smith"), by the face's title; each word
 * read by this seat's own eye for a modern derogatory sense (N-128 point 2 (d)): "the Butcher" is left out for its modern sense.
 */
export const CELTIC_TRADE_OF = Object.freeze({
  'the miller': 'the Miller', 'the smith': 'the Smith', 'the master smith': 'the Smith', 'the master baker': 'the Baker',
  'the carpenter': 'the Carpenter', 'the master carpenter': 'the Carpenter', 'the tanner': 'the Tanner', 'the master tanner': 'the Tanner',
  'the master weaver': 'the Weaver', 'the brewer': 'the Brewer', 'the cobbler': 'the Cobbler', 'the cooper': 'the Cooper',
  'the dyer': 'the Dyer', 'the potter': 'the Potter', 'the tailor': 'the Tailor', 'the thatcher': 'the Thatcher',
  'the head shepherd': 'the Shepherd', 'the beekeeper': 'the Beekeeper', 'the collier': 'the Collier', 'the ferryman': 'the Ferryman',
  'the fishmonger': 'the Fisher', 'the master fishmonger': 'the Fisher',
});

/**
 * C5, AN EPITHET IN THE BEARER'S OWN LANGUAGE, IN ENGLISH LETTERS (NAMES 4; the owner's order of 18:39 UTC on 2026-12-20; ROWS-1
 * (iii), as the owner saw it: "Aed Ruadh", "Tuathflaith Fhionn"): the Gaels' in Irish, a woman's in the woman's form; the
 * Welsh-named's in Welsh (`CELTIC_BRITTONIC`). In the order of the English epithets they stand for (the Red, the Dark, the Fair,
 * the Little, the Tall, the Grey, the Brown, the Strong, the Quiet, the Swift, the Generous, the Wise). Each stands after the
 * given name with no particle, declared whole to the reader (`nameForms.js`).
 */
export const CELTIC_EPITHETS = Object.freeze(['Ruadh', 'Dubh', 'Fionn', 'Beag', 'Fada', 'Liath', 'Donn', 'Farranta', 'Tostach', 'Luath', 'Fial', 'Eagnaidh']);
export const CELTIC_EPITHETS_WOMEN = Object.freeze(['Ruadh', 'Dhubh', 'Fhionn', 'Bheag', 'Fhada', 'Liath', 'Dhonn', 'Fharranta', 'Thostach', 'Luath', 'Fhial', 'Eagnaidh']);

/** The pools of the Celtic-inspired row (`NameFormRow.pools`). It forms no place: no origin, and a house is a great kindred. */
export const CELTIC_POOLS = Object.freeze({
  givens: Object.freeze({ male: Object.freeze([...GAELIC_MEN, 'Owain', 'Gwalchmai', 'Gwrtheyrn', 'Yves']),
    female: Object.freeze([...GAELIC_WOMEN, 'Rhiannon', 'Olwen']) }),
  brittonic: CELTIC_BRITTONIC,
  tradeOf: CELTIC_TRADE_OF,
  trades: CELTIC_CRAFT_KINDREDS,
  fathers: GAELIC_MEN,
  fatherGenitive: 0,
  kindreds: CELTIC_KINDREDS,
  nicknames: CELTIC_EPITHETS,
  nicknamesWomen: CELTIC_EPITHETS_WOMEN,
  officeOf: Object.freeze({}),
  originPrefixes: Object.freeze([]),
  originEndings: Object.freeze([]),
  dwellings: Object.freeze([]),
  houseParticle: '',
  seatPrefixes: CELTIC_GREAT_KINDREDS,
  seatEndings: Object.freeze(['']),
});
