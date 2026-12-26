import { sameJson as same } from '../../kernel/sameJson.js';
import { entityIdFor, eventIdFor } from '../../domain/dossier/entityLinks.js';
import { factionIdFromName } from '../../lib/entities.js';
import { CARD_KINDS } from '../../domain/display/galleryVeil.js';
import { withHistoryShown } from '../../domain/display/historyShown.js'; import { constraintShown } from '../../domain/display/churchLinesElsewhere.js'; import { withPeopleShown } from '../../domain/people/linesThatFit.js';
import { printRecordOf } from '../../domain/display/printRecord.js';
import { goodNamePrinted } from '../../domain/display/goodNamesPrinted.js';
import { npcGoalShownOf, npcOnImportsOf } from '../../domain/display/npcInteriorityRead.js';
import { withStop } from '../../domain/display/townText.js';
import { tradeMarkOf } from '../../domain/display/tradeListDisplay.js';
import { tradePillWord } from '../../domain/display/tradePillWord.js';
import { townRumorsOf } from '../../domain/rumors/townRumors.js';
import { townRumorWordsOf } from '../../domain/rumors/rumorWords.js';
import { rumourEditsOf } from '../../domain/rumors/rumourEdits.js';
import { governmentNameOf, seatPowerOf } from '../../domain/seat/governmentRecord.js';
import { calledAnewBetween } from '../../domain/seat/majorPowers.js';
import { printedGovernmentName } from '../../data/governmentGrid.js';
import { ownWordsText, withOwnWords } from '../../domain/editKit/ownWords.js';
import { readEdits, sameField } from '../../domain/editKit/editEntry.js';
import { partAt, partFrame, PART_KINDS } from '../../domain/editKit/partFields.js';
import { partWordsShown } from '../../domain/editKit/partWordsShown.js';
import { personAttributeOptions } from '../../domain/townEdit/personAttribute.js';
import { offeredPointsOf } from '../../domain/townEdit/pushedPowers.js';
import { resourceStateOf } from '../../domain/townEdit/placeFit.js';
import { tieKindShown } from '../../domain/relationships/cardTies.js';
import { resourceDisplayName } from '../../domain/display/resourceDisplayName.js'; import { resourcesPrinted } from '../../domain/display/resourcesSaid.js';
import { PLACE_PARTS } from '../../domain/changeLog/changeLog.js';
import { likeness, linesMoved, plainWords } from '../../domain/changeLog/compareReadings.js';
import { addressAt } from '../../store/lastChangeReads.js';
import { printedFields } from '../editKit/printedWords.js';
import { conflictWordOf } from '../new/tabs/power/conflictsView.js';
import { eventOf, tensionOf } from '../new/tabs/historyView.js';
import { upperFirst } from '../new/tabs/economicsView.js';
import { headIn } from '../../design/organic/deviceChoices.js';
import { townPrinted } from '../../domain/display/townPrinted.js';
import { kindSaid, TOWN_PAGE_WORDS as W } from '../../copy/townPages.js';
import { crisisName, forItsSize, instName } from '../townPages/changeSummary.js';
import { placeShown } from '../townPages/placeShown.js';

/**
 * changeLog/changeFacts.js: WHAT A PRESS DID, AS FACTS (CHRONICLE 1 and 2; the owner's words of 2026-12-24: "It is the complete documentation of
 * everything that was changed."). From the halves of the one change the bookmark's "Undo" knows (store/lastChange.js) and the two states on either
 * side of it, it reads what was done to what, by the names the pages printed that day; every line the maker set themselves, what it was and what it is
 * now; and what came or went with it. Everything the pages print besides is found by laying their two readings side by side
 * (domain/changeLog/compareReadings.js). It writes nothing and says no sentence.
 *
 * EVERY HALF OF A PRESS SPEAKS: the record's steps, a new name, the notes, and the words of each part. A half that only FOLLOWS the press (a new name
 * reaching the maker's words, a card's words moved or gone with it, older words taken off so that a new line can be read) is no act of its own; what it
 * changes on a page stands among what came with the press.
 *
 * @typedef {import('../../domain/changeLog/changeLog.js').Act} Act
 * @typedef {import('../../domain/changeLog/changeLog.js').Line} Line
 * @typedef {import('../../domain/changeLog/changeLog.js').Kind} Kind
 * @typedef {import('../../store/lastChange.js').Half} Half
 * @typedef {import('../../store/lastChange.js').Side} Side
 * @typedef {{ settlement: any, dossierEdits?: any, aiData?: any, name?: string, tier?: string }} State one settlement as it stood
 * @typedef {{ op: 'add' | 'remove', of: string, name: string, page: string }} OwnCard a card that came or went by the maker's own press
 */

/** A text of the record as its page prints it. @param {unknown} v @returns {string} */
const printed = (v) => String(townPrinted(typeof v === 'string' ? v.trim() : ''));
/** @param {unknown} v @returns {any[]} */
const list = (v) => (Array.isArray(v) ? v : []);
const text = (/** @type {unknown} */ v) => (typeof v === 'string' ? v.trim() : '');
/** @param {any} town @param {unknown} id */
const personOf = (town, id) => list(withPeopleShown(town)?.npcs).find((p) => p && String(p.id) === String(id)) || null;
/** @param {any} history @param {'event' | 'tension'} kind @param {unknown} id */
const entryOf = (history, kind, id) => list(kind === 'event' ? history?.historicalEvents : history?.currentTensions).find((e) => CARD_KINDS[kind].idOf(e) === String(id)) || null;
/** The history as the maker's page prints it, their own words in their places. @param {any} town @param {ReturnType<typeof readEdits>} edits */
const historyShown = (town, edits) => printRecordOf(withHistoryShown(withOwnWords(town, edits)), { audience: 'owner' }).history;
/** @param {any} town @param {'tie' | 'conflict'} kind @param {unknown} id */
const pairCard = (town, kind, id) => (kind === 'tie' ? list(town?.relationships).find((t) => CARD_KINDS.relationship.idOf(t) === String(id) || String(t?.id) === String(id))
  : [...list(town?.conflicts), ...list(town?.powerStructure?.conflicts)].find((c) => CARD_KINDS.conflict.idOf(c) === String(id))) || null;
/** The two of a tie, or of a conflict, as its card names them. @param {any} town @param {'tie' | 'conflict'} kind @param {unknown} id */
function twoOf(town, kind, id) {
  const card = pairCard(town, kind, id);
  if (!card) return null;
  if (kind === 'conflict') return { name: String(card.parties?.[0] || ''), id: powerId(town, card.parties?.[0]), other: String(card.parties?.[1] || ''), otherId: powerId(town, card.parties?.[1]) };
  const [a, b] = [personOf(town, card.from), personOf(town, card.to)];
  return { name: String(a?.name || card.npc1Name || ''), id: String(a?.id ?? ''), other: String(b?.name || card.npc2Name || ''), otherId: String(b?.id ?? '') };
}
/** What a link to a power knows it by: its own lasting id where it has one, else its name's. @param {any} town @param {unknown} name @returns {string} */
const powerId = (town, name) => String(list(town?.powerStructure?.factions).find((f) => (f?.faction || f?.name) === name)?.id || factionIdFromName(String(name ?? '')) || '');
/** A good by the word its page prints, without the mark of how it travels. @param {unknown} label @param {'export' | 'import'} side */
const goodName = (label, side, /** @type {any} */ town = null) => upperFirst(String(goodNamePrinted(tradePillWord(tradeMarkOf(label).label, side === 'export' ? 'exports' : 'imports'), town)));
/** What the record's own steps call the two. @type {Readonly<Record<string, string>>} */
const THING_OF = Object.freeze({ tie: 'tie', conflict: 'quarrel' });
const governmentShown = (/** @type {any} */ s) => String(printedGovernmentName(governmentNameOf(s)) || '');
/** The government that stands beneath a crisis's own, which is what a maker chooses while the crisis rules. */
const governmentBeneath = (/** @type {any} */ s) => String(printedGovernmentName(String(s?.powerStructure?.seat?.name || '')) || '');

// ── the lines of a press ─────────────────────────────────────────────────────

/** What was and what is, where they differ; nothing where they are one. @param {string | undefined} label @param {string} was @param {string} now @param {string} [name] @returns {Line[]} */
const moved = (label, was, now, name) => (was === now ? [] : [{ ...(name ? { name } : {}), ...(label ? { label } : {}), ...(was ? { was } : {}), ...(now ? { now } : {}) }]);
/** The lines of a thing that came or went whole. @param {'add' | 'remove'} op @param {Array<[string | undefined, string]>} rows @param {string} [name] @returns {Line[]} */
const whole = (op, rows, name) => rows.filter(([, words]) => words).map(([label, words]) => ({ ...(name ? { name } : {}), ...(label ? { label } : {}), [op === 'add' ? 'now' : 'was']: words, op }));

/** The rumours a maker added, changed and took out between two records. @param {any} before @param {any} after @returns {{ acts: Act[], own: Line[] }} */
function rumoursMoved(before, after) {
  [before, after] = [withPeopleShown(before), withPeopleShown(after)]; // what is so of a rumour is read off the lines the pages print
  const [was, now] = [rumourEditsOf(before), rumourEditsOf(after)];
  const made = new Set([...townRumorsOf(before), ...townRumorsOf(after)].map((r) => String(r.id)));
  const [gone, stillGone] = [new Set(was.removed || []), new Set(now.removed || [])];
  const [had, has] = [new Map(was.added.map((r) => [r.id, r])), new Map(now.added.map((r) => [r.id, r]))];
  const add = [...[...has.keys()].filter((id) => !had.has(id)), ...[...gone].filter((id) => !stillGone.has(id) && made.has(id))];
  const remove = [...[...had.keys()].filter((id) => !has.has(id)), ...[...stillGone].filter((id) => !gone.has(id))];
  const change = [...[...has].filter(([id, r]) => had.has(id) && !same(had.get(id), r)).map(([id]) => id),
    ...[...new Set([...Object.keys(was.edits), ...Object.keys(now.edits)])].filter((id) => !gone.has(id) && !stillGone.has(id) && !same(was.edits[id], now.edits[id]))];
  const [old, held] = [before, after].map((s) => new Map(townRumorWordsOf(s).map((r) => [r.id, r])));
  /** @param {any} r @returns {Array<[string, string]>} a rumour as its entry prints it */
  const rows = (r) => [[W.rumourSaid, printed(r?.telling)], [W.rumourHeard, printed(r?.heard)], [W.rumourTruth, printed([r?.kind ? `${r.kind}.` : '', r?.so].filter(Boolean).join(' '))]];
  const own = [...add.flatMap((id) => whole('add', rows(held.get(id)))), ...change.flatMap((id) => rows(old.get(id)).flatMap(([label, words], i) => moved(label, words, rows(held.get(id))[i][1]))),
    ...remove.flatMap((id) => whole('remove', rows(old.get(id))))];
  return { own, acts: /** @type {Act[]} */ ([['add', add.length], ['change', change.length], ['remove', remove.length]].filter(([, n]) => Number(n) > 0).map(([act, n]) => ({ act, of: 'rumour', n }))) };
}

/** The lines of a person's page, each by its key, its label and how the page reads it. @type {ReadonlyArray<[string, string, (town: any, card: any) => string]>} */
const PERSON_LINES = Object.freeze([
  ['temperament:temperament', W.temperament, (_t, c) => text(c.personality?.dominant)],
  ['temperament:flaw', W.flaw, (_t, c) => text(c.personality?.flaw)],
  ['goal:short', 'Wants', (t, c) => text(npcGoalShownOf(t, c).goal?.short)],
  ['goal:long', W.wantsInLife, (t, c) => text(npcGoalShownOf(t, c).goal?.long)],
  ['secret', W.secretHead, (_t, c) => withStop(typeof c.secret === 'string' ? c.secret : text(c.secret?.what))],
  ['presentation', W.dealing, (_t, c) => text(c.presentation?.behaviour)],
  ['hook', W.hook, (_t, c) => text(list(c.plotHooks)[0])],
  ['constraint', W.constraint, (t, c) => text(constraintShown(npcOnImportsOf(t, c).activeConstraint, t, c))],
  ['tie', W.tie, (t, c) => { const told = personAttributeOptions(t, c.id, 'tie'); return text(told.ok && told.current ? personOf(t, told.current)?.name : ''); }],
]);

/** The words of one part as its page prints them on one side: the maker's own where they stand, else the settlement's.
 * @param {State} state @param {string} address @returns {Map<string, { label: string, words: string, look: { font: string, size: string, ink: string } }>} */
function wordsOn(state, address) {
  const edits = readEdits(state.dossierEdits).filter((e) => e.part === address);
  const fields = printedFields(state.settlement, address);
  const kind = partFrame(state.settlement, address)?.kind;
  const listed = kind ? PART_KINDS[kind].fields : [];
  /** @type {Array<{ field: Array<string | number>, lead: string | null, words: string | null }>} */
  const all = [...fields.map((f) => ({ ...f, words: partWordsShown(state.settlement, address, f.field, f.words) })),
    ...edits.filter((e) => !fields.some((f) => sameField(f.field, e.field))).map((e) => ({ field: e.field, lead: listed.find(([key]) => key === e.field[0])?.[1] ?? null, words: null }))];
  return new Map(all.map((f) => {
    const edit = edits.find((e) => sameField(e.field, f.field));
    const words = edit ? ownWordsText(edit.html) ?? plainWords(String(edit.html).replace(/<[^>]*>/g, ' ')) : printed(f.words);
    return [f.field.join('.'), { label: listed.length > 1 ? labelOf(f.field, f.lead) : '', words, look: { font: String(edit?.font || 'lora'), size: String(edit?.size || 'body'), ink: String(edit?.ink || 'ink') } }];
  }));
}
/** A field's own label: its page's, with its place in a list. @param {Array<string | number>} field @param {string | null} lead */
function labelOf([key, j], lead) {
  if (key === 'lastingEffects') return `Lasting effect ${Number(j) + 1}`;
  if (lead) return j === undefined ? lead : `${lead} ${Number(j) + 1}`;
  return key === 'name' ? W.name : key === 'issue' ? 'Issue' : key === 'tension' ? 'Tension' : 'Description';
}
const LOOK = Object.freeze({ font: 'Type', size: 'Size', ink: 'Ink' });
/** @param {ReturnType<typeof wordsOn>} was @param {ReturnType<typeof wordsOn>} now @returns {Line[]} */
const wordsMoved = (was, now) => [...new Set([...was.keys(), ...now.keys()])].flatMap((key) => {
  const [a, b] = [was.get(key), now.get(key)];
  const label = (b || a)?.label;
  const look = a && b && b.words ? /** @type {Array<keyof typeof LOOK>} */ (Object.keys(LOOK)).flatMap((k) => moved([label, LOOK[k].toLowerCase()].filter(Boolean).join(', ').replace(/^./, (c) => c.toUpperCase()), upperFirst(a.look[k]), upperFirst(b.look[k]))) : [];
  return [...moved(label, a?.words || '', b?.words || ''), ...look];
});

/**
 * What the maker pressed, step by step, each thing once.
 * @param {import('../../store/lastChange.js').RecordHalf} half @param {State} was @param {State} now the two sides of the press @returns {{ acts: Act[], own: Line[], renames: Array<[string, string]> }}
 */
function factsOfSteps(half, was, now) {
  /** @type {Map<string, Act>} */
  const acts = new Map();
  /** @type {Map<string, string>} a tie or a conflict laid between others: its address now, and before */
  const pairs = new Map();
  /** @type {Set<string>} the lines of a person that were set, by the person and the line */
  const set = new Set();
  /** @param {string} key @param {Act} act */
  const put = (key, act) => {
    const held = acts.get(key);
    // come and gone in one press, or gone and back: neither
    if (held && ((held.act === 'add' && act.act === 'remove') || (held.act === 'remove' && act.act === 'add'))) { acts.delete(key); return; }
    if (held?.act === 'add') { acts.set(key, { ...held, ...(act.name ? { name: act.name } : {}) }); return; }
    if (held?.act === 'rename' && act.act === 'rename') { if (held.was === act.name) acts.delete(key); else acts.set(key, { ...act, was: held.was }); return; }
    acts.set(key, act);
  };
  const edits = readEdits(was.dossierEdits);
  let landed = false;
  let before = half.before;
  for (const { change: c, town, delta } of half.steps) {
    const after = town?.settlement;
    switch (c?.kind) {
      case 'add-person': {
        const id = list(delta).find((l) => l.op === 'add' && l.thing?.kind === 'person')?.thing.id ?? list(after?.npcs).find((p) => !personOf(before, p?.id))?.id;
        const person = personOf(after, id);
        if (person) put(`person:${id}`, { act: 'add', of: 'person', id: String(id), name: String(person.name) });
        break;
      }
      case 'remove-person': {
        acts.delete(`name:${c.id}`);
        if (acts.get(`person:${c.id}`)?.act === 'change') acts.delete(`person:${c.id}`);
        const person = personOf(half.before, c.id) || personOf(before, c.id);
        if (person) put(`person:${c.id}`, { act: 'remove', of: 'person', id: String(c.id), name: String(person.name) });
        break;
      }
      case 'set-person-attribute': {
        const [old, held] = [personOf(before, c.id), personOf(after, c.id)];
        if (!held) break;
        const added = acts.get(`person:${c.id}`)?.act === 'add';
        if (added) put(`person:${c.id}`, { act: 'change', of: 'person', name: String(held.name) });
        else if (c.attribute === 'name') { if (old && old.name !== held.name) put(`name:${c.id}`, { act: 'rename', of: 'person', id: String(c.id), was: String(old.name), name: String(held.name) }); }
        else {
          const part = c.part || (c.attribute === 'goal' ? 'short' : c.attribute === 'temperament' ? 'temperament' : '');
          set.add(`${c.id}\u0000${c.attribute}${part ? `:${part}` : ''}`);
          put(`person:${c.id}`, { act: 'change', of: 'person', id: String(c.id), name: String(held.name) });
        }
        break;
      }
      case 'add-institution': case 'remove-institution': {
        const act = c.kind === 'add-institution' ? 'add' : 'remove';
        const row = list((act === 'add' ? after : before)?.institutions).find((i) => i?.name === c.name) || { name: c.name };
        put(`institution:${c.name}`, { act, of: 'institution', id: entityIdFor('institution', row), name: instName(c.name, act === 'add' ? after : before) });
        break;
      }
      case 'set-backs': acts.set(`backs:${c.house}`, { act: c.recorded ? 'restore' : 'change', of: 'backs', id: entityIdFor('institution', list(after?.institutions).find((i) => i?.name === c.house) || { name: c.house }), name: instName(c.house, after) }); break;
      case 'add-export': case 'remove-export': case 'add-import': case 'remove-import': {
        const [act, side] = /** @type {['add' | 'remove', 'export' | 'import']} */ (c.kind.split('-'));
        put(`${side}:${c.label}`, { act, of: side, name: goodName(c.label, side, after) });
        break;
      }
      case 'add-crisis': case 'remove-crisis': put(`crisis:${c.type}`, { act: c.kind === 'add-crisis' ? 'add' : 'remove', of: 'crisis', id: `crisis.${c.type}`, name: crisisName(c.type) }); break;
      case 'rename-powers': for (const [old, said] of list(c.renames)) {
        const name = String(said).trim();
        // the second new name of one press stands over the first
        const first = [...acts].find(([, a]) => a.act === 'rename' && a.of === 'power' && a.name === old);
        if (first) { acts.delete(first[0]); if (first[1].was === name) continue; }
        acts.set(`power:${name}`, { act: 'rename', of: 'power', id: powerId(after, name), was: first?.[1].was || String(old), name });
      } break;
      case 'rename-government': case 'choose-government': acts.set(`government:${c.kind}`, { act: c.kind === 'choose-government' ? 'choose' : 'rename', of: 'government' }); break; // its names once, at the end
      case 'choose-ruler': acts.set('ruler', { act: 'choose', of: 'ruler', id: powerId(after, c.power), ...(seatPowerOf(half.before) ? { was: String(seatPowerOf(half.before)) } : {}), name: String(c.power) }); break;
      case 'edit-rumours': break; // told once, from the first record to the last
      case 'remove-event': case 'remove-tension': {
        const kind = c.kind === 'remove-event' ? 'event' : 'tension';
        const history = historyShown(before, edits);
        const entry = entryOf(history, kind, c.id);
        if (entry) put(`${kind}:${c.id}`, { act: 'remove', of: kind, id: String((kind === 'event' && eventIdFor(entry)) || ''), name: kind === 'event' ? eventOf(entry, history || {}).name : tensionOf(entry, before).label });
        break;
      }
      case 'remove-tie': case 'remove-quarrel': case 'set-tie': case 'set-quarrel': {
        const kind = c.kind.endsWith('tie') ? 'tie' : 'conflict';
        const removes = c.kind.startsWith('remove');
        // a tie or a conflict laid between others may take a new address: the door's line says which
        const next = String(removes ? c.id : list(delta).find((l) => l.op === 'add' && l.thing?.kind === THING_OF[kind])?.thing.id ?? c.id);
        const two = twoOf(removes ? before : after, kind, next) || twoOf(before, kind, c.id);
        if (!two?.name || !two.other) break;
        const first = pairs.get(`${kind}:${c.id}`) ?? String(c.id);
        if (acts.get(`${kind}:${c.id}`)?.act === 'change') { acts.delete(`${kind}:${c.id}`); pairs.delete(`${kind}:${c.id}`); }
        acts.set(`${kind}:${next}`, { act: removes ? 'remove' : 'change', of: kind, ...two });
        pairs.set(`${kind}:${next}`, first);
        break;
      }
      case 'change-place': {
        landed = c.resources === undefined ? landed : c.resources === 'land';
        const [old, held] = [before, after].map(placeShown);
        for (const part of PLACE_PARTS) if (old[part] !== held[part]) {
          const first = acts.get(`place:${part}`)?.was ?? old[part];
          if (first === held[part]) acts.delete(`place:${part}`); else acts.set(`place:${part}`, { act: 'change', of: part, was: first, name: held[part] });
        }
        break;
      }
      case 'change-resource': {
        const [old, held] = [half.before, after].map((s) => resourceStateOf(s?.config, String(c.key)));
        const [there, state] = [`resource:${c.key}`, `state:${c.key}`];
        const thing = /** @type {const} */ ({ of: 'resource', name: resourceDisplayName(String(c.key)) });
        for (const key of [there, state]) acts.delete(key);
        if (old === 'none' && held !== 'none') acts.set(there, { act: 'add', ...thing, ...(held === 'there' ? {} : { other: held }) });
        if (old !== 'none' && held === 'none') acts.set(there, { act: 'remove', ...thing });
        if (old !== 'none' && held !== 'none' && held !== old) acts.set(state, { act: 'change', ...thing, was: old, other: held });
        break;
      }
      default: break;
    }
    before = after;
  }
  /** @type {Line[]} */
  const own = [];
  const people = new Set([...acts].filter(([, a]) => a.of === 'person' && a.act === 'change').map(([key]) => key.slice('person:'.length)));
  for (const key of people) {
    const [old, held] = [personOf(was.settlement, key), personOf(now.settlement, key)];
    const card = `card:npc:${key}`;
    const lines = old && held ? PERSON_LINES.filter(([line]) => set.has(`${key}\u0000${line}`)).flatMap(([line, label, read]) => {
      // older words that stood beside the record are what the page printed
      const beside = (/** @type {State} */ s) => (line === 'constraint' ? [...wordsOn(s, card)].find(([field]) => field === 'activeConstraint' && readEdits(s.dossierEdits).some((e) => e.part === card))?.[1].words : undefined);
      return moved(label, beside(was) ?? printed(read(was.settlement, old)), beside(now) ?? printed(read(now.settlement, held)), people.size > 1 ? String(held.name) : undefined);
    }) : [];
    own.push(...lines);
    // a new name says it already, and what ended as it began is no change
    if (acts.has(`name:${key}`) || (old && held && !lines.length)) acts.delete(`person:${key}`);
  }
  const governments = [...acts].filter(([, a]) => a.of === 'government');
  for (const [key, act] of governments) {
    const shown = [governmentShown(half.before), governmentShown(now.settlement)];
    const [old, held] = shown[0] === shown[1] ? [governmentBeneath(half.before), governmentBeneath(now.settlement)] : shown;
    if (key !== governments[0][0] || !held || old === held) acts.delete(key);
    else acts.set(key, { act: governments.some(([, a]) => a.act === 'choose') ? 'choose' : act.act, of: 'government', id: factionIdFromName(held) || '', ...(old ? { was: old } : {}), name: held });
  }
  const seat = acts.get('ruler');
  if (seat?.was === seat?.name) acts.delete('ruler');
  for (const [key, act] of acts) {
    if (act.of === 'backs') {
      const house = key.slice('backs:'.length);
      const [old, held] = [was, now].map((s) => { const told = offeredPointsOf(s.settlement, house); return new Map((told?.listed || []).map((name, i) => [name, told?.split[i] || 0])); });
      own.push(...[...new Set([...old.keys(), ...held.keys()])].flatMap((name) => moved(name, `${old.get(name) || 0}%`, `${held.get(name) || 0}%`, [...acts.values()].filter((a) => a.of === 'backs').length > 1 ? String(act.name) : undefined)));
    }
    if (act.of === 'tie' || act.of === 'conflict') {
      const { of } = act;
      const address = (/** @type {string} */ id) => `card:${of === 'tie' ? 'relationship' : 'conflict'}:${id}`;
      const [next, first] = [key.slice(of.length + 1), String(pairs.get(key))];
      const joined = (/** @type {State} */ s, /** @type {string} */ id) => { const two = twoOf(s.settlement, of, id); return two ? `${two.name} and ${two.other}` : ''; };
      const kind = (/** @type {State} */ s, /** @type {string} */ id) => { const card = pairCard(s.settlement, of, id); return !card ? '' : of === 'tie' ? tieKindShown(text(card.typeName || card.type)) : conflictWordOf(card); };
      const label = of === 'tie' ? 'Kind' : undefined;
      if (act.act === 'remove') own.push(...whole('remove', [[label, kind(was, first)], ...[...wordsOn(was, address(first)).values()].map((w) => /** @type {[string, string]} */ ([w.label, w.words]))]));
      else own.push(...moved('Between', joined(was, first), joined(now, next)), ...moved(label, kind(was, first), kind(now, next)), ...wordsMoved(wordsOn(was, address(first)), wordsOn(now, address(next))));
    }
  }
  if (landed) own.push({ now: 'Took the resources of the new land.', op: 'add' });
  if (half.steps.some((s) => s.change?.kind === 'edit-rumours')) {
    const told = rumoursMoved(half.before, half.after);
    for (const act of told.acts) acts.set(`rumour:${act.act}`, act);
    own.push(...told.own);
  }
  // two sizes of one institution print alike: each then says which settlement it is for, as the change pages say it
  const houses = [...acts].filter(([, a]) => a.of === 'institution');
  for (const [key, act] of houses) if (houses.some(([k, a]) => k !== key && a.name === act.name)) acts.set(key, { ...act, name: forItsSize(String(act.name), key.slice('institution:'.length)) });
  const renames = /** @type {Array<[string, string]>} */ ([...acts.values()].filter((a) => a.act === 'rename' && a.was && a.name).map((a) => [a.was, a.name]));
  return { acts: [...acts.values()], own, renames };
}

/** The part whose words were written, as a line can name it. @param {any} record @param {string} address @returns {Pick<Act, 'on' | 'name' | 'id' | 'other' | 'otherId'> | null} */
export function placeOf(record, address) {
  const found = /** @type {any} */ (partAt(record, address));
  const frame = partFrame(record, address);
  if (!found || !frame) return null;
  const card = found.part;
  switch (address.split(':').slice(0, 2).join(':')) {
    case 'card:npc': return { on: 'card', id: entityIdFor('npc', card), name: String(card.name) };
    case 'card:faction': return { on: 'card', id: powerId(record, card.faction || card.name), name: String(card.faction || card.name) };
    case 'card:event': return { on: 'card', id: eventIdFor(card) || '', name: eventOf(card, record?.history || {}).name };
    case 'card:tension': return { on: 'card', name: tensionOf(card, record).label };
    case 'card:relationship': { const two = twoOf(record, 'tie', CARD_KINDS.relationship.idOf(card)); return two && { on: 'tie', ...two }; }
    case 'card:conflict': { const two = twoOf(record, 'conflict', CARD_KINDS.conflict.idOf(card)); return two && { on: 'conflict', ...two }; }
    default: return { on: 'place', name: headIn(String(frame.heading)) };
  }
}
/** Which of a list's items a part is, by its own word. @param {any} record @param {string} address @returns {string} */
function itemWord(record, address) {
  const card = /** @type {any} */ (partAt(record, address))?.part;
  return address.startsWith('item:') ? text(card?.source) || text(card?.type) || (Array.isArray(card?.pair) ? card.pair.join(' and ') : '') : '';
}

/** The row's list of the maker's own words as it stands on one side of a change. @param {unknown} edits as it stands now @param {ReadonlyArray<Half>} halves @param {Side} side */
export function editsAt(edits, halves, side) {
  let now = readEdits(edits);
  for (const half of halves) {
    if (half.road !== 'part') continue;
    const [here, there] = [addressAt(half, side), addressAt(half, side === 'before' ? 'after' : 'before')];
    now = readEdits([...now.filter((e) => e.part !== here && e.part !== there), ...half[side].map((e) => ({ part: here, ...e }))]);
  }
  return now;
}

/** The words the maker wrote on a part, or null where the half only follows the press. @param {ReadonlyArray<Half>} halves @param {import('../../store/lastChange.js').PartHalf} half
 * @param {State} was @param {State} now @param {ReadonlyArray<[string, string]>} renames @param {boolean} stepped does the press change the record too? */
function writtenOn(halves, half, was, now, renames, stepped) {
  const [from, to] = [addressAt(half, 'before'), half.address];
  if (same(half.before, half.after)) return null; // moved with its card alone
  if (!half.after.length && stepped) return null; // gone with its card, moved to its new place, or taken off for the new line
  if (halves.some((h) => h.road === 'part' && h !== half && !h.after.length && same(h.before, half.after))) return null; // the words another place gave up
  const [old, held] = [wordsOn(was, from), wordsOn(now, to)];
  const own = wordsMoved(old, held);
  const follows = renames.length > 0 && !/^card:event:/.test(to) && own.length > 0 && own.every((l) => l.was && l.now
    && (renames.reduce((/** @type {string} */ said, [a, b]) => said.split(a).join(b), l.was) === l.now || (renames.some(([, b]) => String(l.now).includes(b)) && likeness(l.was, l.now) > 0.6)));
  if (follows) return null;
  const place = placeOf(withOwnWords(now.settlement, readEdits(now.dossierEdits)), to) || placeOf(now.settlement, to) || placeOf(was.settlement, from);
  if (!place) return null;
  const gone = half.after.length > 0 && own.length > 0 && own.every((l) => l.was && !l.now);
  const which = itemWord(now.settlement, to);
  /** @type {Act} */
  const act = { act: gone ? 'remove' : half.after.length ? 'change' : 'restore', of: 'words', part: to, ...place };
  return { act, own: own.map((l) => ({ ...(which ? { name: which } : {}), ...l, ...(gone ? { op: /** @type {const} */ ('remove') } : {}) })) };
}

const NOTE_LABELS = Object.freeze({ dmNotes: 'DM notes', aiGuidance: 'Campaign context' });
const paragraphs = (/** @type {unknown} */ v) => String(v || '').split(/\n+/).map((p) => p.trim()).filter(Boolean).map((words) => ({ words }));
/** What of the maker's notes differs, paragraph by paragraph. @param {any} was @param {any} now the pair of either side */
export function notesMoved(was, now) {
  const fields = /** @type {Array<keyof typeof NOTE_LABELS>} */ (['dmNotes', 'aiGuidance']).filter((k) => String(was?.[k] || '') !== String(now?.[k] || ''));
  return { fields, own: fields.flatMap((k) => linesMoved(paragraphs(was?.[k]), paragraphs(now?.[k]), [], { whole: true }).map((l) => ({ ...(fields.length > 1 ? { name: NOTE_LABELS[k] } : {}), ...l }))) };
}

/** Where a card of each sort stands. */
const PAGE_OF = Object.freeze({ institution: 'institutions', person: 'npcs', crisis: 'crisis', event: 'history', tension: 'history' });

/**
 * Everything the maker did with one press, from the older side to the newer.
 * @param {ReadonlyArray<Half>} halves @param {State} was @param {State} now
 * @returns {{ acts: Act[], own: Line[], renames: Array<[string, string]>, cards: OwnCard[] }} `cards`: what came or went whole by the press itself
 */
export function factsOf(halves, was, now) {
  const record = /** @type {import('../../store/lastChange.js').RecordHalf | undefined} */ (halves.find((h) => h.road === 'record' && h.steps.length > 0));
  /** @type {{ acts: Act[], own: Line[], renames: Array<[string, string]> }} */
  const told = record ? factsOfSteps(record, was, now) : { acts: [], own: [], renames: [] };
  // a power that another size calls by another name (the Manor, the Gentry) is one power, told by its two names
  if (record) for (const [old, said] of calledAnewBetween(was.settlement, now.settlement)) { told.own.push(...moved('Power', old, said)); told.renames.push([old, said]); }
  const name = halves.find((h) => h.road === 'name');
  if (name?.road === 'name' && name.before && name.after && name.before !== name.after) {
    told.acts.push({ act: 'rename', of: 'town', was: name.before, name: name.after });
    told.renames.push([name.before, name.after]);
  }
  const parts = /** @type {Array<import('../../store/lastChange.js').PartHalf>} */ (halves.filter((h) => h.road === 'part'));
  // a past event's own words may give it another name, which the words of other parts then take
  const events = parts.filter((h) => h.address.startsWith('card:event:')).flatMap((h) => { const [a, b] = [wordsOn(was, addressAt(h, 'before')).get('name')?.words, wordsOn(now, h.address).get('name')?.words]; return a && b && a !== b ? [/** @type {[string, string]} */ ([a, b])] : []; });
  told.renames.push(...events);
  for (const part of parts) {
    const written = writtenOn(halves, part, was, now, told.renames, !!record);
    if (!written) continue;
    // the words written with a tie's or a conflict's new two stand on its lines already
    if (told.acts.some((a) => (a.of === 'tie' || a.of === 'conflict') && a.name === written.act.name && a.other === written.act.other)) continue;
    told.acts.push(written.act);
    told.own.push(...written.own);
  }
  const notes = halves.find((h) => h.road === 'notes');
  if (notes?.road === 'notes') {
    const { fields, own } = notesMoved(notes.before, notes.after);
    if (fields.length) { told.acts.push({ act: 'change', of: 'notes', fields }); told.own.push(...own); }
  }
  const cards = told.acts.flatMap((a) => ((a.act === 'add' || a.act === 'remove') && a.name && Object.hasOwn(PAGE_OF, a.of) ? [{ op: a.act, of: a.of, name: a.name, page: PAGE_OF[/** @type {keyof typeof PAGE_OF} */ (a.of)] }] : []));
  return { ...told, cards };
}

/** The things a sentence can name of one state, each by what it is known by and the word a list says for it. @param {State} state @returns {Array<{ key: string, kind: Kind, name: string, plain: string }>} */
function thingsOf(state) {
  const s = state.settlement;
  const history = historyShown(s, readEdits(state.dossierEdits));
  const stress = [s?.stress].flat().filter((e) => e && typeof e === 'object' && e.type);
  /** @param {any[]} rows @param {Kind} kind @param {(row: any) => [string, string, string?]} read */
  const run = (rows, kind, read) => rows.filter(Boolean).map((row) => { const [key, name, plain = name] = read(row); return { key, kind, name, plain }; });
  return [
    ...run(list(s?.institutions).filter((i) => i?.name), 'institutions', (i) => [`institution:${i.name}`, instName(i.name, s)]),
    ...run(list(s?.npcs), 'people', (p) => [`person:${p.id ?? p.name}`, String(p.name || '')]),
    ...run(list(s?.powerStructure?.factions), 'powers', (f) => [`power:${f.id || f.faction || f.name}`, String(f.faction || f.name || '')]),
    ...run(stress, 'crises', (e) => [`crisis:${e.type}`, crisisName(e.type)]),
    ...run(list(s?.economicState?.primaryExports).map((label) => ({ label })), 'goods', ({ label }) => [`export:${label}`, String(goodNamePrinted(tradeMarkOf(label).label, s)), goodName(label, 'export', s)]),
    ...run(list(s?.economicState?.primaryImports).map((label) => ({ label })), 'goods', ({ label }) => [`import:${label}`, String(goodNamePrinted(tradeMarkOf(label).label, s)), goodName(label, 'import', s)]),
    ...run(list(history?.historicalEvents), 'history', (e) => [`event:${CARD_KINDS.event.idOf(e)}`, eventOf(e, history || {}).name]),
    ...run(list(history?.currentTensions), 'history', (t) => [`tension:${CARD_KINDS.tension.idOf(t)}`, tensionOf(t, s).label]),
    ...run(resourcesPrinted(s).map((key) => ({ key })), 'settlement', ({ key }) => [`resource:${key}`, resourceDisplayName(String(key))]),
  ].filter((t) => t.name);
}

/** The kinds a list says once, before their first name, as the change pages do (copy/townPages.js); what is none of them goes first, by its name alone. */
const SAID = /** @type {const} */ (['power', 'export', 'import']);
/** @param {{ key: string }} t */
const sortOf = (t) => t.key.slice(0, t.key.indexOf(':'));
/** @param {ReadonlyArray<{ key: string, name: string }>} things @returns {string[]} */
function namesSaid(things) {
  const of = (/** @type {(t: { key: string }) => boolean} */ asked) => [...new Set(things.filter(asked).map((t) => t.name))];
  return [...of((t) => !SAID.some((sort) => sort === sortOf(t))), ...SAID.flatMap((sort) => kindSaid(sort, of((t) => sortOf(t) === sort)))];
}

/**
 * What came and what went between two states besides the maker's own acts, by name, and the kinds it stands under.
 * @param {State} was @param {State} now @param {ReadonlyArray<Act>} acts @param {ReadonlyArray<[string, string]>} renames
 * @returns {{ added: string[], removed: string[], kinds: Kind[] }}
 */
export function cameAndWent(was, now, acts, renames) {
  const [a, b] = [thingsOf(was), thingsOf(now)];
  const [had, has] = [new Set(a.map((t) => t.key)), new Set(b.map((t) => t.key))];
  const renamed = new Set(renames.flat());
  const mine = (/** @type {'add' | 'remove'} */ act, /** @type {{ key: string, plain: string }} */ t) => renamed.has(t.plain)
    || acts.some((x) => x.act === act && t.key.startsWith(`${x.of}:`) && (x.name === t.plain || String(x.name).startsWith(`${t.plain}, for a `)));
  const came = b.filter((t) => !had.has(t.key) && !mine('add', t));
  const went = a.filter((t) => !has.has(t.key) && !mine('remove', t));
  // a thing that came and went under one name only took another key
  const sameName = (/** @type {{ key: string, name: string }} */ t) => `${sortOf(t)}:${t.name}`;
  const [names, gone] = [new Set(came.map(sameName)), new Set(went.map(sameName))];
  const [added, removed] = [came.filter((t) => !gone.has(sameName(t))), went.filter((t) => !names.has(sameName(t)))];
  return { added: namesSaid(added), removed: namesSaid(removed), kinds: [...new Set([...added, ...removed].map((t) => t.kind))] };
}
