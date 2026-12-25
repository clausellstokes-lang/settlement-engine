/**
 * data/readyLines/guard.js: READY LINES FOR THE GUARD ASSESSMENT (QUILLS 2, the owner's order of 2026-12-22; for the owner's striking).
 * The forge writes one (generators/safetyProfile.js, `guardEffectivenessDesc`); a maker who wants another picks one of these. Read by
 * domain/editKit/ready/safety.js alone: no birth draws them.
 *
 * THE KEYS say who keeps order there, as the forge's own force noun does, and what a crisis changes of it. A line may name the force of its
 * key: the key makes it true. A line speaks of no wage, no court, no prison, no wall and no gate, for each of them may stand or not.
 */
export const GUARD_LINES = Object.freeze({
  'garrison and watch': Object.freeze([
    "The garrison and the watch each say that a brawl is the other's business, and by the time that is settled the brawl is over.",
    'Soldiers of the garrison look down on the watch, the watch hands them the worst of the drunks, and between them the peace is kept.',
    'A quarrel goes to the watch first. When the garrison is sent for, people nearby take their children indoors.',
    'The watch will listen to a story and the garrison will not, so sensible culprits look for the watch and give themselves up.',
    'The garrison and the watch both keep careful records. Theft after theft is written down, and few of the entries end with a name.',
    'A new arrival with a weapon is stopped by the watch and asked about it, then by the garrison and asked again.',
    'The watch has its favourites and the garrison has its orders. A person in trouble does well to know which of the two is coming.',
    'Off duty, the garrison and the watch drink in different company, and some of the fights that need breaking up are between them.',
    'Thieves always know where the garrison is, because it moves together. They take more trouble to find out about the watch.',
  ]),
  garrison: Object.freeze([
    'The garrison comes for an alarm and seldom for a complaint. When it does come it comes in numbers, and it leaves without having asked a name.',
    'Soldiers of the garrison are lent to keep order when nothing else needs them, and they count it beneath them.',
    'A theft reported to the garrison is passed upwards until it reaches someone who has no time for it.',
    'The garrison knows how to hold a line. Finding out who took a cow is another trade, and the owner of the cow is told as much.',
    'People settle small matters before the garrison hears of them, because soldiers seize everyone present and ask afterwards.',
    'Soldiers of the garrison are posted where trouble is expected, and trouble has learned to go elsewhere.',
    'A soldier who grew up here lets things pass that one from elsewhere would not, and people look to see which of them is on duty.',
    "The commander's temper is the law on most days, and those with a friend in the garrison are the first to hear how it is.",
  ]),
  watch: Object.freeze([
    'Somebody in the watch always knows the thief, or knows his mother, and has a fair idea of what each of them will say.',
    'The watch goes about with a lantern and a heavy step. Honest people find it a comfort, and thieves find it useful.',
    'The watch listens to every tale of theft with real sympathy. Whether the thing comes back depends on who took it.',
    'The watch is quick with the quarrels it can see and slow with the ones it has to think about.',
    'People bring the watch their lost goats and their noisy neighbours, and it deals with the goats first.',
    'The watch walks a drunk home, questions a newcomer and wishes a person of standing good night, whatever any of them has done.',
    'The watch turns out for a fire, a fight or a lost child. Shown a forged paper, it has to go and find somebody who can read.',
    'One of the watch can be found by asking, a second by shouting, and the rest only if there is something to see.',
  ]),
  militia: Object.freeze([
    'The militia is called out by a shout from door to door, so it is strongest at supper time, when everyone is at home.',
    "The militia brings its own arms to the muster: bows, forks and somebody's grandfather's sword.",
    'A militia of neighbours will stand against raiders, and look at its boots when it is told to seize a cousin.',
    'The militia drills when the work allows. Whoever shouts best is obeyed, until it is time to go home.',
    'Anyone robbed tells the militia, and the militia tells everyone, which finds a thief about as often as anything else would.',
    "Those who turn out with the militia lose a day's work by it, so they turn out angry, and nobody cares to be the cause of it twice.",
    'The militia keeps no record and needs none; an old wrong is remembered by the people who had to get out of bed for it.',
    'Some families send a grown man to the militia and some send a boy, and it is noticed which.',
  ]),
  mercenary: Object.freeze([
    'The hired company does what its contract says, and someone in it can always read out the part that does not cover the case.',
    "The men of the hired company have no cousins here, which makes them fair, and makes them nobody's friends.",
    'The hired company will chase a thief as far as the edge of what it was paid for, and it knows to a step where that is.',
    'When pay is due, the hired company is polite and seen everywhere. In the week after, it is harder to find.',
    'People who want their own door looked at give the hired company something on the side, and it has a fixed charge for that.',
    'The hired company has seen real fighting, and a knife drawn in a quarrel makes its people smile. Most would sooner that it did not.',
    'Every so often the hired company lets it be known that somebody else has made an offer, and the talk turns to its pay.',
    'The hired men spend what they earn here, so those who sell drink speak up for them, and those who sleep nearby do not.',
  ]),
  'charter hall': Object.freeze([
    'The charter hall will hunt a beast for a bounty. For a stolen purse it offers sympathy, and the name of somebody cheaper.',
    'Nobody at the charter hall is obliged to keep the peace, and a few of its members are the reason that it needs keeping.',
    'Trouble is written up at the charter hall with a reward beneath it, and the stranger it sounds, the sooner somebody takes it.',
    'A quarrel between neighbours brings nobody from the charter hall. A quarrel with claws in it brings several.',
    'Those who work from the charter hall come home loud, hurt and with money, and the neighbours can bear any two of these.',
    'The best of the charter hall are away when they are most needed, and those left behind are very keen and very young.',
    'A thief who can handle himself may be offered a place at the charter hall, which some people here call justice.',
    'The charter hall keeps no order and sends out no patrol, but a wrongdoer cannot be sure who is drinking there tonight.',
  ]),
  'local guard': Object.freeze([
    "Those who stand guard here know the work by habit. They will stop a cart, look under the cloth and ask after the driver's mother.",
    'The guard is whoever has the duty, and people know whose turn is worth waiting for.',
    'The guard here is ready enough to raise an alarm, and less ready to go and see what caused it.',
    'The guard keeps its eyes on who comes in. What people get up to once they are in is left for their neighbours to notice.',
    'A report to the guard is repeated back slowly, to show that it has been understood, and that is often the end of it.',
    'There is usually someone on guard and seldom anyone in charge of them, so the answer depends on who is asked.',
    'Guards swap their duties for favours, and now and then a duty is swapped so often that nobody does it.',
    'The guard asks for no present. Those who forget to bring one are looked at for longer.',
  ]),
  /** Nobody keeps order, in a quiet year or a bad one. */
  nobody: Object.freeze([
    'There is no watch. Whoever is robbed goes round and asks, and comes back with the thing, a story or a black eye.',
    "Nobody here is paid to keep order, so a fight lasts until somebody's wife, mother or dog puts a stop to it.",
    "There is no watch. People hang a pot inside the door to fall when it opens, and know the sound of one another's pots.",
    "Order is nobody's work here. The loudest voice usually takes it on, and is usually sorry by the end of the evening.",
    'There is no watch to call. People call a neighbour instead, and they keep on good terms with the large ones.',
    'With no watch to hold a wrongdoer, people sit on him in turns until it is agreed what to do.',
    'Nobody stands guard here. A light in the wrong place at night is looked into by whoever cannot sleep.',
    'There is no watch, and a passing thief with a quick hand may get away with it once. After that everyone has heard about his face.',
  ]),
  /** A force stands, and the place is besieged. */
  'a force, besieged': Object.freeze([
    'Every fit fighter is wanted for the defence, so quarrels behind it are judged by whoever is resting, often with his eyes shut.',
    'Those who keep order have not slept properly since the siege began. They are quick with a blow and slow with a question.',
    'A thief is given a spade and a place among the diggers, because there is nobody to spare for guarding him.',
    'The defenders are fed first, which keeps them on their feet and is mentioned by everyone else.',
    "Old men and half-grown boys go round with sticks in the defenders' place, and take it very seriously.",
    'An alarm brings everyone who can hold a weapon, and those who like an empty house to work in have noticed it.',
    'The defenders have begun to take what they need and promise to pay for it, and people are keeping the promises in a jar.',
    'Talk of giving in is punished harder than theft, so those who mean to steal are careful to cheer.',
  ]),
  /** A force stands, and the place is occupied. */
  'a force, occupied': Object.freeze([
    'Those who kept order before still do, under the eye of the occupiers, and they have learned to arrive a little late.',
    'The local force may stop a thief but may not touch the occupiers, and some thieves have begun to take service with them.',
    'Whenever the local force goes out, one of the occupiers walks behind it and writes things down.',
    'Some of those who kept order gave it up when the occupiers came and some stayed on, and they do not greet each other now.',
    'A complaint is asked about twice, once in the open for the occupiers and once quietly for the truth.',
    'Those who keep order let a house know when the occupiers mean to search it, provided that they like the house.',
    'The weapons of those who keep order were taken from them and given back, fewer and older, and are carried as if it had not happened.',
    'People are no longer sure whether those who keep order do it for them or for the occupiers, and nor are those who keep it.',
  ]),
  /** Nobody of the place keeps order, and the place is occupied. */
  'nobody, occupied': Object.freeze([
    'The occupiers keep order for themselves. A theft between neighbours is no concern of theirs, and they say so.',
    'Nobody of the place is allowed to keep order, so people do it quietly and deny it when they are asked.',
    'The only armed patrol is that of the occupiers, and anyone who has been robbed thinks twice before bringing it to the door.',
    'People settle a wrong among themselves and quickly, before the occupiers can hear of it and settle it worse.',
    'The occupiers come at once when one of their own is wronged. For anyone else they send somebody to write it down.',
    'The occupiers who go about on patrol have trouble telling one local from another, and people have found uses for that.',
    'Someone the occupiers are known to listen to is fetched whenever there is a quarrel, and is tired of it.',
    'The rules of the occupiers are read out once and punished ever after, so people ask their children, who remember them best.',
  ]),
  /** A force stands, and the place starves. */
  'a force, starving': Object.freeze([
    'Those who keep order are hungry too. They still come when they are called, and they look at the table before they look at the thief.',
    'Nobody offers a bribe in coin now. A heel of bread earns a warning, and a whole loaf earns an apology.',
    'Food is guarded from neighbours by people who have known them all their lives, and some nights the guards do not see very well.',
    'Fewer turn out to keep order each week: some are weak, some have gone, and some are ashamed to be seen guarding a full sack.',
    'A crowd is broken up quickly when it has gathered about something else, and slowly when it has gathered about bread.',
    'Anyone caught stealing food is marched off with a stern face, and let go as soon as they are out of sight.',
    'Those who keep order are given a little more to eat, so there are plenty who wish to serve, and not all of them are honest.',
    'Little is done now but search for hidden food, and the searchers go in pairs, so that each can watch the other.',
  ]),
  /** The garrison robs for those in charge. */
  'a garrison that robs': Object.freeze([
    'The garrison finds what it is sent to find, often in the pocket of the very person it was told to find it on.',
    'When it is asked for help, the garrison wants to know first who is asking and what they own.',
    'The garrison is punctual, sober and well armed, and people cross over when they see it coming.',
    'The garrison hunts down thieves who work for themselves, and escorts home the ones who hold office.',
    'Soldiers of the garrison are moved about often, so that none of them is anywhere long enough to make a friend.',
    'The garrison keeps a list. People learn that they were on it when they are struck off, and they pay for that as well.',
    'Complaints about the garrison are heard by the garrison, and whoever makes one is asked to wait.',
    'A soldier of the garrison who looks away at the right moment is not thanked in words; something is left where he will find it.',
  ]),
  /** The wealthy keep armed men of their own. */
  'private companies': Object.freeze([
    'Goods are better guarded here than people are, and by men with better boots.',
    'Those in the pay of the wealthy guard a door and the ground before it. A robbery across the way is none of their affair.',
    'The private companies have their own rules about whom to stop, and poor people learn the rules by being stopped.',
    'A trader who falls behind with the money loses the guard first and the goods soon after.',
    'Anyone who is good at keeping order is soon offered more by one of the private companies, and few of them say no.',
    'When men of different private companies meet in a narrow way, neither gives ground, and everyone else finds another way home.',
    'Someone who has been wronged is asked who pays for their protection, and the wrong answer ends the talk.',
    'Those hired to guard a strongbox have been told exactly what to do about thieves, and nothing about fires.',
  ]),
});
