/**
 * data/people/linesSaidBefore.js: THE LINES OF PEOPLE THAT WERE SAID ANEW, by what they said before, so that a settlement saved with
 * the old words prints the new ones (`domain/people/linesThatFit.js`). For the lookup alone; what is printed is always the
 * list's own line. Pure data.
 */
export const LINES_SAID_BEFORE = Object.freeze({
  /** by a tie's kind: the numbers of the sentences (`desc`) and of what follows them (`tension`) that were worded anew
   * @type {Readonly<Record<string, Readonly<{ desc?: ReadonlyArray<number>, tension?: ReadonlyArray<number> }>>>} */
  ties: Object.freeze({
    peer_rivalry: Object.freeze({ desc: Object.freeze([2, 8]), tension: Object.freeze([2, 7, 9]) }),
    mutual_leverage: Object.freeze({ tension: Object.freeze([7]) }),
    mentor_legacy: Object.freeze({ tension: Object.freeze([3, 4, 7]) }),
    wary_alliance: Object.freeze({ tension: Object.freeze([2]) }),
    old_debt: Object.freeze({ desc: Object.freeze([8]), tension: Object.freeze([8]) }),
    family_complication: Object.freeze({ tension: Object.freeze([3, 6]) }),
    bitter_history: Object.freeze({ tension: Object.freeze([6]) }),
  }),
  /** a secret, by its old words @type {Readonly<Record<string, string>>} */
  secrets: Object.freeze({
    'Thins the ale with water after it is sold by the barrel and charges the taverns for full strength': 'Thins the ale with water after it is sold by the barrel and charges for full strength',
    'Owes the boats a month of fish and has told each one the others were paid first': 'Owes the boats for a month of fish and has told each one the others were paid first',
    "Sold off the settlement's emergency stores three months ago and reported them destroyed in a flood": "Sold off the settlement's emergency stores three months ago and reported them lost to the damp",
    'Went out alone and killed the thing that used to take the sheep': 'Went out alone and killed the thing that used to follow them home at night',
    'Pulled three children from a flood years ago and let another take the credit': 'Pulled three children out of deep water years ago and let another take the credit',
  }),
  /** what a secret would cost, by its old words @type {Readonly<Record<string, string>>} */
  stakes: Object.freeze({
    'The taverns would buy their ale somewhere else': 'The buyers would get their ale somewhere else',
    'The flood was real, but the reserves were already gone. One date is missing from the paperwork': 'The damp was real, but the reserves were already gone. One date is missing from the paperwork',
    'The families who lost people in that raid are still asking how the raiders got through': 'The people who were robbed are still asking how the raiders got through',
    'The last dream was about this place': 'The last dream was of their own funeral',
    'It is not asleep any more': 'It has begun to call them by name',
    'It has been seen at the edge of the fields': 'Twice since, it has come to their own door at night',
  }),
  /** a hook, by its old words @type {Readonly<Record<string, string>>} */
  hooks: Object.freeze({
    'Each time they measure, something in the settlement is drawing in more magic.': 'Each time they measure, something in their own house is drawing in more magic.',
  }),
  /** the trade secrets that were given a condition of the place when this list was made; read by nobody since every secret is asked of its own row (linesThatFit.js :: stillBorne) @type {ReadonlyArray<string>} */
  newlyDeclared: Object.freeze([
    'Buys cheap iron and sells the work as good steel', // ROUND 2, trade 15
    "Sells yesterday's fish as this morning's, washed and packed in fresh ice, and has made people sick more than once",
    'Owes the boats for a month of fish and has told each one the others were paid first',
    // R2 PERSONS, class 6: each names another keeper of the place
    'Pays the miller to send the best flour to the bakery and the poorer flour to every other oven',
    'Mixes damp wood and earth into the sacks so they weigh more',
    'Holds the best stalls in the market by paying the man who assigns them, every month, in coin',
    'Takes the offerings left at the grove and sells them in the market',
    'Arrests the people who complain loudest about the watch',
    'Owes a great deal to a brewer who has been taking the debt in cheap malt',
    'Lent money to a weaver at a rate that has taken half of everything the weaver earns for years',
    "Owes rent on the rope walk for two years, and has been paying the landlord's steward instead of the landlord",
    'Kept treating a fever with a remedy they had been warned against, and lost three patients in a week',
    'Owes so much to a lender that the yard and everything in it already belongs to someone else on paper',
    'Owes a lender more than the forge is worth',
  ]),
  /** how a trade deals, by its old words @type {Readonly<Record<string, string>>} */
  dealings: Object.freeze({
    'Sells by the barrel to taverns and by the jug to anyone.': 'Sells by the barrel to anyone with a cellar and by the jug to anyone at all.',
  }),
  /** how a person looks at first, by its old words @type {Readonly<Record<string, string>>} */
  looks: Object.freeze({
    'A retired adventurer, loud and friendly, with stories ready for anyone who will listen.': 'A former adventurer, loud and friendly, with stories ready for anyone who will listen.',
    'A retired adventurer, friendly and full of stories about the old days.': 'A former adventurer, friendly and full of stories.',
    'Tired, after a long time in the job.': 'Tired, with more work than hours to do it in.',
  }),
  /** a place or a limit that names the guild, as it is said where no guild stands @type {Readonly<Record<string, string>>} */
  withoutAGuild: Object.freeze({
    'Runs one of the smaller houses in the guild.': 'Runs one of the smaller trading houses here.',
    'Must deal with the guild on anything that touches prices or wages.': 'Must deal with the traders here on anything that touches prices or wages.',
    "Must keep to the guild's rules on prices and hands, which the bigger houses mostly wrote.": 'Must keep to the common rules on prices and hands, which the bigger houses mostly wrote.',
    'Must keep the smaller houses of the guild content.': 'Must keep the smaller trading houses content.',
  }),
  /** a want that names somebody or something: as it was, and as it is said now, a name in braces standing for itself @type {ReadonlyArray<readonly [string, string]>} */
  wantsOfSomebody: Object.freeze([
    ['Spend an evening with {other} and talk over the work as they used to.', 'Spend an evening with {other} and talk as they used to.'],
    ['Make sure {other} is not left behind by the changes in the work.', 'Make sure {other} is not left behind as things change here.'],
    ['Stay close to {other} however the work and the years change them both.', 'Stay close to {other} however the years change them both.'],
    ['Be remembered alongside {other} as one of the best at the work.', 'Be remembered alongside {other}, each to the credit of the other.'],
    ['Learn the plans of {rival} against {power} before they can act on them.', 'Have {power} ready for whatever {rival} may do next.'],
    ['Find out which members of {power} are still friendly with {rival}, and why.', 'Find out how many members of {power} are still friendly with {rival}.'],
    ['Learn exactly what {power} and {rival} have agreed in private, and who agreed it.', 'Be in the room the next time {power} and {rival} agree on something in private.'],
    ['Find out what {rival} would settle for over {issue}.', 'Get {rival} to name terms over {issue} in public.'],
    ['Find out how much is owed by {otherHouse}, and to whom.', 'Find out what it would cost to buy {otherHouse}.'],
    ['Learn who really runs {otherHouse}, and what it would take to replace them.', 'Learn what it would take to put new people in charge of {otherHouse}.'],
    ['Find out what went wrong at {house}, and put it right.', 'Put right what went wrong at {house}, and see that it stays right.'],
    ['Persuade those who govern here to have {resource} brought in for {house}.', 'Have {resource} brought in for {house} season after season.'],
    ['Find a patron among those who lead {power}, and make {self} useful to them.', 'Make {self} useful to one of those who lead {power}.'],
    ['Learn how decisions are really made in {power}, and whose word settles them.', 'Learn how to sway {power} when there is something to decide.'],
    ['Stay at the head of {power} until they choose who comes after them.', 'Stay at the head of {power} until they choose to step down.'],
    ['Choose their own heir for {power}, and pass over {below}.', 'Hand {power} on to somebody other than {below}.'],
    ['Find out what {other} really wants in return.', 'Ask {other} outright what would settle the debt.'],
    ['Learn what {other} has been saying about them, and to whom.', 'Learn what {other} says about them when they are not there.'],
    ['Find out exactly what {handler} holds over them, and where it is kept.', 'Find out what proof {handler} has, and where it is kept.'],
  ]),
  /** a want that sends to the first of the faith, as it is said of that person themselves, whose name stands in the braces @type {ReadonlyArray<readonly [string, string]>} */
  wantsOfThePriest: Object.freeze([
    ['Get {own} to bless the house before the next new moon.', 'Bless their own house before the next new moon.'],
    ['Find an exorcist who can do what {own} could not.', 'Find an exorcist who can do what they could not.'],
    ['Ask {own} to read the omen that came to them, and do what it says.', 'Read the omen that came to them, and do what it says.'],
  ]),
  /** a want, by its old words @type {Readonly<Record<string, string>>} */
  wants: Object.freeze({
    'Find out who here believes as they do.': 'Bring together those here who believe as they do.',
    'Find someone stronger to protect them before trouble comes.': 'Make sure that someone stronger will protect them if trouble comes.',
    "Carry the dragon's message to the person it named, and come back alive.": "Carry a message for a dragon to the person it named, and come back alive.",
    "Collect the tribute the dragon demands before it comes to collect it itself.": "Pay the tribute they promised a distant dragon, before it sends for them.",
    "Collect the tribute a distant dragon demands before it comes for it itself.": "Pay the tribute they promised a distant dragon, before it sends for them.",
    "Keep this place safe from what the omen warns of.": "Keep those they love safe from what the omen warns of.",
    "Collect the tribute a distant dragon demands before the dragon comes to fetch it.": "Pay the tribute they promised a distant dragon, before it sends for them.",
    "Find the thing the dragon sent them to find, and tell no one why.": "Find the thing a dragon once sent them to look for, and tell no one why.",
    "Learn where the dragon's old enemy is hiding, as they were told to.": "Learn where a dragon's old enemy is hiding, as the dragon told them to.",
    "Keep the dragon's mark on them hidden from everyone here.": "Keep the mark a dragon once put on them hidden from everyone here.",
    "Finish the dragon's errand and be rid of it.": "Finish the errand a dragon gave them and be rid of it.",
    "Serve the great power well enough to earn its protection for life.": "Serve a great power well enough to earn its protection for life.",
    "Find out why the dragon chose them out of everyone here.": "Find out why a dragon chose them out of everyone here.",
    "Win the dragon's favour, and use it to change their own fortunes.": "Win a dragon's favour, and use it to change their own fortunes.",
    "Bring the dragon's quarrel to an end without being destroyed by it.": "Bring a dragon's quarrel to an end without being destroyed by it.",
    "Give the dragon what was promised, so it never calls on them again.": "Give a dragon what they once promised it, so it never calls on them again.",
    "Bring the spirit the one gift it asked for, and ask for nothing more.": "Bring a spirit that once helped them the one gift it asked for, and ask for nothing more.",
    "Win back what the spirit took from them.": "Win back what a spirit took from them.",
    "Gather the last three things the being asked for before the moon turns.": "Gather the last three things a being beyond this world asked for, before the moon turns.",
    "Take one thing the summoning needs from someone who would never sell it.": "Take one thing a summoning needs from someone who would never sell it.",
    "Complete the summoning, and get what was promised in return.": "Complete a summoning, and get what was promised in return.",
    "Gather everything the being demands, and then find out what it wants.": "Gather everything a being beyond this world demands, and then find out what it wants.",
    "Win the cure the being promised for someone they love.": "Win the cure a being beyond this world promised for someone they love.",
    "Keep the pact they made, so the being never comes to collect in its own way.": "Keep the pact they made with a being beyond this world, so it never comes to collect.",
    "Become the one the being speaks through, in secret.": "Become the one a being beyond this world speaks through, in secret.",
    "Make peace with the ghost, since it cannot be driven out.": "Make peace with the ghost in their house, since it cannot be driven out.",
  }),
});
