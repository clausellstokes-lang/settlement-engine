/**
 * data/cultureProfiles.js — the canonical meaning of the generator's culture dial.
 *
 * A culture choice must do more than swap personal-name lists. Each profile
 * materializes a bounded fantasy design grammar for civic organization, built
 * form, exchange, foodways, sacred life, defense, and ordinary social texture.
 * Those dimensions are presentation context plus modest institution
 * likelihoods, not a claim to simulate a whole society or to say that a real
 * historical culture was uniform. The generated identity is one local
 * expression of a broad inspiration family, and the settlement's other inputs
 * (terrain, route, institutions, stress, and player overrides) remain
 * authoritative.
 *
 * Two consumers use this module:
 *   - generation materializes a seed-stable culturalIdentity and applies small
 *     institution-probability biases;
 *   - dossier/AI surfaces read the same identity instead of maintaining a
 *     second, stereotype-prone culture paragraph table.
 *
 * Pure and headless. No generator, store, or React dependency.
 */
import { textOf } from '../domain/facts/textOf.js';
import { declarationAdmits, declarationOf } from '../domain/facts/factVocabulary.js';

const freezeList = (values) => Object.freeze([...values]);

/**
 * @param {object} profile
 * @returns {Readonly<object>}
 */
const profile = (profile) => Object.freeze({
  ...profile,
  builtForm: freezeList(profile.builtForm),
  civicPattern: freezeList(profile.civicPattern),
  exchangePattern: freezeList(profile.exchangePattern),
  foodways: freezeList(profile.foodways),
  sacredLife: freezeList(profile.sacredLife),
  defensePattern: freezeList(profile.defensePattern),
  socialTexture: freezeList(profile.socialTexture),
  architecturalDetails: freezeList(profile.architecturalDetails),
  institutionBias: Object.freeze({
    categories: Object.freeze({ ...(profile.institutionBias?.categories || {}) }),
    keywords: Object.freeze({ ...(profile.institutionBias?.keywords || {}) }),
  }),
});

/**
 * These are broad fantasy inspiration families, kept under the existing stable
 * config keys for save compatibility. Text emphasizes institutions and material
 * conditions rather than assigning personality traits to whole peoples.
 *
 * A `defensePattern` line is drawn in resolveConfig, before any institution exists, so it
 * cannot see the roster. Each line therefore names no garrison, soldiers or walls as present:
 * it says what the tradition does as a place grows (lane DEFENSE-2, 2026-11-03;
 * pinned by tests/domain/defenseRosterLines.test.js).
 */
export const CULTURE_PROFILES = Object.freeze({
  germanic: profile({
    key: 'germanic',
    label: 'Germanic-inspired',
    scope: 'Towns of timber and stone, run by guilds and estates.',
    builtForm: [
      'Timber-framed houses stand round a central green, and only the larger halls are stone.',
      'Farmsteads and craft yards are packed close round a hall, a church, or a fortified manor.',
    ],
    civicPattern: [
      'Household heads, landowners, and the crafts settle between them who decides what, by old custom.',
      { text: 'A lordly court runs the place together with guild officers and people sworn in from each neighbourhood.', needs: ['ruler: lord'] },
    ],
    exchangePattern: [
      'The guilds set the rules for what is made, and much of it is sold at fairs.',
      'What the farms grow reaches the workshops as dues, in pedlars\' packs, and through the merchants.',
    ],
    foodways: [
      'Meals are grain, orchard fruit, preserved meat, and dairy, with ale to drink.',
      'An ordinary meal is rye or barley bread, pottage, smoked food, and whatever the livestock give that season.',
    ],
    sacredLife: [
      { text: 'Alongside the parish feasts there are household customs, saints, oath sites, and seasonal rites.', needs: ['institution: temple'] },
      { text: 'The holy days are public, but people still go to their own wells, groves, and family memorials.', needs: ['institution: temple'] },
    ],
    defensePattern: [
      'Defence starts with earthworks and timber palisades. Gated stone comes later, once there is the money for it and the need.',
      'Households are expected to turn out when called; a standing force comes only as a place grows.',
    ],
    socialTexture: [
      'A person owes duties to household, guild, parish, and estate all at once, and is owed some in return.',
      'In everyday disputes a good name in the craft and an old right count for almost as much as rank.',
    ],
    architecturalDetails: [
      'half-timbered upper floors lean out over the busier lanes',
      { text: 'the older wards have steep roofs, carved lintels, and craft yards shut in behind them', needs: ['tier: ≥ town'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS)
      'one broad street leads up through the middle to the hall',
    ],
    institutionBias: {
      categories: { Crafts: 1.12, Economy: 1.05 },
      keywords: { guild: 1.12, hall: 1.08, smith: 1.08, brewery: 1.06 },
    },
  }),

  latin: profile({
    key: 'latin',
    label: 'Latin-inspired',
    scope: 'Stone towns built round civic squares, run by patrons and lawyers.',
    builtForm: [
      'Stone houses with tiled roofs and courtyards face the public squares and processional streets.',
      { text: 'The close-built lanes open onto arcades, fountains, markets, and old monuments put to new use.', needs: ['market'] },
    ],
    civicPattern: [
      { text: 'Councils, magistrates, patrons, and corporations try to outdo one another with offices, charters, and public works.', needs: ['court', 'court sits'] }, // BAR6-CULTURE (B4): declares what it presumes; read at print (pdf/lib/cultureOnPage.js ruling (iii))
      'Most people in office have a patron behind them, and paying for something public is a known way to gain influence.',
    ],
    exchangePattern: [
      'Long-distance trade runs on written contracts, warehousing, tolls, and sealed papers.',
      { text: 'Farm goods, workshop goods, and cargoes all come to market, where they are written down and taxed.', needs: ['market', 'navigable'] },
    ],
    foodways: [
      'Bread, pulses, garden produce, oil or rendered fat, wine, and preserved fish are everyday food.',
      { text: 'Food is sold at the market, and meals are eaten together.', needs: ['market'] }, // BAR2-PLACES (the chair's ruling (PL1), 2026-11-15): no oven house is claimed (the vocabulary names none); was "Public ovens, market vendors, and ..." // W2-FIX-DATA-HISTORY item B (CENSUS-2 kind c): the vendors are the market's (domain/foodways.js :: MARKET_WORDS), so a place with none, and the neighbourhoods a thorp lacks, never read it; was "neighborhood vendors"
    ],
    sacredLife: [
      { text: 'Shrines, confraternities, and priesthoods each have their days in the public calendar, and their processions.', needs: ['institution: temple'] },
      'The same festivals and memorials are kept at home and in public, and a patron often pays.',
    ],
    defensePattern: [
      'Where a place can pay for them, stone defences, watch posts, and road gates are maintained out of the public purse.',
      { text: 'Paid guards stand beside a levy called up by district and by patron.', needs: ['militia', 'guardPresence'] },
    ],
    socialTexture: [
      'Standing comes from family, office, a good patron, the law, and what a person has done for the public.',
      'Politics is argued out in the squares and courts, though a patron has often settled the matter beforehand.',
    ],
    architecturalDetails: [
      { text: 'market arcades run round the principal square', needs: ['market', 'tier: ≥ village'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS)
      { text: 'houses with tiled roofs and closed courtyards line the stone streets', needs: ['tier: ≥ town'] }, // W2-FIX-DATA-2 item 4: stone streets are a town's
      { text: 'old columns have been built into the steps and fountains at the centre', needs: ['tier: ≥ village'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS)
    ],
    institutionBias: {
      categories: { Government: 1.08, Economy: 1.06, Infrastructure: 1.05 },
      keywords: { council: 1.1, court: 1.08, bath: 1.12, market: 1.06 },
    },
  }),

  celtic: profile({
    key: 'celtic',
    label: 'Celtic-inspired',
    scope: 'Kin districts and open assemblies, with pasture and earthworks around them.',
    builtForm: [
      'The older compounds are round or oval and the later halls square-built, with lanes winding between them.',
      'What began as scattered houses has filled in round an assembly green, a defended height, or a sacred enclosure.',
    ],
    civicPattern: [
      'Power is split between the kin groups and an assembly, held together by oaths and by learned mediators.',
      'A leader gets as far by hospitality, fair judgement, and keeping allies as by holding office.',
    ],
    exchangePattern: [
      'Households are scattered, and meet at seasonal fairs to trade animals, metalwork, and gifts.',
      'Kin groups buy and sell, but they also pay tribute, foster one another\'s children, and owe each other favours.',
    ],
    foodways: [
      'Meals are oats or barley with dairy, meat from the cattle, fish, woodland food, and preserves in their season.',
      'The herds and the field grain decide what is eaten in each season.', // W2-FIX-DATA-HISTORY item B (ww-10, ww-345): the herds and the grain in the foodways reader's own source words (domain/foodways.js :: SOURCE_WORDS), so it stands only where both feed the place; was "Herding and mixed farming produce ..."
    ],
    sacredLife: [
      'People go to wells, groves, and sacred enclosures, each with its keeper, and keep their own rites at home.',
      { text: 'Sanctuaries, seasonal gatherings, and old local customs each have a say in how the rites are kept.', needs: ['institution: temple'] },
    ],
    defensePattern: [
      'Ditches and banks come first; heavier timber works follow only where a place can build and man them.',
      { text: 'A few experienced fighters make up the retinue, and war bands and kin levies gather round them.', needs: ['militia'] },
    ],
    socialTexture: [
      { text: 'What people owe their kin and neighbours is law here, and poets, judges, and mediators remember who owes what.', needs: ['court', 'court sits'] }, // BAR6-CULTURE (B4): declares what it presumes; read at print (pdf/lib/cultureOnPage.js ruling (iii))
      'A person of standing gives freely, keeps oaths, and can call out relatives and clients.',
    ],
    architecturalDetails: [
      'old round foundations and earth banks still show between the newer halls',
      'carved stone and timber markers stand where roads meet the assembly ground',
      'the houses follow the lie of the land',
    ],
    institutionBias: {
      categories: { Agriculture: 1.08, Religious: 1.05, Defense: 1.04 },
      keywords: { grove: 1.14, bard: 1.16, earthwork: 1.12, livestock: 1.06 },
    },
  }),

  arabic: profile({
    key: 'arabic',
    label: 'Arabic-inspired',
    scope: 'Courtyard houses, waterworks, endowed institutions and caravan trade.',
    builtForm: [
      'The houses open onto courtyards inside, and shaded lanes lead on to arcades, gardens, and water.',
      { text: 'Between the close-built stone houses are caravan yards, covered lanes, and planted courtyards.', excludes: ['crisis: threat'] }, // BAR6-CULTURE (B4): declares what it presumes; read at print (pdf/lib/cultureOnPage.js ruling (iii))
    ],
    civicPattern: [
      { text: 'The judges, the endowments, the leading households, and the great merchants run the place between them.', needs: ['court', 'court sits'] }, // BAR6-CULTURE (B4): declares what it presumes; read at print (pdf/lib/cultureOnPage.js ruling (iii))
      'People turn to the law, to an endowment, to a mediator they know, or to a patron at court.',
    ],
    exchangePattern: [
      { text: 'Caravans, brokers, and lenders keep the region\'s trade going, with warehousing and inspected weights.', excludes: ['crisis: threat'] }, // BAR6-CULTURE (B4): declares what it presumes; read at print (pdf/lib/cultureOnPage.js ruling (iii))
      'Merchants go into partnership, share news of the routes, and sell the workshops\' goods far away.',
    ],
    foodways: [
      'A meal is flatbread with grains, pulses, dairy, spices, dates or orchard fruit, and what the watered gardens give.',
      'Where water is short, or food will not keep, more has to come by caravan.',
    ],
    sacredLife: [
      { text: 'Prayers, schools, charities, neighbourhood shrines, and passing pilgrims make faith a part of every day.', needs: ['institution: school'], excludes: ['crisis: threat'] }, // BAR6-CULTURE (B4): declares what it presumes
      { text: 'The houses of the faith also teach, settle disputes, look after the water, and take in travellers.', needs: ['institution: temple'], excludes: ['crisis: threat'] }, // BAR6-CULTURE (B4): declares what it presumes
    ],
    defensePattern: [
      { text: 'Defence means guarded gates, towers, citadels, and a protected water supply.', needs: ['gate'] },
      { text: 'Each ward has its watch, backed by mounted patrols and household troops.', needs: ['watch'] },
    ],
    socialTexture: [
      'In any one courtyard people may be neighbours, kin, business partners, and parties to the same lawsuit.',
      'It pays to be known as a good host, to keep a contract, and to have someone who will mediate for you.',
    ],
    architecturalDetails: [
      { text: 'the market streets are shaded by arcades, with latticed windows above', needs: ['market', 'tier: ≥ village'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS)
      'through a courtyard gate you see planted beds and water',
      { text: 'covered lanes lead from one caravan court to the next through the merchant quarter', needs: ['market', 'tier: ≥ town'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS)
    ],
    institutionBias: {
      categories: { Economy: 1.1, Infrastructure: 1.08 },
      keywords: { caravan: 1.16, market: 1.08, water: 1.12, bath: 1.08, library: 1.06 },
    },
  }),

  norse: profile({
    key: 'norse',
    label: 'Norse-inspired',
    scope: 'Great halls and the sea, open assemblies, and a year planned around the hard season.',
    builtForm: [
      { text: 'Long halls, boat sheds, turf-roofed outbuildings, and timber yards face a landing or sheltered common.', needs: ['navigable'] },
      'The houses keep close to the hall and run along the best of the shore or the ridge.',
    ],
    civicPattern: [
      'Household leaders and law speakers bargain in the assembly, under a chieftain or a royal officer.',
      { text: 'A leader is judged by followers, ships, land, verdicts, and how much is given away in public.', needs: ['navigable'] },
    ],
    exchangePattern: [
      { text: 'People trade by sea, go on voyages in season, fish, keep animals, and carry their wealth with them.', needs: ['coast'] },
      'Trading is done in the halls until there is somewhere better for it.',
    ],
    foodways: [
      'Barley, dairy, hardy greens, and preserved fish or meat are usual, and more from the livestock in season.',
      'Every household smokes, dries, ferments, and stores food for the winter.',
    ],
    sacredLife: [
      'Rites are kept at home, at the oath sites, by the graves, on feast days, and in the sanctuaries.',
      'The say over the rites is shared by those who know them and the patrons who pay for them.',
    ],
    defensePattern: [
      'The crews are the first defence. Ringworks, earth banks, and beacons come where there are people to man them.',
      { text: 'A warrior following is kept all year, and the levy and the ships\' crews gather round it.', needs: ['navigable'] },
    ],
    socialTexture: [
      'What counts is the law, a household\'s good name, gifts given and returned, and a share in ships or land.',
      'In the hard season people remember who stored enough, who shared, and who kept their word.',
    ],
    architecturalDetails: [
      { text: 'long halls with carved roof beams fill the older quarter', needs: ['tier: ≥ town'] }, // W2-FIX-DATA-2 item 4: a quarter is a town's
      { text: 'turf-roofed houses and timber sheds crowd behind the waterfront', needs: ['navigable'] },
      { text: 'the assembly ground sits between the principal hall and the landing', needs: ['navigable'] },
    ],
    institutionBias: {
      categories: { Defense: 1.06, Crafts: 1.05 },
      keywords: { ship: 1.16, dock: 1.1, hall: 1.12, fish: 1.08, militia: 1.06 },
    },
  }),

  slavic: profile({
    key: 'slavic',
    label: 'Slavic-inspired',
    scope: 'Timber compounds and common land, between river and forest.',
    builtForm: [
      'Timber compounds, kitchen gardens, workshops, and communal greens spread along a riverbank or up a rise that is easy to defend.',
      'Farm lanes, yards, sheds, and newer streets have grown up round a tight old centre.',
    ],
    civicPattern: [
      'The assembly and the elders share power with the families that serve the court and the officers it sends.',
      'Land and work are shared by custom, and tribute, estate dues, and service at court are owed on top.',
    ],
    exchangePattern: [
      { text: 'Grain, wax, furs, and forest goods go by river or to the seasonal fairs.', needs: ['river', 'exports'], excludes: ['crisis: threat'] }, // BAR6-CULTURE (B4): declares what it presumes
      'People make things together and sell to travelling merchants. Guilds and warehouses come later.',
    ],
    foodways: [
      { text: 'Rye, millet, cabbage, and mushrooms are daily food, and so are river fish, dairy, and preserves from the forest.', needs: ['river'] },
      'Much of the harvest is pickled, fermented, or dried to last the winter.', // BAR2-PLACES (PL1): no shared oven claimed; was "..., drying, and shared ovens stretch ..."
    ],
    sacredLife: [
      { text: 'People go to temple or church, and also honour the ancestors and the springs, and keep the season\'s festivals and rites at home.', needs: ['institution: temple'] },
      'Some holy days are fixed by the calendar and some by the fields.',
    ],
    defensePattern: [
      { text: 'An attacker has the river, the ditches, and the palisade to get past, and then the fortified compounds.', needs: ['palisade', 'river'] },
      'A household levy is the common defence; a retinue stands beside it only where a lord can keep one.',
    ],
    socialTexture: [
      'Anyone who skips their share of the common work hears of it from the neighbours, the assembly, and the officers.',
      'With shared water and shared work in season, people have little private life.', // BAR2-PLACES-2 (PL1; the chair's grant PT3, vetoable by the owner): no oven house (the vocabulary names none), no bathhouse (its declaration could not be answered at the draw, where only the tier is known: the record held the line in 27 towns of the census's 720, 18 without a bathhouse; the exports' culture row refused it there and printed it in the 9 with one) and no wells (8 of 27 drink from an aqueduct); every town holds its water source (institutionalCatalog.js :: 'Water source', required). Was "Shared ovens, bathhouses, wells, and seasonal work …" with needs institution: bathhouse
    ],
    architecturalDetails: [
      'the older lanes have painted timber fronts and fenced gardens',
      { text: 'several household compounds share a green, a bathhouse, and a well', needs: ['institution: bathhouse'] },
      { text: 'old palisade lines and river stairs show where the edge used to be', needs: ['palisade', 'river', 'tier: ≥ town'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS)
    ],
    institutionBias: {
      categories: { Agriculture: 1.08, Infrastructure: 1.04 },
      keywords: { timber: 1.1, bath: 1.14, river: 1.08, granary: 1.08, communal: 1.08 },
    },
  }),

  east_asian: profile({
    key: 'east_asian',
    label: 'East-Asian-inspired',
    scope: 'Wards and courtyards, run by officials and old families.',
    builtForm: [
      'Each ward is laid out on straight streets, with shop houses, walled compounds, tiled roofs, and garden courts.',
      'One straight street runs to the administrative compound, with the wards laid out on either side.',
    ],
    civicPattern: [
      'Officials, lineages, neighbourhood heads, guilds, and landowners all decide things, and often the same things.',
      'Officials are examined or appointed, but households, temples, and merchants have authority of their own.',
    ],
    exchangePattern: [
      'Weights and prices are regulated, guilds act as brokers, and what moves by road or canal is written down.',
      'Merchant associations buy from the craft wards and the farms, and send the goods a long way.',
    ],
    foodways: [
      'The usual foods are rice or millet, wheat, soy or pulses, vegetables, and fish, with tea and pickles.',
      'Small garden plots are carefully watered, and much of what they give is fermented.', // W2-FIX-DATA-HISTORY item B (CENSUS-2 kinds a and c): no waterworks and no town presumed; was "Shared waterworks, fermentation, and intensive garden production structure urban food supply."
    ],
    sacredLife: [
      'There are temples, shrines, household rites, ancestors, philosophers, and rites of state, with none above the rest.',
      { text: 'The calendar has days for family memorials, neighbourhood festivals, pilgrimage, and the rites of government.', excludes: ['crisis: threat'] }, // BAR6-CULTURE (B4): declares what it presumes; read at print (pdf/lib/cultureOnPage.js ruling (iii))
    ],
    defensePattern: [
      'Where the state can pay for it, defence runs in depth: enclosed wards, controlled gates, stored grain, and drilled troops.',
      'Anyone who serves under arms, levied or paid, is enrolled by district.',
    ],
    socialTexture: [
      'A person may rank high by office, age, lineage, or guild, and lower by learning or neighbourhood duty.',
      'A dispute often goes to the family, the guild, or an official before it becomes public.',
    ],
    architecturalDetails: [
      'tiled roofs and closed courts stand in line along the main way',
      { text: 'shop fronts face the street, and behind the ward gates are planted courtyards', needs: ['tier: ≥ town'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS)
      { text: 'the main street ends at the administrative precinct', needs: ['tier: ≥ town'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS)
    ],
    institutionBias: {
      categories: { Government: 1.08, Infrastructure: 1.08, Crafts: 1.06 },
      keywords: { granary: 1.12, guild: 1.08, school: 1.08, canal: 1.12, garden: 1.08 },
    },
  }),

  mesoamerican: profile({
    key: 'mesoamerican',
    label: 'Mesoamerican-inspired',
    scope: 'A ritual plaza at the centre, tribute coming in, and waterworks and gardens around it.',
    builtForm: [
      { text: 'Houses and gardens spread out from a raised ceremonial precinct and a broad market plaza.', needs: ['market'] },
      'Crowded neighbourhoods are joined to the great plazas by causeways, terraces, and canals or reservoirs.',
    ],
    civicPattern: [
      'The ward leaders, the tribute officers, the priestly houses, the warrior societies, and the ruling families share power.',
      { text: 'The market and the neighbourhoods run their own affairs, but everyone owes labour and tribute.', needs: ['market'] },
    ],
    exchangePattern: [
      'Merchants and specialist crafts do the trading, and tribute is gathered in and shared out again.',
      'Food and fine goods travel on people\'s backs, along the causeways, and by canoe where there is water.',
    ],
    foodways: [
      'Maize, beans, and squash come first, then chillies, tomatoes, greens, cacao, and any fish or game there is.',
      // BAR6-CULTURE (LAW 6 rule 6d-fields, C113231): the fields are credited with feeding the town only where it grows grain; the
      // foodways composer keeps a culture sentence only where the sources it names feed the place (domain/foodways.js ::
      // SOURCE_WORDS), so the sentence names its grain. Was "Intensive plots, terraces, raised fields, and tribute redistribution
      // support dense populations." (a metropolis fed by its herds alone). VETOABLE wording (the owner's).
      // SEAM-CULTURE (2026-11-17, BRIEF-BAR6-SEAM item 5): the build guard's door read "intensive plots, terraces, and raised
      // fields" as a resource worked here (class `resource`) with nothing declared for it. No atom can answer it where the
      // line is chosen (`foodGenerator.js :: cultureFoodwaysOf` hands the facts only the tier, the roster and the config, so
      // `grain` reads unanswered and would refuse the line in every town); the grain the composer already keys it on says
      // the same thing, so the land-works words leave. Was "Maize and other grain from intensive plots, terraces, and raised
      // fields, with tribute redistribution, support dense populations." A DECLARED MOVE of the stored foodways line (B5).
      { text: 'So many people can be fed because maize and other grain are grown intensively and shared out through tribute.', needs: ['population: ≥ middling'] },
    ],
    sacredLife: [
      { text: 'Offerings are made at home and in the neighbourhood temples, and the calendar sets the pilgrimages and public rites.', needs: ['institution: temple'], excludes: ['crisis: threat'] }, // BAR6-CULTURE (B4): declares what it presumes
      'Those who keep the calendar say when the rites for the fields, the ruling house, and the people fall due.',
    ],
    defensePattern: [
      'The defence is made of terraces, causeways, guarded approaches, fortified heights, and military orders.',
      { text: 'Ward levies reinforce trained warrior societies and palace guards.', needs: ['militia', 'guardPresence'] },
    ],
    socialTexture: [
      'People are known by their ward, their craft, the tribute they owe, and any part they have in the rites.',
      'Everyone takes a turn at the common work and at the festivals.',
    ],
    architecturalDetails: [
      { text: 'a raised ceremonial precinct overlooks a broad and busy open plaza', needs: ['tier: ≥ town'] }, // W2-FIX-DATA-3 (REVIEW-W2A-3 #33): a precinct over a busy plaza is a town's (a thorp of twelve printed it)
      'terraces and plastered house platforms follow the rise and fall of the ground',
      { text: 'causeways and water channels divide one neighbourhood from the next', needs: ['tier: ≥ town'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS); BAR6-CULTURE (6a, C209939): neighbourhoods are a town's, was `tier: ≥ village`
    ],
    institutionBias: {
      categories: { Religious: 1.08, Economy: 1.07, Agriculture: 1.07 },
      keywords: { market: 1.1, temple: 1.1, garden: 1.08, causeway: 1.12, reservoir: 1.1 },
    },
  }),

  south_asian: profile({
    key: 'south_asian',
    label: 'South-Asian-inspired',
    scope: 'Temple tanks and bazaars, with a quarter for each trade and guilds to run them.',
    builtForm: [
      { text: 'Bazaars, shrines, tanks, and shaded arcades are packed in among courtyard houses, with a quarter for each trade.', needs: ['market'] },
      'The neighbourhoods lie round a large central compound, each with its wells and workshops.',
    ],
    civicPattern: [
      'Court officers, councils, merchant and craft corporations, religious endowments, and neighbourhood leaders all have a say.',
      'The assemblies and guilds bargain with the rulers over tax, water, rites, and who may do which work.',
    ],
    exchangePattern: [
      { text: 'Goods pass through bazaars, merchant houses, and craft corporations, on credit, by caravan or sea, and with the pilgrims.', needs: ['market'], excludes: ['crisis: threat'] }, // BAR6-CULTURE (B4): declares what it presumes
      'What the countryside grows is worked and sold on, each step by people who do nothing else.',
    ],
    foodways: [
      'Rice, wheat or millet is eaten with pulses, vegetables, dairy, oil, spices, and whatever fruit the region grows.',
      { text: 'Tanks hold the water, street kitchens cook, much food is preserved, and faith rules what may be eaten.', needs: ['tier: ≥ village'] }, // BAR6-CULTURE (LAW 6 rule 6a): a street's kitchens need a village's lanes
    ],
    sacredLife: [
      { text: 'Temples, monasteries, shrines, philosophers, and pilgrims are all found close together, and rites are kept at home too.', needs: ['institution: temple'], excludes: ['crisis: threat'] }, // BAR6-CULTURE (B4): declares what it presumes
      { text: 'The sanctuaries pay for festivals, feed people, teach, and look after the water, as well as holding the rites.', needs: ['institution: temple'] },
    ],
    defensePattern: [
      { text: 'The defence has gates, watch towers, fortified precincts, guarded water tanks, and yards for elephants or cavalry.', needs: ['gate'] },
      { text: 'Paid retainers and district levies each answer to a patron, who answers to someone higher.', needs: ['militia'] },
    ],
    socialTexture: [
      'A person belongs by trade, neighbourhood, household, guild, patron, or faith, and usually by several at once.',
      'People argue every day over water, the rank of a trade, who serves at the rites, and who owes whom.',
    ],
    architecturalDetails: [
      { text: 'shaded bazaar fronts face the tanks, the wells, and the neighbourhood shrines', needs: ['market', 'institution: temple', 'tier: ≥ town'] }, // BAR6-CULTURE (6a, B4): neighbourhoods are a town's; its small-place twin in CULTURE_LINE_SIBLINGS
      { text: 'carved stone and plastered courtyards stand among the workshop lanes', needs: ['market', 'tier: ≥ village'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS)
      { text: 'each trade has its quarter, built round a shared well or channel', needs: ['tier: ≥ town'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS)
    ],
    institutionBias: {
      categories: { Economy: 1.08, Religious: 1.06, Crafts: 1.08, Infrastructure: 1.06 },
      keywords: { market: 1.08, textile: 1.12, water: 1.1, temple: 1.08, caravan: 1.06 },
    },
  }),

  steppe: profile({
    key: 'steppe',
    label: 'Steppe-inspired',
    scope: 'Herds and caravans, part settled and part on the move, held together by clans.',
    builtForm: [
      'Halls, corrals, storehouses, and workshops stay up all year, beside ground kept for the seasonal camp.',
      'A fortified trade station or river town is a settled place in a wide country of people on the move.',
    ],
    civicPattern: [
      'Clan leaders, assemblies, war followings, trade brokers, and appointed governors bargain over who commands.',
      { text: 'Power goes to whoever has pasture, herds, fast riders, good marriages, and a hold on the caravan routes.', needs: ['livestock'], excludes: ['crisis: threat'] }, // BAR6-CULTURE (B4): declares what it presumes; read at print (pdf/lib/cultureOnPage.js ruling (iii))
    ],
    exchangePattern: [
      { text: 'Trade here is livestock, horses, felt, leather, and carrying, with tribute and caravan brokerage besides.', needs: ['livestock'], excludes: ['crisis: threat'] }, // BAR6-CULTURE (B4): declares what it presumes; read at print (pdf/lib/cultureOnPage.js ruling (iii))
      { text: 'At the seasonal markets the herding families trade for grain, metalwork, and textiles, and deal with officials.', needs: ['market', 'tier: ≥ town'] },
    ],
    foodways: [
      'The staples are meat, milk, fermented drinks, hardy vegetables, food that keeps on the road, and traded grain.',
      'The herds and their winter fodder matter as much for food as the harvest does.',
    ],
    sacredLife: [
      'Settled or on the move, people honour household, ancestors, sky, land, shrines, and faiths taken over from others.',
      'The great sanctuaries draw people together, but most rites travel with the household.',
    ],
    defensePattern: [
      { text: 'Riders patrol, signals call the muster, and earthworks and corrals shelter people and herds.', needs: ['militia', 'livestock'] }, // BAR6-CULTURE (B4): declares what it presumes
      { text: 'The standing guard is small and counts on riders coming in fast from the country around.', needs: ['guardPresence'] },
    ],
    socialTexture: [
      { text: 'People are ranked by clan, household, herd, allies, and followers, and by how they treat a guest.', needs: ['livestock'] }, // BAR6-CULTURE (B4): declares what it presumes; read at print (pdf/lib/cultureOnPage.js ruling (iii))
      'Many of the people who belong here live out in the open country and only come in from time to time.',
    ],
    architecturalDetails: [
      'the corrals and the open assembly ground take up as much room as the halls',
      // SEAM-CULTURE (2026-11-17, BRIEF-BAR6-SEAM item 4: the table's row 120, whose reason no gate bore out): the caravan
      // yards are kept for traffic that reaches the place, so the row declares a route the caravans can use (read at print:
      // the arrival's sight beat and the PDF's Architecture row, `architecturalDetailRefused`; the draw reads only the tier).
      { text: 'storehouses and caravan yards stand between the houses and the seasonal camp', excludes: ['route: isolated'] },
      'the lanes are broad enough for herds, carts, and riders',
    ],
    institutionBias: {
      categories: { Defense: 1.06, Economy: 1.05 },
      keywords: { stable: 1.16, horse: 1.16, caravan: 1.14, pasture: 1.12, market: 1.05 },
    },
  }),

  greek: profile({
    key: 'greek',
    label: 'Greek-inspired',
    scope: 'An agora at the centre, civic associations, and houses climbing the hillside.',
    builtForm: [
      { text: 'Stone and plaster houses with courtyards climb steep lanes round an agora, its stoas, and its shrines.', needs: ['market', 'tier: ≥ town'] }, // W2-FIX-DATA-2 item 4
      { text: 'A fortified high precinct looks down on the market, the theatre, and the workshops.', needs: ['market', 'tier: ≥ town'] }, // W2-FIX-DATA-2 item 4
    ],
    civicPattern: [
      { text: 'Assemblies, magistrates, councils, patrons, sanctuaries, and associations all want their own people in office.', needs: ['court', 'court sits'] }, // BAR6-CULTURE (B4): declares what it presumes; read at print (pdf/lib/cultureOnPage.js ruling (iii))
      'Citizens have their rights, rich families have more say than most, and many who live here came from elsewhere.',
    ],
    exchangePattern: [
      { text: 'Trade by sea or land, the workshops, contracts, coin exchange, and the public market keep the place going.', needs: ['market'] },
      'Goods from near and far pass through brokers, associations, and the offices that farm the taxes.',
    ],
    foodways: [
      'On most tables there is grain, pulses, olive or some other oil, wine, vegetables, cheese, and fish.',
      { text: 'As the place grows, people argue more about the market and the grain bought in.', needs: ['market'] },
    ],
    sacredLife: [
      'Rites at home, public festivals, sanctuaries, mysteries, oracles, and patron cults all have their followers.',
      'Holding a priesthood or paying for a festival is how a family gets its name remembered.',
    ],
    defensePattern: [
      'The defence is a levy of citizens or districts, and stone enclosures, towers, and fortified heights come as a place grows.',
      'Citizens muster first, and paid guards are hired only if the threat lasts and the place can pay.',
    ],
    socialTexture: [
      'A person can rise by birth, citizenship, an association, a patron, a good speech, or service in war.',
      { text: 'People disagree openly in the market and the assembly, and the rich and well connected are heard most.', needs: ['market'] },
    ],
    architecturalDetails: [
      { text: 'a colonnade runs along the edge of the market, where it is busiest', needs: ['market', 'tier: ≥ village'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS)
      'whitewashed courts and stone steps lie between the houses', // W2-FIX-DATA-2 item 4 (cold list rows 2, 17): reworded to presume nothing; was "whitewashed courts and stone stairs climb toward a fortified high precinct"
      { text: 'workshops, shrines, and meeting halls crowd the approaches to the agora', needs: ['market', 'institution: temple', 'tier: ≥ village'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS)
    ],
    institutionBias: {
      categories: { Government: 1.08, Economy: 1.06, Entertainment: 1.06 },
      keywords: { council: 1.08, market: 1.08, theater: 1.12, dock: 1.08, academy: 1.06 },
    },
  }),

  // CULTURES WIRE 1 (N-145 point 8; the chair's ruling (c)): worded from the research's PROFILE.md and STAPLES.md alone
  // (`docs/chair/2026-12-14/twentieth/africa-west/` on the cultures lane), each line true of both peoples the culture draws
  // (the Hausa and the Yoruba); the row each line is drawn from is named beside it. Chosen only: never drawn, never blended.
  west_african: profile({
    key: 'west_african',
    label: 'West-African-inspired',
    scope: 'Compounds of earth round open yards, under a ruler and a council of titled officers.', // builtForm, civicPattern
    builtForm: [
      'Rooms of earth, round and square, gather around the open yard of each household\'s compound.', // builtForm: compounds of round and square rooms about a yard
      { text: 'An earth wall pierced by gates closes round the compounds and the market.', needs: ['walls', 'market'] }, // builtForm: walled with gates; defensePattern: walled towns with gates
    ],
    civicPattern: [
      'A ruler governs with a council of titled officers, ranked by office.', // civicPattern: a king and his council of titled officers
      'The titled officers advise the throne and, when they must, stand against it.', // civicPattern: Oyo's council checking the king; Kano's council in its order
    ],
    exchangePattern: [
      { text: 'Farm produce, cloth, and wares of every kind are sold at the market.', needs: ['market'] }, // exchangePattern: the markets of the walled towns
      'Kola travels north from the forest, and salt, cloth, and copper come south in return.', // exchangePattern: the caravan trade
    ],
    foodways: [
      'The daily meal is a stiff porridge of millet or sorghum with leaf sauces and shea butter, or pounded yam with palm oil.', // STAPLES: the foodways sentences
      'People eat cowpeas, dried fish traded inland, and milk and meat from the herders.', // STAPLES: cowpea; fish dried and smoked; cattle, milk
    ],
    sacredLife: [
      'The rites of the gods are kept at home and in public, and each has its own keepers.', // sacredLife: household and town shrines
      'The past is kept in words spoken aloud, and those who keep a family\'s words are honoured guests.', // sacredLife: the tellers of the house's words keep the past
    ],
    defensePattern: [
      'As a place grows, it is ringed with banked earth, and its gates are closed at need.', // defensePattern: walled towns with gates; true of a place with no walls, as every culture's fallback line is (tests/domain/defenseRosterLines.test.js)
      { text: 'Bowmen muster from the compounds, and horsemen ride out where the open country allows.', needs: ['militia'] }, // defensePattern: horsemen in the grassland; bowmen
    ],
    socialTexture: [
      'A person\'s standing and their family\'s deeds are told aloud in praise names.', // socialTexture: praise names spoken aloud
      'The compound, its household head, and the titles held within it decide who is heard.', // builtForm: the compound; civicPattern: titled officers
    ],
    architecturalDetails: [
      { text: 'the market is held under old shade trees', needs: ['market'] }, // architecturalDetails: a market under shade trees
      'compound walls of red earth enclose shaded yards', // builtForm: compounds of earth walls about courtyards
      { text: 'the gates in the earth wall stand open by day', needs: ['walls'] }, // defensePattern: walled towns with gates
    ],
    institutionBias: { // institutionBias: markets, walls and gates, wells
      categories: { Economy: 1.06, Defense: 1.04 },
      keywords: { market: 1.1, wall: 1.08, gate: 1.08, well: 1.08 },
    },
  }),

  // CULTURES WIRE 1 (N-145 point 8; the chair's ruling (c)): worded from the research's PROFILE.md and STAPLES.md alone
  // (`docs/chair/2026-12-14/twentieth/africa-east/`), each line true of the one people the culture draws (the highland people;
  // nothing of the coast or the Nile); the row each line is drawn from named beside it. Chosen only: never drawn, never blended.
  east_african: profile({
    key: 'east_african',
    label: 'East-African-inspired',
    scope: 'Round thatched houses, days of fast and feast, and a royal court that travels between strongholds.', // scope; builtForm
    builtForm: [
      'Round houses of stone or wattle stand close together under conical roofs of thatch.', // builtForm: round houses, conical thatch
      'Houses of worship are cut from the living rock or built in courses of wood and stone.', // builtForm: houses of worship cut from the rock
    ],
    civicPattern: [
      "An appointed governor rules the country round about, and quarrels go first to the elders' judgement.", // civicPattern
      'A dispute the elders cannot settle goes on to the king\'s judges.', // civicPattern: the elders, then the king's judge
    ],
    exchangePattern: [
      { text: 'A weekly market trades grain, cloth, and bars of rock salt.', needs: ['market'] }, // exchangePattern: weekly markets
      'Bars of salt are counted out as money, and cloth passes as payment beside them.', // exchangePattern: salt bars as money
    ],
    foodways: [
      'A flatbread of the highland grains is eaten with stews of pulses and butter.', // STAPLES: the foodways sentences
      'Barley, wheat, and teff fill the fields, and honey wine is poured at a feast.', // STAPLES: the highland's staples; honey wine
    ],
    sacredLife: [
      'The year goes by fasting days and feast days, and everyone comes for the great holy days.', // sacredLife: fasts, feasts, holy days
      'Scribes copy and keep the books of the faith, and the devout guard them.', // sacredLife: books kept by the devout
    ],
    defensePattern: [
      'The strong places stand on high ground, hard to climb to and easy to hold.', // defensePattern: the flat-topped fortresses
      { text: 'Levies gather to the lord\'s drum, each lord bringing a following of his own.', needs: ['militia'] }, // defensePattern: levies, followings
    ],
    socialTexture: [
      'Land is held for service, and a person is known by the father\'s name.', // socialTexture: land for service; the father's name
      'A guest is owed hospitality, and the elders\' word carries weight.', // socialTexture: hospitality; the elders' word
    ],
    architecturalDetails: [
      'conical thatched roofs stand close together', // architecturalDetails: thatched round roofs
      'painted walls brighten the larger houses', // architecturalDetails: painted walls
      { text: 'a flat-topped mountain rises above the houses', needs: ['terrain: mountain'] }, // defensePattern: the flat-topped mountain
    ],
    institutionBias: { // institutionBias: from the fields above (markets, the strong place)
      categories: { Defense: 1.05, Economy: 1.04 },
      keywords: { market: 1.08, fort: 1.08 },
    },
  }),
});

/**
 * W2-FIX-DATA-2 item 4 (2026-11-13; the REVIEW-W2B cold list, rows 2, 17, 253, 268, 298): A CULTURE LINE'S SMALL-PLACE
 * TWIN. The culture named stone streets, an older quarter and a fortified high precinct in thorps, hamlets and villages.
 * A line that presumes a town now declares its size, and its twin, in the same voice, says what a place of village size
 * or smaller has. A twin stands outside its list, so the materializer's one pick over the list is the base's; it is
 * reached only by resolution, at the materializer, which knows the tier (VETOABLE wording, the owner's).
 * The greek detail ("… climb toward a fortified high precinct") is REWORDED instead: the arrival scene's redraw reads the
 * detail lists, and a declared greek row would leave a small place without a market no line there, so that draw would
 * be skipped and every later beat of the arrival re-dealt (measured: c01, c11). The greek built form, which the arrival
 * does not read, declares and twins.
 * @type {Readonly<Record<string, ReadonlyArray<Readonly<{ text: string, needs: ReadonlyArray<string>, twinOf?: string }>>>>}
 */
export const CULTURE_LINE_SIBLINGS = Object.freeze({
  'Stone and plaster houses with courtyards climb steep lanes round an agora, its stoas, and its shrines.': Object.freeze([
    Object.freeze({ text: 'Stone and plaster houses with courtyards climb steep lanes round an agora, its stoas, and its shrines.', needs: Object.freeze(['market', 'tier: ≥ town']) }),
    Object.freeze({ text: 'Stone and plaster houses with whitewashed courts stand close together.', twinOf: 'Stone and plaster houses with courtyards climb steep lanes round an agora, its stoas, and its shrines.', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  'A fortified high precinct looks down on the market, the theatre, and the workshops.': Object.freeze([
    Object.freeze({ text: 'A fortified high precinct looks down on the market, the theatre, and the workshops.', needs: Object.freeze(['market', 'tier: ≥ town']) }),
    Object.freeze({ text: 'Whitewashed stone and plaster houses look out over the fields around them.', twinOf: 'A fortified high precinct looks down on the market, the theatre, and the workshops.', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  'houses with tiled roofs and closed courtyards line the stone streets': Object.freeze([
    Object.freeze({ text: 'houses with tiled roofs and closed courtyards line the stone streets', needs: Object.freeze(['tier: ≥ town']) }),
    Object.freeze({ text: 'tiled houses with closed yards stand close together', twinOf: 'houses with tiled roofs and closed courtyards line the stone streets', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  'long halls with carved roof beams fill the older quarter': Object.freeze([
    Object.freeze({ text: 'long halls with carved roof beams fill the older quarter', needs: Object.freeze(['tier: ≥ town']) }),
    Object.freeze({ text: 'a long hall with carved roof beams stands above the other roofs', twinOf: 'long halls with carved roof beams fill the older quarter', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  // W2-FIX-DATA-3 (REVIEW-W2A-3 #33): the mesoamerican precinct and plaza are a town's. VETOABLE wording (the owner's).
  'a raised ceremonial precinct overlooks a broad and busy open plaza': Object.freeze([
    Object.freeze({ text: 'a raised ceremonial precinct overlooks a broad and busy open plaza', needs: Object.freeze(['tier: ≥ town']) }),
    Object.freeze({ text: 'plastered house platforms face one another across a swept open yard', twinOf: 'a raised ceremonial precinct overlooks a broad and busy open plaza', needs: Object.freeze(['tier: ≤ village']) }),
  ]),  // W2-FIX-DATA-HISTORY item D (2026-11-13; the review of the data lane, L4; CENSUS-2 kind c): wards and quarters below a town,
  // neighbourhoods, a principal square, market streets, a civic centre of columns, an agora, an administrative precinct
  // in thorps and hamlets (the chair's size ruling). Each twin names nothing its size makes false and presumes no house.
  // VETOABLE wording (the owner's).
  'the older wards have steep roofs, carved lintels, and craft yards shut in behind them': Object.freeze([
    Object.freeze({ text: 'the older wards have steep roofs, carved lintels, and craft yards shut in behind them', needs: Object.freeze(['tier: ≥ town']) }),
    Object.freeze({ text: 'the older houses have steep roofs, carved lintels, and yards shut in behind them', twinOf: 'the older wards have steep roofs, carved lintels, and craft yards shut in behind them', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  'market arcades run round the principal square': Object.freeze([
    Object.freeze({ text: 'market arcades run round the principal square', needs: Object.freeze(['market', 'tier: ≥ village']) }),
    Object.freeze({ text: 'deep eaves shade the open ground between the houses', twinOf: 'market arcades run round the principal square', needs: Object.freeze(['tier: ≤ hamlet']) }),
  ]),
  'old columns have been built into the steps and fountains at the centre': Object.freeze([
    Object.freeze({ text: 'old columns have been built into the steps and fountains at the centre', needs: Object.freeze(['tier: ≥ village']) }),
    Object.freeze({ text: 'a well stands among the houses, with worn steps and an old carved stone', twinOf: 'old columns have been built into the steps and fountains at the centre', needs: Object.freeze(['tier: ≤ hamlet']) }),
  ]),
  'the market streets are shaded by arcades, with latticed windows above': Object.freeze([
    Object.freeze({ text: 'the market streets are shaded by arcades, with latticed windows above', needs: Object.freeze(['market', 'tier: ≥ village']) }),
    Object.freeze({ text: 'latticed windows look out on the lane between the houses', twinOf: 'the market streets are shaded by arcades, with latticed windows above', needs: Object.freeze(['tier: ≤ hamlet']) }),
  ]),
  'covered lanes lead from one caravan court to the next through the merchant quarter': Object.freeze([
    Object.freeze({ text: 'covered lanes lead from one caravan court to the next through the merchant quarter', needs: Object.freeze(['market', 'tier: ≥ town']) }),
    Object.freeze({ text: 'covered lanes run between the houses, through shaded gateways', twinOf: 'covered lanes lead from one caravan court to the next through the merchant quarter', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  'old palisade lines and river stairs show where the edge used to be': Object.freeze([
    Object.freeze({ text: 'old palisade lines and river stairs show where the edge used to be', needs: Object.freeze(['palisade', 'river', 'tier: ≥ town']) }),
    Object.freeze({ text: 'painted gables and fenced garden plots face the lane', twinOf: 'old palisade lines and river stairs show where the edge used to be', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  'shop fronts face the street, and behind the ward gates are planted courtyards': Object.freeze([
    Object.freeze({ text: 'shop fronts face the street, and behind the ward gates are planted courtyards', needs: Object.freeze(['tier: ≥ town']) }),
    Object.freeze({ text: 'gates and low walls divide the planted courts from the lane', twinOf: 'shop fronts face the street, and behind the ward gates are planted courtyards', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  'the main street ends at the administrative precinct': Object.freeze([
    Object.freeze({ text: 'the main street ends at the administrative precinct', needs: Object.freeze(['tier: ≥ town']) }),
    Object.freeze({ text: 'a straight lane runs between the houses to the oldest courtyard', twinOf: 'the main street ends at the administrative precinct', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  // BAR6-CULTURE (6a, B4, 2026-11-16): the bazaar's neighbourhood shrines are a town's; the twin names no neighbourhood and
  // presumes no house (the twins' form above: a twin is not held to a row at print). VETOABLE wording (the owner's).
  'shaded bazaar fronts face the tanks, the wells, and the neighbourhood shrines': Object.freeze([
    Object.freeze({ text: 'shaded bazaar fronts face the tanks, the wells, and the neighbourhood shrines', needs: Object.freeze(['market', 'institution: temple', 'tier: ≥ town']) }),
    Object.freeze({ text: 'shaded doorways open onto the ground between the houses', twinOf: 'shaded bazaar fronts face the tanks, the wells, and the neighbourhood shrines', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  'causeways and water channels divide one neighbourhood from the next': Object.freeze([
    // BAR6-CULTURE (LAW 6 rule 6a, C209939): neighbourhoods are a town's (the chair's size ruling); was `tier: ≥ village`.
    Object.freeze({ text: 'causeways and water channels divide one neighbourhood from the next', needs: Object.freeze(['tier: ≥ town']) }),
    Object.freeze({ text: 'a raised path and a water channel run between the house compounds', twinOf: 'causeways and water channels divide one neighbourhood from the next', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  'carved stone and plastered courtyards stand among the workshop lanes': Object.freeze([
    Object.freeze({ text: 'carved stone and plastered courtyards stand among the workshop lanes', needs: Object.freeze(['market', 'tier: ≥ village']) }),
    Object.freeze({ text: 'plastered courtyards and shaded doorways stand among the houses', twinOf: 'carved stone and plastered courtyards stand among the workshop lanes', needs: Object.freeze(['tier: ≤ hamlet']) }),
  ]),
  'each trade has its quarter, built round a shared well or channel': Object.freeze([
    Object.freeze({ text: 'each trade has its quarter, built round a shared well or channel', needs: Object.freeze(['tier: ≥ town']) }),
    Object.freeze({ text: 'the houses are grouped round shared wells and water channels', twinOf: 'each trade has its quarter, built round a shared well or channel', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  'a colonnade runs along the edge of the market, where it is busiest': Object.freeze([
    Object.freeze({ text: 'a colonnade runs along the edge of the market, where it is busiest', needs: Object.freeze(['market', 'tier: ≥ village']) }),
    Object.freeze({ text: 'a low wall and a shade tree mark the open ground between the houses', twinOf: 'a colonnade runs along the edge of the market, where it is busiest', needs: Object.freeze(['tier: ≤ hamlet']) }),
  ]),
  'workshops, shrines, and meeting halls crowd the approaches to the agora': Object.freeze([
    Object.freeze({ text: 'workshops, shrines, and meeting halls crowd the approaches to the agora', needs: Object.freeze(['market', 'institution: temple', 'tier: ≥ village']) }),
    Object.freeze({ text: 'a shade tree and a worn bench mark the ground where people meet', twinOf: 'workshops, shrines, and meeting halls crowd the approaches to the agora', needs: Object.freeze(['tier: ≤ hamlet']) }),
  ]),
  'At the seasonal markets the herding families trade for grain, metalwork, and textiles, and deal with officials.': Object.freeze([
    Object.freeze({ text: 'At the seasonal markets the herding families trade for grain, metalwork, and textiles, and deal with officials.', needs: Object.freeze(['market', 'tier: ≥ town']) }),
    Object.freeze({ text: 'Families on the move and families that stay barter with one another.', twinOf: 'At the seasonal markets the herding families trade for grain, metalwork, and textiles, and deal with officials.', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
});

export const CULTURE_PROFILE_KEYS = Object.freeze(Object.keys(CULTURE_PROFILES));

/** THE TWO CULTURES THAT CAME LAST (CULTURES WIRE 1): not blended; drawn beside the eleven since 2026-12-23 (resolveConfig.js :: cultureLeftToChance). */
export const CHOSEN_ONLY_CULTURES = Object.freeze(['west_african', 'east_african']);
/** The blend's two draws read the eleven alone, so no stored blended town moves. */
const BLEND_KEYS = Object.freeze(CULTURE_PROFILE_KEYS.filter((key) => !CHOSEN_ONLY_CULTURES.includes(key)));

const CULTURE_ALIASES = Object.freeze({
  mediterranean: 'latin',
});

/**
 * Resolve legacy and unknown culture tokens without silently pretending an
 * unknown value is Germanic. Unknown values retain their authored token and use
 * the neutral mixed grammar; known legacy "mediterranean" maps to Latin.
 *
 * @param {unknown} value
 * @returns {string}
 */
export function resolveCultureProfileKey(value) {
  const key = String(value || 'germanic').trim().toLowerCase();
  if (key === 'mixed') return 'mixed';
  if (CULTURE_ALIASES[key]) return CULTURE_ALIASES[key];
  return CULTURE_PROFILES[key] ? key : 'mixed';
}

/**
 * @typedef {object} KnownFacts what the configuration answers before the roster exists (W2-FIX-DATA-2 item 4)
 * @property {(row: unknown) => boolean} refuses true when an atom the row declares is ANSWERED false by those facts (the
 *   tier and the terrain); an atom they cannot answer (walls, a market, a house) is not a refusal here: the print side reads it
 */

/**
 * @param {readonly (string | { text: string })[]} values a profile list (a row may be declared: R-C)
 * @param {{ pick?: (values: readonly any[]) => any } | null | undefined} rng
 * @param {KnownFacts | null} [known]
 * @returns {string}
 */
function choose(values, rng, known = null) {
  if (!values.length) return '';
  // R-C (CENSUS-2d): a declared row `{ text, needs?, excludes? }` gives back its text; the pick is
  // over the same array, so no roll moves. CENSUS-1e's wiring enforces the declarations.
  const drawn = rng?.pick ? (rng.pick(values) || values[0]) : values[0];
  return textOf(known ? resolveKnown(drawn, values, known) : drawn);
}

/**
 * W2-FIX-DATA-2 item 4: a pick the known facts refuse resolves DRAW-FREE: its small-place twin
 * (`CULTURE_LINE_SIBLINGS`) if admitted, else the next admitted row of its list (wrapping), else the pick as drawn.
 * @param {unknown} drawn @param {readonly unknown[]} values @param {KnownFacts} known @returns {unknown}
 */
function resolveKnown(drawn, values, known) {
  if (!known.refuses(drawn)) return drawn;
  const twin = (CULTURE_LINE_SIBLINGS[textOf(/** @type {any} */ (drawn))] || []).find((l) => typeof l.twinOf === 'string');
  if (twin && !known.refuses(twin)) return twin;
  const at = values.indexOf(drawn);
  for (let k = 1; k < values.length; k++) {
    const row = values[(at + k) % values.length];
    if (!known.refuses(row)) return row;
  }
  return drawn;
}

/**
 * @param {string} key
 * @param {{ pick?: (values: readonly string[]) => string } | null | undefined} rng
 */
function materializeOne(key, rng, known = null) {
  const source = CULTURE_PROFILES[key] || CULTURE_PROFILES.germanic;
  return Object.freeze({
    key: source.key,
    label: source.label,
    scope: source.scope,
    builtForm: choose(source.builtForm, rng, known),
    civicPattern: choose(source.civicPattern, rng, known),
    exchangePattern: choose(source.exchangePattern, rng, known),
    foodways: choose(source.foodways, rng, known),
    sacredLife: choose(source.sacredLife, rng, known),
    defensePattern: choose(source.defensePattern, rng, known),
    socialTexture: choose(source.socialTexture, rng, known),
    architecturalDetail: choose(source.architecturalDetails, rng, known),
  });
}

/**
 * W2-FIX-DATA-12 item 2 (the lane reader's C02 C05 C08 C15, HIGH): THE ONE READING of the materialized architectural
 * detail. It was chosen in resolveConfig, where only the tier is known (`KnownFacts`: "the print side reads it"); a
 * printing surface holds the row it came from to its own declaration against the whole record (a market, a palisade, a
 * river, a bathhouse). The arrival's sight beat and the PDF's Architecture row both ask here; a refused detail prints
 * nowhere (silence, never a redraw). A detail with no declared row (a plain row, a small-place twin, a mixed blend) is
 * not refused.
 * @param {unknown} detail the record's `culturalIdentity.architecturalDetail`
 * @param {string} profileKey the culture profile it was drawn from
 * @param {() => unknown} facts the record's facts, read only when the detail's row declares
 * @returns {boolean}
 */
export function architecturalDetailRefused(detail, profileKey, facts) {
  const materialized = typeof detail === 'string' ? detail.trim() : '';
  const details = CULTURE_PROFILES[profileKey]?.architecturalDetails || [];
  const row = materialized ? details.find((d) => typeof d === 'object' && d !== null && String(textOf(d)).trim() === materialized) : undefined;
  return row !== undefined
    && !declarationAdmits(declarationOf(row), /** @type {any} */ (facts()), { crisisScoped: false }).admitted;
}

/**
 * Materialize the settlement's local cultural expression. The supplied RNG is
 * expected to be a named child stream, so adding a prose variant here cannot
 * shift unrelated generation decisions.
 *
 * W2-FIX-DATA-2 item 4: `known` is what the configuration answers here (the generator hands the tier); a row it refuses
 * resolves draw-free (`resolveKnown`). Absent, nothing is refused, as before.
 *
 * @param {unknown} culture
 * @param {{ pick?: (values: readonly string[]) => string } | null} [rng]
 * @param {KnownFacts | null} [known]
 */
export function materializeCulturalIdentity(culture, rng = null, known = null) {
  const resolvedKey = resolveCultureProfileKey(culture);
  if (resolvedKey !== 'mixed') return materializeOne(resolvedKey, rng, known);

  const firstKey = choose(BLEND_KEYS, rng) || 'germanic';
  const remaining = BLEND_KEYS.filter((key) => key !== firstKey);
  const secondKey = choose(remaining, rng) || 'latin';
  const first = materializeOne(firstKey, rng, known);
  const second = materializeOne(secondKey, rng, known);

  return Object.freeze({
    key: 'mixed',
    label: `${first.label} + ${second.label}`,
    scope: 'A local blend in which you can still see both traditions.',
    sourceKeys: Object.freeze([first.key, second.key]),
    builtForm: `${first.builtForm} ${second.builtForm}`,
    civicPattern: `${first.civicPattern} ${second.civicPattern}`,
    exchangePattern: `${first.exchangePattern} ${second.exchangePattern}`,
    foodways: `${first.foodways} ${second.foodways}`,
    sacredLife: `${first.sacredLife} ${second.sacredLife}`,
    defensePattern: `${first.defensePattern} ${second.defensePattern}`,
    socialTexture: `${first.socialTexture} ${second.socialTexture}`,
    architecturalDetail: `${first.architecturalDetail}; ${second.architecturalDetail}`,
  });
}

/** The fields that carry one drawn line each, beside the profile list it was drawn from. */
const LINE_LISTS = Object.freeze(/** @type {const} */ ([
  ['builtForm', 'builtForm'], ['civicPattern', 'civicPattern'], ['exchangePattern', 'exchangePattern'], ['foodways', 'foodways'],
  ['sacredLife', 'sacredLife'], ['defensePattern', 'defensePattern'], ['socialTexture', 'socialTexture'], ['architecturalDetail', 'architecturalDetails'],
]));

/**
 * THE CULTURE'S LINES HELD TO THE FINISHED RECORD. They are drawn before any house stands, so a line may name a market,
 * a court or a militia the place never got: there it gives way, without a roll, to its twin or to the next line of its
 * list that is true here (`resolveKnown`). Where none is, the line stays and the pages leave it out, as before.
 * @template {Record<string, any> | null | undefined} T
 * @param {T} identity the record's `culturalIdentity` @param {() => unknown} facts the finished record's facts
 * @returns {T}
 */
export function identityAtFinalFacts(identity, facts) {
  if (!identity) return identity;
  /** @type {any} */ let held;
  const known = { refuses: (/** @type {unknown} */ row) => { const d = declarationOf(row); return (d.needs.length || d.excludes.length) > 0 && !declarationAdmits(d, (held ??= facts()), { crisisScoped: false }).admitted; } };
  const settled = (/** @type {string} */ key, /** @type {string} */ list, /** @type {string} */ text) => {
    const values = CULTURE_PROFILES[key]?.[list] || [];
    const row = values.find((/** @type {any} */ v) => textOf(v) === text);
    return row === undefined ? text : textOf(/** @type {any} */ (resolveKnown(row, values, known)));
  };
  /** @type {Record<string, string>} */ const moved = {};
  for (const [field, list] of LINE_LISTS) {
    const text = identity[field];
    if (typeof text !== 'string' || !text) continue;
    let line = text;
    if (identity.key !== 'mixed') line = settled(identity.key, list, text);
    else if (Array.isArray(identity.sourceKeys)) {
      // a blend joins two profiles' lines: each half is held to its own
      const [a, b] = identity.sourceKeys; const gap = field === 'architecturalDetail' ? '; ' : ' ';
      const opens = (/** @type {any} */ row) => text.startsWith(`${textOf(row)}${gap}`);
      const rows = CULTURE_PROFILES[a]?.[list] || [];
      const row = rows.find(opens) || Object.values(CULTURE_LINE_SIBLINGS).flat().find((twin) => opens(twin) && rows.some((/** @type {any} */ v) => textOf(v) === twin.twinOf)); // a small place's twin counts too
      if (row) line = `${settled(a, list, textOf(/** @type {any} */ (row)))}${gap}${settled(b, list, text.slice(textOf(/** @type {any} */ (row)).length + gap.length))}`;
    }
    if (line !== text) moved[field] = line;
  }
  return Object.keys(moved).length ? Object.freeze({ ...identity, ...moved }) : identity;
}

/**
 * Small, bounded institution weighting. Culture changes likelihood, never
 * eligibility: world law, tier, route, resources, and explicit toggles remain
 * the hard constraints.
 *
 * @param {unknown} culture
 * @param {unknown} category
 * @param {unknown} institutionName
 * @returns {number}
 */
export function cultureInstitutionMultiplier(culture, category, institutionName) {
  const key = resolveCultureProfileKey(culture);
  if (key === 'mixed') return 1;
  const bias = CULTURE_PROFILES[key]?.institutionBias;
  if (!bias) return 1;

  const categoryText = String(category || '').toLowerCase();
  const nameText = String(institutionName || '').toLowerCase();
  let multiplier = 1;

  for (const [candidate, weight] of Object.entries(bias.categories)) {
    if (categoryText.includes(candidate.toLowerCase())) multiplier *= Number(weight) || 1;
  }
  for (const [candidate, weight] of Object.entries(bias.keywords)) {
    if (nameText.includes(candidate.toLowerCase())) multiplier *= Number(weight) || 1;
  }

  // A profile provides texture, not destiny. Keep even stacked matches inside a
  // narrow band so the common simulation rules remain dominant.
  return Math.max(0.8, Math.min(1.3, multiplier));
}

/**
 * One compact paragraph for legacy consumers that accept only culturalNotes.
 *
 * @param {ReturnType<typeof materializeCulturalIdentity> | null | undefined} identity
 * @returns {string|null}
 */
export function culturalNotesFor(identity) {
  if (!identity) return null;
  return `${identity.socialTexture} ${identity.builtForm}`;
}
