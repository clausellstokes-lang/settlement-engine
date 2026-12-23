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
      'Timber-framed street houses cluster around a central green, with stone kept for the larger halls.',
      'Farmsteads and craft yards form compact wards around a hall, church, or fortified manor.',
    ],
    civicPattern: [
      'Household heads, landed patrons, and craft associations negotiate authority through customary rights.',
      { text: 'A lordly court shares practical administration with guild officers and sworn neighbourhood representatives.', needs: ['ruler: lord'] },
    ],
    exchangePattern: [
      'Guild-regulated craft production and overland fairs organize exchange.',
      'Estate dues, pedlars, and merchant associations connect farms to specialist workshops.',
    ],
    foodways: [
      'Grain, orchard produce, preserved meat, dairy, and ale anchor the local table.',
      'Rye or barley breads, pottage, smoked foods, and seasonal livestock products dominate ordinary meals.',
    ],
    sacredLife: [
      { text: 'Parish observance coexists with household customs, saints, oath sites, and seasonal rites.', needs: ['institution: temple'] },
      { text: 'The sacred calendar is public and institutional, while wells, groves, and family memorials retain local weight.', needs: ['institution: temple'] },
    ],
    defensePattern: [
      'Defence starts with earthworks and timber palisades and turns to gated stone only as wealth and threat increase.',
      'Households are expected to turn out when called; a standing force comes only as a place grows.',
    ],
    socialTexture: [
      'Household, guild, parish, and estate obligations overlap; authority is visible through office and reciprocal duty.',
      'Craft reputation and customary rights matter almost as much as formal rank in daily disputes.',
    ],
    architecturalDetails: [
      'half-timbered upper floors project above the busier lanes',
      { text: 'steep roofs, enclosed craft yards, and carved lintels mark the older wards', needs: ['tier: ≥ town'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS)
      'one broad street leading up to the hall organizes the settlement centre',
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
      'Masonry courtyard buildings and tiled roofs gather around public squares and processional streets.',
      { text: 'Dense street blocks open into arcades, fountains, markets, and reused monumental precincts.', needs: ['market'] },
    ],
    civicPattern: [
      { text: 'Councils, magistrates, patrons, and legal corporations compete through offices, charters, and public works.', needs: ['court', 'court sits'] }, // BAR6-CULTURE (B4): declares what it presumes; read at print (pdf/lib/cultureOnPage.js ruling (iii))
      'Civic office and private patronage are intertwined; public generosity is a recognized route to influence.',
    ],
    exchangePattern: [
      'Contract, warehousing, tolls, and notarial practice support long-distance commerce.',
      { text: 'Urban markets aggregate agricultural estates, workshops, and regional shipping into a documented tax base.', needs: ['market', 'navigable'] },
    ],
    foodways: [
      'Bread grains, pulses, garden produce, oil or rendered fats, wine, and preserved fish form the staple pattern.',
      { text: 'Market vendors and shared dining customs make food distribution visibly civic.', needs: ['market'] }, // BAR2-PLACES (the chair's ruling (PL1), 2026-11-15): no oven house is claimed (the vocabulary names none); was "Public ovens, market vendors, and ..." // W2-FIX-DATA-HISTORY item B (CENSUS-2 kind c): the vendors are the market's (domain/foodways.js :: MARKET_WORDS), so a place with none, and the neighbourhoods a thorp lacks, never read it; was "neighborhood vendors"
    ],
    sacredLife: [
      { text: 'Shrines, processions, confraternities, and formal priesthoods share the public religious calendar.', needs: ['institution: temple'] },
      'Household devotion and civic cult practice overlap in festivals, memorials, and patronage.',
    ],
    defensePattern: [
      'Where a place can pay for them, masonry defences, watch posts, and road gates are kept as civic infrastructure.',
      { text: 'Professional guards supplement levy forces organized by district and patron.', needs: ['militia', 'guardPresence'] },
    ],
    socialTexture: [
      'Public standing is negotiated through family networks, office, clientage, law, and visible contribution to civic life.',
      'Squares and courts make politics unusually public even when decisions are settled through private patronage.',
    ],
    architecturalDetails: [
      { text: 'arcaded market fronts define the principal square', needs: ['market', 'tier: ≥ village'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS)
      { text: 'warm tile roofs and enclosed courtyards break up the stone streets', needs: ['tier: ≥ town'] }, // W2-FIX-DATA-2 item 4: stone streets are a town's
      { text: 'fountains, steps, and reused columns give the civic centre a layered age', needs: ['tier: ≥ village'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS)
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
      'Older round or oval compounds sit among later rectangular halls, linked by winding lanes with no set grid.',
      'A dispersed settlement has grown inward around an assembly green, defended height, or sacred enclosure.',
    ],
    civicPattern: [
      'Kin groups, oath relationships, learned mediators, and an assembly divide political authority.',
      'Leadership depends on hospitality, judgement, and alliance maintenance as much as coercive office.',
    ],
    exchangePattern: [
      'Pastoral wealth, seasonal fairs, metalwork, and gift exchange connect dispersed households.',
      'Buying and selling go on beside tribute, fosterage, and reciprocal obligations between kin groups.',
    ],
    foodways: [
      'Oats or barley, dairy, cattle products, woodland foods, fish, and seasonal preserves shape the table.',
      'Herds and field grain set a strongly seasonal food calendar.', // W2-FIX-DATA-HISTORY item B (ww-10, ww-345): the herds and the grain in the foodways reader's own source words (domain/foodways.js :: SOURCE_WORDS), so it stands only where both feed the place; was "Herding and mixed farming produce ..."
    ],
    sacredLife: [
      'Sacred enclosures, wells, groves, learned keepers, and household observances form a layered ritual landscape.',
      { text: 'Ritual authority is distributed among formal sanctuaries, seasonal gatherings, and place-based customs.', needs: ['institution: temple'] },
    ],
    defensePattern: [
      'Ditches and banks come first; heavier timber works follow only where a place can build and man them.',
      { text: 'War bands and kin levies assemble around a smaller retinue of experienced fighters.', needs: ['militia'] },
    ],
    socialTexture: [
      { text: 'Kinship and neighbourhood obligations carry legal force, while poets, judges, and mediators preserve public memory.', needs: ['court', 'court sits'] }, // BAR6-CULTURE (B4): declares what it presumes; read at print (pdf/lib/cultureOnPage.js ruling (iii))
      'Status is made visible through generosity, oath keeping, and the ability to mobilize relatives and clients.',
    ],
    architecturalDetails: [
      'earth-banked enclosures and older rounded foundations remain visible between newer halls',
      'carved stone and timber markers stand where roads meet the assembly ground',
      'the settlement follows the contours of the land instead of a surveyed grid',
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
      'Shaded lanes connect inward-looking courtyard buildings, arcades, gardens, and managed water points.',
      { text: 'Dense masonry quarters open onto caravan yards, covered lanes, and planted courtyards.', excludes: ['crisis: threat'] }, // BAR6-CULTURE (B4): declares what it presumes; read at print (pdf/lib/cultureOnPage.js ruling (iii))
    ],
    civicPattern: [
      { text: 'Judges, endowed institutions, leading households, and merchant notables share administration.', needs: ['court', 'court sits'] }, // BAR6-CULTURE (B4): declares what it presumes; read at print (pdf/lib/cultureOnPage.js ruling (iii))
      'Formal law and charitable endowment sit beside neighbourhood mediation and courtly patronage.',
    ],
    exchangePattern: [
      { text: 'Caravan organization, brokerage, credit, warehousing, and inspected weights sustain regional exchange.', excludes: ['crisis: threat'] }, // BAR6-CULTURE (B4): declares what it presumes; read at print (pdf/lib/cultureOnPage.js ruling (iii))
      'Merchant partnerships and route intelligence connect local workshops to long-distance trade.',
    ],
    foodways: [
      'Flatbreads, grains, pulses, dates or orchard fruits, dairy, spices, and irrigated garden produce anchor meals.',
      'Water access and preservation skill determine the balance between local produce and caravan-borne staples.',
    ],
    sacredLife: [
      { text: 'Daily observance, schools, charitable endowments, pilgrimage traffic, and neighbourhood shrines organize sacred life.', needs: ['institution: school'], excludes: ['crisis: threat'] }, // BAR6-CULTURE (B4): declares what it presumes
      { text: 'Religious institutions also support law, education, hospitality, water, and relief for travellers.', needs: ['institution: temple'], excludes: ['crisis: threat'] }, // BAR6-CULTURE (B4): declares what it presumes
    ],
    defensePattern: [
      { text: 'Controlled gates, towers, citadels, and protected water infrastructure define strategic defence.', needs: ['gate'] },
      { text: 'Mounted patrols and household troops reinforce ward-based watches.', needs: ['watch'] },
    ],
    socialTexture: [
      'Neighbourhood, household, legal, charitable, and commercial obligations intersect in streets and courtyards.',
      'Hospitality, reputation, contract, and access to mediation are practical forms of social capital.',
    ],
    architecturalDetails: [
      { text: 'shaded arcades and latticed upper windows soften the market streets', needs: ['market', 'tier: ≥ village'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS)
      'courtyard gates reveal planted interiors and carefully managed water',
      { text: 'caravan courts and covered lanes make movement through the merchant quarter deliberate', needs: ['market', 'tier: ≥ town'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS)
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
      'A compact hall-centred settlement stretches along the best shoreline, roadstead, or defensible ridge.',
    ],
    civicPattern: [
      'Household leaders and law speakers bargain in assembly beneath a chieftain or royal representative.',
      { text: 'Authority depends on followings, ships, land, judgements, and the public distribution of wealth.', needs: ['navigable'] },
    ],
    exchangePattern: [
      { text: 'Maritime trade, seasonal voyaging, fishing, pastoral production, and portable wealth drive exchange.', needs: ['coast'] },
      'Halls serve as trading places before specialized commercial institutions emerge.',
    ],
    foodways: [
      'Barley, dairy, preserved fish or meat, hardy greens, and seasonal livestock products dominate.',
      'Smoking, drying, fermenting, and winter storage are central household technologies.',
    ],
    sacredLife: [
      'Household rites, oath sites, burial memory, feast days, and formal sanctuaries overlap.',
      'Religious authority remains distributed between local ritual specialists and powerful patrons.',
    ],
    defensePattern: [
      'Readily mobilized crews come first; ringworks, earth banks, and beacon systems follow where a place can man them.',
      { text: 'A warrior following provides the permanent core around which levy and ship crews assemble.', needs: ['navigable'] },
    ],
    socialTexture: [
      'Law, household reputation, reciprocal gifts, and access to ships or land structure public standing.',
      'Seasonal scarcity makes storage, mutual aid, and dependable leadership visibly political.',
    ],
    architecturalDetails: [
      { text: 'carved roof beams and long hall ridges dominate the older quarter', needs: ['tier: ≥ town'] }, // W2-FIX-DATA-2 item 4: a quarter is a town's
      { text: 'turf roofs and timber sheds gather behind the working waterfront', needs: ['navigable'] },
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
      'Timber compounds, kitchen gardens, workshops, and communal greens spread along a riverbank or defensible rise.',
      'A tight older core is surrounded by farm lanes, yards, sheds, and newer streets.',
    ],
    civicPattern: [
      'Communal assemblies, household elders, service elites, and princely or appointed officers share authority.',
      'Collective land and labour customs coexist with tribute, estate, and court obligations.',
    ],
    exchangePattern: [
      { text: 'River trade, forest products, grain, wax, furs, and seasonal fairs connect households to wider routes.', needs: ['river', 'exports'], excludes: ['crisis: threat'] }, // BAR6-CULTURE (B4): declares what it presumes
      'Communal production and itinerant merchants precede more formal guild and warehouse systems.',
    ],
    foodways: [
      { text: 'Rye, millet, cabbage, mushrooms, river fish, dairy, and preserved forest foods form the staple pattern.', needs: ['river'] },
      'Fermentation, pickling, and drying stretch the harvest through winter.', // BAR2-PLACES (PL1): no shared oven claimed; was "..., drying, and shared ovens stretch ..."
    ],
    sacredLife: [
      { text: 'Formal temples or churches coexist with ancestor customs, seasonal festivals, springs, and household rites.', needs: ['institution: temple'] },
      'Sacred life follows both an institutional calendar and the agricultural year.',
    ],
    defensePattern: [
      { text: 'Palisades, ditches, river barriers, and fortified compounds provide layered defence.', needs: ['palisade', 'river'] },
      'A household levy is the common defence; a retinue stands beside it only where a lord can keep one.',
    ],
    socialTexture: [
      'Household and communal labour obligations are enforced through reputation, assembly, and local office.',
      'Shared water and seasonal work make private life unusually communal.', // BAR2-PLACES-2 (PL1; the chair's grant PT3, vetoable by the owner): no oven house (the vocabulary names none), no bathhouse (its declaration could not be answered at the draw, where only the tier is known: the record held the line in 27 towns of the census's 720, 18 without a bathhouse; the exports' culture row refused it there and printed it in the 9 with one) and no wells (8 of 27 drink from an aqueduct); every town holds its water source (institutionalCatalog.js :: 'Water source', required). Was "Shared ovens, bathhouses, wells, and seasonal work …" with needs institution: bathhouse
    ],
    architecturalDetails: [
      'painted timber fronts and enclosed garden plots line the older lanes',
      { text: 'a communal green, bathhouse, and well bind several household compounds together', needs: ['institution: bathhouse'] },
      { text: 'palisade lines and river stairs reveal successive stages of expansion', needs: ['palisade', 'river', 'tier: ≥ town'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS)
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
      'Walled compounds, tiled roofs, axial streets, shop houses, and garden courts organize distinct wards.',
      'A planned civic axis runs straight to the administrative compound, with wards laid out on either side.',
    ],
    civicPattern: [
      'Administrative officers, lineage organizations, neighbourhood heads, guilds, and landed patrons overlap.',
      'Written office and examination or appointment coexist with household, temple, and merchant authority.',
    ],
    exchangePattern: [
      'Guild brokerage, regulated weights and prices, roads or canals, and standardized records support exchange.',
      'Merchant associations connect specialist craft wards to agricultural hinterlands and long routes.',
    ],
    foodways: [
      'Rice or millet, wheat foods, soy or pulse products, vegetables, tea, fish, and preserved condiments vary by ecology.',
      'Fermentation, careful use of water, and intensive garden plots shape the food supply.', // W2-FIX-DATA-HISTORY item B (CENSUS-2 kinds a and c): no waterworks and no town presumed; was "Shared waterworks, fermentation, and intensive garden production structure urban food supply."
    ],
    sacredLife: [
      'Temple, shrine, household, ancestor, philosophical, and state observances coexist without a single institutional centre.',
      { text: 'Ritual calendars connect family memorials, neighbourhood festivals, pilgrimage, and civic legitimacy.', excludes: ['crisis: threat'] }, // BAR6-CULTURE (B4): declares what it presumes; read at print (pdf/lib/cultureOnPage.js ruling (iii))
    ],
    defensePattern: [
      'Where the state can pay for it, defence runs in depth: enclosed wards, controlled gates, stored grain, and drilled troops.',
      'Any armed service, levied or paid, is organized through districts and administrative chains.',
    ],
    socialTexture: [
      'Office, household seniority, lineage, guild membership, education, and neighbourhood duty create intersecting hierarchies.',
      'Disputes often move through family, guild, or official intermediaries before becoming public contests.',
    ],
    architecturalDetails: [
      'tiled rooflines and enclosed courts create a measured rhythm along the main axis',
      { text: 'ward gates, shop fronts, and planted courtyards divide public from household space', needs: ['tier: ≥ town'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS)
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
      { text: 'Residential compounds and gardens radiate from a raised civic-ritual precinct and broad market plaza.', needs: ['market'] },
      'Causeways, terraces, canals or reservoirs connect dense neighbourhoods to monumental public space.',
    ],
    civicPattern: [
      'Ward leaders, tribute officers, priestly institutions, military societies, and dynastic households divide authority.',
      { text: 'Markets and neighbourhood organizations operate inside a wider system of civic labour and tribute.', needs: ['market'] },
    ],
    exchangePattern: [
      'Professional merchants, tribute redistribution, and specialist craft production drive exchange.',
      'Porters, canoe traffic where possible, and managed causeways move staple and prestige goods.',
    ],
    foodways: [
      'Maize, beans, squash, chile, tomatoes, greens, cacao, and locally available fish or game form the staple pattern.',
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
      { text: 'Maize and other grain, grown intensively and redistributed through tribute, support dense populations.', needs: ['population: ≥ middling'] },
    ],
    sacredLife: [
      { text: 'Calendar rites, neighbourhood temples, household offerings, pilgrimage, and civic ceremony are materially intertwined.', needs: ['institution: temple'], excludes: ['crisis: threat'] }, // BAR6-CULTURE (B4): declares what it presumes
      'Ritual specialists track agricultural, dynastic, and communal obligations through a public festival cycle.',
    ],
    defensePattern: [
      'Terraces, causeways, controlled approaches, fortified heights, and organized military orders shape defence.',
      { text: 'Ward levies reinforce trained warrior societies and palace guards.', needs: ['militia', 'guardPresence'] },
    ],
    socialTexture: [
      'Ward membership, craft specialization, craft standing, tribute duty, and ritual office structure public life.',
      'Civic labour and festival obligations make the settlement a visibly collective project.',
    ],
    architecturalDetails: [
      { text: 'a raised ceremonial precinct overlooks a broad and busy open plaza', needs: ['tier: ≥ town'] }, // W2-FIX-DATA-3 (REVIEW-W2A-3 #33): a precinct over a busy plaza is a town's (a thorp of twelve printed it)
      'terraces, plastered platforms, and residential compounds step with the terrain',
      { text: 'causeways and managed water divide the settlement into organized neighbourhoods', needs: ['tier: ≥ town'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS); BAR6-CULTURE (6a, C209939): neighbourhoods are a town's, was `tier: ≥ village`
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
      { text: 'Dense bazaar streets, occupational quarters, courtyard homes, shrines, tanks, and shaded arcades interlock.', needs: ['market'] },
      'A large central compound anchors neighbourhoods organized around wells and workshops.',
    ],
    civicPattern: [
      'Court officers, councils, merchant and craft corporations, religious endowments, and neighbourhood leaders overlap.',
      'Local assemblies and guild institutions negotiate tax, water, ritual, and occupational obligations with rulers.',
    ],
    exchangePattern: [
      { text: 'Bazaars, merchant houses, craft corporations, credit, pilgrimage, and caravan or maritime routes support exchange.', needs: ['market'], excludes: ['crisis: threat'] }, // BAR6-CULTURE (B4): declares what it presumes
      'Occupational specialization links rural production to dense networks of processing and resale.',
    ],
    foodways: [
      'Rice, wheat or millet, pulses, vegetables, dairy, oils, spices, and regional fruits vary with climate and water.',
      { text: 'Irrigation, tanks, street kitchens, preservation, and ritual food rules shape supply and consumption.', needs: ['tier: ≥ village'] }, // BAR6-CULTURE (LAW 6 rule 6a): a street's kitchens need a village's lanes
    ],
    sacredLife: [
      { text: 'Temple, monastery, shrine, household, philosophical, and pilgrimage traditions share a crowded sacred landscape.', needs: ['institution: temple'], excludes: ['crisis: threat'] }, // BAR6-CULTURE (B4): declares what it presumes
      { text: 'Festival patronage, feeding, waterworks, education, and ritual service make sacred institutions civic actors.', needs: ['institution: temple'] },
    ],
    defensePattern: [
      { text: 'Fortified precincts, gates, watch towers, protected tanks, and elephant or cavalry yards support strategic defence.', needs: ['gate'] },
      { text: 'Professional retainers and district levies answer through layered patrons and offices.', needs: ['militia'] },
    ],
    socialTexture: [
      'Occupation, neighbourhood, household, guild, patronage, and religious affiliation create multiple routes to belonging.',
      'Water access, trade standing, ritual service, and credit relationships are everyday political facts.',
    ],
    architecturalDetails: [
      { text: 'shaded bazaar fronts open towards tanks, wells, and neighbourhood shrines', needs: ['market', 'institution: temple', 'tier: ≥ town'] }, // BAR6-CULTURE (6a, B4): neighbourhoods are a town's; its small-place twin in CULTURE_LINE_SIBLINGS
      { text: 'carved stone, plastered courtyards, and workshop lanes layer sacred and commercial space', needs: ['market', 'tier: ≥ village'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS)
      { text: 'occupational quarters cluster around shared wells and water channels', needs: ['tier: ≥ town'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS)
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
      'Permanent halls, corrals, storehouses, and workshops stand beside seasonal encampment space.',
      'A fortified trade station or river town acts as the settled hinge of a much wider mobile hinterland.',
    ],
    civicPattern: [
      'Clan leaders, assemblies, military followings, trade brokers, and appointed governors negotiate authority.',
      { text: 'Political power depends on pasture access, herds, mobility, marriage alliances, and control of caravan corridors.', needs: ['livestock'], excludes: ['crisis: threat'] }, // BAR6-CULTURE (B4): declares what it presumes; read at print (pdf/lib/cultureOnPage.js ruling (iii))
    ],
    exchangePattern: [
      { text: 'Livestock, horses, felt, leather, transport, tribute, and caravan brokerage dominate exchange.', needs: ['livestock'], excludes: ['crisis: threat'] }, // BAR6-CULTURE (B4): declares what it presumes; read at print (pdf/lib/cultureOnPage.js ruling (iii))
      { text: 'Seasonal markets connect mobile producers to settled grain, metalwork, textiles, and administration.', needs: ['market', 'tier: ≥ town'] },
    ],
    foodways: [
      'Meat, dairy, fermented drinks, traded grain, hardy vegetables, and preserved travel foods form the staple pattern.',
      'Herd cycles and winter fodder matter as much as harvests to food security.',
    ],
    sacredLife: [
      'Household, ancestor, sky, land, shrine, and adopted institutional traditions coexist across mobile and settled life.',
      'Ritual authority often travels with households even when major sanctuaries anchor regional gatherings.',
    ],
    defensePattern: [
      { text: 'Mounted patrols, mobile musters, earthworks, corrals, and signal systems protect people and herds.', needs: ['militia', 'livestock'] }, // BAR6-CULTURE (B4): declares what it presumes
      { text: 'A small permanent guard relies on rapid reinforcement from a dispersed mounted population.', needs: ['guardPresence'] },
    ],
    socialTexture: [
      { text: 'Clan, household, herd ownership, alliance, military following, and hospitality obligations organize public standing.', needs: ['livestock'] }, // BAR6-CULTURE (B4): declares what it presumes; read at print (pdf/lib/cultureOnPage.js ruling (iii))
      'The settlement is where mobile and settled ways of life meet, and much of the society lives beyond it.',
    ],
    architecturalDetails: [
      'corrals and open assembly ground occupy as much space as the permanent halls',
      // SEAM-CULTURE (2026-11-17, BRIEF-BAR6-SEAM item 4: the table's row 120, whose reason no gate bore out): the caravan
      // yards are kept for traffic that reaches the place, so the row declares a route the caravans can use (read at print:
      // the arrival's sight beat and the PDF's Architecture row, `architecturalDetailRefused`; the draw reads only the tier).
      { text: 'storehouses and caravan yards mark the boundary between settlement and seasonal encampment', excludes: ['route: isolated'] },
      'broad lanes are sized for herds, carts, and mounted movement',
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
      { text: 'Stone and plaster courtyard houses rise around an agora, stoas, shrines, and steep connecting lanes.', needs: ['market', 'tier: ≥ town'] }, // W2-FIX-DATA-2 item 4
      { text: 'A fortified high precinct overlooks the market, theatre, and workshops; where geography permits, it also overlooks a working harbour.', needs: ['market', 'tier: ≥ town'] }, // W2-FIX-DATA-2 item 4
    ],
    civicPattern: [
      { text: 'Assemblies, magistrates, councils, patrons, sanctuaries, and civic associations compete through public office.', needs: ['court', 'court sits'] }, // BAR6-CULTURE (B4): declares what it presumes; read at print (pdf/lib/cultureOnPage.js ruling (iii))
      'Citizenship institutions coexist with oligarchic wealth, household patronage, and resident outsider communities.',
    ],
    exchangePattern: [
      { text: 'Maritime or regional trade, workshops, contracts, coin exchange, and public markets support the civic economy.', needs: ['market'] },
      'Goods from near and far meet through brokers, associations, and tax-farming offices.',
    ],
    foodways: [
      'Grain, pulses, olives or other oil crops, wine, vegetables, cheese, and fish vary with terrain and trade.',
      { text: 'Market supply and imported grain become politically charged as population grows.', needs: ['market'] },
    ],
    sacredLife: [
      'Household rites, civic festivals, sanctuaries, mystery associations, oracles, and patron cults overlap.',
      'Sacred offices and festival funding are inseparable from civic status and public memory.',
    ],
    defensePattern: [
      'Citizen or district levies provide defence; stone enclosures, towers, fortified heights, and naval assets where relevant follow as a place grows.',
      'Civic musters come first; paid guards are added only when a threat lasts and the place can pay.',
    ],
    socialTexture: [
      'Household, citizenship, association, patronage, public rhetoric, and military service define competing forms of status.',
      { text: 'The market and assembly make disagreement public, while wealth and networks shape who is heard.', needs: ['market'] },
    ],
    architecturalDetails: [
      { text: 'a colonnaded market edge frames the busiest civic ground', needs: ['market', 'tier: ≥ village'] }, // W2-FIX-DATA-HISTORY item D: a size word of a larger place (its small-place twin in CULTURE_LINE_SIBLINGS)
      'whitewashed courts and stone steps catch the light between the houses', // W2-FIX-DATA-2 item 4 (cold list rows 2, 17): reworded to presume nothing; was "whitewashed courts and stone stairs climb toward a fortified high precinct"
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
      'A ruler governs with a council of titled officers, each office holding its own place in the council\'s order.', // civicPattern: a king and his council of titled officers
      'The titled officers advise the throne and, when they must, stand against it.', // civicPattern: Oyo's council checking the king; Kano's council in its order
    ],
    exchangePattern: [
      { text: 'The market brings together farm produce, cloth, and wares of every kind.', needs: ['market'] }, // exchangePattern: the markets of the walled towns
      'Kola travels north from the forest, and salt, cloth, and copper come south in return.', // exchangePattern: the caravan trade
    ],
    foodways: [
      'A stiff porridge of millet or sorghum with leaf sauces and shea butter, or pounded yam with palm oil, makes the daily meal.', // STAPLES: the foodways sentences
      'Cowpeas, dried fish traded inland, and milk and meat from the herders round out the table.', // STAPLES: cowpea; fish dried and smoked; cattle, milk
    ],
    sacredLife: [
      'The rites of the gods are kept at home and in common, each by its own keepers.', // sacredLife: household and town shrines
      'The past is kept in words spoken aloud, and those who keep a family\'s words are honoured guests.', // sacredLife: the tellers of the house's words keep the past
    ],
    defensePattern: [
      'As a place grows, it is ringed with banked earth, and its gates are closed at need.', // defensePattern: walled towns with gates; true of a place with no walls, as every culture's fallback line is (tests/domain/defenseRosterLines.test.js)
      { text: 'Bowmen muster from the compounds, and horsemen ride out where the open country allows.', needs: ['militia'] }, // defensePattern: horsemen in the grassland; bowmen
    ],
    socialTexture: [
      'Praise names spoken aloud carry a person\'s standing and the deeds of their family.', // socialTexture: praise names spoken aloud
      'The compound, its household head, and the titles held within it decide who is heard.', // builtForm: the compound; civicPattern: titled officers
    ],
    architecturalDetails: [
      { text: 'a market spreads beneath old shade trees', needs: ['market'] }, // architecturalDetails: a market under shade trees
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
      'Fasting days and feast days order the year, and the great holy days gather everyone.', // sacredLife: fasts, feasts, holy days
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
  'Stone and plaster courtyard houses rise around an agora, stoas, shrines, and steep connecting lanes.': Object.freeze([
    Object.freeze({ text: 'Stone and plaster courtyard houses rise around an agora, stoas, shrines, and steep connecting lanes.', needs: Object.freeze(['market', 'tier: ≥ town']) }),
    Object.freeze({ text: 'Stone and plaster houses with whitewashed courts stand close together.', twinOf: 'Stone and plaster courtyard houses rise around an agora, stoas, shrines, and steep connecting lanes.', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  'A fortified high precinct overlooks the market, theatre, and workshops; where geography permits, it also overlooks a working harbour.': Object.freeze([
    Object.freeze({ text: 'A fortified high precinct overlooks the market, theatre, and workshops; where geography permits, it also overlooks a working harbour.', needs: Object.freeze(['market', 'tier: ≥ town']) }),
    Object.freeze({ text: 'Whitewashed stone and plaster houses look out over the fields around them.', twinOf: 'A fortified high precinct overlooks the market, theatre, and workshops; where geography permits, it also overlooks a working harbour.', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  'warm tile roofs and enclosed courtyards break up the stone streets': Object.freeze([
    Object.freeze({ text: 'warm tile roofs and enclosed courtyards break up the stone streets', needs: Object.freeze(['tier: ≥ town']) }),
    Object.freeze({ text: 'warm tile roofs and enclosed yards keep close together', twinOf: 'warm tile roofs and enclosed courtyards break up the stone streets', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  'carved roof beams and long hall ridges dominate the older quarter': Object.freeze([
    Object.freeze({ text: 'carved roof beams and long hall ridges dominate the older quarter', needs: Object.freeze(['tier: ≥ town']) }),
    Object.freeze({ text: 'carved roof beams and a long hall ridge stand above the other roofs', twinOf: 'carved roof beams and long hall ridges dominate the older quarter', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  // W2-FIX-DATA-3 (REVIEW-W2A-3 #33): the mesoamerican precinct and plaza are a town's. VETOABLE wording (the owner's).
  'a raised ceremonial precinct overlooks a broad and busy open plaza': Object.freeze([
    Object.freeze({ text: 'a raised ceremonial precinct overlooks a broad and busy open plaza', needs: Object.freeze(['tier: ≥ town']) }),
    Object.freeze({ text: 'plastered house platforms face one another across a swept open yard', twinOf: 'a raised ceremonial precinct overlooks a broad and busy open plaza', needs: Object.freeze(['tier: ≤ village']) }),
  ]),  // W2-FIX-DATA-HISTORY item D (2026-11-13; the review of the data lane, L4; CENSUS-2 kind c): wards and quarters below a town,
  // neighbourhoods, a principal square, market streets, a civic centre of columns, an agora, an administrative precinct
  // in thorps and hamlets (the chair's size ruling). Each twin names nothing its size makes false and presumes no house.
  // VETOABLE wording (the owner's).
  'steep roofs, enclosed craft yards, and carved lintels mark the older wards': Object.freeze([
    Object.freeze({ text: 'steep roofs, enclosed craft yards, and carved lintels mark the older wards', needs: Object.freeze(['tier: ≥ town']) }),
    Object.freeze({ text: 'steep roofs, enclosed yards, and carved lintels mark the older houses', twinOf: 'steep roofs, enclosed craft yards, and carved lintels mark the older wards', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  'arcaded market fronts define the principal square': Object.freeze([
    Object.freeze({ text: 'arcaded market fronts define the principal square', needs: Object.freeze(['market', 'tier: ≥ village']) }),
    Object.freeze({ text: 'deep eaves shade the open ground between the houses', twinOf: 'arcaded market fronts define the principal square', needs: Object.freeze(['tier: ≤ hamlet']) }),
  ]),
  'fountains, steps, and reused columns give the civic centre a layered age': Object.freeze([
    Object.freeze({ text: 'fountains, steps, and reused columns give the civic centre a layered age', needs: Object.freeze(['tier: ≥ village']) }),
    Object.freeze({ text: 'a well, worn steps, and an old carved stone give the houses a layered age', twinOf: 'fountains, steps, and reused columns give the civic centre a layered age', needs: Object.freeze(['tier: ≤ hamlet']) }),
  ]),
  'shaded arcades and latticed upper windows soften the market streets': Object.freeze([
    Object.freeze({ text: 'shaded arcades and latticed upper windows soften the market streets', needs: Object.freeze(['market', 'tier: ≥ village']) }),
    Object.freeze({ text: 'latticed windows look out on the lane between the houses', twinOf: 'shaded arcades and latticed upper windows soften the market streets', needs: Object.freeze(['tier: ≤ hamlet']) }),
  ]),
  'caravan courts and covered lanes make movement through the merchant quarter deliberate': Object.freeze([
    Object.freeze({ text: 'caravan courts and covered lanes make movement through the merchant quarter deliberate', needs: Object.freeze(['market', 'tier: ≥ town']) }),
    Object.freeze({ text: 'covered lanes and shaded gateways make movement between the houses deliberate', twinOf: 'caravan courts and covered lanes make movement through the merchant quarter deliberate', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  'palisade lines and river stairs reveal successive stages of expansion': Object.freeze([
    Object.freeze({ text: 'palisade lines and river stairs reveal successive stages of expansion', needs: Object.freeze(['palisade', 'river', 'tier: ≥ town']) }),
    Object.freeze({ text: 'painted gables and fenced garden plots face the lane', twinOf: 'palisade lines and river stairs reveal successive stages of expansion', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  'ward gates, shop fronts, and planted courtyards divide public from household space': Object.freeze([
    Object.freeze({ text: 'ward gates, shop fronts, and planted courtyards divide public from household space', needs: Object.freeze(['tier: ≥ town']) }),
    Object.freeze({ text: 'gates, low walls, and planted courtyards divide public from household space', twinOf: 'ward gates, shop fronts, and planted courtyards divide public from household space', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  'the main street ends at the administrative precinct': Object.freeze([
    Object.freeze({ text: 'the main street ends at the administrative precinct', needs: Object.freeze(['tier: ≥ town']) }),
    Object.freeze({ text: 'a straight lane runs between the houses to the oldest courtyard', twinOf: 'the main street ends at the administrative precinct', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  // BAR6-CULTURE (6a, B4, 2026-11-16): the bazaar's neighbourhood shrines are a town's; the twin names no neighbourhood and
  // presumes no house (the twins' form above: a twin is not held to a row at print). VETOABLE wording (the owner's).
  'shaded bazaar fronts open towards tanks, wells, and neighbourhood shrines': Object.freeze([
    Object.freeze({ text: 'shaded bazaar fronts open towards tanks, wells, and neighbourhood shrines', needs: Object.freeze(['market', 'institution: temple', 'tier: ≥ town']) }),
    Object.freeze({ text: 'shaded doorways open onto the ground between the houses', twinOf: 'shaded bazaar fronts open towards tanks, wells, and neighbourhood shrines', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  'causeways and managed water divide the settlement into organized neighbourhoods': Object.freeze([
    // BAR6-CULTURE (LAW 6 rule 6a, C209939): neighbourhoods are a town's (the chair's size ruling); was `tier: ≥ village`.
    Object.freeze({ text: 'causeways and managed water divide the settlement into organized neighbourhoods', needs: Object.freeze(['tier: ≥ town']) }),
    Object.freeze({ text: 'a raised path and a water channel run between the house compounds', twinOf: 'causeways and managed water divide the settlement into organized neighbourhoods', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  'carved stone, plastered courtyards, and workshop lanes layer sacred and commercial space': Object.freeze([
    Object.freeze({ text: 'carved stone, plastered courtyards, and workshop lanes layer sacred and commercial space', needs: Object.freeze(['market', 'tier: ≥ village']) }),
    Object.freeze({ text: 'plastered courtyards and shaded doorways stand among the houses', twinOf: 'carved stone, plastered courtyards, and workshop lanes layer sacred and commercial space', needs: Object.freeze(['tier: ≤ hamlet']) }),
  ]),
  'occupational quarters cluster around shared wells and water channels': Object.freeze([
    Object.freeze({ text: 'occupational quarters cluster around shared wells and water channels', needs: Object.freeze(['tier: ≥ town']) }),
    Object.freeze({ text: 'households cluster around shared wells and water channels', twinOf: 'occupational quarters cluster around shared wells and water channels', needs: Object.freeze(['tier: ≤ village']) }),
  ]),
  'a colonnaded market edge frames the busiest civic ground': Object.freeze([
    Object.freeze({ text: 'a colonnaded market edge frames the busiest civic ground', needs: Object.freeze(['market', 'tier: ≥ village']) }),
    Object.freeze({ text: 'a low wall and a shade tree mark the open ground between the houses', twinOf: 'a colonnaded market edge frames the busiest civic ground', needs: Object.freeze(['tier: ≤ hamlet']) }),
  ]),
  'workshops, shrines, and meeting halls crowd the approaches to the agora': Object.freeze([
    Object.freeze({ text: 'workshops, shrines, and meeting halls crowd the approaches to the agora', needs: Object.freeze(['market', 'institution: temple', 'tier: ≥ village']) }),
    Object.freeze({ text: 'a shade tree and a worn bench mark the ground where people meet', twinOf: 'workshops, shrines, and meeting halls crowd the approaches to the agora', needs: Object.freeze(['tier: ≤ hamlet']) }),
  ]),
  'Seasonal markets connect mobile producers to settled grain, metalwork, textiles, and administration.': Object.freeze([
    Object.freeze({ text: 'Seasonal markets connect mobile producers to settled grain, metalwork, textiles, and administration.', needs: Object.freeze(['market', 'tier: ≥ town']) }),
    Object.freeze({ text: 'Families on the move and families that stay barter with one another.', twinOf: 'Seasonal markets connect mobile producers to settled grain, metalwork, textiles, and administration.', needs: Object.freeze(['tier: ≤ village']) }),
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
    scope: 'A local blend in which both traditions stay visible.',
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
