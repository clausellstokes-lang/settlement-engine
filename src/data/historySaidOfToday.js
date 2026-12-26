/**
 * data/historySaidOfToday.js: WHAT THE PAST LEFT, ASKED OF THE RECORD, AND EVENTS TOLD AT THEIR OWN MOMENT (the four points of
 * 2026-12-25, docs/chair/2026-12-25/slips/STATE-place.md, "The four points").
 *
 * `STANDING_EFFECTS`: the lasting effects that say an office, a council, an archive, a court, a force, a law or a second
 * congregation stands today. Each stored line (its small place's twin with it) has what it asks of the record, and the words for a
 * place whose record does not bear it: a habit of the people, which no other page can deny. `asks: null` is a thing that no record can
 * hold, so its habit is always said. Read by `domain/display/historyBesideItself.js :: effectBeside`, at print: nothing stored moves.
 *
 * `EVENTS_RETOLD`: the tellings of a past event that speak of another moment than its name and its years do (the time after it, the
 * news before it, today), each with the event itself told in their place; a slot keeps the words the birth put there.
 *
 * Pure data. Imports nothing. The wording is the owner's to veto.
 */

/** What a line may ask of the record. @typedef {'court' | 'guild' | 'archive' | 'granary' | 'fixed prices' | 'two congregations' | 'guard' | 'debt' | 'walls' | 'holy place'} Standing */
/** @typedef {Readonly<{ said: ReadonlyArray<string>, before: ReadonlyArray<string>, asks: Standing | null, habit: string }>} StandingEffect */

/**
 * @param {string[]} said the stored line first, then its stored twins @param {Standing | null} asks @param {string} habit
 * @param {string[]} [before] the stored line as it stood before the wording pass of 2026-12-25: a settlement saved before holds it @returns {StandingEffect}
 */
const row = (said, asks, habit, before = []) => Object.freeze({ said: Object.freeze(said), before: Object.freeze(before), asks, habit });

/** @type {ReadonlyArray<StandingEffect>} */
export const STANDING_EFFECTS = Object.freeze([
  row(['The succession is now governed by a charter drawn up afterwards'], null, 'People here like it settled early who will lead next', ['Succession now governed by a charter drafted in the aftermath']),
  row(['Wage disputes are settled by a standing council of arbitration, founded that year', 'Wage disputes have been settled by the heads of the families ever since'], null, 'People here still ask what others are paid before they agree a wage', ['Wage disputes are still settled by the heads of the families, as they have been since the founding']),
  row(["The merchant quarter and the labourers' quarter remain walled apart", 'The merchant families and the labouring families still keep apart'], null, 'Richer families and poorer ones here still keep apart'),
  row(["Two rival congregations still divide the settlement's faithful", 'The faithful are still divided over how they ought to worship'], 'two congregations', 'Some families here still know which side the others took'),
  row(['Since the unrest, public preaching has been allowed only on licensed ground'], null, 'People here still think twice before they argue about religion with strangers', ['Public preaching restricted to licensed grounds after the unrest']),
  row(["The guilds' lists of members are now checked by an outsider"], 'guild', 'People in the trades here still ask a newcomer who taught them', ['Guild membership rolls now audited by an outside adjudicator']),
  row(["One guild's charter was revoked and never fully restored"], 'guild', "People in the trades here are still slow to trust one another's word"),
  row(['Watch towers and muster drills maintained since the alarm'], 'guard', 'Every household still knows where to run if the alarm is raised again'),
  row(['A standing levy roster kept ready in the town archive'], 'archive', 'The heads of the families still keep count of who could be called on to fight'),
  row(['Emergency grain reserves mandated by ordinance since the shortage', 'Every household has put grain by against lean years since the shortage'], 'granary', 'Households that can still put grain by against a lean year'),
  row(['Price ceilings on the affected goods still enforced in lean seasons', 'In lean seasons the affected goods are still shared out by agreement'], 'fixed prices', 'When something runs short here, people are quick to ask who is hoarding it', ['In lean seasons the affected goods are still shared out by agreement, not sold to whoever pays most']),
  row(['An expanded watch and a night curfew survive from the crackdown'], null, 'Many people here still bar their doors at night'),
  row(['Some of the vigilante bands are still active'], null, 'Some people here would still rather deal with a thief themselves', ['Vigilante bands never fully disbanded and still operate quietly']),
  row(['Spellcasting now requires a licence from the local authority'], null, 'Some people here are still uneasy around magic'),
  row(['The site of the disputed working remains cordoned and warded'], null, 'The place where the disputed spell was cast is still closed off'),
  row(['Offices in the hall are now split between the old guard and the young', 'The old families and the young still quarrel over who speaks for the place'], null, 'The old and the young here still like to do things their own way', ['Council seats now formally split between the old guard and the young']),
  row(['The young won an assembly that still has to be consulted'], null, 'Older people here still ask the young what they think before they change anything', ['A youth assembly won a permanent advisory voice in the aftermath']),
  row(['An oversight office was established to audit officials afterwards', 'Since then, whoever handles the common purse has had to show the accounts to the heads of the families'], null, 'People here still like to see the accounts of anyone who handles public money'),
  row(['Tribute payments to the external creditor continue on a schedule'], 'debt', 'The years of tribute to the creditor are still remembered'),
  row(['Municipal borrowing now capped by a charter clause', "Nothing is borrowed in the settlement's name now unless the heads of the families agree"], null, 'People here are still wary of borrowing from outsiders'),
  row(['There is still a security office here, with informants of its own', 'Neighbours still watch one another, and the old informers are not forgotten'], null, 'Some people here still wonder who informed on whom', ['A standing security office and informant network persist']),
  row(['Denunciation records from the panic remain sealed in the archive', 'The names denounced in the panic are still remembered, and not forgiven'], 'archive', 'Some families here are still known by what they were accused of then'),
  row(['Rival charters over the land are both still lodged with the court', 'Rival claims to the land are both still pressed, and no one here has the standing to settle them'], 'court', 'Both sides still keep their papers for the land'),
  row(['A resettlement compact governs where new arrivals may hold property'], null, 'People here still ask where a newcomer comes from before they sell them a house'),
  row(['Each of the rival claimants still holds part of the authority'], null, 'The families of the claimants still do not quite trust one another', ['Rival claimants still hold competing partial authority']),
  row(['A regency council set up at the time has never been dissolved', 'Those who held the place in the interim still expect to be consulted'], null, 'The families who ran the place in those years still expect to be asked', ['A regency council formed in the interim never fully dissolved', 'Those who held the place in the interim have never quite stopped expecting to be consulted']),
  // the events of the ground (historyGenerator.js)
  row(['An office to regulate magic was set up, with unusual powers here'], null, 'Before a spell is cast, people here still want to know who will answer for it', ['Arcane regulatory body established with unusual local authority']),
  row(["The quarrymen's guild still has an unusual say in local affairs", "The quarrymen's families still have an unusual say in local affairs"], null, "The quarrymen's families are still listened to when anything is built here", ["Quarrymen's guild retains unusual civic influence", "The quarrymen's families retain unusual civic influence"]),
  row(['Some of its rules on the price of grain are still in force'], null, 'Farmers here still quote its prices when they argue over grain', ['Grain price regulation persists in modified form']),
  row(['The families who signed it still have first call on the grain sales'], null, 'The families who signed it still expect to be asked first when there is grain to sell', ["Compact signatories' families still hold first call on the grain sales"]),
]);

/**
 * What a crisis that ended in play is said to have left (`worldPulse/stressorAftermath.js`: a few words each, in the event's list and in its
 * sentence): the ones that name walls, a temple or a force, with what they ask of the record and the words for a place without.
 * @type {ReadonlyArray<readonly [string, Standing | null, string]>}
 */
export const RESIDUES = Object.freeze([
  ['damaged walls', 'walls', 'houses still under repair'],
  // as the record has it (`broken_defenses`, stressorsCore.js), its underscore read as a space: matched, never printed
  ['broken_defenses'.replace('_', ' '), null, 'doors still barred at night'],
  ['temple debt', 'holy place', 'prayers still argued over'],
  ['militia burden', 'guard', 'nights still spent on watch'],
  ['guard corruption', 'guard', 'bribes still talked about'],
  ['security overreach', null, 'arrests still remembered'],
]);
/** The sentence that holds them. */
export const RESIDUE_SENTENCE = / gripped the settlement not long ago and has passed into memory, and (?=.+ linger\.?$)/;

/** A telling as its writer stored it, whole but for a stop @param {string} source @returns {RegExp} */
const whole = (source) => new RegExp(`^${source}(?=\\.?$)`);

/** @type {ReadonlyArray<readonly [RegExp, string]>} each telling of another moment, and the event told in its place */
export const EVENTS_RETOLD = Object.freeze([
  // the Occupation: all four told the years after it
  [whole('An earlier occupation ended, but collaborators and resist[eo]rs continued to live side by side'), 'An outside force took the settlement and held it, and some people here helped it while others fought it'],
  [whole('A previous occupation ended, but collaborators and resisters continued to live side by side, their history unresolved'), 'An outside force took the settlement and held it, and some people here helped it while others fought it'],
  [whole('Years after an occupation had ended, those who had collaborated and those who had resisted still lived as neighbours'), 'The settlement was held by an outside power, and some people here worked with it while others resisted'],
  [whole('An occupation had ended years before, yet those who collaborated and those who resisted still lived as neighbours, the reckoning never made'), 'The settlement was held by an outside power, and some people here worked with it while others resisted'],
  [whole('The occupiers left, and the people who had helped them still had to live beside the people who had fought them'), 'Occupiers held the settlement for a time, and the people who helped them lived beside the people who fought them'],
  [whole('When the occupiers left, they left behind a (?:settlement|thorp|hamlet|village|town|city|metropolis) of former collaborators and former resisters, none of it ever settled'), 'Occupiers held the settlement for a time, and the people who helped them lived beside the people who fought them'],
  [whole('The last occupiers left, and when the new occupation came the people who had helped them still lived beside the people who had fought them'), 'Other occupiers held the settlement for a time, and the people who helped them lived beside the people who fought them'],
  [whole('When the last occupiers left, they left behind a (?:settlement|thorp|hamlet|village|town|city|metropolis) of former collaborators and former resisters, and none of it was settled before the new occupation came'), 'Other occupiers held the settlement for a time, and the people who helped them lived beside the people who fought them'],
  // the Migration: the quarrels that came after it
  [whole('Newcomers and (the old population|the first families) fell into small quarrels that went on for years'), 'Newcomers arrived in numbers, and they and $1 fell into quarrels over small things'],
  [whole('A recently arrived group and (the established population|the first families) fell into sustained, low-level conflict'), 'Newcomers arrived in numbers, and they and $1 fell into quarrels over small things'],
  [whole('Newcomers and (long-settled residents|the first families) disliked each other for years without coming to blows'), 'Many newcomers settled here, and they and $1 disliked each other, though it did not come to blows'],
  [whole('Newcomers and (long-settled residents|the first families) settled into a slow, grinding antagonism that never quite boiled over'), 'Many newcomers settled here, and they and $1 disliked each other, though it did not come to blows'],
  [whole('There was steady friction between the newcomers and (the old population|the first families), though it was rarely violent'), 'Newcomers came to live here, and there was steady friction with $1, though it was rarely violent'],
  [whole('A newly arrived community and (the old population|the first families) fell into steady friction, rarely violent and never resolved'), 'Newcomers came to live here, and there was steady friction with $1, though it was rarely violent'],
  // the Siege: the news of it, where the event has no sentence for the siege itself (`generators/history/siegeEnding.js` lays one)
  [whole('News of approaching danger set people arguing about what to do'), 'An enemy laid siege to the settlement, and people here argued about what to do'],
  [whole('News of approaching danger divided the community on how to respond'), 'An enemy laid siege to the settlement, and people here argued about what to do'],
  [whole('When word came of an enemy, people could not agree whether to fight, make terms or leave'), 'An enemy laid siege to the settlement, and people could not agree whether to fight or make terms'],
  [whole('Word of a gathering threat split the settlement over whether to fight, treat, or flee'), 'An enemy laid siege to the settlement, and people could not agree whether to fight or make terms'],
  [whole('People quarrelled over how to meet the danger that was on its way'), 'An enemy laid siege to the settlement, and people quarrelled over how to meet it'],
  [whole('An approaching danger set the community against itself over the right response'), 'An enemy laid siege to the settlement, and people quarrelled over how to meet it'],
  // the Arcane Incident: the argument, and no incident
  [whole('People here were divided over the place of magic and the rules for it'), 'A spell cast here did harm, and people were divided over the place of magic and the rules for it'],
  [whole('Debate over the role and regulation of magic divided the community'), 'A spell cast here did harm, and people were divided over the place of magic and the rules for it'],
  [whole('How much magic should be allowed became the great argument here, and neighbours took sides'), 'After a spell cast here did harm, how much magic should be allowed became the great argument, and neighbours took sides'],
  [whole('The question of how far magic should be permitted or controlled split the settlement'), 'After a spell cast here did harm, how much magic should be allowed became the great argument, and neighbours took sides'],
  [whole('Neighbours fell out over magic and where its limits should be'), 'A spell cast here did harm, and neighbours fell out over magic and where its limits should be'],
  [whole('Argument over the place of magic and its limits set neighbour against neighbour'), 'A spell cast here did harm, and neighbours fell out over magic and where its limits should be'],
  // the Uprising, the Tyranny, the Wild Magic: today first, the event inside it
  [whole('The matter of (.+?), over which the common people rose against their rulers, has never been fully settled'), 'The common people rose against their rulers over $1, and the matter has never been fully settled'],
  [whole('The commons and the ruling powers still do not trust each other after a revolt over (.+?)'), 'A revolt over $1 set the common people against the ruling powers, and the two have not trusted each other since'],
  [whole('The (settlement|thorp|hamlet|village|town|city|metropolis) has been careful about its rulers since the season when one person took power by (.+?) and did as they pleased'), 'One person took power by $2 and did as they pleased, and the $1 has been careful about its rulers since'],
  [whole('There are still traces of the magic that broke loose over (.+?) and the people who lived there'), 'Magic broke loose over $1 and the people who lived there, and there are still traces of it'],
  // the Succession Crisis, the Debt Crisis: the time before it
  [whole('Rivals were getting ready to take over from a leader in poor health'), 'Rivals fought over who should take over from a leader in poor health'],
  [whole('The ruler of the time was ageing or ill, and several people hoped to come next'), 'The ruler of the time was ageing or ill, and several people fought over who should come next'],
  [whole('More than one person expected to inherit when the ruler fell ill'), 'When the ruler fell ill, more than one person claimed the right to come next'],
  [whole('The settlement owed a heavy debt to an outside power, which was preparing to collect'), 'The settlement owed a heavy debt to an outside power, which came to collect it'],
  [whole('The settlement owed a significant debt to an external power that was preparing to collect'), 'The settlement owed a heavy debt to an outside power, which came to collect it'],
  // the Mandate: "the current authority" of another day
  [whole('The right of the current authority to rule was openly and widely questioned, and no one could agree on who, if anyone, held a legitimate claim'), 'People openly questioned the right of those then in charge to rule, and could not agree on who had a better one'],
]);

/** A telling that counts a generation from the event, said without it while none has passed. */
export const FOR_A_GENERATION = / for a generation(?=\.?$)/;
