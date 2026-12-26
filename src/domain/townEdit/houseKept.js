/**
 * domain/townEdit/houseKept.js: WHO LEFT WITH AN INSTITUTION COMES BACK WITH IT (COHERENCE, 2026-12-24; the word given to the owner: "Take
 * something out and put it back, and everyone stands where they stood.").
 *
 * An institution taken out takes its person along, whoever had a tie to them finds another, and a want or a secret that named them is
 * written again. Put back, it has the same person, at their old place in the list; the ties are who they were tied to; the words that were
 * written because they left are the ones that stood before. One that had nobody comes back with nobody.
 *
 * THE MEMORY is `townPlaces.houses`, one entry an institution, laid at the end of the step that took it out and gone with the step that puts it
 * back; no reader is given `townPlaces`. An entry gives back only what still holds. A tie: both people live here, and what stands in its place is
 * what the removal drew. A person's words: nobody has touched them since, whoever and whatever they name is here by the same name, and no want
 * speaks of a crisis that came or went. The person's own words that no longer hold are written again by their writers. Whoever held the seat holds
 * it again while their power rules, or once it does, and the maker has put nobody else first. Whoever and whatever was renamed since goes by today's
 * name, and every line is told for the size the settlement has today. A person whose name another bears by now does not come back: the institution is
 * given one of its own, as any new one is. No roll but those writers'.
 *
 * TWO OUT AT ONCE. What the first one back cannot give back, for it is of somebody who is out still, goes into the memory of theirs (`handedOn`):
 * once both stand, everything stands as it did, whichever came first.
 * @enforced-by tests/domain/townEdit/houseKept.test.js
 */
import { fnv1a32 } from '../../kernel/proseHash.js';
import { inOneOrder, sameJson as same } from '../../kernel/sameJson.js';
import { importanceOf } from '../../generators/people/standing.js';
import { isMakersTie } from '../../generators/people/tiesFollow.js';
import { seatCandidatesOf } from '../dossier/seatHolder.js';
import { applyFactionRenameToSettlement, applyNpcRenameToSettlement } from '../factionRename.js';
import { assignHandlers } from '../people/allegiance.js';
import { isVeiledPower } from '../people/cardVeil.js';
import { stressPowerRowOf } from '../people/stressPowerFaces.js';
import { nameOf } from '../rulingPower.js';
import { seatPowerOf } from '../seat/governmentRecord.js';
import { governmentOfNewRuler } from './crownHeir.js';
import { landingOf } from './houseCrisis.js';
import { tellerBetween } from './placeWords.js';
import { newTiesOf } from './removePerson.js';
import { holderBack, wordsBack } from './seatKept.js';
import { wholeNameTest } from './wholeName.js';
import { isWantOfCrisis, makersWant, standsUnfit, typedWant } from './personAttribute.js';
import { PARTS } from './wantsThatStand.js';
import { goalsAnew, secretsAnew } from './wordsAnew.js';

/** @typedef {Record<string, any>} Rec */
/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {import('./delta.js').LeftLine} LeftLine */
/** @typedef {{ at: number, tie: Rec, drew: string | null, made?: Rec, mark?: Rec }} TieKept a tie that left, its place, whom the removal tied its first person to instead, and what the settlement knew of it */
/** @typedef {{ id?: string, field: string, was: unknown, seal: string, marks?: Rec }} WordsKept what stood in a person's field, or in a part of the record where no id is, and the seal of what stands there since; with a want, the marks of its maker's choice */
/**
 * @typedef {Object} HouseMemory
 * @property {string} name        the institution, whose row stands in `goneInstitutions`
 * @property {number} at          its place in the list it left
 * @property {string} tier        the size its lines are told for
 * @property {string[]} gave      the powers it gave its people to
 * @property {Array<{ at: number, card: Rec }>} people   who left with it, and their place in the list
 * @property {{ id: string, power: string, at: number, share: number } | null} ruled   the one of them who held the seat
 * @property {TieKept[]} ties
 * @property {WordsKept[]} words
 * @property {{ was: Rec[], seal: string } | null} quarrels   the conflicts between the powers, where its leaving changed them
 * @property {Array<{ key: string, power: string, entry: Rec }>} seats   the memories of a seat that named one of them (seatKept.js)
 * @property {string[]} crises    those that stood
 * @property {{ people: Array<[string, string]>, others: string[] }} names   everybody and everything else its words name
 */

/** The most institutions remembered at once; the ones taken out last. */
const MOST = 24;
/** What the end of a step works out for everybody: no words, and never kept. */
const WORKED_OUT = new Set(['memberships', 'importance', 'structuralRank']);
/** The parts of the record that say one line of the people. */
const LINES = Object.freeze(['prominentRelationship', 'pressureSentence']);

const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const bareName = (/** @type {unknown} */ n) => String(n ?? '').replace(/\s*\(.*\)$/, '').trim();
const powersOf = (/** @type {Rec} */ s) => list(s?.powerStructure?.factions).map((f) => String(nameOf(f)));
const crisesOf = (/** @type {Rec} */ s) => (Array.isArray(s.stress) ? list(s.stress) : list([s.stress])).map((c) => String(c.type)).sort();
const sealOf = (/** @type {unknown} */ v) => fnv1a32(inOneOrder(v)).toString(36);
/** Every string under a value, one a line. @param {unknown} v @returns {string} */
const saidIn = (v) => (typeof v === 'string' ? v : v && typeof v === 'object' ? Object.values(v).map(saidIn).filter(Boolean).join('\n') : '');
const says = (/** @type {string} */ said, /** @type {string} */ name) => wholeNameTest(name)?.test(said) === true;

// THE MARKS OF WHAT A MAKER CHOSE (`people/chosenLines.js`) stand in one ledger on the card. The marks of the wants are kept with the wants they stand on and
// come back with them alone; the ledger is kept, sealed and given back without them.
const ofWants = (/** @type {string} */ path) => path === 'goal' || path.startsWith('goal.');
/** The marks of a card's wants, or all its others; undefined for none. @param {Rec} card @param {boolean} wants @returns {Rec | undefined} */
const marksOf = (card, wants) => { const own = Object.entries(card?._userEdits ?? {}).filter(([path]) => ofWants(path) === wants); return own.length ? Object.fromEntries(own) : undefined; };
/** What a card says in a field; of its ledger, the marks that are of no want. @param {Rec} card @param {string} field @returns {unknown} */
const fieldOf = (card, field) => (field === '_userEdits' ? marksOf(card, false) : card?.[field]);
/** A card with a field given back, and with a want the marks it had. @param {Rec} card @param {{ field: string, was: unknown, marks?: Rec }} kept @returns {Rec} */
function given(card, { field, was, marks }) {
  if (field !== '_userEdits' && field !== 'goal') return { ...card, [field]: was };
  const { _userEdits: ledger, ...rest } = field === 'goal' ? { ...card, goal: was } : card;
  const next = { ...(field === 'goal' ? marksOf(card, false) : marksOf({ _userEdits: was }, false)), ...(field === 'goal' ? marks : marksOf(card, true)) };
  if (Object.keys(next).length) return { ...rest, _userEdits: next, _authored: true };
  if (ledger) delete rest._authored;
  return rest;
}

/**
 * Two leavings in the other order: the places the first had with the second gone before it, and those the second had while the first still stood.
 * @param {number[]} first the places it left, in order @param {number[]} second likewise, in the list the first had left @returns {[number[], number[]]}
 */
function swapped(first, second) {
  const stood = second.map((at) => first.reduce((place, one) => (one <= place ? place + 1 : place), at));
  return [first.map((at) => at - stood.filter((one) => one < at).length), stood];
}

/**
 * The places of an institution that stands again, and of its people, in the lists as they are now, the ones that left after it out still; and
 * the memories of those, with its places counted in. @param {HouseMemory[]} houses every one, in the order they left @param {string} name
 * @returns {{ at: number, people: number[], later: Map<string, { at: number, people: number[] }> }}
 */
function placesNow(houses, name) {
  const i = houses.findIndex((m) => m.name === name);
  let [at, people] = [[houses[i].at], houses[i].people.map((row) => row.at)];
  const later = new Map();
  for (const m of houses.slice(i + 1)) {
    const [house, theirs] = [swapped(at, [m.at]), swapped(people, m.people.map((row) => row.at))];
    [at, people] = [house[0], theirs[0]];
    later.set(m.name, { at: house[1][0], people: theirs[1] });
  }
  return { at: at[0], people, later };
}

/** One line that a leaving wrote again: what it found there, and what it wrote. @typedef {{ m: HouseMemory, found: string, wrote: string, drop: () => void }} Rewritten */

/** How the leavings wrote a tie again, one after the other. @param {HouseMemory[]} later @param {unknown} id @returns {Rewritten[]} */
const tieRewritten = (later, id) => later.flatMap((m) => m.ties.filter((t) => String(t.tie.id) === String(id)).map((t) => ({ m, found: String(t.tie.to), wrote: String(t.drew), drop: () => { m.ties = m.ties.filter((one) => one !== t); } })));

/** Likewise a field of a person, or a line of the record. @param {HouseMemory[]} later @param {string | undefined} id @param {string} field @returns {Rewritten[]} */
const wordsRewritten = (later, id, field) => later.flatMap((m) => m.words.filter((w) => w.id === id && w.field === field).map((w) => ({ m, found: sealOf(w.was), wrote: w.seal, drop: () => { m.words = m.words.filter((one) => one !== w); } })));

/** Likewise the conflicts. @param {HouseMemory[]} later @returns {Rewritten[]} */
const quarrelsRewritten = (later) => later.flatMap((m) => (m.quarrels ? [{ m, found: sealOf(m.quarrels.was), wrote: m.quarrels.seal, drop: () => { m.quarrels = null; } }] : []));

/**
 * What stands, is it what an institution's leaving wrote, or what the leavings after it wrote over that? Then those of them, in order, for what the
 * institution brings back goes before them all; null where another hand has written there since.
 * @param {Rewritten[]} after @param {string} wrote @param {string} stands @returns {Rewritten[] | null}
 */
function sinceThen(after, wrote, stands) {
  let at = wrote;
  const by = after.filter((one) => { if (one.found !== at) return false; at = one.wrote; return true; });
  return at === stands ? by : null;
}

/** The memories of the institutions that left after one and are out still, in the order they left. @param {HouseMemory[]} houses @param {string} name */
const leftAfter = (houses, name) => houses.slice(houses.findIndex((m) => m.name === name) + 1);

/** What the settlement remembers of an institution that was taken out; null where it never was. @param {Rec} s @param {string} name @returns {HouseMemory | null} */
export const houseMemoryOf = (s, name) => list(s?.townPlaces?.houses).find((entry) => entry.name === name) ?? null;

/**
 * The memory of one institution that a step took out. @param {Rec} before the record at the step's start @param {Rec} after at its end
 * @param {Rec} row the institution @param {boolean} alone it is the only one the step took out @returns {HouseMemory}
 */
function memoryOf(before, after, row, alone) {
  const name = String(row.name);
  const now = new Map(list(after.npcs).map((p) => [String(p.id), p]));
  const people = list(before.npcs).flatMap((card, at) => (!now.has(String(card.id)) && card.institution?.key === name ? [{ at, card }] : []));
  const ids = new Set(people.map(({ card }) => String(card.id)));
  const named = people.map(({ card }) => bareName(card.name));
  const rowsNow = new Map(list(after.relationships).map((t) => [String(t.id), t]));
  /** @type {TieKept[]} */
  const ties = list(before.relationships).flatMap((tie, at) => {
    if (!ids.has(String(tie.from)) && !ids.has(String(tie.to))) return [];
    const known = (/** @type {string} */ key) => list(before.townPlaces?.[key]).find((m) => m.id === String(tie.id) && m.to === String(tie.to));
    const [made, mark] = [known('ties'), known('made')];
    return [{ at, tie, drew: rowsNow.get(String(tie.id))?.to ?? null, ...(made ? { made } : {}), ...(mark ? { mark } : {}) }];
  });
  // where a step takes out two, each keeps the words that name its own people or itself
  const its = (/** @type {unknown} */ was) => alone || [...named, name].some((n) => says(saidIn(was), n)) || [...ids, name].some((id) => JSON.stringify(was)?.includes(JSON.stringify(id)));
  /** @type {WordsKept[]} */
  const words = [];
  for (const was of list(before.npcs)) {
    const card = now.get(String(was.id));
    if (!card) continue;
    const lost = was.institution?.key === name && !card.institution; // a person the maker put there, who stayed without a place
    for (const field of new Set([...Object.keys(was), ...Object.keys(card)])) {
      if (field === '_authored' || WORKED_OUT.has(field) && !(lost && field === 'memberships') || same(fieldOf(was, field), fieldOf(card, field)) || !(lost || its(fieldOf(was, field)))) continue;
      words.push({ id: String(was.id), field, was: fieldOf(was, field) ?? null, seal: sealOf(fieldOf(card, field)), ...(field === 'goal' && marksOf(was, true) ? { marks: marksOf(was, true) } : {}) });
    }
  }
  for (const field of LINES) if (!same(before[field], after[field]) && its(before[field])) words.push({ field, was: before[field] ?? null, seal: sealOf(after[field]) });
  const quarrels = same(before.conflicts, after.conflicts) ? null : { was: list(before.conflicts), seal: sealOf(after.conflicts) };
  const holder = /** @type {Rec | undefined} */ (seatCandidatesOf(/** @type {any} */ (before))[0]);
  const power = holder && ids.has(String(holder.id)) ? seatPowerOf(/** @type {any} */ (before)) : '';
  const place = holder && power ? list(holder.memberships).findIndex((m) => m.power === power) : -1;
  const said = saidIn([people.map(({ card }) => card), ties.map((t) => t.tie), words.map((w) => w.was)]);
  return {
    name, at: list(before.institutions).indexOf(row), tier: String(before.tier ?? ''),
    gave: list(landingOf(before).get(name)).map((b) => b.power), people,
    ruled: !holder || place < 0 ? null : { id: String(holder.id), power, at: place, share: Number(holder.memberships[place].share) || 0 },
    ties, words, quarrels,
    seats: ['seats', 'governments'].flatMap((key) => list(before.townPlaces?.[key]).filter((entry) => ids.has(String(entry.id))).map((entry) => ({ key, power: entry.power, entry }))),
    crises: crisesOf(before),
    names: {
      people: list(before.npcs).filter((p) => !ids.has(String(p.id)) && says(said, bareName(p.name))).map((p) => [String(p.id), String(p.name)]),
      others: [...new Set([...powersOf(before), ...list(before.institutions).map((i) => String(i.name))])].filter((n) => n !== name && says(said, n)),
    },
  };
}

/**
 * What an institution that stands again could not give back, because it is of somebody whose own institution is out still, goes into the
 * memory of that one and comes back with it: a tie, a line that names them, and the line of theirs that its leaving had changed.
 * @param {Rec} before the record at the step's start @param {Rec} s at its end @param {HouseMemory} back the one that stands again
 * @param {HouseMemory[]} houses the ones that are out @param {string[]} after the names of those that left after it @returns {HouseMemory[]}
 */
function handedOn(before, s, back, houses, after) {
  const memory = byTodaysNames(s, toldForSize(s, back));
  const [then, here] = [before, s].map((r) => new Map(list(r.npcs).map((p) => [String(p.id), p])));
  if (!houses.length || !memory.people.every(({ card }) => here.has(String(card.id)))) return houses;
  const out = structuredClone(houses);
  const isOf = (/** @type {HouseMemory} */ m, /** @type {unknown} */ id) => m.people.some(({ card }) => String(card.id) === String(id));
  const powers = new Set(powersOf(s));
  const names = (/** @type {HouseMemory} */ m, /** @type {unknown} */ v) => {
    const [said, marks] = [saidIn(v), JSON.stringify(v ?? null)];
    return m.people.some(({ card }) => says(said, bareName(card.name)) || marks.includes(JSON.stringify(String(card.id)))) || [m.name, ...m.gave.filter((n) => !powers.has(n))].some((n) => says(said, n));
  };
  const known = [...memory.names.people, ...memory.people.map(({ card }) => /** @type {[string, string]} */ ([String(card.id), String(card.name)]))];
  // whoever and whatever a line handed on names is one the memory names from now on
  const learns = (/** @type {HouseMemory} */ m, /** @type {unknown} */ v) => {
    const said = saidIn(v);
    for (const [id, name] of known) if (!isOf(m, id) && says(said, bareName(name)) && !m.names.people.some(([i, n]) => i === id && n === name)) m.names.people.push([id, name]);
    for (const n of [...memory.names.others, memory.name]) if (n !== m.name && says(said, n) && !m.names.others.includes(n)) m.names.others.push(n);
  };

  const later = out.filter((m) => after.includes(m.name));
  // the entry goes in for the one of its heir, and for those of the leavings before that one; what stood when the heir had left is what it finds
  const inherits = (/** @type {HouseMemory} */ to, /** @type {Rewritten[]} */ by, /** @type {string} */ wrote) => {
    const mine = by.findIndex((one) => one.m === to);
    const gone = mine < 0 ? [] : by.slice(0, mine + 1);
    for (const one of gone) one.drop();
    return gone.length ? gone[gone.length - 1].wrote : wrote;
  };

  const rows = new Map(list(s.relationships).map((t) => [String(t.id), t]));
  for (const kept of memory.ties) {
    const { tie } = kept;
    const to = out.find((m) => isOf(m, tie.from) || isOf(m, tie.to));
    const now = rows.get(String(tie.id));
    if (!to || same(now, tie)) continue;
    // a tie drawn in this very step, for one of its own people whose first one could not come back, is not in the way
    const by = tieRewritten(later, tie.id);
    const found = by.length ? sinceThen(by, String(kept.drew), String(now?.to ?? null)) : [];
    if (!found) continue;
    inherits(to, found, '');
    to.ties.push({ ...kept, drew: now?.to ?? null });
    to.ties.sort((a, b) => a.at - b.at);
    learns(to, tie);
  }

  const theirs = memory.people.flatMap(({ card }) => Object.keys(card).filter((field) => !WORKED_OUT.has(field) && field !== '_authored').map((field) => ({ id: String(card.id), field, was: fieldOf(card, field), seal: '', ...(field === 'goal' && marksOf(card, true) ? { marks: marksOf(card, true) } : {}) })));
  for (const { id, field, was, seal, marks } of [...memory.words, ...theirs]) {
    const whose = out.find((m) => id !== undefined && isOf(m, id));
    if (whose) { // it is a line of somebody who is out still: they come back with it
      const row = /** @type {{ card: Rec }} */ (whose.people.find(({ card }) => String(card.id) === id));
      if (sealOf(fieldOf(row.card, field)) !== seal) continue;
      row.card = given(row.card, { field, was, marks });
      learns(whose, was);
      continue;
    }
    const [stood, stands] = [before, s].map((r, i) => fieldOf(id === undefined ? r : (i ? here : then).get(id), field));
    const to = (id === undefined || here.has(id)) && !same(stands, was) ? out.find((m) => names(m, was)) : undefined;
    if (!to) continue;
    const by = seal ? sinceThen(wordsRewritten(later, id, field), seal, sealOf(stood)) : [];
    if (!by) continue; // somebody has touched it since
    const wrote = inherits(to, by, sealOf(stood));
    to.words.push({ ...(id === undefined ? {} : { id }), field, was, seal: seal && same(stood, stands) ? wrote : sealOf(stands), ...(marks ? { marks } : {}) });
    learns(to, was);
  }

  const { quarrels } = memory;
  const gone = quarrels && !same(s.conflicts, quarrels.was) ? quarrels.was.flatMap((c) => c.parties ?? []).filter((n) => !powers.has(n)) : [];
  const heir = gone.length ? out.find((m) => gone.every((n) => m.gave.includes(n))) : undefined;
  // whoever of a later one held the seat, held it because its first holder had gone: they have no claim to it now, unless the maker put them there
  if (memory.ruled) {
    const { power } = memory.ruled;
    const renamed = newNamesOf(s);
    const isIt = (/** @type {string} */ name) => (renamed.get(name) ?? name) === power;
    for (const m of later) {
      const byHand = (/** @type {unknown} */ id) => m.people.some(({ card }) => String(card.id) === String(id) && (card.handPlaces ?? []).some(isIt));
      if (m.ruled && isIt(m.ruled.power) && !byHand(m.ruled.id)) m.ruled = null;
      m.seats = m.seats.filter((one) => one.key !== 'seats' || !isIt(one.power) || byHand(one.entry.id));
    }
  }

  const by = quarrels && heir ? sinceThen(quarrelsRewritten(later), quarrels.seal, sealOf(before.conflicts)) : null;
  if (quarrels && heir && by) { const wrote = inherits(heir, by, sealOf(before.conflicts)); heir.quarrels = { was: quarrels.was, seal: same(before.conflicts, s.conflicts) ? wrote : sealOf(s.conflicts) }; }
  return out;
}

/**
 * The record at a step's end with what it remembers of the institutions the step took out, and nothing more of one that stands again.
 * @param {Rec} before @param {Rec} after @returns {Rec}
 */
export function withHousesKept(before, after) {
  const stands = new Set(list(after.institutions).map((i) => String(i.name)));
  const gone = list(before.institutions).filter((i) => i.name && !stands.has(String(i.name)));
  const kept = list(after.townPlaces?.houses).filter((entry) => !stands.has(entry.name) && !gone.some((i) => i.name === entry.name));
  let still = kept;
  for (const memory of list(before.townPlaces?.houses).filter((entry) => stands.has(entry.name))) {
    const out = list(before.townPlaces?.houses).filter((m) => m === memory || !stands.has(m.name));
    const { later } = placesNow(out, memory.name);
    still = handedOn(before, after, memory, still, leftAfter(out, memory.name).map((m) => m.name)).map((m) => { const now = later.get(m.name); return now ? { ...m, at: now.at, people: m.people.map((row, i) => ({ ...row, at: now.people[i] })) } : m; });
  }
  const houses = [...still, ...gone.map((row) => memoryOf(before, after, row, gone.length === 1))].slice(-MOST);
  const { houses: _was, ...rest } = after.townPlaces ?? {};
  const places = houses.length ? { ...rest, houses } : rest;
  if (Object.keys(places).length) return { ...after, townPlaces: places };
  const { townPlaces: _none, ...bare } = after;
  return bare;
}

/** The names no line changes with the size: the institutions', those that left among them. @param {Rec} s */
const housesNamed = (s) => [...list(s.institutions), ...list(s.goneInstitutions)].map((i) => String(i.name ?? ''));

/** A person's weight at another size, as it follows for everybody who stayed (placesAnew.js); one the maker chose stands. @param {Rec} card @param {unknown} was @param {unknown} now @returns {Rec} */
const weightAtSize = (card, was, now) => (card._userEdits?.importance || card.importance !== importanceOf(card, was) ? card : { ...card, importance: importanceOf(card, now) });

/** A memory told for the size the settlement has today, as its other lines are (placeWords.js). @param {Rec} s @param {HouseMemory} memory @returns {HouseMemory} */
function toldForSize(s, memory) {
  const teller = tellerBetween(memory.tier, s.tier, housesNamed(s));
  if (!teller) return memory;
  const told = (/** @type {Rec} */ row) => teller.rows([row])[0];
  const edits = new Map(list(s.npcs).map((p) => [String(p.id), p._userEdits]));
  return {
    ...memory, tier: String(s.tier),
    people: memory.people.map((row) => ({ ...row, card: weightAtSize(told(row.card), memory.tier, s.tier) })),
    ties: memory.ties.map((row) => ({ ...row, tie: told(row.tie) })),
    words: memory.words.map((w) => ({ ...w, was: told({ [w.field]: w.was, ...(w.field === 'goal' ? (w.marks ? { _userEdits: w.marks } : {}) : edits.get(String(w.id)) ? { _userEdits: edits.get(String(w.id)) } : {}) })[w.field] })),
    quarrels: memory.quarrels && { ...memory.quarrels, was: teller.rows(memory.quarrels.was) },
  };
}

/**
 * The settlement has another size: all it remembers of its institutions is told for it with its other lines, and a line nobody has touched since an
 * institution left goes on counting as untouched. @param {Rec} before the record before the change of size @param {Rec} s after it, its lines told; written in place
 */
export function housesToldForSize(before, s) {
  const houses = list(s.townPlaces?.houses);
  if (!houses.length || before.tier === s.tier) return;
  const line = (/** @type {Rec} */ r, /** @type {WordsKept} */ w) => fieldOf(w.id === undefined ? r : list(r.npcs).find((p) => String(p.id) === w.id), w.field);
  const told = houses.map((entry) => toldForSize(s, /** @type {any} */ (entry)));
  // a seal of what stands, or of what a later leaving found, is the seal of the same line as it is told now
  /** @type {Map<string, string>} */ const seals = new Map();
  const knows = (/** @type {string} */ of, /** @type {unknown} */ was, /** @type {unknown} */ now) => { const key = `${of} ${sealOf(was)}`; if (!seals.has(key)) seals.set(key, sealOf(now)); };
  const ofWords = (/** @type {WordsKept} */ w) => `${w.id ?? ''} ${w.field}`;
  for (const [i, m] of told.entries()) {
    for (const [j, w] of m.words.entries()) { knows(ofWords(w), line(before, w), line(s, w)); knows(ofWords(w), houses[i].words[j].was, w.was); }
    if (m.quarrels) { knows('', before.conflicts, s.conflicts); knows('', houses[i].quarrels.was, m.quarrels.was); }
  }
  const sealed = (/** @type {string} */ of, /** @type {string} */ seal) => seals.get(`${of} ${seal}`) ?? seal;
  const next = told.map((m) => ({ ...m, words: m.words.map((w) => ({ ...w, seal: sealed(ofWords(w), w.seal) })), quarrels: m.quarrels && { ...m.quarrels, seal: sealed('', m.quarrels.seal) } }));
  s.townPlaces = { ...s.townPlaces, houses: next };
  const teller = tellerBetween(before.tier, s.tier, housesNamed(s));
  if (teller && Array.isArray(s.goneInstitutions)) s.goneInstitutions = s.goneInstitutions.map((row) => (row && houses.some((m) => m.name === row.name) ? teller.house(row) : row));
}

/** What a maker has renamed and has no power under its old name today: each former name, and the name it goes by now. @param {Rec} s @returns {Map<string, string>} */
export function newNamesOf(s) {
  const here = new Set(powersOf(s));
  const out = new Map();
  for (const row of [...list(s.powerStructure?.factions), ...list(s.townPlaces?.powers).map((m) => m.row)]) for (const was of Array.isArray(row.formerNames) ? row.formerNames : []) if (!here.has(was) && !out.has(was)) out.set(was, String(nameOf(row)));
  return out;
}

/**
 * A memory by today's names: whoever and whatever its people, ties and words name and the maker has renamed since is renamed in it, by the
 * site's own rename. @param {Rec} s @param {HouseMemory} memory @returns {HouseMemory}
 */
function byTodaysNames(s, memory) {
  const m = structuredClone(memory);
  const fields = m.words.filter((w) => w.id !== undefined && w.was && typeof w.was === 'object');
  const stand = { npcs: /** @type {Rec[]} */ ([...m.people.map(({ card }) => card), ...fields.map(({ id, field, was, marks }) => ({ id, [field]: was, ...(marks ? { _userEdits: marks } : {}) }))]), relationships: m.ties.map(({ tie }) => tie) };
  for (const named of m.names.people) {
    const [id, was] = named;
    const now = list(s.npcs).find((p) => String(p.id) === id)?.name;
    if (!now || now === was) continue;
    applyNpcRenameToSettlement({ ...stand, npcs: [...stand.npcs, { id, name: was }] }, was, now, { ...s, npcs: list(s.npcs).map((p) => (String(p.id) === id ? { ...p, name: was } : p)) });
    named[1] = now;
  }
  const names = newNamesOf(s);
  const quarrels = m.quarrels?.was ?? [];
  const powers = new Set([...m.gave, ...m.names.others, ...stand.npcs.flatMap((p) => list(p.memberships).map((x) => String(x.power))), ...quarrels.flatMap((c) => c.parties ?? [])]);
  for (const was of powers) {
    const now = names.get(was);
    if (now === undefined) continue;
    applyFactionRenameToSettlement({ ...stand, conflicts: quarrels, townPlaces: { seats: m.seats, governments: m.seats.map(({ entry }) => entry) } }, was, now);
    if (m.ruled && m.ruled.power === was) m.ruled.power = now;
    m.gave = m.gave.map((n) => (n === was ? now : n));
    m.names.others = m.names.others.map((n) => (n === was ? now : n));
  }
  return m;
}

/** May its people come back? Not where one of them lives here, or another bears the name of one. @param {Rec} s @param {HouseMemory} memory */
const peopleCanReturn = (s, memory) => {
  const here = list(s.npcs);
  return memory.people.every(({ card }) => !here.some((p) => p.id === card.id || bareName(p.name) === bareName(card.name)));
};

/**
 * The people of an institution that stands again, back with it: the ties, the words and the seat as they were, as far as they hold.
 * @param {Rec} s the record, the institution in it again and the powers as they are now; written in place
 * @param {string} name @param {any} stream the step's own @param {unknown} [quarrels] the conflicts before the step was worked out
 * @returns {{ delta: DeltaLine[], left: LeftLine[] } | null} what came back, and what is told of it; null where the settlement remembers nothing of the institution or its people cannot come back
 */
export function housePeopleBack(s, name, stream, quarrels = s.conflicts) {
  const remembered = houseMemoryOf(s, name);
  if (!remembered || !peopleCanReturn(s, remembered)) return null;
  const memory = byTodaysNames(s, toldForSize(s, remembered));
  /** @type {DeltaLine[]} */
  const delta = [{ op: 'change', thing: { kind: 'part', name: 'townPlaces' }, cause: 'institution_added' }];
  const powers = new Set(powersOf(s));
  const veiled = new Set(list(s.powerStructure?.factions).filter((f) => isVeiledPower(f) || /** @type {any} */ (stressPowerRowOf(s, f))?.veiled === true).map((f) => String(nameOf(f))));
  const lands = list(landingOf(/** @type {any} */ (s)).get(name));
  // what those that left after it wrote over its own leaving's lines gives way with them (`sinceThen`)
  const later = structuredClone(leftAfter(/** @type {HouseMemory[]} */ (list(s.townPlaces?.houses)), name));
  // a place in a power that went, or that their institution gave to then and does not now, is gone; one it gives to now is theirs, in today's shares
  const placed = (/** @type {Rec} */ card) => {
    const at = (/** @type {Rec} */ m) => lands.findIndex((b) => b.power === m.power);
    const share = (/** @type {Rec} */ b) => Math.round(b.share * 10000) / 10000;
    const held = list(card.memberships).filter((m) => powers.has(m.power) && !(memory.gave.includes(m.power) && at(m) < 0));
    const won = lands.filter((b) => !memory.gave.includes(b.power) && !held.some((m) => m.power === b.power));
    if (!won.length && held.length === list(card.memberships).length) return held;
    return [...held.map((m) => (at(m) < 0 || !memory.gave.includes(m.power) ? m : { ...m, share: share(lands[at(m)]) })), ...won.map((b) => ({ power: b.power, rank: null, share: share(b), veiled: veiled.has(b.power) }))];
  };
  const people = [...list(s.npcs)];
  const places = placesNow(list(s.townPlaces?.houses), name).people;
  for (const [i, { card }] of memory.people.entries()) {
    people.splice(Math.min(places[i], people.length), 0, { ...structuredClone(card), memberships: card.institution?.kind === 'house' ? placed(card) : structuredClone(card.memberships) });
    delta.push({ op: 'add', thing: { kind: 'person', id: String(card.id) }, cause: 'added' });
  }
  s.npcs = people;
  const ids = new Set(memory.people.map(({ card }) => String(card.id)));
  const here = new Map(people.map((p) => [String(p.id), p]));

  // THE TIES, each in its place; a tie the maker laid or changed since stays
  const makers = isMakersTie(s);
  const ties = [...list(s.relationships)];
  /** @type {Rec[]} */ const made = [];
  /** @type {Rec[]} */ const marks = [];
  for (const kept of memory.ties) {
    const { tie } = kept;
    const at = ties.findIndex((t) => String(t.id) === String(tie.id));
    const instead = at < 0 ? null : ties[at];
    const by = sinceThen(tieRewritten(later, tie.id), String(kept.drew), String(instead?.to ?? null));
    if (!here.has(String(tie.from)) || !here.has(String(tie.to)) || !by || (instead && makers(instead))) continue;
    if (ties.some((t) => t !== instead && t.from === tie.from && t.to === tie.to)) continue;
    const [one, two] = [here.get(String(tie.from)), here.get(String(tie.to))].map((p) => p?.name);
    if (one !== tie.npc1Name || two !== tie.npc2Name) continue; // whoever bears another name by now has the tie that stands
    if (at < 0) ties.splice(Math.min(kept.at, ties.length), 0, structuredClone(tie)); else ties[at] = structuredClone(tie);
    for (const one of by) one.drop();
    if (kept.made) made.push(kept.made);
    if (kept.mark) marks.push(kept.mark);
    delta.push({ op: at < 0 ? 'add' : 'change', thing: { kind: 'tie', id: String(tie.id) }, cause: at < 0 ? 'tie_of_added' : 'tie_redrawn' });
  }
  // one of them whose own tie was to somebody who has left finds another, as whoever is tied to one who leaves does
  const alone = new Set(memory.ties.map(({ tie }) => String(tie.from)).filter((id) => ids.has(id) && !ties.some((t) => String(t.from) === id)));
  for (const tie of newTiesOf(s, people, alone, stream.fork('ties'))) {
    ties.push(tie);
    delta.push({ op: 'add', thing: { kind: 'tie', id: String(tie.id) }, cause: 'tie_of_added' });
  }
  s.relationships = ties;

  // THE MEMORIES OF A SEAT that named one of them
  const kept = { ...(s.townPlaces ?? {}) };
  const beside = (/** @type {string} */ key, /** @type {Rec[]} */ rows) => { if (rows.length) kept[key] = [...list(kept[key]).filter((m) => !rows.some((r) => r.id === m.id)), ...rows]; };
  beside('ties', made);
  beside('made', marks);
  for (const { key, power, entry } of memory.seats) {
    kept[key] = list(kept[key]).map((m) => (m.power === power && m.id === null && same(m.by, entry.by) ? { ...m, id: entry.id, words: entry.words, wore: entry.wore, own: entry.own } : m));
  }
  s.townPlaces = kept;

  // THE CONFLICTS its leaving changed, where nothing has changed them since and every power in them stands; where it changed none, its return changes none
  const over = memory.quarrels ? sinceThen(quarrelsRewritten(later), memory.quarrels.seal, sealOf(quarrels)) : [];
  const { was: stood } = memory.quarrels ?? { was: list(quarrels) };
  if (over && !same(stood, s.conflicts) && stood.every((c) => !memory.quarrels || (c.parties ?? []).every((/** @type {string} */ p) => powers.has(p)))) {
    for (const one of over) one.drop();
    s.conflicts = structuredClone(stood);
    if (Array.isArray(s.powerStructure?.conflicts)) s.powerStructure = { ...s.powerStructure, conflicts: structuredClone(stood) };
    delta.push({ op: 'change', thing: { kind: 'part', name: 'conflicts' }, cause: 'institution_added' });
    delta.push({ op: 'change', thing: { kind: 'part', name: 'powerStructure' }, field: 'conflicts', cause: 'institution_added' });
  }

  // THE WORDS, where nobody has touched them since and all they name is here
  const crisesStand = same(crisesOf(s), memory.crises);
  const houses = new Set(list(s.institutions).map((i) => String(i.name)));
  const gone = [...memory.names.people.filter(([id, was]) => here.get(id)?.name !== was).map(([, was]) => bareName(was)), ...memory.names.others.filter((n) => !powers.has(n) && !houses.has(n))];
  const names = (/** @type {unknown} */ v) => { const said = saidIn(v); return gone.some((n) => says(said, n)); };
  const ofCrisis = (/** @type {Rec} */ goal) => ['short', 'long'].some((part) => goal?.intent?.[part]?.family === 'CRISIS');
  const holds = (/** @type {string} */ field, /** @type {any} */ was) => !names(was) && (field !== 'goal' || !goalOfQuarrelGone(was, s)) && (crisesStand || !['goal', 'stressNote'].includes(field) || (field === 'goal' && !ofCrisis(was))); // and a goal that speaks of a conflict, while that conflict stands (peaceEnds.js)
  const next = new Map(people.map((p) => [String(p.id), p]));
  for (const { id, field, was, seal, marks } of memory.words) {
    const card = id === undefined ? s : next.get(id);
    const by = card && sinceThen(wordsRewritten(later, id, field), seal, sealOf(fieldOf(card, field)));
    if (!card || !by || !holds(field, was)) continue;
    for (const one of by) one.drop();
    // whoever lost their place with the institution has it back, with what it gives now
    const value = field === 'memberships' ? placed({ memberships: was }) : structuredClone(was);
    if (id === undefined) { s[field] = value; delta.push({ op: 'change', thing: { kind: 'part', name: field }, cause: 'line_named_removed' }); continue; }
    const { [field]: _old, ...others } = card;
    next.set(id, value === null && !Object.hasOwn(card, field) ? others : given(card, { field, was: value, marks: marks && structuredClone(marks) }));
    delta.push({ op: 'change', thing: { kind: 'person', id }, field, cause: 'institution_added' });
  }
  s.npcs = people.map((p) => next.get(String(p.id)));
  if (later.length) s.townPlaces = { ...s.townPlaces, houses: list(s.townPlaces.houses).map((m) => later.find((one) => one.name === m.name) ?? m) };

  // THEIR OWN WORDS that no longer hold, by their writers
  const back = (/** @type {Rec} */ p) => ids.has(String(p.id));
  // a dispute that ended while they were away is one of the things that are gone
  const wordsName = (/** @type {string} */ words, /** @type {Record<string, unknown>} */ intent) => names(words) || goalOfQuarrelGone({ short: words, intent: { short: intent } }, s);
  goalsAnew(s, (/** @type {Rec} */ p, part) => back(p) && !!p.goal && !holds('goal', { [part]: p.goal[part], intent: { [part]: p.goal.intent?.[part] } }), stream.fork('goals'), wordsName);
  // a want of a crisis that has ended meanwhile, which its maker picked, stands and is told
  const ended = memory.crises.filter((type) => !crisesOf(s).includes(type));
  /** @type {LeftLine[]} */
  const left = s.npcs.filter(back).flatMap((/** @type {Rec} */ p) => PARTS.filter((part) => makersWant(p, part) && !typedWant(p, part) && ended.some((type) => isWantOfCrisis(p.goal[part], type))).map((part) => standsUnfit(String(p.id), part)));
  secretsAnew(s, (secret) => s.npcs.some((/** @type {Rec} */ p) => back(p) && p.secret === secret) && names(secret), stream.fork('secrets'));
  const masterless = s.npcs.filter((/** @type {Rec} */ p) => back(p) && p.allegiance && ((p.allegiance.handler && !next.has(String(p.allegiance.handler))) || (p.allegiance.house && !houses.has(p.allegiance.house))));
  if (masterless.length) {
    const kept = new Map(s.npcs.filter((/** @type {Rec} */ p) => !masterless.includes(p)).map((/** @type {Rec} */ p) => [p, structuredClone(p.allegiance)]));
    for (const p of masterless) p.allegiance = { ...p.allegiance, handler: null, ...(houses.has(p.allegiance.house) ? {} : { house: null }) };
    assignHandlers(s.npcs, s);
    for (const [p, was] of kept) if (was === undefined) delete p.allegiance; else p.allegiance = was;
  }

  // THE SEAT: whoever of them held it when the institution left, or before another power took it, holds it again where their power rules
  const { ruled } = memory;
  const rules = seatPowerOf(/** @type {any} */ (s));
  const theirs = ruled && { id: ruled.id, power: ruled.power, place: { at: ruled.at, share: ruled.share }, own: false, words: null, wore: false };
  const seat = /** @type {any} */ (theirs?.power === rules ? theirs : memory.seats.find((m) => m.key === 'seats' && m.power === rules)?.entry ?? null);
  const held = seat && holderBack(s, seat);
  if (held) wordsBack(s, seat, held);
  if (held && governmentOfNewRuler(s)) delta.push({ op: 'change', thing: { kind: 'part', name: 'powerStructure' }, cause: 'seat_passed' });
  // another rules by now: the memory of their power's seat names them again, unless its maker has put somebody there by hand since
  if (theirs && theirs.power !== rules) {
    const byHand = (/** @type {unknown} */ id) => (s.npcs.find((/** @type {Rec} */ p) => String(p.id) === id)?.handPlaces ?? []).includes(theirs.power);
    s.townPlaces = { ...s.townPlaces, seats: list(s.townPlaces?.seats).map((m) => (m.power === theirs.power && !byHand(m.id) ? { ...m, ...theirs } : m)) };
  }
  return { delta, left };
}

/** The row an institution had when it was last taken out. @param {Rec} s @param {string} name */
const goneRowOf = (s, name) => list(s.goneInstitutions).filter((i) => i.name === name).pop();

/**
 * The institution's row as it stood when it was taken out, by today's names and told for today's size; null where the settlement remembers none.
 * @param {Rec} s @param {string} name @returns {{ row: Rec, at: number } | null}
 */
export function houseRowBack(s, name) {
  const memory = houseMemoryOf(s, name);
  const row = structuredClone(goneRowOf(s, name));
  if (!memory || !row) return null;
  for (const [was, now] of newNamesOf(s)) applyFactionRenameToSettlement({ institutions: [row], powerStructure: { factions: [] } }, was, now);
  return { row: tellerBetween(memory.tier, s.tier, housesNamed(s))?.house(row) ?? row, at: placesNow(list(s.townPlaces?.houses), name).at };
}

/** That row off the list of those that left, for the institution stands again as it stood. @param {Rec} s written in place @param {string} name @returns {boolean} */
export function withoutGoneRow(s, name) {
  const row = goneRowOf(s, name);
  if (!row) return false;
  const left = list(s.goneInstitutions).filter((i) => i !== row);
  if (left.length) s.goneInstitutions = left; else delete s.goneInstitutions;
  return true;
}
import { goalOfQuarrelGone } from './peaceEnds.js'; // a goal of a conflict that ended meanwhile; at the end, so no cited line moves
