/**
 * data/houseNameLinesByCulture.js - THE LINES A RENAMED HOUSE NEEDS, A HOME OF THEIR OWN (SOUTH ASIAN BUILD 3, the names'
 * seam; the chair's N-17 point 8 (b)). Empty at the seam's commit; from then on this file is the names' seat's to write.
 *
 * Keyed by the town's culture (`plain` is the blend's column, as in the door's table), each key a declared set of phrases in
 * the leaf's own shape (`domain/display/churchLinesElsewhere.js :: PhraseTwin`): the stored fragment as its writer stores
 * it (a house's description, its services' lines, a stored sentence that names it), and the lines it prints in a town of
 * that culture, the culture's line first with what it needs, then its twin, which presumes nothing. The leaf's
 * `churchLineShown` reads the set for the town's culture BEFORE its own church phrases, in every culture that has a key
 * (the church's gate does not hold these back), and only there. A key with no entry, or a culture with no key, prints the
 * line as the church's set leaves it.
 *
 * Data only: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/houseNamesSeam.test.js
 */
/** A phrase as its writer stores it, and its one line in a town of the culture. @param {RegExp} re @param {string} text */
const twin = (re, text) => Object.freeze({ re, lines: Object.freeze([Object.freeze({ text })]) });

/**
 * THE HOUSES PEOPLE LIVE IN, IN FOUR CULTURES WHOSE FIRST LINE NAMES WHAT THE PLACE IS BUILT OF (slips 44, 95, 141, 159 and 206 of
 * 2026-12-25: "The whole place is built in masonry" beside "Built of timber on stone footings"). The catalogue's three lines of each size
 * (`institutionalCatalog.js`, `institutionDescVariants.js`), whole, and the line this culture's houses take: its own built form
 * (`cultureProfiles.js :: builtForm`). A size whose lines name nothing the culture denies keeps them.
 */
const HOUSES = Object.freeze({
  thorp: /^(?:Wattle-and-daub or timber\. 1-2 rooms per household\.|Wattle-and-daub or timber, one or two rooms to a household\.|Timber or wattle-and-daub houses, each of a room or two\.)$/g,
  hamlet: /^(?:Timber-frame with thatched roofs\.|Timber-framed houses under thatch\.|Frames of timber, roofed with thatch\.)$/g,
  village: /^(?:Timber construction with stone foundations\.|Built of timber on stone footings\.|Timber-framed, raised on stone foundations\.)$/g,
  town: /^(?:Multi-storey timber and stone buildings\.|Buildings of several storeys, in timber and stone\.|Timber and stone, raised to more than one floor\.)$/g,
  city: /^(?:Multi-storey buildings\. Tenements for poor\.|Buildings of several storeys\. Tenements house the poor\.|Multi-storey construction, with tenements for the poor\.)$/g,
  metropolis: /^(?:Dense multi-storey blocks, tenement courts, and suburbs spilling past the walls\.|Tall, crowded blocks and tenement courts, with suburbs spreading beyond the walls\.|Multi-storey blocks packed around tenement courts, and suburbs that have outgrown the walls\.)$/g,
});

/** @type {Readonly<Record<string, ReadonlyArray<import('../domain/display/churchLinesElsewhere.js').PhraseTwin>>>} */
export const HOUSE_NAME_LINES_BY_CULTURE = Object.freeze({
  east_asian: Object.freeze([
    // Weekly market
    twin(/\ba weekly sale of local goods\b/g, 'a sale of local goods every fifth day'),
    twin(/\bA weekly sale of local goods\b/g, 'A sale of local goods every fifth day'),
    twin(/\bbusiest day of the week\b/g, 'busiest day of the five-day round'),
    twin(/\bBusiest day of the week\b/g, 'Busiest day of the five-day round'),
    // International trade center
    twin(/\binternational merchant representatives\b/g, 'foreign merchants\' representatives'),
    twin(/^Hub for foreign merchants' representatives, trade arbitration, and commodity exchange\.$/g, 'Where merchants of many lands keep their agents, settle their disputes, and trade in bulk.'),
    // Taverns (5-20)
    twin(/\bmost taverns\b/g, 'most wine houses'),
    twin(/\bMost taverns\b/g, 'Most wine houses'),
    // Lord's reeve
    twin(/\bdistant lord\b/g, 'distant proprietor'),
    twin(/\bDistant lord\b/g, 'Distant proprietor'),
    twin(/\ba lord who never visits\b/g, 'a proprietor who never visits'),
    twin(/\bA lord who never visits\b/g, 'A proprietor who never visits'),
    // Lord's steward
    twin(/\ba lord's (agent|steward)\b/g, 'a proprietor\'s $1'),
    twin(/\bA lord's (agent|steward)\b/g, 'A proprietor\'s $1'),
    twin(/\bthe lord's (service|properties|household)\b/g, 'the proprietor\'s $1'),
    twin(/\bThe lord's (service|properties|household)\b/g, 'The proprietor\'s $1'),
    twin(/\bfor the lord\b/g, 'for the proprietor'),
    twin(/\bFor the lord\b/g, 'For the proprietor'),
    twin(/\bthe noble's will\b/g, 'the proprietor\'s will'),
    twin(/\bThe noble's will\b/g, 'The proprietor\'s will'),
    twin(/\benforces noble authority\b/g, 'enforces the proprietor\'s authority'),
    twin(/\bEnforces noble authority\b/g, 'Enforces the proprietor\'s authority'),
    twin(/\bspeaks for noble authority\b/g, 'speaks for the proprietor\'s authority'),
    twin(/\bSpeaks for noble authority\b/g, 'Speaks for the proprietor\'s authority'),
    // Lord's appointee
    twin(/\ba lord's appointed official\b/g, 'an official the court appointed'),
    twin(/\bA lord's appointed official\b/g, 'An official the court appointed'),
    twin(/\bnoble authority (supersedes|overrides)\b/g, 'the court\'s authority $1'),
    twin(/\bNoble authority (supersedes|overrides)\b/g, 'The court\'s authority $1'),
    twin(/\bwhose noble warrant\b/g, 'whose warrant from the court'),
    twin(/\bWhose noble warrant\b/g, 'Whose warrant from the court'),
    twin(/\brents and taxes owed to the lord\b/g, 'taxes and dues owed to the court'),
    twin(/\bRents and taxes owed to the lord\b/g, 'Taxes and dues owed to the court'),
    twin(/\bthe lord's (choosing|appointee|directives|interests)\b/g, 'the court\'s $1'),
    twin(/\bThe lord's (choosing|appointee|directives|interests)\b/g, 'The court\'s $1'),
    // Noble governor
    twin(/\ba governor appointed by king or duke\b/g, 'a prefect appointed by the court'),
    twin(/\bA governor appointed by king or duke\b/g, 'A prefect appointed by the court'),
    twin(/\ba royal or ducal appointee\b/g, 'a prefect sent by the court'),
    twin(/\bA royal or ducal appointee\b/g, 'A prefect sent by the court'),
    twin(/\bthe city (operates|runs) as a noble fief\b/g, 'the city $1 as a prefecture of the realm'),
    twin(/\bThe city (operates|runs) as a noble fief\b/g, 'The city $1 as a prefecture of the realm'),
    twin(/\bthe city being worked as a noble's fief\b/g, 'the city being worked as a prefecture of the realm'),
    twin(/\bThe city being worked as a noble's fief\b/g, 'The city being worked as a prefecture of the realm'),
    twin(/^noble administration$/g, 'prefectural administration'),
    twin(/^Noble administration$/g, 'Prefectural administration'),
    twin(/\bthe crown or great noble house\b/g, 'the court'),
    twin(/\bThe crown or great noble house\b/g, 'The court'),
    twin(/\bnoble court circles\b/g, 'the circles of the court\'s officials'),
    twin(/\bNoble court circles\b/g, 'The circles of the court\'s officials'),
    twin(/^noble patronage\b/g, 'the prefect\'s patronage'),
    twin(/^Noble patronage\b/g, 'The prefect\'s patronage'),
    // Town council
    twin(/\ba council of prominent citizens\b/g, 'a council of the town\'s elders'),
    twin(/\bA council of prominent citizens\b/g, 'A council of the town\'s elders'),
    twin(/\ba loose council of leading citizens\b/g, 'a loose council of the town\'s leading elders'),
    twin(/\bA loose council of leading citizens\b/g, 'A loose council of the town\'s leading elders'),
    // Mayor and council
    twin(/\ba mayor and council\b/g, 'the ward heads in council'),
    twin(/\bA mayor and council\b/g, 'The ward heads in council'),
    // Royal seat
    twin(/^royal audience$/g, 'audience at court'),
    twin(/^Royal audience$/g, 'Audience at court'),
    twin(/\ba royal governor\b/g, 'a governor of the court'),
    twin(/\bA royal governor\b/g, 'A governor of the court'),
    twin(/\broyal administration\b/g, 'the court\'s administration'),
    twin(/\bRoyal administration\b/g, 'The court\'s administration'),
    // Palace/government complex
    twin(/^royal audiences$/g, 'audiences at court'),
    twin(/^Royal audiences$/g, 'Audiences at court'),
    // Citizen militia
    twin(/\bcitizens who take up arms\b/g, 'people who take up arms'),
    twin(/\bCitizens who take up arms\b/g, 'People who take up arms'),
    // Parish churches (2-5)
    twin(/\bthe congregations' records\b/g, 'the temples\' records'),
    twin(/\bThe congregations' records\b/g, 'The temples\' records'),
    // Parish churches (50-100+)
    twin(/\bevery quarter keeps its own parish\b/g, 'every quarter keeps its own temple'),
    twin(/\bEvery quarter keeps its own parish\b/g, 'Every quarter keeps its own temple'),
  ]),
  south_asian: Object.freeze([
    // International trade center
    twin(/^Hub for international merchant representatives, trade arbitration, and commodity exchange\.$/g, 'Where merchants of many lands keep their agents, settle their disputes, and trade in bulk.'),
    // Wayside inn
    twin(/\bthere would be no inn\b/g, 'there would be no rest house'),
    // Travelers' inn
    twin(/\bA single inn\b/g, 'A single rest house'),
    twin(/\bone inn\b/g, 'one rest house'),
    twin(/\bA lone inn\b/g, 'A lone rest house'),
    // Almshouse
    twin(/^Burial of the poor$/g, 'Last rites of the poor'),
    // Mayor and council
    twin(/\bA mayor and council\b/g, 'A council of five'),
    // Citizen militia
    twin(/\bCitizens who take up arms\b/g, 'People who take up arms'),
    // Advanced water infrastructure
    twin(/^Multiple aqueducts, cisterns, and distributed fountains\. City-wide water management at scale\.$/g, 'Stepwells, great tanks, and channels to every quarter.'),
    twin(/\bAqueducts, cisterns, and fountains throughout\b/g, 'Stepwells, tanks, and channels throughout'),
    twin(/\bSeveral aqueducts feed cisterns and fountains\b/g, 'Several great tanks feed channels and stepwells'),
    // Parish churches (2-5)
    twin(/\bThe congregations' records\b/g, 'The temples\' records'),
    // Parish churches (50-100+)
    twin(/\bEvery quarter keeps its own parish\b/g, 'Every quarter keeps its own temple'),
    // Burial ground
    twin(/\bA corner of the holding left out of the plough, banked with turf and marked with fieldstones\. No clergy lives near enough to speak over anyone, so the words are said by whoever knew the dead best\. The oldest markers have lost their names to the weather and are kept clear anyway\./g, 'A corner of the holding left out of the plough, banked with turf, its pyre-stones blackened by old fires. No clergy lives near enough to speak over anyone, so the words are said by whoever knew the dead best. The oldest memorial stones have lost their names to the weather and are kept clear anyway.'),
    twin(/\bA turf-banked corner of the holding, kept out of the plough and marked with fieldstones\. No clergy is near enough to speak, so the words fall to whoever knew the dead best\./g, 'A turf-banked corner of the holding, kept out of the plough, its pyre-stones blackened. No clergy is near enough to speak, so the words fall to whoever knew the dead best.'),
    twin(/\bFieldstones on a low bank at the edge of the ploughland\. The rites are said by neighbours because there is nobody else to say them, and the weathered markers are kept clear regardless\./g, 'A pyre-place on a low bank at the edge of the ploughland. The rites are said by neighbours because there is nobody else to say them, and the weathered memorial stones are kept clear regardless.'),
    twin(/\bA walled plot at the edge of the settlement, gated against livestock and kept by the households in turn\. The rite is held when a priest comes through, and the burial itself does not wait for one\. Families lie in rows by household, whatever their standing, as is the custom here\./g, 'A walled ground at the edge of the settlement, gated against livestock and kept by the households in turn. The rite is held when a priest comes through, and the burning itself does not wait for one. Each household keeps its memorial stones in a row, whatever its standing, as is the custom here.'),
    twin(/\bA walled plot gated against livestock, kept by the households in turn\. Burials do not wait for a priest, and the rite is said when one next passes through\./g, 'A walled ground gated against livestock, kept by the households in turn. Burnings do not wait for a priest, and the rite is said when one next passes through.'),
    twin(/\bA gated ground at the settlement edge, tended household by household\. By custom the families lie in rows by house, whatever their standing\./g, 'A gated ground at the settlement edge, tended household by household. By custom each house keeps its stones in a row, whatever its standing.'),
    twin(/\bDig, inter and close the grave\. Rites where there is someone at hand to say them\./g, 'Build the pyre, burn the dead and gather the ashes. Rites where there is someone at hand to say them.'),
    twin(/^Grave marking$/g, 'Memorial stone'),
    // Cemetery network
    twin(/\bBurial has left\b/g, 'The pyres and the graves have left'),
    twin(/\bInterment in the ground the ward is assigned to, reached by the burial roads\./g, 'Cremation or interment in the ground the ward is assigned to, reached by the burial roads.'),
    // Parish burial grounds
    twin(/\bEach congregation keeps its own burial ground, and one that has filled its ground buries beyond the town's edge instead\. The sexton holds the register of who lies where, which is the town's longest unbroken record and the one it reaches for in an inheritance dispute\. Guilds buy plots together so their members lie among their trade\./g, 'Each congregation keeps its own burning ground, and one that has outgrown its ground burns beyond the town\'s edge instead. The keeper of the ground holds the register of who was burned and when, which is the town\'s longest unbroken record and the one it reaches for in an inheritance dispute. Guilds buy memorial places together so their members are remembered among their trade.'),
    twin(/\bA ground for each congregation, and burial out beyond the houses where a ground has filled\. The sexton's register of who lies where is the town's longest unbroken record\./g, 'A ground for each congregation, and pyres out beyond the houses where a ground has filled. The keeper\'s register of who was burned and when is the town\'s longest unbroken record.'),
    twin(/\bInterment in the congregation's ground, with the rite that congregation keeps\./g, 'Cremation in the congregation\'s ground, with the rite that congregation keeps.'),
    twin(/\bThe sexton records who lies where, and is often asked when an inheritance is disputed\./g, 'The keeper of the ground records who was burned and when, and is often asked when an inheritance is disputed.'),
    twin(/^Guild plot$/g, 'Guild memorial'),
    twin(/\bA block of ground held by a trade for its members and their households\./g, 'A row of memorial places held by a trade for its members and their households.'),
    twin(/\bEach congregation buries its own, and the sexton keeps\b/g, 'Each congregation burns its own, and the keeper of the ground keeps'),
    twin(/\bGuilds buy plots together so their members lie among their trade\./g, 'Guilds buy memorial places together so their members are remembered among their trade.'),
    twin(/\bwho work the burial ground\./g, 'who work the burning ground.'),
    // Graveyard
    twin(/\bHallowed ground about the church\./g, 'Hallowed burning ground.'),
    twin(/\bConsecrated earth ringing the church\./g, 'Consecrated earth about the pyre-place.'),
    twin(/\bPrepare and bury the dead, with the rites of the faith where they are wanted\./g, 'Prepare and burn the dead, with the rites of the faith where they are wanted.'),
    twin(/\bGrave markers and carved memorial stones\./g, 'Carved memorial stones.'),
    twin(/\bLook after family plots, paid for in advance\./g, 'Look after a family\'s memorial place, paid for in advance.'),
    twin(/\bto close it\./g, 'to lead the rite at the pyre.'),
    twin(/\bThe ground nearest the wall is spoken for generations ahead, and everyone here can say who holds it\./g, 'The memorial places nearest the wall are spoken for generations ahead, and everyone here can say who holds them.'),
    // Burial ground; Graveyard; Parish burial grounds; Burial grounds and charnel house; Cemetery network
    twin(/^Burial$/g, 'Funeral rites'),
    // Burial ground; Graveyard
    twin(/^Grave maintenance$/g, 'Ground keeping'),
  ]),
  arabic: Object.freeze([
    // Lord's steward
    twin(/\bmanor authority\b/g, 'the emir\'s authority'),
    twin(/\bManor authority\b/g, 'The emir\'s authority'),
    twin(/\b(enforces|speaks for) noble authority\b/g, '$1 the emir\'s authority'),
    twin(/\bthe noble's will\b/g, 'the emir\'s will'),
    twin(/\bThe noble's will\b/g, 'The emir\'s will'),
    twin(/\b(pressing|holds) the manor's\b/g, '$1 the emir\'s'),
    twin(/\bbound village\b/g, 'village of his grant'),
    twin(/\bBound village\b/g, 'Village of his grant'),
    twin(/\bbound to it\b/g, 'held in his grant'),
    twin(/\bBound to it\b/g, 'Held in his grant'),
    // Lord's appointee
    twin(/\bnoble authority (supersedes|overrides)\b/g, 'the emir\'s authority $1'),
    twin(/\bNoble authority (supersedes|overrides)\b/g, 'The emir\'s authority $1'),
    twin(/\bnoble warrant\b/g, 'warrant from the emir'),
    twin(/\bNoble warrant\b/g, 'Warrant from the emir'),
    // Noble governor
    twin(/\ba royal or ducal appointee\b/g, 'the sultan\'s appointee'),
    twin(/\bA royal or ducal appointee\b/g, 'The sultan\'s appointee'),
    twin(/\bking or duke\b/g, 'the sultan'),
    twin(/\bKing or duke\b/g, 'The sultan'),
    twin(/\bas a noble'?s? fief\b/g, 'as the sultan\'s charge'),
    twin(/\bAs a noble'?s? fief\b/g, 'As the sultan\'s charge'),
    twin(/\bthe crown or great noble house\b/g, 'the sultan or a great emir'),
    twin(/\bThe crown or great noble house\b/g, 'The sultan or a great emir'),
    twin(/\bnoble administration\b/g, 'governor\'s administration'),
    twin(/\bNoble administration\b/g, 'Governor\'s administration'),
    twin(/\bnoble patronage\b/g, 'the governor\'s patronage'),
    twin(/\bNoble patronage\b/g, 'The governor\'s patronage'),
    twin(/\bnoble court circles\b/g, 'the governor\'s audience'),
    twin(/\bNoble court circles\b/g, 'The governor\'s audience'),
    // Town council
    twin(/\ba council of prominent citizens\b/g, 'the town\'s notables'),
    twin(/\bA council of prominent citizens sees to the (\w+)'s common affairs\b/g, 'The town\'s notables see to the $1\'s common affairs'), // a plural takes a plural's verb (row 526)
    twin(/\bA council of prominent citizens\b/g, 'The town\'s notables'),
    twin(/\ba loose council of leading citizens\b/g, 'the town\'s leading notables'),
    twin(/\bA loose council of leading citizens sees to the (\w+)'s common business\b/g, 'The town\'s leading notables see to the $1\'s common business'),
    twin(/\bA loose council of leading citizens\b/g, 'The town\'s leading notables'),
    twin(/\b(The town's leading notables see [^.]*\. )It answers to no one in particular\b/g, '$1They answer to no one in particular'), // row 526
    twin(/\ban elected council\b/g, 'an elected body'),
    twin(/\bAn elected council\b/g, 'An elected body'),
    twin(/\bcouncil bench\b/g, 'notables\' sitting'),
    twin(/\bCouncil bench\b/g, 'Notables\' sitting'),
    twin(/\bMarket charter\b/g, 'Market stalls'),
    twin(/\bthe charter, rolls, and civic archive\b/g, 'the rolls and the town\'s records'),
    twin(/\bThe charter, rolls, and civic archive\b/g, 'The rolls and the town\'s records'),
    // Town hall
    twin(/\bbefore a magistrate\b/g, 'before a judge'),
    twin(/\bBefore a magistrate\b/g, 'Before a judge'),
    // City hall
    twin(/\blower magistrates\b/g, 'lower judges'),
    twin(/\bLower magistrates\b/g, 'Lower judges'),
    twin(/\bimpressive civic building\b/g, 'the governor\'s palace and its offices'),
    twin(/\bImpressive civic building\b/g, 'The governor\'s palace and its offices'),
    // Courthouse
    twin(/\ba borough court\b/g, 'the judge\'s court'),
    twin(/\bA borough court\b/g, 'The judge\'s court'),
    twin(/\bborough court\b/g, 'the judge\'s court'),
    twin(/\bBorough court\b/g, 'The judge\'s court'),
    twin(/\bthe borough's court\b/g, 'the judge\'s court'),
    twin(/\bThe borough's court\b/g, 'The judge\'s court'),
    // Multiple courthouses
    twin(/\bcriminal, and ecclesiastical\b/g, 'criminal, and religious'),
    twin(/\bfor crime, and for the church\b/g, 'for crime, and for religious law'),
    // Multiple court buildings
    twin(/\bappellate, ecclesiastical\b/g, 'appellate, religious'),
    twin(/\bappellate, and ecclesiastical\b/g, 'appellate, and religious'),
    twin(/\blower magistrate courts\b/g, 'lower judges\' courts'),
    twin(/\bLower magistrate courts\b/g, 'Lower judges\' courts'),
    // Small prison/stocks
    twin(/\bstocks and pillory\b/g, 'parading through the streets'),
    twin(/\bStocks and pillory\b/g, 'Parading through the streets'),
    twin(/\bstocks to shame them\b/g, 'a parade through the streets to shame them'),
    twin(/\bStocks to shame them\b/g, 'A parade through the streets to shame them'),
    // Advanced water infrastructure
    twin(/\b(Multiple|Several) aqueducts\b/g, '$1 water channels'),
    twin(/^Multiple water channels, cisterns, and distributed fountains\. City-wide water management at scale\.$/g, 'Several water channels, with cisterns and fountains in many quarters.'),
    twin(/\bAqueducts, cisterns\b/g, 'Water channels, cisterns'),
    twin(/\bstandpipes\b/g, 'fountains'),
    twin(/\bStandpipes\b/g, 'Fountains'),
    // International trade center
    twin(/\binternational merchant representatives\b/g, 'foreign merchant representatives'),
    twin(/^Hub for foreign merchant representatives, trade arbitration, and commodity exchange\.$/g, 'Where merchants of many lands keep their agents, settle their disputes, and trade in bulk.'),
    // Parish churches (2-5)
    twin(/\bthe congregations' records\b/g, 'the prayer halls\' records'),
    twin(/\bThe congregations' records\b/g, 'The prayer halls\' records'),
    // Parish churches (50-100+)
    twin(/\bevery quarter keeps its own parish\b/g, 'every quarter keeps its own prayer hall'),
    twin(/\bEvery quarter keeps its own parish\b/g, 'Every quarter keeps its own prayer hall'),
  ]),
  mesoamerican: Object.freeze([
    // Lord's steward
    twin(/\bcollects rents\b/g, 'collects tribute'),
    twin(/\bCollects rents\b/g, 'Collects tribute'),
    twin(/\bthe rents\b/g, 'the tribute'),
    twin(/\bThe rents\b/g, 'The tribute'),
    twin(/\btakes in rent\b/g, 'takes in tribute'),
    twin(/\bTakes in rent\b/g, 'Takes in tribute'),
    twin(/\brental rolls\b/g, 'tribute rolls'),
    twin(/\bRental rolls\b/g, 'Tribute rolls'),
    twin(/\bmanor authority\b/g, 'the lord\'s authority'),
    twin(/\bManor authority\b/g, 'The lord\'s authority'),
    twin(/\b(pressing|holds) the manor's\b/g, '$1 the lord\'s'),
    twin(/\bbound village\b/g, 'village bound in tribute'),
    twin(/\bBound village\b/g, 'Village bound in tribute'),
    // Town council
    twin(/\bA council of prominent citizens\b/g, 'A council of the ward heads'),
    twin(/\bA loose council of leading citizens\b/g, 'A loose council of the ward heads'),
    twin(/\bThe town's notables gather\b/g, 'The ward heads gather'),
    twin(/\bMarket charter\b/g, 'Market stalls'),
    twin(/\bthe charter, rolls, and civic archive\b/g, 'the painted rolls and the town\'s records'),
    twin(/\bThe charter, rolls, and civic archive\b/g, 'The painted rolls and the town\'s records'),
    // Town hall
    twin(/\bbefore a magistrate\b/g, 'before a judge'),
    twin(/\bBefore a magistrate\b/g, 'Before a judge'),
    // City hall
    twin(/\blower magistrates\b/g, 'lower judges'),
    twin(/\bLower magistrates\b/g, 'Lower judges'),
    twin(/\bimpressive civic building\b/g, 'the great council house of the city'),
    twin(/\bImpressive civic building\b/g, 'The great council house of the city'),
    // Courthouse
    twin(/\ba borough court\b/g, 'the judge\'s court'),
    twin(/\bA borough court\b/g, 'The judge\'s court'),
    twin(/\bborough court\b/g, 'the judge\'s court'),
    twin(/\bBorough court\b/g, 'The judge\'s court'),
    twin(/\bthe borough's court\b/g, 'the judge\'s court'),
    twin(/\bThe borough's court\b/g, 'The judge\'s court'),
    // Multiple courthouses
    twin(/\bcriminal, and ecclesiastical\b/g, 'criminal, and military'),
    twin(/\bfor crime, and for the church\b/g, 'for crime, and for the warriors'),
    // Multiple court buildings
    twin(/\bappellate, ecclesiastical\b/g, 'appellate, military'),
    twin(/\bappellate, and ecclesiastical\b/g, 'appellate, and military'),
    twin(/\blower magistrate courts\b/g, 'lower judges\' courts'),
    twin(/\bLower magistrate courts\b/g, 'Lower judges\' courts'),
    // Small prison/stocks
    twin(/\bstocks and pillory\b/g, 'shaming in the plaza'),
    twin(/\bStocks and pillory\b/g, 'Shaming in the plaza'),
    twin(/\bstocks to shame them\b/g, 'the plaza to shame them'),
    twin(/\bStocks to shame them\b/g, 'The plaza to shame them'),
    // Advanced water infrastructure
    twin(/\bstandpipes\b/g, 'reservoirs'),
    twin(/\bStandpipes\b/g, 'Reservoirs'),
    // International trade center
    twin(/\binternational merchant\b/g, 'far-travelling merchant'),
    twin(/\bInternational merchant\b/g, 'Far-travelling merchant'),
    twin(/^Hub for far-travelling merchant representatives, trade arbitration, and commodity exchange\.$/g, 'Where far-travelling merchants keep their agents, settle their disputes, and trade in bulk.'),
    // Public bathhouse
    twin(/\bfed with heated water\b/g, 'heated by hot stones'),
    twin(/\bFed with heated water\b/g, 'Heated by hot stones'),
    twin(/\bwith heated water\b/g, 'with steam from heated stones'),
    twin(/^Communal bathing facility with steam from heated stones\. In some cultures a social hub; in others suspect as a venue for vice\. Either way, the best place in the (\w+) to hear rumour and news\.$/g, 'A public sweat bath. Some people come to meet their friends, and others suspect the place of vice. Nowhere in the $1 is better for rumour and news.'),
    twin(/\bhot and cold baths\b/g, 'steam and cold baths'),
    twin(/\bHot and cold baths\b/g, 'Steam and cold baths'),
    twin(/\bin the bathhouse\b/g, 'in the sweat bath'),
    twin(/\bIn the bathhouse\b/g, 'In the sweat bath'),
    twin(/\bHeated water for communal bathing\b/g, 'Steam from heated stones for communal bathing'),
    twin(/\bHeated communal baths\b/g, 'Communal sweat baths'),
    twin(/\bA public bathhouse with hot water\b/g, 'A public sweat bath'),
    // Barge and river transport company
    twin(/\b([Rr])iver barges\b/g, '$1iver canoes'),
    twin(/^Operates a fleet of river canoes on scheduled and commissioned runs\. Carries bulk cargo, passengers, and military supply along the river network\.$/g, 'A fleet of river canoes, some on fixed runs and some for hire. They carry heavy goods, passengers, and supplies for the army.'),
    twin(/\bpassenger barges\b/g, 'passenger canoes'),
    // Cobbler
    twin(/\bshoes and boots\b/g, 'sandals'),
    twin(/\bShoes and boots\b/g, 'Sandals'),
    twin(/\bBoot repair\b/g, 'Sandal repair'),
    twin(/\bShoes \(standard\)/g, 'Sandals (standard)'),
    twin(/\bWorking shoes and boots\b/g, 'Working sandals'),
    twin(/\bCustom boots\b/g, 'Custom sandals'),
    // Cobbler's guild
    twin(/\bshoemakers producing boots, shoes, and sandals\b/g, 'sandal-makers producing sandals of hide and fibre'),
    twin(/^Organi[sz]ed sandal-makers producing sandals of hide and fibre for the urban population\. Strictly regulated quality\.$/g, 'Sandal-makers working in hide and fibre, to a standard the guild enforces.'),
    twin(/\bshoemakers\b/g, 'sandal-makers'),
    twin(/\bShoemakers\b/g, 'Sandal-makers'),
    twin(/\bboots, shoes, and sandals\b/g, 'sandals of hide and fibre'),
    twin(/\bBoots, shoes, and sandals\b/g, 'Sandals of hide and fibre'),
    twin(/\bOrgani[sz]ed cobblers\b/g, 'Organized sandal-makers'),
    // Monastery or friary
    twin(/\bmonastic herb gardens\b/g, 'the priests\' herb gardens'),
    twin(/\bMonastic herb gardens\b/g, 'The priests\' herb gardens'),
    // Multiple monasteries
    twin(/\bSeveral religious orders\b/g, 'The priesthoods of several temples'),
    twin(/\bDifferent religious orders\b/g, 'Priesthoods of different temples'),
    twin(/\bMonastic schools\b/g, 'The priests\' schools'),
    twin(/\bThe monasteries write to one another\b/g, 'The priests\' schools write to one another'),
    twin(/\beach of a different order\b/g, 'each of a different temple'),
    twin(/\bEach of a different order\b/g, 'Each of a different temple'),
    twin(/\bMore than one monastery, and no two of the same order\b/g, 'More than one priests\' school, and no two of the same temple'),
    // Major monasteries (5-10)
    twin(/\bmajor monastic houses\b/g, 'great priests\' schools'),
    twin(/^Five to ten great priests' schools: scholarly, contemplative, and charitable functions at scale\.$/g, 'Five to ten great schools of the priests, given to learning, prayer, and charity.'),
    twin(/\bvenerated relics\b/g, 'sacred bundles'),
    twin(/\bVenerated relics\b/g, 'Sacred bundles'),
    twin(/\bsenior clerics\b/g, 'senior priests'),
    twin(/\bSenior clerics\b/g, 'Senior priests'),
    twin(/\bgreat monastic houses\b/g, 'great priests\' schools'),
    twin(/\bGreat monastic houses\b/g, 'Great priests\' schools'),
    twin(/\bmajor monasteries\b/g, 'major priests\' schools'),
    twin(/\bMajor monasteries\b/g, 'Major priests\' schools'),
    twin(/\bheld by the monasteries\b/g, 'held by the priests\' schools'),
    twin(/\bHeld by the monasteries\b/g, 'Held by the priests\' schools'),
    twin(/\bin several scriptoria\b/g, 'in the schools\' painting rooms'),
    twin(/\bIn several scriptoria\b/g, 'In the schools\' painting rooms'),
    // Black market bazaar
    twin(/\bunderground bazaar\b/g, 'underground market'),
    twin(/\bUnderground bazaar\b/g, 'Underground market'),
    // Parish churches (2-5)
    twin(/\bthe congregations' records\b/g, 'the temples\' records'),
    twin(/\bThe congregations' records\b/g, 'The temples\' records'),
    // Parish churches (50-100+)
    twin(/\bevery quarter keeps its own parish\b/g, 'every quarter keeps its own temple'),
    twin(/\bEvery quarter keeps its own parish\b/g, 'Every quarter keeps its own temple'),
  ]),
  steppe: Object.freeze([
    // Lord's steward
    twin(/\bcollects rents\b/g, 'collects the dues'),
    twin(/\bCollects rents\b/g, 'Collects the dues'),
    twin(/\bthe rents\b/g, 'the dues'),
    twin(/\bThe rents\b/g, 'The dues'),
    twin(/\btakes in rent\b/g, 'takes in the dues'),
    twin(/\bTakes in rent\b/g, 'Takes in the dues'),
    twin(/\brental rolls\b/g, 'rolls of dues'),
    twin(/\bRental rolls\b/g, 'Rolls of dues'),
    twin(/\bmanor authority\b/g, 'the khan\'s authority'),
    twin(/\bManor authority\b/g, 'The khan\'s authority'),
    twin(/\b(enforces|speaks for) noble authority\b/g, '$1 the khan\'s authority'),
    twin(/\bthe noble's will\b/g, 'the khan\'s will'),
    twin(/\bThe noble's will\b/g, 'The khan\'s will'),
    twin(/\b(pressing|holds) the manor's\b/g, '$1 the khan\'s'),
    twin(/\bbound village\b/g, 'subject village'),
    twin(/\bBound village\b/g, 'Subject village'),
    twin(/\bbound to it\b/g, 'subject to it'),
    twin(/\bBound to it\b/g, 'Subject to it'),
    // Lord's appointee
    twin(/\bnoble authority (supersedes|overrides)\b/g, 'the khan\'s authority $1'),
    twin(/\bNoble authority (supersedes|overrides)\b/g, 'The khan\'s authority $1'),
    twin(/\bnoble warrant\b/g, 'warrant from the khan'),
    twin(/\bNoble warrant\b/g, 'Warrant from the khan'),
    // Noble governor
    twin(/\ba royal or ducal appointee\b/g, 'the khan\'s appointee'),
    twin(/\bA royal or ducal appointee\b/g, 'The khan\'s appointee'),
    twin(/\bking or duke\b/g, 'the khan'),
    twin(/\bKing or duke\b/g, 'The khan'),
    twin(/\bas a noble'?s? fief\b/g, 'as the khan\'s charge'),
    twin(/\bAs a noble'?s? fief\b/g, 'As the khan\'s charge'),
    twin(/\bthe crown or great noble house\b/g, 'the khan or a great house'),
    twin(/\bThe crown or great noble house\b/g, 'The khan or a great house'),
    twin(/\bnoble administration\b/g, 'governor\'s administration'),
    twin(/\bNoble administration\b/g, 'Governor\'s administration'),
    twin(/\bnoble patronage\b/g, 'the governor\'s patronage'),
    twin(/\bNoble patronage\b/g, 'The governor\'s patronage'),
    twin(/\bnoble court circles\b/g, 'the governor\'s audience'),
    twin(/\bNoble court circles\b/g, 'The governor\'s audience'),
    // Town council
    twin(/\ba council of prominent citizens\b/g, 'a council of the clans\' heads'),
    twin(/\bA council of prominent citizens\b/g, 'A council of the clans\' heads'),
    twin(/\ba loose council of leading citizens\b/g, 'a loose council of the clans\' heads'),
    twin(/\bA loose council of leading citizens\b/g, 'A loose council of the clans\' heads'),
    twin(/\bthe town's notables gather\b/g, 'the clans\' heads gather'),
    twin(/\bThe town's notables gather\b/g, 'The clans\' heads gather'),
    twin(/\bMarket charter\b/g, 'Market stalls'),
    twin(/\bthe charter, rolls, and civic archive\b/g, 'the rolls and the town\'s records'),
    twin(/\bThe charter, rolls, and civic archive\b/g, 'The rolls and the town\'s records'),
    // Democratic assembly
    twin(/\ba citizen assembly\b/g, 'the assembly of the clans'),
    twin(/\bA citizen assembly\b/g, 'The assembly of the clans'),
    twin(/\bthe voters debate\b/g, 'the clans\' heads debate'),
    twin(/\bThe voters debate\b/g, 'The clans\' heads debate'),
    twin(/\beligible citizens\b/g, 'the clans\' heads'),
    twin(/\bEligible citizens\b/g, 'The clans\' heads'),
    twin(/\bcitizen grievances\b/g, 'the clans\' grievances'),
    twin(/\bCitizen grievances\b/g, 'The clans\' grievances'),
    twin(/\bcitizens can speak\b/g, 'the clans\' heads can speak'),
    twin(/\bCitizens can speak\b/g, 'The clans\' heads can speak'),
    twin(/\bCitizen registration\b/g, 'Clan rolls'),
    twin(/\bRegister as a citizen entitled to vote and hold property\b/g, 'Enter the roll of the clans that sit'),
    twin(/\ban assembly of citizens\b/g, 'an assembly of the clans\' heads'),
    twin(/\bAn assembly of citizens\b/g, 'An assembly of the clans\' heads'),
    twin(/\bthose entitled to vote\b/g, 'those entitled to sit'),
    twin(/\bThose entitled to vote\b/g, 'Those entitled to sit'),
    twin(/\bA citizens' assembly\b/g, 'The clans\' assembly'),
    // Town hall
    twin(/\bbefore a magistrate\b/g, 'before a judge'),
    twin(/\bBefore a magistrate\b/g, 'Before a judge'),
    // City hall
    twin(/\blower magistrates\b/g, 'lower judges'),
    twin(/\bLower magistrates\b/g, 'Lower judges'),
    twin(/\bimpressive civic building\b/g, 'the hall of the khan\'s governor'),
    twin(/\bImpressive civic building\b/g, 'The hall of the khan\'s governor'),
    // Courthouse
    twin(/\ba borough court\b/g, 'the judge\'s court'),
    twin(/\bA borough court\b/g, 'The judge\'s court'),
    twin(/\bborough court\b/g, 'the judge\'s court'),
    twin(/\bBorough court\b/g, 'The judge\'s court'),
    twin(/\bthe borough's court\b/g, 'the judge\'s court'),
    twin(/\bThe borough's court\b/g, 'The judge\'s court'),
    // Multiple courthouses
    twin(/\bcriminal, and ecclesiastical\b/g, 'criminal, and religious'),
    twin(/\bfor crime, and for the church\b/g, 'for crime, and for the faiths'),
    // Multiple court buildings
    twin(/\bappellate, ecclesiastical\b/g, 'appellate, religious'),
    twin(/\bappellate, and ecclesiastical\b/g, 'appellate, and religious'),
    twin(/\blower magistrate courts\b/g, 'lower judges\' courts'),
    twin(/\bLower magistrate courts\b/g, 'Lower judges\' courts'),
    // Royal seat
    twin(/\bThe crown's own seat of government\b/g, 'The khan\'s own court and seat'),
    twin(/\bin the crown's name\b/g, 'in the khan\'s name'),
    twin(/\bIn the crown's name\b/g, 'In the khan\'s name'),
    twin(/\broyal administration\b/g, 'the khan\'s administration'),
    twin(/\bRoyal administration\b/g, 'The khan\'s administration'),
    twin(/\bthrough a royal governor\b/g, 'through his governor'),
    twin(/\bThrough a royal governor\b/g, 'Through his governor'),
    twin(/\bthe crown governs\b/g, 'the khan governs'),
    twin(/\bThe crown governs\b/g, 'The khan governs'),
    twin(/\ba viceroy\b/g, 'a governor'),
    twin(/\bA viceroy\b/g, 'A governor'),
    // Advanced water infrastructure
    twin(/\b(Multiple|Several) aqueducts\b/g, '$1 canals'),
    twin(/^Multiple canals, cisterns, and distributed fountains\. City-wide water management at scale\.$/g, 'Several canals, with cisterns and fountains in many quarters.'),
    twin(/\bAqueducts, cisterns\b/g, 'Canals, cisterns'),
    twin(/\bstandpipes\b/g, 'cisterns'),
    twin(/\bStandpipes\b/g, 'Cisterns'),
    // International trade center
    twin(/\binternational merchant representatives\b/g, 'foreign merchant representatives'),
    twin(/^Hub for foreign merchant representatives, trade arbitration, and commodity exchange\.$/g, 'Where merchants of many lands keep their agents, settle their disputes, and trade in bulk.'),
    // Wayside shrine
    twin(/\bat the parish edge\b/g, 'at the settlement\'s edge'),
    twin(/\bAt the parish edge\b/g, 'At the settlement\'s edge'),
    twin(/\bleft at the shrine\b/g, 'left at the cairn'),
    twin(/\bLeft at the shrine\b/g, 'Left at the cairn'),
    twin(/\bthe edge of the parish\b/g, 'the settlement\'s edge'),
    twin(/\bThe edge of the parish\b/g, 'The settlement\'s edge'),
    twin(/\bwhere the parish ends\b/g, 'where the settlement ends'),
    twin(/\bWhere the parish ends\b/g, 'Where the settlement ends'),
    twin(/\bA small shrine by the road\b/g, 'A small cairn by the road'),
    twin(/\bwayside shrine\b/g, 'wayside cairn'),
    twin(/\bWayside shrine\b/g, 'Wayside cairn'),
    // Parish churches (2-5)
    twin(/\bthe congregations' records\b/g, 'the records of the houses of worship'),
    twin(/\bThe congregations' records\b/g, 'The records of the houses of worship'),
    // Parish churches (50-100+)
    twin(/\bevery quarter keeps its own parish\b/g, 'every quarter keeps its own house of worship'),
    twin(/\bEvery quarter keeps its own parish\b/g, 'Every quarter keeps its own house of worship'),
  ]),
  latin: Object.freeze([
    // the houses people live in
    twin(HOUSES.village, 'Built of brick and stone, with tiled roofs.'),
    twin(HOUSES.town, 'Houses of brick and stone, of more than one floor.'),
    // Alehouse
    twin(/\bHome-brewed ale sold from someone's back room\b/g, 'Wine kept and sold from someone\'s back room'),
    twin(/\bhome-brewed ale sold from someone's back room\b/g, 'wine kept and sold from someone\'s back room'),
    twin(/\bAle brewed at home and sold out of a back room\b/g, 'Wine kept at home and sold out of a back room'),
    twin(/\bale brewed at home and sold out of a back room\b/g, 'wine kept at home and sold out of a back room'),
    twin(/\ba barrel of home brew, and a bench\b/g, 'a jar of wine, and a bench'),
    twin(/\bA barrel of home brew, and a bench\b/g, 'A jar of wine, and a bench'),
    // Ale house
    twin(/\bAle brewed in the house and sold from it\b/g, 'Wine kept in the house and sold from it'),
    twin(/^Home-based\. Wine kept in the house and sold from it\.$/g, 'Wine kept in the house and sold from it.'),
    twin(/\bAle is brewed and sold under the same roof\b/g, 'Wine is kept and sold under the same roof'),
    twin(/\bale is brewed and sold under the same roof\b/g, 'wine is kept and sold under the same roof'),
    twin(/\bThe ale is brewed at home and sold there\b/g, 'The wine is kept at home and sold there'),
    twin(/\bthe ale is brewed at home and sold there\b/g, 'the wine is kept at home and sold there'),
    twin(/\bAle, cider, and common spirits\. Often home-brewed\b/g, 'Wine and common spirits. Often the house\'s own'),
    twin(/\bale, cider, and common spirits\. Often home-brewed\b/g, 'wine and common spirits. Often the house\'s own'),
    twin(/\bafter the second ale\b/g, 'after the second cup of wine'),
    twin(/\bAfter the second ale\b/g, 'After the second cup of wine'),
    // Coaching inn
    twin(/\bscheduled coach departures\b/g, 'scheduled carriage departures'),
    twin(/\bScheduled coach departures\b/g, 'Scheduled carriage departures'),
    twin(/\bcoaches on a schedule\b/g, 'carriages on a schedule'),
    twin(/\bCoaches on a schedule\b/g, 'Carriages on a schedule'),
    twin(/\bby coach: fresh horses stabled\b/g, 'by carriage: fresh horses stabled'),
    twin(/\bFresh relay horses for coaches and dispatch riders\b/g, 'Fresh relay horses for carriages and dispatch riders'),
    twin(/\bfresh relay horses for coaches and dispatch riders\b/g, 'fresh relay horses for carriages and dispatch riders'),
    twin(/\balong the coaching route\b/g, 'along the relay route'),
    twin(/\bAlong the coaching route\b/g, 'Along the relay route'),
    // Printing house
    twin(/^Books and broadsheets\.$/g, 'Books, copied by hand for sale.'), // N-43 point 9 (b)
    // Public bathhouse
    twin(/\bA public bathhouse with hot water\b/g, 'Public baths with hot water'),
    twin(/\ba public bathhouse with hot water\b/g, 'public baths with hot water'),
    twin(/\bmeet in the bathhouse\b/g, 'meet in the baths'),
    twin(/\bMeet in the bathhouse\b/g, 'Meet in the baths'),
    // Cartographer's guild
    twin(/\bA guild of professional cartographers\b/g, 'A guild of professional surveyors'),
    twin(/\ba guild of professional cartographers\b/g, 'a guild of professional surveyors'),
    twin(/\bProfessional cartographers, guild-organi[sz]ed\b/g, 'Professional surveyors, guild-organized'),
    twin(/\bprofessional cartographers, guild-organi[sz]ed\b/g, 'professional surveyors, guild-organized'),
    // Parish churches (2-5)
    twin(/\bthe congregations' records\b/g, 'the temples\' records'),
    twin(/\bThe congregations' records\b/g, 'The temples\' records'),
    // Parish churches (50-100+)
    twin(/\bevery quarter keeps its own parish\b/g, 'every quarter keeps its own temple'),
    twin(/\bEvery quarter keeps its own parish\b/g, 'Every quarter keeps its own temple'),
    // Burial grounds and charnel house
    twin(/\btheir bones stacked in the charnel house to make room for the next\b/g, 'their bones placed in the tombs to make room for the next'),
    twin(/\bTheir bones stacked in the charnel house to make room for the next\b/g, 'Their bones placed in the tombs to make room for the next'),
    twin(/\btheir bones stacked to make room\b/g, 'their bones placed in the tombs to make room'),
    twin(/\bTheir bones stacked to make room\b/g, 'Their bones placed in the tombs to make room'),
    twin(/\bthe charnel house holds what the old plots gave up\b/g, 'the tombs hold what the old plots gave up'),
    twin(/\bThe charnel house holds what the old plots gave up\b/g, 'The tombs hold what the old plots gave up'),
    twin(/^Lifting and ossuary$/g, 'Lifting and entombment'),
    twin(/\bonce the term is up and stacked in the charnel house\b/g, 'once the term is up and placed in the tombs'),
    twin(/\bOnce the term is up and stacked in the charnel house\b/g, 'Once the term is up and placed in the tombs'),
    // Druid Circle
    twin(/\bA circle of druids tied to the land\b/g, 'A circle of grove keepers tied to the land'),
    twin(/\ba circle of druids tied to the land\b/g, 'a circle of grove keepers tied to the land'),
    twin(/\bA circle of druids bound to the land\b/g, 'A circle of grove keepers bound to the land'),
    twin(/\ba circle of druids bound to the land\b/g, 'a circle of grove keepers bound to the land'),
    twin(/\bDruids gathered in a circle\b/g, 'Grove keepers gathered in a circle'),
    twin(/\bdruids gathered in a circle\b/g, 'grove keepers gathered in a circle'),
    // Mayor and council
    twin(/\bA mayor and council, come to office\b/g, 'Magistrates and a council, come to office'),
    twin(/\ba mayor and council, come to office\b/g, 'magistrates and a council, come to office'),
    // City-state government
    twin(/\bwithin city-state territory\b/g, 'within the republic\'s territory'),
    twin(/\bWithin city-state territory\b/g, 'Within the republic\'s territory'),
    // Professional city watch
    twin(/\bAbout one officer for every hundred people\b/g, 'About one watchman for every hundred people'),
    twin(/\babout one officer for every hundred people\b/g, 'about one watchman for every hundred people'),
    // Bardic college
    twin(/\bBards travel everywhere and hear everything\b/g, 'Its members travel everywhere and hear everything'),
    twin(/\bbards travel everywhere and hear everything\b/g, 'its members travel everywhere and hear everything'),
  ]),
  germanic: Object.freeze([
    // Coaching inn
    twin(/\bScheduled coach departures\b/g, 'Horses for hire'),
    twin(/\bscheduled coach departures\b/g, 'horses for hire'),
    twin(/\bCoaches on a schedule\b/g, 'Horses kept ready'),
    twin(/\bcoaches on a schedule\b/g, 'horses kept ready'),
    twin(/\bBy coach: fresh horses stabled\b/g, 'On the road: fresh horses stabled'),
    twin(/\bby coach: fresh horses stabled\b/g, 'on the road: fresh horses stabled'),
    twin(/\bfor coaches and dispatch riders\b/g, 'for dispatch riders'),
    twin(/\bAlong the coaching route\b/g, 'Along the relay road'),
    twin(/\balong the coaching route\b/g, 'along the relay road'),
    // Caravanserai
    twin(/\bOf the desert trade\b/g, 'Of the overland trade'),
    twin(/\bof the desert trade\b/g, 'of the overland trade'),
    twin(/\bWithout one, caravans cannot safely cross\b/g, 'Without one, wagon trains cannot safely cross'),
    twin(/\bwithout one, caravans cannot safely cross\b/g, 'without one, wagon trains cannot safely cross'),
    twin(/\bNo caravan crosses\b/g, 'No wagon train crosses'),
    twin(/\bno caravan crosses\b/g, 'no wagon train crosses'),
    twin(/\bFor desert merchants: stabling for camels\b/g, 'For overland merchants: stabling for horses and mules'),
    twin(/\bfor desert merchants: stabling for camels\b/g, 'for overland merchants: stabling for horses and mules'),
    twin(/\bBuilt for desert traders: camel stabling\b/g, 'Built for overland merchants: horse and mule stabling'),
    twin(/\bbuilt for desert traders: camel stabling\b/g, 'built for overland merchants: horse and mule stabling'),
    twin(/\bWhere caravans come\b/g, 'Where wagon trains come'),
    twin(/\bwhere caravans come\b/g, 'where wagon trains come'),
    twin(/\bFor desert merchants, with stabling for camels\b/g, 'For overland merchants, with stabling for horses and mules'),
    twin(/\bfor desert merchants, with stabling for camels\b/g, 'for overland merchants, with stabling for horses and mules'),
    twin(/\bAny desert settlement on a caravan route\b/g, 'Any settlement on a wagon-train route'),
    twin(/\bany desert settlement on a caravan route\b/g, 'any settlement on a wagon-train route'),
    // Druid Circle
    twin(/\bA circle of druids tied to the land\b/g, 'A circle of grove keepers tied to the land'),
    twin(/\ba circle of druids tied to the land\b/g, 'a circle of grove keepers tied to the land'),
    twin(/\bA circle of druids bound to the land\b/g, 'A circle of grove keepers bound to the land'),
    twin(/\ba circle of druids bound to the land\b/g, 'a circle of grove keepers bound to the land'),
    twin(/\bDruids gathered in a circle\b/g, 'Grove keepers gathered in a circle'),
    twin(/\bdruids gathered in a circle\b/g, 'grove keepers gathered in a circle'),
    // Lord's appointee
    twin(/\bRule falls to the lord's appointee\b/g, 'Rule falls to the lord\'s bailiff'),
    twin(/\brule falls to the lord's appointee\b/g, 'rule falls to the lord\'s bailiff'),
    // Mayor and council
    twin(/\bA mayor and council, come to office\b/g, 'A burgomaster and council, come to office'),
    twin(/\ba mayor and council, come to office\b/g, 'a burgomaster and council, come to office'),
    // Guild consortium
    twin(/\bA consortium of guild masters\b/g, 'A council of guild masters'),
    twin(/\ba consortium of guild masters\b/g, 'a council of guild masters'),
    twin(/\bBanded into a consortium\b/g, 'Banded into a council'),
    twin(/\bbanded into a consortium\b/g, 'banded into a council'),
    // City-state government
    twin(/\bWithin city-state territory\b/g, 'Within the free city\'s territory'),
    twin(/\bwithin city-state territory\b/g, 'within the free city\'s territory'),
    // Advanced water infrastructure
    twin(/\bMultiple aqueducts, cisterns\b/g, 'Multiple conduits, cisterns'),
    twin(/^Multiple conduits, cisterns, and distributed fountains\. City-wide water management at scale\.$/g, 'Several conduits, with cisterns and fountains in many quarters.'),
    twin(/\bAqueducts, cisterns, and fountains throughout\b/g, 'Conduits, cisterns, and fountains throughout'),
    twin(/\baqueducts, cisterns, and fountains throughout\b/g, 'conduits, cisterns, and fountains throughout'),
    twin(/\bSeveral aqueducts feed cisterns\b/g, 'Several conduits feed cisterns'),
    twin(/\bseveral aqueducts feed cisterns\b/g, 'several conduits feed cisterns'),
    // Palace/government complex
    twin(/^Seat of metropolitan or state government: palace, ministries, audience halls, administrative bureaux\.$/g, 'The seat of the city\'s government or the state\'s: a palace, the chancery\'s offices, and audience halls.'),
    twin(/\bpalace, ministries, audience halls\b/g, 'palace, the chancery\'s offices, audience halls'),
    twin(/\bA palace with its ministries, audience halls\b/g, 'A palace with the chancery\'s offices, audience halls'),
    twin(/\ba palace with its ministries, audience halls\b/g, 'a palace with the chancery\'s offices, audience halls'),
    twin(/\bPalace, ministries, halls of audience\b/g, 'Palace, the chancery\'s offices, halls of audience'),
    twin(/\bpalace, ministries, halls of audience\b/g, 'palace, the chancery\'s offices, halls of audience'),
    // Opera house
    twin(/\bCommission an original operatic work\b/g, 'Commission an original work of music'),
    twin(/\bcommission an original operatic work\b/g, 'commission an original work of music'),
  ]),
  slavic: Object.freeze([
    // the houses people live in
    twin(HOUSES.town, 'Timber houses of more than one floor, each in its own yard.'),
    twin(HOUSES.city, 'Timber houses of several storeys, set round yards. The poor rent by the room.'),
    twin(HOUSES.metropolis, 'Timber houses of several storeys, packed close round their yards, with suburbs all about.'),
    // Coaching inn
    twin(/\bScheduled coach departures\b/g, 'Scheduled carriage departures'),
    twin(/\bscheduled coach departures\b/g, 'scheduled carriage departures'),
    twin(/\bCoaches on a schedule\b/g, 'Carriages on a schedule'),
    twin(/\bcoaches on a schedule\b/g, 'carriages on a schedule'),
    twin(/\bby coach: fresh horses stabled\b/g, 'by carriage: fresh horses stabled'),
    twin(/\bFresh relay horses for coaches and dispatch riders\b/g, 'Fresh relay horses for carriages and dispatch riders'),
    twin(/\bfresh relay horses for coaches and dispatch riders\b/g, 'fresh relay horses for carriages and dispatch riders'),
    twin(/\bAlong the coaching route\b/g, 'Along the relay route'),
    twin(/\balong the coaching route\b/g, 'along the relay route'),
    // Druid Circle
    twin(/\bA circle of druids tied to the land\b/g, 'A circle of grove keepers tied to the land'),
    twin(/\ba circle of druids tied to the land\b/g, 'a circle of grove keepers tied to the land'),
    twin(/\bA circle of druids bound to the land\b/g, 'A circle of grove keepers bound to the land'),
    twin(/\ba circle of druids bound to the land\b/g, 'a circle of grove keepers bound to the land'),
    twin(/\bDruids gathered in a circle\b/g, 'Grove keepers gathered in a circle'),
    twin(/\bdruids gathered in a circle\b/g, 'grove keepers gathered in a circle'),
    // Royal seat
    twin(/\bThe crown's own seat\b/g, 'The sovereign\'s own seat'),
    twin(/\bthe crown's own seat\b/g, 'the sovereign\'s own seat'),
    twin(/\bin the crown's name\b/g, 'in the sovereign\'s name'),
    twin(/\bThe crown governs\b/g, 'The sovereign governs'),
    twin(/\bthe crown governs\b/g, 'the sovereign governs'),
    twin(/\bthrough a royal governor\b/g, 'through the sovereign\'s governor'),
    twin(/\bCentre of royal administration\b/g, 'Centre of the sovereign\'s administration'),
    twin(/\bcentre of royal administration\b/g, 'centre of the sovereign\'s administration'),
    twin(/^Royal audience$/g, 'The sovereign\'s audience'),
    // Advanced water infrastructure
    twin(/\bMultiple aqueducts, cisterns\b/g, 'Multiple water channels, cisterns'),
    twin(/^Multiple water channels, cisterns, and distributed fountains\. City-wide water management at scale\.$/g, 'Several water channels, with cisterns and fountains in many quarters.'),
    twin(/\bAqueducts, cisterns, and fountains throughout\b/g, 'Water channels, cisterns, and fountains throughout'),
    twin(/\baqueducts, cisterns, and fountains throughout\b/g, 'water channels, cisterns, and fountains throughout'),
    twin(/\bSeveral aqueducts feed cisterns\b/g, 'Several water channels feed cisterns'),
    twin(/\bseveral aqueducts feed cisterns\b/g, 'several water channels feed cisterns'),
    // Multiple garrisons
    twin(/\bGarrison forces are spread\b/g, 'Retinue forces are spread'),
    twin(/\bgarrison forces are spread\b/g, 'retinue forces are spread'),
    twin(/\bGarrisons spread through the quarters\b/g, 'Retinues spread through the quarters'),
    twin(/\bgarrisons spread through the quarters\b/g, 'retinues spread through the quarters'),
    twin(/\bfar too large for one garrison\b/g, 'far too large for one retinue'),
    twin(/\bGarrisons in several places\b/g, 'Retinues in several places'),
    twin(/\bgarrisons in several places\b/g, 'retinues in several places'),
    twin(/\bGarrison facilities used\b/g, 'Retinue facilities used'),
    twin(/\bgarrison facilities used\b/g, 'retinue facilities used'),
    // Bardic college
    twin(/\bBards travel everywhere and hear everything\b/g, 'Its members travel everywhere and hear everything'),
    twin(/\bbards travel everywhere and hear everything\b/g, 'its members travel everywhere and hear everything'),
    // Gladiatorial school
    twin(/^Gladiator training$/g, 'Fighter training'),
    twin(/^Gladiator hire$/g, 'Fighter hire'),
    twin(/\bRent trained gladiators for arena performances\b/g, 'Rent trained fighters for arena performances'),
    twin(/\brent trained gladiators for arena performances\b/g, 'rent trained fighters for arena performances'),
  ]),
  greek: Object.freeze([
    // Alehouse
    twin(/\bHome-brewed ale sold from someone's back room\b/g, 'Wine kept and sold from someone\'s back room'),
    twin(/\bhome-brewed ale sold from someone's back room\b/g, 'wine kept and sold from someone\'s back room'),
    twin(/\bAle brewed at home and sold out of a back room\b/g, 'Wine kept at home and sold out of a back room'),
    twin(/\bale brewed at home and sold out of a back room\b/g, 'wine kept at home and sold out of a back room'),
    twin(/\ba barrel of home brew, and a bench\b/g, 'a jar of wine, and a bench'),
    twin(/\bA barrel of home brew, and a bench\b/g, 'A jar of wine, and a bench'),
    // Ale house
    twin(/\bAle brewed in the house and sold from it\b/g, 'Wine kept in the house and sold from it'),
    twin(/^Home-based\. Wine kept in the house and sold from it\.$/g, 'Wine kept in the house and sold from it.'),
    twin(/\bAle is brewed and sold under the same roof\b/g, 'Wine is kept and sold under the same roof'),
    twin(/\bale is brewed and sold under the same roof\b/g, 'wine is kept and sold under the same roof'),
    twin(/\bThe ale is brewed at home and sold there\b/g, 'The wine is kept at home and sold there'),
    twin(/\bthe ale is brewed at home and sold there\b/g, 'the wine is kept at home and sold there'),
    twin(/\bAle, cider, and common spirits\. Often home-brewed\b/g, 'Wine and common spirits. Often the house\'s own'),
    twin(/\bale, cider, and common spirits\. Often home-brewed\b/g, 'wine and common spirits. Often the house\'s own'),
    twin(/\bafter the second ale\b/g, 'after the second cup of wine'),
    twin(/\bAfter the second ale\b/g, 'After the second cup of wine'),
    // Printing house
    twin(/^Books and broadsheets\.$/g, 'Books, copied by hand for sale.'),
    // Parish churches (2-5)
    twin(/\bthe congregations' records\b/g, 'the temples\' records'),
    twin(/\bThe congregations' records\b/g, 'The temples\' records'),
    // Parish churches (50-100+)
    twin(/\bevery quarter keeps its own parish\b/g, 'every quarter keeps its own temple'),
    twin(/\bEvery quarter keeps its own parish\b/g, 'Every quarter keeps its own temple'),
    // Burial grounds and charnel house
    twin(/\btheir bones stacked in the charnel house to make room for the next\b/g, 'their bones placed in the tombs to make room for the next'),
    twin(/\bTheir bones stacked in the charnel house to make room for the next\b/g, 'Their bones placed in the tombs to make room for the next'),
    twin(/\btheir bones stacked to make room\b/g, 'their bones placed in the tombs to make room'),
    twin(/\bTheir bones stacked to make room\b/g, 'Their bones placed in the tombs to make room'),
    twin(/\bthe charnel house holds what the old plots gave up\b/g, 'the tombs hold what the old plots gave up'),
    twin(/\bThe charnel house holds what the old plots gave up\b/g, 'The tombs hold what the old plots gave up'),
    twin(/^Lifting and ossuary$/g, 'Lifting and entombment'),
    twin(/\bonce the term is up and stacked in the charnel house\b/g, 'once the term is up and placed in the tombs'),
    twin(/\bOnce the term is up and stacked in the charnel house\b/g, 'Once the term is up and placed in the tombs'),
    // Druid Circle
    twin(/\bA circle of druids tied to the land\b/g, 'A circle of grove keepers tied to the land'),
    twin(/\ba circle of druids tied to the land\b/g, 'a circle of grove keepers tied to the land'),
    twin(/\bA circle of druids bound to the land\b/g, 'A circle of grove keepers bound to the land'),
    twin(/\ba circle of druids bound to the land\b/g, 'a circle of grove keepers bound to the land'),
    twin(/\bDruids gathered in a circle\b/g, 'Grove keepers gathered in a circle'),
    twin(/\bdruids gathered in a circle\b/g, 'grove keepers gathered in a circle'),
    // Mayor and council
    twin(/\bA mayor and council, come to office\b/g, 'Magistrates and a council, come to office'),
    twin(/\ba mayor and council, come to office\b/g, 'magistrates and a council, come to office'),
    // Bardic college
    twin(/\bBards travel everywhere and hear everything\b/g, 'Its members travel everywhere and hear everything'),
    twin(/\bbards travel everywhere and hear everything\b/g, 'its members travel everywhere and hear everything'),
    // Gladiatorial school
    twin(/^Gladiator training$/g, 'Wrestler training'),
    twin(/^Gladiator hire$/g, 'Wrestler hire'),
    twin(/\bRent trained gladiators for arena performances\b/g, 'Rent trained wrestlers for arena performances'),
    twin(/\brent trained gladiators for arena performances\b/g, 'rent trained wrestlers for arena performances'),
    // Colosseum/arena
    twin(/\bGladiatorial games or monster fights\b/g, 'Armed bouts or monster fights'),
    twin(/^Armed bouts or monster fights\. Massive scale\.$/g, 'Armed bouts, or fights with monsters, before a vast crowd.'),
    twin(/\bGladiators, or beasts set to fight\b/g, 'Armed fighters, or beasts set to fight'),
    twin(/\bgladiators, or beasts set to fight\b/g, 'armed fighters, or beasts set to fight'),
    twin(/\bGames of the arena, gladiatorial bouts or monster fights\b/g, 'Games of the great arena, armed bouts or monster fights'),
    twin(/\bgames of the arena, gladiatorial bouts or monster fights\b/g, 'games of the great arena, armed bouts or monster fights'),
    twin(/\bScheduled gladiatorial fights\b/g, 'Scheduled armed bouts'),
    twin(/\bscheduled gladiatorial fights\b/g, 'scheduled armed bouts'),
    // Colosseum/arena; Arena
    twin(/^Gladiatorial combat$/g, 'Armed combat'),
  ]),
  norse: Object.freeze([
    // International trade center
    twin(/\bHub for international merchant representatives\b/g, 'Hub for merchants\' representatives'),
    twin(/^Hub for merchants' representatives, trade arbitration, and commodity exchange\.$/g, 'Where merchants of many lands keep their agents, settle their disputes, and trade in bulk.'),
    // Docks/port facilities
    twin(/\bRiver or coastal dock\b/g, 'River or coastal landing'),
    twin(/^River or coastal landing\. Essential for bulk water trade and river transport\.$/g, 'Landing places on a river or the coast, where heavy goods are loaded and unloaded.'),
    twin(/\bA dock on river or coast\b/g, 'A landing on river or coast'),
    twin(/\ba dock on river or coast\b/g, 'a landing on river or coast'),
    twin(/\bCoastal or riverside wharfage\b/g, 'Coastal or riverside landing'),
    twin(/\bcoastal or riverside wharfage\b/g, 'coastal or riverside landing'),
    twin(/\bBerth assignment and dock fees\b/g, 'Berth assignment and landing fees'),
    twin(/\bberth assignment and dock fees\b/g, 'berth assignment and landing fees'),
    // Parish churches (2-5)
    twin(/\bThe congregations' records\b/g, 'The temples\' records'),
    twin(/\bthe congregations' records\b/g, 'the temples\' records'),
    // Parish churches (50-100+)
    twin(/\bEvery quarter keeps its own parish\b/g, 'Every quarter keeps its own temple'),
    twin(/\bevery quarter keeps its own parish\b/g, 'every quarter keeps its own temple'),
    // Graveyard
    twin(/\bConsecrated ground beside the house of worship, on its own plot, with a resident priest to close it\b/g, 'Hallowed ground among the mounds, on its own plot, with the godi to close it'),
    twin(/\bconsecrated ground beside the house of worship, on its own plot, with a resident priest to close it\b/g, 'hallowed ground among the mounds, on its own plot, with the godi to close it'),
    twin(/^Consecrated earth ringing the church\.$/g, 'Hallowed earth ringing the mounds.'),
    // Parish burial grounds
    twin(/\bEach congregation keeps its own burial ground\b/g, 'Each household keeps its own burial ground'),
    twin(/\beach congregation keeps its own burial ground\b/g, 'each household keeps its own burial ground'),
    twin(/\bThe sexton holds the register of who lies where\b/g, 'The keeper of the graves holds the register of who lies where'),
    twin(/\bthe sexton holds the register of who lies where\b/g, 'the keeper of the graves holds the register of who lies where'),
    twin(/\bA ground for each congregation\b/g, 'A ground for each household'),
    twin(/\ba ground for each congregation\b/g, 'a ground for each household'),
    twin(/\bThe sexton's register of who lies where\b/g, 'The grave keeper\'s register of who lies where'),
    twin(/\bthe sexton's register of who lies where\b/g, 'the grave keeper\'s register of who lies where'),
    twin(/\bEach congregation buries its own, and the sexton keeps the roll\b/g, 'Each household buries its own, and the keeper of the graves keeps the roll'),
    twin(/\beach congregation buries its own, and the sexton keeps the roll\b/g, 'each household buries its own, and the keeper of the graves keeps the roll'),
    twin(/\bInterment in the congregation's ground, with the rite that congregation keeps\b/g, 'Interment in the household\'s ground, with the rite that household keeps'),
    twin(/\binterment in the congregation's ground, with the rite that congregation keeps\b/g, 'interment in the household\'s ground, with the rite that household keeps'),
    twin(/\bThe sexton records who lies where\b/g, 'The keeper of the graves records who lies where'),
    twin(/\bthe sexton records who lies where\b/g, 'the keeper of the graves records who lies where'),
    // Burial grounds and charnel house
    twin(/\bTheir bones stacked in the charnel house to make room for the next\b/g, 'Their bones reburied to make room for the next'),
    twin(/\btheir bones stacked in the charnel house to make room for the next\b/g, 'their bones reburied to make room for the next'),
    twin(/\bTheir bones stacked to make room\b/g, 'Their bones reburied to make room'),
    twin(/\btheir bones stacked to make room\b/g, 'their bones reburied to make room'),
    twin(/\bThe charnel house holds what the old plots gave up\b/g, 'The mounds hold what the old plots gave up'),
    twin(/\bthe charnel house holds what the old plots gave up\b/g, 'the mounds hold what the old plots gave up'),
    twin(/^Lifting and ossuary$/g, 'Lifting and mound burial'),
    twin(/\bOnce the term is up and stacked in the charnel house\b/g, 'Once the term is up and reburied'),
    twin(/\bonce the term is up and stacked in the charnel house\b/g, 'once the term is up and reburied'),
    // Druid Circle
    twin(/\bA circle of druids tied to the land\b/g, 'A circle of grove keepers tied to the land'),
    twin(/\ba circle of druids tied to the land\b/g, 'a circle of grove keepers tied to the land'),
    twin(/\bA circle of druids bound to the land\b/g, 'A circle of grove keepers bound to the land'),
    twin(/\ba circle of druids bound to the land\b/g, 'a circle of grove keepers bound to the land'),
    twin(/\bDruids gathered in a circle\b/g, 'Grove keepers gathered in a circle'),
    twin(/\bdruids gathered in a circle\b/g, 'grove keepers gathered in a circle'),
    // Noble governor
    twin(/\bA royal or ducal appointee\b/g, 'The king\'s appointee'),
    twin(/\ba royal or ducal appointee\b/g, 'the king\'s appointee'),
    twin(/\bAs a noble fief\b/g, 'As the realm\'s land'),
    twin(/\bas a noble fief\b/g, 'as the realm\'s land'),
    twin(/\bAs a noble's fief\b/g, 'As the realm\'s land'),
    twin(/\bas a noble's fief\b/g, 'as the realm\'s land'),
    // Mayor and council
    twin(/^Elected or appointed town leadership\.$/g, 'The town\'s leaders, chosen at the assembly or appointed.'),
    twin(/\bWhether elected or named to office\b/g, 'Whether chosen at the assembly or named to office'),
    twin(/\bwhether elected or named to office\b/g, 'whether chosen at the assembly or named to office'),
    twin(/\bA mayor and council, come to office\b/g, 'A chieftain and an assembly, come to office'),
    twin(/\ba mayor and council, come to office\b/g, 'a chieftain and an assembly, come to office'),
    twin(/\bA civic council, with clerks and officers for all its business\b/g, 'A civic assembly, with clerks and officers for all its business'),
    twin(/\ba civic council, with clerks and officers for all its business\b/g, 'a civic assembly, with clerks and officers for all its business'),
    twin(/\bA civic council with a full staff of officials\b/g, 'A civic assembly with a full staff of officials'),
    twin(/\ba civic council with a full staff of officials\b/g, 'a civic assembly with a full staff of officials'),
    twin(/\bA civic council, with a full set of offices\b/g, 'A civic assembly, with a full set of offices'),
    twin(/\ba civic council, with a full set of offices\b/g, 'a civic assembly, with a full set of offices'),
    // Guild consortium
    twin(/\bA consortium of guild masters\b/g, 'A council of guild masters'),
    twin(/\ba consortium of guild masters\b/g, 'a council of guild masters'),
    twin(/\bBanded into a consortium\b/g, 'Banded into a council'),
    twin(/\bbanded into a consortium\b/g, 'banded into a council'),
    // City-state government
    twin(/\bWithin city-state territory\b/g, 'Within the free city\'s territory'),
    twin(/\bwithin city-state territory\b/g, 'within the free city\'s territory'),
    // Democratic assembly
    twin(/\bThe voters debate and decide major ordinances\b/g, 'The householders debate and decide major laws'),
    twin(/\bthe voters debate and decide major ordinances\b/g, 'the householders debate and decide major laws'),
    twin(/\bThose entitled to vote argue and decide the major ordinances\b/g, 'Those entitled to vote argue and decide the major laws'),
    twin(/\bthose entitled to vote argue and decide the major ordinances\b/g, 'those entitled to vote argue and decide the major laws'),
    twin(/\bIn it, the voters debate and settle the larger ordinances\b/g, 'In it, the householders debate and settle the larger laws'),
    twin(/\bin it, the voters debate and settle the larger ordinances\b/g, 'in it, the householders debate and settle the larger laws'),
    // Royal seat
    twin(/\bThe crown's own seat\b/g, 'The king\'s own seat'),
    twin(/\bthe crown's own seat\b/g, 'the king\'s own seat'),
    twin(/\bIn the crown's name\b/g, 'In the king\'s name'),
    twin(/\bin the crown's name\b/g, 'in the king\'s name'),
    twin(/\bThe crown governs\b/g, 'The king governs'),
    twin(/\bthe crown governs\b/g, 'the king governs'),
    // Advanced water infrastructure
    twin(/\bMultiple aqueducts, cisterns, and distributed fountains\b/g, 'Multiple wells, cisterns, and troughs'),
    twin(/^Multiple wells, cisterns, and troughs\. City-wide water management at scale\.$/g, 'Wells, cisterns, and troughs in many quarters.'),
    twin(/\bAqueducts, cisterns, and fountains throughout\b/g, 'Wells, cisterns, and troughs throughout'),
    twin(/\baqueducts, cisterns, and fountains throughout\b/g, 'wells, cisterns, and troughs throughout'),
    twin(/\bSeveral aqueducts feed cisterns and fountains spread across the districts\b/g, 'Wells, cisterns, and troughs spread across the districts'),
    twin(/\bseveral aqueducts feed cisterns and fountains spread across the districts\b/g, 'wells, cisterns, and troughs spread across the districts'),
    // Town hall
    twin(/^Meeting place and administrative cent(?:er|re)\.$/g, 'Meeting place, and the seat of the assembly\'s business.'),
    // City hall
    twin(/^Impressive civic building\.$/g, 'A grand assembly hall, where the city\'s affairs are run.'),
    // Palace/government complex
    twin(/^Seat of metropolitan or state government: palace, ministries, audience halls, administrative bureaux\.$/g, 'The seat of the city\'s government or the state\'s: a great hall, with its audience halls and the hall\'s household.'),
    twin(/\bA palace with its ministries, audience halls, and clerks' bureaux\b/g, 'A great hall with its audience halls and the hall\'s household'),
    twin(/\ba palace with its ministries, audience halls, and clerks' bureaux\b/g, 'a great hall with its audience halls and the hall\'s household'),
    twin(/\bPalace, ministries, halls of audience, and offices without number\b/g, 'The great hall, its halls of audience, and the hall\'s household'),
    twin(/\bpalace, ministries, halls of audience, and offices without number\b/g, 'the great hall, its halls of audience, and the hall\'s household'),
    // Town walls
    twin(/\bStone fortifications with gates\b/g, 'Earth and timber fortifications with gates'),
    twin(/\bstone fortifications with gates\b/g, 'earth and timber fortifications with gates'),
    twin(/\bGated stone defences\b/g, 'Gated earth and timber defences'),
    twin(/\bgated stone defences\b/g, 'gated earth and timber defences'),
    twin(/\bMasonry walls pierced by gates\b/g, 'Earth and timber ramparts pierced by gates'),
    twin(/\bmasonry walls pierced by gates\b/g, 'earth and timber ramparts pierced by gates'),
    // City walls and gates
    twin(/\bMasonry walls with towers\. Multiple gatehouses\b/g, 'Earth and timber ramparts. Multiple gatehouses'),
    twin(/\bmasonry walls with towers\. Multiple gatehouses\b/g, 'earth and timber ramparts. Multiple gatehouses'),
    twin(/\bTowered stone walls\. Several gatehouses\b/g, 'Earth and timber ramparts. Several gatehouses'),
    twin(/\btowered stone walls\. Several gatehouses\b/g, 'earth and timber ramparts. Several gatehouses'),
    twin(/\bMasonry ramparts studded with towers and pierced by many gates\b/g, 'Earth and timber ramparts pierced by many gates'),
    twin(/\bmasonry ramparts studded with towers and pierced by many gates\b/g, 'earth and timber ramparts pierced by many gates'),
    twin(/\bManned towers, and patrols along the wall walk\b/g, 'Manned gates, and patrols along the rampart'),
    twin(/\bmanned towers, and patrols along the wall walk\b/g, 'manned gates, and patrols along the rampart'),
    // Massive walls and fortifications
    twin(/\bLayered wall systems: an outer wall and an inner wall\b/g, 'Layered ramparts: an outer rampart and an inner rampart'),
    twin(/\blayered wall systems: an outer wall and an inner wall\b/g, 'layered ramparts: an outer rampart and an inner rampart'),
    twin(/\bWalls within walls\b/g, 'Ramparts within ramparts'),
    twin(/\bwalls within walls\b/g, 'ramparts within ramparts'),
    twin(/\bAn outer wall and an inner wall, with gatehouses throughout\b/g, 'An outer rampart and an inner rampart, with gatehouses throughout'),
    twin(/\ban outer wall and an inner wall, with gatehouses throughout\b/g, 'an outer rampart and an inner rampart, with gatehouses throughout'),
    // Barracks
    twin(/\bHousing for guards or small garrison\b/g, 'Housing for guards or a small warband'),
    twin(/\bhousing for guards or small garrison\b/g, 'housing for guards or a small warband'),
    twin(/\bQuarters for the guard or a small garrison\b/g, 'Quarters for the guard or a small warband'),
    twin(/\bquarters for the guard or a small garrison\b/g, 'quarters for the guard or a small warband'),
    twin(/\bLodging for guardsmen, or a modest garrison\b/g, 'Lodging for guardsmen, or a modest warband'),
    twin(/\blodging for guardsmen, or a modest garrison\b/g, 'lodging for guardsmen, or a modest warband'),
    // Multiple garrisons
    twin(/\bGarrison forces are spread over the quarters\. No single barracks can secure\b/g, 'Warbands are spread over the quarters. No single warriors\' hall can secure'),
    twin(/\bgarrison forces are spread over the quarters\. No single barracks can secure\b/g, 'warbands are spread over the quarters. No single warriors\' hall can secure'),
    twin(/\bGarrisons spread through the quarters; no single barracks could secure\b/g, 'Warbands spread through the quarters; no single warriors\' hall could secure'),
    twin(/\bgarrisons spread through the quarters; no single barracks could secure\b/g, 'warbands spread through the quarters; no single warriors\' hall could secure'),
    twin(/\bFar too large for one garrison\b/g, 'Far too large for one warband'),
    twin(/\bfar too large for one garrison\b/g, 'far too large for one warband'),
    twin(/\bGarrisons in several places\b/g, 'Warbands in several places'),
    twin(/\bgarrisons in several places\b/g, 'warbands in several places'),
    twin(/\bGarrison facilities used\b/g, 'Warband halls used'),
    twin(/\bgarrison facilities used\b/g, 'warband halls used'),
    // Hedge wizard
    twin(/^Hedge medicine$/g, 'Seer\'s medicine'),
    // Opera house
    twin(/^Commission an original operatic work\.$/g, 'Commission a new poem.'),
    // Bardic college
    twin(/\bBards travel everywhere and hear everything\b/g, 'Its members travel everywhere and hear everything'),
    twin(/\bbards travel everywhere and hear everything\b/g, 'its members travel everywhere and hear everything'),
    // Gladiatorial school
    twin(/^Gladiator training$/g, 'Fighter training'),
    twin(/^Gladiator hire$/g, 'Fighter hire'),
    twin(/\bRent trained gladiators for arena performances\b/g, 'Rent trained fighters for arena performances'),
    twin(/\brent trained gladiators for arena performances\b/g, 'rent trained fighters for arena performances'),
    // Colosseum/arena
    twin(/\bGladiatorial games or monster fights\b/g, 'Armed bouts or monster fights'),
    twin(/^Armed bouts or monster fights\. Massive scale\.$/g, 'Armed bouts, or fights with monsters, before a vast crowd.'),
    twin(/\bGladiators, or beasts set to fight\b/g, 'Armed fighters, or beasts set to fight'),
    twin(/\bgladiators, or beasts set to fight\b/g, 'armed fighters, or beasts set to fight'),
    twin(/\bGames of the arena, gladiatorial bouts or monster fights\b/g, 'Games of the great arena, armed bouts or monster fights'),
    twin(/\bgames of the arena, gladiatorial bouts or monster fights\b/g, 'games of the great arena, armed bouts or monster fights'),
    twin(/\bScheduled gladiatorial fights\b/g, 'Scheduled armed bouts'),
    twin(/\bscheduled gladiatorial fights\b/g, 'scheduled armed bouts'),
    // Colosseum/arena; Arena
    twin(/^Gladiatorial combat$/g, 'Armed combat'),
  ]),
  celtic: Object.freeze([
    // International trade center
    twin(/\binternational merchant representatives\b/g, 'foreign merchants\' representatives'),
    twin(/^Hub for foreign merchants' representatives, trade arbitration, and commodity exchange\.$/g, 'Where merchants of many lands keep their agents, settle their disputes, and trade in bulk.'),
    // Wayside inn
    twin(/\bthere would be no inn\b/g, 'there would be no hostel'),
    twin(/\bThere would be no inn\b/g, 'There would be no hostel'),
    // Travelers' inn
    twin(/\bA single inn serving\b/g, 'A single hostel serving'),
    twin(/\ba single inn serving\b/g, 'a single hostel serving'),
    twin(/\bThe village's one inn for\b/g, 'The village\'s one hostel for'),
    twin(/\bthe village's one inn for\b/g, 'the village\'s one hostel for'),
    twin(/\bA lone inn catering\b/g, 'A lone hostel catering'),
    twin(/\ba lone inn catering\b/g, 'a lone hostel catering'),
    // Wayside shrine
    twin(/\bPlain wayside shrine for prayer\b/g, 'Plain shrine at the well for prayer'),
    twin(/\bplain wayside shrine for prayer\b/g, 'plain shrine at the well for prayer'),
    twin(/\bA roadside prayer marker at the parish edge\b/g, 'A prayer marker by the spring at the parish edge'),
    twin(/\ba roadside prayer marker at the parish edge\b/g, 'a prayer marker by the spring at the parish edge'),
    twin(/\bA small shrine by the road at the edge of the parish\b/g, 'A small shrine by the well at the edge of the parish'),
    twin(/\ba small shrine by the road at the edge of the parish\b/g, 'a small shrine by the well at the edge of the parish'),
    twin(/\bA prayer marker set beside the road where the parish ends\b/g, 'A prayer marker set beside the spring where the parish ends'),
    twin(/\ba prayer marker set beside the road where the parish ends\b/g, 'a prayer marker set beside the spring where the parish ends'),
    twin(/\bon the road\. Costs nothing\b/g, 'at the well. Costs nothing'),
    twin(/^Wayside blessing$/g, 'Blessing at the well'),
    // Parish churches (2-5)
    twin(/\bthe congregations' records\b/g, 'the sanctuaries\' records'),
    twin(/\bThe congregations' records\b/g, 'The sanctuaries\' records'),
    // Parish churches (50-100+)
    twin(/\bevery quarter keeps its own parish\b/g, 'every quarter keeps its own sacred enclosure'),
    twin(/\bEvery quarter keeps its own parish\b/g, 'Every quarter keeps its own sacred enclosure'),
    // Parish burial grounds
    twin(/\bEach congregation keeps its own burial ground\b/g, 'Each kindred keeps its own burial ground'),
    twin(/\beach congregation keeps its own burial ground\b/g, 'each kindred keeps its own burial ground'),
    twin(/\bThe sexton holds the register\b/g, 'The keeper of the graves holds the register'),
    twin(/\bthe sexton holds the register\b/g, 'the keeper of the graves holds the register'),
    twin(/\bA ground for each congregation\b/g, 'A ground for each kindred'),
    twin(/\ba ground for each congregation\b/g, 'a ground for each kindred'),
    twin(/\bThe sexton's register of who lies where\b/g, 'The register of who lies where, kept by the keeper of the graves,'),
    twin(/\bthe sexton's register of who lies where\b/g, 'the register of who lies where, kept by the keeper of the graves,'),
    twin(/\bEach congregation buries its own, and the sexton keeps the roll\b/g, 'Each kindred buries its own, and the keeper of the graves keeps the roll'),
    twin(/\beach congregation buries its own, and the sexton keeps the roll\b/g, 'each kindred buries its own, and the keeper of the graves keeps the roll'),
    twin(/\bInterment in the congregation's ground, with the rite that congregation keeps\b/g, 'Interment in the kindred\'s ground, with the rite that kindred keeps'),
    twin(/\binterment in the congregation's ground, with the rite that congregation keeps\b/g, 'interment in the kindred\'s ground, with the rite that kindred keeps'),
    twin(/\bThe sexton records who lies where\b/g, 'The keeper of the graves records who lies where'),
    twin(/\bthe sexton records who lies where\b/g, 'the keeper of the graves records who lies where'),
    // Mayor and council
    twin(/\bElected or appointed town leadership\b/g, 'Chosen or appointed town leadership'),
    twin(/^Chosen or appointed town leadership\.$/g, 'The town\'s leaders, chosen or appointed.'),
    twin(/\bwhether elected or named to office\b/g, 'whether chosen or named to office'),
    twin(/\bWhether elected or named to office\b/g, 'Whether chosen or named to office'),
    twin(/\bA mayor and council, come to office\b/g, 'A council and the first of the council, come to office'),
    twin(/\ba mayor and council, come to office\b/g, 'a council and the first of the council, come to office'),
    // Guild consortium
    twin(/\ba consortium of guild masters\b/g, 'a council of guild masters'),
    twin(/\bA consortium of guild masters\b/g, 'A council of guild masters'),
    twin(/\bbanded into a consortium\b/g, 'banded into a council'),
    twin(/\bBanded into a consortium\b/g, 'Banded into a council'),
    // City-state government
    twin(/\bwithin city-state territory\b/g, 'within the free city\'s territory'),
    twin(/\bWithin city-state territory\b/g, 'Within the free city\'s territory'),
    // Democratic assembly
    twin(/\bthe voters debate and decide major ordinances\b/g, 'the householders debate and decide major laws'),
    twin(/\bThe voters debate and decide major ordinances\b/g, 'The householders debate and decide major laws'),
    twin(/\bthose entitled to vote argue and decide the major ordinances\b/g, 'those entitled to vote argue and decide the major laws'),
    twin(/\bThose entitled to vote argue and decide the major ordinances\b/g, 'Those entitled to vote argue and decide the major laws'),
    twin(/\bin it, the voters debate and settle the larger ordinances\b/g, 'in it, the householders debate and settle the larger laws'),
    twin(/\bIn it, the voters debate and settle the larger ordinances\b/g, 'In it, the householders debate and settle the larger laws'),
    // Advanced water infrastructure
    twin(/\bMultiple aqueducts, cisterns, and distributed fountains\b/g, 'Multiple wells, cisterns, and distributed troughs'),
    twin(/^Multiple wells, cisterns, and distributed troughs\. City-wide water management at scale\.$/g, 'Wells, cisterns, and troughs in many quarters.'),
    twin(/\bAqueducts, cisterns, and fountains throughout\b/g, 'Wells, cisterns, and troughs throughout'),
    twin(/\baqueducts, cisterns, and fountains throughout\b/g, 'wells, cisterns, and troughs throughout'),
    twin(/\bSeveral aqueducts feed cisterns and fountains\b/g, 'Several wells feed cisterns and troughs'),
    twin(/\bseveral aqueducts feed cisterns and fountains\b/g, 'several wells feed cisterns and troughs'),
    // Town hall
    twin(/\bMeeting place and administrative cent(?:er|re)\b/g, 'Meeting place of the assembly'),
    twin(/\bmeeting place and administrative cent(?:er|re)\b/g, 'meeting place of the assembly'),
    // City hall
    twin(/\bImpressive civic building\b/g, 'Impressive assembly hall'),
    twin(/^Impressive assembly hall\.$/g, 'A grand assembly hall, where the city\'s affairs are run.'),
    // Palace/government complex
    twin(/\bpalace, ministries, audience halls, administrative bureaux\b/g, 'the great hall, its audience halls, and the hall\'s household'),
    twin(/^Seat of metropolitan or state government: the great hall, its audience halls, and the hall's household\.$/g, 'The seat of the city\'s government or the state\'s: a great hall, with its audience halls and the hall\'s household.'),
    twin(/\bA palace with its ministries, audience halls, and clerks' bureaux\b/g, 'A great hall with its audience halls and the hall\'s household'),
    twin(/\ba palace with its ministries, audience halls, and clerks' bureaux\b/g, 'a great hall with its audience halls and the hall\'s household'),
    twin(/\bpalace, ministries, halls of audience, and offices without number\b/g, 'the great hall, its halls of audience, and the hall\'s household'),
    twin(/\bPalace, ministries, halls of audience, and offices without number\b/g, 'The great hall, its halls of audience, and the hall\'s household'),
    // Town walls
    twin(/\bStone fortifications with gates\b/g, 'Earth and timber fortifications with gates'),
    twin(/\bstone fortifications with gates\b/g, 'earth and timber fortifications with gates'),
    twin(/\bGated stone defences\b/g, 'Gated earth and timber defences'),
    twin(/\bgated stone defences\b/g, 'gated earth and timber defences'),
    twin(/\bMasonry walls pierced by gates\b/g, 'Earth and timber ramparts pierced by gates'),
    twin(/\bmasonry walls pierced by gates\b/g, 'earth and timber ramparts pierced by gates'),
    // City walls and gates
    twin(/\bMasonry walls with towers\b/g, 'A rampart over banks and ditches'),
    twin(/\bmasonry walls with towers\b/g, 'a rampart over banks and ditches'),
    twin(/\bTowered stone walls\b/g, 'Banked and ditched ramparts'),
    twin(/\btowered stone walls\b/g, 'banked and ditched ramparts'),
    twin(/\bMasonry ramparts studded with towers and pierced\b/g, 'Earthen ramparts pierced'),
    twin(/\bmasonry ramparts studded with towers and pierced\b/g, 'earthen ramparts pierced'),
    twin(/\bManned towers, and patrols\b/g, 'Manned ramparts, and patrols'),
    twin(/\bmanned towers, and patrols\b/g, 'manned ramparts, and patrols'),
    // Massive walls and fortifications
    twin(/\bLayered wall systems: an outer wall and an inner wall\b/g, 'Layered ramparts: an outer rampart and an inner rampart'),
    twin(/\blayered wall systems: an outer wall and an inner wall\b/g, 'layered ramparts: an outer rampart and an inner rampart'),
    twin(/\bWalls within walls\b/g, 'Ramparts within ramparts'),
    twin(/\bwalls within walls\b/g, 'ramparts within ramparts'),
    twin(/\ban outer wall and an inner wall, with gatehouses throughout\b/g, 'an outer rampart and an inner rampart, with gatehouses throughout'),
    twin(/\bAn outer wall and an inner wall, with gatehouses throughout\b/g, 'An outer rampart and an inner rampart, with gatehouses throughout'),
    // Barracks
    twin(/\bor small garrison\b/g, 'or a small warband'),
    twin(/\bOr small garrison\b/g, 'Or a small warband'),
    twin(/\ba small garrison\b/g, 'a small warband'),
    twin(/\bA small garrison\b/g, 'A small warband'),
    twin(/\ba modest garrison\b/g, 'a modest warband'),
    twin(/\bA modest garrison\b/g, 'A modest warband'),
    // Multiple garrisons
    twin(/\bGarrison forces\b/g, 'Warband forces'),
    twin(/\bgarrison forces\b/g, 'warband forces'),
    twin(/\bNo single barracks\b/g, 'No single warriors\' hall'),
    twin(/\bno single barracks\b/g, 'no single warriors\' hall'),
    twin(/\bGarrisons spread\b/g, 'Warbands spread'),
    twin(/\bgarrisons spread\b/g, 'warbands spread'),
    twin(/\bfor one garrison\b/g, 'for one warband'),
    twin(/\bFor one garrison\b/g, 'For one warband'),
    twin(/\bGarrisons in several places\b/g, 'Warbands in several places'),
    twin(/\bgarrisons in several places\b/g, 'warbands in several places'),
    twin(/\bGarrison facilities\b/g, 'Warband facilities'),
    twin(/\bgarrison facilities\b/g, 'warband facilities'),
    // Opera house
    twin(/\ban original operatic work\b/g, 'a new lay'),
    twin(/\bAn original operatic work\b/g, 'A new lay'),
  ]),
  // CULTURES WIRE 1: the West-African-inspired culture's renamed houses (the faith's, printed "Shrine"), their lines
  west_african: Object.freeze([
    // the houses people live in
    twin(HOUSES.thorp, 'Rooms of earth round an open yard.'),
    twin(HOUSES.hamlet, 'Rooms of earth round an open yard.'),
    twin(HOUSES.village, 'Compounds of earth, each with its rooms round an open yard.'),
    twin(HOUSES.town, 'Compounds of earth, each with its rooms round an open yard.'),
    twin(HOUSES.city, 'Compounds of earth, close together. The poor rent a room in one.'),
    twin(HOUSES.metropolis, 'Compounds of earth, packed close, with suburbs all about.'),
    // Parish churches (2-5)
    twin(/\bthe congregations' records\b/g, 'the shrines\' records'),
    twin(/\bThe congregations' records\b/g, 'The shrines\' records'),
    // Parish churches (50-100+)
    twin(/\bevery quarter keeps its own parish\b/g, 'every quarter keeps its own shrine'),
    twin(/\bEvery quarter keeps its own parish\b/g, 'Every quarter keeps its own shrine'),
  ]),
  // CULTURES WIRE 1: the East-African-inspired culture's faith's houses, the same lines
  east_african: Object.freeze([
    // the houses people live in
    twin(HOUSES.thorp, 'Round houses of wattle under thatch.'),
    twin(HOUSES.hamlet, 'Round houses of wattle under thatch.'),
    twin(HOUSES.village, 'Round houses of stone or wattle, close together under thatch.'),
    twin(HOUSES.town, 'Round houses of stone or wattle, close together under thatch.'),
    twin(HOUSES.city, 'Round thatched houses, close together. The poor rent a room in one.'),
    twin(HOUSES.metropolis, 'Round thatched houses, packed close, with suburbs all about.'),
    // Parish churches (2-5)
    twin(/\bthe congregations' records\b/g, 'the shrines\' records'),
    twin(/\bThe congregations' records\b/g, 'The shrines\' records'),
    // Parish churches (50-100+)
    twin(/\bevery quarter keeps its own parish\b/g, 'every quarter keeps its own shrine'),
    twin(/\bEvery quarter keeps its own parish\b/g, 'Every quarter keeps its own shrine'),
  ]),
});
