import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useHandRailActions } from '../organic/DossierRail.jsx';
import { ConfirmDialog } from '../primitives/Dialog.jsx';
import Button from '../primitives/Button.jsx';
import { Surface } from '../organic/Manuscript.jsx';
import { useStore } from '../../store/index.js';
import { setLeaveGuard } from '../../hooks/useRoute.js';
import { beginTownEdit, applyTownEditChange, saveTownEdit, cancelTownEdit } from '../../store/townEditSession.js';
import { townRumorsOf, rumorFactsOf } from '../../domain/rumors/townRumors.js';
import { townRumorWordsOf, rumorFrameOf, readyWordsOf } from '../../domain/rumors/rumorWords.js';
import { rumourEditsOf, toldIdsOf, EDIT_RUMOURS, OWN_RUMOUR_PREFIX, ADDABLE_POOLS, PERSON_SLOTS, RUMOUR_WORDS_MAX, RUMOUR_TRUTH_MAX } from '../../domain/rumors/rumourEdits.js';
import { RUMOR_LINES } from '../../data/rumors/rumorLines.js';
import { liveInstitutions } from '../../domain/institutions/institutionRoster.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { rankAddingRows } from './addingSearch.js';
import DieMark from './DieMark.jsx';
import DeleteChoice from './DeleteChoice.jsx';
import { useLastPress } from './useLastPress.js';
import { takeBackRemoved } from './rumourTakeBack.js';
import { TOWN_PAGE_WORDS as W, refusalLine } from '../../copy/townPages.js';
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
 * ONE RUMOUR, its parts by name (the bookmark's links): its words, a field, with the die and every ready line of its own pool to choose
 * from; the people it names, chosen from the town's people and found by the adding pages' search; where it is heard, a house the town
 * holds; its truth (the maker's own field where the maker wrote the words); "Delete" last (DeleteChoice.jsx). "Add rumour" picks from
 * the town's pool (the search, the die) or takes the maker's own words, and shows what it adds. Nothing is written until Save: ONE step
 * through the working copy's door (`edit-rumours`, the whole overlay under `dmNotes.rumours`), the record saved, then every removed
 * rumour the share lifts taken back in the same save (rumourTakeBack.js). Cancel throws it all away; with a change waiting, leaving asks once.
 */

/** The page of one rumour, by its id. */
const ONE = 'rumour:';
/** A ready line's press is the house's Button on the page's row (TownPersonPage.jsx :: AS_ROW): its words wrap and stand at the left. */
const AS_ROW = Object.freeze({ whiteSpace: 'normal', textAlign: 'left', justifyContent: 'flex-start', height: 'auto', lineHeight: 1.4 });
const get = () => useStore.getState();
const set = (fn) => useStore.setState(fn);
/** @param {unknown} v @returns {Record<string, any> | null} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Record<string, any>} */ (v) : null);
/** @param {string} pool @returns {string[]} the person slots a pool's lines hold */
const slotsOf = (pool) => PERSON_SLOTS.filter((k) => (RUMOR_LINES[pool] || []).some((l) => l.text.includes(`{${k}}`)));
/** A pool's line with its slots shown as a gap. @param {string} text */
const gapped = (text) => text.replace(/\{[^}]*\}/g, '\u2026');
/** A fresh id for an added rumour: never a made rumour's (another prefix), never one used before (64 random bits; no clock). */
const mintId = () => `${OWN_RUMOUR_PREFIX}${[...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, '0')).join('')}`;
/** @param {number} n @param {number} not @returns {number} another place in a list of n */
const another = (n, not) => (n < 2 ? 0 : (not + 1 + Math.floor(Math.random() * (n - 1))) % n);

/** @param {{ kind: string, saveId: string | number, onClose: () => void }} props */
export default function TownRumoursPage({ kind, saveId, onClose }) {
  const row = useStore((s) => (Array.isArray(s.savedSettlements) ? s.savedSettlements : []).find((r) => r && String(r.id) === String(saveId)) || null);
  const [openFault, setOpenFault] = useState(/** @type {null | string} */ (null));
  const [refused, setRefused] = useState(/** @type {null | { code: string, detail?: unknown }} */ (null));
  const [saveFault, setSaveFault] = useState(/** @type {null | string} */ (null));
  const [working, setWorking] = useState(false);
  const [asking, setAsking] = useState(/** @type {null | (() => void)} */ (null));
  const [query, setQuery] = useState('');
  const [own, setOwn] = useState('');
  const closedRef = useRef(false);

  const base = row && rec(row.settlement) ? row.settlement : null;
  const stored = useMemo(() => rumourEditsOf(base), [base]);
  const [draft, setDraft] = useState(stored);
  const preview = useMemo(() => (base ? { ...base, dmNotes: { ...(rec(base.dmNotes) || {}), rumours: draft } } : null), [base, draft]);
  // THE RUMOURS THE PAGE SHOWS: the one its quill opened, or those added here and not saved yet
  const one = kind.startsWith(ONE) ? kind.slice(ONE.length) : null;
  const told = useMemo(() => (preview ? townRumorWordsOf(preview) : [])
    .filter((w) => (one ? w.id === one : w.id.startsWith(OWN_RUMOUR_PREFIX) && !stored.added.some((a) => a.id === w.id))), [preview, one, stored]);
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
    return orderByName([...map.entries()].map(([id, n]) => ({ id, name: String(n?.name || id) })), (p) => p.name);
  }, [base]);
  const houses = useMemo(() => (base ? orderByName([...new Set(liveInstitutions(base).map((i) => String(rec(i)?.name || '').trim()).filter(Boolean))], (n) => n) : []), [base]);
  const poolLines = useMemo(() => ADDABLE_POOLS.flatMap((pool) => (RUMOR_LINES[pool] || []).map((l, line) => ({ pool, line, text: gapped(l.text) }))), []);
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
  /** @param {string} pool @param {number} line */
  const addFromPool = (pool, line) => {
    const slots = slotsOf(pool);
    const picked = Object.fromEntries(slots.map((slot, i) => [slot, people[i % Math.max(people.length, 1)]?.id]).filter(([, v]) => v));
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

  const onSave = async () => {
    if (working || !moved) return;
    setWorking(true); setSaveFault(null); setRefused(null);
    const stop = (/** @type {{ code: string, detail?: unknown }} */ why) => { setWorking(false); setRefused(why); };
    const taken = await applyTownEditChange(get, set, { kind: EDIT_RUMOURS, rumours: next });
    if (!taken.ok) { stop({ code: taken.code, detail: taken.detail }); return; }
    const before = row;
    const result = await saveTownEdit(get, set);
    if (!result.ok) { setWorking(false); setSaveFault(result.code); return; }
    // A REMOVED RUMOUR'S SHOWING TAKEN OUT IN THE SAME SAVE (the chair's ruling Q2)
    const removed = [...stored.added.map((a) => a.id), ...made.keys()].filter((id) => gone.has(id));
    const saved = (Array.isArray(get().savedSettlements) ? get().savedSettlements : []).find((r) => r && String(r.id) === String(saveId)) || before;
    const back = await takeBackRemoved({ saveId, save: saved, settlement: saved?.settlement, ids: removed,
      onRow: (overrides) => { get().updateSavedSettlement?.(saveId, { gallery_member_overrides: overrides }); } });
    setWorking(false);
    if (!back.ok) { setSaveFault(back.code); return; }
    clearGuard.current();
    closedRef.current = true;
    onClose();
  };
  const onCancel = () => { if (moved) setAsking(() => close); else close(); };

  const blocked = openFault;
  // THE PAGE'S ACTIONS ARE THE BOOKMARK'S: "Save", then "Cancel", as on every town page
  const acts = useMemo(() => [
    ...(blocked ? [] : [{ id: 'town-page-save', words: working ? W.saving : W.save, onAction: onSave, disabled: working || !moved }]),
    { id: 'town-page-cancel', words: W.cancel, onAction: onCancel, disabled: working },
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the handlers read the state these name
  ], [working, moved, blocked, next, stored]);
  useHandRailActions(acts, blocked ? null : undo);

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
                    <input id="tp-rumour-find" className="lk-search tp-find__input" type="search" value={query} placeholder={W.searchRumours}
                      aria-label={W.findRumour} aria-describedby="tp-rumour-pool-head" disabled={working} onChange={(e) => setQuery(e.target.value)} />
                    <DieMark label={W.rumourLine} disabled={working || !people.length}
                      onPress={() => { const r = poolLines[Math.floor(Math.random() * poolLines.length)]; addFromPool(r.pool, r.line); }} />
                  </div>
                  {found && (found.length ? found.slice(0, 12).map((r) => (
                    <Button key={`${r.pool}:${r.line}`} variant="ghost" className="tp-option" disabled={working || !people.length}
                      onClick={() => addFromPool(r.pool, r.line)}>{r.text}</Button>
                  )) : <p className="tp-line">{W.nothingFound}</p>)}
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
              const place = e.place !== undefined ? e.place : r ? String(r.place?.name || '') : '';
              const slots = written ? [] : slotsOf(pool);
              const ready = one ? orderByName(readyWordsOf(/** @type {any} */ (preview), w.id), (l) => l.text) : [];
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
                        <textarea className="tp-line-edit" rows={1} aria-label={W.rumourWords} maxLength={RUMOUR_WORDS_MAX} disabled={off}
                          value={e.words ?? w.telling}
                          onChange={(ev) => { const v = ev.target.value.replace(/\n/g, ''); if (e.words === undefined && v === w.telling) return; change(w.id, (c) => ({ ...c, words: v.trim() ? v : undefined }), 'words'); }} onBlur={settle} />
                        {lines.length > 1 && <DieMark label={W.rumourLine} disabled={off}
                          onPress={() => change(w.id, (c) => ({ ...c, words: undefined, line: another(lines.length, typeof c.line === 'number' ? c.line : -1) }))} />}
                      </div>
                      {ready.length > 1 && (
                        <ul className="tp-roll" data-blot-set="">
                          {ready.map((l) => (
                            <li key={l.line} className="tp-item" data-town-choice={l.line}>
                              <Button variant="secondary" size="sm" style={AS_ROW} aria-pressed={!e.words && l.text === w.telling} disabled={off}
                                onClick={() => change(w.id, (c) => ({ ...c, words: undefined, line: l.line }))}>{l.text}</Button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  ))}
                  {slots.length > 0 && section('people', W.rumourPeople, slots.map((slot, i) => (
                    <PersonPick key={slot} label={i ? W.rumourAlsoNamed : W.rumourNamed} people={people} disabled={off}
                      value={e.people?.[slot] ?? named[slot] ?? ''}
                      onPick={(id) => change(w.id, (c) => ({ ...c, people: { ...(c.people || {}), [slot]: id } }))} />
                  )))}
                  {section('heard', W.rumourHeard, <HeardPick labelledBy={headOf('heard')} houses={houses} value={place} disabled={off} onPick={(v) => change(w.id, (c) => ({ ...c, place: v }))} />)}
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
          </div>
          <aside className="tp-pick" aria-live="polite">
            {refused && <p className="tp-line" role="status" data-town-refusal={refused.code}>{refusalLine(refused.code, townName, refused.detail)}</p>}
          </aside>
        </div>
      )}
      <ConfirmDialog open={!!asking} tone="warning" title={W.leaveTitle} body={W.leaveBody} cancelLabel={W.keep} confirmLabel={W.discard}
        onCancel={() => setAsking(null)}
        onConfirm={() => { const go = asking; setAsking(null); clearGuard.current(); go?.(); }} />
    </Surface>
  );
}

/**
 * One person a rumour names: found by the adding pages' search (common words, spelling twins), chosen from the town's people.
 * @param {{ label: string, people: Array<{ id: string, name: string }>, value: string, disabled: boolean, onPick: (id: string) => void }} props
 */
function PersonPick({ label, people, value, disabled, onPick }) {
  const id = useId();
  const [query, setQuery] = useState('');
  const ranked = rankAddingRows(people, query, (p) => [p.name]);
  const shown = ranked ? [...ranked, ...people.filter((p) => p.id === value && !ranked.includes(p))] : people;
  return (
    <div className="tp-part tp-typed">
      <div className="tp-find__field" id={id}>{label}</div>
      <select className="lk-search" aria-labelledby={id} value={value} disabled={disabled} onChange={(e) => e.target.value && onPick(e.target.value)}>
        {!value && <option value="">{'\u2026'}</option>}
        {shown.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
      <input className="lk-search" type="search" value={query} placeholder={W.findPerson} aria-label={`${label}: ${W.findPerson}`} disabled={disabled}
        onChange={(e) => setQuery(e.target.value)} />
    </div>
  );
}

/**
 * Where a rumour is heard: one of the houses the town holds, or none.
 * @param {{ labelledBy: string, houses: string[], value: string, disabled: boolean, onPick: (name: string) => void }} props
 */
function HeardPick({ labelledBy, houses, value, disabled, onPick }) {
  return (
    <div className="tp-part">
      <select className="lk-search" aria-labelledby={labelledBy} value={value} disabled={disabled} onChange={(e) => onPick(e.target.value)}>
        <option value="">{W.none}</option>
        {houses.map((h) => <option key={h} value={h}>{h}</option>)}
      </select>
    </div>
  );
}
