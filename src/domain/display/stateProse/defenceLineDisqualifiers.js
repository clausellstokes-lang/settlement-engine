/**
 * domain/display/stateProse/defenceLineDisqualifiers.js: THE DEFENCE DESK'S LINES AND THE FACT THAT MAKES EACH FALSE
 * (ROUND 1, defence, 2026-12-25; docs/chair/2026-12-25/round-1/defence.md). The form is `crimeLineDisqualifiers.js`'s: a line is in its
 * pool unless something about the place makes it false, and it is struck at the draw, so the kernel chooses among the lines that
 * hold and a place no declaration touches draws as before. Each line is named by its block, its pool, its `vid` and the words it opens
 * with. The facts are read once, in `display/defenceTruths.js`, off the record the page is handed.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round1Defence.test.js
 */
import { defenceTruthsOf } from '../defenceTruths.js';
import { corpusAdmittingLines } from './crimeLineDisqualifiers.js';

/** @typedef {ReturnType<typeof defenceTruthsOf>} Truths */
export const DEFENCE_LINE_FACTS = Object.freeze({
  'no law to fear': (/** @type {Truths} */ f) => !f.lawFeared,
  'small dealing': (/** @type {Truths} */ f) => f.smallDealing,
  'a way in by water': (/** @type {Truths} */ f) => f.byWater,
  'an open harbour': (/** @type {Truths} */ f) => f.openHarbour,
  'no open harbour': (/** @type {Truths} */ f) => !f.openHarbour,
  'somebody met on the way in': (/** @type {Truths} */ f) => f.met,
  'no toll taken': (/** @type {Truths} */ f) => !f.toll,
  'a prize': (/** @type {Truths} */ f) => f.prize,
  'a poor place': (/** @type {Truths} */ f) => f.poor,
  'a place that is not poor': (/** @type {Truths} */ f) => !f.poor,
  'nobody paid to defend': (/** @type {Truths} */ f) => !f.paidForce,
  'somebody paid to defend': (/** @type {Truths} */ f) => f.paidForce,
  // R1 CRISIS (the chair's round 2, class 1)
  'short of arms': (/** @type {Truths} */ f) => f.armsShort,
  'the works want repair': (/** @type {Truths} */ f) => f.worksWant,
  // ROUND 3, crises
  'another crisis too': (/** @type {Truths} */ f) => f.otherCrisis,
  'a harm nobody knows of': (/** @type {Truths} */ f) => f.unknown,
  'some still come and go': (/** @type {Truths} */ f) => !f.sealed,
  'the occupiers keep order': (/** @type {Truths} */ f) => f.occupierKeepsOrder,
  'nobody keeps the peace now': (/** @type {Truths} */ f) => f.nobodyKeepsOrder,
  'the patrols have stopped': (/** @type {Truths} */ f) => f.patrolsStopped,
});

/** @typedef {keyof typeof DEFENCE_LINE_FACTS} LineFact */
/** @param {string} opens @param {...(LineFact | ReadonlyArray<LineFact>)} falseWhere one fact, or several of which any one strikes the line */
const line = (opens, ...falseWhere) => Object.freeze({ opens, falseWhere: Object.freeze(falseWhere.flat()) });

/** @type {Readonly<Record<string, Readonly<Record<number, Readonly<{ opens: string, falseWhere: ReadonlyArray<LineFact> }>>>>>} */
export const DEFENCE_LINE_DISQUALIFIERS = Object.freeze({
  // 3: strong by land, beside "any ship can sail in"; R1 CRISIS: every strong line praises the force, and three the works (`postureLineDisqualifiers.js` has the precedent)
  'DS-DEF-1::readiness STRONG': Object.freeze({
    1: line('{settlement} looks defended', 'short of arms', 'the works want repair'),
    2: line('What {settlement} can field and what {settlement} has built', 'an open harbour', 'short of arms', 'the works want repair'),
    3: line('The town does not spend much time thinking about being attacked', 'an open harbour', 'short of arms', 'the works want repair'),
    4: line('Nothing presses {settlement} at present', 'an open harbour', 'short of arms'),
    5: line('Danger has come to {settlement}, and the town meets it strongly defended', 'short of arms'),
    6: line('People at {settlement} take the danger seriously', 'short of arms'),
    7: line('The war has made {settlement} think about being attacked', 'short of arms'),
    8: line("With the war on, {settlement}'s people under arms and its works", 'short of arms', 'the works want repair'),
    9: line('{settlement} is well defended on the land side', 'no open harbour', 'short of arms'),
  }),
  'DS-DEF-1::readiness ADEQUATE': Object.freeze({
    2: line('To anyone arriving, {settlement} looks well enough defended', 'short of arms'),
  }),
  // 4: nobody met on the way in, beside a toll
  'DS-DEF-1::readiness CRITICAL': Object.freeze({
    3: line('You can walk into the centre of {settlement} without being stopped', 'somebody met on the way in'),
  }),
  // D2: not worth an army's season, beside a prosperous place or a ground that the Resources page says others want
  'DS-DEF-1::strategic value LOW': Object.freeze({
    1: line("Nothing at {settlement} is worth an army's season", 'a prize'),
    2: line('{settlement} is not a prize', 'a prize'),
    3: line('People at {settlement} know the town is not worth taking', 'a prize'),
    4: line("Nothing at {settlement} was worth an army's season", 'a prize'),
  }),
  'DS-DEF-2::Invasion & War: walls AND professional garrison': Object.freeze({
    1: line('{settlement} keeps paid soldiers behind its walls', 'an open harbour', 'short of arms'),
    2: line('Approaching {settlement}, you see the walls', 'an open harbour', 'short of arms'),
    3: line('People at {settlement} believe the town could be held', 'an open harbour', 'short of arms'),
    5: line('An army that came by land would pay dearly', 'no open harbour', 'short of arms'),
  }),
  'DS-DEF-2::Invasion & War: neither walls nor force': Object.freeze({
    3: line("The town's plan for an army is to not be interesting to one", 'a prize'),
  }),
  // 1: a ring that keeps the peace for fear of the law
  'DS-DEF-4::structure organized': Object.freeze({
    1: line('Crime at {settlement} is organized. Whoever runs it decides', 'no law to fear'),
    4: line("The people who run {settlement}'s crime put down any violence", 'no law to fear'),
  }),
  // 2: a few dealers hold no routes; the structure's note says what they are, and no line of a crime pool is added
  'DS-DEF-4::structure semi-organized': Object.freeze({
    1: line('The criminals at {settlement} work together well enough', 'small dealing'),
    2: line('Everyone at {settlement} knows someone takes a cut', 'small dealing'),
    7: line('No one boss runs the crime at {settlement}', 'small dealing'),
  }),
  // R1 CRISIS (the chair's round 2, class 1): the watch praised beside its own want of arms
  'DS-DEF-3::Very Safe': Object.freeze({
    1: line('Nothing much happens to people at {settlement}', 'short of arms'),
    4: line('There is money at {settlement} and chances to take it', 'short of arms'),
  }),
  'DS-DEF-6::Economic Backing: Well-funded': Object.freeze({
    1: line('{settlement} pays its defence in full and on time', 'short of arms', 'the works want repair'),
  }),
  'DS-DEF-11::WALLED-THREATENED': Object.freeze({
    3: line('Fresh repairs show on', 'the works want repair'),
  }),
  'DS-DEF-11::WALLED-QUIET': Object.freeze({
    1: line('{settlement} keeps its {defwork} in repair', 'the works want repair'),
  }),
  // ROUND 3, crises: a place that goes about its work as before, beside a crisis that has stopped it (7); guards who know of a spy, where nobody does
  // (8); a place shut to everyone, where the ferry, the inn or the food from outside is only curtailed (26); a night watch that no longer goes out (17)
  'DS-DEF-8::override active, viability intact': Object.freeze({
    4: line('{settlement} goes about its work as before', 'another crisis too'),
  }),
  'DS-DEF-8::override: INFILTRATION ACTIVE': Object.freeze({
    4: line('The guards at {settlement} have started keeping secrets', 'a harm nobody knows of'),
  }),
  'DS-DEF-8::override: QUARANTINE ACTIVE': Object.freeze({
    2: line('Nobody comes into {settlement} and nobody leaves', 'some still come and go'),
  }),
  // the place settles its wrongs itself, under occupiers who keep order, or where nobody does
  'DS-DEF-2::Internal Security: no legal infrastructure': Object.freeze({
    2: line('The town settles things itself, quickly', 'the occupiers keep order', 'nobody keeps the peace now'),
  }),
  'DS-DEF-5::watch PRESENT': Object.freeze({
    2: line('At night there are people out keeping watch', 'the patrols have stopped'),
  }),
  'DS-DEF-5::walls PRESENT': Object.freeze({
    1: line('{settlement} keeps the line around it in repair', 'the works want repair'),
    3: line('The town has a wall, and its day starts when the gates open', 'a way in by water'),
    5: line('The wall around {settlement} turns back a wandering beast', 'somebody met on the way in'),
  }),
  'DS-DEF-5::walls ABSENT': Object.freeze({
    1: line('{settlement} is unfortified. It has no perimeter', 'somebody met on the way in'),
    2: line('You can walk into {settlement} from any direction', 'somebody met on the way in'),
    4: line('Nobody guards the way into {settlement}', 'no toll taken'),
  }),
  // 7: a lack told as a choice, in a place that has not the money; and neither beside a watch or a company that is paid
  'DS-DEF-5::militia PRESENT (no garrison)': Object.freeze({
    3: line('{settlement} could keep soldiers and does not', ['a poor place', 'somebody paid to defend']),
    4: line('{settlement} has no money for paid defenders', ['a place that is not poor', 'somebody paid to defend']),
  }),
  'DS-DEF-11::UNWALLED-LARGE': Object.freeze({
    1: line('Places as big as {settlement} usually raise a wall of stone', 'a poor place'),
    2: line('{settlement} spends nothing on a wall', 'a poor place'),
    3: line('{settlement} has no wall, and no money to raise one', 'a place that is not poor'),
  }),
  // 6: the paid are fewer, and do not turn out by the season
  'DS-DEF-11::WALLED-STRAINED': Object.freeze({
    8: line("Fewer are kept on {settlement}'s defences each season", 'nobody paid to defend'),
  }),
});

/**
 * The corpus as one place may draw a block of the defence desk. @template T @param {T} corpus @param {string} blockId
 * @param {unknown} settlement the record the page is handed @returns {T}
 */
export const corpusAdmittingDefenceLines = (corpus, blockId, settlement) => corpusAdmittingLines(corpus, blockId, defenceTruthsOf(settlement), DEFENCE_LINE_DISQUALIFIERS, DEFENCE_LINE_FACTS);
