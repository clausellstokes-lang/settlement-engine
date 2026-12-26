/**
 * data/people/dealingsShow.js: WHAT A WAY OF DEALING SHOWS OF A PERSON (R2 PERSONS, class 13). The ways are drawn from a title's own rows, or
 * from the kind of the person, and a card could say "dependable" above "usually misses the date". Every row of the three lists was read by
 * itself against every word of a flaw and of a temperament (2026-12-25), and the few that show a trait outright are marked with it, in the
 * words of the one table (`contraryTraits.js`): what is contrary to that trait rules the row out. Two sides of one person ("kind, once they
 * know who you are") are no contradiction and carry no mark; nor do a short answer, a high price or a careful question.
 *
 * NO SECOND LIST OF CONTRARIES: this one holds none. A row is looked up by its own words; one whose words are no longer in a list reddens the test.
 * A leaf of the data layer: no import, pure.
 * @enforced-by tests/domain/coherence/round2Persons.test.js
 */

/** The traits, and the ways of dealing that show each. @type {Readonly<Record<string, ReadonlyArray<string>>>} */
const SHOWN = Object.freeze({
  // lets people down
  lazy: [
    'Quotes a price and a day without looking up. The work is good and usually late.',
    'Gives a price for the job and a date, and usually misses the date.',
    'Promises help easily but is hard to find afterwards.', 'Says yes at once, then turns up late.', 'Offers help freely, and is somewhere else when you come to collect it.',
    'Takes the deal, then does as little as the deal allows.', 'Gives you the least that the bargain requires.', 'Does only what was agreed, and only just.',
    "Tells you that it is somebody else's job.",
    'Brushes you aside, because whatever you need is not their job.',
    'Sends you to someone else whenever they can.',
  ],
  // keeps out of harm's way
  cowardly: ['Avoids you, and anything else that could be trouble.'],
  // sends people off
  dismissive: [
    'Shoos people away from the drying racks and the kiln.', 'Says little and wants you gone. Mention certain names and the shop closes early.',
    'Waves away small things and looks up only for a good piece.', 'Names the price for a hide and wants you gone.', 'Answers questions curtly and shows you nothing.',
    'Points to the rules and the door.', 'Turns away to the next buyer.', 'Points to the posted fees and turns away.', 'Gives the rate and turns away.',
    'Has somebody show you the door.', 'Answers briefly and sends you on your way.', 'Sends you on your way.', 'Says little and points you on your way.',
    'Gives no answer, and the door is shut before the question is finished.', 'Ends the talk and calls the next buyer forward.',
    'Tells you bluntly what they think of your request and goes back to work.', 'Listens for a moment, then says that you are wasting their time.',
    'Decides within a moment that you are not worth the time, and tells you so.', 'Barely looks up when you speak.', 'Makes it plain that you are not worth their attention.',
    'Rude to you, and does not care if you mind.', 'Short with you to the point of insult.', 'Turns away from anyone who is not buying.', 'Ignores you until there is money on the table.',
    'Avoids you, and anything else that could be trouble.',
    'Would rather not be involved, and sends you elsewhere at the first chance.',
    "Tells you that it is somebody else's job.",
    'Brushes you aside, because whatever you need is not their job.',
    'Has no time for strangers while their own people need them.',
    'Puts their own people first, and has nothing to spare for anyone else.',
    'Cuts the talk short and gives no reason.',
    'Ends the conversation quickly, without saying why.',
    'Points you to the door if you have no business with old soldiers.',
    'Points you back to the road.',
    'Says nothing at all, and waits for you to go.',
    'Lets the question go unanswered and leaves by the other way.',
    'Does not answer.',
  ],
  // says one thing and does another
  deceitful: [
    'Sells a short reading cheaply. The true one costs more, and is never quite finished.', 'Charges extra for papers, and they are not always true.',
    'Tells you what you want to hear. Others hear something else.', 'Agreeable to a fault; what they tell you depends on who is in the room.',
    'Says what will please you, and will say the opposite to please the next person.', 'Agrees quickly but remembers the terms differently afterwards.',
    'The deal shifts a little each time you go back to it.', 'Shakes hands at once on a bargain that later turns out a little different.',
    'Agrees with everything you say, to be rid of you sooner.', 'Says yes to whatever you ask, just to send you on your way.',
    // or keeps from you that there is something to say
    'Pretends not to hear questions about the hides.',
    'Gives careful answers that leave something out.',
    'What they tell you is true, but it is not the half of it.',
    'Changes the subject when asked who pays for the plays.',
    'Tells strangers there is nothing for sale.',
  ],
  manipulative: ['Flatters you while measuring, and usually sells you more than you came for.'],
  // can be bought
  corrupt: [
    'Names the duty, takes the coin and writes the receipt. Small favours can be bought.', 'Visits can be arranged, and so can a better cell, for a price.',
    'Will copy a page of the chronicle for a price, or add an entry for a larger one.', 'A visit or a blanket can be had, if the coin is right.',
    'Will arrange a meeting or a place, for a gift to the academy.', 'Will arrange a meeting or a lease for a price.',
  ],
  greedy: [
    'Asks a price for everything, and a higher one if you seem to need it.', 'Raises the price when they see how badly you want something.',
    // or keeps an account of what was given
    'Does you small favours, and expects them back.',
    'Keeps count of every small kindness they do you.',
    'Hands out help and chatter freely, and calls in every favour when it suits them.',
  ],
  'self-serving': [
    'Will help if it costs nothing and might earn something.', 'Helps where there is something in it for them.', 'Useful to you exactly as long as it profits them.',
    'Takes anyone who can pay first, then the rest as there is room.', 'Keeps the first free bed for whoever can pay.',
  ],
  // looks down, or without pity
  arrogant: [
    'Talks down to you while being kind, and wants the kindness noticed.', 'Talks down to you while setting the terms.',
    'Does business as if it were a favour to you. The terms are not up for discussion.', 'Makes plain that they need not deal with you, and names the terms.',
    'Wants to know why they should talk to you at all.', 'Is wary of you and thinks their time has to be earned.',
    "Holds you at arm's length until you show you deserve their attention.",
    'Gracious, and expects to be thanked for it.',
    'Welcomes you as if granting a favour, and waits to be thanked.',
  ],
  callous: [
    'Holds you to every word of a deal, whatever it costs you.', 'Keeps you to the letter of any bargain and takes all that is owed, however it hurts.',
    'Collects every last coin, and does not care how you come by it.', 'Asks coldly why you want to see the workhouse.',
  ],
  // never forgives
  vindictive: [
    'Warm with you while you stay on their good side, and cold for good once you leave it.',
    'Friendly, but cross them once and that is the end of it.',
    'Kind to you for as long as you do not cross them.',
  ],
  paranoid: ['Takes every question as a threat and remembers who asked it.', 'Takes each question as a warning, and will know your face again.'],
  suspicious: ['Has strangers watched before speaking to them.', 'Has anyone new followed home before speaking to them.', 'Wants to know who you are and when you are leaving.', 'Does not like questions, or forget who asks them.', 'Will not be seen talking to anyone new.'],
  // means you well
  gracious: [
    'Tells you things before you ask, and wants you to do well here.', 'Tells you what they know and seems interested in you.',
    'Shares what they know without being asked, and their questions never feel nosy.', 'Talks openly and is curious about you in a friendly way.',
    'Speaks gently, and knows every family by its children.', 'Asks gently what brings you.',
  ],
  compassionate: [
    'Helps anyone in need, and will not talk about other households.', 'Asks after your needs and the needs of anyone you know.',
    'Will take any child brought in, and any gift that is given.', 'Will talk about the sick and what they need, and asks plainly for help.',
  ],
  generous: ['Comes when called, and takes whatever the family can give.', 'Strikes a bargain, then gives more than was agreed.', 'Adds something extra once the deal is done.'],
  hospitable: [
    'Offers a seat, a meal and the gossip of the road before you have taken your coat off.', 'Will feed you, and knows every path and who walks it.',
    'Quick to offer a meal of fish and talk about the weather.', 'Welcomes anyone who shows respect, and talks about the seasons and the grove\'s rites.',
    'Offers water, a place to rest and the news of every road that meets here.', 'Offers a seat and a cup, and wants to know where you come from.',
    'Offers food and a place at the fire, then asks your business.', 'Offers you milk and bread, and talks about the weather and the flocks.',
    'Offers a cup and talk of the weather and the price of milk.', 'Offers a seat at the fire and wants to know your news.',
    'Offers a warm seat and talk of the families and the weather.', 'Offers food, rest and the news of the road.',
    'Finds you a seat first, then asks how they can help.', 'Greets you like a guest and helps where they can.', 'Knows everyone and introduces newcomers to people.',
  ],
  courteous: ['Listens to every symptom before naming a remedy and a price.'],
});

/** Each way of dealing that shows a trait, and the trait, or the traits where it shows more than one. @type {ReadonlyMap<string, ReadonlyArray<string>>} */
export const DEALING_SHOWS = Object.entries(SHOWN).reduce((all, [trait, lines]) => {
  for (const line of lines) all.set(line, [...(all.get(line) ?? []), trait]);
  return all;
}, /** @type {Map<string, string[]>} */ (new Map()));
