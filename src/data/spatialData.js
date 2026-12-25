// spatialData.js — extracted from bundle

// Shared phrases hoisted once (train EM-T14's worker buy-back, judgment 191): each is spelled here and referenced below; the exported tables are byte-identical.
const ADVANCED_WATER_INFRASTRUCTURE = "Advanced water infrastructure";
const ADVENTURERS_CHARTER_HALL = "Adventurers' charter hall";
const AIRSHIP_DOCKING_HIGH_MAGIC = "Airship docking (high magic)";
const AQUEDUCT_OR_WATER_SYSTEM = "Aqueduct or water system";
const CATHEDRAL_10_000_ONLY = "Cathedral (10,000+ only)";
const CITY_WALLS_AND_GATES = "City walls and gates";
const COMMON_GRAZING_LAND = "Common grazing land";
const CRAFT_GUILDS_30_80 = "Craft guilds (30-80)";
const CRAFT_GUILDS_5_15 = "Craft guilds (5-15)";
const DISTRICT_MARKETS_5_10 = "District markets (5-10)";
const DOCKS_PORT_FACILITIES = "Docks/port facilities";
const MASSIVE_WALLS_AND_FORTIFICATIONS = "Massive walls and fortifications";
const MERCHANT_GUILDS_15_40 = "Merchant guilds (15-40)";
const MERCHANT_GUILDS_3_8 = "Merchant guilds (3-8)";
const MONASTERY_OR_FRIARY = "Monastery or friary";
const MULTIPLE_ADVENTURERS_GUILDS = "Multiple adventurers' guilds";
const MULTIPLE_COURT_BUILDINGS = "Multiple court buildings";
const MULTIPLE_CRIMINAL_FACTIONS = "Multiple criminal factions";
const MULTIPLE_MARKET_SQUARES = "Multiple market squares";
const MULTIPLE_MONASTERIES = "Multiple monasteries";
const MULTIPLE_WATER_SOURCES = "Multiple water sources";
const PARISH_CHURCHES_10_30 = "Parish churches (10-30)";
const PARISH_CHURCHES_2_5 = "Parish churches (2-5)";
const PARISH_CHURCHES_50_100 = "Parish churches (50-100+)";
const PROFESSIONAL_CITY_WATCH = "Professional city watch";
const SMUGGLING_OPERATION = "Smuggling operation";
const SUBSISTENCE_FARMING = "Subsistence farming";
const TELEPORTATION_CIRCLE = "Teleportation circle";
const THIEVES_GUILD_CHAPTER = "Thieves' guild chapter";
const THIEVES_GUILD_POWERFUL = "Thieves' guild (powerful)";
const WAREHOUSE_DISTRICT = "Warehouse district";

export const INSTITUTION_SPATIAL = [
  {
    institution: "Major port",
    requiredAccess: ["port"],
    reason: "A major port needs the sea, or deep water along the coast.",
    note: "A river settlement can have docks but not a major seaport."
  },
  {
    institution: "Navy (if coastal)",
    requiredAccess: ["port"],
    reason: "A navy needs the sea. A place on a river can keep patrol boats, but they are not a navy."
  },
  {
    institution: DOCKS_PORT_FACILITIES,
    requiredAccess: ["port", "river"],
    exception: AIRSHIP_DOCKING_HIGH_MAGIC,
    reason: "Docks need the sea or a river that ships can use."
  },
  {
    institution: "Fishmonger",
    requiredAccess: ["port", "river", "crossroads", "road"],
    reason: "A fishmonger needs fresh fish, from the coast, from a river or brought in by trade."
  }
];

// Non-institution evidence intentionally named by a gate. Keep this list
// explicit and tiny so catalog typos cannot masquerade as "derived" features.
export const GATE_DERIVED_REQUIREMENTS = Object.freeze([
  "Managed forest",
]);

export const GATE_FEATURES = {
  "Gates (if walled)": {
    suggestionOnly: true,
    requires: ["Town walls", CITY_WALLS_AND_GATES, MASSIVE_WALLS_AND_FORTIFICATIONS],
    reason: "Gates go in a wall, and the wall has to be there first."
  },
  Citadel: {
    // 'Town walls' added 2026-09-30: a castle town's citadel stands inside town walls, and
    // without it every town citadel the registry now rolls was deleted as unsupported.
    requires: ["Town walls", CITY_WALLS_AND_GATES, MASSIVE_WALLS_AND_FORTIFICATIONS],
    reason: "The inner fortress needs outer defences around it."
  },
  Garrison: {
    reason: "A garrison provides its own quarters and replaces the citizen militia."
  },
  "Navy (if coastal)": {
    requires: [DOCKS_PORT_FACILITIES],
    requiresAccess: ["port"],
    reason: "A navy needs a port to sail from. A river militia is not a navy.",
    accessViolationReason: "A navy requires coastal or ocean access. This settlement is landlocked. It can have river patrols but not a navy."
  },
  "Multiple garrisons": {
    minTier: "city",
    requires: ["Garrison", "Barracks", PROFESSIONAL_CITY_WATCH],
    reason: "Only a city has the people and the money for several garrisons."
  },
  [PROFESSIONAL_CITY_WATCH]: {
    minTier: "city",
    requires: ["Garrison", "Barracks", "Town watch"],
    reason: "Hundreds of professional guards grow out of a smaller force."
  },
  "Mercenary quarter": {
    minTier: "city",
    requires: ["Hireling hall"],
    reason: "A mercenary quarter needs a military presence and a constant demand for hired swords."
  },
  [AQUEDUCT_OR_WATER_SYSTEM]: {
    minTier: "city",
    reason: "A water system costs so much that only a crowded city builds one."
  },
  [ADVANCED_WATER_INFRASTRUCTURE]: {
    minTier: "metropolis",
    reason: "Only a metropolis has the people and the means to pipe water all over the city."
  },
  "Sewage system": {
    minTier: "city",
    requires: [AQUEDUCT_OR_WATER_SYSTEM, ADVANCED_WATER_INFRASTRUCTURE, MULTIPLE_WATER_SOURCES],
    reason: "Sewers have to be flushed, and that takes a good water supply."
  },
  Tanners: {
    requires: ["Water source", MULTIPLE_WATER_SOURCES, AQUEDUCT_OR_WATER_SYSTEM],
    reason: "Tanning takes a great deal of water."
  },
  "Market square": {
    minTier: "village",
    reason: "In a village the market square is the cleared ground where the weekly market meets. A town has a proper paved square, with a charter."
  },
  "Weekly market": {
    minTier: "village",
    requires: ["Market square", COMMON_GRAZING_LAND],
    reason: "A weekly market has to have a square or a common to stand on."
  },
  [MULTIPLE_MARKET_SQUARES]: {
    minTier: "city",
    requires: ["Market square", "Daily markets"],
    reason: "Only a city has trade enough for several market squares."
  },
  "Daily markets": {
    minTier: "city",
    requires: ["Market square", "Weekly market"],
    reason: "Daily trading needs a good number of merchants living in the place."
  },
  [DISTRICT_MARKETS_5_10]: {
    minTier: "metropolis",
    requires: [MULTIPLE_MARKET_SQUARES, "Daily markets"],
    reason: "District markets for single trades grow up once a city has general markets in several places."
  },
  [MERCHANT_GUILDS_3_8]: {
    minTier: "town",
    requires: ["Weekly market", "Annual fair", "Market square"],
    reason: "Merchants form guilds where there is regular trade."
  },
  [MERCHANT_GUILDS_15_40]: {
    minTier: "city",
    requires: [MERCHANT_GUILDS_3_8, "Daily markets"],
    reason: "So many guilds grow up only around daily trading and an old merchant class."
  },
  "Merchant guilds (50-100+)": {
    minTier: "metropolis",
    requires: [MERCHANT_GUILDS_15_40, DISTRICT_MARKETS_5_10],
    reason: "Only the trade of a metropolis keeps this many guilds going."
  },
  [WAREHOUSE_DISTRICT]: {
    minTier: "city",
    requires: ["Daily markets", DOCKS_PORT_FACILITIES, "Market square"],
    reason: "Goods are stored in bulk only where busy markets or a port bring them in."
  },
  "International trade center": {
    minTier: "metropolis",
    requires: [WAREHOUSE_DISTRICT, "Banking houses"],
    reason: "Trade with the whole world needs banks, and a port or long roads overland."
  },
  [DOCKS_PORT_FACILITIES]: {
    requiresAccess: ["port", "river"],
    reason: "Ships can only come in from the sea or up a navigable river.",
    accessViolationReason: "Docks require water access. This settlement has no river or coastal access."
  },
  "Major port": {
    requiresAccess: ["port"],
    requires: [DOCKS_PORT_FACILITIES],
    reason: "A major port needs the sea, and docks to begin with.",
    accessViolationReason: "A major port requires coastal ocean access. River docks serve river trade only. They cannot become a major port."
  },
  "Money changers": {
    minTier: "town",
    requires: ["Weekly market", "Annual fair", "Market square"],
    reason: "Changing money is a living only where merchants come through regularly."
  },
  "Banking houses": {
    minTier: "city",
    requires: ["Money changers", MERCHANT_GUILDS_3_8, MERCHANT_GUILDS_15_40],
    reason: "Banks grow out of money changing and the business of merchants."
  },
  "Banking district": {
    minTier: "metropolis",
    requires: ["Banking houses"],
    reason: "It takes an enormous amount of trade to keep so many banks going."
  },
  "Priest (resident)": {
    minTier: "hamlet",
    reason: "Only a place of some size can keep a priest of its own."
  },
  "Parish church": {
    minTier: "village",
    reason: "A village has a congregation of its own by law. Hamlets share a priest who travels round."
  },
  [PARISH_CHURCHES_2_5]: {
    minTier: "town",
    requires: ["Parish church", "Priest (resident)"],
    reason: "Only a town has people enough for more than one congregation."
  },
  [PARISH_CHURCHES_10_30]: {
    minTier: "city",
    requires: [PARISH_CHURCHES_2_5],
    reason: "Only a city has people enough to fill this many of them."
  },
  [PARISH_CHURCHES_50_100]: {
    minTier: "metropolis",
    requires: [PARISH_CHURCHES_10_30],
    reason: "It takes tens of thousands of people to fill this many of them."
  },
  [MONASTERY_OR_FRIARY]: {
    minTier: "village",
    reason: "A monastery needs enough people living around it to support it."
  },
  [MULTIPLE_MONASTERIES]: {
    minTier: "city",
    requires: [MONASTERY_OR_FRIARY],
    reason: "Only a city has the people and the money for several religious houses."
  },
  "Major monasteries (5-10)": {
    minTier: "metropolis",
    requires: [MULTIPLE_MONASTERIES],
    reason: "Only a metropolis can support this many great religious houses."
  },
  "Small hospital": {
    requires: ["Parish church", MONASTERY_OR_FRIARY, "Priest (resident)"],
    reason: "Hospitals are run by religious orders as acts of charity."
  },
  "Major hospital": {
    minTier: "city",
    requires: [CATHEDRAL_10_000_ONLY, MULTIPLE_MONASTERIES, PARISH_CHURCHES_2_5],
    reason: "A hospital this size is paid for by several religious orders together."
  },
  "Hospital network": {
    minTier: "metropolis",
    requires: ["Major hospital", "Great cathedral", MULTIPLE_MONASTERIES],
    reason: "A network of hospitals needs a cathedral to direct it and several orders to staff it."
  },
  [CATHEDRAL_10_000_ONLY]: {
    minTier: "city",
    requires: [PARISH_CHURCHES_2_5, PARISH_CHURCHES_10_30],
    reason: "A bishop's seat needs 10,000 people or more, and congregations that are already established."
  },
  "Great cathedral": {
    minTier: "metropolis",
    requires: [CATHEDRAL_10_000_ONLY, PARISH_CHURCHES_10_30, PARISH_CHURCHES_50_100],
    reason: "Building on this scale takes the money and the people of a metropolis, and a faith with deep roots there."
  },
  "Great library": {
    minTier: "city",
    requires: ["Sage's quarter", CATHEDRAL_10_000_ONLY, MULTIPLE_MONASTERIES],
    reason: "It takes rich patrons, of the faith or of the city, to buy a great collection."
  },
  "Sage's quarter": {
    minTier: "city",
    requires: ["Great library", "Bardic college"],
    reason: "Scholars settle where there is somewhere to study already."
  },
  "Bardic college": {
    minTier: "city",
    requires: ["Theaters", "Great library"],
    reason: "Bards are formally taught only where the arts are already at home."
  },
  "Town hall": {
    minTier: "town",
    reason: "A place needs a town hall once it is the size of a town."
  },
  "City hall": {
    minTier: "city",
    reason: "A city hall is for running a whole city."
  },
  Courthouse: {
    minTier: "town",
    requires: ["Town hall", "Mayor and council", "Village reeve"],
    reason: "A court needs somebody with the authority to enforce its judgements."
  },
  [MULTIPLE_COURT_BUILDINGS]: {
    minTier: "city",
    requires: ["Courthouse", "City hall"],
    reason: "Only a large city has enough lawsuits to fill several courts."
  },
  "Large prison": {
    requires: ["Courthouse", "City hall"],
    reason: "It takes working courts to lock up this many people."
  },
  "Massive prison": {
    minTier: "metropolis",
    requires: ["Large prison", MULTIPLE_COURT_BUILDINGS],
    reason: "Only the courts of a metropolis could fill a prison this size."
  },
  "Palace/government complex": {
    minTier: "metropolis",
    reason: "A palace like this takes the wealth of a metropolis and centuries of government."
  },
  [CRAFT_GUILDS_5_15]: {
    minTier: "town",
    requires: ["Weekly market", "Market square"],
    reason: "Craftsmen form guilds where there is regular trade."
  },
  [CRAFT_GUILDS_30_80]: {
    minTier: "city",
    requires: [CRAFT_GUILDS_5_15, "Daily markets"],
    reason: "This many guilds grow out of a few that have been there for a long time."
  },
  "Craft guilds (100-150+)": {
    minTier: "metropolis",
    requires: [CRAFT_GUILDS_30_80],
    reason: "Only a metropolis has people enough for every trade there is."
  },
  "Specialized metalworkers": {
    requires: ["Blacksmiths (3-10)", CRAFT_GUILDS_30_80, CRAFT_GUILDS_5_15],
    reason: "Specialists appear where metal has been worked for a long time."
  },
  "Printing house": {
    minTier: "town",
    requires: ["Great library", CRAFT_GUILDS_30_80, CRAFT_GUILDS_5_15],
    reason: "A printer needs paper, skilled hands and customers who can read."
  },
  Glassmakers: {
    minTier: "city",
    requires: [CRAFT_GUILDS_30_80, CRAFT_GUILDS_5_15],
    reason: "Few people know how to make glass, and it takes very hot kilns."
  },
  Mill: {
    minTier: "village",
    requires: ["Farmland", SUBSISTENCE_FARMING, "Market square", "Weekly market"],
    reason: "A miller needs grain, from nearby farmland or from a market."
  },
  "Mills (2-5)": {
    minTier: "town",
    requires: ["Mill", "Market square"],
    reason: "It takes a steady supply of grain to keep several mills turning."
  },
  "Weavers/Textile workers": {
    requires: ["Farmland", SUBSISTENCE_FARMING, "Weekly market", "Market square"],
    reason: "Weavers need wool or flax, from farms nearby or from a market."
  },
  Sawmill: {
    requiresAny: [
      "Market square",
      "Weekly market",
      DOCKS_PORT_FACILITIES,
      MERCHANT_GUILDS_3_8,
      "Managed forest",
      "Farmland",
      SUBSISTENCE_FARMING,
      COMMON_GRAZING_LAND
    ],
    reason: "A sawmill needs timber, cut nearby or bought in bulk."
  },
  Theaters: {
    // town since 2026-09-30: the urban band lets a prosperous town keep a small playhouse
    // (the registry rolls it at 0.15 there); the gate floor may not sit above the catalog.
    minTier: "town",
    reason: "Professional players need an audience with money and a taste for plays."
  },
  "Multiple theaters": {
    minTier: "metropolis",
    requires: ["Theaters"],
    reason: "It takes an enormous number of people to fill so many seats."
  },
  "Opera house": {
    minTier: "metropolis",
    requires: ["Multiple theaters", "Bardic college"],
    reason: "Opera needs very rich patrons and a long training in music."
  },
  "Colosseum/arena": {
    minTier: "metropolis",
    // The gladiatorial school "feeds the arena circuit" (its own row) and the subsumption pass
    // absorbs fighting pits into it, so a school must satisfy the arena on its own.
    requires: ["Fighting pits", "Gladiatorial school"],
    reason: "An arena like this is enormously expensive, and only a great crowd fills it."
  },
  "Gambling district": {
    minTier: "metropolis",
    requires: ["Gambling halls", "Gambling den"],
    reason: "A gambling district grows up around gambling houses that are there already."
  },
  "Gambling halls": {
    minTier: "city",
    requires: ["Gambling den", "Ale house"],
    reason: "Gambling halls grow out of smaller games in back rooms."
  },
  "Street gang": {
    minTier: "town",
    reason: "A gang needs a crowded place before it can hold a territory."
  },
  [THIEVES_GUILD_CHAPTER]: {
    minTier: "city",
    requires: ["Street gang", "Black market", "Gambling den", "Front businesses"],
    reason: "There has to be crime already before anyone can organize it."
  },
  [THIEVES_GUILD_POWERFUL]: {
    minTier: "metropolis",
    requires: [THIEVES_GUILD_CHAPTER, MULTIPLE_CRIMINAL_FACTIONS, "Black market"],
    reason: "A guild this powerful grows out of crime that is already well organized."
  },
  [MULTIPLE_CRIMINAL_FACTIONS]: {
    minTier: "city",
    requires: ["Street gang", THIEVES_GUILD_CHAPTER, SMUGGLING_OPERATION],
    reason: "Only a city has people enough for several criminal organizations to compete over."
  },
  "Black market bazaar": {
    minTier: "city",
    requires: ["Black market", MULTIPLE_CRIMINAL_FACTIONS, "Underground city"],
    reason: "Only a great many criminals, with places to hide, can keep an illegal market this large."
  },
  "Underground city": {
    minTier: "city",
    reason: "Tunnels like these lie under old cities with a great many people."
  },
  "Assassins' guild": {
    minTier: "metropolis",
    requires: [THIEVES_GUILD_POWERFUL, "Underground city"],
    reason: "Killing for hire needs a metropolis, or work from the whole region."
  },
  [SMUGGLING_OPERATION]: {
    minTier: "town",
    reason: "Smugglers need enough honest trade to hide their goods in."
  },
  "Smuggling network": {
    minTier: "city",
    requires: [SMUGGLING_OPERATION, WAREHOUSE_DISTRICT],
    reason: "A smuggling network grows from an established operation with places to store its goods. A port helps, but overland networks do without one."
  },
  "Front businesses": {
    minTier: "town",
    requires: ["Street gang", "Gambling den", "Black market"],
    reason: "A front business needs a crime to hide."
  },
  [ADVENTURERS_CHARTER_HALL]: {
    minTier: "hamlet",
    reason: "A charter hall works under a regional authority, and even a small settlement can have one, above all on a dangerous frontier."
  },
  [MULTIPLE_ADVENTURERS_GUILDS]: {
    minTier: "city",
    requires: [ADVENTURERS_CHARTER_HALL],
    reason: "Competing guilds need the adventuring trade of a city."
  },
  "Dungeon delving supply district": {
    minTier: "city",
    requires: [ADVENTURERS_CHARTER_HALL, MULTIPLE_ADVENTURERS_GUILDS],
    reason: "Shops for adventurers' gear open where adventurers gather."
  },
  "Traveling hedge wizard": {
    minTier: "thorp",
    reason: "A travelling wizard calls wherever there are people enough to pay."
  },
  "Hedge wizard": {
    minTier: "village",
    reason: "A place smaller than a village cannot keep a hedge wizard of its own."
  },
  "Wizard's tower": {
    minTier: "town",
    reason: "A wizard who keeps a tower arranges their own supplies."
  },
  "Alchemist shop": {
    minTier: "town",
    requires: ["Weekly market", "Market square"],
    reason: "An alchemist buys ingredients from regular trade."
  },
  "Scroll scribe": {
    minTier: "town",
    requires: ["Wizard's tower", "Hedge wizard", "Alchemist shop"],
    reason: "Scrolls have to be made under the eye of someone who practises magic."
  },
  "Enchanter's shop": {
    minTier: "city",
    requires: ["Wizard's tower", "Alchemist shop"],
    reason: "Enchanters settle where magic is already a trade."
  },
  "Mages' guild": {
    // town since 2026-09-30: a chapter needs 2,000+ people (its row's minPopulation), which
    // the larger towns reach; the gate floor may not sit above the catalog.
    minTier: "town",
    requires: ["Wizard's tower"],
    reason: "Mages form a guild only where some are already at work."
  },
  "Academy of magic": {
    minTier: "city",
    requires: ["Mages' guild", "Mages' district"],
    reason: "A school of magic grows out of a guild and the district around it."
  },
  "Mages' district": {
    minTier: "city",
    requires: ["Wizard's tower", "Mages' guild"],
    reason: "A mages' district is where many mages and their guild have settled."
  },
  [TELEPORTATION_CIRCLE]: {
    minTier: "town",
    reason: "A permanent circle takes a great deal of magic, and 18,250 in gold."
  },
  "Golem workforce": {
    minTier: "city",
    requires: ["Academy of magic", "Mages' guild"],
    reason: "Golems need masters of high magic to build them, and someone to answer for them."
  },
  "Undead labor": {
    minTier: "city",
    requires: ["Mages' guild", "Academy of magic"],
    reason: "The undead can only be put to work where there are enough mages to keep them under control."
  },
  "Dream parlors (high magic)": {
    minTier: "metropolis",
    requires: ["Mages' district", "Academy of magic"],
    reason: "Dream parlours need powerful casters and the custom of a metropolis."
  },
  [AIRSHIP_DOCKING_HIGH_MAGIC]: {
    minTier: "metropolis",
    requires: ["Mages' guild", "Academy of magic"],
    reason: "Without a mages' guild or academy there is nobody to keep up an airship's mooring fields or hold off the weather."
  },
  "Message network (high magic)": {
    minTier: "metropolis",
    requires: ["Mages' guild", "Banking houses"],
    reason: "Speaking Stones need somebody to run the network, and each station costs from 250 to 10,000 in gold."
  },
  "Planar embassy": {
    minTier: "metropolis",
    requires: [TELEPORTATION_CIRCLE],
    reason: "An embassy from another plane needs a permanent teleportation circle to keep it in touch."
  },
  "Planar traders": {
    minTier: "metropolis",
    requires: [TELEPORTATION_CIRCLE],
    reason: "Goods from other planes come in through a permanent teleportation circle, and there is no other way."
  },
  "Dragon resident": {
    minTier: "metropolis",
    reason: "Only the largest and richest cities can bargain with a dragon, or survive one."
  }
};


// GOVERNMENT_INSTITUTIONS — valid government institutions by settlement type
export const GOVERNMENT_INSTITUTIONS = {
  government: [
    "Head-of-household consensus",
    "Informal elder consensus",
    "Village reeve",
    "Lord's steward",
    "Lord's appointee",
    "Mayor and council",
    "Guild governance",
    "Guild consortium",
    "Noble governor",
    "Merchant oligarchy",
    "Democratic assembly",
    "City-state government",
    "Royal seat"
  ],
  marketScale: [
    "Weekly market",
    "Daily markets",
    DISTRICT_MARKETS_5_10
  ],
  criminalPower: [
    THIEVES_GUILD_CHAPTER,
    THIEVES_GUILD_POWERFUL,
    MULTIPLE_CRIMINAL_FACTIONS
  ],
  defenseLevel: [
    "Town walls",
    CITY_WALLS_AND_GATES,
    MASSIVE_WALLS_AND_FORTIFICATIONS
  ]
};
