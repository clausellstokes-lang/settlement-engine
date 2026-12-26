/**
 * data/dailyLife/unspokenTopics.js — THE `unspoken_topics` POOLS (DAILY-1 `lines/L2/LINES-2.md` § 4, revised by
 * `lines/L2/LINES-2b.md` § 2, as the chair ruled: 18:47 (ruling 7: a crime wound falls to the next tension the record
 * holds; no hidden threat is said; `hidden.arcane_instability` cut) and 18:56 (ruling 11: every line declared in the
 * vocabulary's own atoms, `facts/factVocabulary.js`)).
 *
 * `UNSPOKEN_TOPICS`: one frozen array a branch, `wound.<type>` for each tension TYPE `data/historyData.js` can write
 * (`history.currentTensions[].type`), every line true of both the type's present form and its memory form (the
 * descriptions in the past tense the generator writes when the type's own event is old), and framed as what locals keep
 * from strangers or out of company. THE WOUND is `historyBeats.js :: deriveUnresolvedWound` (the record's first
 * tension); a crime wound (`crime_wave`, `corruption_scandal`: no pool, rule 6) falls to the first LATER tension the
 * record holds whose type has a pool; a wound with no pool, or a crime wound with no such tension after it, says
 * nothing: the EMPTY string (ruling 3; THE CALM RULE, never an invented topic). No hidden or rumoured threat is said
 * (ruling 7), and no corruption clause. A line is `{ id, text, needs }` as in `childWarnings.js`; the id is its number
 * in LINES-2 § 4. "The merchants", "buyers" need a market; "the guilds" a (non-criminal) guild. No line names a house by
 * its roster name, says "town" or needs a hideable house or a crime atom (`tests/domain/dailyLifeAtoms.test.js`, arm (c)).
 * The deriver (`domain/dailyLife.js :: deriveUnspokenTopics`) hands the branch's lines to `facts/drawDeclared.js ::
 * filterDeclared` and picks one by `kernel/proseHash.js :: pickRendezvous` keyed
 * `<record.name>::dailyLife.unspoken_topics::wound.<type>`.
 *
 * NOT BUILT (a walker's reading whose cure is a rewording, the chair's; the style law strikes "a stranger", and its
 * ratchet only falls): guild_conflict #3 "The fight over trading rights is something people would rather a stranger did
 * not hear about.", resource_scarcity #2 "The shortage is on everyone's mind and on nobody's tongue when a stranger is
 * near.", legitimacy_crisis #3 "Nobody here will tell a stranger what they think of the present authority." and
 * wild_magic #2 "Those touched by the magic are not discussed in their hearing, or in a stranger's.". Each branch keeps
 * the rest.
 * NOT BUILT (the presumed-things walker reads "the occupation" / "the occupiers" as an occupation in force, which a
 * memory of one is not; the rewording the chair's): occupation_legacy #0 to #2. That wound has no line: it says nothing.
 */

/*
 * ROUND 3, crises (15, 28): the tension on the right to rule says that it is questioned openly, so its three lines keep the quarrel from outsiders
 * alone; and the line on a shortage names none, for the tension's good is seldom food.
 */

/** @typedef {{ readonly id: string, readonly text: string, readonly needs: ReadonlyArray<string>, readonly excludes?: ReadonlyArray<string> }} UnspokenLine */

/** @param {ReadonlyArray<{ id: string, text: string, needs: string[], excludes?: string[] }>} lines @returns {ReadonlyArray<UnspokenLine>} */
const frozen = (lines) => Object.freeze(lines.map((l) => Object.freeze({ ...l, needs: Object.freeze([...l.needs]), ...(l.excludes ? { excludes: Object.freeze([...l.excludes]) } : {}) })));

/** The pools by branch (the wound's tension type → its lines). */
export const UNSPOKEN_TOPICS = Object.freeze({
  'wound.succession_crisis': frozen([
    { id: 'W0', text: 'Who should lead next is not something people discuss in front of strangers.', needs: [] },
    { id: 'W1', text: 'Everyone has taken a side over the succession, so nobody brings it up.', needs: [] },
    { id: 'W2', text: 'Ask who will lead after the present rulers, and the talk turns to something else.', needs: [] },
    { id: 'W3', text: 'The old quarrel over who should rule is kept from outsiders.', needs: [] },
  ]),
  'wound.economic_disparity': frozen([
    { id: 'W0', text: 'It is bad manners to mention how much richer the merchants have grown than the labourers.', needs: ['market'] },
    { id: 'W1', text: 'People keep their voices down about who is getting richer and who is not.', needs: [] },
    { id: 'W2', text: 'Few people will speak of the gap between those who prosper and those who labour.', needs: [] },
  ]),
  'wound.religious_tension': frozen([
    { id: 'W0', text: 'Which faith is the true one is a question people here keep to themselves.', needs: [] },
    { id: 'W1', text: 'The rivalry between the faiths runs too deep to be argued over in company.', needs: [] },
    { id: 'W2', text: 'People leave matters of faith alone when they do not know who they are talking to.', needs: [] },
  ]),
  'wound.guild_conflict': frozen([
    { id: 'W0', text: 'The quarrel between the guilds and those outside them is not raised where both can hear.', needs: ['guild'] },
    { id: 'W1', text: 'People argue behind closed doors over who may sell what, and who gets a say in how the place is run.', needs: [] },
    { id: 'W2', text: 'Traders here do not discuss the guild quarrel with customers, or with each other in public.', needs: ['guild'] },
    { id: 'W4', text: 'Mention the guilds\' quarrel and you will have an argument on your hands.', needs: ['guild'] },
    { id: 'W5', text: 'Ask a trader here who may sell what, and the conversation goes quiet.', needs: [] },
  ]),
  'wound.external_threat': frozen([
    { id: 'W0', text: 'The place has been warned of a danger, and people argue in private over how to answer it.', needs: [], excludes: ['crisis: threat', 'crisis: wartime'] },
    { id: 'W1', text: 'Nobody here talks openly about whether to stand, bargain or leave if the danger comes.', needs: [], excludes: ['crisis: threat', 'crisis: wartime'] },
    { id: 'W2', text: 'People are divided over the warning of danger, and they keep it among themselves.', needs: [], excludes: ['crisis: threat', 'crisis: wartime'] },
    { id: 'W5', text: 'People argue in private over what to do if the war reaches them.', needs: ['crisis: wartime'], excludes: ['crisis: threat'] },
    { id: 'W3', text: 'People argue in private over what to do about the danger.', needs: ['crisis: threat'] },
    { id: 'W4', text: 'Nobody here talks openly about whether to hold on or to give in.', needs: ['crisis: under_siege'] },
  ]),
  'wound.resource_scarcity': frozen([
    { id: 'W0', text: 'What the place is short of, and who is to blame for it, is not discussed with strangers.', needs: [] },
    { id: 'W1', text: 'People do not talk openly about what the place is short of, least of all with outsiders.', needs: [] },
    { id: 'W3', text: 'It is rude to ask a neighbour how they are managing for supplies.', needs: [] },
    { id: 'W4', text: 'Visitors who ask what is running short find it a sore subject.', needs: [] },
  ]),
  'wound.magical_controversy': frozen([
    { id: 'W0', text: 'How far magic should be allowed is a question people do not raise in company.', needs: [] },
    { id: 'W1', text: 'Nobody wants to start the argument over magic again, so nobody mentions it.', needs: [] },
    { id: 'W2', text: 'Strangers who ask who should be allowed to use magic get no answer.', needs: [] },
  ]),
  'wound.generational_divide': frozen([
    { id: 'W0', text: 'The young and the old disagree about how things should be done, and they keep the quarrel at home.', needs: [] },
    { id: 'W1', text: 'Praise the old ways or the new in mixed company and the quarrel starts again.', needs: [] },
    { id: 'W2', text: 'The old do not tell outsiders what the young want to change.', needs: [] },
  ]),
  'wound.outside_debt': frozen([
    { id: 'W0', text: 'The place is in debt to an outside power and does not tell its visitors.', needs: [] },
    { id: 'W1', text: 'Nobody here likes to talk about what the place owes, or about who is coming to collect it.', needs: [] },
    { id: 'W2', text: 'People lower their voices to talk about what is owed to outsiders, and what happens when it is called in.', needs: [] },
  ]),
  'wound.infiltration_fear': frozen([
    { id: 'W0', text: 'Talk of enemy agents in the place is kept low, since nobody knows who is listening.', needs: [] },
    { id: 'W1', text: 'People are careful what they say about spies, and to whom.', needs: [] },
    { id: 'W2', text: 'People suspect hidden enemies, and they do not say so to strangers.', needs: [] },
  ]),
  'wound.disputed_land': frozen([
    { id: 'W0', text: 'The old charter and the land it claims are not discussed with outsiders.', needs: [] },
    { id: 'W1', text: 'Nobody likes to be asked whose land is whose, by the old charter or by the present holding.', needs: [] },
    { id: 'W2', text: 'Both sides have a case over the disputed land, so it is not brought up in company.', needs: [] },
  ]),
  'wound.population_friction': frozen([
    { id: 'W0', text: 'The bad feeling between newcomers and the old families is not discussed in front of either.', needs: [] },
    { id: 'W1', text: 'People here keep quiet about the newcomers, at least where the newcomers can hear.', needs: [] },
    { id: 'W2', text: 'The established folk and the newer arrivals do not get on, though few people will say so.', needs: [] },
  ]),
  'wound.leadership_vacuum': frozen([
    { id: 'W0', text: 'People wonder who will take a firm hold of the leadership, but they do not ask it aloud.', needs: [] },
    { id: 'W1', text: 'Nobody here talks openly about the lack of anyone firmly in charge.', needs: [] },
    { id: 'W2', text: 'Few people will say outright that there is no strong hand at the top.', needs: [] },
  ]),
  'wound.market_crash': frozen([
    { id: 'W0', text: 'Talk of a coming crash is kept quiet, for fear that talk alone might bring it on.', needs: [] },
    { id: 'W1', text: 'Nobody wants to be heard talking about the crash.', needs: [] },
    { id: 'W2', text: 'Whether prices are about to fall is argued in private, never in front of buyers.', needs: ['market'] },
  ]),
  'wound.trade_collapse': frozen([
    { id: 'W0', text: 'Strangers are not told that people here fear for the trade.', needs: [] },
    { id: 'W1', text: 'Nobody here likes to talk about the trade the place has lived by, or how it has fared.', needs: [] },
  ]),
  'wound.great_fire': frozen([
    { id: 'W0', text: 'People here are afraid of fire and would rather not speak of it.', needs: [] },
    { id: 'W1', text: 'In company people avoid the old argument over who should pay to prevent fires.', needs: [] },
    { id: 'W2', text: 'Nobody here talks lightly about fire, or about the damage it can do.', needs: [] },
  ]),
  'wound.plague_years': frozen([
    { id: 'W0', text: 'Sickness, and who should be shut away when it comes, is not talked of before strangers.', needs: [] },
    { id: 'W1', text: 'People here would rather not discuss fevers, or the quarrels they bring.', needs: [] },
    { id: 'W2', text: 'Many people here are afraid of sickness, but they do not say so in company.', needs: [] },
  ]),
  'wound.great_flood': frozen([
    { id: 'W0', text: 'Outsiders do not hear of the quarrel over who must keep the water back.', needs: [] },
    { id: 'W1', text: 'People here do not talk about the water if they can help it.', needs: [] },
    { id: 'W2', text: 'Who lost what to the water, and who should pay to keep it back, is left unsaid in company.', needs: [] },
  ]),
  'wound.heresy_trial': frozen([
    { id: 'W0', text: 'The charge of heresy against a prominent figure is not discussed where the faithful can hear.', needs: [] },
    { id: 'W1', text: 'Whatever people think of the heresy charge, they do not say it in public.', needs: [] },
    { id: 'W2', text: 'The heresy accusation has split the faithful, and people keep their opinions to themselves.', needs: [] },
  ]),
  'wound.pilgrimage_surge': frozen([
    { id: 'W0', text: 'Whether the miracle was real is a question people do not raise with strangers.', needs: [] },
    { id: 'W1', text: 'Nobody here argues about the miracle in company; feelings run too high.', needs: [] },
    { id: 'W2', text: 'Strangers who ask about the claimed miracle are not told much.', needs: [] },
  ]),
  'wound.popular_uprising': frozen([
    { id: 'W0', text: 'The common people argue in private over how hard to press those in charge.', needs: [] },
    { id: 'W1', text: 'Strangers are not told how bad things have become between the people and those in charge.', needs: [] },
    { id: 'W2', text: 'Whether a household is for the people or for those in charge is not something to ask here.', needs: [] },
  ]),
  'wound.tyranny': frozen([
    { id: 'W0', text: 'People ask only behind closed doors whether one person is taking too much power.', needs: [] },
    { id: 'W1', text: 'People here are careful how they speak of power and of who holds it.', needs: [] },
    { id: 'W2', text: 'Tyranny is a word people here use only among friends.', needs: [] },
  ]),
  'wound.legitimacy_crisis': frozen([
    { id: 'W0', text: 'Whether those in charge have any right to rule is argued openly here, but never with outsiders.', needs: [] },
    { id: 'W1', text: 'People argue about the present rulers among themselves, and change the subject when an outsider joins in.', needs: [] },
    { id: 'W2', text: 'An outsider who takes a side over who has the right to rule here is not thanked for it.', needs: [] },
  ]),
  'wound.demographic_pressure': frozen([
    { id: 'W0', text: 'The newcomers, and the work and housing they compete for, are not discussed in front of them.', needs: [] },
    { id: 'W1', text: 'Nobody here says aloud what they think of the newcomers and the work they take.', needs: [] },
  ]),
  'wound.trade_dispute': frozen([
    { id: 'W0', text: 'The quarrel over trade with the partner settlement is not discussed in front of its people.', needs: [] },
    { id: 'W1', text: 'Nobody here talks openly about the terms of trade with their partner, or whether they are fair.', needs: [] },
  ]),
  'wound.wild_magic': frozen([
    { id: 'W0', text: 'Strangers are not told what the wild magic has done to the people it touched.', needs: [] },
    { id: 'W1', text: 'People here do not talk about the wild magic, and they do not like being asked.', needs: [] },
  ]),
});

/**
 * THE DECLARATION (D4C-1, the chair's E133 (1)), one a BRANCH (every line of a branch does the same): what the branch's
 * line DOES on the page. `{ states: '<condition key>' }` it states a condition (the key as D4C's measure, table 1,
 * names it: `threat:<kind>`, `food:want`, `defence:want`, …); `{ consequence: true }` it says what a condition makes
 * people do, or the quiet as they live it; `{ names: true }` it only names a house or a place. `domain/dailyLife.js`
 * reads the declaration, never the line's words: the outsider line yields a part whose condition another printed slot
 * states (`tests/domain/dailyLifeNoRepeat.test.js`).
 */
/** `wound.<type>` states its tension, `tension:<type>`. */
export const UNSPOKEN_TOPICS_DOES = Object.freeze(Object.fromEntries(Object.keys(UNSPOKEN_TOPICS).map((b) => [b, Object.freeze({ states: `tension:${b.slice('wound.'.length)}` })])));
