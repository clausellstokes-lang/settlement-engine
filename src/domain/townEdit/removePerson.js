/**
 * domain/townEdit/removePerson.js: REMOVE A PERSON from a saved town (TOWN PEOPLE 2, unit P1's second half), a kind of
 * the one door. The chair's rules R-1 to R-10 (21:02 UTC on 2026-12-18), R-7 as ruled at 21:36 UTC.
 *
 * THE CHANGE: `{ kind: 'remove-person', id }`, the id of any person of the town.
 *
 * THE RULE: NO NAME IS LEFT HANGING, AND NOTHING IS REFUSED. Whatever named the removed person is made again by the
 * function of the simulator that made it, on the town as it now stands, on a stream keyed by the removal; everything
 * else is held. What cannot be made again is emptied and listed in `left`. In order:
 *   R-6 each power the person stood in closes up its ranks, with no draw (ranked by old rank, then the unranked in cast
 *       order; the first three ranked), as the simulator re-deals ranks without a draw.
 *   R-4 a person whose handler was the removed person is given another by the allegiance's own rule
 *       (domain/people/allegiance.js :: assignHandlers); no other person's allegiance moves; none found: `handler_none`.
 *   R-2 the ties from and to the person go; a person whose own tie pointed at them draws a new one (people/ties.js ::
 *       drawTies, that person its source).
 *   R-1 a goal that names the person (its target or its words) is dealt again (people/goals.js :: dealGoals, every
 *       other card kept), with the post-passes the forge runs after it, for those cards alone; a secret that names them
 *       is written again by its own writer: a rare secret by people/rareSecrets.js :: dealRareSecrets (every card kept:
 *       it names the row again), any other by npcGenerator.js :: generateCrimeLevel; a secret its writer gives back
 *       none for is emptied (`secret_empty`).
 *   R-3 the prominent tie (genRelNarrative) and the pressure line (generatePressureSentence) are written again by their
 *       writers where they named the person.
 *   R-5 a crisis's cast role or lever the person held is cast again by domain/crisis/crisisCast.js :: deriveCrisisCast
 *       on the town as it now stands, that one row alone taken (`stress` and `stressors` together); a role no one can
 *       take is dropped (`role_empty`), a lever no one holds is left with no holder (`lever_empty`).
 *   R-7 the seat: where the person held it, it passes to whoever the seat's own reader now reads (`seat_passed`), or
 *       stands empty with no holder and no mark (`seat_empty`): never the succession crisis's `vacant` mark.
 *   R-8 an institution whose only face they were is left so (`no_face`); a power left with no member (`no_member`).
 *   R-9 the maker's words on the removed person leave with the card and are listed (`makers_words_on_removed`); the
 *       maker's words elsewhere that name them are left untouched and listed (`makers_words_name_removed`); the share's
 *       hides on the person or their ties are left as they are and listed by the door (`hide_on_removed`, below).
 *   R-10 a last walk: whatever in the record still names the person, by id or by name as whole words, is listed
 *       (`still_names`, with where). `simulationTrace` and `generationCoherenceReceipt` are not walked: they are the
 *       forge's own receipts of how the town was made, and no page prints a person from them.
 *
 * THE STREAMS: the town's seed forked `town-edit`, `remove-person`, the removed id, then one label per step and per
 * person written. None of the town's own streams is drawn from.
 *
 * ANOTHER KIND MAY CALL THIS ONE (the institutions' kind removes a house's person by it): the default export's
 * `apply(settlement, change)` reads nothing but the record and the change it is handed, may change the record it is
 * handed in place, and returns `{ ok: true, settlement, delta, left }` or `{ ok: false, code }`. `leftOnRow(row,
 * change)` is read by the door alone (it needs the saved row, where the share's hides are kept): a caller that is not
 * the door does not get those lines, and loses nothing but the list.
 *
 * REFUSALS: `unknown_person`, `no_seed`.
 */
import { createPRNG } from '../../kernel/prng.js';
import { onStream } from '../../generators/people/representatives.js';
import { drawTies } from '../../generators/people/ties.js';
import { dealGoals, refuseWantsBesideSecrets } from '../../generators/people/goals.js';
import { dealRareSecrets, rareRowOf } from '../../generators/people/rareSecrets.js';
import { boundReflexives } from '../../data/people/personMention.js';
import { generateCrimeLevel } from '../../generators/npcGenerator.js';
import { generatePressureSentence, genSettSummary } from '../../generators/narrativeGenerator.js';
import { genRelNarrative } from '../../generators/powerGenerator.js';
import { factsOf } from '../facts/factsOf.js';
import { assignHandlers } from '../people/allegiance.js';
import { deriveCrisisCast } from '../crisis/crisisCast.js';
import { STRESS_SEVERITY_WEIGHT } from '../../generators/stressGenerator.js';
import { seatCandidatesOf } from '../dossier/seatHolder.js';
import { governingFactionOf, nameOf } from '../rulingPower.js';
import { galleryMemberKey } from '../display/publicSafe.js';
import { parseVeilAddress, VEIL_OVERRIDE_KEY } from '../display/galleryVeil.js';

/** @typedef {Record<string, unknown>} Rec */
/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {import('./delta.js').LeftLine} LeftLine */

export const REMOVE_PERSON = 'remove-person';
/** How many times a secret's writer is asked before the secret is emptied. */
const SECRET_TRIES = 8;
/** Keys the last walk does not read: the forge's receipts of how the town was made, and the request. */
const UNWALKED = new Set(['simulationTrace', 'generationCoherenceReceipt', 'config']);

/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : {});
/** @param {unknown} v @returns {Rec[]} */
const list = (v) => (Array.isArray(v) ? v.map(rec) : []);
/** @param {unknown} v @returns {string} */
const text = (v) => (typeof v === 'string' ? v : '');
/** A person's name without a trailing note in brackets, as the town's lines name them. @param {unknown} n */
const bareName = (n) => text(n).replace(/\s*\(.*\)$/, '').trim();
/** @param {string} s */
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * A test for a name as whole words (a letter or a digit on neither side), or null where no name can be read safely.
 * @param {string} name
 * @returns {RegExp|null}
 */
export function wholeNameTest(name) {
  return name.length > 1 ? new RegExp(`(?<![\\p{L}\\p{N}])${escape(name)}(?![\\p{L}\\p{N}])`, 'u') : null;
}

/** Every string under a value, with its path. @param {unknown} v @param {string} at @param {Array<[string, string]>} out */
function strings(v, at, out) {
  if (typeof v === 'string') out.push([at, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => strings(x, `${at}[${i}]`, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) strings(x, at ? `${at}.${k}` : k, out);
  return out;
}

/** Does a value name the person, by id (a string equal to it) or by name (as whole words)? */
function names(/** @type {unknown} */ v, /** @type {string} */ id, /** @type {RegExp|null} */ byName) {
  return strings(v, '', []).some(([, s]) => s === id || (byName ? byName.test(s) : false));
}

/** Equal as the saved JSON sees it (a key holding undefined is no key). @param {unknown} a @param {unknown} b @returns {boolean} */
function sameJson(a, b) {
  if (a === b) return true;
  if (a == null || b == null || typeof a !== 'object' || typeof b !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const x = /** @type {Rec} */ (a), y = /** @type {Rec} */ (b);
  const keys = new Set([...Object.keys(x), ...Object.keys(y)]);
  for (const k of keys) if (!(x[k] === undefined && y[k] === undefined) && !sameJson(x[k], y[k])) return false;
  return Array.isArray(a) ? /** @type {unknown[]} */ (a).length === /** @type {unknown[]} */ (b).length : true;
}

/** The stress container as a list of entries. @param {unknown} stress @returns {Rec[]} */
const entriesOf = (stress) => (Array.isArray(stress) ? stress.filter((e) => e && typeof e === 'object') : stress && typeof stress === 'object' ? [rec(stress)] : []);

/**
 * @param {Rec} settlement @param {Rec} change
 * @returns {{ ok: true, settlement: Rec, delta: DeltaLine[], left: LeftLine[] } | { ok: false, code: string }}
 */
function apply(settlement, change) {
  const id = typeof change.id === 'string' ? change.id : '';
  const before = list(settlement.npcs);
  const gone = before.find((p) => String(p.id) === id);
  if (!id || !gone) return { ok: false, code: 'unknown_person' };
  const seed = settlement._seed ?? settlement.id;
  if (seed == null || seed === '') return { ok: false, code: 'no_seed' };
  const root = createPRNG(String(seed)).fork('town-edit').fork('remove-person').fork(id);

  const name = bareName(gone.name);
  // a namesake still in the town: the name is no longer the removed person's alone, so only the id is read
  const byName = before.some((p) => p !== gone && bareName(p.name) === name) ? null : wholeNameTest(name);
  const namesGone = (/** @type {unknown} */ v) => names(v, id, byName);
  /** @type {Map<string, Map<string, string>>} the causes of each person's changed fields */
  const causes = new Map();
  const touch = (/** @type {string} */ who, /** @type {string} */ field, /** @type {string} */ cause) => {
    if (!causes.has(who)) causes.set(who, new Map());
    const of = /** @type {Map<string, string>} */ (causes.get(who));
    if (!of.has(field)) of.set(field, cause);
  };
  /** @type {LeftLine[]} */
  const left = [];
  const seatBefore = rec(seatCandidatesOf(settlement)[0]);
  const governing = nameOf(governingFactionOf(settlement));

  // R-9: the maker's words on the removed person leave with the card, listed by their field
  for (const field of Object.keys(rec(gone._userEdits))) left.push({ thing: { kind: 'person', id }, cause: 'makers_words_on_removed', where: field });

  /** @type {Rec[]} */
  let people = before.filter((p) => p !== gone).map((p) => structuredClone(p));
  settlement.npcs = people;

  // R-6: the ranks close up, with no draw
  for (const m of list(gone.memberships)) {
    if (typeof m.rank !== 'number') continue;
    const power = String(m.power);
    const members = people.filter((p) => list(p.memberships).some((x) => String(x.power) === power));
    const ranked = members.filter((p) => typeof rec(list(p.memberships).find((x) => String(x.power) === power)).rank === 'number')
      .sort((a, b) => Number(rec(list(a.memberships).find((x) => String(x.power) === power)).rank) - Number(rec(list(b.memberships).find((x) => String(x.power) === power)).rank));
    const order = [...ranked, ...members.filter((p) => !ranked.includes(p))];
    order.forEach((p, i) => {
      const rank = i < 3 ? i + 1 : null;
      const memberships = list(p.memberships);
      const at = memberships.findIndex((x) => String(x.power) === power);
      if (memberships[at].rank === rank) return;
      memberships[at] = { ...memberships[at], rank };
      p.memberships = memberships;
      touch(String(p.id), 'memberships', 'rank_closed');
    });
  }
  // R-8: a house with no one to speak for it; a power with no member
  const house = rec(gone.institution);
  if (house.kind === 'house' && text(house.key) && !people.some((p) => rec(p.institution).key === house.key)) {
    left.push({ thing: { kind: 'institution', name: text(house.key) }, cause: 'no_face' });
  }
  for (const m of list(gone.memberships)) {
    const power = String(m.power || '');
    if (power && !people.some((p) => list(p.memberships).some((x) => String(x.power) === power))) left.push({ thing: { kind: 'power', name: power }, cause: 'no_member' });
  }

  // R-4: a handler by the allegiance's own rule, for the agents the removed person handled alone
  const handled = new Set(people.filter((p) => rec(p.allegiance).handler === id).map((p) => String(p.id)));
  if (handled.size) {
    const kept = new Map(people.map((p) => [String(p.id), p.allegiance === undefined ? undefined : structuredClone(p.allegiance)])); // copies: the rule writes a handler in place
    assignHandlers(people, settlement);
    for (const p of people) {
      const pid = String(p.id);
      if (!handled.has(pid)) {
        if (kept.get(pid) === undefined) delete p.allegiance; else p.allegiance = kept.get(pid);
        continue;
      }
      touch(pid, 'allegiance', 'handler_of_removed');
      if (!text(rec(p.allegiance).handler)) left.push({ thing: { kind: 'person', id: pid }, cause: 'handler_none' });
    }
  }

  // R-2: the ties from and to the person go; a person whose own tie pointed at them draws a new one
  const tiesBefore = list(settlement.relationships);
  const sources = new Set(tiesBefore.filter((t) => t.to === id && t.from !== id).map((t) => String(t.from)));
  const powerStructure = rec(settlement.powerStructure);
  const place = { config: rec(settlement.config), institutions: liveInstitutions({ institutions: list(settlement.institutions) }) /* T9: the standing houses alone */, tier: settlement.tier, government: powerStructure.government ?? null, ruler: seatedRulerOf(powerStructure), seated: powerStructure };
  const drawn = sources.size ? list(drawTies(people, place, root.fork('ties'), { sources })) : [];
  // a person's new tie stands where their old one stood, so the list's order does not move
  const relationships = tiesBefore.flatMap((t) => {
    if (t.from !== id && t.to !== id) return [t];
    return t.to === id && sources.has(String(t.from)) ? drawn.filter((d) => d.from === t.from) : [];
  });
  for (const d of drawn) if (!relationships.includes(d)) relationships.push(d);
  settlement.relationships = relationships;

  // R-1: the goals that name the person, dealt again with every other card kept
  const goalNames = (/** @type {Rec} */ p) => {
    const goal = rec(p.goal);
    return [rec(rec(goal.intent).short).target, rec(rec(goal.intent).long).target].some((t) => rec(t).kind === 'npc' && rec(t).id === id)
      || namesGone([goal.short, goal.long]);
  };
  const regoal = new Set(people.filter(goalNames).map((p) => String(p.id)));
  if (regoal.size) {
    const keep = new Set(people.map((p) => String(p.id)).filter((pid) => !regoal.has(pid)));
    const dealt = list(dealGoals(settlement, people, relationships, root.fork('goals'), { keep }));
    const refused = list(refuseWantsBesideSecrets(settlement, dealt, relationships, { keep, receiptsOf: dealt }));
    people = refused.map((p) => (regoal.has(String(p.id)) ? rec(boundReflexives(p)) : p));
    for (const pid of regoal) touch(pid, 'goal', 'goal_named_removed');
    settlement.npcs = people;
  }

  // R-1: the secrets that name the person, by their own writers
  const resecret = people.filter((p) => p.secret && namesGone([rec(p.secret).what, rec(p.secret).stakes]));
  const rare = resecret.filter((p) => rareRowOf(p.secret));
  if (rare.length) {
    const named = list(dealRareSecrets(settlement, people, relationships, { seed: String(seed), keep: new Set(people.map((p) => String(p.id))) }));
    people = named;
    settlement.npcs = people;
    for (const p of rare) touch(String(p.id), 'secret', 'secret_named_removed');
  }
  const summary = { ...genSettSummary(settlement), facts: () => factsOf(settlement) };
  for (const was of resecret.filter((p) => !rareRowOf(p.secret))) {
    const at = people.findIndex((p) => p.id === was.id);
    const card = people[at];
    if (!namesGone([rec(card.secret).what, rec(card.secret).stakes])) continue;
    const held = new Set(people.filter((p) => p !== card).map((p) => text(rec(p.secret).what)).filter(Boolean));
    let secret = null;
    for (let n = 0; n < SECRET_TRIES && !secret; n += 1) {
      secret = onStream(root.fork('secret').fork(String(card.id)).fork(String(n)), () => generateCrimeLevel(card, at, summary, people, /** @type {never} */ (held)));
    }
    people[at] = { ...card, secret: secret || null };
    touch(String(card.id), 'secret', 'secret_named_removed');
    if (!secret) left.push({ thing: { kind: 'person', id: String(card.id) }, cause: 'secret_empty' });
  }
  settlement.npcs = people;

  // R-3: the prominent tie, then the pressure line (which reads it), by their writers
  /** @type {DeltaLine[]} */
  const delta = [];
  if (namesGone(settlement.prominentRelationship)) {
    settlement.prominentRelationship = onStream(root.fork('prominent'), () => genRelNarrative(settlement)) ?? null;
    delta.push({ op: 'change', thing: { kind: 'part', name: 'prominentRelationship' }, cause: 'line_named_removed' });
  }
  if (namesGone(settlement.pressureSentence)) {
    settlement.pressureSentence = onStream(root.fork('pressure'), () => generatePressureSentence(settlement)) ?? null;
    delta.push({ op: 'change', thing: { kind: 'part', name: 'pressureSentence' }, cause: 'line_named_removed' });
  }

  // R-5: a crisis's cast row or lever the person held, cast again on the town as it now stands, that row alone
  const castNames = (/** @type {Rec} */ cast) => list(cast.roles).some((r) => r.kind === 'npc' && r.id === id) || list(cast.levers).some((l) => l.holderId === id);
  const entries = entriesOf(settlement.stress);
  if (entries.some((e) => castNames(rec(e.cast)))) {
    const ranked = entries.map((e, at) => ({ e, at }))
      .sort((a, b) => ((/** @type {Record<string, number>} */ (STRESS_SEVERITY_WEIGHT))[String(b.e.type)] || 0) - ((/** @type {Record<string, number>} */ (STRESS_SEVERITY_WEIGHT))[String(a.e.type)] || 0) || (a.at - b.at))
      .map(({ e }) => e);
    const now = deriveCrisisCast(/** @type {never} */ (settlement), /** @type {never} */ (ranked), String(seed), {});
    /** @type {Map<string, Rec>} the cast after, by crisis */
    const recast = new Map();
    for (const e of entries) {
      const cast = rec(e.cast);
      if (!castNames(cast)) continue;
      const fresh = rec(now.get(String(e.type)));
      const type = String(e.type);
      const roles = list(cast.roles).flatMap((r) => {
        if (!(r.kind === 'npc' && r.id === id)) return [r];
        const row = list(fresh.roles).find((x) => x.role === r.role && x.id !== id && !list(cast.roles).some((y) => y !== r && y.id === x.id && y.role === x.role));
        if (row) return [row];
        left.push({ thing: { kind: 'part', name: 'stress' }, cause: 'role_empty', where: `${type}:${String(r.role)}` });
        return [];
      });
      const levers = list(cast.levers).map((l) => {
        if (l.holderId !== id) return l;
        const lever = list(fresh.levers).find((x) => x.institution === l.institution && x.holderId !== id);
        if (lever && lever.holderId) return lever;
        left.push({ thing: { kind: 'part', name: 'stress' }, cause: 'lever_empty', where: `${type}:${String(l.institution)}` });
        return { ...l, holderId: null, holderName: null };
      });
      recast.set(type, { ...cast, roles, levers });
    }
    const withCast = (/** @type {unknown} */ e) => {
      const entry = rec(e);
      const cast = recast.get(String(entry.type));
      return cast ? { ...entry, cast } : e;
    };
    const twin = Object.hasOwn(settlement, 'stressors');
    const aliased = settlement.stressors === settlement.stress;
    const container = (/** @type {unknown} */ c) => (Array.isArray(c) ? c.map(withCast) : withCast(c));
    settlement.stress = container(settlement.stress);
    delta.push({ op: 'change', thing: { kind: 'part', name: 'stress' }, cause: 'cast_of_removed' });
    if (twin) {
      settlement.stressors = aliased ? settlement.stress : container(settlement.stressors);
      delta.push({ op: 'change', thing: { kind: 'part', name: 'stressors' }, cause: 'cast_of_removed' });
    }
  }

  // R-7: the seat passes to whoever its own reader now reads, or stands empty with no mark
  if (seatBefore.id === id && governing) {
    const next = rec(seatCandidatesOf(settlement)[0]);
    if (text(next.id)) left.push({ thing: { kind: 'power', name: governing }, cause: 'seat_passed', where: `${id} > ${text(next.id)}` });
    else left.push({ thing: { kind: 'power', name: governing }, cause: 'seat_empty' });
  }

  // THE DELTA: the person removed, each tie removed or drawn again, each card's changed fields by their cause
  delta.unshift({ op: 'remove', thing: { kind: 'person', id }, cause: 'removed' });
  const tiesAfter = new Map(relationships.map((t) => [String(t.id), t]));
  for (const t of tiesBefore) {
    if (t.from !== id && t.to !== id) continue;
    const tid = String(t.id);
    if (tiesAfter.has(tid)) delta.push({ op: 'change', thing: { kind: 'tie', id: tid }, cause: 'tie_redrawn' });
    else delta.push({ op: 'remove', thing: { kind: 'tie', id: tid }, cause: 'tie_of_removed' });
  }
  const beforeById = new Map(before.map((p) => [String(p.id), p]));
  for (const tid of tiesAfter.keys()) {
    if (!tiesBefore.some((t) => String(t.id) === tid)) delta.push({ op: 'add', thing: { kind: 'tie', id: tid }, cause: 'tie_redrawn' });
  }
  for (const p of people) {
    const pid = String(p.id);
    const was = rec(beforeById.get(pid));
    const of = causes.get(pid);
    for (const field of new Set([...Object.keys(was), ...Object.keys(p)])) {
      if (sameJson(was[field], p[field])) continue;
      const cause = of?.get(field);
      if (cause) delta.push({ op: 'change', thing: { kind: 'person', id: pid }, field, cause });
    }
  }

  // R-9: the maker's words elsewhere that name the person, left untouched
  for (const p of people) {
    for (const [field, edit] of Object.entries(rec(p._userEdits))) {
      if (namesGone(rec(edit).value)) left.push({ thing: { kind: 'person', id: String(p.id) }, cause: 'makers_words_name_removed', where: field });
    }
  }
  // R-10: the last walk
  const listed = new Set(left.map((l) => `${l.cause}:${l.where || ''}`));
  for (const [key, value] of Object.entries(settlement)) {
    if (UNWALKED.has(key)) continue;
    const at = key === 'npcs' ? null : key;
    for (const [path, s] of strings(value, key, [])) {
      if (!(s === id || (byName && byName.test(s)))) continue;
      if (/\._userEdits\./.test(path)) continue; // the maker's own words: listed above, never rewritten
      const m = /^npcs\[(\d+)\]/.exec(path);
      const thing = m ? { kind: 'person', id: String(people[Number(m[1])]?.id) } : { kind: 'part', name: String(at) };
      if (listed.has(`still_names:${path}`)) continue;
      listed.add(`still_names:${path}`);
      left.push({ thing, cause: 'still_names', where: path });
    }
  }
  return { ok: true, settlement, delta, left };
}

/**
 * What the change leaves on the saved row (R-9): the share's hides on the removed person and on their ties, left as
 * they are. Read by the door alone, which holds the row; the address is the share veil's own.
 * @param {Rec} row @param {Rec} change
 * @returns {LeftLine[]}
 */
function leftOnRow(row, change) {
  const id = typeof change.id === 'string' ? change.id : '';
  const settlement = rec(row.settlement);
  const gone = list(settlement.npcs).find((p) => String(p.id) === id);
  if (!gone) return [];
  const overrides = rec(row.gallery_member_overrides);
  const key = galleryMemberKey(gone);
  const ties = new Set(list(settlement.relationships).filter((t) => t.from === id || t.to === id).map((t) => String(t.id)));
  /** @type {LeftLine[]} */
  const out = [];
  if (Object.hasOwn(overrides, key)) out.push({ thing: { kind: 'person', id }, cause: 'hide_on_removed', where: key });
  const veil = rec(overrides[VEIL_OVERRIDE_KEY]);
  for (const d of list(veil.deltas ?? overrides[VEIL_OVERRIDE_KEY])) {
    const parsed = rec(parseVeilAddress(d.address));
    if ((parsed.kind === 'npc' && parsed.id === key) || (parsed.kind === 'relationship' && ties.has(String(parsed.id)))) {
      out.push({ thing: { kind: 'person', id }, cause: 'hide_on_removed', where: String(d.address) });
    }
  }
  return out;
}

export default { kind: REMOVE_PERSON, apply, leftOnRow };
import { liveInstitutions } from '../institutions/institutionRoster.js'; // TOWN SECOND 1, T9: a ruined house does not count for a new person (the chair's ruling of 05:25 UTC on 2026-12-20); at the end of the file, so no cited line moves
import { seatedRulerOf } from '../seat/seatOffice.js'; // GOVERNMENT ONE 7: whose first the seat's person is; at the end, so no cited line moves
