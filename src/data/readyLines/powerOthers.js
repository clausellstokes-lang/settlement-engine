/**
 * data/readyLines/powerOthers.js: READY DESCRIPTIONS FOR THE POWERS THAT ARE NONE OF THE NINE KINDS (R114; the owner's order of
 * 2026-12-22, "their own corresponding selection of 5 ready texts"; for the owner's striking). The nine have theirs in
 * data/powerDescriptionLines.js. Read by domain/editKit/ready/power.js alone: no birth draws them.
 *   occupiers   those an occupation sent in, whether they hold the seat or stand beside it
 *   grain       those who hold the food in a famine
 *   creditors   those the settlement owes, who live elsewhere and keep an agent here
 *   newFaith    those who bring another faith; breakaway: those who split from the settlement's own; oldFaith: those who keep the forbidden one
 *   newcomers   those who came in numbers and stayed
 *   others      a power of no kind: those who lead a revolt (offered while the revolt stands, `needs`), a movement, and, in an older
 *               settlement, an inquiry, people about to leave
 *
 * THE LAW OF A LINE: as in data/powerDescriptionLines.js: what the power is and does here and how people take it; true in a hamlet and in
 * a metropolis; no house, no person and no figure named; no praise.
 */
const REVOLT = Object.freeze(['crisis: slave_revolt']);

/** What is true of either faith that stands against the settlement's own. */
const RIVAL_FAITH = Object.freeze([
  'They are sure of themselves, and that draws people who have been unsure for years.',
  'Families have stopped speaking over them. Each side says the other one began it.',
  'They hold their own prayers at the same hour as everyone else, so that people have to choose.',
  'Nobody gave them leave to marry or to bury anyone. They have begun to do both.',
]);

/** @typedef {'occupiers' | 'grain' | 'creditors' | 'newFaith' | 'breakaway' | 'oldFaith' | 'newcomers' | 'others'} OtherPower */
/** @type {Readonly<Record<OtherPower, ReadonlyArray<string | Readonly<{ text: string, needs: ReadonlyArray<string> }>>>>} */
export const OTHER_POWER_LINES = Object.freeze({
  occupiers: [
    'They came from outside, and give their orders in the tone of people who expect to leave one day. Nobody here has been told which day.',
    'Nothing of weight is settled until one of them has agreed to it. What they are never told about is settled all the same.',
    'They are obeyed to their faces and mocked behind closed doors, and they know about the doors.',
    'Some of them have begun to greet people by name. It makes no difference, and some of them know that as well.',
    'They count everything: people, stores, weapons, doors. What they cannot count, they forbid.',
    'Whoever deals with them is remembered for it here, whether it was done for bread or for profit.',
  ],
  grain: [
    'They have food when nobody else does, and for now that is worth more than any title.',
    'They open their stores a little at a time, and name a new price each time. People pay it, and remember who asked.',
    'Some of them give to the neighbours they like. The other neighbours have noticed who those are.',
    'They say there is less in their stores than people think. Nobody has been let in to count.',
    'Everyone is polite to them this season, and no one expects that to outlast the hunger.',
    'They bar their doors at night now. They never had to before, and they take it as an insult.',
  ],
  creditors: [
    'They lent the money, and they want it back. Until they have it, nobody here spends a coin without thinking of them.',
    'They live somewhere else, and have never seen most of what they could take. They have a list of it.',
    'Their agent sits in on every meeting and says very little. The meetings have become shorter.',
    'They are patient, polite and always put it in writing. People here would find it easier to hate them if they shouted.',
    'They do not care how the debt is paid, and have said so. That is what worries people.',
    'Everyone here remembers the loan a little differently. They remember it exactly.',
  ],
  newFaith: [
    "They pray in one another's houses and share what they have. Some of their neighbours call it kindness, and others say it is how they win people over.",
    'They ask nobody to leave the old rites. People leave all the same, a household at a time.',
    ...RIVAL_FAITH,
  ],
  breakaway: [
    'They say that they kept the faith and everyone else drifted. Everyone else says the same of them.',
    'They left over one point of doctrine, and have found several others since.',
    ...RIVAL_FAITH,
  ],
  oldFaith: [
    'It was forbidden, so it moved indoors, and now it is kept in more places than it ever was.',
    'Its people know one another by small things: a word left out of a prayer, a candle in the wrong window.',
    'Everyone knows someone who still keeps it. Nobody can think of a name when asked.',
    'It asks little of its people but silence, and of that it gets a great deal.',
    'Those sent to root it out are fed, thanked and told nothing.',
    'It has nobody at its head to arrest. Its people say so with some relief.',
  ],
  newcomers: [
    'They came with what they could carry, and have begun to ask for what they could not.',
    'They look after one another first, because at the start nobody else did.',
    'They will do the work others leave, for less than others ask. Both are held against them.',
    'They are still called newcomers, and will be for some time. A few have stopped answering to it.',
    'They live where there was room, which is where nobody wanted to live. There is less room now.',
    'They want a roof, a fair wage and a say, and have learned to ask for all of it at once.',
  ],
  others: [
    { text: 'They were told to kneel, and stood up instead. They settle things together, loudly, and then keep to what was settled.', needs: REVOLT },
    { text: 'They hold what they have taken and ask for what they are owed. Nobody on the other side will say the second part aloud.', needs: REVOLT },
    { text: 'Their names are known now, and there is no going back to when they were not. It has made them careful with each other and careless of everyone else.', needs: REVOLT },
    { text: 'People leave food where they will find it, and swear afterwards that a dog must have had it.', needs: REVOLT },
    { text: 'They want one thing that cannot be bought and several that can. Those sent to bargain with them keep offering the second kind.', needs: REVOLT },
    { text: 'Each of them has an old mark to show and a reason not to trust a promise. New promises keep arriving.', needs: REVOLT },
    'They came together over one matter, and have stayed together for several others.',
    'Few could say who speaks for them, and they like it that way. Ask any of them a question, and you will hear the same answer.',
    'They are not much to look at until something has to be decided. Then there are more of them than anyone had counted.',
    'Some people here expect them to be gone in a year. They have heard it said, and have begun to make longer plans.',
    'They want to be heard, and have found out that turning up every time is a kind of strength.',
    'Nobody gave them a say in how things are run here, so they took one and went on as if it had always been theirs.',
  ],
});
