/**
 * g2b-batch1-rows.mjs (SUPPLY 2, G2b batch 1): THE PROPOSED ROWS AS DATA, read by g2b-batch1.mjs (which writes the
 * TSV and checks every key against the goods table) and, once ruled, by the build. Changes nothing under src.
 *
 * A HOUSE: id; share (the id whose written recipe it shares by reference, else ''); wins (grounds, any one serves);
 * needs (three at most, counting wins as one); makes; dw (doesWorkOf); trade (the one shape of a house of trade);
 * sentence (why a house takes nothing or makes nothing); f (each fact's mark: w, n1..n3, m, d): 'R <row>' READ,
 * 'J <why>' JUDGED, 'L <row>; J <why>' a likeness of names judged; doubt.
 * ROWS: TDN TRADE_DEPENDENCY_NEEDS[name]; HTI HOUSE_TRADE_INPUT[id]; HNI HOUSE_NEED_INPUT[id]; MAT MATERIAL_OF[id];
 * RUNS RUNS_ON_BOUGHT[id]; IWN INDUSTRY_WATER_NEEDS (names list); RC RESOURCE_CHAINS[key]; FGD
 * INSTITUTION_FINISHED_GOODS_DEMAND[cat] by exact name; LINE a line of SUPPLY_CHAIN_NEEDS naming the house exactly;
 * CAT institutionalCatalog's row by name and tier (desc); RD RESOURCE_DATA[ground] (c commodities, t tradeGoods);
 * GATE an export gate's keyword (a likeness); SVC the service map's pattern (a likeness); E-89 the chair's ruling.
 */
const LOCAL_MARKET = 'a market of the town\'s own exchange: it takes no carried supply and needs no road';
export const HOUSES = [
  // ── THE OWNER'S CASES ──
  { id: 'carpenters_5_15', needs: [['sawn_timber', 'timber']], makes: ['building', 'furniture'], dw: ['cooper'],
    f: { n1: 'R TDN "Timber", HTI timber; J order: carpenters work planks, buy planks first', m: 'R TDN svcs construction, furniture; CAT city', d: 'R TDN svcs "barrel making"' },
    doubt: 'TDN says raw timber; the seat reads planks first, raw timber the stand-in' },
  { id: 'docks_port_facilities', needs: [['timber', 'sawn_timber', 'ship_timber']], makes: ['transport', 'building'],
    f: { n1: 'R TDN "Timber" (shipbuilding_timber, managed_forest); J order: piles and beams first', m: 'R LINE harbour_trade out Ship repair, Vessel maintenance; J cargo handling is transport (TDN svcs)' },
    doubt: 'ship timber last: the docks repair hulls but build none' },
  { id: 'sawmill_commercial', needs: [['timber', 'ship_timber']], makes: ['sawn_timber'],
    f: { n1: 'R HTI timber, MAT timber; J coastal timber saws too', m: 'R CAT town "producing planks and beams"' }, doubt: '' },
  { id: 'stone_quarry', wins: ['stone_quarry'], needs: [], makes: ['stone', 'cut_stone'],
    f: { w: 'R RC.stone raw stone; LINE raw_extraction.stone ground Stone quarry', m: 'R CAT town "and its dressing yards"; RC.stone intermediate cut stone' },
    doubt: 'one id over five tiers; the hamlet and village rows name no dressing yards' },
  { id: 'city_walls_and_gates', needs: [['cut_stone', 'stone']], makes: ['defence'],
    f: { n1: 'R TDN "Stone", LINE fortification raw Quarried stone; J masonry walls buy dressed stone first', m: 'R TDN svcs city defence, gate control' }, doubt: '' },
  { id: 'tanner_established', share: 'tannery', f: { n1: 'R HTI hides', n2: 'R IWN (names Tanner (established))', m: 'R CAT town "Produces high-quality leather"' }, doubt: '' },
  { id: 'tannery', needs: [['raw_hides'], ['fresh_water']], makes: ['leather'],
    f: { n1: 'R HTI hides; RC.hides raw animal hides', n2: 'R IWN', m: 'R CAT village "Converts hides into leather"; RC.hides intermediate leather' },
    doubt: 'the gate tann gives camel leather and boots: not taken (law 12)' },
  { id: 'tanners', share: 'tannery', f: { n1: 'R HTI hides', n2: 'R IWN (names Tanners)', m: 'R CAT town "Leather production"' }, doubt: '' },
  { id: 'cobbler_s_guild', needs: [['leather']], makes: ['boots'],
    f: { n1: 'J HTI says hides, a fault: shoemakers work tanned leather', m: 'R CAT town "producing boots, shoes, and sandals"' }, doubt: '' },
  { id: 'cobbler', share: 'cobbler_s_guild', f: { n1: 'J as the guild', m: 'R CAT village "Makes and repairs shoes and boots"' }, doubt: '' },
  { id: 'mill', needs: [['grain']], makes: ['flour'],
    f: { n1: 'R TDN "Grain"; HTI grain; RC.grain', m: 'R TDN svcs flour milling; RC.grain intermediate flour' }, doubt: 'water or wind: no need of water power (CAT village)' },
  { id: 'mills_2_5', needs: [['grain'], ['water_power']], makes: ['flour'], dw: ['mill'],
    f: { n1: 'R TDN "Grain + water power"; HTI grain', n2: 'R TDN "Grain + water power" (river_mills)', m: 'R TDN svcs flour milling', d: 'J the same grinding at scale' }, doubt: '' },
  { id: 'bakers_5_15', needs: [['flour', 'grain'], ['charcoal', 'firewood']], makes: ['bread'],
    f: { n1: 'R TDN "Grain", HTI grain; J a fault: bakers buy flour first, grain the stand-in', n2: 'R CAT charcoal_burner town "supply charcoal to ... bakers"', m: 'R TDN svcs bread and pastry; RC.grain final bread' }, doubt: '' },
  { id: 'butchers_3_8', needs: [['livestock', 'game_meat']], makes: ['meat', 'raw_hides'],
    f: { n1: 'R TDN "Livestock / game"; HNI livestock', m: 'R TDN svcs fresh meat; J slaughter yields the hides the tanner takes' },
    doubt: 'no salted meat: salt would be a fourth chain; preserved meat left to batch 2' },
  { id: 'garrison', needs: [['grain', 'bread', 'meat'], ['arms', 'bar_iron'], ['charcoal', 'coal']], makes: ['defence'],
    f: { n1: 'R TDN "Iron + grain + fuel"; J bread or meat from either house serves', n2: 'R TDN "Iron + grain + fuel"; FGD military consumer; J arms bought first', n3: 'R TDN "Iron + grain + fuel" (coal_deposits)', m: 'R LINE defense_security.garrison out Defence services' },
    doubt: 'grain first is what it would buy; home first lets bread or meat serve' },
  { id: 'wizard_s_tower', needs: [['ley_line'], ['reagents'], ['paper', 'books']], makes: ['magic', 'teaching'],
    f: { n1: 'R TDN "Magical ley lines" (magical_node)', n2: 'R LINE alchemy, magical_goods raw Arcane reagents', n3: 'J research and scribing take paper', m: 'R LINE spellcasting out Spellcasting; LINE scholarship out Research' }, doubt: '' },
  // ── THE HOUSES OF TRADE (the one shape) ──
  { id: 'daily_markets', trade: true, needs: [], makes: ['commerce'], sentence: LOCAL_MARKET,
    f: { m: 'R TDN svcs daily trade, commodity exchange' }, doubt: 'TDN says trade access + grain; the seat betters the leaning: a local market needs no road' },
  { id: 'multiple_market_squares', share: 'daily_markets', f: { m: 'R TDN svcs daily trade, wholesale, retail' }, doubt: 'as daily markets' },
  { id: 'weekly_market', share: 'daily_markets', f: { m: 'R TDN svcs market day trade' }, doubt: 'as daily markets' },
  { id: 'periodic_market', share: 'daily_markets', f: { m: 'R TDN svcs market day trade; CAT hamlet "No charter. Just habit"' }, doubt: '' },
  { id: 'market_square', share: 'daily_markets', f: { m: 'R TDN svcs daily trade' }, doubt: 'as daily markets' },
  { id: 'district_markets_5_10', share: 'daily_markets', f: { m: 'R TDN svcs district-level trade' }, doubt: 'as daily markets' },
  { id: 'auction_house', share: 'daily_markets', f: { m: 'R CAT town "Formal venue for selling high-value goods"' }, doubt: 'FGD lists it a consumer of luxury goods: dropped, it sells them' },
  { id: 'merchant_guilds_15_40', trade: true, needs: [['trade_access']], makes: ['commerce'],
    f: { n1: 'J long-distance trade needs an open road (E-92 leaning)', m: 'R CAT city "They handle much of the city\'s trade"' }, doubt: '' },
  { id: 'merchant_guilds_3_8', share: 'merchant_guilds_15_40', f: { n1: 'J as 15-40', m: 'R CAT town "Control trade in specific goods"' }, doubt: '' },
  { id: 'merchant_guilds_50_100', share: 'merchant_guilds_15_40', f: { n1: 'J as 15-40', m: 'R CAT metropolis "every major trade good and route"' }, doubt: '' },
  { id: 'major_annual_fairs', trade: true, needs: [['trade_access'], ['finance']], makes: ['commerce'],
    f: { n1: 'J international merchants come by road', n2: 'R CAT city "Letters of credit accepted"', m: 'R CAT city "International merchants"' }, doubt: '' },
  { id: 'annual_fair', share: 'merchant_guilds_15_40', f: { n1: 'J regional merchants come by road', m: 'R CAT town "Regional merchants"' }, doubt: '' },
  { id: 'caravan_masters_exchange', trade: true, needs: [['trade_access'], ['finance']], makes: ['commerce', 'transport'],
    f: { n1: 'R TDN "Capital + trade access"', n2: 'R TDN "Capital + trade access" (capital is finance, E-90 5 (a))', m: 'R LINE caravan_trade out Overland cargo transport; CAT city' }, doubt: '' },
  { id: 'caravaneer_s_post', trade: true, needs: [['trade_access']], makes: ['commerce', 'transport'],
    f: { n1: 'J caravans need an open road', m: 'R LINE caravan_trade out Overland cargo transport, Escorted caravan' }, doubt: 'no TDN capital: kept apart from the exchange' },
  { id: 'caravanserai', trade: true, needs: [['trade_access'], ['animal_feed', 'grain']], makes: ['hospitality', 'commerce'],
    f: { n1: 'J a waystation of the road', n2: 'R CAT hamlet "water, fodder, and protection"', m: 'R CAT village "sleeping quarters"; J commerce: the trade passes through it' }, doubt: 'its water is had at the oasis; no need written' },
  { id: 'warehouse_district', trade: true, needs: [['trade_access']], makes: ['transport'],
    f: { n1: 'J storage for goods of trade', m: 'J storage is transport by the goods table ("Goods storage")' }, doubt: '' },
  { id: 'merchant_warehouses', share: 'warehouse_district', f: { n1: 'J as the district', m: 'R CAT town "storing goods awaiting sale, transit"' }, doubt: '' },
  { id: 'international_trade_center', trade: true, needs: [['trade_access', 'harbour']], makes: ['commerce', 'finance'],
    f: { n1: 'R TDN "Trade access + harbour" ("crossroads or harbour")', m: 'R TDN svcs international trade, currency exchange, trade finance' }, doubt: '' },
  // ── THE REST OF THE LOOK CITY ──
  { id: 'fish_market', needs: [['fish', 'salted_fish']], makes: ['commerce'],
    f: { n1: 'R MAT fish; LINE fishing raw Fish catch', m: 'J a market gives the selling, not new fish (no circle)' }, doubt: 'a river city with no fishery ground buys its fish' },
  { id: 'charcoal_burner', needs: [['timber', 'firewood']], makes: ['charcoal'],
    f: { n1: 'R RUNS "Timber"; MAT timber', m: 'R CAT town "supply charcoal to the smelters, smiths, and bakers"' }, doubt: 'RUNS says bought timber; it does not win the woodland' },
  { id: 'furrier_s_district', needs: [['furs']], makes: ['clothing'],
    f: { n1: 'R LINE furs_north raw Furs and pelts', m: 'J fur processors make fur garments' }, doubt: 'no good for dressed fur; clothing the nearest' },
  { id: 'banking_houses', needs: [['precious_metals']], makes: ['finance'],
    f: { n1: 'R TDN "Precious metals"', m: 'R CAT city "Loans, currency exchange, letters of credit"; LINE transit_finance' }, doubt: '' },
  { id: 'inns_and_taverns_district', needs: [['ale', 'beer', 'wine'], ['bread', 'meat', 'grain']], makes: ['hospitality'],
    f: { n1: 'J an inn buys its drink', n2: 'R TDN "Grain"; J bread and meat first', m: 'R LINE tavern_social out Lodging, Meals and drink' }, doubt: '' },
  { id: 'coaching_inn', needs: [['ale', 'beer', 'wine'], ['bread', 'meat', 'grain'], ['animal_feed', 'grain']], makes: ['hospitality', 'transport'],
    f: { n1: 'J an inn buys its drink', n2: 'J meals at fixed hours (CAT town)', n3: 'R CAT town "stabling for relay horses"', m: 'R CAT town "scheduled coach departures, meals"' }, doubt: '' },
  { id: 'stable_district', needs: [['animal_feed', 'grain'], ['draft_horses', 'livestock']], makes: ['hospitality', 'transport'],
    f: { n1: 'J horses eat fodder', n2: 'R CAT town "horse trading"', m: 'R CAT town "stabling ... fresh mounts"' }, doubt: 'farriery\'s iron not written' },
  { id: 'beast_trainers', needs: [['livestock', 'draft_horses'], ['meat', 'animal_feed']], makes: ['trained_horses', 'hunting_dogs', 'trained_falcons'],
    f: { n1: 'J young animals to train', n2: 'J dogs and falcons eat meat', m: 'R CAT town "Horses, dogs, falcons, trained"; LINE animal_husbandry out' }, doubt: '' },
  { id: 'post_relay_station', needs: [['draft_horses'], ['animal_feed', 'grain']], makes: ['information'],
    f: { n1: 'R CAT town "a team of horses"', n2: 'J horses eat fodder', m: 'R CAT town "rapid message relay"; LINE intelligence' }, doubt: '' },
  { id: 'river_boatyard', needs: [['ship_timber', 'sawn_timber', 'timber'], ['rope']], makes: ['river_craft', 'fishing_boats'],
    f: { n1: 'R LINE shipbuilding raw Boatbuilding timber, Milled lumber', n2: 'R LINE shipbuilding raw Rope and cordage', m: 'R CAT village "barges, punts, ferries, fishing boats"' },
    doubt: 'tar (oakum) not brought back: flat river craft, judged no good of its own' },
  { id: 'toll_bridge', needs: [['trade_access'], ['stone', 'timber']], makes: ['tolls'],
    f: { n1: 'J a toll needs traffic', n2: 'R CAT village "basic maintenance"; J stone or timber', m: 'R CAT village "collects passage fees"; LINE crossroads_trade out Toll income' }, doubt: '' },
  { id: 'customs_house', needs: [['trade_access']], makes: ['tolls'],
    f: { n1: 'R CAT town "via the port or main roads"', m: 'R CAT town "Levies duties"; LINE crossroads_trade out Toll income' }, doubt: 'not a house of trade: it taxes trade, the trade does not pass through it as commerce' },
  { id: 'city_granaries', needs: [['grain']], makes: [], sentence: 'a store: it hands on the grain it takes, unchanged',
    f: { n1: 'R TDN "Grain" ("grain reserves at scale")', m: 'J nothing new comes out' }, doubt: 'or transport (goods storage); the seat leans to the sentence' },
  { id: 'public_bathhouse', needs: [['firewood', 'charcoal', 'coal'], ['fresh_water']], makes: ['hospitality'],
    f: { n1: 'R CAT town "heated water"; J fuel', n2: 'R CAT town "Communal bathing"', m: 'R LINE tavern_social' }, doubt: 'bathing has no service of its own; hospitality the nearest' },
  { id: 'assay_office', needs: [['precious_metals', 'precious_ore']], makes: ['assay_certificates'],
    f: { n1: 'R CAT town "Tests the purity of precious metals"', m: 'J the assay is certified (LINE precious_metals_mining mid Assay certificates)' }, doubt: '' },
  { id: 'specialized_metalworkers', needs: [['bar_iron', 'iron_ore'], ['charcoal', 'coal'], ['precious_metals']], makes: ['fine_arms', 'arms', 'jewellery'],
    f: { n1: 'R TDN "Metal ore + fuel"; HTI ironOre; J a fault: smiths buy bar iron first', n2: 'R TDN "Metal ore + fuel" (coal_deposits)', n3: 'R TDN (precious_metals)', m: 'R CAT city "Armorers, swordsmiths, jewelers"; FGD military supplier' }, doubt: '' },
  { id: 'luxury_goods_quarter', needs: [['precious_metals'], ['gems', 'cut_gems'], ['fine_cloth']], makes: ['jewellery', 'clothing', 'decorative_items'],
    f: { n1: 'R TDN "Luxury materials" (precious_metals)', n2: 'R TDN (gemstone_deposits)', n3: 'R TDN detail "fine wool"; J fine cloth', m: 'R TDN svcs luxury clothing, fine jewellery, decorative goods' },
    doubt: 'CAT "Silks, spices": spices and silk trade left out; a maker, not a house of trade' },
  { id: 'cooper', needs: [['timber', 'sawn_timber']], makes: ['barrels'],
    f: { n1: 'R HTI timber; J staves are split from logs', m: 'R CAT village "Makes barrels"' }, doubt: 'iron hoops not written' },
  { id: 'apothecary_district', needs: [['herbs'], ['honey']], makes: ['medicines', 'herbal_remedies', 'healing'],
    f: { n1: 'L LINE herbalism ("Apothecary"); J herbs for preparations', n2: 'J honey binds remedies', m: 'R CAT city "chirurgery ... herbal preparations ... medicines"' }, doubt: '' },
  { id: 'bowyers_fletchers_guild', needs: [['yew_wood', 'bow_staves'], ['ash_wood', 'arrow_shafts'], ['feathers']], makes: ['bows', 'arrows', 'crossbow_bolts'],
    f: { n1: 'R LINE bowyer_fletcher raw Yew wood; mid Bow staves', n2: 'R LINE raw Ash wood; mid Arrow shafts', n3: 'R LINE raw Feathers', m: 'R CAT city "standard arrows by the sheaf ... composite bows"' },
    doubt: 'sinew is a fourth need, left out (point 8)' },
  { id: 'weavers_textile_workers', needs: [['wool', 'flax']], makes: ['cloth'], dw: ['tailor_s_guild', 'dyer'],
    f: { n1: 'R TDN "Wool / flax"; HTI wool', m: 'R CAT town "Cloth production"', d: 'R TDN svcs garment tailoring, textile dyeing' }, doubt: '' },
  { id: 'potter', needs: [['clay'], ['firewood', 'peat', 'charcoal']], makes: ['pottery'],
    f: { n1: 'R MAT clay; RC.clay; LINE ceramics_brick raw Clay', n2: 'R LINE ceramics_brick raw Peat fuel, Firewood', m: 'R CAT village "plates, jugs, storage vessels"' }, doubt: '' },
  { id: 'tailor_s_guild', needs: [['finished_cloth', 'cloth']], makes: ['clothing', 'livery'],
    f: { n1: 'R CAT town "garments from finished cloth"', m: 'R LINE textile_finishing out Tailored garments, Livery and uniforms' }, doubt: '' },
  { id: 'chandler', needs: [['beeswax']], makes: ['candles', 'soap'],
    f: { n1: 'R CAT town "candles from tallow and beeswax"', m: 'R CAT town "candles ... soap"' }, doubt: 'tallow has no good; rope (CAT) left to the ropemaker' },
  { id: 'cartographer_s_guild', needs: [['paper']], makes: ['maps'],
    f: { n1: 'J maps are drawn on paper', m: 'R CAT city "regional maps, sea charts"; LINE cartography out Maps and charts' }, doubt: '' },
  { id: 'craft_guilds_30_80', needs: [['precious_metals'], ['glass']], makes: ['mirrors', 'decorative_items'],
    f: { n1: 'R CAT city "gold-beaters"', n2: 'R CAT city "mirror-makers"', m: 'R CAT city "gold-beaters, mirror-makers"' }, doubt: 'a body of many guilds; two named trades stand for it' },
  { id: 'alchemist_quarter', needs: [['herbs'], ['reagents'], ['precious_metals', 'bar_iron']], makes: ['alchemical_products', 'potions', 'reagents'],
    f: { n1: 'R TDN "Herbs + metals"', n2: 'L LINE alchemy ("Alchemist"); J reagents', n3: 'R TDN "Herbs + metals" (precious_metals)', m: 'R TDN svcs potions, alchemical components, transmutation' }, doubt: 'needs reagents and makes them: it refines raw into worked' },
  { id: 'parish_churches_10_30', needs: [['candles', 'incense']], makes: ['worship'],
    f: { n1: 'R FGD religious consumer "parish churches (10-30)"; J candles first', m: 'L LINE parish ("Parish church"); J religious services' }, doubt: '' },
  { id: 'burial_grounds_and_charnel_house', needs: [], makes: ['worship'], sentence: 'a ground of the dead: its work takes no carried supply',
    f: { m: 'J burial is a rite of worship' }, doubt: '' },
  { id: 'multiple_monasteries', needs: [['candles', 'incense'], ['paper']], makes: ['worship', 'books', 'healing'],
    f: { n1: 'J rites take candles', n2: 'J manuscripts take paper', m: 'R LINE parish out Religious services, Illuminated manuscripts, Medical care (basic)' }, doubt: '' },
  { id: 'almshouse', needs: [['bread', 'grain']], makes: ['worship'],
    f: { n1: 'R CAT town "Residents receive food and shelter"', m: 'R LINE parish out Poor relief (a name of worship)' }, doubt: '' },
  { id: 'guild_consortium', needs: [], makes: ['governance'], sentence: 'a body of guild masters: rule takes no carried supply',
    f: { m: 'R CAT city "holds effective civic power"' }, doubt: '' },
  { id: 'town_crier', needs: [], makes: ['information'], sentence: 'a voice in the square: it takes no carried supply',
    f: { m: 'R CAT town "reads proclamations, market prices, and news"' }, doubt: '' },
  { id: 'housing_500_4000_households', needs: [], makes: [], sentence: 'a dwelling: no supply and nothing made (E-89)',
    f: { m: 'R E-89 point 4 (dwellings)' }, doubt: '' },
  { id: 'aqueduct_or_water_system', needs: [], makes: ['fresh_water'], sentence: 'a water row: it draws the place\'s water',
    f: { m: 'R E-89 (the water rows give fresh water); viability.js WATER_ROW_NAMES' }, doubt: '' },
  { id: 'city_hall', needs: [['paper']], makes: ['governance', 'justice'],
    f: { n1: 'J records take paper', m: 'R LINE law_governance out Civil disputes, Notary services; J governance' }, doubt: '' },
  { id: 'multiple_courthouses', needs: [['paper']], makes: ['justice'],
    f: { n1: 'J records take paper', m: 'R CAT city "Commercial, criminal, and ecclesiastical courts"' }, doubt: '' },
  { id: 'workhouse', needs: [['bread', 'grain']], makes: ['labour'],
    f: { n1: 'R CAT town "receive shelter and food"', m: 'R CAT town "compulsory labour"; LINE slave_trade out Forced labour services' }, doubt: '' },
  { id: 'sewage_system', needs: [], makes: [], sentence: 'drainage under the streets: nothing taken, nothing carried out',
    f: { m: 'J its work is health, no good' }, doubt: '' },
  { id: 'professional_city_watch', needs: [['arms', 'bar_iron'], ['charcoal', 'coal', 'firewood']], makes: ['defence'],
    f: { n1: 'R TDN "Iron + fuel"; FGD military consumer; J arms first', n2: 'R TDN "Iron + fuel" ("fuel for maintenance forges")', m: 'R LINE defense_security.garrison out Defence services' }, doubt: '' },
  { id: 'scroll_scribe', needs: [['paper'], ['reagents']], makes: ['magic'],
    f: { n1: 'J scrolls are written on paper', n2: 'R FGD alchemical consumer "scroll scribe"; LINE magical_goods raw Arcane reagents', m: 'R LINE magical_goods mid Arcane scribing' },
    doubt: 'a scroll is carried but no good holds it; ink not brought back (the scribe makes it)' },
  { id: 'hired_blades', needs: [['arms']], makes: ['defence'],
    f: { n1: 'J fighters need arms', m: 'R CAT town "professional fighters ... bodyguard work"' }, doubt: '' },
  { id: 'dungeon_delving_supply_district', needs: [['arms', 'bar_iron'], ['precious_metals'], ['rope']], makes: ['fine_arms', 'hunting_equipment'],
    f: { n1: 'J warded weapons start from arms', n2: 'R CAT city "silver weapons"', n3: 'J delvers buy rope', m: 'R CAT city "Specialized adventuring gear. Warded weapons, silver weapons"' }, doubt: 'a shop of gear or a maker: the seat reads a maker' },
  { id: 'multiple_criminal_factions', needs: [], makes: ['crime'], sentence: 'gangs: their work takes no carried supply',
    f: { m: 'R CAT city "Competing gangs"' }, doubt: '' },
  { id: 'black_market', needs: [['paper']], makes: ['crime', 'forged_documents'],
    f: { n1: 'J forgery takes paper', m: 'R LINE black_market out Forged documents, Fencing stolen goods, Illegal services' }, doubt: 'contraband comes by smuggling, not made: left to the smugglers (batch 2)' },
  { id: 'brothel_red_light_district', needs: [['wine', 'ale', 'beer']], makes: ['entertainment'],
    f: { n1: 'J drink is sold there', m: 'J no service of its own; entertainment the nearest' }, doubt: '' },
  { id: 'river_ferry', needs: [['river_craft']], makes: ['transport'],
    f: { n1: 'R CAT village "A flat-bottomed ferry"', m: 'R CAT village "every crossing pays"; goods table "Ferries"' }, doubt: '' },
  { id: 'fuller', needs: [['cloth']], makes: ['finished_cloth'],
    f: { n1: 'R CAT village "Finishes woven cloth"; J HTI says wool, a fault', m: 'R CAT village "into durable textile"' }, doubt: '' },
  { id: 'citadel', needs: [['cut_stone', 'stone'], ['arms', 'bar_iron'], ['grain', 'bread']], makes: ['defence'],
    f: { n1: 'R TDN "Stone + iron + grain"', n2: 'R TDN "Stone + iron + grain"; FGD military consumer', n3: 'R TDN "Stone + iron + grain"', m: 'R TDN svcs last-resort defence' }, doubt: '' },
  { id: 'enchanter_s_shop', needs: [['reagents'], ['gems', 'precious_metals']], makes: ['magic'],
    f: { n1: 'R FGD alchemical consumer; LINE magical_goods raw Arcane reagents', n2: 'J an item to enchant', m: 'R LINE magical_goods out Weapon enchantment, Utility enchantments' }, doubt: '' },
  { id: 'sage_s_quarter', needs: [['paper', 'paper_materials'], ['books', 'rare_texts']], makes: ['teaching', 'books', 'information'],
    f: { n1: 'R TDN "Paper materials"; J paper first', n2: 'R LINE scholarship raw Rare texts', m: 'R LINE scholarship out Research, Books; LINE intelligence out Information brokerage' }, doubt: 'needs books and makes them: copies from originals' },
  { id: 'front_businesses', needs: [], makes: ['crime'], sentence: 'covers for crime: no carried supply of their own',
    f: { m: 'R LINE black_market out Illegal services' }, doubt: '' },
  { id: 'rookery', needs: [['grain']], makes: ['information'],
    f: { n1: 'J message birds eat grain', m: 'R CAT town "A loft of message birds"' }, doubt: '' },
  { id: 'bardic_college', needs: [], makes: ['teaching', 'entertainment'], sentence: 'music and teaching: instruments have no good',
    f: { m: 'R LINE performance out Performances, Musical education' }, doubt: 'FGD lists it a consumer of luxury goods (a class): dropped' },
  { id: 'multiple_adventurers_guilds', needs: [['arms', 'fine_arms'], ['potions', 'herbal_remedies']], makes: ['adventuring', 'defence'],
    f: { n1: 'J adventurers buy arms', n2: 'J and remedies', m: 'R LINE adventuring_escort out Armed escort, Dungeon clearance' }, doubt: '' },
];

// ── THE GROUNDS: what each gives; each good marked. Conditions from the accepted sources' table (SUPPLY 1 STATE).
export const GROUNDS = {
  alpine_pasture: { gives: ['wool', 'livestock', 'dairy', 'raw_hides', 'pasture'], f: 'R RD.c wool, livestock, dairy, animal hides; J pasture' },
  ancient_grove: { gives: ['herbs', 'honey', 'sacred_wood', 'ritual_components'], f: 'R RD.c medicinal_herbs, honey; RD.t Sacred wood, Ritual components' },
  ancient_ruins: { gives: ['recovered_artefacts', 'rare_texts'], f: 'R RD.t Recovered artefacts, Rare texts; J RD.c trade_access a tag, dropped' },
  camel_herds: { gives: ['camels', 'livestock', 'dairy', 'wool', 'raw_hides'], f: 'R RD.t Draft camels; RD.c livestock, dairy, wool, animal hides' },
  coal_deposits: { gives: ['coal', 'peat'], f: 'R RD.t Coal, Peat fuel' },
  crossroads_position: { gives: ['trade_access'], f: 'R RD.c trade_access' },
  date_palms: { gives: ['dates', 'palm_products'], f: 'R RD.c dates; LINE date_palm_harvest raw Palm products' },
  deep_harbour: { gives: ['harbour', 'sea_access'], f: 'R RD.c maritime_access; shortage import "Deepwater harbour access"' },
  defended_pass: { gives: ['mountain_pass', 'strategic_position', 'trade_access'], f: 'R RD.c trade_access; sources table; J a pass carries a road' },
  desert_salt: { gives: ['salt'], f: 'R RD.c salt' },
  fertile_floodplain: { gives: ['grain', 'livestock', 'farmland'], f: 'R RD.c grain, livestock; J farmland' },
  fishing_grounds: { gives: ['fish'], f: 'R RD.c fish; J RD.c salt dropped (salt is the salt flats\')' },
  foraging_areas: { gives: ['herbs', 'honey', 'beeswax'], f: 'R RD.c honey, medicinal_herbs; LINE beekeeping_wax (ground Wild foraging areas) raw Beeswax' },
  gemstone_deposits: { gives: ['gems'], f: 'R RD.t Raw gemstones; J cut gems are a cutter\'s' },
  glass_sand: { gives: ['glass_sand', 'sand'], f: 'R RC.sand raw; RD.t Raw sand' },
  grain_fields: { gives: ['grain', 'flax', 'hops', 'farmland'], f: 'R RD.c grain; TDN weavers "Wool / flax" (grain_fields); LINE brewing (ground Grain fields) raw Hops; J farmland; J flour a mill\'s' },
  grazing_land: { gives: ['livestock', 'wool', 'dairy', 'raw_hides', 'pasture'], f: 'R RD.c livestock, wool, dairy, animal hides; J pasture; J leather a tanner\'s' },
  hot_springs: { gives: ['hot_springs', 'healing_waters'], f: 'R RD.t Healing waters (bottled); sources table' },
  hot_springs_mineral: { gives: ['hot_springs', 'mineral_salts', 'alum', 'sulfur'], f: 'R RD.t Mineral salts, Alum, Sulfur; sources table' },
  hunting_grounds: { gives: ['game_meat', 'furs', 'raw_hides', 'hunting_trophies', 'feathers'], f: 'R RD.c game meat, animal hides, furs; RD.t Hunting trophies; J feathers of game birds' },
  iron_deposits: { gives: ['iron_ore'], f: 'R RD.t Iron ore; J RD.c iron, metalwork are tags of the smiths\'' },
  magical_node: { gives: ['ley_line', 'arcane_energy', 'reagents'], f: 'R RD.t Arcane reagents; TDN "Magical ley lines"; sources table' },
  managed_forest: { gives: ['timber', 'firewood', 'yew_wood', 'ash_wood'], f: 'R RD.c timber; LINE bowyer_fletcher (ground Managed woodland) raw Yew wood, Ash wood; J firewood' },
  marshlands: { gives: ['reeds', 'peat', 'waterfowl', 'herbs', 'honey'], f: 'R RD.t Reeds and thatch, Peat fuel, Waterfowl; RD.c medicinal_herbs, honey' },
  mountain_timber: { gives: ['timber', 'firewood'], f: 'R RD.t Hewn timber; LINE mountain_timber_harvest mid Firewood' },
  oasis_water: { gives: ['fresh_water', 'dates'], f: 'R RD.c water, dates' },
  precious_metals: { gives: ['precious_ore'], f: 'J veins give ore; RD.t Precious metals is bullion, a smelter\'s' },
  river_clay: { gives: ['clay'], f: 'R RD.c clay; J pottery a potter\'s' },
  river_fish: { gives: ['fish'], f: 'R RD.c fish' },
  river_mills: { gives: ['water_power'], f: 'R shortage import "Milling capacity"; J RD.c flour, processed textiles are the mills\'' },
  salt_flats: { gives: ['salt'], f: 'R RD.c salt' },
  shipbuilding_timber: { gives: ['ship_timber', 'timber'], f: 'R RD.t Shipbuilding timber; RD.c timber' },
  stone_quarry: { gives: ['stone'], f: 'R RD.c stone; J building materials a class, cut stone the quarry house\'s' },
};

// ── THE CLASS MARK (point 3): names that stand for a set and that nothing yields.
export const CLASSES = {
  fuel: 'charcoal, coal, peat, firewood', food: 'grain, bread, meat, fish, ...', produce: 'grain, fruit, dates, flax, ...',
  raw_materials: 'any raw good', trade_goods: 'any carried good', building_materials: 'cut_stone, stone, bricks, sawn_timber, timber',
  luxury_goods: 'jewellery, fine_cloth, cut_gems, spices, ...', luxury_materials: 'precious_metals, gems, fine_cloth, silk_cocoons',
  manufactured_goods: 'any finished good of a guild', foraged_goods: 'herbs, honey, beeswax, fruit', provisions: 'bread, preserved_meat, salted_fish, cheese, dried_fruit',
  rare_materials: 'mineral_salts, sulfur, alum, gems', religious_supplies: 'candles, incense, books',
};

// ── THE SERVICES (point 5): also had over an open road?
export const SERVICES = {
  finance: [true, 'R ruling E-92 3 (e)'], justice: [true, 'R IMPORT_GOODS_BY_TIER "Legal services", "Advanced legal expertise"'],
  transport: [true, 'R UPSTREAM_IMPORT_LABELS "Warehousing and logistics services"'], information: [true, 'R UPSTREAM_IMPORT_LABELS "Route maps and intelligence"'],
  healing: [true, 'R IMPORT_GOODS_BY_TIER "Advanced medical care"'], governance: [true, 'R IMPORT_GOODS_BY_TIER "Political legitimacy"'],
  adventuring: [false, 'J delvers are hired where they stand'], building: [false, 'J builders work on the site'], commerce: [false, 'J a house of trade gives it here'],
  crime: [false, 'J'], defence: [false, 'J defence is where the soldiers stand'], entertainment: [false, 'J'], hospitality: [false, 'J'],
  labour: [false, 'J'], magic: [false, 'J'], teaching: [false, 'J'], tolls: [false, 'J a toll is taken where it is paid'], worship: [false, 'J'],
};

// ── THE PLACE'S CONDITIONS this batch needs (SUPPLY_PLACE_GIVES, form accepted E-90 5 (g)).
export const PLACE_GIVES = {
  fresh_water: ['water:river', 'water:coast'], trade_access: ['route:road', 'route:river', 'route:port', 'route:crossroads'],
  harbour: ['route:port'], water_power: ['water:river'],
};

// ── THE CHAIR'S RULING OF BATCH 1 (its message to SUPPLY 2, queued 06:49:58 UTC on 2026-12-12), applied here so the
// proposal above stays as it was proposed. Every row not named stands. `uses`: what a house takes where it is made here
// and never buys (three lists at most, each ordered like a need). Goods the ruling adds to the goods table: PENDING_GOODS.
export const PENDING_GOODS = { tallow: 'raw' };
const FUEL = ['charcoal', 'firewood'];
const R = {
  // the chair's message of 06:59 UTC, rule 3: a house that wins a ground makes what that ground gives here, by
  // derivation; its `makes` lists only what it adds.
  stone_quarry: { makes: ['cut_stone'] },
  mills_2_5: { dw: [] },
  butchers_3_8: { makes: ['meat', 'raw_hides', 'tallow'] },
  chandler: { needs: [['tallow', 'beeswax']] },
  inns_and_taverns_district: { needs: [['ale', 'beer', 'wine', 'grain'], ['grain', 'bread', 'meat']] },
  coaching_inn: { needs: [['ale', 'beer', 'wine', 'grain'], ['grain', 'bread', 'meat'], ['animal_feed', 'grain']] },
  almshouse: { needs: [['grain', 'bread']] },
  workhouse: { needs: [['grain', 'bread']] },
  alchemist_quarter: { needs: [['herbs'], ['precious_metals', 'bar_iron']] },
  sage_s_quarter: { needs: [['paper', 'paper_materials']], uses: [['rare_texts']] },
  black_market: { needs: [], makes: ['crime'], sentence: 'a market of crime: no house of crime makes a carried good' },
  bakers_5_15: { needs: [['flour', 'grain']], uses: [FUEL] },
  wizard_s_tower: { needs: [['ley_line'], ['reagents']], uses: [['paper', 'books']] },
  beast_trainers: { needs: [['livestock', 'draft_horses']], uses: [['meat', 'animal_feed']] },
  toll_bridge: { needs: [['trade_access']], uses: [['stone', 'timber']] },
  public_bathhouse: { needs: [['fresh_water']], uses: [['firewood', 'charcoal', 'coal']] },
  apothecary_district: { needs: [['herbs']], uses: [['honey']] },
  multiple_monasteries: { needs: [], uses: [['candles', 'incense'], ['paper']], sentence: 'a house of prayer: its work depends on no supply' },
  parish_churches_10_30: { needs: [], uses: [['candles', 'incense']], sentence: 'a house of prayer: its work depends on no supply' },
  city_hall: { needs: [], uses: [['paper']], sentence: 'rule and record: its work depends on no supply' },
  multiple_courthouses: { needs: [], uses: [['paper']], sentence: 'courts: their work depends on no supply' },
  hired_blades: { needs: [], uses: [['arms']], sentence: 'fighters for hire: their work depends on no supply' },
  rookery: { needs: [], uses: [['grain']], sentence: 'a loft of message birds: its work depends on no supply' },
  river_ferry: { needs: [], uses: [['river_craft']], sentence: 'a crossing: its work depends on no supply' },
  // the chair's unit T (07:58 UTC): a paper of an office stands on no trade list; the office gives finance.
  assay_office: { needs: [], uses: [['precious_metals', 'precious_ore']], makes: ['finance'], sentence: 'an assay: its work depends on no supply', f: { m: 'R CAT town "Charges fees per assay"; the chair\'s unit T' } },
  brothel_red_light_district: { needs: [], uses: [['wine', 'ale', 'beer']], sentence: 'its work depends on no supply' },
  enchanter_s_shop: { needs: [['reagents']], uses: [['gems', 'precious_metals']] },
  dungeon_delving_supply_district: { needs: [['arms', 'bar_iron'], ['precious_metals']], uses: [['rope']] },
  multiple_adventurers_guilds: { needs: [], uses: [['arms', 'fine_arms'], ['potions', 'herbal_remedies']], sentence: 'adventurers: their work depends on no supply' },
};
for (const h of HOUSES) if (R[h.id]) Object.assign(h, R[h.id], { ruled: 'changed by the ruling' });
// B (1): the four stand-in pairs that share no good are removed at the build (coal deposits for iron deposits, date
// palms for grain fields, gemstone deposits for precious metal veins, stone quarry for iron deposits).
export const STANDIN_REMOVED = [['coal_deposits', 'iron_deposits'], ['date_palms', 'grain_fields'], ['gemstone_deposits', 'precious_metals'], ['stone_quarry', 'iron_deposits']];
// A.1: the services' field is `reach: 'here' | 'road'` on every service (the account's name, for `overRoad`).

// ── THE CHAIR'S K-RULINGS (its message of 09:03 UTC on 2026-12-12), applied to batch 1's rows: K1 the mills' water power
// a use; K2 (a) the stone quarry works a deposit only where the record names its ground.
const K = {
  mills_2_5: { needs: [['grain']], uses: [['water_power']] },
  stone_quarry: { deposit: true },
};
for (const h of HOUSES) if (K[h.id]) Object.assign(h, K[h.id], { ruled: 'changed by the K-rulings' });

// ── K5 (the chair's ruling of 10:07 UTC on 2026-12-12): the houses of prayer want candles and incense, two lists, in
// place of the use; the monasteries keep their use of paper.
const K5 = {
  parish_churches_10_30: { uses: undefined, wants: [['candles'], ['incense']] },
  multiple_monasteries: { uses: [['paper']], wants: [['candles'], ['incense']] },
};
for (const h of HOUSES) if (K5[h.id]) { Object.assign(h, K5[h.id], { ruled: 'changed by K5' }); if (!h.uses) delete h.uses; }
