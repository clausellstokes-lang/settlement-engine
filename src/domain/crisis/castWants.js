/**
 * domain/crisis/castWants.js: WHAT A PERSON OF A CRISIS'S CAST WANTS BECAUSE OF IT.
 *
 * The lines of a role (`CAST_WANTS`), and those a crisis has for itself (`CRISIS_CAST_WANTS`). A line is read after "Wants to": it begins
 * with a verb and is short enough to say aloud (tonightSheet.js :: isVoiceableWant). `castWantOf` gives a person the line with the highest
 * rendezvous rank of person, crisis and role among those that are true of the person and the place: no roll, and the same line whenever it
 * is asked again.
 * Read by the card (generators/people/crisisWants.js lays the line as what the person wants now), by the Tonight sheet for a cast person
 * whose card carries no want, and by the check that reads the sheet against the record (coherence/crisisFactFindings.js).
 */
import { curbOf } from '../seat/crisisCurb.js';
import { CRISIS_NOUN } from './crisisNoun.js';
import { pickRendezvous } from '../../kernel/proseHash.js';
import { powerNameInProse } from '../display/governanceAccount.js';
import { defenseFactsOf } from '../defense/defenseFacts.js';
import { lineText } from '../facts/drawDeclared.js';
import { migrationDirectionOfStress } from '../migrationDirection.js';
import { isSeatVacant } from '../people/seatKeeper.js';

/** @typedef {{ id: string, text: string }} CastWant  a role's want, by its own id (written once, never renumbered) */
/** @typedef {Readonly<Record<string, ReadonlyArray<CastWant>>>} CastWants */

/**
 * The roles of any crisis. The slots: {scarce} what the crisis makes scarce, {noun} the crisis, {house} the person's own power, {people}
 * that power's people.
 */
export const CAST_WANTS = Object.freeze(/** @type {Record<string, ReadonlyArray<CastWant>>} */ ({
  instigator: Object.freeze([
    Object.freeze({ id: 'instigator.1', text: 'keep pressing until the seat gives way, and not be seen doing it.' }),
    Object.freeze({ id: 'instigator.2', text: 'use this crisis to take the seat for themselves.' }),
    Object.freeze({ id: 'instigator.3', text: 'be the one people turn to when the seat fails.' }),
  ]),
  brunt: Object.freeze([
    Object.freeze({ id: 'brunt.1', text: 'get {people} their fair share of the {scarce}.' }),
    Object.freeze({ id: 'brunt.2', text: 'be heard by the seat before the {noun} takes what {people} have left.' }),
    Object.freeze({ id: 'brunt.3', text: 'hold {people} together through the {noun}.' }),
  ]),
  lever: Object.freeze([
    Object.freeze({ id: 'lever.1', text: 'decide who gets the {scarce}, and not be blamed by those who go without.' }),
    Object.freeze({ id: 'lever.2', text: 'keep {house} working through the {noun}.' }),
    Object.freeze({ id: 'lever.3', text: 'share out the {scarce} without making enemies over it.' }),
  ]),
  exploiter: Object.freeze([
    Object.freeze({ id: 'exploiter.1', text: 'sell {scarce} for as much as they can get while others go without.' }),
    Object.freeze({ id: 'exploiter.2', text: 'come out of the {noun} richer than they went in, without anyone tracing how.' }),
  ]),
  defender: Object.freeze([
    Object.freeze({ id: 'defender.1', text: 'hold the line through the {noun} with the people they have.' }),
    Object.freeze({ id: 'defender.2', text: 'keep {house} standing long enough for someone else to end the {noun}.' }),
  ]),
  // whoever should help the place through it, and has a secret that betrays it
  guilty: Object.freeze([
    Object.freeze({ id: 'guilty.1', text: 'come through the {noun} with their secret still safe.' }),
    Object.freeze({ id: 'guilty.2', text: 'keep people too busy with the {noun} to ask questions.' }),
    Object.freeze({ id: 'guilty.3', text: 'be safely out of reach before anyone asks the right question.' }),
  ]),
}));

/** @param {string} id `<crisis>.<role>.<n>` @param {string} text @returns {CastWant} */
const want = (id, text) => Object.freeze({ id, text });

/**
 * The lines a crisis has for itself, by `<crisis>.<role>`, read before the roles' own: for whoever it brought (`voice`, and the outsiders' `agent`, whom no
 * cast names), for the first of the rebels (`leader`), for the ruler it is aimed at (`target`), and for the parts only an occupation, a
 * debt, a siege, a war or an infiltration has. `leaving` is a migration whose people go.
 */
export const CRISIS_CAST_WANTS = Object.freeze(/** @type {CastWants} */ ({
  'famine.voice': Object.freeze([
    want('famine.voice.1', 'sell what is left of the stores slowly, and only to those who can pay.'),
    want('famine.voice.2', 'keep the stores from being taken by force.'),
    want('famine.voice.3', 'be thanked for feeding people, and be paid for it as well.'),
  ]),
  'mass_migration.voice': Object.freeze([
    want('mass_migration.voice.1', 'find the newcomers work and a roof before people here lose patience.'),
    want('mass_migration.voice.2', 'be given a say in what happens to the newcomers.'),
    want('mass_migration.voice.3', 'keep the newcomers out of trouble until people here are used to them.'),
  ]),
  'leaving.voice': Object.freeze([
    want('leaving.voice.1', 'see that everyone who wants to go can leave safely, with what they own.'),
    want('leaving.voice.2', 'leave before they are made to stay.'),
    want('leaving.voice.3', 'hear those in charge say openly why so many are leaving.'),
  ]),
  'monster_pressure.brunt': Object.freeze([
    want('monster_pressure.brunt.1', 'bring {people} through the raids alive.'),
    want('monster_pressure.brunt.2', 'never let {people} stand guard alone.'),
    want('monster_pressure.brunt.3', 'hold {people} together through the raids, and remember who helped.'),
  ]),
  'monster_pressure.exploiter': Object.freeze([
    want('monster_pressure.exploiter.1', 'be paid for protection by people too afraid to refuse.'),
    want('monster_pressure.exploiter.2', 'buy cheaply from people the raids have frightened into leaving.'),
    want('monster_pressure.exploiter.3', 'get rich on the raids and let nobody know how.'),
  ]),
  'politically_fractured.voice': Object.freeze([
    want('politically_fractured.voice.1', 'be treated as an equal by whoever ends up in the seat.'),
    want('politically_fractured.voice.2', 'keep their own side together until the others come to terms.'),
    want('politically_fractured.voice.3', 'see an agreement signed that their own side can live with.'),
  ]),
  'politically_fractured.target': Object.freeze([
    want('politically_fractured.target.1', 'win one side over before they all turn on the seat.'),
    want('politically_fractured.target.2', 'be accepted as the rightful ruler by enough people to govern.'),
    want('politically_fractured.target.3', 'keep the others talking until they are too tired to fight.'),
  ]),
  'succession_void.voice': Object.freeze([
    want('succession_void.voice.1', 'be named to the seat before anyone looks too closely at the claim.'),
    want('succession_void.voice.2', 'win over enough people to take the seat without a fight.'),
    want('succession_void.voice.3', 'get the claim put in writing, where nobody can argue with it.'),
  ]),
  'insurgency.leader': Object.freeze([
    want('insurgency.leader.1', 'win over enough people that the seat has to give way.'),
    want('insurgency.leader.2', 'see the seat change hands without bloodshed.'),
    want('insurgency.leader.3', 'make whoever holds the seat answer to the people here.'),
    want('insurgency.leader.4', 'win a say for people who have never had one.'),
  ]),
  'insurgency.target': Object.freeze([
    want('insurgency.target.1', 'keep the seat until this is over, and remember who stood by them.'),
    want('insurgency.target.2', 'learn who is behind the unrest.'),
    want('insurgency.target.3', 'give way just enough to stay in the seat.'),
  ]),
  'slave_revolt.leader': Object.freeze([
    want('slave_revolt.leader.1', 'see every one of their people free, and safe from being taken back.'),
    want('slave_revolt.leader.2', 'win freedom in writing, so that no later ruler can take it back.'),
    want('slave_revolt.leader.3', 'hold the revolt together until the other side agrees to talk.'),
  ]),
  'slave_revolt.target': Object.freeze([
    want('slave_revolt.target.1', 'end the revolt before word of it spreads.'),
    want('slave_revolt.target.2', 'find out who helped the revolt begin.'),
    want('slave_revolt.target.3', 'talk to the rebels in secret.'),
  ]),
  'religious_conversion.voice': Object.freeze([
    want('religious_conversion.voice.1', 'win over whoever holds the seat, because the rest will follow.'),
    want('religious_conversion.voice.2', 'preach in the open without being driven out.'),
    want('religious_conversion.voice.3', 'bring over one more household before the season ends.'),
  ]),
  'religious_conversion.target': Object.freeze([
    want('religious_conversion.target.1', 'keep the two sides from coming to blows.'),
    want('religious_conversion.target.2', 'hold on to the seat until this is over.'),
    want('religious_conversion.target.3', 'give both sides just enough to stay in the seat.'),
  ]),
  'recently_betrayed.voice': Object.freeze([
    want('recently_betrayed.voice.1', 'name whoever sold the place out, no matter who it turns out to be.'),
    want('recently_betrayed.voice.2', 'find proof before the one responsible learns how close the inquiry is.'),
    want('recently_betrayed.voice.3', 'finish the inquiry without accusing the wrong person.'),
  ]),
  'recently_betrayed.target': Object.freeze([
    want('recently_betrayed.target.1', 'find out what was sold, and to whom, before the buyer uses it.'),
    want('recently_betrayed.target.2', 'learn who else knew about the betrayal.'),
    want('recently_betrayed.target.3', 'be trusted again by the people here.'),
  ]),
  'infiltrated.agent': Object.freeze([
    want('infiltrated.agent.1', 'be trusted here a little longer.'),
    want('infiltrated.agent.2', 'find out what they were sent to find out, and leave unnoticed.'),
    want('infiltrated.agent.3', 'find one more person here who can be bought.'),
  ]),
  'infiltrated.instigator': Object.freeze([
    want('infiltrated.instigator.1', 'keep people from asking who is really deciding things.'),
    want('infiltrated.instigator.2', 'get friends of the outsiders into every post worth having.'),
    want('infiltrated.instigator.3', 'use what the outsiders know to come out ahead of the seat.'),
  ]),
  'infiltrated.collaborator': Object.freeze([
    want('infiltrated.collaborator.1', 'be paid for what they tell the outsiders, and never be asked about it.'),
    want('infiltrated.collaborator.2', 'be out of it before anyone works out who has been talking.'),
    want('infiltrated.collaborator.3', 'learn who the outsiders really are before helping them again.'),
  ]),
  'under_siege.treater': Object.freeze([
    want('under_siege.treater.1', lineText({ text: 'agree on terms with the besiegers before the food runs out.', needs: ['crisis: siege'] })),
    want('under_siege.treater.2', lineText({ text: 'find out what the besiegers would accept, without being called a traitor.', needs: ['crisis: siege'] })),
    want('under_siege.treater.3', 'save as much as they can if the place has to give in.'),
  ]),
  'under_siege.profiteer': Object.freeze([
    want('under_siege.profiteer.1', 'sell what they have stored while nobody can bring in more.'),
    want('under_siege.profiteer.2', 'be a good deal richer when the {noun} is over.'),
  ]),
  'occupied.face': Object.freeze([
    want('occupied.face.1', 'keep the place quiet and its taxes coming in, without sending for more soldiers.'),
    want('occupied.face.2', 'learn who is working against the {noun} before they find more friends here.'),
    want('occupied.face.3', 'win over someone people here trust, so that fewer orders need force behind them.'),
  ]),
  'occupied.collaborator': Object.freeze([
    want('occupied.collaborator.1', lineText({ text: 'stay useful to the occupiers without the neighbours finding out.', needs: ['crisis: occupation'] })),
    want('occupied.collaborator.2', 'be safe whichever way the {noun} ends.'),
    want('occupied.collaborator.3', lineText({ text: 'get a post from the occupiers that will outlast them.', needs: ['crisis: occupation'] })),
  ]),
  'occupied.profiteer': Object.freeze([
    want('occupied.profiteer.1', lineText({ text: 'sell the occupiers what they need, and never say for how much.', needs: ['crisis: occupation'] })),
    want('occupied.profiteer.2', 'buy up what the {noun} forces others to sell.'),
  ]),
  'wartime.voice': Object.freeze([
    want('wartime.voice.1', 'bring an offer of peace to someone who can accept it.'),
    want('wartime.voice.2', 'argue for peace without being called a traitor.'),
    want('wartime.voice.3', 'see the {noun} end before it reaches their own door.'),
  ]),
  'wartime.profiteer': Object.freeze([
    want('wartime.profiteer.1', 'sell to the army, and be paid before the {noun} ends.'),
    want('wartime.profiteer.2', 'make money out of the {noun} without anyone asking how.'),
  ]),
  'indebted.treater': Object.freeze([
    want('indebted.treater.1', 'win more time from the creditor, and pledge nothing the place needs to live.'),
    want('indebted.treater.2', 'agree with the creditor on a sum that can really be paid.'),
    want('indebted.treater.3', 'settle the debt before the creditor names a price nobody here will accept.'),
  ]),
  'indebted.voice': Object.freeze([
    want('indebted.voice.1', 'take back what they were sent for, and be gone before it comes to blows.'),
    want('indebted.voice.2', 'find out what this place is keeping from the creditor.'),
    want('indebted.voice.3', 'leave with what the creditor is owed, without a fight if possible.'),
  ]),
  'indebted.profiteer': Object.freeze([
    want('indebted.profiteer.1', 'buy cheaply what others must sell to pay the debt.'),
    want('indebted.profiteer.2', 'lend to those the debt has left short, on terms that will cost them dearly.'),
  ]),
}));

/** What a crisis makes scarce, in one plain noun; the others make nothing scarce. */
const SCARCE_OF_KIND = Object.freeze(/** @type {Record<string, string>} */ ({
  famine: 'food', plague_onset: 'medicine', mass_migration: 'shelter', monster_pressure: 'guards',
  under_siege: 'food', wartime: 'arms',
}));

/**
 * The scarce good is one the place has: guards are given out only where a force stands; where none does, the raids make shelter
 * scarce, which every place has. A place its people are leaving has shelter enough.
 * @param {string} crisis @param {{ forceStands?: boolean, leaving?: boolean }} facts @returns {string}
 */
function scarceOf(crisis, facts) {
  if (crisis === 'monster_pressure' && !facts.forceStands) return 'shelter';
  if (crisis === 'mass_migration' && facts.leaving) return '';
  return SCARCE_OF_KIND[crisis] || '';
}

/**
 * The facts of the place a line is read against: whether the seat stands empty, whether a garrison, a watch, a militia or a free company
 * stands, whether the people of a migration are leaving, and which power the ruler can already decide nothing without (R1 CRISIS, class 13).
 * @param {unknown} source @returns {{ seatEmpty: boolean, forceStands: boolean, leaving: boolean, hasItsSay: string }}
 */
export function castWantFactsOf(source) {
  const d = defenseFactsOf(/** @type {Parameters<typeof defenseFactsOf>[0]} */ (source));
  return {
    seatEmpty: isSeatVacant(/** @type {never} */ (source)), forceStands: d.hasGarrison || d.hasWatch || d.hasMilitia || d.hasMercenary,
    leaving: migrationDirectionOfStress(/** @type {{ stress?: unknown } | null} */ (source)?.stress) === 'departures',
    hasItsSay: curbOf(source)?.name ?? '',
  };
}

/** The lines that say the seat is still held. */
const SAYS_THE_SEAT_IS_HELD = new Set(['instigator.1', 'instigator.3', 'insurgency.leader.1', 'insurgency.leader.2', 'insurgency.leader.3', 'religious_conversion.voice.1', 'infiltrated.instigator.3']);
/** The lines that wish for a say: never of a person whose power has it already ("nothing about homes or work is decided without the Newcomers"). */
const WISHES_FOR_A_SAY = new Set(['mass_migration.voice.2', 'insurgency.leader.4']);
/** The lines that speak of the seat as somebody else's: never of a person whose own power holds it. */
const SAYS_ANOTHER_HOLDS_THE_SEAT = new Set([...SAYS_THE_SEAT_IS_HELD, 'instigator.2', 'brunt.2']);

/**
 * Is the line true of the person and the place? One that names the person's own power needs one, one that names what is scarce a crisis
 * that makes something scarce, and one whose verb is singular a crisis with a singular noun ("the raids takes").
 * @param {CastWant} want @param {string} house @param {string} scarce @param {string} noun
 * @param {{ seatEmpty?: boolean, ofTheSeat?: boolean, hasItsSay?: string }} facts @returns {boolean}
 */
function castWantAdmits(want, house, scarce, noun, facts) {
  if (/\{house\}/.test(want.text) && !house) return false;
  if (/\{scarce\}/.test(want.text) && !scarce) return false;
  if (SAYS_THE_SEAT_IS_HELD.has(want.id) && facts.seatEmpty) return false;
  if (SAYS_ANOTHER_HOLDS_THE_SEAT.has(want.id) && facts.ofTheSeat) return false;
  if (WISHES_FOR_A_SAY.has(want.id) && facts.hasItsSay && facts.hasItsSay === house) return false;
  if (/\{noun\} takes/.test(want.text) && /s$/.test(noun)) return false;
  return true;
}

/** The lines of a role in a crisis: the crisis's own, else the role's. @param {string} role @param {string} crisis @param {{ leaving?: boolean }} [facts] */
const castWantLinesOf = (role, crisis, facts = {}) => CRISIS_CAST_WANTS[`${crisis === 'mass_migration' && facts.leaving ? 'leaving' : crisis}.${role}`] ?? CAST_WANTS[role];

/** @typedef {{ seatEmpty?: boolean, forceStands?: boolean, leaving?: boolean, ofTheSeat?: boolean, hasItsSay?: string, taken?: (text: string) => boolean }} CastWantFacts
 * `castWantFactsOf`, whether the person's own power holds the seat, and whether somebody else wants the same already */

/**
 * What a cast person wants because of the crisis; '' where no line is true of them. A role with no line gives `ownWant`.
 * @param {string} role @param {string} personId @param {string} crisis @param {string} ownWant
 * @param {string} [house] the power they stand highest in ('' for none) @param {CastWantFacts} [facts] @returns {string}
 */
export function castWantOf(role, personId, crisis, ownWant, house = '', facts = {}) {
  const pool = castWantLinesOf(role, crisis, facts);
  if (!pool || pool.length === 0) return ownWant;
  const noun = /** @type {Record<string, string>} */ (CRISIS_NOUN)[crisis] || 'crisis';
  const scarce = scarceOf(crisis, facts);
  const named = house ? powerNameInProse(house) : '';
  const filled = (/** @type {string} */ text) => text
    .replace(/\{people\}/g, named ? `the people of ${named}` : 'their own people')
    .replace(/\{house\}/g, named)
    .replace(/\{scarce\}/g, scarce)
    .replace(/\{noun\}/g, noun);
  const open = pool.filter((l) => castWantAdmits(l, house, scarce, noun, facts) && !facts.taken?.(filled(l.text)));
  const line = pickRendezvous(open, `${personId}|${crisis}|${role}`, (l) => l.id);
  return line ? filled(line.text) : '';
}
