/**
 * domain/townEdit/houseRemove.js: REMOVE AN INSTITUTION, the kind `remove-institution` (TOWN HOUSE 1, unit H2).
 *
 * THE CHANGE: `{ kind: 'remove-institution', name }`, any institution the town holds. Refused where the town holds no
 * institution of that name (`unknown_institution`), and with the people's own code where the removal of its made
 * person refuses (`madePersonLeaves`, the ONE function that step stands behind).
 *
 * WHAT IT DOES: the paired working (houseWorking.js), the removed institution moved LAST in the first roster and absent
 * from the second, the `late` mark read against a working over the roster in its stored order; then its name is
 * cleaned from every stored field that holds it: the service lines that still name it, a crisis's levers, a person
 * the MAKER added and placed there (who stays, without a place), a handler's house, and a goal that aims at it (dealt
 * again by the simulator's own writer on a stream keyed by the removal and the person). What the town now lacks, a
 * hide or a maker's word that sat on it, and a held part's words that still name it are LISTED in `left`, never mended
 * and never laid on another thing. ITS MADE PERSON leaves by TOWN PEOPLE 2's removal of a person (removePerson.js), on
 * the town as it stands once the institution has left, its delta and `left` joined after the institution's own; the
 * people's `no_face` line for this institution is dropped, since the institution leaves in the same change.
 * `leftOnRow` (read by the door alone, on a copy of the saved row) hands back the people's own `leftOnRow` for each
 * person the removal takes, and the hides and the maker's words that sat on the institution.
 */
import { createPRNG } from '../../kernel/prng.js';
import { dealGoals } from '../../generators/people/goals.js';
import { pairedWorking, lateInstitutions, sameJson } from './houseWorking.js';
import { unitLines, powersLeft, FACE_MARK } from './houseAdd.js';
import { ADDED_PERSON_PREFIX } from './addPerson.js';
import removePersonKind from './removePerson.js';
import { CARD_KINDS, parseVeilAddress, readShareVeil } from '../display/galleryVeil.js';

/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {import('./delta.js').LeftLine} LeftLine */
/** @typedef {Record<string, unknown>} Rec */

export const REMOVE_INSTITUTION = 'remove-institution';

/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : {});
/** @param {unknown} v @returns {Rec[]} */
const list = (v) => (Array.isArray(v) ? v.map(rec) : []);

/**
 * The persons made for an institution: the simulator's, and the one the town editor made with an added institution
 * (its `townEditFace`); never a person the maker added and placed there.
 * @param {Rec} settlement @param {string} name
 */
export function madePeopleOf(settlement, name) {
  const house = list(settlement.institutions).find((i) => i.name === name);
  const face = house ? house[FACE_MARK] : undefined;
  return list(settlement.npcs).filter((p) => rec(p.institution).key === name
    && (!String(p.id ?? '').startsWith(ADDED_PERSON_PREFIX) || String(p.id) === face));
}

/**
 * THE PERSON'S STEP of a removal: each person made for the institution leaves by TOWN PEOPLE 2's own removal
 * (removePerson.js), in the cast's order, changing the record in place. Its delta and its `left` come back each line
 * as given, but the people's `no_face` line for this institution, which leaves in the same change. A refusal of the
 * people's removal refuses the change, with its code. `made` defaults to `madePeopleOf` (the editor's own person of an
 * added institution is known by the institution's mark).
 * @param {Rec} settlement @param {string} name @param {Rec[]} [made]
 * @returns {{ ok: true, delta: DeltaLine[], left: LeftLine[] } | { ok: false, code: string }}
 */
export function madePersonLeaves(settlement, name, made = madePeopleOf(settlement, name)) {
  /** @type {DeltaLine[]} */
  const delta = [];
  /** @type {LeftLine[]} */
  const left = [];
  for (const person of made) {
    const r = removePersonKind.apply(settlement, { kind: 'remove-person', id: String(person.id) });
    if (!r.ok) return { ok: false, code: 'code' in r ? r.code : 'refused' };
    delta.push(...r.delta);
    left.push(...(r.left ?? []).filter((l) => !(l.cause === 'no_face' && l.thing.kind === 'institution' && l.thing.name === name)));
  }
  return { ok: true, delta, left };
}

/** The tags the catalogue gives an institution that a town lacks when none is left: the code for each. */
const LACKS = Object.freeze([['market', 'no_market'], ['civic', 'no_civic_seat']]);

/**
 * Every stored address of the maker's words and hides that names the institution.
 * @param {Rec} settlement @param {string} name
 * @returns {string[]}
 */
export function makerMarksOn(settlement, name) {
  /** @type {string[]} */
  const out = [];
  for (const key of Object.keys(rec(settlement._userEdits))) if (key.includes(name)) out.push(`_userEdits.${key}`);
  const walk = (/** @type {unknown} */ v, /** @type {string} */ at) => {
    if (typeof v === 'string') { if (v.includes(name)) out.push(at); return; }
    if (Array.isArray(v)) { v.forEach((x, i) => walk(x, `${at}[${i}]`)); return; }
    if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, `${at}.${k}`);
  };
  walk(settlement.userCanon, 'userCanon');
  return out;
}

/**
 * Every stored address outside the maker's words, the hides and the trace where the name still stands after the
 * cleaning (a held part's words, the simulator's own note that the institution is missing, a service of that name).
 * @param {Rec} settlement @param {string} name
 * @returns {string[]}
 */
export function namesLeft(settlement, name) {
  /** @type {string[]} */
  const out = [];
  const walk = (/** @type {unknown} */ v, /** @type {string} */ at) => {
    if (typeof v === 'string') { if (v.includes(name)) out.push(at); return; }
    if (Array.isArray(v)) { v.forEach((x, i) => walk(x, `${at}[${i}]`)); return; }
    if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, at ? `${at}.${k}` : k);
  };
  for (const [key, value] of Object.entries(settlement)) {
    if (key === 'simulationTrace' || key === '_userEdits' || key === 'userCanon') continue;
    walk(value, key);
  }
  return out;
}

/**
 * Drop the levers that name the institution from a crisis part (`stress` or `stressors`): a crisis or a list of them.
 * @param {unknown} part @param {string} name
 * @returns {{ next: unknown, lost: number }}
 */
function withoutLevers(part, name) {
  let lost = 0;
  const one = (/** @type {unknown} */ crisis) => {
    const c = rec(crisis);
    const cast = rec(c.cast);
    if (!Array.isArray(cast.levers)) return crisis;
    const kept = list(cast.levers).filter((l) => l.institution !== name);
    if (kept.length === cast.levers.length) return crisis;
    lost += cast.levers.length - kept.length;
    return { ...c, cast: { ...cast, levers: kept } };
  };
  const next = Array.isArray(part) ? part.map(one) : part && typeof part === 'object' ? one(part) : part;
  return { next, lost };
}

/**
 * @param {Rec} settlement @param {Rec} change
 * @returns {{ ok: true, settlement: Rec, delta: DeltaLine[], left: LeftLine[] } | { ok: false, code: string }}
 */
function apply(settlement, change) {
  const name = typeof change.name === 'string' ? change.name : '';
  const roster = list(settlement.institutions);
  const gone = roster.find((i) => String(i.name ?? '') === name);
  if (!gone) return { ok: false, code: 'unknown_institution' };
  const made = madePeopleOf(settlement, name);

  const leftBefore = powersLeft(settlement);
  const rest = roster.filter((i) => i !== gone);
  const { parts, units } = pairedWorking(settlement, [...rest, gone], rest, roster);
  const late = lateInstitutions(settlement).filter((n) => n !== name);
  /** @type {Rec} */
  const stored = {};
  for (const [part, value] of Object.entries(parts)) { stored[part] = settlement[part]; settlement[part] = value; }
  settlement.institutions = rest;
  // its made person leaves, on the town as it stands without it (the people's own removal)
  const person = madePersonLeaves(settlement, name, made);
  if (!person.ok) return { ok: false, code: 'code' in person ? person.code : 'refused' };

  /** @type {DeltaLine[]} */
  const delta = [{ op: 'remove', thing: { kind: 'institution', name }, cause: 'institution_removed' }];
  delta.push(...unitLines(stored, parts, units, 'institution_removed', late));
  /** @type {LeftLine[]} */
  const left = [];
  const partLine = (/** @type {string} */ part, /** @type {string | undefined} */ field, /** @type {string} */ cause) => {
    if (delta.some((l) => l.thing.kind === 'part' && l.thing.name === part && (l.field === undefined || l.field === field))) return;
    delta.push({ op: 'change', thing: { kind: 'part', name: part }, ...(field ? { field } : {}), cause });
  };

  // 1. the service lines that still name it (a stored line the first working did not hold)
  const services = rec(settlement.availableServices);
  for (const [key, lines] of Object.entries(services)) {
    if (!Array.isArray(lines) || !lines.some((l) => rec(l).institution === name)) continue;
    if (!Object.hasOwn(parts, 'availableServices')) { stored.availableServices = settlement.availableServices; }
    services[key] = lines.filter((l) => rec(l).institution !== name);
    settlement.availableServices = { ...services };
    partLine('availableServices', key, 'institution_removed');
  }
  // 2. a crisis's levers
  for (const part of ['stress', 'stressors']) {
    const { next, lost } = withoutLevers(settlement[part], name);
    if (!lost) continue;
    settlement[part] = next;
    partLine(part, undefined, 'lever_of_removed');
    left.push({ thing: { kind: 'part', name: part }, cause: 'lever_lost', where: name });
  }
  // 3. the people: the maker's own placed there stay without a place; a handler's house; a goal that aims at it
  const people = list(settlement.npcs);
  /** @type {Set<string>} */
  const redeal = new Set();
  const next = people.map((p) => {
    let card = p;
    if (rec(p.institution).key === name) {
      card = { ...card, institution: null, memberships: [] };
      delta.push({ op: 'change', thing: { kind: 'person', id: String(p.id) }, field: 'institution', cause: 'place_removed' });
      if (list(p.memberships).length) delta.push({ op: 'change', thing: { kind: 'person', id: String(p.id) }, field: 'memberships', cause: 'place_removed' });
      left.push({ thing: { kind: 'person', id: String(p.id) }, cause: 'placeless', where: name });
    }
    const allegiance = rec(p.allegiance);
    if (allegiance.house === name) {
      card = { ...card, allegiance: { ...allegiance, house: null } };
      delta.push({ op: 'change', thing: { kind: 'person', id: String(p.id) }, field: 'allegiance', cause: 'house_removed' });
      left.push({ thing: { kind: 'person', id: String(p.id) }, cause: 'handler_house_gone', where: name });
    }
    const intent = rec(rec(p.goal).intent);
    if ([intent.short, intent.long].some((g) => rec(rec(g).target).id === name)) redeal.add(String(p.id));
    return card;
  });
  if (redeal.size) {
    const keep = new Set(next.map((p) => String(p.id)).filter((id) => !redeal.has(id)));
    const stream = createPRNG(String(settlement._seed ?? settlement.id ?? 'town-edit')).fork('town-edit').fork('remove-institution').fork(name);
    const dealt = list(dealGoals({ ...settlement, npcs: next }, next, list(settlement.relationships), stream, { keep }));
    for (let i = 0; i < next.length; i += 1) {
      const id = String(next[i].id);
      if (!redeal.has(id)) continue;
      const card = dealt.find((c) => String(c.id) === id);
      if (card && !sameJson(card.goal, next[i].goal)) {
        next[i] = { ...next[i], goal: card.goal };
        delta.push({ op: 'change', thing: { kind: 'person', id }, field: 'goal', cause: 'goal_aimed_at_removed' });
      }
    }
  }
  settlement.npcs = next;

  // 4. what the town now lacks, by the catalogue's tags and the services' lists
  for (const [tag, code] of LACKS) {
    const had = roster.some((i) => Array.isArray(i.tags) && i.tags.includes(tag));
    const has = rest.some((i) => Array.isArray(i.tags) && i.tags.includes(tag));
    if (had && !has) left.push({ thing: { kind: 'institution', name }, cause: code });
  }
  for (const [key, lines] of Object.entries(rec(stored.availableServices ?? {}))) {
    const now = rec(settlement.availableServices)[key];
    if (Array.isArray(lines) && lines.length && (!Array.isArray(now) || !now.length)) {
      left.push({ thing: { kind: 'part', name: 'availableServices' }, cause: 'service_gone', where: key });
    }
  }
  // 5. a held part's words that still name it (the maker's words and hides on it: `leftOnRow`)
  for (const where of namesLeft(settlement, name)) left.push({ thing: { kind: 'part', name: where.split(/[.[]/)[0] }, cause: 'name_still_stands', where });
  const known = new Set(leftBefore.map((l) => JSON.stringify(l)));
  for (const line of powersLeft(settlement)) if (!known.has(JSON.stringify(line))) left.push(line);
  // the made person's lines, after the institution's own
  delta.push(...person.delta);
  left.push(...person.left);
  return { ok: true, settlement, delta, left };
}

/**
 * What the change leaves on the saved row: the people's own `leftOnRow` for each person the removal takes, then each
 * hide (the share veil's address on the institution's card or field) and each maker's word that sat on the
 * institution (`maker_mark_on_removed`, by its address, untouched). Read by the door alone, on a copy of the row.
 * @param {Rec} row @param {Rec} change
 * @returns {LeftLine[]}
 */
function leftOnRow(row, change) {
  const name = typeof change.name === 'string' ? change.name : '';
  const settlement = rec(row.settlement);
  const house = list(settlement.institutions).find((i) => String(i.name ?? '') === name);
  if (!house) return [];
  /** @type {LeftLine[]} */
  const out = [];
  for (const person of madePeopleOf(settlement, name)) out.push(...removePersonKind.leftOnRow(row, { kind: 'remove-person', id: String(person.id) }));
  for (const where of makerMarksOn(settlement, name)) out.push({ thing: { kind: 'institution', name }, cause: 'maker_mark_on_removed', where });
  const id = CARD_KINDS.institution.idOf(house);
  for (const d of readShareVeil(row.gallery_member_overrides).deltas) {
    const at = parseVeilAddress(d.address);
    if (at && (at.type === 'card' || at.type === 'field') && at.kind === 'institution' && at.id === id) {
      out.push({ thing: { kind: 'institution', name }, cause: 'maker_mark_on_removed', where: String(d.address) });
    }
  }
  return out;
}

export default { kind: REMOVE_INSTITUTION, apply, leftOnRow };
