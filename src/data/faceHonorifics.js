/**
 * faceHonorifics.js — THE HONORIFIC OF EVERY FACE'S TITLE (PEOPLE-6 LINKS step 2, the owner's word
 * of 2026-11-07: "can you give appropriate weighty titles/roles to each NPC based on their
 * institution? Like the NPC of a village church is Pastor Robert Thomas. And that's how it's
 * presented on the institution card. Whereas the NPC card says their full name. Without the title
 * but underneath the link to institution it shows their role in another row").
 *
 * THE POOL (the owner's refinement, 16:5x UTC: "a pool of weighty leadership/ownership titles per
 * each institution to choose from"): every title holds the weighty forms that mean leading or
 * owning its institution, index 0 the canonical one; a title with nothing weightier holds its role
 * capitalised alone. The PICK is display-only and deterministic: `pickVariant` (the kernel's
 * zero-draw FNV-1a, src/kernel/proseHash.js) over a seed of the card's id and its institution key,
 * so one card reads one form on every surface and no draw, field or golden moves.
 *
 * A REGISTRY-ONLY mark, the census's sibling: keyed by the face's TITLE (the census's `face`, and
 * the two mints' titles in generators/people/mintTitles.js), so one title has one honorific at every
 * tier and the minted faces, which have no catalog row, are reached by the same table. Never written
 * onto a card or a save: the surfaces resolve it at render from the card's `institution.title`, so
 * no generator byte moves. A form is the weighty period one where the institution holds it
 * ("Pastor", "Castellan", "Master Smith"); else the role capitalised, as the street knows them
 * ("Innkeeper", "Fence"). A gendered form is `{ male, female }`, read by the card's `gender`
 * (the masculine where the card states none). Pure data and one resolver; no draw.
 */

import { pickVariant } from '../kernel/proseHash.js';
import { titleForHolder, SEX_NOT_IN_HAND } from './holderTitleForms.js'; // TAIL-TITLES K-C: the holder's form, one leaf; AR-17: no sex in hand

/** @typedef {string | { male: string, female: string }} Honorific */

/** title → the pool of honorifics; the walker (tests/data/faceHonorifics.test.js) pins every face and mint title. @type {Readonly<Record<string, readonly Honorific[]>>} */
export const FACE_HONORIFICS = Object.freeze({
  "the boat-headman": [{ male: "Headman", female: "Boat-Master" }, "Boat-Master", "Skipper"], // TAIL-TITLES-2 KT1: one face, one word (her title "the boat-master")
  "the head shepherd": ["Head Shepherd", "Master Shepherd"],
  "the camp foreman": [{ male: "Foreman", female: "Overseer" }, "Camp Master"], // TAIL-TITLES-2 KT1: her title "the camp overseer"
  "the eldest": ["Elder", "Eldest"],
  "the eldest householder": ["Elder", "Householder"], // CULTURE-TRUE 127 (D1; the chair's 127-2): "Goodman"/"Goodwife" are English forms of address; the plain word of the house
  "the reeve": ["Overseer"], // CULTURE-TRUE 127 (D2): "Reeve" is an Old English office
  "the household elder": ["Elder", "Head of the Household"],
  "the fence": ["Fence"],
  "the outlaw host": ["Captain", "Outlaw Chief"],
  "the dairy farmer": [{ male: "Dairyman", female: "Dairy Farmer" }, "Dairy Farmer"], // BAR3-PEOPLE-2 (P6, C33899 C35020): a personal honorific that names a sex takes the holder's form
  "the collier": ["Collier", "Master Collier"],
  "the peat-reeve": ["Peat-Master"], // CULTURE-TRUE 127 (D2)
  "the mine captain": ["Mine Captain", "Captain", "Mine-Master"],
  "the quarry master": ["Quarrymaster", "Master Quarrier"],
  "the salt master": ["Saltmaster", "Master of the Saltworks"],
  "the master of the hunt": ["Huntmaster", "Master of the Hunt"],
  "the pawnbroker": ["Pawnbroker", "Pawnmaster"],
  "the innkeeper": ["Innkeeper", { male: "Landlord", female: "Landlady" }, "Host"], // BAR4-PEOPLE (P2, C2708 C18802): an everyday word that names a sex takes the holder's form
  "the alewife": [{ male: "Brewster", female: "Alewife" }, "Brewster"], // POWERS-9 (ROUND-3-CUT-INCREMENT pf#250): no Alewife of a man; the pool's own "Brewster" (a man's "Brewer" named a brewery the town lacks: the census's kind a, 10 villages)
  "the caravanserai keeper": ["Caravanserai Keeper", "Host"],
  "the horse-coper": ["Horse-Coper", "Horse-Dealer"],
  "the stable keeper": ["Stablekeeper", "Ostler"],
  "the maltster": ["Maltster", "Master Maltster"],
  "the smith": ["Smith", "Blacksmith"],
  "the carpenter": ["Carpenter", "Wright"],
  "the steward": ["Steward", "Seneschal"],
  "the headman": [{ male: "Headman", female: "Chief" }, "Chief"], // TAIL-TITLES-2 KT1: her title "the chief"
  "the militia captain": ["Captain", "Captain of the Militia"],
  "the hedge wizard": ["Hedge Wizard", { male: "Cunning-Man", female: "Cunning-Woman" }], // BAR4-PEOPLE (P2)
  "the charter master": ["Chartermaster", "Master of the Charter"],
  "the bandit contact": ["Go-Between"],
  "the smuggler": ["Smuggler"],
  "the fishmonger": ["Fishmonger"],
  "the master fishmonger": ["Master Fishmonger", "Fishmonger"],
  "the beekeeper": ["Beekeeper", "Beemaster"],
  "the wildfowler": ["Fowler", "Wildfowler"],
  "the waystation keeper": ["Waystation Keeper", "Host"],
  "the carriers' master": ["Master Carrier", "Carriers' Master"],
  "the ferryman": [{ male: "Ferryman", female: "Ferry Keeper" }, "Ferry-Master"], // TAIL-TITLES-2 KT1: her title "the ferry keeper"
  "the boatwright": ["Boatwright", "Master Boatwright"],
  "the toll-keeper": ["Toll-Keeper", { male: "Tollman", female: "Toll-Keeper" }], // BAR3-PEOPLE-2 (P6, C33899 C35020): a personal honorific that names a sex takes the holder's form
  "the miller": ["Miller", "Master Miller"],
  "the thatcher": ["Thatcher", "Master Thatcher"],
  "the cooper": ["Cooper", "Master Cooper"],
  "the apothecary": ["Apothecary", "Master Apothecary"],
  "the bowyer": ["Bowyer", "Master Bowyer"],
  "the sawyer": ["Sawyer", "Master Sawyer"],
  "the brewer": ["Brewer", "Master Brewer"],
  "the tanner": ["Tanner", "Master Tanner"],
  "the fuller": ["Fuller", "Master Fuller"],
  "the dyer": ["Dyer", "Master Dyer"],
  "the potter": ["Potter", "Master Potter"],
  "the brickmaker": ["Brickmaker", "Master Brickmaker"],
  "the cobbler": ["Cobbler", "Master Cobbler"],
  "the tailor": ["Tailor", "Master Tailor"],
  "the midwife": [{ male: "Birth-Attendant", female: "Midwife" }, "Birth-Attendant"], // COHERENCE-POWERS-7 (cold list #543 #569 #593 #657): a man is no Goodwife; POWERS-9 (pf#288, the chair's ruling): nor a Midwife; CULTURE-TRUE 127 (D1): nor a "Goodman" (an English form of address)
  "the woodcarver": ["Woodcarver", "Master Carver"],
  "the scribe": ["Scribe", "Clerk"],
  "the cartographer": ["Cartographer", "Mapmaker"],
  "the priest": [{ male: "Priest", female: "Priestess" }], // CULTURE-TRUE 127 (A1; the chair's 127-2): Pastor, Father/Mother, Vicar and Reverend are one faith's forms. "Pastor" was the owner's own example of 2026-11-07 (the header): first on his veto list, OWNER-VETO-127.md
  "the archdruid": ["Archdruid"],
  "the village elder": ["Elder", "Village Elder"],
  "the watch sergeant": ["Sergeant", "Sergeant of the Watch"],
  "the lodge master": ["Lodgemaster", "Master of the Lodge"],
  "the healer": ["Healer", "Leech"],
  "the network's spider": ["Spider"],
  "the musician": ["Minstrel", "Bard"],
  "the senior guild master": ["Guildmaster", "Master of the Guild", "Warden of the Guild"],
  "the banker": ["Banker", "Master of the House"],
  "the tavern keeper": ["Taverner", { male: "Landlord", female: "Landlady" }, "Host"], // BAR4-PEOPLE (P2)
  "the coaching-inn keeper": ["Innkeeper", { male: "Landlord", female: "Landlady" }, "Host"], // BAR4-PEOPLE (P2)
  "the post's master": ["Postmaster", "Master of the Post"],
  "the stable master": ["Stablemaster", "Master of Horse"],
  "the beast master": ["Beastmaster", "Master of Beasts"],
  "the postmaster": ["Postmaster", "Master of the Post"],
  "the master shipwright": ["Master Shipwright", "Shipwright"],
  "the barge master": ["Bargemaster", "Master of Barges"],
  "the wharfinger": ["Wharfinger", "Wharfmaster"],
  "the harbour master": ["Harbourmaster", "Master of the Harbour"],
  "the customs collector": ["Collector", "Searcher", "Collector of Customs"],
  "the granary reeve": ["Granary Keeper", "Granger"], // CULTURE-TRUE 127 (D2)
  "the warehouse factor": ["Factor", "Warehouse Master"],
  "the bath-keeper": ["Bath-Keeper", "Bathmaster"],
  "the slaver": ["Slaver"],
  "the auctioneer": ["Auctioneer", "Master of the Block"],
  "the assayer": ["Assayer", "Master Assayer"],
  "the mint master": ["Mintmaster", "Master of the Mint"],
  "the watcher": ["Watcher"],
  "the master smith": ["Master Smith", "Smith-master"],
  "the jeweller": ["Jeweller", "Master Jeweller"],
  "the master carpenter": ["Master Carpenter", "Master Wright"],
  "the vintner": ["Vintner", "Master Vintner"],
  "the master tanner": ["Master Tanner", "Tanner"],
  "the master weaver": ["Master Weaver", "Weaver-master"],
  "the master butcher": ["Master Butcher", "Butcher"],
  "the master baker": ["Master Baker", "Baker"],
  "the smelt master": ["Smeltmaster", "Master Smelter"],
  "the chandler": ["Chandler", "Master Chandler"],
  "the glassmaker": ["Glassmaker", "Master Glazier"],
  "the ropemaker": ["Ropemaker", "Master Roper"],
  "the printer": ["Printer", "Master Printer"],
  "the senior craft-guild master": ["Guildmaster", "Master of the Guild"],
  "the alchemist": ["Alchemist", "Master Alchemist"],
  "the dean": [{ male: "Senior Priest", female: "Senior Priestess" }], // CULTURE-TRUE 127 (A7)
  "the abbot": [{ male: "Abbot", female: "Abbess" }], // CULTURE-TRUE 127 (A3): Abbot and Abbess are kept (A4: an abbot heads a Buddhist house as well); "Father Abbot"/"Mother Abbess" are Christian forms
  "the hospitaller": ["Infirmarian", "Keeper of the Sick"], // CULTURE-TRUE 127 (A9): "Hospitaller" names a Christian order
  "the almoner": ["Almoner"],
  "the foundling-mother": [{ male: "Keeper", female: "Mother" }, { male: "Keeper", female: "Matron" }], // TAIL-TITLES-2 KT1: his title "the foundling-keeper"
  "the grove elder": ["Elder", "Grove-Warden"],
  "the lord's appointee": ["Bailiff", "Lord's Bailiff"],
  "the first councillor": ["First Councillor", "Councillor"],
  "the mayor": ["Mayor", "Lord Mayor"],
  "the consortium speaker": ["Speaker", "Speaker of the Consortium"],
  "the first magnate": ["Magnate", "First Magnate"],
  "the crier": ["Crier", "Town Crier"],
  "the magistrate": ["Magistrate", "Justice"],
  "the gaoler": ["Gaoler", "Keeper"],
  "the workhouse master": ["Workhouse Master", "Master of the Workhouse"],
  "the watch captain": ["Captain", "Captain of the Watch"],
  "the garrison commander": ["Commander", "Captain"],
  "the castellan": ["Castellan", "Constable"],
  "the company captain": ["Captain", "Company Captain"],
  "the warden": ["Warden"],
  "the wizard": ["Wizard", "Magus"],
  "the guild archmage": ["Archmage", "Master of the Guild"],
  "the scroll scribe": ["Scribe", "Master Scribe"],
  "the circle-keeper": ["Circle-Keeper", "Keeper"],
  "the hiring master": ["Hiring Master"],
  "the blade captain": ["Captain", "Blade-Captain"],
  "the gang boss": ["Boss"],
  "the front man": [{ male: "Frontman", female: "Nominal Owner" }], // TAIL-TITLES-2 KT1: her title "the nominal owner"
  "the rookery boss": ["Boss"],
  "the troupe leader": ["Troupe Leader", "Troupe Master"],
  "the theatre manager": ["Theatre Manager", "Manager"],
  "the house boss": ["Boss"],
  "the madam": [{ male: "Master", female: "Madam" }], // POWERS-9 (the chair's row: "Madam" on a man): the style follows the person
  "the pit boss": ["Pit Boss"],
  "the lanista": ["Lanista"],
  "the fortune teller": ["Fortune-Teller", "Seer"],
  "the master furrier": ["Master Furrier", "Furrier"],
  "the exchange's steward": ["Steward", "Steward of the Exchange"],
  "the master of granaries": ["Master of Granaries", "Granger"],
  "the slave-market master": ["Slavemaster"],
  "the chronicler": ["Chronicler"],
  "the master metalworker": ["Master Metalworker"],
  "the luxury merchant": ["Merchant", { male: "Merchant Prince", female: "Merchant Princess" }], // BAR3-PEOPLE-2 (P6, C33899 C35020): a personal honorific that names a sex takes the holder's form
  "the senior abbot": [{ male: "Abbot", female: "Abbess" }, { male: "Senior Abbot", female: "Senior Abbess" }], // CULTURE-TRUE 127 (A3): not "Lord Abbot"/"Lady Abbess"
  "the bishop": [{ male: "Chief Priest", female: "Chief Priestess" }], // CULTURE-TRUE 127 (A5): a temple's head in plain English
  "the hospital's master": ["Master", "Master of the Hospital"],
  "the governor": ["Governor", "Lord Governor"],
  "the chief administrator": ["Chief Administrator", "Administrator"],
  "the doge": ["Doge"],
  "the speaker of the assembly": ["Speaker", "Speaker of the Assembly"],
  "the monarch": [{ male: "King", female: "Queen" }, { male: "Sovereign", female: "Sovereign" }],
  "the chief magistrate": ["Chief Magistrate", "Chief Justice"],
  "the prison warden": ["Warden", "Keeper"],
  "the watch commander": ["Commander", "Commander of the Watch"],
  "the enchanter": ["Enchanter", "Master Enchanter"],
  "the senior charter master": ["Chartermaster", "Master of the Charter"],
  "the outfitter": ["Outfitter"],
  "the sage": ["Sage"],
  "the network's head": ["Spymaster"],
  "the guildmaster of thieves": ["Guildmaster"],
  "the whisper broker": ["Broker"],
  "the black marketeer": ["Black Marketeer"],
  "the killer": ["Killer"],
  "the ringleader": ["Ringleader"],
  "the trafficker": ["Trafficker"],
  "the college master": ["Master", "Master of the College"],
  "the district madam": [{ male: "Master", female: "Madam" }], // POWERS-9: as "the madam"
  "the golem-master": ["Golem-Master"],
  "the necromancer-overseer": ["Overseer"],
  "the exchange master": ["Exchange Master", "Master of the Exchange"],
  "the librarian": ["Librarian", "Keeper of the Books"],
  "the chancellor": ["Chancellor", "Lord Chancellor"],
  "the envoy": ["Envoy", "Emissary"],
  "the undercity boss": ["Boss"],
  "the guild's master": ["Guildmaster", "Master of the Guild"],
  "the impresario": ["Impresario"],
  "the arena master": ["Arena Master", "Master of the Games"],
  "the planar factor": ["Factor"],
  "the dragon": ["Dragon"],
  "the dream-keeper": ["Dream-Keeper"],
  "the skydock master": ["Dockmaster", "Skydock Master"],
  "the message-master": ["Message-Master"],
  "the royal governor": ["Royal Governor", "Governor"],
  "the commander": ["Commander", "Captain"],
  "the war-leader": ["War-Leader", "Warlord"],
  "the occupying governor": ["Governor", "Military Governor"],
  "the high priest": [{ male: "High Priest", female: "High Priestess" }],
  "the elder priest": [{ male: "Elder Priest", female: "Elder Priestess" }], // CULTURE-TRUE 127 (A2)
  "the guildmaster": ["Guildmaster", "Master of the Guild"],
  "the council's fixer": ["Fixer"],
  "the guild master": ["Guildmaster", "Master of the Guild"],
  "the craft-guild master": ["Guildmaster", "Master of the Guild"],
  "the grain factor": ["Factor", "Grain Factor"],
  "the lord": [{ male: "Lord", female: "Lady" }],
  "the circle's first": [{ male: "Lord", female: "Lady" }],
  "the magister": ["Magister"],
  "the council's archmage": ["Archmage"],
  "the revolt's leader": ["Leader of the revolt"],
  "the creditor's agent": ["Agent"],
  "the reformer": ["Reformer"],
  "the investigator": ["Investigator"],
  "the bloc's speaker": ["Speaker"],
  "the newcomers' spokesman": [{ male: "Spokesman", female: "Speaker" }], // TAIL-TITLES-2 KT1: her title "the newcomers' speaker"
  "the alliance's convenor": ["Convenor"],
  "the commoners' tribune": ["Tribune"],
  "the neutrals' broker": ["Broker"],
  "the peacemaker": ["Peacemaker"],
  "the abolitionist": ["Abolitionist"],
  "the journeymen's warden": ["Warden"],
});

/**
 * THE HARBOUR'S WORDS GUARDED BY THE COAST (the chair's ruling of 2026-11-08 on the soak's A-11
 * sea-words-landlocked mover at the people car's tip, MERGE-CAR): a harbour master's office on a
 * settlement with NO COAST — inland, or a river port — is a dock, not a harbour, so its pool there
 * is this one; on a coastal settlement (and where the place is not known) the registry's own pool
 * above stands. The coast is the fact the generator already holds (domain/facts/water.js ::
 * waterOf, from the terrain and the trade route); display-only, no draw, no golden moves.
 * @type {Readonly<Record<string, readonly Honorific[]>>}
 */
export const FACE_HONORIFICS_INLAND = Object.freeze({
  "the harbour master": ["Dockmaster", "Wharfinger"],
});

/**
 * THE CULTURE'S OWN WORD FOR THE OFFICE (WAVE-RULINGS item 14, the owner's word of 2026-11-08: "Yeah do
 * those before deploy"): the cultural honorific ('Jarl', 'Druid', the old role vocabulary of
 * data/namingData.js) that fell off the card when role became title returns HERE, as a culture-keyed
 * pool beside the registry's — never a second role field, never written onto a card. Keyed by the
 * canonical culture (data/worldFactOptions.js :: CULTURES), then by the face's title; for the
 * LEADERSHIP, FAITH and WARDEN titles only, and only where the culture holds a real period form of
 * that office (in the old role vocabulary or in standard English usage). A culture's pool REPLACES the
 * registry's for that title on a settlement of that culture; a culture or title not named here reads
 * the registry ('mixed' and an unknown culture included). East-Asian names the lord alone (its naming
 * reaches Japan; the chair's ruling of 2026-11-08). Display-only, no draw, no golden moves.
 * @type {Readonly<Record<string, Readonly<Record<string, readonly Honorific[]>>>>}
 */
export const FACE_HONORIFICS_BY_CULTURE = Object.freeze({
  germanic: Object.freeze({
    "the mayor": ["Burgomaster"],
    // SOUTH ASIAN BUILD 5 (N-31 point 2 (d)): the druid's words are held for the Celtic-inspired alone; the archdruid and the
    // grove elder print the five's words here, by the druid's predicate (domain/display/churchWordCultures.js)
    "the archdruid": ["Grove Keeper"],
    "the grove elder": ["Elder"],
  }),
  latin: Object.freeze({
    "the lord": [{ male: "Dominus", female: "Domina" }],
    "the high priest": ["Pontifex"],
    "the watch captain": ["Tribune"],
    "the watch commander": ["Prefect"],
    "the garrison commander": ["Prefect"],
    // SOUTH ASIAN BUILD 5 (N-31 point 2 (d)): the druid's words are held for the Celtic-inspired alone; the archdruid and the
    // grove elder print the five's words here, by the druid's predicate (domain/display/churchWordCultures.js)
    "the archdruid": ["Grove Keeper"],
    "the grove elder": ["Elder"],
    // SOUTH ASIAN BUILD 6 (N-31 point 2 (e), CULTURES MEASURE 4's M4-4): the Latin-inspired leaves the church's words; the
    // abbot and the senior abbot print the head monk and the head nun, as the five do
    "the abbot": [{ male: "Head Monk", female: "Head Nun" }],
    "the senior abbot": [{ male: "Head Monk", female: "Head Nun" }],
  }),
  celtic: Object.freeze({
    "the headman": ["Chieftain"],
    "the priest": ["Druid"],
    "the elder priest": ["Druid"],
    "the high priest": ["Druid"],
  }),
  arabic: Object.freeze({
    "the eldest": ["Sheikh"],
    "the village elder": ["Sheikh"],
    "the headman": ["Sheikh"],
    "the lord": [{ male: "Emir", female: "Emira" }], // BAR8 K-PEOPLE (14g, BR14, C36170): "Emir" is "the lord" of one sex; a woman who holds the seat is "Emira"
    "the governor": ["Wali"],
    "the royal governor": ["Wali"],
    "the priest": ["Imam"],
    "the elder priest": ["Imam"],
    "the garrison commander": ["Qaid"],
    // SOUTH ASIAN BUILD 1, U1 (E-150 point 3 (b)): the church's and the druid's words are not this culture's; the abbot prints
    // "Head Monk" or "Head Nun" (the plain register of the bishop's "Chief Priest"), the archdruid "Grove Keeper", the grove elder "Elder"
    "the abbot": [{ male: "Head Monk", female: "Head Nun" }],
    "the senior abbot": [{ male: "Head Monk", female: "Head Nun" }],
    "the archdruid": ["Grove Keeper"],
    "the grove elder": ["Elder"],
  }),
  norse: Object.freeze({
    "the lord": ["Jarl"],
    "the headman": ["Jarl"],
    "the priest": [{ male: "Godi", female: "Gydja" }],
    "the elder priest": [{ male: "Godi", female: "Gydja" }],
    "the high priest": [{ male: "Godi", female: "Gydja" }],
    // SOUTH ASIAN BUILD 5 (N-31 point 2 (e), (g)): the Norse-inspired leaves the church's words; the abbot and the senior
    // abbot print the head monk and the head nun, as the five do
    "the abbot": [{ male: "Head Monk", female: "Head Nun" }],
    "the senior abbot": [{ male: "Head Monk", female: "Head Nun" }],
    // SOUTH ASIAN BUILD 5 (N-31 point 2 (d)): the druid's words are held for the Celtic-inspired alone; the archdruid and the
    // grove elder print the five's words here, by the druid's predicate (domain/display/churchWordCultures.js)
    "the archdruid": ["Grove Keeper"],
    "the grove elder": ["Elder"],
  }),
  slavic: Object.freeze({
    "the eldest": ["Starosta"],
    "the village elder": ["Starosta"],
    "the headman": ["Starosta"],
    "the lord": [{ male: "Boyar", female: "Boyarina" }],
    "the war-leader": ["Voivode"],
    "the commander": ["Voivode"],
    "the garrison commander": ["Voivode"],
    "the governor": ["Voivode"],
    // SOUTH ASIAN BUILD 5 (N-31 point 2 (d)): the druid's words are held for the Celtic-inspired alone; the archdruid and the
    // grove elder print the five's words here, by the druid's predicate (domain/display/churchWordCultures.js)
    "the archdruid": ["Grove Keeper"],
    "the grove elder": ["Elder"],
  }),
  mesoamerican: Object.freeze({
    "the lord": ["Tlatoani"],
    "the monarch": ["Huey Tlatoani"],
    "the priest": ["Tlamacazqui"],
    // SOUTH ASIAN BUILD 6 (the chair's N-45 point 4): the abbot's and the abbess's cells print the head priest and the head
    // priestess here, where they printed the head monk and the head nun (SOUTH ASIAN BUILD 1, U1)
    "the abbot": [{ male: "Head Priest", female: "Head Priestess" }],
    "the senior abbot": [{ male: "Head Priest", female: "Head Priestess" }],
    "the archdruid": ["Grove Keeper"],
    "the grove elder": ["Elder"],
  }),
  south_asian: Object.freeze({
    "the headman": ["Mukhiya"],
    "the lord": [{ male: "Raja", female: "Rani" }],
    "the monarch": [{ male: "Maharaja", female: "Maharani" }],
    "the priest": ["Purohit"],
    "the abbot": [{ male: "Head Monk", female: "Head Nun" }], // SOUTH ASIAN BUILD 1, U1: as the arabic overlay's note says
    "the senior abbot": [{ male: "Head Monk", female: "Head Nun" }],
    "the archdruid": ["Grove Keeper"],
    "the grove elder": ["Elder"],
  }),
  steppe: Object.freeze({
    "the lord": [{ male: "Khan", female: "Khatun" }],
    "the war-leader": ["Noyan"],
    "the occupying governor": ["Darughachi"],
    "the priest": ["Shaman"],
    "the abbot": [{ male: "Head Monk", female: "Head Nun" }], // SOUTH ASIAN BUILD 1, U1: as the arabic overlay's note says
    "the senior abbot": [{ male: "Head Monk", female: "Head Nun" }],
    "the archdruid": ["Grove Keeper"],
    "the grove elder": ["Elder"],
  }),
  east_asian: Object.freeze({
    "the lord": ["Daimyo"],
    "the abbot": [{ male: "Head Monk", female: "Head Nun" }], // SOUTH ASIAN BUILD 1, U1: as the arabic overlay's note says
    "the senior abbot": [{ male: "Head Monk", female: "Head Nun" }],
    "the archdruid": ["Grove Keeper"],
    "the grove elder": ["Elder"],
  }),
  greek: Object.freeze({
    "the mayor": ["Archon"],
    "the commander": ["Strategos"],
    "the high priest": ["Hierophant"],
    // SOUTH ASIAN BUILD 5 (N-31 point 2 (d)): the druid's words are held for the Celtic-inspired alone; the archdruid and the
    // grove elder print the five's words here, by the druid's predicate (domain/display/churchWordCultures.js)
    "the archdruid": ["Grove Keeper"],
    "the grove elder": ["Elder"],
  }),
});

/** A word folded for comparison: lower case, letters only. "the post's master" is folded "postsmaster", so it is not the registry's
 * other office "the postmaster" (a town of the fresh 300, bar0-town-calm-rand-123, holds both, in two houses). @param {string} w */
const foldWord = (w) => w.toLowerCase().replace(/[^a-z]/g, '');
/** Every registry title as the honorific of its own office would print it bare ("the wharfinger" → "wharfinger"). */
const OFFICE_NAMES = new Set(Object.keys(FACE_HONORIFICS).map((t) => foldWord(t.replace(/^the\s+/i, ''))));
/**
 * BAR6-PEOPLE (LAW 10 rule 10c; BRIEF-BAR6 fact (b); the owner's pin M-1b: a representative's role IS its institution's
 * title; vetoable by the owner): A FACE'S HONORIFIC NEVER NAMES ANOTHER OFFICE. A form of a title's pool that is ANOTHER
 * registry title's own name gives the face another house's title, which another person of the town may hold: the inland
 * harbour master styled "Wharfinger" beside the docks' wharfinger ("Connection: Wharfinger Madhuri Rao", the wide read's
 * C196525; 36 towns of the census's 720). Such a form is refused; a looser name for the title's own office (its own words
 * hold the form: "Commander" of the garrison commander, "Innkeeper" of the coaching-inn keeper) stands. A pool whose every
 * form is refused keeps its own (none is: the guard `tests/domain/bar6PeopleLaw10.test.js` lists the pools). Display only.
 * @param {string} title @param {Honorific} form @returns {boolean}
 */
const namesAnotherOffice = (title, form) => {
  const own = foldWord(title.replace(/^the\s+/i, ''));
  return [typeof form === 'string' ? form : form.male, typeof form === 'string' ? form : form.female].some((f) => {
    const w = foldWord(f);
    return w !== own && OFFICE_NAMES.has(w) && !own.includes(w);
  });
};
/** The pool's forms that name no other office (the whole pool where every form would be refused). @param {string} title @param {readonly Honorific[]} pool */
export const ownOfficeForms = (title, pool) => { const kept = pool.filter((h) => !namesAnotherOffice(title, h)); return kept.length ? kept : pool; };

/** The seat mint's fallback title, "the head of <power>" (mintTitles.js :: headOf). */
const HEAD_OF = /^the head of (.+)$/i;

/**
 * A SAVED TOWN'S OLD TITLE KEEPS ITS OLD HONORIFIC (CULTURE-TRUE 127: the thirteenth chair's 127-17 (6) and 127-18, reader
 * 127's F5). A card born before 127 stores its face's own word ("the dean"); a birth since 127 never does (each of these
 * faces has its mint forms, holderTitleForms.js :: CULTURE_TRUE_127_FORMS). Under that stored word the honorific is the one
 * the town printed before 127: these pools as they stood at b340f50a0, picked as `honorificOfTitle` picks, at the same seed.
 * The stored word holds no sex and the honorific reads no gender, so a gendered pick prints the pool's sex-free word
 * ("Hospitaller"). Read only through `savedFaceHonorific`; a new birth never meets these words.
 */
const FACE_HONORIFICS_SAVED_BEFORE_127 = Object.freeze({
  'the dean': Object.freeze(['Dean']),
  'the bishop': Object.freeze(['Bishop', 'Lord Bishop']),
  'the hospitaller': Object.freeze(['Hospitaller', Object.freeze({ male: 'Brother Hospitaller', female: 'Sister Hospitaller' })]),
  'the reeve': Object.freeze(['Reeve']),
  'the granary reeve': Object.freeze(['Granary Reeve', 'Granger']),
  'the peat-reeve': Object.freeze(['Peat-Reeve', 'Reeve']),
});

/**
 * The honorific of a card whose STORED title is its face's own pre-127 word; null for every other card (a 127 birth, any
 * other face), which reads `honorificOfTitle`. @param {unknown} face the card's `institution.title` @param {unknown} storedTitle
 * the card's own `title` @param {string} seed `honorificOfTitle`'s seed @returns {string | null}
 */
export function savedFaceHonorific(face, storedTitle, seed) {
  if (typeof face !== 'string' || storedTitle !== face || !Object.hasOwn(FACE_HONORIFICS_SAVED_BEFORE_127, face)) return null;
  const pool = /** @type {Honorific[]} */ ([...FACE_HONORIFICS_SAVED_BEFORE_127[face]]);
  const h = /** @type {Honorific} */ (pickVariant(ownOfficeForms(face, pool), seed));
  return typeof h === 'string' ? h : /** @type {string} */ (pool.find((x) => typeof x === 'string'));
}

/**
 * THE HONORIFIC OF A TITLE: the form `seed` picks from the title's pool (index 0 for no seed), by
 * gender; "the head of X" → "Head of X"; a title the registry does not name (a DM's own, a future
 * row) → the title without its article, capitalised. '' for no title. `place.culture` (the settlement's
 * canonical culture key) reads that culture's pool in FACE_HONORIFICS_BY_CULTURE first; then
 * `place.coastal === false` (a settlement with no coast) reads FACE_HONORIFICS_INLAND; any other
 * place, culture or title reads the registry.
 * @param {unknown} title @param {unknown} [gender] @param {string} [seed]
 * @param {{ coastal?: boolean | null, culture?: string | null }} [place] @returns {string}
 */
export function honorificOfTitle(title, gender, seed, place = {}) {
  const t = String(title ?? '').trim();
  if (!t) return '';
  const culture = place?.culture;
  const byCulture = typeof culture === 'string' && Object.hasOwn(FACE_HONORIFICS_BY_CULTURE, culture) ? FACE_HONORIFICS_BY_CULTURE[culture] : null;
  const pool = (byCulture && Object.hasOwn(byCulture, t) && byCulture[t])
    || (place?.coastal === false && FACE_HONORIFICS_INLAND[t]) || FACE_HONORIFICS[t];
  if (pool) {
    const h = /** @type {Honorific} */ (pickVariant(ownOfficeForms(t, pool), seed)); // BAR6-PEOPLE (10c): never another office's name
    return typeof h === 'string' ? h : ({ female: h.female, [SEX_NOT_IN_HAND]: sexlessHonorificOf(ownOfficeForms(t, pool), seed) })[String(gender)] ?? h.male; // AR-17: no sex in hand, never the man's half
  }
  const head = HEAD_OF.exec(t);
  if (head) return `Head of ${head[1]}`;
  const bare = t.replace(/^the\s+/i, '');
  return bare.charAt(0).toUpperCase() + bare.slice(1);
}

/**
 * THE STYLED TITLE (COHERENCE-POWERS-8, the chair's R2 from REVIEW-POWERS-FU F2): one home for the title a person is called
 * by in words ("the lord", "the lady"), read by every row that names a person by role. A title whose registry form is
 * gendered ({ male, female }) and whose last word is the masculine form's last word takes the feminine's for a woman:
 * "the lord" → "the lady", "the abbot" → "the abbess", "the high priest" → "the high priestess" — the word her card's
 * honorific already gives her. Any other title, every man's, and a value that is no title (missing, not a string) is
 * returned as it is, so a row keeps exactly what it copied before. Pure, draw-free.
 * @template T @param {T} title @param {unknown} gender @returns {T | string}
 */
export function styledTitleOf(title, gender) {
  { const held = titleForHolder(title, gender); if (held !== title) return held; } // TAIL-TITLES K-C: the holder's form, one leaf
  if (gender !== 'female' || typeof title !== 'string' || !title) return title;
  const t = title;
  const pool = FACE_HONORIFICS[t.trim()];
  const form = (pool || []).find((h) => typeof h !== 'string');
  if (!form || typeof form === 'string') return t;
  const male = form.male.split(' ').at(-1) || ''; const female = form.female.split(' ').at(-1) || '';
  const words = t.split(' ');
  const last = words.at(-1) || '';
  if (!male || male.toLowerCase() === female.toLowerCase() || last.toLowerCase() !== male.toLowerCase()) return t;
  words[words.length - 1] = female.toLowerCase();
  return words.join(' ');
}

/**
 * AR-17 (the fifteenth chair's ruling of 2026-12-04; it ends 127-15 (3)'s deferral for the PLAYERS' PRINT): where the card in
 * hand carries no sex (`holderTitleForms.js :: SEX_NOT_IN_HAND`: a players' card, which the projection gives no sex), a
 * gendered form never defaults to the man's half. The pool's sex-neutral form prints (a plain word, or a pair whose two
 * halves are one word), picked by the same seed among those forms; with none, '' (the honorific is withheld). No new word.
 * @param {ReadonlyArray<Honorific>} pool the title's forms (its own office's) @param {string} [seed] @returns {string}
 */
export function sexlessHonorificOf(pool, seed) {
  const neutral = pool.flatMap((h) => (typeof h === 'string' ? [h] : h.male === h.female ? [h.male] : []));
  return neutral.length ? /** @type {string} */ (pickVariant(neutral, seed)) : '';
}
