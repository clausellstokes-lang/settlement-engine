/**
 * domain/townEdit/gonePowers.js: A POWER THAT LEFT THE LIST IS NAMED NO MORE (SAMPLE CURES S2; the order of 2026-12-23). Whatever step
 * made it leave (the Elders or the Officials with the seat, a power whose weight has gone), at the step's end no part of the record holds
 * it as a power of the place:
 *
 *   - THE PEOPLE: its memberships go, and the shares a person keeps close up to one; one who stood for the power itself stands for no
 *     house; an allegiance names the criminal power that stands, or none; the goals and the secrets that name it are written again
 *     (`goneWords.js :: powerWordsLeave`);
 *   - THE POWERS: the note between it and each other power goes, and the sentence on another power's standing is the one the list now
 *     gives (`power/rosterText.js`, as at a birth);
 *   - A CRISIS: its stake goes, and a part it played is cast again on the powers that stand, or stands empty.
 *
 * A CONFLICT WITH IT ENDS at the step's end or passes with the seat (`peaceEnds.js`, the chair's word on R82 of 2026-12-25); only one its maker
 * chose or wrote words on keeps it, by its name alone. The seat's own record of the power that ruled before the Occupiers stays: it comes back with it.
 *
 * WHERE A POWER JOINS with nobody of its own, its first person is set as a choice of who rules sets one (`rulerChoose.js :: seatAFirst`).
 * Every draw is on a stream of this step's own. The settlement handed in is not written; the same object comes back where nothing left.
 * @enforced-by tests/domain/townEdit/goneFromEveryLine.test.js
 */
import { sameJson } from '../../kernel/sameJson.js';
import { bornNameOf } from '../../data/basePowerNames.js';
import { isPowerOfACrisis } from '../../data/governmentGrid.js';
import { settleStandingToRoster, standingForceOf, standingRosterOf } from '../../generators/power/rosterText.js';
import { layCrisisWants } from '../../generators/people/crisisWants.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { allegiancePowerFor } from '../people/allegiance.js';
import { nameOf } from '../rulingPower.js';
import { leavingStream, powerWordsLeave } from './goneWords.js';
import { castsToday, crisesStanding } from '../../generators/people/crisisCastToday.js';
import { rememberNames } from './makersNames.js';
import { makersWant } from './personAttribute.js';
import { seatAFirst } from './rulerChoose.js';
import { wholeNameTest } from './wholeName.js';
import { isEdited } from '../userEdits.js';

/** @typedef {import('./heldSeat.js').Rec} Rec */

/** @param {unknown} v @returns {Rec[]} */
const list = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
/** @param {Rec} s @returns {Rec[]} */
const rowsOf = (s) => list(s?.powerStructure?.factions);
const namesOf = (/** @type {Rec} */ s) => rowsOf(s).map((row) => nameOf(row)).filter(Boolean);
/** @param {Rec} s @param {string} name @returns {Rec | undefined} */
const rowOf = (s, name) => rowsOf(s).find((row) => nameOf(row) === name);

/** The memberships that stay, their shares closed up to one again. @param {Rec[]} memberships @param {ReadonlySet<string>} gone @returns {Rec[]} */
export function withoutPowers(memberships, gone) {
  const kept = memberships.filter((m) => !gone.has(String(m.power)));
  const sum = kept.reduce((n, m) => n + (Number(m.share) || 0), 0);
  const lost = memberships.length > kept.length && memberships.some((m) => gone.has(String(m.power)) && Number(m.share) > 0);
  if (!kept.length || !lost) return kept;
  const next = kept.map((m) => ({ ...m, share: Math.round((sum > 0 ? (Number(m.share) || 0) / sum : 1 / kept.length) * 10000) / 10000 }));
  // what the rounding left over is the largest one's
  const top = next.reduce((a, b) => (b.share > a.share ? b : a));
  top.share = Math.round((top.share + 1 - next.reduce((n, m) => n + m.share, 0)) * 10000) / 10000;
  return next;
}

/**
 * A crisis without the powers that left: their stakes gone, their parts cast again.
 * @param {Rec} settlement @param {ReadonlySet<string>} gone @returns {string[]} the crises it moved
 */
function crisesWithout(settlement, gone) {
  const names = (/** @type {Rec} */ row) => gone.has(String(row.factionId ?? '')) || (row.kind !== 'npc' && gone.has(String(row.id ?? '')));
  const holds = (/** @type {Rec} */ e) => [...list(e?.cast?.stakes), ...list(e?.cast?.roles)].some(names);
  const entries = list(Array.isArray(settlement.stress) ? settlement.stress : [settlement.stress]);
  const moved = entries.filter(holds).map((e) => String(e.type));
  if (!moved.length) return moved;
  const now = castsToday(settlement);
  const without = (/** @type {Rec} */ e) => {
    if (!holds(e)) return e;
    const fresh = list(now.get(String(e.type))?.roles);
    const roles = list(e.cast.roles).flatMap((r) => {
      if (!names(r)) return [r];
      const row = fresh.find((x) => x.role === r.role && !names(x) && !list(e.cast.roles).some((y) => y !== r && y.id === x.id && y.role === x.role));
      return row ? [row] : [];
    });
    return { ...e, cast: { ...e.cast, roles, ...(Array.isArray(e.cast.stakes) ? { stakes: list(e.cast.stakes).filter((k) => !names(k)) } : {}) } };
  };
  const container = (/** @type {Rec} */ c) => (Array.isArray(c) ? c.map(without) : without(c));
  const aliased = settlement.stressors === settlement.stress;
  settlement.stress = container(settlement.stress);
  if (Object.hasOwn(settlement, 'stressors')) settlement.stressors = aliased ? settlement.stress : container(settlement.stressors);
  return moved;
}

/** The powers' own lines without the ones that left. @param {Rec} settlement @param {Rec} before @param {string[]} gone */
function powersWithout(settlement, before, gone) {
  const tests = gone.map((name) => wholeNameTest(name.replace(/^The /, ''))).filter((t) => t !== null);
  const says = (/** @type {unknown} */ words) => tests.some((t) => t.test(String(words ?? '')));
  const ps = { ...settlement.powerStructure };
  if (Array.isArray(ps.factionRelationships)) ps.factionRelationships = ps.factionRelationships.filter((/** @type {Rec} */ row) => !list([row]).some((r) => (Array.isArray(r.pair) ? r.pair : []).some((/** @type {unknown} */ p) => gone.includes(String(p)))));
  if (rowsOf(settlement).some((row) => says(row.desc))) {
    const settled = rowsOf({ powerStructure: settleStandingToRoster({ ...ps, factions: rowsOf(settlement) }, standingRosterOf(rowsOf(before)), standingForceOf(liveInstitutions(settlement))) });
    ps.factions = rowsOf(settlement).map((row, i) => {
      if (!says(row.desc) || isEdited(row, 'desc')) return row; // what its maker wrote stays, whoever it names
      // a sentence that is not the forge's word on a standing goes by itself
      const desc = String(settled[i].desc ?? '').split(/(?<=[.!?])\s+/).filter((line) => !says(line)).join(' ');
      return { ...row, desc };
    });
  }
  settlement.powerStructure = ps;
}

/**
 * The record at a step's end without the powers that left its list in the step, and with a first person for each that joined it.
 * @template {Rec} T @param {Rec} before the record before the step, read through the step's own renames @param {T} after the record the step leaves @returns {T}
 */
export function withoutGonePowers(before, after) {
  const [then, now] = [namesOf(before), namesOf(after)];
  const gone = then.filter((name) => !now.includes(name));
  const isOfTheTown = (/** @type {string} */ name) => rowOf(after, name)?.hidden !== true && rowOf(after, name)?.own !== true && !isPowerOfACrisis(String(bornNameOf(name)));
  const joined = now.filter((name) => !then.includes(name) && isOfTheTown(name));
  if (!Array.isArray(after.npcs) || (!gone.length && !joined.length)) return after;
  /** @type {Rec} */
  const s = { ...after, npcs: structuredClone(after.npcs) };
  if (gone.length) {
    const left = new Set(gone);
    for (const p of list(s.npcs)) {
      if (list(p.memberships).some((m) => left.has(String(m.power)))) p.memberships = withoutPowers(list(p.memberships), left);
      if (p.institution?.kind === 'power' && left.has(String(p.institution.key))) delete p.institution;
    }
    for (const p of list(s.npcs)) if (left.has(String(p.allegiance?.power ?? ''))) p.allegiance = { ...p.allegiance, power: allegiancePowerFor(list(s.npcs), String(p.allegiance.house ?? ''), s) };
    const recast = crisesWithout(s, left);
    powersWithout(s, before, gone);
    // a conflict that keeps the power by name gives nobody a goal of it
    const stands = (/** @type {unknown} */ quarrels) => list(quarrels).filter((c) => !(Array.isArray(c.parties) && c.parties.some((/** @type {unknown} */ p) => left.has(String(p)))));
    /** @type {Rec} */
    const view = { ...s, conflicts: stands(s.conflicts), powerStructure: { ...s.powerStructure, conflicts: stands(s.powerStructure.conflicts) } };
    powerWordsLeave(view, gone, leavingStream(s, 'power-gone', gone.join('|')));
    for (const crisis of recast) layCrisisWants(view, { crisis });
    s.npcs = view.npcs;
  }
  for (const name of joined) seatAFirst(s, name);
  rememberNames(before, s); // what its maker called it, for when it stands again
  return /** @type {T} */ (s);
}

const differs = (/** @type {unknown} */ a, /** @type {unknown} */ b) => !sameJson(a ?? null, b ?? null);

/**
 * What `withoutGonePowers` changed, as the door lists it: a person's fields, the powers' own lines and notes, a crisis's cast.
 * @param {Rec} kindMade the record the kind returned @param {Rec} ended the record at the step's end
 * @returns {{ lines: import('./delta.js').DeltaLine[], left: import('./delta.js').LeftLine[] }}
 */
export function gonePowerLines(kindMade, ended) {
  /** @type {import('./delta.js').DeltaLine[]} */
  const lines = [];
  /** @type {import('./delta.js').LeftLine[]} */
  const left = [];
  const cause = 'words_of_gone_power';
  if (kindMade.npcs !== ended.npcs) {
    const was = new Map(list(kindMade.npcs).map((p) => [String(p.id), p]));
    for (const p of list(ended.npcs)) {
      const old = was.get(String(p.id)) ?? {};
      for (const field of new Set([...Object.keys(old), ...Object.keys(p)])) if (differs(old[field], p[field])) lines.push({ op: 'change', thing: { kind: 'person', id: String(p.id) }, field, cause });
      if (old.secret && !p.secret) left.push({ thing: { kind: 'person', id: String(p.id) }, cause: 'secret_empty' });
    }
  }
  for (const name of namesOf(ended)) {
    const old = rowOf(kindMade, name);
    if (old && differs(old.desc, rowOf(ended, name)?.desc)) lines.push({ op: 'change', thing: { kind: 'power', name }, field: 'desc', cause });
  }
  if (differs(kindMade.powerStructure?.factionRelationships, ended.powerStructure?.factionRelationships)) lines.push({ op: 'change', thing: { kind: 'part', name: 'powerStructure' }, field: 'factionRelationships', cause });
  const crises = list(ended.stress).filter((e, i) => differs(kindMade.stress?.[i], e));
  for (const e of crises) lines.push({ op: 'change', thing: { kind: 'crisis', type: String(e.type) }, field: 'cast', cause });
  if (!crises.length) for (const name of ['stress', 'stressors']) if (differs(kindMade[name], ended[name])) lines.push({ op: 'change', thing: { kind: 'part', name }, cause });
  return { lines, left };
}

/** What a step leaves, less what its end put right: a membership of a power that left, a power with nobody of its own, a part in a crisis somebody has now, a want of the maker's choice that went after all; and none twice. @param {import('./delta.js').LeftLine[]} left @param {Rec} ended @returns {import('./delta.js').LeftLine[]} */
export function stillLeft(left, ended) {
  const held = new Set(list(ended.npcs).flatMap((p) => list(p.memberships).map((m) => String(m.power))));
  const stands = new Set(namesOf(ended));
  const parts = new Set(crisesStanding(ended).flatMap((e) => list(e.cast?.roles).map((r) => `${String(e.type)}:${String(r.role)}`)));
  const cards = new Map(list(ended.npcs).map((p) => [String(p.id), p]));
  const chosen = (/** @type {import('./delta.js').LeftLine} */ l, /** @type {number} */ i) => {
    const card = cards.get(String(l.thing?.id));
    return !!card && makersWant(card, l.where === 'goal.long' ? 'long' : 'short') && left.findIndex((x) => x.cause === l.cause && x.where === l.where && x.thing?.id === l.thing?.id) === i;
  };
  return left.filter((l, i) => l.cause === 'goal_unfit' && l.where ? chosen(l, i) : l.cause === 'role_empty' ? !parts.has(l.thing?.kind === 'crisis' ? `${String(l.thing.type)}:${String(l.where)}` : String(l.where)) : l.cause === 'membership_power_gone' ? held.has(String(l.where))
    : l.cause === 'no_member' ? stands.has(String(l.thing?.name)) : l.cause !== 'power_without_member' || !held.has(String(l.thing?.name)));
}
