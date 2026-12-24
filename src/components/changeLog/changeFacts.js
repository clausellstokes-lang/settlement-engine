import { entityIdFor, eventIdFor } from '../../domain/dossier/entityLinks.js';
import { factionIdFromName } from '../../lib/entities.js';
import { CARD_KINDS } from '../../domain/display/galleryVeil.js';
import { withHistoryShown } from '../../domain/display/historyShown.js';
import { printRecordOf } from '../../domain/display/printRecord.js';
import { goodNamePrinted } from '../../domain/display/goodNamesPrinted.js';
import { tradePillWord } from '../../domain/display/tradePillWord.js';
import { townRumorsOf } from '../../domain/rumors/townRumors.js';
import { rumourEditsOf } from '../../domain/rumors/rumourEdits.js';
import { governmentNameOf } from '../../domain/seat/governmentRecord.js';
import { printedGovernmentName } from '../../data/governmentGrid.js';
import { withOwnWords } from '../../domain/editKit/ownWords.js';
import { readEdits } from '../../domain/editKit/editEntry.js';
import { partAt, partFrame } from '../../domain/editKit/partFields.js';
import { addressAt } from '../../store/lastChangeReads.js';
import { eventOf, tensionOf } from '../new/tabs/historyView.js';
import { upperFirst } from '../new/tabs/economicsView.js';
import { headIn } from '../../design/organic/deviceChoices.js';
import { TOWN_PAGE_WORDS as W } from '../../copy/townPages.js';
import { crisisName, forItsSize, instName, summary } from '../townPages/changeSummary.js';
import { rulersMoved } from '../townPages/heldNames.js';
import { tellTogether } from '../townPages/tellTogether.js';
import { placeShown } from '../townPages/placeShown.js';
import { PLACE_PARTS } from '../../domain/changeLog/changeLog.js';
import { resourceStateOf } from '../../domain/townEdit/placeFit.js';
import { resourceDisplayName } from '../../domain/display/resourceDisplayName.js';

/**
 * changeLog/changeFacts.js: WHAT A SAVED CHANGE DID, AS FACTS (CHRONICLE 1). From the halves of the one change the bookmark's "Undo" knows
 * (store/lastChange.js) it reads what was done to what, by the names the pages printed that day, and what came with it, by the change pages'
 * own reading (changeSummary.js, heldNames.js). It writes nothing and says no sentence.
 *
 * THE FIRST THING WRITTEN IS WHAT THE MAKER DID. Words that move with a record's change (a new name reaching them, a deleted card's words going)
 * are halves of the same press and no line of their own: a record's steps speak first, then a new name, then the first part's words.
 *
 * @typedef {import('../../domain/changeLog/changeLog.js').Act} Act
 * @typedef {import('../../domain/changeLog/changeLog.js').Along} Along
 * @typedef {import('../../store/lastChange.js').Half} Half
 * @typedef {import('../../store/lastChange.js').Side} Side
 */

/** @param {unknown} v @returns {any[]} */
const list = (v) => (Array.isArray(v) ? v : []);
/** @param {any} town @param {unknown} id */
const personOf = (town, id) => list(town?.npcs).find((p) => p && String(p.id) === String(id)) || null;
/** @param {any} history @param {'event' | 'tension'} kind @param {unknown} id */
const entryOf = (history, kind, id) => list(kind === 'event' ? history?.historicalEvents : history?.currentTensions).find((e) => CARD_KINDS[kind].idOf(e) === String(id)) || null;
/** The history as the maker's page prints it, their own words in their places. @param {any} town @param {ReturnType<typeof readEdits>} edits */
const historyShown = (town, edits) => printRecordOf(withHistoryShown(withOwnWords(town, edits)), { audience: 'owner' }).history;
/** The two of a tie, or of a quarrel, as its card names them. @param {any} town @param {'tie' | 'quarrel'} kind @param {unknown} id */
function twoOf(town, kind, id) {
  const card = kind === 'tie' ? list(town?.relationships).find((t) => CARD_KINDS.relationship.idOf(t) === String(id) || String(t?.id) === String(id))
    : [...list(town?.conflicts), ...list(town?.powerStructure?.conflicts)].find((c) => CARD_KINDS.conflict.idOf(c) === String(id));
  if (!card) return null;
  if (kind === 'quarrel') return { name: String(card.parties?.[0] || ''), id: powerId(town, card.parties?.[0]), other: String(card.parties?.[1] || ''), otherId: powerId(town, card.parties?.[1]) };
  const [a, b] = [personOf(town, card.from), personOf(town, card.to)];
  return { name: String(a?.name || card.npc1Name || ''), id: String(a?.id ?? ''), other: String(b?.name || card.npc2Name || ''), otherId: String(b?.id ?? '') };
}
/** What a link to a power knows it by: its own lasting id where it has one, else its name's. @param {any} town @param {unknown} name @returns {string} */
const powerId = (town, name) => String(list(town?.powerStructure?.factions).find((f) => (f?.faction || f?.name) === name)?.id || factionIdFromName(String(name ?? '')) || '');
/** A good by the word its page prints. @param {unknown} label @param {'export' | 'import'} side */
const goodName = (label, side) => upperFirst(String(goodNamePrinted(tradePillWord(String(label ?? ''), side === 'export' ? 'exports' : 'imports'))));

/** The rumours a maker added, changed and took out between two records. @param {any} before @param {any} after @returns {Act[]} */
function rumoursMoved(before, after) {
  const [was, now] = [rumourEditsOf(before), rumourEditsOf(after)];
  const same = (/** @type {unknown} */ a, /** @type {unknown} */ b) => JSON.stringify(a) === JSON.stringify(b);
  const made = new Set(townRumorsOf(after).map((r) => String(r.id)));
  const [had, has] = [was.added, now.added];
  const gone = (/** @type {typeof was} */ e) => new Set(e.removed || []);
  const back = [...gone(was)].filter((id) => !gone(now).has(id) && made.has(id)).length;
  const add = has.filter((r) => !had.some((h) => h.id === r.id)).length + back;
  const remove = had.filter((r) => !has.some((h) => h.id === r.id)).length + [...gone(now)].filter((id) => !gone(was).has(id)).length;
  const change = has.filter((r) => had.some((h) => h.id === r.id && !same(h, r))).length
    + [...new Set([...Object.keys(was.edits), ...Object.keys(now.edits)])].filter((id) => !gone(now).has(id) && !gone(was).has(id) && !same(was.edits[id], now.edits[id])).length;
  return /** @type {Act[]} */ ([['add', add], ['change', change], ['remove', remove]].filter(([, n]) => Number(n) > 0).map(([act, n]) => ({ act, of: 'rumour', n })));
}

/**
 * What the maker pressed, step by step, each thing once.
 * @param {import('../../store/lastChange.js').RecordHalf} half @param {ReturnType<typeof readEdits>} [edits] the maker's own words as they stood before @returns {Act[]}
 */
export function actsOfSteps(half, edits = []) {
  /** @type {Map<string, Act>} */
  const acts = new Map();
  /** @param {string} key @param {Act} act */
  const put = (key, act) => {
    const held = acts.get(key);
    // come and gone in one press, or gone and back: neither
    if (held && ((held.act === 'add' && act.act === 'remove') || (held.act === 'remove' && act.act === 'add'))) { acts.delete(key); return; }
    if (held?.act === 'add') { acts.set(key, { ...held, ...(act.name ? { name: act.name } : {}) }); return; }
    if (held?.act === 'rename' && act.act === 'rename') { if (held.was === act.name) acts.delete(key); else acts.set(key, { ...act, was: held.was }); return; }
    if (held?.act === 'change' && act.act === 'change') { acts.set(key, { ...held, ...act, fields: [...new Set([...(held.fields || []), ...(act.fields || [])])] }); return; }
    acts.set(key, act);
  };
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
        const [was, now] = [personOf(before, c.id), personOf(after, c.id)];
        if (!now) break;
        const added = acts.get(`person:${c.id}`)?.act === 'add';
        if (c.attribute !== 'name' && !added) {
          const part = c.part || (c.attribute === 'goal' ? 'short' : c.attribute === 'temperament' ? 'temperament' : '');
          put(`person:${c.id}`, { act: 'change', of: 'person', id: String(c.id), name: String(now.name), fields: [`${c.attribute}${part ? `:${part}` : ''}`] });
        } else if (added) put(`person:${c.id}`, { act: 'change', of: 'person', name: String(now.name) });
        else if (was && was.name !== now.name) {
          put(`name:${c.id}`, { act: 'rename', of: 'person', id: String(c.id), was: String(was.name), name: String(now.name) });
          const changed = acts.get(`person:${c.id}`);
          if (changed) acts.set(`person:${c.id}`, { ...changed, name: String(now.name) });
        }
        break;
      }
      case 'add-institution': case 'remove-institution': {
        const act = c.kind === 'add-institution' ? 'add' : 'remove';
        const row = list((act === 'add' ? after : before)?.institutions).find((i) => i?.name === c.name) || { name: c.name };
        put(`institution:${c.name}`, { act, of: 'institution', id: entityIdFor('institution', row), name: instName(c.name, act === 'add' ? after : before) });
        break;
      }
      case 'set-backs': put(`backs:${c.house}`, { act: 'change', of: 'backs', id: entityIdFor('institution', list(after?.institutions).find((i) => i?.name === c.house) || { name: c.house }), name: instName(c.house, after) }); break;
      case 'add-export': case 'remove-export': case 'add-import': case 'remove-import': {
        const [act, side] = /** @type {['add' | 'remove', 'export' | 'import']} */ (c.kind.split('-'));
        put(`${side}:${c.label}`, { act, of: side, name: goodName(c.label, side) });
        break;
      }
      case 'add-crisis': case 'remove-crisis': put(`crisis:${c.type}`, { act: c.kind === 'add-crisis' ? 'add' : 'remove', of: 'crisis', id: `crisis.${c.type}`, name: crisisName(c.type) }); break;
      case 'rename-powers': for (const [was, now] of list(c.renames)) {
        const name = String(now).trim();
        // the second new name of one press stands over the first
        const first = [...acts].find(([, a]) => a.act === 'rename' && a.of === 'power' && a.name === was);
        if (first) { acts.delete(first[0]); if (first[1].was === name) continue; }
        acts.set(`power:${name}`, { act: 'rename', of: 'power', id: powerId(after, name), was: first?.[1].was || String(was), name });
      } break;
      case 'rename-government': case 'choose-government': {
        const [was, now] = [before, after].map((s) => String(printedGovernmentName(governmentNameOf(s)) || ''));
        if (now) put(`government:${c.kind}`, c.kind === 'choose-government' ? { act: 'choose', of: 'government', id: factionIdFromName(now) || '', name: now } : { act: 'rename', of: 'government', id: factionIdFromName(now) || '', was, name: now });
        break;
      }
      case 'choose-ruler': acts.set('ruler', { act: 'choose', of: 'ruler', id: powerId(after, c.power), name: String(c.power) }); break;
      case 'edit-rumours': break; // told once, from the first record to the last
      case 'remove-event': case 'remove-tension': {
        const kind = c.kind === 'remove-event' ? 'event' : 'tension';
        const history = historyShown(before, edits);
        const entry = entryOf(history, kind, c.id);
        if (entry) put(`${kind}:${c.id}`, { act: 'remove', of: kind, id: String((kind === 'event' && eventIdFor(entry)) || ''), name: kind === 'event' ? eventOf(entry, history || {}).name : tensionOf(entry, before).label });
        break;
      }
      case 'remove-tie': case 'remove-quarrel': case 'set-tie': case 'set-quarrel': {
        const kind = c.kind.endsWith('tie') ? 'tie' : 'quarrel';
        const removes = c.kind.startsWith('remove');
        // a tie or a quarrel laid between others may take a new address: the door's line says which
        const next = removes ? c.id : list(delta).find((l) => l.op === 'add' && l.thing?.kind === kind)?.thing.id ?? c.id;
        const two = twoOf(removes ? before : after, kind, next) || twoOf(before, kind, c.id);
        if (!two?.name || !two.other) break;
        if (acts.get(`${kind}:${c.id}`)?.act === 'change') acts.delete(`${kind}:${c.id}`);
        put(`${kind}:${next}`, { act: removes ? 'remove' : 'change', of: kind, ...two });
        break;
      }
      case 'change-place': {
        const [was, now] = [before, after].map(placeShown);
        for (const part of PLACE_PARTS) if (was[part] !== now[part]) {
          const first = acts.get(`place:${part}`)?.was ?? was[part];
          if (first === now[part]) acts.delete(`place:${part}`); else acts.set(`place:${part}`, { act: 'change', of: part, was: first, name: now[part] });
        }
        break;
      }
      case 'change-resource': {
        const [was, now] = [half.before, after].map((s) => resourceStateOf(s?.config, String(c.key)));
        const [there, state] = [`resource:${c.key}`, `state:${c.key}`];
        const thing = /** @type {const} */ ({ of: 'resource', name: resourceDisplayName(String(c.key)) });
        for (const key of [there, state]) acts.delete(key);
        if (was === 'none' && now !== 'none') acts.set(there, { act: 'add', ...thing });
        if (was !== 'none' && now === 'none') acts.set(there, { act: 'remove', ...thing });
        if (now !== 'none' && now !== (was === 'none' ? 'there' : was)) acts.set(state, { act: 'change', ...thing, other: now });
        break;
      }
      default: break;
    }
    before = after;
  }
  if (half.steps.some((s) => s.change?.kind === 'edit-rumours')) for (const act of rumoursMoved(half.before, half.after)) acts.set(`rumour:${act.act}`, act);
  // two sizes of one institution print alike: each then says which settlement it is for, as the change pages say it
  const houses = [...acts].filter(([, a]) => a.of === 'institution');
  for (const [key, act] of houses) if (houses.some(([k, a]) => k !== key && a.name === act.name)) acts.set(key, { ...act, name: forItsSize(String(act.name), key.slice('institution:'.length)) });
  return [...acts.values()];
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
    case 'card:conflict': { const two = twoOf(record, 'quarrel', CARD_KINDS.conflict.idOf(card)); return two && { on: 'quarrel', ...two }; }
    default: return { on: 'place', name: headIn(String(frame.heading)) };
  }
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

/** Everything the maker did with one press. @param {ReadonlyArray<Half>} halves @param {any} row the saved row as it stands now @returns {Act[]} */
export function actsOf(halves, row) {
  const steps = halves.filter((h) => h.road === 'record').flatMap((h) => actsOfSteps(/** @type {any} */ (h), editsAt(row?.dossier_edits, halves, 'before')));
  const name = halves.find((h) => h.road === 'name');
  const renamed = /** @type {Act[]} */ (name?.road === 'name' && name.before && name.after ? [{ act: 'rename', of: 'town', was: name.before, name: name.after }] : []);
  // "Change settlement" writes the place and the new name with one press: each keeps its words
  if (steps.length || halves.some((h) => h.road === 'record' && h.steps.length)) return [...steps, ...renamed];
  if (name) return renamed;
  const notes = halves.find((h) => h.road === 'notes');
  if (notes?.road === 'notes') {
    const fields = ['aiGuidance', 'dmNotes'].filter((k) => notes.before[/** @type {'dmNotes'} */ (k)] !== notes.after[/** @type {'dmNotes'} */ (k)]);
    return fields.length ? [{ act: 'change', of: 'notes', fields }] : [];
  }
  const part = halves.find((h) => h.road === 'part');
  if (part?.road !== 'part') return [];
  const record = withOwnWords(row?.settlement, readEdits(row?.dossier_edits));
  const place = placeOf(record, part.address) || placeOf(row?.settlement, part.address);
  return place ? [{ act: part.after.length ? 'change' : 'restore', of: 'words', part: part.address, ...place }] : [];
}

/** @param {any} line @param {ReadonlyArray<any>} changes was this the press itself? */
const isPressed = (line, changes) => line.op !== 'change' && changes.some((c) => {
  const t = line.thing || {};
  switch (c?.kind) {
    case 'add-institution': case 'remove-institution': return t.kind === 'institution' && t.name === c.name;
    case 'add-export': case 'remove-export': return t.kind === 'export' && t.label === c.label;
    case 'add-import': case 'remove-import': return t.kind === 'import' && t.label === c.label;
    case 'add-crisis': case 'remove-crisis': return t.kind === 'crisis' && t.type === c.type;
    case 'remove-person': return t.kind === 'person' && String(t.id) === String(c.id);
    case 'add-person': return t.kind === 'person' && line.op === 'add' && line.cause === 'added';
    case 'remove-event': return t.kind === 'event' && t.id === c.id;
    case 'remove-tension': return t.kind === 'tension' && t.id === c.id;
    case 'remove-tie': case 'set-tie': return t.kind === 'tie';
    case 'remove-quarrel': case 'set-quarrel': return t.kind === 'quarrel';
    default: return false;
  }
});

/** What came with the press, as the change pages tell it before Save; null where nothing did. @param {ReadonlyArray<Half>} halves @param {ReadonlyArray<Act>} acts @returns {Along | null} */
export function alongOf(halves, acts) {
  const half = /** @type {import('../../store/lastChange.js').RecordHalf | undefined} */ (halves.find((h) => h.road === 'record' && h.steps.length > 0));
  if (!half) return null;
  const changes = half.steps.map((s) => s.change);
  const together = tellTogether(half.steps.map((s) => ({ delta: list(s.delta), left: list(s.left) })));
  const mine = new Set(acts.filter((a) => a.of === 'person').map((a) => a.id));
  const told = summary({
    delta: together.delta.filter((l) => !isPressed(l, changes) && l.thing?.kind !== 'government' && !(l.op !== 'change' && l.thing?.kind === 'person' && mine.has(String(l.thing.id)))),
    left: together.left.filter((l) => l.cause !== 'name_still_stands'),
  }, half.before, half.after, { withRole: true, beside: changes.filter((c) => String(c?.kind).endsWith('-institution')).map((c) => String(c.name)) });
  const moved = Object.fromEntries(rulersMoved(half.before, half.after).map(([label, was, now]) => [label, { was, now }]));
  /** @type {Along} */
  const along = {};
  const [size, newSize] = [half.before, half.after].map((s) => placeShown(s).size);
  if (size !== newSize && changes.some((c) => c?.kind === 'change-place')) along.size = { was: size, now: newSize };
  if (told.added.length) along.added = told.added;
  if (told.removed.length) along.removed = told.removed;
  if (moved[W.whoRules]) along.seat = moved[W.whoRules];
  if (moved[W.governmentLabel]) along.government = moved[W.governmentLabel];
  if (moved[W.rulerLabel]) along.ruler = moved[W.rulerLabel];
  if (told.changed.length) along.pages = told.changed;
  return Object.keys(along).length ? along : null;
}

/**
 * The cards that leave with a change, each by its kind and what its list knows it by. @param {ReadonlyArray<Half>} halves @param {Side} [to] the side the settlement now stands on
 * @returns {Array<{ of: 'person' | 'institution' | 'power' | 'crisis' | 'event' | 'tension', key: string }>}
 */
export function cardsLeaving(halves, to = 'after') {
  const half = /** @type {import('../../store/lastChange.js').RecordHalf | undefined} */ (halves.find((h) => h.road === 'record' && h.steps.length > 0));
  if (!half) return [];
  const { delta } = tellTogether(half.steps.map((s) => ({ delta: list(s.delta), left: [] })));
  return delta.filter((l) => l.op === (to === 'after' ? 'remove' : 'add') && ['person', 'institution', 'power', 'crisis', 'event', 'tension'].includes(l.thing?.kind))
    .map(({ thing }) => ({ of: thing.kind, key: String(thing.id ?? thing.name ?? thing.type) }));
}
