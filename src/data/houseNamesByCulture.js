/**
 * data/houseNamesByCulture.js - THE DOOR'S TABLE, A FILE OF ITS OWN (SOUTH ASIAN BUILD 3, the names' seam; the chair's
 * N-17 point 8 (b)). The table moved here whole from `domain/display/churchLinesElsewhere.js`, which reads it through the
 * one door, `houseNameShownIn`, and re-exports it. From the seam's commit this file is the names' seat's to write.
 *
 * A house's printed name keyed by its STORED name and the town's culture (the chair's N-8 point 4 (a), N-11 point 2). A cell
 * prints that name; a culture with no cell prints the seam's label as today. `plain` is the blend's column: a blended town
 * prints the seam's label, save where that label is itself one culture's word. Rows join only by the chair's word, each
 * with its lines (N-11 point 3): the lines in `houseNameLinesByCulture.js`, a face's role word in
 * `houseRoleWordsByCulture.js`. Every form a row prints stands where a withheld house's forms are listed
 * (tests/security/doorFormsWithheld.test.js).
 *
 * Data only: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/churchLinesElsewhere.test.js
 * @enforced-by tests/domain/display/houseNamesSeam.test.js
 * @type {Readonly<Record<string, Readonly<Record<string, string>>>>}
 */
// CULTURES WIRE 1 (the chair's ruling (b)): the West-African-inspired culture's faith's houses print the plain cells (a shrine
// and its plural); the Grove Circle is every culture's plain cell. No house of its peoples' own word was admitted. The
// East-African-inspired culture the same, and its highland people's two words: Katama (the royal seat), Gebeya (the market square).
export const HOUSE_NAMES_BY_CULTURE = Object.freeze({
  'Druid Circle': Object.freeze({ plain: 'Grove Circle', arabic: 'Grove Circle', east_asian: 'Grove Circle', mesoamerican: 'Grove Circle', south_asian: 'Grove Circle', steppe: 'Grove Circle', latin: 'Grove Circle', germanic: 'Grove Circle', slavic: 'Grove Circle', greek: 'Grove Circle', norse: 'Grove Circle', west_african: 'Grove Circle', east_african: 'Grove Circle' }),
  'Daily markets': Object.freeze({ south_asian: 'Daily bazaars' }),
  'District markets (5-10)': Object.freeze({ south_asian: 'District bazaars' }),
  'Annual fair': Object.freeze({ east_asian: 'Temple fair', south_asian: 'Temple fair' }),
  'Major annual fairs': Object.freeze({ east_asian: 'Temple fairs', south_asian: 'Temple fairs' }),
  'International trade center': Object.freeze({ east_asian: 'Office of foreign trade', south_asian: 'Foreign merchants\' exchange', arabic: 'Foreign merchants\' hall', mesoamerican: 'Merchants\' house', steppe: 'Foreign merchants\' hall', latin: 'Emporium', slavic: 'Merchants\' court', greek: 'Emporium', norse: 'Trading hall', celtic: 'Strangers\' market' }),
  'Wayside inn': Object.freeze({ south_asian: 'Wayside rest house', celtic: 'Wayside hostel' }),
  'Travelers\' inn': Object.freeze({ south_asian: 'Travellers\' rest house', celtic: 'Hostel' }),
  'Access to parish church': Object.freeze({ east_asian: 'Access to a temple', south_asian: 'Access to a temple', arabic: 'Access to a prayer hall', mesoamerican: 'Access to a temple', west_african: 'Access to a shrine', east_african: 'Access to a shrine' }),
  'Parish church': Object.freeze({ east_asian: 'Temple', south_asian: 'Temple', arabic: 'Prayer hall', mesoamerican: 'Temple', latin: 'Temple', greek: 'Temple', norse: 'Temple', celtic: 'Sacred enclosure', west_african: 'Shrine', east_african: 'Shrine' }),
  'Almshouse': Object.freeze({ south_asian: 'Feeding house' }),
  'Mayor and council': Object.freeze({ east_asian: 'Council of ward heads', south_asian: 'Council of five', latin: 'Magistrates and council', germanic: 'Burgomaster and council', greek: 'Magistrates and council', norse: 'Chieftain and assembly', celtic: 'Council of the kindreds' }),
  'Multiple water sources': Object.freeze({ south_asian: 'Wells and tanks' }),
  'Aqueduct or water system': Object.freeze({ south_asian: 'Tanks and water channels', arabic: 'Water channels and cisterns', latin: 'Aqueduct', germanic: 'Conduits and fountains' }),
  'Workhouse': Object.freeze({ east_asian: 'Labour house', south_asian: 'Labour house', arabic: 'Labour house', mesoamerican: 'Labour house', steppe: 'Labour house', latin: 'Labour house', germanic: 'Labour house', slavic: 'Labour house', greek: 'Labour house', norse: 'Labour house', celtic: 'Labour house' }),
  'Citizen militia': Object.freeze({ east_asian: 'Village militia', south_asian: 'Village militia' }),
  'Free company hall': Object.freeze({ east_asian: 'Mercenary hall', south_asian: 'Mercenary hall', arabic: 'Mercenary hall', mesoamerican: 'Mercenary hall', steppe: 'Mercenary hall', latin: 'Mercenary hall', slavic: 'Mercenary hall', greek: 'Mercenary hall', norse: 'Mercenary hall', celtic: 'Mercenary hall' }),
  'Rookery': Object.freeze({ east_asian: 'Message loft', south_asian: 'Message loft', arabic: 'Message loft', mesoamerican: 'Message loft', steppe: 'Message loft', latin: 'Message loft', slavic: 'Message loft', greek: 'Message loft' }),
  'Opera house': Object.freeze({ south_asian: 'Hall of music and dance', arabic: 'Hall of music', mesoamerican: 'Hall of dance', steppe: 'Hall of music', latin: 'Hall of music', germanic: 'Hall of music', slavic: 'Hall of music', greek: 'Hall of music', norse: 'Skalds\' hall', celtic: 'Harpers\' hall' }),
  'Red light district': Object.freeze({ east_asian: 'Pleasure quarter', south_asian: 'Courtesans\' quarter', arabic: 'Pleasure quarter', mesoamerican: 'Pleasure quarter', steppe: 'Pleasure quarter', latin: 'Brothel quarter', germanic: 'Brothel quarter', slavic: 'Brothel quarter', greek: 'Brothel quarter', norse: 'Brothel quarter', celtic: 'Brothel quarter' }),
  'Brothel (red light district)': Object.freeze({ east_asian: 'Brothel (pleasure quarter)', south_asian: 'Brothel (courtesans\' quarter)', arabic: 'Brothel quarter', mesoamerican: 'Brothel quarter', steppe: 'Brothel quarter', latin: 'Brothels', germanic: 'Brothels', slavic: 'Brothels', greek: 'Brothels', norse: 'Brothels', celtic: 'Brothels' }),
  'Advanced water infrastructure': Object.freeze({ south_asian: 'Stepwells and great tanks', arabic: 'Great waterworks', mesoamerican: 'Great waterworks', steppe: 'Great waterworks', latin: 'Aqueducts', germanic: 'Waterworks', slavic: 'Waterworks', greek: 'Aqueducts and cisterns', norse: 'Town wells', celtic: 'Town wells' }),
  'Inns and taverns (district)': Object.freeze({ east_asian: 'Inns and wine houses (district)' }),
  'Parish churches (2-5)': Object.freeze({ east_asian: 'Temples', south_asian: 'Temples', arabic: 'Prayer halls', mesoamerican: 'Temples', latin: 'Temples', greek: 'Temples', norse: 'Temples', celtic: 'Sacred enclosures', west_african: 'Shrines', east_african: 'Shrines' }),
  'Parish churches (10-30)': Object.freeze({ east_asian: 'Temples', south_asian: 'Temples', arabic: 'Prayer halls', mesoamerican: 'Temples', west_african: 'Shrines', east_african: 'Shrines' }),
  'Parish churches (50-100+)': Object.freeze({ east_asian: 'Temples', south_asian: 'Temples', arabic: 'Prayer halls', mesoamerican: 'Temples', latin: 'Temples', greek: 'Temples', norse: 'Temples', celtic: 'Sacred enclosures', west_african: 'Shrines', east_african: 'Shrines' }),
  'Weekly market': Object.freeze({ east_asian: 'Five-day market' }),
  'Taverns (5-20)': Object.freeze({ east_asian: 'Wine houses' }),
  'Caravanserai': Object.freeze({ east_asian: 'Merchants\' hostel', germanic: 'Merchants\' inn' }),
  'City granaries': Object.freeze({ east_asian: 'Charity granaries' }),
  'State granary complex': Object.freeze({ east_asian: 'Ever-normal granaries', mesoamerican: 'Tribute granaries' }),
  'Lord\'s reeve': Object.freeze({ east_asian: 'Estate overseer', arabic: 'Emir\'s overseer', mesoamerican: 'Tribute collector', steppe: 'Khan\'s overseer' }),
  'Lord\'s steward': Object.freeze({ east_asian: 'Estate steward', arabic: 'Emir\'s steward', mesoamerican: 'Tribute steward', steppe: 'Khan\'s steward', norse: 'Jarl\'s steward' }),
  'Lord\'s appointee': Object.freeze({ east_asian: 'County office', arabic: 'Emir\'s appointee', steppe: 'Khan\'s appointee', germanic: 'Lord\'s bailiff', norse: 'Jarl\'s appointee' }),
  'Noble governor': Object.freeze({ east_asian: 'Prefecture', arabic: 'Sultan\'s governor', steppe: 'Khan\'s governor', norse: 'King\'s jarl' }),
  'Town council': Object.freeze({ east_asian: 'Council of elders', arabic: 'Town notables', mesoamerican: 'Ward heads\' council', steppe: 'Clan council' }),
  'Royal seat': Object.freeze({ east_asian: 'Palace city', steppe: 'Khan\'s court', slavic: 'Sovereign\'s court', norse: 'King\'s hall', east_african: 'Katama' }),
  'Palace/government complex': Object.freeze({ east_asian: 'Imperial city', arabic: 'Palace', mesoamerican: 'Palace', steppe: 'Palace', latin: 'Palace', germanic: 'Palace and chancery', slavic: 'Palace', greek: 'Palace', norse: 'Great hall', celtic: 'Great hall' }),
  'Town hall': Object.freeze({ arabic: 'Governor\'s hall', mesoamerican: 'Council house', steppe: 'Overseer\'s hall', latin: 'Council hall', norse: 'Assembly ground', celtic: 'Assembly green' }),
  'City hall': Object.freeze({ arabic: 'Governor\'s palace', mesoamerican: 'Great council house', steppe: 'Governor\'s hall', latin: 'Great council hall', norse: 'Assembly hall', celtic: 'Assembly hall' }),
  'Courthouse': Object.freeze({ arabic: 'Judge\'s court', mesoamerican: 'Judge\'s court', steppe: 'Judge\'s court' }),
  'Multiple courthouses': Object.freeze({ arabic: 'Judges\' courts', steppe: 'Judges\' courts', mesoamerican: 'Judges\' courts' }),
  'Multiple court buildings': Object.freeze({ arabic: 'Chief judges\' courts', steppe: 'High courts', mesoamerican: 'High courts' }),
  'Small prison/stocks': Object.freeze({ arabic: 'Small prison', mesoamerican: 'Small prison' }),
  'Great library': Object.freeze({ arabic: 'House of knowledge', mesoamerican: 'House of books' }),
  'Barge and river transport company': Object.freeze({ mesoamerican: 'Canoe transport company' }),
  'Public bathhouse': Object.freeze({ mesoamerican: 'Sweat bath', latin: 'Public baths', slavic: 'Steam bathhouse' }),
  'Cobbler': Object.freeze({ mesoamerican: 'Sandal-maker' }),
  'Cobbler\'s guild': Object.freeze({ mesoamerican: 'Sandal-makers\' guild' }),
  'Black market bazaar': Object.freeze({ mesoamerican: 'Great black market' }),
  'Wayside shrine': Object.freeze({ steppe: 'Wayside cairn', celtic: 'Holy well' }),
  'Democratic assembly': Object.freeze({ steppe: 'Great assembly', latin: 'People\'s assembly', germanic: 'Burghers\' assembly', slavic: 'People\'s assembly', norse: 'Freemen\'s assembly', celtic: 'Open assembly' }),
  'Monastery or friary': Object.freeze({ mesoamerican: 'Priests\' school' }),
  'Multiple monasteries': Object.freeze({ mesoamerican: 'Priests\' schools' }),
  'Major monasteries (5-10)': Object.freeze({ mesoamerican: 'Major priests\' schools' }),
  'Market square': Object.freeze({ latin: 'Forum', greek: 'Agora', east_african: 'Gebeya' }),
  'Multiple market squares': Object.freeze({ latin: 'Forums', greek: 'Agoras' }),
  'Alehouse': Object.freeze({ latin: 'Wine house', greek: 'Wine house' }),
  'Ale house': Object.freeze({ latin: 'Wine house', greek: 'Wine house' }),
  'Coaching inn': Object.freeze({ latin: 'Relay inn', germanic: 'Relay inn', slavic: 'Relay inn' }),
  'Printing house': Object.freeze({ latin: 'Copying house', greek: 'Copying house' }),
  'Cartographer\'s workshop': Object.freeze({ latin: 'Surveyor\'s workshop' }),
  'Cartographer\'s guild': Object.freeze({ latin: 'Surveyors\' guild' }),
  'Burial ground': Object.freeze({ south_asian: 'Cremation ground' }),
  'Cemetery network': Object.freeze({ south_asian: 'Cremation and burial grounds' }),
  'Parish burial grounds': Object.freeze({ south_asian: 'Cremation grounds', norse: 'Grave fields', celtic: 'Kin burial grounds' }),
  'Graveyard': Object.freeze({ south_asian: 'Burning ground', norse: 'Burial mounds' }),
  'Burial grounds and charnel house': Object.freeze({ latin: 'Great burial grounds', greek: 'Great burial grounds', norse: 'Great burial grounds' }),
  'Small hospital': Object.freeze({ latin: 'Healing temple', greek: 'Healing temple' }),
  'City-state government': Object.freeze({ latin: 'Republic', germanic: 'Free city council', norse: 'Free city council', celtic: 'Free city council' }),
  'Sewage system': Object.freeze({ latin: 'Sewers', germanic: 'Sewers', slavic: 'Sewers', greek: 'Sewers', norse: 'Sewers', celtic: 'Sewers' }),
  'Professional city watch': Object.freeze({ latin: 'Cohorts of the watch' }),
  'Bardic college': Object.freeze({ latin: 'College of music', slavic: 'College of music', greek: 'College of music', norse: 'Skalds\' school' }),
  'Colosseum/arena': Object.freeze({ latin: 'Amphitheatre', greek: 'Great arena', norse: 'Great arena' }),
  'Shepherd collective': Object.freeze({ germanic: 'Common flock', norse: 'Summer pasture', celtic: 'Summer pasture' }),
  'Docks/port facilities': Object.freeze({ germanic: 'Docks and wharves', norse: 'Landing and boat sheds', celtic: 'Docks and wharves' }),
  'Jeweller': Object.freeze({ germanic: 'Goldsmith', norse: 'Silversmith', celtic: 'Goldsmith' }),
  'Guild consortium': Object.freeze({ germanic: 'Council of guilds', norse: 'Council of guilds', celtic: 'Council of guilds' }),
  'Citadel': Object.freeze({ germanic: 'Castle', greek: 'Acropolis', norse: 'Stronghold', celtic: 'Hillfort' }),
  'Garrison': Object.freeze({ slavic: 'Retinue', norse: 'Warband', celtic: 'Warband' }),
  'Multiple garrisons': Object.freeze({ slavic: 'Retinues', norse: 'Warbands', celtic: 'Warbands' }),
  'Gladiatorial school': Object.freeze({ slavic: 'School of arms', greek: 'Wrestling school', norse: 'School of arms' }),
  'Dwellings (1-8)': Object.freeze({ norse: 'Longhouses', celtic: 'Roundhouses' }),
  'Dwellings (5-25)': Object.freeze({ norse: 'Longhouses', celtic: 'Roundhouses' }),
  'Dwellings (15-100)': Object.freeze({ norse: 'Longhouses', celtic: 'Roundhouses' }),
  'Town walls': Object.freeze({ norse: 'Earthen ramparts', celtic: 'Earthen ramparts' }),
  'City walls and gates': Object.freeze({ norse: 'Ramparts and gates', celtic: 'Ramparts and gates' }),
  'Massive walls and fortifications': Object.freeze({ norse: 'Great ramparts', celtic: 'Great ramparts' }),
  'Barracks': Object.freeze({ norse: 'Warriors\' hall', celtic: 'Warriors\' hall' }),
  'Traveling hedge wizard': Object.freeze({ norse: 'Wandering seer' }),
  'Hedge wizard': Object.freeze({ norse: 'Village seer' }),
  'Inn (multiple)': Object.freeze({ celtic: 'Hostels' }),
  'Cathedral (10,000+ only)': Object.freeze({ celtic: 'Great sanctuary' }),
  'Great cathedral': Object.freeze({ celtic: 'Grand sanctuary' }),
  'Village headman': Object.freeze({ celtic: 'Head of kindred' }),
});
