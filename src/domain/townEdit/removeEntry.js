/**
 * domain/townEdit/removeEntry.js: AN ENTRY OF THE SETTLEMENT'S STORY DELETED WHOLE (REMOVING 1, (q); the owner's word of 08:21 UTC on
 * 2026-12-22, "Here you can also choose to just delete it"). Four kinds of change, each `{ kind, id }`, the id the card's own as its page
 * prints it (`galleryVeil.js :: CARD_KINDS`); an id no entry answers to, or more than one, is refused (`unknown_entry`).
 *
 *   remove-event     the event, its place on the timeline and its present-day note; the character in quotes and the siege's line where they
 *                    rest on it, said again from the events that stand (nothing where none stands); a tension that may stand only beside its
 *                    own past event; a reason of the way of ruling that names it.
 *   remove-tension   the tension; the siege's line where it quotes it.
 *   remove-tie       the tie, as "None" on a person's page takes it (personAttribute.js :: takeTie): the two lines of the Overview that
 *                    repeat it told again, a goal that rested on it dealt again.
 *   remove-quarrel   the quarrel from both its homes, and the note between its two powers as it stood without it.
 *
 * NOTHING ELSE MOVES: no figure, no other entry, and no other person but by a tie's own goal. A line said again takes the writer that made
 * it, on a stream keyed by the entry, so the same deletion always says the same. What still speaks of the entry is listed in `left`.
 * @enforced-by tests/domain/townEdit/removeEntry.test.js
 */
import { CARD_KINDS } from '../display/galleryVeil.js';
import { createPRNG } from '../../kernel/prng.js';
import { sameJson } from '../../kernel/sameJson.js';
import { factsOf } from '../facts/factsOf.js';
import { eventOfReason } from '../seat/pastReasons.js';
import { isEdited } from '../userEdits.js';
import { tensionHeldByTimeline } from '../../data/historyData.js';
import { buildStressProfile, historySiegeNarrative } from '../../generators/narrative/historyCoherence.js';
import { withoutQuarrel } from '../../generators/factionDynamics.js';
import { onStream } from '../../generators/people/representatives.js';
import { takeTie } from './personAttribute.js';
import { rowHalfOf, removalStepOf } from './removalStep.js';
import { wholeNameTest } from './wholeName.js';

/** @typedef {Record<string, any>} Rec */
/** @typedef {import('./delta.js').DeltaLine} DeltaLine */
/** @typedef {import('./delta.js').LeftLine} LeftLine */
/** @typedef {{ ok: true, settlement: Rec, delta: DeltaLine[], left: LeftLine[] } | { ok: false, code: string }} Outcome */

/** @param {unknown} v @returns {Rec[]} */
const list = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const same = (/** @type {unknown} */ a, /** @type {unknown} */ b) => sameJson(a ?? null, b ?? null);
const REFUSED = Object.freeze({ ok: /** @type {const} */ (false), code: 'unknown_entry' });
/** @param {'event' | 'tension' | 'relationship' | 'conflict'} card @param {string} id @returns {(entry: Rec) => boolean} */
const isCard = (card, id) => (entry) => CARD_KINDS[card].idOf(entry) === id;
/** The entry's own stream. @param {Rec} settlement @param {string} kind @param {string} id */
const streamOf = (settlement, kind, id) => createPRNG(String(settlement._seed ?? settlement.id ?? '')).fork('town-edit').fork(kind).fork(id);
/** @param {string} name @param {string} field @returns {DeltaLine} a part's field that lost the entry or said it */
const part = (name, field) => ({ op: 'change', thing: { kind: 'part', name }, field, cause: 'entry_removed' });
/** The maker's own words kept on an entry leave with it. @param {Rec} entry @param {import('./delta.js').DeltaThing} thing @returns {LeftLine[]} */
const wordsOn = (entry, thing) => (Object.keys(entry._userEdits ?? {}).length ? [{ thing, cause: 'makers_words_on_removed' }] : []);

/**
 * The siege's line said again where it names the event or quotes the tension that went.
 * @param {Rec} history written in place @param {string[]} said the words that went @param {DeltaLine[]} delta
 */
function siegeLineAnew(history, said, delta) {
  if (!history.siegeNarrative || !said.some((w) => w && String(history.siegeNarrative).includes(w))) return;
  history.siegeNarrative = historySiegeNarrative(history);
  delta.push(part('history', 'siegeNarrative'));
}

/** What the character in quotes may rest on, beside a name: how many of each kind of event there are. @param {Rec[]} events */
const shapeOf = (events) => {
  const of = (/** @type {string} */ type) => events.filter((e) => e.type === type).length;
  return [events.some((e) => e.severity === 'catastrophic'), of('political') >= 2, of('disaster') >= 2, of('economic') >= 2, of('religious') >= 1, of('magical') >= 1, events.length > 0];
};

/** @param {Rec} settlement @param {Rec} change @returns {Outcome} */
function removeEvent(settlement, change) {
  const id = String(change.id ?? '');
  const gone = isCard('event', id);
  /** @type {Rec} */ const history = { ...settlement.history };
  const before = list(history.historicalEvents);
  const event = before.find(gone);
  if (!id || !event || before.filter(gone).length !== 1) return REFUSED;
  const events = before.filter((e) => e !== event);
  /** @type {DeltaLine[]} */ const delta = [{ op: 'remove', thing: { kind: 'event', id }, cause: 'removed' }, part('history', 'historicalEvents')];
  const left = wordsOn(event, { kind: 'event', id });
  history.historicalEvents = events;
  const drop = (/** @type {string} */ field, /** @type {(row: Rec) => boolean} */ goes) => {
    const kept = list(history[field]).filter((row) => !goes(row));
    if (kept.length === list(history[field]).length) return;
    // a birth with no such row holds no list of them
    if (kept.length || field === 'eventsTimeline') history[field] = kept; else delete history[field];
    delta.push(part('history', field));
  };
  drop('eventsTimeline', gone);
  drop('legacyAnnotations', (row) => row.eventName === event.name && row.yearsAgo === event.yearsAgo);
  // a tension that may stand only beside its own past event leaves with the last such event
  const orphans = list(history.currentTensions).filter((t) => tensionHeldByTimeline(t, before) && !tensionHeldByTimeline(t, events));
  if (orphans.length) {
    history.currentTensions = list(history.currentTensions).filter((t) => !orphans.includes(t));
    delta.push(part('history', 'currentTensions'));
    for (const t of orphans) {
      const thing = { kind: 'tension', id: CARD_KINDS.tension.idOf(t) };
      delta.push({ op: 'remove', thing, cause: 'rested_on_event' });
      left.push(...wordsOn(t, thing));
    }
  }
  const bare = String(event.name ?? '').replace(/^the\s+/i, '').trim();
  siegeLineAnew(history, [bare, ...orphans.map((t) => String(t.description ?? ''))], delta);
  settlement.history = history;
  // the character in quotes: said again where it names the event, or where the events that stand no longer bear what it may say of them
  const character = String(history.historicalCharacter ?? '');
  const names = wholeNameTest(bare);
  if (character && (names?.test(character) || !same(shapeOf(before), shapeOf(events)))) {
    if (isEdited(settlement, 'history.historicalCharacter')) {
      if (names?.test(character)) left.push({ thing: { kind: 'part', name: 'history' }, cause: 'makers_words_name_removed', where: 'historicalCharacter' });
    } else {
      history.historicalCharacter = events.length ? onStream(streamOf(settlement, 'remove-event', id).fork('character'), () => buildStressProfile(events, settlement.tier, settlement.config, factsOf(settlement))) : null;
      if (history.historicalCharacter !== character) delta.push(part('history', 'historicalCharacter'));
    }
  }
  // a reason of the way of ruling that names the event
  const why = settlement.powerStructure?.seat?.why;
  const way = list(why?.way).filter((reason) => !(eventOfReason(before, reason) && !eventOfReason(events, reason)));
  if (way.length !== list(why?.way).length) {
    settlement.powerStructure = { ...settlement.powerStructure, seat: { ...settlement.powerStructure.seat, why: { ...why, way } } };
    delta.push(part('powerStructure', 'seat'));
  }
  return { ok: true, settlement, delta, left };
}

/** @param {Rec} settlement @param {Rec} change @returns {Outcome} */
function removeTension(settlement, change) {
  const id = String(change.id ?? '');
  const before = list(settlement.history?.currentTensions);
  const found = before.filter(isCard('tension', id));
  if (!id || found.length !== 1) return REFUSED;
  /** @type {DeltaLine[]} */ const delta = [{ op: 'remove', thing: { kind: 'tension', id }, cause: 'removed' }, part('history', 'currentTensions')];
  /** @type {Rec} */ const history = { ...settlement.history, currentTensions: settlement.history.currentTensions.filter((/** @type {unknown} */ t) => t !== found[0]) };
  siegeLineAnew(history, [String(found[0].description ?? '')], delta);
  settlement.history = history;
  return { ok: true, settlement, delta, left: wordsOn(found[0], { kind: 'tension', id }) };
}

/** @param {Rec} settlement @param {Rec} change @returns {Outcome} */
function removeTie(settlement, change) {
  const id = String(change.id ?? '');
  const found = list(settlement.relationships).filter(isCard('relationship', id));
  if (!id || found.length !== 1) return REFUSED;
  const words = wordsOn(found[0], { kind: 'tie', id });
  const { delta, left } = takeTie(settlement, found[0], id, streamOf(settlement, 'remove-tie', id));
  return { ok: true, settlement, delta, left: [...words, ...left] };
}

/** @param {Rec} settlement @param {Rec} change @returns {Outcome} */
function removeQuarrel(settlement, change) {
  const id = String(change.id ?? '');
  const gone = isCard('conflict', id);
  const homes = [list(settlement.conflicts), list(settlement.powerStructure?.conflicts)];
  const quarrel = homes.flat().find(gone);
  if (!id || !quarrel || homes.some((home) => home.filter(gone).length > 1)) return REFUSED;
  /** @type {DeltaLine[]} */ const delta = [{ op: 'remove', thing: { kind: 'quarrel', id }, cause: 'removed' }];
  const stand = (homes[0].length ? homes[0] : homes[1]).filter((c) => !gone(c));
  if (homes[0].some(gone)) {
    settlement.conflicts = homes[0].filter((c) => !gone(c));
    delta.push({ op: 'change', thing: { kind: 'part', name: 'conflicts' }, cause: 'entry_removed' });
  }
  if (homes[1].some(gone)) {
    settlement.powerStructure = { ...settlement.powerStructure, conflicts: homes[1].filter((c) => !gone(c)) };
    delta.push(part('powerStructure', 'conflicts'));
  }
  const powers = withoutQuarrel(settlement.powerStructure, quarrel, stand);
  if (powers !== settlement.powerStructure) {
    settlement.powerStructure = powers;
    delta.push(part('powerStructure', 'factionRelationships'));
  }
  // the maker's own mark on it goes with it, so that no later conflict over the same issue is taken for the maker's
  if (makersMarkGone(settlement, quarrel)) delta.push({ op: 'change', thing: { kind: 'part', name: 'townPlaces' }, cause: 'entry_removed' });
  // no other person moves: a goal that speaks of the quarrel stays as it was, and is told
  const issue = String(quarrel.issue ?? '').trim().toLowerCase();
  const speaks = (/** @type {Rec} */ p) => !!issue && [p.goal?.short, p.goal?.long].some((w) => String(w ?? '').toLowerCase().includes(issue));
  const left = list(settlement.npcs).filter(speaks).map((p) => ({ thing: { kind: 'person', id: String(p.id) }, cause: 'words_name_gone' }));
  return { ok: true, settlement, delta, left: [...wordsOn(quarrel, { kind: 'quarrel', id }), ...left] };
}

/** The maker's words kept on the saved row for the card, told with the rest: they leave too. @param {string} card @param {string} thing */
const leftOnRow = (card, thing) => (/** @type {Rec} */ row, /** @type {Rec} */ change) => (rowHalfOf(row, [`card:${card}:${change.id}`]).words.length
  ? [{ thing: { kind: thing, id: String(change.id) }, cause: 'makers_words_on_removed', where: 'dossier_edits' }] : []);
/** @param {string} card @param {string} thing @param {(settlement: Rec, change: Rec) => Outcome} apply */
const kindOf = (card, thing, apply) => Object.freeze({ kind: String(removalStepOf(`card:${card}:x`)?.kind), apply, leftOnRow: leftOnRow(card, thing) });

export const eventRemoval = kindOf('event', 'event', removeEvent);
export const tensionRemoval = kindOf('tension', 'tension', removeTension);
export const tieRemoval = kindOf('relationship', 'tie', removeTie);
export const quarrelRemoval = kindOf('conflict', 'quarrel', removeQuarrel);
import { makersMarkGone } from './setQuarrel.js'; // the maker's mark on a deleted conflict; at the end, so no cited line moves
