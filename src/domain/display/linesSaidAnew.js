/**
 * domain/display/linesSaidAnew.js: STORED LINES THAT ANOTHER LINE OF THE SAME SETTLEMENT DENIED, SAID SO THAT BOTH HOLD (SLIPS
 * POWER, 2026-12-25). The forge writes the new words; a settlement saved before holds the old ones, and they are said anew here,
 * where they are printed. The record is never rewritten, and what a maker wrote is never touched (`churchLineShown` asks first).
 *
 * THE FOLK'S LINE is still stored in its old words, by new births too: the server's face of a hidden ruler writes the same words
 * (migration 254), so the two may not part in the record. Every page prints the new ones for both.
 *
 * A leaf: no import. Pure.
 * @enforced-by tests/domain/display/linesSaidAnew.test.js
 */

/** The old words, whole phrases, and the new. @type {ReadonlyArray<readonly [string, string]>} */
export const LINES_SAID_ANEW = Object.freeze(/** @type {Array<[string, string]>} */ ([
  // "no lord", beside a government that stands for a ruler who lives elsewhere (155)
  ['Ordinary residents trusted with the common business; they rule for no lord, guild or temple.', 'Ordinary residents trusted with the common business, whatever their trade.'],
  // "the last word", beside a stronger power; "hereditary", beside a member who came by road (148, 201, 265, 266)
  ['Hereditary landowners; the land, the rents and the last word are all theirs.', 'The people who hold land here also hold the seat; land and rents come before other business.'],
  ['Noble families with hereditary land rights and traditional privileges; active in local politics.', 'Noble families with land and old privileges, and those who live by their favour; active in local politics.'],
  // the families of a power that others belong to for the house they keep, and a council of the oldest with young members (round 1, people 8 and 12)
  ['The oldest heads of the place decide things together', 'The heads of the old households decide things together'],
  ['Noble families with land and old privileges; active in local politics.', 'Noble families with land and old privileges, and those who live by their favour; active in local politics.'],
  ['Gentry families with land nearby; active in local politics, but not as rich as the merchants.', 'Gentry families with land nearby, and those who live by their favour; active in local politics, but not as rich as the merchants.'],
  ['Minor landed families with limited political reach; present in civic life but rarely decisive.', 'Minor landed families with limited political reach, and those who live by their favour; present in civic life but rarely decisive.'],
  ['Landed noble families whose hereditary rights, land rents, and marriage networks give them structural influence', 'Landed noble families, and those who live by their favour; hereditary rights, land rents, and marriage networks give them structural influence'],
  ['Militarized noble families whose landholdings double as fortified estates; they provide', 'Militarized noble families, and those who live by their favour; their landholdings double as fortified estates, and they provide'],
  ['Hereditary great families with land grants, court appointments, and dynastic marriage networks; structurally', 'Hereditary great families with land grants, court appointments, and dynastic marriage networks, and those who live by their favour; structurally'],
  ['Landed families who act together to keep their rights, and want more of a say in the place.', 'Landed families and those who live by their favour, who act together to keep their rights and want more of a say in the place.'],
  // a captain who may not step in, beside soldiers who hold the streets (round 1, people 11)
  ['Cannot step in to keep order without taking a side in the fight over the seat.', 'Cannot keep order without being said to take a side in the fight over the seat.'],
  // generations, in a place younger than they are (22)
  ['One family has owned the land for generations, and its head rules everyone who lives on it.', 'One family owns the land, and its head rules everyone who lives on it.'],
  // tolerated, beside a tie that has them hunted (19)
  ['A local protection operation tolerated because the alternative is open conflict with people who know the terrain better.', 'A local protection operation; its people know the ground better than anyone sent after them.'],
  // the cards of a place with live troubles: no quiet season, no secure peace (185, 264, 281); the limits of a post beside what stands (23, 230, 263, 296)
  ['Holds the seat in a quiet season, with time to act.', 'Holds the seat, and deals with whatever comes to its door.'],
  ['Commands those under arms, who walk the walls and have little else to do.', 'Commands those under arms, and sees that the walls are manned.'],
  ['Commands those under arms, who mostly watch the market crowds and stop the odd brawl.', 'Commands those under arms, who watch the market crowds among their other duties.'],
  ['Commands those under arms in a large place at peace, where the work is many small quarrels.', 'Commands those under arms in a large place, where much of the work is small quarrels.'],
  ['Keeps those under arms ready in a quiet season.', 'Keeps those under arms ready for when they are needed.'],
  ['Commands those under arms while the place is quiet; the work is the rounds, the roll and the pay.', 'Commands those under arms; the work is the rounds, the roll and the pay.'],
  ['Leads the faith in an ordinary year, with its weddings, feast days and burials.', 'Leads the faith, and sees to its weddings, feast days and burials.'],
  ['Leads the faith, with no crisis to call its people together.', 'Leads the faith, and knows who comes to pray and who has stopped coming.'],
  ['Heads the casters in a quiet season, with ordinary charms and wards to make.', 'Heads the casters, with ordinary charms and wards to make.'],
  ['Heads the leading house in the trade in quiet times, with a secure hold and a real say.', 'Heads the leading house in the trade, and has a real say here.'],
  ['Heads the leading house in the trade in quiet times, though its word counts for little beyond the trade.', 'Heads the leading house in the trade, though its word counts for little beyond the trade.'],
  ['Heads the casters in quiet times, when their place is secure and their spells are wanted.', 'Heads the casters, whose spells are wanted here.'],
  ['Heads the casters, whose spells are in demand in quiet times but whose word counts for little beyond them.', 'Heads the casters, whose spells are in demand but whose word counts for little beyond them.'],
  ['Leads a squad on routine work in quiet times.', 'Leads a squad on routine work.'],
  // SLIPS defence (164, 186, 208): a commander's limits beside a danger on its way; a crew "never caught" beside real arrests
  ['Has to argue for every extra hand while nothing threatens, though the place could afford it.', 'Has to argue for every extra hand, though the place could afford it.'],
  ['Finds it hard to argue for paying hired companies when nothing threatens.', 'Finds it hard to argue for paying hired companies.'],
  ['A crew that is never caught makes some people curious.', 'A crew that is seldom caught makes some people curious.'],
  ['Nothing is done here until the rest of the council agrees.', 'Nothing large is done here until enough of the council agrees.'],
  ['Has no paid hands, so nothing is done unless the neighbours are willing.', 'Has few paid hands, so nothing large is done unless the neighbours are willing.'],
  ['Has no paid hands to make its word stick, and must win people back one household at a time.', 'Has few paid hands to make its word stick, and must win people back one household at a time.'],
  ['Doing the work well earns thanks, but little say.', 'Doing the work well earns thanks, and seldom anything more.'],
  ['The seat decides how many may be kept under arms.', 'Cannot keep more under arms than the place can feed.'],
  // a calm, a plenty, a steady trade or idle hands, beside the troubles of today, which every settlement has (the second round)
  ['Holds the seat, with the council beside it and only ordinary business to settle.', 'Holds the seat, with the council beside it and something new to settle at every meeting.'],
  ['Holds the seat in good years, when it can meet its costs.', 'Holds the seat in a place where there is money to be had, and is asked for some of it every day.'],
  ['Holds the seat, and people accept it.', 'Holds the seat, and people bring their business to it.'],
  ['Few will support mending what has not broken yet.', 'Few will pay to mend a thing before it breaks.'],
  ['Holds an office that runs from day to day without trouble.', 'Holds an office with the same work to do every day.'],
  ['Holds a post under the council, with a quiet daily round.', 'Holds a post under the council, with a daily round to keep.'],
  ['Holds a post of the seat in good years, when there is steady work and coin.', 'Holds a post of the seat, with work enough and coin for it.'],
  ['Commands those under arms, and has to keep idle hands sharp.', 'Commands those under arms, and has to keep them sharp.'],
  ['Discipline slips when nothing happens, however much they drill.', 'Discipline slips whenever the drill does.'],
  ['Runs a smaller house in the trade, and business is steady.', 'Runs a smaller house in the trade, and knows its customers by name.'],
  ['Heads the leading house in the trade, and business is steady.', 'Heads the leading house in the trade, and has a hand in most of the business done.'],
  ['Heads the leading house in the trade, with a secure hold on it and a real say.', 'Heads the leading house in the trade, and has a real say here.'],
  ['Heads the casters, whose place is secure and whose spells are wanted.', 'Heads the casters, whose spells are wanted here.'],
  ['Heads the casters in good years, when people can afford to pay for spellwork.', 'Heads the casters, in a place where people can afford to pay for spellwork.'],
  ['There is custom enough for all in good years, but others have the pick of it.', 'There is custom enough here, but others have the pick of it.'],
  ['The faithful are comfortable and hard to stir.', 'Those who come to pray do not always do as they are told.'],
  ['and alms come slowly when nothing troubles people.', 'and alms come slowly.'],
  ['Those who give most in good years also want a say.', 'Those who give the most also want a say.'],
  ['Holds a place in a crew that must be careful, since order is well kept.', 'Holds a place in a crew that must be careful about who is watching.'],
  ['and the charity keeps the poor quiet.', 'and the charity helps the poor through a bad week.'],
  // the hall's offices, where one person decides and no hall stands (12, 41)
  ["the hall's offices have taken most of", 'those who govern have taken most of'],
  // a hunted ring that speaks for the place in public (176)
  ['Who speaks for the place to outsiders', 'What outsiders are told about the place'], ['over who speaks for the place to outsiders', 'over what outsiders are told about the place'],
  // a steady council, beside a rule that nobody trusts (119)
  ['They are steady, though an elected council would answer to more people.', 'An elected council would answer to more people.'], ['settle its common business by consensus. They are steady at it.', 'settle its common business by consensus.'],
  // merchants who outvote the craftsmen, where neither sits in a council (R1 TIES); the stored words are the server's too (migration 260)
  ['The merchants consistently outvote them on pricing and labour standards', 'The merchants usually get their way over them on prices and wages'],
  // the only one named of a power, beside other powers that lose as well (R1 TIES)
  ['the only one named here of a power that loses by the crisis', 'the only one named here of their own power, which loses by the crisis'],
  // an ailing ruler who names an heir, where the ruler is well and is chosen (81); a captain who sells, where the captain does not (104)
  ['The ailing ruler wants a final errand completed before naming a successor', 'Someone who hopes to lead next wants an errand done quietly before people choose'],
  ['A guard captain is on the payroll of the criminal network', 'One of the watch is on the payroll of the criminal network'],
  // ROUND 2, force (2): "a quarrel goes to whoever can hit harder", beside those who settle quarrels
  ['The law here is slow and easily outbid. A quarrel goes to whoever can hit harder or pay more for protection.', 'The law here is slow and easily outbid. Whoever pays for protection gets a quicker answer.'],
  // R1 CRISIS (9, 13): nobody over them, beside a first and a second of their own; no place in politics, beside a say that nobody can pass over
  ['Small groups of people who already knew one another, with nobody over them all.', 'Small groups of people who already knew one another, each knowing little of the rest.'],
  ['They have no place in politics yet, but they stick together', 'They hold no office yet, but they stick together'],
]));

/** The old words that hold a name, and the new. @type {ReadonlyArray<readonly [RegExp, string]>} */
export const NAMED_LINES_SAID_ANEW = Object.freeze(/** @type {Array<[RegExp, string]>} */ ([
  // a first who asks whether the second meets their own power, and "the rest of" a power of two (53, 54, 84, 200)
  [/\bFind out whether (.+?) has been meeting anyone from .+? in private\./, 'Find out who $1 has been meeting in private.'],
  [/\bLet the rest of .+? see (.+?) get something wrong\./, 'Let people see $1 get something wrong.'],
  // what one craft makes, of a merchant who sells another thing (58)
  [/\bOnly the masters of (.+?) know how to make what .+? sells?, so the merchants pay their price\./, 'Nobody else here can make what $1 make, so the merchants pay their price.'],
  // two on one side in every quarrel, where their powers quarrel (260)
  [/\bIn every quarrel this place has, /, 'In most quarrels here, '],
  // an event that decided who rules, where the rule rests on another ground (146); no single master, where one rules (79)
  // two powers that vote together, where they have no vote (R1 TIES)
  [/ vote together (against |whenever trade is at stake)/, ' side together $1'],
  [/ decided who holds power here, and every household/, ' changed who has a say here, and every household'],
  [/\bWith no single master here, getting anything done means\b/, 'Getting anything done here means'],
  // ROUND 2, force (2): "the only authority here", beside a government and those who settle quarrels
  [/\bSomeone is looking for a legitimate authority to settle a dispute\. The only "authority" here is ([^.]+)\./, 'Someone wants a dispute settled, and does not trust $1 to do it fairly.'],
]));

const HINT = /fight over the seat|oldest heads of the place|Hereditary great families|(?:N|G|n|M|L)[a-z ]*families? (?:with|whose|who act)|nobody over them all|no place in politics yet|outvote them|vote together|only one named here|slow and easily outbid|legitimate authority to settle|is never caught makes|rule for no lord|last word are all|hereditary land rights|land for generations|protection operation tolerated|hall's offices|under arms|quiet (?:season|times)|(?:ordinary year|no crisis to call)|rest of the council|no paid hands|but little say|speaks for the place to outsiders|ailing ruler|guard captain is on|has been meeting anyone|Let the rest of|Only the masters of|every quarrel this place|decided who holds power|no single master|They are steady|ordinary business to settle|in good years|people accept it|has not broken yet|day without trouble|quiet daily round|idle hands|nothing threatens|nothing happens, however|business is steady|secure hold|place is secure|comfortable and hard|nothing troubles people|order is well kept|keeps the poor quiet/;

/** @template T @param {T} line a stored line, or anything else, which comes back as it is @returns {T} */
export function lineSaidAnew(line) {
  if (typeof line !== 'string' || !HINT.test(line)) return line;
  /** @type {string} */ let out = line;
  for (const [was, is] of LINES_SAID_ANEW) if (out.includes(was)) out = out.replace(was, () => is);
  for (const [was, is] of NAMED_LINES_SAID_ANEW) out = out.replace(was, is);
  return /** @type {T} */ (/** @type {unknown} */ (out));
}
