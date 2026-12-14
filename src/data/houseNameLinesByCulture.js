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

/** @type {Readonly<Record<string, ReadonlyArray<import('../domain/display/churchLinesElsewhere.js').PhraseTwin>>>} */
export const HOUSE_NAME_LINES_BY_CULTURE = Object.freeze({
  east_asian: Object.freeze([
    // Weekly market
    twin(/\ba weekly sale of local goods\b/g, 'a sale of local goods every fifth day'),
    twin(/\bA weekly sale of local goods\b/g, 'A sale of local goods every fifth day'),
    twin(/\beconomic heartbeat of the week\b/g, 'economic heartbeat of the five-day round'),
    twin(/\bEconomic heartbeat of the week\b/g, 'Economic heartbeat of the five-day round'),
    // International trade center
    twin(/\binternational merchant representatives\b/g, 'foreign merchants\' representatives'),
    twin(/\bInternational merchant representatives\b/g, 'Foreign merchants\' representatives'),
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
    twin(/\barmed citizen response\b/g, 'armed villagers\' response'),
    twin(/\bArmed citizen response\b/g, 'Armed villagers\' response'),
    // Parish churches (2-5)
    twin(/\bcentralised or distributed congregation records\b/g, 'centralised or distributed temple records'),
    twin(/\bCentralised or distributed congregation records\b/g, 'Centralised or distributed temple records'),
    // Parish churches (50-100+)
    twin(/\bevery quarter keeps its own parish\b/g, 'every quarter keeps its own temple'),
    twin(/\bEvery quarter keeps its own parish\b/g, 'Every quarter keeps its own temple'),
  ]),
  south_asian: Object.freeze([
    // International trade center
    twin(/\binternational merchant representatives\b/g, 'foreign merchants\' representatives'),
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
    twin(/\bArmed citizen response\b/g, 'Armed villagers\' response'),
    // Advanced water infrastructure
    twin(/\bMultiple aqueducts, cisterns, and distributed fountains\b/g, 'Stepwells, great tanks, and channels to every quarter'),
    twin(/\bAqueducts, cisterns, and fountains throughout\b/g, 'Stepwells, tanks, and channels throughout'),
    twin(/\bSeveral aqueducts feed cisterns and fountains\b/g, 'Several great tanks feed channels and stepwells'),
    // Parish churches (2-5)
    twin(/\bCentralised or distributed congregation records\b/g, 'Centralised or distributed temple records'),
    // Parish churches (50-100+)
    twin(/\bEvery quarter keeps its own parish\b/g, 'Every quarter keeps its own temple'),
    // Burial ground
    twin(/\bA corner of the holding left out of the plough, banked with turf and marked with fieldstones\. No clergy lives near enough to speak over anyone, so the words are said by whoever knew the dead best\. The oldest markers have lost their names to the weather and are kept clear anyway\./g, 'A corner of the holding left out of the plough, banked with turf, its pyre-stones blackened by old fires. No clergy lives near enough to speak over anyone, so the words are said by whoever knew the dead best. The oldest memorial stones have lost their names to the weather and are kept clear anyway.'),
    twin(/\bA turf-banked corner of the holding, kept out of the plough and marked with fieldstones\. No clergy is near enough to speak, so the words fall to whoever knew the dead best\./g, 'A turf-banked corner of the holding, kept out of the plough, its pyre-stones blackened. No clergy is near enough to speak, so the words fall to whoever knew the dead best.'),
    twin(/\bFieldstones on a low bank at the edge of the ploughland\. The rites are said by neighbours because there is nobody else to say them, and the weathered markers are kept clear regardless\./g, 'A pyre-place on a low bank at the edge of the ploughland. The rites are said by neighbours because there is nobody else to say them, and the weathered memorial stones are kept clear regardless.'),
    twin(/\bA walled plot at the edge of the settlement, gated against livestock and kept by the households in turn\. The rite is held when a priest comes through, and the burial itself does not wait for one\. Families lie in rows by household, whatever their standing\. That is the custom here, and has nothing to do with being poor\./g, 'A walled ground at the edge of the settlement, gated against livestock and kept by the households in turn. The rite is held when a priest comes through, and the burning itself does not wait for one. Each household keeps its memorial stones in a row, whatever its standing. That is the custom here, and has nothing to do with being poor.'),
    twin(/\bA walled plot gated against livestock, kept by the households in turn\. The rite waits for a priest passing through; the burial does not\./g, 'A walled ground gated against livestock, kept by the households in turn. The rite waits for a priest passing through; the burning does not.'),
    twin(/\bA gated ground at the settlement edge, tended household by household\. Families lie in rows by house, whatever their standing; that is custom here, not want\./g, 'A gated ground at the settlement edge, tended household by household. Each house keeps its stones in a row, whatever its standing; that is custom here, not want.'),
    twin(/\bDig, inter and close the grave\. Rites where there is someone at hand to say them\./g, 'Build the pyre, burn the dead and gather the ashes. Rites where there is someone at hand to say them.'),
    twin(/^Grave marking$/g, 'Memorial stone'),
    // Cemetery network
    twin(/\bBurial has left\b/g, 'The pyres and the graves have left'),
    twin(/\bInterment in the ground the ward is assigned to, reached by the burial roads\./g, 'Cremation or interment in the ground the ward is assigned to, reached by the burial roads.'),
    // Parish burial grounds
    twin(/\bEach congregation keeps its own burial ground, and one that has filled its ground buries beyond the town's edge instead\. The sexton holds the register of who lies where, which is the town's longest unbroken record and the one it reaches for in an inheritance dispute\. Guilds buy plots together so their members lie among their trade\./g, 'Each congregation keeps its own burning ground, and one that has outgrown its ground burns beyond the town\'s edge instead. The keeper of the ground holds the register of who was burned and when, which is the town\'s longest unbroken record and the one it reaches for in an inheritance dispute. Guilds buy memorial places together so their members are remembered among their trade.'),
    twin(/\bA ground for each congregation, and burial out beyond the houses where a ground has filled\. The sexton's register of who lies where is the town's longest unbroken record\./g, 'A ground for each congregation, and pyres out beyond the houses where a ground has filled. The keeper\'s register of who was burned and when is the town\'s longest unbroken record.'),
    twin(/\bInterment in the congregation's ground, with the rite that congregation keeps\./g, 'Cremation in the congregation\'s ground, with the rite that congregation keeps.'),
    twin(/\bThe sexton records who lies where\. Consulted in inheritance disputes as often as in mourning\./g, 'The keeper of the ground records who was burned and when. Consulted in inheritance disputes as often as in mourning.'),
    twin(/^Guild plot$/g, 'Guild memorial'),
    twin(/\bA block of ground held by a trade for its members and their households\./g, 'A row of memorial places held by a trade for its members and their households.'),
    twin(/\bEach congregation buries its own, and the sexton keeps\b/g, 'Each congregation burns its own, and the keeper of the ground keeps'),
    twin(/\bGuilds buy plots together so their members lie among their trade\./g, 'Guilds buy memorial places together so their members are remembered among their trade.'),
    twin(/\bwho work the burial ground\./g, 'who work the burning ground.'),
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
    twin(/\bA council of prominent citizens\b/g, 'The town\'s notables'),
    twin(/\ba loose council of leading citizens\b/g, 'the town\'s leading notables'),
    twin(/\bA loose council of leading citizens\b/g, 'The town\'s leading notables'),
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
    twin(/\baqueducts, cisterns\b/g, 'water channels, cisterns'),
    twin(/\bAqueducts, cisterns\b/g, 'Water channels, cisterns'),
    twin(/\bstandpipes\b/g, 'fountains'),
    twin(/\bStandpipes\b/g, 'Fountains'),
    // International trade center
    twin(/\binternational merchant representatives\b/g, 'foreign merchant representatives'),
    twin(/\bInternational merchant representatives\b/g, 'Foreign merchant representatives'),
    // Parish churches (2-5)
    twin(/\bcentralised or distributed congregation records\b/g, 'centralised or distributed prayer-hall records'),
    twin(/\bCentralised or distributed congregation records\b/g, 'Centralised or distributed prayer-hall records'),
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
    // Public bathhouse
    twin(/\bfed with heated water\b/g, 'heated by hot stones'),
    twin(/\bFed with heated water\b/g, 'Heated by hot stones'),
    twin(/\bwith heated water\b/g, 'with steam from heated stones'),
    twin(/\bWith heated water\b/g, 'With steam from heated stones'),
    twin(/\bhot and cold baths\b/g, 'steam and cold baths'),
    twin(/\bHot and cold baths\b/g, 'Steam and cold baths'),
    twin(/\bin the bathhouse\b/g, 'in the sweat bath'),
    twin(/\bIn the bathhouse\b/g, 'In the sweat bath'),
    twin(/\bHeated water for communal bathing\b/g, 'Steam from heated stones for communal bathing'),
    twin(/\bHeated communal baths\b/g, 'Communal sweat baths'),
    twin(/\bA public bathhouse with hot water\b/g, 'A public sweat bath'),
    // Barge and river transport company
    twin(/\briver barges\b/g, 'river canoes'),
    twin(/\bRiver barges\b/g, 'River canoes'),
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
    twin(/\bShoemakers producing boots, shoes, and sandals\b/g, 'Sandal-makers producing sandals of hide and fibre'),
    twin(/\bshoemakers\b/g, 'sandal-makers'),
    twin(/\bShoemakers\b/g, 'Sandal-makers'),
    twin(/\bboots, shoes, and sandals\b/g, 'sandals of hide and fibre'),
    twin(/\bBoots, shoes, and sandals\b/g, 'Sandals of hide and fibre'),
    twin(/\bOrganised cobblers\b/g, 'Organised sandal-makers'),
    // Monastery or friary
    twin(/\bmonastic herb gardens\b/g, 'the priests\' herb gardens'),
    twin(/\bMonastic herb gardens\b/g, 'The priests\' herb gardens'),
    // Multiple monasteries
    twin(/\bMultiple religious orders\b/g, 'The priesthoods of several temples'),
    twin(/\bDifferent religious orders\b/g, 'Priesthoods of different temples'),
    twin(/\bMonastic schools\b/g, 'The priests\' schools'),
    twin(/\bMonasteries communicate\b/g, 'The priests\' schools communicate'),
    twin(/\beach of a different order\b/g, 'each of a different temple'),
    twin(/\bEach of a different order\b/g, 'Each of a different temple'),
    twin(/\bMore than one monastery, and no two of the same order\b/g, 'More than one priests\' school, and no two of the same temple'),
    // Major monasteries (5-10)
    twin(/\bmajor monastic houses\b/g, 'great priests\' schools'),
    twin(/\bMajor monastic houses\b/g, 'Great priests\' schools'),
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
    twin(/\bacross multiple scriptoria\b/g, 'across the schools\' painting rooms'),
    twin(/\bAcross multiple scriptoria\b/g, 'Across the schools\' painting rooms'),
    // Black market bazaar
    twin(/\bunderground bazaar\b/g, 'underground market'),
    twin(/\bUnderground bazaar\b/g, 'Underground market'),
    // Parish churches (2-5)
    twin(/\bcentralised or distributed congregation records\b/g, 'centralised or distributed temple records'),
    twin(/\bCentralised or distributed congregation records\b/g, 'Centralised or distributed temple records'),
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
    twin(/\beligible voters\b/g, 'the clans\' heads'),
    twin(/\bEligible voters\b/g, 'The clans\' heads'),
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
    twin(/\baqueducts, cisterns\b/g, 'canals, cisterns'),
    twin(/\bAqueducts, cisterns\b/g, 'Canals, cisterns'),
    twin(/\bstandpipes\b/g, 'cisterns'),
    twin(/\bStandpipes\b/g, 'Cisterns'),
    // International trade center
    twin(/\binternational merchant representatives\b/g, 'foreign merchant representatives'),
    twin(/\bInternational merchant representatives\b/g, 'Foreign merchant representatives'),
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
    twin(/\bcentralised or distributed congregation records\b/g, 'centralised or distributed records of the houses of worship'),
    twin(/\bCentralised or distributed congregation records\b/g, 'Centralised or distributed records of the houses of worship'),
    // Parish churches (50-100+)
    twin(/\bevery quarter keeps its own parish\b/g, 'every quarter keeps its own house of worship'),
    twin(/\bEvery quarter keeps its own parish\b/g, 'Every quarter keeps its own house of worship'),
  ]),
  latin: Object.freeze([
    // Alehouse
    twin(/\bHome-brewed ale sold from someone's back room\b/g, 'Wine kept and sold from someone\'s back room'),
    twin(/\bhome-brewed ale sold from someone's back room\b/g, 'wine kept and sold from someone\'s back room'),
    twin(/\bAle brewed at home and sold out of a back room\b/g, 'Wine kept at home and sold out of a back room'),
    twin(/\bale brewed at home and sold out of a back room\b/g, 'wine kept at home and sold out of a back room'),
    twin(/\ba barrel of home brew, and a bench\b/g, 'a jar of wine, and a bench'),
    twin(/\bA barrel of home brew, and a bench\b/g, 'A jar of wine, and a bench'),
    // Ale house
    twin(/\bAle brewed in the house and sold from it\b/g, 'Wine kept in the house and sold from it'),
    twin(/\bale brewed in the house and sold from it\b/g, 'wine kept in the house and sold from it'),
    twin(/\bAle is brewed and sold under the same roof\b/g, 'Wine is kept and sold under the same roof'),
    twin(/\bale is brewed and sold under the same roof\b/g, 'wine is kept and sold under the same roof'),
    twin(/\bThe ale is brewed at home and sold there\b/g, 'The wine is kept at home and sold there'),
    twin(/\bthe ale is brewed at home and sold there\b/g, 'the wine is kept at home and sold there'),
    twin(/\bAle, cider, and common spirits\. Often home-brewed\b/g, 'Wine and common spirits. Often the house\'s own'),
    twin(/\bale, cider, and common spirits\. Often home-brewed\b/g, 'wine and common spirits. Often the house\'s own'),
    twin(/\bInformation flows freely with the ale\b/g, 'Information flows freely with the wine'),
    twin(/\binformation flows freely with the ale\b/g, 'information flows freely with the wine'),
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
    // Public bathhouse
    twin(/\bA public bathhouse with hot water\b/g, 'Public baths with hot water'),
    twin(/\ba public bathhouse with hot water\b/g, 'public baths with hot water'),
    twin(/\bconversations conducted in the bathhouse\b/g, 'conversations conducted in the baths'),
    twin(/\bConversations conducted in the bathhouse\b/g, 'Conversations conducted in the baths'),
    // Cartographer's guild
    twin(/\bA guild of professional cartographers\b/g, 'A guild of professional surveyors'),
    twin(/\ba guild of professional cartographers\b/g, 'a guild of professional surveyors'),
    twin(/\bProfessional cartographers, guild-organised\b/g, 'Professional surveyors, guild-organised'),
    twin(/\bprofessional cartographers, guild-organised\b/g, 'professional surveyors, guild-organised'),
    // Parish churches (2-5)
    twin(/\bcentralised or distributed congregation records\b/g, 'centralised or distributed temple records'),
    twin(/\bCentralised or distributed congregation records\b/g, 'Centralised or distributed temple records'),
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
    twin(/\bThe centre of desert trade\b/g, 'The centre of overland trade'),
    twin(/\bthe centre of desert trade\b/g, 'the centre of overland trade'),
    twin(/\bWithout one, caravans cannot safely cross\b/g, 'Without one, wagon trains cannot safely cross'),
    twin(/\bwithout one, caravans cannot safely cross\b/g, 'without one, wagon trains cannot safely cross'),
    twin(/\bThe hinge of the desert trade\b/g, 'The hinge of the overland trade'),
    twin(/\bthe hinge of the desert trade\b/g, 'the hinge of the overland trade'),
    twin(/\bWithout it no caravan crosses\b/g, 'Without it no wagon train crosses'),
    twin(/\bwithout it no caravan crosses\b/g, 'without it no wagon train crosses'),
    twin(/\bAt the heart of the desert trade; lacking one, no caravan can safely\b/g, 'At the heart of the overland trade; lacking one, no wagon train can safely'),
    twin(/\bat the heart of the desert trade; lacking one, no caravan can safely\b/g, 'at the heart of the overland trade; lacking one, no wagon train can safely'),
    twin(/\bFor desert merchants: stabling for camels\b/g, 'For overland merchants: stabling for horses and mules'),
    twin(/\bfor desert merchants: stabling for camels\b/g, 'for overland merchants: stabling for horses and mules'),
    twin(/\bThe economic hub of any desert settlement that sees caravan\b/g, 'The economic hub of any settlement that sees wagon-train'),
    twin(/\bthe economic hub of any desert settlement that sees caravan\b/g, 'the economic hub of any settlement that sees wagon-train'),
    twin(/\bBuilt for desert traders: camel stabling\b/g, 'Built for overland merchants: horse and mule stabling'),
    twin(/\bbuilt for desert traders: camel stabling\b/g, 'built for overland merchants: horse and mule stabling'),
    twin(/\bWhere caravans come, it is the desert settlement's economic heart\b/g, 'Where wagon trains come, it is the settlement\'s economic heart'),
    twin(/\bwhere caravans come, it is the desert settlement's economic heart\b/g, 'where wagon trains come, it is the settlement\'s economic heart'),
    twin(/\bFor the desert merchant, with stabling for camels\b/g, 'For the overland merchant, with stabling for horses and mules'),
    twin(/\bfor the desert merchant, with stabling for camels\b/g, 'for the overland merchant, with stabling for horses and mules'),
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
    twin(/\bmultiple aqueducts, cisterns\b/g, 'multiple conduits, cisterns'),
    twin(/\bAqueducts, cisterns, and fountains throughout\b/g, 'Conduits, cisterns, and fountains throughout'),
    twin(/\baqueducts, cisterns, and fountains throughout\b/g, 'conduits, cisterns, and fountains throughout'),
    twin(/\bSeveral aqueducts feed cisterns\b/g, 'Several conduits feed cisterns'),
    twin(/\bseveral aqueducts feed cisterns\b/g, 'several conduits feed cisterns'),
    // Palace/government complex
    twin(/\bPalace, ministries, audience halls\b/g, 'Palace, the chancery\'s offices, audience halls'),
    twin(/\bpalace, ministries, audience halls\b/g, 'palace, the chancery\'s offices, audience halls'),
    twin(/\bA palace with its ministries, audience halls\b/g, 'A palace with the chancery\'s offices, audience halls'),
    twin(/\ba palace with its ministries, audience halls\b/g, 'a palace with the chancery\'s offices, audience halls'),
    twin(/\bPalace, ministries, halls of audience\b/g, 'Palace, the chancery\'s offices, halls of audience'),
    twin(/\bpalace, ministries, halls of audience\b/g, 'palace, the chancery\'s offices, halls of audience'),
    // Opera house
    twin(/\bCommission an original operatic work\b/g, 'Commission an original work of music'),
    twin(/\bcommission an original operatic work\b/g, 'commission an original work of music'),
  ]),
});
