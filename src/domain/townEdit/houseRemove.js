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
 * the MAKER added and placed there (who stays, without a place), a handler's house, and a goal that names it, by its
 * target or by its words (dealt again by the simulator's own writer on a stream keyed by the removal). What the town now lacks, a
 * hide or a maker's word that sat on it, and a held part's words that still name it are LISTED in `left`, never mended
 * and never laid on another thing. ITS MADE PERSON leaves by TOWN PEOPLE 2's removal of a person (removePerson.js), on
 * the town as it stands once the institution has left, its delta and `left` joined after the institution's own; the
 * people's `no_face` line for this institution is dropped, since the institution leaves in the same change.
 * `leftOnRow` (read by the door alone, on a copy of the saved row) hands back the people's own `leftOnRow` for each
 * person the removal takes, and the hides and the maker's words that sat on the institution.
 *
 * THE SEAT (the chair, 23:45 UTC): where the seat of government had a holder before the change and has none after the
 * whole change (the working and the people's removals), the kind writes `seat_empty` itself, once.
 * WORDS THAT SPEAK OF WHAT THE TOWN NO LONGER HOLDS (the same word): each finding of the record's battery that the
 * change makes new is first met by the cure a kind already has (a goal whose words hold the finding is dealt again);
 * what is still new after that is LISTED as `words_name_gone`, `where` the battery's own code, its detail and the
 * address whose words hold it (`<path>:<detail>@<address>`). `seat_unfilled` is told by `seat_empty`, not here.
 * THE TOGGLES (unit T, houseLines.js :: writeToggles): the removal writes `{ allow: false }` (`{ forceExclude: true }` for
 * a required row) where the forge reads a maker's toggle, or takes out the add's `{ require: true }` for the name.
 */
import { createPRNG } from '../../kernel/prng.js';
import { dealGoals, houseFill } from '../../generators/people/goals.js';
import { sameJson } from '../../kernel/sameJson.js';
import { pairedWorking, lateInstitutions, holdsCustomContent } from './houseWorking.js';
import { unitLines, powersLeft, FACE_MARK, writeToggles, isAddToggle } from './houseLines.js';
import { ADDED_PERSON_PREFIX } from './addPerson.js';
import removePersonKind, { wholeNameTest } from './removePerson.js';
import { CARD_KINDS, parseVeilAddress, readShareVeil } from '../display/galleryVeil.js';
import { seatCandidatesOf } from '../dossier/seatHolder.js';
import { governingFactionOf, nameOf } from '../rulingPower.js';
import { powerNamesOf, powerWordsLeave } from './goneWords.js';
import { recordBatteryFindings } from '../../generators/recordBatteryFindings.js';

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
 * as given, but the people's `no_face` and `lever_empty` lines for this institution, which leaves in the same change. A refusal of the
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
    left.push(...(r.left ?? []).filter((l) => !(l.cause === 'no_face' && l.thing.kind === 'institution' && l.thing.name === name)
      && !(l.cause === 'lever_empty' && String(l.where).slice(String(l.where).indexOf(':') + 1) === name)));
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
    if (key === 'simulationTrace' || key === '_userEdits' || key === 'userCanon' || key === 'goneInstitutions' || key === 'townPlaces') continue; // the last: the removal's held lines: the cure, the town editor's side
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
 * The root of a removal's own streams: the town's seed forked `town-edit`, `remove-institution` and the name.
 * @param {Rec} settlement @param {string} name
 */
const removalRoot = (settlement, name) => createPRNG(String(settlement._seed ?? settlement.id ?? 'town-edit')).fork('town-edit').fork('remove-institution').fork(name);

/** The battery's findings, each as its saved JSON. @param {Rec} settlement @returns {Set<string>} */
const findingsOf = (settlement) => new Set(recordBatteryFindings(settlement).map((f) => JSON.stringify(f)));

/**
 * The findings of the battery on `settlement` that `before` does not hold, but `seat_unfilled` (told by `seat_empty`).
 * @param {Set<string>} before @param {Rec} settlement
 * @returns {Rec[]}
 */
function newFindings(before, settlement) {
  return recordBatteryFindings(settlement).map(rec)
    .filter((f) => !before.has(JSON.stringify(f)) && !String(f.detail).startsWith('seat_unfilled:'));
}

/**
 * The first stored address whose words hold a finding's evidence (the trace, the receipt and the request aside).
 * @param {Rec} settlement @param {Rec} finding
 * @returns {string | null}
 */
function evidenceAt(settlement, finding) {
  const head = String(finding.evidence ?? '').slice(0, 60);
  if (!head) return null;
  /** @type {string | null} */
  let found = null;
  const walk = (/** @type {unknown} */ v, /** @type {string} */ at) => {
    if (found) return;
    if (typeof v === 'string') { if (v.includes(head)) found = at; return; }
    if (Array.isArray(v)) { v.forEach((x, i) => walk(x, `${at}[${i}]`)); return; }
    if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, at ? `${at}.${k}` : k);
  };
  for (const [key, value] of Object.entries(settlement)) {
    if (key === 'simulationTrace' || key === 'generationCoherenceReceipt' || key === 'config' || key.startsWith('_')) continue;
    walk(value, key);
  }
  return found;
}

/**
 * The thing whose words stand at an address: a person, a tie, or the part.
 * @param {Rec} settlement @param {string} at
 * @returns {import('./delta.js').DeltaThing}
 */
function thingAt(settlement, at) {
  const person = /^npcs\[(\d+)\]/.exec(at);
  if (person) return { kind: 'person', id: String(list(settlement.npcs)[Number(person[1])]?.id) };
  const tie = /^relationships\[(\d+)\]/.exec(at);
  if (tie && list(settlement.relationships)[Number(tie[1])]?.id != null) return { kind: 'tie', id: String(list(settlement.relationships)[Number(tie[1])].id) };
  return { kind: 'part', name: at.split(/[.[]/)[0] };
}

/**
 * @param {Rec} settlement @param {Rec} change
 * @returns {{ ok: true, settlement: Rec, delta: DeltaLine[], left: LeftLine[] } | { ok: false, code: string }}
 */
function apply(settlement, change) {
  const name = typeof change.name === 'string' ? change.name : '';
  if (holdsCustomContent(settlement)) return { ok: false, code: 'custom_content_held' };
  const roster = list(settlement.institutions);
  const gone = roster.find((i) => String(i.name ?? '') === name);
  if (!gone) return { ok: false, code: 'unknown_institution' };
  const held = structuredClone(gone); // the removal's held lines: the cure, the town editor's side
  const made = madePeopleOf(settlement, name);
  const seatHeld = Boolean(rec(seatCandidatesOf(settlement)[0]).id);
  const findingsBefore = findingsOf(settlement);

  const leftBefore = powersLeft(settlement);
  const powersThen = powerNamesOf(settlement);
  const rest = roster.filter((i) => i !== gone);
  const { parts, units } = pairedWorking(settlement, [...rest, gone], rest, roster);
  const late = lateInstitutions(settlement).filter((n) => n !== name);
  /** @type {Rec} */
  const stored = {};
  for (const [part, value] of Object.entries(parts)) { stored[part] = settlement[part]; settlement[part] = value; }
  settlement.institutions = rest;
  settlement.goneInstitutions = [...list(settlement.goneInstitutions), held]; // the removal's held lines: the cure, the town editor's side
  // its made person leaves, on the town as it stands without it (the people's own removal)
  const person = madePersonLeaves(settlement, name, made);
  if (!person.ok) return { ok: false, code: 'code' in person ? person.code : 'refused' };

  /** @type {DeltaLine[]} */
  const delta = [{ op: 'remove', thing: { kind: 'institution', name }, cause: 'institution_removed' }];
  delta.push({ op: 'change', thing: { kind: 'part', name: 'goneInstitutions' }, cause: 'institution_removed' }); // the removal's held lines: the cure, the town editor's side
  delta.push({ op: 'change', thing: { kind: 'part', name: 'townPlaces' }, cause: 'institution_removed' }); // who left with it, laid at the step's end (houseKept.js)
  delta.push(...unitLines(stored, parts, units, 'institution_removed', late));
  /** @type {LeftLine[]} */
  const left = [];
  const partLine = (/** @type {string} */ part, /** @type {string | undefined} */ field, /** @type {string} */ cause) => {
    if (delta.some((l) => l.thing.kind === 'part' && l.thing.name === part && (l.field === undefined || l.field === field))) return;
    delta.push({ op: 'change', thing: { kind: 'part', name: part }, ...(field ? { field } : {}), cause });
  };

  // 1. the service lines that still name it (a stored line the first working did not hold)
  // a true copy is kept before the cleaning, so a list the cleaning empties is listed below as `service_gone`
  const services = { ...rec(settlement.availableServices) };
  for (const [key, lines] of Object.entries(services)) {
    if (!Array.isArray(lines) || !lines.some((l) => rec(l).institution === name)) continue;
    if (!Object.hasOwn(stored, 'availableServices')) stored.availableServices = structuredClone(settlement.availableServices);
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
  const byWords = wholeNameTest(name);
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
    return card;
  });
  // a want its maker chose that does not name it stands, and the person's other want alone is dealt again (wantsThatStand.js)
  const aims = (/** @type {Rec} */ p, /** @type {'short' | 'long'} */ v) => { const words = rec(p.goal)[v]; return rec(rec(rec(rec(p.goal).intent)[v]).target).id === name || (!!byWords && typeof words === 'string' && byWords.test(words)); };
  // the words may call it as the forge does ("the charcoal kilns"), where no other house that stands is called so; a line that only leans on it names nothing
  const called = houseFill(name);
  const bySaid = called && !rest.some((i) => houseFill(i.name) === called) ? wholeNameTest(called.replace(/^the /, '')) : null;
  const wordsName = (/** @type {string} */ words) => !!byWords?.test(words) || !!bySaid?.test(words.toLowerCase());
  const { whole: redeal, half } = partsGone(next, aims, wordsName);
  if (redeal.size) {
    const keep = new Set(next.map((p) => String(p.id)).filter((id) => !redeal.has(id)));
    const stream = removalRoot(settlement, name);
    const dealt = list(dealGoals({ ...settlement, npcs: next }, next, list(settlement.relationships), stream, { keep }));
    for (let i = 0; i < next.length; i += 1) {
      const id = String(next[i].id);
      if (!redeal.has(id)) continue;
      const card = dealt.find((c) => String(c.id) === id);
      if (card && !sameJson(card.goal, next[i].goal)) {
        next[i] = unchosen({ ...next[i], goal: card.goal }, GOAL_PATHS);
        delta.push({ op: 'change', thing: { kind: 'person', id }, field: 'goal', cause: 'goal_aimed_at_removed' });
      }
    }
  }
  settlement.npcs = next;
  goalsBesideChosen(settlement, half, removalRoot(settlement, name));
  for (const id of half.keys()) delta.push({ op: 'change', thing: { kind: 'person', id }, field: 'goal', cause: 'goal_aimed_at_removed' });
  // a power that left the list with it is named by no goal and no secret (goneWords.js)
  const words = powerWordsLeave(settlement, powersThen, removalRoot(settlement, name).fork('powers'));
  delta.push(...words.lines);
  left.push(...words.left);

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

  // the seat: held before, no holder after the whole change
  if (seatHeld && !rec(seatCandidatesOf(settlement)[0]).id && !left.some((l) => l.cause === 'seat_empty')) {
    const power = nameOf(governingFactionOf(settlement));
    if (power) left.push({ thing: { kind: 'power', name: power }, cause: 'seat_empty' });
  }
  // words that speak of what the town no longer holds: a goal that holds a finding is dealt again; the rest listed
  let fresh = newFindings(findingsBefore, settlement);
  if (fresh.length) {
    /** @type {Set<string>} */
    const speaking = new Set();
    for (const f of fresh) {
      const at = evidenceAt(settlement, f);
      const m = at ? /^npcs\[(\d+)\]\.goal\.(\w+)/.exec(at) : null;
      if (m) speaking.add(`${String(list(settlement.npcs)[Number(m[1])].id)}.${m[2]}`);
    }
    const { whole: regoal, half: beside } = partsGone(list(settlement.npcs), (p, v) => speaking.has(`${String(p.id)}.${v}`), () => true); // the finding is what the words themselves name
    if (regoal.size || beside.size) {
      const cards = list(settlement.npcs);
      const keep = new Set(cards.map((p) => String(p.id)).filter((id) => !regoal.has(id)));
      const stream = removalRoot(settlement, name).fork('words');
      const dealt = list(dealGoals(settlement, cards, list(settlement.relationships), stream, { keep }));
      settlement.npcs = cards.map((p) => {
        const id = String(p.id);
        const card = regoal.has(id) ? dealt.find((c) => String(c.id) === id) : null;
        if (!card || sameJson(card.goal, p.goal)) return p;
        if (!delta.some((l) => l.thing.kind === 'person' && l.thing.id === id && l.field === 'goal')) {
          delta.push({ op: 'change', thing: { kind: 'person', id }, field: 'goal', cause: 'goal_names_gone' });
        }
        return unchosen({ ...p, goal: card.goal }, GOAL_PATHS);
      });
      goalsBesideChosen(settlement, beside, stream);
      for (const id of beside.keys()) if (!delta.some((l) => l.thing.kind === 'person' && l.thing.id === id && l.field === 'goal')) delta.push({ op: 'change', thing: { kind: 'person', id }, field: 'goal', cause: 'goal_names_gone' });
      fresh = newFindings(findingsBefore, settlement);
    }
    for (const f of fresh) {
      const at = evidenceAt(settlement, f) ?? 'unplaced';
      left.push({ thing: at === 'unplaced' ? { kind: 'part', name: 'unplaced' } : thingAt(settlement, at), cause: 'words_name_gone', where: `${String(f.path)}:${String(f.detail)}@${at}` });
    }
  }
  // THE TOGGLES (unit T): where the forge reads a maker's toggle
  delta.push(...writeToggles(settlement, name, String(gone.category ?? ''), gone.required ? { forceExclude: true } : { allow: false }, isAddToggle));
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

export default { kind: REMOVE_INSTITUTION, apply: (/** @type {any} */ s, /** @type {any} */ c) => { const was = structuredClone(s?.powerStructure?.factions ?? []); return weightSeam(apply(s, c), was); } /* TOWN PAGES 3: the seam of weight */, leftOnRow, atTheEnd: withHousesKept };
import { withHousesKept } from './houseKept.js'; // who left with it, remembered; at the end of the file, so no cited line moves
import { GOAL_PATHS, partsGone } from './wantsThatStand.js'; import { goalsBesideChosen, unchosen } from './wordsAnew.js'; // a want its maker chose stands; at the end of the file, so no cited line moves
import { weightSeam } from './weightSeam.js'; // TOWN PAGES 3: the seam of weight (the twenty-third chair, 09:52 UTC on 2026-12-19); at the end of the file, so no cited line moves
/** The removal unweighed (TOWN PAGES 3, one seam a change): the absorbing step of an add calls this, so the seam of weight runs once, on the town the whole change leaves. */
export const removeUnweighed = apply;
