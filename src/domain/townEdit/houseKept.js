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
 * it again while their power rules and the maker has put nobody else first. Whoever and whatever was renamed since goes by today's name. A person
 * whose name another bears by now does not come back: the institution is given one of its own, as any new one is. No roll but those writers'.
 * @enforced-by tests/domain/townEdit/houseKept.test.js
 */
import { fnv1a32 } from '../../kernel/proseHash.js';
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
import { newTiesOf } from './removePerson.js';
import { holderBack } from './seatKept.js';
import { wholeNameTest } from './wholeName.js';
import { goalsAnew, secretsAnew } from './wordsAnew.js';

/** @typedef {Record<string, any>} Rec */
/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {{ at: number, tie: Rec, drew: string | null, made?: Rec, mark?: Rec }} TieKept a tie that left, its place, whom the removal tied its first person to instead, and what the settlement knew of it */
/** @typedef {{ id?: string, field: string, was: unknown, seal: string }} WordsKept what stood in a person's field, or in a part of the record where no id is, and the seal of what stands there since */
/**
 * @typedef {Object} HouseMemory
 * @property {string} name        the institution, whose row stands in `goneInstitutions`
 * @property {number} at          its place in the list
 * @property {string} tier        the settlement's size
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
/** One order of the keys, whatever store the record came back from. @param {any} v @returns {string} */
const inOneOrder = (v) => (v === null || typeof v !== 'object' ? JSON.stringify(v ?? null) : Array.isArray(v) ? `[${v.map(inOneOrder).join(',')}]`
  : `{${Object.keys(v).filter((key) => v[key] !== undefined).sort().map((key) => `${JSON.stringify(key)}:${inOneOrder(v[key])}`).join(',')}}`);
const sealOf = (/** @type {unknown} */ v) => fnv1a32(inOneOrder(v)).toString(36);
const same = (/** @type {unknown} */ a, /** @type {unknown} */ b) => inOneOrder(a) === inOneOrder(b);
/** Every string under a value, one a line. @param {unknown} v @returns {string} */
const saidIn = (v) => (typeof v === 'string' ? v : v && typeof v === 'object' ? Object.values(v).map(saidIn).filter(Boolean).join('\n') : '');
const says = (/** @type {string} */ said, /** @type {string} */ name) => wholeNameTest(name)?.test(said) === true;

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
      if (WORKED_OUT.has(field) && !(lost && field === 'memberships') || same(was[field], card[field]) || !(lost || its(was[field]))) continue;
      words.push({ id: String(was.id), field, was: was[field] ?? null, seal: sealOf(card[field]) });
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
 * The record at a step's end with what it remembers of the institutions the step took out, and nothing more of one that stands again.
 * @param {Rec} before @param {Rec} after @returns {Rec}
 */
export function withHousesKept(before, after) {
  const stands = new Set(list(after.institutions).map((i) => String(i.name)));
  const gone = list(before.institutions).filter((i) => i.name && !stands.has(String(i.name)));
  const kept = list(after.townPlaces?.houses).filter((entry) => !stands.has(entry.name) && !gone.some((i) => i.name === entry.name));
  const houses = [...kept, ...gone.map((row) => memoryOf(before, after, row, gone.length === 1))].slice(-MOST);
  const { houses: _was, ...rest } = after.townPlaces ?? {};
  const places = houses.length ? { ...rest, houses } : rest;
  if (Object.keys(places).length) return { ...after, townPlaces: places };
  const { townPlaces: _none, ...bare } = after;
  return bare;
}

/**
 * A memory by today's names: whoever and whatever its people, ties and words name and the maker has renamed since is renamed in it, by the
 * site's own rename. @param {Rec} s @param {HouseMemory} memory @returns {HouseMemory}
 */
function byTodaysNames(s, memory) {
  const m = structuredClone(memory);
  const fields = m.words.filter((w) => w.id !== undefined && w.was && typeof w.was === 'object');
  const stand = { npcs: [...m.people.map(({ card }) => card), ...fields.map(({ id, field, was }) => ({ id, [field]: was }))], relationships: m.ties.map(({ tie }) => tie) };
  for (const named of m.names.people) {
    const [id, was] = named;
    const now = list(s.npcs).find((p) => String(p.id) === id)?.name;
    if (!now || now === was) continue;
    applyNpcRenameToSettlement({ ...stand, npcs: [...stand.npcs, { id, name: was }] }, was, now, { ...s, npcs: list(s.npcs).map((p) => (String(p.id) === id ? { ...p, name: was } : p)) });
    named[1] = now;
  }
  const rows = list(s.powerStructure?.factions);
  const here = new Set(powersOf(s));
  const quarrels = m.quarrels?.was ?? [];
  const powers = new Set([...m.gave, ...m.names.others, ...stand.npcs.flatMap((p) => list(p.memberships).map((x) => String(x.power))), ...quarrels.flatMap((c) => c.parties ?? [])]);
  for (const was of powers) {
    const row = here.has(was) ? undefined : rows.find((f) => Array.isArray(f.formerNames) && f.formerNames.includes(was));
    if (!row) continue;
    const now = String(nameOf(row));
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
 * @returns {DeltaLine[] | null} what came back; null where the settlement remembers nothing of the institution or its people cannot come back
 */
export function housePeopleBack(s, name, stream, quarrels = s.conflicts) {
  const remembered = houseMemoryOf(s, name);
  if (!remembered || !peopleCanReturn(s, remembered)) return null;
  const memory = byTodaysNames(s, remembered);
  /** @type {DeltaLine[]} */
  const delta = [{ op: 'change', thing: { kind: 'part', name: 'townPlaces' }, cause: 'institution_added' }];
  const powers = new Set(powersOf(s));
  const veiled = new Set(list(s.powerStructure?.factions).filter((f) => isVeiledPower(f) || /** @type {any} */ (stressPowerRowOf(s, f))?.veiled === true).map((f) => String(nameOf(f))));
  const lands = list(landingOf(/** @type {any} */ (s)).get(name));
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
  for (const { at, card } of memory.people) {
    people.splice(Math.min(at, people.length), 0, { ...structuredClone(card), memberships: card.institution?.kind === 'house' ? placed(card) : structuredClone(card.memberships) });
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
    if (!here.has(String(tie.from)) || !here.has(String(tie.to)) || (instead?.to ?? null) !== kept.drew || (instead && makers(instead))) continue;
    if (ties.some((t) => t !== instead && t.from === tie.from && t.to === tie.to)) continue;
    const [one, two] = [here.get(String(tie.from)), here.get(String(tie.to))].map((p) => p?.name);
    if (one !== tie.npc1Name || two !== tie.npc2Name) continue; // whoever bears another name by now has the tie that stands
    if (at < 0) ties.splice(Math.min(kept.at, ties.length), 0, structuredClone(tie)); else ties[at] = structuredClone(tie);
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
  const places = { ...(s.townPlaces ?? {}) };
  const beside = (/** @type {string} */ key, /** @type {Rec[]} */ rows) => { if (rows.length) places[key] = [...list(places[key]).filter((m) => !rows.some((r) => r.id === m.id)), ...rows]; };
  beside('ties', made);
  beside('made', marks);
  for (const { key, power, entry } of memory.seats) {
    places[key] = list(places[key]).map((m) => (m.power === power && m.id === null && same(m.by, entry.by) ? { ...m, id: entry.id, words: entry.words, wore: entry.wore, own: entry.own } : m));
  }
  s.townPlaces = places;

  // THE CONFLICTS its leaving changed, where nothing has changed them since and every power in them stands
  if (memory.quarrels && sealOf(quarrels) === memory.quarrels.seal && memory.quarrels.was.every((c) => (c.parties ?? []).every((/** @type {string} */ p) => powers.has(p)))) {
    s.conflicts = structuredClone(memory.quarrels.was);
    if (Array.isArray(s.powerStructure?.conflicts)) s.powerStructure = { ...s.powerStructure, conflicts: structuredClone(memory.quarrels.was) };
    delta.push({ op: 'change', thing: { kind: 'part', name: 'conflicts' }, cause: 'institution_added' });
    delta.push({ op: 'change', thing: { kind: 'part', name: 'powerStructure' }, field: 'conflicts', cause: 'institution_added' });
  }

  // THE WORDS, where nobody has touched them since and all they name is here
  const crisesStand = same(crisesOf(s), memory.crises);
  const houses = new Set(list(s.institutions).map((i) => String(i.name)));
  const gone = [...memory.names.people.filter(([id, was]) => here.get(id)?.name !== was).map(([, was]) => bareName(was)), ...memory.names.others.filter((n) => !powers.has(n) && !houses.has(n))];
  const names = (/** @type {unknown} */ v) => { const said = saidIn(v); return gone.some((n) => says(said, n)); };
  const ofCrisis = (/** @type {Rec} */ goal) => ['short', 'long'].some((part) => goal?.intent?.[part]?.family === 'CRISIS');
  const holds = (/** @type {string} */ field, /** @type {any} */ was) => !names(was) && (crisesStand || !['goal', 'stressNote'].includes(field) || (field === 'goal' && !ofCrisis(was)));
  const next = new Map(people.map((p) => [String(p.id), p]));
  for (const { id, field, was, seal } of memory.words) {
    const card = id === undefined ? s : next.get(id);
    if (!card || sealOf(card[field]) !== seal || !holds(field, was)) continue;
    // whoever lost their place with the institution has it back, with what it gives now
    const value = field === 'memberships' ? placed({ memberships: was }) : structuredClone(was);
    if (id === undefined) { s[field] = value; delta.push({ op: 'change', thing: { kind: 'part', name: field }, cause: 'line_named_removed' }); continue; }
    const { [field]: _old, ...others } = card;
    next.set(id, value === null && !Object.hasOwn(card, field) ? others : { ...card, [field]: value });
    delta.push({ op: 'change', thing: { kind: 'person', id }, field, cause: 'institution_added' });
  }
  s.npcs = people.map((p) => next.get(String(p.id)));

  // THEIR OWN WORDS that no longer hold, by their writers
  const back = (/** @type {Rec} */ p) => ids.has(String(p.id));
  const regoal = new Set(s.npcs.filter((/** @type {Rec} */ p) => back(p) && p.goal && !holds('goal', p.goal)).map((/** @type {Rec} */ p) => String(p.id)));
  goalsAnew(s, regoal, stream.fork('goals'));
  secretsAnew(s, (secret) => s.npcs.some((/** @type {Rec} */ p) => back(p) && p.secret === secret) && names(secret), stream.fork('secrets'));
  const masterless = s.npcs.filter((/** @type {Rec} */ p) => back(p) && p.allegiance && ((p.allegiance.handler && !next.has(String(p.allegiance.handler))) || (p.allegiance.house && !houses.has(p.allegiance.house))));
  if (masterless.length) {
    const kept = new Map(s.npcs.filter((/** @type {Rec} */ p) => !masterless.includes(p)).map((/** @type {Rec} */ p) => [p, structuredClone(p.allegiance)]));
    for (const p of masterless) p.allegiance = { ...p.allegiance, handler: null, ...(houses.has(p.allegiance.house) ? {} : { house: null }) };
    assignHandlers(s.npcs, s);
    for (const [p, was] of kept) if (was === undefined) delete p.allegiance; else p.allegiance = was;
  }

  // THE SEAT, where their power rules still
  const { ruled } = memory;
  if (ruled && seatPowerOf(/** @type {any} */ (s)) === ruled.power) {
    const held = holderBack(s, /** @type {any} */ ({ id: ruled.id, power: ruled.power, place: { at: ruled.at, share: ruled.share }, own: false, words: null }));
    if (held && governmentOfNewRuler(s)) delta.push({ op: 'change', thing: { kind: 'part', name: 'powerStructure' }, cause: 'seat_passed' });
  }
  return delta;
}

/** The row an institution had when it was last taken out. @param {Rec} s @param {string} name */
const goneRowOf = (s, name) => list(s.goneInstitutions).filter((i) => i.name === name).pop();

/**
 * The institution's row as it stood when it was taken out, in the size it stood in; null where the settlement remembers none.
 * @param {Rec} s @param {string} name @returns {{ row: Rec, at: number } | null}
 */
export function houseRowBack(s, name) {
  const memory = houseMemoryOf(s, name);
  const row = goneRowOf(s, name);
  return memory && row && memory.tier === String(s.tier ?? '') ? { row: structuredClone(row), at: memory.at } : null;
}

/** That row off the list of those that left, for the institution stands again as it stood. @param {Rec} s written in place @param {string} name @returns {boolean} */
export function withoutGoneRow(s, name) {
  const row = goneRowOf(s, name);
  if (!row) return false;
  const left = list(s.goneInstitutions).filter((i) => i !== row);
  if (left.length) s.goneInstitutions = left; else delete s.goneInstitutions;
  return true;
}
