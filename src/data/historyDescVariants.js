/**
 * historyDescVariants.js — CONTENT-GT-FINAL lane (Charge 1): extra description
 * variants for the HISTORICAL_EVENTS_DATA catalog (historyData.js), keyed by event
 * `type`. These are the NON-canonical variants ONLY; each template's own catalog
 * `description` stays the canonical index-0 entry. generateEventNarrative selects among
 * [canonicalDescription, ...variants] with a pure fnv hash of a stable per-event seed
 * (`${ctx._seed}::histEvent::${i}::${type}`) — ZERO rng draws (kernel/proseHash.pickVariant,
 * canonical-at-zero), so the settlement's forked step-stream is byte-identical and no
 * structural field moves. A falsy seed (or a type with no variants) keeps the canonical
 * description unchanged.
 *
 * Substitution-token parity is verified against generateEventNarrative.defaultTokens:
 * every {resource}/{route_type}/{location}/{building_type}/{duration}/{demands}/{method}/
 * {quarter} a variant uses is resolved there, and no variant uses a token twice (String
 * .replace substitutes only the first occurrence). The 58 variants (2 per type) are the
 * banked authored corpus, in the approved dry-literary register (a fact + its complication).
 */
/** The crime wave as a small place tells it, where no watch or court stands to be overwhelmed (`historyGenerator.js`, the hidden house's wave). */
export const SMALL_PLACE_CRIME_WAVE = 'Crime went on openly, since nobody had the standing to stop it';

export const HISTORY_DESC_VARIANTS = Object.freeze({
  "succession_crisis": [
    "Rivals were getting ready to take over from a leader in poor health",
    "More than one person expected to inherit when the ruler fell ill",
  ],
  "economic_disparity": [
    "Rich and poor have grown further apart here, and the poor resent it",
    "Common labourers are bitter that the merchants prosper while they fall behind",
  ],
  "religious_tension": [
    "Rival faiths competed here for followers and a better standing",
    "Each of the faiths here was trying to win people over from the others",
  ],
  "guild_conflict": [
    "Each guild wanted the market for itself and a voice in local politics",
    "The old guilds and the new ones fought over trade and the influence it brought",
  ],
  "external_threat": [
    "When word came of an enemy, people could not agree whether to fight, make terms or leave",
    "People quarrelled over how to meet the danger that was on its way",
  ],
  "resource_scarcity": [
    "A vital resource ran short, and hoarding and inflated prices followed",
    "Something everyone needed was scarce, so some people hoarded it and others overcharged for it",
  ],
  "crime_wave": [
    "The guards could not keep up with the crime, so people started handing out punishments themselves",
    "Bands of vigilantes formed when crime got out of hand",
  ],
  "magical_controversy": [
    "How much magic should be allowed became the great argument here, and neighbours took sides",
    "Neighbours fell out over magic and where its limits should be",
  ],
  "generational_divide": [
    "Old and young are quarrelling openly about how things should be done",
    "The old want things left as they are, the young want changes, and neither side will listen",
  ],
  "corruption_scandal": [
    "There is proof that officials took bribes, and the ones named are blocking any inquiry",
    "Corruption among officials has been exposed, but those in power are stifling the investigation",
  ],
  "outside_debt": [
    "An outside power began to press for payment of a large debt that had fallen due",
    "The settlement had borrowed heavily from a foreign power, which wanted its money back",
  ],
  "occupation_legacy": [
    "Years after an occupation had ended, those who had collaborated and those who had resisted still lived as neighbours",
    "The occupiers left, and the people who had helped them still had to live beside the people who had fought them",
  ],
  "infiltration_fear": [
    "Neighbours began to inform on one another over talk, some of it true, of enemy agents in the settlement",
    "People were afraid of infiltrators, sometimes with reason, and started denouncing each other",
  ],
  "disputed_land": [
    "An old charter grants land to one party that another now holds, and neither claim is easily dismissed",
    "The people who hold the land now are not the ones a forgotten charter names, and each side has some law to point to",
  ],
  "population_friction": [
    "Newcomers and long-settled residents disliked each other for years without coming to blows",
    "There was steady friction between the newcomers and the old population, though it was rarely violent",
  ],
  "leadership_vacuum": [
    "Nobody had managed to take firm hold of power since the last capable leader was gone",
    "None of the rivals could win the place that a strong leader had left empty",
  ],
  "market_crash": [
    "Everyone had bet on {resource} and property, so when prices fell within days fortunes were lost and rich and poor fell out for good",
    "When the speculation in {resource} and land ended without warning, it ruined many people and set rich and poor against each other for a generation",
  ],
  "trade_collapse": [
    "The {route_type} trade had made the settlement rich, but within a few lean years of its collapse the money was gone",
    "When the {route_type} trade the town depended on failed, the money was gone sooner than anyone expected",
  ],
  "great_fire": [
    "Whole districts burned when a fire in {location} spread through {building_type} and could not be stopped in time",
    "The fire began in {location} and took {building_type} street by street until whole quarters were gone",
  ],
  "plague_years": [
    "A sickness went from house to house for {duration} seasons and left many of them empty",
    "The sickness lingered {duration} seasons and took someone from most of the families it reached",
  ],
  "great_flood": [
    "The water came up over {location} with almost no warning. Many people lost their living and some their claim to the land",
    "After a flood rose fast across {location} and ruined many households, nobody was sure who owned half the ground",
  ],
  "heresy_trial": [
    "First the faithful and then the secular powers took sides when a well-known figure was charged with heresy",
    "When a prominent believer was accused of heresy, the congregation split and the temporal authorities took sides in the quarrel",
  ],
  "pilgrimage_surge": [
    "Word of a miracle brought far more pilgrims than the settlement could house, and their coin made it a different place",
    "After a relic drew more pilgrims than the town could house, the money and the outsiders that came with them changed how people here live",
  ],
  "popular_uprising": [
    "The matter of {demands}, over which the common people rose against their rulers, has never been fully settled",
    "The commons and the ruling powers still do not trust each other after a revolt over {demands}",
  ],
  "tyranny": [
    "The town has been careful about its rulers since the season when one person took power by {method} and did as they pleased",
    "Through {method}, a single ruler took control and answered to nobody for a time, and people here are still slow to give anyone power",
  ],
  "wild_magic": [
    "A surge of magic that nobody could contain came down on {quarter} and everyone in it, and what it did has not worn off",
    "There are still traces of the magic that broke loose over {quarter} and the people who lived there",
  ],
  "legitimacy_crisis": [
    "People said openly that those in charge had no right to rule, but could not agree on who had",
    "Few accepted the claim of those in charge, though nobody had a better one",
  ],
  "demographic_pressure": [
    "Newcomers kept arriving faster than the settlement could find them roofs and work",
    "Every house was crowded after the settlement took in more people than it could find room or work for",
  ],
  "trade_dispute": [
    "Everybody in town, merchant or not, ended up out of pocket over a quarrel with a neighbouring settlement about the terms of trade",
    "A disagreement over trade with a partner town spread until everyone who bought or sold in the market felt it",
  ],
});
