/**
 * domain/display/institutionDescPlain.js: A HOUSE'S DESCRIPTION IN PLAIN WORDS (second pass, rows 1300, 1307 to 1310 and 1312 to 1314).
 *
 * The catalogue's own line is stored in every saved settlement and found by its words, so it never moves; the line beside it here is
 * what a page prints for it. `institutionDescBritish.js :: descPrintedBritish` reads this table first, so a settlement's pages, the
 * print, the Forge and the Compendium say one thing. Each key is a whole line of the catalogue (or of its variants), letter for
 * letter, held by tests/domain/display/institutionDescPlain.test.js.
 *
 * Pure: no randomness, no clock, no write.
 */
import { speakTierNoun } from './stateProse/stateProseKernel.js'; import { asThePoolsSpell } from './poolSpelling.js';

/** The stored line and the line printed for it, wherever a house's description prints. @type {ReadonlyArray<readonly [string, string]>} */
export const DESC_PLAIN = Object.freeze([
  ['Bishop\'s seat. Defines major city status.', 'Seat of a high priest. Only a great city has one.'],
  ['Metropolitan cathedral. Seat of the highest regional religious authority. Pilgrimage destination.', 'The chief temple of the region, and the seat of its highest priest. Pilgrims come to it.'],
  ['Communal flock management. The rhythms of the settlement follow the grazing calendar.', 'The flocks are kept in common, and the settlement’s year follows the grazing.'],
  ['A rough landing with racks for drying and salting fish. Whenever fish can be had, the primary protein source near water.', 'A rough landing with racks for drying and salting fish. Whenever fish can be had, it feeds the households by the water.'],
  ['Manages sheep flocks for wool and meat. Seasonal transhumance. Moves flocks between lowland winter pasture and upland summer grazing. Key supplier to the textile trade.', 'Keeps sheep for wool and meat, in the lowlands in winter and on upland grazing in summer. The wool goes to the cloth trade.'],
  ['Operates kilns in nearby woodland. Supplies fuel for smithing and baking. Essential intermediate step between forest and forge.', 'Burns charcoal at kilns in the woods nearby, and supplies the fuel for smithing and baking.'],
  // ROUND 2 (road.md class 2): a river port has a customs house too
  ['Levies duties on goods entering and leaving via the port or main roads. Run by royal or municipal officials.', 'Levies duties on goods that come and go by water or by road. Run by royal or municipal officials.'],
  ['Duties are taken here on goods passing through the port or the main roads. Royal or municipal officers run it.', 'Duties are taken here on goods that come and go by water or by road. Royal or municipal officers run it.'],
  ['Levies charged on all trade in and out by road or harbour, collected by officials of crown or town.', 'Levies charged on all trade in and out by water or by road, collected by sworn officials.'],
  // ROUND 2 (road.md class 1): no record says that a marsh lies near, and peat is cut on a moor too
  ['Cuts and dries peat blocks from nearby marshland, in season, for people to burn at home in winter.', 'Cuts peat in season and dries it in blocks, for people to burn at home in winter.'],
  ['Cuts peat from the marsh nearby and dries it into blocks for the winter hearth. The work is seasonal.', 'Cuts peat and dries it into blocks for the winter hearth. The work is seasonal.'],
  ['Digs peat from the neighbouring marshland while the season lasts, and sells it in dried blocks for the winter\'s fires.', 'Digs peat while the season lasts, and sells it in dried blocks for the winter’s fires.'],
  ['Hunters pool knowledge, prepare game, and sell pelts. Tracks routes, seasons, and dangerous animals.', 'Hunters pool their knowledge, prepare game, and sell pelts. They keep track of routes, seasons, and dangerous animals.'],
  ['Communal stable where travellers can leave horses. Stableman provides basic farriery and fodder.', 'A common stable where travellers can leave their horses. The stableman provides basic farriery and fodder.'],
  ['Home-based. Ale brewed in the house and sold from it.', 'Ale brewed in the house and sold from it.'],
  ['A yard where carters, teamsters, and pack-animal drivers can be hired for the road. Returning drivers share road conditions and bandit reports over a cup of ale. Transactional, not institutional.', 'A yard where carters, teamsters, and pack-animal drivers can be hired for the road. Returning drivers share road conditions and bandit reports over a cup of ale. They belong to no guild.'],
  ['Regional merchants. Luxury goods available.', 'Merchants come from all over the region, and bring luxuries with them.'],
  ['Control trade in specific goods.', 'Each controls the trade in certain goods.'],
  ['Exchange foreign currency. Early banking.', 'They change foreign coin, and will keep or lend a little money besides.'],
  ['Drinking establishments. Social hubs.', 'Houses where people drink, meet, and hear the news.'],
  ['Coordinates regional caravan assembly, departure schedules, and route intelligence. Merchants register goods, hire guards, and arrange joint ventures here.', 'Caravans gather here, agree when to leave, and hear the state of the roads. Merchants register their goods, hire guards, and join in one another’s ventures.'],
  ['Concentrated stabling, horse trading, and farriery. Serves merchants, military, and travellers needing fresh mounts.', 'A quarter of stables, horse dealers, and farriers, where merchants, soldiers, and travellers find fresh mounts.'],
  ['Constructs and repairs ocean-going merchant vessels. Requires steady timber supply, iron fittings, and specialist shipwright labour. A major employer and a significant capital investment.', 'Builds and repairs ocean-going merchant ships. It needs a steady supply of timber, iron fittings, and skilled shipwrights. It gives work to many, and costs a great deal to set up.'],
  ['Operates a fleet of river barges on scheduled and commissioned runs. Carries bulk cargo, passengers, and military supply along the river network.', 'A fleet of river barges, some on fixed runs and some for hire. They carry heavy goods, passengers, and supplies for the army.'],
  ['River or coastal dock. Essential for bulk water trade and river transport.', 'Landing places on a river or the coast, where heavy goods are loaded and unloaded.'],
  ['Communal grain storage. Buffers harvests, prevents famine.', 'The town’s common store of grain, kept against a bad harvest and famine.'],
  ['Warehouse facilities for merchants storing goods awaiting sale, transit, or seasonal distribution. Essential infrastructure for any trade route settlement.', 'Storehouses where merchants keep goods until they are sold or sent on.'],
  ['Communal bathing facility with heated water. In some cultures a social hub; in others suspect as a venue for vice. Either way, the best place in the town to hear rumour and news.', 'Public baths with heated water. Some people come to meet their friends, and others suspect the place of vice. Nowhere in the town is better for rumour and news.'],
  ['Public auction of enslaved persons: war captives, debtors, convicted criminals, and trafficked individuals. Where slavery is legally sanctioned, this is civic commercial infrastructure.', 'Public auction of enslaved persons: war captives, debtors, convicted criminals, and trafficked individuals. Where the law allows slavery, it is held in the open like any other market.'],
  ['Tests the purity of precious metals brought to the town. Essential infrastructure for banking and minting. Charges fees per assay.', 'Tests the purity of precious metals brought to the town, for a fee each time. Banks and mints depend on it.'],
  ['Fur processors, traders, and retailers concentrated in one area. High-value trade. Quality furs are luxury goods.', 'The quarter of those who dress, trade, and sell furs. The best furs are luxuries, and fetch a high price.'],
  ['Permanent market activity in multiple locations.', 'Markets held every day, in several parts of the city.'],
  ['Multiple permanent market squares serve different districts.', 'Several market squares, open all year, each serving its own part of the city.'],
  ['International merchants. Letters of credit accepted.', 'Merchants come from other lands, and letters of credit are taken.'],
  ['Loans, currency exchange, letters of credit. Basic banking.', 'They lend money, change coin, and write letters of credit.'],
  ['Multiple inn districts catering to merchants, travellers, and long-term visitors.', 'Whole streets of inns, for merchants, travellers, and those who stay for months.'],
  ['Permanent offices where caravan masters, merchants, and armed escorts transact. Bonded freight, route intelligence, armed convoy assembly, and commercial dispute resolution.', 'Standing offices where caravan masters, merchants, and armed escorts do business. Goods go out under bond, convoys are made up, disputes are settled, and news of the roads is shared.'],
  ['Multiple large grain stores distribute food across the city. State managed.', 'Several great stores of grain, kept by the state, from which the city is fed.'],
  ['A permanent, licensed district for commerce in persons: auction halls, holding compounds, broker offices, and associated legal and financial infrastructure. Operates at a scale beyond a single market block.', 'A permanent, licensed quarter for the trade in people: auction halls, holding compounds, brokers’ offices, and the clerks and lenders who serve them.'],
  ['State or noble-chartered coin production. Standardizes currency across the region. Its seigniorage is revenue while precious metal reaches the dies.', 'Strikes coin under the charter of the state or a noble house, and gives the region one currency. Whoever grants the charter takes a profit on every coin while precious metal reaches the dies.'],
  ['Five to ten permanent specialized market districts: grain, livestock, cloth, metals, exotica.', 'Five to ten lasting markets, each with a trade of its own: grain, livestock, cloth, metals, or rare goods.'],
  ['Hub for international merchant representatives, trade arbitration, and commodity exchange.', 'Where merchants from other lands keep their agents, settle their disputes, and trade in bulk.'],
  ['Consolidated financial quarter: international banking, letters of credit, currency speculation at scale.', 'The quarter of the great banks, which lend across borders, write letters of credit, and deal in foreign coin on a great scale.'],
  ['State-administered granary network holding strategic reserves.', 'Granaries kept by the state, with grain laid up against famine and siege.'],
  ['Water or windmill with monopoly milling rights. The miller is often the wealthiest and most resented figure in the village.', 'A watermill or a windmill, with the sole right to grind grain. The miller is often the wealthiest and most resented figure in the village.'],
  ['Repairs tools, shoes horses. Farms also.', 'Repairs tools and shoes horses, and farms as well.'],
  ['Builds houses, carts, furniture.', 'Builds houses, carts, and furniture.'],
  ['Roof repair and construction.', 'Lays and mends thatched roofs.'],
  ['Multiple smiths with specializations.', 'Several smiths, each with a skill of their own.'],
  ['Construction and furniture makers.', 'They build houses and make furniture.'],
  ['Commercial-scale ale and beer production. Supplies the town\'s taverns and regional distribution. Major grain consumer and employer.', 'Brews ale and beer for the town’s taverns and for sale across the region. It takes a great deal of grain, and gives work to many.'],
  ['Leather production. Foul-smelling; sited by water and towards the settlement edge where the ground allows.', 'They make leather. It is foul-smelling work, done by water and towards the edge of the settlement where the ground allows.'],
  ['Cloth production. Often guild-organized.', 'They weave cloth, often under a guild.'],
  ['Organized shoemakers producing boots, shoes, and sandals for the urban population. Strictly regulated quality.', 'The town’s shoemakers, who make boots, shoes, and sandals to a standard the guild enforces.'],
  ['Master clothiers producing garments from finished cloth. Produces everything from working clothes to livery.', 'Master clothiers, who make finished cloth into everything from working clothes to livery.'],
  ['Meat processing. Strictly regulated.', 'They slaughter animals and sell the meat, under strict rules.'],
  ['Bread production. Guild-regulated prices.', 'They bake the town’s bread, at prices the guild sets.'],
  // ROUND 2, defence (3): the gangs may all back one power; they quarrel among themselves, and the line names no rival of it. One line for every page
  ['Rival gangs, forever disputing their turf.', 'Gangs that quarrel among themselves over their turf.'],
  ['Several gangs at odds, quarrelling over ground.', 'Several gangs at odds with one another over ground.'],
  // SLIPS (182): the place has nowhere to hold an offender, and this house holds nobody either
  ['The able-bodied poor receive shelter and food in exchange for compulsory labour: textile work, grinding, construction. It is not called a prison, though it is hard to see the difference. It keeps vagrants off the roads and produces goods, and conditions are deliberately harsh so that nobody stays longer than they must.', 'The able-bodied poor receive shelter and food in exchange for hard work: textiles, grinding, construction. Anyone may leave, though few have anywhere to go. It keeps vagrants off the roads and produces goods, and conditions are deliberately harsh so that nobody stays longer than they must.'],
  ['Regulate quality, prices, and apprenticeships.', 'They regulate quality, prices, and apprenticeships.'],
  ['Armourers, swordsmiths, jewellers. Separate guilds.', 'Armourers, swordsmiths, and jewellers, each with a guild of their own.'],
  ['Silks, spices, precious goods.', 'Where silks, spices, and precious goods are sold.'],
  ['Windows, vessels, mirrors. Requires expertise.', 'They make windows, vessels, and mirrors. It is work for experts.'],
  ['Extreme specialization (gold-beaters, mirror-makers).', 'The crafts have split into ever finer parts: there are guilds of gold-beaters and of mirror-makers.'],
  ['Multiple alchemical workshops. Guild organization.', 'Several alchemists’ workshops, under one guild.'],
  ['Over a hundred distinct craft specializations. A guild for every conceivable trade.', 'More than a hundred crafts, with a guild for each.'],
  ['Simple prayer marker. No resident clergy.', 'A simple marker for prayer, with no clergy of its own.'],
  ['A council of senior druids who govern their circle\'s relationship with the settlement around it. They may maintain a hidden grove beneath the streets, mediate between the settlement\'s growth and wild places, or serve as ecological advisors to the ruling authority.', 'A council of senior druids who govern their circle\'s relationship with the settlement around it. They may maintain a hidden grove beneath the streets, mediate between the settlement\'s growth and wild places, or advise whoever rules on the land and its creatures.'],
  ['Different religious orders.', 'Houses of several religious orders.'],
  ['Five to ten major monastic houses: scholarly, contemplative, and charitable functions at scale.', 'Five to ten great houses, given to learning, prayer, and charity.'],
  ['Multiple hospitals and infirmaries across districts. Organized medical care at population scale.', 'Hospitals and infirmaries in several quarters, enough for the whole city.'],
  ['Elected or appointed town leadership.', 'The town’s leaders, elected or appointed.'],
  ['Meeting place and administrative centre.', 'Where the town meets, and where its affairs are run.'],
  ['Engineered water supply. Conduits, cisterns, fountains.', 'Water brought from a distance, through conduits, to cisterns and fountains.'],
  ['Impressive civic building.', 'A grand building, where the city’s affairs are run.'],
  ['Debtors, criminals, political prisoners.', 'It holds debtors, criminals, and political prisoners.'],
  ['Multiple aqueducts, cisterns, and distributed fountains. City-wide water management at scale.', 'Several aqueducts, with cisterns and fountains in many quarters.'],
  ['Seat of metropolitan or state government: palace, ministries, audience halls, administrative bureaux.', 'The seat of the city’s government or the state’s: a palace, ministries, audience halls, and offices.'],
  ['Specialized courts (commercial, criminal, appellate, ecclesiastical) operating simultaneously.', 'Separate courts for trade, for crime, for appeals, and for matters of faith.'],
  ['State prison complex: political prisoners, debtors, convicted criminals held separately.', 'A great state prison, where political prisoners, debtors, and convicts are held apart.'],
  ['Controlled entry points with gatekeepers.', 'Gates with keepers, who watch all who come and go.'],
  ['Inner fortress. Last refuge in siege.', 'The inner fortress, and the last refuge in a siege.'],
  ['Organized sellsword companies. Major forces (hundreds to thousands).', 'Organized companies of sellswords, hundreds to thousands strong.'],
  ['Illicit goods trade. Tax evasion.', 'Forbidden goods change hands here, and no tax is paid on them.'],
  ['Organized pickpockets and thugs. 10-30 members.', 'Organized pickpockets and thugs, 10 to 30 of them.'],
  ['Legitimate covers for criminal activity.', 'Shops and taverns that look honest, and hide the work of criminals.'],
  ['Competing gangs. Turf disputes.', 'Several gangs, always fighting one another for ground.'],
  ['Organized crime chapter. 30-100 members.', 'A house of organized thieves, 30 to 100 strong.'],
  ['Illicit goods trade. Hidden locations.', 'Forbidden goods, bought and sold out of the law’s sight.'],
  ['An individual or small cell with no guild behind it. Accepts contracts through criminal intermediaries. Less reliable but deniable.', 'One killer, or a few, with no guild behind them. The work comes through criminal go-betweens. They are not as reliable as a guild, and anyone who hired them can deny it.'],
  ['Targets free persons for fraudulent insertion into slavery through forged provenance documents. Where no lawful market exists to absorb the traffic, it runs its own holding, its own escorts, and its own silence.', 'Seizes free people and sells them as slaves on forged papers. Where no lawful market exists to absorb the traffic, it holds and escorts its captives itself, and nobody talks about it.'],
  ['Fully clandestine operation moving persons across jurisdictions outside legal channels. Distinct logistics, safe houses, and corrupt border infrastructure.', 'Moves people in secret from one land to another, with safe houses along the way and border guards who are paid to look away.'],
  ['Extensive tunnels and catacombs repurposed as criminal and refugee sanctuary.', 'Miles of tunnels and catacombs, where criminals and refugees take shelter.'],
  ['Professional contract killing. Operates through cutouts, never acknowledged officially.', 'Killing for hire, arranged through go-betweens. Nobody in office admits that it exists.'],
  ['Individual wizard residence.', 'The home of a single wizard.'],
  ['Organization of magic users.', 'A guild of those who practise magic.'],
  ['Rare permanent circle. Extremely expensive to construct and maintain. Requires magical expertise beyond typical town resources.', 'A lasting circle of a kind few places have. It costs a great deal to make and to keep, and takes more skill in magic than most towns can call on.'],
  ['Magic item creation.', 'Puts magic into weapons, armour, and tools, to order.'],
  ['Quarter inhabited by arcane practitioners: towers, workshops, libraries, reagent merchants.', 'The mages’ own quarter: towers, workshops, libraries, and merchants of reagents.'],
  ['Formal institution of arcane learning. Full curriculum, research facilities, visiting scholars.', 'A school of magic, with a full course of study, rooms for research, and scholars who visit from afar.'],
  ['Formal diplomatic mission from a planar power. Trade, information, occasional intervention.', 'An embassy from a power of another plane. It trades, gathers news, and now and then takes a hand in affairs.'],
  ['Job board for torchbearers and porters, hired by the session at a day labourer’s wage.', 'Torchbearers and porters wait here to be hired, at a day labourer’s wage.'],
  ['Individual or small groups of professional fighters available for private contracts: bodyguard work, debt enforcement, or quiet removal of problems.', 'Professional fighters, alone or in small groups, who can be hired to guard someone, to collect a debt, or to remove a problem quietly.'],
  ['Competing organizations.', 'Several guilds that compete for the same work.'],
  ['Multiple scholars and researchers.', 'The quarter where scholars live and work, and where they can be consulted.'],
  ['Permanent performance venues.', 'Playhouses that stand all year.'],
  ['Dice, cards, simple games of chance.', 'Dice, cards, and other simple games of chance.'],
  ['Illegal or semi-legal combat. Underground locations.', 'Fights that the law forbids or barely allows, held in hidden places.'],
  ['Dedicated establishments. Some illegal.', 'Houses given over to gambling, some of them against the law.'],
  ['Permanent venues. Professional companies.', 'Several playhouses, each with a company of players who live by it.'],
  ['High culture. Elite patronage.', 'Opera for the rich and the noble, who pay for its keep.'],
  ['Concentrated gaming houses. Play kept honest by compelled truth.', 'A quarter of gaming houses, where magic that compels the truth keeps the play honest.'],
  ['Gladiatorial games or monster fights. Massive scale.', 'Gladiators, or fights with monsters, before a vast crowd.'],
  ['Constructed servants.', 'Golems, made to serve and put to the heavy work.'],
  ['Animated corpses working. Controversial.', 'The dead, raised and set to work. Many object to it.'],
  ['Dream-walking magic sold as experience. Lucid shared dreams, communication.', 'Houses that sell dreams by magic. People can share one, awake within it, and speak to one another there.'],
  ['Mooring towers with magical weather protection.', 'Towers where airships moor, kept safe from the weather by magic.'],
  ['Makes candles from tallow and beeswax. Also produces soap and rope from similar raw materials. Essential for lighting.', 'Makes candles from tallow and beeswax, and soap from the same tallow. Sells hemp rope as well.'],
  ['Candles from tallow and beeswax, and soap and rope besides from much the same stock. Without it there is no light.', 'Candles from tallow and beeswax, soap from the same tallow, and hemp rope besides.'],
  ['Makes candles of tallow and beeswax, and turns like materials to soap and rope. The town depends on it for lighting.', 'Makes candles of tallow and beeswax, boils tallow for soap, and sells hemp rope. The town is lit by its candles.'],
  ['Seat of the region\'s high priest. Defines major city status.', 'Seat of a high priest. Only a great city has one.'],
  ['Great temple of the region. Seat of the highest regional religious authority. Pilgrimage destination.', 'The chief temple of the region, and the seat of its highest priest. Pilgrims come to it.'],
  ['Builds/repairs buildings and tools.', 'Builds and repairs buildings and tools.'],
  ['Religious community. May operate hospital/school.', 'A religious community, with its own house and lands.'],
  ['Specialized adventuring gear. Warded weapons, silver weapons, etc.', 'Gear for adventurers: warded weapons, silver weapons and the like.'],
  ['Large facility for sick poor. 50-100 beds.', 'A large house for the sick poor, with 50 to 100 beds.'],
  ['Care for sick poor. Usually religious-run.', 'Care for the sick poor. Usually kept by the faith.'],
  ['Housing for guards or small garrison.', 'Housing for the guards or a small garrison.'],
  ['Multi-storey buildings. Tenements for poor.', 'Buildings of several storeys, let by the room to the poor.'],
  ['Ancient wyrm living in city.', 'An ancient wyrm that lives in the city.'],
  ['High-level spellcaster residence. Multiple towers possible.', 'The home of a great spellcaster. A city may have several.'],
  ['Charter required. Major economic driver.', 'It needs a charter. Much of the town\'s trade is done here.'],
  ['Wells and springs throughout village.', 'Wells and springs throughout the settlement.'],
  // COMPENDIUM TRUE (2026-12-25): what a pit is worked for, and what druids do, as the forge has them
  ['A shallow excavation or shaft dug to extract iron ore, coal, or stone. Employs the poorest labourers. The work is dirty and dangerous.', 'A shallow pit for ore, coal, stone or gemstones. The poorest labourers work here, and the work is dirty and dangerous.'],
  ['A shallow working or shaft sunk for iron ore, coal, or stone. It takes on the poorest hands, and the work is filthy and dangerous.', 'A shallow pit for ore, coal, stone or gemstones. It takes on the poorest hands, and the work is filthy and dangerous.'],
  ['Iron ore, coal, or stone, dug from a shallow pit or shaft by people too poor to turn down dangerous work.', 'Ore, coal, stone or gemstones, dug from a shallow pit by people too poor to turn down dangerous work.'],
  ['A circle of druids tied to the land. They regulate the seasons, mediate disputes with wild creatures, and know which streams run clean. Most are found in forested or isolated settlements, though some tend city gardens, or keep a hidden grove among the houses.', 'A circle of druids tied to the land. They mediate disputes with wild creatures, and know which streams run clean.'],
  ['A circle of druids bound to the land. They keep the seasons in order, treat with wild things when they trouble men, and know which streams run clean. Most at home in forest or in isolation, they still adapt. Some tend gardens in the city, or groves hidden within it.', 'A circle of druids bound to the land. They treat with wild creatures when these trouble people, and know which streams run clean.'],
  ['Druids gathered in a circle. They order the seasons, mediate quarrels with wild creatures, and know the clean streams from the foul. They prefer forests and remote places, but a few keep gardens or hidden groves in cities.', 'Druids gathered in a circle. They mediate quarrels with wild creatures, and know the clean streams from the foul.'],
]);

/**
 * The Compendium's alone: the lines that speak of one church, said for every culture (row 1307). A settlement's own page answers by
 * its culture (`institutionDescChurchTwins.js`). @type {ReadonlyArray<readonly [string, string]>}
 */
export const DESC_EVERY_CULTURE = Object.freeze([
  ['Carves useful and decorative things from wood: tool handles, religious figures, furniture inlays. Makes sacred images and reliquaries for the church.', 'Carves useful and decorative things from wood: tool handles, religious figures, furniture inlays. Makes sacred images and reliquaries for the temples.'],
  ['Each congregation keeps its own burial ground, and one that has filled its ground buries beyond the town\'s edge instead. The sexton holds the register of who lies where, which is the town\'s longest unbroken record and the one it reaches for in an inheritance dispute. Guilds buy plots together so their members lie among their trade.', 'Each congregation keeps its own burial ground, and one that has filled its ground buries beyond the town\'s edge instead. The keeper of the grounds holds the register of who lies where, which is the town\'s longest unbroken record and the one it reaches for in an inheritance dispute. Guilds buy plots together so their members lie among their trade.'],
  ['Charitable house for the destitute poor, aged, and disabled who cannot work. Funded by church endowment and wealthy donors. Residents receive food and shelter; in return they pray for their benefactors.', 'Charitable house for the destitute poor, aged, and disabled who cannot work. Funded by temple endowment and wealthy donors. Residents receive food and shelter; in return they pray for their benefactors.'],
  ['Receives abandoned infants and young children, and cares for them until they can be apprenticed or placed with families. Some grow up in the house. Usually church-run. Infants can be left unseen at night, in the wheel in the wall.', 'Receives abandoned infants and young children, and cares for them until they can be apprenticed or placed with families. Some grow up in the house. Usually temple-run. Infants can be left unseen at night, in the wheel in the wall.'],
  ['Scores of parishes, from fifty to a hundred and more. The faith reaches every street of the city.', 'Scores of temples, from fifty to a hundred and more. The faith reaches every street of the city.'],
  ['Commercial, criminal, and ecclesiastical courts.', 'Commercial, criminal, and religious courts.'],
  ['Performs sacraments, collects tithes. Often only literate person.', 'Performs the rites and collects the offerings. Often the only person here who can read.'],
  // a line that names one size beside an entry that spans two
  ['Stolen goods move through this hamlet quietly. The contact gives no name, though people know the face.', 'Stolen goods move through here quietly. The contact gives no name, though people know the face.'],
  ['Dug smuggling passages beneath the village.', 'Dug smuggling passages beneath the settlement.'],
  ['Goods pass through here to avoid toll roads or customs checkpoints. The hamlet benefits from fees paid in kind.', 'Goods pass through here to avoid toll roads or customs checkpoints. The settlement benefits from fees paid in kind.'],
  ['A lord\'s agent manages the hamlet\'s lands, collects rents, and enforces noble authority.', 'A lord’s agent manages the settlement’s lands, collects rents, and enforces noble authority.'],
  ['Shared pasture for the hamlet\'s livestock.', 'Shared pasture for the settlement’s livestock.'],
]);

/** @type {Map<string, Map<string, string>>} a settlement's size noun → the line as it is stored there → the line printed */
const BY_NOUN = new Map();

/**
 * The plain line for a stored one, both spoken in the settlement's own size noun ('' for the catalogue's own words); a line the
 * table does not hold comes back as given.
 * @param {string} line @param {string} [noun] @returns {string}
 */
export function descPlain(line, noun = '') {
  let table = BY_NOUN.get(noun);
  if (!table) BY_NOUN.set(noun, (table = new Map(DESC_PLAIN.map(([stored, printed]) => [speakTierNoun(stored, noun).trim(), speakTierNoun(printed, noun)]))));
  return table.get(asThePoolsSpell(line.trim())) ?? line;
}

const EVERY_CULTURE = new Map(DESC_EVERY_CULTURE);
/** A catalogue line as the Compendium prints it, before the one spelling. @param {string} line @returns {string} */
export const descForEveryCulture = (line) => EVERY_CULTURE.get(line) ?? line;
