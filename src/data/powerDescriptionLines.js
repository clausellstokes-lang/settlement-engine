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
    'People bring them what they cannot explain: a light where none was lit, a child who knows too much, a door that will not stay shut.',
    'Those who work magic here, and those who would like to; they keep their own counsel about what can be done and what has been.',
    'Their word on a strange matter is asked for quickly and believed slowly, and nobody cares to be the first to laugh at it.',
    'They settle magical business among themselves. What the neighbours hear of it is a smell of burning and a promise that all is in hand.',
    'Their work is wanted, and so is a little distance from it; the neighbour who asks for a charm in the morning takes the long way round at dusk.',
    'Learning is what they have to offer. They guard what they know, try the patience of every newcomer, and give away less than they are asked for.',
  ]),
  Artisans: Object.freeze([
    'The people who make and mend things here; they know good work when they see it, and say so when they see the other kind.',
    'You hear them before you meet them: tools at work from first light, and talk of prices when the tools are laid down.',
    'Skill passes from master to apprentice, and loyalty with it; cross one of them and the rest will find themselves too busy to serve you.',
    "They argue over who may practise a trade and what a day's work is worth, and most people wait to hear how it comes out before they order anything.",
    'A broken tool or a leaking roof puts anyone in their hands sooner or later, so their complaints are listened to.',
    'Plain dealers, by their own account. Others find them quick to agree among themselves and slow to let anyone new set up beside them.',
  ]),
  Elders: Object.freeze([
    'Long memory is their claim to be heard; they can say who agreed to what, and who was standing there when it was agreed.',
    'The oldest heads in the place, asked about boundaries, marriages and bad blood, and seldom in a hurry to answer.',
    'They meet where everyone can see them and talk until a matter is worn smooth, to the comfort of some and the despair of the young.',
    'Custom speaks through them. A thing done the usual way needs no leave, and a thing done otherwise needs a great deal of explaining.',
    "Neighbours bring them a quarrel before it grows, because an elder's frown costs less than a feud.",
    'Respect is most of what they have: people lower their voices near them, hear them out, and now and then do as they please afterwards.',
  ]),
  Merchants: Object.freeze([
    'They buy, sell and lend, and they know what most people here owe and to whom.',
    'Prices and news reach them first, and what they choose to pass on tells you what they would like you to do.',
    'Traders with goods to shift and debts to collect; open-handed in company, exact over the accounts.',
    'When something runs short, people look to them first for a supply of it and next for someone to blame.',
    'A handshake binds them in public and a written note binds them in private; those who deal with them learn to ask for both.',
    'Money is their argument, and they seldom raise their voices to make it. A purse left open or kept shut says enough.',
  ]),
  Military: Object.freeze([
    'Those who carry arms on behalf of the place; people are glad of them in a bad hour and wary of them in a quiet one.',
    'Boots, orders and steel kept clean: their business is plain to see, and they like it to be seen.',
    'They are sent for when shouting turns to blows, and both sides stop to see which way they will look first.',
    'Discipline holds them together and sets them a little apart; they drink with their own and vouch for their own.',
    'Most people know someone who serves with them, so praise of them is loud and complaint of them is careful.',
    'They measure the place by how it could be defended. Ask one of them, and you will hear at length where it could not.',
  ]),
  Nobility: Object.freeze([
    'Old blood and old claims to land; they expect the better seat, and are still usually given it.',
    'They deal in favours, marriages and long grudges, and a slight to one of them is remembered by all the rest.',
    'People bow to them, work for them and talk about them, and the talk stops when one of them rides by.',
    'Land gives them their living and their manners: they speak of the fields as theirs, and of those who work them as if they came with the ground.',
    'A title opens doors here that an honest reason does not, and those who hold one see nothing strange in that.',
    'They keep up appearances in good years and bad. What it costs them is guessed at below stairs and never mentioned above.',
  ]),
  Officials: Object.freeze([
    'They keep the records, collect what is due, and decide which paper is the right one.',
    'Nothing is finished here until one of them has written it down, and people have learned to bring patience with them.',
    'Appointed to run the common business, they are thanked for little of it and blamed for the rest.',
    'Rules are their trade; they can find one for most occasions, and a way round it for fewer people than is supposed.',
    'Easy to find and hard to hurry: a small request may wait a long while, and a large one longer.',
    'Whoever gives the orders, the same hands count, seal and file, and know where everything is kept.',
  ]),
  'Organized Crime': Object.freeze([
    'They sell protection from trouble that would not come if they stayed at home.',
    'Everyone knows what they do and nobody saw them do it; ask a direct question and the talk turns to the weather.',
    'A debt to them is paid in coin, in silence or in small services, and it is they who say when it is settled.',
    'Stolen things find their way back through them, for a price, and some people here count that as a kindness.',
    'They keep a rough order among thieves and take a share for the trouble. A thief who works alone is soon spoken to.',
    'A nod from one of them can end a quarrel or begin one, and honest people take care not to be seen receiving it.',
  ]),
  Religion: Object.freeze([
    'They mark the births, the marriages and the burials, so few people here have never needed them.',
    'The faithful gather at their call, and what is said to them there is still being repeated days later.',
    'People confide in them, and wonder afterwards how much is passed on.',
    'Comfort and correction come from the same mouth: they sit with the sick, and they remember who did not come to prayers.',
    'An oath sworn before them is harder to break than one sworn anywhere else, and disputes are carried to them for that reason.',
    'They speak for what is holy, and hold firm opinions about what is not.',
  ]),
});
