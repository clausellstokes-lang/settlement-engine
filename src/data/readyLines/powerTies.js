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
    '{top} {top|sends|send} for {under} at any hour, and an answer is expected at once.',
    '{under} may grumble about {top}, but what was asked for gets done.',
    'Those who speak for {under} wait outside with everyone else until {top} will see them.',
    'Those who belong to {under} get on by the favour of {top}, so few of them will say aloud what they think of an order.',
    '{top} {top|finds|find} out what {under} {under|means|mean} to do before it is done, because {under} {under|has|have} learned to ask.',
    'When an order from {top} turns out badly, it is {under} that people come to shout at.',
    'Only small matters are left to {under}, and {top} {top|looks|look} in now and then even on those.',
    'Newcomers who take a complaint to {under} are told that {top} will have to be asked.',
    '{top} seldom {top|gives|give} {under} any thanks, so it is talked about when it happens.',
    'Once {top} {top|has|have} spoken, {under} may argue about how a thing is to be done, but not about whether.',
  ]),
  symbiotic: Object.freeze([
    'What hurts {a} is felt by {b} before the week is out.',
    'Whoever insults {b} hears about it from {a}, and an insult to {a} is answered by {b}.',
    '{a} and {b} settle their differences behind a closed door, and come out of it saying the same thing.',
    'A mistake made by {b} is explained away by {a}, and the other way round. Nobody gets a straight account from either.',
    'Some here have a brother who serves {a} and a cousin who serves {b}, and much that is agreed between the two is agreed over supper.',
    'Anyone hoping to play {a} off against {b} finds that the two compared notes the night before.',
    'Neither {a} nor {b} will say which of them needs the other more.',
    'When {a} must do something unpopular, {b} will be seen standing near, and the favour is remembered for next time.',
    'Very little of what {a} and {b} have agreed is written down. It rests on a few people who trust each other.',
    'A message meant for {a} can be left with {b}, and it will arrive unopened.',
    'Those who dislike {a} have stopped saying so to {b}, because it gets passed on.',
  ]),
  tense: Object.freeze([
    '{a} and {b} leave each other\'s people alone, and remind their own of it often.',
    'Small things give offence between {a} and {b}, like who was told first or who was kept waiting.',
    'Nothing has been broken yet between {a} and {b}, but people on each side have begun to remember exactly what was said and when.',
    'Messages between {a} and {b} go by a third person, who is careful to soften them on the way.',
    'Nobody makes a joke about {b} in front of {a} any more. It was made once, and someone had to be walked home.',
    'People who have business with both {a} and {b} take care not to mention the one to the other.',
    '{a} will not move first and {b} will not be seen to wait, so a good deal that needs the two of them stays undone.',
    'Agreements between {a} and {b} do not last. The latest was being argued over the same day.',
    'Those who belong to {a} and those who belong to {b} are forbidden to answer one another\'s insults, and the younger ones find it harder every week.',
    'Nobody is sure who else would be drawn in if {a} and {b} came to blows.',
    '{a} and {b} are polite to each other, in the way of people who have each left a stick behind the door.',
  ]),
  competitive: Object.freeze([
    'Whatever is gained by {a} is counted by {b} as something lost, and the other way about.',
    'Both {a} and {b} keep count of who has crossed over and who might be won round.',
    'Someone turned away by {a} will be heard out by {b}.',
    'Every new plan of {a} is met by {b} within the week, so somebody must be carrying word.',
    'The contest between {a} and {b} is fought over ordinary people. A helper is hired away, or a cousin\'s debt is bought up.',
    'When something goes wrong for {a}, the first question asked is what {b} had to do with it.',
    'Both {a} and {b} have begun to do small favours for people they never used to notice.',
    'Those caught between {a} and {b} have learned to agree with whichever of the two is in the room.',
    '{a} would pay well to know what {b} will do next, and a few people here make their living by that.',
    'Some people here settle their own grudges and leave the blame to fall on {a} or {b}.',
    'Neither {a} nor {b} will say what would end it, and people who offered to go between were thanked and sent home.',
  ]),
  dependent: Object.freeze([
    'Both {a} and {b} have thought about managing without the other, and decided they could not.',
    'What {a} cannot do alone, {b} will do for a price, and the price keeps changing.',
    '{a} will put up with more from {b} than from anyone else, and {b} {b|has|have} learned to the inch how much more.',
    'When {a} and {b} fall out, a third person is sent for to make peace, and that person lives very well.',
    'A promise between {a} and {b} is kept, because both will need another one soon.',
    'On a bad day for {a}, someone from {b} will be found at the door offering help and naming what it will cost.',
    'In public {a} and {b} speak well of each other. What each says at home gets about all the same.',
    'There are things {a} would have stopped long ago if anyone but {b} were doing them.',
    '{a} and {b} each keep something back in case the other asks for too much.',
    '{a} will not listen to a complaint against {b} while there is something to be had from {b}.',
    'Neither {a} nor {b} chose the other. Each has looked about for a better partner and come back.',
  ]),
  corrupted: Object.freeze([
    'A complaint to {bought} about {crime} is heard out politely, and answered the same evening by a visitor who ought not to know of it.',
    'Some of those who serve {bought} live better than their work could pay for.',
    'People with a grievance against {crime} no longer take it to {bought}. They settle it themselves, or they swallow it.',
    'Someone honest who serves {bought} is found other work soon after asking about {crime}.',
    'Whoever asks {bought} about {crime} is told that there is no such thing here. Those who say so loudest have new boots.',
    'Anyone who notes where {bought} {bought|looks|look} and where {bought|it does|they do} not has a fair picture of what belongs to {crime}.',
    'Word of what {bought} {bought|means|mean} to do reaches {crime} first, so a search finds a swept floor and a polite host.',
    'A matter that touches {crime} goes slowly in the hands of {bought}: the witness moves house, and the thing that would prove it is mislaid.',
    'Some who serve {bought} would gladly be rid of {crime}, if they could be sure which of the others to tell.',
    '{crime} can ask {bought} for a favour without saying please.',
    'Someone who pays {crime} to be left in peace finds that {bought} will leave them in peace as well.',
  ]),
  occupier: Object.freeze([
    'What {occupier} {occupier|wants|want} is announced by {seat}, in a voice that asks not to be blamed for it.',
    '{seat} may ask {occupier} to soften an order, and now and then one is softened.',
    'People bring their troubles to {seat} as they always did, and then watch to see whether {occupier} will be told.',
    'Someone from {occupier} sits in whenever {seat} {seat|meets|meet}, so whatever matters is said on the way home.',
    '{seat} {seat|does|do} as {occupier} {occupier|says|say}, slowly. An order misunderstood twice can be put off for a week.',
    'Some call {seat} the only shelter people have from {occupier}, and some say it was {seat} that held the door open.',
    '{occupier} asked {seat} for a list of names, and got one with a surprising number of dead people on it.',
    'Those who serve {seat} are greeted more coldly than they were before {occupier} came, and some of them have begun to go home by the back way.',
    'If {occupier} left tomorrow, {seat} would have a good deal to answer for, and some there are already lining up people to speak for them.',
    '{seat} will be told at once when {occupier} {occupier|is|are} angry. Nobody is told when {occupier} {occupier|is|are} pleased.',
  ]),
  resistance: Object.freeze([
    '{seat} would give a good deal to know who belongs to {resistance}, but nobody admits to more than having heard of it.',
    'What {seat} {seat|orders|order} is read out by day. What {resistance} {resistance|thinks|think} of it has been chalked underneath by morning.',
    'Someone who serves {seat} by day carries word to {resistance} by night, and each side thinks the spy is its own.',
    'Much of the best work of {resistance} is an order from {seat}, obeyed badly and with every sign of respect.',
    'Anyone seen to be friendly with {seat} finds a small token from {resistance} on the step.',
    'Each time {seat} {seat|punishes|punish} somebody for what {resistance} did, {resistance} {resistance|finds|find} that a few more doors are left on the latch.',
    'People speak of {resistance} as if it were everywhere, and {seat} cannot find out how many belong to it.',
    'It is no longer safe to grumble about {seat} aloud. The wrong listener would report it, and the right one would ask for help.',
    '{seat} and {resistance} have never sat at one table. A few people have hinted that they could arrange it, and have been watched ever since.',
  ]),
});
