/**
 * domain/townEdit/peaceEnds.js: PEACE ENDS A CONFLICT (the owner's word of 2026-12-25: a conflict between two powers stems from people at
 * odds in them). Where a maker's step changes or removes ties so that no two people stand at odds across the two powers any more, and
 * two did before the step, the conflict ends: its note between the two powers is taken back first (factionDynamics.js :: withoutQuarrel),
 * it leaves both its homes, and the goals that spoke of it are dealt again as when a maker gives a conflict other powers (setQuarrel.js).
 *
 * NEVER ENDED: a conflict the maker wrote words on; one that had no two people at odds before the step (a conflict the maker chose between
 * powers whose people are not at odds, people made anew); one whose people at odds the step took away (a person removed or ousted: it
 * passes to the next pair at odds, else to the next in rank, by people/pointPeople.js alone); one whose people changed sides while their
 * tie stands. A settlement with no seed deals no goal, so nothing ends there.
 *
 * AND NEVER WHERE THE END ITSELF WOULD SET TWO AT ODDS AGAIN: the places read the conflicts, so they are laid once more without the conflict,
 * and it ends only if nobody stands at odds across its two powers by those places either.
 *
 * Asked once by placesAnew.js, after the places are laid and before a crisis is weighed. Draw-free but for the goals, which are dealt on a
 * stream of the step's own.
 * @enforced-by tests/domain/townEdit/peaceEnds.test.js
 */
import { createPRNG } from '../../kernel/prng.js';
import { withoutQuarrel } from '../../generators/factionDynamics.js';
import { CARD_KINDS } from '../display/cardKinds.js';
import { oddsOfTie, pairsAtOdds, partiesOf } from '../people/pointPeople.js';
import { goalsOfQuarrelGone } from './setQuarrel.js';

/** @typedef {import('./setQuarrel.js').Rec} Rec */
/** @typedef {import('./delta.js').DeltaLine} DeltaLine */

const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
/** A conflict's card id, as its page prints it. @param {Rec} c @returns {string} */
export const quarrelIdOf = (c) => String(CARD_KINDS.conflict.idOf(c));
/** The conflicts of a record, each once, from both homes. @param {Rec} s @returns {Rec[]} */
const quarrelsOf = (s) => {
  const seen = new Set();
  return [...list(s?.conflicts), ...list(s?.powerStructure?.conflicts)].filter((c) => { const id = quarrelIdOf(c); if (seen.has(id)) return false; seen.add(id); return true; });
};

/** The conflicts the maker wrote words on, by their card's id, from the saved row. @param {Rec | null | undefined} row @returns {Set<string>} */
export const wordedQuarrelsOf = (row) => new Set(list(row?.dossier_edits).flatMap((e) => /^card:conflict:(.+)$/.exec(String(e.part ?? ''))?.[1] ?? []));

/**
 * THE CONFLICTS THAT END IN PEACE at a step: of those that stood before it and stand after it, the ones where two people stood at odds
 * across the two powers before, nobody does now, everybody who stood at odds is still there, and two of them have no tie at odds left.
 * @param {Rec} before the record at the step's start @param {Rec} s the record the step leaves, its places laid
 * @param {{ worded?: ReadonlySet<string> }} [opts] `worded`: the conflicts the maker wrote words on, by id
 * @returns {Rec[]}
 */
export function conflictsAtPeace(before, s, { worded = new Set() } = {}) {
  const stood = new Set(quarrelsOf(before).map(quarrelIdOf));
  const here = new Set(list(s?.npcs).filter((p) => p.id != null && p.ousted !== true).map((p) => String(p.id)));
  const atOdds = (/** @type {unknown} */ x, /** @type {unknown} */ y) => list(s?.relationships).some((t) => oddsOfTie(t) !== null
    && ((String(t.from) === String(x) && String(t.to) === String(y)) || (String(t.from) === String(y) && String(t.to) === String(x))));
  return quarrelsOf(s).filter((c) => {
    const parties = partiesOf(c);
    if (!parties || !stood.has(quarrelIdOf(c)) || worded.has(quarrelIdOf(c))) return false;
    const was = pairsAtOdds(before?.npcs, before?.relationships, parties[0], parties[1]);
    if (!was.length || pairsAtOdds(s?.npcs, s?.relationships, parties[0], parties[1]).length) return false;
    if (was.some((pair) => !here.has(String(pair.a.id)) || !here.has(String(pair.b.id)))) return false;
    return was.some((pair) => !atOdds(pair.a.id, pair.b.id));
  });
}

/**
 * One conflict taken out of the record: the note between the two powers first, then both homes, then the goals that spoke of it.
 * @param {Rec} s written: its lists are new lists, its people must be copies @param {Rec} quarrel @param {string} seed @param {string} stream the step's word
 */
function takeOut(s, quarrel, seed, stream) {
  const gone = (/** @type {Rec} */ c) => quarrelIdOf(c) === quarrelIdOf(quarrel);
  const stand = quarrelsOf(s).filter((c) => !gone(c));
  if (s.powerStructure) s.powerStructure = withoutQuarrel(s.powerStructure, quarrel, stand);
  if (Array.isArray(s.conflicts)) s.conflicts = s.conflicts.filter((/** @type {Rec} */ c) => !c || typeof c !== 'object' || !gone(c));
  if (Array.isArray(s.powerStructure?.conflicts)) s.powerStructure = { ...s.powerStructure, conflicts: s.powerStructure.conflicts.filter((/** @type {Rec} */ c) => !c || typeof c !== 'object' || !gone(c)) };
  goalsOfQuarrelGone(s, quarrel, createPRNG(seed).fork('town-edit').fork('peace').fork(stream).fork(quarrelIdOf(quarrel)));
}

/**
 * THE CONFLICTS AT PEACE TAKEN OUT, each on its own: the conflict goes, the places (which read the conflicts) are laid once more without it, and
 * only if nobody stands at odds across its two powers by those places either does it end. Where the places laid without it set two people at
 * odds across its powers again, it stands as it stood. No loop: each conflict is asked once.
 * @param {Rec} before the record at the step's start @param {Rec} s the record the step leaves, its places laid; written where a conflict ends
 * @param {{ worded?: ReadonlySet<string>, stream?: string, settle: (town: Rec) => ReadonlySet<string> }} opts `stream`: the step's word; `settle`: lays the
 *   places of a record anew, writes its ties, and answers whose place moved
 * @returns {{ ended: Rec[], places: Set<string> }} the conflicts that ended, and whose place moved with them
 */
export function endAtPeace(before, s, { worded = new Set(), stream = '', settle }) {
  const seed = String(s?._seed ?? s?.id ?? '');
  /** @type {Rec[]} */
  const ended = [];
  /** @type {Set<string>} */
  const places = new Set();
  if (seed === '') return { ended, places };
  for (const quarrel of conflictsAtPeace(before, s, { worded })) {
    /** @type {Rec} */
    const trial = { ...s, npcs: list(s.npcs).map((p) => ({ ...p })) };
    takeOut(trial, quarrel, seed, stream);
    const moved = settle(trial);
    const [a, b] = /** @type {[string, string]} */ (partiesOf(quarrel));
    if (pairsAtOdds(trial.npcs, trial.relationships, a, b).length) continue;
    Object.assign(s, trial);
    ended.push(quarrel);
    for (const id of moved) places.add(id);
  }
  return { ended, places };
}

/**
 * The door's lines for the conflicts a step's end took out in peace. @param {Rec} ended the record the step left @param {Rec} placed the record at the step's end
 * @returns {DeltaLine[]}
 */
export function peaceLines(ended, placed) {
  const stands = new Set(quarrelsOf(placed).map(quarrelIdOf));
  const gone = quarrelsOf(ended).map(quarrelIdOf).filter((id) => !stands.has(id));
  if (!gone.length) return [];
  /** @type {DeltaLine[]} */
  const lines = gone.map((id) => ({ op: 'remove', thing: { kind: 'quarrel', id }, cause: 'peace_made' }));
  if (Array.isArray(ended?.conflicts)) lines.push({ op: 'change', thing: { kind: 'part', name: 'conflicts' }, cause: 'peace_made' });
  if (Array.isArray(ended?.powerStructure?.conflicts)) lines.push({ op: 'change', thing: { kind: 'part', name: 'powerStructure' }, field: 'conflicts', cause: 'peace_made' });
  return lines;
}
