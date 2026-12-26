/**
 * domain/crisis/crisisPage.js — THE CRISIS PAGE, COMPOSED ONCE (docs/DESIGN_CRISIS_TAB.md, "The
 * Crisis tab"; the owner, 2026-11-03: "Do it").
 *
 * One section per active crisis, worst first (the cast's own casting order, `cast.rank`, which is
 * the engine's severity ranking), and in each section exactly what the design names: the event in
 * one line; the cast by role with the reason beside each name and a door to the person, the house
 * or the institution; the stakes, one line per faction; the levers; what the players see first;
 * what happens if nothing is done. The Crisis tab renders it, and the print chapter and the
 * Foundry journal page print the same sections from the same record (ONE FACT, ONE HOME).
 *
 * ⛔ NOTHING IS INVENTED. Every string is a record value, a sentence of the cast's fixed
 * vocabulary (crisisCast.js), a Tonight-sheet fact (tonightSheet.js), or a label of
 * CRISIS_PAGE_COPY. "Since when" is printed only where a record holds it: an entry the DM's own
 * event began says so; a generated crisis has no onset on any record and prints none.
 *
 * Pure; lazy-only (its readers are the Crisis tab, the print chapter, the journal).
 */

import { crisisNamePrinted } from '../display/crisisNamePrinted.js';
import { castReasonSaid, crisisHookFor, crisisNoteFor } from './crisisHooks.js'; import { churchLineShown } from '../display/churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1
import { crisisContainer } from '../facts/crisisKind.js';
import { CAST_ABSENCES, CRISIS_ROLE_LABEL, STAKE_REASONS, effectiveCastOf } from './crisisCast.js';
import { composeTonightSheet } from '../summary/tonightSheet.js';
import { entityIdFor } from '../dossier/entityLinks.js';
import { factionIdFromName } from '../../lib/entities.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { speakTierNoun } from '../display/stateProse/tierVoice.js';
import { tierNounFor } from '../display/stateProse/weaveBlock.js';
import { migrationDirectionOf } from './migrationDirection.js';
import { governingFactionOf } from '../rulingPower.js';
import { pluralPowerName } from '../display/governanceAccount.js';
import { powerNameInSentence } from '../display/powerSentenceName.js';

/** The page's one copy constant, on every surface that prints it. */
export const CRISIS_PAGE_COPY = Object.freeze({
  tab: 'Crisis',
  cast: 'Who it touches',
  stakes: 'Stakes',
  levers: 'What it turns on',
  seeFirst: 'What the players see first',
  ifNothing: 'What it does here',
  hook: 'Hook',
  // R3-CODE-C-3 (ROUND-3-CUT-INCREMENT #ww-1263, #ww-702): two claims of zero the record does not hold. An empty cast
  // (an infiltration, whose infiltrator and recruits are the roster's secrets, or a war with no defender here) is not
  // a crisis that touches nobody: no one is yet NAMED for it. An empty `levers` list holds no institution: it says
  // nothing of a person who holds the cast's lever role (rww-thorp-monster_pressure-1's acting warden).
  nobody: 'No one is named for it.',
  noLevers: 'No institution here holds it.',
  edited: '✎ YOU',
  editedTitle: 'Chosen by you',
  edit: '✎ Edit',
  done: 'Done',
  revert: 'As recorded',
  cancel: 'Cancel',
  remove: 'Remove',
  add: 'Add',
  pointer: 'Go to Crisis',
  begunByYou: 'begun by your event',
  // SW-6 CRISIS-SURFACES (B3, A·C4: "split. not touched yet" contradicted itself on every untouched row): a power
  // the crisis has not touched prints as having no stake yet, never as split.
  // TAIL-CRISIS batch 4 (the chair's ruling K12; READ-ALL B12521 B13860 B18039 13199 06464 13370: "Merchant Guilds no stake
  // yet" where the record has Merchant Guilds in an open quarrel, and "City-State Council no stake yet" in a migration whose
  // own text names the council's choice): the label has its verb, agreeing with the name (`pluralPowerName`); a power the
  // record's quarrels name is said to be at odds already, and the governing power, which the crisis's choice falls on, to
  // answer for it (`stakeShown`). The record's stakes are untouched: the page reads them.
  stake: Object.freeze({
    gains: 'gains', loses: 'loses', split: 'is split',
    // row 1453: a plural name takes the plural verb (`stakeWordOf`)
    gainsMany: 'gain', losesMany: 'lose', splitMany: 'are split',
    // R1 CRISIS, class 8: a power with one plain interest is not divided (`STAKES_WITH_A_HAND`, `STAKES_HURT`)
    hand: 'has a hand in it', handMany: 'have a hand in it', hurt: 'is hurt by it', hurtMany: 'are hurt by it',
    untouched: 'has no stake yet', untouchedMany: 'have no stake yet',
    atOdds: 'is already at odds', atOddsMany: 'are already at odds',
    answers: 'must answer for it',
  }),
  // STYLE-AUDIT row 21 (W4 PEOPLE, second seat, 2026-11-07): the event line prints the kind as its
  // heading; the cast's classification (natural, social, engineered, external) is machinery and is
  // no longer printed. A migration says which way it runs (WAVE-RULINGS item 8: both sets).
  direction: Object.freeze({ influx: 'people arriving', exodus: 'people leaving' }),
});

// WHAT IS PRINTED FOR A SENTENCE THE RECORD KEEPS (rows 640 and 641). The cast's absences and stake reasons are saved with
// the settlement, so they are turned here, where the page, the print and the journal read them, and a settlement saved
// long ago reads the new words too. The record is untouched; every other sentence prints as stored.
const ABSENCE_PRINTED = Object.freeze(Object.fromEntries(
  [CAST_ABSENCES.noBase, CAST_ABSENCES.noOccupier, CAST_ABSENCES.noCandidate].map((stored) => [stored, CAST_ABSENCES.noProfiteer])));
const PARTS_DONE_WITHOUT = new Set(['exploiter', 'scapegoat', 'waverer', 'profiteer', 'collaborator']);
const STAKE_PRINTED = Object.freeze(/** @type {Record<string, string>} */ ({
  [STAKE_REASONS.gainsVacuum]: 'the people no longer follow the seat',
  [STAKE_REASONS.gainsChurch]: 'the seat\u2019s right to rule is in doubt',
  [STAKE_REASONS.gainsMerchants]: 'the people stand behind the seat',
  [STAKE_REASONS.gainsCrime]: 'disorder is good for its trade',
  'the occupier gains by it': STAKE_REASONS.gainsOccupier, // as settlements saved long ago hold it
}));

/**
 * @typedef {import('./crisisCast.js').CrisisRole} CrisisRole
 * @typedef {import('./crisisCast.js').CrisisNature} CrisisNature
 * @typedef {import('./crisisCast.js').CrisisCast} CrisisCast
 *
 * @typedef {Object} CrisisPageRow
 * @property {CrisisRole} role
 * @property {string} roleLabel
 * @property {'npc' | 'faction' | 'institution'} kind
 * @property {string} id         the cast's own id (NPC id, faction name, institution name)
 * @property {string} doorId     the dossier entity id the door resolves (entityLinks.js)
 * @property {string} name
 * @property {string} reason
 * @property {boolean} temporary
 *
 * @typedef {Object} CrisisPageStake
 * @property {string} factionId
 * @property {string} doorId
 * @property {StakeShown} stake  'untouched': the record's split stake with the untouched reason (and its twins: `stakeShown`)
 * @property {string} reason
 *
 * @typedef {Object} CrisisPageLever
 * @property {string} institution
 * @property {string} doorId
 * @property {string | null} holderName
 * @property {string | null} holderDoorId
 *
 * @typedef {Object} CrisisPageSection
 * @property {string} id          `crisis.<type>`, the index's id for this crisis
 * @property {number} index       the entry's place in the stress container (the edit's address)
 * @property {string} type
 * @property {string} label
 * @property {CrisisNature | null} nature
 * @property {string} line        the event in one line
 * @property {string} summary     the record's own sentence
 * @property {string} hook        the record's crisis hook
 * @property {CrisisPageRow[]} cast
 * @property {Array<{ role: CrisisRole, roleLabel: string, reason: string }>} absent
 * @property {boolean} edited     the DM spoke
 * @property {CrisisPageStake[]} stakes
 * @property {CrisisPageLever[]} levers
 * @property {boolean} castHeld  the entry holds a cast at all (a shared copy may come without one)
 * @property {Array<{ id: string, label: string, text: string }>} seeFirst
 * @property {string} ifNothingIsDone
 *
 * @typedef {{ name?: unknown, id?: unknown }} PageNpc
 * @typedef {{ name?: unknown, id?: unknown }} PageInstitution
 * @typedef {{ type?: unknown, label?: unknown, summary?: unknown, crisisHook?: unknown, viabilityNote?: unknown, addedByEventId?: unknown, direction?: unknown, cast?: CrisisCast, _userEdits?: Record<string, { value?: unknown }> }} PageEntry
 * @typedef {{ name?: unknown, tier?: unknown, stress?: PageEntry | PageEntry[] | null, npcs?: PageNpc[], institutions?: PageInstitution[] }} PageSettlement
 */

/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '');

/**
 * The stress container's entries with their container index (the edit's address). An array, or
 * a bare object for one crisis; the `stressors` alias is the same record and is not read twice.
 * @param {PageSettlement | null | undefined} settlement
 * @returns {Array<{ entry: PageEntry, index: number }>}
 */
export function crisisEntriesOf(settlement) {
  // The crisis-kind home's carrier order (`stressors` → `stress` → `stresses`): one object at
  // birth and under every writer, so the index is the same edit address in either home.
  return crisisContainer(settlement)
    .map((entry, index) => ({ entry: /** @type {PageEntry} */ (entry), index }))
    .filter(({ entry }) => !!entry && typeof entry === 'object' && !!(str(entry.type) || str(entry.label)));
}

/**
 * Whether the settlement has an active crisis: the Crisis tab's whole presence rule (the owner:
 * "the tab only appears when there is a crises").
 * @param {PageSettlement | null | undefined} settlement
 */
export function hasActiveCrisis(settlement) {
  return crisisEntriesOf(settlement).length > 0;
}

/**
 * The dossier id a cast row's door resolves (entityLinks.js :: buildDossierEntityIndex): an NPC
 * and an institution by their own entity id, a faction by its snake id.
 * @param {PageSettlement} settlement @param {'npc' | 'faction' | 'institution'} kind @param {string} id
 * @returns {string}
 */
export function castDoorId(settlement, kind, id) {
  if (kind === 'faction') return factionIdFromName(id) || id;
  if (kind === 'npc') {
    const npc = (Array.isArray(settlement.npcs) ? settlement.npcs : []).find((n) => !!n && (str(n.id) || str(n.name)) === id);
    return npc ? entityIdFor('npc', /** @type {{ id?: string, name?: string }} */ (npc)) : id;
  }
  // The standing roster (the ruin filter): a ruined house is not a door the lever opens.
  const inst = liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (settlement)).find((i) => !!i && str(i.name) === id);
  return inst ? entityIdFor('institution', /** @type {{ id?: string, name?: string }} */ (inst)) : entityIdFor('institution', { name: id });
}

/**
 * The event in one line: the crisis, a migration's direction, and whether the DM's event began it.
 * Spoken with the place's own noun (`noun`), as every fixed line on this page is.
 * @param {string} label @param {PageEntry} entry
 * @param {string | null} noun the place's tier noun, or null when the record has no tier
 * @returns {string}
 */
function eventLine(label, entry, noun) {
  const parts = [label];
  if (str(entry.type) === 'mass_migration') parts.push(CRISIS_PAGE_COPY.direction[migrationDirectionOf(entry)]);
  if (str(entry.addedByEventId)) parts.push(CRISIS_PAGE_COPY.begunByYou);
  return thorpePrinted(speakTierNoun(parts.join(', '), noun));
}

/**
 * THE RECORD'S 'SPLIT' OF A POWER THAT IS NOT DIVIDED (R1 CRISIS, class 8). The record keeps `split` of every power that neither gains nor
 * loses by a rule (`crisisCast.js :: deriveStakes`, for the waverer's sake), and the page printed it as a division: "The Creditors are
 * split: they hold the debt the town owes." A power with one plain interest prints that it has a hand in it, one that the crisis only
 * costs prints that it is hurt by it. A power whose own reason tells of two sides ("contracts have made some of it rich …") stays split.
 */
/** @type {Set<string>} */ const STAKES_WITH_A_HAND = new Set(/** @type {const} */ (['holdsFood', 'chargedWithSickness', 'leadsInquiry', 'claimsToGovern', 'courted', 'creditorAgent', 'creditors', 'holdsDebt',
  'infiltrator', 'claimsSuccession', 'leadsChallenge', 'speaksForNewcomers', 'bargainsAsOne', 'drawsTheFaithful', 'aidsRevolt', 'leadsRevolt', 'claimantsNeedIt', 'warNeedsIt']).map((k) => STAKE_REASONS[k]));
/** @type {Set<string>} */ const STAKES_HURT = new Set(/** @type {const} */ (['guildsThreatened', 'revoltCutsLabour', 'warCostsIt']).map((k) => STAKE_REASONS[k]));
/** The word a stored stake prints. @param {{ stake: 'gains' | 'loses' | 'split', reason: string }} k @returns {'gains' | 'loses' | 'split' | 'hand' | 'hurt'} */
const stakePrinted = (k) => (k.stake !== 'split' ? k.stake : STAKES_WITH_A_HAND.has(k.reason) ? 'hand' : STAKES_HURT.has(k.reason) ? 'hurt' : 'split');

/** @typedef {'gains' | 'gainsMany' | 'loses' | 'losesMany' | 'split' | 'splitMany' | 'hand' | 'handMany' | 'hurt' | 'hurtMany' | 'untouched' | 'untouchedMany' | 'atOdds' | 'atOddsMany' | 'answers'} StakeShown */

/**
 * A shown stake as its row's verb, where a surface prints the row (row 1453): a plural name ("the Merchants", "the Grain
 * Holders", by the one reader `pluralPowerName`) takes the plural verb. The page's `stake` itself is untouched (its
 * readers key on the record's word).
 * @template {string} S @param {unknown} name @param {S} stake @returns {S | 'gainsMany' | 'losesMany' | 'splitMany' | 'handMany' | 'hurtMany'}
 */
export function stakeWordOf(name, stake) {
  if (!pluralPowerName(String(name))) return stake;
  return stake === 'gains' ? 'gainsMany' : stake === 'loses' ? 'losesMany' : stake === 'split' ? 'splitMany' : stake === 'hand' ? 'handMany' : stake === 'hurt' ? 'hurtMany' : stake;
}

/**
 * A stored stake reason said of a power with a plural name (row 1453): the record keeps its words, the page prints these.
 * A reason that names no "it" and no verb of the power is not here. @type {Readonly<Record<string, string>>}
 */
export const STAKE_REASONS_MANY = Object.freeze({
  [STAKE_REASONS.gainsRival]: 'they already carry more weight than whoever holds the seat',
  [STAKE_REASONS.gainsHolds]: 'they hold what the crisis makes scarce',
  [STAKE_REASONS.loses]: 'their own people feel the crisis first',
  [STAKE_REASONS.split]: 'they gain and lose by it at once',
  [STAKE_REASONS.leadsRevolt]: 'they lead the revolt, and rise or fall with it',
  [STAKE_REASONS.holdsFood]: 'they hold what is left of the food stores',
  [STAKE_REASONS.chargedWithSickness]: 'they hold the emergency powers against the sickness',
  [STAKE_REASONS.leadsInquiry]: 'they lead the inquiry into the betrayal',
  [STAKE_REASONS.claimsToGovern]: 'they claim the right to govern by other means',
  [STAKE_REASONS.courted]: 'both sides are courting them, for a price',
  [STAKE_REASONS.creditorAgent]: 'they speak for the creditor the town owes',
  [STAKE_REASONS.creditors]: 'they hold the debt the town owes',
  [STAKE_REASONS.holdsDebt]: "their houses hold the crown's debt",
  [STAKE_REASONS.infiltrator]: 'they are the outside interest with their own people placed here',
  [STAKE_REASONS.claimsSuccession]: 'they press their own claim to the succession',
  [STAKE_REASONS.leadsChallenge]: 'they lead the challenge to the government',
  [STAKE_REASONS.speaksForNewcomers]: 'they speak for the newcomers',
  [STAKE_REASONS.bargainsAsOne]: 'they bargain with landlords and employers as one',
  [STAKE_REASONS.drawsTheFaithful]: 'they draw people away from the established faith',
  [STAKE_REASONS.aidsRevolt]: 'they have been aiding the revolt in secret',
  [STAKE_REASONS.guildsThreatened]: 'newcomers working outside the guilds threaten their hold on the trades',
  [STAKE_REASONS.claimantsNeedIt]: 'every claimant needs their backing',
  [STAKE_REASONS.warNeedsIt]: 'the call-up and the grieving have made them indispensable',
  [STAKE_REASONS.warDivides]: 'contracts have made some of them rich while others have lost their trade routes',
  [STAKE_REASONS.revoltCutsLabour]: 'the revolt has cut into their labour and their trade',
  [STAKE_REASONS.warCostsIt]: 'trade disruption and requisitions are costing them',
  [STAKE_REASONS.someHoldDebt]: "some of their houses hold the crown's debt",
  [STAKE_REASONS.termsWithOccupier]: 'some of their families have made private terms with the new authority',
  [STAKE_REASONS.pressedToJudge]: 'both sides press them to call the revolt just or sacrilegious',
});

/** The reasons that are a verb alone in the record, each with its subject (ROUND 3, crises, 21). @type {Readonly<Record<string, string>>} */
const REASONS_WITH_THEIR_SUBJECT = Object.freeze({
  [STAKE_REASONS.split]: 'it gains and loses by it at once',
  [STAKE_REASONS.gainsRival]: 'it already carries more weight than whoever holds the seat',
  [STAKE_REASONS.gainsHolds]: 'it holds what the crisis makes scarce',
});
/** Why a power loses by an infiltration, which nobody knows of: nobody feels it yet (ROUND 3, crises, 20). */
const USED_BY_OUTSIDERS = 'the outsiders are using it';
const USED_BY_OUTSIDERS_MANY = 'the outsiders are using them';
/** What a weak seat gives to others, never to whoever holds it: a settlement saved before may hold it so (ROUND 3, crises, 9). */
/** @type {ReadonlyArray<string>} */ const GAINS_OF_A_WEAK_SEAT = Object.freeze([STAKE_REASONS.gainsVacuum, STAKE_REASONS.gainsChurch]);

/** A stored stake reason as a row prints it, in the power's number. @param {unknown} name @param {string} reason @returns {string} */
export function stakeReasonShown(name, reason) {
  if (pluralPowerName(String(name))) return Object.hasOwn(STAKE_REASONS_MANY, reason) ? STAKE_REASONS_MANY[reason] : reason;
  return Object.hasOwn(REASONS_WITH_THEIR_SUBJECT, reason) ? REASONS_WITH_THEIR_SUBJECT[reason] : reason;
}

/**
 * THE STAKES AS A SURFACE PRINTS THEM, A to Z by the powers' names: neighbours in that order who gain, lose or are split for one
 * and the same reason share one row, which names them all and says the reason once ("The Artisans, the Merchants and the Officials
 * lose: their own people feel the crisis first."). A power the crisis has not touched, one in its own quarrel and the one that
 * governs keep rows of their own.
 * @template {{ factionId: string, stake: string, reason: string }} K
 * @param {ReadonlyArray<K>} stakes @returns {Array<{ powers: K[], names: string[], stake: string, reason: string }>} `names`
 *   as the row prints them, the first with its capital
 */
export function stakeRowsOf(stakes) {
  const many = (/** @type {string} */ reason) => { const stored = Object.keys(REASONS_WITH_THEIR_SUBJECT).find((k) => REASONS_WITH_THEIR_SUBJECT[k] === reason) ?? reason; return stored === USED_BY_OUTSIDERS ? USED_BY_OUTSIDERS_MANY : STAKE_REASONS_MANY[stored] ?? stored; };
  /** @type {K[][]} */
  const runs = [];
  for (const k of orderByName(stakes, (/** @type {K} */ x) => powerNameInSentence(x.factionId, true))) {
    const last = runs[runs.length - 1]?.[0];
    if (last && ['gains', 'loses', 'split', 'hand', 'hurt'].includes(k.stake) && last.stake === k.stake && many(last.reason) === many(k.reason)) runs[runs.length - 1].push(k);
    else runs.push([k]);
  }
  return runs.map((powers) => ({
    powers, names: powers.map((k, i) => powerNameInSentence(k.factionId, i === 0)),
    stake: powers.length > 1 ? `${powers[0].stake}Many` : stakeWordOf(powers[0].factionId, powers[0].stake),
    reason: powers.length > 1 ? many(powers[0].reason) : powers[0].reason,
  }));
}

/**
 * The others a power is in an open quarrel with, by the record's own quarrels (`powerStructure.conflicts`, the settled
 * list the page's Tensions block prints), each by its prose form; [] where the record names none.
 * @param {PageSettlement} s @param {string} name @returns {string[]}
 */
function quarrelsOf(s, name) {
  const rows = /** @type {{ powerStructure?: { conflicts?: unknown } }} */ (s).powerStructure?.conflicts;
  /** @type {string[]} */
  const out = [];
  for (const c of Array.isArray(rows) ? rows : []) {
    const parties = Array.isArray(c?.parties) ? c.parties.map(str) : [];
    if (!parties.includes(name)) continue;
    for (const p of parties) if (p && p !== name && !out.includes(powerNameInSentence(p))) out.push(powerNameInSentence(p)); // a simpler base name in its sentence form (the chair's ruling of 2026-12-21)
  }
  return out;
}

/** The shown stakes of a power the crisis has not touched: printed as no row (K25 (c)). */
const UNTOUCHED_SHOWN = new Set(['untouched', 'untouchedMany']);

/** @param {string[]} names @returns {string} "A", "A and B", "A, B and C" */
export const andList = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

/**
 * The stake the page prints, and its reason: the record's own, except a split that is the untouched power's (the record
 * keeps `split` for the waverer's rule; the reader is told the power has no stake yet). TAIL-CRISIS batch 4 (K12): an
 * untouched power is not said to have no stake where the record makes that false. The governing power answers for the
 * crisis (its choice is the one the crisis text names: "City-State Council, which can neither turn people away nor keep
 * them fed"); a power the record's quarrels name is already at odds, with whom. Display only: no record moves, no draw.
 * @param {PageSettlement} s @param {string} govName the governing power's name, or ''
 * @param {{ factionId: string, stake: 'gains' | 'loses' | 'split', reason: string }} k
 * @param {string} [type] the crisis
 * @returns {{ stake: StakeShown, reason: string }}
 */
function stakeShown(s, govName, k, type) {
  if (type === 'infiltrated' && k.stake === 'loses' && k.reason === STAKE_REASONS.loses) return { stake: 'loses', reason: pluralPowerName(k.factionId) ? USED_BY_OUTSIDERS_MANY : USED_BY_OUTSIDERS };
  if (govName && k.factionId === govName && k.stake === 'gains' && GAINS_OF_A_WEAK_SEAT.includes(k.reason)) return stakeShown(s, govName, { ...k, stake: 'split', reason: STAKE_REASONS.untouched }, type);
  if (!(k.stake === 'split' && k.reason === STAKE_REASONS.untouched)) return { stake: stakePrinted(k), reason: STAKE_PRINTED[k.reason] ?? churchLineShown(stakeReasonShown(k.factionId, k.reason), /** @type {never} */ (s)) }; // SOUTH ASIAN BUILD 1, U1: the culture's words
  const many = pluralPowerName(k.factionId);
  if (govName && k.factionId === govName) return { stake: 'answers', reason: many ? 'they govern here' : 'it governs here' };
  const others = quarrelsOf(s, k.factionId);
  if (others.length) return { stake: many ? 'atOddsMany' : 'atOdds', reason: `in ${many ? 'their' : 'its'} own quarrel with ${andList(others)}` };
  return many ? { stake: 'untouchedMany', reason: k.reason.replace(/^it\b/, 'they') } : { stake: 'untouched', reason: k.reason };
}

/**
 * Compose the whole page: one section per active crisis, worst first.
 * @param {PageSettlement | null | undefined} settlement
 * @returns {CrisisPageSection[]}
 */
export function composeCrisisPage(settlement) {
  const s = settlement && typeof settlement === 'object' ? settlement : {};
  const entries = crisisEntriesOf(s);
  if (!entries.length) return [];
  const facts = composeTonightSheet(/** @type {Parameters<typeof composeTonightSheet>[0]} */ (s)).facts;
  // THE PLACE'S OWN NOUN (lane RUNG1-TRUTH unit B, 2026-11-04): the nature copy and the cast's
  // reason vocabulary write "the town" for a place of any size ("a crisis of the town itself",
  // "the town's defence, …"), and rung 1 counted 326 + 8 of 1,000 non-towns printing it. Every
  // sentence this page composes from a fixed vocabulary goes through the estate's ONE
  // substitution, as the fixed pools do (lane TIER-NOUN-POOLS); a town's line is returned by
  // identity. The record's own sentences (summary, hook, the viability note) are their
  // writers' business and are not re-spoken here.
  const noun = tierNounFor(typeof s.tier === 'string' ? s.tier : '');
  const governing = /** @type {{ faction?: unknown, name?: unknown } | null} */ (governingFactionOf(/** @type {never} */ (s)));
  const govName = governing ? str(governing.faction) || str(governing.name) : '';
  /** @template T @param {T} text @returns {T} a non-string passes through untouched */
  const speak = (text) => /** @type {T} */ (typeof text === 'string' ? thorpePrinted(speakTierNoun(text, noun)) : text);
  // ROUND 3, crises (10): whom a crisis is aimed at, or who speaks for an occupier, has a side; a settlement saved before may cast them as the waverer too
  const takenSides = new Set(entries.flatMap(({ entry }) => (effectiveCastOf(/** @type {Parameters<typeof effectiveCastOf>[0]} */ (s), entry).cast?.roles || []).filter((r) => r.role === 'target' || r.role === 'face').map((r) => r.id)));
  const sections = entries.map(({ entry, index }) => {
    const type = str(entry.type);
    const label = crisisNamePrinted(str(entry.label) || type);
    const { cast, edited } = effectiveCastOf(/** @type {Parameters<typeof effectiveCastOf>[0]} */ (s), entry);
    const nature = entry.cast?.nature || null;
    /** @type {CrisisPageSection} */
    const section = {
      id: `crisis.${type || label}`,
      index,
      type,
      label,
      nature,
      line: eventLine(label, entry, noun),
      summary: crisisStoryOf(s, entry),
      hook: thorpePrinted(crisisHookFor(s, entry)),
      cast: (cast?.roles || []).filter((r) => edited || !(r.role === 'waverer' && takenSides.has(r.id))).map((r) => ({
        role: r.role,
        roleLabel: CRISIS_ROLE_LABEL[r.role] || r.role,
        kind: r.kind,
        id: r.id,
        doorId: castDoorId(s, r.kind, r.id),
        name: r.name,
        reason: speak(castReasonSaid(r.reason)), // R1: the next-in-line note is the builder's, not printed
        temporary: !!r.temporary,
      })),
      // Row 639: the line of a part nobody has is left out where the crisis can do without the part; a needed part keeps it.
      absent: (cast?.absent || []).filter((a) => !PARTS_DONE_WITHOUT.has(a.role))
        .map((a) => ({ role: a.role, roleLabel: CRISIS_ROLE_LABEL[a.role] || a.role, reason: speak(ABSENCE_PRINTED[a.reason] ?? a.reason) })),
      edited,
      // TAIL-CRISIS-6 (the chair's ruling K25 (c), 2026-11-15, vetoable by the owner): a power the crisis has truly not
      // touched (no stake of its own, no quarrel the record names, not the governing power) takes NO ROW: "has no stake yet"
      // claims a future nobody knows, and silence is true. Its record keeps its `split` for the waverer's rule.
      stakes: (entry.cast?.stakes || []).flatMap((k) => {
        const shown = stakeShown(s, govName, k, type);
        if (UNTOUCHED_SHOWN.has(shown.stake)) return [];
        return [{ factionId: k.factionId, doorId: castDoorId(s, 'faction', k.factionId), stake: shown.stake, reason: speak(shown.reason) }];
      }),
      levers: (entry.cast?.levers || []).map((l) => ({
        institution: l.institution,
        doorId: castDoorId(s, 'institution', l.institution),
        holderName: l.holderName,
        holderDoorId: l.holderId ? castDoorId(s, 'npc', l.holderId) : null,
      })),
      castHeld: 'cast' in entry,
      seeFirst: (entry.cast?.playersSeeFirst || []).flatMap((id) => facts.filter((f) => f.id === id).map((f) => ({ id: f.id, label: f.label, text: f.text }))),
      ifNothingIsDone: thorpePrinted(churchLineShown(crisisNoteFor(s, entry), /** @type {never} */ (s))), // SOUTH ASIAN BUILD 1, U1
    };
    return { section, rank: entry.cast?.rank || Number.MAX_SAFE_INTEGER };
  });
  return sections
    .map((x, at) => ({ ...x, at }))
    .sort((a, b) => (a.rank - b.rank) || (a.at - b.at))
    .map((x) => x.section);
}
import { thorpePrinted } from '../display/thorpePrinted.js'; // row 1463: the smallest size's word as printed
import { orderByName } from '../display/nameOrder.js';
import { crisisStoryOf } from './crisisStory.js'; // at the end, so no cited line moves
