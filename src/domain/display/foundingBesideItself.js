/**
 * domain/display/foundingBesideItself.js: ONE FOUNDING, TOLD ONCE (round 1 of 2026-12-25, docs/chair/2026-12-25/round-1/place.md classes 7
 * and 8). The founding's reason (`history.founding.reason`) says why the place was begun. Two other lines gave a reason of their own: the
 * founders' line with a purpose in it, and the line under "Settlement origin" where it told of a beginning. Each keeps its words where the founding's reason is of that kind, and elsewhere says what is true whatever
 * the founding was. What a maker wrote is no line of these tables.
 *
 * Pure: no randomness, no clock, no write. Nothing stored moves.
 *
 * @enforced-by tests/domain/display/foundingBesideItself.test.js
 */

/** The kinds of founding a line can lean on, each by the words of the reasons that are of it. @type {Readonly<Record<string, RegExp>>} */
const KIND = Object.freeze({
  road: /\b(?:roads?|trade routes?|travellers?|travelers?|caravans?|waystation|tolls?|customs|junction|mountain pass|pass could)\b/i,
  crossing: /\b(?:routes cross|roads crossed|junction|customs|seasonal fair|market town|market metropolis|caravans?|merchants could meet)\b/i,
  river: /\b(?:river|riverside|ford|ferry|bridge|weirs|barge)\b/i,
  sea: /\b(?:port|harbour|maritime|coast|naval|shipwrights|navigator|deep-water|fishing village)\b/i,
  stop: /\b(?:trade routes?|travellers?|travelers?|caravans?|waystation|junction|ferry|ford|bridge|port|harbour|roads crossed|routes cross|pass)\b/i,
  trade: /\b(?:trade|traders?|trading|merchants?|market|maritime|harbour|junction|customs|tolls?|fair|caravans?|open market)\b/i,
  refuge: /\b(?:refuge|fled|stronghold|defensible|outpost|isolation|mountain pass|pass could|escaped)\b/i,
  crossroads: /\b(?:routes cross|roads crossed|junction)\b/i,
  riches: /\b(?:mineral|iron|ore|deposit|gems?|salt|wool|timber|quarry)\b/i,
  winter: /\b(?:for a season|seasonal|single household|families|stopped bothering)\b/i,
});

/**
 * Every founder whose line gives a purpose: the kinds of founding that purpose is, and the founder alone. The lines of before 2026-12-25
 * stand beside today's, since a settlement saved then holds them.
 * @type {Readonly<Record<string, Readonly<{ fits: ReadonlyArray<string>, alone: string }>>>}
 */
export const FOUNDER_ALONE = Object.freeze({
  'three or four families who agreed to try wintering together and never stopped': { fits: ['winter'], alone: 'three or four families' },
  'a retired tradesperson whose skills other people came for': { fits: [], alone: 'a retired tradesperson' },
  'a retired tradesperson whose skills attracted dependants': { fits: [], alone: 'a retired tradesperson' },
  'refugees from war or persecution, who thought the place could be defended': { fits: ['refuge'], alone: 'refugees from war or persecution' },
  'refugees fleeing war or persecution who found the location defensible': { fits: ['refuge'], alone: 'refugees from war or persecution' },
  "escaped serfs who wanted to be out of their masters' reach": { fits: ['refuge'], alone: 'escaped serfs' },
  'escaped serfs seeking a place beyond the reach of their former masters': { fits: ['refuge'], alone: 'escaped serfs' },
  'merchants who saw before anyone else that there was money to be made here': { fits: ['trade', 'stop', 'riches'], alone: 'merchants' },
  'merchants recognizing economic potential before anyone else did': { fits: ['trade', 'stop', 'riches'], alone: 'merchants' },
  'a merchant consortium that needed a stopping place of its own': { fits: ['stop'], alone: 'a merchant consortium' },
  'a merchant consortium that needed a waypoint and decided to own it': { fits: ['stop'], alone: 'a merchant consortium' },
  'religious authorities, as a centre for the region': { fits: ['trade'], alone: 'religious authorities' },
  'religious authorities who wanted a centre for their regional operations': { fits: ['trade'], alone: 'religious authorities' },
  'a powerful noble house that wanted to trade without going through its rivals': { fits: ['trade'], alone: 'a powerful noble house' },
  'a powerful noble house that needed a commercial base independent of rivals': { fits: ['trade'], alone: 'a powerful noble house' },
  'an alliance of merchants that had grown too large for the town it started in': { fits: ['trade', 'stop'], alone: 'an alliance of merchants' },
  'a merchant coalition that grew too large for the town they started in': { fits: ['trade', 'stop'], alone: 'an alliance of merchants' },
  'a military command that built fortifications here and was followed by civilians': { fits: ['refuge', 'road', 'sea'], alone: 'a military command, and the people who followed it' },
  'a military command that built fortifications and found civilians followed': { fits: ['refuge', 'road', 'sea'], alone: 'a military command, and the people who followed it' },
  'a dynasty that chose this crossroads as the centre of its realm': { fits: ['crossroads'], alone: 'a dynasty that made this the centre of its realm' },
  'a dynastic decision that this crossroads would anchor the realm': { fits: ['crossroads'], alone: 'a dynasty that made this the centre of its realm' },
  'a great trade house that outgrew every other settlement in the region': { fits: ['trade', 'stop'], alone: 'a great trade house' },
});
/** The founders whose line tells who they were and no purpose, so that any reason can stand beside it. */
export const FOUNDERS_OF_ANY_PURPOSE = Object.freeze([
  'a single extended family who came and never left', 'a pair of siblings who disagreed about which direction to keep walking', 'a discharged soldier who liked the view and had nowhere better to be',
  'a healer who stopped to treat a traveller and stayed', 'a household that settled here first and was followed by others',
  'a small religious community whose members gave up the religious life within two generations', 'a group of settlers looking for a better living', 'a noble given land by the crown on condition of settling it',
  'a community of tradespeople who left a larger settlement after a dispute', 'a noble given land by the crown, with the money to build on it',
  'military veterans who were granted land here and brought their skills with them', 'royal decree, and a century of money forced into the place', 'imperial decree, which moved skilled people here by force',
  'three smaller settlements that slowly grew together and came under a single administration',
]);

/** @param {string} reason @param {ReadonlyArray<string>} kinds @returns {boolean} */
const isOf = (reason, kinds) => kinds.some((kind) => KIND[kind].test(reason));
/** @typedef {{ reason?: unknown, foundedBy?: unknown } | null | undefined} Founding */
/** @param {Founding} founding @returns {string} */
const reasonOf = (founding) => (typeof founding?.reason === 'string' ? founding.reason : '');

/**
 * The founders' line beside the founding's reason (class 7). No reason on record leaves the line as it stands.
 * @param {string} line @param {Founding} founding @returns {string}
 */
export function founderBeside(line, founding) {
  const row = Object.hasOwn(FOUNDER_ALONE, line.trim()) ? FOUNDER_ALONE[line.trim()] : null;
  const reason = reasonOf(founding);
  return row && reason && !isOf(reason, row.fits) ? row.alone : line;
}

/**
 * The rows under "Settlement origin" that claim a beginning (`generators/narrative/settlementOriginProse.js`), each with the kind of founding
 * that bears it out and the row that speaks of today (class 8, the chair's word). The row of today names the ground and no traffic, so that it
 * is true in a siege and in a plague as well.
 * @type {ReadonlyArray<readonly [RegExp, ReadonlyArray<string>, string]>}
 */
export const ORIGIN_OF_TODAY = Object.freeze([
  [/^Established along a road route\. Trade and travellers both come through it\.$/, ['road'], 'It stands along a road.'],
  [/^The road was here first\. The settlement grew along its verge, and its news has always come on somebody else's cart\.$/, ['road'], 'The road runs past its doors.'],
  [/^Sited on a route that was already worn deep before anyone built here\.$/, ['road'], 'It stands on a road worn deep by long use.'],
  [/^It stands where the roads meet, on ground travellers stopped at long before anyone built here\.$/, ['crossing', 'road'], 'It stands where the roads meet.'],
  [/^Sited at the water's edge, where the river was the only road worth having\.$/, ['river'], "It stands at the water's edge, on the bank of the river."],
  [/^A river port, founded where the water runs deep and steady enough to take a loaded barge\.$/, ['river', 'sea'], 'A river port, where the water runs deep and steady enough to take a loaded barge.'],
  [/^Built on the coast around a sheltered anchorage, and it has lived by the sea ever since\.$/, ['sea'], 'It stands on the coast beside a sheltered anchorage.'],
  [/^A coastal settlement built to face the water; most of its trade has always gone by sea\.$/, ['sea'], 'A coastal settlement that faces the water.'],
  [/^(?:Built|It stands|It was built) ([^;,]+)(?:; its trade|, and its trade|, and what it trades) has always gone by water\.$/, ['sea', 'river'], 'It stands $1.'],
  [/^The first families built (.+?), and have traded by water from the start\.$/, ['sea', 'river'], 'It stands $1.'],
  // class 14: five houses need no second day to notice a stranger
  [/^A newcomer is noticed by the second day here, and asked what work they mean to do\.$/, [], 'A newcomer is asked by the first evening what work they mean to do.'],
  [/^Founded (.+?), it has always traded by water\.$/, ['sea', 'river'], 'It stands $1.'],
]);

/**
 * The rows that tell of the traffic of today, with the crises that stop it and the same row without it. The forge refuses them while such a
 * crisis is in force (`settlementOriginProse.js :: ORIGIN_ROW_ADMITS`), but a siege or a plague may be laid on a settlement that has one.
 * @type {ReadonlyArray<readonly [RegExp, ReadonlyArray<string>, string]>}
 */
export const ORIGIN_TRAFFIC = Object.freeze([
  [/^Established along a road route\. Trade and travellers both come through it\.$/, ['under_siege', 'plague_onset'], 'Established along a road route.'],
  [/^It stands beside the road\. Carts come and go all day, and some stop for the night\.$/, ['under_siege', 'plague_onset'], 'It stands beside the road.'],
  [/^A road settlement, where some of the people passing through stop for a meal\.$/, ['under_siege', 'plague_onset'], 'It stands beside the road.'],
  [/^Built at a major crossroads, and trade comes in on every road\.$/, ['under_siege', 'plague_onset'], 'Built at a major crossroads.'],
  [/^Built where two busy roads cross, and laid out around the crossing\.$/, ['under_siege', 'plague_onset'], 'Built where two roads cross, and laid out around the crossing.'],
  [/^A crossroads settlement, with trade coming in by every road and trouble now and then\.$/, ['under_siege', 'plague_onset'], 'A crossroads settlement.'],
  [/^It stands on the bank, and the current does most of the hauling\.$/, ['under_siege'], 'It stands on the bank of the river.'],
  [/^Built on the river, which gives the place its water and carries what the fields produce\.$/, ['under_siege'], 'Built on the river, which gives the place its water.'],
  [/^It stands where the water runs deep enough to unload, and its trade comes in over the side of a boat\.$/, ['under_siege'], 'It stands where the water runs deep enough to unload a boat.'],
  [/^A working port, which lives on the cargo it unloads\.$/, ['under_siege'], 'A port on navigable water.'],
  [/^Built around a landing: what it trades comes in by boat, and the place is laid out around the unloading\.$/, ['under_siege'], 'Built around a landing.'],
  [/^A river port on navigable inland water\. In the season, barges come to its wharves\.$/, ['under_siege'], 'A river port on navigable inland water.'],
  [/^An inland river port, which lives by moving cargo from barges to carts\.$/, ['under_siege'], 'An inland river port.'],
  [/^A seaport, where work in the harbour goes by the tide\.$/, ['under_siege'], 'A seaport.'],
  [/^A seaport that lives by its ships far more than by the land behind it\.$/, ['under_siege'], 'A seaport.'],
]);

/**
 * @param {string} line @param {Founding} founding @param {ReadonlySet<string>} [crises] the crises in force
 * @returns {string} the line under "Settlement origin", beside the founding's reason and beside what stops the roads today
 */
export function originBeside(line, founding, crises = new Set()) {
  const row = ORIGIN_OF_TODAY.find(([re]) => re.test(line));
  if (row && !isOf(reasonOf(founding), row[1])) return line.replace(row[0], row[2]);
  const traffic = ORIGIN_TRAFFIC.find(([re, stops]) => re.test(line) && stops.some((kind) => crises.has(kind)));
  return traffic ? line.replace(traffic[0], traffic[2]) : line;
}
