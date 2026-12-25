/**
 * domain/display/institutionVocabulary.js: Phase 5 Wave 1 institution vocabulary
 * side-car.
 *
 * WHY A SIDE-CAR, NOT INLINE CATALOG FIELDS. Generation spreads the whole
 * catalog def onto each institution instance ({ ...data } in cascadeGenerator /
 * assembleInstitutions) and the golden master hashes JSON.stringify(settlement)
 * WHOLE. Any field added to a catalog entry would ride the spread into output
 * and change every golden hash. So the Phase 5 vocabularies live HERE, in a file
 * that GENERATION NEVER IMPORTS: adding to it is byte-inert to the manifest.
 *
 * WHY domain/display (not src/data). This is UI-consumed content read only by
 * the lazy dossier card (houseDescriptionLine.js). vite.config routes every
 * src/data/* file into the EAGER first-paint 'data' chunk; homing 50 kB of
 * card copy there would blow the first-paint byte budget. Co-located beside its
 * only consumer it rides the lazy InstitutionLink chunk instead. It stays a pure
 * headless leaf (imports NOTHING), so no layer boundary is crossed.
 *
 * WHAT IS READ, AND WHEN.
 *   - INSTITUTION_IDENTITY: UI-read this wave. The InstitutionCard one-liner
 *     (domain/display/houseDescriptionLine.js). Authored copy; the
 *     ONE generic identity every institution link leads to.
 *   - The four staged vocabularies (moral lean, martial role, war-supply,
 *     flavor) + the badge derivation: DATA only this wave, consumed by the
 *     Phase 5 engine-companion wave and later deity-flavored content. Nothing
 *     here perturbs generation.
 *
 * SINGLE SOURCE + DRIFT PIN. The moral/martial FORM leans that generation reads
 * stay CANONICAL in domain/worldPulse/moralMartialLean.js (a pure, import-free
 * engine leaf). INSTITUTION_MORAL_LEAN is a SUPERSET whose seed-overlap values
 * are pinned equal to that leaf by tests/data/institutionVocabulary.test.js;
 * MARTIAL_ROLE carries role TAGS while the lawful/chaotic disorder stays in the
 * leaf. So there is no second home for a value, only an extension and a pin.
 *
 * KEYS. Every key is an EXACT canonical institution name from
 * data/institutionalCatalog.js. This module imports NOTHING (headless leaf; no
 * catalog import, no cycle). This file IS the source of truth for the vocabulary;
 * edit the maps directly. tests/data/institutionVocabulary.test.js is the guard:
 * it fails on any orphan key, any institution missing an identity, any identity
 * that carries an em-dash / exclamation / no terminal period, and any moral/
 * martial drift from the engine seed. Keep new keys EXACT catalog names and run
 * that test after editing.
 */

/** @typedef {{ cruelty: number, disorder: number }} PlaneLean signed -1..+1 per axis */
/** @typedef {{ name?: string, category?: string, priorityCategory?: string }} InstLike */


/**
 * IDENTITY ONE-LINERS. Keyed by canonical catalog name. House voice: plain,
 * concrete, DM-usable, one idea per sentence, no em-dashes, no deity names.
 * Generic (settlement-agnostic): the card renders this verbatim.
 * @type {Readonly<Record<string, string>>}
 */
export const INSTITUTION_IDENTITY = Object.freeze({
  'Merchant warehouses': 'Rented storage where merchants hold goods between arrival and sale.',
  'Hireling hall': 'Paid help is hired here by the day or the job: torchbearers, porters, guides, and others who do not fight.',
  'Charlatan fortune tellers': 'Tellers of fortunes who live by cold reading and showmanship. They are cheap and convincing, but none of it is real divination.',
  'Beast trainers': 'Handlers who break and train horses, hounds, and hawks for work, hunting, and war.',
  "Multiple adventurers' guilds": 'Rival chartered guilds that broker bounties, verify claims, and take a cut of what wanderers haul back. They undercut each other, and quarrel in public.',
  'Mercenary quarter': 'A district given over to organized sellsword companies, from escort outfits to field regiments available for hire.',
  'Dungeon delving supply district': 'Outfitters who sell gear for the deep places: rope, light, warding charms, and weapons that bite what ordinary steel cannot.',
  "Sage's quarter": 'A quiet district of scholars and keepers of obscure knowledge, who sell answers to anyone with time to wait for them.',
  'Resident smith (part-time)': 'A villager who mends tools and shoes horses between farm chores. Fine work is mostly beyond them.',
  'Carpenter (part-time)': 'A part-time woodworker who frames buildings and mends carts alongside other labour.',
  "Fisher's landing": 'A rough shore landing with racks for drying and salting the catch. Some of it is eaten here and some is sold.',
  "Hunter's lodge": 'Hunters bring their game and pelts here, and tell one another about the paths, the seasons, and the dangerous beasts.',
  'Charcoal burner': 'Burns timber slowly into charcoal, the hot, clean fuel that forges and bakeries use.',
  Maltster: "Steeps and dries grain into malt, and sells it to the brewer.",
  'Peat cutter': "A seasonal trade, cutting and drying peat from the marsh. People burn it in winter where firewood is short.",
  'Stable yard': 'A working yard where travellers leave and hire horses, with fodder, farriery, and a hand who knows the roads.',
  'Mine (open cast)': 'A shallow surface working that scrapes ore, coal, or stone from the ground. It is hard, dirty work, and the poorest do it.',
  'Stone quarry': 'A worked face where crews cut and dress building stone. It goes into every wall and foundation for miles around.',
  'Pack animal trader': 'A dealer in mules, donkeys, and draught beasts who also hires out load-carriers to those bound for the road.',
  'Dairy farmer': 'Keeps cattle or goats for milk, butter, and cheese. The animals still feed people when grain runs short.',
  Shepherd: "Moves flocks of sheep between winter and summer pasture, for their wool and meat.",
  'Salt works': 'Evaporates brine into salt, which keeps meat and fish through the lean season. It has to stand near salt springs or flats.',
  Mill: "A water or wind mill that grinds the district's grain, usually with a monopoly. People resent the miller for it.",
  Blacksmith: 'A full-time worker of iron who forges and mends tools, fittings, and blades.',
  Carpenter: 'A full-time woodworker who raises houses, builds carts, and makes furniture.',
  Thatcher: 'A roofer who lays and mends thatch, the common covering for house and barn.',
  Cooper: "Makes the barrels, casks, and tubs that goods are stored and shipped in.",
  Apothecary: 'A seller of herbal remedies, poultices, and common cures who knows the local roots and mushrooms and works no magic.',
  'Bowyer & fletcher': 'Makes bows, crossbows, and arrows, and keeps finished shafts by the sheaf.',
  Sawmill: 'A powered saw that turns logs into planks and beams for builders and furniture makers, faster than any pit-saw.',
  Mine: 'An organized shaft or excavation drawing ore, coal, or stone from deposits. It takes more money and planning than a small settlement can manage.',
  Tannery: 'A works that turns raw hides into leather with bark and lime. Foul-smelling, and sited downstream and downwind where the water and the ground allow.',
  Fuller: 'Cleans woven cloth and thickens it for hard wear, often by water power.',
  Dyer: 'Colours cloth and yarn, which would otherwise stay the grey of undyed wool.',
  Potter: 'A maker of fired clay vessels for the kitchen and store: plates, jugs, and crocks turned on the wheel and baked in a kiln.',
  Brickmaker: 'Clay bricks are moulded and fired here for building. It takes good clay and steady fuel.',
  Brewer: 'Brews ale in quantity for alehouses and households. The baker is the only one who buys more grain.',
  'Stable master': 'Stables horses, and trains them for riding and draught.',
  Beekeeper: 'Keeps bees. The honey is eaten, and the wax goes into candles, seals, and polish.',
  Fishmonger: 'A dealer who buys and salts fish, and sells it fresh near water and cured inland.',
  Cobbler: 'A maker and mender of shoes and boots, who is seldom short of work.',
  Tailor: 'A cutter and sewer of garments from finished cloth, serving the middling sort between home needle and master clothier.',
  Midwife: 'Attends births, manages hard labours, and tends new mothers. No other healer is called as often.',
  'Village scribe': 'One of the few who can read and write, hired to copy letters, draft contracts, and read documents aloud for the unlettered.',
  Wildfowler: 'Hunts ducks, geese, and marsh birds for the market, with net, trap, and trained fowl.',
  Woodcarver: 'A carver who shapes wood into tool handles, furniture, and sacred figures.',
  "Cartographer's workshop": 'Draws and sells maps, from road charts to rough sketches of the wild. Most places have no such workshop.',
  'Mills (2-5)': 'Several mills, grinding grain and fulling cloth. One wheel would not be enough here.',
  'Blacksmiths (3-10)': "Several smiths, some specialized, working iron for the settlement's tools, fittings, and arms.",
  'Carpenters (5-15)': 'Woodworkers who take on building and furniture jobs too big for one pair of hands.',
  'Weavers/Textile workers': 'Cloth-makers, often in a guild, who weave spun fibre for local use and for trade.',
  Tanners: 'Leatherworkers who cure hides in quantity. Their reek pushes them towards the downstream edge, where the streets can spare the ground.',
  'Butchers (3-8)': 'Slaughterers and meat-sellers who dress carcasses and supply the market under strict rules of cleanliness.',
  'Bakers (5-15)': 'Bakers under a guild, who sell the daily bread at fixed weights and prices.',
  'Apothecary (established)': "A proper apothecary's shop with trained staff, stocked shelves, and a back room for consultations. Some also set bones and dress wounds.",
  'Bowyers & fletchers (guild)': 'A guild of bow and arrow makers. They sell arrows by the sheaf, make arms to commission, and supply caravans and militias.',
  Smelter: 'A furnace that turns raw ore into workable metal.',
  'Sawmill (commercial)': 'A powered mill with a permanent crew, which cuts planks and beams for builders across the region.',
  Brewery: 'A commercial brewhouse supplying taverns and regional trade. It employs many people and uses grain by the wagonload.',
  'Tanner (established)': 'A full tannery with many vats and trained hands, making good leather for footwear, armour, and harness.',
  "Cobbler's guild": 'Shoemakers under a guild, which sets the standard their footwear must meet.',
  "Tailor's guild": 'A guild of master clothiers turning finished cloth into everything from work clothes to livery.',
  Chandler: 'Makes candles and soap from tallow, and sells rope as well.',
  Glassblower: 'Works molten glass into bottles, panes, and vessels. It takes fine sand, potash, and a skilled hand at the furnace.',
  Mint: 'A chartered works that strikes refined metal into standard coin. The crown or a lord grants the licence, and has a steady income from it.',
  'Town crier': 'An official who calls proclamations, prices, and news in the square at set hours.',
  Ropemaker: 'A maker of rope and cordage, who sells to ships, builders, and farms.',
  'Specialized metalworkers': 'Separate guilds of armourers, swordsmiths, and jewellers whose fine metalwork goes beyond the common smith.',
  'Luxury goods quarter': 'A district trading in silks, spices, and precious goods for those with coin to burn.',
  'Printing house': 'A press that turns out books and broadsheets in numbers no scribe could match.',
  Glassmakers: 'Skilled makers of windows, vessels, and mirrors. Only a large place has work enough for them.',
  'Craft guilds (100-150+)': 'A guild for nearly every trade there is.',
  'Local fence': 'Someone who buys goods and does not ask about them. The neighbours know who it is, though they would rather not say.',
  'Outlaw shelter': 'Hides people who need to disappear, in a barn or a cellar, without asking them why.',
  'Fence (word of mouth)': 'A buyer of stolen goods whom people know by sight but not by name. Nothing is ever written down.',
  'Bandit affiliate': 'A household or two that give the bandits on the surrounding roads shelter and information, for a share.',
  'Smuggling waypoint': 'A stop where goods pass to dodge tolls and customs, paid for in a cut of the cargo.',
  'Smuggling network': 'People who move goods past tolls and inspection, and usually keep to one kind that pays well.',
  'Street gang': 'An organized band of pickpockets and toughs who claim a patch of streets and take their tribute from it.',
  'Smuggling operation': 'An organized trade in untaxed and illicit goods that lives on evading the customs house.',
  'Front businesses': 'Legitimate-looking shops and trades that launder coin and cover for what really pays the rent.',
  "Thieves' guild chapter": 'A chartered chapter of organized theft that regulates its members, fences their takings, and enforces its own law.',
  'Multiple criminal factions': 'Rival gangs with a claim on the same streets. Their quarrels turn into open fighting.',
  'Black market': 'A hidden trade in contraband and forbidden goods, meeting where the watch does not look.',
  'Underground network': 'Tunnels and cellars dug beneath the settlement, for passing unseen and for moving or storing goods untaxed. People know they are there, but there is no map.',
  'Contract killer': 'A lone killer or small cell working below the notice of any guild, hired through criminal go-betweens. They are easy to deny, and never reliable.',
  'Kidnapping ring': 'A crew that seizes free people and sells them on with forged papers, to whatever market will take them.',
  'Human trafficking network': 'Moves people across borders in secret and outside all law, with its own safe houses and bought officials.',
  "Thieves' guild (powerful)": 'A guild of criminals so strong that it is tolerated, because open gang war would be worse. It taxes crime and keeps it quiet.',
  'Black market bazaar': 'A permanent underground market for contraband, forged documents, and services no lawful trade will touch.',
  // [W-I INFORMATION BROKERAGES] I1. The four houses that deal in what is known.
  'Listening post': 'News of the roads is paid for here. The house is licensed, and its register shows who came, from where, and what they had to tell.',
  "Chroniclers' exchange": 'A guild house for news, with paid correspondents on several roads and an archive that checks one road against another. Claims are graded here before they are sold.',
  Rookery: 'A loft of message birds run by people who file no returns. Word arrives unsigned and ahead of the watch, and only a standing criminal organization can keep a loft like it safe.',
  'Whisper market': 'A covert guild of brokers who buy and sell knowledge by the piece, grade what they sell, and will build a claim for a patron who pays enough. It is found among the fences and the late houses.',
  'Underground city': 'Old tunnels and catacombs put to a new use. Criminals hide here, and refugees, and others who keep out of the daylight.',
  "Assassins' guild": 'A professional order of killers, hired through go-betweens. Nobody admits that it exists, though many have used it.',
  'Citizen militia': 'Ordinary residents who drill and muster against local threats. Part-time soldiers with their own tools and no pay.',
  'Household levy': 'One able-bodied adult from each household musters with hunting bows, spears, and farm tools when danger reaches the fields.',
  'Village watch': 'Unpaid neighbours who take turns walking the lanes after dark. Their whole duty is to see trouble first and wake everyone else to it.',
  'Palisade or earthworks': 'A wooden palisade or an earthen bank, thrown up to slow raiders and beasts by people who cannot afford stone.',
  "Veteran's lodge": 'A drinking hall for old soldiers and mercenaries. A band that needs swords can sometimes find them here.',
  'Town walls': 'Stone walls and gates ringing a town, costly to raise and to keep.',
  'Town watch': 'Part-time guards who walk the night and hold the gates. They keep order, and are no match for soldiers.',
  'Gates (if walled)': 'Gates in the wall, with keepers who decide what passes and what waits outside.',
  Barracks: "Quarters where the town's guards or a small garrison sleep and eat.",
  'Free company hall': 'A billet and contracting office for professional soldiers between campaigns. They fight in formation, and live on their wages.',
  'City walls and gates': 'Masonry walls with towers and gatehouses ringing a city. Few cities ever build anything larger.',
  'Professional city watch': 'A full-time force that polices a city day and night, roughly one in a hundred of its people under arms.',
  Garrison: 'Professional soldiers kept under a noble or royal banner, stationed to hold a place against real armies.',
  Citadel: 'An inner fortress and last refuge, built to hold when the outer walls have fallen.',
  'Massive walls and fortifications': 'Walls within walls, with outer rings, an inner keep, and garrisons spread between them.',
  'Multiple garrisons': 'Soldiers stationed in separate quarters, because no single barracks can hold a city this size.',
  'Access to external mill': "No mill of its own; the grain is carried to a manor or village wheel, often under a lord's monopoly.",
  'Subsistence farming': 'Households farming just enough to feed themselves, with little or nothing left to trade.',
  'Fishing community': 'A settlement whose living comes off the water, built around nets, traps, and drying racks.',
  'Shepherd collective': 'A community that manages its flocks in common and works by the grazing calendar.',
  "Woodcutter's camp": 'A seasonal camp where timber is felled and stacked. Nearly everyone here cuts or hauls.',
  Alehouse: 'Ale brewed and sold from a back room, where people also come for the news and to settle disputes.',
  'Wayside inn': 'A room over the stable and a hot meal for those passing through.',
  Caravanserai: 'A walled waystation offering water, fodder, and safe lodging to merchants and their animals, in country too hard to cross without it.',
  'Periodic market': 'An occasional trading day held by habit, with no charter, on any flat ground that will hold a crowd.',
  Pawnbroker: 'Lends against pledged goods, at steep interest and without questions. It is often the only credit a poor household can find.',
  'Common grazing land': "Pasture held in common, where the community's livestock feed.",
  Farmland: 'Open fields, such as most settled villages have, with the crops moved round each year.',
  "Travelers' inn": 'A single inn with rooms, stabling, and a common meal for traders and pilgrims on the road.',
  'Weekly market': 'A chartered market held once a week where the district buys and sells its produce and goods.',
  'Ale house': 'A household brew sold on the premises, most often by the women who make it.',
  'River ferry': 'A flat ferry, worked for a fare by the family that has held the crossing rights for generations.',
  'River boatyard': 'A yard that builds and mends shallow river craft: barges, punts, and ferries fitted for flat water.',
  'Fish market': "A stall or small covered market selling the day's catch, which has to go before it spoils.",
  'Toll bridge': 'A bridge with a toll house whose keeper takes passage fees and does the small repairs.',
  Waystation: 'A fortified overnight stop with stabling, water, and provisions for caravans and loaded wagons.',
  'Town granary': 'The common store of grain, kept to hold off famine in a bad year.',
  'Market square': 'The central plaza where weekly markets and fairs are held.',
  'Annual fair': 'A yearly gathering that draws regional merchants and luxury goods a weekly market never sees.',
  'Merchant guilds (3-8)': 'A handful of merchant guilds that control trade in particular goods and set their own terms.',
  'Craft guilds (5-15)': "Guilds that regulate quality, prices, and apprenticeship across a town's trades.",
  'Money changers': 'Dealers who exchange foreign coin and lend at interest.',
  'Inn (multiple)': 'Several inns, which lodge the traders who pass through.',
  'Taverns (5-20)': 'Drinking houses all over a busy town, where people meet every day.',
  'Docks/port facilities': 'River or coastal docks for loading bulk cargo.',
  "Carriers' guild": 'Carters and teamsters with a guild of their own. They move goods overland for hire, and know the toll on every road.',
  'Coaching inn': 'A road inn built around relay horses and scheduled coaches, with fixed meals and a room for waiting passengers.',
  'Public bathhouse': 'A communal bathing house with heated water, where rumour travels fast. Some people distrust the place.',
  "Carriers' hiring hall": 'A yard where carters and pack-drivers are hired for the road, and returning ones trade news of its conditions.',
  Shipyard: 'Builds and repairs seagoing merchant ships. The work needs timber, iron, shipwrights, and a great deal of money.',
  'Slave market': 'A public auction of enslaved people, run openly and, where the law permits it, as ordinary business.',
  'Assay office': 'An office where banks and mints have their precious metal tested for purity, for a fee.',
  'Customs house': 'The office that levies duties on goods moving through the port and roads, run by royal or civic officials.',
  'Post relay station': 'A stable of relay horses that carries letters and small packages faster than any traveller on foot.',
  'Stable district': 'Horses are stabled, sold, and shod in this quarter. Merchants and soldiers use it, and anyone else who rides.',
  "Caravaneer's post": "A post where caravans are made up and their departures set, and where news of the routes is sold.",
  Jeweller: 'Works precious metal and gems into rings, seals, and finery. Also appraises stones, and sometimes buys stolen ones.',
  Vintner: 'A maker and cellarer of wine, selling in bulk to taverns and by the bottle to the wealthy. Inland, an importer and blender.',
  'City granaries': 'The state keeps several large granaries here, to feed the city and to guard against shortage.',
  'Multiple market squares': 'Several permanent market squares serving different districts of a large city.',
  'Daily markets': 'Markets that trade every day, in several places at once.',
  'Inns and taverns (district)': 'Whole districts of inns and taverns catering to merchants, travellers, and long-staying visitors.',
  'Major annual fairs': 'Great fairs that draw traders from other lands, where letters of credit change hands alongside goods.',
  'Banking houses': 'Houses that lend, exchange coin, and issue letters of credit. Only cities have them.',
  'Merchant guilds (15-40)': 'Powerful merchant guilds with a say in how the city is run.',
  'Craft guilds (30-80)': 'Guilds for the narrowest of crafts, down to the gold-beater and the mirror-maker.',
  'Warehouse district': 'A district of warehouses holding merchant goods between shipment and sale.',
  'Barge and river transport company': 'A company running a fleet of river barges on set and hired routes, carrying bulk cargo, passengers, and supply.',
  "Caravan masters' exchange": 'Permanent offices where caravan masters, merchants, and armed escorts do business. They send goods under bond, make up convoys, and share news of the roads.',
  'Slave market district': 'A licensed district for commerce in people, with auction halls, holding compounds, and the brokers and clerks that serve them.',
  "Cartographer's guild": "A guild that draws the region's most accurate maps and charts, ready made or to commission.",
  'Apothecary district': 'Apothecaries in competition with one another. Some keep to surgery, some to herbs, and some to imported medicine.',
  'Mint (official)': 'A chartered mint striking standard coin for a region, and a steady source of revenue for the authority behind it.',
  'Auction house': 'A house where estates, ships, art, and livestock go to the highest bidder, with a premium to pay.',
  "Harbour master's office": 'The office in charge of traffic on the water: berths, anchorage fees, manifests, and port law.',
  "Furrier's district": 'A quarter of people who dress and sell furs, which are a costly luxury.',
  'District markets (5-10)': 'Several specialized market districts, each given over to one thing: grain, cloth, metals, livestock, or exotica.',
  'Merchant guilds (50-100+)': 'Dozens of merchant guilds, which decide among themselves how trade is done.',
  'Banking district': 'A whole quarter of banks with business in other lands. They write letters of credit and speculate in foreign coin.',
  'International trade center': 'Foreign merchant houses do business here in bulk, and have their disputes settled.',
  'State granary complex': 'The state lays up grain in these granaries in case of war or famine.',
  'Traveling performers': 'Bards, jugglers, and acrobats who arrive for the fairs and move on when they end.',
  'Gambling den': 'A back-room trade in dice, cards, and small games of chance, and the debts they breed.',
  'Gladiatorial school': 'A school for arena fighters, who are prisoners, debtors, or simply desperate.',
  'Hired blades': 'Professional fighters for private hire, as bodyguards, as debt collectors, or to deal quietly with somebody.',
  Brothel: 'A tolerated or regulated house of prostitution.',
  Theaters: 'Permanent houses for plays and other performances.',
  'Gambling halls': 'Houses of chance, some licensed and some not.',
  'Brothel (red light district)': 'A tolerated quarter of prostitution set apart from respectable trade.',
  'Fighting pits': 'Pits for blood sport that is illegal or nearly so, hidden from the authorities that would close them.',
  'Multiple theaters': 'Several standing theatres worked by professional companies.',
  'Colosseum/arena': 'A great arena for gladiatorial games and beast fights, staged to awe a whole city.',
  'Red light district': 'A large, organized quarter given over to the sex trade.',
  'Gambling district': 'Gaming houses, a whole quarter of them. Oaths and enforcement of one kind or another keep the play honest.',
  'Opera house': 'A house of music whose rich patrons go to be seen as much as to listen.',
  'Bardic college': 'A formal school of music and performance, with an amphitheatre and dormitories.',
  'Planar traders': 'Merchants dealing in goods from other planes of existence.',
  'Dragon resident': 'A very old dragon lives in the city, and nobody in power there can afford to ignore it.',
  'Golem workforce': 'Constructed servants that do the work of many.',
  'Undead labor': 'Animated corpses set to work. They never tire, but many people object to them.',
  'Dream parlors (high magic)': 'Parlours that sell lucid dreams by high magic. People can share one, and speak there in private.',
  'Airship docking (high magic)': 'Mooring towers for airships, warded against the weather.',
  'Message network (high magic)': 'A network of paired speaking stones carrying words across great distance for a fee.',
  'Informal elder consensus': 'The eldest or most respected residents guide shared decisions by consensus, without office or title.',
  'Head-of-household consensus': 'Every household head has an equal voice on common matters. Decisions are slow, but most people stand by them.',
  "Lord's reeve": 'A steward set over the settlement by a distant lord to collect and oversee. People often resent it.',
  'Household elder': 'One household head speaks for the settlement by common acknowledgement, with no formal appointment behind it.',
  "Lord's steward": "A lord's agent who manages the land, gathers rents, and enforces noble authority.",
  'Village headman': 'One respected person whose word people accept. Nobody elected them, and they decide without formality.',
  'Village reeve': 'An officer chosen from the peasantry who organizes labour, settles disputes, and answers to outside authority for the village.',
  'Village elder': 'The oldest or most respected resident, who guides decisions without holding any office.',
  'Mayor and council': "A mayor and a council, elected or appointed, who run a town's affairs.",
  'Guild governance': 'Guildmasters sit on the council and run the town with an eye to trade.',
  "Lord's appointee": 'An official placed by a lord to govern, whose noble mandate overrides local custom.',
  'Town council': 'An informal council of prominent citizens who manage town affairs.',
  'Guild consortium': 'A consortium of guild masters who run a city between them.',
  'Noble governor': 'A royal or ducal appointee governing the city as a noble fief.',
  'Merchant oligarchy': 'Wealthy merchant families who hold the power here. Office is, in effect, for sale.',
  'City-state government': 'A city that governs itself and its territory, and answers to no higher lord.',
  'Democratic assembly': "An assembly of citizens with formal authority, which debates and votes on the city's major questions.",
  'Royal seat': 'A city under the crown\'s own rule, in person or through a governor. It is closely watched.',
  'City administration': 'Officials, clerks, and ward officers who run the city\'s affairs by routine.',
  'Palace/government complex': 'The seat of state government: a palace, ministries, and audience halls, all in one place.',
  'Multiple court buildings': 'Separate courts for trade, crime, appeals, and religious matters, all sitting at the same time.',
  'Dwellings (1-8)': 'A cluster of simple homes in wattle and timber, a room or two to a household.',
  'Water source': 'The well or spring the settlement drinks from.',
  Palisade: 'A ring of sharpened stakes offering the least defence that still deters a casual raider.',
  'Communal root cellar': 'A shared underground store of grain, roots, and preserved food, kept for a bad harvest.',
  'Dwellings (5-25)': 'The timber-framed, thatched homes of a small, growing settlement.',
  'Multiple water sources': 'Wells and springs spread through the settlement, so no single failure leaves it dry.',
  'Dwellings (15-100)': 'Timber homes on stone foundations, the housing of an established village.',
  'Town hall': "A meeting place with offices, where a town's business is done.",
  Courthouse: 'A borough court, where local cases are heard and judged.',
  'Small prison/stocks': "Holding cells and public stocks for the town's offenders.",
  'Housing (75-650 households)': "Timber and stone houses of several storeys, packed close for a town that keeps growing.",
  'City hall': "An imposing civic building where the city's government sits.",
  'Multiple courthouses': "Separate commercial, criminal, and religious courts, because one bench cannot hear a city's business.",
  'Large prison': 'A sizeable gaol holding debtors, criminals, and political prisoners together.',
  Workhouse: 'A house where the able-bodied poor are given shelter and food in return for hard, compulsory labour. It is kept harsh on purpose, so that nobody stays longer than they must.',
  'Sewage system': 'Underground drains that carry waste away from the streets. They are rare and costly, and they save lives.',
  'Housing (500-4000 households)': "Tenements and tall houses that hold the city's population, the poorest at the bottom.",
  'Housing (3500+ households)': "Tall tenement blocks and courts that house a metropolis, with suburbs spilling past the walls.",
  'Aqueduct or water system': 'Conduits, cisterns, and fountains that bring clean water into a city from beyond it.',
  'Massive prison': 'Political prisoners have their own wards in this great state prison, and so do debtors and criminals.',
  'Advanced water infrastructure': "A whole metropolis is kept in water by these aqueducts, cisterns, and fountains.",
  'Traveling hedge wizard': 'A wandering caster of the simplest spells who passes through now and then.',
  "Adventurers' charter hall": 'A rough hall under a regional adventuring charter, of a kind common on hard frontiers. It posts bounties, shelters monster hunters, and rallies defence when the garrison cannot.',
  'Hedge wizard': 'A resident caster of modest power who handles the small magics a community occasionally needs.',
  'Druid Circle': 'A circle of druids bound to the land who mind the seasons, the clean streams, and the peace with wild things.',
  'Healer (divine, 1st level)': 'A resident able to mend wounds and sickness through modest divine healing. Few places have one.',
  "Wizard's tower": 'The residence and workshop of a single wizard of real ability.',
  'Elder Grove Council': "A council of senior druids that governs their circle's dealings with a city, tending hidden groves and speaking for wild places.",
  'Alchemist shop': 'A shop selling potions and alchemical goods, from healing draughts to useful reagents.',
  "Warden's Lodge": 'A ranger station that watches the surrounding wild, keeps the trails, and turns scout in a crisis.',
  'Teleportation circle': 'A rare permanent circle for instant travel, ruinously expensive to build and to keep working.',
  "Mages' guild": 'An organized body of spellcasters that trains, licenses, and polices the arcane within a city.',
  'Alchemist quarter': 'A quarter of alchemical workshops under one guild, making potions and compounds in quantity.',
  "Enchanter's shop": 'A workshop that crafts magic items, found only in a large and wealthy city.',
  'Scroll scribe': 'A scribe who prepares and sells spell scrolls, from cheap charms to costly greater workings.',
  'Academy of magic': 'A formal school that teaches the whole course of magic. It has halls for research, and visiting scholars.',
  "Mages' district": 'A whole quarter of mages: towers, workshops, libraries, and sellers of reagents.',
  'Great library': 'The largest store of books and records for a great distance, with thousands of volumes.',
  'Planar embassy': 'A standing diplomatic mission from a planar power. It trades and gathers news, and now and then it intervenes.',
  'Wayside shrine': 'A simple prayer marker at the roadside with no resident clergy, where people stop and ask for safe passage.',
  'Access to parish church': 'No house of worship of its own; the faithful walk a few miles to the nearest village for the rites.',
  'Parish church': 'The stone church at the middle of village life, paid for by compulsory tithes. Every birth, marriage, and death is marked here.',
  'Village musician': 'A resident singer or piper who plays the festivals and weddings and carries local history in song.',
  'Priest (resident)': "The settlement's resident priest, who performs the rites, collects the tithe, and is often the only person there who can read.",
  Graveyard: 'Consecrated ground about the church where the dead are laid.',
  'Burial ground': 'A plot at the settlement edge where the dead are laid, kept by the households themselves, not by any clergy.',
  'Parish burial grounds': 'Ground beside each house of worship, with a sexton who keeps the register of who lies where.',
  'Burial grounds and charnel house': 'Grounds outside the gates, and a house where bones are stacked when the old plots are lifted to make room.',
  'Cemetery network': 'Burial grounds beyond every gate, served by their own roads and answering to one central roll of the dead.',
  'Parish churches (2-5)': 'Several houses of worship, each serving its own quarter of a town.',
  'Monastery or friary': 'A religious community of monks or friars, often running a hospital or school alongside its devotions.',
  'Small hospital': 'A modest house caring for the sick poor, almost always run by a religious order.',
  Almshouse: 'A charitable house sheltering the destitute, the aged, and the disabled who cannot work, funded by endowment and pious donation.',
  'Cathedral (10,000+ only)': "A bishop's seat, which only a major city has.",
  'Multiple monasteries': 'Several monastic houses of different orders, each with its own rule and work.',
  'Major hospital': 'A large hospital for the sick poor, with beds by the score. The faith supports it.',
  'Foundling home': 'A house that takes in abandoned infants and raises them until they can be placed or apprenticed. Often a wheel in the wall allows a child to be left unseen.',
  'Parish churches (10-30)': 'A house of worship for every neighbourhood, so no one lives far from a bell.',
  'Parish churches (50-100+)': 'Scores of houses of worship, spread over every district.',
  'Great cathedral': "A metropolitan cathedral and the seat of the region's highest religious authority. Pilgrims travel to it from afar.",
  'Major monasteries (5-10)': 'Several great monastic houses. They pray, keep scholars, and look after the poor.',
  'Hospital network': 'Several hospitals and infirmaries, enough to care for the sick of a whole metropolis.',
  // W-C3 item 1: the MORAL FOUNDING set (lifecycle-only, raised post-generation by the
  // patron seat; keyed in the founding catalog, never in the generation catalog).
  Hospice: 'A house of care for the dying and the incurably ill poor, kept by the faithful. No one is turned away for want of coin.',
  Orphanage: 'A house that takes in parentless children and raises them until they can be apprenticed or placed. The temple runs it.',
  'House of healing': 'An infirmary that tends the sick and injured poor without a fee.',
  'Fighting pit': 'A rowdy, cruel ring where the desperate and the enslaved fight for a paying crowd.',
  "Debtors' yard": 'A walled yard where those who cannot pay are worked until their debt is cleared. The law allows it, and it turns a profit.',
});

/**
 * MORAL PLANE LEAN {cruelty, disorder}, signed -1..+1. Staged data. The
 * seed-overlap with moralMartialLean.js is pinned equal; the rest extends the
 * plane to the fuller catalog (courts/gaols lawful-not-evil; charity the mercy
 * pole; vice disorder-led). Absent = neutral {0,0}.
 * @type {Readonly<Record<string, PlaneLean>>}
 */
export const INSTITUTION_MORAL_LEAN = Object.freeze({
  'Slave market': { cruelty: 0.9, disorder: -0.4 },
  'Slave market district': { cruelty: 0.9, disorder: -0.4 },
  Workhouse: { cruelty: 0.5, disorder: -0.5 },
  'Colosseum/arena': { cruelty: 0.55, disorder: 0.85 },
  'Fighting pits': { cruelty: 0.55, disorder: 0.85 },
  'Gladiatorial school': { cruelty: 0.55, disorder: 0.85 },
  Almshouse: { cruelty: -0.7, disorder: -0.2 },
  'Red light district': { cruelty: 0.2, disorder: 0.6 },
  'Brothel (red light district)': { cruelty: 0.2, disorder: 0.6 },
  'Gambling den': { cruelty: 0.1, disorder: 0.7 },
  'Gambling halls': { cruelty: 0.1, disorder: 0.7 },
  'Gambling district': { cruelty: 0.1, disorder: 0.7 },
  Brothel: { cruelty: 0.2, disorder: 0.6 },
  'Kidnapping ring': { cruelty: 0.85, disorder: 0.5 },
  'Human trafficking network': { cruelty: 0.9, disorder: 0.4 },
  'Contract killer': { cruelty: 0.7, disorder: 0.3 },
  "Assassins' guild": { cruelty: 0.7, disorder: 0.1 },
  'Hired blades': { cruelty: 0.35, disorder: 0.25 },
  'Street gang': { cruelty: 0.3, disorder: 0.6 },
  'Multiple criminal factions': { cruelty: 0.35, disorder: 0.7 },
  'Undead labor': { cruelty: 0.5, disorder: 0.2 },
  'Black market': { cruelty: 0.2, disorder: 0.7 },
  'Black market bazaar': { cruelty: 0.2, disorder: 0.7 },
  'Small hospital': { cruelty: -0.6, disorder: -0.1 },
  'Major hospital': { cruelty: -0.6, disorder: -0.1 },
  'Hospital network': { cruelty: -0.6, disorder: -0.1 },
  'Foundling home': { cruelty: -0.6, disorder: -0.1 },
  'Monastery or friary': { cruelty: -0.3, disorder: -0.2 },
  'Multiple monasteries': { cruelty: -0.3, disorder: -0.2 },
  'Major monasteries (5-10)': { cruelty: -0.3, disorder: -0.2 },
  Courthouse: { cruelty: 0, disorder: -0.6 },
  'Multiple courthouses': { cruelty: 0, disorder: -0.6 },
  'Multiple court buildings': { cruelty: 0, disorder: -0.6 },
  'Small prison/stocks': { cruelty: 0.1, disorder: -0.6 },
  'Large prison': { cruelty: 0.1, disorder: -0.6 },
  'Massive prison': { cruelty: 0.1, disorder: -0.6 },
  // W-C3 item 1: the MORAL FOUNDING set. These values are the SINGLE SOURCE shared with
  // domain/worldPulse/foundingCatalog.js (the founding-lane engine coding); pinned equal
  // by tests/data/institutionVocabulary.test.js. Where a name also matches the frozen
  // moralMartialLean regex (Hospice, Fighting pit, Almshouse-above) the value is identical
  // to it, so a founded instance reads the same lean by stamp or by name.
  Hospice: { cruelty: -0.8, disorder: -0.1 },
  Orphanage: { cruelty: -0.7, disorder: -0.2 },
  'House of healing': { cruelty: -0.6, disorder: -0.1 },
  'Fighting pit': { cruelty: 0.55, disorder: 0.85 },
  "Debtors' yard": { cruelty: 0.6, disorder: -0.6 },
});

/**
 * MARTIAL ROLE TAGS. The role an institution plays in readiness/supply; the
 * lawful/chaotic FORM (disorder) stays canonical in moralMartialLean.js.
 * @type {Readonly<Record<string, ReadonlyArray<string>>>}
 */
export const INSTITUTION_MARTIAL_ROLE = Object.freeze({
  'Citizen militia': ['militia'],
  'Palisade or earthworks': ['fortification'],
  Palisade: ['fortification'],
  'Town walls': ['fortification'],
  'Gates (if walled)': ['fortification'],
  'City walls and gates': ['fortification'],
  'Massive walls and fortifications': ['fortification'],
  Citadel: ['fortification'],
  "Veteran's lodge": ['irregular', 'veterans'],
  'Town watch': ['watch'],
  'Professional city watch': ['watch'],
  Barracks: ['garrison'],
  Garrison: ['garrison', 'standing'],
  'Multiple garrisons': ['garrison', 'standing'],
  'Free company hall': ['mercenary', 'irregular'],
  'Mercenary quarter': ['mercenary', 'irregular'],
  'Hired blades': ['mercenary', 'irregular'],
  'Contract killer': ['irregular'],
  "Assassins' guild": ['irregular'],
  "Adventurers' charter hall": ['irregular', 'adventuring'],
  "Multiple adventurers' guilds": ['irregular', 'adventuring'],
  'Hireling hall': ['irregular', 'support'],
  'Gladiatorial school': ['training'],
});

/**
 * WAR-SUPPLY WEB membership. Which link of the ore -> smelting -> weapons /
 * leather / horses / timber -> siege / provisioning / medicine / irregular
 * chain an institution supplies. Staged for the deployed-quality tilt.
 * @type {Readonly<Record<string, ReadonlyArray<string>>>}
 */
export const INSTITUTION_WAR_SUPPLY = Object.freeze({
  'Mine (open cast)': ['ore'],
  Mine: ['ore'],
  'Stone quarry': ['stone', 'siege'],
  Smelter: ['smelting'],
  'Charcoal burner': ['smelting'],
  Blacksmith: ['weapons'],
  'Blacksmiths (3-10)': ['weapons'],
  'Specialized metalworkers': ['weapons'],
  'Bowyer & fletcher': ['weapons'],
  'Bowyers & fletchers (guild)': ['weapons'],
  Tannery: ['leather'],
  'Tanner (established)': ['leather'],
  Tanners: ['leather'],
  'Stable yard': ['horses'],
  'Stable master': ['horses'],
  'Stable district': ['horses'],
  'Pack animal trader': ['horses'],
  Caravanserai: ['horses'],
  "Woodcutter's camp": ['timber'],
  Sawmill: ['timber', 'siege'],
  'Sawmill (commercial)': ['timber', 'siege'],
  Ropemaker: ['siege'],
  'Salt works': ['provisioning'],
  'Communal root cellar': ['provisioning'],
  'Town granary': ['provisioning'],
  'City granaries': ['provisioning'],
  'State granary complex': ['provisioning'],
  'Small hospital': ['medicine'],
  'Major hospital': ['medicine'],
  'Hospital network': ['medicine'],
  'Healer (divine, 1st level)': ['medicine'],
  Apothecary: ['medicine'],
  'Apothecary (established)': ['medicine'],
  'Mercenary quarter': ['irregular'],
  'Free company hall': ['irregular'],
  "Adventurers' charter hall": ['irregular'],
  "Multiple adventurers' guilds": ['irregular'],
  'Hired blades': ['irregular'],
  'Hireling hall': ['irregular'],
});

/**
 * PORTFOLIO FLAVOR AFFINITY. Lowercase theme hints for later deity-flavored
 * content selection. Not exhaustive; absent = no strong thematic pull.
 * @type {Readonly<Record<string, ReadonlyArray<string>>>}
 */
export const INSTITUTION_FLAVOR_AFFINITY = Object.freeze({
  'Slave market': ['bondage', 'domination', 'commerce'],
  'Slave market district': ['bondage', 'domination', 'commerce'],
  'Kidnapping ring': ['bondage', 'fear'],
  'Human trafficking network': ['bondage', 'shadow'],
  Almshouse: ['charity', 'mercy', 'shelter'],
  'Small hospital': ['mercy', 'healing'],
  'Major hospital': ['mercy', 'healing'],
  'Hospital network': ['mercy', 'healing'],
  'Foundling home': ['mercy', 'children'],
  Blacksmith: ['forge', 'fire', 'craft'],
  'Blacksmiths (3-10)': ['forge', 'fire', 'craft'],
  Smelter: ['forge', 'fire'],
  'Specialized metalworkers': ['forge', 'war', 'craft'],
  'Bowyer & fletcher': ['war', 'craft'],
  'Bowyers & fletchers (guild)': ['war', 'craft'],
  'Colosseum/arena': ['blood', 'spectacle', 'glory'],
  'Fighting pits': ['blood', 'spectacle'],
  'Gladiatorial school': ['blood', 'discipline', 'glory'],
  Garrison: ['war', 'order', 'discipline'],
  'Multiple garrisons': ['war', 'order'],
  Barracks: ['war', 'discipline'],
  'Town walls': ['protection', 'order'],
  'City walls and gates': ['protection', 'order'],
  Citadel: ['protection', 'war'],
  'Citizen militia': ['protection', 'community'],
  'Town watch': ['order', 'vigilance'],
  'Professional city watch': ['order', 'vigilance'],
  Courthouse: ['justice', 'order'],
  'Multiple courthouses': ['justice', 'order'],
  'Multiple court buildings': ['justice', 'order'],
  'Large prison': ['justice', 'confinement'],
  'Massive prison': ['justice', 'confinement'],
  'Small prison/stocks': ['justice', 'confinement'],
  'Wayside shrine': ['travel', 'devotion'],
  'Parish church': ['devotion', 'community'],
  'Cathedral (10,000+ only)': ['devotion', 'authority'],
  'Great cathedral': ['devotion', 'authority', 'pilgrimage'],
  'Monastery or friary': ['devotion', 'contemplation', 'charity'],
  Graveyard: ['death', 'rest'],
  'Burial ground': ['death', 'rest'],
  'Parish burial grounds': ['death', 'rest', 'record'],
  'Burial grounds and charnel house': ['death', 'rest', 'crowding'],
  'Cemetery network': ['death', 'rest', 'record'],
  'Gambling den': ['fortune', 'vice', 'chance'],
  'Gambling halls': ['fortune', 'vice', 'chance'],
  'Gambling district': ['fortune', 'vice', 'chance'],
  Brothel: ['pleasure', 'vice'],
  'Red light district': ['pleasure', 'vice'],
  'Brothel (red light district)': ['pleasure', 'vice'],
  "Assassins' guild": ['shadow', 'death', 'secrecy'],
  'Contract killer': ['shadow', 'death'],
  'Black market': ['shadow', 'commerce'],
  'Black market bazaar': ['shadow', 'commerce'],
  "Thieves' guild chapter": ['shadow', 'trickery'],
  "Thieves' guild (powerful)": ['shadow', 'trickery'],
  Farmland: ['harvest', 'earth'],
  'Common grazing land': ['harvest', 'earth', 'beasts'],
  'Subsistence farming': ['harvest', 'earth'],
  'Dairy farmer': ['harvest', 'beasts'],
  Shepherd: ['beasts', 'harvest'],
  Beekeeper: ['harvest', 'craft'],
  'Fishing community': ['sea', 'harvest'],
  "Fisher's landing": ['sea', 'harvest'],
  Shipyard: ['sea', 'craft', 'war'],
  'Docks/port facilities': ['sea', 'commerce', 'travel'],
  "Harbour master's office": ['sea', 'order'],
  'Market square': ['commerce', 'community'],
  'Weekly market': ['commerce', 'community'],
  'Merchant guilds (3-8)': ['commerce', 'ambition'],
  'Merchant guilds (15-40)': ['commerce', 'ambition'],
  'Banking houses': ['commerce', 'ambition'],
  'Banking district': ['commerce', 'ambition'],
  Mint: ['commerce', 'craft', 'authority'],
  'Traveling performers': ['revelry', 'story'],
  Theaters: ['story', 'revelry'],
  'Opera house': ['story', 'revelry', 'luxury'],
  'Bardic college': ['story', 'music', 'lore'],
  'Village musician': ['music', 'story'],
  "Mages' guild": ['arcane', 'knowledge', 'ambition'],
  "Mages' district": ['arcane', 'knowledge'],
  'Academy of magic': ['arcane', 'knowledge'],
  "Wizard's tower": ['arcane', 'secrecy'],
  'Great library': ['knowledge', 'lore'],
  "Sage's quarter": ['knowledge', 'lore'],
  'Druid Circle': ['nature', 'wild', 'balance'],
  'Elder Grove Council': ['nature', 'wild', 'balance'],
  "Warden's Lodge": ['nature', 'wild', 'vigilance'],
  'Undead labor': ['death', 'shadow', 'taboo'],
  'Planar traders': ['planar', 'commerce', 'strange'],
  'Planar embassy': ['planar', 'authority', 'strange'],
  'Dragon resident': ['power', 'fear', 'greed'],
});

/** @type {Readonly<Record<string, string>>} */
const BADGE_BY_GROUP = Object.freeze({
  Government: 'Governance',
  Religious: 'Faith',
  Criminal: 'Underworld',
  Infrastructure: 'Infrastructure',
  Economy: 'Commerce',
  Crafts: 'Craft',
  Magic: 'Arcane',
  Defense: 'Defense',
  Adventuring: 'Adventuring',
  Entertainment: 'Leisure',
  Exotic: 'Exotic',
});

/**
 * IDENTITY-BADGE overrides for institutions whose identity outruns their
 * catalog group (an almshouse is Charity, not Faith; a gaol is Justice, not
 * Infrastructure). Absent -> the group default below.
 * @type {Readonly<Record<string, string>>}
 */
export const INSTITUTION_BADGE_OVERRIDES = Object.freeze({
  Almshouse: 'Charity',
  'Small hospital': 'Charity',
  'Major hospital': 'Charity',
  'Hospital network': 'Charity',
  'Foundling home': 'Charity',
  Courthouse: 'Justice',
  'Multiple courthouses': 'Justice',
  'Multiple court buildings': 'Justice',
  'Small prison/stocks': 'Justice',
  'Large prison': 'Justice',
  'Massive prison': 'Justice',
  'Slave market': 'Bondage',
  'Slave market district': 'Bondage',
  Brothel: 'Vice',
  'Brothel (red light district)': 'Vice',
  'Red light district': 'Vice',
  'Gambling den': 'Vice',
  'Gambling halls': 'Vice',
  'Gambling district': 'Vice',
  'Fighting pits': 'Vice',
  'Colosseum/arena': 'Vice',
  'Gladiatorial school': 'Vice',
  'Contract killer': 'Underworld',
  "Assassins' guild": 'Underworld',
  'Kidnapping ring': 'Underworld',
  'Human trafficking network': 'Underworld',
  'Black market bazaar': 'Underworld',
  'Underground city': 'Underworld',
  "Thieves' guild (powerful)": 'Underworld',
});

// Lowercase index for tolerant identity resolution (instance names match the
// catalog exactly, but custom/legacy content may drift in case).
const IDENTITY_BY_LOWER = new Map(
  Object.entries(INSTITUTION_IDENTITY).map(([k, v]) => [k.toLowerCase(), v]),
);

/**
 * The authored one-liner for an institution, or null when none is authored
 * (custom / DM institutions honestly render no line). Matches by exact name,
 * then case-insensitively.
 * @param {InstLike | null | undefined} inst
 * @returns {string | null}
 */
export function identityForInstitution(inst) {
  const name = inst && typeof inst.name === 'string' ? inst.name : '';
  if (!name) return null;
  if (Object.prototype.hasOwnProperty.call(INSTITUTION_IDENTITY, name)) {
    return INSTITUTION_IDENTITY[name];
  }
  return IDENTITY_BY_LOWER.get(name.toLowerCase()) ?? null;
}

/**
 * The identity-badge label for an institution: an explicit override, else the
 * catalog group (instance.category), else the priorityCategory, else a
 * neutral fallback. Always a non-empty string.
 * @param {InstLike | null | undefined} inst
 * @returns {string}
 */
export function badgeForInstitution(inst) {
  const name = inst && typeof inst.name === 'string' ? inst.name : '';
  if (name && Object.prototype.hasOwnProperty.call(INSTITUTION_BADGE_OVERRIDES, name)) {
    return INSTITUTION_BADGE_OVERRIDES[name];
  }
  const group = inst && typeof inst.category === 'string' ? inst.category : '';
  if (group && Object.prototype.hasOwnProperty.call(BADGE_BY_GROUP, group)) {
    return BADGE_BY_GROUP[group];
  }
  const pc = inst && typeof inst.priorityCategory === 'string' ? inst.priorityCategory : '';
  /** @type {Record<string, string>} */
  const byPc = {
    government: 'Governance', religion: 'Faith', criminal: 'Underworld',
    infrastructure: 'Infrastructure', economy: 'Commerce', crafts: 'Craft',
    magic: 'Arcane', defense: 'Defense', military: 'Martial',
    adventuring: 'Adventuring', entertainment: 'Leisure', exotic: 'Exotic',
  };
  return byPc[pc] || 'Institution';
}
