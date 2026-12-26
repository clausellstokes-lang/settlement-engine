/**
 * power/settlementNarrative.js — settlement-level power narratives:
 * succession/tension prose (genSuccessionNarr) and the salient-relationship
 * rumour (genRelNarrative), with their STRESS_FLAVOR / STRESS_RUMORS tables.
 */
import { random as _rng } from '../../kernel/rngContext.js';
import { pickRandom2, random01 } from '../helpers.js';
import { sameWork, workKnown } from '../../data/people/workOf.js'; // BAR2-PEOPLE-2 (PP3b): one work, not one category
import { powerNameAfterArticle, powerNameWithArticle, powerPossessive } from '../../domain/display/powerSentenceName.js'; // NAMES-1 (CN1, the seventh chair's ruling of 2026-11-20, vetoable by the owner): a power in a sentence takes its article; on the blank line, so no cited line moves
// STRESS_FLAVOR
export const STRESS_FLAVOR = {
  under_siege: ['debtor_creditor', 'enemy', 'patron_client'],
  famine: ['debtor_creditor', 'patron_client', 'political'],
  occupied: ['ally', 'debtor_creditor', 'enemy'],
  politically_fractured: ['enemy', 'rival', 'political'],
  indebted: ['debtor_creditor', 'patron_client'],
  recently_betrayed: ['ally', 'patron_client', 'enemy'],
  infiltrated: ['ally', 'patron_client'],
  plague_onset: ['patron_client', 'debtor_creditor'],
  succession_void: ['rival', 'enemy', 'political'],
  monster_pressure: ['patron_client', 'debtor_creditor'],
  insurgency: ['enemy', 'political', 'rival'],
  mass_migration: ['patron_client', 'debtor_creditor', 'ally'],
  wartime: ['enemy', 'ally', 'patron_client'],
  religious_conversion: ['rival', 'political', 'patron_client'],
  slave_revolt: ['enemy', 'rival', 'debtor_creditor'],
};

// STRESS_RUMORS — each renders a rumour phrasing from a relationship object
// {colour} (CENSUS-2e, R-R; ledger docs/census/declarations/STRESS_RUMORS.json): the fixed words presume
// only the two NPCs the key supplies, and the `tension` slot is upstream relationship prose, declared there.
// THE TIE IS DIRECTED (PEOPLE-4 TIES, R-P7; people/ties.js): `npc1Name` is the `from` end's name and leads every
// phrasing, `npc2Name` the `to` end's — the existing templates, the direction choosing who leads (M-4).
// W3 POW (the owner's style law of 2026-11-07; STYLE-AUDIT #58/#59/#190): rumours [0] and [1] print the tie's own
// detail alone (the frames "connected by something neither discusses openly", "more complicated than their public
// roles suggest" said nothing); [2] glosses the archetype LABEL (people/ties.js :: typeName, npcData's labels) in
// plain words in place of the lower-cased label. An unknown label reads "are closely tied".
const TIE_GLOSS = Object.freeze({
  'Commercial Complicity': 'are partners in a trade neither would want looked at',
  'Protection Arrangement': 'are bound by a protection deal',
  'Corrupt Arrangement': 'are in a crooked arrangement together',
  'Active Suppression': 'are at open odds, one working to shut the other down',
  'Security Contract': 'are bound by a contract for protection',
  'Sacred Commission': 'are bound by work done for the faith',
  'Institutional Cover': 'are tied together, one giving the other cover',
  'Arcane Supplier': 'are tied by a trade in magical goods',
  'Financial Dependence': 'are tied by money, one depending on the other',
  'Jurisdictional Tension': 'are at odds over who has the say',
  'Professional Rivalry': 'are rivals in the same line of work',
  'Mentor and Successor': 'are teacher and pupil',
  'Mutual Leverage': 'each hold something over the other',
  'Pragmatic Alliance': 'are allies of convenience',
  'Genuine Respect': 'have real respect for each other',
  'Outstanding Debt': 'are tied by a debt not yet paid',
  'Family Complication': 'are family, which complicates things',
  'Unresolved History': 'share a past neither has put behind them',
});
// BAR2-PEOPLE-2 (PP3b, the chair's ruling of 2026-11-15, vetoable by the owner): a gloss that claims a PRESENT SHARED
// TRADE takes its twin where the tie's two cards share none (`data/people/workOf.js :: sameWork`), read off the town's own cards; the rumour's draw is unchanged.
const TIE_GLOSS_NO_SHARED_TRADE = Object.freeze({
  'Professional Rivalry': 'are rivals, and neither gives the other ground',
});
/** @param {any} rel @param {Map<unknown, any> | undefined} cards @returns {string} */
const tieGlossOf = (rel, cards) => {
  const twin = TIE_GLOSS_NO_SHARED_TRADE[rel.typeName];
  const a = cards?.get(rel.from), b = cards?.get(rel.to);
  if (twin && workKnown(a) && workKnown(b) && !sameWork(a, b)) return twin;
  return TIE_GLOSS[rel.typeName] || 'are closely tied';
};
const STRESS_RUMORS = [
  (rel) => {
    var detail;
    return `${((detail = rel.description.split('—')[1]) == null ? void 0 : detail.trim()) || rel.tension}`;
  },
  (rel) => `${rel.tension}`,
  (rel, cards) => {
    return `${rel.npc1Name} and ${rel.npc2Name} ${tieGlossOf(rel, cards)}. ${rel.tension}`;
  },
  (rel) => rel.tension,
];

// resolvePartyPair — resolve two party display names (with fallbacks), then
// dedupe: upstream, topFaction falls back to govFaction and the governing
// faction is often also the most powerful, so both slots can resolve to the
// same name ("Corrupt Council and Corrupt Council"). Returns [first, null]
// when only one distinct party exists so callers can switch to a
// single-party phrasing.
const resolvePartyPair = (a, fallbackA, b, fallbackB) => {
  const first = a || fallbackA;
  const second = b || fallbackB;
  const samePlace = (first || '').trim().toLowerCase() === (second || '').trim().toLowerCase();
  return samePlace ? [first, null] : [first, second];
};

// Values such as "the town council" are intentionally lower-case when used
// mid-sentence elsewhere. Capitalise only at the interpolation sites that open
// a new sentence, preserving the canonical display name in every other context.
const sentenceStart = value => {
  const text = String(value || '').trim();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : text;
};

// genSuccessionNarr — build a list of narrative sentences from a settlement
// context object `ctx`, each gated on a tension/state condition.
export const genSuccessionNarr = (ctx) => {
  // THE GRID'S LAW: `seatPower` is the name of the power in the seat; where it is also the strongest, the government and the
  // power are ONE party, whatever their two names, and no line sets the one against the other
  const pairOf = ctx.seatPower && ctx.seatPower === ctx.topFaction ? (/** @type {any} */ a, /** @type {any} */ fallback) => [a || fallback, null] : resolvePartyPair;
  var issueMessage, stabilityUnstable, stabilityFractured, stabilityVolatile; ctx = { ...ctx, topFaction: ctx.topFaction ? powerNameWithArticle(ctx.topFaction) : ctx.topFaction, govFaction: ctx.govFaction ? powerNameWithArticle(ctx.govFaction) : ctx.govFaction }; // NAMES-1 (CN1): the two powers with their article ("the Corrupt Council"), lower-case, `sentenceStart` capitalising one that opens a sentence; the tier's own wording ("the town council") reads as before; read once, so the pair's dedup below compares them alike
  const narratives = [];
  if (ctx.topTension === 'succession_crisis')
    narratives.push(
      `Who will rule ${ctx.name} next is in dispute, and a candidate backed by ${ctx.topFaction || 'the dominant power'} is already waiting.`
    );
  if (ctx.topTension === 'corruption_scandal')
    narratives.push(
      `Proof of corruption in ${ctx.govFaction || 'the council'} has come out, and ${ctx.topNPCName ? ctx.topNPCName + ', the ' + ctx.topNPCRole + ',' : 'the most senior official'} is expected to deal with it while being part of it.`
    );
  if (ctx.topTension === 'outside_debt')
    narratives.push(
      `${ctx.name} owes money, and it shows in what its leaders decide. The creditor has not called the debt in yet, but is choosing the moment.`
    );
  if (ctx.topTension === 'infiltration_fear')
    narratives.push(
      `Talk of enemy agents has ${ctx.name} suspicious of everyone, and at least one power is using the fear for its own ends.`
    );
  if (!ctx.isViable && ctx.viabilityIssues?.length > 0)
    narratives.push(
      `${ctx.name} has a problem that its leaders have not dealt with yet (${((issueMessage = ctx.viabilityIssues[0].message) == null ? void 0 : issueMessage.toLowerCase()) || 'an economic vulnerability'}).`
    );
  if (ctx.hasNeighborConflict && ctx.neighbor)
    narratives.push(
      `Relations with ${ctx.neighbor} are so bad that ${ctx.name}'s ${ctx.topNPCRole || 'leadership'} weighs every decision against the cost of a conflict.`
    );
  if (ctx.prosperity === 'Wealthy' || ctx.prosperity === 'Thriving')
    narratives.push(
      `There is money in ${ctx.name}, and people quarrel over who controls it. ${sentenceStart(ctx.topFaction || 'The dominant power')} got the most of it and would like more.`
    );
  if (ctx.prosperity === 'Poor') {
    const [costGov, costTop] = pairOf(
      ctx.govFaction, 'the council', ctx.topFaction, 'the merchant class'
    );
    narratives.push(
      costTop
        ? `${ctx.name} is poor, and ${costGov} and ${costTop} quarrel over who goes without.`
        : `${ctx.name} is poor; ${costGov} decides who goes without, and is resented for it.`
    );
  }
  if (ctx.commodity && ctx.isCrossroads)
    narratives.push(
      `${ctx.name} sits where trade roads cross, and they carry its ${ctx.commodity} in both directions. Whoever sets the toll controls the settlement's money, which is not lost on ${ctx.topFaction || 'the guilds'}.`
    );
  if (ctx.commodity && ctx.isPort)
    narratives.push(
      `${ctx.name}'s port handles more ${ctx.commodity} than the official records show, and the difference goes untaxed with the knowledge of ${ctx.topFaction || 'the merchant class'} and the guard.`
    );
  if (
    ((stabilityUnstable = ctx.stability) != null && stabilityUnstable.includes('Unstable')) ||
    ((stabilityFractured = ctx.stability) != null && stabilityFractured.includes('Fractured')) ||
    ((stabilityVolatile = ctx.stability) != null && stabilityVolatile.includes('Volatile'))
  )
  {
    const [contestTop, contestGov] = pairOf(
      ctx.topFaction, 'the dominant power', ctx.govFaction, 'the council'
    );
    narratives.push(
      contestGov
        ? `${sentenceStart(contestTop)} and ${contestGov} are at odds in ${ctx.name}, more than they let outsiders see.`
        : `The ${powerPossessive(powerNameAfterArticle(contestTop))} hold on ${ctx.name} is weaker than it looks from outside.` // NAMES-1 (CN1): the possessive of the article form
    );
  }
  if (ctx.topTension === 'economic_disparity') {
    const [surplusTop, surplusGov] = pairOf(
      ctx.topFaction, 'the merchant class', ctx.govFaction, 'the council'
    );
    narratives.push(
      surplusGov
        ? `The rich and the poor of ${ctx.name} live different lives now. The surplus stays with ${surplusTop}, and ${surplusGov} cannot or will not have it shared. People resent this in good seasons too.`
        : `The rich and the poor of ${ctx.name} live different lives now. The surplus stays with ${surplusTop}, who will not share it, and people resent this in good seasons too.`
    );
  }
  if (ctx.topTension === 'religious_tension')
    narratives.push(
      `Two versions of the faith compete in ${ctx.name}. Each calls itself the true one, and each has somebody powerful behind it. ${sentenceStart(ctx.govFaction || 'The council')} will not take sides, and both resent that.`
    );
  if (ctx.topTension === 'guild_conflict')
    narratives.push(
      `The guild dispute in ${ctx.name} is about who gets into the market, whatever is said of craft standards. ${sentenceStart(ctx.topFaction || 'The dominant guild')} had the upper hand for so long that the challengers no longer play by guild rules.`
    );
  if (ctx.topTension === 'external_threat' && ctx.neighbor)
    narratives.push(
      `${ctx.name} is watching ${ctx.neighbor} and does not like what it sees. ${sentenceStart(ctx.govFaction || 'The council')} and ${ctx.milForce || 'the garrison'} disagree about what to do, and no longer hide it.`
    );
  if (ctx.topTension === 'external_threat' && !ctx.neighbor)
    narratives.push(
      `Trouble is coming to ${ctx.name}, and most people do not know it yet. ${sentenceStart(ctx.topNPCName || 'The most senior figure')} knows, and has told nobody.`
    );
  if (ctx.topTension === 'resource_scarcity' && ctx.commodity) {
    const [numbersTop, numbersGov] = pairOf(
      ctx.topFaction, 'The merchant class', ctx.govFaction, 'The council'
    );
    narratives.push(
      numbersGov
        ? `The supply of ${ctx.commodity} in ${ctx.name} is smaller than people are told. ${sentenceStart(numbersTop)} could give the real figure. ${sentenceStart(numbersGov)} got a different one.`
        : `The supply of ${ctx.commodity} in ${ctx.name} is smaller than people are told. ${sentenceStart(numbersTop)} could give the real figure and will not.`
    );
  }
  if (ctx.topTension === 'resource_scarcity' && !ctx.commodity)
    narratives.push(
      `${ctx.name} is running short of something it needs, and ${ctx.govFaction || 'the council'} decides who gets what is left.`
    );
  if (ctx.topTension === 'crime_wave')
    narratives.push(
      `There is more crime in ${ctx.name} than ${ctx.milForce || 'the guard'} can deal with. It is up to ${ctx.govFaction || 'the council'} whether to bring in more force, negotiate or find a scapegoat, and somebody powerful would gain from each.`
    );
  if (ctx.topTension === 'magical_controversy')
    narratives.push(
      `A recent piece of magic has divided ${ctx.name}. ${sentenceStart(ctx.govFaction || 'The council')} is being pushed to ban or license it, by people who cannot agree which.`
    );
  if (ctx.topTension === 'generational_divide')
    narratives.push(
      `In ${ctx.name} the old say the young have no respect, and the young say the old keep everything for themselves.`
    );
  if (ctx.topTension === 'occupation_legacy')
    narratives.push(
      ((ctx) => `Officially the occupation of ${ctx.name} is over and dealt with. Collaborators and resisters still share the streets, the market and the same ${ctx.govFaction || 'council'}.`)({ ...ctx, govFaction: ctx.govFaction && `rule under ${ctx.govFaction}` }) // NAMES-2 (CN1): the value carries the power with its article ("the same rule under the Elder Council"; a tier's wording, "under the village elders"), so the banked line reads as it did
    );
  if (ctx.topTension === 'disputed_land')
    narratives.push(
      `An old land dispute in ${ctx.name} has flared up again. ${sentenceStart(ctx.govFaction || 'The council')} keeps putting off a ruling, because whichever side loses will hold it against them.`
    );
  if (ctx.topTension === 'population_friction')
    narratives.push(
      `${ctx.name} is not the place it was a few years ago, and ${ctx.govFaction || 'the council'} still governs as if it were.`
    );
  if (ctx.topTension === 'leadership_vacuum')
    narratives.push(
      `Nobody has really led ${ctx.name} since the last strong leader went. Its leaders still meet, but anything that matters is put off or settled privately by ${ctx.topFaction || 'the power with the most to gain'}.`
    );
  narratives.push(
    `${ctx.topNPCName ? sentenceStart(ctx.topNPCName) + ', the ' + ctx.topNPCRole + ',' : 'The most senior figure'} knows something about ${ctx.name} that nobody else does, and is keeping it quiet.`
  );
  return narratives;
};

/** A tie's two ends, unordered (its card ids; a tie without ids by its two names). @param {any} rel @returns {string} */
const tiePairKey = (rel) => [String(rel?.from ?? rel?.npc1Name ?? ''), String(rel?.to ?? rel?.npc2Name ?? '')].sort().join('\u0000');

/** How much each place in a power counts for how much its holder matters in the town. */
const PLACE_COUNTS = Object.freeze({ 1: 1, 2: 0.6, 3: 0.4 });

/**
 * How much each person matters in the town, 0 to 1: the best of their open places, weighed by its power's figure against the
 * strongest power's. @param {any} settlement @param {Map<unknown, any>} cards the people by id @returns {(id: unknown) => number}
 */
function mattersIn(settlement, cards) {
  const powers = Array.isArray(settlement.powerStructure?.factions) ? settlement.powerStructure.factions : [];
  const figures = new Map(powers.map((f) => [String(f?.faction ?? ''), Number(f?.power) || 0]));
  const most = Math.max(1, ...figures.values());
  const open = (/** @type {unknown} */ id) => (cards.get(id)?.memberships || []).filter((/** @type {any} */ m) => m?.veiled !== true);
  return (id) => Math.max(0, ...open(id).map((/** @type {any} */ m) => (PLACE_COUNTS[m?.rank] ?? 0) * (figures.get(String(m?.power)) ?? 0) / most));
}

/**
 * Picks one tie of the town and tells it as a rumour. THE NOTABLE CONNECTION is the tie of the people who matter most, and a town
 * with an open tie always has one; what suits the crisis, and then the lot, only part near equals. The pressure line's caller
 * (`notable` false) keeps the older pick, by the crisis and the lot, and may get none.
 * @param {any} input the settlement, its people and ties @param {boolean} [notable] @returns {any}
 */
export const genRelNarrative = (input, notable = true) => {
  var firstStress, topScored;
  const { relationships = [], stress, config: _config = {} } = input;
  if (!relationships.length || (random01(0.4) && !notable)) return null;
  const cards = new Map((Array.isArray(input.npcs) ? input.npcs : []).map((n) => [n?.id, n]));
  const matters = mattersIn(input, cards);
  const primaryStressType =
      ((firstStress = (stress ? (Array.isArray(stress) ? stress : [stress]) : [])[0]) == null
        ? void 0
        : firstStress.type) || null,
    flavorTypes = primaryStressType ? STRESS_FLAVOR[primaryStressType] || [] : [],
    scored = relationships.map((rel) => {
      const lot = _rng(), suits = flavorTypes.includes(rel.type);
      const score = notable
        ? matters(rel.from) + matters(rel.to) + (suits ? 0.1 : 0) + (rel.flagDriven ? 0.05 : 0) + lot * 0.01
        : lot * 0.5 + (suits ? 2 : 0) + (rel.flagDriven ? 1 : 0) + (rel.tension && rel.tension.length > 30 ? 0.5 : 0);
      return {
        r: rel,
        score,
      };
    });
  scored.sort((a, b) => b.score - a.score);
  // BIRTH-1 D2 (the tenth chair's PRERELEASE-LIST D2): THE PROMINENT TIE IS NEVER A COVERT ONE. A handler tie
  // (`covert: true`, people/ties.js :: drawTies) is hidden DM state, and the pick's copy of its strings carries no flag,
  // so the pick is the best tie that is NOT covert and does not join the two people a covert tie joins (a pair's open tie
  // the other way still names both ends of the hidden one: V dp-hamlet-67, -76). The scores above are drawn over every
  // tie and the rumour below is drawn whatever is picked, so no draw is added, removed or moved; where no tie qualifies
  // there is no prominent tie.
  const covertPairs = new Set(relationships.filter((rel) => rel?.covert === true).map(tiePairKey));
  const topRel = (topScored = scored.find((s) => s.r?.covert !== true && !covertPairs.has(tiePairKey(s.r)) && tieHasProse(s.r) && (notable || openEnds(s.r, cards)))) == null ? void 0 : topScored.r; // CL-5c: a tie served without its sentences (an imported public town) is no candidate; no draw moves
  const rumour = pickRandom2(STRESS_RUMORS);
  if (!topRel) return null;
  const phrasing = rumour(topRel, cards);
  // the tie's `from` end leads (`npc1`), its `to` end follows (`npc2`)
  return {
    npc1: topRel.npc1Name,
    npc2: topRel.npc2Name,
    type: topRel.typeName,
    phrasing,
    full: topRel.description,
    tension: topRel.tension,
  };
};

/** CL-5c: a tie the rumour lines can read: it carries its description and its tension as text. @param {unknown} rel @returns {boolean} */
function tieHasProse(rel) {
  const r = /** @type {{ description?: unknown, tension?: unknown } | null} */ (rel && typeof rel === 'object' ? rel : null);
  return !!r && typeof r.description === 'string' && r.description !== '' && typeof r.tension === 'string' && r.tension !== '';
}

/**
 * The reader's face, for the pressing line of the Overview. No draw moves.
 * @param {{ from?: unknown, to?: unknown }} rel @param {ReadonlyMap<unknown, { institution?: { veiled?: unknown } | null } | null | undefined>} cards the people by their id
 * @returns {boolean}
 */
function openEnds(rel, cards) {
  return [rel.from, rel.to].every((id) => cards.get(id)?.institution?.veiled !== true);
}
