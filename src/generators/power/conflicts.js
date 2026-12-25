/**
 * power/conflicts.js — the standing quarrels between power factions, grounded in
 * the people at odds across them, plus the per-conflict plot-hook builder.
 *
 * HOW MANY: as ever, from the rival and enemy ties that cross two powers. WHICH PAIRS OF POWERS (the owner's word of 2026-12-25: a
 * conflict stems from people at odds, the higher ranked first): every pair of powers with people at odds, as
 * domain/people/pointPeople.js reads them, the best places at odds first. HOW GRAVE: by the places of the two at odds and their tie.
 */
import { bornNameOf } from '../../data/basePowerNames.js'; // POWER LAW 5: a base power's new name reads as its old name
import { getInstFlags, getStressFlags, pick, randInt } from '../helpers.js';
import { createGenerationWorldLaw } from '../generationContext.js';
import { nameOf } from '../../domain/rulingPower.js';
import { powerNameWithArticle } from '../../domain/display/powerSentenceName.js';
import { drawDeclared, lineText } from '../../domain/facts/drawDeclared.js';
import { fnv1a32 } from '../../kernel/proseHash.js';
import { getActiveRng } from '../../kernel/rngContext.js';
import { factsOf } from '../../domain/facts/factsOf.js';
import { BASE_ISSUES, STRESS_ISSUES, castFilled, kindsOfPower } from './conflictIssues.js';
import { guardPayOf } from '../../domain/facts/guardPay.js'; // BAR4-SAFETY (F1, SF1 b)

/**
 * BAR4-SAFETY (kind F1, REVIEW-BAR-4 C6022; the chair's SF1 (b), vetoable by the owner): the quarrel over the guard's cost
 * draws "The guard has not been paid this month" exactly as before; where the guard's pay reads paid in full
 * (`facts/guardPay.js :: guardPayOf`: the funded gate is 1), its TWIN prints IN PLACE (the same slot, no redraw): the quarrel
 * over what the guard costs, without the claim that nobody was paid (bar0-city-under_siege+famine-rand-23: "The garrison and
 * city watch are well paid and well equipped" on the same page).
 */
/** C6022's hook, read off its own row (the issue whose stakes are who pays for defence: its first hook), and its twin. */
export const UNPAID_GUARD_HOOK = String(BASE_ISSUES.find((row) => row.stakes === 'Who pays for defence')?.hooks?.[0] ?? '');
export const UNPAID_GUARD_HOOK_PAID_TWIN = String(lineText({ text: 'The guard is paid in full every month, and the other side wants to know whose purse it comes out of.', needs: ['guardPresence'] }));
// WHERE NOBODY IS PAID FOR THE WATCH (the chair's ruling of 2026-12-25; `guardPayOf` reads 'unpaid': the village's own rota, householders taking
// turns) no month's wages are owed and no tally of costs is kept, so each of the row's two hooks has a twin there, in place, no redraw. Each
// names the watch and declares it: an unpaid rota is a watch on the roster (facts/guardPay.js :: watchIsUnpaidRota), so the need holds where it prints
/** The same row's second hook: the tally of what the guard costs. */
export const GUARD_TALLY_HOOK = String(BASE_ISSUES.find((row) => row.stakes === 'Who pays for defence')?.hooks?.[1] ?? '');
export const UNPAID_GUARD_HOOK_ROTA_TWIN = String(lineText({ text: 'The householders who take turns on the watch want to be paid for it, and neither side will say who should pay.', needs: ['watch'] }));
export const GUARD_TALLY_HOOK_ROTA_TWIN = String(lineText({ text: 'The roll of who has walked the watch, and how often, does not add up.', needs: ['watch'] }));
/** A drawn hook of the quarrel over the guard's cost as the guard's pay lets it stand: itself, or its twin. @param {string} hook @param {unknown} pay */
const guardHookAsPaid = (hook, pay) => (pay === 'full' && hook === UNPAID_GUARD_HOOK ? UNPAID_GUARD_HOOK_PAID_TWIN
  : pay === 'unpaid' && hook === UNPAID_GUARD_HOOK ? UNPAID_GUARD_HOOK_ROTA_TWIN
    : pay === 'unpaid' && hook === GUARD_TALLY_HOOK ? GUARD_TALLY_HOOK_ROTA_TWIN : hook);

// buildConflictPlotHooks — the quarrel's plot hook (COHERENCE-QUARREL cure 2). One hook per
// quarrel, as the dossier prints it (the chair's ruling 3): drawn from the issue's OWN hooks and
// the flag hooks whose flag is up, without a roll — a hash of the town's seed, the two parties
// and the issue picks it, so no other draw of the birth moves. The two generic sentences (the
// neutral figure, the letter) retire to the fallback of an issue that has no hooks of its own.
//   factionA, factionB — the two opposing powers
//   conflict           — the drawn issue row (its `hooks`)
//   instFlags          — institution flags (gov power name, criminal score)
//   stressFlags        — active stress flags
//   facts              — the town's facts, for a hook that declares a thing
export const buildConflictPlotHooks = (factionA, factionB, conflict, instFlags, stressFlags, facts = null, pay = null) => {
  // ONE HASH PER QUARREL: it picks the hook and the offer's wording, so no other draw moves.
  const seedKey = `${getActiveRng()?.seed ?? ''}::${factionA.name}>${factionB.name}::${conflict?.id ?? conflict?.issue}`; // COHERENCE-POWERS-8 (#337): the issue's stable id (its text, for every issue but a reworded one)
  const seedHash = fnv1a32(seedKey);
  const flagHooks = [];
  if (stressFlags.merchantCriminalBlur)
    flagHooks.push(
      'Leading members of both powers are partners in the same business, one that skirts the law, and neither side wants that said aloud during arbitration.'
    );
  if (stressFlags.stateCrime)
    flagHooks.push(
      "One power has been using official authority to harass the other's members. It is careful to stay within the law."
    );
  // The offer has two wordings, the same thought, so one sentence does not stand in every
  // place where crime runs deep: the quarrel's hash chooses, without a roll.
  if (instFlags.criminalEffective > 55)
    flagHooks.push(
      (seedHash >>> 16) % 2 === 0
        ? 'Someone is offering to resolve the conflict "permanently" for a price. Both powers have had the offer, and neither has turned it down.'
        : 'Each side has been told, in secret, that the other can be made to go away for good. The price is the same for both.'
    );
  const own = Array.isArray(conflict?.hooks) ? conflict.hooks : [];
  if (own.length) {
    // Each hook carries its own text as its id, so the ledger counts a line, not a slot.
    // BAR2-PEOPLE (PP10): a declared hook keeps its declaration (and a twin its `twinOf`); its id is still its text
    const drawn = drawDeclared([...own, ...flagHooks].map((line) => (typeof line === 'string' ? { id: line, text: line } : { ...line, id: line.text })), {
      draw: (pool) => pool[seedHash % pool.length], facts, key: seedKey,
      poolId: 'conflicts:HOOKS', surface: 'plot_hooks', drawKind: 'H',
    });
    if (drawn.line != null) {
      const hook = String(lineText(drawn.line));
      return [guardHookAsPaid(hook, pay)]; // BAR4-SAFETY (F1, SF1 b): the twin in place, no redraw
    }
  }
  const govFacName = governmentMatchName(bornNameOf((instFlags == null ? void 0 : instFlags._govFacName) || '')), // CULTURE-TRUE 127 (127-13): the name through the one door (an old and a new government name read alike)
    isFeudal =
      govFacName.includes('Feudal') ||
      govFacName.includes('Steward') ||
      govFacName.includes('Manor') ||
      govFacName.includes('Noble') ||
      govFacName.includes('Lord'),
    isChurch =
      govFacName.includes('Church') ||
      govFacName.includes('Theocrat') ||
      govFacName.includes('Clergy') ||
      govFacName.includes('Bishop'),
    arbitrationVenue = isFeudal
      ? "the lord's next court hearing"
      : isChurch
        ? 'the next chapter assembly'
        : 'the next council session';
  return [
    // POWERS-16 (the chair's ruling (r2)): a power named in a sentence takes its prose form, from one leaf; NAMES-1 (CN1): with its article
    `A neutral figure is being pressured by both ${powerNameWithArticle(factionA.name)} and ${powerNameWithArticle(factionB.name)} to take a side before ${arbitrationVenue}.`,
    'A letter has turned up showing that someone outside both powers paid for the last clash between them.',
    ...flagHooks,
  ].slice(0, 3);
};

/**
 * A person's home power, by NAME: the power their institution gives most to (people/standing.js :: homePlaceOf, the first of the highest
 * shares), so a conflict never turns on a rank, which is laid after it; none for a card in no power. Pure.
 * @param {{ memberships?: Array<{ power?: unknown, share?: unknown }> } | null | undefined} npc
 * @returns {string | null}
 */
const homePowerOf = (npc) => {
  const home = homePlaceOf(npc);
  return home ? String(home.power) : null;
};

/** How far a printed relation puts two powers at odds (one that is not named here stands between: 1). */
const RELATION_ODDS = Object.freeze({ tense: 2, competitive: 2, symbiotic: 0, dependent: 0, subordinate: 0 });

/**
 * The pairs of POWERS a rival or enemy tie crosses, strongest first (GS-2, ODQ §934.101; the
 * people car, PEOPLE-3 HOOKS: paired over the POWERS — `powerStructure.factions` — never over the
 * NPC grouping, which PEOPLE-5 deletes). Each person's home is the power their institution gives most to
 * (`homePowerOf`); a tie whose two ends share a home, or whose end has none, grounds nothing.
 * THE POWERS AT ODDS COME FIRST: a pair whose printed relation is tense or a rivalry, then a pair with none, then a pair
 * bound together (one needs the other, or serves it). Within each, ranked by tie count, then by the powers' order on the
 * power roster, so the ranking is a pure function of the record. Pure: no draw.
 * @param {Array<{ name: string }>} powers the powers, `{ name }`, in roster order
 * @param {Array<{ type?: string, from?: unknown, to?: unknown }>} relationships
 * @param {Array<Record<string, any>>} npcs the cast
 * @param {ReadonlyArray<{ pair?: string[], type?: string }>} [relations] the printed relations between the powers
 * @returns {Array<{ factionA: { name: string }, factionB: { name: string }, ties: number }>}
 */
const crossFactionRivalPairs = (powers, relationships, npcs, relations = []) => {
  const pairOf = (/** @type {string[]} */ names) => [...names].map(String).sort().join('\u0000');
  const relationOf = new Map((relations || []).filter((row) => Array.isArray(row?.pair)).map((row) => [pairOf(row.pair), row.type]));
  const oddsOf = ({ factionA, factionB }) => RELATION_ODDS[relationOf.get(pairOf([factionA.name, factionB.name]))] ?? 1;
  const byName = new Map(powers.map((power) => [power.name, power]));
  const rank = new Map(powers.map((power, index) => [power, index]));
  const homeOf = new Map();
  for (const npc of npcs || []) {
    const home = byName.get(homePowerOf(npc));
    if (npc?.id != null && home && !homeOf.has(npc.id)) homeOf.set(npc.id, home);
  }
  const pairs = new Map();
  for (const rel of relationships || []) {
    if (!['rival', 'enemy'].includes(rel?.type)) continue;
    const a = homeOf.get(rel.from), b = homeOf.get(rel.to); // PEOPLE-4 TIES: the directed ends (R-P7)
    if (!a || !b || a === b) continue;
    const [first, second] = rank.get(a) < rank.get(b) ? [a, b] : [b, a];
    const key = `${rank.get(first)}:${rank.get(second)}`;
    const entry = pairs.get(key) || { factionA: first, factionB: second, ties: 0 };
    entry.ties += 1;
    pairs.set(key, entry);
  }
  return [...pairs.values()].sort((p, q) => oddsOf(q) - oddsOf(p) || q.ties - p.ties
    || rank.get(p.factionA) - rank.get(q.factionA)
    || rank.get(p.factionB) - rank.get(q.factionB));
};

/**
 * THE PLACES A CONFLICT IS CHOSEN BY: the people's places laid by the one sum (people/standing.js :: layPlaces) on a copy of the
 * record that holds no conflict, so that a birth, a remaking of the people and a later working of the settlement choose by one rule,
 * and the circle (the final places read the conflicts) is cut. The record and its people are not written. Draw-free.
 * @param {Record<string, any> | null | undefined} settlement @param {ReadonlyArray<Record<string, any>> | null | undefined} people @param {ReadonlyArray<Record<string, any>> | null | undefined} ties
 * @returns {Array<Record<string, any>>} copies of the people, each with their place in their powers
 */
export function placesForChoice(settlement, people, ties) {
  const copies = (Array.isArray(people) ? people : []).filter((card) => card && typeof card === 'object').map((card) => ({ ...card }));
  const powerStructure = settlement?.powerStructure ? { ...settlement.powerStructure, conflicts: [] } : settlement?.powerStructure;
  layPlaces({ ...settlement, conflicts: [], powerStructure }, copies, Array.isArray(ties) ? ties : []);
  return copies;
}

/**
 * WHICH PAIRS OF POWERS FILL THE PLACES, in order: every pair of powers with people at odds (enemies, rivals or a tense tie, one person
 * a side: domain/people/pointPeople.js :: pairsAtOdds), first by the best places at odds (the worse place of the two, then the two
 * together), then in the order the pairs were always taken in (the printed relation, the count of rival and enemy ties, the roster).
 * After them, so that the count stands as it was decided, a pair that a rival or enemy tie crosses by its people's homes while no two
 * of them stand on opposite sides. Pure: no draw.
 * @param {Array<{ name: string }>} powers in roster order @param {ReadonlyArray<Record<string, any>>} relationships
 * @param {ReadonlyArray<Record<string, any>>} placed the people with the places the choice is made by
 * @param {Array<{ factionA: { name: string }, factionB: { name: string }, ties: number }>} rivalPairs the pairs as they were always taken, in their order
 * @returns {Array<{ factionA: { name: string }, factionB: { name: string }, ties: number, best: import('../../domain/people/pointPeople.js').PairAtOdds | null, count: number }>}
 */
const pairsToFill = (powers, relationships, placed, rivalPairs) => {
  const keyOf = (/** @type {{ name: string }} */ a, /** @type {{ name: string }} */ b) => `${a.name}\u0000${b.name}`;
  const always = new Map(rivalPairs.map((pair, at) => [keyOf(pair.factionA, pair.factionB), { pair, at }]));
  const atOdds = [];
  for (let i = 0; i < powers.length; i += 1) {
    for (let j = i + 1; j < powers.length; j += 1) {
      const pairs = pairsAtOdds(placed, relationships, powers[i].name, powers[j].name);
      if (!pairs.length) continue;
      const stood = always.get(keyOf(powers[i], powers[j]));
      atOdds.push({ factionA: powers[i], factionB: powers[j], ties: stood?.pair.ties ?? 0, best: pairs[0], count: pairs.length, at: stood ? stood.at : rivalPairs.length + atOdds.length });
    }
  }
  const worse = (/** @type {{ best: { ranks: number[] } }} */ p) => Math.max(...p.best.ranks);
  const both = (/** @type {{ best: { ranks: number[] } }} */ p) => p.best.ranks[0] + p.best.ranks[1];
  atOdds.sort((p, q) => (worse(p) - worse(q)) || (both(p) - both(q)) || (p.at - q.at));
  const taken = new Set(atOdds.map((p) => keyOf(p.factionA, p.factionB)));
  return [
    ...atOdds.map(({ at: _at, ...pair }) => pair),
    ...rivalPairs.filter((pair) => !taken.has(keyOf(pair.factionA, pair.factionB))).map((pair) => ({ ...pair, best: null, count: 0 })),
  ];
};

/** The steps of a conflict's gravity, the lightest first. */
const GRAVITY = Object.freeze(['low', 'moderate', 'high']);

/**
 * HOW GRAVE A CONFLICT IS, laid when it is made (the chair's ruling of 2026-12-25): by the places of the two at odds, and the tie between
 * them speaks both ways. The places: two who lead their powers, the highest step; both among the first three, the middle; a minor figure
 * on a side, the lowest. The tie: enemies one step up, a tense tie one step down, rivals as the places say; held between the lowest and
 * the highest. So leaders who are enemies or rivals are high, leaders with a tense tie moderate; among the first three enemies high,
 * rivals moderate, a tense tie low; with a minor figure enemies moderate, else low. Nothing is counted. A pair of powers that no two
 * people stand at odds across by their places keeps the old reading (high for more than one rival or enemy tie). It then stays as it was
 * laid: whoever steps in inherits the quarrel as it stands.
 * @param {{ ties: number, best: import('../../domain/people/pointPeople.js').PairAtOdds | null }} pair @returns {string}
 */
export const gravityOf = ({ ties, best }) => {
  if (!best) return ties > 1 ? 'high' : 'moderate';
  const worse = Math.max(...best.ranks);
  const step = worse === 1 ? 2 : worse < MINOR_PLACE ? 1 : 0;
  const by = best.standing === 'enemies' ? 1 : best.standing === 'tense' ? -1 : 0;
  return GRAVITY[Math.max(0, Math.min(GRAVITY.length - 1, step + by))];
};

// generateConflicts — the standing quarrels between POWERS (GS-2, ODQ §934.101).
// HOW MANY: from the pairs of powers a rival or enemy tie crosses, as ever; a town where no such tie crosses two powers
// has no conflict row, honestly: the old pairing put adjacent tie-components against each other with no rivalry at all
// four times in ten. WHICH PAIRS: the pairs of powers with people at odds, the best places first (pairsToFill); HOW GRAVE:
// by those places (gravityOf). Draws (on the caller's stream): the count, then one issue pick per conflict.
//   placed: the people with the places the choice is made by (placesForChoice); without it, the places the people hold.
//   powers (powerStructure.factions rows), relationships, config, institutions, npcs (the cast:
//   each person's home power is read from its memberships — PEOPLE-3 HOOKS, never the grouping)
/** @param {any} c @returns {string|null} the quarrel's pair, unordered */
const pairKeyOf = (c) => (Array.isArray(c?.parties) && c.parties.length === 2 ? [...c.parties].map(String).sort().join('\u0000') : null);

/**
 * BAR3-CLOSE-SWEEP-B (2026-11-16, letter c; the chair's RG1c, vetoable by the owner): A QUARREL BETWEEN TWO POWERS DOES
 * NOT END BECAUSE THE PEOPLE WERE RE-ROLLED. A section regen's conflict list keeps every born quarrel as it is, and takes
 * its own draws only for the pairs the born list does not name, up to the cap (the born first): the draw's own ceiling
 * (`generateConflicts :: randInt(1, 3)`), read here as a local, so the tuning estate gains no named constant. A conflict names powers
 * only (`parties`, `issue`, `stakes`, `intensity`, `desc`, `plotHooks`): no person of the old cast is carried. `drawn` is
 * returned beside the list so the caller twins only the rows of the pairs the born list did not name (their rows are the
 * generator's un-twinned rows: a row is twinned only where a conflict names its pair). Pure; no draw.
 * @param {ReadonlyArray<any>} born @param {ReadonlyArray<any>} regen
 * @returns {{ conflicts: any[], drawn: any[] }}
 */
export function carryBornQuarrels(born, regen) {
  const cap = 3; // generateConflicts :: randInt(1, 3), the most quarrels one draw deals
  const kept = (Array.isArray(born) ? born : []).slice(0, cap);
  const named = new Set(kept.map(pairKeyOf).filter(Boolean));
  // TIES 1 (the owner's order of 2026-12-21, unit (c)): NO CAUSE STANDS TWICE IN A TOWN. A re-rolled quarrel whose cause
  // a born quarrel (or an earlier re-rolled one) already holds is left out; the born are kept whole, as before.
  const causes = new Set(kept.map((c) => String(c?.issue ?? '')));
  const drawn = (Array.isArray(regen) ? regen : []).filter((c) => {
    if (named.has(pairKeyOf(c)) || causes.has(String(c?.issue ?? ''))) return false;
    causes.add(String(c?.issue ?? ''));
    return true;
  }).slice(0, cap - kept.length);
  return { conflicts: [...kept, ...drawn], drawn };
}

/**
 * The powers as a quarrel reads them. @param {any} powers `powerStructure.factions` @param {any} seat the grid's law, `powerStructure.seat`
 */
export const quarrelPowersOf = (powers, seat = null) => (Array.isArray(powers) ? powers : [])
  .map((row) => ({ name: nameOf(row), category: row?.category, isGoverning: row?.isGoverning === true, ...(seat && row?.isGoverning === true ? { council: seat.way === 'council' || seat.way === 'assembly' } : {}) }))
  .filter((row) => row.name !== '');

/** The issues a town of these crises may draw, in the table's own order. @param {ReadonlyArray<string>} stressTypes */
export const issueTemplatesOf = (stressTypes) => [
  ...BASE_ISSUES,
  ...Object.keys(STRESS_ISSUES).filter((type) => stressTypes.includes(type)).flatMap((type) => STRESS_ISSUES[type]),
];

/** The flags a quarrel reads: where it is heard, a lord's court, a chapter, a council. @param {any} config @param {any} institutions @param {any} seat */
export const quarrelFlagsOf = (config, institutions, seat) => (seat
  ? { ...getInstFlags(config, institutions), _govFacName: { noble: 'Noble', religious: 'Clergy' }[seat.kind] ?? '' } : getInstFlags(config, institutions));

/**
 * THE ISSUES OPEN TO A PAIR (lifted out of `generateConflicts` by QUILLS 2, so that the forge and the ready texts ask one filter):
 * those the town's flags and its world's law allow, and of them the ones the pair's two powers can fill.
 * @param {any} factionA @param {any} factionB @param {{ issueTemplates: ReadonlyArray<any>, stressFlags: any, worldLaw: any }} town
 * @returns {{ applicableTemplates: any[], offered: ReadonlyArray<any> }}
 */
export const issuesOpenTo = (factionA, factionB, { issueTemplates, stressFlags, worldLaw }) => {
  const applicableTemplates = issueTemplates.filter((template) => {
    if (template.flag && !stressFlags[template.flag]) return false;
    if (template.requires === 'magic' && !worldLaw.magicFunctions()) {
      return false;
    }
    if (
      template.requires === 'water_trade'
      && !worldLaw.supportsMaritime()
      && !worldLaw.supportsRiverTrade()
    ) {
      return false;
    }
    return worldLaw.allowsGeneratedContent(
      `${template.issue} ${template.stakes}`,
    );
  }),
    // EVERY ISSUE DECLARES ITS CAST (COHERENCE-QUARREL cure 1): a pair is offered only the
    // issues its two powers can fill; with none, the issues that need no cast.
    kindsA = kindsOfPower(factionA),
    kindsB = kindsOfPower(factionB),
    castOpen = applicableTemplates.filter((template) => castFilled(template, kindsA, kindsB)),
    castFree = applicableTemplates.filter((template) => !template.cast.length),
    offered = castOpen.length ? castOpen : castFree.length ? castFree : applicableTemplates.length ? applicableTemplates : issueTemplates;
  return { applicableTemplates, offered };
};

/**
 * THE SENTENCE OF A QUARREL (lifted out of `generateConflicts` by R121, so that a conflict whose powers or whose cause a maker chooses
 * is told in the forge's own words). THE TOUCHED POWERS ARE NAMED (COHERENCE-QUARREL cure 3): an issue that reaches a kind of power that
 * need not be a party (the craft guilds, in a conscription quarrel) says so in one clause, naming the first such power the town has, when it
 * is not a party. POWERS-16 (the chair's ruling (r2)): the powers named in the sentence take their prose form, from one leaf; NAMES-1 (CN1,
 * the seventh chair's ruling of 2026-11-20): with its article, "The Elder Council and the Craft Guilds are …". Draw-free.
 * @param {ReadonlyArray<any>} named the powers, as `quarrelPowersOf` reads them @param {any} factionA one of them @param {any} factionB another @param {any} chosen the issue's row
 * @param {string} intensity @returns {string}
 */
export const quarrelSentence = (named, factionA, factionB, chosen, intensity) => {
  const reached = (chosen.touches || []).length
    ? named.filter((power) => power !== factionA && power !== factionB
      && [...kindsOfPower(power)].some((kind) => chosen.touches.includes(kind)))
    : [];
  const touched = (chosen.touchesFirst && reached.find((power) => chosen.touchesFirst.test(bornNameOf(power.name)))) || reached[0] || null;
  return `${powerNameWithArticle(factionA.name, true)} and ${powerNameWithArticle(factionB.name)} are in ${intensity} conflict over ${chosen.issue.toLowerCase()}. The stakes are ${chosen.stakes.toLowerCase()}.${touched ? ` It reaches ${powerNameWithArticle(touched.name)} too, who are not a party to it.` : ''}`;
};

export const generateConflicts = (powers, relationships, config = {}, institutions = [], npcs = [], defenseProfile = null, seat = null, relations = [], placed = null) => { // seat: the grid's law, `powerStructure.seat`: whose seat it is and whether a body rules, which a power's own name does not say
  // BAR4-SAFETY (SF1 b): the defence profile, for the guard's pay
  const named = quarrelPowersOf(powers, seat);
  if (named.length < 2) return [];
  const rivalPairs = crossFactionRivalPairs(named, relationships, npcs, relations);
  if (!rivalPairs.length) return [];
  const chosenPairs = pairsToFill(named, relationships || [], placed || npcs || [], rivalPairs);
  const worldLaw = createGenerationWorldLaw(config, {
    tradeRoute: config.tradeRouteAccess,
    terrainType: config.terrainType,
  });
  const instFlags = quarrelFlagsOf(config, institutions, seat),
    stressFlags = getStressFlags(config, institutions),
    conflicts = [],
    takenCauses = new Set(), // TIES 1 (unit (c)): the causes this town's quarrels hold, by the issue's stable id
    conflictCount = Math.min(randInt(1, 3), rivalPairs.length),
    stressTypes = config.stressTypes || (config.stressType ? [config.stressType] : []),
    // THE ISSUES (COHERENCE-QUARREL): the table lives beside this file, each issue with its cast.
    // The stress issues join in the table's own order, as the old chain of pushes added them.
    issueTemplates = issueTemplatesOf(stressTypes),
    // BAR2-PEOPLE (PP10): the birth's crisis is handed in the stress shape (factsOf.js :: birthFactsOf's rule), so a hook
    // that excludes the siege reads it; no other line of these pools declares a crisis
    facts = () => factsOf({ institutions, config, stress: stressTypes.map((type) => ({ type })), powerStructure: { factions: powers }, defenseProfile }),
    pay = guardPayOf({ institutions, defenseProfile }); // BAR4-SAFETY (F1, SF1 b): how the guard is paid, read off the same record
  for (let i = 0; i < conflictCount; i++) {
    const { factionA, factionB } = chosenPairs[i];
    const { applicableTemplates, offered } = issuesOpenTo(factionA, factionB, { issueTemplates, stressFlags, worldLaw }),
      seedPairKey = `${getActiveRng()?.seed ?? ''}::${factionA.name}>${factionB.name}::conflict-issue`, // the draw's own key: the seed and the pair
      issueDraw = { facts, poolId: 'conflicts:ISSUES', surface: 'power', keepRefused: true },
      picked = drawDeclared(offered, { ...issueDraw, key: seedPairKey, draw: (pool) => pick(pool), drawKind: 'R' }).line || offered[0],
      // TIES 1 (the owner's order of 2026-12-21, unit (c)): NO CAUSE STANDS TWICE IN A TOWN. The pick above is the draw,
      // as before. A cause an earlier quarrel of this town holds is resolved again BY THE DRAW'S OWN KEY (the seed and
      // the pair, hashed with each free cause; the greatest that the town's facts admit): first among the causes the
      // pair's powers can fill, then among every cause the town admits. No draw is added, so a town whose quarrels
      // already differ is dealt exactly as before; only where every admitted cause is taken does the pick stand.
      chosen = !takenCauses.has(picked.id) ? picked
        : [offered, applicableTemplates].reduce((found, pool) => found || pool
          .filter((row) => !takenCauses.has(row.id))
          .map((row) => ({ row, rank: fnv1a32(`${seedPairKey}::${row.id}`) }))
          .sort((x, y) => y.rank - x.rank)
          .map(({ row }) => row)
          .find((row) => drawDeclared([row], { facts, key: seedPairKey, poolId: issueDraw.poolId, surface: issueDraw.surface, draw: () => row, drawKind: 'H' }).line === row)
          || null, /** @type {any} */ (null)) || picked,
      intensity = gravityOf(chosenPairs[i]);
    takenCauses.add(chosen.id);
    conflicts.push({
      parties: [factionA.name, factionB.name],
      issue: chosen.issue,
      stakes: chosen.stakes,
      intensity,
      desc: quarrelSentence(named, factionA, factionB, chosen, intensity),
      plotHooks: buildConflictPlotHooks(factionA, factionB, chosen, instFlags, stressFlags, facts, pay),
    });
  }
  return conflicts;
};

import { governmentMatchName } from '../../data/governmentNameAliases.js';
import { homePlaceOf, layPlaces } from '../people/standing.js';
import { MINOR_PLACE, pairsAtOdds } from '../../domain/people/pointPeople.js';
