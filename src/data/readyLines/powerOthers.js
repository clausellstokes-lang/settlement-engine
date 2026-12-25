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
  'They are sure of themselves, and people come to them for that.',
  'Families have stopped speaking over them. Each side says the other one began it.',
  'They hold their own prayers at the same hour as everyone else, so that people have to choose.',
  'They have begun to hold weddings and burials, though nobody gave them leave to.',
]);

/** @typedef {'occupiers' | 'grain' | 'creditors' | 'newFaith' | 'breakaway' | 'oldFaith' | 'newcomers' | 'others'} OtherPower */
/** @type {Readonly<Record<OtherPower, ReadonlyArray<string | Readonly<{ text: string, needs: ReadonlyArray<string> }>>>>} */
export const OTHER_POWER_LINES = Object.freeze({
  occupiers: [
    'They came from outside, and give their orders like people who expect to leave one day.',
    'Nothing of weight is settled until one of them has agreed to it. What they are never told about is settled all the same.',
    'People obey them to their faces and mock them behind closed doors.',
    'Some of them have begun to greet people by name. It has made no difference.',
    'They have counted everything here, the people and the stores and even the doors.',
    'Whoever deals with them is remembered for it here, whether it was done for bread or for profit.',
  ],
  grain: [
    'They have food when nobody else does, and for now that is worth more than any title.',
    'They sell their stores bit by bit, at a new price each time, and people pay it.',
    'Some of them give food to the neighbours they like, and the other neighbours have noticed.',
    'They say there is less in their stores than people think. Nobody has been let in to count.',
    'Everyone is polite to them this season, and no one expects that to outlast the hunger.',
    'They bar their doors at night now. They never had to before, and they take it as an insult.',
  ],
  creditors: [
    'They lent the money, and they want it back. Until they have it, nobody here spends a coin without thinking of them.',
    'They live somewhere else, and have never seen most of what they could take. They have a list of it.',
    'Their agent sits in on every meeting and says very little. The meetings have become shorter.',
    'They are patient, polite and always put it in writing. People here would find it easier to hate them if they shouted.',
    'They have said that they do not care how the debt is paid.',
    'They remember the terms of the loan exactly, and people here do not.',
  ],
  newFaith: [
    "They pray in one another's houses and share what they have. Some of their neighbours call it kindness, and others say it is how they win people over.",
    'They ask nobody to leave the old rites. People leave all the same, a household at a time.',
    ...RIVAL_FAITH,
  ],
  breakaway: [
    'They say that they are the ones who kept the faith, and that everyone else drifted.',
    'They left over one point of doctrine, and have found several others since.',
    ...RIVAL_FAITH,
  ],
  oldFaith: [
    'It was forbidden, so it moved indoors, and now it is kept in more places than it ever was.',
    'Its people know one another by small things: a word left out of a prayer, a candle in the wrong window.',
    'Everyone knows someone who still keeps it. Nobody can think of a name when asked.',
    'All it asks of its people is that they keep quiet, and they do.',
    'Those sent to root it out are fed, thanked and told nothing.',
    'It has nobody at its head to arrest.',
  ],
  newcomers: [
    'They came with what they could carry, and have begun to ask for more.',
    'They look after one another first, because at the start nobody else did.',
    'They will do the work others leave, for less than others ask. Both are held against them.',
    'They are still called newcomers, and will be for some time. A few have stopped answering to it.',
    'They live where nobody else wanted to, and it is getting crowded.',
    'They want a roof and a fair wage, and a say in how things are run.',
  ],
  others: [
    { text: 'They will not take orders any more. They settle things together, loudly, and then keep to what was settled.', needs: REVOLT },
    { text: 'They hold what they have taken, and they are asking for what they are owed.', needs: REVOLT },
    { text: 'Their names are known now, and there is no going back. They are careful with each other and with nobody else.', needs: REVOLT },
    { text: 'People leave food where they will find it, and swear afterwards that a dog must have had it.', needs: REVOLT },
    { text: 'They want their freedom. Those sent to bargain with them keep offering something else.', needs: REVOLT },
    { text: 'Each of them has an old mark to show, and a reason not to trust promises.', needs: REVOLT },
    'They came together over one matter, and have stayed together for several others.',
    'Few could say who speaks for them. Ask any of them a question and you will hear the same answer.',
    'They are not much to look at until something has to be decided. Then there are more of them than anyone had counted.',
    'Some people here expect them to be gone in a year. They have heard it said, and have begun to make longer plans.',
    'They want to be heard, so they turn up every time.',
    'Nobody gave them a say in how things are run here, so they took one and went on as if it had always been theirs.',
  ],
});
