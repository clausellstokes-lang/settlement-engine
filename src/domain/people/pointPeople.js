/**
 * people/pointPeople.js: WHO STANDS FOR EACH POWER IN A CONFLICT (the owner's word of 2026-12-25: a conflict between two powers stems
 * from people at odds in them, the higher ranked first, and has a point person on each side).
 *
 * ONE PURE FUNCTION, `pointPeopleOf(record, conflict)`. It reads the record it is handed (the people, their places, their ties) and
 * answers one person a side, by id, and how the two stand: "enemies", "rivals", "tense" or null. IT STORES NOTHING: no person, id or
 * name is ever written on a conflict, so a conflict's address, its words and its hides do not move when a person does, and a rename
 * follows by itself. A reader's page asks the same reading of the record the reader is served (`readerPointPeopleOf`).
 *
 * WHOSE SIDE A PERSON IS ON: the power they lead (first in it), else their home, the power their institution gives most to
 * (generators/people/standing.js :: homePlaceOf, the same reading). Nobody stands on both sides.
 * THE PAIR: of all pairs at odds across the two powers, the best ranked by the places INSIDE the two powers (the worse place of the
 * two first, then the two together); open enemies and rivals before a tense tie at equal places; then the order of the roster.
 * AT ODDS: an open tie of type enemy or rival, or an open tie of a kind in TENSE_KINDS. Never a covert tie, never an ousted person.
 * WHERE NO PAIR AT ODDS STANDS: the first in rank of each side, standing null, never one whose side is the other power. A side with nobody
 * answers nobody.
 *
 * Total over any input, draw-free, and free of the people's data tables (it stands in pages that are painted first).
 * @enforced-by tests/domain/people/pointPeople.test.js
 */
import { membershipIn, membershipsOf } from './membership.js';

/** @typedef {{ id?: unknown, ousted?: unknown, memberships?: unknown }} Card a person's card, as far as it is read here */
/** @typedef {{ from?: unknown, to?: unknown, type?: unknown, covert?: unknown, archetypeKey?: unknown, typeName?: unknown }} Tie */
/** @typedef {{ npcs?: unknown, relationships?: unknown }} Town the record a page is handed */
/** @typedef {{ parties?: unknown }} Quarrel a conflict: its two powers */
/** @typedef {'enemies' | 'rivals' | 'tense'} Standing */
/** @typedef {{ a: Card, b: Card, ranks: [number, number], standing: Standing, at: [number, number] }} PairAtOdds */

/**
 * THE KINDS OF TIE WHOSE OWN WORDS STATE A STRAIN between the two, beside enemies and rivals: the political kinds, the two kinds of debt that
 * hold one under the other (a protection paid for, a treasury in a lender's hand), and the one family kind, a complication by its name. An
 * old debt and money on account are not among them: their own lines tell of thanks and of patience (the chair's ruling of 2026-12-25).
 * By the kind's key, with the name it prints (data/npcData.js and data/people/widenedTieLines.js; tests/domain/people/pointPeople.test.js
 * holds this table against them).
 */
export const TENSE_KINDS = Object.freeze({
  gov_mil_friction: 'Jurisdictional Tension',
  mutual_leverage: 'Mutual Leverage',
  secret_between: 'A Secret Between Them',
  econ_crim_exploitation: 'Protection Arrangement',
  gov_econ_dependence: 'Financial Dependence',
  family_complication: 'Family Complication',
});
const TENSE_NAMES = new Set(/** @type {string[]} */ (Object.values(TENSE_KINDS)));

/** A place that is none of the first three. */
export const MINOR_PLACE = 4;

/** @template T @param {unknown} v @returns {T[]} the objects of a list */
const list = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);

/**
 * How one tie sets its two people at odds, or null: a covert tie never does.
 * @param {Tie | null | undefined} tie @returns {Standing | null}
 */
export function oddsOfTie(tie) {
  if (!tie || tie.covert === true) return null;
  if (tie.type === 'enemy') return 'enemies';
  if (tie.type === 'rival') return 'rivals';
  const tense = Object.hasOwn(TENSE_KINDS, String(tie.archetypeKey)) || (tie.archetypeKey == null && TENSE_NAMES.has(String(tie.typeName)));
  return tense ? 'tense' : null;
}

/** May this person stand for a power at all? Not one who was ousted. @param {Card | null | undefined} card */
const stands = (card) => !!card && card.id != null && card.ousted !== true;

/** A person's home, by name: the first of the highest shares. @param {Card} card @returns {string | null} */
function homeOf(card) {
  /** @type {import('./membership.js').Membership | null} */
  let best = null;
  for (const m of membershipsOf(card)) if (best === null || (Number(m.share) || 0) > (Number(best.share) || 0)) best = m;
  return best ? String(best.power) : null;
}

/**
 * The side a person is on between two powers: the one they lead, else their home where it is one of the two; else none.
 * @param {Card} card @param {string} powerA @param {string} powerB @returns {string | null}
 */
export function sideOf(card, powerA, powerB) {
  const leadsA = membershipIn(card, powerA)?.rank === 1;
  const leadsB = membershipIn(card, powerB)?.rank === 1;
  if (leadsA !== leadsB) return leadsA ? powerA : powerB;
  const home = homeOf(card);
  return home === powerA || home === powerB ? home : null;
}

/** A person's place inside a power: 1, 2, 3, or MINOR_PLACE. @param {Card} card @param {string} power */
const placeOf = (card, power) => { const rank = membershipIn(card, power)?.rank; return Number.isInteger(rank) && /** @type {number} */ (rank) >= 1 && /** @type {number} */ (rank) < MINOR_PLACE ? /** @type {number} */ (rank) : MINOR_PLACE; };

const STRENGTH = Object.freeze({ enemies: 0, rivals: 1, tense: 2 });
/** Open enemies and rivals stand before a tense tie. @param {Standing} standing */
const classOf = (standing) => (standing === 'tense' ? 1 : 0);

/**
 * EVERY PAIR AT ODDS across two powers, the best first: one person of each side, and how they stand (the strongest of their ties).
 * @param {unknown} people the roster, in its order @param {unknown} ties
 * @param {string} powerA @param {string} powerB
 * @returns {PairAtOdds[]}
 */
export function pairsAtOdds(people, ties, powerA, powerB) {
  if (typeof powerA !== 'string' || typeof powerB !== 'string' || !powerA || !powerB || powerA === powerB) return [];
  const roster = /** @type {Card[]} */ (list(people));
  /** @type {Map<string, { card: Card, at: number, side: string | null }>} */
  const byId = new Map();
  roster.forEach((card, at) => {
    if (stands(card) && !byId.has(String(card.id))) byId.set(String(card.id), { card, at, side: sideOf(card, powerA, powerB) });
  });
  /** @type {Map<string, PairAtOdds>} */
  const pairs = new Map();
  for (const tie of /** @type {Tie[]} */ (list(ties))) {
    const standing = oddsOfTie(tie);
    if (!standing || tie.from == null || tie.to == null) continue;
    const x = byId.get(String(tie.from)), y = byId.get(String(tie.to));
    if (!x || !y || x === y || !x.side || !y.side || x.side === y.side) continue;
    const [a, b] = x.side === powerA ? [x, y] : [y, x];
    const key = `${a.at}:${b.at}`;
    const had = pairs.get(key);
    if (had) { if (STRENGTH[standing] < STRENGTH[had.standing]) had.standing = standing; continue; }
    pairs.set(key, { a: a.card, b: b.card, ranks: [placeOf(a.card, powerA), placeOf(b.card, powerB)], standing, at: [a.at, b.at] });
  }
  return [...pairs.values()].sort((p, q) => (Math.max(...p.ranks) - Math.max(...q.ranks))
    || ((p.ranks[0] + p.ranks[1]) - (q.ranks[0] + q.ranks[1]))
    || (classOf(p.standing) - classOf(q.standing))
    || (p.at[0] - q.at[0]) || (p.at[1] - q.at[1]));
}

/**
 * The first in rank of a power among those who may stand for it: its own side's people before a member whose side is a third power. A member
 * whose side is the other power of the two never stands for this one, so who is named does not turn on the order of the parties.
 * @param {ReadonlyArray<Card>} roster @param {string} power @param {string} other @param {Card | null} [not] a person already standing
 * @returns {Card | null}
 */
function firstOf(roster, power, other, not = null) {
  /** @type {{ card: Card, own: number, place: number, at: number } | null} */
  let best = null;
  roster.forEach((card, at) => {
    const side = sideOf(card, power, other);
    if (!stands(card) || card === not || !membershipIn(card, power) || side === other) return; // whoever is on the other side stands for it, never for this one
    const row = { card, own: side === power ? 0 : 1, place: placeOf(card, power), at };
    if (best === null || (row.own - best.own || row.place - best.place || row.at - best.at) < 0) best = row;
  });
  return best ? /** @type {{ card: Card }} */ (best).card : null;
}

/** The two powers of a conflict, or null. @param {Quarrel | null | undefined} conflict @returns {[string, string] | null} */
export function partiesOf(conflict) {
  const parties = conflict?.parties;
  return Array.isArray(parties) && parties.length === 2 && parties.every((p) => typeof p === 'string' && p) && parties[0] !== parties[1]
    ? [parties[0], parties[1]] : null;
}

/**
 * THE POINT PEOPLE OF A CONFLICT: one person a side, by id, in the order of the conflict's parties, and how they stand.
 * @param {Town | null | undefined} record the settlement as it is handed: `npcs`, `relationships`
 * @param {Quarrel | null | undefined} conflict `parties`: the two powers
 * @returns {{ people: [string | null, string | null], standing: Standing | null, pairs: number }} `pairs`: how many pairs at odds stand between the two
 */
export function pointPeopleOf(record, conflict) {
  const parties = partiesOf(conflict);
  if (!parties) return { people: [null, null], standing: null, pairs: 0 };
  const roster = /** @type {Card[]} */ (list(record?.npcs));
  const pairs = pairsAtOdds(roster, record?.relationships, parties[0], parties[1]);
  if (pairs.length) return { people: [String(pairs[0].a.id), String(pairs[0].b.id)], standing: pairs[0].standing, pairs: pairs.length };
  const a = firstOf(roster, parties[0], parties[1]);
  const b = firstOf(roster, parties[1], parties[0], a);
  return { people: [a ? String(a.id) : null, b ? String(b.id) : null], standing: null, pairs: 0 };
}

/**
 * WHAT A READER'S PAGE MAY NAME: the same reading of the record the reader is served, and of it only the pair that no other pair could
 * stand before: the two who lead the two powers, at odds. So the pair a reader's page names is the maker's own or nobody; of any lesser
 * pair it names nothing, and the two powers stand alone. The first-in-rank rule is the maker's alone.
 * @param {Town | null | undefined} served the record the reader is served @param {Quarrel | null | undefined} conflict
 * @returns {{ people: [string | null, string | null], standing: Standing | null, pairs: number }}
 */
export function readerPointPeopleOf(served, conflict) {
  const parties = partiesOf(conflict);
  const best = parties ? pairsAtOdds(served?.npcs, served?.relationships, parties[0], parties[1])[0] : null;
  return best && best.ranks[0] === 1 && best.ranks[1] === 1
    ? { people: [String(best.a.id), String(best.b.id)], standing: best.standing, pairs: 1 }
    : { people: [null, null], standing: null, pairs: 0 };
}

/**
 * PEACE MADE across a conflict's two powers between two records: two people stood at odds across them in the first, everybody who stood at
 * odds is still there in the second, and two of them have no tie at odds left. Asked of a step's own end before a conflict is taken out
 * (townEdit/peaceEnds.js), and by the page that tells what a change does (components/townPages/followsTold.js) of a conflict that went.
 * @param {Town | null | undefined} before @param {Town | null | undefined} s @param {Quarrel} conflict @returns {boolean}
 */
export function peaceMadeIn(before, s, conflict) {
  const parties = partiesOf(conflict);
  if (!parties) return false;
  const here = new Set(/** @type {Card[]} */ (list(s?.npcs)).filter(stands).map((p) => String(p.id)));
  const atOdds = (/** @type {unknown} */ x, /** @type {unknown} */ y) => /** @type {Tie[]} */ (list(s?.relationships)).some((t) => oddsOfTie(t) !== null
    && ((String(t.from) === String(x) && String(t.to) === String(y)) || (String(t.from) === String(y) && String(t.to) === String(x))));
  const was = pairsAtOdds(before?.npcs, before?.relationships, parties[0], parties[1]);
  return was.length > 0 && was.every((pair) => here.has(String(pair.a.id)) && here.has(String(pair.b.id))) && was.some((pair) => !atOdds(pair.a.id, pair.b.id));
}
