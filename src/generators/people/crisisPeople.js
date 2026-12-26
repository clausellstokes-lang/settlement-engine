/**
 * people/crisisPeople.js: THE PEOPLE A CRISIS BRINGS (R81 and R123, the owner's words of 2026-12-22), under the grid's law
 * (`data/governmentGrid.js :: CRISIS_ROWS`).
 *
 * WHERE THE CRISIS RAISES A POWER OF ITS OWN (the Grain Holders, the Creditors, the rival faith, the Newcomers), that power's first is
 * the person, made with it (`castPowers.js`): nobody is made here, and the crisis's cast names that first (`crisisCast.js ::
 * raisedVoiceOf`).
 *
 * WHERE NO SUCH ROW STANDS, the people it would have faced are made here: a claimant is a member of the Nobility, the creditor's agent
 * and the grain factor of the Merchants, a new preacher of Religion. Where that power is not listed, and for one that leans on none
 * (an investigator, a split realm's speakers, the newcomers' or the emigrants' spokesman, a peacemaker), the person stands in the
 * crisis's own cast and leaves with it. Every one but the outsiders' agent is named in that cast; the agent is veiled, as before.
 *
 * The rebels and the Occupiers keep a row, and so their people (`castPowers.js`). A council's and the hunters' people are the
 * faces of the houses that stand, as before.
 *
 * WHERE THE PEOPLE ARE HELD (a change by hand works the town over), nobody is made: whoever stands already is named again.
 * @enforced-by tests/generators/crisisAddsNoPower.test.js
 */
import { bornNameOf } from '../../data/basePowerNames.js';
import { temperamentYieldsToSecret } from '../../data/npcData.js';
import { titleForHolder } from '../../data/holderTitleForms.js';
import { CLAIMANT_FACE } from '../../data/stressPowerFaces.js';
import { migrationDirectionOfConfig } from '../../domain/migrationDirection.js';
import { membershipInPower, veiledCardIdFor } from '../../domain/people/cardVeil.js';
import { structuralStandingOf } from '../../domain/people/membership.js';
import { RAISED_VOICES, raisedVoiceOf } from '../../domain/crisis/crisisCast.js';
import { ACCEPTS_NO_SEAT, DISSENTERS_SPEAKER } from '../../domain/crisis/speakerOfTheSplit.js';
import { seatPowerOf } from '../../domain/seat/governmentRecord.js';
import { factionArchetype } from '../../domain/factionArchetypes.js';
import { crimeFactionNameOf, crimeSignalOf, withTownsOwnUnderworld } from '../../domain/crimeSignal.js';
import { createPRNG } from '../../kernel/prng.js';
import { resolveGenerationWorldLaw } from '../generationContext.js';
import { getInstFlags } from '../helpers.js';
import { warGoesWell } from '../power/stressFactions.js';
import { wartimeGoesWell } from '../stressNarrative.js';
import { boundReflexives } from '../../data/people/personMention.js';
import { CarriedSecrets, raiseToOfficeBand } from './castPowers.js';
import { dealGoals, refuseWantsBesideSecrets } from './goals.js';
import { seatPoolFor } from './poolMap.js';
import { drawCardHooks, mintPowerFace, onStream } from './representatives.js';
import { governingSeatOf, lordSeatOf, seatsFor, townNameLedger } from './nameMaker.js';
import { otherMintRowFor } from './mintTitles.js';
import { dealingLinesOfTown } from './dealingLinesOfTown.js';
import { drawTies } from './ties.js';
import { seatedRulerOf } from '../../domain/seat/seatOffice.js';

/** @typedef {{ title: string, role: string, category: string, titleKey: string }} Face */
/**
 * One person of a crisis. `of`: the archetype of the power it is a member of where the crisis raises none of its own; `says`: its
 * line in the crisis's cast, null for the one who is never named there; `second`: made in a village or a larger place alone;
 * `where`: only where this holds.
 * @typedef {Readonly<{ face: Face, of?: string, says: string | null, second?: boolean, where?: (config: any, institutions: any[], stress?: any) => boolean }>} Brought
 */

/** The table's row of an `other` power's face, by the name it was born with. @param {string} power @returns {Face} */
const faceOf = (power) => { const { fallback: _fallback, ...face } = otherMintRowFor(power); return face; };
const leaving = (/** @type {any} */ config) => migrationDirectionOfConfig(config) === 'departures';

/** @type {Readonly<Record<string, ReadonlyArray<Brought>>>} */
export const PEOPLE_OF_A_CRISIS = Object.freeze({
  succession_void: [{ face: CLAIMANT_FACE, of: 'noble', says: 'presses a claim to the seat' }, { face: CLAIMANT_FACE, of: 'noble', says: 'presses a rival claim to the seat', second: true }],
  indebted: [{ face: faceOf("Creditor's Representative"), of: 'merchant', says: RAISED_VOICES.indebted.says }],
  famine: [{ face: faceOf('Grain Holders'), of: 'merchant', says: RAISED_VOICES.famine.says }],
  religious_conversion: [{ face: faceOf('New Faith Community'), of: 'religious', says: RAISED_VOICES.religious_conversion.says }],
  recently_betrayed: [{ face: faceOf('The Inquiry'), says: 'leads the inquiry into the betrayal' }],
  politically_fractured: [{ face: { ...faceOf('The Independent Bloc'), title: DISSENTERS_SPEAKER }, says: ACCEPTS_NO_SEAT }, { face: faceOf('Third Bloc (Neutrals)'), says: 'speaks for those both sides are courting', second: true }],
  infiltrated: [{ face: { title: "the outsiders' agent", role: 'Leader', category: 'other', titleKey: 'lord' }, says: null }],
  mass_migration: [
    { face: faceOf("Newcomers' Settlement"), says: RAISED_VOICES.mass_migration.says, where: (config) => !leaving(config) },
    { face: { title: "the emigrants' spokesman", role: 'Spokesman', category: 'other', titleKey: 'elder' }, says: 'speaks for those who are leaving', where: leaving },
  ],
  wartime: [{ face: faceOf('Peace Movement'), says: 'argues for peace', where: (config, institutions, stress) => !(wartimeGoesWell(stress) ?? warGoesWell(getInstFlags(config, institutions))) }],
});

const SMALL = Object.freeze(['thorp', 'hamlet']);

/**
 * The people the standing crises brought, whole cards, each on a stream of its own (no other draw moves), and each one's row in
 * the crisis's cast. No card for the first of a power the crisis raised: that person is made already.
 * @param {any} settlement the assembled record @param {ReadonlyArray<string>} crises the types that stand, the worst first
 * @param {ReadonlyArray<any>} people everyone already made @param {string} seed the record's seed @param {boolean} [held] whether the people are held
 * @returns {Array<{ crisis: string, card: any | null, row: import('../../domain/crisis/crisisCast.js').CastRow | null, ties?: any[] }>} `ties`: the new ties, with the first new card
 */
export function peopleOfTheCrises(settlement, crises, people, seed, held = false) {
  const tier = String(settlement.tier || 'town');
  const config = settlement.config || {};
  const institutions = Array.isArray(settlement.institutions) ? settlement.institutions : [];
  const factions = settlement.powerStructure?.factions || [];
  const culture = String(config.culture || 'germanic');
  const governing = seatPowerOf(settlement) || null;
  const govSeat = governingSeatOf(culture, governing, undefined, seed);
  const names = townNameLedger([...people], govSeat ? [govSeat] : []);
  const texts = (/** @type {(card: any) => any} */ of) => new Set(people.map(of).flat().filter(Boolean));
  const carried = (/** @type {string} */ text) => withTownsOwnUnderworld(text, crimeSignalOf({ seats: factions, estate: institutions }), crimeFactionNameOf(factions)); // no thieves' guild the place lacks, as every other card's
  const mintCtx = {
    tier, culture, config, economicState: settlement.economicState, powerStructure: settlement.powerStructure, institutions,
    worldLaw: resolveGenerationWorldLaw(null, config),
    hookRegistry: {
      titles: texts((c) => c?.plotHooks || []), themes: new Set(), tells: texts((c) => c?.personality?.tell), speech: texts((c) => c?.personality?.speech),
      features: texts((c) => c?.physical?.feature), goals: texts((c) => c?.goal?.short), secrets: new CarriedSecrets(texts((c) => c?.secret?.what), carried),
    },
  };
  /** the hooks the town already tells, by their words */
  const told = texts((c) => c?.plotHooks || []);
  /** @type {ReturnType<typeof peopleOfTheCrises>} */
  const made = [];
  for (const crisis of crises) {
    const raised = raisedVoiceOf(settlement, crisis);
    if (raised) { made.push({ crisis, card: null, row: raised }); continue; }
    (PEOPLE_OF_A_CRISIS[crisis] || []).forEach((brought, at) => {
      if ((brought.second && SMALL.includes(tier)) || (brought.where && !brought.where(config, institutions, settlement.stress))) return;
      const power = brought.of ? factions.find((/** @type {any} */ f) => !f.of && factionArchetype(f) === brought.of && f.hidden !== true) : null;
      const hidden = brought.says === null;
      const slug = `crisis_${crisis}_${at + 1}`;
      const id = hidden ? veiledCardIdFor(seed, slug) : `npc_${slug}`;
      const named = (/** @type {any} */ card) => (hidden ? null : { role: /** @type {const} */ ('voice'), kind: /** @type {const} */ ('npc'), id, name: card.name, reason: /** @type {string} */ (brought.says), temporary: card.temporary === true });
      if (held) {
        const standing = people.find((c) => String(c?.id) === id);
        if (standing) made.push({ crisis, card: null, row: named(standing) });
        return;
      }
      const noble = brought.face === CLAIMANT_FACE;
      const house = noble ? `${bornNameOf('Nobility')} ${slug}` : null; // each claimant's own seat
      const naming = {
        id, houseKey: null, veiled: hidden, noblePower: house, seat: house ? seatsFor(culture, [house], undefined, names.heldSeats, seed).get(house) ?? null : null,
        lordSeat: lordSeatOf(governing, govSeat), townName: settlement.name ?? null, takenNames: names.takenNames, takenGivens: names.takenGivens, heldSeats: names.heldSeats, birth: seed,
      };
      const card = /** @type {any} */ (onStream(createPRNG(seed).fork('crisis-people').fork(slug), () => mintPowerFace(brought.face, mintCtx, { naming })));
      if (card.secret?.what) card.secret = { ...card.secret, what: carried(card.secret.what) };
      temperamentYieldsToSecret(card); // 10e-temper: as every other card's
      card.id = id;
      // one hook a card and none told twice (`drawCardHooks`, the cast's one writer): a line the town already tells is drawn again
      if (card.plotHooks?.some((/** @type {unknown} */ hook) => told.has(String(hook).trim()))) {
        drawCardHooks([card], () => brought.face.category, createPRNG(seed).fork('crisis-people'), config, { ...mintCtx.hookRegistry, titles: told }, { worldLaw: mintCtx.worldLaw, institutions, tier });
      }
      for (const hook of card.plotHooks || []) told.add(String(hook).trim());
      card.title = titleForHolder(brought.face.title, card.gender);
      card.role = card.title;
      card.memberships = power ? [membershipInPower(power)] : [];
      card.importance = 'minor';
      card.structuralRank = structuralStandingOf({ memberships: card.memberships }).standing;
      if (power) Object.assign(card, { institution: { kind: 'power', key: power.faction, family: null, title: brought.face.title, veiled: card.memberships[0].veiled }, crisisIds: [crisis] });
      else if (hidden) card.institution = { kind: 'power', key: 'An unseen interest', family: null, title: brought.face.title, veiled: true };
      else { delete card.institution; Object.assign(card, { temporary: true, temporaryKind: 'voice', crisisIds: [crisis] }); }
      if (noble) raiseToOfficeBand(card, seatPoolFor(tier).role);
      names.add(card.name);
      made.push({ crisis, card, row: named(card) });
    });
  }
  const cards = made.flatMap((m) => (m.card ? [m.card] : []));
  if (!cards.length) return made;
  // each one's wants, as the cast's own are dealt; nobody already made is dealt again
  const keep = new Set(people.map((c) => String(c?.id)));
  // ONE TIE EACH, as every card of the town has, on a stream of their own; a voice that leaves with its crisis has none; nobody
  // else's moves, and one who had none because they were alone here has theirs now
  const standing = Array.isArray(settlement.relationships) ? settlement.relationships : [];
  const tied = new Set(standing.map((t) => t?.from));
  const staying = new Set([...people, ...cards].flatMap((c) => (c.temporary || tied.has(c.id) ? [] : [c.id])));
  const own = !cards.some((c) => !c.temporary) ? [] : drawTies([...people, ...cards], { config, institutions, tier: settlement.tier, government: settlement.powerStructure?.government ?? null,
    ruler: seatedRulerOf(settlement.powerStructure), seated: settlement.powerStructure }, createPRNG(seed).fork('crisis-people'), { sources: staying });
  // everybody's place with the newcomers among them, by the one sum, before the newcomers' wants read a rank
  const placed = { ...settlement, _seed: seed };
  const { ties } = settleStanding(placed, [...people, ...cards], [...standing, ...own]);
  if (placed.townPlaces) settlement.townPlaces = placed.townPlaces;
  const dealt = dealGoals(settlement, [...people, ...cards], ties, createPRNG(seed).fork('crisis-people'), { keep });
  const wanting = new Map(refuseWantsBesideSecrets(settlement, dealt, ties, { keep }).map((c) => [String(c?.id), c]));
  const bound = cards.map((c) => boundReflexives(wanting.get(c.id) ?? c));
  // how they deal, beside everyone already made: a line of a pair somebody holds gives way to the pair's next (the town's own pass)
  const dealing = dealingLinesOfTown([...people, ...bound], seed, { keep }).slice(people.length);
  return made.map((m) => (m.card ? { ...m, card: dealing[cards.indexOf(m.card)], ties: m.card === cards[0] ? ties : [] } : m)); // a power nobody speaks for brings no card
}
import { settleStanding } from './settleStanding.js'; // at the end, so no cited line moves
