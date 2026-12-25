/**
 * data/powerDescriptionLines.js: SIX READY DESCRIPTIONS FOR EACH KIND OF POWER (QUILLS 2, the owner's order of 2026-12-22; for the
 * owner's striking). The forge writes one line for a power in its state (generators/power/rulingStructure.js, seatedRoster.js ::
 * HOLDER_LINES); a maker who wants another picks one of these (domain/editKit/ready/power.js), and one stands in for a line of the forge that is
 * not so where the power came to stand (generators/power/ownLines.js): by the seed, no draw.
 *
 * THE LAW OF A LINE: what the power is and does here and how people take it; true in a hamlet and in a metropolis, where the power
 * rules and where it is weak, in a quiet year and in a crisis; no house, no person and no figure named; no praise.
 */
export const POWER_DESCRIPTION_LINES = Object.freeze({
  Arcane: Object.freeze([
    'People bring them what they cannot explain, such as a light where none was lit or a door that will not stay shut.',
    'Those who work magic here, and those who would like to; they keep their own counsel about what can be done and what has been.',
    'Their word on anything strange is asked for, and not always believed.',
    'They settle magical business among themselves. The neighbours smell burning and are told that all is in hand.',
    'They are asked for charms by people who go the long way round at dusk to avoid them.',
    'They have learning to offer, and give away less of it than they are asked for.',
  ]),
  Artisans: Object.freeze([
    'The people who make and mend things here, and who say so when they see bad work.',
    'You hear them before you meet them: tools at work from first light, and talk of prices when the tools are laid down.',
    'Cross one of them and the rest will be too busy to serve you. Apprentices learn that from their masters along with the trade.',
    "They argue over who may practise a trade and what a day's work is worth, and most people wait to hear how it comes out before they order anything.",
    'A broken tool or a leaking roof puts anyone in their hands sooner or later, so their complaints are listened to.',
    'Plain dealers, by their own account. Others find them quick to agree among themselves and slow to let anyone new set up beside them.',
  ]),
  Elders: Object.freeze([
    'They remember who agreed to what, and who was standing there at the time.',
    'The oldest heads in the place, asked about boundaries, marriages and bad blood, and seldom in a hurry to answer.',
    'They meet where everyone can see them and talk a matter right through. The young complain about how long it takes.',
    'Nobody needs their leave to do a thing the usual way. Anything done differently has to be explained to them.',
    "Neighbours bring them a quarrel before it grows into a feud.",
    'Respect is most of what they have: people lower their voices near them, hear them out, and now and then do as they please afterwards.',
  ]),
  Merchants: Object.freeze([
    'They buy, sell and lend, and they know what most people here owe and to whom.',
    'Prices and news reach them first, and what they choose to pass on tells you what they would like you to do.',
    'Traders with goods to shift and debts to collect; open-handed in company, exact over the accounts.',
    'When something runs short, people look to them first for a supply of it and next for someone to blame.',
    'Those who deal with them learn to ask for a written note as well as a handshake.',
    'They seldom raise their voices. When they dislike a thing, they stop paying for it.',
  ]),
  Military: Object.freeze([
    'Those who carry arms on behalf of the place. People are glad of them when there is trouble and wary of them the rest of the time.',
    'Their boots and their steel are kept clean, and they like to be seen.',
    'They are sent for when shouting turns to blows, and both sides stop to see which way they will look first.',
    'They drink with their own and vouch for their own.',
    'Most people know someone who serves with them, so nobody complains of them too loudly.',
    'They measure the place by how it could be defended. Ask one of them, and you will hear at length where it could not.',
  ]),
  Nobility: Object.freeze([
    'Old blood and old claims to land; they expect the better seat and usually get it.',
    'They deal in favours, marriages and long grudges, and a slight to one of them is remembered by all the rest.',
    'People bow to them, work for them and talk about them. The talk stops when one of them rides by.',
    'They speak of the fields as theirs, and of the people who work them as if they came with the ground.',
    'Their titles get them in where others are turned away, and they see nothing strange in that.',
    'They keep up appearances even in bad years, and the servants know better than to ask how.',
  ]),
  Officials: Object.freeze([
    'They keep the records, collect what is due, and decide which paper is the right one.',
    'Nothing here counts as finished until one of them has written it down.',
    'Appointed to run the common business, they are thanked for little of it and blamed for the rest.',
    'They have a rule for most occasions, and now and then a way round it.',
    'They are easy to find and hard to hurry. Even a small request may wait a long while.',
    'Whoever gives the orders, the same hands count, seal and file, and know where everything is kept.',
  ]),
  'Organized Crime': Object.freeze([
    'They sell protection from trouble that would not come if they stayed at home.',
    'Ask a direct question about them and the talk turns to the weather.',
    'A debt to them is paid in coin, in silence or in small services, and it is they who say when it is settled.',
    'Stolen things find their way back through them, for a price, and some people here count that as a kindness.',
    'They keep a rough order among thieves and take a share for the trouble. A thief who works alone is soon spoken to.',
    'One of them can end a quarrel with a nod, or begin one.',
  ]),
  Religion: Object.freeze([
    'They mark the births, the marriages and the burials, so few people here have never needed them.',
    'The faithful gather at their call. What is said to them there is still being repeated days later.',
    'People confide in them, and wonder afterwards how much is passed on.',
    'They sit with the sick, and they remember who did not come to prayers.',
    'Disputes are carried to them, because an oath sworn before them is harder to break than one sworn anywhere else.',
    'They speak for what is holy and have firm opinions about everything else.',
  ]),
});
