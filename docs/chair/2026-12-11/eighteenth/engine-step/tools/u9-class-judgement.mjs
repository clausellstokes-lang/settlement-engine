// ENGINE STEP 12, THE CLASS MEASURE: THIS SEAT'S JUDGEMENT (N-38 point 2 (k)'s column), one reason each. For a catalogue
// house and an entry a gate word lets it open: is the house a MAKER, a WINNER or a GIVER of that entry's good, or a house
// of ACCESS or of SALE, or OTHER (a house of another trade, which the word reaches by its letters alone). A judgement,
// not a ruling: the chair rules pair by pair. Read by `u9-class-measure.mjs`. Changes nothing under src or tests.

/** Each row: [house ids], [[entry pattern, role, reason], ...]; the first row whose pattern reads the entry answers. */
const R = [
  [['alchemist_quarter', 'alchemist_shop'], [[/./, 'MAKER', 'it brews the reagents and potions it sells (N-29 point 7 (e): the Alchemist shop makes reagents)']]],
  [['planar_traders', 'planar_embassy'], [[/./, 'GIVER', 'it gives the planar access the entry names (N-29 point 7 (e))']]],
  [['sage_s_quarter'], [
    [/^Rare texts$/, 'WINNER', 'it wins the ruins, whose ground gives rare texts (N-29 point 7 (e))'],
    [/^Books/, 'MAKER', 'its scholars write and copy books'],
    [/./, 'GIVER', 'it gives the research the scholarly service names']]],
  [['great_library'], [[/^Books/, 'MAKER', 'its copyists make books'], [/./, 'GIVER', 'it gives research access, the service the entry names']]],
  [['message_network_high_magic'], [[/./, 'OTHER', 'a house of messages; ruled no house of texts (N-38 point 2 (h)); `sage` read inside "Message"']]],
  [['mine', 'mine_open_cast'], [
    [/^(Precious metals|Raw gemstones|Iron ore)$/, 'WINNER', 'it digs the ore or the stones the entry names'],
    [/./, 'OTHER', 'it digs; it does not mint, cut, set or forge the worked good']]],
  [['smelter'], [[/^Precious metals$/, 'MAKER', 'it smelts the ore into the metal (N-29 point 7 (e))'], [/./, 'OTHER', 'it smelts; it neither digs ore nor works the finished good']]],
  [['jeweller'], [[/^(Jewellery|Cut gemstones|Luxury goods|Fine metalwork and jewelry)$/, 'MAKER', 'it cuts and sets the stones and the metal'], [/./, 'OTHER', 'it works bought metal and stones; it neither digs nor smelts them']]],
  [['luxury_goods_quarter'], [[/./, 'SALE', 'a quarter where luxuries are sold']]],
  [['specialized_metalworkers'], [[/^(Precious metals|Iron ore)$/, 'OTHER', 'it works metal others win and smelt'], [/./, 'MAKER', 'it forges the fine metalwork and arms']]],
  [['blacksmith', 'blacksmiths_3_10', 'resident_smith_part_time'], [[/^Iron ore$/, 'OTHER', 'a smith works bought iron; it digs no ore'], [/./, 'MAKER', 'a smith forges the tools, metalwork and arms']]],
  [['mint', 'mint_official'], [[/./, 'MAKER', 'it strikes the coin']]],
  [['stone_quarry'], [[/./, 'WINNER', 'it cuts the stone from the quarry']]],
  [['mill', 'mills_2_5'], [[/^Fulled cloth$/, 'OTHER', 'a grain mill grinds; the fuller fulls the cloth'], [/./, 'MAKER', 'it grinds the grain into flour']]],
  [['maltster'], [[/./, 'OTHER', 'it malts grain for brewing; it grinds no flour (the writer\'s own predicate names it for `mill`)']]],
  [['sawmill', 'sawmill_commercial'], [[/(flour|grain)/i, 'OTHER', 'it saws timber; `mill` read inside "Sawmill"'], [/(timber|lumber|planks)/i, 'MAKER', 'it saws the timber into boards and planks'], [/./, 'OTHER', 'it saws timber; it fulls no cloth (`mill` read inside "Sawmill")']]],
  [['carpenter', 'carpenter_part_time', 'carpenters_5_15'], [[/^(Hardwood beams|Hewn timber)$/, 'MAKER', 'a carpenter hews and shapes the beams'], [/./, 'OTHER', 'a carpenter works wood others fell, saw or burn']]],
  [['woodcutter_s_camp'], [[/^Charcoal$/, 'OTHER', 'it fells wood; the charcoal burner burns it'], [/./, 'WINNER', 'it fells the timber the entry is made of']]],
  [['charcoal_burner'], [[/^Charcoal$/, 'MAKER', 'it burns wood into charcoal'], [/./, 'OTHER', 'it burns charcoal; it neither saws nor hews timber']]],
  [['shipyard'], [[/(River craft|Ship construction|vessels|barges)/, 'MAKER', 'it builds the ships'], [/./, 'OTHER', 'it builds ships; it carries no cargo or passengers and fells no timber']]],
  [['river_boatyard'], [[/(River craft|Ship construction|barges)/, 'MAKER', 'it builds the river boats'], [/./, 'OTHER', 'it builds boats; it carries no freight']]],
  [['docks_port_facilities'], [[/(fish|seafood|catch|Fish oil)/i, 'ACCESS', 'the landing where the catch comes ashore; it fishes nothing'], [/./, 'GIVER', 'it gives the passage, berths and port service the entry names']]],
  [['harbour_master_s_office'], [[/./, 'ACCESS', 'the office that regulates the harbour; it neither fishes nor carries']]],
  [['airship_docking_high_magic'], [[/^Airship freight/, 'GIVER', 'it gives the air freight service'], [/./, 'OTHER', 'an air dock; `dock` read at the start of "docking"; it takes no fish and gives no sea passage']]],
  [['teleportation_circle'], [[/./, 'OTHER', 'a circle of magical travel; `port` read inside "Teleportation"']]],
  [['barge_and_river_transport_company'], [[/(fish|seafood|catch|Fish oil)/i, 'ACCESS', 'it carries goods by river; it fishes nothing'], [/^(Ship passage|Maritime trade access)$/, 'OTHER', 'a river carrier; `port` read inside "transport"; no deep-water passage'], [/./, 'GIVER', 'it carries freight by water']]],
  [['river_ferry'], [[/(fish|catch)/i, 'ACCESS', 'it ferries people across; it fishes nothing'], [/./, 'GIVER', 'it carries by water']]],
  [['fishing_community', 'fisher_s_landing'], [[/(fish|seafood|catch|Fish oil)/i, 'WINNER', 'it takes the catch'], [/./, 'OTHER', 'fishers carry no freight; the table reads them as proof of water']]],
  [['fishmonger'], [[/./, 'SALE', 'it sells the catch others take']]],
  [['fish_market'], [[/(fish|seafood|catch|Fish oil)/i, 'SALE', 'a market where the catch is sold'], [/./, 'OTHER', 'a fish market sells fish, not camels']]],
  [['hunter_s_lodge'], [[/./, 'WINNER', 'its hunters take the game, its pelts and trophies']]],
  [['wildfowler'], [[/^Game meat$/, 'WINNER', 'it takes wildfowl, which is game'], [/./, 'OTHER', 'it takes birds; neither pelts nor trophies']]],
  [['warden_s_lodge'], [[/./, 'ACCESS', 'it keeps the grounds and its game; hunters take it']]],
  [['furrier_s_district'], [[/^Furs and pelts$/, 'MAKER', 'its furriers dress the pelts into furs'], [/./, 'OTHER', 'furriers work pelts; they take no game and mount no trophies']]],
  [['stable_yard', 'stable_master', 'stable_district'], [[/./, 'ACCESS', 'it keeps and lets beasts others breed; it makes no wool or leather']]],
  [['caravanserai'], [[/(hospitality|Hospitality)/, 'GIVER', 'it lodges travellers'], [/./, 'ACCESS', 'it lodges caravans and their beasts; it breeds none']]],
  [['periodic_market', 'weekly_market', 'market_square', 'daily_markets', 'multiple_market_squares', 'district_markets_5_10', 'black_market', 'black_market_bazaar'], [[/./, 'SALE', 'a market where the herds\' goods are sold']]],
  [['slave_market', 'slave_market_district'], [[/./, 'OTHER', 'a market in people; `market` reaches it by its letters']]],
  [['whisper_market'], [[/./, 'OTHER', 'a market in secrets; `market` reaches it by its letters']]],
  [['tannery', 'tanners', 'tanner_established'], [[/^(Tanned leather|Camel leather)$/, 'MAKER', 'it tans the hides into leather'], [/./, 'OTHER', 'a tanner\'s leather is not yet the finished good; the cobbler finishes it (BAR6-RECORD (b))']]],
  [['cobbler', 'cobbler_s_guild'], [[/./, 'MAKER', 'it makes the boots and leather goods']]],
  [['dairy_farmer', 'brickmaker', 'potter', 'fuller', 'dyer', 'cooper', 'bakers_5_15', 'salt_works', 'weavers_textile_workers', 'tailor', 'tailor_s_guild', 'bowyer_fletcher', 'bowyers_fletchers_guild', 'printing_house', 'scroll_scribe', 'village_scribe'], [[/./, 'MAKER', 'it makes the good by its own trade']]],
  [['glassblower', 'glassmakers'], [[/^Raw sand$/, 'OTHER', 'a glasshouse buys and melts the sand; the land gives it'], [/./, 'MAKER', 'it makes the glass']]],
  [['monastery_or_friary', 'multiple_monasteries', 'major_monasteries_5_10'], [[/^Books/, 'MAKER', 'its scriptorium copies books'], [/./, 'GIVER', 'it receives the pilgrims']]],
  [['cathedral_10_000_only', 'great_cathedral'], [[/./, 'GIVER', 'it receives the pilgrims']]],
  [['chroniclers_exchange'], [[/./, 'MAKER', 'its chroniclers write and copy records']]],
  [['wizard_s_tower'], [[/^Books/, 'MAKER', 'its wizards write spellbooks and treatises'], [/./, 'GIVER', 'it gives the magical service']]],
  [['hedge_wizard', 'traveling_hedge_wizard'], [[/^Books/, 'OTHER', 'a hedge wizard writes no books for trade'], [/./, 'GIVER', 'it gives the magical service']]],
  [['wayside_inn', 'travelers_inn', 'inn_multiple', 'coaching_inn', 'inns_and_taverns_district', 'taverns_5_20', 'alehouse', 'ale_house', 'waystation', 'public_bathhouse'], [[/./, 'GIVER', 'it lodges, feeds or bathes travellers']]],
  [['toll_bridge', 'customs_house', 'gates_if_walled', 'city_walls_and_gates'], [[/./, 'GIVER', 'the toll is taken there']]],
  [['banking_district', 'banking_houses', 'money_changers', 'courthouse', 'multiple_courthouses', 'multiple_court_buildings', 'academy_of_magic', 'mages_guild', 'bardic_college', 'colosseum_arena', 'opera_house', 'multiple_theaters', 'major_hospital', 'hospital_network', 'small_hospital', 'mercenary_quarter', 'free_company_hall', 'hireling_hall', 'hired_blades'], [[/./, 'GIVER', 'it gives the service the entry names']]],
  [['multiple_garrisons', 'professional_city_watch'], [[/./, 'OTHER', 'a garrison or a watch is not for hire (D1); the service asks a hiring house beside it']]],
];

/** @param {string} id @param {string} entry @returns {[string, string]} */
export function judge(id, entry) {
  for (const [ids, rules] of R) {
    if (!ids.includes(id)) continue;
    for (const [re, role, why] of rules) if (re.test(entry)) return [role, why];
  }
  return ['UNJUDGED', ''];
}
export const MAKING = new Set(['MAKER', 'WINNER', 'GIVER']);

// THE CHAIR'S RULING OF 14:28 UTC ON 2026-12-13 (to go on the record as N-43), point 2: every pair judged MAKER, WINNER
// or GIVER enters the makers' table EXCEPT these (the chair's judgement, by each house's own catalogue words).
const RULED_OUT = [
  ['Airship freight services (cargo, mooring)', ['barge_and_river_transport_company', 'docks_port_facilities', 'river_ferry']], // (a)
  ['Books and manuscripts', ['chroniclers_exchange', 'great_library', 'wizard_s_tower']], // (b)
  ['Hospitality for travellers', ['public_bathhouse']], ['Pilgrim hospitality', ['public_bathhouse']], // (c)
  ['Military contract services', ['hireling_hall']], // (d)
  ['Milled timber', ['woodcutter_s_camp']], ['Hardwood beams', ['woodcutter_s_camp']], // (e)
];
/** Does the pair enter the makers' table by the ruling? (f): an entry that is not exported and keys no good holds no row. */
export function enters(id, entry) {
  if (!MAKING.has(judge(id, entry)[0])) return false;
  if (/^\(.*not exported\)$/.test(entry)) return false; // (f)
  return !RULED_OUT.some(([e, ids]) => e === entry && ids.includes(id));
}
