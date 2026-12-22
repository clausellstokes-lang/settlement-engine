import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useHandRailActions } from '../organic/DossierRail.jsx';
import InPlaceQuestion from '../primitives/InPlaceQuestion.jsx';
import Button from '../primitives/Button.jsx';
import { Surface } from '../organic/Manuscript.jsx';
import { useStore } from '../../store/index.js';
import { setLeaveGuard } from '../../hooks/useRoute.js';
import { beginTownEdit, applyTownEditChange, saveTownEdit, cancelTownEdit } from '../../store/townEditSession.js';
import { townRumorsOf, rumorFactsOf } from '../../domain/rumors/townRumors.js';
import { townRumorWordsOf, rumorFrameOf, readyWordsOf, namedSlotsOf } from '../../domain/rumors/rumorWords.js';
import { rumourEditsOf, toldIdsOf, EDIT_RUMOURS, OWN_RUMOUR_PREFIX, ADDABLE_POOLS, RUMOUR_WORDS_MAX, RUMOUR_TRUTH_MAX } from '../../domain/rumors/rumourEdits.js';
import { RUMOR_LINES } from '../../data/rumors/rumorLines.js';
import { liveInstitutions } from '../../domain/institutions/institutionRoster.js';
import { spokenNameOf } from '../../domain/voices/personGrounds.js';
import { houseNameShownIn } from '../../domain/display/churchLinesElsewhere.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { rankAddingRows } from './addingSearch.js';
import DieMark from './DieMark.jsx';
import DeleteChoice from './DeleteChoice.jsx';
import NamesToPress, { linkedNames } from '../editKit/NamesToPress.jsx';
import ReadyTexts from '../editKit/ReadyTexts.jsx';
import NameChoice from './NameChoice.jsx';
import { nameIn } from './rumourNames.js';
import { useLastPress } from './useLastPress.js';
import { takeBackRemoved, owedOf, oweTakeBack, noLongerHeld } from './rumourTakeBack.js';
import { TOWN_PAGE_WORDS as W, refusalLine, searchThisList } from '../../copy/townPages.js';
import '../../styles/editKit.css';
import '../../styles/editKitPage.css';
import './townPages.css';

/**
 * townPages/TownRumoursPage.jsx: ONE RUMOUR, OR A NEW ONE (RUMOURS EDIT 1; the owner's words of about 21:07 UTC on 2026-12-21, "so DMs
 * can edit content or choose from the pool and which NPCs are included. All of this should be made consistent with the other edit pages
 * and the themes."; REMOVING 1, (m), the owner's words of 2026-12-22, "an edit page that focuses specifically on that section of the page
 * you clicked for it"). Drawn by the adding pages' frame (TownAddingPage.jsx) in the tab's place, on the maker's own page, wider than a
 * phone: `rumour:<id>` from the quill beside a rumour's eye (RumourEye.jsx), `rumours:add` from the bookmark's adding action.
 *
 * ONE RUMOUR, in the form of the page of a text (QUILLS 2), its parts by name (the bookmark's links): its words, a field; "Names", the
 * settlement's own, a press puts one in (rumourNames.js); beside the maker's own words the NPCs the truth names (RUMOURS EDIT 2: they change no
 * word, and a place may be left empty); where it is heard, a house the town holds; its truth (the maker's own field where
 * the maker wrote the words); "Delete" last (DeleteChoice.jsx); at the right the ready texts of its own pool. "Add rumour" picks from
 * the town's pool (the search, the die) or takes the maker's own words, and shows what it adds. Nothing is written until Save: ONE step
 * through the working copy's door (`edit-rumours`, the whole overlay under `dmNotes.rumours`), the record saved, then every removed
 * rumour the share lifts taken back in the same save (rumourTakeBack.js). A take-back refused is owed: the page stays, says so, and Save
 * runs what is owed alone, now or when a rumour's page is next opened. Cancel throws it all away; with a change waiting, leaving asks once.
 */

/** The page of one rumour, by its id. */
const ONE = 'rumour:';
/** How many ready texts stand at once. */
const SIX = 6;
const get = () => useStore.getState();
const set = (fn) => useStore.setState(fn);
/** @param {unknown} v @returns {Record<string, any> | null} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Record<string, any>} */ (v) : null);
/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v.trim() : '');
/**
 * The maker's words taken off a rumour of a pool: its people again those its line has a place for, one person in one place. A place left
 * empty beside the maker's words goes back to whom the settlement's own rumour names there, else to one of its people not named yet.
 * @param {Record<string, any>} c @param {string} pool @param {Record<string, string>} told whom a made rumour names, none for an added one
 * @param {ReadonlyArray<{ id: string }>} everyone @returns {Record<string, any>}
 */
const unwritten = (c, pool, told, everyone) => {
  const slots = namedSlotsOf(pool);
  /** @type {Record<string, string>} */ const people = Object.fromEntries(slots.map((k) => [k, c.people?.[k]]).filter(([, v]) => v));
  const named = new Set(Object.values(people));
  for (const k of slots) {
    if (people[k]) continue;
    const back = told[k] && !named.has(told[k]);
    const id = back ? told[k] : everyone.find((p) => !named.has(p.id) && !Object.values(told).includes(p.id))?.id;
    if (!id) continue;
    named.add(id);
    if (!back) people[k] = id;
  }
  return { ...c, words: undefined, people: Object.keys(people).length ? people : undefined };
};
/** A pool's line with its slots shown as a gap. @param {string} text */
const gapped = (text) => text.replace(/\{[^}]*\}/g, '\u2026');
/** A pool's line drawn as the person's page draws an option (TownPersonPage.jsx): its words wrap and stand at the left as a row's. */
const AS_ROW = Object.freeze({ whiteSpace: 'normal', textAlign: 'left', justifyContent: 'flex-start', height: 'auto', lineHeight: 1.4 });
/** A fresh id for an added rumour: never a made rumour's (another prefix), never one used before (64 random bits; no clock). */
const mintId = () => `${OWN_RUMOUR_PREFIX}${[...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, '0')).join('')}`;
/** @param {number} n @param {number} not @returns {number} another place in a list of n */
const another = (n, not) => (n < 2 ? 0 : (not + 1 + Math.floor(Math.random() * (n - 1))) % n);

/**
 * The page, begun again from the saved record where a Save wrote it and its take-back was refused: nothing pressed before that Save is
 * left to undo; the maker's own words not yet added are kept.
 * @param {{ kind: string, saveId: string | number, onClose: () => void }} props
 */
export default function TownRumoursPage(props) {
  const [sitting, setSitting] = useState({ n: 0, own: '' });
  const onAgain = useCallback((/** @type {string} */ own) => setSitting((s) => ({ n: s.n + 1, own })), []);
  return <RumoursSitting key={sitting.n} {...props} typed={sitting.own} onAgain={onAgain} />;
}

/** @param {{ kind: string, saveId: string | number, onClose: () => void, typed: string, onAgain: (own: string) => void }} props */
function RumoursSitting({ kind, saveId, onClose, typed, onAgain }) {
  const row = useStore((s) => (Array.isArray(s.savedSettlements) ? s.savedSettlements : []).find((r) => r && String(r.id) === String(saveId)) || null);
  const [openFault, setOpenFault] = useState(/** @type {null | string} */ (null));
  const [refused, setRefused] = useState(/** @type {null | { code: string, detail?: unknown }} */ (null));
  // WHAT IS OWED (READER 4's F2): a removed rumour's showing not yet taken back, or the press alone; and the record itself, where its
  // own save was refused after the library's row took it
  const [owed, setOwed] = useState(() => owedOf(saveId, row));
  const [recordOwed, setRecordOwed] = useState(false);
  const [saveFault, setSaveFault] = useState(/** @type {null | string} */ (owed));
  const [working, setWorking] = useState(false);
  const [asking, setAsking] = useState(/** @type {null | (() => void)} */ (null));
  const [query, setQuery] = useState('');
  const [own, setOwn] = useState(typed);
  const closedRef = useRef(false);

  const base = row && rec(row.settlement) ? row.settlement : null;
  const stored = useMemo(() => rumourEditsOf(base), [base]);
  const [draft, setDraft] = useState(stored);
  const preview = useMemo(() => (base ? { ...base, dmNotes: { ...(rec(base.dmNotes) || {}), rumours: draft } } : null), [base, draft]);
  // THE RUMOURS THE PAGE SHOWS: the one its quill opened, or those added here and not saved yet
  const one = kind.startsWith(ONE) ? kind.slice(ONE.length) : null;
  const told = useMemo(() => {
    const words = new Map((preview ? townRumorWordsOf(preview) : []).map((w) => [w.id, w]));
    const ids = one ? [one] : draft.added.map((a) => a.id).filter((id) => !stored.added.some((a) => a.id === id));
    return ids.map((id) => {
      // the maker's own rumour stays on the page while its words are empty
      const bare = draft.added.find((a) => a.id === id && !a.pool && !str(a.words));
      return bare ? { id, telling: '', kind: '', so: bare.truth || '' } : words.get(id);
    }).filter((w) => w !== undefined);
  }, [preview, one, stored, draft]);
  const made = useMemo(() => new Map((base ? townRumorsOf(base) : []).map((r) => [r.id, r])), [base]);
  // THE RUMOURS WHOSE "Delete" STANDS AT "Yes" (REMOVING 1, (m)): each keeps its place on the page until Save, which leaves out an added one and
  // lists a made one. A choice or a listing about a rumour the town no longer makes goes with the save
  const [gone, setGone] = useState(/** @type {ReadonlySet<string>} */ (new Set()));
  const left = useCallback((/** @type {any} */ from, /** @type {ReadonlySet<string>} */ out) => {
    const removed = [...(from.removed || []), ...out].filter((id) => made.has(id));
    return { edits: Object.fromEntries(Object.entries(from.edits).filter(([id]) => made.has(id) && !out.has(id))), added: from.added.filter((/** @type {any} */ a) => !out.has(a.id)), ...(removed.length ? { removed } : {}) };
  }, [made]);
  const next = useMemo(() => left(draft, gone), [left, draft, gone]);
  const moved = JSON.stringify(next) !== JSON.stringify(left(stored, new Set()));
  const people = useMemo(() => {
    const map = base ? rumorFactsOf(base).people : new Map();
    return orderByName([...map.entries()].map(([id, n]) => ({ id, name: String(n?.name || id), spoken: String(spokenNameOf(n) || n?.name || id) })), (p) => p.name);
  }, [base]);
  const houses = useMemo(() => (base ? orderByName([...new Set(liveInstitutions(base).map((i) => String(rec(i)?.name || '').trim()).filter(Boolean))]
    .map((name) => ({ key: name, name: String(houseNameShownIn(name, base)) })), (h) => h.name) : []), [base]);
  const names = useMemo(() => (base ? linkedNames(base) : []), [base]);
  // THE WRITING MARK of the field last written in: none until somebody stands in it; `next` is where it goes once the words are laid
  const writeAt = useRef(/** @type {null | { id: string, at: [number, number] }} */ (null));
  const fieldsAt = useRef(/** @type {Record<string, HTMLTextAreaElement | null>} */ ({}));
  const nextMark = useRef(/** @type {null | { id: string, at: [number, number] | null, said: string }} */ (null));
  const poolLines = useMemo(() => ADDABLE_POOLS.filter((pool) => namedSlotsOf(pool).length <= people.length)
    .flatMap((pool) => (RUMOR_LINES[pool] || []).map((l, line) => ({ pool, line, text: gapped(l.text) }))), [people]);
  const found = rankAddingRows(poolLines, query, (r) => [r.text]);

  // THE WORKING COPY: begun when the page opens, thrown away when it closes unless Save wrote it
  useEffect(() => {
    const begun = beginTownEdit(get, set, saveId);
    if (!begun.ok) Promise.resolve().then(() => setOpenFault(begun.code));
    return () => { if (!closedRef.current) cancelTownEdit(get, set); };
  }, [saveId]);
  const close = useCallback(() => { closedRef.current = true; cancelTownEdit(get, set); onClose(); }, [onClose]);
  // THE LEAVE GUARD: while a change is waiting, the site's own navigation asks once
  const clearGuard = useRef(() => {});
  useEffect(() => {
    if (!moved || working) return undefined;
    const clear = setLeaveGuard((go) => { setAsking(() => () => { closedRef.current = true; cancelTownEdit(get, set); go(); }); return false; });
    clearGuard.current = clear;
    return clear;
  }, [moved, working]);

  // THE LAST PRESS HERE, NOT YET SAVED (UNDO 1): the words of one field, a choice, a rumour added, "Delete"
  const { mark, settle, undo } = useLastPress({ get, set, working, now: useMemo(() => ({ draft, gone, own }), [draft, gone, own]),
    lay: (was) => { setDraft(was.draft); setGone(was.gone); setOwn(was.own); setRefused(null); } });
  /** One rumour's choice changed: a made one's under `edits`, an added one's in `added`; `key` names the field whose words are written.
   *  @param {string} id @param {(c: Record<string, any>) => Record<string, any>} fn @param {string} [key] */
  const change = (id, fn, key) => { mark(key && `${key}:${id}`); setDraft((d) => {
    if (id.startsWith(OWN_RUMOUR_PREFIX)) return { ...d, added: d.added.map((a) => (a.id === id ? /** @type {any} */ ({ ...fn(a), id: a.id }) : a)) };
    const next = Object.fromEntries(Object.entries(fn(d.edits[id] || {})).filter(([, v]) => v !== undefined));
    const edits = { ...d.edits };
    if (Object.keys(next).length) edits[id] = next; else delete edits[id];
    return { ...d, edits };
  }); };
  /** A rumour as a line of its pool tells it, the maker's words taken off. @param {Record<string, any>} c @param {string} id */
  const asLine = useCallback((c, id) => {
    const r = made.get(id);
    return unwritten(c, r ? rumorFrameOf(base, r)?.pool || '' : String(c.pool || ''), r ? toldIdsOf(r) : {}, people);
  }, [made, base, people]);
  // THE READY TEXTS of the one rumour: the lines of its own pool, the one the settlement tells first; the die brings the next six
  const [turn, setTurn] = useState(0);
  const lines = useMemo(() => {
    if (!one || !base || !preview) return [];
    const opened = readyWordsOf(base, one).find((l) => l.text === townRumorWordsOf(base).find((w) => w.id === one)?.telling)?.line;
    // told as they would stand in the field, a place left empty beside the maker's own words filled again
    const plain = { edits: draft.edits[one] ? { ...draft.edits, [one]: asLine(draft.edits[one], one) } : draft.edits, added: draft.added.map((a) => (a.id === one && a.pool ? asLine(a, one) : a)) };
    return readyWordsOf(/** @type {any} */ ({ ...preview, dmNotes: { ...preview.dmNotes, rumours: plain } }), one).map((l) => ({ line: l.line, words: l.text })).sort((a, b) => Number(b.line === opened) - Number(a.line === opened) || a.line - b.line);
  }, [one, base, preview, draft, asLine]);
  const turns = Math.ceil(lines.length / SIX);
  const sixNow = lines.slice((turn % (turns || 1)) * SIX, (turn % (turns || 1)) * SIX + SIX);
  /** The NPCs a line of a pool names, by the words it names them with. @param {string} pool @param {Record<string, unknown>} ids */
  const toldByOf = (pool, ids) => namedSlotsOf(pool).map((slot) => ({ slot, id: String(ids[slot] ?? ''), said: people.find((p) => p.id === String(ids[slot] ?? ''))?.spoken || '' }));
  /** A NAME PRESSED: into the rumour's words, or in place of the one it names. @param {any} w @param {import('./rumourNames.js').Told[]} toldBy @param {string} pressed */
  const putName = (w, toldBy, pressed) => {
    // a rumour's words are printed as they are written, so a house goes in by the name its pages print
    const name = { name: pressed, id: people.find((p) => p.name === pressed)?.id };
    const text = fieldsAt.current[w.id]?.value ?? w.telling;
    const got = nameIn({ text, mark: writeAt.current?.id === w.id ? writeAt.current.at : null, name, told: toldBy, names: [...names.map((n) => n.name), ...people.map((p) => p.spoken)] });
    if ('people' in got) {
      nextMark.current = { id: w.id, at: null, said: people.find((p) => p.id === name.id)?.spoken || name.name };
      change(w.id, (c) => ({ ...c, people: { ...(c.people || {}), ...got.people } }));
    } else if (got.words.length <= RUMOUR_WORDS_MAX) {
      nextMark.current = { id: w.id, at: got.mark, said: '' };
      change(w.id, (c) => ({ ...c, words: got.words }));
    }
  };
  useLayoutEffect(() => {
    const to = nextMark.current;
    const field = to && fieldsAt.current[to.id];
    if (!to || !field) return;
    nextMark.current = null;
    const from = to.at ? to.at[0] : field.value.indexOf(to.said);
    if (from < 0) return;
    const at = /** @type {[number, number]} */ (to.at || [from, from + to.said.length]);
    field.focus({ preventScroll: true });
    field.setSelectionRange(at[0], at[1]);
    writeAt.current = { id: to.id, at };
  }, [told]);
  /** @param {string} pool @param {number} line */
  const addFromPool = (pool, line) => {
    const picked = Object.fromEntries(namedSlotsOf(pool).map((slot, i) => [slot, people[i]?.id]).filter(([, v]) => v));
    mark();
    setDraft((d) => ({ ...d, added: [...d.added, { id: mintId(), pool, line, people: picked }] }));
    setQuery('');
  };
  const addOwn = () => {
    const text = own.trim();
    if (!text) return;
    mark();
    setDraft((d) => ({ ...d, added: [...d.added, { id: mintId(), words: text }] }));
    setOwn('');
  };

  const rowNow = () => (Array.isArray(get().savedSettlements) ? get().savedSettlements : []).find((r) => r && String(r.id) === String(saveId)) || row;
  // the maker's own rumour with no words yet is no rumour: Save waits for them
  const saveLive = (moved || recordOwed || !!owed) && !next.added.some((/** @type {any} */ a) => !a.pool && !str(a.words));
  const onSave = async () => {
    if (working || !saveLive) return;
    setWorking(true); setSaveFault(null); setRefused(null);
    let due = !!owed;
    if (moved || recordOwed) {
      // what is written is always what the page shows now, whatever an earlier refused Save had taken
      const taken = await applyTownEditChange(get, set, { kind: EDIT_RUMOURS, rumours: next });
      if (!taken.ok) { setWorking(false); setRefused({ code: taken.code, detail: taken.detail }); return; }
      // THE RUMOURS THIS SAVE TAKES OUT: added ones the record held, and ones the town makes
      const out = [...stored.added.map((a) => a.id), ...made.keys()].filter((id) => gone.has(id));
      const result = await saveTownEdit(get, set);
      // from the moment the library's row holds a rumour no more, its showing is owed; a refused Save laid back leaves the row holding it
      const held = rowNow()?.settlement;
      if (out.some((id) => noLongerHeld(held, id))) { oweTakeBack(saveId); setOwed('take_back_failed'); due = true; }
      if (!result.ok) { setRecordOwed(result.code === 'save_failed'); setWorking(false); setSaveFault(result.code); return; }
      setRecordOwed(false);
    }
    // A REMOVED RUMOUR'S SHOWING TAKEN OUT IN THE SAME SAVE (the chair's ruling Q2), or what an earlier save left owed (F2)
    if (due) {
      const back = await takeBackRemoved({ saveId, save: rowNow(), onRow: (overrides) => { get().updateSavedSettlement?.(saveId, { gallery_member_overrides: overrides }); } });
      // the record is saved: the page begins again from it, says what is owed (`owedOf`), and Save is live for it
      if (!back.ok) { onAgain(own); return; }
    }
    clearGuard.current();
    close();
  };
  const onCancel = () => { if (moved) setAsking(() => close); else close(); };

  const blocked = openFault;
  // THE PAGE'S ACTIONS ARE THE BOOKMARK'S: "Save", then "Cancel", as on every town page
  // "LEAVE THIS EDIT?" ASKED IN PLACE, as every page of the settlement asks it: in the Cancel line's place, or at the page's foot
  const ask = asking ? {
    key: 'town-leave', tone: 'warning', title: W.leaveTitle, body: W.leaveBody, cancelLabel: W.keep, confirmLabel: W.discard,
    onCancel: () => setAsking(null),
    onConfirm: () => { const go = asking; setAsking(null); clearGuard.current(); go?.(); },
  } : null;
  const acts = useMemo(() => [
    ...(blocked ? [] : [{ id: 'town-page-save', words: working ? W.saving : W.save, onAction: onSave, disabled: working || !saveLive }]),
    { id: 'town-page-cancel', words: W.cancel, onAction: onCancel, disabled: working, ask },
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the handlers read the state these name
  ], [asking, working, moved, saveLive, owed, recordOwed, blocked, next, stored, own]);
  const inRail = useHandRailActions(acts, blocked ? null : undo);

  const townName = base?.name || '';
  const heading = one ? W.rumourHeading : W.rumoursHeading;
  return (
    <Surface as="section" className="lk-page ek-page tp-page" aria-label={heading} data-town-page="rumours">
      <div className="ek-page__top">
        <h2 className="ek-page__heading">{heading}</h2>
        {!one && !blocked && <p className="tp-lead" data-town-stays="">{W.changeStays}</p>}
        {saveFault && <p className="tp-line" role="alert" data-town-save-fault={saveFault}>{refusalLine(saveFault, townName)}</p>}
      </div>
      {blocked ? <p className="tp-line" role="status">{refusalLine(blocked, townName)}</p> : (
        <div className="tp-body">
          <div className="tp-list">
            {!one && (
              <section id="tp-rumour-add" data-lk-mark={W.actRumour} className="tp-class" data-town-rumour-adding="">
                <h3 className="tp-class__head">{W.actRumour}</h3>
                <div className="tp-part">
                  <div className="tp-find__field" id="tp-rumour-pool-head">{W.rumourFromPool}</div>
                  <div className="tp-namerow">
                    <input id="tp-rumour-find" className="lk-search tp-find__input" type="text" role="searchbox" autoComplete="off" spellCheck={false} value={query} placeholder={W.searchRumours}
                      aria-label={W.findRumour} aria-describedby="tp-rumour-pool-head" disabled={working} onChange={(e) => setQuery(e.target.value)} />
                    <DieMark label={W.rumourLine} disabled={working || !poolLines.length}
                      onPress={() => { const r = poolLines[Math.floor(Math.random() * poolLines.length)]; addFromPool(r.pool, r.line); }} />
                  </div>
                  {found && (found.length ? (
                    <ul className="tp-roll" data-blot-set="">
                      {found.slice(0, 12).map((r) => (
                        <li key={`${r.pool}:${r.line}`} className="tp-item">
                          <Button variant="secondary" size="sm" style={AS_ROW} aria-pressed={draft.added.some((x) => x.pool === r.pool && x.line === r.line)}
                            disabled={working} onClick={() => addFromPool(r.pool, r.line)}>{r.text}</Button>
                        </li>
                      ))}
                    </ul>
                  ) : <p className="tp-line">{W.nothingFound}</p>)}
                </div>
                <div className="tp-part">
                  <div className="tp-find__field" id="tp-rumour-own-head">{W.rumourOwnWords}</div>
                  <textarea aria-labelledby="tp-rumour-own-head" className="tp-line-edit" rows={1} maxLength={RUMOUR_WORDS_MAX} value={own} disabled={working}
                    onBlur={settle} onChange={(e) => { mark('own'); setOwn(e.target.value.replace(/\n/g, '')); }} />
                  <p className="tp-act"><Button variant="secondary" size="sm" disabled={working || !own.trim()} onClick={addOwn}>{W.add}</Button></p>
                </div>
              </section>
            )}
            {told.map((w) => {
              const r = made.get(w.id);
              const a = w.id.startsWith(OWN_RUMOUR_PREFIX) ? draft.added.find((x) => x.id === w.id) : null;
              const e = a || draft.edits[w.id] || {};
              const pool = r ? rumorFrameOf(base, r)?.pool || '' : a?.pool || '';
              const lines = RUMOR_LINES[pool] || [];
              const named = r ? toldIdsOf(r) : {};
              const written = !!e.words || (!!a && !a.pool);
              const off = working || gone.has(w.id);
              // THE PEOPLE NAMED BESIDE THE MAKER'S OWN WORDS (the chair's order of 2026-12-21): they change no word, a place may be left empty,
              // and a second stands where the rumour had one or once a first is chosen
              const slots = namedSlotsOf(pool);
              const places = (written ? namedSlotsOf(pool, true) : []).map((slot) => ({ slot, value: String(e.people?.[slot] ?? (slots.includes(slot) ? named[slot] : '') ?? '') }))
                .filter((p, i, all) => !i || slots.includes(p.slot) || p.value || all[0].value);
              const place = e.place !== undefined ? e.place : r ? String(r.place?.name || '') : '';
              const toldBy = toldByOf(written ? '' : pool, { ...named, ...(e.people || {}) });
              const keepMark = (/** @type {any} */ ev) => { writeAt.current = { id: w.id, at: [ev.target.selectionStart, ev.target.selectionEnd] }; };
              const headOf = (/** @type {string} */ part) => `tp-rumour-${one ? '' : `${w.id}-`}${part}-head`;
              /** One part, by name; on the page of one rumour the name is the bookmark's link. */
              const section = (/** @type {string} */ part, /** @type {string} */ words_, /** @type {React.ReactNode} */ body) => (
                <section id={one ? `tp-rumour-${part}` : undefined} data-lk-mark={one ? words_ : undefined} className="tp-class">
                  <h3 className="tp-class__head" id={headOf(part)}>{words_}</h3>
                  {body}
                </section>
              );
              return (
                <div key={w.id} data-town-rumour={w.id}>
                  {section('words', W.rumourWords, (
                    <>
                      <div className="tp-part tp-namerow">
                        <textarea ref={(el) => { fieldsAt.current[w.id] = el; }} className="tp-line-edit" rows={1} aria-label={W.rumourWords} maxLength={RUMOUR_WORDS_MAX} disabled={off}
                          value={e.words ?? w.telling} onSelect={keepMark}
                          onChange={(ev) => { const v = ev.target.value.replace(/\n/g, ''); if (e.words === undefined && v === w.telling) return; change(w.id, (c) => (v.trim() ? { ...c, words: v } : !a || a.pool ? asLine(c, w.id) : { ...c, words: '' }), 'words'); }} onBlur={settle} />
                        {!one && lines.length > 1 && <DieMark label={W.rumourLine} disabled={off}
                          onPress={() => change(w.id, (c) => ({ ...asLine(c, w.id), line: another(lines.length, typeof c.line === 'number' ? c.line : -1) }))} />}
                      </div>
                    </>
                  ))}
                  {one && <NamesToPress record={base} disabled={off} onName={(name) => putName(w, toldBy, name)} />}
                  {places.length > 0 && section('people', W.rumourPeople, places.map(({ slot, value }, i) => {
                    // one person stands in one place
                    const free = people.filter((p) => !places.some((o) => o.slot !== slot && o.value === p.id)).map((p) => ({ key: p.id, name: p.name }));
                    return (
                      <div key={slot} className="tp-part">
                        <h4 className="tp-changes__label" id={headOf(slot)}>{i ? W.rumourAlsoNamed : W.rumourNamed}</h4>
                        <NameChoice first={{ key: '', name: W.none }} groups={[{ names: free }]} chosen={value} labelledBy={headOf(slot)}
                          onChoose={(key) => change(w.id, (c) => ({ ...c, people: { ...(c.people || {}), [slot]: key } }))}
                          find={W.findPerson} example={searchThisList(free[0]?.name || '')} disabled={off} />
                      </div>
                    );
                  }))}
                  {section('heard', W.rumourHeard, (
                    <NameChoice first={{ key: '', name: W.none }} groups={[{ names: houses }]} chosen={place} onChoose={(key) => change(w.id, (c) => ({ ...c, place: key }))}
                      labelledBy={headOf('heard')} find={W.findInstitution} example={searchThisList(houses[0]?.name || '')} disabled={off} />
                  ))}
                  {section('truth', W.rumourTruth, (
                    <div className="tp-part" data-town-rumour-truth="">
                      {written ? (
                        <textarea className="tp-line-edit" rows={1} aria-label={W.rumourTruth} maxLength={RUMOUR_TRUTH_MAX} disabled={off}
                          value={e.truth ?? ''} onChange={(ev) => change(w.id, (c) => ({ ...c, truth: ev.target.value.replace(/\n/g, '') || undefined }), 'truth')} onBlur={settle} />
                      ) : <p className="tp-current">{[w.kind ? `${w.kind}.` : '', w.so].filter(Boolean).join(' ')}</p>}
                    </div>
                  ))}
                  {section('delete', W.deleteHead, <DeleteChoice question={W.deleteRumour} yes={gone.has(w.id)} disabled={working}
                    onChoose={(yes) => { mark(); setGone((g) => { const now = new Set(g); if (yes) now.add(w.id); else now.delete(w.id); return now; }); }} />)}
                </div>
              );
            })}
            {/* the adding page has one list of names, for the rumour last written in, else the last one added */}
            {!one && told.length > 0 && <NamesToPress record={base} disabled={working} onName={(name) => {
              const w = told.find((x) => x.id === writeAt.current?.id) || told[told.length - 1];
              const a = draft.added.find((x) => x.id === w.id);
              putName(w, toldByOf(a?.words ? '' : a?.pool || '', a?.people || {}), name);
            }} />}
          </div>
          <aside className="tp-pick">
            {one && told[0] && <ReadyTexts id="tp-rumour-ready" texts={sixNow} inUse={sixNow.findIndex((l) => l.words === told[0].telling)} disabled={working || gone.has(one)}
              onUse={(at) => { writeAt.current = null; change(one, (c) => ({ ...asLine(c, one), line: sixNow[at].line })); }} onOthers={turns > 1 ? () => setTurn(turn + 1) : null} />}
            {refused && <p className="tp-line" role="status" data-town-refusal={refused.code}>{refusalLine(refused.code, townName, refused.detail)}</p>}
          </aside>
        </div>
      )}
      {ask && !inRail && (() => { const { key, ...q } = ask; return <InPlaceQuestion key={key} {...q} />; })()}
    </Surface>
  );
}
