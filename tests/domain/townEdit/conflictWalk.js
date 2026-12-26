/**
 * conflictWalk.js: ONE WALK OVER THE CONFLICTS (the chair's order of 2026-12-26). A forged settlement, and over it a chain of a maker's
 * steps in an order drawn by a fixed seed: a crisis added, one taken off (also from under another), another ruler chosen, the first one
 * again, a person, an institution or a tie taken out, an institution built again, a power renamed, another size, a conflict deleted, a
 * conflict or one of its fields hidden, opened again, words written on a conflict, a conflict given other powers or another issue, another
 * government, a new name for the power in the seat, a step undone, done again. After every step seven laws are asked:
 *
 *   a. a conflict's two sides are two powers that stand, and no conflict stands twice (two powers, whichever is named first, one issue);
 *   b. what a crisis brought is gone when that crisis is gone, however it was passed on, also for a settlement born in the crisis;
 *   c. a conflict that no crisis brought is never lost by a crisis or a ruler coming and going: with the same powers back, the same
 *      ruler and the same crises, the same conflicts stand;
 *   d. what the maker hid is hidden in the copy a reader gets, under whatever id the conflict stands now, until the maker opens it;
 *   e. a step undone gives back the record before it, done again the record after it, and law d holds across both;
 *   f. a conflict its maker wrote words on or chose stands, once, and the words' address names it, until its maker deletes it or gives it
 *      other powers, or a crisis ends that takes one of its powers along; laws a, b and c leave such a conflict be;
 *   g. every other conflict is one the place bears as it stands: its walls, its water, its magic, the crisis it is in.
 *
 * A STEP THE DOOR REFUSES IS COUNTED (`asked`): a walk whose steps are refused proves nothing.
 *
 * THE WALK KEEPS ITS OWN BOOK, apart from the code it asks: which conflict is which across a step is read off the records alone (the
 * same two powers by today's names and the same issue; or the same issue with one side kept, the other gone and the seat's holder in
 * its place). The record goes through the one door; the marks are carried as the one save carries them (store/quarrelMarks.js).
 */
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { governmentChoicesOf } from '../../../src/domain/townEdit/governmentChoose.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { quarrelChoices, quarrelGround } from '../../../src/domain/townEdit/setQuarrel.js';
import { issuesOpenTo } from '../../../src/generators/power/conflicts.js';
import { drawDeclared } from '../../../src/domain/facts/drawDeclared.js';
import { removalStepOf } from '../../../src/domain/townEdit/removalStep.js';
import { issuesOfCrisis } from '../../../src/domain/townEdit/setQuarrel.js';
import { cardPartAddress } from '../../../src/domain/editKit/partFields.js';
import { CARD_KINDS, galleryPayloadFor, projectShareVeil, readShareVeil, writeShareVeil } from '../../../src/domain/display/galleryVeil.js';
import { servedCardIdSetsOf } from '../../../src/domain/display/unseenCaptureIds.js';
import { calledAnewBetween, GRID_POWER_OF_ROW } from '../../../src/domain/seat/majorPowers.js';
import { carryVeilAcrossRename } from '../../../src/domain/display/veilRename.js';
import { quarrelMarksCarried, wordsMovedWith } from '../../../src/store/quarrelMarks.js';
import { STRESS_TYPE_MAP } from '../../../src/data/stressTypes.js';

/** @typedef {Record<string, any>} Rec */
const wire = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
const idOf = (/** @type {Rec} */ c) => String(CARD_KINDS.conflict.idOf(c));
const pairOf = (/** @type {Rec} */ c) => [...c.parties].map(String).sort().join('\u0000');
const matterOf = (/** @type {Rec} */ c) => `${pairOf(c)}\u0001${String(c.issue)}`;
const powersOf = (/** @type {Rec} */ s) => new Set((s.powerStructure?.factions ?? []).map((/** @type {Rec} */ f) => String(f.faction)));
const crisesOf = (/** @type {Rec} */ s) => [s.stress].flat().filter(Boolean).map((/** @type {Rec} */ e) => String(e.type));
const said = (/** @type {Rec} */ c) => `${c.parties.join(' v ')}: ${c.issue}`;
export const CRISES = Object.freeze(['famine', 'insurgency', 'occupied', 'wartime', 'plague_onset', 'succession_void', 'under_siege']);
const PEOPLE = Object.freeze({ thorp: 20, hamlet: 60, village: 300, town: 2400, city: 9000, metropolis: 40000 });
/** Every issue only a crisis opens, to the kinds of crisis that open it. @type {Map<string, string[]>} */
const CRISIS_ISSUES = new Map();
for (const type of Object.keys(STRESS_TYPE_MAP)) for (const issue of issuesOfCrisis(type)) CRISIS_ISSUES.set(issue, [...(CRISIS_ISSUES.get(issue) ?? []), type]);

/** A small generator of a fixed seed. @param {string} seed @returns {() => number} */
export function drawsOf(seed) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/**
 * WHICH CONFLICT OF `after` IS THIS ONE, read off the two records: the same two powers by the names they bear after the step and the same
 * issue; else the same issue with one side kept, the other side no power any more, and the seat's holder in its place.
 * @param {Rec} c @param {Rec} before @param {Rec} after @returns {Rec | null}
 */
export function sameOne(c, before, after) {
  const stands = powersOf(after);
  const today = calledNow(c, before, after);
  const list = after.conflicts ?? [];
  const same = list.find((/** @type {Rec} */ x) => matterOf(x) === matterOf(today));
  if (same) return same;
  const holder = String(after.powerStructure?.governingName ?? '');
  const lost = today.parties.filter((/** @type {string} */ n) => !stands.has(n));
  if (lost.length !== 1) return null;
  const kept = today.parties.find((/** @type {string} */ n) => n !== lost[0]);
  return list.find((/** @type {Rec} */ x) => x.issue === c.issue && x.parties.includes(kept) && x.parties.includes(holder) && kept !== holder) ?? null;
}
/** A conflict with its two powers by the names they bear after the step. @param {Rec} c @param {Rec} before @param {Rec} after @returns {Rec} */
function calledNow(c, before, after) {
  const names = new Map(calledAnewBetween(before, after));
  const stands = powersOf(after);
  for (const f of after.powerStructure?.factions ?? []) for (const was of Array.isArray(f.formerNames) ? f.formerNames : []) if (!stands.has(was) && !names.has(was)) names.set(was, String(f.faction));
  // a power that is away under its own name and stands under the name another size gives it
  for (const name of c.parties) if (!stands.has(name) && !names.has(name) && Object.hasOwn(GRID_POWER_OF_ROW, name)) { const there = [...stands].find((n) => GRID_POWER_OF_ROW[n] === GRID_POWER_OF_ROW[name]); if (there) names.set(name, there); }
  return { ...c, parties: c.parties.map((/** @type {string} */ n) => names.get(n) ?? n) };
}

/** The copy a reader gets of a record under its marks. @param {Rec} s @param {unknown} marks @returns {Rec} */
const readerOf = (s, marks) => projectShareVeil(galleryPayloadFor(s, { memberOverrides: marks }), marks);
/** Every address a conflict's card is marked at: its own id and each id it is drawn under. @param {Rec} s @param {Rec} c @param {string | null} field */
function addressesOf(s, c, field) {
  const ids = [idOf(c), ...(servedCardIdSetsOf(s).get(`conflict:${idOf(c)}`) ?? [])];
  return [...new Set(ids)].map((id) => (field ? `field:conflict:${id}:${field}` : `card:conflict:${id}`));
}
const withMarks = (/** @type {unknown} */ marks, /** @type {Array<{ address: string, hidden: boolean }>} */ deltas) => (deltas.length ? writeShareVeil(marks ?? null, deltas) : null);

/**
 * @typedef {{ s: Rec, edits: string[], theirs: Array<{ c: Rec, words: boolean }> }} Stood a record, the addresses of the words on its conflicts, and the conflicts that are their maker's (`words`: by their words)
 * @typedef {{ s: Rec, edits: string[], theirs: Stood['theirs'], asked: { all: number, refused: string[] }, marks: unknown, past: Stood[], future: Stood[], first: string, hidden: Array<{ c: Rec, first: Rec, field: string | null }>,
 *   brought: Array<{ c: Rec, type: string }>, born: string[], marks0: Array<{ sig: string, base: string[] }>, taken: string[], named: number, seen: Set<string> }} Walk
 */
/** @param {Rec} settlement @returns {Walk} */
export function walkOf(settlement) {
  const s = wire(settlement);
  return { s, edits: [], theirs: [], asked: { all: 0, refused: [] }, marks: null, past: [], future: [], first: String(s.powerStructure.governingName), hidden: [], brought: [], born: crisesOf(s), marks0: [], taken: [], named: 0, seen: new Set((s.conflicts ?? []).map(matterOf)) };
}

/**
 * THE STEPS A WALK MAY TAKE FROM WHERE IT STANDS, each as a thing to do: `{ kind, change? , ... }`.
 * @param {Walk} w @param {() => number} draw @returns {Rec}
 */
export function nextStep(w, draw) {
  const { s } = w;
  const pick = (/** @type {any[]} */ list) => list[Math.floor(draw() * list.length)];
  const held = crisesOf(s);
  /** @type {Array<() => Rec | null>} */
  const options = [
    () => { const free = CRISES.filter((t) => !held.includes(t)); return free.length && held.length < 3 ? { kind: 'add-crisis', change: { kind: 'add-crisis', type: pick(free) } } : null; },
    () => (held.length ? { kind: 'remove-crisis', change: { kind: 'remove-crisis', type: pick(held) } } : null),
    () => { const others = rulerChoicesOf(s).filter((/** @type {Rec} */ r) => !r.on); return others.length ? { kind: 'choose-ruler', change: { kind: 'choose-ruler', power: pick(others).id } } : null; },
    () => { const back = rulerChoicesOf(s).find((/** @type {Rec} */ r) => !r.on && (r.id === w.first || GRID_POWER_OF_ROW[r.id] === GRID_POWER_OF_ROW[w.first] && Object.hasOwn(GRID_POWER_OF_ROW, w.first))); return back ? { kind: 'choose-first', change: { kind: 'choose-ruler', power: back.id } } : null; },
    () => { const names = (s.institutions ?? []).map((/** @type {Rec} */ i) => i.name).filter(Boolean); return names.length ? { kind: 'remove-institution', change: { kind: 'remove-institution', name: pick(names) } } : null; },
    () => { const gone = w.taken.filter((n) => !(s.institutions ?? []).some((/** @type {Rec} */ i) => i.name === n)); return gone.length ? { kind: 'add-institution', change: { kind: 'add-institution', name: pick(gone) } } : null; },
    () => { const p = pick(s.npcs ?? []); const change = p ? removalStepOf(`card:npc:${p.id}`) : null; return change ? { kind: 'remove-person', change } : null; },
    () => { const t = pick(s.relationships ?? []); const address = t ? cardPartAddress('relationship', t) : null; const change = address ? removalStepOf(address) : null; return change ? { kind: 'remove-tie', change } : null; },
    () => { const rows = (s.powerStructure.factions ?? []).filter((/** @type {Rec} */ f) => !f.isGoverning && !/^The Quiet Hands/.test(f.faction)); const f = pick(rows); return f ? { kind: 'rename-powers', change: { kind: 'rename-powers', renames: [[f.faction, `The Quiet Hands ${w.named + 1}`]] } } : null; },
    () => { const size = pick(Object.keys(PEOPLE).filter((t) => t !== s.tier)); return { kind: 'change-place', change: { kind: 'change-place', size, population: PEOPLE[/** @type {keyof typeof PEOPLE} */ (size)] } }; },
    () => { const c = pick(s.conflicts ?? []); return c ? { kind: 'remove-quarrel', change: { kind: 'remove-quarrel', id: idOf(c) } } : null; },
    () => { const open = (s.conflicts ?? []).filter((/** @type {Rec} */ c) => !w.hidden.some((h) => !h.field && matterOf(h.c) === matterOf(c))); const c = pick(open); return c ? { kind: 'hide', issue: c.issue, parties: c.parties, field: null } : null; },
    () => { const open = (s.conflicts ?? []).filter((/** @type {Rec} */ c) => c.stakes && !w.hidden.some((h) => matterOf(h.c) === matterOf(c))); const c = pick(open); return c ? { kind: 'hide', issue: c.issue, parties: c.parties, field: 'stakes' } : null; },
    () => { const here = w.hidden.filter((h) => (s.conflicts ?? []).some((/** @type {Rec} */ c) => matterOf(c) === matterOf(h.c))); const h = pick(here); return h ? { kind: 'open', issue: h.c.issue, parties: h.c.parties, field: h.field } : null; },
    () => { const c = pick(plainOnes(w)); return c ? { kind: 'words', issue: c.issue, parties: c.parties } : null; },
    () => { const c = pick(s.conflicts ?? []); return c ? chosenFor(s, c, pick, draw) : null; },
    () => { const box = pick(governmentChoicesOf(s).filter((/** @type {Rec} */ g) => !g.on)); return box ? { kind: 'choose-government', change: { kind: 'choose-government', name: box.id } } : null; },
    () => { const f = (s.powerStructure.factions ?? []).find((/** @type {Rec} */ x) => x.isGoverning); return f && s.powerStructure.seat?.kind !== 'occupation' && !/^The Quiet Hands/.test(f.faction) ? { kind: 'rename-powers', change: { kind: 'rename-powers', renames: [[f.faction, `The Quiet Hands ${w.named + 1}`]] } } : null; },
    () => (w.past.length ? { kind: 'undo' } : null),
    () => (w.future.length ? { kind: 'redo' } : null),
  ];
  // the crises and the rulers come and go more often than the rest: the laws are about them
  const weighed = [...options.slice(0, 4), ...options.slice(0, 4), ...options.slice(0, 4), ...options];
  for (let i = 0; i < 40; i += 1) { const step = pick(weighed)(); if (step) return step; }
  return { kind: 'undo' };
}

/** The conflicts no words of the maker's stand on. @param {Walk} w @returns {Rec[]} */
const plainOnes = (w) => (w.s.conflicts ?? []).filter((/** @type {Rec} */ c) => !w.edits.includes(idOf(c)));
/** A conflict given another power or another issue, of what its page offers. @param {Rec} s @param {Rec} c @param {(list: any[]) => any} pick @param {() => number} draw @returns {Rec | null} */
function chosenFor(s, c, pick, draw) {
  const id = idOf(c);
  const now = quarrelChoices(s, id);
  if (!now) return null;
  const to = draw() < 0.5 ? pick(now.second.filter((name) => name !== now.to && name !== now.from)) ?? now.to : now.to;
  const kinds = (quarrelChoices(s, id, { from: now.from, to })?.kinds ?? []).filter((k) => k.fits && (to !== now.to || k.key !== now.about));
  const about = pick(kinds)?.key;
  return about ? { kind: 'set-quarrel', change: { kind: 'set-quarrel', id, from: now.from, to, about } } : null;
}

/** Is this conflict its maker's, by the walk's book? @param {Walk} w @param {Rec} c @returns {boolean} */
const isTheirs = (w, c) => w.theirs.some((t) => matterOf(t.c) === matterOf(c));
/** The laws that the record alone answers, after any step. @param {Walk} w @returns {string[]} what is broken */
function recordLaws(w) {
  const { s } = w;
  /** @type {string[]} */
  const broken = [];
  const stands = powersOf(s);
  const list = s.conflicts ?? [];
  for (const c of list) if (c.parties.length !== 2 || (!isTheirs(w, c) && !c.parties.every((/** @type {string} */ n) => stands.has(n)))) broken.push(`a: a side that is no power of the place: ${said(c)}`);
  const seen = new Set();
  for (const c of list) { if (seen.has(matterOf(c))) broken.push(`a: a conflict stands twice: ${said(c)}`); seen.add(matterOf(c)); }
  if (JSON.stringify(s.powerStructure?.conflicts ?? list) !== JSON.stringify(list)) broken.push('a: the two homes of the conflicts differ');
  // b: an issue that only a crisis opens, with none of those crises standing
  const held = crisesOf(s);
  for (const c of list) { const of = CRISIS_ISSUES.get(String(c.issue)); if (of && !isTheirs(w, c) && !of.some((t) => held.includes(t))) broken.push(`b: an issue of ${of.join(' or ')}, none of which stands: ${said(c)}`); }
  for (const b of w.brought) if (!held.includes(b.type) && !isTheirs(w, b.c) && list.some((/** @type {Rec} */ c) => matterOf(c) === matterOf(b.c))) broken.push(`b: brought by ${b.type}, which is gone: ${said(b.c)}`);
  // g: the forge's own table over the record as it stands, each issue asked of the place and not of the kinds of its two powers
  const ground = list.length ? quarrelGround(s) : null;
  for (const c of ground ? list.filter((/** @type {Rec} */ x) => !isTheirs(w, x)) : []) {
    const [a, b] = c.parties.map((/** @type {string} */ name) => ground.powers.find((p) => p.name === name) ?? { name });
    const row = issuesOpenTo(a, b, ground).applicableTemplates.find((r) => r.issue === c.issue);
    if (!row || drawDeclared([row], { facts: ground.facts, key: 'walk', poolId: 'conflicts:ISSUES', surface: 'power', draw: () => row, drawKind: 'H' }).line !== row) broken.push(`g: the place does not bear it: ${said(c)}`);
  }
  // f: what is its maker's stands, once (law a), and the words' address names it
  for (const t of w.theirs) {
    const here = list.find((/** @type {Rec} */ c) => matterOf(c) === matterOf(t.c));
    if (!here) broken.push(`f: its maker ${t.words ? 'wrote words on it' : 'chose it'}, and it stands no more: ${said(t.c)}`);
    else if (t.words && !w.edits.includes(idOf(here))) broken.push(`f: its maker's words stand at another address: ${said(here)}`);
  }
  return broken;
}
/** Law d. @param {Walk} w @returns {string[]} */
function readerLaws(w) {
  const here = w.hidden.map((h) => ({ ...h, now: (w.s.conflicts ?? []).find((/** @type {Rec} */ c) => matterOf(c) === matterOf(h.c)) })).filter((h) => h.now);
  if (!here.length) return [];
  const reader = readerOf(w.s, w.marks);
  const shown = [...(reader.conflicts ?? []), ...(reader.powerStructure?.conflicts ?? [])];
  /** @type {string[]} */
  const broken = [];
  // a conflict's card is never taken from a reader whole (that it stands is no secret): a mark on the whole card holds back every part
  // of it but its two powers, its issue and its gravity; a mark on one part holds back that part
  const shows = (/** @type {Rec} */ c, /** @type {string} */ part) => (part === 'description' ? [c.desc, c.description] : [c[part]]).some((v) => v != null && v !== '');
  for (const h of here) {
    const cards = shown.filter((/** @type {Rec} */ c) => c.issue === h.now.issue && pairOf(c) === pairOf(h.now));
    for (const part of h.field ? [h.field] : ['stakes', 'description']) {
      if (cards.some((/** @type {Rec} */ c) => shows(c, part))) broken.push(`d: its ${part} held back by its maker${h.field ? '' : ' (the whole card)'} and shown to a reader: ${said(h.now)}`);
    }
  }
  return broken;
}
/** What a ruler or a crisis coming and going may not lose: the conflicts no crisis brought. @param {Walk} w @returns {string[]} */
const baseOf = (w) => (w.s.conflicts ?? []).filter((/** @type {Rec} */ c) => !CRISIS_ISSUES.has(String(c.issue)) && !w.brought.some((b) => matterOf(b.c) === matterOf(c))).map(matterOf).sort();
/** A conflict's key as words. @param {string} m */
const plain = (m) => m.split('\u0000').join(' | ').split('\u0001').join(' | ');
const sigOf = (/** @type {Rec} */ s) => JSON.stringify([[...powersOf(s)].sort(), crisesOf(s).sort(), s.powerStructure.governingName, s.tier]);

/** Whether two records hold the same powers but for a maker's new name. @param {Rec} a @param {Rec} b */
const calledAlike = (a, b) => a.tier === b.tier && a.powerStructure.factions.length === b.powerStructure.factions.length
  && [a, b].some((s) => s.powerStructure.factions.some((/** @type {Rec} */ f, /** @type {number} */ i) => (f.formerNames ?? []).includes([a, b].find((x) => x !== s)?.powerStructure.factions[i].faction)));
/** @param {Walk} w @returns {Stood} */
const stoodOf = (w) => ({ s: w.s, edits: w.edits, theirs: w.theirs });

/**
 * ONE STEP TAKEN. @param {Walk} w written in place @param {Rec} step
 * @returns {{ ok: boolean, broken: string[] }} `ok` false: the door refused the step and nothing moved
 */
export function take(w, step) {
  const before = w.s;
  /** The walk's own book carried over a move of the record. @param {Rec} from @param {Rec} to */
  const carried = (from, to) => {
    w.marks = quarrelMarksCarried(w.marks, from, [{ town: { settlement: to } }]);
    // a marked conflict that stands no more in the form it had passed into is known by its first form again: what a crisis draws
    // later for the same two powers and issue as that passed form is another conflict
    w.hidden = w.hidden.map((h) => ({ ...h, c: sameOne(h.c, from, to) ?? sameOne(h.first, from, to) ?? h.first }));
    w.brought = w.brought.map((b) => ({ ...b, c: sameOne(b.c, from, to) ?? b.c }));
  };
  if (step.kind === 'hide' || step.kind === 'open') {
    const c = (before.conflicts ?? []).find((/** @type {Rec} */ x) => x.issue === step.issue && pairOf(x) === [...step.parties].sort().join('\u0000'));
    if (!c) return { ok: false, broken: [] };
    const at = new Set(addressesOf(before, c, step.field));
    const kept = readShareVeil(w.marks).deltas.filter((d) => !at.has(d.address)).map((d) => ({ address: d.address, hidden: d.hidden === true }));
    w.marks = withMarks(w.marks, step.kind === 'hide' ? [...kept, ...[...at].map((address) => ({ address, hidden: true }))] : kept);
    w.hidden = w.hidden.filter((h) => !(matterOf(h.c) === matterOf(c) && h.field === step.field));
    if (step.kind === 'hide') w.hidden.push({ c: wire(c), first: wire(c), field: step.field });
    // an opened conflict may stay shut where another mark of its maker's still hides it: only what is hidden is asked
    return { ok: true, broken: [...recordLaws(w), ...readerLaws(w)] };
  }
  if (step.kind === 'words') {
    const c = (before.conflicts ?? []).find((/** @type {Rec} */ x) => x.issue === step.issue && pairOf(x) === [...step.parties].sort().join('\u0000'));
    if (!c) return { ok: false, broken: [] };
    w.edits = [...new Set([...w.edits, idOf(c)])];
    w.theirs = [...w.theirs.filter((t) => matterOf(t.c) !== matterOf(c)), { c: wire(c), words: true }];
    w.marks0 = [];
    return { ok: true, broken: [...recordLaws(w), ...readerLaws(w)] };
  }
  if (step.kind === 'undo' || step.kind === 'redo') {
    const [from, to] = step.kind === 'undo' ? [w.past, w.future] : [w.future, w.past];
    const next = from.pop();
    if (!next) return { ok: false, broken: [] };
    to.push(stoodOf(w));
    Object.assign(w, next); // the record, and with it the words and what was its maker's then, as "Undo" lays them
    // a power's new name taken back, or given again: its hides go along by a road of their own, over every card it renamed (lastChange/takeBack.js)
    const renamed = calledAlike(before, next.s);
    if (renamed) w.marks = carryVeilAcrossRename(w.marks, before, next.s);
    carried(before, next.s);
    w.marks0 = [];
    return { ok: true, broken: [...recordLaws(w), ...readerLaws(w)].map((line) => line.replace(/^([a-d]):/, 'e ($1):')) };
  }
  const done = /** @type {any} */ (applyTownChange({ id: 'walk', settlement: before, dossier_edits: w.edits.map((id) => ({ part: `card:conflict:${id}` })) }, step.change));
  w.asked.all += 1;
  if (!done.ok) { w.asked.refused.push(`${step.kind}: ${done.code}`); return { ok: false, broken: [] }; }
  const after = wire(done.town.settlement);
  w.past.push(stoodOf(w)); w.future = []; w.s = after;
  if (step.kind === 'remove-institution') w.taken.push(step.change.name);
  if (step.kind === 'rename-powers') { w.named += 1; for (const [from, to] of step.change.renames) if (from === w.first) w.first = to; }
  carried(before, after);
  if (step.kind !== 'set-quarrel') {
    // the words' address goes with the card, as the save carries it; a crisis that ends takes along the power it brought, and with it a conflict of its maker's
    const moved = wordsMovedWith(before, [{ change: step.change, town: { settlement: after } }]);
    w.edits = w.edits.map((id) => (moved.get(`card:conflict:${id}`) ?? `card:conflict:${id}`).slice('card:conflict:'.length));
    const [had, has] = [powersOf(before), powersOf(after)];
    const ended = crisesOf(before).some((t) => !crisesOf(after).includes(t));
    w.theirs = w.theirs.map((t) => ({ ...t, c: calledNow(t.c, before, after) }))
      .filter((t) => !(ended && t.c.parties.some((/** @type {string} */ n) => had.has(n) && !has.has(n))));
  }
  // what a crisis that came brought: each conflict that stands after its step and is none of those that stood before it
  // and what the working drew when a crisis left from under others: it is of the crisis that came last of those that stand on
  const heldNow = crisesOf(after);
  if (step.kind === 'add-crisis' || (step.kind === 'remove-crisis' && heldNow.length && crisesOf(before).at(-1) !== step.change.type)) {
    const type = step.kind === 'add-crisis' ? step.change.type : heldNow[heldNow.length - 1];
    const stood = (before.conflicts ?? []).map((/** @type {Rec} */ c) => sameOne(c, before, after)).filter(Boolean).map(matterOf);
    // one that stood before, at some moment of this walk, and was no crisis's then, has come back: no crisis brought it
    for (const c of after.conflicts ?? []) if (!stood.includes(matterOf(c)) && !w.seen.has(matterOf(c)) && !w.brought.some((x) => matterOf(x.c) === matterOf(c))) w.brought.push({ c: wire(c), type });
  }
  if (step.kind === 'remove-quarrel' || step.kind === 'set-quarrel') {
    // a conflict given other powers is another: what stood at the old card goes as a deleted one's does (townPages/pairSave.js). A deleted conflict takes its marks along, as the deleting page takes them off the row; the walk's book lets go of it
    const gone = (before.conflicts ?? []).find((/** @type {Rec} */ c) => idOf(c) === step.change.id);
    if (gone) {
      const at = new Set(['stakes', null].flatMap((field) => addressesOf(before, gone, field)));
      w.marks = withMarks(w.marks, readShareVeil(w.marks).deltas.filter((d) => !at.has(d.address)).map((d) => ({ address: d.address, hidden: d.hidden === true })));
      w.hidden = w.hidden.filter((h) => matterOf(h.c) !== matterOf(gone));
      w.brought = w.brought.filter((b) => matterOf(b.c) !== matterOf(gone));
      const worded = w.edits.includes(idOf(gone));
      w.edits = w.edits.filter((id) => id !== idOf(gone));
      w.theirs = w.theirs.filter((t) => matterOf(t.c) !== matterOf(gone));
      const next = step.kind === 'set-quarrel' ? (after.conflicts ?? []).find((/** @type {Rec} */ c) => !(before.conflicts ?? []).some((/** @type {Rec} */ x) => matterOf(x) === matterOf(c))) : null;
      if (next) { w.theirs.push({ c: wire(next), words: worded }); if (worded) w.edits.push(idOf(next)); }
    }
    w.marks0 = [];
  }
  for (const c of after.conflicts ?? []) if (!w.brought.some((x) => matterOf(x.c) === matterOf(c))) w.seen.add(matterOf(c));
  const broken = [...recordLaws(w), ...readerLaws(w)];
  // a crisis that is gone has been asked of what it brought: the book lets go of it, for another conflict may come to the same two powers and issue
  w.brought = w.brought.filter((b) => crisesOf(after).includes(b.type));
  // c: with the same powers, the same ruler, the same size and the same crises as at an earlier moment, and nothing since but crises and
  // rulers coming and going, the conflicts no crisis brought are the ones that stood then
  if (['add-crisis', 'remove-crisis', 'choose-ruler', 'choose-first'].includes(step.kind)) {
    const then = w.marks0.find((m) => m.sig === sigOf(after));
    if (then && JSON.stringify(then.base) !== JSON.stringify(baseOf(w))) broken.push(`c: the same powers, ruler and crises as before, and other conflicts: had ${JSON.stringify(then.base.map((m) => plain(m)))}, has ${JSON.stringify(baseOf(w).map((m) => plain(m)))}`);
  } else w.marks0 = [];
  if (!w.marks0.some((m) => m.sig === sigOf(after))) w.marks0.push({ sig: sigOf(after), base: baseOf(w) });
  return { ok: true, broken };
}

/**
 * A CHAIN WALKED from a settlement, by a seed. @param {Rec} settlement @param {string} seed @param {number} length
 * @returns {{ steps: Rec[], broken: string[], asked: Walk['asked'], sizes: string[] }} the steps taken, up to and with the first that broke a law;
 *   what the door was asked and refused; and the sizes the settlement was made
 */
export function walked(settlement, seed, length) {
  const draw = drawsOf(seed);
  const w = walkOf(settlement);
  w.marks0.push({ sig: sigOf(w.s), base: baseOf(w) });
  /** @type {Rec[]} */
  const steps = [];
  for (let tries = 0; steps.length < length && tries < length * 4; tries += 1) {
    const step = nextStep(w, draw);
    const done = take(w, step);
    if (!done.ok) continue;
    steps.push(step);
    if (done.broken.length) return { steps, broken: done.broken, asked: w.asked, sizes: sizesOf(steps) };
  }
  return { steps, broken: [], asked: w.asked, sizes: sizesOf(steps) };
}
const sizesOf = (/** @type {Rec[]} */ steps) => steps.flatMap((step) => (step.kind === 'change-place' ? [String(step.change.size)] : []));

/** The same steps taken again from the settlement, some left out: the laws broken at the last step, or null where a step is refused. */
export function replayed(/** @type {Rec} */ settlement, /** @type {Rec[]} */ steps) {
  const w = walkOf(settlement);
  w.marks0.push({ sig: sigOf(w.s), base: baseOf(w) });
  let broken = /** @type {string[]} */ ([]);
  for (const step of steps) { const done = take(w, step); if (!done.ok) return null; broken = done.broken; if (broken.length && step !== steps.at(-1)) return null; }
  return broken;
}
/** The shortest chain that still breaks the same law, by leaving steps out one at a time. @param {Rec} settlement @param {Rec[]} steps @param {string} law */
export function shortest(settlement, steps, law) {
  let chain = steps;
  for (let again = true; again;) {
    again = false;
    for (let i = 0; i < chain.length - 1; i += 1) {
      const less = [...chain.slice(0, i), ...chain.slice(i + 1)];
      const broken = replayed(settlement, less);
      if (broken?.some((line) => line.startsWith(law))) { chain = less; again = true; break; }
    }
  }
  return chain;
}
/** A step as one short line. @param {Rec} step */
export const told = (step) => (step.change ? `${step.kind} ${JSON.stringify(Object.fromEntries(Object.entries(step.change).filter(([k]) => k !== 'kind')))}` : `${step.kind}${step.issue ? ` ${step.field ?? 'card'}: ${step.parties.join(' v ')}: ${step.issue}` : ''}`);
