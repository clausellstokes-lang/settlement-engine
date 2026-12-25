/**
 * domain/townEdit/crisisCastsAnew.js: WHO A STANDING CRISIS TOUCHES IS WHO STANDS THERE TODAY. The door asks it once at a step's end, on
 * the finished places, powers and seat (door.js, after placesAnew.js and powerCards.js).
 *
 * A birth casts every crisis on the finished settlement (generators/people/crisisCastToday.js). A change moves the places, the powers or
 * the houses after it, so the one who leads the defence, the one who gains or the house it all turns on may be another: every crisis whose
 * cast the step moves is cast again by the same function, whole, with no roll. Whoever the crisis itself brought keeps their part. A cast
 * its maker wrote stands beside this one, and is read before it (`_userEdits`, crisis/crisisCast.js).
 *
 * WHAT THEY WANT FOLLOWS: one who has no part in the crisis any more is dealt another want by its own writer, and one who has a part now
 * wants something because of it, as at a birth (generators/people/crisisWants.js).
 *
 * A crisis whose cast the step does not move keeps the one it has, and a new name moves none: the step that gives it writes it into the cast. So
 * a settlement cast by an earlier rule keeps that cast when somebody is only renamed. Pure in the record: the settlement handed in is not written; the same
 * record where nothing moves.
 * @enforced-by tests/domain/townEdit/crisisCastsAnew.test.js
 */
import { createPRNG } from '../../kernel/prng.js';
import { sameJson } from '../../kernel/sameJson.js';
import { castsToday, crisesStanding, withCasts, withItsOwn } from '../../generators/people/crisisCastToday.js';
import { layCrisisWants, partsInCrisis } from '../../generators/people/crisisWants.js';
import { goalsAnew } from './wordsAnew.js';

/** @typedef {Record<string, any>} Rec */
/** @typedef {import('./delta.js').DeltaLine} DeltaLine */

const same = (/** @type {unknown} */ a, /** @type {unknown} */ b) => sameJson(a ?? null, b ?? null);
const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);

/** All that a cast is read from. @param {Rec} s */
const readsOf = (s) => [s?.npcs, s?.powerStructure, s?.conflicts, s?.institutions, s?.tier, crisesStanding(s).map((e) => e.type)];

/** The want a crisis gave this person for a part they have no more. @param {Rec} card @param {string} type @param {ReadonlyArray<{ part: string, id: string }>} parts */
function wantsForNoPart(card, type, parts) {
  const want = card?.goal?.intent?.short;
  if (want?.family !== 'CRISIS' || !String(want.kind ?? '').startsWith(`${type}:`)) return false;
  const [mine, part] = [parts.filter((p) => p.id === String(card.id)).map((p) => p.part), String(want.kind).slice(type.length + 1)];
  return part === 'guilty' ? !mine.length : !mine.includes(part);
}

/** Is the want of this person their maker's own? @param {Rec} card */
const wroteTheWant = (card) => Object.keys(card?._userEdits ?? {}).some((path) => path.startsWith('goal'));

/** Every name the step changed, as it was and as it is: a person's by their id, a power's by the pairs its kind hands on. @param {Rec} before @param {Rec} after @param {ReadonlyArray<ReadonlyArray<string>> | null} renamed */
function namesGiven(before, after, renamed) {
  const now = new Map(list(after.npcs).map((p) => [String(p.id), p.name]));
  return [...(renamed ?? []), ...list(before.npcs).map((p) => [p.name, now.get(String(p.id)) ?? p.name])].filter(([from, to]) => from && from !== to);
}

/** A cast with the names the step gave, but for one the crisis's own cast still holds as it was: there somebody else stands in that place now. @param {Rec | undefined} cast @param {ReadonlyArray<ReadonlyArray<string>>} given @param {Rec} stood */
function underNewNames(cast, given, stood) {
  const held = new Set(list(stood?.roles).concat(list(stood?.stakes), list(stood?.levers)).flatMap((r) => Object.values(r)));
  const names = new Map(given.filter(([from]) => !held.has(from)).map(([from, to]) => [from, to]));
  /** @type {(v: any) => any} */ const named = (v) => (typeof v === 'string' ? names.get(v) ?? v : Array.isArray(v) ? v.map(named) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([key, x]) => [key, named(x)])) : v);
  return cast && names.size ? named(cast) : cast;
}

/**
 * @template {Rec} T @param {Rec} before the record at the step's start @param {T} after the record the step leaves, everybody in their place
 * @param {string} [stream] the step's word @param {ReadonlyArray<ReadonlyArray<string>> | null} [renamed] the powers a step renamed, each as it was and as it is
 * @returns {T} the record with every standing crisis cast as the settlement stands
 */
export function crisisCastsAnew(before, after, stream = '', renamed = null) {
  const standing = crisesStanding(after).filter((e) => e.cast);
  if (!standing.length || !Array.isArray(after.npcs) || same(readsOf(before), readsOf(after))) return after;
  const [then, now, given] = [castsToday(before), castsToday(after), namesGiven(before, after, renamed)];
  /** @type {Map<string, Rec>} */
  const moved = new Map();
  for (const { type, cast } of standing) {
    const fresh = now.get(String(type));
    if (!fresh || same(underNewNames(then.get(String(type)), given, cast), fresh)) continue;
    const next = withItsOwn(after, String(type), fresh, cast);
    if (!same(next, cast)) moved.set(String(type), next);
  }
  if (!moved.size) return after;
  const s = /** @type {Rec} */ (withCasts(after, moved));
  const seed = s._seed ?? s.id;
  for (const type of moved.keys()) {
    const parts = partsInCrisis(s, crisesStanding(s).find((e) => String(e.type) === type) ?? {});
    const stale = new Set(list(s.npcs).filter((p) => !wroteTheWant(p) && wantsForNoPart(p, type, parts)).map((p) => String(p.id)));
    if (stale.size && seed != null && seed !== '') goalsAnew(s, stale, createPRNG(String(seed)).fork('town-edit').fork('crisis-cast').fork(stream).fork(type));
    layCrisisWants(s, { crisis: type });
  }
  return /** @type {T} */ (s);
}

/** What moved of the crises, as the door lists it: a list of them by its types, a lone one as the whole part. @param {Rec} ended @param {Rec} placed @param {string} [cause] @returns {DeltaLine[]} */
export function castLines(ended, placed, cause = 'cast_drawn') {
  /** @type {DeltaLine[]} */
  const lines = [];
  for (const name of ['stress', 'stressors']) {
    const [a, b] = [ended[name], placed[name]];
    if (same(a, b)) continue;
    if (!Array.isArray(a) || !Array.isArray(b)) lines.push({ op: 'change', thing: { kind: 'part', name }, cause });
    else for (const e of list(b)) if (!same(list(a).find((x) => x.type === e.type), e)) lines.push({ op: 'change', thing: { kind: 'crisis', type: String(e.type) }, field: 'cast', cause });
  }
  return lines;
}
