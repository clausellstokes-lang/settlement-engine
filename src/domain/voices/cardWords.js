/**
 * domain/voices/cardWords.js — A CARD-LEVEL WORD, ANSWERED BY THE CARD (S-G1; the eleventh chair's ruling G1-1 point 2:
 * "a card-level word is answered by the card, not by a new atom").
 *
 * Some of the writer's `needs` words name what KIND of house the card is (a mill, not a granary; a church that buries,
 * not a wayside shrine; a force that keeps weapons, not a wall). The vocabulary's atoms are the TOWN's, so none can say
 * what one card is. The card answers it from its OWN identity: the house's CATALOGUE ID, against the ids each word holds
 * for below, every id read off the catalogue (`data/institutionalCatalog.js`; the leaf's test holds each to it), never
 * off a name's spelling. A custom house (no catalogue id) answers no card word. A version that names a card word is
 * eligible on a card only where every card word it names holds.
 *
 *   cardWordHolds(word, catalogId)   true where the catalogue id is one the word holds for
 *   cardNotHolds(word, catalogId)    true where the house is known and is NOT one the negated word names (G1-9)
 *   powerWordHolds(word, archetype)  true where the power card's kind holds the word (G1-9)
 *   cardAdmits(version, card)        every word a version names holds for its card
 *
 * Pure data and one reader. Imports nothing.
 * @enforced-by tests/domain/voices/voicePlan.test.js
 */

/** the inn family's houses that serve food and drink (writer B's list, G1-9) */
const FOOD_AND_DRINK = Object.freeze(['wayside_inn', 'alehouse', 'ale_house', 'travelers_inn', 'inn_multiple', 'taverns_5_20', 'coaching_inn',
  'inns_and_taverns_district', 'caravanserai', 'waystation']);

/** The houses that give alms (V-4 (H)): read by three of the office words. */
const ALMS = Object.freeze(['parish_church', 'parish_churches_2_5', 'parish_churches_10_30', 'parish_churches_50_100', 'priest_resident', 'monastery_or_friary',
  'multiple_monasteries', 'major_monasteries_5_10', 'cathedral_10_000_only', 'great_cathedral', 'almshouse', 'foundling_home']);

/** @type {Readonly<Record<string, ReadonlyArray<string>>>} the word → the catalogue ids it holds for */
export const CARD_WORDS = Object.freeze({
  // a healer, an apothecary or a hospital (not an almshouse or a foundling home)
  medicine: Object.freeze(['apothecary', 'apothecary_established', 'apothecary_district', 'small_hospital', 'major_hospital',
    'hospital_network', 'healer_divine_1st_level', 'midwife']),
  // farmland or grazing (not a hunter or a beast trainer)
  fences: Object.freeze(['subsistence_farming', 'farmland', 'common_grazing_land', 'shepherd', 'shepherd_collective', 'dairy_farmer']),
  // a mill or a bakery (not a granary or a root cellar)
  'flour or bread': Object.freeze(['mill', 'mills_2_5', 'bakers_5_15']),
  // a hall with a staff: the seat's offices and the courts
  clerks: Object.freeze(['town_hall', 'city_hall', 'courthouse', 'multiple_courthouses', 'multiple_court_buildings', 'city_administration',
    'palace_government_complex', 'royal_seat', 'town_council', 'mayor_and_council', 'city_state_government']),
  // a church, a churchyard or a burial ground (not a shrine or a grove)
  burials: Object.freeze(['parish_church', 'parish_churches_2_5', 'parish_churches_10_30', 'parish_churches_50_100', 'cathedral_10_000_only',
    'great_cathedral', 'burial_ground', 'graveyard', 'parish_burial_grounds', 'burial_grounds_and_charnel_house', 'cemetery_network']),
  // a house that marries: a church and its priest
  weddings: Object.freeze(['parish_church', 'parish_churches_2_5', 'parish_churches_10_30', 'parish_churches_50_100', 'cathedral_10_000_only',
    'great_cathedral', 'priest_resident']),
  // a force (not walls or a palisade)
  'weapons kept': Object.freeze(['village_watch', 'town_watch', 'professional_city_watch', 'garrison', 'multiple_garrisons', 'barracks',
    'citadel', 'citizen_militia', 'household_levy', 'free_company_hall', 'mercenary_quarter', 'hired_blades', 'warden_s_lodge']),
  // a fishing house (not a ferry or a boatyard)
  fish: Object.freeze(['fishing_community', 'fisher_s_landing', 'fishmonger', 'fish_market']),
  // THE SECOND LINES (writer B; the chair's ruling G1-9): the inn family's houses by what they serve, the ids exactly as B
  // lists them (`survey/lines-2/INN-CARD-B.tsv`, read off houseFamilyOf over the catalogue). A stable, a toll bridge, a
  // carrier, a pack-animal trader or a stable district holds none of them.
  // a house that beds travellers
  // (V-4 (I), ruled 17:59 UTC: not the post relay station, by the catalogue's own line: horses, not beds)
  lodging: Object.freeze(['wayside_inn', 'caravanserai', 'travelers_inn', 'waystation', 'inn_multiple', 'coaching_inn',
    'inns_and_taverns_district']),
  // a house that serves food and drink
  'food and drink': Object.freeze(FOOD_AND_DRINK),
  // a house where people sit and talk: the food-and-drink houses and the bathhouse
  company: Object.freeze([...FOOD_AND_DRINK, 'public_bathhouse']),
  // THE CHAIR'S RULING V-4 (I) (VOICES-ENGINE's reading, ruled 17:59 UTC): the town's own guard at its rounds, night duty and
  // alarm (no hired force: not the Mercenary quarter, Hired blades, the charter and free company halls, the adventurers'
  // guilds, the hireling hall, the veterans' or the wardens' lodge; not the walls, gates, palisades or the listening post)
  'town watch': Object.freeze(['village_watch', 'town_watch', 'professional_city_watch', 'citizen_militia', 'household_levy', 'garrison',
    'multiple_garrisons', 'barracks', 'citadel']),
  // a house that keeps papers, records and lists (not the elders' consensus, a headman, a reeve, the crier, the prisons, the
  // stocks or the workhouse)
  'keeps records': Object.freeze(['town_council', 'mayor_and_council', 'guild_governance', 'merchant_oligarchy', 'town_hall', 'courthouse',
    'noble_governor', 'city_administration', 'guild_consortium', 'city_state_government', 'democratic_assembly', 'royal_seat', 'city_hall',
    'multiple_courthouses', 'palace_government_complex', 'multiple_court_buildings', 'lord_s_steward']),
  // A HIRED COMPANY's HALL (writer B's B3, accepted 19:04 UTC; the ids named by VOICES-ENGINE): the Mercenary quarter, Hired
  // blades, the Adventurers' charter hall, the Free company hall, the adventurers' guilds; the watch pool's hired-force lines
  'hired force': Object.freeze(['mercenary_quarter', 'hired_blades', 'adventurers_charter_hall', 'free_company_hall', 'multiple_adventurers_guilds']),
  // THE OFFICE LINES' WORDS (the chair's ruling V-4 (H), its words ruled 18:16 UTC; VOICES-ENGINE's lists, and hall.3 / hall.4's
  // two by the chair's word, their ids named by VOICES-ENGINE): a liar's office line names one office's work and declares it
  // ON THE LINE (`gen-voices-lines.mjs :: LIAR_LINE_CARD`), so a garrison, a veterans' lodge, a mercenary quarter, a citadel or
  // a workhouse takes none, and the learning family keeps faith.3 alone. A hall or watch house:
  // the gate, the walls and the officers who take dues on loads
  'takes tolls': Object.freeze(['gates_if_walled', 'city_walls_and_gates', 'massive_walls_and_fortifications', 'town_walls', 'lord_s_reeve',
    'village_reeve', 'lord_s_steward', 'city_administration', 'noble_governor']),
  // the seat's offices that grant permits
  'grants permits': Object.freeze(['town_council', 'mayor_and_council', 'guild_governance', 'merchant_oligarchy', 'town_hall', 'city_administration',
    'guild_consortium', 'city_state_government', 'democratic_assembly', 'city_hall', 'palace_government_complex', 'noble_governor', 'royal_seat',
    'lord_s_steward']),
  // the offices that keep the tax lists
  'keeps the tax lists': Object.freeze(['lord_s_reeve', 'village_reeve', 'lord_s_steward', 'lord_s_appointee', 'town_council', 'mayor_and_council',
    'town_hall', 'merchant_oligarchy', 'city_administration', 'city_state_government', 'city_hall', 'noble_governor', 'palace_government_complex',
    'royal_seat']),
  // the town's watches, the courts, the councils and halls, the reeves
  'takes complaints': Object.freeze(['village_watch', 'town_watch', 'professional_city_watch', 'courthouse', 'multiple_courthouses',
    'multiple_court_buildings', 'town_council', 'mayor_and_council', 'town_hall', 'city_hall', 'city_administration', 'city_state_government',
    'democratic_assembly', 'palace_government_complex', 'lord_s_reeve', 'village_reeve']),
  // the courts, the councils and halls, the governors, the steward, the royal seat
  'gives rulings': Object.freeze(['courthouse', 'multiple_courthouses', 'multiple_court_buildings', 'town_council', 'mayor_and_council', 'town_hall',
    'city_hall', 'city_administration', 'city_state_government', 'democratic_assembly', 'palace_government_complex', 'noble_governor',
    'lord_s_steward', 'royal_seat']),
  // A temple or care house: the churches, the monasteries, the cathedrals, the resident priest, the almshouse, the foundling home
  'gives alms': Object.freeze(ALMS),
  // those, and the hospitals: a door open at night to the sick and the troubled
  'keeps a night door': Object.freeze([...ALMS, 'small_hospital', 'major_hospital', 'hospital_network']),
  // a store room kept for the needy
  'stores for the needy': Object.freeze(ALMS),
  // a house that takes people into its care, to stay
  'takes people in': Object.freeze(['monastery_or_friary', 'multiple_monasteries', 'major_monasteries_5_10', 'almshouse', 'foundling_home',
    'small_hospital', 'major_hospital', 'hospital_network']),
});

/**
 * THE NEGATED HOUSE WORDS (writer B; the chair's ruling G1-9): `card-not: <word>`. A version so marked prints only on a house
 * whose catalogue id is OUTSIDE the word's ids; a custom house (no catalogue id) is not known not to, so it is refused.
 * @type {Readonly<Record<string, ReadonlyArray<string>>>}
 */
export const CARD_NOT_WORDS = Object.freeze({
  // a house that works its good itself: it is short of what it digs, cuts, catches or grows, never of a delivery
  'digs or grows its own': Object.freeze(['mine', 'mine_open_cast', 'stone_quarry', 'salt_works', 'peat_cutter', 'woodcutter_s_camp',
    'fishing_community', 'fisher_s_landing', 'subsistence_farming', 'farmland', 'common_grazing_land', 'shepherd', 'shepherd_collective',
    'dairy_farmer', 'hunter_s_lodge', 'beekeeper', 'wildfowler']),
});

/**
 * THE CHAIR'S V-9 (2) (ruled 03:55 UTC 2026-11-29): the seat governments that decide ROUND A TABLE, by catalogue id (the
 * Government shelf), and the ones that do not. Every Government id of the catalogue is on exactly one list (a lint reds an
 * id on neither, so a new government is ruled, not defaulted); an id on neither list refuses.
 */
export const TABLE_GOVERNMENTS = Object.freeze(['informal_elder_consensus', 'head_of_household_consensus', 'town_council', 'mayor_and_council',
  'guild_governance', 'guild_consortium', 'merchant_oligarchy', 'city_state_government', 'democratic_assembly']);
/** One elder by name does not talk it through until all agree (household_elder, village_elder). */
export const NOT_TABLE_GOVERNMENTS = Object.freeze(['lord_s_reeve', 'lord_s_steward', 'lord_s_appointee', 'noble_governor', 'village_headman',
  'village_reeve', 'royal_seat', 'city_administration', 'town_crier', 'household_elder', 'village_elder']);

/**
 * THE POWER-KIND WORDS (writer A; the chair's ruling G1-9): a power card answers from its KIND, the canonical archetype the
 * card reads through `domain/factionArchetypes.js :: factionArchetype` (the stored category first, the name after;
 * `cardsOf.js` puts it on the card as `archetype`). Point 124's K3 will make that reader's NAME fallback read `kindNameOf`;
 * these words read whatever `factionArchetype` returns. `kinds`: the kinds that hold it (one of them); `not`: the kinds that refuse it.
 * `body`: the word holds only for a power that is a BODY by the record (the chair's V-4 (J): the card's `body`, read from the
 * page's own fact; a power the page calls "no one body" does not answer it, whatever its archetype).
 * `governments`: the word holds only where one of the card's Government houses (by catalogue id) is on that list (V-9 (2)).
 * `bands`: the word holds only where the seat card's band (the page's own read of the seat) is one of these (V-9 (13)-a).
 * @type {Readonly<Record<string, Readonly<{ kinds?: ReadonlyArray<string>, not?: ReadonlyArray<string>, body?: boolean, governments?: ReadonlyArray<string>, bands?: ReadonlyArray<string> }>>>}
 */
export const POWER_WORDS = Object.freeze({
  // members, dues and meetings: never military, occupation, criminal, noble, outsider or other; and a body by the record
  'a body with members and meetings': Object.freeze({ kinds: Object.freeze(['government', 'civic', 'merchant', 'craft', 'labor', 'religious', 'arcane']), body: true }),
  // THE CHAIR'S V-9 (1), re-ruled 03:58 UTC 2026-11-29: an organised body (its people, its members, joining it, its
  // meetings, its table, its purse) of ANY kind, a guard or a noble house among them; refused only where the page calls the
  // power no one body. Whether a military body "holds meetings" is read and left
  'an organised body': Object.freeze({ body: true }),
  // V-9 (2): the seat decides round a table: one of the page's Government houses (the card's `governments`, read from the
  // owner's record, the one audience that hears quotes) is a table government; no Government house: refused
  'decides round a table': Object.freeze({ governments: TABLE_GOVERNMENTS }),
  // V-9 (13)-a (ruled 06:03 UTC 2026-11-29): no one wants the seat: only where the seat card's band, the page's OWN read
  // (`rulingPowerCoup.js :: coupRiskLabel(coupContenders(s))`, the call the prose makes), is Stable; never Holding, where
  // the page says rivals stand but none has moved
  'no rival for the seat': Object.freeze({ bands: Object.freeze(['Stable']) }),
  // an occupier is not shut out of the decisions it makes
  'not an occupier': Object.freeze({ not: Object.freeze(['occupation']) }),
  // old-fashioned ways only where the power's nature is so: elders, an old faith, a noble house
  'an old order': Object.freeze({ kinds: Object.freeze(['noble', 'religious', 'civic']) }),
});

/**
 * @param {string} word @param {string | null | undefined} catalogId the card's house's catalogue id
 * @returns {boolean}
 */
export function cardWordHolds(word, catalogId) {
  return !!catalogId && Object.hasOwn(CARD_WORDS, word) && CARD_WORDS[word].includes(catalogId);
}

/**
 * @param {string} word @param {string | null | undefined} catalogId
 * @returns {boolean} true where the house is known (a catalogue id) and is NOT one the negated word names
 */
export function cardNotHolds(word, catalogId) {
  return !!catalogId && Object.hasOwn(CARD_NOT_WORDS, word) && !CARD_NOT_WORDS[word].includes(catalogId);
}

/**
 * @param {string} word @param {string | null | undefined} archetype the power card's kind (`factionArchetype`)
 * @param {boolean} [body] whether the power is a body by the record (the card's `body`; V-4 (J))
 * @param {ReadonlyArray<string>} [governments] the catalogue ids of the page's Government houses (the seat card's; V-9 (2))
 * @param {string | null} [band] the seat card's band, the page's own read of the seat (V-9 (13)-a); null on other cards
 * @returns {boolean}
 */
export function powerWordHolds(word, archetype, body = true, governments = [], band = null) {
  if (!archetype || !Object.hasOwn(POWER_WORDS, word)) return false;
  const w = POWER_WORDS[word];
  if (w.body && body === false) return false;
  if (w.governments && !governments.some((g) => /** @type {ReadonlyArray<string>} */ (w.governments).includes(g))) return false;
  if (w.bands && !(band !== null && w.bands.includes(band))) return false;
  if (w.kinds && !w.kinds.includes(archetype)) return false;
  if (w.not && w.not.includes(archetype)) return false;
  return true;
}

/**
 * Whether a version fits a card: every house word it names holds for the card's catalogue id, every negated house word
 * holds, and every power word holds for the card's kind; and a version that tells of a house at a stand, or of one that works with less, only where the
 * card's house is so (`supply`, the state its mark says).
 * @param {{ card?: ReadonlyArray<string>, cardNot?: ReadonlyArray<string>, power?: ReadonlyArray<string>, supply?: string }} version
 * @param {{ supply?: string | null, catalogId?: string | null, archetype?: string | null, body?: boolean, governments?: ReadonlyArray<string>, band?: string | null }} card
 * @returns {boolean}
 */
export function cardAdmits(version, card) {
  return (version.card || []).every((w) => cardWordHolds(w, card.catalogId))
    && (version.cardNot || []).every((w) => cardNotHolds(w, card.catalogId))
    && (!version.supply || version.supply === card.supply)
    && (version.power || []).every((w) => powerWordHolds(w, card.archetype, card.body !== false, card.governments || [], card.band ?? null));
}
