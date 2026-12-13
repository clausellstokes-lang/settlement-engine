/**
 * hn2-proposals.mjs (HOUSE NAMES MEASURE 2; a measure, it changes nothing under src or tests).
 *
 * THE SECOND PASS AS DATA (N-18 point 4): every one of the catalogue's 282 names, and every face, read again for the
 * East-Asian-inspired and then the South-Asian-inspired culture, by the counterpart first (N-8 point 4 (e) as N-18 point
 * 4 (c) amends it). Read by `hn2-table.mjs` (which writes TABLE-2.tsv in the first reader's twelve columns), by
 * `hn2-lines.mjs` (the lines a new name needs) and by `hn2-scan.mjs` (the towns of the banked 720).
 *
 * A cell's verdict is one of the start file's seven: NEW (a proposed name), RULED (a cell the record already rules, read
 * from the first reader's `cn-proposals.mjs` and N-11 point 5's table; it stands, judged beside it where this reader
 * judges it wrong), SAME (that world's own name is the plain word), NOWORD (that world had the house, its own name needs a
 * gloss, and plain English says no more than today's), NOCOUNTER (that world had no such house; the name stays), GAME (a
 * house of the game's own), STAPLE (the staple lane's rows). A proposed name is the LABEL form (the seam's
 * `institutionDisplayName` form, keeping a count where the seam keeps one).
 *
 * Every word is a proposal for the chair's ruling under the owner's veto. Sources by id in SOURCES, each graded: RECALLED
 * (a work this reader knows, by author, title and year), MAP (a search's summary; no page was opened), SNF (searched and
 * not found). No link is written here.
 */

/** The cultures this pass has closed so far, in the order the seating gives them. */
export const CULTURES = Object.freeze(['east_asian', 'south_asian']);

/** @type {Readonly<Record<string, { cite: string, grade: 'RECALLED' | 'MAP' | 'SNF' }>>} */
export const SOURCES = Object.freeze({
  HUCKER85: { cite: 'Charles O. Hucker, A Dictionary of Official Titles in Imperial China (1985)', grade: 'RECALLED' },
  TWITCHETT62: { cite: "Denis Twitchett, 'Land Tenure and the Social Order in T'ang and Sung China' (1962)", grade: 'RECALLED' },
  TWITCHETT63: { cite: "Denis Twitchett, Financial Administration under the T'ang Dynasty (1963)", grade: 'RECALLED' },
  TWITCHETT68: { cite: "Denis Twitchett, 'Merchant, Trade and Government in Late T'ang', Asia Major (1968)", grade: 'RECALLED' },
  MASS74: { cite: 'Jeffrey P. Mass, Warrior Government in Early Medieval Japan (1974)', grade: 'RECALLED' },
  CHJ2: { cite: 'The Cambridge History of Japan, vol. 2, Heian Japan (1999)', grade: 'RECALLED' },
  CHJ3: { cite: 'The Cambridge History of Japan, vol. 3, Medieval Japan, ed. Kozo Yamamura (1990)', grade: 'RECALLED' },
  MORRIS77: { cite: "V. Dixon Morris, 'The City of Sakai and Urban Autonomy', in Hall and Toyoda (eds.), Japan in the Muromachi Age (1977)", grade: 'RECALLED' },
  LEE84: { cite: 'Ki-baik Lee, A New History of Korea, tr. Wagner and Shultz (1984)', grade: 'RECALLED' },
  HENG99: { cite: 'Heng Chye Kiang, Cities of Aristocrats and Bureaucrats: The Development of Medieval Chinese Cityscapes (1999)', grade: 'RECALLED' },
  WRIGHT77: { cite: "Arthur F. Wright, 'The Cosmology of the Chinese City', in Skinner (ed.), The City in Late Imperial China (1977)", grade: 'RECALLED' },
  SKINNER64: { cite: "G. William Skinner, 'Marketing and Social Structure in Rural China', Journal of Asian Studies (1964-65)", grade: 'RECALLED' },
  GERNET62: { cite: 'Jacques Gernet, Daily Life in China on the Eve of the Mongol Invasion, 1250-1276 (1962)', grade: 'RECALLED' },
  MENG1147: { cite: 'Meng Yuanlao, Dongjing meng Hua lu (1147), by its studies', grade: 'RECALLED' },
  SUNQI884: { cite: 'Sun Qi, Beili zhi, the record of the northern ward of Chang\'an (884)', grade: 'RECALLED' },
  WILLWONG91: { cite: 'Pierre-Etienne Will and R. Bin Wong, Nourish the People (1991)', grade: 'RECALLED' },
  MCKNIGHT71: { cite: 'Brian E. McKnight, Village and Bureaucracy in Southern Sung China (1971)', grade: 'RECALLED' },
  MCKNIGHT92: { cite: 'Brian E. McKnight, Law and Order in Sung China (1992)', grade: 'RECALLED' },
  NEEDHAM: { cite: 'Joseph Needham, Science and Civilisation in China, vol. 5 (1974-83)', grade: 'RECALLED' },
  MAP_SANGPYEONG: { cite: "a search's summary: a Joseon office of 'Ever-Normal Granaries', first named in 1608, for steadying prices; the Goryeo dates this reader recalls (986, 993) and Japan's 759 were searched and not found", grade: 'MAP' },
  MAP_JANGSI: { cite: "a search's summary: Korea's five-day markets, mostly made one cycle by the 18th century (later than the culture's age); Japan's markets of six days a month in the Muromachi age searched and not found", grade: 'MAP' },
  MAP_GUISHI: { cite: "a search's summary: the shadowy 'ghost markets' (guishi) of Tang Chang'an; not found for Song Kaifeng", grade: 'MAP' },
  MAP_KAIFENG: { cite: "a search's summary of Meng Yuanlao's record: Kaifeng's dawn and night trade once the curfew ended (1063)", grade: 'MAP' },
  STEIN80: { cite: 'Burton Stein, Peasant State and Society in Medieval South India (1980)', grade: 'RECALLED' },
  HALL80: { cite: 'Kenneth R. Hall, Trade and Statecraft in the Age of the Colas (1980)', grade: 'RECALLED' },
  THAPAR02: { cite: 'Romila Thapar, Early India: From the Origins to AD 1300 (2002)', grade: 'RECALLED' },
  SHARMA65: { cite: 'R. S. Sharma, Indian Feudalism, c. 300-1200 (1965)', grade: 'RECALLED' },
  KANGLE72: { cite: 'R. P. Kangle (tr.), The Kautiliya Arthasastra (1965-72)', grade: 'RECALLED' },
  MAJUMDAR18: { cite: 'R. C. Majumdar, Corporate Life in Ancient India (1918)', grade: 'RECALLED' },
  NILAKANTA55: { cite: 'K. A. Nilakanta Sastri, The Colas (second edition, 1955)', grade: 'RECALLED' },
  YADAVA73: { cite: 'B. N. S. Yadava, Society and Culture in Northern India in the Twelfth Century (1973)', grade: 'RECALLED' },
  LIVINGSTON02: { cite: 'Morna Livingston, Steps to Water: The Ancient Stepwells of India (2002)', grade: 'RECALLED' },
  KAMASUTRA: { cite: 'Vatsyayana, Kamasutra, tr. Wendy Doniger and Sudhir Kakar (2002)', grade: 'RECALLED' },
  SHUDRAKA: { cite: 'Shudraka, Mrichchhakatika (The Little Clay Cart)', grade: 'RECALLED' },
  SCHWARTZBERG92: { cite: 'Joseph E. Schwartzberg, the South Asian chapters of The History of Cartography, vol. 2, book 1 (1992)', grade: 'RECALLED' },
  MAP_PANCHAKULA: { cite: "a search's summary: the panchakula, a board of five or more administrators, ran Somanathapattana under the Chaulukya-Vaghela king Arjuna (13th century); Kalachuri towns and villages were run by royal officers with committees called panchakulas; the Gupta Damodarpur plates record a town board whose president the province's governor named", grade: 'MAP' },
  MAP_TIRUMUKKUDAL: { cite: "a search's summary: the Tirumukkudal record of Vira Rajendra (about 1067-68) endows a temple, a Vedic college with a hostel and a hospital ('athura-salai') of fifteen beds with a physician and a surgeon; the feeding houses (sattra) searched and not found", grade: 'MAP' },
});

/** @typedef {{ rule: string, why: string, to?: string, src?: string[] }} Verdict */
const v = (rule, why, src) => Object.freeze({ rule, why, src: src || [] });
const S = (why, src) => v('SAME', why, src);
const N = (to, why, src) => Object.freeze({ rule: 'NEW', to, why, src: src || [] });
const NW = (why, src) => v('NOWORD', why, src);
const NC = (why, src) => v('NOCOUNTER', why, src);
const G = (why) => v('GAME', why);
const ST = v('STAPLE', "the staple lane's row (U5, U6): where it stands goes by the bread share, its face by culture is that lane's and the cultures' builder's");
const R = v('RULED', 'ruled');
const PLAIN = 'plain English; that world had it and called it so in translation';
const GAMEH = "the game's own house; that world has no plain word of its own that reads better";

/**
 * THE EAST-ASIAN-INSPIRED (`east_asian`): one key over three worlds (the Chinese of Tang to Song, the Korean of Silla
 * and Goryeo, the Japanese of Heian to Muromachi), read in the age its profile evokes: walled wards and an axial civic
 * plan, examined and appointed officials, guild brokerage, temples and shrines. The office words follow EA-4's register
 * (N-8 point 7 (c)): plain English of an appointed officialdom, one word true of all three.
 * @type {Readonly<Record<string, Verdict>>}
 */
export const EAST_ASIAN = Object.freeze({
  // GOVERNMENT
  'Informal elder consensus': S('the elders guided the village by consent there (the Chinese "fathers and elders", the Japanese village\'s elders, the Korean village elders); plain'),
  'Head-of-household consensus': S('the household heads decided together (the lineage\'s and the hamlet\'s household heads); plain'),
  "Lord's reeve": N('Estate overseer', 'an estate there belonged to a proprietor (a court house, a temple, an official family) and not to a feudal lord: the overseer of a Japanese estate or of a Chinese manor for its absent owner; "estate" is true of all three worlds, "lord" of one', ['MASS74', 'TWITCHETT62', 'LEE84']),
  'Household elder': S('the senior householder speaking for the hamlet; plain'),
  "Lord's steward": N('Estate steward', 'the estate\'s steward took the rents for an absent proprietor (the estate officer of a Japanese estate, the steward of a Chinese manor, of a late Goryeo farm estate); the face keeps "the steward"', ['MASS74', 'TWITCHETT62', 'LEE84']),
  "Lord's appointee": N('County office', 'a town there was a county seat run by a magistrate the court appointed and moved every few years (the Chinese and Korean county, the Japanese district office); EA-4\'s register gives the face its word', ['HUCKER85', 'LEE84', 'CHJ2']),
  'Noble governor': N('Prefecture', 'a city there was the seat of a prefecture under a prefect the court sent, and no noble\'s fief (the Chinese and Korean prefecture, the Japanese provincial office); EA-4\'s register gives the face its word', ['HUCKER85', 'LEE84', 'CHJ2']),
  'Village headman': S('the village head (the Chinese and Korean village head, the Japanese village headman) is a "headman" in English; the face\'s word is EA-4\'s'),
  'Village reeve': S('the seam\'s "Village overseer" reads true: the village\'s chosen head who organised its labour dues and taxes (the Tang village head); "village head", the plainer word, is the headman\'s in EA-4\'s register, and the face it shares with the estate overseer stays "the overseer"'),
  'Town council': N('Council of elders', 'a town\'s own council there was of its elders (the elders of a Japanese town\'s blocks, the merchant elders of the free ports; the "fathers and elders" a Chinese magistrate heard; the Korean local elders\' office)', ['CHJ3', 'MORRIS77', 'LEE84']),
  'City administration': S('a city run by officials, clerks and ward officers is that world\'s own city; the plain name says so'),
  'Village elder': S('the village\'s eldest guided it; plain'),
  'Mayor and council': N('Council of ward heads', 'no town there had a mayor: each walled ward (the Chinese ward, the Kyoto block, the Korean ward) had its head, and the heads sat together under the court\'s officials; EA-4\'s register gives "the ward head"', ['HENG99', 'CHJ3']),
  'Guild governance': NC('guilds there (the Chinese hang, the Japanese za) served the state or a patron and ruled no town; the plain name stays'),
  'Guild consortium': NC('as Guild governance: no guilds ruled a city there; the plain name stays'),
  'Merchant oligarchy': S('the merchant elders who ran the free ports (Sakai, Hakata) were a merchant oligarchy in plain English; the name says nothing false of China or Korea', ['MORRIS77']),
  'City-state government': NC('no city there governed itself as a polity; the plain name stays (its face is RULED, "the first citizen")'),
  'Democratic assembly': NC('no citizens\' assembly ruled a city there; the plain name stays'),
  'Royal seat': N('Palace city', 'the crown\'s seat there was the walled palace city at the head of the capital\'s axis (Chang\'an\'s, the great palace enclosure of Heian-kyo, Kaesong\'s); "royal" is Korea\'s word and "imperial" China\'s and Japan\'s, "palace city" all three\'s', ['HENG99', 'WRIGHT77', 'LEE84']),
  'Town crier': S('criers beat gongs to call the magistrate\'s orders and the watches, beside the posted notices; plain'),
  // INFRASTRUCTURE
  'Dwellings (1-8)': S(PLAIN), 'Dwellings (5-25)': S(PLAIN), 'Dwellings (15-100)': S(PLAIN),
  'Housing (75-650 households)': S('plain; the houses stood in walled wards'), 'Housing (500-4000 households)': S('plain; the houses stood in walled wards'), 'Housing (3500+ households)': S('plain; the houses stood in walled wards'),
  'Water source': S('a well; plain'), 'Multiple water sources': S('wells; plain'),
  'Aqueduct or water system': R,
  'Advanced water infrastructure': S('the capitals\' canals, ditches and wells; plain'),
  'Town hall': NW('the counterpart is the yamen, the walled office where a county was run and judged; the word needs a gloss and "Town hall" says as much', ['HUCKER85']),
  'City hall': NW('the prefecture\'s yamen; the word needs a gloss and "City hall" says as much', ['HUCKER85']),
  'Palace/government complex': N('Imperial city', 'the walled quarter of the ministries and bureaux below the palace city (Chang\'an\'s imperial city; Kaesong\'s imperial-city wall); a table knows the word', ['HENG99', 'LEE84']),
  'Courthouse': S('a magistrate\'s court of law; plain'),
  'Multiple courthouses': S('the courts of a prefectural city; plain'), 'Multiple court buildings': S('the capital\'s courts and its ministry of punishments; plain'),
  'Small prison/stocks': NW('that world\'s stocks was the cangue, a heavy wooden collar worn in public in all three; the word needs a gloss and "stocks" says as much', ['MCKNIGHT92']),
  'Large prison': S(PLAIN), 'Massive prison': S(PLAIN),
  'Workhouse': R,
  'Sewage system': S('drains and ditches under the streets; plain'),
  'Great library': S('the court\'s and the great monasteries\' libraries; plain'),
  // DEFENSE
  'Palisade': S('a stockade; plain'), 'Palisade or earthworks': S('stockade and rammed-earth bank; plain'),
  'Town walls': S('rammed-earth and stone town walls; plain'), 'City walls and gates': S(PLAIN), 'Massive walls and fortifications': S('the capitals\' outer and inner walls; plain'),
  'Gates (if walled)': S('town gates closed at night; plain'),
  'Household levy': S('a man from each household, mustered by groups of households; plain', ['MCKNIGHT71']),
  'Citizen militia': N('Village militia', 'no citizens there: the militia was the villagers\' own, drilled by household groups (the Song\'s mutual-security militia, the Korean local levies)', ['MCKNIGHT71', 'LEE84']),
  'Town watch': S('the ward watchmen who walked the night with clappers; plain'),
  'Professional city watch': S('the capital\'s patrol posts a few hundred paces apart; plain', ['GERNET62']),
  'Village watch': S(PLAIN),
  'Barracks': S(PLAIN), 'Garrison': S(PLAIN), 'Multiple garrisons': S(PLAIN),
  'Citadel': S('the inner walled citadel of a prefectural city; plain (its face is RULED, "the commandant")'),
  'Free company hall': R,
  'Mercenary quarter': S('hired soldiers served there too; plain'),
  "Veteran's lodge": S(PLAIN),
  "Warden's Lodge": G('the game\'s own ranger hall that watches the beasts; that world\'s mountain and forest wardens are the like, and the plain words read true'),
  // ECONOMY
  'Subsistence farming': S(PLAIN), 'Farmland': S('the paddies and the dry fields; plain'), 'Common grazing land': S('the village commons for fodder and grazing; plain'), 'Communal root cellar': S('a storage pit; plain'),
  'Fishing community': S(PLAIN), "Fisher's landing": S(PLAIN), 'Fishmonger': S(PLAIN), 'Fish market': S(PLAIN),
  'Shepherd collective': S('the north of that world herded sheep; plain'), 'Shepherd': S('the north of that world herded sheep; plain'),
  'Dairy farmer': S('the northern herders\' milk and curds reached the Tang table; plain'),
  'Beekeeper': S(PLAIN), 'Wildfowler': S(PLAIN), "Woodcutter's camp": S(PLAIN), 'Charcoal burner': S(PLAIN),
  'Peat cutter': NC('no peat was cut for fuel there (the first reader\'s cell); the name stays'),
  'Mine (open cast)': S(PLAIN), 'Mine': S(PLAIN), 'Stone quarry': S(PLAIN),
  'Salt works': S('sea-salt pans and brine wells under the salt monopoly; plain'),
  "Hunter's lodge": S(PLAIN), "Furrier's district": S('furs came south by the northern trade; plain'),
  'Periodic market': S('a rural market meeting on fixed days is a "periodic market" in English: that world\'s own', ['SKINNER64']),
  'Weekly market': N('Five-day market', 'that world kept no seven-day week: its markets met on fixed days of the ten-day count or of the month, often every fifth day', ['SKINNER64', 'CHJ3', 'MAP_JANGSI']),
  'Daily markets': R, 'District markets (5-10)': R,
  'Market square': R, 'Multiple market squares': R,
  'Annual fair': N('Temple fair', 'the great yearly fair came with a temple\'s festival (the Chinese temple fairs, the fair days of Japan\'s temples and shrines), the merchants of the region with it', ['GERNET62', 'MENG1147', 'CHJ3']),
  'Major annual fairs': N('Temple fairs', 'as the rung below, at a city\'s scale', ['GERNET62', 'MENG1147']),
  'International trade center': N('Office of foreign trade', 'foreign merchants were received, taxed and judged there by the state\'s office of foreign trade (the Song\'s maritime trade office in the ports, the directorates of the frontier markets, the guest hall at Hakata); "international" is a modern word', ['HUCKER85', 'CHJ2']),
  'Merchant guilds (3-8)': S('the merchant guilds (the Chinese hang, the Japanese za) are guilds in English'), 'Merchant guilds (15-40)': S('the merchant guilds (the Chinese hang, the Japanese za) are guilds in English'), 'Merchant guilds (50-100+)': S('the merchant guilds (the Chinese hang, the Japanese za) are guilds in English'),
  'Money changers': S('the money shops and silver shops; plain'),
  'Banking houses': S('the deposit shops and the paper-money houses of Sichuan were its banking houses; plain', ['GERNET62']), 'Banking district': S(PLAIN),
  'Pawnbroker': S('the pawnshop began in that world\'s monasteries; plain', ['GERNET62']),
  'Wayside inn': S(PLAIN), "Travelers' inn": S(PLAIN), 'Inn (multiple)': S(PLAIN),
  'Inns and taverns (district)': N('Inns and wine houses (district)', 'the tavern there was the wine house (as the taverns\' rung); the inns stand', ['MENG1147', 'GERNET62']),
  'Alehouse': R, 'Ale house': R,
  'Taverns (5-20)': N('Wine houses (5-20)', 'a town\'s drinking houses there were wine houses serving rice wine and food (Kaifeng\'s seventy-two great wine houses, Kyoto\'s sake houses); the rung below is "Wine house", RULED', ['MENG1147', 'GERNET62', 'CHJ3']),
  'Coaching inn': R,
  'Caravanserai': N("Merchants' hostel", 'the counterpart is the hostel and storehouse for travelling merchants and their goods (the Tang and Song merchant hostels); "caravanserai" is the Persian world\'s word', ['TWITCHETT68']),
  'Waystation': S('the road inns for travellers (Korea\'s road inns, China\'s post inns); plain'),
  "Caravaneer's post": S('caravans plied the western roads and pack trains the rest; plain'), "Caravan masters' exchange": S('as the post; plain'),
  "Carriers' hiring hall": S(PLAIN), "Carriers' guild": S('the pack-horse carriers\' guilds of Japan; plain', ['CHJ3']),
  'Pack animal trader': S('plain (its face is RULED, "the horse-dealer")'),
  'Stable yard': S(PLAIN), 'Stable master': S(PLAIN), 'Stable district': S(PLAIN), 'Beast trainers': S(PLAIN),
  'Post relay station': S('the state\'s post station with its relays of horses (China\'s, Japan\'s, Korea\'s) is what this name says'),
  'River ferry': S(PLAIN), 'River boatyard': S(PLAIN), 'Shipyard': S(PLAIN),
  'Barge and river transport company': S('the canal boatmen who carried the grain tribute; plain'),
  'Docks/port facilities': S(PLAIN), "Harbour master's office": S(PLAIN), 'Toll bridge': S(PLAIN),
  'Customs house': S('the commercial-tax stations at gates and roads, and the duty on imports; plain'),
  'Town granary': S(PLAIN),
  'City granaries': N('Charity granaries', 'the state\'s relief granaries that lent seed grain in spring and fed the hungry (the Chinese charity granary, Korea\'s, the Japanese code\'s)', ['TWITCHETT63', 'LEE84']),
  'State granary complex': N('Ever-normal granaries', 'the state\'s price-steadying granaries that bought cheap and sold dear (China\'s since the Han, Korea\'s, Japan\'s); the English name is plain', ['WILLWONG91', 'TWITCHETT63', 'MAP_SANGPYEONG']),
  'Merchant warehouses': S('the merchants\' storehouses of the Song capitals; plain', ['GERNET62']), 'Warehouse district': S('as the warehouses; plain', ['GERNET62']),
  'Public bathhouse': S('the public baths of the Song capitals, the temple baths of Japan; plain', ['GERNET62']),
  'Slave market': S('persons were sold under contract in the markets there too; plain'), 'Slave market district': S('as the slave market; plain'),
  'Auction house': S(PLAIN), 'Assay office': S('silver was assayed in the silver shops; plain'),
  'Mint': S('the state\'s coin directorates; plain'), 'Mint (official)': S('the state\'s coin directorates; plain'),
  'Listening post': G('the game\'s own road-news house; that world\'s like was the official gazette, whose word needs a gloss'),
  "Chroniclers' exchange": G('the game\'s own news house; the court gazette and the unofficial news-sheets of the Song capital are the like'),
  // CRAFTS
  'Access to external mill': ST, 'Mill': ST, 'Mills (2-5)': ST,
  'Maltster': S('barley malt was made there for malt sugar; plain (the brewers\' starter was another ferment)'),
  'Resident smith (part-time)': S(PLAIN), 'Blacksmith': S(PLAIN), 'Blacksmiths (3-10)': S(PLAIN), 'Specialized metalworkers': S(PLAIN),
  'Jeweller': S(PLAIN), 'Luxury goods quarter': S('silks and precious goods; plain'),
  'Carpenter (part-time)': S(PLAIN), 'Carpenter': S(PLAIN), 'Carpenters (5-15)': S(PLAIN), 'Thatcher': S('thatched roofs covered the villages; plain'),
  'Cooper': S('tubs and casks were coopered there (Japan\'s hooped sake casks); plain'),
  'Apothecary': S('the drug shops, and the Song\'s state pharmacies; plain'), 'Apothecary (established)': S(PLAIN), 'Apothecary district': S(PLAIN),
  'Bowyer & fletcher': S(PLAIN), 'Bowyers & fletchers (guild)': S(PLAIN),
  'Sawmill': NC('timber was sawn by hand there (the two-man frame saw); a saw driven by water or ox is not known to this reader in that world (RECALLED; not searched); the name stays, no house withheld'),
  'Sawmill (commercial)': NC('as the Sawmill; the name stays'),
  'Brewer': S('the rice-wine brewers (Kyoto\'s sake brewers, the Song\'s official breweries) are brewers in English; the lines\' ale is the drink\'s family (N-11 point 5 (e))'),
  'Brewery': S('as the Brewer; plain'),
  'Vintner': R,
  'Tannery': S(PLAIN), 'Tanners': S(PLAIN), 'Tanner (established)': S(PLAIN),
  'Fuller': S('cloth was beaten on the fulling block (the kinuta of Japanese poems, the pounding stone of Chinese ones); "fuller" is the English word'),
  'Dyer': S(PLAIN), 'Weavers/Textile workers': S(PLAIN), 'Potter': S('the kilns of celadon and stoneware; plain'), 'Brickmaker': S(PLAIN),
  'Cobbler': S(PLAIN), "Cobbler's guild": S(PLAIN), 'Tailor': S(PLAIN), "Tailor's guild": S(PLAIN),
  'Butchers (3-8)': S(PLAIN), 'Bakers (5-15)': ST,
  'Smelter': S(PLAIN), 'Chandler': S(PLAIN), 'Glassblower': S('glass was made there, if rarely; plain'), 'Glassmakers': S('as the glassblower; plain'),
  'Ropemaker': S(PLAIN), 'Midwife': S(PLAIN), 'Woodcarver': S('the carvers of images and inlays; plain'), 'Village scribe': S('the letter-writer; plain'),
  'Printing house': S('that world printed from woodblocks long before Europe (the Song\'s printing shops, Goryeo\'s metal type); plain'),
  "Cartographer's workshop": S(PLAIN), "Cartographer's guild": S(PLAIN),
  'Craft guilds (5-15)': S('the craft guilds (the hang, the za); plain'), 'Craft guilds (30-80)': S('the craft guilds; plain'), 'Craft guilds (100-150+)': S('a capital had hundreds of trades in guilds; plain', ['GERNET62']),
  'Alchemist shop': G('the game\'s potion-seller; that world\'s elixir-makers are "alchemists" in English, so the name reads true'),
  'Alchemist quarter': G('as the alchemist\'s shop'),
  // RELIGIOUS
  'Wayside shrine': S('the roadside shrine (the earth god\'s, the village guardian\'s) is a wayside shrine in plain English'),
  'Access to parish church': R, 'Parish church': R, 'Parish churches (2-5)': R, 'Parish churches (10-30)': R, 'Parish churches (50-100+)': R,
  'Burial ground': R, 'Graveyard': R, 'Parish burial grounds': R, 'Burial grounds and charnel house': R, 'Cemetery network': R,
  'Priest (resident)': S('the village temple\'s resident priest; "priest" is plain for that world\'s monks and ritual masters'),
  'Monastery or friary': S('the seam\'s "Monastic house" reads true: monasteries filled that world'),
  'Multiple monasteries': S(PLAIN), 'Major monasteries (5-10)': S(PLAIN),
  'Cathedral (10,000+ only)': R, 'Great cathedral': R,
  'Small hospital': NW('the faith\'s houses for the sick poor (the "fields of compassion" of the Tang monasteries, Goryeo\'s great compassion hospitals, Japan\'s Hiden-in) bear a faith\'s own names that need a gloss; "small hospital" says as much'),
  'Major hospital': NW('the Song state\'s "wards of peace and relief" (1102) and Goryeo\'s bureau of benevolent medicine; their names need a gloss and "hospital" says as much'),
  'Hospital network': NW('as the major hospital, in every prefecture by order; the names need a gloss'),
  'Almshouse': NW('the Song\'s houses for the care of the old and poor (1098); the name needs a gloss and "almshouse" says as much'),
  'Foundling home': S('the Song\'s foundling homes (1247) are called that in English'),
  'Druid Circle': R,
  'Elder Grove Council': G('the game\'s own council of grove keepers; that world\'s sacred groves (the shrine forests, the village guardian groves) are the like'),
  // ENTERTAINMENT
  'Village musician': S(PLAIN), 'Traveling performers': S('the travelling players, puppeteers and acrobats; plain'),
  'Theaters': S('the stages of the Song\'s entertainment quarters; plain'), 'Multiple theaters': S('the Song capitals\' quarters of scores of stages; plain', ['MENG1147']),
  'Opera house': R, 'Bardic college': R,
  'Gambling den': S(PLAIN), 'Gambling halls': S(PLAIN), 'Gambling district': S(PLAIN),
  'Brothel': S(PLAIN),
  'Brothel (red light district)': N('Brothel (pleasure quarter)', 'as the Red light district\'s rung', ['SUNQI884']),
  'Red light district': N('Pleasure quarter', 'the courtesans\' quarter (Chang\'an\'s northern ward; later Japan\'s licensed quarters) is a "pleasure quarter" in English; "red light" is a nineteenth-century phrase', ['SUNQI884', 'GERNET62']),
  'Fighting pits': S(PLAIN),
  'Gladiatorial school': R, 'Colosseum/arena': R,
  'Charlatan fortune tellers': S('fortune tellers crowded the markets; plain', ['GERNET62']),
  // CRIMINAL
  'Local fence': S(PLAIN), 'Fence (word of mouth)': S(PLAIN), 'Outlaw shelter': S(PLAIN), 'Bandit affiliate': S(PLAIN),
  'Smuggling waypoint': S('salt and tea were the smugglers\' goods there; plain'), 'Smuggling operation': S('as the waypoint; plain'), 'Smuggling network': S('as the waypoint; plain'),
  'Street gang': S(PLAIN), 'Multiple criminal factions': S(PLAIN),
  "Thieves' guild chapter": G(GAMEH), "Thieves' guild (powerful)": G(GAMEH),
  'Front businesses': S(PLAIN), 'Underground network': S(PLAIN), 'Underground city': G(GAMEH),
  'Rookery': R,
  'Whisper market': G(GAMEH),
  'Black market': S(PLAIN),
  'Black market bazaar': N('Black market quarter', '"bazaar" is the Persian and South Asian world\'s word; the like there was the "ghost market" of the Tang capital, a word that needs a gloss and would read as the supernatural at a table', ['MAP_GUISHI']),
  'Contract killer': S(PLAIN), "Assassins' guild": G(GAMEH), 'Kidnapping ring': S(PLAIN), 'Human trafficking network': S(PLAIN),
  // MAGIC
  'Traveling hedge wizard': G('the like is the village exorcist and diviner; no plain word reads better'), 'Hedge wizard': G('the like is the village exorcist and diviner; no plain word reads better'),
  "Wizard's tower": G(GAMEH), "Mages' guild": G(GAMEH), "Mages' district": G(GAMEH),
  'Academy of magic': G('the like is the court\'s bureau of divination and the calendar, whose name needs a gloss'),
  "Enchanter's shop": G(GAMEH), 'Scroll scribe': G('the like is the writer of talismans; no plain word reads better'),
  'Teleportation circle': G(GAMEH), 'Healer (divine, 1st level)': G(GAMEH), 'Planar embassy': G(GAMEH),
  // ADVENTURING
  "Adventurers' charter hall": G(GAMEH), "Multiple adventurers' guilds": G(GAMEH), 'Hireling hall': G(GAMEH), 'Hired blades': G(GAMEH), 'Dungeon delving supply district': G(GAMEH), "Sage's quarter": G(GAMEH),
  // EXOTIC
  'Planar traders': G(GAMEH), 'Dragon resident': G('that world\'s dragons are river kings; the game\'s wyrm is the game\'s own'), 'Golem workforce': G(GAMEH), 'Undead labor': G(GAMEH),
  'Dream parlors (high magic)': G(GAMEH), 'Airship docking (high magic)': G(GAMEH), 'Message network (high magic)': G(GAMEH),
});

/**
 * THE SOUTH-ASIAN-INSPIRED (`south_asian`): one key over the worlds of medieval India, north and south (the Gupta and
 * Rajput kingdoms, the Chola south, the Deccan), read in the age its profile evokes: temple tanks and bazaars, a quarter
 * for each trade with guilds to run it, councils and assemblies, merchant and craft corporations, religious
 * endowments, kings with layered feudatories. That world HAD lords, nobles and kings, so the lord's and the crown's
 * houses keep their plain names; its towns had councils of five and assemblies, not mayors. The Persian words of the
 * later Sultanate and Mughal ages are of a later age than the profile's.
 * @type {Readonly<Record<string, Verdict>>}
 */
const SA_LORD = 'that world had lords: the feudatories and chiefs who held villages and towns of a king (the samanta); "lord" is the plain word';
export const SOUTH_ASIAN = Object.freeze({
  // GOVERNMENT
  'Informal elder consensus': S('the village elders decided by consent (the elders who sat as "the five"); plain'),
  'Head-of-household consensus': S('the household heads deciding together; plain'),
  "Lord's reeve": S(`${SA_LORD}; the seam's "Lord's overseer" reads true`, ['SHARMA65']),
  'Household elder': S(PLAIN),
  "Lord's steward": S(`${SA_LORD}; his agent took the rents`, ['SHARMA65']),
  "Lord's appointee": S(`${SA_LORD}; a town held under a lord's officer reads true`, ['SHARMA65']),
  'Noble governor': S('a province or city held by a prince or a great feudatory, as a fief, was that world\'s own (the samanta; the later iqta); plain', ['SHARMA65', 'THAPAR02']),
  'Village headman': S('the village headman (the gramani, the mukhiya) is a "headman" in English; plain'),
  'Village reeve': S('the seam\'s "Village overseer" reads true: the village\'s chosen spokesman beside its headman and accountant, whose own words need a gloss'),
  'Town council': S('a town\'s council of its merchants and elders (the nagaram of the south, the mahajans of the west) is a council in plain English', ['HALL80']),
  'City administration': S('the city\'s superintendent and his clerks (the nagaraka); plain', ['KANGLE72']),
  'Village elder': S(PLAIN),
  'Mayor and council': N('Council of five', 'no mayor there: a town was run by a board of five (the panchakula of the inscriptions, whose president the governor named; the panchayat), "five" being the board\'s own name in plain English', ['MAP_PANCHAKULA', 'YADAVA73', 'MAJUMDAR18']),
  'Guild governance': S('guilds ruled beside the king\'s officers there (the town board of the Gupta plates sat the chief banker, the caravan leader and the chief artisan); "guild" is the English for the shreni', ['MAJUMDAR18', 'MAP_PANCHAKULA']),
  'Guild consortium': S('as guild governance, at a city\'s scale; plain', ['MAJUMDAR18']),
  'Merchant oligarchy': S('the merchant assemblies that ran market towns (the nagaram) are a merchant oligarchy in plain English', ['HALL80']),
  'City-state government': NC('no city of that world\'s medieval age governed itself as a polity (the old republics were long gone); the plain name stays (its face is RULED, "the first citizen")'),
  'Democratic assembly': N('Great assembly', 'the assembly that chose its committees by lot and decided by vote (the sabha of the southern inscriptions, which called itself the great assembly); "democratic" is the Greek world\'s word', ['NILAKANTA55', 'STEIN80']),
  'Royal seat': S('kings held court there; "royal seat" is plain and true'),
  'Town crier': S('royal orders went out by the beat of a drum; "crier" is the plain word'),
  // INFRASTRUCTURE
  'Dwellings (1-8)': S(PLAIN), 'Dwellings (5-25)': S(PLAIN), 'Dwellings (15-100)': S(PLAIN),
  'Housing (75-650 households)': S('plain; the houses stood in the trades\' quarters'), 'Housing (500-4000 households)': S('plain; the houses stood in the trades\' quarters'), 'Housing (3500+ households)': S('plain; the houses stood in the trades\' quarters'),
  'Water source': S('a well; plain'),
  'Multiple water sources': N('Wells and tanks', 'a village there drew its water from wells and from its tank, the stepped reservoir the profile names; the rung above is "Tanks and water channels", RULED', ['STEIN80', 'LIVINGSTON02']),
  'Aqueduct or water system': R,
  'Advanced water infrastructure': N('Stepwells and great tanks', 'a great city\'s water was its stepwells and great reservoirs with their channels (the stepwells of the west, the great tanks of the south), not aqueducts', ['LIVINGSTON02', 'STEIN80']),
  'Town hall': S('the hall where a town\'s assembly met and its records were kept; plain'),
  'City hall': S('as the town hall, at a city\'s scale; plain'),
  'Palace/government complex': S('the king\'s palace and his offices; plain'),
  'Courthouse': S('the king\'s court of law (the dharmasthana); plain', ['KANGLE72']),
  'Multiple courthouses': S(PLAIN), 'Multiple court buildings': S(PLAIN),
  'Small prison/stocks': S('a lockup and public punishment; plain'),
  'Large prison': S(PLAIN), 'Massive prison': S(PLAIN),
  'Workhouse': R,
  'Sewage system': S('drains; plain'),
  'Great library': S('the great monastic libraries (Nalanda\'s) are great libraries in plain English', ['THAPAR02']),
  // DEFENSE
  'Palisade': S(PLAIN), 'Palisade or earthworks': S(PLAIN),
  'Town walls': S('the fortified precincts and gates the profile names; plain'), 'City walls and gates': S(PLAIN), 'Massive walls and fortifications': S(PLAIN),
  'Gates (if walled)': S(PLAIN),
  'Household levy': S('the district levies the profile names; plain'),
  'Citizen militia': N('Village militia', 'no citizens there: the villagers\' own levy and watch; plain', ['STEIN80']),
  'Town watch': S('the town watchmen; plain'), 'Professional city watch': S('the city watch under its superintendent; plain', ['KANGLE72']),
  'Village watch': S('the village watchman; plain'),
  'Barracks': S(PLAIN), 'Garrison': S(PLAIN), 'Multiple garrisons': S(PLAIN),
  'Citadel': S('the fort within the walls; plain (its face is RULED, "the keeper of the citadel")'),
  'Free company hall': R,
  'Mercenary quarter': S('hired soldiers from far and near served there; plain'),
  "Veteran's lodge": S(PLAIN),
  "Warden's Lodge": G('the game\'s own ranger hall; that world\'s forest wardens are the like, and the plain words read true'),
  // ECONOMY
  'Subsistence farming': S(PLAIN), 'Farmland': S(PLAIN), 'Common grazing land': S('the village\'s grazing commons; plain'), 'Communal root cellar': S('a storage pit; plain'),
  'Fishing community': S(PLAIN), "Fisher's landing": S(PLAIN), 'Fishmonger': S(PLAIN), 'Fish market': S(PLAIN),
  'Shepherd collective': S(PLAIN), 'Shepherd': S(PLAIN), 'Dairy farmer': S('milk, curd and ghee were that world\'s own; plain'),
  'Beekeeper': S('honey was gathered and kept; plain'), 'Wildfowler': S(PLAIN), "Woodcutter's camp": S(PLAIN), 'Charcoal burner': S(PLAIN),
  'Peat cutter': NC('no peat was cut for fuel there (the first reader\'s cell); the name stays'),
  'Mine (open cast)': S(PLAIN), 'Mine': S(PLAIN), 'Stone quarry': S('the quarries that cut the temples\' stone; plain'),
  'Salt works': S('the salt pans of the coasts and the salt lakes; plain'),
  "Hunter's lodge": S(PLAIN), "Furrier's district": S('furs came down from the mountains to the northern courts; plain'),
  'Periodic market': S('the market that met on fixed days; plain'),
  'Weekly market': S('that world kept the seven-day week, and the village\'s weekly market (the haat) met on its day; plain'),
  'Daily markets': R, 'District markets (5-10)': R,
  'Market square': R, 'Multiple market squares': R,
  'Annual fair': N('Temple fair', 'the great yearly fair came with a temple\'s festival and its pilgrims, the region\'s traders and cattle with them', ['STEIN80', 'HALL80']),
  'Major annual fairs': N('Temple fairs', 'as the rung below, at a city\'s scale', ['STEIN80', 'HALL80']),
  'International trade center': N("Foreign merchants' exchange", 'the port cities\' exchanges where foreign merchants traded through the guilds and brokers (the colonies of traders from over the sea); "international" is a modern word', ['HALL80', 'THAPAR02']),
  'Merchant guilds (3-8)': S('the merchant guilds (the shreni; the great itinerant guilds of the south) are guilds in English', ['HALL80']), 'Merchant guilds (15-40)': S('the merchant guilds are guilds in English', ['HALL80']), 'Merchant guilds (50-100+)': S('the merchant guilds are guilds in English', ['HALL80']),
  'Money changers': S('the money changers and bankers of the bazaar; plain'),
  'Banking houses': S('the great banking houses (the sreshthin, the chief bankers); plain', ['MAJUMDAR18']), 'Banking district': S(PLAIN),
  'Pawnbroker': S('lending against pledges; plain'),
  'Wayside inn': N('Wayside rest house', 'the road\'s lodging there was the rest house kings and merchants endowed for travellers and pilgrims, "rest house" being the plain English for it', ['STEIN80', 'THAPAR02']),
  "Travelers' inn": N("Travelers' rest house", 'as the wayside rest house: traders, pilgrims and travellers lodged and ate at the endowed rest house', ['STEIN80', 'THAPAR02']),
  'Inn (multiple)': S('a town\'s lodgings for merchants; plain'),
  'Inns and taverns (district)': S('plain; the drink there was palm wine and the rest (the RULED rung is "Palm-wine house")'),
  'Alehouse': R, 'Ale house': R,
  'Taverns (5-20)': NW('the drinking houses the old law regulated (the panagara); the word needs a gloss and "tavern" says as much', ['KANGLE72']),
  'Coaching inn': R,
  'Caravanserai': S('the walled lodgings of the northern roads were caravanserais (the sarai); English has the word from the Persian world that reached this one'),
  'Waystation': S(PLAIN),
  "Caravaneer's post": S('the caravans of pack oxen and their leaders (the sarthavaha); plain'), "Caravan masters' exchange": S('as the post; plain'),
  "Carriers' hiring hall": S(PLAIN), "Carriers' guild": S(PLAIN),
  'Pack animal trader': S('plain (its face is RULED, "the horse-dealer")'),
  'Stable yard': S(PLAIN), 'Stable master': S(PLAIN), 'Stable district': S('the cavalry and horse yards the profile names; plain'), 'Beast trainers': S('elephants, horses and hawks were trained there; plain'),
  'Post relay station': S('the relays of runners and horses that carried the king\'s post; plain'),
  'River ferry': S(PLAIN), 'River boatyard': S(PLAIN), 'Shipyard': S(PLAIN), 'Barge and river transport company': S(PLAIN),
  'Docks/port facilities': S(PLAIN), "Harbour master's office": S(PLAIN), 'Toll bridge': S(PLAIN),
  'Customs house': S('the customs post on roads and at the ports (the mandapika of the inscriptions); plain'),
  'Town granary': S(PLAIN), 'City granaries': S('the king\'s storehouses of grain; plain', ['KANGLE72']), 'State granary complex': S('as the city\'s, at a realm\'s scale; plain', ['KANGLE72']),
  'Merchant warehouses': S(PLAIN), 'Warehouse district': S(PLAIN),
  'Public bathhouse': NW('that world bathed at the steps of its tanks and rivers (the ghats), a word that needs a gloss at most tables; the heated bathhouse came later with the Persian world; "public bathhouse" says as much'),
  'Slave market': S('persons were sold there too; plain'), 'Slave market district': S('as the slave market; plain'),
  'Auction house': S(PLAIN), 'Assay office': S('the goldsmiths tested metal on the touchstone; plain'),
  'Mint': S(PLAIN), 'Mint (official)': S(PLAIN),
  'Listening post': G('the game\'s own road-news house; that world\'s like was the king\'s spies and news-writers'),
  "Chroniclers' exchange": G('the game\'s own news house; that world\'s like was the court\'s news-writers'),
  // CRAFTS
  'Access to external mill': ST, 'Mill': ST, 'Mills (2-5)': ST,
  'Maltster': NC('no malt was made for brewing there (the first reader\'s cell); the name stays'),
  'Resident smith (part-time)': S(PLAIN), 'Blacksmith': S(PLAIN), 'Blacksmiths (3-10)': S(PLAIN), 'Specialized metalworkers': S('the steel of that world was famed; plain'),
  'Jeweller': S(PLAIN), 'Luxury goods quarter': S('silks, spices and precious goods; plain'),
  'Carpenter (part-time)': S(PLAIN), 'Carpenter': S(PLAIN), 'Carpenters (5-15)': S(PLAIN), 'Thatcher': S(PLAIN),
  'Cooper': NC('stores and loads went in earthen jars and leather vessels there; the barrel was not that world\'s (RECALLED; not searched); the name stays, no house withheld'),
  'Apothecary': NW('the physician\'s dispensary and the druggist (the vaidya, the gandhika); the words need a gloss and "apothecary" says as much'),
  'Apothecary (established)': NW('as the apothecary; the words need a gloss'), 'Apothecary district': NW('as the apothecary; the words need a gloss'),
  'Bowyer & fletcher': S(PLAIN), 'Bowyers & fletchers (guild)': S(PLAIN),
  'Sawmill': NC('timber was sawn by hand there; a saw driven by water or ox is not known to this reader in that world (RECALLED; not searched); the name stays'),
  'Sawmill (commercial)': NC('as the Sawmill; the name stays'),
  'Brewer': S('grain liquor (sura) was brewed there; "brewer" is plain (the lines\' ale is the drink\'s family, N-11 point 5 (e))'),
  'Brewery': S('as the Brewer; plain'),
  'Vintner': R,
  'Tannery': S(PLAIN), 'Tanners': S(PLAIN), 'Tanner (established)': S(PLAIN),
  'Fuller': S('cotton cloth was washed, whitened and beaten to finish it; "fuller", the old English cloth-whitener, reads true'),
  'Dyer': S('the indigo and madder dyers; plain'), 'Weavers/Textile workers': S('the cotton weavers of that world were famed; plain'), 'Potter': S(PLAIN), 'Brickmaker': S(PLAIN),
  'Cobbler': S(PLAIN), "Cobbler's guild": S(PLAIN), 'Tailor': S(PLAIN), "Tailor's guild": S(PLAIN),
  'Butchers (3-8)': S('plain; the meat line is ruled (goat, mutton and fowl)'), 'Bakers (5-15)': ST,
  'Smelter': S(PLAIN),
  'Chandler': NC('that world lit its rooms with oil lamps; candles of tallow were not its own (RECALLED; not searched); the name stays'),
  'Glassblower': S('glass beads and bangles were made there; plain'), 'Glassmakers': S('as the glassblower; plain'),
  'Ropemaker': S('the coir and hemp rope-makers; plain'), 'Midwife': S(PLAIN), 'Woodcarver': S(PLAIN), 'Village scribe': S('the village accountant and letter-writer; plain'),
  'Printing house': NC('that world copied its books by hand on palm leaf and birch bark; printing came with the Portuguese (1556); the name stays'),
  "Cartographer's workshop": S('maps were drawn there (routes, pilgrimages, temple plans), if rarely; plain', ['SCHWARTZBERG92']), "Cartographer's guild": S('as the workshop; plain', ['SCHWARTZBERG92']),
  'Craft guilds (5-15)': S('the craft guilds (the shreni) the profile names; plain', ['MAJUMDAR18']), 'Craft guilds (30-80)': S('the craft guilds; plain'), 'Craft guilds (100-150+)': S('the craft guilds; plain'),
  'Alchemist shop': G('the game\'s potion-seller; that world\'s alchemists (the makers of elixirs from mercury) are alchemists in English'),
  'Alchemist quarter': G('as the alchemist\'s shop'),
  // RELIGIOUS
  'Wayside shrine': S('the roadside shrine under its tree; plain'),
  'Access to parish church': R, 'Parish church': R, 'Parish churches (2-5)': R, 'Parish churches (10-30)': R, 'Parish churches (50-100+)': R,
  'Burial ground': R, 'Graveyard': R, 'Parish burial grounds': R, 'Burial grounds and charnel house': R, 'Cemetery network': R,
  'Priest (resident)': S('the village temple\'s priest; "priest" is plain (the faith\'s own word is not printed)'),
  'Monastery or friary': S('the seam\'s "Monastic house" reads true: the monasteries of that world'),
  'Multiple monasteries': S(PLAIN), 'Major monasteries (5-10)': S('the great monasteries of learning (Nalanda); plain', ['THAPAR02']),
  'Cathedral (10,000+ only)': R, 'Great cathedral': R,
  'Small hospital': NW('the hospital endowed at a temple beside its college (the "house of the sick", fifteen beds, at Tirumukkudal); the word needs a gloss and "hospital" says as much', ['MAP_TIRUMUKKUDAL']),
  'Major hospital': NW('as the small hospital, endowed by kings; the word needs a gloss'), 'Hospital network': NW('as the small hospital; the word needs a gloss'),
  'Almshouse': N('Feeding house', 'the charity there was food: the endowed feeding houses that fed pilgrims, the poor and the old, the "feeding" the profile names among the sacred institutions\' civic work', ['NILAKANTA55', 'STEIN80']),
  'Foundling home': NC('a house for foundlings is not known to this reader in that world (RECALLED; not searched); the name stays'),
  'Druid Circle': R,
  'Elder Grove Council': G('the game\'s own council of grove keepers; that world\'s sacred groves (the kavu of the south, the devrai of the west) are the like'),
  // ENTERTAINMENT
  'Village musician': S(PLAIN), 'Traveling performers': S('the wandering players, acrobats and puppeteers; plain'),
  'Theaters': S('the theatre halls of the old dramaturgy and the temples\' dance halls; plain'), 'Multiple theaters': S(PLAIN),
  'Opera house': R, 'Bardic college': R,
  'Gambling den': S('the gaming houses the old law licensed; plain', ['KANGLE72']), 'Gambling halls': S(PLAIN), 'Gambling district': S(PLAIN),
  'Brothel': S(PLAIN),
  'Brothel (red light district)': N("Brothel (courtesans' quarter)", 'as the Red light district\'s rung', ['KAMASUTRA', 'SHUDRAKA']),
  'Red light district': N("Courtesans' quarter", 'the city\'s courtesans\' quarter (the vesha of the old dramas and manuals) is a "courtesans\' quarter" in English; "red light" is a nineteenth-century phrase', ['KAMASUTRA', 'SHUDRAKA']),
  'Fighting pits': S('cock, ram and quail fights; plain'),
  'Gladiatorial school': R, 'Colosseum/arena': R,
  'Charlatan fortune tellers': S('fortune tellers and false astrologers of the bazaar; plain'),
  // CRIMINAL
  'Local fence': S(PLAIN), 'Fence (word of mouth)': S(PLAIN), 'Outlaw shelter': S(PLAIN), 'Bandit affiliate': S(PLAIN),
  'Smuggling waypoint': S(PLAIN), 'Smuggling operation': S(PLAIN), 'Smuggling network': S(PLAIN),
  'Street gang': S(PLAIN), 'Multiple criminal factions': S(PLAIN),
  "Thieves' guild chapter": G(GAMEH), "Thieves' guild (powerful)": G(GAMEH),
  'Front businesses': S(PLAIN), 'Underground network': S(PLAIN), 'Underground city': G(GAMEH),
  'Rookery': R,
  'Whisper market': G(GAMEH),
  'Black market': S(PLAIN),
  'Black market bazaar': S('"bazaar" is the word English took from this world; plain'),
  'Contract killer': S(PLAIN), "Assassins' guild": G(GAMEH), 'Kidnapping ring': S(PLAIN), 'Human trafficking network': S(PLAIN),
  // MAGIC
  'Traveling hedge wizard': G('the like is the village exorcist and charm-maker; no plain word reads better'), 'Hedge wizard': G('the like is the village exorcist and charm-maker; no plain word reads better'),
  "Wizard's tower": G(GAMEH), "Mages' guild": G(GAMEH), "Mages' district": G(GAMEH), 'Academy of magic': G(GAMEH),
  "Enchanter's shop": G(GAMEH), 'Scroll scribe': G('the like is the writer of charms and amulets; no plain word reads better'),
  'Teleportation circle': G(GAMEH), 'Healer (divine, 1st level)': G(GAMEH), 'Planar embassy': G(GAMEH),
  // ADVENTURING
  "Adventurers' charter hall": G(GAMEH), "Multiple adventurers' guilds": G(GAMEH), 'Hireling hall': G(GAMEH), 'Hired blades': G(GAMEH), 'Dungeon delving supply district': G(GAMEH), "Sage's quarter": G('the game\'s own; the pandits\' quarter is the like, a word English has but whose meaning there is the learned man; the plain name reads true'),
  // EXOTIC
  'Planar traders': G(GAMEH), 'Dragon resident': G('that world\'s serpent kings (the naga) are the like; the game\'s wyrm is the game\'s own'), 'Golem workforce': G(GAMEH), 'Undead labor': G(GAMEH),
  'Dream parlors (high magic)': G(GAMEH), 'Airship docking (high magic)': G(GAMEH), 'Message network (high magic)': G(GAMEH),
});

/**
 * Cells the chair ruled AS PRINTED TODAY (N-11 point 5's table, N-12 point 4 (d)): RULED, keeping today's label. A note
 * where this reader judges one (COMMON point 13).
 */
export const RULED_AS_TODAY = Object.freeze({
  east_asian: Object.freeze({
    'Cathedral (10,000+ only)': 'N-11 point 5', 'Great cathedral': 'N-11 point 5',
    'Burial ground': 'N-11 point 5', 'Graveyard': 'N-11 point 5', 'Parish burial grounds': 'N-11 point 5', 'Cemetery network': 'N-11 point 5',
    'Daily markets': 'N-11 point 5', 'District markets (5-10)': 'N-11 point 5',
    'Aqueduct or water system': 'N-11 point 5; JUDGED: "aqueduct" is Rome\'s word, and the cities of that world drew their water by canals and wells (Chang\'an\'s canals from the hills); "Water canals" is a candidate for the chair',
    'Opera house': 'N-11 point 5; judged right: English calls that world\'s sung drama "opera"',
    'Vintner': 'N-12 point 4 (d); judged right: grape wine was known there (the Tang\'s western wine)',
  }),
  south_asian: Object.freeze({
    'Cathedral (10,000+ only)': 'N-11 point 5; judged right: "Great temple" is that world\'s own',
    'Great cathedral': 'N-11 point 5; judged right: "Grand temple" is that world\'s own',
  }),
});

/** A judgement of this reader's beside a RULED cell that is not ruled as today (COMMON point 13), by culture. */
export const RULED_JUDGED = Object.freeze({
  east_asian: Object.freeze({
    'Market square': 'judged right: the Tang capitals\' walled market wards; a Song town traded along its streets, and "market ward" still reads true',
  }),
  south_asian: Object.freeze({
    'Market square': 'judged right: "bazaar" is the word English took from this world',
    'Aqueduct or water system': 'judged right: the profile\'s own words; the rungs below and above take the same water (Wells and tanks; Stepwells and great tanks)',
    'Burial ground': 'judged right as a name; its lines are the row builder\'s, written whole or struck (N-12 point 4 (f))',
  }),
});

/**
 * THE FACES. A face follows its house; a NEW face is proposed here with its title and its honorific pool (the pool itself
 * is the cultures' builder's, N-12 point 5 (e): see the report's table FOR THE CULTURES' LANE).
 * @type {Readonly<Record<string, Readonly<Record<string, { title: string, honorifics: string[], why: string }>>>>}
 */
const F = (title, honorifics, why) => Object.freeze({ title, honorifics: Object.freeze(honorifics), why });
export const FACES = Object.freeze({
  east_asian: Object.freeze({
    "the lord's appointee": F('the county magistrate', ['County Magistrate'], 'with its house, the County office (EA-4\'s magistrate); the RULED "Lord\'s Agent" served a lord who is not this world\'s; "Magistrate" alone is the courthouse face\'s own name'),
    'the governor': F('the prefect', ['Prefect'], 'with its house, the Prefecture (EA-4\'s prefect); the office words are EA-4\'s to build'),
    'the first councillor': F('the senior elder', ['Elder'], 'with its house, the Council of elders'),
    'the mayor': F('the chief ward head', ['Ward Head'], 'with its house, the Council of ward heads (EA-4\'s ward head); the RULED "Mayor" names an office that world had not'),
    'the exchange master': F('the trade commissioner', ['Trade Commissioner'], 'with its house, the Office of foreign trade'),
    'the tavern keeper': F('the wine-house keeper', ['Wine-House Keeper'], 'with its house, the Wine houses'),
    'the caravanserai keeper': F('the hostel keeper', ['Hostel Keeper'], "with its house, the Merchants' hostel"),
  }),
  south_asian: Object.freeze({
    'the mayor': F('the head of the five', ['Head of the Five'], 'with its house, the Council of five (the office register\'s "Sarpanch", head of the five, in plain English); the RULED "Mayor" names an office that world had not'),
  }),
});
/** A face kept as it prints, with a reason of its own (the rest take the reason their houses give). */
export const FACE_NOTES = Object.freeze({
  east_asian: Object.freeze({
    'the magistrate': 'the courthouse is not renamed and "the magistrate" reads true of a court of law; in a town that also holds the County office the governing card reads "the county magistrate", so the two are told apart (weighed: "the judge", left, since that world\'s judge was the magistrate himself)',
    'the reeve': 'prints "the overseer" today, which fits both its houses (the Estate overseer and the Village overseer); kept',
    'the steward': 'its house becomes the Estate steward and the title reads true there; the RULED honorific stands',
    'the monarch': "the owner's overlay and EA-4 hold it; the Palace city reads true beside the sovereign's word",
    'the almoner': 'kept: an almoner gave out the monasteries\' alms there too',
    'the impresario': 'kept with its house, the Opera house, RULED as today',
  }),
  south_asian: Object.freeze({
    'the speaker of the assembly': 'its house becomes the Great assembly, and the speaker of an assembly reads true there',
    'the innkeeper': 'kept: it serves the two rest houses and the inns alike, and a rest house had its keeper',
    'the almoner': 'kept with the Feeding house: the almoner gave out its food',
    'the exchange master': "kept with the Foreign merchants' exchange",
    'the reeve': 'prints "the overseer" today, which reads true of both its houses',
  }),
});

/**
 * THE LINES (start file point 6; N-11 point 5 (e)): per renamed house, the OLD words its lines must not keep in that
 * culture (the word the renaming leaves, or what the new name denies), and the phrases that stand in their place there.
 * A line with an old word that no phrase here covers is NOT PRINTABLE YET.
 * @type {Readonly<Record<string, Readonly<{ old: RegExp | null, twins: Readonly<Record<string, ReadonlyArray<[RegExp, string]>>> }>>>}
 */
export const LINES = Object.freeze({
  "Lord's reeve": { old: /\b(lord|lords|lord's|noble)\b/i, twins: { east_asian: [[/\bdistant lord\b/, 'distant proprietor'], [/\ba lord who never visits\b/, 'a proprietor who never visits']] } },
  "Lord's steward": { old: /\b(lord|lords|lord's|noble|noble's)\b/i, twins: { east_asian: [[/\bA lord's (agent|steward)\b/, "A proprietor's $1"], [/\bthe lord's\b/, "the proprietor's"], [/\bthe lord\b/, 'the proprietor'], [/\bthe noble's will\b/, "the proprietor's will"], [/\bnoble authority\b/, "the proprietor's authority"]] } },
  "Lord's appointee": { old: /\b(lord|lords|lord's|noble)\b/i, twins: { east_asian: [[/\bA lord's appointed official\b/, 'An official the court appointed'], [/\bnoble authority\b/, "the court's authority"], [/\bwhose noble warrant\b/, 'whose warrant from the court'], [/\brents and taxes owed to the lord\b/, 'taxes and dues owed to the court'], [/\bthe lord's\b/, "the court's"]] } },
  'Noble governor': { old: /\b(noble|noble's|royal|ducal|fief|duke)\b/i, twins: { east_asian: [[/\bA governor appointed by king or duke\b/, 'A prefect appointed by the court'], [/\ba royal or ducal appointee\b/, 'a prefect sent by the court'], [/\bthe city (operates|runs) as a noble fief\b/, 'the city $1 as a prefecture of the realm'], [/\bthe city being worked as a noble's fief\b/, 'the city being worked as a prefecture of the realm'], [/^Noble administration$/, 'Prefectural administration'], [/\bthe crown or great noble house\b/, 'the court'], [/\bnoble court circles\b/, "the circles of the court's officials"], [/^Noble patronage\b/, "The prefect's patronage"]] } },
  'Town council': { old: /\bcitizens?\b/i, twins: { east_asian: [[/\bA council of prominent citizens\b/, "A council of the town's elders"], [/\bA loose council of leading citizens\b/, "A loose council of the town's leading elders"]] } },
  'Mayor and council': { old: /\bmayor\w*/i, twins: { east_asian: [[/\bA mayor and council\b/, 'The ward heads in council']], south_asian: [[/\bA mayor and council\b/, 'A council of five']] } },
  'Royal seat': { old: /\broyal\b/i, twins: { east_asian: [[/^Royal audience$/, 'Audience at court'], [/\ba royal governor\b/, 'a governor of the court'], [/\broyal administration\b/, "the court's administration"]] } },
  'Palace/government complex': { old: /\broyal\b/i, twins: { east_asian: [[/^Royal audiences$/, 'Audiences at court']] } },
  'Weekly market': { old: /\bweek\w*/i, twins: { east_asian: [[/\bA weekly sale of local goods\b/, 'A sale of local goods every fifth day'], [/\bthe heartbeat of the week\b/, 'the heartbeat of the five-day round'], [/\beconomic heartbeat of the week\b/, 'economic heartbeat of the five-day round']] } },
  'Annual fair': { old: null, twins: {} },
  'Major annual fairs': { old: null, twins: {} },
  'International trade center': { old: /\binternational\b/i, twins: { east_asian: [[/\binternational merchant representatives\b/, "foreign merchants' representatives"]], south_asian: [[/\binternational merchant representatives\b/, "foreign merchants' representatives"]] } },
  'Inns and taverns (district)': { old: /\btavern\w*/i, twins: { east_asian: [] } },
  'Taverns (5-20)': { old: /\btavern\w*/i, twins: { east_asian: [[/\bmost taverns\b/, 'most wine houses']] } },
  'Caravanserai': { old: /\bcaravanserai\w*/i, twins: { east_asian: [] } },
  'City granaries': { old: null, twins: {} },
  'State granary complex': { old: null, twins: {} },
  'Citizen militia': { old: /\bcitizens?\b/i, twins: { east_asian: [[/\bArmed citizen response\b/, "Armed villagers' response"]], south_asian: [[/\bArmed citizen response\b/, "Armed villagers' response"]] } },
  'Brothel (red light district)': { old: /\bred[- ]light\b/i, twins: { east_asian: [] } },
  'Red light district': { old: /\bred[- ]light\b/i, twins: { east_asian: [] } },
  'Black market bazaar': { old: /\bbazaars?\b/i, twins: { east_asian: [[/\ba permanent underground bazaar\b/, 'a permanent underground market']] } },
  'Democratic assembly': { old: /\b(democratic|democracy|citizens?)\b/i, twins: { south_asian: [[/\bA citizen assembly\b/, "An assembly of the city's householders"], [/\ban assembly of citizens\b/, "an assembly of the city's householders"], [/\bA citizens' assembly\b/, "A householders' assembly"], [/\bEligible citizens\b/, 'Eligible householders'], [/\bcitizen grievances\b/, "householders' grievances"], [/\bwhere citizens can speak\b/, 'where householders can speak'], [/^Citizen registration$/, 'Registration of members'], [/\bRegister as a citizen\b/, 'Register as a member']] } },
  'Multiple water sources': { old: null, twins: {} },
  'Advanced water infrastructure': { old: /\baqueducts?\b/i, twins: { south_asian: [[/\bMultiple aqueducts, cisterns, and distributed fountains\b/, 'Stepwells, great tanks, and channels to every quarter'], [/\bAqueducts, cisterns, and fountains throughout\b/, 'Stepwells, tanks, and channels throughout'], [/\bSeveral aqueducts feed cisterns and fountains\b/, 'Several great tanks feed channels and stepwells']] } },
  'Wayside inn': { old: /\binns?\b/i, twins: { south_asian: [[/\bthere would be no inn\b/, 'there would be no rest house']] } },
  "Travelers' inn": { old: /\binns?\b/i, twins: { south_asian: [[/\bA single inn\b/, 'A single rest house'], [/\bone inn\b/, 'one rest house'], [/\bA lone inn\b/, 'A lone rest house']] } },
  'Almshouse': { old: /\b(almshouses?|burial|buried|graves?)\b/i, twins: { south_asian: [[/^Burial of the poor$/, 'Last rites of the poor']] } },
});

/** For the scan's count of towns (as the first reader's OLD_WORDS): the old words of each renamed house. */
export const OLD_WORDS = Object.freeze(Object.entries(LINES).filter(([, l]) => l.old).map(([name, l]) => [new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`), l.old]));

/** Each culture's verdicts. */
export const BY_CULTURE = Object.freeze({ east_asian: EAST_ASIAN, south_asian: SOUTH_ASIAN });
