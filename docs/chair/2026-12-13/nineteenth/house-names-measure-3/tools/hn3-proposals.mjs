/**
 * hn3-proposals.mjs (HOUSE NAMES MEASURE 3; a measure, it changes nothing under src or tests). Copied in spirit from
 * CULTURE NAMES MEASURE 1's `cn-proposals.mjs` and changed: the second pass of N-18 point 4, THE COUNTERPART FIRST.
 *
 * THE PROPOSALS AS DATA for the three cultures of this seat, read by `hn3-table.mjs` (which writes TABLE-2.tsv) and by
 * `hn3-lines.mjs`. Every house and every face beside every culture read carries one verdict of the start file's seven:
 *   NEW (a proposed name), RULED (a cell the record already rules; it stands, judged beside it), SAME (that world's own
 *   name for it is the plain word), NOWORD (that world had the house, its own name needs a gloss, and plain English says
 *   no more than today's name), NOCOUNTER (that world had no such house; the name stays), GAME (a house of the game's own),
 *   STAPLE (the staple lane's rows).
 * A proposed name is the LABEL form (the seam's `institutionDisplayName` form, a count kept where the seam keeps one); the
 * house label strips the count as the seam's own `institutionHouseLabel` does.
 *
 * Sources are tags into SOURCES: a search's summary is a MAP, a work known is RECALLED by author, title and year, and
 * SEARCHED AND NOT FOUND is a finding. No link is written here.
 */

export const CULTURES = Object.freeze(['arabic', 'mesoamerican', 'steppe']);

export const RULES = Object.freeze({
  NEW: 'a proposed name: that world had its own house, office or place for the function, and a word a table knows',
  RULED: 'ruled by the chair (N-11 point 5, N-12 point 4); it stands, judged beside it',
  SAME: "that world's own name for it is the plain word",
  NOWORD: "that world had the house; its own name needs a gloss, and plain English says no more than today's name",
  NOCOUNTER: 'that world had no such house; the name stays, since no house is withheld and none is added',
  GAME: "a house of the game's own and of no world",
  STAPLE: "the staple lane's rows (the mills, the bakers); not this seat's",
});

/** The sources, by tag. Grades: MAP (a search's summary; no page opened), RECALLED (a work known), NOTFOUND. */
export const SOURCES = Object.freeze({
  'lapidus1967': 'RECALLED: Ira M. Lapidus, Muslim Cities in the Later Middle Ages (1967)',
  'hourani1991': 'RECALLED: Albert Hourani, A History of the Arab Peoples (1991)',
  'cahen1953': "RECALLED: Claude Cahen, 'L'evolution de l'iqta du IXe au XIIIe siecle', Annales (1953)",
  'goitein1967': 'RECALLED: S. D. Goitein, A Mediterranean Society, vol. 1, Economic Foundations (1967)',
  'shatzmiller1994': 'RECALLED: Maya Shatzmiller, Labour in the Medieval Islamic World (1994)',
  'constable2003': 'RECALLED and MAP: Olivia Remie Constable, Housing the Stranger in the Mediterranean World (2003)',
  'halm1997': 'RECALLED: Heinz Halm, The Fatimids and Their Traditions of Learning (1997)',
  'escovitz1984': 'RECALLED: Joseph H. Escovitz, The Office of Qadi al-Qudat in Cairo under the Bahri Mamluks (1984)',
  'petry2012': 'RECALLED: Carl F. Petry, The Criminal Underworld in a Medieval Islamic Society (2012)',
  'silverstein2007': 'RECALLED: Adam J. Silverstein, Postal Systems in the Pre-Modern Islamic World (2007)',
  'dols1987': "RECALLED: Michael W. Dols, 'The Origins of the Islamic Hospital: Myth and Reality', Bulletin of the History of Medicine (1987)",
  'bentham1789': "RECALLED: Jeremy Bentham, An Introduction to the Principles of Morals and Legislation, printed 1780, where the word 'international' is coined (1789)",
  'oed1927': "RECALLED: OED, 'infrastructure', its first English use, from French (1927)",
  'map:rais': "MAP: a search on the ra'is of Damascus and Aleppo: head of the city and chief of its young men's militia (ahdath), 10th to 12th centuries; 'mayor' is a loose modern analogy the sources do not use",
  'map:imara': "MAP: a search on the dar al-imara: 'the palace of the governor', the seat of government beside the great mosque (Kufa 670; al-'Askar 786; Seville)",
  'map:ilm': 'MAP: a search on the Dar al-Ilm of Cairo, 1004 or 1005: a library with a public reading room and paid scholars, kept by an endowment',
  'map:ayan': 'MAP: a search on the notables (a\'yan): Lapidus\'s chapter on the Mamluk state and the urban notables; no permanent representative body in the early cities (Tillier)',
  'map:tashhir': 'MAP: a search on tashhir, the shaming of an offender by parading him, a discretionary punishment; stocks and pillory SEARCHED AND NOT FOUND for that world\'s medieval age',
  'map:redlight': "MAP: a search on 'red-light district': first known use 1894 (American); a later age's phrase",
  'map:funduq': 'MAP: a search on the funduq: lodging, storage and security for merchants under official eyes; at Alexandria in 1165 each nation had its own',
  'map:barrels': 'MAP: a search on barrels in that world: SEARCHED AND NOT FOUND; jars and skins carried most liquids in the Mediterranean',
});

/** @typedef {{ rule: string, to?: string, why: string }} Cell */
const c = (rule, to, why) => Object.freeze({ rule, to: to ?? undefined, why });
const N = (to, why) => c('NEW', to, why);
const R = (to, why) => c('RULED', to, why);
const S = (why) => c('SAME', null, why);
const W = (why) => c('NOWORD', null, why);
const X = (why) => c('NOCOUNTER', null, why);
const G = (why) => c('GAME', null, why);

/* ---------------------------------------------------------------------------------------------------------------- */
/* THE ARABIC-INSPIRED. "Courtyard houses, waterworks, endowed institutions and caravan trade"; judges, endowed        */
/* institutions, leading households and merchant notables share administration (profile). Read in the age of the      */
/* caliphs' and the sultans' cities, with the game's own gods: never a living faith's own word for its house, office   */
/* or rite (mosque, imam, madrasa, khanqah, waqf as a house's name).                                                   */
/* ---------------------------------------------------------------------------------------------------------------- */
const PRAYER = 'RULED (N-11 point 5): the faith\'s own word is not printed and "prayer hall" serves; JUDGED RIGHT';
const AR_TRADE = 'that world had the work and called it by its plain name (a smith is a smith)';
const AR_GUILD = "NOWORD: a craft stood together in its own street under an overseer ('arif) named by the market inspector (muhtasib); ta'ifa, its body, needs a gloss and 'guild' says as much [shatzmiller1994]";
const AR_KHAN = "NOWORD: the inn of the road and of the town was the khan or the funduq; both need a gloss, and 'khan' reads as a ruler's title [constable2003]";
const AR_SHURTA = "NOWORD: the watch was the governor's shurta and its night patrol; 'police' is a later English word, so 'watch' stays";
const AR_BIMARISTAN = "NOWORD: bimaristan, 'house of the sick', the endowed hospital of that world's cities; needs a gloss [dols1987]";
const AR_COURT = "justice was the judge's (qadi), who sat in his own court; 'magistrate' and the court-house are Rome's and Europe's words; the profile names judges [lapidus1967]";

const ARABIC = {
  // ECONOMY (80)
  'Subsistence farming': S(AR_TRADE), 'Farmland': S('irrigated fields and orchards (profile: foodways); plain'), 'Common grazing land': S("the village's common pasture; plain"),
  'Communal root cellar': S('a shared store pit or storehouse; plain'), 'Fishing community': S(AR_TRADE), "Fisher's landing": S(AR_TRADE), 'Fishmonger': S(AR_TRADE), 'Fish market': S('the fish market of the town; plain'),
  'Shepherd collective': S(AR_TRADE), 'Shepherd': S(AR_TRADE), 'Dairy farmer': S('dairy (profile: foodways); plain'), 'Beekeeper': S(AR_TRADE), 'Wildfowler': S(AR_TRADE),
  "Woodcutter's camp": S(AR_TRADE), 'Charcoal burner': S(AR_TRADE), 'Peat cutter': X('no peat is cut in that world (CULTURE NAMES MEASURE 1, kept)'),
  'Mine (open cast)': S(AR_TRADE), 'Mine': S(AR_TRADE), 'Stone quarry': S(AR_TRADE), 'Salt works': S(AR_TRADE), "Hunter's lodge": S('the hunt with hawk and hound was that world\'s; plain'), "Furrier's district": S(AR_TRADE),
  'Periodic market': S("a market held on its day (a 'Thursday market'); plain"), 'Weekly market': S('the weekly market of the villages; plain'),
  'Daily markets': R(null, 'RULED as today (N-11 point 5); JUDGED RIGHT: the market (suq) is that world\'s word in plain English'),
  'District markets (5-10)': R(null, 'RULED as today (N-11 point 5); JUDGED RIGHT, as the daily markets'),
  'Market square': R(null, "RULED as today (N-11 point 5); JUDGED WRONG under N-18 point 4 (c): that world's market ran along covered streets and lanes (suq), not round a square (profile: 'market streets', 'covered lanes'); its counterpart a table knows is 'Bazaar' [lapidus1967; hourani1991]"),
  'Multiple market squares': R(null, "RULED as today (N-11 point 5); JUDGED WRONG as the rung below: 'Bazaars'"),
  'Annual fair': W("mawsim, the season's fair, held at a festival or a pilgrimage; needs a gloss"), 'Major annual fairs': W('mawsim, as the rung below'),
  'International trade center': N("Foreign merchants' hall", "foreign merchants lodged, stored and traded in a hall of their own (funduq), each nation its own; 'funduq' needs a gloss; 'international' is a word of 1780 [map:funduq; constable2003; bentham1789]"),
  'Merchant guilds (3-8)': W("the merchants had a representative (wakil al-tujjar) and a head, not a chartered guild; both words need a gloss [goitein1967]"),
  'Merchant guilds (15-40)': W('as the rung below'), 'Merchant guilds (50-100+)': W('as the rung below'),
  'Money changers': S('the money changer (sarraf) of the market; plain'), 'Banking houses': S("bankers to merchants and court (jahbadh, sarraf); 'banking house' says it plainly"), 'Banking district': S('as the rung below'),
  'Pawnbroker': S('lending on a pledge was that world\'s; plain'),
  'Wayside inn': W(AR_KHAN), "Travelers' inn": W(AR_KHAN), 'Inn (multiple)': W(AR_KHAN), 'Inns and taverns (district)': S('inns and wine taverns (khammara) stood in that world\'s cities; plain'),
  'Alehouse': R("Date-wine house", 'RULED (N-11 point 5 (b), N-12 point 4 (e)); JUDGED RIGHT: a date wine (nabidh) is that world\'s drink'),
  'Ale house': R("Date-wine house", 'RULED as the Alehouse; JUDGED RIGHT'),
  'Taverns (5-20)': S("the wine tavern (khammara, hana) is 'tavern' in English"),
  'Coaching inn': R('Relay inn', 'RULED (N-11 point 5); JUDGED RIGHT: the post\'s relay stations changed mounts on the road; the coach is Europe\'s'),
  'Caravanserai': S("that world's own word, which English already has; it prints today"), 'Waystation': S("a halting place on the road; plain"),
  "Caravaneer's post": S('caravans (profile: scope); plain'), "Caravan masters' exchange": S('caravan organisation and brokerage (profile: exchange); plain'),
  "Carriers' hiring hall": S('camel men and muleteers for hire; plain'), "Carriers' guild": W(AR_GUILD),
  'Pack animal trader': S('camels, mules and donkeys were sold in their own market; plain'), 'Stable yard': S(AR_TRADE), 'Stable master': S(AR_TRADE), 'Stable district': S('the horse market and its stables; plain'),
  'Beast trainers': S('trainers of hunting cats and hawks; plain'),
  'Post relay station': W("barid, the state's relay post, mounts changed at each station; needs a gloss [silverstein2007]"),
  'River ferry': S(AR_TRADE), 'River boatyard': S(AR_TRADE), 'Shipyard': S("the shipyard (dar al-sina'a, whence English 'arsenal', which now reads as an armoury); plain"),
  'Barge and river transport company': S('river boats on the great rivers; plain'), 'Docks/port facilities': S(AR_TRADE), "Harbour master's office": S('the port\'s officer; plain'),
  'Toll bridge': S(AR_TRADE), 'Customs house': S('customs at the port and the gate; plain'),
  'Town granary': S('granaries kept against dearth; plain'), 'City granaries': S('as the rung below'), 'State granary complex': S("the state's granaries (Egypt's above all); plain"),
  'Merchant warehouses': S('warehousing (profile: exchange); plain'), 'Warehouse district': S('as the rung below'),
  'Public bathhouse': W("hammam, the town's steam bath; some tables know it, most need a gloss (the chair's reading of loanwords, N-11 point 5 (b)); the owner may choose it"),
  'Slave market': S('the slave market stood in that world\'s cities; plain'), 'Slave market district': S('as the rung below'),
  'Auction house': S("the crier's auction (dallal) of the market; plain"), 'Assay office': S('testing coin and metal at the mint and the market; plain'),
  'Mint': S("the mint (dar al-darb, 'house of striking'); 'mint' is its plain English"), 'Mint (official)': S('as the rung below'),
  'Listening post': S("road news gathered for the governor (the post's informers); plain"), "Chroniclers' exchange": S('news-writers and chroniclers; plain'),
  // CRAFTS (55)
  'Access to external mill': c('STAPLE', null, RULES.STAPLE), 'Mill': c('STAPLE', null, RULES.STAPLE), 'Mills (2-5)': c('STAPLE', null, RULES.STAPLE),
  'Maltster': X('no maltster\'s trade apart from the brewer is known to this reader there (CULTURE NAMES MEASURE 1, kept)'),
  'Resident smith (part-time)': S(AR_TRADE), 'Blacksmith': S(AR_TRADE), 'Blacksmiths (3-10)': S(AR_TRADE), 'Specialized metalworkers': S('the inlaid brass and steel of that world; plain'),
  'Jeweller': S(AR_TRADE), 'Luxury goods quarter': W("qaysariyya, the locked hall of the silk and jewel merchants; needs a gloss"),
  'Carpenter (part-time)': S(AR_TRADE), 'Carpenter': S(AR_TRADE), 'Carpenters (5-15)': S(AR_TRADE), 'Thatcher': S('reed and palm-frond roofs; plain'),
  'Cooper': S('a cooper is a cooper; barrels in that world SEARCHED AND NOT FOUND, jars and skins carried most liquids [map:barrels]; where the house stands is the roster\'s question'),
  'Apothecary': S("the druggist (saydalani) of that world's famed pharmacy; 'apothecary' is its English"), 'Apothecary (established)': S('as the rung below'), 'Apothecary district': S('as the rung below'),
  'Bowyer & fletcher': S(AR_TRADE), 'Bowyers & fletchers (guild)': W(AR_GUILD), 'Sawmill': S(AR_TRADE), 'Sawmill (commercial)': S(AR_TRADE),
  'Brewer': S('a barley beer (mizr) was brewed and sold there; plain'), 'Brewery': S('as the brewer'),
  'Vintner': R(null, 'RULED as today (N-12 point 4 (d)); JUDGED RIGHT: grape wine was made in that world'),
  'Tannery': S(AR_TRADE), 'Tanners': S(AR_TRADE), 'Tanner (established)': S(AR_TRADE), 'Fuller': S(AR_TRADE), 'Dyer': S(AR_TRADE), 'Weavers/Textile workers': S('silk, linen and cotton weaving; plain'),
  'Potter': S(AR_TRADE), 'Brickmaker': S(AR_TRADE), 'Cobbler': S(AR_TRADE), "Cobbler's guild": W(AR_GUILD), 'Tailor': S(AR_TRADE), "Tailor's guild": W(AR_GUILD),
  'Butchers (3-8)': S(AR_TRADE), 'Bakers (5-15)': c('STAPLE', null, RULES.STAPLE), 'Smelter': S(AR_TRADE), 'Chandler': S(AR_TRADE),
  'Glassblower': S("that world's glass was famed; plain"), 'Glassmakers': S('as the rung below'), 'Ropemaker': S(AR_TRADE), 'Midwife': S(AR_TRADE), 'Woodcarver': S('carved screens and doors; plain'),
  'Village scribe': S('the letter-writer (katib); plain'),
  'Printing house': X("books were made by the copyist's pen on paper (the warraq), and printing there was the block-printed charm, not the press; the name stays, where it stands is the roster's question"),
  "Cartographer's workshop": S("that world's map-makers; plain"), "Cartographer's guild": W(AR_GUILD),
  'Craft guilds (5-15)': W(AR_GUILD), 'Craft guilds (30-80)': W(AR_GUILD), 'Craft guilds (100-150+)': W(AR_GUILD),
  'Alchemist shop': S("alchemy is that world's own art and its own word (al-kimiya); plain"), 'Alchemist quarter': S('as the shop'),
  // RELIGIOUS (24)
  'Wayside shrine': S("neighborhood shrines (profile: sacredLife); 'shrine' is plain and no living faith's word"),
  'Access to parish church': R('Access to a prayer hall', PRAYER), 'Parish church': R('Prayer hall', PRAYER),
  'Parish churches (2-5)': R('Prayer halls (2-5)', PRAYER), 'Parish churches (10-30)': R('Prayer halls (10-30)', PRAYER), 'Parish churches (50-100+)': R('Prayer halls (50-100+)', PRAYER),
  'Burial ground': R(null, 'RULED as today (N-11 point 5); JUDGED RIGHT: that world buried its dead in plain burial grounds'), 'Graveyard': R(null, 'RULED as today; JUDGED RIGHT, as the burial ground'),
  'Parish burial grounds': R(null, 'RULED as today ("Burial grounds", the seam); JUDGED RIGHT'), 'Burial grounds and charnel house': R('Great burial grounds', 'RULED (N-11 point 5); JUDGED RIGHT: no charnel house there'),
  'Cemetery network': R(null, "RULED as today; JUDGED RIGHT (its 'city of the dead' would read as the undead's in this game)"),
  'Priest (resident)': S("a priest of the game's own gods; the faith's own title is not printed (N-12 point 5 (e))"),
  'Monastery or friary': S("monasteries stood in that world, the houses of its monks of another faith (the dayr), and the profile's religious houses give hospitality and teaching as the game's does; its own lodge (khanqah, zawiya) is a living faith's word; the seam's 'Monastic house' and the head monk read true (N-12 point 4 (f) answered)"),
  'Multiple monasteries': S('as the monastic house'), 'Major monasteries (5-10)': S('as the monastic house'),
  'Cathedral (10,000+ only)': R('Great prayer hall', PRAYER), 'Great cathedral': R('Grand prayer hall', PRAYER),
  'Small hospital': W(AR_BIMARISTAN), 'Major hospital': W(AR_BIMARISTAN), 'Hospital network': W(AR_BIMARISTAN),
  'Almshouse': S("relief of the poor by endowment (profile: 'charitable endowment'); 'almshouse' says it plainly"),
  'Foundling home': X("a foundling (laqit) was taken into a household as the law's duty, and orphans were kept by endowment; no home with a wheel in the wall"),
  'Druid Circle': R('Grove Circle', 'RULED (N-6 point 3); JUDGED RIGHT: the druid is one world\'s word'),
  'Elder Grove Council': G("the grove-keepers' council is the game's own order (the Druid Circle's town rung); no world's word"),
  // GOVERNMENT (20)
  'Informal elder consensus': S("shaykh means 'elder': the elders' consensus is that world's own practice in plain words (the face prints Sheikh)"),
  'Head-of-household consensus': S('the heads of households decide; plain'),
  "Lord's reeve": N("Emir's overseer", "the lord here is the emir, as the lord's own card prints; an emir held villages as revenue grants (iqta') and set his man over them; the reeve is England's word and the seam already prints 'overseer' [cahen1953]"),
  'Household elder': S('plain'),
  "Lord's steward": N("Emir's steward", "the lord is the emir, as his card prints; an emir's steward gathered the rents of his grant [cahen1953]; 'steward' is the plain word of that office"),
  "Lord's appointee": N("Emir's appointee", "the emir's deputy (na'ib) or agent ('amil) governed a town for him; both words need a gloss, 'appointee' says it plainly, and the lord's word is this world's [lapidus1967]"),
  'Noble governor': N("Sultan's governor", "a city was governed for the sultan by his governor (wali, na'ib), a post given and taken away, never a noble fief [lapidus1967]; needs the monarch's honorific 'Sultan' (FOR THE CULTURES' LANE)"),
  'Village headman': S("the village's head (ra'is, shaykh) is its headman in English (the face prints Sheikh)"),
  'Village reeve': W("the village's own head (shaykh al-qarya, 'the village's elder') is already the headman's and the elder's Sheikh; the elected overseer has no word of its own a table knows; the seam's 'Village overseer' stays"),
  'Town council': N('Town notables', "that world's towns kept no standing council: their notables (a'yan) spoke for them to the governor [map:ayan; lapidus1967]; 'council of notables' is the name of a later age's Ottoman chamber, so not used"),
  'City administration': W("diwan, the bureau of the clerks; English hears a couch"),
  'Village elder': S("shaykh means 'elder' (the face prints Sheikh)"),
  'Mayor and council': N('Mayor and notables', "the town's head (ra'is), chief also of its young men's militia, spoke with its notables (a'yan); 'mayor' is the nearest English and its honorific is ruled; no standing council [map:rais; map:ayan]"),
  'Guild governance': X('no guild ruled a town of that world [shatzmiller1994]'), 'Guild consortium': X('no guild ruled a city of that world [shatzmiller1994]'),
  'Merchant oligarchy': S("merchant notables (profile: civicPattern); 'merchant oligarchy' names the form plainly"),
  'City-state government': S("self-ruling cities under their own lords stood in that world's age of small states; plain"),
  'Democratic assembly': X("no citizens' assembly voted in that world's medieval cities"),
  'Royal seat': S("dar al-mulk, the seat of kingship, is 'royal seat' in plain words"),
  'Town crier': S("the public crier (munadi) of the market; plain"),
  // INFRASTRUCTURE (22)
  'Dwellings (1-8)': S('courtyard houses (profile); plain'), 'Dwellings (5-25)': S('as the rung below'), 'Dwellings (15-100)': S('as the rung below'),
  'Housing (75-650 households)': S('courtyard houses in their quarters (profile); plain'), 'Housing (500-4000 households)': S('as the rung below'), 'Housing (3500+ households)': S('as the rung below'),
  'Water source': S('a well or spring; plain'), 'Multiple water sources': S('wells, springs and fountains; plain'),
  'Aqueduct or water system': R('Water channels and cisterns', "RULED (N-11 point 5); JUDGED RIGHT: 'managed water points' (profile)"),
  'Advanced water infrastructure': N('Great waterworks', "the profile's own word: channels, cisterns, water-wheels and public fountains; 'infrastructure' is a twentieth-century word [oed1927]"),
  'Town hall': N("Governor's hall", "the town's business (taxes, records, petitions) sat in the governor's seat (dar al-imara, 'the house of command'); no commune kept a hall of its own [map:imara; lapidus1967]"),
  'City hall': N("Governor's palace", "a city's governor sat in a palace of his own (dar al-imara, 'the palace of the governor') [map:imara]; the city hall is a commune's house, which that world did not keep"),
  'Palace/government complex': N('Palace', "the ruler's palace held the bureaux (qasr and diwans); 'government complex' is a modern phrase [hourani1991]"),
  'Courthouse': N("Judge's court", AR_COURT),
  'Multiple courthouses': N("Judges' courts", 'as the rung below: several judges sat in a city'),
  'Multiple court buildings': N("Chief judges' courts", "the great capital kept chief judges over the courts (four, one for each school of law, in the later age) [escovitz1984]"),
  'Small prison/stocks': N('Small prison', "that world's lock-up (habs) stood; stocks and pillory SEARCHED AND NOT FOUND as its own; its public shaming paraded the offender (tashhir) [map:tashhir]"),
  'Large prison': S('the prison (sijn); plain'), 'Massive prison': S('as the rung below'),
  'Workhouse': R('Labour house', 'RULED (N-12 point 4 (d)); JUDGED RIGHT'),
  'Sewage system': S('drains and cesspits; plain'),
  'Great library': N('House of knowledge', "that world's great libraries with their scholars were houses of knowledge (dar al-'ilm), as in Cairo from 1005 [map:ilm; halm1997]"),
  // DEFENSE (19)
  'Palisade': S('a stake fence; plain (mud-brick serves where timber is short, a builder\'s matter)'), 'Palisade or earthworks': S('plain'),
  'Town walls': S('plain'), 'City walls and gates': S('controlled gates (profile); plain'), 'Massive walls and fortifications': S('plain'), 'Gates (if walled)': S('plain'),
  'Household levy': S('plain'), 'Citizen militia': S("the town's young men under arms (ahdath) in the larger places; plain"),
  'Town watch': W(AR_SHURTA), 'Professional city watch': W(AR_SHURTA), 'Village watch': S('plain'),
  'Barracks': S('plain'), 'Garrison': S('plain'), 'Multiple garrisons': S('plain'),
  'Citadel': S("the citadel (qal'a) is that world's own house and the profile's own word ('citadels')"),
  'Free company hall': R('Mercenary hall', 'RULED (N-11 point 5); JUDGED RIGHT'),
  'Mercenary quarter': S('plain'), "Veteran's lodge": S('plain'), "Warden's Lodge": S('a warden of the wild; plain'),
  // MAGIC (11), ADVENTURING (6), EXOTIC (7): the game's own
  'Traveling hedge wizard': G("the like there was the charm-writer and the sand-diviner; neither reads plainer than the game's"), 'Hedge wizard': G('as the travelling one'),
  "Wizard's tower": G("the like is the star-gazer's tower; the game's word reads plainer"), "Mages' guild": G('no like'), "Mages' district": G('no like'),
  'Academy of magic': G("no like (the house of knowledge is the library's)"), "Enchanter's shop": G("the talisman-maker is the like; the game's word reads plainer"),
  'Scroll scribe': G("the talisman-writer is the like; 'scroll scribe' reads plainly"), 'Teleportation circle': G('no like'),
  'Healer (divine, 1st level)': G("the game's own; its face's honorific is ruled"), 'Planar embassy': G('no like'),
  "Adventurers' charter hall": G('no like'), "Multiple adventurers' guilds": G('no like'), 'Hireling hall': G('no like'), 'Hired blades': G('no like'),
  'Dungeon delving supply district': G('no like'), "Sage's quarter": G("the scholars' quarter is the like; their own word is a living faith's, and 'sage' reads plainly"),
  'Planar traders': G('no like'), 'Dragon resident': G('no like'), 'Golem workforce': G('no like'), 'Undead labor': G('no like'),
  'Dream parlors (high magic)': G('no like'), 'Airship docking (high magic)': G('no like'), 'Message network (high magic)': G('no like (the pigeon post is the Message loft\'s like)'),
  // CRIMINAL (22)
  'Local fence': S('plain'), 'Fence (word of mouth)': S('plain'), 'Outlaw shelter': S('plain'), 'Bandit affiliate': S('desert and road raiders; plain'),
  'Smuggling waypoint': S('plain'), 'Smuggling operation': S('plain'), 'Smuggling network': S('plain'),
  'Street gang': W("'ayyarun, the town's bands of young men, half gang and half militia; needs a gloss"),
  'Multiple criminal factions': S("rival bands ('Rival gangs', the seam); plain"),
  "Thieves' guild chapter": G("the game's own guild of thieves; no world's word"), "Thieves' guild (powerful)": G("as the chapter"),
  'Front businesses': S('plain'), 'Underground network': S('plain'), 'Underground city': G("the game's own"),
  'Rookery': R('Message loft', 'RULED (N-12 point 4 (d)); JUDGED RIGHT: that world flew a famed pigeon post'),
  'Whisper market': S('plain'), 'Black market': S('plain'), 'Black market bazaar': S("already carries 'bazaar', that world's word in English"),
  'Contract killer': S('plain'), "Assassins' guild": G("the game's own guild (English 'assassin' came from that world, but the guild is the game's)"),
  'Kidnapping ring': S('plain'), 'Human trafficking network': S('plain'),
  // ENTERTAINMENT (16)
  'Village musician': S('plain'), 'Traveling performers': S('storytellers, players and shadow-players on the road; plain'),
  'Theaters': X("no stage of plays in that world's medieval age; its shadow play and storytellers played in the street, the house and the court"),
  'Multiple theaters': X('as the theaters'),
  'Opera house': R('Hall of music', 'RULED (N-11 point 5); JUDGED RIGHT: court music under patronage'),
  'Bardic college': R('College of music', 'RULED (N-11 point 5); JUDGED RIGHT'),
  'Gambling den': S('dice and backgammon (nard); plain'), 'Gambling halls': S('as the den'), 'Gambling district': S('as the den'),
  'Brothel': S('plain'),
  'Brothel (red light district)': N('Brothel quarter', "'red light district' is a phrase of the 1890s [map:redlight]; the tolerated quarter was that world's, taxed and at times shut by its rulers [petry2012]"),
  'Red light district': N('Pleasure quarter', "'red light district' is a phrase of the 1890s [map:redlight]; the larger quarter with its music and shows"),
  'Fighting pits': S('plain'),
  'Gladiatorial school': R('School of arms', 'RULED (N-11 point 5); JUDGED RIGHT: the art of horse and arms (furusiyya)'),
  'Colosseum/arena': R('Great arena', "RULED (N-11 point 5); JUDGED RIGHT: the parade ground's own word (maydan) needs a gloss"),
  'Charlatan fortune tellers': S('sand-diviners and star-readers; plain'),
};

/** The words a NEW name leaves or denies in the house's lines, with the phrase that stands in their place. */
export const LINE_TWINS = Object.freeze({
  arabic: {
    "Lord's reeve": [[/\breeve\b/i, 'overseer']],
    "Lord's steward": [[/\bmanor authority\b/i, "the emir's authority"], [/\bnoble authority\b/i, "the emir's authority"], [/\bthe noble's will\b/i, "the emir's will"], [/\bthe manor's\b/i, "the emir's"], [/\bbound village\b/i, 'village of his grant'], [/\bbound to it\b/i, 'held in his grant']],
    "Lord's appointee": [[/\bnoble authority\b/i, "the emir's authority"], [/\bnoble warrant\b/i, "warrant from the emir"]],
    'Noble governor': [[/\broyal or ducal appointee\b/i, "the sultan's appointee"], [/\bking or duke\b/i, 'the sultan'], [/\bnoble'?s? fief\b/i, "the sultan's charge"], [/\bthe crown or great noble house\b/i, 'the sultan or a great emir'], [/\bNoble administration\b/, "Governor's administration"], [/\bNoble patronage\b/, "The governor's patronage"], [/\bnoble court circles\b/i, "the governor's audience"]],
    'Town council': [[/\bA council of prominent citizens\b/, "The town's notables"], [/\bA loose council of leading citizens\b/, "The town's leading notables"], [/\ban elected council\b/i, 'an elected body'], [/\bcouncil bench\b/i, "notables' sitting"], [/\bMarket charter\b/, 'Market stalls'], [/\bthe charter, rolls, and civic archive\b/i, "the rolls and the town's records"]],
    'Mayor and council': [[/\bCivic council with full administrative apparatus\b/, 'The head of the city and its notables, with the full apparatus of office'], [/\bA civic council\b/, "The city's head and notables,"], [/\bA mayor and council\b/, 'A mayor and the notables'], [/\bagainst magistrate decisions\b/i, "against judges' decisions"]],
    'Town hall': [[/\bbefore a magistrate\b/i, 'before a judge']],
    'City hall': [[/\blower magistrates\b/i, 'lower judges'], [/\bImpressive civic building\b/i, "The governor's palace and its offices"]],
    'Courthouse': [[/\bBorough court\b/i, "The judge's court"], [/\bThe borough's court\b/, "The judge's court"]],
    'Multiple courthouses': [[/\becclesiastical\b/i, 'religious'], [/\bfor the church\b/i, 'for religious law']],
    'Multiple court buildings': [[/\becclesiastical\b/i, 'religious'], [/\blower magistrate courts\b/i, "lower judges' courts"]],
    'Small prison/stocks': [[/\bStocks and pillory\b/i, 'Parading through the streets'], [/\bstocks to shame them\b/i, 'a parade through the streets to shame them']],
    'Advanced water infrastructure': [[/\baqueducts\b/i, 'water channels'], [/\bstandpipes\b/i, 'fountains']],
    'International trade center': [[/\binternational\b/i, 'foreign']],
    'Brothel (red light district)': [[/\bred light\b/i, 'pleasure']],
    'Red light district': [[/\bred light\b/i, 'pleasure']],
  },
});

/** THE FACES. A face whose cell is not listed follows its house: SAME (its title is plain English for that world's
 * keeper), or GAME, NOCOUNTER, STAPLE as its house. @type {Record<string, Record<string, { rule: string, title?: string, honorifics?: string[], why: string }>>} */
const f = (rule, title, honorifics, why) => Object.freeze({ rule, title: title ?? undefined, honorifics: honorifics ?? undefined, why });
const RULED_FACE = (why) => f('RULED', null, null, why);
export const FACES = Object.freeze({
  arabic: {
    'the lanista': f('RULED', 'the master of arms', ['Master of Arms'], 'RULED (N-11 point 5 (a)), with its house, the School of arms; JUDGED RIGHT'),
    'the impresario': f('RULED', 'the master of the hall', ['Master of the Hall'], 'RULED, with its house, the Hall of music; JUDGED RIGHT'),
    'the alewife': f('RULED', 'the date-wine seller', ['Date-Wine Seller'], 'RULED (N-11 point 5 (b)), with its house; JUDGED RIGHT'),
    'the coaching-inn keeper': f('RULED', 'the relay-inn keeper', null, 'RULED, with its house; JUDGED RIGHT'),
    'the doge': f('RULED', 'the first citizen', ['First Citizen'], "RULED (N-11 point 5 (a)): 'doge' is Venice's; JUDGED RIGHT"),
    'the castellan': f('RULED', 'the keeper of the citadel', ['Keeper of the Citadel'], "RULED (N-11 point 5 (a)); JUDGED RIGHT: the citadel's keeper"),
    'the horse-coper': f('RULED', 'the horse-dealer', ['Horse-Dealer'], 'RULED; JUDGED RIGHT'),
    'the hospitaller': f('RULED', null, ['Keeper of the Sick'], "RULED (N-11 point 5 (a)); JUDGED RIGHT (the bimaristan's keeper)"),
    'the musician': f('RULED', null, ['Musician', 'Singer'], 'RULED; JUDGED RIGHT'),
    'the healer': f('RULED', null, ['Healer'], 'RULED; JUDGED RIGHT'),
    'the hedge wizard': f('RULED', null, ['Hedge Wizard'], 'RULED; JUDGED RIGHT'),
    'the steward': f('RULED', null, ['Steward'], "RULED (N-11 point 5 (a)); JUDGED RIGHT; its house becomes the Emir's steward and the title reads true"),
    'the mayor': f('RULED', null, ['Mayor'], "RULED (N-11 point 5 (a)); JUDGED RIGHT as the nearest English for the ra'is; its house becomes Mayor and notables"),
    'the workhouse master': f('RULED', 'the labour-house master', ['Labour-House Master'], 'RULED (N-12 point 4 (d)), with its house'),
    'the rookery boss': f('RULED', 'the loft boss', ['Boss'], 'RULED (N-12 point 4 (d)), with its house'),
    'the abbot': RULED_FACE("RULED (U1): 'the head monk', Head Monk or Head Nun; reads true beside a monastic house (N-12 point 4 (f) answered at its house)"),
    'the senior abbot': RULED_FACE('RULED (U1), as the abbot'),
    'the archdruid': RULED_FACE('RULED (U1): the grove keeper'), 'the grove elder': RULED_FACE('RULED (U1): Elder'),
    'the bishop': RULED_FACE('RULED (CULTURE-TRUE 127): the chief priest'), 'the dean': RULED_FACE('RULED (CULTURE-TRUE 127): the senior priest'),
    'the priest': RULED_FACE("RULED (N-12 point 5 (e)): the living faith's title leaves; the pool's Priest and Priestess print"),
    'the governor': RULED_FACE('RULED (N-12 point 5 (e)): Wali stands, glossed by the role row; its house becomes the Sultan\'s governor'),
    'the garrison commander': RULED_FACE('RULED (N-12 point 5 (e)): Qaid stands'),
    'the headman': RULED_FACE('RULED (N-12 point 5 (e)): Sheikh stands'), 'the eldest': RULED_FACE('RULED: Sheikh stands'), 'the village elder': RULED_FACE('RULED: Sheikh stands'),
    'the miller': f('STAPLE', null, null, "the mill's face by culture is the South Asian builder's (E-150 (b) U6)"),
    "the lord's appointee": f('NEW', "the emir's appointee", ["Lord's Agent"], "with its house, the Emir's appointee; the honorific Lord's Agent is ruled (N-11 point 5 (a)) and reads true"),
    'the first councillor': f('NEW', 'the head of the notables', ['Head of the Notables'], "with its house, the Town notables; the honorific (FOR THE CULTURES' LANE) is the gloss the office table already gives its Ra'is"),
    'the magistrate': f('NEW', 'the judge', ['Judge'], "with its house, the Judge's court: the qadi is 'judge' in English (honorific FOR THE CULTURES' LANE)"),
    'the chief magistrate': f('NEW', 'the chief judge', ['Chief Judge'], "with its houses: the chief qadi (qadi al-qudat) is 'chief judge' in English (honorific FOR THE CULTURES' LANE)"),
    'the monarch': f('NEW', null, ['Sultan'], "the Sultan's governor and the Palace speak of a sultan; the office table's own sovereign word (Sultan, Sultana) is wanted on the monarch's card: FOR THE CULTURES' LANE"),
  },
});

/** Per culture, the house cells. */
export const HOUSES = Object.freeze({ arabic: Object.freeze(ARABIC) });
