/**
 * data/governmentWhyLines.js: THE WORDS OF THE LINE THAT SAYS WHY (the governments, TWO 9; ruling R-13).
 *
 * Two short sentences, three at most with a crisis: who holds the seat and why, then how they rule and why. The town
 * stores KEYS (`powerStructure.seat.why`), never a sentence; `domain/seat/whyThisGovernment.js` lays these words.
 *
 * ⛔ A TITLE IS NOT A CLASS. No line here says, implies OR DENIES that whoever rules casts, prays, fights or trades: the
 * lines speak of the power, of its houses and of the place. tests/domain/seat/whyThisGovernment.test.js holds the words.
 *
 * `{power}` opens its sentence with the article and number of its name; `{rules}` is its verb; `{rival}` is the strongest
 * other power, with its article; `{them}` is "it" for Religion and Organized Crime; `{place}` is the size's own word (village, town).
 *
 * A leaf of the data layer: no import, pure.
 */

/** Who holds the seat, by the key the contest stores. @type {Readonly<Record<string, string>>} */
export const SEAT_WHY_LINES = Object.freeze({
  alone: '{power} {rules} because no other power here could take the seat.',
  strongest: '{power} {rules} because no other power here is as strong.',
  none_stronger: '{power} {rules} because no other power here is stronger.',
  old_order: '{power} {rules} because the {place} is used to it, and no other power here is stronger.',
  old_order_over: '{power} {rules} because the {place} is used to it, though {rival} {are} stronger.',
  good_name: '{power} {rules} because the {place} still trusts {them}, though {rival} {are} stronger.',
  bad_name: '{power} {rules} because the {place} lost its trust in those who held the seat before.',
  occupied: '{power} {rules} because they took the {place} by force.',
});

/** The two keys that name a stronger power, where the printed shares show none. @type {Readonly<Record<string, string>>} */
export const SEAT_WHY_NOBODY_STRONGER = Object.freeze({
  good_name: '{power} {rules} because the {place} still trusts {them}.',
  old_order_over: '{power} {rules} because the {place} is used to it.',
});

/** The sentence that stands first while a crisis governs, by the crisis. @type {Readonly<Record<string, string>>} */
export const CRISIS_WHY_LINES = Object.freeze({
  under_siege: 'A war council governs until the siege is lifted.',
  wartime: 'A war council governs until the war is over.',
  plague_onset: 'A quarantine council governs until the sickness passes.',
  succession_void: 'A regent governs until an heir is agreed.',
});

/**
 * What whoever rules cannot decide alone while a crisis lasts (R131), by the crisis: said where the power it calls for does not hold the seat and
 * can stand up to the one that does (`domain/seat/crisisCurb.js`). `{rival}` is that power with its article.
 * @type {Readonly<Record<string, string>>}
 */
export const CRISIS_CURB_LINES = Object.freeze({
  under_siege: 'Until the siege ends, nothing about the walls or the watch is decided without {rival}.',
  wartime: 'Until the war ends, nothing about soldiers or supplies is decided without {rival}.',
  monster_pressure: 'Until the attacks stop, nothing about the watch or the roads is decided without {rival}.',
  plague_onset: 'Until the sickness passes, nothing about the sick or the dead is decided without {rival}.',
  famine: 'Until the famine ends, nothing about food is decided without {rival}.',
  indebted: 'Until the debt is paid, nothing is spent without {rival}.',
  slave_revolt: 'Until the revolt ends, no order reaches the ground {rival} {hold}.',
  insurgency: 'Until the unrest ends, no new tax or rule stands unless {rival} {accept} it.',
  religious_conversion: 'While the faiths are divided, nothing about worship is decided without {rival}.',
  mass_migration: 'While people keep arriving, nothing about homes or work is decided without {rival}.',
  succession_void: 'Until there is an heir, nothing about the seat is decided without {rival}.',
  recently_betrayed: 'Until trust returns, nobody is given an office without {rival}.',
});

/**
 * How they rule, by the power in the seat (its kind) and the way: the plain statement, without its full stop.
 * A power whose name is one (the Nobility, Religion, the Military) names its people for the council and the open vote: "They"
 * would have nobody to stand for. The plural names keep the common words below.
 * `folkSmall` is the Elders', `folkLarge` the Officials'; Organized Crime rules by the folk's boxes.
 * @type {Readonly<Record<string, Readonly<Record<string, string>>>>}
 */
export const WAY_WHY_LINES = Object.freeze({
  noble: Object.freeze({ office: 'One of the nobles is appointed to the seat', steward: 'A steward rules here for a lord elsewhere', council: 'The families rule as a council', assembly: 'The families decide by open vote', like: 'as nobles like it' }),
  merchant: Object.freeze({ office: 'One of the merchants holds the seat', steward: 'A steward rules here for a company elsewhere', like: 'as merchants like it' }),
  religious: Object.freeze({ office: 'One of the clergy holds the seat', steward: 'A steward rules here for a temple elsewhere', council: 'Its clergy rule as a council', assembly: 'Its faithful decide by open vote', like: 'as temples like it' }),
  military: Object.freeze({ office: 'One of the commanders holds the seat', steward: 'A steward rules here for an army elsewhere', council: 'Its captains rule as a council', assembly: 'Its soldiers decide by open vote', like: 'as soldiers like it' }),
  arcane: Object.freeze({ office: 'One of the mages holds the seat', steward: "A steward rules here for a mages' tower elsewhere", like: 'as mages like it' }),
  craft: Object.freeze({ office: 'One of the guildmasters holds the seat', steward: 'A steward rules here for a guild elsewhere', like: 'as guilds like it' }),
  folkSmall: Object.freeze({ crown: 'One old family leads', office: 'One of them is trusted to decide', steward: 'A steward rules here for an owner elsewhere', like: 'as elders like it' }),
  folkLarge: Object.freeze({ office: 'One of the officials holds the seat', steward: 'A steward rules here for a ruler elsewhere', like: 'as officials like it' }),
});

/** The ways whose words are the same for every power that has none of its own. @type {Readonly<Record<string, string>>} */
export const WAY_WHY_COMMON = Object.freeze({
  crown: 'One family keeps the seat',
  council: 'They rule as a council',
  assembly: 'They decide by open vote',
});

/** Each power's own favourite way: said ("as merchants like it") where no reason moved the roll. */
export const FAVOURITE_WAY = Object.freeze({
  noble: 'crown', merchant: 'council', religious: 'office', military: 'office', arcane: 'council', craft: 'council',
  folkSmall: 'council', folkLarge: 'council',
});

/** The ways a reason speaks FOR; it is never named beside another way. @type {Readonly<Record<string, ReadonlyArray<string>>>} */
export const REASON_SPEAKS_FOR = Object.freeze({
  far_ahead: Object.freeze(['crown', 'office']),
  near_equal: Object.freeze(['council']),
  many_small: Object.freeze(['assembly']),
  walls: Object.freeze(['crown', 'office']),
  garrison: Object.freeze(['crown', 'office']),
  monsters: Object.freeze(['crown', 'office']),
  port: Object.freeze(['council']),
  crossroads: Object.freeze(['council']),
  wealth: Object.freeze(['council']),
  tyranny: Object.freeze(['council', 'assembly']),
  siege_held: Object.freeze(['crown', 'office']),
  academy: Object.freeze(['council']),
  lone_tower: Object.freeze(['crown']),
  magic_disaster: Object.freeze(['council', 'assembly']),
});

/** The words after "because". `{wall}` the walls, the palisade, the citadel; `{n}` years; `{event}` the event's name. */
export const REASON_LINES = Object.freeze({
  far_ahead: 'there is no one they must share it with',
  near_equal: '{rival} {are} nearly as strong',
  near_equal_over: 'a power that strong cannot be left out',
  many_small: 'no power here is much stronger than the rest',
  walls: '{wall} {need} one commander',
  walls_garrison: '{wall} and the garrison need one commander',
  garrison: 'the garrison takes its orders from one voice',
  monsters: 'the monsters are too near for long debate',
  monsters_raids: 'the raids leave no time for debate',
  port: 'the port brings in more business than one ruler can judge',
  crossroads: 'the crossroads brings in too many interests for one ruler',
  // while a siege keeps the ships and the carts away: the reason holds, told of the trade there was
  port_shut: 'the port brought in more business than one ruler could settle',
  crossroads_shut: 'the crossroads brought in too many interests for one ruler',
  wealth: 'there is money enough here for many to want a say',
  tyranny: 'a tyrant ruled here {n} years ago',
  tyranny_year: 'a tyrant ruled here a year ago',
  tyranny_old: 'a tyrant once ruled here',
  siege_held: 'one voice brought them through the siege {n} years ago',
  siege_held_year: 'one voice brought them through the siege a year ago',
  siege_held_old: 'one voice brought them through a siege long ago',
  academy: 'the academy has many masters',
  lone_tower: 'the only tower here answers to them',
  magic_disaster: '{event} taught them not to trust one voice alone',
});

/** A past older than this many years is told without its number. */
export const LONG_AGO_YEARS = 150;
