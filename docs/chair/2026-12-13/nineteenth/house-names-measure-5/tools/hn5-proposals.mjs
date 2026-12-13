/**
 * hn5-proposals.mjs (HOUSE NAMES MEASURE 5; a measure, it changes nothing under src or tests).
 *
 * THE SECOND PASS OF THE HOUSES' NAMES AS DATA, for the Latin-, the Greek- and the Slavic-inspired cultures (N-18 point
 * 4, N-19 point 11): every one of the catalogue's 282 names beside each culture carries ONE cell, read by `hn5-table.mjs`
 * (which writes TABLE-2.tsv and fails on a gap) and by `hn5-lines.mjs` and `hn5-scan.mjs`. A cell is
 * `{ rule, why, to? }`: `to` is the LABEL form (the seam's `institutionDisplayName` form, keeping a count where the seam
 * keeps one); a cell with no `to` prints today's label. THE BAR (the start file, point 3): the counterpart comes first
 * (N-18 point 4 (c)), in a word a table knows without a gloss; never a living faith's own term; nothing of a later age;
 * a renaming and never a new house. Every source is graded: RECALLED (a work known, by author, title and year), MAP (a
 * search's summary), SEARCHED AND NOT FOUND. Every word is a proposal for the chair's ruling under the owner's veto.
 */

export const CULTURES = Object.freeze(['latin', 'greek', 'slavic']);

/** The verdicts (N-18 point 4 (f); the start file, point 4). */
export const RULES = Object.freeze({
  NEW: "a proposed name: that world's own house, office or place, in a word a table knows (N-18 point 4 (c))",
  RULED: 'a cell the record already rules (N-11 point 5, N-12 point 4): it stands',
  SAME: "that world's own name for it is the plain word",
  NOWORD: "that world had the house; its own name needs a gloss, and plain English says no more than today's name",
  NOCOUNTER: 'that world had no such house; the name stays, since no house is withheld or added (N-12 point 5 (d))',
  GAME: "a house of the game's own and of no world",
  STAPLE: "the staple lane's row, not this reader's",
});

const cell = (rule, why, to) => Object.freeze(to === undefined ? { rule, why } : { rule, why, to });
const NEW = (to, why) => cell('NEW', why, to);
const RULED = (to, why) => cell('RULED', why, to === null ? undefined : to);
const SAME = (why) => cell('SAME', why);
const NOWORD = (why) => cell('NOWORD', why);
const NOCOUNTER = (why) => cell('NOCOUNTER', why);
const GAME = (why) => cell('GAME', why);
const fam = (names, c) => Object.fromEntries(names.map((n) => [n, c]));

const STAPLE_ROWS = fam(['Access to external mill', 'Mill', 'Mills (2-5)', 'Bakers (5-15)'], cell('STAPLE', "the mills and the Bakers are the staple lane's rows (its U5, U6); not read here"));
const N12 = 'N-12 point 4 (a)';

// ---------------------------------------------------------------------------------------------------------------------
// THE LATIN-INSPIRED (`latin`): read as Rome (N-18 point 5 (c); CULTURES MEASURE 4, its (2)), in the game's medieval
// frame, with the game's own gods. The profile: civic squares, councils, magistrates, patrons, lawyers, formal
// priesthoods, civic cult, baths (its keyword `bath`).
// ---------------------------------------------------------------------------------------------------------------------
const R = {
  // the works this culture's reasons cite, each RECALLED (known, not opened this session)
  vitruvius: 'RECALLED: Vitruvius, On Architecture, book 5 (c. 25 BC)',
  lexIrn: 'RECALLED: the Lex Irnitana, ed. J. Gonzalez and M. Crawford, Journal of Roman Studies 76 (1986)',
  frontinus: 'RECALLED: Frontinus, On the Aqueducts of Rome (c. AD 97)',
  dio: 'RECALLED: Cassius Dio, Roman History 55.26 (the watch founded AD 6); P. K. Baillie Reynolds, The Vigiles of Imperial Rome (1926)',
  yegul: 'RECALLED: Fikret Yegul, Baths and Bathing in Classical Antiquity (1992)',
  livy: 'RECALLED: Livy, History of Rome 35.10 (the Emporium, 193 BC)',
  dilke: 'RECALLED: O. A. W. Dilke, The Roman Land Surveyors (1971)',
  suet: 'RECALLED: Suetonius, Claudius 25 (the sick on the island of Aesculapius)',
  taylor: 'RECALLED: Lily Ross Taylor, Roman Voting Assemblies (1966)',
  cicero: 'RECALLED: Cicero, On the Republic (54 to 51 BC)',
  itin: 'RECALLED: the Bordeaux Itinerary (AD 333), its mansiones and mutationes; the Theodosian Code 8.5 (AD 438)',
  waltzing: 'RECALLED: J.-P. Waltzing, Etude historique sur les corporations professionnelles chez les Romains (1895 to 1900)',
  rickman: 'RECALLED: Geoffrey Rickman, Roman Granaries and Store Buildings (1971); The Corn Supply of Ancient Rome (1980)',
  digest: 'RECALLED: the Digest of Justinian (AD 533)',
  columella: 'RECALLED: Columella, On Agriculture 1.8 and 11.1 (c. AD 60)',
  pliny: 'RECALLED: Pliny the Elder, Natural History (AD 77)',
  jones: 'RECALLED: A. H. M. Jones, The Later Roman Empire 284 to 602 (1964)',
};

export const LATIN = Object.freeze({
  // ECONOMY
  ...fam(['Subsistence farming', 'Farmland'], SAME('Rome farmed its own fields (fundus, ager); the plain word is its own')),
  ...fam(['Common grazing land'], NOWORD('ager compascuus, the land grazed in common; plain English says as much')),
  ...fam(['Communal root cellar'], SAME('a shared store under ground is every farming world\'s; Rome had no word of its own for it')),
  ...fam(['Fishing community', "Fisher's landing", 'Fishmonger', 'Fish market'], SAME('fishers, fishmongers and the fish market (forum piscarium) were Rome\'s; the plain words translate them')),
  ...fam(['Shepherd collective', 'Shepherd', 'Dairy farmer', 'Beekeeper', 'Wildfowler', "Woodcutter's camp", 'Charcoal burner', "Hunter's lodge"], SAME('the herdsman, the dairy, the hives, the fowler, the woodcutter, the charcoal burner and the hunter were Rome\'s; the plain words translate its own (pastor, apiarius, auceps, carbonarius, venator)')),
  ...fam(['Peat cutter'], NOCOUNTER('peat is the north\'s fuel; Pliny tells of mud dried for fire as a far people\'s custom (' + R.pliny + ' 16.4); this world burned wood and charcoal')),
  ...fam(['Mine (open cast)', 'Mine', 'Stone quarry', 'Salt works'], SAME('the mine (metallum), the quarry and the salt works (salinae) were Rome\'s; the plain words translate them')),
  ...fam(["Furrier's district"], SAME('the furriers (pelliones) were Rome\'s; the plain word translates them')),
  ...fam(['Periodic market'], SAME('a market held by custom on a set day was Rome\'s (nundinae, mercatus); the plain words say it')),
  ...fam(['Weekly market'], SAME('the seven-day week was Rome\'s by the fourth century; the older eight-day market (nundinae) needs a gloss')),
  ...fam(['Daily markets'], NOWORD('the macellum, the covered provision market of every Roman town; plain "Daily markets" says no less')),
  ...fam(['District markets (5-10)'], NOWORD('Rome\'s specialised markets were fora of their own (forum boarium, forum holitorium: the cattle and the vegetable markets); each name needs a gloss')),
  'Market square': RULED('Forum', `${N12}: the forum was the town's market square. Judged right`),
  'Multiple market squares': RULED('Forums', `${N12}. Judged right`),
  ...fam(['Annual fair', 'Major annual fairs'], SAME('the fair held at a festival (mercatus) was Rome\'s; the plain word translates it')),
  'International trade center': NEW('Emporium', 'Rome\'s own trading quarter for goods from overseas, by the river port, was the Emporium; English has the word. ' + R.livy),
  ...fam(['Merchant guilds (3-8)', 'Merchant guilds (15-40)', 'Merchant guilds (50-100+)'], NOWORD('the collegia of traders (negotiatores) were Rome\'s guilds; "college" now reads as a school, so "guild" says it. ' + R.waltzing)),
  ...fam(['Money changers', 'Banking houses', 'Banking district'], SAME('the money changers (nummularii) and bankers (argentarii) kept tables on the forum; the plain words translate them')),
  ...fam(['Pawnbroker'], SAME('lending on a pledge (pignus) was Rome\'s; the plain word says it')),
  ...fam(['Wayside inn', "Travelers' inn", 'Inn (multiple)', 'Inns and taverns (district)'], SAME('the inn by the road (caupona, stabulum) and the tavern (taberna, the word "tavern" itself) were Rome\'s')),
  'Alehouse': RULED('Wine house', `${N12}: this world drinks wine. Judged right`),
  'Ale house': RULED('Wine house', `${N12}. Judged right`),
  ...fam(['Taverns (5-20)'], SAME('"tavern" is Rome\'s own word (taberna)')),
  'Coaching inn': NEW('Relay inn', 'the mansio of the state post: lodging and fresh horses on the great roads; the coaching inn\'s scheduled coach is a later age\'s (the five\'s word, N-11 point 5 (a)). ' + R.itin),
  ...fam(['Caravanserai'], NOWORD('the desert roads had walled watering stations (hydreumata) that need a gloss; "caravanserai" is the word a table knows for the thing')),
  ...fam(['Waystation', "Caravaneer's post", "Caravan masters' exchange"], SAME('the road station (statio) and the desert caravans (Palmyra\'s) were this world\'s; the plain words translate them')),
  ...fam(["Carriers' hiring hall", "Carriers' guild"], SAME('the carters and muleteers (muliones) and their collegia were Rome\'s; the plain words translate them')),
  ...fam(['Pack animal trader'], SAME('the dealer in mules and horses was Rome\'s; the plain word says it')),
  ...fam(['Stable yard', 'Stable master', 'Stable district'], SAME('"stable" is Rome\'s own word (stabulum)')),
  ...fam(['Beast trainers'], SAME('trainers of beasts were Rome\'s; the plain word says it')),
  ...fam(['Post relay station'], NOWORD('the cursus publicus, the state post, and its mutatio where horses were changed; both need a gloss. ' + R.itin)),
  ...fam(['River ferry', 'River boatyard', 'Shipyard', 'Docks/port facilities', "Harbour master's office", 'Toll bridge'], SAME('the ferry, the boatyard, the shipyard (navalia), the port and its master, and the toll at a bridge (portorium) were Rome\'s; the plain words translate them')),
  ...fam(['Barge and river transport company'], NOWORD('the bargemen\'s corporations (the caudicarii of the Tiber, the nautae of the rivers of Gaul) need a gloss; plain English says no more. ' + R.waltzing)),
  ...fam(['Customs house'], NOWORD('the customs post (statio portorii) of the tax farmers (publicani); "publican" now reads as a keeper of a public house. ' + R.jones)),
  ...fam(['Town granary', 'City granaries'], SAME('"granary" is Rome\'s own word (granarium); the horrea held its grain. ' + R.rickman)),
  ...fam(['State granary complex'], NOWORD('the annona, the state\'s grain supply and its horrea under a prefect; both need a gloss. ' + R.rickman)),
  ...fam(['Merchant warehouses', 'Warehouse district'], SAME('the horrea were warehouses; the plain word translates them. ' + R.rickman)),
  'Public bathhouse': NEW('Public baths', 'the public baths (balneae, thermae) were the Roman town\'s own house and English calls them so; the profile\'s keyword `bath`. ' + R.yegul),
  ...fam(['Slave market', 'Slave market district'], SAME('the sale of slaves under the aediles\' rules was Rome\'s; the plain words say it')),
  ...fam(['Auction house'], SAME('"auction" is Rome\'s own word (auctio)')),
  ...fam(['Assay office'], SAME('the testing of coin and metal (probatio) was Rome\'s; the plain word says it')),
  ...fam(['Mint', 'Mint (official)'], SAME('"mint" is Rome\'s own word (Moneta)')),
  ...fam(['Listening post', "Chroniclers' exchange"], GAME('the game\'s own house of road news; Rome had couriers and informers but no such licensed house; the plain name reads true')),
  // CRAFTS
  ...STAPLE_ROWS,
  ...fam(['Maltster', 'Brewer', 'Brewery'], NOCOUNTER('this world drinks wine; beer and its malt were the northern provinces\' (' + R.pliny + ' 22.164)')),
  ...fam(['Resident smith (part-time)', 'Blacksmith', 'Blacksmiths (3-10)', 'Specialized metalworkers', 'Jeweller', 'Smelter'], SAME('the smith (faber ferrarius), the armourer, the goldsmith and the smelter were Rome\'s; the plain words translate them')),
  ...fam(['Luxury goods quarter'], SAME('silks and spices were sold in Rome\'s own streets of luxury; the plain words say it')),
  ...fam(['Carpenter (part-time)', 'Carpenter', 'Carpenters (5-15)', 'Thatcher', 'Cooper', 'Woodcarver', 'Sawmill', 'Sawmill (commercial)'], SAME('the carpenter (faber tignarius), the thatcher, the cooper (cuparius, from cupa, a cask), the carver and the water-driven saw were Rome\'s; the plain words translate them')),
  ...fam(['Apothecary', 'Apothecary (established)', 'Apothecary district'], SAME('the seller of drugs (pharmacopola, seplasiarius) was Rome\'s; "apothecary" is the plain word')),
  ...fam(['Bowyer & fletcher', 'Bowyers & fletchers (guild)'], SAME('the bowmaker (arcuarius) and the arrowmaker were Rome\'s; the plain words translate them')),
  ...fam(['Vintner'], SAME('the wine merchant (vinarius) was Rome\'s, its wine the grape\'s')),
  ...fam(['Tannery', 'Tanners', 'Tanner (established)', 'Fuller', 'Dyer', 'Weavers/Textile workers'], SAME('the tanner (coriarius), the fuller (fullo, the word "fuller" itself), the dyer and the weaver were Rome\'s')),
  ...fam(['Potter', 'Brickmaker'], SAME('the potter (figulus) and the brickyards (figlinae) were Rome\'s; the plain words translate them')),
  ...fam(['Cobbler', "Cobbler's guild", 'Tailor', "Tailor's guild"], SAME('the shoemaker (sutor) and the garment maker and their collegia were Rome\'s; the plain words translate them')),
  ...fam(['Butchers (3-8)'], SAME('the butchers (lanii) of the meat market were Rome\'s; the plain word translates them')),
  ...fam(['Chandler', 'Glassblower', 'Glassmakers', 'Ropemaker', 'Midwife', 'Village scribe'], SAME('the candle maker (candelarius), the glassblower (blowing glass was Rome\'s own art), the ropemaker, the midwife (obstetrix) and the scribe (scriba) were Rome\'s')),
  ...fam(['Printing house'], NOCOUNTER('Rome had no press; its books were copied by hand in the booksellers\' shops')),
  "Cartographer's workshop": NEW("Surveyor's workshop", 'the land surveyors (agrimensores) were Rome\'s makers of maps and plans of land; "cartographer" is a word of the nineteenth century. ' + R.dilke),
  "Cartographer's guild": NEW("Surveyors' guild", 'as the rung below: the surveyors were a recognised profession with a body of their own. ' + R.dilke),
  ...fam(['Craft guilds (5-15)', 'Craft guilds (30-80)', 'Craft guilds (100-150+)'], NOWORD('the collegia of craftsmen were Rome\'s guilds; "college" now reads as a school, so "guild" says it. ' + R.waltzing)),
  ...fam(['Alchemist shop', 'Alchemist quarter'], GAME('the maker of potions is the game\'s own; "alchemy" is a later age\'s word, but no plain word of this world says it better')),
  // RELIGIOUS
  ...fam(['Wayside shrine'], SAME('the roadside and crossroads shrine (sacellum, compitum) was Rome\'s; "wayside shrine" translates it')),
  'Access to parish church': RULED('Access to a temple', `${N12}: the house of a god is a temple in this world. Judged right`),
  'Parish church': RULED('Temple', `${N12}. Judged right`),
  'Parish churches (2-5)': RULED('Temples (2-5)', `${N12}. Judged right`),
  'Parish churches (10-30)': RULED('Temples (10-30)', `${N12}. Judged right`),
  'Parish churches (50-100+)': RULED('Temples (50-100+)', `${N12}. Judged right`),
  ...fam(['Burial ground', 'Graveyard', 'Parish burial grounds', 'Cemetery network'], SAME('Rome buried and burned its dead outside the settlement, its tombs along the roads beyond the gates; the plain words say it ("Necropolis" reads as a city of the undead at a gaming table)')),
  'Burial grounds and charnel house': RULED('Great burial grounds', `${N12}: no charnel house in this world. Judged right`),
  ...fam(['Priest (resident)'], SAME('the priest of a temple (sacerdos) was Rome\'s; the plain word translates it')),
  ...fam(['Monastery or friary', 'Multiple monasteries', 'Major monasteries (5-10)'], NOCOUNTER('Rome kept no monks: its religious life ran through priestly colleges and brotherhoods (sodalitates) who did not live apart, and the nearest, the house of the Vestals, kept no school or hospital (the monastery\'s family, the start file (f)); the seam\'s "Monastic house" stays')),
  'Cathedral (10,000+ only)': RULED(null, `${N12}: "Great temple" as today. Judged right: the Capitol (Capitolium) was each Roman city\'s great temple, but "Capitol" now reads as a house of government`),
  'Great cathedral': RULED(null, `${N12}: "Grand temple" as today. Judged right`),
  'Small hospital': NEW('Healing temple', 'Rome\'s house for the sick poor was the healing god\'s temple, where the sick lay to be cured (the island of Aesculapius in Rome); the hospital for the poor came later, with the church. ' + R.suet),
  'Major hospital': NEW('Great healing temple', 'as the rung below; the great healing sanctuaries kept beds, physicians and the teaching of medicine (Galen trained at Pergamon\'s). ' + R.suet),
  'Hospital network': NEW('Healing temples', 'as the rungs below, many in the districts of a great city. ' + R.suet),
  ...fam(['Almshouse'], NOCOUNTER('Rome kept no house for the destitute: its poor lived on the grain dole and a patron\'s gifts; the house for the poor came with the church')),
  ...fam(['Foundling home'], NOCOUNTER('Rome kept no house for abandoned infants: it exposed them, and its alimenta fed poor children at home')),
  'Druid Circle': RULED('Grove Circle', `${N12}: the druid is the Celtic world's. Judged right`),
  ...fam(['Elder Grove Council'], GAME('a council of druids is the game\'s own; "Elder Grove Council" carries no one world\'s word and reads true beside Rome\'s sacred groves (luci)')),
  // GOVERNMENT
  ...fam(['Informal elder consensus', 'Village elder'], SAME('the elders of a village deciding together are every world\'s; Rome\'s word (seniores) is the plain word')),
  ...fam(['Head-of-household consensus', 'Household elder'], SAME('the head of a household is Rome\'s own paterfamilias, in plain English')),
  "Lord's reeve": NOWORD('the vilicus, the overseer an absent owner set over his estate, a slave or a freedman; the seam\'s "Lord\'s overseer" says it. ' + R.columella),
  "Lord's steward": SAME('the owner\'s agent over his lands (procurator, actor) is a steward in plain English. ' + R.columella),
  "Lord's appointee": NOWORD('the procurator, a lord\'s agent who governed for him (the culture\'s office table: Procurator); the word needs a gloss at most tables'),
  'Noble governor': SAME('Rome\'s governors (praeses, rector) were the ruler\'s appointees; "governor" translates them, and the culture\'s office table names the rank (Legate, Proconsul)'),
  ...fam(['Village headman'], SAME('a respected head of a village, unappointed, is every world\'s; the plain word says it')),
  'Village reeve': NOWORD('the magister vici, the village\'s yearly elected master; the seam\'s "Village overseer" says as much'),
  ...fam(['Town council'], SAME('the town\'s council of decurions (ordo decurionum) is a town council in plain English. ' + R.lexIrn)),
  ...fam(['City administration'], SAME('the magistrates\' clerks and attendants (scribae, apparitores) were Rome\'s; the plain words say it')),
  'Mayor and council': NEW('Magistrates and council', 'a Roman town was governed by its yearly magistrates (duoviri) with its council of decurions; it had no mayor. ' + R.lexIrn),
  ...fam(['Guild governance', 'Guild consortium'], NOWORD('the collegia did not rule Rome\'s towns, but the profile\'s "legal corporations compete through offices"; "guild" is the plain word for them')),
  ...fam(['Merchant oligarchy'], SAME('rule by rich families is every world\'s; the plain word says it')),
  'City-state government': NEW('Republic', 'a city that governs itself with no higher lord is Rome\'s own res publica, a word every table knows. ' + R.cicero),
  'Democratic assembly': NEW("People's assembly", 'Rome\'s citizens voted in their own assemblies (comitia, the plebs\' council); "democratic" is the Greek world\'s word. ' + R.taylor),
  'Royal seat': SAME('the seat of the crown reads true beside the culture\'s own sovereigns (a Rex in a city, an Imperator in a metropolis); Rome\'s own word for it, the Palatium, is the palace\'s'),
  ...fam(['Town crier'], SAME('the crier (praeco) who cried the news in the forum was Rome\'s; the plain word translates him')),
  // INFRASTRUCTURE
  ...fam(['Dwellings (1-8)', 'Dwellings (5-25)', 'Dwellings (15-100)', 'Water source', 'Multiple water sources', 'Sewage system'], SAME('dwellings, wells, springs, fountains and the sewers (cloacae) were Rome\'s; the plain words translate them')),
  ...fam(['Housing (75-650 households)', 'Housing (500-4000 households)', 'Housing (3500+ households)'], NOWORD('a Roman town was counted in houses and blocks of flats (domus, insulae); both need a gloss, and "Housing" covers both')),
  'Aqueduct or water system': NEW('Aqueduct', 'the aqueduct is Rome\'s own work and its own word; "or water system" is the hedge of other worlds. ' + R.frontinus),
  'Advanced water infrastructure': NEW('Aqueducts', 'as the rung below: several aqueducts, cisterns and fountains, as the house\'s own line says. ' + R.frontinus),
  'Town hall': NEW('Council hall', 'the Roman town\'s council met in its own house on the forum (curia); "curia" needs a gloss and "council house" reads as public housing at some tables. ' + R.vitruvius),
  'City hall': NEW('Great council hall', 'as the rung below, for a city. ' + R.vitruvius),
  'Palace/government complex': NEW('Palace', 'the word is Rome\'s own: the Palatium on the Palatine hill, where the ruler\'s house and its bureaux stood; "government complex" is a later age\'s'),
  ...fam(['Courthouse', 'Multiple courthouses', 'Multiple court buildings'], NOWORD('Rome\'s courts sat in the basilica on the forum, a word that now reads as a church; "courthouse" says it. ' + R.vitruvius)),
  ...fam(['Small prison/stocks', 'Large prison', 'Massive prison'], SAME('the prison (carcer) was Rome\'s, though its law held a prison for custody and not for punishment (' + R.digest + ' 48.19.8.9); the plain words translate it')),
  'Workhouse': RULED(null, 'N-12 point 4 (d): the six keep "Workhouse". JUDGED WRONG FOR THIS WORLD: the workhouse is one country\'s poor-law house of a later age, and Rome had none; the five\'s "Labour house" would read as true here'),
  ...fam(['Great library'], SAME('the public library (bibliotheca) was Rome\'s; the plain word translates it')),
  // DEFENSE
  ...fam(['Palisade', 'Palisade or earthworks', 'Town walls', 'City walls and gates', 'Massive walls and fortifications', 'Gates (if walled)'], SAME('the stakes and rampart (vallum), the walls (murus) and the gates (portae) were Rome\'s; the plain words translate them')),
  ...fam(['Household levy', 'Citizen militia', 'Town watch', 'Village watch'], SAME('the levy (dilectus), the citizen under arms and the town\'s night watch were Rome\'s; the plain words translate them')),
  'Professional city watch': NEW('Cohorts of the watch', 'Rome\'s paid city watch was the cohorts of the vigiles, each under a tribune and all under a prefect, as the culture\'s honorifics already print (Tribune, Prefect). ' + R.dio),
  ...fam(['Barracks', 'Garrison', 'Multiple garrisons', 'Citadel'], SAME('the barracks (castra), the garrison (praesidium) and the citadel (arx) were Rome\'s; the plain words translate them')),
  'Free company hall': NEW('Mercenary hall', 'the free company is fourteenth-century Europe\'s; this world hired soldiers for pay (mercennarii); the five\'s word (N-11 point 5 (a))'),
  ...fam(['Mercenary quarter'], SAME('soldiers hired for pay (mercennarii) were this world\'s; the plain word translates them')),
  ...fam(["Veteran's lodge"], SAME('"veteran" is Rome\'s own word (veteranus)')),
  ...fam(["Warden's Lodge"], GAME('a ranger\'s lodge that watches for beasts is the game\'s own; Rome\'s keeper of woods (saltuarius) needs a gloss and watched for no beasts')),
  // MAGIC, ADVENTURING, EXOTIC: the game's own
  ...fam(['Traveling hedge wizard', 'Hedge wizard', "Wizard's tower", "Mages' guild", "Mages' district", 'Academy of magic', "Enchanter's shop", 'Scroll scribe', 'Teleportation circle', 'Healer (divine, 1st level)', 'Planar embassy'], GAME('the game\'s own magic; Rome\'s diviners and magi need a gloss and say no more ("mage" is its own magus, and its books were scrolls)')),
  ...fam(["Adventurers' charter hall", "Multiple adventurers' guilds", 'Hireling hall', 'Hired blades', 'Dungeon delving supply district', "Sage's quarter"], GAME('the game\'s own adventuring; no word of this world says it better')),
  ...fam(['Planar traders', 'Dragon resident', 'Golem workforce', 'Undead labor', 'Dream parlors (high magic)', 'Airship docking (high magic)', 'Message network (high magic)'], GAME('the game\'s own wonders; no word of this world says them better')),
  // CRIMINAL
  ...fam(['Local fence', 'Fence (word of mouth)', 'Outlaw shelter', 'Bandit affiliate', 'Smuggling waypoint', 'Smuggling operation', 'Smuggling network', 'Street gang', 'Multiple criminal factions', 'Front businesses', 'Underground network', 'Black market', 'Black market bazaar', 'Contract killer', 'Human trafficking network'], SAME('the receiver of stolen goods, the bandits (latrones), the smugglers, the street gangs and the dagger-men (sicarii) were Rome\'s; the plain words say them ("bazaar" is general English here)')),
  ...fam(['Kidnapping ring'], NOWORD('the plagiarii, who seized the free and sold them as slaves, Rome\'s own crime (plagium, ' + R.digest + ' 48.15); the word now means another thing in English')),
  ...fam(["Thieves' guild chapter", "Thieves' guild (powerful)", "Assassins' guild", 'Underground city', 'Whisper market'], GAME('the game\'s own houses of crime; no word of this world says them better')),
  'Rookery': RULED(null, 'N-12 point 4 (d): the six keep "Rookery". JUDGED WRONG FOR THIS WORLD: the word is English (a colony of rooks, and a slum\'s slang); Rome sent messages by pigeons from its dovecotes (' + R.pliny + ' 10.110); the five\'s "Message loft" would read true'),
  // ENTERTAINMENT
  ...fam(['Village musician', 'Traveling performers', 'Theaters', 'Multiple theaters'], SAME('the piper (tibicen), the mimes and acrobats, and the theatre (theatrum, its own word) were Rome\'s')),
  'Opera house': NEW('Hall of music', 'opera is a later age\'s (Italy, about 1600); Rome\'s roofed hall for music and recitation was the odeum, a word that reads as a cinema at many tables; the five\'s word (N-12 point 4 (d))'),
  'Bardic college': RULED('College of music', `${N12}: the bard is the Celtic world's. Judged right`),
  ...fam(['Gambling den', 'Gambling halls', 'Gambling district', 'Brothel', 'Fighting pits', 'Charlatan fortune tellers'], SAME('dice (alea), the brothel (lupanar), the fights and the street diviners were Rome\'s; the plain words say them')),
  'Brothel (red light district)': NEW('Brothels', 'the brothels (lupanaria) of a city; "red light district" is a phrase of the late nineteenth century (N-20 point 11 (f))'),
  'Red light district': NEW('Brothel quarter', 'the quarter of brothels (Rome\'s Subura was one); "red light district" is a phrase of the late nineteenth century (N-20 point 11 (f))'),
  'Gladiatorial school': RULED(null, `${N12}: as today, its own (the ludus). Judged right`),
  'Colosseum/arena': RULED(null, `${N12}: as today, its own. JUDGED PARTLY WRONG: "Colosseum" is one building's later byname (the Flavian amphitheatre in Rome); this world's own word for every such house is "Amphitheatre", which a table knows`),
});

// ---------------------------------------------------------------------------------------------------------------------
// THE GREEK-INSPIRED (`greek`): read as the polis its profile evokes (an agora at the centre, stoas, a fortified high
// precinct, assemblies, magistrates, councils, sanctuaries, oracles, mystery associations, citizen levies), in the
// game's medieval frame, with the game's own gods. The name forms give the great the medieval Greek empire's houses
// (N-18 point 5 (c)); a house is read in the profile's age, the polis, and the Hellenistic kingdoms where the polis has
// no house of the kind.
// ---------------------------------------------------------------------------------------------------------------------
const G = {
  hansen: 'RECALLED: M. H. Hansen, Polis: An Introduction to the Ancient Greek City-State (2006)',
  athpol: 'RECALLED: Aristotle, The Constitution of the Athenians (c. 330 BC)',
  rhodes: 'RECALLED: P. J. Rhodes, The Athenian Boule (1972)',
  miller: 'RECALLED: Stephen G. Miller, The Prytaneion: Its Function and Architectural Form (1978)',
  whitehead: 'RECALLED: David Whitehead, The Demes of Attica (1986)',
  edelstein: 'RECALLED: Emma J. and Ludwig Edelstein, Asclepius: Collection and Interpretation of the Testimonies (1945)',
  herod: 'RECALLED: Herodotus, Histories 8.98 (the mounted relay of the Persian road the Greeks described)',
  xen: 'RECALLED: Xenophon, Anabasis (c. 370 BC), the Ten Thousand hired for pay; Hellenica 5.1.21 (the Deigma of the Piraeus emporion)',
  nielsen: 'RECALLED: Inge Nielsen, Hellenistic Palaces (1994)',
  plut: 'RECALLED: Plutarch, Pericles 13 (the Odeion built for the contests of music)',
  thuc: 'RECALLED: Thucydides 2.65 (Pericles, "the first citizen")',
  aelian: 'RECALLED: Aelian, Historical Miscellany 9.2 (a victor\'s news sent home by pigeon)',
  lysias: 'RECALLED: Lysias 24, For the Disabled Man (the polis\'s daily obol to the disabled)',
  garnsey: 'RECALLED: Peter Garnsey, Famine and Food Supply in the Graeco-Roman World (1988)',
  wycherley: 'RECALLED: R. E. Wycherley, How the Greeks Built Cities (2nd ed. 1962)',
};

export const GREEK = Object.freeze({
  // ECONOMY
  ...fam(['Subsistence farming', 'Farmland', 'Common grazing land', 'Communal root cellar'], SAME('the farmer\'s plot (kleros), the common pasture and the store under ground were the polis\'s countryside; the plain words translate them')),
  ...fam(['Fishing community', "Fisher's landing", 'Fishmonger', 'Fish market'], SAME('the fishers and the fish market of the agora (its fishmongers, ichthyopolai) were the polis\'s; the plain words translate them')),
  ...fam(['Shepherd collective', 'Shepherd', 'Dairy farmer', 'Beekeeper', 'Wildfowler', "Woodcutter's camp", 'Charcoal burner', "Hunter's lodge"], SAME('the shepherd, the cheese-maker, the beekeeper (Hymettus\'s honey), the fowler, the woodcutter, the charcoal burners (Acharnae\'s) and the hunter were the polis\'s; the plain words translate them')),
  ...fam(['Peat cutter'], NOCOUNTER('peat is the north\'s fuel; the polis burned wood and charcoal')),
  ...fam(['Mine (open cast)', 'Mine', 'Stone quarry', 'Salt works'], SAME('the mines (Laurion\'s silver), the marble quarries and the salt pans were the polis\'s; the plain words translate them')),
  ...fam(["Furrier's district"], SAME('the dealers in skins were the polis\'s; the plain word says it')),
  ...fam(['Periodic market', 'Weekly market', 'Daily markets', 'District markets (5-10)'], SAME('the agora\'s daily market, its market days and its sections by goods (the fish, the cheese, the women\'s market) were the polis\'s; the plain words translate them. ' + G.wycherley)),
  'Market square': RULED('Agora', `${N12}: the profile's own "agora at the centre". Judged right`),
  'Multiple market squares': RULED('Agoras', `${N12}. Judged right`),
  ...fam(['Annual fair', 'Major annual fairs'], SAME('the fair held at a festival (panegyris) was the Greek world\'s; "fair" translates it')),
  'International trade center': NEW('Emporium', 'the polis traded with the world at its emporion, the port\'s trading quarter (the Piraeus\'s, with its hall of samples, the Deigma); English has the word. ' + G.xen),
  ...fam(['Merchant guilds (3-8)', 'Merchant guilds (15-40)', 'Merchant guilds (50-100+)'], SAME('the merchants\' and shippers\' associations (koina of emporoi and naukleroi) were the Greek world\'s; "guild" is the plain word, as the profile\'s "associations"')),
  ...fam(['Money changers', 'Banking houses', 'Banking district'], SAME('the bankers at their tables (trapezitai, from trapeza, the table) changed money and lent on the agora; the plain words translate them')),
  ...fam(['Pawnbroker'], SAME('lending on a pledge was the polis\'s; the plain word says it')),
  ...fam(['Wayside inn', "Travelers' inn", 'Inn (multiple)', 'Inns and taverns (district)', 'Taverns (5-20)'], SAME('the inn (pandokeion) and the wine shop (kapeleion) were the polis\'s; the plain words translate them')),
  'Alehouse': RULED('Wine house', `${N12}: this world drinks wine. Judged right`),
  'Ale house': RULED('Wine house', `${N12}. Judged right`),
  'Coaching inn': NEW('Relay inn', 'the coach is a later age\'s; the Greek world knew the post road\'s relay of fresh horses (the Persian road\'s stations it described, the Hellenistic kings\' post); the five\'s word. ' + G.herod),
  ...fam(['Caravanserai'], NOWORD('the merchants\' lodging of the Greek east (pandokeion) needs a gloss as a desert house; "caravanserai" is the word a table knows for the thing')),
  ...fam(['Waystation', "Caravaneer's post", "Caravan masters' exchange"], SAME('the road station and the caravans of the Hellenistic east were this world\'s; the plain words translate them')),
  ...fam(["Carriers' hiring hall", "Carriers' guild", 'Pack animal trader', 'Stable yard', 'Stable master', 'Stable district', 'Beast trainers'], SAME('the muleteers and carriers, the dealers in mules and horses, the stables and the trainers were the polis\'s; the plain words translate them')),
  ...fam(['Post relay station'], NOWORD('the royal post of the Hellenistic kings (attested in Egypt\'s papyri) and the Persian angareion need a gloss; plain English says no more')),
  ...fam(['River ferry', 'River boatyard', 'Shipyard', 'Barge and river transport company', 'Docks/port facilities', 'Toll bridge'], SAME('the ferry, the boatyards, the ship sheds (neoria), the river boats, the harbour (limen) and the toll were the polis\'s; the plain words translate them')),
  ...fam(["Harbour master's office"], SAME('the harbour master (limenarches) is the Greek world\'s own office, in plain English')),
  ...fam(['Customs house'], NOWORD('the toll house (telonion) of the tax farmers (telonai), as the profile\'s "tax-farming offices"; both need a gloss')),
  ...fam(['Town granary', 'City granaries'], SAME('the city\'s grain stores and their guardians (sitophylakes) were the polis\'s; the plain words translate them. ' + G.garnsey)),
  ...fam(['State granary complex'], NOWORD('the sitonia, the city\'s fund and office for buying grain, needs a gloss; plain English says no more. ' + G.garnsey)),
  ...fam(['Merchant warehouses', 'Warehouse district'], SAME('the storehouses (apothekai) of the port were the polis\'s; the plain words translate them')),
  ...fam(['Public bathhouse'], SAME('the public bathhouse (balaneion), with its tubs and heated water, was the polis\'s own house; the plain word translates it')),
  ...fam(['Slave market', 'Slave market district'], SAME('the sale of slaves in the agora (its "ring") was the polis\'s; the plain words say it')),
  ...fam(['Auction house'], SAME('the public sale by the crier was the polis\'s; the plain word says it')),
  ...fam(['Assay office'], SAME('the testing of coin by the city\'s tester (dokimastes, by the law of 375 BC) was the polis\'s; the plain word says it')),
  ...fam(['Mint', 'Mint (official)'], SAME('every polis struck its own coin; "mint" is the plain word')),
  ...fam(['Listening post', "Chroniclers' exchange"], GAME('the game\'s own house of road news; the polis had heralds and informers but no such licensed house; the plain name reads true')),
  // CRAFTS
  ...STAPLE_ROWS,
  ...fam(['Maltster', 'Brewer', 'Brewery'], NOCOUNTER('this world drinks wine; beer was the Thracians\' and the Egyptians\' drink')),
  ...fam(['Cooper'], NOCOUNTER('the Greek world kept its wine and oil in clay jars (amphorae, pithoi); the barrel was the Gauls\'')),
  ...fam(['Resident smith (part-time)', 'Blacksmith', 'Blacksmiths (3-10)', 'Specialized metalworkers', 'Jeweller', 'Smelter'], SAME('the smith (chalkeus), the armourer, the goldsmith and the smelter were the polis\'s; the plain words translate them')),
  ...fam(['Luxury goods quarter'], SAME('luxuries from the east sold in the city\'s market were the polis\'s; the plain words say it')),
  ...fam(['Carpenter (part-time)', 'Carpenter', 'Carpenters (5-15)', 'Thatcher', 'Woodcarver', 'Sawmill', 'Sawmill (commercial)'], SAME('the carpenter (tekton), the thatcher, the carver and the water-driven saw (Hierapolis\'s, in the Greek east) were this world\'s; the plain words translate them')),
  ...fam(['Apothecary', 'Apothecary (established)', 'Apothecary district'], SAME('the seller of drugs (pharmakopoles) was the polis\'s, and "apothecary" is itself a Greek word (apotheke)')),
  ...fam(['Bowyer & fletcher', 'Bowyers & fletchers (guild)'], SAME('the bowmaker and the arrowmaker were the Greek world\'s (its archers, Cretan and Scythian); the plain words translate them')),
  ...fam(['Vintner'], SAME('the wine merchant was the polis\'s, its wine the grape\'s')),
  ...fam(['Tannery', 'Tanners', 'Tanner (established)', 'Fuller', 'Dyer', 'Weavers/Textile workers', 'Potter', 'Brickmaker'], SAME('the tanner (Cleon\'s trade), the fuller (knapheus), the dyer, the weaver, the potter (kerameus, the word "ceramic" itself) and the brickmaker were the polis\'s')),
  ...fam(['Cobbler', "Cobbler's guild", 'Tailor', "Tailor's guild", 'Butchers (3-8)'], SAME('the shoemaker (skytotomos), the garment maker and the butcher (mageiros) and their associations were the polis\'s; the plain words translate them')),
  ...fam(['Chandler', 'Glassblower', 'Glassmakers', 'Ropemaker', 'Midwife', 'Village scribe'], SAME('the candle and lamp makers, the glassworkers of the Hellenistic east, the ropemaker, the midwife (maia) and the scribe (grammateus) were this world\'s')),
  ...fam(['Printing house'], NOCOUNTER('the Greek world had no press; its books were copied by hand')),
  ...fam(["Cartographer's workshop", "Cartographer's guild"], SAME('the Greek world drew its maps (Anaximander, Eratosthenes, Ptolemy), but its own word, "geographer", now names a scholar and not a seller of road maps; the plain word for the craft stands')),
  ...fam(['Craft guilds (5-15)', 'Craft guilds (30-80)', 'Craft guilds (100-150+)'], SAME('the craftsmen\'s associations (koina, synergasiai) were the Greek world\'s, and "guild" is their plain word, as the profile\'s "associations"')),
  ...fam(['Alchemist shop', 'Alchemist quarter'], GAME('the maker of potions is the game\'s own (alchemy\'s first books were written in Greek in Egypt, a later age\'s); no plain word says it better')),
  // RELIGIOUS
  ...fam(['Wayside shrine'], SAME('the shrine at the roadside and the crossroads was the polis\'s; "wayside shrine" translates it')),
  'Access to parish church': RULED('Access to a temple', `${N12}: sanctuaries and patron cults; the house of a god is a temple. Judged right`),
  'Parish church': RULED('Temple', `${N12}. Judged right`),
  'Parish churches (2-5)': RULED('Temples (2-5)', `${N12}. Judged right`),
  'Parish churches (10-30)': RULED('Temples (10-30)', `${N12}. Judged right`),
  'Parish churches (50-100+)': RULED('Temples (50-100+)', `${N12}. Judged right`),
  ...fam(['Burial ground', 'Graveyard', 'Parish burial grounds', 'Cemetery network'], SAME('the polis buried and burned its dead outside the walls, along the roads beyond the gates (Athens\'s Kerameikos); the plain words say it ("cemetery" is a Greek word)')),
  'Burial grounds and charnel house': RULED('Great burial grounds', `${N12}: the polis stacked no bones in a charnel house. Judged right (the lifting of bones into an ossuary is a living faith's later rite in that land)`),
  ...fam(['Priest (resident)'], SAME('the priest of a temple (hiereus) was the polis\'s; the plain word translates it')),
  ...fam(['Monastery or friary', 'Multiple monasteries', 'Major monasteries (5-10)'], NOCOUNTER('the polis kept no monks: its religious life ran through civic priesthoods, sanctuaries and mystery associations (thiasoi) who did not live apart (the monastery\'s family, the start file (f)); the words "monastery" and "monk" are Greek, of the later empire, and the seam\'s "Monastic house" stays')),
  'Cathedral (10,000+ only)': RULED(null, `${N12}: "Great temple" as today. Judged right`),
  'Great cathedral': RULED(null, `${N12}: "Grand temple" as today. Judged right`),
  'Small hospital': NEW('Healing temple', 'the polis\'s house for the sick was the healing god\'s sanctuary (the Asklepieion), where the sick slept to be cured; the hospital for the poor came later, with the church. ' + G.edelstein),
  'Major hospital': NEW('Great healing temple', 'as the rung below: the great sanctuaries (Epidaurus, Kos, Pergamon) kept beds, physicians and the teaching of medicine. ' + G.edelstein),
  'Hospital network': NEW('Healing temples', 'as the rungs below, many in the districts of a great city. ' + G.edelstein),
  ...fam(['Almshouse'], NOCOUNTER('the polis kept no house for the destitute: it paid its disabled a daily obol at home. ' + G.lysias)),
  ...fam(['Foundling home'], NOCOUNTER('the polis kept no house for abandoned infants; it exposed them')),
  'Druid Circle': RULED('Grove Circle', `${N12}: the druid is the Celtic world's. Judged right`),
  ...fam(['Elder Grove Council'], GAME('a council of druids is the game\'s own; "Elder Grove Council" carries no one world\'s word and reads true beside the polis\'s sacred groves (alsos)')),
  // GOVERNMENT
  ...fam(['Informal elder consensus', 'Village elder'], SAME('the elders (gerontes) of a village deciding together; the plain word translates them')),
  ...fam(['Head-of-household consensus', 'Household elder'], SAME('the master of a household (kyrios of the oikos), in plain English')),
  "Lord's reeve": NOWORD('the epitropos, the overseer an absent owner set over his estate; the seam\'s "Lord\'s overseer" says it'),
  "Lord's steward": SAME('the owner\'s agent over his lands (epitropos) is a steward in plain English'),
  "Lord's appointee": NOWORD('the harmost, the governor a ruling power set over a subject town (the culture\'s office table: Harmost); the word needs a gloss'),
  'Noble governor': SAME('the governors the kings set over cities (strategoi) translate as governors; the culture\'s office table names the rank'),
  'Village headman': NOWORD('the komarch, the village\'s head (the culture\'s office table: Komarch); the word needs a gloss. ' + G.whitehead),
  'Village reeve': NOWORD('the demarch, the yearly elected head of a village district (deme) who answered for it to the city; the seam\'s "Village overseer" says as much. ' + G.whitehead),
  ...fam(['Town council'], SAME('the council (boule) of a polis is a town council in plain English. ' + G.rhodes)),
  ...fam(['City administration'], SAME('the boards of yearly officials and their clerks (grammateis) were the polis\'s; the plain words say it. ' + G.athpol)),
  'Mayor and council': NEW('Magistrates and council', 'the polis was governed by its yearly magistrates (archons, as the culture\'s honorific prints) with its council (boule); it had no mayor. ' + G.athpol),
  ...fam(['Guild governance', 'Guild consortium'], NOWORD('the associations (koina) did not rule the polis, but the profile\'s "civic associations compete through public office"; "guild" is the plain word for them')),
  ...fam(['Merchant oligarchy'], SAME('"oligarchy" is the Greek world\'s own word (oligarchia), as the profile\'s "oligarchic wealth"')),
  ...fam(['City-state government'], SAME('"city-state" is the English made for the polis itself. ' + G.hansen)),
  ...fam(['Democratic assembly'], SAME('the citizens\' assembly (ekklesia) of a democracy: "democratic" is the Greek world\'s own word. ' + G.athpol)),
  ...fam(['Royal seat'], SAME('the seat of a king (basileus; the culture\'s office table) reads true in plain English')),
  ...fam(['Town crier'], SAME('the herald (keryx) who cried the city\'s news was the polis\'s; the plain word translates him')),
  // INFRASTRUCTURE
  ...fam(['Dwellings (1-8)', 'Dwellings (5-25)', 'Dwellings (15-100)', 'Housing (75-650 households)', 'Housing (500-4000 households)', 'Housing (3500+ households)', 'Water source', 'Multiple water sources', 'Sewage system'], SAME('the houses (oikiai), the wells, springs and fountain houses (krenai) and the drains were the polis\'s; the plain words translate them')),
  'Advanced water infrastructure': NEW('Aqueducts and cisterns', 'the great Greek cities brought water by aqueduct (Pergamon\'s) and stored it in great cisterns (Constantinople\'s); "advanced water infrastructure" is a phrase of a later age (N-20 point 11 (f)). ' + G.wycherley),
  ...fam(['Aqueduct or water system'], SAME('the Greek city brought its water by tunnel and conduit (Samos\'s, Pergamon\'s) to fountain houses and cisterns; the plain words say it')),
  ...fam(['Town hall', 'City hall'], SAME('the prytaneion, the city\'s hearth and the house of its standing officers, is "town hall" in English. ' + G.miller)),
  'Palace/government complex': NEW('Palace', 'the Hellenistic kings governed from their palaces (basileia, Alexandria\'s and Pergamon\'s); "government complex" is a later age\'s. ' + G.nielsen),
  ...fam(['Courthouse', 'Multiple courthouses', 'Multiple court buildings'], NOWORD('the citizens\' law courts (dikasteria) need a gloss; "courthouse" says it. ' + G.athpol)),
  ...fam(['Small prison/stocks', 'Large prison', 'Massive prison'], SAME('the prison (desmoterion) and the stocks were the polis\'s; the plain words translate them')),
  'Workhouse': RULED(null, 'N-12 point 4 (d): the six keep "Workhouse". JUDGED WRONG FOR THIS WORLD: one country\'s poor-law house of a later age; the polis had none; the five\'s "Labour house" would read as true here'),
  ...fam(['Great library'], SAME('the great library (bibliotheke, Alexandria\'s) was the Greek world\'s own house; the plain word translates it')),
  // DEFENSE
  ...fam(['Palisade', 'Palisade or earthworks', 'Town walls', 'City walls and gates', 'Massive walls and fortifications', 'Gates (if walled)'], SAME('the stockade, the walls (teichos) and the gates were the polis\'s; the plain words translate them')),
  ...fam(['Household levy', 'Citizen militia', 'Town watch', 'Village watch', 'Professional city watch'], SAME('the citizen levy, the musters and the city\'s paid watch (Athens\'s public archers) were the polis\'s, as the profile says; the plain words translate them')),
  ...fam(['Barracks', 'Garrison', 'Multiple garrisons'], SAME('the garrison (phroura) and its quarters were the Greek world\'s; the plain words translate them')),
  'Citadel': NEW('Acropolis', 'the citadel of a Greek city is its acropolis, the profile\'s "fortified high precinct", a word every table knows. ' + G.wycherley),
  'Free company hall': NEW('Mercenary hall', 'the free company is fourteenth-century Europe\'s; the Greek world hired soldiers for pay (misthophoroi); the five\'s word. ' + G.xen),
  ...fam(['Mercenary quarter'], SAME('soldiers for hire (misthophoroi) were the Greek world\'s; the plain word translates them')),
  ...fam(["Veteran's lodge"], SAME('old soldiers drinking together were every world\'s; the plain word says it')),
  ...fam(["Warden's Lodge"], GAME('a ranger\'s lodge that watches for beasts is the game\'s own; no word of this world says it better')),
  // MAGIC, ADVENTURING, EXOTIC
  ...fam(['Traveling hedge wizard', 'Hedge wizard', "Wizard's tower", "Mages' guild", "Mages' district", 'Academy of magic', "Enchanter's shop", 'Scroll scribe', 'Teleportation circle', 'Healer (divine, 1st level)', 'Planar embassy'], GAME('the game\'s own magic; the Greek world\'s charm-sellers and seers need a gloss and say no more ("academy" is its own word, and its books were scrolls)')),
  ...fam(["Adventurers' charter hall", "Multiple adventurers' guilds", 'Hireling hall', 'Hired blades', 'Dungeon delving supply district', "Sage's quarter"], GAME('the game\'s own adventuring; no word of this world says it better')),
  ...fam(['Planar traders', 'Dragon resident', 'Golem workforce', 'Undead labor', 'Dream parlors (high magic)', 'Airship docking (high magic)', 'Message network (high magic)'], GAME('the game\'s own wonders; no word of this world says them better')),
  // CRIMINAL
  ...fam(['Local fence', 'Fence (word of mouth)', 'Outlaw shelter', 'Bandit affiliate', 'Smuggling waypoint', 'Smuggling operation', 'Smuggling network', 'Street gang', 'Multiple criminal factions', 'Front businesses', 'Underground network', 'Black market', 'Black market bazaar', 'Contract killer', 'Human trafficking network'], SAME('the receivers of stolen goods, the bandits and pirates, the smugglers past the toll, the gangs and the hired killers were the Greek world\'s; the plain words say them ("bazaar" is general English here)')),
  ...fam(['Kidnapping ring'], NOWORD('the andrapodistai, who seized the free and sold them as slaves, judged by the Eleven (' + G.athpol + ' 52); the word needs a gloss')),
  ...fam(["Thieves' guild chapter", "Thieves' guild (powerful)", "Assassins' guild", 'Underground city', 'Whisper market'], GAME('the game\'s own houses of crime; no word of this world says them better')),
  'Rookery': RULED(null, 'N-12 point 4 (d): the six keep "Rookery". JUDGED WRONG FOR THIS WORLD: the word is English (a rooks\' colony, a slum\'s slang); the Greek world sent news by pigeon (' + G.aelian + '); the five\'s "Message loft" reads true'),
  // ENTERTAINMENT
  ...fam(['Village musician', 'Traveling performers'], SAME('the piper (auletes), the singers, the jugglers and the mimes were the polis\'s; the plain words translate them')),
  ...fam(['Theaters', 'Multiple theaters'], SAME('"theatre" is the Greek world\'s own word (theatron)')),
  'Opera house': NEW('Hall of music', 'opera is a later age\'s (Italy, about 1600); the polis held its contests of music in a roofed hall (the odeion), a word that reads as a cinema at many tables; the five\'s word. ' + G.plut),
  'Bardic college': RULED('College of music', `${N12}: the bard is the Celtic world's. Judged right`),
  ...fam(['Gambling den', 'Gambling halls', 'Gambling district', 'Brothel', 'Fighting pits', 'Charlatan fortune tellers'], SAME('the dice, the brothels (porneia), the cockfights and the street sellers of oracles were the polis\'s; the plain words say them')),
  'Brothel (red light district)': NEW('Brothels', 'the brothels (porneia) of a city; "red light district" is a phrase of the late nineteenth century (N-20 point 11 (f))'),
  'Red light district': NEW('Brothel quarter', 'the quarter of brothels (Corinth\'s, the Piraeus\'s); "red light district" is a phrase of the late nineteenth century (N-20 point 11 (f))'),
  'Gladiatorial school': RULED('Wrestling school', `${N12}: the wrestling school (palaistra) of the games. Judged right`),
  'Colosseum/arena': RULED('Great arena', `${N12}. JUDGED PARTLY WRONG under N-18 point 4 (c), which is newer: the Greek world's own great arena was the hippodrome (Constantinople's) or the stadium, words a table knows`),
});

/**
 * THE FACES, by culture: a NEW title where the face follows a renamed house or prints another world's word; ELSEWHERE
 * where another unit owns the title; FOLLOWS (the title stands beside its house's cell) for every other face. Honorific
 * pools are the cultures' lane's (N-12 point 5 (e)); the report's table FOR THE CULTURES' LANE names those a proposal
 * here needs. @type {Record<string, Record<string, { title?: string, rule: string, why: string }>>}
 */
const face = (title, why) => Object.freeze({ title, rule: 'NEW', why });
export const FACES_ELSEWHERE = Object.freeze({
  'the miller': "the mill's face by culture: the staple lane's and the South Asian builder's (E-150 (b) U6)",
  'the abbot': "U1's overlay and door; the Latin- and Greek-inspired cells are CULTURES MEASURE 4's M4-4 (Head Monk)",
  'the senior abbot': "U1's overlay and door; M4-4",
  'the archdruid': "U1's overlay and door (Grove Keeper) by the druid's predicate (N-19 point 6 (a))",
  'the grove elder': "U1's overlay (Elder)",
  'the bishop': "CULTURE-TRUE 127 (the chief priest) and U1's door",
  'the dean': 'CULTURE-TRUE 127 (the senior priest)',
  'the priest': "the owner's overlay of 2026-11-08",
  'the headman': "the owner's overlay of 2026-11-08",
  'the monarch': "the owner's overlay of 2026-11-08; the culture's office table names the sovereign",
  'the governor': "the owner's overlay of 2026-11-08; the culture's office table names the rank",
  'the garrison commander': "the owner's overlay of 2026-11-08",
});
export const FACES = Object.freeze({
  latin: Object.freeze({
    'the alewife': face('the wine seller', 'follows its ruled house, Wine house (N-11 point 5 (a): a face follows its house)'),
    'the coaching-inn keeper': face('the relay-inn keeper', 'follows its house, Relay inn'),
    'the horse-coper': face('the horse-dealer', '"coper" is English dialect; the five\'s word'),
    'the doge': face('the first citizen', 'follows its house, Republic: "first citizen" is Rome\'s own princeps; the doge is Venice\'s, a later age\'s'),
    'the impresario': face('the master of the hall', 'follows its house, Hall of music; the five\'s word'),
    'the castellan': face('the keeper of the citadel', 'the castellan is the castle\'s officer of the medieval heir, and this world reads as Rome (N-18 point 5 (c)); the five\'s word'),
    'the mayor': face('the first magistrate', 'follows its house, Magistrates and council: Rome\'s town had no mayor'),
    "the hospital's master": face('the chief physician', 'follows its house, the healing temple: the chief physician (archiatros) of the sick'),
    'the cartographer': face('the surveyor', "follows its house, Surveyor's workshop"),
  }),
  greek: Object.freeze({
    'the alewife': face('the wine seller', 'follows its ruled house, Wine house (N-11 point 5 (a): a face follows its house)'),
    'the lanista': face('the wrestling master', 'follows its ruled house, Wrestling school (the trainer, paidotribes); the lanista is Rome\'s'),
    'the coaching-inn keeper': face('the relay-inn keeper', 'follows its house, Relay inn'),
    'the horse-coper': face('the horse-dealer', '"coper" is English dialect; the five\'s word'),
    'the doge': face('the first citizen', 'the doge is Venice\'s, a later age\'s; a free polis\'s leading man was "the first citizen" (' + G.thuc + ')'),
    'the impresario': face('the master of the hall', 'follows its house, Hall of music; the five\'s word'),
    'the castellan': face('the keeper of the acropolis', 'follows its house, Acropolis; the castellan is the medieval castle\'s officer'),
    'the mayor': face('the first magistrate', 'follows its house, Magistrates and council; the first of the archons gave the year its name'),
    "the hospital's master": face('the chief physician', 'follows its house, the healing temple: the chief physician (archiatros, a Greek word)'),
  }),
});

/**
 * THE OLD WORD a renaming leaves in a house's lines, and the phrase that would stand in its place, by culture: read by
 * `hn5-lines.mjs` (the catalogue's lines) and `hn5-scan.mjs` (the banked towns). [house regex, word regex, twin].
 */
export const LINE_WORDS = Object.freeze({
  latin: Object.freeze([
    [/^(Access to parish church|Parish church|Parish churches|Cathedral|Great cathedral)/, /\b(church|churches|parish|cathedral|chapel|bishop|sacrament|consecrated|congregation)\b/i, "the gate's leaf (N-12 point 4 (c)): temple, priest, offerings"],
    [/^Burial grounds and charnel house$/, /\b(charnel|ossuary|bones? stacked)\b/i, '"the tombs" (CULTURES MEASURE 4)'],
    [/^(Alehouse|Ale house)$/, /\b(ale|alehouses?|brew\w*|brewster|alewife|beer)\b/i, '"wine"; "the wine seller"; "kept" or "poured" (CULTURES MEASURE 4)'],
    [/^Druid Circle$/, /\bdruid\w*/i, "the leaf's druid twins (N-19 point 6 (a))"],
    [/^Bardic college$/, /\bbard\w*/i, '"musical", "of music"'],
    [/^International trade center$/, /\b(international trade cent\w*|trade cent\w*)\b/i, '"the emporium"'],
    [/^Coaching inn$/, /\bcoach\w*/i, '"relay" ("relay horses", "carriage departures", "the relay inn")'],
    [/^Public bathhouse$/, /\bbathhouses?\b/i, '"the baths"'],
    [/^Cartographer's (workshop|guild)$/, /\bcartograph\w*/i, '"surveyor(s)", "survey"'],
    [/^(Small hospital|Major hospital|Hospital network)$/, /\b(hospitals?|infirmar\w*)\b/i, '"healing temple(s)", "sickrooms"'],
    [/^Mayor and council$/, /\bmayor\w*/i, '"the first magistrate", "the magistrates"'],
    [/^City-state government$/, /\b(city-state|doge)\b/i, '"the republic", "the first citizen"'],
    [/^Democratic assembly$/, /\bdemocra\w*/i, '"the people\'s"'],
    [/^Town hall$/, /\btown hall\b/i, '"the council hall"'],
    [/^City hall$/, /\bcity hall\b/i, '"the great council hall"'],
    [/^Palace\/government complex$/, /\bgovernment complex\b/i, '"the palace"'],
    [/^Free company hall$/, /\bfree compan\w*/i, '"mercenary band(s)"'],
    [/^Opera house$/, /\b(opera|impresario)\b/i, '"the hall of music", "the master of the hall"'],
    [/^Professional city watch$/, /\b(constables?|officers?)\b/i, '"watchmen" (where the line names the watch\'s men)'],
    [/^(Red light district|Brothel \(red light district\))$/, /\bred[- ]light\b/i, '"brothel quarter", "brothels"'],
  ]),
  greek: Object.freeze([
    [/^(Access to parish church|Parish church|Parish churches|Cathedral|Great cathedral)/, /\b(church|churches|parish|cathedral|chapel|bishop|sacrament|consecrated|congregation)\b/i, "the gate's leaf (N-12 point 4 (c)): temple, priest, offerings"],
    [/^Burial grounds and charnel house$/, /\b(charnel|ossuary|bones? stacked)\b/i, '"the tombs" (CULTURES MEASURE 4)'],
    [/^(Alehouse|Ale house)$/, /\b(ale|alehouses?|brew\w*|brewster|alewife|beer)\b/i, '"wine"; "the wine seller"; "kept" or "poured"'],
    [/^Druid Circle$/, /\bdruid\w*/i, "the leaf's druid twins (N-19 point 6 (a))"],
    [/^Bardic college$/, /\bbard\w*/i, '"musical", "of music"'],
    [/^Gladiatorial school$/, /\b(gladiat\w*|lanista)\b/i, '"wrestler(s)", "the wrestling master"'],
    [/^Colosseum\/arena$/, /\b(gladiat\w*|colosseum)\b/i, '"wrestlers and fighters", "the great arena"'],
    [/^International trade center$/, /\b(international trade cent\w*|trade cent\w*)\b/i, '"the emporium"'],
    [/^Coaching inn$/, /\bcoach\w*/i, '"relay" ("relay horses", "carriage departures", "the relay inn")'],
    [/^(Small hospital|Major hospital|Hospital network)$/, /\b(hospitals?|infirmar\w*)\b/i, '"healing temple(s)", "sickrooms"'],
    [/^Mayor and council$/, /\bmayor\w*/i, '"the first magistrate", "the magistrates"'],
    [/^Palace\/government complex$/, /\bgovernment complex\b/i, '"the palace"'],
    [/^Citadel$/, /\b(citadel|castle|keep)\b/i, '"the acropolis"'],
    [/^Free company hall$/, /\bfree compan\w*/i, '"mercenary band(s)"'],
    [/^Opera house$/, /\b(opera|impresario)\b/i, '"the hall of music", "the master of the hall"'],
    [/^(Red light district|Brothel \(red light district\))$/, /\bred[- ]light\b/i, '"brothel quarter", "brothels"'],
    [/^Advanced water infrastructure$/, /\binfrastructure\b/i, '"aqueducts and cisterns"'],
  ]),
});
