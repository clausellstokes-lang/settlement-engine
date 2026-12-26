/**
 * domain/display/stateProse/seatLineDisqualifiers.js: THE LINES ON THE RULE AND THE SUCCESSION, AND WHAT MAKES EACH FALSE
 * (SLIPS POWER, 2026-12-25). The crime desk's own way (`crimeLineDisqualifiers.js`): a line stands in its pool unless the state of
 * the seat makes it false, declared by the line's block, pool and `vid` with the words it opens on, and struck at the draw. The
 * facts are the one reading of the seat's state (`seat/seatState.js`), which the line that says why reads too. The atom `seat outranked`
 * asks the words of the shares ("Significant" beside "Significant") and the forge's own past is dealt by it, so it stays as it is; who
 * is stronger by the shares the page prints is asked here.
 *
 * Pure: no roll, no clock, no write.
 * @enforced-by tests/domain/display/stateProse/seatLineDisqualifiers.test.js
 */
import { corpusAdmittingLines } from './crimeLineDisqualifiers.js';
import { seatStateOf } from '../../seat/seatState.js';
import { quarrelJudgeOf } from '../whoJudges.js';

/** @typedef {import('../../seat/seatState.js').SeatState & { judge?: string | null }} SeatState the seat's state, and who settles a quarrel here by the page's own word */

/** What strikes a line. @type {Readonly<Record<string, (s: SeatState) => boolean>>} */
export const SEAT_LINE_FACTS = Object.freeze({
  'the succession is argued over': (s) => s.successionOpen,
  'nobody argues over the succession': (s) => !s.successionOpen,
  'the rule is questioned': (s) => s.questioned,
  'nobody questions the rule': (s) => !s.questioned,
  'crime or bribery is a trouble of today': (s) => s.crooked,
  'a rival stands above': (s) => s.standing === 'behind',
  'somebody weighs more': (s) => s.outweighed,
  'no rival stands above': (s) => s.standing !== 'behind',
  'a rival stands level': (s) => s.standing === 'level',
  'the rule is stable': (s) => s.stable,
  'the rule is not stable': (s) => !s.stable,
  'a power is at odds with the seat': (s) => s.bargains,
  'the seat settles all by itself': (s) => !s.bargains && s.standing !== 'behind',
  'the majority decides': (s) => s.way === 'assembly',
  'the crafts hold the seat': (s) => s.kind === 'craft',
  'the crafts do not hold the seat': (s) => s.kind !== 'craft',
  'somebody other than the priests judges': (s) => !!s.judge && !/^the priests?$/.test(s.judge),
});

/** @param {string} opens @param {ReadonlyArray<keyof typeof SEAT_LINE_FACTS>} falseWhere */
const line = (opens, ...falseWhere) => Object.freeze({ opens, falseWhere });

/** `<block>::<pool>` to `vid` to what the line opens on and the fact that makes it false. */
export const SEAT_LINE_DISQUALIFIERS = Object.freeze({
  'DS-POW-1::Endorsed': Object.freeze({
    1: line('What the {seat} says at {settlement} gets done', 'the rule is questioned'),
    3: line('Ask anyone at {settlement} who rules', 'the rule is questioned'),
    4: line('Crime has little hold at {settlement}', 'crime or bribery is a trouble of today'),
  }),
  'DS-POW-1::Approved': Object.freeze({
    3: line('There is grumbling at {settlement}', 'the rule is questioned'),
  }),
  'DS-POW-2::stable matched': Object.freeze({
    1: line('The hall at {settlement} is settled', 'the rule is questioned'),
    2: line('Nothing at {settlement} is presently pulling against the {seat}', 'the rule is questioned', 'a power is at odds with the seat'),
    3: line("Anyone doing business at {settlement} needs one name", 'the rule is questioned'),
    4: line('Everyone at {settlement} knows who decides', 'the rule is questioned'),
    6: line('{faction} holds the hall at {settlement} and its orders are carried out', 'nobody questions the rule'),
  }),
  'DS-POW-4::riskLabel: Stable (no challengers)': Object.freeze({
    1: line("Nobody at {settlement} is ready to take the {seat}'s place", 'the succession is argued over'),
    2: line('If the {seat} at {settlement} had to be replaced, people could not say by whom', 'the succession is argued over'),
    7: line('The argument at {settlement} is over who will lead next', 'nobody argues over the succession'),
  }),
  'DS-POW-4::riskLabel: Holding': Object.freeze({
    1: line('{faction} outweighs everyone at {settlement} who wants its place', 'somebody weighs more', 'a rival stands level'),
    2: line('{settlement} has people who would take the hall if they could', 'a rival stands above'),
    3: line('The {seat} at {settlement} holds because no rival yet outweighs {faction}', 'somebody weighs more'),
    4: line('More than one name comes up at {settlement}', 'somebody weighs more', 'a rival stands level'),
    5: line('Nobody at {settlement} has moved against {faction}', 'somebody weighs more', 'the succession is argued over'),
    6: line('The hall at {settlement} would be contested only if a rival outgrew {faction}', 'somebody weighs more', 'the succession is argued over'),
    7: line('The hall at {settlement} stays with {faction} for now', 'no rival stands above'),
    8: line('A stronger power than {faction} stands at {settlement}', 'no rival stands above'),
    9: line('People at {settlement} argue over who will lead next', 'nobody argues over the succession'),
  }),
  'DS-POW-4::riskLabel: Critical. The seat could fall': Object.freeze({
    1: line('The title alone will not save the {seat} at {settlement}', 'the rule is stable'),
    2: line('The hall at {settlement} could change hands within the season', 'the rule is stable'),
    3: line('Everyone at {settlement} can see {faction} could lose the hall', 'the rule is stable'),
    4: line('{counterpart} has the strength to take the hall at {settlement}', 'the rule is not stable'), // beside Stable, an occupation or not, this one is left
  }),
  'DS-POW-5::autocrat': Object.freeze({
    1: line('Decisions come quickly from the {seat} at {settlement}', 'a power is at odds with the seat'),
    2: line('Nobody at {settlement} waits long for an answer', 'a power is at odds with the seat', 'a rival stands above'),
    4: line('One audience with the {seat} at {settlement} is enough', 'a power is at odds with the seat', 'a rival stands above'),
    7: line('The {seat} at {settlement} settles small matters at once', 'the seat settles all by itself'),
    8: line('Small matters are settled at {settlement} in one visit', 'the seat settles all by itself'),
  }),
  'DS-POW-5::council': Object.freeze({
    1: line('Decisions at {settlement} are slow because the whole {seat} must agree', 'the majority decides'),
  }),
  'DS-POW-5::merchant_league': Object.freeze({
    1: line('The {seat} at {settlement} is run by the houses that keep the account books', 'the crafts hold the seat'),
    5: line('People who work at a trade run {settlement}', 'the crafts do not hold the seat'),
  }),
  'DS-POW-5::theocracy': Object.freeze({
    2: line('The town takes its quarrels over land and law', 'somebody other than the priests judges'), // ROUND 2 (force, 2): the Defence page names the steward, the lord or the assembly there
  }),
});

/**
 * The corpus as the draw sees it for one block of one settlement.
 * @template T
 * @param {T} corpus @param {string} blockId @param {unknown} settlement @returns {T}
 */
export const corpusAdmittingSeatLines = (corpus, blockId, settlement) => corpusAdmittingLines(corpus, blockId, { ...seatStateOf(settlement), judge: quarrelJudgeOf(settlement)?.who ?? null }, SEAT_LINE_DISQUALIFIERS, SEAT_LINE_FACTS);
