/** @typedef {import('../domain/display/churchLinesElsewhere.js').TitleCell} TitleCell */

/**
 * data/houseRoleWordsByCulture.js - A FACE'S ROLE WORD THAT FOLLOWS A RENAMED HOUSE, A HOME OF ITS OWN (SOUTH ASIAN BUILD 3,
 * the names' seam; the chair's N-17 point 8 (b)). Empty at the seam's commit; from then on this file is the names' seat's to
 * write.
 *
 * Keyed by the town's culture (`plain` is the blend's column, as in the door's table), then by the stored title as the card
 * holds it, in lower case ("the grandmaster"), each cell in the leaf's own shape
 * (`domain/display/churchLinesElsewhere.js :: TitleCell`, or one by sex, `{ male, female }`): a plain title, or a declared
 * set drawn through the door. The leaf's `titleShownIn` reads the cell for the town's culture FIRST, in every culture that
 * has a key (the church's gate does not hold these back); a title with no cell there prints as the church's titles leave it.
 * The first letter's case is kept.
 *
 * Data only: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/houseNamesSeam.test.js
 * @type {Readonly<Record<string, Readonly<Record<string, TitleCell | Readonly<{ male: TitleCell, female: TitleCell }>>>>>}
 */
export const HOUSE_ROLE_WORDS_BY_CULTURE = Object.freeze({
  east_asian: Object.freeze({
    'the alewife': 'the wine seller', // T-3 point 3 and T-8, the five's twins (NAMES ROWS B 3)
    'the caravanserai keeper': 'the hostel keeper',
    'the coaching-inn keeper': 'the relay-inn keeper', // T-3 point 3 and T-8, the five's twins (NAMES ROWS B 3)
    'the exchange master': 'the trade superintendent',
    'the first councillor': 'the senior elder',
    'the governor': 'the prefect',
    'the lanista': 'the school\'s master', // T-3 point 3 and T-8, the five's twins (NAMES ROWS B 3)
    'the lord\'s appointee': 'the county magistrate',
    'the mayor': 'the chief ward head',
    'the rookery boss': 'the loft boss',
    'the tavern keeper': 'the wine-house keeper',
    'the workhouse master': 'the labour-house master',
  }),
  south_asian: Object.freeze({
    'the alewife': 'the palm-wine seller', // T-3 point 3 and T-8, the five's twins (NAMES ROWS B 3)
    'the coaching-inn keeper': 'the relay-inn keeper', // T-3 point 3 and T-8, the five's twins (NAMES ROWS B 3)
    'the impresario': 'the master of the hall',
    'the lanista': 'the school\'s master', // T-3 point 3 and T-8, the five's twins (NAMES ROWS B 3)
    'the mayor': 'the head of the five',
    'the rookery boss': 'the loft boss',
    'the workhouse master': 'the labour-house master',
  }),
  arabic: Object.freeze({
    'the alewife': 'the date-wine seller', // T-3 point 3 and T-8, the five's twins (NAMES ROWS B 4)
    'the chief magistrate': 'the chief judge',
    'the coaching-inn keeper': 'the relay-inn keeper', // T-3 point 3 and T-8, the five's twins (NAMES ROWS B 4)
    'the first councillor': 'the head of the notables',
    'the impresario': 'the master of the hall',
    'the lanista': 'the school\'s master', // T-3 point 3 and T-8, the five's twins (NAMES ROWS B 4)
    'the lord\'s appointee': 'the emir\'s appointee',
    'the magistrate': 'the judge',
    'the mayor': 'the town head', // the proposal's Mayor and council, T-3 point 3 (NAMES ROWS B 4)
    'the rookery boss': 'the loft boss',
    'the workhouse master': 'the labour-house master',
  }),
  mesoamerican: Object.freeze({
    'the abbess': 'the head priestess', // N-44 point 4 (c), N-49 point 3
    'the abbot': Object.freeze({ male: 'the head priest', female: 'the head priestess' }), // N-44 point 4 (c)
    'the alewife': 'the agave-wine seller', // T-3 point 3 and T-8, the five's twins (NAMES ROWS B 5)
    'the arena master': 'the ballcourt master', // T-3 point 3 and T-8, the five's twins (NAMES ROWS B 5)
    'the barge master': 'the canoe master',
    'the chief magistrate': 'the chief judge',
    'the cobbler': 'the sandal-maker',
    'the horse-coper': 'the pack-animal trader',
    'the impresario': 'the master of the hall',
    'the lanista': 'the school\'s master', // T-3 point 3 and T-8, the five's twins (NAMES ROWS B 5)
    'the magistrate': 'the judge',
    'the reeve': 'the tribute collector',
    'the rookery boss': 'the loft boss',
    'the senior abbess': 'the head priestess', // N-44 point 4 (c), N-49 point 3
    'the senior abbot': Object.freeze({ male: 'the head priest', female: 'the head priestess' }), // N-44 point 4 (c)
    'the workhouse master': 'the labour-house master',
  }),
  steppe: Object.freeze({
    'the alewife': 'the mare\'s-milk seller', // T-3 point 3 and T-8, the five's twins (NAMES ROWS B 5)
    'the chief magistrate': 'the chief judge',
    'the coaching-inn keeper': 'the relay-inn keeper', // T-3 point 3 and T-8, the five's twins (NAMES ROWS B 5)
    'the first councillor': 'the first of the clans',
    'the impresario': 'the master of the hall',
    'the lanista': 'the school\'s master', // T-3 point 3 and T-8, the five's twins (NAMES ROWS B 5)
    'the lord\'s appointee': 'the khan\'s appointee',
    'the magistrate': 'the judge',
    'the rookery boss': 'the loft boss',
    'the speaker of the assembly': 'the speaker of the great assembly',
    'the workhouse master': 'the labour-house master',
  }),
  latin: Object.freeze({
    'the alewife': 'the wine seller',
    'the cartographer': 'the surveyor',
    'the coaching-inn keeper': 'the relay-inn keeper',
    'the doge': 'the first citizen',
    'the hospital\'s master': 'the chief physician',
    'the impresario': 'the master of the hall',
    'the mayor': 'the first magistrate',
    'the postmaster': 'the relay keeper', // N-43 point 9 (c)
    'the printer': 'the bookseller', // N-43 point 9 (b)
    'the rookery boss': 'the loft boss',
    'the workhouse master': 'the labour-house master',
  }),
  germanic: Object.freeze({
    'the caravanserai keeper': 'the merchants\' innkeeper',
    'the coaching-inn keeper': 'the relay-inn keeper',
    'the consortium speaker': 'the speaker of the guilds',
    'the doge': 'the burgomaster',
    'the impresario': 'the master of the hall',
    'the jeweller': 'the goldsmith',
    'the lord\'s appointee': 'the lord\'s bailiff',
    'the mayor': 'the burgomaster',
    'the workhouse master': 'the labour-house master',
  }),
  slavic: Object.freeze({
    'the coaching-inn keeper': 'the relay-inn keeper',
    'the doge': 'the mayor',
    'the impresario': 'the master of the hall',
    'the lanista': 'the school\'s master',
    'the postmaster': 'the relay keeper',
    'the rookery boss': 'the loft boss',
    'the workhouse master': 'the labour-house master',
  }),
  greek: Object.freeze({
    'the alewife': 'the wine seller',
    'the castellan': 'the keeper of the acropolis',
    'the doge': 'the first citizen',
    'the hospital\'s master': 'the public physician', // N-38 point 3 (b)
    'the impresario': 'the master of the hall',
    'the lanista': 'the school\'s master', // N-39 point 4 (a), N-40 point 3 (a)
    'the mayor': 'the first magistrate',
    'the postmaster': 'the relay keeper', // N-43 point 9 (c)
    'the printer': 'the bookseller', // N-43 point 9 (b)
    'the rookery boss': 'the loft boss',
    'the workhouse master': 'the labour-house master',
  }),
  norse: Object.freeze({
    'the castellan': 'the keeper of the stronghold',
    'the consortium speaker': 'the speaker of the guilds',
    'the doge': 'the first citizen', // N-136 point 5 (b)
    'the garrison commander': 'the warband leader',
    'the hedge wizard': 'the seer',
    'the impresario': 'the chief skald',
    'the jeweller': 'the silversmith',
    'the lanista': 'the school\'s master', // N-38 point 3 (c)
    'the lord\'s appointee': 'the jarl\'s appointee',
    'the mayor': 'the chieftain', // N-42 point 6 (c)
    'the postmaster': 'the relay keeper', // N-43 point 9 (c)
    'the speaker of the assembly': 'the lawspeaker', // N-42 point 6 (d)
    'the wharfinger': 'the landing master',
    'the workhouse master': 'the labour-house master', // N-38 point 3 (c)
  }),
  celtic: Object.freeze({
    'the castellan': 'the keeper of the hillfort',
    'the consortium speaker': 'the speaker of the guilds',
    'the doge': 'the first citizen',
    'the impresario': 'the chief harper',
    'the jeweller': 'the goldsmith',
    'the mayor': 'the first of the council', // N-39 point 4 (a)
    'the postmaster': 'the relay keeper', // N-43 point 9 (c)
    'the workhouse master': 'the labour-house master', // N-39 point 4 (a)
  }),
});
