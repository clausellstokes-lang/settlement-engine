/**
 * domain/voices/cardsOf.js — THE CARD ADAPTERS (S-G1): the six card kinds a quote may sit on, read off the record by the
 * readers the cards themselves print from (VOICES-CARDS' `survey/cards/A-cards.md`, `D-speakers.md`, `E-states.md`; the
 * chair's rulings E28).
 *
 *   cardsOf(settlement, { customTraditions })   every card of the six kinds, in TAB ORDER (the crisis first, ruling 8):
 *                                               { kind, id, tab, label, state, pools, weight, silent, tiers, house, power,
 *                                                 exclude, fill, wrongedFit }
 *
 * ONE CARD A THING (ruling 4): a seat power is its roster row (`FactionRow`) alone, never the seat card; a tension is its
 * History card (`TensionRow`) alone, never the Overview's row. A SURFACE SHOWS A QUOTE ONLY WHERE IT SHOWS THE CARD
 * (ruling 5): the surfaces read this one list.
 *
 * STABLE IDS (ruling 7): a person `npc.id`; the crisis `crisis.<type>` (its page section's own id); an institution its
 * catalogue id where it has one, else its name; a power its BORN POSITION in the roster (`powerCardId(name, settlement)`,
 * point 124e U3); a tension its `type`; a tradition its stored `rec.id` once the town is lit, else its element and act. A
 * DM's rename of a custom house with no catalogue id re-deals that one card's quote. A RENAME OF A POWER RE-DEALS NO CARD
 * (point 124e U3, the chair's rulings V-8 (5) and K8-16): the card's key was read from the power's NAME, so the ruling
 * power's rename moved the page in 425 of C's 900 towns and another card's quote in 160 (READER VOICES 3, 6d8ce6472); keyed
 * on the born position, every power renamed moves 0 of 600 towns (`docs/chair/2026-11-30/power-cascade/results/u3-proof.txt`).
 * The `{seat}` fill changes the words of a quote that names the renamed power, never its card.
 *
 * THE WEIGHT (VOICES-CARDS' C-weight table, the owner's to sign with the numbers): `WEIGHTY` below, one predicate a kind.
 * Everything else is lesser. NAMED FOR THE CHAIR: C's institution row also counts an Impaired house weighty; the chain
 * sets that say "Impaired" are read by a component helper the domain may not import,
 * so this predicate reads the crisis role and the mark alone (88 houses of 34,407 on C were Impaired).
 *
 * A card's SPEAKERS are given as TIERS of people (the first tier is the card's own: the house's face and people, the
 * power's members, the crisis's cast, the rite's keepers; the next is anyone else), filtered for the reader by the plan.
 * Which tier a kind and state draws from is the plan's rule, decided from the record, never from a pool's lines (a line
 * added to a pool moves no speaker).
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/voices/voicePlan.test.js
 */
import { FAMILY_GROUPS, SILENT_FAMILIES, houseFamilyOf } from './houseFamily.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { coupContenders, coupRiskLabel } from '../rulingPowerCoup.js';
import { isSeatVacant } from '../people/seatKeeper.js';
import { cardHouseOf, facesByHouse, isHousePublic } from '../people/cardPowers.js';
import { holdsMembership, membersByRank } from '../people/membership.js';
import { isHideableHouse, isVeiledPower } from '../people/cardVeil.js';
import { isCriminalPower } from '../people/allegiance.js';
import { seatHouseFaceOf } from '../dossier/seatHolder.js';
import { derivePowerStrata } from '../dossier/powerStrata.js';
import { printedRuleNameOf } from '../seat/seatRead.js'; import { rulerInOneSeat } from '../seat/rulerOfOnePower.js';
import { composeCrisisPage, stakeReasonShown } from '../crisis/crisisPage.js';
import { STAKE_REASONS } from '../crisis/crisisCast.js';
import { crisisNounOf, rowStoppedBy, rowVentureMark, stoppingCrisesOf, supplyOfHouse } from '../display/crisisStoppedRow.js';
import { shownTraditionsOf } from '../traditions/shownTraditions.js';
import { describeTraditions } from '../traditions/traditionDescription.js';
import { legitimacyCrisisOf } from '../facts/legitimacyCrisis.js';
import { powerNameWithArticle } from '../display/powerSentenceName.js';
import { crisisCardId, institutionCardId, personCardId, powerCardId, tensionCardId, traditionCardId } from './cardIds.js';
import { factionArchetype } from '../factionArchetypes.js';
import { raisedByCrisis } from '../../data/blocNames.js';
import { NPC_UNAVAILABLE_STATUSES } from '../entities/npcs.js';
import { stressPowerRowOf } from '../people/stressPowerFaces.js';
import { groundsPageOf, personGroundsOf } from './personGrounds.js';

/** The tabs a quote can sit on, in the plan's order (ruling 8: the crisis card first, then tab order). */
export const VOICE_TABS = Object.freeze(['crisis', 'institutions', 'power', 'npcs', 'traditions', 'history']);

/** A current tension's type → the group its lines are keyed on (A-keys §3, with ruling L-1's merges). */
export const TENSION_GROUP = Object.freeze(/** @type {Record<string, string>} */ ({
  legitimacy_crisis: 'rule', tyranny: 'rule', popular_uprising: 'rule', succession_crisis: 'rule', leadership_vacuum: 'rule',
  guild_conflict: 'trade', trade_dispute: 'trade',
  resource_scarcity: 'want', demographic_pressure: 'want',
  outside_debt: 'money', market_crash: 'money', trade_collapse: 'money', economic_disparity: 'money',
  plague_years: 'calamity', great_fire: 'calamity', great_flood: 'calamity',
  religious_tension: 'faith', heresy_trial: 'faith', pilgrimage_surge: 'faith',
  // the chair's ruling G1-1 (3): a corruption scandal and a fear of infiltrators or an occupation's legacy are states of
  // their own, keyed on the tension's type (the lines the writer wrote for them, `needs: type`)
  crime_wave: 'crime', corruption_scandal: 'graft',
  generational_divide: 'neighbours', population_friction: 'neighbours', disputed_land: 'neighbours',
  infiltration_fear: 'mistrust', occupation_legacy: 'mistrust',
  external_threat: 'threat',
  magical_controversy: 'arcane', wild_magic: 'arcane',
}));

/**
 * THE HOUSES OF ONE FAMILY WHOSE HEAD STANDS AT NO STALL AND AT NO BENCH (round 1, class 14): a market's lines are a stallholder's and a workshop's a
 * crafter's own, so the guilds, the banks and the great trading houses have a pool of their own, and the office of the dues the hall's.
 * Read for the lines alone: the house's family, which others key on, stands.
 */
const LINES_OF_ANOTHER = Object.freeze(/** @type {ReadonlyArray<readonly [string, RegExp]>} */ ([
  ['hall', /customs house/i],
  ['guild', /merchant guilds?|craft guilds?|banking|international trade center|warehouse|auction house|\bmint\b|assay office|caravan masters' exchange/i],
]));
/** @param {string} family @param {unknown} name the house's catalogue name @returns {string} the family whose lines its people speak */
const linesFamilyOf = (family, name) => (FAMILY_GROUPS.handed.includes(family) ? LINES_OF_ANOTHER.find(([, re]) => re.test(str(name)))?.[0] : null) ?? family;

/**
 * WHO IS IN A CRISIS IS NO BYSTANDER OF IT (round 1, class 15): the pools of these groups speak as one who watches ("I say good morning to all of
 * them, to be safe."), so nobody the crisis casts in these roles speaks from them, on the crisis card or on their own.
 */
const WATCHED_CRISES = Object.freeze(['seat', 'rising', 'newcomers', 'hunger', 'infiltrated', 'debt', 'faith']);
const IN_THE_QUARREL = Object.freeze(['voice', 'face', 'instigator', 'target', 'exploiter', 'profiteer', 'collaborator']);

/** A crisis kind → the group its lines are keyed on (A-keys §4). */
export const CRISIS_GROUP = Object.freeze(/** @type {Record<string, string>} */ ({
  succession_void: 'seat', politically_fractured: 'seat', wartime: 'war', occupied: 'war', recently_betrayed: 'trust',
  // THE CHAIR'S RULING V-3 (A): an infiltrated town knows of no betrayal ("…and nobody there knows it"), so the infiltrated
  // crisis has its own pool, whose lines notice odd things without knowing of agents; `crisis.trust` is the betrayed one's
  infiltrated: 'infiltrated', indebted: 'debt', monster_pressure: 'raids', famine: 'hunger', insurgency: 'rising',
  slave_revolt: 'rising', under_siege: 'siege', mass_migration: 'newcomers', plague_onset: 'sickness',
  religious_conversion: 'faith',
}));

/**
 * RULING 3's preference: where a tension's line speaks for "one it has wronged", a person whose house family fits the
 * tension's group comes first (the traders for a quarrel over trade or a crime wave, the market for money trouble).
 * NAMED FOR THE CHAIR: the table is this seat's reading of the lines' `seen` column; a group it does not name has none.
 */
export const WRONGED_FIT = Object.freeze(/** @type {Record<string, ReadonlyArray<string>>} */ ({
  trade: Object.freeze(['workshop', 'market']),
  money: Object.freeze(['market', 'inn', 'workshop']),
  crime: Object.freeze(['workshop', 'market', 'inn']),
  want: Object.freeze(['grain', 'field']),
}));

/**
 * THE CHAIR'S RULING V-3 (C): the crisis's noun as the VOICES' lines want it, BARE ("siege", "outbreak", "famine", "war").
 * The lines say "the {crisisNoun}" (their slot values tried were the bare nouns), and `crisisStoppedRow.js :: crisisNounOf`
 * gives the page's own reading, "the siege", which this leaf does not change for its other readers. Null where the
 * crisis has no noun (a line with the slot then is not spoken there).
 * @param {string} kind @returns {string | null}
 */
export function voiceCrisisNounOf(kind) {
  const n = crisisNounOf(kind);
  return n ? n.replace(/^the\s+/i, '') : null;
}

/** A rite's act → its pool (A-keys §5: the acts of `data/traditionCorpus.js`). */
const TRADITION_ACT_POOLS = Object.freeze(['feast', 'fair', 'procession', 'offering', 'vigil', 'contest']);

/**
 * THE WEIGHTY TABLE (VOICES-CARDS' C-weight, proposed; the owner's to sign beside the numbers). A card is weighty when its
 * kind's predicate holds; else lesser.
 */
export const WEIGHTY = Object.freeze({
  crisis: () => true,
  tension: (/** @type {{ severity: string[] }} */ t) => t.severity.includes('catastrophic'),
  power: (/** @type {{ ruler: boolean, stake: boolean }} */ p) => p.ruler || p.stake,
  institution: (/** @type {{ crisisRole: boolean, marked: boolean }} */ i) => i.crisisRole || i.marked,
  tradition: (/** @type {{ element: string }} */ r) => r.element === 'founding',
  person: (/** @type {{ influence: string, inCast: boolean }} */ n) => n.influence === 'high' || n.inCast,
});

/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v.trim() : '');
/** @param {unknown} v @returns {Record<string, unknown>} */
const rec = (v) => (v && typeof v === 'object' ? /** @type {Record<string, unknown>} */ (v) : {});

/**
 * THE CHAIR'S RULING V-4 (A): a person not in town says nothing. The availability union, READ and never re-typed
 * (`entities/npcs.js :: NPC_UNAVAILABLE_STATUSES`: dead, exiled, jailed, removed), and 'missing', consumer-paired with its
 * reason as `worldPulse/envoyCasting.js` pairs it: a missing person is absent from the settlement and cannot be asked.
 * `active` and `retired` speak.
 */
const UNAVAILABLE_SPEAKER_STATUSES = new Set([...NPC_UNAVAILABLE_STATUSES, 'missing']);

/**
 * A named person of the record the plan may sign a quote with: named, not ousted, in town (V-4 (A)), and whose house the
 * public may see (`cardPowers.js :: isHousePublic`: VOICES-CARDS' D, "the one function"). A veiled face is never a speaker.
 * The liar is chosen through the same test.
 * @param {unknown} npc @returns {boolean}
 */
export function isLawfulSpeaker(npc) {
  const n = rec(npc);
  return !!str(n.name) && !!str(n.id) && !n.ousted && !UNAVAILABLE_SPEAKER_STATUSES.has(str(n.status))
    && isHousePublic(/** @type {never} */ (n));
}

/**
 * @typedef {object} VoiceCard
 * @property {'crisis'|'institution'|'power'|'person'|'tradition'|'tension'} kind
 * @property {string} id the card's stable id (ruling 7)
 * @property {string} tab one of VOICE_TABS
 * @property {string} label what the card is of (for a measure's eye)
 * @property {string} state the card's state key (A-keys)
 * @property {string[]} pools the SAID_LINES pools its lines come from
 * @property {'weighty'|'lesser'} weight
 * @property {string | null} silent why the card never speaks (its kind or state), or null
 * @property {Array<Array<Record<string, unknown>>>} tiers its speakers by tier (lawful or not: the plan filters)
 * @property {string | null} house the house a keeper's line speaks for (an institution's, a person's own)
 * @property {string | null} power the power a member's line speaks for (a power card's own)
 * @property {Set<string>} exclude people who may never voice this card (a grievance's own officers: ruling 3)
 * @property {{ crisisNoun?: string, good?: string, seat?: string }} fill the slots' values the card can give
 * @property {ReadonlyArray<string>} wrongedFit the house families ruling 3 prefers for a grievance
 * @property {Record<string, unknown> | null} npc a person card's own person
 * @property {string | null} keeperTier0 the keepers of a rite are the first tier (the line's "keeper of the rites")
 * @property {string | null} [supply] the state of a house that is stopped or short for want of a good (its versions say which, `cardWords.js`)
 * @property {string | null} catalogId the card's house's catalogue id (an institution's own; a person's house's): what
 *   answers a line's card-level words (`cardWords.js`)
 * @property {boolean} body whether a power card's power is a body by the record (V-4 (J)); true on every other card
 * @property {string | null} archetype a power card's kind (`factionArchetype`, the stored category first): what answers a
 *   line's power-kind words (`cardWords.js :: POWER_WORDS`); null on every other card
 * @property {ReadonlyArray<string>} governments the SEAT card's page's Government houses, by catalogue id (sorted; the owner's
 *   record, live houses only): what answers "decides round a table" (V-9 (2)); empty on every other card
 * @property {ReadonlyArray<import('./personGrounds.js').Ground>} [grounds] a PERSON card's grounds (`personGrounds.js`), each a pool
 *   with its fill; absent on every other card
 * @property {string | null} band the SEAT card's band, the page's own read of the seat (`coupRiskLabel(coupContenders(s))`):
 *   what sets its state and answers "no rival for the seat" (V-9 (13)-a); null on every other card
 */

/**
 * Every card, in tab order. `customTraditions`: the DM's authored traditions the Traditions tab merges in (its store).
 * `shared`: the page is one its maker shared, so nobody whispers a rumour of the town (voicePlan.js).
 * @param {Record<string, unknown> | null | undefined} settlement
 * @param {{ customTraditions?: unknown, shared?: boolean }} [options]
 * @returns {VoiceCard[] & { context: VoiceContext }}
 */
export function cardsOf(settlement, options = {}) {
  const s = rec(settlement);
  const npcs = /** @type {Record<string, unknown>[]} */ ((Array.isArray(s.npcs) ? s.npcs : []).filter((n) => n && typeof n === 'object'));
  const byId = new Map(npcs.map((n) => [str(n.id), n]));
  const crises = composeCrisisPage(s);
  const crisisNoun = crises.length ? voiceCrisisNounOf(crises[0].type) || '' : '';
  const castIds = new Set(crises.flatMap((c) => c.cast.filter((r) => r.kind === 'npc').map((r) => str(r.id))));
  // THE CHAIR'S RULING V-7 (10): THE RUIN FILTER. A house a calamity razed, an abandonment emptied or a close shut stays in the
  // roster stamped inactive (`institutions/institutionRoster.js`): it has no card, and lends no speaker by its house (its
  // people's own cards fall silent `house-ruined`, no liar speaks for it (`voicePlan.js :: liarOf`), and no tradition keeps it
  // (`traditions/traditionDescription.js` names the live houses alone)
  const institutions = /** @type {Record<string, unknown>[]} */ (liveInstitutions(s).filter((i) => i && typeof i === 'object'));
  const instByName = new Map(institutions.map((i) => [str(i.name), i]));
  // V-9 (2): the page's Government houses by catalogue id, the seat card's fact for "decides round a table" (the plan is the
  // owner's alone, so the owner's record: every live house; a house with no catalogue id answers nothing)
  const governments = Object.freeze([...new Set(institutions.filter((i) => i.category === 'Government').map((i) => str(i.catalogId)).filter(Boolean))].sort());
  const faces = facesByHouse(npcs);
  const peopleOf = (/** @type {string} */ house) => npcs.filter((n) => cardHouseOf(n) === house);
  const strata = derivePowerStrata(/** @type {never} */ (s), { audience: 'owner' });
  const ruler = strata.powers.find((p) => p.role === 'ruler') || null;
  const seatName = ruler ? str(ruler.seatOf) || str(ruler.name) : '';
  // THE CHAIR'S RULING V-9 (10) (04:19 UTC 2026-11-29): where the ruling power holds the seat of ANOTHER named power (the
  // strata's ruler has `seatOf`: "Merchant Guilds holds the governing seat" of the Town Mayor), BOTH rows are of the seat:
  // the governing body's card takes the seat's state, and every "of the seat" test answers by this set, never one name
  const seatNames = new Set([ruler ? str(ruler.name) : '', seatName].filter(Boolean));
  // V-9 (13)-a (ruled 06:03 UTC 2026-11-29): THE SEAT CARD's STATE IS THE PAGE's OWN WORD FOR THE SEAT, read from the call
  // the prose makes (`printProse.js`: `coupRiskLabel(coupContenders(r))`), never re-derived by a count of its own: Stable,
  // Holding (rivals stand, none has moved: the secure seat's pool), Contested, Critical
  // V-9 (14): the seat stands empty (the governing row's `vacant`, read by its one reader)
  const seatVacant = isSeatVacant(/** @type {never} */ (s));
  const contendersRead = coupContenders(/** @type {never} */ (s));
  const band = contendersRead ? coupRiskLabel(contendersRead) : null;
  const seatMembers = new Set(npcs.filter((n) => [...seatNames].some((p) => holdsMembership(n, p))).map((n) => str(n.id)));
  const fillSeat = seatName ? powerNameWithArticle(printedRuleNameOf(s, () => seatName), false) : ''; // the seat is the government's
  const stopping = stoppingCrisesOf(s);
  const lever = new Set(crises.flatMap((c) => [...c.levers.map((l) => str(l.institution)), ...c.cast.filter((r) => r.kind === 'institution').map((r) => str(r.id))]));
  const stakes = new Set(crises.flatMap((c) => c.stakes.map((k) => str(k.factionId))));
  const gainers = new Set(crises.flatMap((c) => c.stakes.filter((k) => k.stake === 'gains').map((k) => str(k.factionId))));
  // THE CHAIR'S RULING V-4 (D): THE OCCUPIER's PEOPLE ARE NOT THE TOWN's VOICES. A member of the power a crisis names as the
  // occupier (`gainsOccupier`) signs no quote but on their own house's card or their own person card (D-2, below; the liar's
  // draw excludes them), and that power's own card is silent (`occupier`).
  const occupierPowers = new Set(crises.flatMap((c) => c.stakes.filter((k) => k.reason === STAKE_REASONS.gainsOccupier).map((k) => str(k.factionId))));
  const occupierPeople = new Set(npcs.filter((n) => [...occupierPowers].some((p) => holdsMembership(n, p))).map((n) => str(n.id)));
  /** @type {VoiceCard[]} */
  const cards = [];
  const inPower = (/** @type {(row: Record<string, unknown>) => boolean} */ is) => {
    const names = strata.roster.filter((r) => is(rec(r.faction))).map((r) => str(r.name));
    return npcs.filter((n) => names.some((p) => holdsMembership(n, p))).map((n) => str(n.id));
  };
  // the people of a power that a crisis raised of its own are never its bystanders; in a war "the soldiers" are not named by one of them
  const ofRaised = inPower((f) => [f.faction, f.name, ...(Array.isArray(f.formerNames) ? f.formerNames : [])].some(raisedByCrisis));
  const underArms = new Set([...inPower((f) => str(f.category) === 'military'), ...npcs.filter((n) => FAMILY_GROUPS.arms.includes(houseFamilyOf(instByName.get(cardHouseOf(n) || '') || null) || '')).map((n) => str(n.id))]);
  /** Everyone who is in some crisis here, by id. @type {Set<string>} */
  const inTheQuarrel = new Set(ofRaised);
  // who rules speaks for no other power: on the card of one that does not hold the seat they are no mouth (seat/rulerOfOnePower.js)
  const rulerId = str(rec(rulerInOneSeat(s, npcs)).id);
  // V-4 D-2 (18:16 UTC, replacing (D)'s "on any card"): an occupier's member speaks only of what is THEIR OWN: the card of a
  // house they keep (its keeper, works-there and watch-officer mouths: `voicePlan.js :: speakerAdmits`) and their own person
  // card; every other card excludes them
  const ownOccupiers = (/** @type {Partial<VoiceCard>} */ c) => new Set(
    c.kind === 'institution' && c.house ? npcs.filter((n) => occupierPeople.has(str(n.id)) && cardHouseOf(n) === c.house).map((n) => str(n.id))
      : c.kind === 'person' && c.npc && occupierPeople.has(str(c.npc.id)) ? [str(c.npc.id)] : []);
  /** @param {Partial<VoiceCard> & { kind: VoiceCard['kind'], id: string, tab: string }} c */
  const push = (c) => { const own = ownOccupiers(c); cards.push(/** @type {VoiceCard} */ ({
    label: '', state: '', pools: [], weight: 'lesser', silent: null, tiers: [], house: null, power: null,
    fill: {}, wrongedFit: [], npc: null, keeperTier0: null, catalogId: null, archetype: null, body: true, governments: [], band: null, ...c,
    exclude: new Set([...(c.exclude || []), ...[...occupierPeople].filter((id) => !own.has(id))]),
  })); };

  // ── THE CRISIS (ruling 8: first) ──
  for (const c of crises) {
    const group = Object.hasOwn(CRISIS_GROUP, c.type) ? CRISIS_GROUP[c.type] : null;
    const cast = c.cast.filter((r) => r.kind === 'npc').map((r) => byId.get(str(r.id))).filter(Boolean);
    // THE CHAIR'S RULING V-2, AS V-4 (C) NARROWS IT: the cause of a crisis never voices it as one who suffers it. The
    // cause is the POWER the record names:
    //   • the powers its stakes name as the cause: the occupier (`gainsOccupier`), the power a revolt raised to lead it
    //     (`leadsRevolt`);
    //   • the cast's instigator power: its own `kind: 'faction'` instigator row (`crisisCast.js :: instigatorCandidates`);
    //   • and (C-2) the cast's instigator PERSONS themselves.
    // An instigator's other memberships are not the cause, and a power the stakes say LOSES never is. None of the cause's
    // people voices the card; the floor takes the next speaker, or the card is silent.
    const losesPowers = new Set(c.stakes.filter((k) => k.stake === 'loses').map((k) => str(k.factionId)));
    const causePowers = new Set(c.stakes.filter((k) => k.reason === STAKE_REASONS.gainsOccupier || k.reason === stakeReasonShown(k.factionId, STAKE_REASONS.leadsRevolt)).map((k) => str(k.factionId)));
    for (const r of c.cast) if (r.role === 'instigator' && r.kind === 'faction') causePowers.add(str(r.id) || str(r.name));
    // V-4 C-2 (18:16 UTC): THE INSTIGATORS THEMSELVES STAY OUT. The cause is the cast's instigator PERSONS and the members of
    // the cause powers (the cast's faction row, gainsOccupier, leadsRevolt) alone: an instigator's OTHER powers are not the
    // cause (V-4 (C): "the other powers an instigator also belongs to are NOT the cause"), and a power that loses never is
    const instigators = new Set(c.cast.filter((r) => r.kind === 'npc' && r.role === 'instigator').map((r) => str(r.id)));
    for (const p of losesPowers) causePowers.delete(p);
    const cause = new Set([...instigators, ...npcs.filter((n) => [...causePowers].some((p) => holdsMembership(n, p))).map((n) => str(n.id))]);
    const gains = group === 'seat' ? c.stakes.filter((k) => k.stake === 'gains').map((k) => str(k.factionId)) : [];
    const watched = group && WATCHED_CRISES.includes(group)
      ? [...c.cast.filter((r) => r.kind === 'npc' && IN_THE_QUARREL.some((part) => part === r.role)).map((r) => str(r.id)), ...npcs.filter((n) => gains.some((p) => holdsMembership(n, p))).map((n) => str(n.id))] : [];
    push({
      kind: 'crisis', id: crisisCardId(c), tab: 'crisis', label: c.label, state: group || '', pools: group ? [`crisis.${group}`] : [],
      weight: 'weighty', silent: group ? null : 'no-pool', tiers: [/** @type {Record<string, unknown>[]} */ (cast), npcs],
      fill: { crisisNoun: voiceCrisisNounOf(c.type) || '' }, exclude: new Set([...cause, ...ofRaised, ...watched, ...(c.type === 'wartime' ? underArms : [])]),
    });
    for (const id of [...cause, ...watched]) inTheQuarrel.add(id);
  }

  // ── THE INSTITUTIONS ──
  /** The condition of a house: its pools and slot values, or why it is silent. @param {Record<string, unknown>} inst */
  const conditionOf = (inst) => {
    const family = houseFamilyOf(inst);
    if (!family || SILENT_FAMILIES.includes(family)) return { family, silent: `family-${family}`, pools: [], state: '', fill: {}, marked: false };
    if (isHideableHouse(inst)) return { family, silent: 'hideable', pools: [], state: '', fill: {}, marked: false };
    const stopped = rowStoppedBy(s, 'house', inst, stopping);
    if (stopped) return { family, silent: null, pools: ['institution.any-crisismarked'], state: 'crisismarked', fill: { crisisNoun: voiceCrisisNounOf(stopped) || crisisNoun }, marked: true };
    if (rowVentureMark(s, 'house', inst)) return { family, silent: 'failing', pools: [], state: 'failing', fill: {}, marked: true };
    const lack = supplyOfHouse(s, inst.name);
    const good = lack?.nouns[0];
    if (lack?.mark) return { family, silent: null, pools: ['institution.any-short'], state: 'short', fill: good && good.split(/\s+/).length <= 2 ? { good } : {}, marked: true, supply: lack.state };
    const lines = linesFamilyOf(family, inst.name);
    if (crises.length) return { family, silent: null, pools: [`institution.${lines}-ordinary`, 'institution.any-crisisunmarked'], state: 'crisisunmarked', fill: { crisisNoun }, marked: false };
    return { family, silent: null, pools: [`institution.${lines}-ordinary`], state: 'ordinary', fill: {}, marked: false };
  };
  for (const inst of institutions) {
    const name = str(inst.name);
    if (!name) continue;
    const cond = conditionOf(inst);
    const face = faces.get(name) || seatHouseFaceOf(/** @type {never} */ (s), name) || null;
    const people = peopleOf(name).filter((n) => n !== face);
    push({
      kind: 'institution', id: institutionCardId(inst), tab: 'institutions', label: name, state: `${cond.family}-${cond.state}`,
      pools: cond.pools, silent: cond.silent, weight: WEIGHTY.institution({ crisisRole: lever.has(name), marked: cond.marked }) ? 'weighty' : 'lesser',
      tiers: [face ? [face] : [], people], house: name, fill: cond.fill, catalogId: str(inst.catalogId) || null, supply: 'supply' in cond ? cond.supply : null,
    });
  }

  // ── THE POWERS (the roster row: FactionRow) ──
  const legit = /** @type {Record<string, unknown>} */ (rec(rec(s.powerStructure).publicLegitimacy));
  const capture = str(rec(s.powerStructure).criminalCaptureState);
  for (const r of strata.roster) {
    const name = str(r.name);
    if (!name) continue;
    const id = powerCardId(name, s);
    const isRuler = r.powerRole === 'ruler';
    // V-9 (10): the row named by the seat (`seatOf`) is the governing body: of the seat as the ruler's own row is
    const isSeat = isRuler || seatNames.has(name);
    // and on a seat card its people are THE SEAT's (either row: this row's own first, then the other's), its others of
    // neither row (the cure of 06:03 UTC: the other row's members stood in the governed's tier)
    const ownMembers = membersByRank(npcs, name);
    const members = isSeat ? [...new Map([...ownMembers, ...[...seatNames].filter((p) => p !== name).flatMap((p) => membersByRank(npcs, p))]
      .map((n) => [str(n.id), n])).values()] : ownMembers;
    const criminal = isCriminalPower(r.faction) || isVeiledPower(r.faction);
    // R123: a power a crisis raised of its own is silent, renamed by its maker or not: every line of these pools is of a body
    // that works and pays as the rest do and wants more say, which those who hold the food or the debt are not
    const raised = [name, ...(/** @type {unknown[]} */ (Array.isArray(rec(r.faction).formerNames) ? rec(r.faction).formerNames : []))].some(raisedByCrisis);
    let state = 'lesser-standing';
    if (isSeat) {
      const critical = band === 'Critical. The seat could fall';
      // V-9 (13)-b (ruled 16:52 UTC 2026-11-29): the legitimacy's doubt is read from the FLAGS its label is made from (the
      // score's band: `isContested` 30 to 45, `isLegitimacyCrisis` under 30), never the label's wording; DOUBTED BEFORE
      // CONTESTED (the public's consent fails before a rival weighs; the page says both)
      const doubted = critical || legitimacyCrisisOf(s) === true || legit.isContested === true || legit.isLegitimacyCrisis === true;
      state = ['corrupted', 'capture'].includes(capture) ? 'seat-captured' : doubted ? 'seat-doubted'
        : band === 'Contested' ? 'seat-contested' : 'seat-secure';
    } else if (r.powerRole === 'contender') state = 'lesser-contender';
    // A POWER'S CARD QUOTES ITS OWN PEOPLE AND NOBODY ELSE (the chair's word on round 1, class 5, which replaced V-4 (B)'s order of the
    // governed first): nothing on the card says that a speaker is of another power, so a stranger's complaint read as the ruler's
    // own. On a seat card its own are the seat's (either row). The outsiders' lines stay in their pools, unsaid here
    const tiers = [members];
    // THE CHAIR'S READING V-1 (a): the power a crisis says GAINS by it (the occupier) is the doubt's cause, not a party
    // aggrieved by it: its members never voice a doubted or captured seat
    const exclude = ['seat-doubted', 'seat-captured'].includes(state)
      ? new Set(npcs.filter((n) => [...gainers].some((p) => holdsMembership(n, p))).map((n) => str(n.id))) : new Set(rulerId && !isSeat ? [rulerId] : []);
    push({
      kind: 'power', id, tab: 'power', label: name, state,
      pools: criminal || occupierPowers.has(name) || raised || (isSeat && seatVacant) ? [] : [`power.${state}`],
      // V-9 (14) (the chair's ruling of 21:45 UTC 2026-11-29): a VACANT seat's cards are silent. The page says "Stands
      // empty; the succession is unsettled", and every seat pool says someone holds the seat (seat-contested's member lines
      // presume a holder); no pool for an empty seat exists, and no new line is written without the chair
      silent: criminal ? 'criminal-power' : occupierPowers.has(name) ? 'occupier' : raised ? 'crisis-power' : isSeat && seatVacant ? 'vacant-seat' : null,
      weight: WEIGHTY.power({ ruler: isRuler, stake: stakes.has(name) || stakes.has(id) }) ? 'weighty' : 'lesser',
      tiers, power: name, exclude, fill: fillSeat ? { seat: fillSeat } : {},
      // the power's KIND, read as its card-kind words read it (G1-9; `cardWords.js :: POWER_WORDS`): the stored category first
      archetype: factionArchetype(r.faction || name),
      governments: isSeat ? governments : [],
      band: isSeat ? band : null,
      // THE CHAIR'S RULING V-4 (J): whether the power is a BODY, by the record: the fact the page's own leaderless line
      // reads (`people/stressPowerFaces.js :: stressPowerRowOf`'s `leaderless`: the Grain Holders' "It is no one body: …")
      body: !/\bno one body\b/i.test(str(stressPowerRowOf(s, r.faction)?.leaderless)),
    });
  }

  // ── THE PEOPLE (a person's own card: a line of their own trade; the power's own face, three of its own) ──
  // PEOPLE VOICES 1 (N-77 point 3 to N-96 point 2): and the grounds a person speaks on (`personGrounds.js`), their trade's
  // pools the first of them; a card of no house speaks where the record gives it a ground
  const seatCard = cards.find((c) => c.kind === 'power' && !c.silent && c.state.startsWith('seat-')) || null;
  const groundsPage = groundsPageOf(s, seatNames, seatCard ? seatCard.state : null);
  for (const npc of npcs) {
    const id = personCardId(npc);
    if (!id || !str(npc.name)) continue;
    const house = cardHouseOf(npc);
    const inst = house ? instByName.get(house) : null;
    const cond = inst ? conditionOf(inst) : null;
    const powerFace = !house && Array.isArray(npc.memberships) && npc.memberships.length > 0;
    const workPools = cond && !cond.silent ? cond.pools : powerFace ? ['person.powerface'] : [];
    // RUMORS 1 (N-108 point 2 (f)): THE WHISPER, one of the town's rumors in this person's mouth, the last ground (on one line, so no cited line moves)
    const whisper = options.shared ? null : whisperGroundOf(s, npc); const grounds = [...personGroundsOf(s, npc, groundsPage, { pools: workPools, fill: /** @type {Record<string, string>} */ (cond ? cond.fill : {}) }), ...(whisper ? [/** @type {any} */ (whisper)] : [])].filter((g) => g.ground !== 'stress' || !inTheQuarrel.has(id));
    const pools = [...new Set(grounds.map((g) => g.pool))];
    // V-7 (10): a house the ruin filter takes out lends its people no card of their own by it
    const ruined = !!house && !inst;
    const silent = !isLawfulSpeaker(npc) ? 'not-lawful' : ruined ? 'house-ruined' : cond ? cond.silent : powerFace || grounds.length ? null : 'no-house';
    push({
      kind: 'person', id, tab: 'npcs', label: str(npc.name), state: cond ? `${cond.family}-${cond.state}` : powerFace ? 'powerface' : '',
      pools, silent, weight: WEIGHTY.person({ influence: str(npc.influence), inCast: castIds.has(id) }) ? 'weighty' : 'lesser',
      tiers: [[npc]], house: house || null, npc, fill: cond ? cond.fill : {}, catalogId: inst ? str(inst.catalogId) || null : null, grounds,
    });
  }

  // ── THE TRADITIONS ──
  const shown = shownTraditionsOf(/** @type {never} */ (s), options.customTraditions);
  const lit = !shown.preview;
  const described = describeTraditions(shown.recs, /** @type {never} */ (s), { audience: 'owner' });
  shown.recs.forEach((r, at) => {
    const motif = rec(r.coreMotif);
    const element = str(motif.element);
    const act = str(motif.act);
    const named = described[at] ? described[at].named : { houses: [], powers: [] };
    const keepers = [
      ...named.houses.map((h) => faces.get(h) || null).filter(Boolean),
      ...named.powers.flatMap((p) => membersByRank(npcs, p).slice(0, 3)),
    ];
    const pools = [...(TRADITION_ACT_POOLS.includes(act) ? [`tradition.${act}`] : []), ...(crises.length ? ['tradition.any-crisis'] : [])];
    push({
      kind: 'tradition', id: traditionCardId(r, lit), tab: 'traditions', label: str(r.name), state: act,
      pools, silent: pools.length ? null : 'no-pool', weight: WEIGHTY.tradition({ element }) ? 'weighty' : 'lesser',
      tiers: [/** @type {Record<string, unknown>[]} */ (keepers), npcs], fill: { crisisNoun }, keeperTier0: 'keeper',
    });
  });

  // ── THE TENSIONS (the History card: TensionRow) ──
  const current = rec(s.history).currentTensions;
  const tensions = /** @type {unknown[]} */ (Array.isArray(current) ? current : []);
  const rosterNames = new Set(strata.roster.map((r) => str(r.name)));
  for (const tension of tensions) {
    const t = rec(tension);
    const type = str(t.type);
    if (!type) continue;
    const group = Object.hasOwn(TENSION_GROUP, type) ? TENSION_GROUP[type] : null;
    const severity = (Array.isArray(t.severity) ? t.severity : [t.severity]).map(str);
    // RULING 3: never a member of a power the tension names (a grievance is never voiced by an officer of the power it
    // complains of); a quarrel over the rule is never voiced by the seat's own
    const named = /** @type {unknown[]} */ (Array.isArray(t.factions) ? t.factions : []).map(str).filter((f) => rosterNames.has(f));
    const exclude = new Set(npcs.filter((n) => named.some((/** @type {string} */ p) => holdsMembership(n, p))).map((n) => str(n.id)));
    if (group === 'rule') for (const m of seatMembers) exclude.add(m);
    const fit = group && Object.hasOwn(WRONGED_FIT, group) ? WRONGED_FIT[group] : [];
    const fitted = fit.length ? npcs.filter((n) => fit.includes(houseFamilyOf(instByName.get(cardHouseOf(n) || '') || null) || '')) : [];
    push({
      kind: 'tension', id: tensionCardId(t), tab: 'history', label: type, state: group || '', pools: group ? [`tension.${group}`] : [],
      silent: group ? null : 'no-pool', weight: WEIGHTY.tension({ severity }) ? 'weighty' : 'lesser',
      tiers: fitted.length ? [fitted, npcs] : [npcs], exclude, wrongedFit: fit, fill: {},
    });
  }

  for (const c of cards) c.fill = { ...c.fill, ...(fillSeat && !c.fill.seat ? { seat: fillSeat } : {}) };
  return attachContext(cards, { seatName, seatNames, seatMembers, instByName, occupierPeople });
}

/** @typedef {{ seatName: string, seatNames: Set<string>, seatMembers: Set<string>, instByName: Map<string, Record<string, unknown>>, occupierPeople: Set<string> }} VoiceContext */
/**
 * The page-level facts a line's speaker rule reads, carried on the list (not on each card).
 * @param {VoiceCard[]} cards @param {VoiceContext} ctx
 * @returns {VoiceCard[] & { context: VoiceContext }}
 */
function attachContext(cards, ctx) {
  return Object.assign(cards, { context: ctx });
}
import { whisperGroundOf } from '../rumors/whisper.js'; // RUMORS 1: at the end of the file, so no cited line moves
