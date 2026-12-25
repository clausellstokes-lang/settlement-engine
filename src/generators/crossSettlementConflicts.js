/**
 * crossSettlementConflicts.js
 * Generates inter-settlement NPC conflicts and faction engagements
 * based on relationship type, settlement data, and economic/military context.
 *
 * DETERMINISM: this module NEVER runs inside the pipeline's setActiveRng scope
 * (all callers are UI/save-flow code). Reaching for the ambient rngContext here
 * silently fell back to Math.random(), so the same settlement pair rendered /
 * persisted DIFFERENT conflicts on every mount — the marquee "same seed ⇒ same
 * settlement" promise, broken. It now takes an EXPLICIT `rng` and exposes a
 * convenience wrapper that derives that rng from the pair's STABLE IDENTITY, so
 * a given (settlementA, settlementB, relationshipType) yields the same conflicts
 * forever, on any device, with no ambient state.
 */

import { createPRNG } from '../kernel/prng.js';
import { powerNameAfterArticle, powerNameWithArticle, powerPossessive, powerSentenceName } from '../domain/display/powerSentenceName.js';

// Which NPC categories create friction per relationship type
const CONFLICT_CATS = {
  trade_partner: ['economy'],
  allied:        ['military', 'economy'],
  patron:        ['military', 'economy', 'government'],
  client:        ['economy', 'government'],
  rival:         ['economy', 'military', 'criminal'],
  cold_war:      ['military', 'criminal', 'government'],
  hostile:       ['military', 'criminal'],
  vassal:        ['military', 'economy', 'government'],
  criminal_network: ['criminal', 'economy'],
  neutral:       ['economy'],
};

// Nature of the conflict by relationship type and NPC category
const CONFLICT_NATURE = {
  trade_partner: {
    economy:    ['market boundary dispute', 'pricing agreement breakdown', 'export quota conflict', 'merchant route rivalry'],
  },
  allied: {
    military:   ['command hierarchy dispute', 'troop deployment disagreement', 'border patrol overlap'],
    economy:    ['trade preference dispute', 'supply priority conflict'],
  },
  patron: {
    military:   ['garrison obligation dispute', 'tribute enforcement standoff'],
    economy:    ['tribute levy disagreement', 'resource extraction claim'],
    government: ['administrative jurisdiction conflict', 'policy enforcement dispute'],
  },
  client: {
    economy:    ['debt renegotiation', 'supply chain dependency tension'],
    government: ['political autonomy dispute', 'representation grievance'],
  },
  rival: {
    economy:    ['market domination contest', 'trade route blockade', 'price war', 'export undercutting'],
    military:   ['border incursion', 'arms buildup standoff', 'mercenary recruitment competition'],
    criminal:   ['smuggling territory dispute', 'protection racket boundary war'],
  },
  cold_war: {
    military:   ['intelligence operation exposure', 'proxy force skirmish', 'defection incident'],
    criminal:   ['spy network compromise', 'asset elimination contract', 'double-agent suspicion'],
    government: ['diplomatic envoy incident', 'propaganda escalation', 'treaty violation allegation'],
  },
  hostile: {
    military:   ['open border skirmish', 'raid and reprisal cycle', 'siege posture standoff'],
    criminal:   ['sabotage operation', 'assassination contract', 'destabilization campaign'],
  },
  vassal: {
    military:   ['levy obligation dispute', 'garrison quartering grievance', 'muster quota standoff'],
    economy:    ['tribute assessment dispute', 'harvest levy conflict'],
    government: ['charter rights dispute', 'homage renewal grievance'],
  },
  criminal_network: {
    criminal:   ['contraband route dispute', 'fence territory disagreement', 'exposed informant incident'],
    economy:    ['smuggled goods pricing conflict', 'front operation ownership dispute'],
  },
  neutral: {
    economy:    ['tariff dispute', 'waypoint access disagreement'],
  },
};

/**
 * THE PLAIN WORDS FOR EACH CONFLICT NATURE (STYLE-2 SW-4, ruling A7, 2026-11-09). The keys above are
 * the stored vocabulary (`conflictNature` on every conflict row, read by the Relationships tab and
 * desk) and never move; the description prints the plain words instead of the jargon key. Every
 * phrase takes the templates' own article ("a …", "an active …", "open …"), so each starts on a
 * consonant sound. A key missing here prints as itself (the pin in crossSettlementConflicts.test.js
 * holds that every key IS mapped).
 * @type {Readonly<Record<string, string>>}
 */
export const CONFLICT_NATURE_PLAIN = Object.freeze({
  'market boundary dispute': 'quarrel over where one market ends and the other begins',
  'pricing agreement breakdown': 'broken agreement on prices',
  'export quota conflict': 'dispute over how much each side may sell abroad',
  'merchant route rivalry': 'rivalry between merchants over the same road',
  'command hierarchy dispute': 'dispute over who gives the orders',
  'troop deployment disagreement': 'disagreement over where the soldiers are sent',
  'border patrol overlap': 'dispute over who patrols the border',
  'trade preference dispute': 'dispute over whose goods come first',
  'supply priority conflict': 'dispute over who is supplied first',
  'garrison obligation dispute': 'dispute over who must man the garrison',
  'tribute enforcement standoff': 'standoff over collecting the tribute',
  'tribute levy disagreement': 'disagreement over how much tribute is owed',
  'resource extraction claim': 'dispute over who may take what the land yields',
  'administrative jurisdiction conflict': 'dispute over whose officials have the say',
  'policy enforcement dispute': 'dispute over whose rules are enforced',
  'debt renegotiation': 'dispute over the terms of a debt',
  'supply chain dependency tension': 'grievance over how much one side depends on the other for its goods',
  'political autonomy dispute': 'dispute over how far each side may run its own affairs',
  'representation grievance': 'grievance over who speaks for whom',
  'market domination contest': 'contest over who controls the market',
  'trade route blockade': 'blockade of a trade road',
  'price war': 'price war',
  'export undercutting': 'contest to sell cheaper than the other abroad',
  'border incursion': 'border crossing by armed men',
  'arms buildup standoff': 'standoff as both sides arm themselves',
  'mercenary recruitment competition': 'contest to hire the same sellswords',
  'smuggling territory dispute': 'dispute over who smuggles where',
  'protection racket boundary war': 'fight over who collects protection money where',
  'intelligence operation exposure': 'spying operation that was found out',
  'proxy force skirmish': 'skirmish fought by hired hands',
  'defection incident': 'defection to the other side',
  'spy network compromise': 'betrayal of a spy ring',
  'asset elimination contract': 'contract to kill an agent',
  'double-agent suspicion': 'suspicion that a spy serves both sides',
  'diplomatic envoy incident': 'quarrel over the treatment of an envoy',
  'propaganda escalation': 'campaign of slander',
  'treaty violation allegation': 'charge that a treaty was broken',
  'open border skirmish': 'skirmish on the border',
  'raid and reprisal cycle': 'run of raids and reprisals',
  'siege posture standoff': 'standoff with soldiers ready for a siege',
  'sabotage operation': 'campaign of sabotage',
  'assassination contract': 'contract for a killing',
  'destabilization campaign': 'campaign to stir up trouble',
  'levy obligation dispute': 'dispute over how many fighters must be sent',
  'garrison quartering grievance': 'grievance over soldiers quartered in homes',
  'muster quota standoff': 'standoff over how many must answer the muster',
  'tribute assessment dispute': 'dispute over how the tribute is reckoned',
  'harvest levy conflict': 'dispute over the share of the harvest owed',
  'charter rights dispute': 'dispute over the rights the charter grants',
  'homage renewal grievance': 'grievance over renewing the oath of homage',
  'contraband route dispute': 'dispute over a smuggling road',
  'fence territory disagreement': 'dispute over who sells stolen goods where',
  'exposed informant incident': 'paid informer who was found out',
  'smuggled goods pricing conflict': 'quarrel over the price of smuggled goods',
  'front operation ownership dispute': 'dispute over who owns a business that fronts for them',
  'tariff dispute': 'dispute over tolls and duties',
  'waypoint access disagreement': 'dispute over the use of a stopping place on the road',
  'jurisdictional dispute': 'dispute over whose say it is',
});

/** @param {string} nature @returns {string} */
export const plainConflictNature = (nature) => CONFLICT_NATURE_PLAIN[nature] || nature;

// Generate a conflict description given two NPCs and context
function buildConflictDesc(npcA, npcB, settA, settB, relType, nature, rng) {
  const templates = {
    trade_partner: [
      `${npcA.name} (${officeAsHeld(npcA)}) and ${npcB.name} (${officeAsHeld(npcB)}) of ${settB.name} are on opposite sides of a ${nature}. Both claim the right to set the terms of trade between them.`,
      `${npcA.name} and ${npcB.name} of ${settB.name} have put off renewing the trade agreement for two seasons because of a ${nature}.`,
    ],
    allied: [
      `${npcA.name} and ${npcB.name} of ${settB.name} cannot settle a ${nature}. The alliance still holds.`,
      `A ${nature} has set ${npcA.name} against ${settB.name}'s ${npcB.name}, and could break the pact that binds the two places to defend each other.`,
    ],
    patron: [
      `${npcB.name} of ${settB.name} wants ${npcA.name} to give way in a ${nature}, and points to the patronage between the two places.`,
      `A ${nature} has brought ${npcA.name} into conflict with ${settB.name}'s ${npcB.name}, who speaks for the patron.`,
    ],
    client: [
      `${npcA.name} and ${settB.name}'s ${npcB.name} are trying to settle a ${nature}, and the client settlement needs better terms.`,
      `Because of a ${nature}, ${npcA.name} is thinking of breaking with ${npcB.name} and those they speak for in ${settB.name}.`,
    ],
    rival: [
      `${npcA.name} and ${settB.name}'s ${npcB.name} are openly at odds because of a ${nature}, and neither will give way.`,
      `A ${nature} has turned into personal hatred between ${npcA.name} and ${npcB.name} of ${settB.name}.`,
      `${npcA.name} accuses ${settB.name}'s ${npcB.name} of being behind a ${nature}. The charge is probably true.`,
    ],
    cold_war: [
      `${npcA.name} thinks ${settB.name}'s ${npcB.name} is to blame for a ${nature}. There is no proof.`,
      `${npcA.name} and ${npcB.name} of ${settB.name} are caught up in a ${nature}, and both work through go-betweens.`,
    ],
    hostile: [
      `${npcA.name} and ${settB.name}'s ${npcB.name} are on opposite sides of a ${nature}, and sooner or later they will fight each other.`,
      `There has been blood on both sides since a ${nature} set ${npcA.name} against ${npcB.name} of ${settB.name}.`,
    ],
    vassal: [
      `${npcB.name} of ${settB.name} is pressing ${npcA.name} because of a ${nature}. They argue about the terms of the oath, but keep it.`,
      `A ${nature} has come between ${npcA.name} and ${settB.name}'s ${npcB.name}, who speaks for the liege.`,
    ],
    criminal_network: [
      `${npcA.name} and ${settB.name}'s ${npcB.name} have fallen out because of a ${nature}, and neither can take it to anyone in authority.`,
      `A ${nature} has made ${npcA.name} and ${npcB.name} of ${settB.name} trust each other less. The network still runs.`,
    ],
    neutral: [
      `${npcA.name} and ${settB.name}'s ${npcB.name} have an ordinary ${nature}, and it was never properly settled.`,
    ],
  };
  const pool = templates[relType] || templates.neutral;
  return rng.pick(pool);
}

// Faction engagement description. NAMES-1 (CN1, the seventh chair's ruling of 2026-11-20, vetoable by the owner): A POWER IN A
// SENTENCE TAKES ITS ARTICLE ("The Elder Council of Ashford and the Merchant Guilds of Brindle"), from the one helper; after a
// place's possessive ("Brindle's Merchant Guilds") it takes none, so never "Brindle's the Guard".
function buildFactionDesc(facA, facB, settA, settB, relType, rng) {
  /** @param {{ name: string }} f @param {boolean} [start] the name opens its sentence */
  const the = (f, start = false) => powerNameWithArticle(f.name, start);
  /** @param {{ name: string }} f the name after a place's possessive */
  const own = (f) => powerNameAfterArticle(f.name);
  /** @param {{ name: string }} f the article form's possessive, by the one possessive rule ("the Merchant Guilds'") */
  const of = (f) => `${the(f)}${powerPossessive(f.name).slice(powerSentenceName(f.name).length)}`;
  const templates = {
    rival: [
      `${the(facA, true)} of ${settA.name} and ${the(facB)} of ${settB.name} are competing for the same trade.`,
      `${the(facA, true)} set out to weaken ${of(facB)} influence in ${settB.name}, and revenge is expected.`,
    ],
    cold_war: [
      `${the(facA, true)} and ${settB.name}'s ${own(facB)} are spying on each other, and both know it.`,
      `${the(facA, true)} and ${the(facB)} of ${settB.name} have agents in each other's ranks.`,
    ],
    hostile: [
      `${the(facA, true)} and ${settB.name}'s ${own(facB)} are in open conflict. People have died on both sides.`,
    ],
    allied: [
      `${the(facA, true)} and ${settB.name}'s ${own(facB)} have a formal agreement to work together, though each keeps putting its own interests first.`,
    ],
    patron: [
      `${the(facB, true)} of ${settB.name} can keep a close watch on ${the(facA)} through the patronage between the two places.`,
    ],
    trade_partner: [
      `${the(facA, true)} and ${settB.name}'s ${own(facB)} share a market agreement, but competition still flares at the edges.`,
    ],
    vassal: [
      `${the(facB, true)} of ${settB.name} can make feudal claims on ${the(facA)}. The claims are met in public and resisted in private.`,
    ],
    criminal_network: [
      `${the(facA, true)} and ${settB.name}'s ${own(facB)} share routes and fences. They make money by it, and do not trust each other.`,
    ],
    neutral: [
      `${the(facA, true)} and ${settB.name}'s ${own(facB)} maintain careful distance, neither allied nor opposed.`,
    ],
  };
  const pool = templates[relType] || templates.neutral;
  return rng.pick(pool);
}

/**
 * The factions a settlement engages with (GS-2, ODQ §934.101): its POWER factions, the set the
 * simulation runs and every other surface names, strongest first. The NPC grouping is never read
 * (PEOPLE-5A, M-2): a shape with no power roster engages with none. A neighbour summary carries
 * its partner's powers under `powerStructure.factions` like any place.
 * @param {any} settlement
 * @returns {Array<{ name: string, category: string }>}
 */
function engagingFactions(settlement) {
  const roster = settlement?.powerStructure?.factions;
  if (!Array.isArray(roster)) return [];
  return [...roster]
    .sort((a, b) => (b?.power || 0) - (a?.power || 0))
    .map((f) => ({ name: f?.faction || f?.name, category: f?.category || 'other' }))
    .filter((f) => f.name);
}

/**
 * Stable identity for a settlement, used to seed conflict generation.
 * Prefers the generation seed (survives reruns of the same seed), then the
 * persisted save/settlement id, then the name. Never the object reference —
 * two structurally-equal settlements must seed identically.
 */
export function stableIdOf(settlement) {
  return String(settlement?._seed ?? settlement?.id ?? settlement?.name ?? '');
}

/**
 * Generate cross-settlement conflicts between two settlements.
 * Returns { forA: [...], forB: [...] } — same entries, mirrored perspective.
 *
 * `rng` is REQUIRED (a createPRNG instance). This function draws no ambient
 * randomness; callers without an rng should use
 * generateCrossSettlementConflictsDeterministic below, which derives a stable
 * one from the pair's identity.
 */
export function generateCrossSettlementConflicts(settlementA, settlementB, relType, linkId, rng) {
  if (!rng || typeof rng.pick !== 'function') {
    throw new Error(
      'generateCrossSettlementConflicts requires an rng (createPRNG instance). '
      + 'Use generateCrossSettlementConflictsDeterministic() to seed one from settlement identity.',
    );
  }
  const cats  = CONFLICT_CATS[relType] || CONFLICT_CATS.neutral;
  const forA  = [];
  const forB  = [];

  // ── NPC conflicts ──────────────────────────────────────────────────────────
  const usedA = new Set();
  const usedB = new Set();
  let conflictCount = 0;
  const maxConflicts = relType === 'hostile' || relType === 'cold_war' ? 3 : 2;

  for (const cat of cats) {
    if (conflictCount >= maxConflicts) break;
    const poolA = (settlementA.npcs || []).filter(n =>
      (n.category || '').toLowerCase() === cat && !usedA.has(n.id)
    );
    const poolB = (settlementB.npcs || []).filter(n =>
      (n.category || '').toLowerCase() === cat && !usedB.has(n.id)
    );
    if (!poolA.length || !poolB.length) continue;

    const npcA = rng.pick(poolA);
    const npcB = rng.pick(poolB);
    usedA.add(npcA.id);
    usedB.add(npcB.id);

    const natures = CONFLICT_NATURE[relType]?.[cat] || ['jurisdictional dispute'];
    const nature  = rng.pick(natures);
    const plain   = plainConflictNature(nature); // the description prints plain words; the stored key stays
    const desc    = buildConflictDesc(npcA, npcB, settlementA, settlementB, relType, plain, rng);
    const descB   = buildConflictDesc(npcB, npcA, settlementB, settlementA, relType, plain, rng);

    const base = { linkId, type: 'conflict', conflictNature: nature, relType };
    forA.push({
      ...base,
      npcName: npcA.name, npcRole: npcA.role, npcId: npcA.id,
      partnerName: npcB.name, partnerRole: npcB.role,
      partnerSettlement: settlementB.name,
      description: desc,
    });
    forB.push({
      ...base,
      npcName: npcB.name, npcRole: npcB.role, npcId: npcB.id,
      partnerName: npcA.name, partnerRole: npcA.role,
      partnerSettlement: settlementA.name,
      description: descB,
    });
    conflictCount++;
  }

  // ── Faction engagement ─────────────────────────────────────────────────────
  // Only for relationship types where factions clash meaningfully
  const doFaction = ['rival','cold_war','hostile','allied','patron','vassal','criminal_network'].includes(relType);
  if (doFaction) {
    const factionsA = engagingFactions(settlementA);
    const factionsB = engagingFactions(settlementB);

    // Pair by matching dominant category, or just the largest factions
    let bestA = null, bestB = null;
    outer: for (const cat of cats) {
      for (const fa of factionsA) {
        if (fa.category !== cat) continue;
        for (const fb of factionsB) {
          if (fb.category === cat) { bestA = fa; bestB = fb; break outer; }
        }
      }
    }
    // Fallback: just use first factions from each
    if (!bestA && factionsA.length) bestA = factionsA[0];
    if (!bestB && factionsB.length) bestB = factionsB[0];

    if (bestA && bestB) {
      const desc  = buildFactionDesc(bestA, bestB, settlementA, settlementB, relType, rng);
      const descB = buildFactionDesc(bestB, bestA, settlementB, settlementA, relType, rng);
      const base  = { linkId, type: 'faction_engagement', relType };
      forA.push({
        ...base,
        factionName: bestA.name, factionCategory: bestA.category,
        partnerFactionName: bestB.name, partnerFactionCategory: bestB.category,
        partnerSettlement: settlementB.name,
        description: desc,
      });
      forB.push({
        ...base,
        factionName: bestB.name, factionCategory: bestB.category,
        partnerFactionName: bestA.name, partnerFactionCategory: bestA.category,
        partnerSettlement: settlementA.name,
        description: descB,
      });
    }
  }

  return { forA, forB };
}

/**
 * Deterministic convenience wrapper: derives the rng from the pair's STABLE
 * IDENTITY so the same (settlementA, settlementB, relType) always yields the
 * same conflicts — across remounts, saves, exports, and devices — with no
 * dependence on the ambient pipeline rng (which is never active for this
 * module's callers). This is the entry point every caller should use.
 */
export function generateCrossSettlementConflictsDeterministic(settlementA, settlementB, relType, linkId) {
  const rng = createPRNG(`xconflict:${stableIdOf(settlementA)}:${stableIdOf(settlementB)}:${relType}`);
  return generateCrossSettlementConflicts(settlementA, settlementB, relType, linkId, rng);
}
import { officeAsHeld } from '../data/officeHolderForms.js'; // CULTURE-TRUE 127 (127-34): a conflict's sentence prints the office as held (the npcRole / partnerRole copies stay the stored word); at the end of the file
