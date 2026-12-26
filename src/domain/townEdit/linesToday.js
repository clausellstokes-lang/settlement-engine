/**
 * domain/townEdit/linesToday.js: WHAT A BIRTH ASKS ONCE IS ASKED AGAIN AT A STEP'S END (round 2, the lane "after", classes 1 to 3). The door asks
 * it last, whatever the step was, on the finished people, powers, ties and crises (door.js).
 *
 * A person's place in the order, their limit and their wants are read from who rules, how rich and how large the place is, how the powers stand
 * to each other and what a house lacks; a trouble's hooks from the road, the houses and the crises. A change moves those facts. So each such line
 * is asked whether the settlement as it stands still gives it, by the birth's own functions:
 *   place, limit   generators/npcStructure.js :: cardLinesOf, and dealt by `cardLinesDealt`
 *   wants          generators/people/goals.js :: familyCandidates, by family, kind and target; dealt by wordsAnew.js :: goalsAnew
 *   hooks          the row's own declaration (generators/history/troubleHooksOf.js :: troubleHooksToday)
 * What it still gives stays letter for letter; only the line it refuses is dealt again.
 *
 * WHAT THE LINE WAS IS REMEMBERED (`townPlaces.lines`, one entry a line, which no reader is given): once the settlement gives it again, it is said
 * again, so a change taken back leaves the settlement as it was. A line another part of a step dealt (a crisis's want) comes back likewise when
 * that one no longer stands.
 *
 * WHAT A MAKER WROTE OR CHOSE IS NEVER TOUCHED: it stands under the card's own mark (`people/chosenLines.js`), one left empty by hand among them, and so
 * does a place or a limit that no list has, today's or an older one. A chosen line that went because it named what is gone is remembered with its
 * mark, and has it again when it comes back. A remembered line follows the names (`rememberedByTodaysNames`). Pure in the record: the settlement handed in is not written; the same record where nothing moves.
 * @enforced-by tests/domain/coherence/round2After.test.js
 */
import { createPRNG } from '../../kernel/prng.js';
import { sameJson } from '../../kernel/sameJson.js';
import { cardLinesDealt, cardLinesOf, holdsTheSeatNow, isListedCardLine } from '../../generators/npcStructure.js';
import { troubleHooksToday } from '../../generators/history/troubleHooksOf.js';
import { FIRST_OF_A_TRADE_LINES, cardPlaceShown, cardRowShown } from '../people/cardPlaceShown.js';
import { dealtOverTheRefused, wantsStandOn, wantOf, withWant } from '../../generators/people/wantsStand.js';
import { factsOf } from '../facts/factsOf.js';
import { houseFill } from '../../generators/people/goals.js';
import { applyFactionRenameToSettlement, applyNpcRenameToSettlement } from '../factionRename.js';
import { isChosen, markAgain } from '../people/chosenLines.js';
import { getEditRecord } from '../userEdits.js';
import { goalsAnew } from './wordsAnew.js';

/** @typedef {Record<string, any>} Rec */
/** @typedef {'position' | 'limit' | 'short' | 'long'} Part */
/** @typedef {{ id: string, part: Part | 'trouble', was: any, mine?: true, mark?: any }} Remembered `mine`: what stands instead was dealt because the settlement gave the line no more, by this pass or by another part of the step; `mark`: its maker chose it */

const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const same = (/** @type {unknown} */ a, /** @type {unknown} */ b) => sameJson(a ?? null, b ?? null);
const text = (/** @type {unknown} */ v) => (typeof v === 'string' ? v : '');
/** Where a part stands on the card, and so its mark: one want alone, never the two as one. @type {Readonly<Record<Part, string>>} */
const PATH_OF = Object.freeze({ position: 'structuralPosition', limit: 'activeConstraint', short: 'goal.short', long: 'goal.long' });

/** A part of a card, whole: what is put back when it stands again. @param {Rec} card @param {Part} part @returns {any} */
function valueOf(card, part) {
  if (part === 'position') return card.structuralPosition === undefined ? null : { line: card.structuralPosition, condition: card.settlementCondition ?? null };
  if (part === 'limit') return card.activeConstraint === undefined ? null : { line: card.activeConstraint, condition: card.settlementCondition ?? null };
  return wantOf(card, part);
}

/** The three fields of a card's post, in the order and at the place a birth writes them. @param {Rec} card @returns {Rec} */
function asBorn(card) {
  const post = ['structuralPosition', 'activeConstraint', 'settlementCondition'].filter((key) => card[key] !== undefined).map((key) => [key, card[key]]);
  const rest = Object.entries(card).filter(([key]) => !['structuralPosition', 'activeConstraint', 'settlementCondition'].includes(key));
  const at = rest.findIndex(([key]) => key === 'structuralRank');
  return Object.fromEntries(at < 0 ? [...rest, ...post] : [...rest.slice(0, at), ...post, ...rest.slice(at)]);
}

/** The card with a part laid on it. @param {Rec} card @param {Part} part @param {any} was @param {boolean} [ownLimit] the limit is its maker's @returns {Rec} */
function withPart(card, part, was, ownLimit = false) {
  if (part === 'position' || part === 'limit') {
    const next = { ...card };
    const field = part === 'position' ? 'structuralPosition' : 'activeConstraint';
    if (was) { next[field] = was.line; if (was.condition) next.settlementCondition = was.condition; } else delete next[field];
    if (part === 'position' && !was && card.activeConstraint !== undefined && !ownLimit) delete next.activeConstraint; // a limit goes with its place
    // the condition the two are read from goes with the last of them
    if (next.structuralPosition === undefined && next.activeConstraint === undefined) delete next.settlementCondition;
    return asBorn(next);
  }
  return withWant(card, part, was);
}

/** Whether a part is its maker's: marked on the card, or a place or a limit in words that no list has. @param {Rec} card @param {Part} part */
function isOwn(card, part) {
  if (isChosen(card, PATH_OF[part])) return true;
  const line = part === 'position' || part === 'limit' ? text(card[PATH_OF[part]]) : '';
  return !!line && !isListedCardLine(part === 'position' ? 'position' : 'constraint', line);
}

/** The card with a line it had back on it, and the mark that line had. @param {Rec} card @param {Part} part @param {Remembered} held @param {boolean} ownLimit @returns {Rec} */
function withPartBack(card, part, held, ownLimit) {
  const next = { ...withPart(card, part, held.was, ownLimit) };
  if (held.mark) markAgain(next, PATH_OF[part], held.mark);
  return next;
}

/** Does the settlement still give this part of the card? @param {Rec} s @param {any} facts @param {ReturnType<typeof wantsStandOn>} wantStands */
const asker = (s, facts, wantStands) => {
  /** @type {Map<Rec, ReturnType<typeof cardLinesOf>>} */
  const given = new Map();
  const linesOf = (/** @type {Rec} */ card) => { if (!given.has(card)) given.set(card, cardLinesOf(card, s, facts())); return given.get(card) ?? null; };
  return (/** @type {Rec} */ card, /** @type {Part} */ part, /** @type {any} */ value, remembered = false) => {
    if (part === 'short' || part === 'long') return !value || wantStands(card, part, value, remembered);
    // nobody but the holder of the seat is owed a line: the birth gives it to its first few
    if (!value) return part === 'limit' ? true : !holdsTheSeatNow(card, s);
    const lines = linesOf(card);
    if (!lines) return false;
    if (part === 'limit') return lines.constraints.includes(value.line);
    if (lines.positions.includes(value.line)) return true;
    // the line that stands in for one the rest of the record denies (people/cardPlaceShown.js)
    const shown = lines.positions.map((line) => cardPlaceShown({ ...card, structuralPosition: line, _userEdits: null }, s));
    return shown.includes(value.line) || (FIRST_OF_A_TRADE_LINES.includes(value.line) && shown.some((line) => FIRST_OF_A_TRADE_LINES.includes(line)));
  };
};

/** The lines of a person's place and limit dealt anew where the settlement refuses them. @param {Rec} s @param {Map<string, Set<Part>>} refused by id @param {any} facts @returns {Rec[]} */
function placesDealt(s, refused, facts) {
  const said = { position: new Set(), constraint: new Set() };
  for (const card of s.npcs) {
    const parts = refused.get(String(card.id));
    if (card.structuralPosition && !parts?.has('position')) said.position.add(card.structuralPosition);
    if (card.activeConstraint && !parts?.has('limit')) said.constraint.add(card.activeConstraint);
  }
  return s.npcs.map((/** @type {Rec} */ card) => {
    const parts = refused.get(String(card.id));
    if (!parts?.has('position') && !parts?.has('limit')) return card;
    const dealt = cardLinesDealt(card, s, facts(), said);
    /** @type {Rec} */ let next = card;
    for (const part of /** @type {const} */ (['position', 'limit'])) {
      // one who had no line at all, and holds the seat now, takes both as at a birth
      if (!parts.has(part) && (part === 'position' || isOwn(card, part) || card.structuralPosition !== undefined || card.activeConstraint !== undefined)) continue;
      const line = part === 'position' ? dealt.structuralPosition : dealt.activeConstraint;
      next = withPart(next, part, line === undefined ? null : { line, condition: dealt.settlementCondition }, isOwn(card, 'limit'));
    }
    const placed = next.structuralPosition ? cardPlaceShown(next, s, said.position) : null;
    if (placed) said.position.add(placed);
    if (placed && placed !== next.structuralPosition) next = { ...next, structuralPosition: placed };
    const limit = parts.has('limit') && next.activeConstraint ? cardRowShown(next, s).limit : next.activeConstraint; // the first of a trade has no limit of a smaller house
    return limit && limit !== next.activeConstraint ? { ...next, activeConstraint: limit } : next;
  });
}

/** All that these lines are read from, a new name and new words apart: a step that moved none of it asks nobody. @param {Rec} s */
const readsOf = (s) => [
  s?.tier, s?.population, s?.config, s?.economicState, [s?.stress].flat().map((e) => e?.type ?? null), list(s?.institutions).map((i) => [i.name, i.status]),
  list(s?.npcs).map((p) => [p.id, p.memberships, p.institution?.key ?? null, p.allegiance, p.ousted]), list(s?.relationships).map((t) => [t.id, t.from, t.to, t.type, t.strength, t.covert]),
  list(s?.conflicts).map((c) => [c.parties, c.issue]), list(s?.powerStructure?.factionRelationships).map((r) => [r.pair, r.type]),
  list(s?.powerStructure?.factions).map((f) => [f.faction, f.power, f.isGoverning, f.hidden]), s?.powerStructure?.seat?.way, s?.powerStructure?.seat?.vacant,
  s?.powerStructure?.criminalCaptureState, s?.powerStructure?.publicLegitimacy, s?.isolationSupport,
];

/** The names that stood before and stand no more: a line that says one of them by its words, or a want aimed at a power that left the list, is not said again. @param {Rec} before @param {Rec} s @returns {(value: any) => boolean} */
function namesNobody(before, s) {
  const namesOf = (/** @type {Rec} */ r) => [...list(r?.npcs).map((p) => p.name), ...list(r?.institutions).flatMap((i) => [i.name, houseFill(i.name)]), ...list(r?.powerStructure?.factions).map((f) => f.faction)].filter(Boolean).map(String);
  const now = new Set(namesOf(s));
  const gone = namesOf(before).filter((name) => !now.has(name)).map((name) => name.toLowerCase());
  const powers = new Set(list(s?.powerStructure?.factions).map((f) => String(f.faction)));
  return (value) => {
    const [line, aim] = [text(value?.line).toLowerCase(), value?.intent?.target];
    return (aim?.kind === 'power' && !powers.has(String(aim.id))) || (!!line && gone.some((name) => line.includes(name)));
  };
}

/**
 * WHAT IS REMEMBERED GOES BY TODAY'S NAMES: a person or a power that this step renamed is renamed in every remembered line, in what it is aimed at and in
 * its mark, by the site's own rename. A step that renames moves nothing else of them, so a line comes back under the name that stands.
 * @param {Remembered[]} lines @param {Rec} before the record at the step's start, its powers by the names of its end @param {Rec} after
 * @param {ReadonlyArray<ReadonlyArray<string>>} renamed the powers renamed, each as it was and as it is @returns {Remembered[]}
 */
function rememberedByTodaysNames(lines, before, after, renamed) {
  const now = new Map(list(after.npcs).map((p) => [String(p.id), String(p.name)]));
  const people = list(before?.npcs).filter((p) => p.name && now.has(String(p.id)) && now.get(String(p.id)) !== p.name);
  if (!lines.length || (!people.length && !renamed.length)) return lines;
  const next = structuredClone(lines);
  const cards = next.filter((m) => m.part !== 'trouble' && m.was).map((m) => {
    const part = /** @type {Part} */ (m.part);
    const mark = m.mark ? { _userEdits: { [PATH_OF[part]]: m.mark } } : {};
    return { m, part, card: /** @type {Rec} */ (part === 'short' || part === 'long' ? { id: m.id, goal: { [part]: m.was.line, intent: { [part]: m.was.intent } }, ...mark } : { id: m.id, [PATH_OF[part]]: m.was.line, ...mark }) };
  });
  const troubles = next.filter((m) => m.part === 'trouble' && Array.isArray(m.was)).map((m) => ({ type: m.id, plotHooks: m.was }));
  const stand = { npcs: cards.map(({ card }) => card), history: { currentTensions: troubles } };
  const others = after.npcs.map((/** @type {Rec} */ p) => ({ ...p }));
  for (const { id, name } of people) {
    const it = others.find((/** @type {Rec} */ p) => String(p.id) === String(id));
    it.name = name;
    applyNpcRenameToSettlement({ ...stand, npcs: [...stand.npcs, { id, name }] }, name, /** @type {string} */ (now.get(String(id))), { ...after, npcs: others });
    it.name = now.get(String(id));
  }
  for (const [was, is] of renamed) applyFactionRenameToSettlement(stand, was, is);
  for (const { m, part, card } of cards) {
    const want = part === 'short' || part === 'long';
    m.was = { ...m.was, line: want ? card.goal[part] : card[PATH_OF[part]], ...(want ? { intent: card.goal.intent[part] } : {}) };
    if (m.mark) m.mark = card._userEdits[PATH_OF[part]];
  }
  return next;
}

/**
 * @template {Rec} T @param {Rec} before the record at the step's start @param {T} after the record the step leaves, everything else of it settled
 * @param {{ change?: Rec | null, renamed?: ReadonlyArray<ReadonlyArray<string>> | null }} [opts] the step itself, and the powers it renamed
 * @returns {T} the record with every such line as the settlement gives it today
 */
export function linesToday(before, after, { change = null, renamed = null } = {}) {
  const seed = after?._seed ?? after?.id;
  if (!Array.isArray(after?.npcs) || seed == null || seed === '') return after;
  /** the one whose page the maker pressed: what the step moved of them is the maker's doing */ const pressed = change?.kind === 'set-person-attribute' ? String(change.id) : null;
  const moved = !same(readsOf(before), readsOf(after));
  const remembered = rememberedByTodaysNames(/** @type {Remembered[]} */ (list(after.townPlaces?.lines)), before, after, renamed ?? []);
  if (!moved && !pressed && same(remembered, list(after.townPlaces?.lines))) return after;
  const s = /** @type {Rec} */ ({ ...after });
  const { lines: _lines, ...places } = after.townPlaces ?? {};
  const here = new Set(after.npcs.map((/** @type {Rec} */ p) => String(p.id)));
  s.townPlaces = { ...places };

  /** @type {ReturnType<typeof factsOf> | null} */ let known = null;
  const facts = () => (known ??= factsOf(/** @type {any} */ (s)));
  const wasPeople = new Map(list(before?.npcs).map((p) => [String(p.id), p]));
  const memory = new Map(remembered.filter((m) => m.part === 'trouble' || here.has(m.id)).map((m) => [`${m.part} ${m.id}`, /** @type {Remembered} */ (m)]));
  const stream = createPRNG(String(seed)).fork('town-edit').fork('lines-today').fork(String(change?.kind ?? ''));

  const saysGone = namesNobody(before, s);
  const suppliedAnew = !same([before?.economicState, before?.conflicts, before?.isolationSupport], [s.economicState, s.conflicts, s.isolationSupport]);
  // the wants read who stands where, so they are asked on the same record; the lines of the place are dealt first and read no want
  for (const parts of /** @type {ReadonlyArray<readonly Part[]>} */ ([['position', 'limit'], ['short', 'long']])) {
    const stands = asker(s, facts, wantsStandOn(s, suppliedAnew ? before : null));
    /** @type {Map<string, Set<Part>>} */ const refused = new Map();
    s.npcs = s.npcs.map((/** @type {Rec} */ card) => {
      const id = String(card.id);
      const old = wasPeople.get(id);
      /** @type {Rec} */ let next = card;
      for (const part of parts) {
        const key = `${part} ${id}`;
        if (isOwn(card, part) || (pressed === id && old && !same(valueOf(old, part), valueOf(card, part)))) { memory.delete(key); continue; }
        if (!moved) continue;
        // a limit goes with its place: one who had neither before they held the seat has neither again
        if (part === 'limit' && card.structuralPosition !== undefined && next.structuralPosition === undefined) { memory.delete(key); continue; }
        const now = valueOf(card, part);
        const held = memory.get(key);
        // what another part of the step dealt in this one's place
        const stood = old && !same(valueOf(old, part), now) ? valueOf(old, part) : undefined;
        if (held?.mine && stood !== undefined) { const { mine: _mine, ...rest } = held; memory.set(key, rest); }
        const first = memory.get(key);
        const ok = stands(card, part, now);
        // the line there was comes back: where this pass had put another in its place, where what stands is refused, and where the step itself wrote
        // the card anew though the old line still holds (a want of a crisis alone stands before it)
        const wrote = stood !== undefined && now?.intent?.family !== 'CRISIS';
        const mark = stood !== undefined && isChosen(/** @type {Rec} */ (old), PATH_OF[part]) ? getEditRecord(/** @type {Rec} */ (old), PATH_OF[part]) : null;
        const last = first ?? (stood === undefined ? null : /** @type {Remembered} */ ({ id, part, was: stood, ...(now?.intent?.family !== 'CRISIS' && (saysGone(stood) || !stands(card, part, stood)) ? { mine: true } : {}), ...(mark ? { mark } : {}) }));
        if ((first?.mine || !ok || wrote) && last && !saysGone(last.was) && stands(card, part, last.was, true)) { next = withPartBack(next, part, last, isOwn(card, 'limit')); memory.delete(key); continue; }
        if (!first && last) memory.set(key, last);
        if (ok) continue;
        refused.set(id, (refused.get(id) ?? new Set()).add(part));
        memory.set(key, { ...(memory.get(key) ?? { id, part, was: now }), mine: true });
      }
      return next;
    });
    if (!refused.size) continue;
    if (parts[0] === 'position') s.npcs = placesDealt(s, refused, facts);
    else dealtOverTheRefused(s, /** @type {any} */ (refused), stream.fork('wants'), (scratch, open, fork) => { goalsAnew(scratch, (p, part) => open.has(String(p.id)) && !!refused.get(String(p.id))?.has(part), fork); });
  }
  if (moved) troublesToday(s, facts, memory);

  // a person taken out by hand is named nowhere again, not even in what is remembered of the others
  const leaver = change?.kind === 'remove-person' ? wasPeople.get(String(change.id)) : null;
  if (leaver) for (const [key, m] of memory) { const said = JSON.stringify(m.was ?? null); if (said.includes(String(leaver.id)) || said.includes(String(leaver.name))) memory.delete(key); }

  // a line that came to be what it was before needs no memory
  const byId = new Map(s.npcs.map((/** @type {Rec} */ p) => [String(p.id), p]));
  const kept = [...memory.values()].filter((m) => m.part === 'trouble' || !same(valueOf(/** @type {Rec} */ (byId.get(m.id)), m.part), m.was));
  if (kept.length) s.townPlaces.lines = kept;
  if (!Object.keys(s.townPlaces).length) delete s.townPlaces;
  if (s.npcs.every((/** @type {Rec} */ p, /** @type {number} */ i) => p === after.npcs[i])) s.npcs = after.npcs;
  return /** @type {T} */ (same(s, after) ? after : s);
}

/** The hooks of the settlement's troubles, each by its own row; the lines there were are said again once each of them holds. @param {Rec} s @param {() => any} facts @param {Map<string, Remembered>} memory */
function troublesToday(s, facts, memory) {
  const tensions = s.history?.currentTensions;
  if (!Array.isArray(tensions)) return;
  const next = tensions.map((tension) => {
    if (!tension || Object.keys(tension._userEdits ?? {}).some((path) => path.startsWith('plotHooks'))) return tension;
    const key = `trouble ${text(tension.type)}`;
    const was = memory.get(key)?.was ?? null;
    const hooks = troubleHooksToday(tension.type, tension.plotHooks, was, facts, s.config?._seed ?? s._seed);
    if (!hooks) return tension;
    if (was && same(hooks, was)) memory.delete(key); else if (!was) memory.set(key, { id: text(tension.type), part: 'trouble', was: tension.plotHooks, mine: true });
    return same(hooks, tension.plotHooks) ? tension : { ...tension, plotHooks: hooks };
  });
  if (next.some((t, i) => t !== tensions[i])) s.history = { ...s.history, currentTensions: next };
}
