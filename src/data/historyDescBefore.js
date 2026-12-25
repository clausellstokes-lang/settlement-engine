/**
 * data/historyDescBefore.js: THE PAST EVENTS' SENTENCES AS THEY STOOD BEFORE THE WORDING PASS OF 2026-12-25, by the event's kind.
 * A settlement saved before it holds them. FOR A LOOKUP ALONE, never for a print or a draw: whatever finds a past event by its words
 * (historyData.js :: ownEventPlace, ownEventDuration; domain/display/historyShown.js) reads them beside today's lines, and what it prints
 * is always today's. The list only stands still: a new event never adds to it.
 * @type {Readonly<Record<string, readonly string[]>>}
 */
export const HISTORY_DESC_BEFORE = Object.freeze({
  succession_crisis: Object.freeze([
    "The ruler of the time was ageing or ill, and potential heirs jockeyed for position",
    "The one who led was failing in health, and rivals manoeuvred quietly to take that place",
    "As the ailing ruler declined, several would-be heirs positioned themselves to inherit",
  ]),
  economic_disparity: Object.freeze([
    "A widening gulf between the well-off and the working poor breeds lasting resentment",
    "The merchant class prospers while common labourers fall behind, and the bitterness spreads",
  ]),
  religious_tension: Object.freeze([
    "Different faiths or interpretations competed for influence and converts",
    "Rival faiths and doctrines contended for followers and standing in the community",
    "Competing creeds vied for converts, each seeking to outweigh the others",
  ]),
  guild_conflict: Object.freeze([
    "Competing guilds struggled for control of the market and a voice in local politics",
    "Established and upstart guilds fought over trade and the influence that came with it",
  ]),
  external_threat: Object.freeze([
    "News of approaching danger divided the community on how to respond",
    "Word of a gathering threat split the settlement over whether to fight, treat, or flee",
    "An approaching danger set the community against itself over the right response",
  ]),
  resource_scarcity: Object.freeze([
    "Scarcity of a critical good drove some to hoard it and others to gouge on the price",
  ]),
  crime_wave: Object.freeze([
    "A surge in criminal activity overwhelmed the authorities; vigilantes began to form",
    "A wave of crime outpaced the guards, and citizens started taking justice into their own hands",
    "Lawlessness rose faster than the authorities could answer, and vigilante bands emerged",
    "A surge in criminal activity went on openly, and there was no one with the standing to stop it",
  ]),
  magical_controversy: Object.freeze([
    "Debate over the role and regulation of magic divided the community",
    "The question of how far magic should be permitted or controlled split the settlement",
    "Argument over the place of magic and its limits set neighbour against neighbour",
  ]),
  generational_divide: Object.freeze([
    "Established custom and new thinking pull the generations into open conflict",
    "The old defend tradition while the young press for change, and the two will not meet",
  ]),
  corruption_scandal: Object.freeze([
    "Evidence of official corruption has surfaced but powerful figures resist investigation",
    "Proof of official graft has come to light, and the implicated are blocking any inquiry",
  ]),
  outside_debt: Object.freeze([
    "The settlement owed a significant debt to an external power that was preparing to collect",
    "A large debt to an outside power came due, and the creditor was moving to enforce it",
    "The settlement had borrowed heavily from a foreign power now ready to call the debt in",
  ]),
  occupation_legacy: Object.freeze([
    "A previous occupation ended, but collaborators and resisters continued to live side by side, their history unresolved",
    "An occupation had ended years before, yet those who collaborated and those who resisted still lived as neighbours, the reckoning never made",
    "When the occupiers left, they left behind a town of former collaborators and former resisters, none of it ever settled",
  ]),
  infiltration_fear: Object.freeze([
    "Rumours (some true) of enemy agents within the settlement caused suspicion and denunciations",
    "Talk of enemy agents in the settlement, some of it true, spread suspicion and turned neighbours to informing on one another",
    "Fear of hidden infiltrators (not always unfounded) bred denunciations and a climate of mistrust",
  ]),
  disputed_land: Object.freeze([
    "A land claim from an old charter contradicts current occupation, with both sides legally plausible",
    "A forgotten charter and the present occupation contradict each other, each side with law on its side",
  ]),
  population_friction: Object.freeze([
    "A recently arrived group and the established population fell into sustained, low-level conflict",
    "Newcomers and long-settled residents settled into a slow, grinding antagonism that never quite boiled over",
    "A newly arrived community and the old population fell into steady friction, rarely violent and never resolved",
  ]),
  leadership_vacuum: Object.freeze([
    "The last strong leader died or left, and no one has yet consolidated their position",
    "The last capable leader was gone, and no successor had managed to take firm hold of power",
    "With the strong hand that once ruled removed, rival figures circled and none prevailed",
  ]),
  market_crash: Object.freeze([
    "A speculative frenzy in {resource} and property collapsed almost overnight, ruining fortunes and hardening class resentment for a generation",
    "A boom in {resource} and property that everyone had bet on gave way in a matter of days, wiping out fortunes and leaving a resentment between the classes that outlasted those who caused it",
    "The speculative fever in {resource} and land broke without warning, and the ruin it left behind soured relations between the classes for a generation",
  ]),
  trade_collapse: Object.freeze([
    "The {route_type} trade the settlement was built upon failed, and the wealth it once carried drained away within a few hard years",
    "The {route_type} trade that had made the settlement what it was collapsed, and the prosperity it once brought bled away over a handful of lean years",
    "When the {route_type} trade the town depended on failed, the wealth that had flowed through it dried up faster than anyone was prepared for",
  ]),
  great_fire: Object.freeze([
    "A fire out of {location} spread through {building_type} across entire districts before anyone could bring it under control",
    "Beginning in {location}, the blaze took {building_type} street by street until whole quarters were gone",
  ]),
  plague_years: Object.freeze([
    "A sickness moved through the settlement for {duration} seasons, thinning families and testing every institution to its limit",
    "For {duration} seasons a sickness worked through the settlement, emptying households and straining every institution past what it was built to bear",
    "The pestilence lingered {duration} seasons, thinning the families it reached and pushing every institution to the edge of what it could bear",
  ]),
  great_flood: Object.freeze([
    "Waters rose with little warning and reshaped {location}, drowning livelihoods and redrawing who owned what",
    "The water came up with almost no warning and remade {location}, drowning livelihoods and unsettling every question of who owned what",
    "A flood rose fast across {location}, carrying off livelihoods and leaving the ownership of half the ground in doubt",
  ]),
  heresy_trial: Object.freeze([
    "An accusation of heresy against a prominent figure split the faithful and drew in the secular authorities on both sides",
    "A charge of heresy laid against a well-known figure divided the faithful and pulled the secular powers in on either side of it",
  ]),
  pilgrimage_surge: Object.freeze([
    "A claimed miracle or relic drew pilgrims in numbers the settlement was never built to hold, and the flood of coin and strangers changed it for good",
    "Word of a miracle brought pilgrims in numbers the settlement had never been meant to hold, and the coin and strangers that came with them left it permanently altered",
    "A reputed relic drew more pilgrims than the town could house, and the money and outsiders they carried in changed the place beyond return",
  ]),
  popular_uprising: Object.freeze([
    "The common people rose against the ruling powers over {demands}, and the settlement has never entirely closed the account",
    "The common people took up against those who ruled them over {demands}, and the reckoning it began has never been fully closed",
    "A revolt over {demands} set the commons against the ruling powers, and the account it opened is still not settled",
  ]),
  tyranny: Object.freeze([
    "A single figure seized power through {method} and ruled without check for a time, and the memory still shapes who is trusted with authority",
    "One figure took power by {method} and held it unchecked for a season, and the memory still governs who the town will trust with authority",
    "Through {method}, a single ruler seized control and answered to no one for a time, and that experience still colours how power is granted here",
  ]),
  wild_magic: Object.freeze([
    "An uncontrolled surge of magic left its mark on {quarter} and on the people who were there, and the effects have never fully faded",
    "A surge of magic no one could contain marked {quarter} and everyone caught in it, and what it did has never entirely worn away",
    "Magic broke loose over {quarter} and the people who lived there, and the traces it left have lingered ever since",
  ]),
  legitimacy_crisis: Object.freeze([
    "The standing authority found its right to rule challenged in the open, with no agreement on who, if anyone, could claim a legitimate title",
    "Few would grant that the sitting authority had any real right to power, and none could say who did",
  ]),
  demographic_pressure: Object.freeze([
    "Newcomers kept arriving faster than the settlement could find them roofs and work, and ordinary life changed around them",
    "The settlement took in more people than it could house or employ, and the strain showed in every crowded street",
  ]),
  trade_dispute: Object.freeze([
    "A dispute over the terms of trade with a partner settlement soured into something that touched every merchant and every purse in town",
    "A quarrel over the terms of trade with a neighbouring settlement grew until it reached every merchant and every purse in town",
    "What began as a disagreement over trade with a partner town spread until no merchant or buyer in the market was untouched by it",
  ]),
});
