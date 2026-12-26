/**
 * changeLog/changeLogWriter.js: ONE ENTRY OF THE CHRONICLE FOR EACH PRESS (CHRONICLE 1 and 2). store/lastChange.js asks for it once a change has landed,
 * "Undo" and "Redo" by their own press, every other door through store/lineAfter.js. Loaded with the first change, never with the page.
 *
 * IT NEVER TOUCHES THE CHANGE, AND NOTHING OF IT IS LOST. The entry is laid at once, with its sentence and the maker's own lines, into this browser's
 * storage (lib/changesWaiting.js) and from there it is sent; beside it stand the two states of the settlement until every page has been read and the
 * entry is filled in (fillEntry.js). What the site was closed over is taken up at its next opening (`resumeChronicle`), what could not be sent goes with
 * the next change, the next opening or the connection. What fails here fails alone and says nothing. Every list is one account's: nothing of another
 * is sent, read or shown.
 *
 * QUICK PRESSES ARE ONE ENTRY: the eyes and the sharing page's fields are gathered for a minute (`gather`).
 *
 * @typedef {import('../../store/lastChange.js').Half} Half
 * @typedef {import('../../domain/changeLog/changeLog.js').Entry} Entry
 * @typedef {import('../../domain/changeLog/changeLog.js').Act} Act
 * @typedef {import('../../domain/changeLog/changeLog.js').Line} Line
 * @typedef {import('../../store/stoodBefore.js').State} State
 * @typedef {import('./fillEntry.js').Sides} Sides
 * @typedef {{ road: 'version', before: State, after: State, version: { at?: string, name?: string, kind?: string } }} VersionHalf a version laid back
 * @typedef {{ act: Act, was: string, now: string, own?: Line[], follows?: true }} Piece one quick press: what stood before it, what stands after, and the act
 *   it is; `own`: its own lines; `follows`: carried along by another press, so its line stands beneath that one's sentence
 */
import { sameJson } from '../../kernel/sameJson.js';
import { kindsOf } from '../../domain/changeLog/changeLog.js';
import { rowOfSave, viewerOf } from '../../store/lastChangeReads.js';
import { stateOfRow } from '../../store/stoodBefore.js';
import { inHand, newId } from '../../store/pressIds.js';
import { narrationFollowed } from '../../store/narrationFollows.js';
import { alsoAsTyped, townPrinted } from '../../domain/display/townPrinted.js';
import { addChange } from '../../lib/settlementChanges.js';
import { changeWaiting, waitingIn } from '../../lib/changesWaiting.js';
import { cameAndWent, editsAt, factsOf } from './changeFacts.js';
import { tellEntry } from './changeLogNews.js';
import { sentenceText } from './changeLogWords.js';
import { pagesReader } from './pagesReader.js';

const GATHER_MS = 60_000;
/** The live states of the entries still being read, so that a session never reads back what it holds. @type {Map<string, Sides>} */
const live = new Map();
/** The work in its turn: the sending, and the reading of the pages. @type {Record<'send' | 'read', Promise<void>>} */
const turn = { send: Promise.resolve(), read: Promise.resolve() };
/** @type {Map<string, ReturnType<typeof setTimeout>>} */
const clocks = new Map();

/** @param {'send' | 'read'} of @param {() => Promise<void>} work @returns {Promise<void>} */
const inTurn = (of, work) => { turn[of] = turn[of].then(work).catch(() => {}); return turn[of]; };
const codeOf = (/** @type {any} */ error) => String(error?.code || '');

/** What waits to be sent, sent in its order. @param {() => any} get @param {string | null} ownerId */
const send = (get, ownerId) => inTurn('send', async () => {
  for (const { saveId, entry } of waitingIn('sending', ownerId)) {
    // another account's session now: nothing of the one before is sent
    if (viewerOf(get()) !== ownerId) return;
    const mine = (/** @type {any} */ x) => x.saveId === saveId && x.entry?.id === entry?.id;
    const state = get();
    const gone = !rowOfSave(state, saveId) && state.savedSettlementsLoaded === true;
    try {
      await addChange(saveId, entry);
    } catch (error) {
      const code = codeOf(error);
      // too large to be kept with everything it opens to: its line stands, and says that the pages are not told
      if (code === 'SC413' && entry.things?.length) changeWaiting('sending', ownerId, (list) => list.map((x) => (mine(x) ? { saveId, entry: { ...entry, things: [], missed: [...new Set(entry.things.map((/** @type {any} */ t) => t.page))] } } : x)));
      // the settlement is deleted: there is no Chronicle for it to stand in
      if (code === 'SC404' && gone) { changeWaiting('sending', ownerId, (list) => list.filter((x) => !mine(x))); continue; }
      if (code.startsWith('SC4') && code !== 'SC401' && code !== 'SC429') continue; // this one waits; the others go on
      return;
    }
    // filled in while it was on its way: the fuller one is still to go
    const full = (/** @type {any} */ x) => mine(x) && (x.entry.things != null) === (entry.things != null);
    changeWaiting('sending', ownerId, (list) => list.filter((x) => !full(x)));
  }
});

/** An entry into this browser's storage and on its way. @param {() => any} get @param {string} saveId @param {string | null} ownerId @param {Entry} entry */
function lay(get, saveId, ownerId, entry) {
  changeWaiting('sending', ownerId, (list) => {
    const at = list.findIndex((x) => x.saveId === saveId && x.entry?.id === entry.id);
    return at < 0 ? [...list, { saveId, entry }] : list.map((x, i) => (i === at ? { saveId, entry } : x));
  });
  tellEntry(saveId, entry);
  void send(get, ownerId);
}

/** The pages of every entry still open, read one after another. @param {() => any} get @param {string | null} ownerId */
const read = (get, ownerId) => inTurn('read', async () => {
  for (const held of waitingIn('reading', ownerId)) {
    if (viewerOf(get()) !== ownerId) return;
    const { saveId, entry } = held;
    const [{ fillEntry }, reads] = await Promise.all([import('./fillEntry.js'), pagesReader()]);
    if (!reads) return; // nobody to read them yet: it waits for the next opening
    // one that cannot be read now waits, and holds up none after it
    const full = await fillEntry(entry, live.get(entry.id) || held.sides, reads).catch(() => null);
    if (!full) continue;
    if (viewerOf(get()) !== ownerId) return;
    // what came to it while its pages were read (`followOn`) stands in it too
    const came = waitingIn('reading', ownerId).find((x) => x.entry?.id === entry.id)?.entry.own.slice(entry.own.length) || [];
    lay(get, saveId, ownerId, came.length ? { ...full, own: [...full.own, ...came] } : full);
    changeWaiting('reading', ownerId, (list) => list.filter((x) => x.entry?.id !== entry.id));
    live.delete(entry.id);
  }
});

const same = (/** @type {unknown} */ a, /** @type {unknown} */ b) => sameJson(a ?? null, b ?? null);
/** @param {State} a @param {State} b */
const differ = (a, b) => !same(a.settlement, b.settlement) || !same(a.dossierEdits, b.dossierEdits) || !same(a.aiData, b.aiData);

/**
 * One entry with the two states it is read from. @param {() => any} get @param {string} saveId @param {{ id?: string, at: string, by?: 'undo' | 'redo', acts: Act[], own: Line[] }} said
 * @param {Sides | null} sides null: nothing the pages print has changed
 */
function layWith(get, saveId, { id = newId(), at, by, acts, own }, sides) {
  const ownerId = viewerOf(get());
  const came = sides ? cameAndWent(sides.before, sides.after, by === 'undo' ? turned(acts) : acts, sides.renames) : { added: [], removed: [], kinds: [] };
  // stored as the pages print them that day
  const said = acts.map(printedAct);
  const more = { ...(came.added.length ? { added: came.added.map(townPrinted) } : {}), ...(came.removed.length ? { removed: came.removed.map(townPrinted) } : {}) };
  /** @type {Entry} */
  const entry = { id, at, kinds: kindsOf(acts, came.kinds), acts: said, own, ...(by ? { by } : {}), ...(Object.keys(more).length ? { more } : {}), ...(sides ? { open: /** @type {const} */ (true), things: null } : { things: [] }) };
  if (sides) {
    live.set(entry.id, sides);
    changeWaiting('reading', ownerId, (list) => [...list, { saveId, entry, sides }]);
  }
  lay(get, saveId, ownerId, entry);
  if (!sides) return;
  // a new name is still on its way into the narration: the standing side is read once it has come there
  const follows = narrationFollowed(saveId);
  if (follows) void inTurn('read', async () => {
    await follows;
    const { aiSettlement, aiDailyLife } = rowOfSave(get(), saveId)?.aiData || {};
    if (!aiSettlement && !aiDailyLife) return;
    const now = { ...sides, after: { ...sides.after, aiData: { ...sides.after.aiData, aiSettlement, aiDailyLife } } };
    live.set(entry.id, now);
    changeWaiting('reading', ownerId, (list) => list.map((x) => (x.entry?.id === entry.id ? { ...x, sides: now } : x)));
  });
  void read(get, ownerId);
}
/** An act's names as the pages print them. @param {Act} act @returns {Act} */
const printedAct = (act) => ({ ...act, ...(act.name ? { name: townPrinted(act.name) } : {}), ...(act.was ? { was: townPrinted(act.was) } : {}), ...(act.other ? { other: townPrinted(act.other) } : {}) });
/** The acts the other way round, as "Undo" does them. @param {ReadonlyArray<Act>} acts @returns {Act[]} */
const turned = (acts) => acts.map((a) => ({ ...a, act: a.act === 'add' ? 'remove' : a.act === 'remove' ? 'add' : a.act }));
/** @param {ReadonlyArray<Line>} own @returns {Line[]} */
const turnedLines = (own) => own.map(({ was, now, op, ...line }) => ({ ...line, ...(now ? { was: now } : {}), ...(was ? { now: was } : {}), ...(op ? { op: op === 'add' ? 'remove' : 'add' } : {}) }));

/** The settlement on both sides of a press, the older one first. @param {any} row the row as it stands now @param {ReadonlyArray<Half>} halves @param {'undo' | 'redo' | undefined} by @param {State | null} stood @returns {[State, State]} */
function sidesOf(row, halves, by, stood) {
  const record = halves.find((h) => h.road === 'record');
  const name = halves.find((h) => h.road === 'name');
  const notes = halves.find((h) => h.road === 'notes');
  const standing = by === 'undo' ? 'before' : 'after';
  const now = stateOfRow(row);
  const noted = stood && (!record || same(stood.settlement, record[standing === 'after' ? 'before' : 'after'])) && (!name || stood.settlement?.name === name[standing === 'after' ? 'before' : 'after']) ? stood : null;
  const side = (/** @type {'before' | 'after'} */ at) => {
    if (at !== standing && noted) return noted;
    const settlement = record ? record[at] : name && at !== standing ? { ...now.settlement, name: name[at] } : now.settlement;
    const aiData = notes ? { ...now.aiData, dossierNotes: { ...now.aiData?.dossierNotes, ...notes[at] } } : now.aiData;
    return { settlement, dossierEdits: editsAt(row.dossier_edits, halves, at), aiData, name: name ? name[at] : now.name, tier: settlement?.tier || now.tier };
  };
  return [side('before'), side('after')];
}

/**
 * A whole state laid over the settlement: what stands is the row, for a record is opened as it is laid and may stand otherwise than it was remembered;
 * what stood is what the press found. @param {VersionHalf} version @param {any} row @param {'undo' | 'redo' | undefined} by @param {any} stood @returns {[any, any]}
 */
function wholeSides(version, row, by, stood) {
  const now = stateOfRow(row);
  return by === 'undo' ? [now, stood || version.after] : [by && stood ? stood : version.before, now];
}

/**
 * One press of Save, or of "Undo" or "Redo": one entry, however many halves it has.
 * @param {() => any} get @param {import('../../store/pressIds.js').Change & { id: string }} press `row`: as it stood when the press had landed; `stood`: what its door noted before it
 * @returns {Promise<void>}
 */
function logChange(get, { id, saveId, halves, at, by, row, stood }) {
  const version = /** @type {VersionHalf | undefined} */ (halves.find((h) => h.road === 'version'));
  const [before, after] = version ? wholeSides(version, row, by, stood) : sidesOf(row, /** @type {ReadonlyArray<Half>} */ (halves), by, stood);
  // what the maker typed is printed as typed, whatever page is open
  const letGo = alsoAsTyped([before.settlement, after.settlement]);
  try {
    const told = version ? { acts: [/** @type {Act} */ ({ act: 'restore', of: 'version', ...(version.version?.name ? { name: version.version.name } : {}), ...(version.version?.at ? { taken: version.version.at } : {}), ...(version.version?.kind === 'before' || version.version?.kind === 'enhanced' ? { how: version.version.kind } : {}) })], own: [], renames: [], cards: [] }
      : factsOf(/** @type {ReadonlyArray<Half>} */ (halves), before, after);
    if (!told.acts.length && !differ(before, after)) return;
    const acts = told.acts.length ? told.acts : [/** @type {Act} */ ({ act: 'change', of: 'settlement' })];
    const undone = by === 'undo';
    /** @type {Sides} */
    const sides = { before: undone ? after : before, after: undone ? before : after, renames: told.renames, cards: told.cards.map((c) => ({ ...c, op: undone ? (c.op === 'add' ? 'remove' : 'add') : c.op })) };
    if (undone) sides.renames = told.renames.map(([a, b]) => [b, a]);
    layWith(get, String(saveId), { id, at, ...(by ? { by } : {}), acts, own: undone ? turnedLines(told.own) : told.own }, sides);
  } finally { letGo(); }
}

/**
 * One press, from its door (store/pressKept.js): its entry laid, and the press let go of. In another account's session it waits for its own.
 * @param {() => any} get @param {string | null} ownerId @param {import('../../store/pressIds.js').Press} press @returns {Promise<void>}
 */
export async function takePress(get, ownerId, press) {
  if (viewerOf(get()) !== ownerId) return;
  if (press.do === 'change') logChange(get, press);
  else if (press.do === 'act') await logAct(get, press.saveId, press.act, { id: press.id, ...press.said });
  else {
    const { createdLines } = await import('./createdLines.js');
    if (viewerOf(get()) !== ownerId) return;
    await logAct(get, press.saveId, { act: 'add', of: 'settlement' }, { id: 'created', at: press.at, own: createdLines(press.from, press.settlement, press.name) });
  }
  changeWaiting('pressed', ownerId, (list) => list.filter((p) => p.id !== press.id));
}

/** What the versions' page calls its two acts. @param {any} act @returns {Act} */
const actOf = (act) => (act.act === 'snapshot' ? { act: 'add', of: 'snapshot', id: String(act.version ?? ''), ...(act.name ? { name: String(act.name) } : {}), ...(act.taken ? { taken: String(act.taken) } : {}) }
  : act.act === 'snapshot-name' ? { act: 'rename', of: 'snapshot', id: String(act.version ?? ''), name: String(act.name || ''), ...(act.taken ? { taken: String(act.taken) } : {}) } : act);

/**
 * A change that is told by what it is: a snapshot taken, the settlement shared, a campaign joined, a neighbour deleted, the narration made.
 * @param {() => any} get @param {string} saveId @param {any} act one act, or several of one press @param {import('../../store/lineAfter.js').Said} [said] `id`: for the one entry there may be of its sort
 * @returns {Promise<void>}
 */
export async function logAct(get, saveId, act, { at = new Date().toISOString(), own = [], id, before = null, after = null } = {}) {
  const acts = [act].flat().map(actOf);
  // an enhancement is one line: the texts it wrote anew are read on their pages (the owner, 2026-12-26)
  layWith(get, String(saveId), { at, acts, own, ...(id ? { id } : {}) }, before && after && acts[0]?.of !== 'narration' && differ(before, after) ? { before, after, renames: [], cards: [] } : null);
}

/** An act told as a line of its own, beneath the sentence of what brought it. @param {Act} act @returns {Line} */
const statement = (act) => ({ now: sentenceText({ acts: [printedAct(act)] }), op: 'add' });
/** The acts of a minute, the rumours of one way counted together. @param {ReadonlyArray<Piece>} pieces @returns {Act[]} */
function actsOf(pieces) {
  const rumour = (/** @type {Act} */ a) => a.of === 'eye' && a.how === 'rumour';
  const acts = pieces.map((p) => p.act).sort((a, b) => ORDER.indexOf(a.of) - ORDER.indexOf(b.of));
  const counted = /** @type {const} */ (['hide', 'show']).map((way) => ({ way, n: acts.filter((a) => rumour(a) && a.act === way).length })).filter((c) => c.n);
  return [...acts.filter((a) => !rumour(a)), ...counted.map(({ way, n }) => /** @type {Act} */ ({ act: way, of: 'eye', how: 'rumour', n }))];
}
/** @param {Piece} p @returns {Act['act']} */
const coverAct = (p) => (!p.was ? 'add' : p.now ? 'change' : 'remove');
const ORDER = Object.freeze(['switch', 'eye', 'field', 'cover']);

/**
 * What a press carried along a moment after it: a line in its own entry while that is still being read, else an entry of its own.
 * @param {() => any} get @param {string} saveId @param {Act} act @param {(acts: ReadonlyArray<Act>) => boolean} by whether an entry is the press that carried it @param {string} at
 */
export function followOn(get, saveId, act, by, at) {
  const ownerId = viewerOf(get());
  const held = waitingIn('reading', ownerId).filter((x) => x.saveId === String(saveId) && by(x.entry?.acts || [])).pop();
  if (!held) { layWith(get, String(saveId), { at, acts: [act], own: [] }, null); return; }
  const entry = { ...held.entry, own: [...held.entry.own, statement(act)] };
  changeWaiting('reading', ownerId, (list) => list.map((x) => (x.entry?.id === entry.id ? { ...x, entry } : x)));
  lay(get, String(saveId), ownerId, entry);
}

// ── the quick presses of a minute ───────────────────────────────────────────

/** A gathered minute made one entry. @param {() => any} get @param {string | null} ownerId @param {string} saveId */
function endGathering(get, ownerId, saveId) {
  const key = `${ownerId ?? ''}|${saveId}`;
  clearTimeout(clocks.get(key));
  clocks.delete(key);
  if (viewerOf(get()) !== ownerId) return; // it stands in this browser until its own account is here again
  const held = waitingIn('gathering', ownerId).find((g) => g.saveId === saveId);
  if (!held) return;
  // what ended as it began leaves no line; an eye that ends open was opened, whichever way it was pressed first
  const all = /** @type {Piece[]} */ (Object.values(held.pieces || {})).filter((p) => p.was !== p.now).map((p) => (p.act.of === 'cover' ? { ...p, act: { ...p.act, act: coverAct(p) } } : p));
  const led = all.filter((p) => !p.follows);
  // what was carried along stands beneath; with nothing left that carried it, it is the change itself
  const [pieces, along] = led.length ? [led, all.filter((p) => p.follows)] : [all, []];
  if (pieces.length) {
    const fields = pieces.filter((p) => p.act.of === 'field');
    /** @type {Line[]} */
    const own = pieces.flatMap((p) => [...(p.own || []), ...(p.act.of === 'field' ? [{ ...(fields.length > 1 ? { label: FIELD_LABELS[/** @type {keyof typeof FIELD_LABELS} */ (p.act.how)] } : {}), ...(p.was ? { was: p.was } : {}), ...(p.now ? { now: p.now } : {}) }] : [])]);
    layWith(get, saveId, { at: held.at, acts: actsOf(pieces), own: [...own, ...actsOf(along).map(statement), ...along.flatMap((p) => p.own || [])] }, null);
  }
  changeWaiting('gathering', ownerId, (list) => list.filter((g) => g !== held && g.saveId !== saveId));
}
const FIELD_LABELS = Object.freeze({ title: 'Title', summary: 'Summary', description: 'Description' });

/**
 * A quick press, gathered. @param {() => any} get @param {string} saveId @param {Record<string, Piece>} pieces each by what it was pressed on @param {{ at?: string, own?: Line[] }} [said] @returns {void}
 */
export function gather(get, saveId, pieces, { at = new Date().toISOString(), own = [] } = {}) {
  const ownerId = viewerOf(get());
  const id = String(saveId);
  changeWaiting('gathering', ownerId, (list) => {
    const held = list.find((g) => g.saveId === id) || { saveId: id, since: at, pieces: {} };
    const next = { ...held, at, own: [...(held.own || []), ...own], pieces: { ...held.pieces } };
    // of one thing pressed twice: what stood before the first, what stands after the last
    for (const [key, piece] of Object.entries(pieces)) {
      const { follows, ...one } = piece;
      next.pieces[key] = !next.pieces[key] ? piece : { ...one, was: next.pieces[key].was, ...(follows && next.pieces[key].follows ? { follows } : {}) };
    }
    return [...list.filter((g) => g.saveId !== id), next];
  });
  const key = `${ownerId ?? ''}|${id}`;
  if (!clocks.has(key)) clocks.set(key, setTimeout(() => endGathering(get, ownerId, id), GATHER_MS));
}
/** The minute ended now, where something of this settlement is gathered: another press of the sharing page speaks after it. @param {() => any} get @param {unknown} saveId */
export const gatheredNow = (get, saveId) => endGathering(get, viewerOf(get()), String(saveId));

/** What an earlier visit left, or a lost connection, taken up. @param {() => any} get @returns {Promise<void>} */
export async function resumeChronicle(get) {
  const ownerId = viewerOf(get());
  for (const press of waitingIn('pressed', ownerId)) if (!inHand(press.id)) await takePress(get, ownerId, press).catch(() => {});
  for (const g of waitingIn('gathering', ownerId)) if (!clocks.has(`${ownerId ?? ''}|${g.saveId}`)) endGathering(get, ownerId, g.saveId);
  await send(get, ownerId);
  if (waitingIn('reading', ownerId).length) await read(get, ownerId);
}

/** Everything asked for so far, read, and sent or held: for a case. @returns {Promise<void>} */
export async function logSettled() { await turn.read; await turn.send; }
/** Nothing is held in memory any more: for a case. */
export function forgetWaiting() { live.clear(); for (const t of clocks.values()) clearTimeout(t); clocks.clear(); }
