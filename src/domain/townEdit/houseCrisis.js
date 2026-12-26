/**
 * domain/townEdit/houseCrisis.js: THE CRISIS KINDS (TOWN HOUSE 4; the town chair's TC-1 point 6 (d), its words of 03:26
 * and 03:32 UTC on 2026-12-19, narrowed by the owner's word: the settlement as it stands, no tick, no canon, no history
 * written).
 *
 * THE CHANGES: `{ kind: 'add-crisis', type }`, `{ kind: 'remove-crisis', type }`, `type` a crisis type of the
 * simulator's own table (`STRESS_TYPE_MAP`). Refused with `unknown_crisis`, `crisis_held` (an add the town already
 * holds), `crisis_not_held` (a removal it does not), `no_seed` (a record with neither `_seed` nor id: the working
 * cannot root its streams), `custom_content_held` (as the other kinds), and the door's own. Nothing is refused for not
 * fitting: the fit's reasons are the page's (TOWN FIT's `crisisFit`).
 *
 * WHAT IT DOES:
 *   1. works the town over twice by the simulator's own functions (houseWorking.js :: workTown), over the SAME roster
 *      and the SAME people: once over the record, once over a copy whose settings hold the change (`stressTypes`), with
 *      the crises held as the record holds them but for the one named (`crisisAdd`: the simulator's own crisis step
 *      writes the new entry, its own cast step its cast, draw-free; `crisisDrop`: the named one taken out);
 *   2. takes only the units the two workings differ on (houseWorking.js :: takeUnits): the economy, the powers (raised
 *      and dropped as the simulator re-weighs them, the whole unit), the defence, the services, the viability, the
 *      quarrels (by their limit), the reason, the pressure sentence, the arrival scene, the prominent tie, the
 *      conditions; an institution's `desc` where its writer gives another under the crisis;
 *   3. writes the crisis container (`stress`, and `stressors`, the same container) in the simulator's own shape (none,
 *      one entry, or a list), the crisis entry and its cast as the second working gives them;
 *   4. writes the record's own home for a maker's crisis, the settings' `stressorEdits { added, resolved }`, in the
 *      homes the record holds, as the goods and the toggles are written (an add first takes the type out of
 *      `resolved`, else adds `{ type }` to `added`; a removal first takes it out of `added`, else adds it to
 *      `resolved`; an emptied object is taken out), and the worked settings' `stressTypes` (and `stressType`, the
 *      first of them). A working's settings are never taken (K-1).
 *   5. a removal takes along what the crisis brought: its part of the seat (heldSeat.js; the seat never moves to another power but from
 *      the Occupiers back) and its words (goneWords.js).
 * HELD AND LISTED BY CODE (thing first): part `history` `history_held` (the working's history differs); part `npcs`
 * `not_redealt` (the people are held); a power the change raises `power_faces_not_made`; a power no person is a
 * member of `power_without_member`; a person whose membership's power is gone `membership_power_gone` (where: the
 * power); the governing power `seat_empty` where the seat had a holder and has none after; a person who stood in for a
 * role of a removed crisis `stand_in_left`; a person or a tie whose words name a removed crisis `words_name_removed`;
 * the crisis `role_empty` (where: the role) for each role of the new cast no held person can take.
 * THE SECOND UNIT (TOWN HOUSE 5, the town chair's ruling of 04:26 UTC on 2026-12-19): 5. the difference between the
 * forge's landing of the houses' memberships (castPowers.js :: landMemberships's house half, `landingOf`) over the
 * town before the change and after it is applied, draw-free, each person so moved listed `landing_moved` (field
 * `memberships`); a membership the landing never gave (the floor) is never touched; everybody's place is worked out
 * again by the one sum (`rank_closed`, generators/people/settleStanding.js); 6. a gone
 * power's mint (`power_dropped`) and a removed crisis's temporary person (`crisis_removed`; one that still serves another
 * crisis keeps it, its `crisisIds` changed) leave by the people's own removal (removePerson.js), each with its lines; a
 * refusal of the removal refuses the change; a structural person stays. `power_faces_not_made` is listed only for a
 * raised power the forge would face by a mint alone (no lane has a mint's add: FOR LATER); `membership_power_gone` and
 * `stand_in_left` stay only where the unit does not cure them.
 * A POWER THE CRISIS RAISES COMES WITH ITS ONE SPEAKER (R123, the owner's word of 2026-12-22; a town under the grid's law alone):
 * the forge's own mint of that power's face (castPowers.js :: mintedFaceOf) joins the town as any newcomer (addPerson.js ::
 * joinsTheTown), on streams of its own, listed `raised_by_crisis`, and the new crisis's cast names that person (crisisCast.js ::
 * raisedVoiceOf). A power that works in secret has none, as at the birth. With the crisis both leave (`power_dropped`).
 * The Occupiers a change seats bring their officer the same way, where nobody of the town stands first among them.
 * No other id is minted. Nothing here reads the store, the browser, the network or a clock.
 */
import { STRESS_TYPE_MAP } from '../../data/stressTypes.js';
import { faceOfTitle } from '../../data/holderTitleForms.js';
import { inOneOrder, sameJson } from '../../kernel/sameJson.js';
import { workTown, takeUnits, WORKED_PARTS, holdsCustomContent } from './houseWorking.js';
import { unitLines, powersLeft } from './houseLines.js';
import { heldSeatOf, heldSeatUnder } from './heldSeat.js';
import { crisisWordsLeave } from './goneWords.js';
import { seatCandidatesOf } from '../dossier/seatHolder.js';
import { governingFactionOf, nameOf } from '../rulingPower.js';
import { backingArchetypeOf, dealDoubledNiches, houseOwnBacksOf } from '../dossier/powerSupport.js';
import { BACKING_ARCHETYPES } from '../../data/institutionBacking.js';
import { familyOfInstitution, isNoPowerInstitution } from '../../data/institutionalCatalog.js';
import { mintedFaceOf, NOBLE_BODY_FACE } from '../../generators/people/castPowers.js';
import { layCrisisWants } from '../../generators/people/crisisWants.js';
import { isVeiledPower } from '../people/cardVeil.js';
import { isCriminalPower } from '../people/allegiance.js';
import { ownLeaderlessLineOf, stressPowerRowOf } from '../people/stressPowerFaces.js';
import removePersonKind from './removePerson.js';
import { tensionsOfToday } from './crisisTensions.js';
import { joinsTheTown, personStream } from './addPerson.js';
import { rolesAfterTheSeat, seatHeldThrough } from '../seat/changeOfRuler.js';
import { seatPowerOf } from '../seat/governmentRecord.js';
import { withoutPowers } from './gonePowers.js';
import { holderBack, ownPowerOfDeposed, seatMemoryOf, wordsBack } from './seatKept.js';
import { ruledByTheGrid } from '../seat/seatLaw.js';
import { raisedVoiceOf } from '../crisis/crisisCast.js';
import { isPowerOfACrisis, CRISIS_ROWS } from '../../data/governmentGrid.js';
import { bornNameOf } from '../../data/basePowerNames.js';

/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {import('./delta.js').LeftLine} LeftLine */
/** @typedef {Record<string, unknown>} Rec */

export const ADD_CRISIS = 'add-crisis';
export const REMOVE_CRISIS = 'remove-crisis';
/** The settings' key of a maker's crises, and the record's two homes of the settings. */
export const CRISIS_EDITS = 'stressorEdits';
const SETTINGS_HOMES = Object.freeze(['config', '_config']);
/** The parts a crisis working may move. */
export const CRISIS_PARTS = Object.freeze([...WORKED_PARTS, 'arrivalScene', 'pressureSentence', 'prominentRelationship', 'activeConditions']);

/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Rec} */ (v) : {});
/** @param {unknown} v @returns {Rec[]} */
const list = (v) => (Array.isArray(v) ? v.map(rec) : []);
/** The crisis container as a list. @param {unknown} v @returns {Rec[]} */
export const crisesOf = (v) => (Array.isArray(v) ? v.map(rec) : v && typeof v === 'object' ? [rec(v)] : []);
/** The container in the simulator's own shape. @param {Rec[]} l */
const container = (l) => (l.length === 0 ? null : l.length === 1 ? l[0] : l);

/** Where the settings as chosen ask for a crisis by name, in the order the birth reads them (`steps/resolveStress.js`). */
const CHOSEN_BY_NAME = Object.freeze(['stressTypes', 'stressType', 'selectedStresses']);
/** A crisis that was taken out is asked for again where the settings as chosen ask for it, at its own place. @param {Rec} s the worked settings, written in place @param {Rec} chosen the settings as chosen @param {string} type */
function askedAgain(s, chosen, type) {
  const named = (/** @type {string} */ key) => [chosen[key] ?? []].flat().map(String);
  const picked = named('selectedStresses');
  const asks = { selectedStresses: picked, intendedStressTypes: CHOSEN_BY_NAME.flatMap((key) => (key === 'selectedStresses' && chosen.selectedStressesRandom !== false ? [] : named(key))) };
  for (const [key, from] of Object.entries(asks)) {
    const held = s[key];
    if (Array.isArray(held) && from.includes(type)) s[key] = from.filter((t) => t === type || held.includes(t));
  }
}

/** A crisis put back that nothing in the settings brings (its own draw does not fall on it any more) is the maker's own. @param {Rec} settlement written in place @param {string} type */
function broughtByHand(settlement, type) {
  for (const home of SETTINGS_HOMES) {
    const s = rec(settlement[home]);
    if (settlement[home]) settlement[home] = { ...s, [CRISIS_EDITS]: { ...rec(s[CRISIS_EDITS]), added: [...list(rec(s[CRISIS_EDITS]).added), { type }] } };
  }
}

/**
 * THE SETTINGS of a crisis change: `stressorEdits` in both homes, `stressTypes` and `stressType` in the worked settings.
 * Changes the record in place.
 * @param {Rec} settlement @param {string} type @param {boolean} add
 */
export function writeCrisisSettings(settlement, type, add) {
  for (const home of SETTINGS_HOMES) {
    const settings = settlement[home];
    if (!settings || typeof settings !== 'object' || Array.isArray(settings)) continue;
    const s = { .../** @type {Rec} */ (settings) };
    const edits = rec(s[CRISIS_EDITS]);
    const added = list(edits.added);
    const resolved = Array.isArray(edits.resolved) ? edits.resolved.map(String) : [];
    /** @type {Rec} */
    const next = { ...edits };
    if (add) {
      if (resolved.includes(type)) next.resolved = resolved.filter((t) => t !== type);
      else next.added = [...added, { type }];
    } else if (added.some((e) => e.type === type)) next.added = added.filter((e) => e.type !== type);
    else next.resolved = [...resolved, type];
    for (const k of ['added', 'resolved']) if (Array.isArray(next[k]) && !(/** @type {unknown[]} */ (next[k])).length && !Array.isArray(edits[k])) delete next[k];
    const emptied = ['added', 'resolved'].every((k) => !Array.isArray(next[k]) || !(/** @type {unknown[]} */ (next[k])).length);
    if (emptied) delete s[CRISIS_EDITS];
    else s[CRISIS_EDITS] = next;
    if (home === 'config') {
      const types = Array.isArray(s.stressTypes) ? s.stressTypes.map(String) : [];
      const nextTypes = add ? [...types, type] : types.filter((t) => t !== type);
      s.stressTypes = nextTypes;
      s.stressType = nextTypes[0] ?? null;
      // a crisis the birth was asked for by name is asked for no more: the economy reads both lists (REMOVING 1, (e))
      if (!add) for (const asked of ['intendedStressTypes', 'selectedStresses']) if (Array.isArray(s[asked])) s[asked] = s[asked].filter((/** @type {unknown} */ t) => t !== type);
      // put back, it is asked for again, at its own place in each list (SAMPLE CURES S5)
      if (add && resolved.includes(type)) askedAgain(s, rec(settlement._config), type);
    }
    settlement[home] = s;
  }
}

/** The change lines of the settings' homes, field by field. @param {Rec} before @param {Rec} after @returns {DeltaLine[]} */
function settingsLines(before, after) {
  /** @type {DeltaLine[]} */
  const out = [];
  for (const home of SETTINGS_HOMES) {
    const a = rec(before[home]);
    const b = rec(after[home]);
    for (const f of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (!sameJson(a[f], b[f])) out.push({ op: 'change', thing: { kind: 'part', name: home }, field: f, cause: 'crisis_listed' });
    }
  }
  return out;
}

/** The container's lines (the proof's grain: a list keyed by type, else the whole part). @param {unknown} a @param {unknown} b @param {string} cause */
function containerLines(a, b, cause) {
  /** @type {DeltaLine[]} */
  const out = [];
  const la = crisesOf(a);
  const lb = crisesOf(b);
  const type = (/** @type {Rec} */ e) => String(e.type ?? '');
  for (const e of la) if (!lb.some((x) => type(x) === type(e))) out.push({ op: 'remove', thing: { kind: 'crisis', type: type(e) }, cause });
  for (const e of lb) if (!la.some((x) => type(x) === type(e))) out.push({ op: 'add', thing: { kind: 'crisis', type: type(e) }, cause });
  if (Array.isArray(a) && Array.isArray(b)) {
    for (const e of lb) {
      const before = la.find((x) => type(x) === type(e));
      if (!before) continue;
      for (const f of new Set([...Object.keys(before), ...Object.keys(e)])) {
        if (!sameJson(before[f], e[f])) out.push({ op: 'change', thing: { kind: 'crisis', type: type(e) }, field: f, cause: 'cast_drawn' });
      }
    }
    const oa = la.map(type).filter((t) => lb.some((x) => type(x) === t));
    const ob = lb.map(type).filter((t) => la.some((x) => type(x) === t));
    if (!sameJson(oa, ob)) for (const p of ['stress', 'stressors']) out.push({ op: 'change', thing: { kind: 'part', name: p }, field: 'order', cause });
  } else if (!sameJson(a, b)) {
    for (const p of ['stress', 'stressors']) out.push({ op: 'change', thing: { kind: 'part', name: p }, cause });
  }
  return out;
}


/** The fields beside the list of powers that a seat held through the crisis moves (the government's name). @param {Rec} before @param {Rec} after @returns {DeltaLine[]} */
function heldSeatLines(before, after) {
  const a = rec(before.powerStructure);
  const b = rec(after.powerStructure);
  if (!a.seat) return [];
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((field) => field !== 'factions' && !sameJson(a[field], b[field]))
    .map((field) => ({ op: 'change', thing: { kind: 'part', name: 'powerStructure' }, field, cause: 'crisis_worked' }));
}

/** @typedef {{ power: string, share: number, weight: number | null, largest: boolean }} Landed */

/**
 * THE FORGE'S LANDING of the houses' memberships (castPowers.js :: landMemberships, its house half): each house's shares
 * as powerSupport.js deals them, the doubled niches dealt, share above 0, `largest` the first landed, on a power the town
 * holds. Draw-free; no mint.
 * @param {Rec} s @returns {Map<string, Landed[]>}
 */
export function landingOf(s) {
  const powers = new Set(list(rec(s.powerStructure).factions).map((f) => String(f.faction ?? '')));
  const byHouse = dealDoubledNiches(/** @type {never} */ (s), houseOwnBacksOf(/** @type {never} */ (s)));
  /** @type {Map<string, Landed[]>} */
  const out = new Map();
  for (const inst of list(s.institutions)) {
    const name = String(inst.name ?? '');
    if (isNoPowerInstitution(/** @type {never} */ (inst))) { out.set(name, []); continue; }
    const landed = list(byHouse.get(name)).filter((b) => Number(b.share) > 0);
    out.set(name, landed.map((b, i) => ({ power: String(b.faction), share: Number(b.share), weight: b.weight == null ? null : Number(b.weight), largest: i === 0 }))
      .filter((b) => powers.has(b.power)));
  }
  return out;
}

/** What the seat's coming and going writes on a person. */
const SEAT_FIELDS = Object.freeze(['memberships', 'institution', 'role', 'title']);
/** @param {Rec} p @param {string} power */
const memberOf = (p, power) => list(p.memberships).find((m) => String(m.power) === power);

/**
 * THE MEMBERSHIPS' DIFFERENCE (the town chair's ruling of 04:26 UTC, (1)): for each house face, the powers its house's
 * landing gives after the change and not before join it (rank null), the powers it gave before and not after leave it;
 * every other membership as it stands (the floor). Then everybody's place is worked out again by the one sum
 * (generators/people/settleStanding.js). Changes the people in place.
 * @param {Rec} before the record before the change @param {Rec} settlement the record after, its powers worked
 * @returns {{ lines: DeltaLine[], landing: Map<string, Landed[]> }}
 */
function moveLanding(before, settlement) {
  const was = landingOf(before);
  const now = landingOf(settlement);
  const factions = list(rec(settlement.powerStructure).factions);
  const veiled = new Set(factions.filter((f) => isVeiledPower(f) || stressPowerRowOf(settlement, f)?.veiled === true).map((f) => String(f.faction ?? '')));
  /** @type {Map<string, Map<string, string>>} */
  const causes = new Map();
  const touch = (/** @type {string} */ id, /** @type {string} */ field, /** @type {string} */ cause) => { if (!causes.has(id)) causes.set(id, new Map()); const c = /** @type {Map<string, string>} */ (causes.get(id)); if (!c.has(field)) c.set(field, cause); };
  const people = list(settlement.npcs);
  const rules = seatPowerOf(/** @type {any} */ (settlement));
  for (const p of people) {
    const inst = rec(p.institution);
    if (inst.kind !== 'house') continue;
    const key = String(inst.key ?? '');
    const a = list(was.get(key));
    const b = list(now.get(key));
    const own = ownPowerOfDeposed(settlement, p); // who ruled at the birth keeps their place, and follows no other ruler
    const lost = a.filter((x) => !b.some((y) => y.power === x.power) && x.power !== own).map((x) => String(x.power));
    const gained = b.filter((y) => !a.some((x) => x.power === y.power) && !(own && y.power === rules) && !memberOf(p, String(y.power)));
    const held = list(p.memberships);
    const kept = withoutPowers(held, new Set(lost));
    if (kept.length === held.length && !gained.length) continue;
    p.memberships = [...kept, ...gained.map((g) => ({ power: g.power, rank: null, share: Math.round(Number(g.share) * 10000) / 10000, veiled: veiled.has(String(g.power)) }))];
    touch(String(p.id), 'memberships', 'landing_moved');
  }
  settlement.npcs = people;
  // the seat went to the Occupiers, or came back from them: the office's word goes and comes with it, and whoever held it holds it again (seatKept.js)
  const [from, to] = [before, settlement].map((s) => seatPowerOf(/** @type {any} */ (s)));
  if (rec(before.powerStructure).seat && from !== to) {
    const saidOf = () => new Map(list(settlement.npcs).map((p) => [String(p.id), SEAT_FIELDS.map((field) => inOneOrder(p[field]))]));
    const said = saidOf();
    const seat = rec(rec(before.powerStructure).seat);
    settlement.npcs = rolesAfterTheSeat(people, { power: from, title: typeof seat.title === 'string' ? seat.title : null });
    const kept = seatMemoryOf(settlement, to);
    wordsBack(settlement, kept, holderBack(settlement, kept));
    for (const [id, now] of saidOf()) SEAT_FIELDS.forEach((field, i) => { if (now[i] !== said.get(id)?.[i]) touch(id, field, 'seat_passed'); });
  }
  // everybody's place by the one sum; a power the crisis raises has its own face still to come, and the ties are asked at the step's end
  for (const id of settleStanding(settlement, list(settlement.npcs), list(settlement.relationships), { follow: false, speakers: false }).places) {
    for (const field of ['memberships', 'importance', 'structuralRank']) touch(id, field, 'rank_closed');
  }
  /** @type {DeltaLine[]} */
  const lines = [];
  for (const [id, fields] of causes) for (const [field, cause] of fields) lines.push({ op: 'change', thing: { kind: 'person', id }, field, cause });
  return { lines, landing: now };
}

/**
 * Whether the forge would face a power the change raised by a MINT alone (castPowers.js :: landMemberships, its
 * `sentFaced` and `lordless`), read over the people as they now stand, draw-free: a power with no archetype row, unless it
 * works in secret (the forge mints it nobody); an appointed power; a claimant with no member of its line; a criminal power no house face joins; a noble body (not
 * governing, not veiled, not a claimant) no landed house's head leads.
 * @param {Rec} settlement @param {Rec} f @param {Map<string, Landed[]>} landing @returns {boolean}
 */
function mintOnly(settlement, f, landing) {
  const name = String(f.faction ?? '');
  const governing = nameOf(governingFactionOf(settlement));
  if (!name || name === governing) return false;
  const row = stressPowerRowOf(settlement, f);
  const members = list(settlement.npcs).filter((p) => memberOf(p, name));
  const housed = members.some((p) => rec(p.institution).kind === 'house');
  const ofTheLine = Array.isArray(row?.ofTheLine) ? row.ofTheLine : [];
  if (!BACKING_ARCHETYPES.includes(/** @type {never} */ (backingArchetypeOf(/** @type {never} */ (f))))) return row?.veiled !== true;
  if (row?.appointed === true) return true;
  if (row?.claimant === true && !members.some((p) => ofTheLine.includes(String(faceOfTitle(p) ?? '')))) return true; // a lady is of the lord's line
  if (isCriminalPower(/** @type {never} */ (f)) && !housed) return true;
  const noble = backingArchetypeOf(/** @type {never} */ (f)) === 'noble' && !isVeiledPower(f) && row?.claimant !== true;
  if (!noble) return false;
  return !members.some((p) => {
    const key = String(rec(p.institution).key ?? '');
    return rec(p.institution).kind === 'house' && list(landing.get(key)).find((x) => x.power === name)?.largest
      && NOBLE_BODY_FACE.landedFamilies.includes(String(familyOfInstitution({ name: key })?.key || ''));
  });
}

/** @param {unknown} v @param {string} key a lowercase word @returns {boolean} */
const namesIt = (v, key) => !!key && JSON.stringify(v ?? '').toLowerCase().includes(key);

/**
 * @param {boolean} add @param {Rec} settlement @param {Rec} change @param {Rec} [saved] the record as it was saved, the unity of the powers' people included
 * @returns {{ ok: true, settlement: Rec, delta: DeltaLine[], left: LeftLine[], asItWas?: boolean } | { ok: false, code: string }}
 */
function applyCrisis(add, settlement, change, saved = settlement) {
  const type = typeof change.type === 'string' ? change.type : '';
  if (!Object.hasOwn(STRESS_TYPE_MAP, type)) return { ok: false, code: 'unknown_crisis' };
  if (settlement._seed == null && settlement.id == null) return { ok: false, code: 'no_seed' };
  if (holdsCustomContent(settlement)) return { ok: false, code: 'custom_content_held' };
  const held = crisesOf(settlement.stress);
  const holds = held.some((e) => e.type === type);
  if (add && holds) return { ok: false, code: 'crisis_held' };
  if (!add && !holds) return { ok: false, code: 'crisis_not_held' };
  // a settlement forged before today's seat law is, once its one crisis is over and nothing else was changed, as it was before it (firstPlace.js)
  const was = rec(rec(saved._config)[CRISIS_WAS]);
  const asItWas = !add && held.length === 1 && was.type === type ? asAtFirst(saved, CRISIS_WAS) : null;
  if (asItWas) return { ok: true, settlement: asItWas, delta: linesBetween(saved, asItWas, () => 'crisis_removed'), left: [], asItWas: true };

  /** @type {Rec} */
  const changed = { ...settlement };
  writeCrisisSettings(changed, type, add);
  const roster = Array.isArray(settlement.institutions) ? settlement.institutions : [];
  // the seat is held in both (heldSeat.js): less what a crisis taken out brought to it; under an added one as it stands (R89), and the Occupiers alone take it
  const first = workTown(settlement, roster, { reads: CRISIS_READS, holdSeat: heldSeatOf(settlement) });
  const workChanged = () => workTown(changed, roster, { reads: CRISIS_READS, ...(add ? { crisisAdd: type, holdSeat: heldSeatUnder(settlement, type) } : { crisisDrop: type, holdSeat: heldSeatOf(settlement, type) }) });
  let second = workChanged();
  if (add && !crisesOf(second.stress).some((e) => e.type === type)) {
    broughtByHand(changed, type);
    second = workChanged();
  }
  const { parts, units } = takeUnits(settlement, first, second, first, CRISIS_PARTS);

  const before = structuredClone(settlement);
  const leftBefore = powersLeft(settlement);
  const seatHeld = Boolean(rec(seatCandidatesOf(settlement)[0]).id);
  /** @type {Rec} */
  const storedParts = {};
  for (const [part, value] of Object.entries(parts)) { storedParts[part] = settlement[part]; settlement[part] = value; }
  for (const home of SETTINGS_HOMES) if (Object.hasOwn(changed, home)) settlement[home] = changed[home];
  // the container: the stored crises, the one named added from the second working (its cast as the simulator gives it)
  // or taken out; a stored entry the second working gives otherwise is taken from it
  const worked = crisesOf(second.stress);
  const firstWorked = crisesOf(first.stress);
  /** @type {Rec[]} */
  const next = [];
  for (const e of held) {
    if (!add && e.type === type) continue;
    const a = firstWorked.find((x) => x.type === e.type);
    const b = worked.find((x) => x.type === e.type);
    next.push(a && b && !sameJson(a, b) ? structuredClone(b) : e);
  }
  const fresh = add ? worked.find((x) => x.type === type) : undefined;
  if (fresh) next.push(structuredClone(fresh));
  const box = container(next);
  settlement.stress = box;
  if (Object.hasOwn(settlement, 'stressors')) settlement.stressors = structuredClone(box);
  // R89: the same power stays in the seat, and the government of a crisis stands over it only where it is that power's own
  /** @param {Rec} s @returns {string} */
  const crisisCouncil = (s) => String(rec(rec(rec(rec(s.powerStructure).seat).crisis).government).name ?? '');
  if (rec(before.powerStructure).seat) settlement.powerStructure = seatHeldThrough(/** @type {any} */ (before.powerStructure), /** @type {any} */ (settlement.powerStructure), next.map((e) => String(e.type ?? '')));
  /** @type {DeltaLine[]} */
  const councilLines = [];
  if (crisisCouncil(before) !== crisisCouncil(settlement)) {
    if (crisisCouncil(before)) councilLines.push({ op: 'remove', thing: { kind: 'government', name: crisisCouncil(before) }, cause: 'crisis_government' });
    if (crisisCouncil(settlement)) councilLines.push({ op: 'add', thing: { kind: 'government', name: crisisCouncil(settlement) }, cause: 'crisis_government' });
  }
  // an institution's desc where its writer gives another under the crisis
  /** @type {DeltaLine[]} */
  const descLines = [];
  const descOf = (/** @type {Rec} */ w, /** @type {string} */ name) => list(w.institutions).find((i) => i.name === name)?.desc;
  settlement.institutions = list(settlement.institutions).map((inst) => {
    const name = String(inst.name ?? '');
    const a = descOf(first, name);
    const b = descOf(second, name);
    if (a === undefined || b === undefined || sameJson(a, b) || sameJson(inst.desc, b)) return inst;
    descLines.push({ op: 'change', thing: { kind: 'institution', name }, field: 'desc', cause: 'desc_under_crisis' });
    return { ...inst, desc: b };
  });

  const cause = add ? 'crisis_added' : 'crisis_removed';
  // THE SECOND UNIT (the town chair's ruling of 04:26 UTC): the landing's difference, then the people a gone power or the
  // removed crisis brought leave by the people's own removal
  const { lines: landingLines, landing } = moveLanding(before, settlement);
  const powersNow = new Set(list(rec(settlement.powerStructure).factions).map((f) => String(f.faction ?? '')));
  const powersThen = new Set(list(rec(before.powerStructure).factions).map((f) => String(f.faction ?? '')));
  /** @type {DeltaLine[]} */
  const peopleLines = [];
  /** @type {LeftLine[]} */
  const peopleLeft = [];
  /** @type {Set<string>} */
  const departed = new Set();
  // whoever stands for a power that only a crisis brings leaves with it, in a settlement forged before the seat law too (it names the Occupiers
  // otherwise); one who stood for a power of the settlement's own lives on here without the office, and has it back with the power
  // (placesAnew.js :: landingsMoved, seatKept.js)
  const seatThen = rec(rec(before.powerStructure).seat);
  const occupier = seatThen.kind === 'occupation' ? seatPowerOf(/** @type {any} */ (before)) : null;
  const brought = (/** @type {string} */ name) => name === occupier || isPowerOfACrisis(String(bornNameOf(name))) || (!seatThen.kind && CRISIS_ROWS.stays.includes(String(bornNameOf(name))));
  /** @type {Array<[string, string]>} */
  const leaving = [];
  for (const p of list(settlement.npcs)) {
    const inst = rec(p.institution);
    const key = String(inst.key ?? '');
    if (inst.kind === 'power' && powersThen.has(key) && !powersNow.has(key) && brought(key)) leaving.push([String(p.id), 'power_dropped']);
    else if (!add && p.temporary === true && Array.isArray(p.crisisIds) && p.crisisIds.includes(type)) {
      const rest = p.crisisIds.filter((c) => c !== type);
      if (rest.length) {
        settlement.npcs = list(settlement.npcs).map((x) => (x.id === p.id ? { ...x, crisisIds: rest } : x));
        peopleLines.push({ op: 'change', thing: { kind: 'person', id: String(p.id) }, field: 'crisisIds', cause: 'crisis_removed' });
      } else leaving.push([String(p.id), 'crisis_removed']);
    }
  }
  for (const [id, why] of leaving) {
    const r = removePersonKind.apply(settlement, { kind: 'remove-person', id });
    if (r.ok === false) return { ok: false, code: r.code };
    departed.add(id);
    for (const line of r.delta) peopleLines.push(line.op === 'remove' && line.thing.kind === 'person' && line.thing.id === id ? { ...line, cause: why } : line);
    for (const line of r.left) if (!(line.thing.kind === 'power' && !powersNow.has(String(line.thing.name)))) peopleLeft.push(line);
  }
  // R123: the one speaker of each power the crisis raises, and the crisis's cast names its own power's
  /** @type {Set<string>} */
  const faced = new Set();
  if (add && ruledByTheGrid(rec(settlement.config))) {
    for (const f of list(rec(settlement.powerStructure).factions)) {
      const name = String(f.faction ?? '');
      // the Occupiers in the seat bring their officer, where nobody of the town stands first among them
      const officer = f.isGoverning === true && !list(settlement.npcs).some((p) => rec(memberOf(p, name)).rank === 1);
      if (powersThen.has(name) || !(officer || isPowerOfACrisis(String(bornNameOf(name))))) continue;
      const stream = personStream(settlement._seed ?? settlement.id, name);
      const card = mintedFaceOf(settlement, name, stream);
      if (!card) continue;
      const joined = joinsTheTown(settlement, card, stream);
      faced.add(name);
      peopleLines.push({ op: 'add', thing: { kind: 'person', id: String(card.id) }, cause: 'raised_by_crisis' });
      for (const tie of joined.ties) peopleLines.push({ op: 'add', thing: { kind: 'tie', id: String(tie.id) }, cause: 'tie_of_added' });
      peopleLeft.push(...joined.left);
    }
    const voice = raisedVoiceOf(settlement, type);
    for (const home of voice ? ['stress', 'stressors'] : []) {
      const roles = rec(crisesOf(settlement[home]).find((e) => e.type === type)?.cast).roles;
      if (Array.isArray(roles)) roles.push({ ...voice });
    }
  }
  const today = tensionsOfToday(settlement, first, second, type, add);
  peopleLines.push(...today.lines);
  peopleLeft.push(...today.left);
  // an added crisis is in what its people want, as at the birth
  const newcomers = new Set(peopleLines.flatMap((l) => (l.op === 'add' && l.thing.kind === 'person' ? [l.thing.id] : [])));
  if (add) for (const id of layCrisisWants(settlement, { crisis: type })) if (!newcomers.has(id)) peopleLines.push({ op: 'change', thing: { kind: 'person', id }, field: 'goal', cause: 'words_of_crisis' });
  // THE CONFLICTS THERE WERE: a crisis that comes keeps them; one that leaves gives them back, each on its own (crisisQuarrels.js). Laid before
  // the words the crisis left are dealt again, so that a want is dealt of the conflicts that stand
  const quarrelLines = add ? quarrelsKept(settlement, type, before) : quarrelsBack(settlement, type, before, String(held[held.length - 1]?.type ?? type));
  // THE WORDS THE CRISIS LEFT (REMOVING 1, (e) and (g)): its goals, its secrets, its line of the founding, its notes, its descriptions
  if (!add) {
    const words = crisisWordsLeave(settlement, before, type, { first, second });
    peopleLines.push(...words.lines);
    peopleLeft.push(...words.left);
  }
  // a want that speaks of a conflict which stands no more is dealt again by its writer; what its maker wrote stays
  peopleLines.push(...wantsOfQuarrelsGone(settlement, type));
  // the way back is laid at the step's end (`atTheEnd`), so its home is made here; a crisis more, or one gone, and it leads nowhere
  const remembers = !!settlement._config && add && !held.length && !ruledByTheGrid(rec(settlement.config));
  const forgets = !remembers && Object.hasOwn(rec(settlement._config), CRISIS_WAS);
  if (remembers) settlement._config = { ...rec(settlement._config), [CRISIS_WAS]: { type } };
  if (forgets) settlement._config = withoutMemory(settlement, CRISIS_WAS)._config;
  /** @type {Set<string>} */
  const seen = new Set();
  /** @type {DeltaLine[]} */
  const delta = [
    ...(remembers || forgets ? [/** @type {DeltaLine} */ ({ op: 'change', thing: { kind: 'part', name: '_config' }, field: CRISIS_WAS, cause })] : []),
    ...containerLines(before.stress, settlement.stress, cause),
    // the powers as they stand: the seat held through the crisis weighs its own row again
    ...unitLines(storedParts, Object.hasOwn(parts, 'powerStructure') ? { ...parts, powerStructure: settlement.powerStructure } : parts, units, 'crisis_worked', []),
    ...heldSeatLines(before, settlement),
    ...councilLines,
    ...descLines,
    ...settingsLines(before, settlement),
    ...landingLines,
    ...peopleLines,
    ...quarrelLines,
  ].filter((l) => { const k = JSON.stringify([l.op, l.thing, l.field ?? null]); if (seen.has(k)) return false; seen.add(k); return true; });

  /** @type {LeftLine[]} */
  const left = [];
  if (!sameJson(first.history, second.history)) left.push({ thing: { kind: 'part', name: 'history' }, cause: 'history_held' });
  left.push({ thing: { kind: 'part', name: 'npcs' }, cause: 'not_redealt' });
  const powersBefore = new Set(list(rec(before.powerStructure).factions).map((f) => String(f.faction ?? '')));
  for (const f of list(rec(settlement.powerStructure).factions)) {
    const name = String(f.faction ?? '');
    if (name && !powersBefore.has(name) && !faced.has(name) && mintOnly(settlement, f, landing)) left.push({ thing: { kind: 'power', name }, cause: 'power_faces_not_made' });
  }
  const known = new Set(leftBefore.map((l) => JSON.stringify(l)));
  // R123: a power raised with nobody to speak for it says so in its own words (the old faith's rites are kept in secret)
  const speaksForItself = (/** @type {LeftLine} */ l) => l.cause === 'power_without_member' && !powersThen.has(String(l.thing.name))
    && ruledByTheGrid(rec(settlement.config)) && !!ownLeaderlessLineOf(settlement, String(l.thing.name));
  for (const line of powersLeft(settlement)) if (!known.has(JSON.stringify(line)) && !speaksForItself(line)) left.push(line);
  if (seatHeld && !rec(seatCandidatesOf(settlement)[0]).id) {
    const power = nameOf(governingFactionOf(settlement));
    if (power) left.push({ thing: { kind: 'power', name: power }, cause: 'seat_empty' });
  }
  if (add) {
    for (const role of list(rec(rec(fresh).cast).absent)) {
      const where = String(role.role ?? role.kind ?? '');
      if (where) left.push({ thing: { kind: 'crisis', type }, cause: 'role_empty', where });
    }
  } else {
    const gone = held.find((e) => e.type === type) || {};
    for (const role of list(rec(gone.cast).roles)) {
      if (role.temporary === true && role.id != null && !departed.has(String(role.id))) left.push({ thing: { kind: 'person', id: String(role.id) }, cause: 'stand_in_left' });
    }
    const label = String(gone.label ?? rec(/** @type {Record<string, unknown>} */ (STRESS_TYPE_MAP)[type]).label ?? '').toLowerCase();
    for (const p of list(settlement.npcs)) if (p.id != null && namesIt(p, label)) left.push({ thing: { kind: 'person', id: String(p.id) }, cause: 'words_name_removed' });
    for (const t of list(settlement.relationships)) if (t.id != null && namesIt(t, label)) left.push({ thing: { kind: 'tie', id: String(t.id) }, cause: 'words_name_removed' });
  }
  left.push(...peopleLeft);
  return { ok: true, settlement, delta, left: left.filter((l) => !(l.thing.kind === 'person' && departed.has(String(l.thing.id)))) };
}

/**
 * The wants that speak of a conflict which stands no more (setQuarrel.js :: goalOfQuarrelGone), dealt again by their writer on a stream of
 * the step's own. @param {Rec} settlement written in place @param {string} type @returns {DeltaLine[]}
 */
function wantsOfQuarrelsGone(settlement, type) {
  /** @param {Rec} p @param {'short' | 'long'} part each want asked alone: one its maker chose stands, and the other is dealt beside it */
  const says = (p, part) => goalOfQuarrelGone({ [part]: rec(p.goal)[part], intent: { [part]: rec(rec(p.goal).intent)[part] } }, settlement);
  const stale = list(settlement.npcs).filter((p) => p.id != null && (says(p, 'short') || says(p, 'long')));
  if (!stale.length) return [];
  const was = new Map(stale.map((p) => [String(p.id), { goal: JSON.stringify(p.goal), note: p.stressNote }]));
  goalsAnew(settlement, says, leavingStream(settlement, 'quarrel-gone', type));
  // a want that a crisis gives brings its note, and one that takes its place takes the note away
  return list(settlement.npcs).flatMap((p) => {
    const old = was.get(String(p.id));
    const moved = old ? [...(JSON.stringify(p.goal) !== old.goal ? ['goal'] : []), ...(p.stressNote !== old.note ? ['stressNote'] : [])] : [];
    return moved.map((field) => ({ op: /** @type {const} */ ('change'), thing: { kind: 'person', id: String(p.id) }, field, cause: 'quarrel_goal_follows' }));
  });
}

const atTheEnd = (/** @type {Rec} */ before, /** @type {Rec} */ after) => withTheWayBack(before, quarrelsUnder(after), CRISIS_WAS);
export const addCrisis = { kind: ADD_CRISIS, apply: (/** @type {Rec} */ s, /** @type {Rec} */ c, /** @type {Rec} */ saved) => applyCrisis(true, s, c, saved), atTheEnd };
export const removeCrisis = { kind: REMOVE_CRISIS, apply: (/** @type {Rec} */ s, /** @type {Rec} */ c, /** @type {Rec} */ saved) => applyCrisis(false, s, c, saved), atTheEnd };

/** What a crisis change reads of a working beyond WORKED_PARTS: the parts it may move, the crises, each institution's words, the history and the notes. */
const CRISIS_READS = Object.freeze([...CRISIS_PARTS, 'stress', 'institutions', 'history', 'coherenceNotes']);
import { settleStanding } from '../../generators/people/settleStanding.js';
import { asAtFirst, CRISIS_WAS, linesBetween, withoutMemory, withTheWayBack } from './firstPlace.js'; // an older settlement's way back; at the end, so no cited line moves
import { quarrelsBack, quarrelsKept, quarrelsUnder } from './crisisQuarrels.js'; // the conflicts a crisis keeps and gives back; at the end, so no cited line moves
import { goalOfQuarrelGone } from './setQuarrel.js'; import { goalsAnew } from './wordsAnew.js'; import { leavingStream } from './goneWords.js'; // a want of a conflict that is gone; at the end, so no cited line moves
