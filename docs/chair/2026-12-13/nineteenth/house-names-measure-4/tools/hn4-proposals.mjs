/**
 * hn4-proposals.mjs (HOUSE NAMES MEASURE 4; a measure, it changes nothing under src or tests).
 *
 * THE SECOND PASS OF THE HOUSES' NAMES AS DATA, for the Germanic-, the Norse- and the Celtic-inspired cultures (N-18
 * point 4, N-19 point 11): every one of the catalogue's 282 names beside each culture, read again for what that world
 * itself called the house, the office or the place, in a word a table knows. Read by `hn4-table.mjs` (which writes
 * TABLE-2.tsv in the first reader's twelve columns), `hn4-lines.mjs` and `hn4-scan.mjs`. Copied in shape from the first
 * reader's `cn-proposals.mjs` and changed.
 *
 * A CELL is [verdict, label or null, reason]:
 *   NEW        a proposed name (the label form, keeping a count where the seam keeps one);
 *   RULED      a cell the record rules (N-11 point 5, N-12 point 4); a judgement of it rides in its reason;
 *   SAME       that world's own name for it is the plain word;
 *   NOWORD     that world had the house, its own name needs a gloss, and plain English says no more than today's;
 *   NOCOUNTER  that world had no such house; the name stays (no house is withheld from a culture, none added);
 *   GAME       a house of the game's own and of no world;
 *   STAPLE     the staple lane's rows.
 * A house a culture does not list takes its shelf's default (GAME for Magic, Adventuring and Exotic; STAPLE for the
 * staple's rows; else SAME with the culture's own word from OWN). Every word is a proposal for the chair's ruling under
 * the owner's veto; none prints until its lines agree (N-11 point 5 (e)). A source's grade rides in the report.
 */

import { NORSE, NORSE_OLD } from './hn4-norse.mjs';
import { CELTIC, CELTIC_OLD } from './hn4-celtic.mjs';

export const CULTURES = Object.freeze(['germanic', 'norse', 'celtic']);
export const STAPLE_HOUSES = Object.freeze(new Set(['Access to external mill', 'Mill', 'Mills (2-5)', 'Bakers (5-15)']));
export const GAME_SHELVES = Object.freeze(new Set(['Magic', 'Adventuring', 'Exotic']));
export const VERDICTS = Object.freeze(['NEW', 'RULED', 'SAME', 'NOWORD', 'NOCOUNTER', 'GAME', 'STAPLE']);
/** The owner's proposals (N-18 point 4 (d)): the church's and the manor's own words, the one named exception. */
export const OWNER = 'PROPOSAL FOR THE OWNER';

const N = (to, why) => ['NEW', to, why];
const O = (to, why) => ['NEW', to, `${OWNER}: ${why}`];
const R = (to, why) => ['RULED', to, why];
const S = (why) => ['SAME', null, why];
const W = (why) => ['NOWORD', null, why];
const X = (why) => ['NOCOUNTER', null, why];
const G = (why) => ['GAME', null, why];

// ---------------------------------------------------------------- THE GERMANIC-INSPIRED (`germanic`)
// The German lands of the high and late middle ages (its names: Conrad, Dietrich, Heinrich; Müller, Schmidt; its offices:
// Vogt, Schultheiss, Burgomaster, Zunftmeister), with the English parish's and manor's words beside them (its profile's
// green, parish, saints, guilds and estates). A key that blends two worlds takes a word true of both (N-8 point 7 (c)).
const GER_CHURCH = 'the profile\'s own "Parish observance ... saints"; the gate holds the church\'s words here (N-12 point 4 (c)), so the lines already name the parish';
const GERMANIC = {
  // THE ECONOMY SHELF
  'Shepherd collective': N('Common flock', '"collective" as a noun is a word of the twentieth century; the village kept one common flock under a hired shepherd (Gemeindeherde)'),
  'International trade center': N("Merchants' exchange", '"international" is a coinage of 1780 and "trade center" a modern phrase; that world\'s great towns had the merchants\' exchange (Börse, from Bruges) and the Hanse\'s house; its face is already the exchange master'),
  'Alehouse': R(null, 'RULED as today (N-12 point 4): ale is the profile\'s own drink. Judged right'),
  'Ale house': R(null, 'RULED as today (N-12 point 4), as the rung below. Judged right'),
  'Market square': R(null, 'RULED as today (N-12 point 4): the Marktplatz. Judged right'),
  'Multiple market squares': R(null, 'RULED as today (N-12 point 4). Judged right'),
  'Coaching inn': N('Relay inn', 'the scheduled coach is of the seventeenth century, later than this world\'s age; its roads had inns that kept horses for hire and for relays (the five\'s word, N-11 point 5)'),
  'Caravanserai': N("Merchants' inn", 'the caravanserai is the Persian and Arab world\'s; that world lodged merchants, their beasts and their goods in walled courtyard inns'),
  "Caravaneer's post": W('Geleit: the lord\'s armed escort that took merchants\' wagon trains along a road for a fee; "caravan" is the plain English for merchants travelling in company'),
  "Caravan masters' exchange": W('as the rung below: Geleit and the carters (Fuhrleute); plain English says no more'),
  'Slave market': X('no market in persons in that world\'s age: serfdom bound people to land, not to a sale'),
  'Slave market district': X('as the rung below'),
  'Listening post': G('the game\'s own house of road news; "listening post" is a trench word of 1915, weighed; no word of that world reads plainly better'),
  "Chroniclers' exchange": G('the game\'s own guild of news; plain'),
  // THE CRAFTS SHELF
  'Jeweller': N('Goldsmith', 'that world worked precious metal and stones into rings and seals in the goldsmiths\' craft (Goldschmied; their guilds from the thirteenth century); "jeweller" is the later trade\'s word'),
  'Luxury goods quarter': W('the Krämer (mercers) who dealt in silks and spices; "mercer" needs a gloss at most tables, and "luxury" in this sense is later'),
  // THE RELIGIOUS SHELF (the church's words: the owner's proposals, N-18 point 4 (d))
  'Access to parish church': O('Access to a parish church', `${GER_CHURCH}; "Access to a house of worship" today`),
  'Parish church': O('Parish church', `${GER_CHURCH}; the stored name itself; "Church" (the first reader's) weighed and judged to say less`),
  'Parish churches (2-5)': O('Parish churches (2-5)', GER_CHURCH),
  'Parish churches (10-30)': O('Parish churches (10-30)', GER_CHURCH),
  'Parish churches (50-100+)': O('Parish churches (50-100+)', GER_CHURCH),
  'Graveyard': O('Churchyard', 'the consecrated ground about the parish church (Kirchhof); the house\'s own line puts it beside the house of worship'),
  'Parish burial grounds': O('Churchyards', 'each parish its own churchyard, as the house\'s line says'),
  'Burial grounds and charnel house': R(null, 'RULED as today (N-12 point 4): the Beinhaus, where the bones were stacked, is this world\'s own. Judged right'),
  'Priest (resident)': O('Parish priest', 'the Pfarrer: the house\'s own line is the parish priest\'s (sacraments, tithes)'),
  'Monastery or friary': O('Abbey', 'the stored "Monastery" is a services key and may not print; its face is the abbot, who keeps an abbey (Abtei, Kloster)'),
  'Cathedral (10,000+ only)': O('Cathedral', 'the Dom or Münster, a bishop\'s seat; its face is the bishop'),
  'Great cathedral': O('Great cathedral', 'the stored name itself: the metropolitan see'),
  'Druid Circle': R('Grove Circle', 'RULED (N-12 point 4): the druid is the Celtic world\'s; the profile\'s groves. Judged right'),
  // THE GOVERNMENT SHELF
  "Lord's reeve": O("Lord's reeve", 'the stored name itself: the manor\'s officer, the English word that renders the German Meier and Schultheiss; "overseer" says less. Judged right'),
  "Lord's steward": W('Meier: the lord\'s steward over a manor\'s lands and rents; the register\'s Vogt (cultureOfficeTitles) needs a gloss; "steward" is that office in English'),
  "Lord's appointee": N("Lord's bailiff", 'the register\'s word at a town is Vogt, which English renders "bailiff"; its face\'s pool already holds "Bailiff"'),
  'Noble governor': W('Landvogt (a city) and Statthalter (a metropolis), the register\'s words; plain English renders both "governor"'),
  'Village headman': W('Bauermeister or Schultheiss, the register\'s words for the village\'s head; "headman" is that office in English'),
  'Village reeve': O('Village reeve', 'the stored name itself: elected from the peasantry to order the labour dues, as the English reeve was'),
  'Mayor and council': N('Burgomaster and council', 'the register\'s head of a town and its council is the Burgomaster, an English word from that world; the face\'s honorific here is already "Burgomaster"'),
  'Guild consortium': N('Council of guilds', '"consortium" is a later business word; the guilds\' masters sat as the council after the guild risings of the fourteenth century'),
  'Merchant oligarchy': W('Patriziat: the patrician families of the free cities; "patrician" would read as Rome\'s'),
  'City-state government': N('Free city council', '"city-state" is a coinage of the 1890s; that world\'s self-ruling towns were the free cities, under their council and burgomasters'),
  'Democratic assembly': N("Burghers' assembly", 'the burghers\' sworn assembly (Bürgerversammlung); "burgher" is a word English has from that world, so a word serves without a gloss (the chair\'s message of 08:22 UTC (N-20 carries it): a later age\'s phrase is the fault in every culture)'),
  'Docks/port facilities': N('Docks and wharves', '"port facilities" is a later phrase; that world\'s harbours were quays and wharves, kept by the wharfinger (the chair\'s message of 08:22 UTC (N-20 carries it): a later age\'s phrase is the fault in every culture)'),
  'Royal seat': W('Pfalz: the king\'s palace-seat (the register\'s König and Kaiser); "Royal seat" is plain and true'),
  // THE INFRASTRUCTURE SHELF
  'Aqueduct or water system': N('Conduits and fountains', 'the aqueduct is Rome\'s; that world\'s towns piped water in timber and lead conduits to public fountains (Röhrbrunnen), as the house\'s own line says'),
  'Advanced water infrastructure': N('Waterworks', '"infrastructure" is a word of the twentieth century; that world\'s great towns raised water by wheels and towers (Wasserkunst)'),
  'Palace/government complex': N('Palace and chancery', '"government complex" and "ministries" are later; that world governed from the prince\'s palace and its chancery (Kanzlei)'),
  'Workhouse': R(null, 'RULED: the six keep "Workhouse" (N-12 point 4 (d)). Judged right in the word; the house itself (Zuchthaus, Arbeitshaus) is of the sixteenth and seventeenth centuries, later than the profile'),
  // THE DEFENSE SHELF
  'Citadel': N('Castle', 'the citadel is an Italian fortress word of the sixteenth century; the inner fortress of that world\'s towns was the town castle (Burg), and its keeper is the castellan'),
  // THE CRIMINAL SHELF
  'Rookery': R(null, 'RULED: the six keep "Rookery" (N-12 point 4 (d)). Judged right'),
  // THE ENTERTAINMENT SHELF
  'Theaters': X('no permanent playhouse in that age: plays were staged in the market square and the church (the Shrovetide plays)'),
  'Multiple theaters': X('as the rung below'),
  'Opera house': N('Hall of music', 'opera is Italy\'s, of 1600; that world\'s elite patronage of music was the court\'s musicians and the mastersingers\' contests (the Arabic- and Steppe-inspired word, N-11 and N-12)'),
  'Bardic college': R(null, 'RULED as today (N-12 point 4). JUDGED WRONG: the bard is the Celtic world\'s word; that world\'s formal teaching of song was the mastersingers\' song school (Singschule); "Song school" or the Latin\'s "College of music" would read true'),
  'Brothel (red light district)': N('Brothels', 'the town-licensed brothels (Frauenhaus); "red light district" is a phrase of the 1890s, the same phrase as the four of N-20 point 11 (f)'),
  'Red light district': N('Brothel quarter', 'the brothels\' lane (Frauengasse) (N-20 point 11 (f): one of the four names that hold a later age\'s phrase in every culture)'),
  'Gladiatorial school': R('Fencing school', 'RULED (N-12 point 4): the fencing guilds\' public prize-fights (Fechtschule). Judged right'),
  'Colosseum/arena': R('Great arena', 'RULED (N-12 point 4). Judged right; the tournament lists (Turnierplatz) weighed'),
  // THE CRIMINAL SHELF: the game's own
  "Thieves' guild chapter": G('the game\'s own'), "Thieves' guild (powerful)": G('the game\'s own'), "Assassins' guild": G('the game\'s own'),
  'Underground city': G('the game\'s own'), 'Underground network': G('the game\'s own tunnels'), 'Front businesses': G('the game\'s own; "front" is a later age\'s slang'),
  'Whisper market': G('the game\'s own'), 'Black market': G('the game\'s own; "black market" is a phrase of the 1930s, weighed'),
  'Black market bazaar': G('the game\'s own; "bazaar" is the Persian world\'s word and also a service\'s name, weighed; no word of that world reads plainly better'),
  'Contract killer': G('the game\'s own'), 'Kidnapping ring': G('the game\'s own'), 'Human trafficking network': G('the game\'s own; a modern phrase'),
};
/** that world's own word, for the reason of a SAME cell: "that world's own name for it is the plain word (German: ...)". */
const GERMANIC_OWN = {
  'Subsistence farming': 'the household farm, Hof', 'Farmland': 'the open fields in rotation', 'Common grazing land': 'the commons, Allmende',
  'Communal root cellar': 'Keller', 'Fishing community': 'Fischer', "Fisher's landing": 'Fischer', 'Fishmonger': 'Fischhändler', 'Fish market': 'Fischmarkt',
  'Shepherd': 'Schäfer', 'Dairy farmer': 'Schwaige', 'Beekeeper': 'Zeidler', 'Wildfowler': 'Vogler', "Woodcutter's camp": 'Holzfäller',
  'Charcoal burner': 'Köhler', 'Peat cutter': 'Torfstecher', 'Mine (open cast)': 'Grube', 'Mine': 'Bergwerk', 'Stone quarry': 'Steinbruch',
  'Salt works': 'Saline, as at Lüneburg', "Hunter's lodge": 'Jäger', "Furrier's district": 'Kürschner', 'Periodic market': 'Markt',
  'Weekly market': 'Wochenmarkt', 'Daily markets': 'Markt', 'District markets (5-10)': 'Markt', 'Annual fair': 'Jahrmarkt',
  'Major annual fairs': 'Messe, as at Frankfurt', 'Merchant guilds (3-8)': 'Kaufmannsgilde, the Hanse', 'Merchant guilds (15-40)': 'Kaufmannsgilde',
  'Merchant guilds (50-100+)': 'Kaufmannsgilde', 'Money changers': 'Wechsler', 'Banking houses': 'Bankhaus, the Fugger', 'Banking district': 'Bankhaus',
  'Pawnbroker': 'Pfandleiher', 'Wayside inn': 'Herberge', "Travelers' inn": 'Gasthaus', 'Inn (multiple)': 'Gasthaus', 'Inns and taverns (district)': 'Gasthaus, Schenke',
  'Taverns (5-20)': 'Schenke', 'Waystation': 'Rast', "Carriers' hiring hall": 'Fuhrleute', "Carriers' guild": 'Fuhrleute',
  'Pack animal trader': 'Rosstäuscher', 'Stable yard': 'Stall', 'Stable master': 'Stallmeister', 'Stable district': 'Marstall',
  'Beast trainers': 'Abrichter', 'Post relay station': 'the post\'s relays, from 1490', 'River ferry': 'Fähre', 'River boatyard': 'Werft',
  'Shipyard': 'Werft', 'Barge and river transport company': 'the Rhine shippers, Schiffer', 'Docks/port facilities': 'Hafen',
  "Harbour master's office": 'Hafenmeister', 'Toll bridge': 'Zollbrücke', 'Customs house': 'Zollhaus', 'Town granary': 'Kornhaus',
  'City granaries': 'Kornhaus', 'State granary complex': 'Kornhaus', 'Merchant warehouses': 'Kaufhaus', 'Warehouse district': 'Speicher',
  'Public bathhouse': 'Badestube', 'Auction house': 'Versteigerung', 'Assay office': 'Probierer', 'Mint': 'Münze', 'Mint (official)': 'Münze',
  'Maltster': 'Mälzer', 'Resident smith (part-time)': 'Schmied', 'Blacksmith': 'Schmied', 'Blacksmiths (3-10)': 'Schmied',
  'Specialized metalworkers': 'Plattner, Schwertfeger', 'Carpenter (part-time)': 'Zimmermann', 'Carpenter': 'Zimmermann',
  'Carpenters (5-15)': 'Zimmermann', 'Thatcher': 'Strohdecker', 'Cooper': 'Böttcher', 'Apothecary': 'Apotheke', 'Apothecary (established)': 'Apotheke',
  'Apothecary district': 'Apotheke', 'Bowyer & fletcher': 'Bogner, Pfeilschnitzer', 'Bowyers & fletchers (guild)': 'Bogner',
  'Sawmill': 'Sägemühle', 'Sawmill (commercial)': 'Sägemühle', 'Brewer': 'Brauer', 'Brewery': 'Brauhaus', 'Vintner': 'Winzer, of the Rhine and the Moselle',
  'Tannery': 'Gerber', 'Tanners': 'Gerber', 'Tanner (established)': 'Gerber', 'Fuller': 'Walker', 'Dyer': 'Färber',
  'Weavers/Textile workers': 'Weber; "textile" is a later word, weighed', 'Potter': 'Töpfer', 'Brickmaker': 'Ziegler', 'Cobbler': 'Schuster',
  "Cobbler's guild": 'Schuster', 'Tailor': 'Schneider', "Tailor's guild": 'Schneider', 'Butchers (3-8)': 'Metzger', 'Smelter': 'Schmelzhütte',
  'Chandler': 'Kerzenzieher', 'Glassblower': 'Glashütte', 'Glassmakers': 'Glashütte', 'Ropemaker': 'Seiler', 'Midwife': 'Hebamme',
  'Woodcarver': 'Holzschnitzer', 'Village scribe': 'Schreiber', 'Printing house': 'Druckerei: printing is this world\'s own, Mainz, the 1450s',
  "Cartographer's workshop": 'Kartenmacher; "cartographer" is a later word, weighed', "Cartographer's guild": 'Kartenmacher',
  'Craft guilds (5-15)': 'Zunft', 'Craft guilds (30-80)': 'Zunft', 'Craft guilds (100-150+)': 'Zunft', 'Alchemist shop': 'Alchimist', 'Alchemist quarter': 'Alchimist',
  'Wayside shrine': 'Bildstock', 'Burial ground': 'Gottesacker', 'Cemetery network': 'Friedhof beyond the gates', 'Multiple monasteries': 'Kloster',
  'Major monasteries (5-10)': 'Kloster', 'Small hospital': 'Spital', 'Major hospital': 'Spital', 'Hospital network': 'Spital',
  'Almshouse': 'Armenhaus', 'Foundling home': 'Findelhaus', 'Elder Grove Council': 'the profile\'s groves; the druid\'s words are held for the Celtic-inspired alone, so its lines read plain',
  'Informal elder consensus': 'the eldest\'s word', 'Head-of-household consensus': 'the householders, Hausväter', 'Household elder': 'Hausvater',
  'Town council': 'Rat', 'City administration': 'the Rat and its clerks', 'Village elder': 'the eldest', 'Guild governance': 'the guild regime, Zunftregiment',
  'Town crier': 'Ausrufer', 'Dwellings (1-8)': 'Haus', 'Dwellings (5-25)': 'Haus', 'Dwellings (15-100)': 'Haus',
  'Housing (75-650 households)': 'Haus', 'Housing (500-4000 households)': 'Haus', 'Housing (3500+ households)': 'Haus',
  'Water source': 'Brunnen', 'Multiple water sources': 'Brunnen', 'Town hall': 'Rathaus', 'City hall': 'Rathaus',
  'Courthouse': 'Gericht', 'Multiple courthouses': 'Gericht', 'Multiple court buildings': 'Gericht', 'Small prison/stocks': 'Pranger and Turm',
  'Large prison': 'Kerker', 'Massive prison': 'Kerker', 'Sewage system': 'Kloake; "sewage" is a later word, weighed', 'Great library': 'Bibliothek',
  'Palisade': 'the profile\'s own palisade', 'Palisade or earthworks': 'the profile\'s own earthworks', 'Town walls': 'Stadtmauer',
  'City walls and gates': 'Stadtmauer', 'Massive walls and fortifications': 'Stadtmauer', 'Gates (if walled)': 'Stadttor',
  'Household levy': 'Aufgebot, the profile\'s turn-out', 'Citizen militia': 'Bürgerwehr', 'Town watch': 'Wache', 'Professional city watch': 'Wache',
  'Village watch': 'Nachtwache', 'Barracks': 'Besatzung', 'Garrison': 'Besatzung', 'Multiple garrisons': 'Besatzung',
  'Free company hall': 'Söldner: the free companies of the fourteenth century had German captains', 'Mercenary quarter': 'Söldner',
  "Veteran's lodge": 'Kriegsleute', "Warden's Lodge": 'Förster', 'Local fence': 'Hehler', 'Fence (word of mouth)': 'Hehler',
  'Outlaw shelter': 'the outlaw, Geächteter', 'Bandit affiliate': 'Räuber', 'Smuggling waypoint': 'Schmuggel', 'Smuggling operation': 'Schmuggel',
  'Smuggling network': 'Schmuggel', 'Street gang': 'Bande', 'Multiple criminal factions': 'Banden', 'Village musician': 'Spielmann',
  'Traveling performers': 'fahrende Leute', 'Gambling den': 'Spielhaus', 'Gambling halls': 'Spielhaus', 'Gambling district': 'Spielhaus',
  'Brothel': 'Frauenhaus', 'Fighting pits': 'plain', 'Charlatan fortune tellers': 'Wahrsager',
};

/** The faces that follow a NEW house, or carry an owner's proposal: [title or null (today's), honorifics or null (today's), why]. */
const GERMANIC_FACES = {
  'the coaching-inn keeper': ['the relay-inn keeper', null, 'with its house, the Relay inn'],
  'the caravanserai keeper': ["the merchants' innkeeper", ['Host'], "with its house, the Merchants' inn"],
  'the jeweller': ['the goldsmith', ['Goldsmith'], 'with its house, the Goldsmith'],
  'the mayor': ['the burgomaster', ['Burgomaster'], 'with its house; the honorific here is already "Burgomaster"'],
  "the lord's appointee": ["the lord's bailiff", ['Bailiff'], "with its house, the Lord's bailiff; the pool's own word"],
  'the consortium speaker': ['the speaker of the guilds', null, 'with its house, the Council of guilds'],
  'the doge': ['the first burgomaster', ['First Burgomaster'], 'with its house, the Free city council; "doge" is one city\'s word (Venice)'],
  'the impresario': ['the master of the hall', ['Master of the Hall'], 'with its house, the Hall of music'],
  'the lanista': ['the fencing master', ['Fencing Master'], 'with its house, the Fencing school (RULED)'],
  'the reeve': ['the reeve', ['Reeve'], `${OWNER}: with its houses, the Lord's reeve and the Village reeve; "the overseer" today`],
  'the granary reeve': ['the granary reeve', ['Granary Reeve'], `${OWNER}: the reeve's word, as the reeve's; "the granary keeper" today`],
  'the peat-reeve': ['the peat-reeve', ['Peat-Reeve'], `${OWNER}: the reeve's word, as the reeve's; "the peat-master" today`],
  'the dean': ['the dean', ['Dean'], `${OWNER}: with its houses, the Parish churches; "the senior priest" today`],
  'the bishop': ['the bishop', ['Bishop'], `${OWNER}: with its houses, the Cathedral and the Great cathedral; "the chief priest" today`],
};

/** THE OLD WORD a renaming leaves in its lines, by house, and the phrase that stands in its place: [house, oldRe, twin]. */
const BASE_OLD = [
  ['Shepherd collective', /\bcollective\b/i, 'common flock'],
  ['International trade center', /\b(international|trade cent\w*)\b/i, 'merchants\' exchange'],
  ['Coaching inn', /\bcoach\w*/i, 'relay inn; the coach\'s line twinned as the road\'s horses'],
  ['Caravanserai', /\b(caravanserai\w*|desert|camels?|caravans?)\b/i, 'merchants\' inn; the desert trade, the overland trade; desert merchants, overland merchants; camels, horses and mules; caravans, wagon trains; the desert settlement, the settlement'],
  ['Jeweller', /\bjewell?ers?\b/i, 'goldsmith (a goldsmith\'s jewellery reads true and is not counted)'],
  ['Access to parish church', /\bhouses? of worship\b/i, 'parish church'],
  ['Parish church', /\b(houses? of worship|temple)\b/i, 'parish church; the temple space, the church'],
  ['Parish churches (2-5)', /\bhouses? of worship\b/i, 'parish churches'],
  ['Parish churches (10-30)', /\bhouses? of worship\b/i, 'parish churches'],
  ['Parish churches (50-100+)', /\bhouses? of worship\b/i, 'parish churches'],
  ['Graveyard', /\b(graveyard|house of worship)\b/i, 'churchyard; the church'],
  ['Parish burial grounds', /\bhouses? of worship\b/i, 'churchyards (a churchyard is a burial ground: that word reads true and is not counted)'],
  ['Priest (resident)', /\bresident priest\b/i, 'parish priest'],
  ['Monastery or friary', /\b(monastic house|friary)\b/i, 'abbey'],
  ['Cathedral (10,000+ only)', /\b(great temple)\b/i, 'cathedral'],
  ['Great cathedral', /\b(grand temple)\b/i, 'great cathedral'],
  ["Lord's reeve", /\boverseer\b/i, 'reeve'],
  ['Village reeve', /\boverseer\b/i, 'reeve'],
  ["Lord's appointee", /\bappointee\b/i, 'bailiff'],
  ['Mayor and council', /\bmayor\w*/i, 'burgomaster'],
  ['Guild consortium', /\bconsorti\w*/i, 'council of guilds'],
  ['City-state government', /\b(city-state|doge)\b/i, 'free city'],
  ['Aqueduct or water system', /\baqueducts?\b/i, 'conduits'],
  ['Advanced water infrastructure', /\b(aqueducts?|infrastructure)\b/i, 'conduits; waterworks'],
  ['Palace/government complex', /\b(government complex|ministr\w+)\b/i, 'palace and chancery; the offices of the chancery'],
  ['Citadel', /\bcitadel\w*/i, 'castle'],
  ['Opera house', /\bopera\w*/i, 'hall of music; music'],
  ['Brothel (red light district)', /\bred[- ]light\b/i, 'brothels'],
  ['Red light district', /\bred[- ]light\b/i, 'brothel quarter'],
  ['Democratic assembly', /\b(democra\w*)\b/i, 'the burghers\''],
  ['Docks/port facilities', /\bfacilit\w*/i, 'wharves'],
];
/** Every culture's rows; a row that names a culture is that culture's, a row that names none is the Germanic-inspired's. */
export const OLD_WORDS = Object.freeze([...BASE_OLD, ...NORSE_OLD, ...CELTIC_OLD]);
/** The old-word row of a house in a culture: its own first, else the row that names no culture. */
export const oldFor = (house, culture) => OLD_WORDS.find((e) => e[0] === house && e[3] === culture) || OLD_WORDS.find((e) => e[0] === house && !e[3]);

/** @type {Readonly<Record<string, { cells: object, own: object, faces: object, sameWhy: (w: string) => string }>>} */
export const CULTURE_DATA = Object.freeze({
  norse: NORSE,
  celtic: CELTIC,
  germanic: { cells: GERMANIC, own: GERMANIC_OWN, faces: GERMANIC_FACES, sameWhy: (w) => `that world's own name for it is the plain word (German: ${w})`, gameWhy: 'the game\'s own house; no word of that world reads plainly better' },
});

/** Faces named for another unit (the first reader's list), not proposed here. */
export const FACES_ELSEWHERE = Object.freeze({
  'the miller': "the mill's face by culture: the South Asian builder's (E-150 (b) U6), after the staple's U6",
  'the abbot': "U1's overlay and door, ruled; the gate holds the church's words where this culture is held",
  'the senior abbot': "U1's overlay and door, ruled",
  'the archdruid': "U1's overlay and door (Grove Keeper), ruled; the druid's words are held for the Celtic-inspired (N-19 point 6 (a))",
  'the grove elder': "U1's overlay (Elder), ruled",
  'the priest': "the owner's overlay of 2026-11-08",
  'the headman': "the owner's overlay of 2026-11-08",
  'the monarch': "the owner's overlay of 2026-11-08; the seat's title by cultureOfficeTitles",
  'the governor': "the owner's overlay of 2026-11-08; the seat's title by cultureOfficeTitles",
  'the garrison commander': "the owner's overlay of 2026-11-08",
});

/** The label shown on the roster: the seam's own strip of a count, applied to a proposed label (never the seam's map). */
export const shownOf = (label) => String(label).replace(/\s*\((?:\d[\d,]*(?:-\d[\d,]*)?\+?(?:\s+only)?)\)\s*$/, '');
