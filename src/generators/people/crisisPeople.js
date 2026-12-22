/**
 * people/crisisPeople.js: THE PEOPLE A CRISIS BRINGS (R81, the owner's word of 2026-12-22), under the grid's law. A crisis adds no
 * power of its own there (`data/governmentGrid.js :: CRISIS_ROWS`), so the people its row would have faced are made here: a
 * claimant is a member of the Nobility, the creditor's agent and the grain holder of the Merchants, a new preacher of Religion.
 * Where that power is not listed, and for one that leans on none (an investigator, a split realm's speakers, the newcomers'
 * or the emigrants' spokesman, a peacemaker), the person stands in the crisis's own cast and leaves with it. Every one but the
 * outsiders' agent is named in that cast; the agent is veiled, as before.
 *
 * The rebels and the Occupiers keep a row, and so their people (`castPowers.js`). A council's and the hunters' people are the
 * faces of the houses that stand, as before.
 * @enforced-by tests/generators/crisisAddsNoPower.test.js
 */
import { bornNameOf } from '../../data/basePowerNames.js';
import { titleForHolder } from '../../data/holderTitleForms.js';
import { CLAIMANT_FACE } from '../../data/stressPowerFaces.js';
import { migrationDirectionOfConfig } from '../../domain/migrationDirection.js';
import { membershipInPower, veiledCardIdFor } from '../../domain/people/cardVeil.js';
import { structuralStandingOf } from '../../domain/people/membership.js';
import { seatPowerOf } from '../../domain/seat/governmentRecord.js';
import { factionArchetype } from '../../domain/factionArchetypes.js';
import { createPRNG } from '../../kernel/prng.js';
import { resolveGenerationWorldLaw } from '../generationContext.js';
import { getInstFlags } from '../helpers.js';
import { warGoesWell } from '../power/stressFactions.js';
import { boundReflexives } from '../../data/people/personMention.js';
import { raiseToOfficeBand } from './castPowers.js';
import { dealGoals, refuseWantsBesideSecrets } from './goals.js';
import { seatPoolFor } from './poolMap.js';
import { drawCardHooks, mintPowerFace, onStream } from './representatives.js';
import { governingSeatOf, lordSeatOf, seatsFor, townNameLedger } from './nameMaker.js';
import { otherMintRowFor } from './mintTitles.js';
import { dealingLinesOfTown } from './dealingLinesOfTown.js';

/** @typedef {{ title: string, role: string, category: string, titleKey: string }} Face */
/**
 * One person of a crisis. `of`: the archetype of the power it is a member of; `says`: its line in the crisis's cast, null for
 * the one who is never named there; `second`: made in a village or a larger place alone; `where`: only where this holds.
 * @typedef {Readonly<{ face: Face, of?: string, says: string | null, second?: boolean, where?: (config: any, institutions: any[]) => boolean }>} Brought
 */

/** The table's row of an `other` power's face, by the name it was born with. @param {string} power @returns {Face} */
const faceOf = (power) => { const { fallback: _fallback, ...face } = otherMintRowFor(power); return face; };
const leaving = (/** @type {any} */ config) => migrationDirectionOfConfig(config) === 'departures';

/** @type {Readonly<Record<string, ReadonlyArray<Brought>>>} */
export const PEOPLE_OF_A_CRISIS = Object.freeze({
  succession_void: [{ face: CLAIMANT_FACE, of: 'noble', says: 'presses a claim to the seat' }, { face: CLAIMANT_FACE, of: 'noble', says: 'presses a rival claim to the seat', second: true }],
  indebted: [{ face: faceOf("Creditor's Representative"), of: 'merchant', says: 'speaks for the creditor' }],
  famine: [{ face: { title: 'the grain factor', role: 'Merchant', category: 'economy', titleKey: 'merchant' }, of: 'merchant', says: 'holds what is left of the food stores' }],
  religious_conversion: [{ face: { title: 'the new preacher', role: 'Street Preacher', category: 'other', titleKey: 'priest' }, of: 'religious', says: 'preaches the new faith' }],
  recently_betrayed: [{ face: faceOf('The Inquiry'), says: 'leads the inquiry into the betrayal' }],
  politically_fractured: [{ face: faceOf('The Independent Bloc'), says: 'speaks for those who claim the right to govern by other means' }, { face: faceOf('Third Bloc (Neutrals)'), says: 'speaks for those both sides are courting', second: true }],
  infiltrated: [{ face: { title: "the outsiders' agent", role: 'Leader', category: 'other', titleKey: 'lord' }, says: null }],
  mass_migration: [
    { face: faceOf("Newcomers' Settlement"), says: 'speaks for the newcomers', where: (config) => !leaving(config) },
    { face: { title: "the emigrants' spokesman", role: 'Spokesman', category: 'other', titleKey: 'elder' }, says: 'speaks for those who are leaving', where: leaving },
  ],
  wartime: [{ face: faceOf('Peace Movement'), says: 'argues for peace', where: (config, institutions) => !warGoesWell(getInstFlags(config, institutions)) }],
});

const SMALL = Object.freeze(['thorp', 'hamlet']);

/**
 * The people the standing crises brought, whole cards, each on a stream of its own (no other draw moves), and each one's row in
 * the crisis's cast.
 * @param {any} settlement the assembled record @param {ReadonlyArray<string>} crises the types that stand, the worst first
 * @param {ReadonlyArray<any>} people everyone already made @param {string} seed the record's seed
 * @returns {Array<{ crisis: string, card: any, row: import('../../domain/crisis/crisisCast.js').CastRow | null }>}
 */
export function peopleOfTheCrises(settlement, crises, people, seed) {
  const tier = String(settlement.tier || 'town');
  const config = settlement.config || {};
  const institutions = Array.isArray(settlement.institutions) ? settlement.institutions : [];
  const factions = settlement.powerStructure?.factions || [];
  const culture = String(config.culture || 'germanic');
  const governing = seatPowerOf(settlement) || null;
  const govSeat = governingSeatOf(culture, governing, undefined, seed);
  const names = townNameLedger([...people], govSeat ? [govSeat] : []);
  const texts = (/** @type {(card: any) => any} */ of) => new Set(people.map(of).flat().filter(Boolean));
  const mintCtx = {
    tier, culture, config, economicState: settlement.economicState, powerStructure: settlement.powerStructure, institutions,
    worldLaw: resolveGenerationWorldLaw(null, config),
    hookRegistry: {
      titles: texts((c) => c?.plotHooks || []), themes: new Set(), tells: texts((c) => c?.personality?.tell), speech: texts((c) => c?.personality?.speech),
      features: texts((c) => c?.physical?.feature), goals: texts((c) => c?.goal?.short), secrets: texts((c) => c?.secret?.what),
    },
  };
  /** the hooks the town already tells, by their words */
  const told = texts((c) => c?.plotHooks || []);
  /** @type {ReturnType<typeof peopleOfTheCrises>} */
  const made = [];
  for (const crisis of crises) {
    (PEOPLE_OF_A_CRISIS[crisis] || []).forEach((brought, at) => {
      if ((brought.second && SMALL.includes(tier)) || (brought.where && !brought.where(config, institutions))) return;
      const power = brought.of ? factions.find((/** @type {any} */ f) => !f.of && factionArchetype(f) === brought.of && f.hidden !== true) : null;
      const hidden = brought.says === null;
      const slug = `crisis_${crisis}_${at + 1}`;
      const id = hidden ? veiledCardIdFor(seed, slug) : `npc_${slug}`;
      const noble = brought.face === CLAIMANT_FACE;
      const house = noble ? `${bornNameOf('Nobility')} ${slug}` : null; // each claimant's own seat
      const naming = {
        id, houseKey: null, veiled: hidden, noblePower: house, seat: house ? seatsFor(culture, [house], undefined, names.heldSeats, seed).get(house) ?? null : null,
        lordSeat: lordSeatOf(governing, govSeat), townName: settlement.name ?? null, takenNames: names.takenNames, takenGivens: names.takenGivens, heldSeats: names.heldSeats, birth: seed,
      };
      const card = /** @type {any} */ (onStream(createPRNG(seed).fork('crisis-people').fork(slug), () => mintPowerFace(brought.face, mintCtx, { naming })));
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
      made.push({ crisis, card, row: hidden ? null : { role: 'voice', kind: 'npc', id, name: card.name, reason: /** @type {string} */ (brought.says), temporary: !power } });
    });
  }
  if (!made.length) return made;
  // each one's wants, as the cast's own are dealt; nobody already made is dealt again
  const keep = new Set(people.map((c) => String(c?.id)));
  const ties = Array.isArray(settlement.relationships) ? settlement.relationships : [];
  const dealt = dealGoals(settlement, [...people, ...made.map((m) => m.card)], ties, createPRNG(seed).fork('crisis-people'), { keep });
  const wanting = new Map(refuseWantsBesideSecrets(settlement, dealt, ties, { keep }).map((c) => [String(c?.id), c]));
  const bound = made.map((m) => boundReflexives(wanting.get(m.card.id) ?? m.card));
  // how they deal, beside everyone already made: a line of a pair somebody holds gives way to the pair's next (the town's own pass)
  const dealing = dealingLinesOfTown([...people, ...bound], seed, { keep }).slice(people.length);
  return made.map((m, i) => ({ ...m, card: dealing[i] }));
}
