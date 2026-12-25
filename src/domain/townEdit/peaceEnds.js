/**
 * domain/townEdit/peaceEnds.js: PEACE ENDS A CONFLICT (the owner's word of 2026-12-25: a conflict between two powers stems from people at
 * odds in them). Where a maker's step changes or removes ties so that no two people stand at odds across the two powers any more, and
 * two did before the step, the conflict ends: its note between the two powers is taken back first, it leaves both its homes, and the
 * goals that spoke of it are dealt again as when a maker gives a conflict other powers (setQuarrel.js :: quarrelGone).
 *
 * NEVER ENDED: a conflict whose two powers or whose cause the maker chose (setQuarrel.js :: isMakersQuarrel), or one the maker wrote words
 * on; one that had no two people at odds before the step (people made anew); one whose people at odds the step took away (a person removed
 * or ousted: it passes to the next pair at odds, else to the next in rank, by people/pointPeople.js alone); one whose people changed sides
 * while their tie stands. A settlement with no seed deals no goal, so nothing ends there.
 *
 * AND THERE IT STOPS: the places read the conflicts, so they are laid once more without the conflict, and no further. Where those places set
 * two other people at odds across its two powers, the conflict has ended all the same: a birth too leaves powers with people at odds and
 * no conflict between them. A goal in a maker's own words that still names it is told to the maker (`left`).
 *
 * Asked once by placesAnew.js, after the places are laid and before a crisis is weighed. Draw-free but for the goals, which are dealt on a
 * stream of the step's own.
 * @enforced-by tests/domain/townEdit/peaceEnds.test.js
 */
import { createPRNG } from '../../kernel/prng.js';
import { CARD_KINDS } from '../display/cardKinds.js';
import { pairsAtOdds, partiesOf, peaceMadeIn } from '../people/pointPeople.js';
import { goalOfQuarrelGone, isMakersQuarrel, quarrelGone } from './setQuarrel.js';

export { goalOfQuarrelGone };

/** @typedef {import('./setQuarrel.js').Rec} Rec */
/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {import('./delta.js').LeftLine} LeftLine */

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
 * THE CONFLICTS THAT END IN PEACE at a step: of those that stood before it and stand after it, the ones where peace was made
 * (people/pointPeople.js :: peaceMadeIn) and nobody stands at odds across the two powers at the step's end.
 * @param {Rec} before the record at the step's start @param {Rec} s the record the step leaves, its places laid
 * @param {{ worded?: ReadonlySet<string> }} [opts] `worded`: the conflicts the maker wrote words on, by id
 * @returns {Rec[]}
 */
export function conflictsAtPeace(before, s, { worded = new Set() } = {}) {
  const stood = new Set(quarrelsOf(before).map(quarrelIdOf));
  const makers = isMakersQuarrel(s);
  return quarrelsOf(s).filter((c) => {
    const parties = partiesOf(c);
    if (!parties || !stood.has(quarrelIdOf(c)) || worded.has(quarrelIdOf(c)) || makers(c)) return false;
    return peaceMadeIn(before, s, c) && !pairsAtOdds(s?.npcs, s?.relationships, parties[0], parties[1]).length;
  });
}

/** A goal in a maker's own words that names a conflict which ended by itself: told as gone, never as removed (copy/townPages.js). */
export const WORDS_NAME_ENDED = 'words_name_ended';

/**
 * One conflict taken out of the record (setQuarrel.js :: quarrelGone: the note between the two powers first, then both homes, then the
 * goals that spoke of it), on a stream of the step's own.
 * @param {Rec} s written: its lists are new lists, its people must be copies @param {Rec} quarrel @param {string} seed @param {string} stream the step's word
 * @returns {LeftLine[]} what its going leaves for the maker
 */
function takeOut(s, quarrel, seed, stream) {
  const { left } = quarrelGone(s, quarrel, createPRNG(seed).fork('town-edit').fork('peace').fork(stream).fork(quarrelIdOf(quarrel)));
  return left.map((line) => (line.cause === 'words_name_gone' ? { ...line, cause: WORDS_NAME_ENDED } : line));
}

/**
 * THE CONFLICTS AT PEACE TAKEN OUT, each on its own: the conflict goes, and the places (which read the conflicts) are laid once more
 * without it. There it stops: whoever those places set at odds, the conflict has ended. No loop: each conflict is asked once.
 * @param {Rec} before the record at the step's start @param {Rec} s the record the step leaves, its places laid; written where a conflict ends
 * @param {{ worded?: ReadonlySet<string>, stream?: string, settle: (town: Rec) => ReadonlySet<string> }} opts `stream`: the step's word; `settle`: lays the
 *   places of a record anew, writes its ties, and answers whose place moved
 * @returns {{ ended: Rec[], places: Set<string>, left: LeftLine[] }} the conflicts that ended, whose place moved with them, and what their
 *   going leaves for the maker, each line once
 */
export function endAtPeace(before, s, { worded = new Set(), stream = '', settle }) {
  const seed = String(s?._seed ?? s?.id ?? '');
  /** @type {Rec[]} */
  const ended = [];
  /** @type {Set<string>} */
  const places = new Set();
  /** @type {Map<string, LeftLine>} */
  const left = new Map();
  if (seed === '') return { ended, places, left: [] };
  for (const quarrel of conflictsAtPeace(before, s, { worded })) {
    /** @type {Rec} */
    const trial = { ...s, npcs: list(s.npcs).map((p) => ({ ...p })) };
    for (const line of takeOut(trial, quarrel, seed, stream)) left.set(JSON.stringify([line.thing, line.cause]), line);
    const moved = settle(trial);
    Object.assign(s, trial);
    ended.push(quarrel);
    for (const id of moved) places.add(id);
  }
  return { ended, places, left: [...left.values()] };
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
