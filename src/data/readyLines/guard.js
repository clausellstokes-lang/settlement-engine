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
    "The garrison and the watch each say that a brawl is the other's business, so most are over before anyone comes.",
    'The peace is kept, though soldiers of the garrison look down on the watch and the watch sends them its worst drunks.',
    'A quarrel goes to the watch first. When the garrison is sent for, people nearby take their children indoors.',
    'Culprits with any sense give themselves up to the watch, which will at least hear them out. The garrison will not.',
    'The garrison and the watch both keep careful records, but few of the thefts in them have a name beside them.',
    'A new arrival with a weapon is stopped by the watch and asked about it, then by the garrison and asked again.',
    'The watch has its favourites, and the garrison does as it is ordered, so it matters which of the two is sent for.',
    'Off duty, the garrison and the watch do not drink together, and some of the fights here are between them.',
    'Thieves always know where the garrison is, because it moves together. They take more trouble to find out about the watch.',
  ]),
  garrison: Object.freeze([
    'The garrison comes for an alarm, seldom for a complaint. It comes in numbers and asks nobody\'s name.',
    'Soldiers of the garrison are lent to keep order when nothing else needs them, and they count it beneath them.',
    'A theft reported to the garrison is passed upwards until it reaches someone who has no time for it.',
    'The garrison knows how to hold a line. Anyone who asks it to find a stolen cow is told that this is another trade.',
    'People settle small matters before the garrison hears of them, because soldiers seize everyone present and ask afterwards.',
    'The garrison posts its soldiers where trouble is expected, so trouble now starts somewhere else.',
    'A soldier who grew up here lets things pass that one from elsewhere would not, and people look to see which of them is on duty.',
    "Much depends on the commander's temper, and people with a friend in the garrison ask how it is today.",
  ]),
  watch: Object.freeze([
    'Somebody in the watch always knows the thief, or knows his mother.',
    'The watch goes about with a lantern and a heavy step, so a thief sees and hears it coming.',
    'The watch listens to every tale of theft with real sympathy. Whether the thing comes back depends on who took it.',
    'The watch breaks up a fight at once. A quarrel that takes some thinking about is put off.',
    'People bring the watch their lost goats and their noisy neighbours, and it deals with the goats first.',
    'The watch walks drunks home and questions newcomers. A person of standing is wished good night, whatever they have done.',
    'The watch turns out for a fire, a fight or a lost child. Nobody in it can read, so a forged paper goes to someone who can.',
    'One or two of the watch can be found by asking, or by shouting. The rest come only if there is something to see.',
  ]),
  militia: Object.freeze([
    'The militia is called out by a shout from door to door, so it is strongest at supper time.',
    "The militia brings its own arms to the muster: bows, forks and somebody's grandfather's sword.",
    'A militia of neighbours will stand against raiders, but none of them wants to seize a cousin.',
    'The militia drills when the work allows, and obeys whoever shouts loudest.',
    'Anyone who is robbed tells the militia, and the militia tells everyone. Now and then that finds the thief.',
    "Those who turn out with the militia lose a day's work by it, and they come angry.",
    'The militia keeps no records. People remember well enough who got them out of bed, and why.',
    'Some families send a grown man to the militia and some send a boy, and it is noticed which.',
  ]),
  mercenary: Object.freeze([
    'The hired company does what its contract says. Asked for anything else, it has someone read the contract out.',
    "The men of the hired company have no kin here. People find them fair and do not much like them.",
    'The hired company stops chasing a thief at the edge of the ground it was paid to keep.',
    'When pay is due, the hired company is polite and seen everywhere. In the week after, it is harder to find.',
    'For a fixed charge on the side, the hired company will keep an eye on a private door as well.',
    'The hired company has seen real fighting, and its people smile when a knife is drawn in a quarrel.',
    'Every so often the hired company lets it be known that somebody else has made an offer, and the talk turns to its pay.',
    'Those who sell drink speak up for the hired men, who spend what they earn here and keep the neighbours awake.',
  ]),
  'charter hall': Object.freeze([
    'The charter hall hunts beasts for a bounty. Anyone who goes there about a stolen purse is given the name of somebody cheaper.',
    'Nobody at the charter hall has to keep the peace, and a few of its members break it.',
    'Trouble is written up at the charter hall with a reward beneath it, and the stranger it sounds, the sooner somebody takes it.',
    'The charter hall takes no interest in a quarrel between neighbours unless something with claws is involved.',
    'People come back to the charter hall loud, hurt and with money, and the neighbours put up with it as best they can.',
    'The best of the charter hall are usually away, and those left behind are keen and very young.',
    'A thief who can handle himself may be offered a place at the charter hall.',
    'The charter hall sends out no patrol, but a thief never knows who might be drinking there.',
  ]),
  'local guard': Object.freeze([
    "Those who stand guard here know the work by habit. They will stop a cart, look under the cloth and ask after the driver's mother.",
    'People with something to get past the guard wait until the right person has the duty.',
    'The guard here will raise an alarm, but it does not like to go and see what caused it.',
    'The guard watches who comes in, and takes no interest in what they do after that.',
    'A report to the guard is repeated back slowly, and that is often the end of it.',
    'There is usually someone on guard and seldom anyone in charge of them, so the answer depends on who is asked.',
    'Guards swap their duties for favours, and now and then a duty is swapped so often that nobody does it.',
    'The guard never asks for a present, but anyone who brings none is kept longer.',
  ]),
  /** Nobody keeps order, in a quiet year or a bad one. */
  nobody: Object.freeze([
    'Whoever is robbed here goes round and asks, because there is no watch, and sometimes gets the thing back.',
    "Nobody here is paid to keep order, so a fight lasts until somebody's wife or mother puts a stop to it.",
    "There is no watch. People hang a pot inside the door to fall when it opens, and know the sound of one another's pots.",
    "Order is nobody's work here. It usually falls to whoever has the loudest voice.",
    'There is no watch, so people call a neighbour, and they keep on good terms with the large ones.',
    'With no watch to hold a wrongdoer, people sit on him in turns until it is agreed what to do.',
    'Nobody stands guard here. A light in the wrong place at night is looked into by whoever cannot sleep.',
    'A passing thief may get away with it once, with no watch to stop him. After that everyone knows his face.',
  ]),
  /** A force stands, and the place is besieged. */
  'a force, besieged': Object.freeze([
    'Every fit fighter is wanted for the defence, so a quarrel goes to whichever of them is resting.',
    'Those who keep order have not slept properly since the siege began, and they are quick to hit people.',
    'A thief is given a spade and a place among the diggers, because there is nobody to spare for guarding him.',
    'The defenders are fed first, and everyone else complains about it.',
    "Old men and half-grown boys go round with sticks in the defenders' place, and take it very seriously.",
    'An alarm brings out everyone who can hold a weapon, and thieves go through the empty houses while they are gone.',
    'The defenders take what they need and promise to pay later. People keep the written promises in a jar.',
    'Talk of giving in is punished harder than theft.',
  ]),
  /** A force stands, and the place is occupied. */
  'a force, occupied': Object.freeze([
    'Those who kept order before still do, under the eye of the occupiers, and they have learned to arrive a little late.',
    'The local force may stop a thief but may not touch the occupiers, and some thieves have begun to take service with them.',
    'Whenever the local force goes out, one of the occupiers walks behind it and writes things down.',
    'Some of those who kept order gave it up when the occupiers came and some stayed on, and they do not greet each other now.',
    'A complaint is asked about twice: in front of the occupiers, and again when they have gone.',
    'When the occupiers mean to search a house, those who keep order warn it first, if they like the people in it.',
    'Those who keep order had their weapons taken from them and were given some of them back, mostly the old ones.',
    'People are no longer sure whether those who keep order do it for them or for the occupiers.',
  ]),
  /** Nobody of the place keeps order, and the place is occupied. */
  'nobody, occupied': Object.freeze([
    'The occupiers keep order for their own sake, and say openly that a theft between neighbours is no concern of theirs.',
    'Nobody from here is allowed to keep order, so people do it in secret and deny it when they are asked.',
    'The only armed patrol is that of the occupiers, and anyone who has been robbed thinks twice before bringing it to the door.',
    'People settle a wrong among themselves, and quickly, before the occupiers can hear of it.',
    'The occupiers come at once when one of their own is wronged. For anyone else they send somebody to write it down.',
    'The occupiers on patrol have trouble telling one local from another, and people make use of that.',
    'Someone the occupiers are known to listen to is fetched whenever there is a quarrel, and is tired of it.',
    'The occupiers read their rules out once and punish anyone who forgets them. People ask their children, who remember them best.',
  ]),
  /** A force stands, and the place starves. */
  'a force, starving': Object.freeze([
    'Those who keep order are hungry too. They still come when they are called, and they look at the table first.',
    'Nobody offers a bribe in coin now. A heel of bread is enough to be let off with a warning.',
    'The people guarding the food have known their neighbours all their lives, and some nights they look the other way.',
    'Fewer turn out to keep order each week. People are weak or have gone, and some are ashamed to be seen guarding a full sack.',
    'When a crowd gathers about bread, those who keep order are slow to break it up.',
    'Anyone caught stealing food is marched off with a stern face, and let go as soon as they are out of sight.',
    'Those who keep order are given a little more to eat, so there are plenty who wish to serve, and not all of them are honest.',
    'Little is done now but search for hidden food, and the searchers go in pairs, so that each can watch the other.',
  ]),
  /** The garrison robs for those in charge. */
  'a garrison that robs': Object.freeze([
    'Whatever the garrison is sent to find in a person\'s pocket, it finds.',
    'When it is asked for help, the garrison wants to know first who is asking and what they own.',
    'The garrison is punctual, sober and well armed, and people keep out of its way.',
    'The garrison hunts down thieves, except for the ones who hold office.',
    'Soldiers of the garrison are moved about often, so that none of them is anywhere long enough to make a friend.',
    'The garrison keeps a list, and people pay to be struck off it.',
    'Complaints about the garrison are heard by the garrison, and whoever makes one is asked to wait.',
    'A soldier who looks away at the right moment finds something left for him afterwards.',
  ]),
  /** The wealthy keep armed men of their own. */
  'private companies': Object.freeze([
    'Goods are better guarded here than people are.',
    'Those in the pay of the wealthy guard a door and the ground before it. A robbery across the way is none of their affair.',
    'The private companies have their own rules about whom to stop, and it is mostly the poor.',
    'A trader who falls behind with the money loses the guard first and the goods soon after.',
    'Anyone good at keeping order is soon hired away by one of the private companies.',
    'When men of different private companies meet in a narrow way, neither gives ground, and everyone else finds another way home.',
    'People who have been wronged are asked first who pays for their protection.',
    'Those hired to guard a strongbox have been told exactly what to do about thieves, and nothing about fires.',
  ]),
});
