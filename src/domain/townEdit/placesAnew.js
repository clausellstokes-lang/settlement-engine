/**
 * domain/townEdit/placesAnew.js: EVERYBODY IN THEIR PLACE AFTER A CHANGE (the owner's word of 2026-12-24). The door asks it once at a
 * step's end, whatever the step was: the places of the people, the ties that lean on a place and the unity of each power are worked out
 * again from the record by the one function a birth uses (`generators/people/settleStanding.js`, `generators/people/unity.js`). The same
 * record gives the same places, so a thing taken out and put back leaves everybody where they stood.
 *
 * WHEN: where the step moved what that function reads (the people and their memberships, the ties, the conflicts, the powers, the seat,
 * the institutions). A step that moved none of it moves nobody.
 *
 * WHAT ELSE FOLLOWS: a person the step brought into a power takes the shares their institution now gives, as at a birth; a goal of rank
 * that is no longer so is dealt again by its writer, on a stream of the step's own; the hold of the criminals on the hall is read again
 * where a place moved; the seat's title in the form of the one who holds it now; the powers' words, the ruler's place and the seat's
 * reason on the finished figures.
 *
 * A step works on the powers' figures WITHOUT the unity of their people (`withoutUnity`, laid aside by the door before it), so nothing a
 * step works out counts it twice. Pure in the record: the settlement handed in is not written.
 * @enforced-by tests/domain/townEdit/placesAnew.test.js
 */
import { createPRNG } from '../../kernel/prng.js';
import { sameJson } from '../../kernel/sameJson.js';
import { withHallCapture } from '../../generators/narrativeGenerator.js';
import { settleStanding } from '../../generators/people/settleStanding.js';
import { powerSlug } from '../../generators/people/castPowers.js';
import { OTHER_CARD_PREFIX } from '../../generators/people/mintTitles.js';
import { importanceOf } from '../../generators/people/standing.js';
import { layUnity, withoutUnity } from '../../generators/people/unity.js';
import { withRulerPlaceCut } from '../factions/legitimacyPlace.js';
import { keepOneDominant, powerLabelOf } from '../factions/powerBands.js';
import { allegiancePowerFor } from '../people/allegiance.js';
import { isVeiledPower } from '../people/cardVeil.js';
import { powerOrderOf, structuralStandingOf } from '../people/membership.js';
import { stressPowerRowOf } from '../people/stressPowerFaces.js';
import { nameOf } from '../rulingPower.js';
import { seatPowerOf } from '../seat/governmentRecord.js';
import { titleAsHeld } from '../seat/titleAsHeld.js';
import { reasonHolds, settleSeatWhyToRecord } from '../seat/whyThisGovernment.js';
import { castLines } from './crisisCastsAnew.js';
import { houseLines } from './houseLinesAnew.js';
import { weighedInCrisis } from './crisisWeighed.js';
import { landingOf } from './houseCrisis.js';
import { ownPowerOfDeposed, rememberSeat } from './seatKept.js';
import { goalsAnew } from './wordsAnew.js';
import { endAtPeace, peaceLines, wordedQuarrelsOf } from './peaceEnds.js';

export { withoutUnity, wordedQuarrelsOf };

/** @typedef {Record<string, any>} Rec */
/** @typedef {import('./delta.js').DeltaLine} DeltaLine */

const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const same = (/** @type {unknown} */ a, /** @type {unknown} */ b) => sameJson(a ?? null, b ?? null);
const rowsOf = (/** @type {Rec} */ s) => list(s?.powerStructure?.factions);
const named = (/** @type {Rec} */ s) => new Map(rowsOf(s).map((f) => [String(nameOf(f)), f]));

/** All that the places are read from. @param {Rec} s */
const readsOf = (s) => [
  list(s?.npcs).map((p) => [p.id, p.memberships, p.institution, p.ousted, p.allegiance, p.handPlaces]),
  list(s?.relationships).map((t) => [t.id, t.from, t.to, t.archetypeKey, t.strength, t.covert]),
  s?.conflicts, rowsOf(s).map((f) => [nameOf(f), f.power, f.hidden, f.isGoverning, f.modifiers]), s?.powerStructure?.seat, list(s?.institutions).map((i) => [i.name, i.status]), s?.tier,
];

/**
 * Who belongs where, after a step that brought a power, took one away or put another in the seat: a person whose institution gives to a power
 * that came, gave to one that went, or serves whoever governs, belongs to what it gives to now, as at a birth (and as houseCrisis.js does for a
 * crisis). Who ruled at the birth keeps their place in their own power (seatKept.js). Whoever's institution gives to the same powers as before
 * stays in theirs. One seated by the step alone, to speak for a power that had nobody, gives way where its own institutions' people are back.
 * @param {Rec} before @param {Rec} s its people are copies
 */
function landingsMoved(before, s) {
  const stood = new Set(rowsOf(before).map((f) => String(nameOf(f))));
  const rules = s.powerStructure?.seat ? seatPowerOf(/** @type {any} */ (s)) : '';
  const [was, now] = [landingOf(before), landingOf(s)];
  const old = new Map(list(before.npcs).map((p) => [p.id, new Set(list(p.memberships).map((m) => m.power))]));
  const veiled = new Set(rowsOf(s).filter((f) => isVeiledPower(f) || stressPowerRowOf(s, f)?.veiled === true).map((f) => nameOf(f)));
  const landed = new Set();
  // seated by the step alone, to speak for a power that had nobody
  const ruling = nameOf(rowsOf(s).find((f) => f.isGoverning === true));
  const stopgap = (/** @type {Rec} */ p, /** @type {Rec} */ m) => m.rank === 1 && !(Number(m.share) > 0) && m.power !== ruling && !old.get(p.id)?.has(m.power);
  // who was made to speak for a power that went (gonePowers.js took their office with it) speaks for it again where it comes back
  for (const f of rowsOf(s)) {
    const power = String(nameOf(f));
    const face = stood.has(power) ? null : s.npcs.find((/** @type {Rec} */ p) => p.id === `${OTHER_CARD_PREFIX}${powerSlug(power)}` && old.has(p.id) && !p.institution && !list(p.memberships).length && !p.ousted);
    if (!face) continue;
    landed.add(power);
    face.institution = { kind: 'power', key: power, family: null, title: face.role, veiled: veiled.has(power) };
    face.memberships = [{ power, rank: null, share: 1, veiled: veiled.has(power) }];
  }
  for (const p of s.npcs) {
    if (p.institution?.kind !== 'house' || !old.has(p.id)) continue;
    const [gave, gives] = [was, now].map((landing) => list(landing.get(String(p.institution.key))).map((b) => b.power));
    const held = list(p.memberships).filter((m) => !(gives.includes(m.power) && !gave.includes(m.power) && stopgap(p, m)));
    const own = ownPowerOfDeposed(s, p);
    for (const m of held) if (!stood.has(m.power) && gives.includes(m.power)) landed.add(m.power); // the step itself has brought them back (houseCrisis.js)
    const lost = gave.filter((power) => !gives.includes(power) && power !== own && !(p.handPlaces ?? []).includes(power));
    const won = gives.filter((power) => !gave.includes(power) && !(own && power === rules) && !held.some((m) => m.power === power));
    for (const power of won) landed.add(power);
    if (won.length || held.some((m) => lost.includes(m.power))) p.memberships = [...held.filter((m) => !lost.includes(m.power)), ...won.map((power) => ({ power, rank: null, share: 0, veiled: veiled.has(power) }))];
  }
  for (const p of s.npcs) {
    const spare = (/** @type {Rec} */ m) => landed.has(m.power) && stopgap(p, m);
    if (old.has(p.id) && list(p.memberships).some(spare)) p.memberships = p.memberships.filter((/** @type {Rec} */ m) => !spare(m));
  }
}

/** The shares of a person who joined a power or left one, and their order, as their institution now lands them. @param {Rec} before @param {Rec} s its people are copies */
function sharesAsLanded(before, s) {
  const was = new Map(list(before.npcs).map((p) => [p.id, new Set(list(p.memberships).map((m) => m.power))]));
  const moved = list(s.npcs).filter((p) => p.institution?.kind === 'house' && was.has(p.id) && (list(p.memberships).length !== was.get(p.id)?.size || list(p.memberships).some((m) => !was.get(p.id)?.has(m.power))));
  if (!moved.length) return;
  const landing = landingOf(s);
  for (const p of moved) {
    const lands = landing.get(String(p.institution.key)) ?? [];
    const [had, holds] = [was.get(p.id), new Set(list(p.memberships).map((m) => m.power))];
    const at = (/** @type {Rec} */ m) => { const i = lands.findIndex((b) => b.power === m.power); return i < 0 ? lands.length : i; };
    // one who joined by another road (the first of a new ruler's power) keeps their shares, as does one whose house backs a power they are in
    // no longer; one who left a power and has a part in one their house does not back keeps theirs, closed up (gonePowers.js)
    const joined = lands.some((b) => !had?.has(b.power));
    const left = [...(had ?? [])].some((power) => !holds.has(power)) && !list(p.memberships).some((m) => Number(m.share) > 0 && at(m) === lands.length);
    if (!joined && !left || lands.some((b) => !holds.has(b.power))) continue;
    p.memberships = list(p.memberships).map((m) => (at(m) < lands.length ? { ...m, share: Math.round(lands[at(m)].share * 10000) / 10000 } : m)).sort((x, y) => at(x) - at(y));
  }
}

/** Each band follows the place it was the band of when the step began, and the settlement's size, which a place's band is read by; one a maker chose stands. @param {Rec} before @param {Rec} s its people are copies */
function bandsFollow(before, s) {
  const was = new Map(list(before.npcs).map((p) => [p.id, p]));
  const order = powerOrderOf(s);
  for (const p of list(s.npcs)) {
    const old = was.get(p.id);
    if (!old || before.tier === s.tier && same(old.memberships, p.memberships) && old.importance === p.importance && old.structuralRank === p.structuralRank) continue;
    if (old.importance === importanceOf(old, before.tier) && !p._userEdits?.importance) p.importance = importanceOf(p, s.tier);
    if (Object.hasOwn(p, 'structuralRank')) p.structuralRank = structuralStandingOf(p, order).standing;
  }
}

/** Is a goal of rank still so? One who climbs has the one they name just above; one who defends, just below; one who would enter, no place. */
const goalStands = (/** @type {Rec} */ card, /** @type {Rec} */ intent, /** @type {Map<string, Rec>} */ people) => {
  if (intent?.family !== 'RANK') return true;
  if (intent.kind === 'enter') return list(card.memberships).some((m) => m.power === intent.target?.id && m.rank == null);
  const other = people.get(String(intent.target?.id));
  const by = intent.kind === 'climb' ? -1 : 1;
  return list(card.memberships).some((m) => Number.isInteger(m.rank) && (intent.kind === 'climb' ? m.rank > 1 : m.rank === 1) && list(other?.memberships).some((x) => x.power === m.power && x.rank === m.rank + by));
};

/**
 * WHOM A HIDDEN ALLEGIANCE NAMES, WHEN A POWER COMES BACK: one that left the list handed its people to another (gonePowers.js); once it stands again and
 * the house they answer to is its own, they answer to it. @param {Rec} before @param {Rec} s its people are written
 */
function servedToday(before, s) {
  const had = named(before);
  const came = new Set([...named(s).keys()].filter((name) => !had.has(name)));
  for (const p of came.size ? s.npcs : []) {
    const power = p.allegiance?.power && p.allegiance.house ? allegiancePowerFor(s.npcs, String(p.allegiance.house), s) : null;
    if (power && power !== p.allegiance.power && came.has(power)) p.allegiance = { ...p.allegiance, power };
  }
}

/**
 * @param {Rec} before the record at the step's start, its figures without the unity @param {Rec} after the record the step leaves, figures likewise
 * @param {{ own?: ReadonlySet<string>, ownQuarrels?: ReadonlySet<string>, stream?: string, laid?: boolean, work?: boolean, left?: import('./delta.js').LeftLine[] }} [opts] `own`: the ties the maker wrote words on; `ownQuarrels`: the conflicts likewise; `stream`: the step's word;
 *   `laid`: the record held a unity when the step began, which the door laid aside; `work`: the step is one the forge works (crisisWeighed.js);
 *   `left`: the door's own list, which takes what a conflict that ended in peace leaves for the maker (peaceEnds.js)
 * @returns {Rec} the record with everybody in their place; its figures with the unity
 */
export function placesAnew(before, after, { own = new Set(), ownQuarrels = new Set(), stream = '', laid = false, work = false, left = [] } = {}) {
  if (!Array.isArray(after?.npcs)) return after;
  const s = { ...after };
  if (!same(readsOf(before), readsOf(after))) {
    s.npcs = list(after.npcs).map((p) => ({ ...p }));
    rememberSeat(before, s);
    landingsMoved(before, s);
    sharesAsLanded(before, s);
    let { ties, places } = settleStanding(s, s.npcs, list(s.relationships), { own });
    if (Array.isArray(s.relationships)) s.relationships = ties;
    // PEACE ENDS A CONFLICT (peaceEnds.js): where the step left nobody at odds across two powers that had people at odds, the conflict
    // goes; the places, which read the conflicts, are laid once more without it, and no further
    const peace = endAtPeace(before, s, { worded: ownQuarrels, stream, settle: (town) => {
      const again = settleStanding(town, town.npcs, list(town.relationships), { own });
      if (Array.isArray(town.relationships)) town.relationships = again.ties;
      return again.places;
    } });
    if (peace.ended.length) places = new Set([...places, ...peace.places]);
    left.push(...peace.left);
    weighedInCrisis(before, s, work);
    titleAsHeld(s);
    bandsFollow(before, s);
    servedToday(before, s);
    if (places.size) {
      if (s.powerStructure) {
        const hall = withHallCapture(s, s.npcs, { rederive: true });
        if (!same(hall, s.powerStructure)) s.powerStructure = hall;
      }
      const people = new Map(s.npcs.map((/** @type {Rec} */ p) => [String(p.id), p]));
      const powers = new Set(rowsOf(s).map((f) => nameOf(f)));
      const stale = (/** @type {Rec} */ p, /** @type {'short' | 'long'} */ v) => !goalStands(p, p.goal?.intent?.[v], people);
      const gone = (/** @type {string} */ words, /** @type {Rec} */ intent) => {
        const target = String(intent.target?.id);
        const name = people.has(target) || powers.has(target) ? '' : String(list(before.npcs).find((x) => String(x.id) === target)?.name ?? target).replace(/\s*\(.*\)$/, '').trim();
        return name !== '' && words.includes(name);
      };
      const seed = s._seed ?? s.id;
      if (seed != null && seed !== '') goalsAnew(s, stale, createPRNG(String(seed)).fork('town-edit').fork('places').fork(stream), gone);
    }
  } else if (!laid) return after;
  return reasonsToday(before, withPowersWords(before, layUnity(s), laid));
}

/**
 * The word for each figure, as at a birth's end; the ruler's place and the seat's reason where a figure moved. A step's own working may hand a
 * power the word of a figure it no longer has, with no figure moved. @param {Rec} before @param {Rec} s @param {boolean} laid @returns {Rec}
 */
function withPowersWords(before, s, laid) {
  const factions = rowsOf(s).map((f) => ('powerLabel' in f && Number.isFinite(f.power) ? { ...f, powerLabel: powerLabelOf(f.power) } : f));
  keepOneDominant(factions.filter((f) => f.hidden !== true));
  if (!same(factions, rowsOf(s))) s.powerStructure = { ...s.powerStructure, factions };
  if (!laid && !s.townPlaces?.unity && same(rowsOf(before).map((f) => f.power), rowsOf(s).map((f) => f.power))) return s;
  const cut = withRulerPlaceCut(s);
  settleSeatWhyToRecord(cut);
  return cut;
}

/**
 * The reasons for the government that hold today, of those it was given for: one that no longer holds is remembered (`townPlaces.reasons`)
 * and said again once it does. Another ruler or another government has reasons of its own. @param {Rec} before @param {Rec} s @returns {Rec}
 */
function reasonsToday(before, s) {
  const [was, seat] = [before, s].map((x) => x.powerStructure?.seat);
  const { reasons, ...rest } = s.townPlaces ?? {};
  const stays = !!was?.why && !!seat?.why && was.box === seat.box && was.name === seat.name && was.way === seat.way && seatPowerOf(/** @type {any} */ (before)) === seatPowerOf(/** @type {any} */ (s));
  const all = stays ? list(reasons ?? was.why.way) : list(seat?.why?.way);
  const way = all.filter((r) => reasonHolds(s, /** @type {any} */ (r)));
  const next = way.length < all.length ? { ...rest, reasons: all } : rest;
  if (seat?.why && !same(way, seat.why.way)) s.powerStructure = { ...s.powerStructure, seat: { ...seat, why: { ...seat.why, way } } };
  if (same(next, s.townPlaces ?? {})) return s;
  if (Object.keys(next).length) s.townPlaces = next; else delete s.townPlaces;
  return s;
}

/** The ids of the ties the maker wrote words on, from the saved row. @param {Rec} row @returns {Set<string>} */
export const wordedTiesOf = (row) => new Set(list(row?.dossier_edits).flatMap((e) => /^card:relationship:(.+)$/.exec(String(e.part ?? ''))?.[1] ?? []));

/**
 * What the places moved, as the door lists it, and the powers' own lines told on the finished figures: a line of a figure that came back to
 * what it was goes.
 * @param {Rec} stored the record at the step's start, as it was saved @param {Rec} ended the record the step left @param {Rec} placed the record with everybody in their place
 * @param {DeltaLine[]} lines the step's own @returns {DeltaLine[]}
 */
export function withPlaceLines(stored, ended, placed, lines) {
  const [was, now] = [named(stored), named(placed)];
  const FIGURES = ['power', 'powerLabel'];
  const stands = (/** @type {DeltaLine} */ l) => l.op === 'change' && l.thing.kind === 'power' && FIGURES.includes(String(l.field)) && was.has(String(l.thing.name)) && now.has(String(l.thing.name))
    && same(was.get(String(l.thing.name))?.[String(l.field)], now.get(String(l.thing.name))?.[String(l.field)]);
  const out = lines.filter((l) => !stands(l));
  const keyOf = (/** @type {DeltaLine} */ l) => JSON.stringify([l.op, l.thing, l.field ?? null]);
  const told = new Set(out.map(keyOf));
  const tell = (/** @type {DeltaLine} */ line) => { if (!told.has(keyOf(line))) { told.add(keyOf(line)); out.push(line); } };
  const added = new Set(out.filter((l) => l.op === 'add').map((l) => JSON.stringify(l.thing)));
  const change = (/** @type {import('./delta.js').DeltaThing} */ thing, /** @type {string | null} */ field, /** @type {string} */ cause) => { if (!added.has(JSON.stringify(thing))) tell({ op: 'change', thing, ...(field ? { field } : {}), cause }); };
  peaceLines(ended, placed).forEach(tell);
  const people = new Map(list(ended.npcs).map((p) => [String(p.id), p]));
  for (const p of list(placed.npcs)) {
    const old = people.get(String(p.id));
    if (!old || old === p) continue;
    for (const field of new Set([...Object.keys(old), ...Object.keys(p)])) if (!same(old[field], p[field])) change({ kind: 'person', id: String(p.id) }, field, 'rank_closed');
  }
  const ties = new Map(list(ended.relationships).map((t) => [String(t.id), t]));
  for (const t of list(placed.relationships)) if (!same(ties.get(String(t.id)), t)) change({ kind: 'tie', id: String(t.id) }, null, 'tie_followed');
  // a power that the last weighing of a crisis brings or takes (crisisWeighed.js), which the step itself could not tell yet
  for (const name of new Set([...was.keys(), ...now.keys(), ...named(ended).keys()])) {
    const op = was.has(name) === now.has(name) ? null : now.has(name) ? 'add' : 'remove';
    const thing = /** @type {import('./delta.js').DeltaThing} */ ({ kind: 'power', name });
    for (let i = out.length - 1; i >= 0; i -= 1) if (out[i].op !== 'change' && out[i].op !== op && same(out[i].thing, thing)) out.splice(i, 1);
    if (op && !out.some((l) => l.op === op && same(l.thing, thing))) tell({ op, thing, cause: 'people_of_power' });
  }
  if (!same(ended.crisisHolds, placed.crisisHolds)) change({ kind: 'part', name: 'crisisHolds' }, null, 'people_of_power');
  for (const [name, f] of now) for (const field of FIGURES) if (was.has(name) && !same(was.get(name)?.[field], f[field])) change({ kind: 'power', name }, field, 'people_of_power');
  for (const field of new Set([...Object.keys(ended.powerStructure ?? {}), ...Object.keys(placed.powerStructure ?? {})])) {
    if (field !== 'factions' && !same(ended.powerStructure?.[field], placed.powerStructure?.[field])) change({ kind: 'part', name: 'powerStructure' }, field, 'people_of_power');
  }
  for (const [name, f] of named(ended)) {
    const next = now.get(name);
    for (const field of next ? new Set([...Object.keys(f), ...Object.keys(next)]) : []) if (!FIGURES.includes(field) && !same(f[field], next?.[field])) change({ kind: 'power', name }, field, 'people_of_power');
  }
  if (ended.history !== placed.history && !same(ended.history, placed.history)) change({ kind: 'part', name: 'history' }, 'currentTensions', 'people_of_power');
  if (!same(stored.townPlaces, placed.townPlaces)) change({ kind: 'part', name: 'townPlaces' }, null, 'people_of_power');
  houseLines(ended, placed).forEach((l) => change(l.thing, String(l.field), String(l.cause)));
  castLines(ended, placed).forEach(tell);
  return out;
}
