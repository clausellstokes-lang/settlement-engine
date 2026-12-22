/**
 * data/readyLines/powerTies.js: READY LINES FOR THE TIE BETWEEN TWO POWERS (QUILLS 2; the owner's order of 2026-12-22, "each field its
 * own five ready texts"; for the owner's striking). Read by domain/editKit/ready/powerTie.js alone: no birth draws them.
 *
 * The keys of POWER_TIE_LINES are the kinds of tie the forge writes (generators/factionDynamics.js :: computeFactionRelationships,
 * govCriminalRelation, criminalMilitaryRelation), and `occupier`, the row between the seat and the power an occupation sent in, which
 * the forge files as tense or competitive and words by itself, and `resistance`, the row between the seat (the occupier's own, or a
 * local one) and those who resist an occupation in secret: the forge files them with the armed powers, so the row may stand under any
 * kind, and no line of a kind is true of the two.
 *
 * THE SLOTS: a power's name with its article ({a}, and {a's} for what is its own), and the verb or pronoun in its number
 * ({a|has|have}, {a|it|them}).
 *   symbiotic, tense, competitive, dependent   {a} and {b}, the pair in its own order; true whichever way round
 *   subordinate                                {top}, who governs, and {under}
 *   corrupted                                  {bought}, the rulers or the force, and {crime}, who bought them
 *   occupier                                   {seat} and {occupier}
 *   resistance                                 {seat} and {resistance}
 *
 * THE LAW OF A LINE: true of every pair the forge can give the kind; what people see of it, one thing a line; no praise, no figure.
 */
export const POWER_TIE_LINES = Object.freeze({
  subordinate: Object.freeze([
    'Anything {under} {under|wants|want} done goes first to {top}, and comes back changed when it comes back at all.',
    '{top} {top|sends|send} for {under} at any hour, and an answer is expected at once. Nobody has yet seen it done the other way round.',
    '{under} may grumble about {top} over supper, and by morning the thing that was asked for has been done.',
    'Those who speak for {under} wait outside with everyone else until {top} will see them.',
    'Those who belong to {under} get on by the favour of {top}, so few of them will say aloud what they think of an order.',
    '{top} {top|finds|find} out what {under} {under|means|mean} to do before it is done, because {under} {under|has|have} learned to ask.',
    'When an order from {top} turns out badly, it is {under} that people come to shout at.',
    'Some small matters are left to {under}, and a great deal is made of them. {top} {top|looks|look} in now and then to see that they are still small.',
    'Newcomers who take a complaint to {under} are told, kindly or not, that {top} will have to be asked.',
    'What {top} {top|gives|give} {under} by way of thanks is noticed, weighed and talked over for a long time, because there is seldom much of it.',
    'Once {top} {top|has|have} spoken, {under} may still argue about how a thing is to be done. Whether it is to be done is not discussed.',
  ]),
  symbiotic: Object.freeze([
    'What hurts {a} is felt by {b} before the week is out, and each keeps an anxious eye on how the other is doing.',
    'Whoever insults {b} hears about it from {a}, and an insult to {a} is answered by {b}.',
    '{a} and {b} settle their differences behind a closed door, and come out of it saying the same thing.',
    'A mistake made by {b} is explained away by {a}, and the kindness is returned. People have learned not to expect a straight account from either.',
    'Some here have a brother who serves {a} and a cousin who serves {b}, and much that is agreed between the two is agreed over supper.',
    'Anyone hoping to play {a} off against {b} finds that the two compared notes the night before.',
    'Neither {a} nor {b} would care to say which of them needs the other more, and both change the subject when it is raised.',
    'When {a} must do something unpopular, {b} will be seen standing near, and the favour is remembered for next time.',
    'Very little of what {a} and {b} have agreed is written down. It rests on a few people who trust each other, and they are not getting younger.',
    'A message meant for {a} and left with {b} would arrive unopened, which is more than most people here could promise.',
    'Those who dislike {a} have mostly given up saying so to {b}. It is passed on, word for word, as a service to a friend.',
  ]),
  tense: Object.freeze([
    '{a} and {b} leave each other\'s people alone, and a good deal of trouble is taken to make sure that nobody forgets it.',
    'Each small thing between {a} and {b} is weighed twice: who was told first, who was kept waiting, who was not told at all.',
    'Nothing has been broken yet between {a} and {b}, but people on each side have begun to remember exactly what was said and when.',
    'Messages between {a} and {b} go by a third person, who is careful to soften them on the way.',
    'Nobody makes a joke about {b} in front of {a} any more. It was made once, and someone had to be walked home.',
    'People who have business with both {a} and {b} take care not to mention the one to the other.',
    '{a} will not move first and {b} will not be seen to wait, so a good deal that needs the two of them stays undone.',
    'Agreements between {a} and {b} are short, narrow and soon argued over; the last one had two meanings before the day was out.',
    'Those who belong to {a} and those who belong to {b} are forbidden to answer one another\'s insults, and the younger ones find it harder every week.',
    'If {a} and {b} ever come to blows, nobody is sure who else would be drawn in. More than one household has quietly settled which door it would bar.',
    '{a} and {b} are polite to each other, in the way of people who have each left a stick behind the door.',
  ]),
  competitive: Object.freeze([
    'Whatever is gained by {a} is counted by {b} as something lost, and the other way about.',
    'Both {a} and {b} keep count of who has crossed over, who might be won round, and who is only pretending.',
    'Someone turned away by {a} will be heard out by {b}, and both of them know it.',
    'Every new plan of {a} is met by {b} within the week, so somebody must be carrying word.',
    'The contest between {a} and {b} is fought over small people: a helper hired away, a cousin leaned on, a debt bought up.',
    'When something goes wrong for {a}, the first question asked is what {b} had to do with it.',
    'Both {a} and {b} have begun to do small favours for people they never used to notice, and the people take them from each.',
    'Those caught between {a} and {b} have learned to agree with whichever of the two is in the room.',
    '{a} would pay well to know what {b} will do next, and a few people here make their living by that.',
    'Not every blow between {a} and {b} is struck by either. Others have found that an old grudge can be settled and the blame laid there.',
    'Neither {a} nor {b} will name the thing that would end it, and those who have offered to go between have been thanked and sent home.',
  ]),
  dependent: Object.freeze([
    'Both {a} and {b} have thought about managing without the other, and both have stopped at the same point in the sum.',
    'What {a} cannot do alone is exactly what {b} will ask something for, and the price is never quite the same twice.',
    '{a} will put up with more from {b} than from anyone else, and {b} {b|has|have} learned to the inch how much more.',
    'When {a} and {b} fall out, a third person is sent for to make peace, and that person lives very well.',
    'A promise between {a} and {b} is kept to the letter, because the next one will be needed sooner than either would like.',
    'On a bad day for {a}, someone from {b} will be found at the door offering help and naming what it will cost.',
    'In public {a} and {b} speak well of each other. What each says at home would not bear repeating, and is repeated.',
    'There are things {a} would have stopped long ago if anyone but {b} were doing them.',
    'Both {a} and {b} keep a little back, against the day when the other asks for more than can be given.',
    'Whoever has a complaint against {b} finds {a} a little deaf, at least while there is something to be had from {b}.',
    'Neither {a} nor {b} chose the other. Each has looked about for a better partner and come back.',
  ]),
  corrupted: Object.freeze([
    'A complaint to {bought} about {crime} is heard out politely, and answered the same evening by a visitor who ought not to know of it.',
    'Some of those who serve {bought} live better than their work could pay for, and people have stopped asking how.',
    'People with a grievance against {crime} no longer take it to {bought}. They settle it themselves, or they swallow it.',
    'Someone honest who serves {bought} is found other work soon after asking about {crime}.',
    'Whoever asks {bought} about {crime} is told that there is no such thing here. Those who say so loudest have new boots.',
    'Anyone who notes where {bought} {bought|looks|look} and where {bought|it does|they do} not has a fair picture of what belongs to {crime}.',
    'Word of what {bought} {bought|means|mean} to do reaches {crime} first, so a search finds a swept floor and a polite host.',
    'A matter that touches {crime} goes slowly in the hands of {bought}: the witness moves house, and the thing that would prove it is mislaid.',
    'Some who serve {bought} would gladly be rid of {crime}, if they could be sure which of the others to tell.',
    '{crime} can ask a favour of {bought} without saying please. Those who have watched it done remember who looked at the floor.',
    'Someone who pays {crime} to be left in peace finds that {bought} will leave them in peace as well.',
  ]),
  occupier: Object.freeze([
    'What {occupier} {occupier|wants|want} is announced by {seat}, in a voice that asks not to be blamed for it.',
    '{seat} may ask {occupier} to soften an order. Now and then one is softened, and that is called a victory.',
    'People bring their troubles to {seat} as they always did, and then watch to see whether {occupier} will be told.',
    'Someone from {occupier} sits in whenever {seat} {seat|meets|meet}, so whatever matters is said on the way home.',
    '{seat} {seat|does|do} as {occupier} {occupier|says|say}, slowly. An order misunderstood twice can be put off for a week.',
    'Some call {seat} the only shelter people have from {occupier}, and some say it was {seat} that held the door open.',
    '{occupier} asked {seat} for a list of names. A list was handed over, and it has a surprising number of dead people on it.',
    'Those who serve {seat} are greeted more coldly than they were before {occupier} came, and some of them have begun to go home by the back way.',
    'If {occupier} left tomorrow, {seat} would have a good deal to answer for, and some there are already lining up people to speak for them.',
    'When {occupier} {occupier|is|are} angry, {seat} will be the first to hear of it. When {occupier} {occupier|is|are} pleased, nobody hears of it at all.',
  ]),
  resistance: Object.freeze([
    '{seat} would give a good deal to know who belongs to {resistance}. Everyone who is asked has heard of it, and nobody has met it.',
    'What {seat} {seat|orders|order} is read out by day. What {resistance} {resistance|thinks|think} of it has been chalked underneath by morning.',
    'Someone who serves {seat} by day carries word to {resistance} by night, and each believes that it has the better of the bargain.',
    'Much of the best work of {resistance} is an order from {seat}, obeyed badly and with every sign of respect.',
    'Whoever is seen to be friendly with {seat} finds a small token from {resistance} on the step. Nothing is written on it, and nothing needs to be.',
    'Each time {seat} {seat|punishes|punish} somebody for what {resistance} did, {resistance} {resistance|finds|find} that a few more doors are left on the latch.',
    'People speak of {resistance} as if it were everywhere, which may be the most useful thing about it. {seat} would like to see it counted.',
    'It is no longer safe to grumble about {seat} aloud. The wrong listener would report it, and the right one would ask for help.',
    '{seat} and {resistance} have never sat at one table. A few people have hinted that they could arrange it, and have been watched ever since.',
  ]),
});
