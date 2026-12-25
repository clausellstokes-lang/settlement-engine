/**
 * display/whoRunsShown.js: WHO REALLY RUNS THIS TOWN, AS IT IS PRINTED, EACH FACT ONCE. The page (new/tabs/PowerTab.jsx), the book
 * (pdf/sections/WhoRunsThisTown.jsx) and the journal (foundry/journalPages.js) print the rows of people/patronage.js :: dmPowerViewOf
 * through this one function, in one order.
 *
 * THE OWNER'S WORDS (2026-12-25): the page said twice who the ruling three are, "as it's considered the top three in the ruling power
 * (unless who really rules is not what it seems whether by ranking or captured by a criminal organization)", and twice who leads the
 * criminals, "once in power the second in who is handled by whom". The first three of a power stand in its own row under "The powers".
 * So here a ruling face stands only for what that row does not tell: whom they answer to in secret, with their place in the ruling
 * power beside their name, and which other power they serve in the open. A criminal power stands with the people it holds, under the
 * one who handles them; who leads it is its own row's to say. A house that fronts for the criminals stands where its keeper stands.
 * The ruling power's own people stand first among those who answer. How much a power gains from a ruling face is said once, beside that
 * power's name.
 *
 * Pure; nothing is stored. For the owner's page, book and journal alone, as the view it reads.
 * @enforced-by tests/domain/display/whoRunsShown.test.js
 */
import { boostWords, keeperPlace, patronPlace } from '../../data/people/dmPowerLines.js';
import { institutionHouseLabelShownIn } from './institutionDisplayNameShown.js';
import { orderByName } from './nameOrder.js';

/** The headings of its parts, on the page, in the book and in the journal alike. */
export const WHO_RUNS_HEADS = Object.freeze({
  hall: 'The hall and the criminals', answers: 'Who answers to whom', fronts: 'The fronts', serves: 'Who else the rulers serve',
});

/** @typedef {NonNullable<ReturnType<typeof import('../people/patronage.js').dmPowerViewOf>>} View */
/** @typedef {{ id: string, name: string, title: string, house: string }} Face */
/** One who answers to a criminal power. `place`: their place in the ruling power ("second in the Artisans"), or ''. @typedef {Face & { place: string, brings: string, tie: string | null }} Agent */
/** A criminal power's people: `through` the one who handles them, null where no handler is named. @typedef {{ through: Face | null, agents: Agent[] }} Handled */
/** `strength`: how much a power gains from a ruling face ("a little stronger than its own members make it"), or ''. */
/** @typedef {{ guild: string, strength: string, handled: Handled[] }} Answers */
/** @typedef {{ powerName: string, strength: string, lines: string[] }} Served */

const nameOf = (/** @type {{ name?: unknown }} */ face) => String(face?.name ?? '');

/**
 * @param {ReturnType<typeof import('../people/patronage.js').dmPowerViewOf>} view
 * @param {unknown} record the settlement the page is handed, for a house's printed name
 * @returns {{ tierNoun: string, hall: View['hall'], answers: Answers[], fronts: View['fronts'], serves: Served[] } | null}
 */
export function whoRunsShownOf(view, record) {
  if (!view) return null;
  const strengthOf = (/** @type {string} */ power) => {
    const gain = view.boosts.find((b) => b.powerName === power);
    return gain ? boostWords(gain.base, gain.boost, gain.powerName) : '';
  };
  /** A ruling face's place, from 0; anyone else stands after the three. @param {string} id */
  const seatOf = (id) => { const i = view.rulingThree.findIndex((f) => f.id === id); return i < 0 ? view.rulingThree.length : i; };
  const placeOf = (/** @type {string} */ id) => {
    const face = view.rulingThree[seatOf(id)];
    if (!face) return '';
    return face.rank === 'steward' ? keeperPlace(String(view.ruler)) : patronPlace(face.rank, String(view.ruler));
  };
  /** The ruling power's own people first, in the order of their places; the rest A to Z. @template T @param {readonly T[]} rows @param {(row: T) => string} name @param {(row: T) => number} seat @returns {T[]} */
  const rulersFirst = (rows, name, seat) => orderByName(rows, name).sort((x, y) => seat(x) - seat(y));
  const agentSeat = (/** @type {Handled} */ h) => Math.min(...h.agents.map((a) => seatOf(a.id)));

  /** Those told under a criminal power already. @type {Set<string>} */
  const told = new Set();
  const answers = orderByName(view.answers, (g) => g.guild).map((g) => {
    /** @type {Handled[]} */
    const handled = /** @type {any[]} */ (g.handlers).map((h) => ({
      through: h.name ? { id: String(h.id), name: String(h.name), title: String(h.title ?? ''), house: String(h.house ?? '') } : null,
      agents: rulersFirst(/** @type {any[]} */ (h.agents), (a) => nameOf(a), (a) => seatOf(a.id)).map((a) => { told.add(a.id); return { ...a, place: placeOf(a.id) }; }),
    }));
    // a ruling face whose handler no page may name stands under the power alone, so that no captured seat goes untold
    const alone = view.rulingThree.filter((f) => f.answersTo?.guild === g.guild && !told.has(f.id));
    if (alone.length) {
      handled.push({ through: null, agents: alone.map((f) => { told.add(f.id); return { id: f.id, name: f.name, title: f.title, house: f.house, place: placeOf(f.id), brings: '', tie: null }; }) });
    }
    return { guild: g.guild, strength: strengthOf(g.guild), handled: rulersFirst(handled, (h) => nameOf(h.through ?? {}), agentSeat) };
  }).filter((g) => g.handled.length > 0);

  /** @type {Map<string, string[]>} */
  const open = new Map();
  for (const f of view.rulingThree) for (const s of f.serves) open.set(s.powerName, [...(open.get(s.powerName) || []), s.line]);
  const serves = orderByName([...open], ([power]) => power).map(([powerName, lines]) => ({
    powerName, lines, strength: answers.some((g) => g.guild === powerName) ? '' : strengthOf(powerName),
  }));

  const fronts = orderByName(orderByName(view.fronts.filter((f) => !told.has(f.id)), (f) => nameOf(f)), (f) => institutionHouseLabelShownIn(f.house, /** @type {never} */ (record)));
  return { tierNoun: view.tierNoun, hall: view.hall, answers, fronts, serves };
}

/**
 * What stands after one agent's name and house: what they bring, and why they serve. @param {Agent} a @returns {string}
 */
export const agentWords = (a) => [a.brings ? `brings ${a.brings}` : '', a.tie || ''].filter(Boolean).map((words) => ` · ${words}`).join('');
