import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useHandRailActions } from '../organic/DossierRail.jsx';
import { ConfirmDialog } from '../primitives/Dialog.jsx';
import Button from '../primitives/Button.jsx';
import { Surface } from '../organic/Manuscript.jsx';
import { useStore } from '../../store/index.js';
import { setLeaveGuard } from '../../hooks/useRoute.js';
import { beginTownEdit, applyTownEditChange, saveTownEdit, cancelTownEdit } from '../../store/townEditSession.js';
import { townRumorsOf, rumorFactsOf } from '../../domain/rumors/townRumors.js';
import { townRumorWordsOf, rumorFrameOf, namedSlotsOf } from '../../domain/rumors/rumorWords.js';
import { rumourEditsOf, toldIdsOf, EDIT_RUMOURS, OWN_RUMOUR_PREFIX, ADDABLE_POOLS, RUMOUR_WORDS_MAX, RUMOUR_TRUTH_MAX } from '../../domain/rumors/rumourEdits.js';
import { RUMOR_LINES } from '../../data/rumors/rumorLines.js';
import { liveInstitutions } from '../../domain/institutions/institutionRoster.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { rankAddingRows } from './addingSearch.js';
import DieMark from './DieMark.jsx';
import { takeBackRemoved, owedOf, keepOwed } from './rumourTakeBack.js';
import { TOWN_PAGE_WORDS as W, refusalLine } from '../../copy/townPages.js';
import '../../styles/editKit.css';
import '../../styles/editKitPage.css';
import './townPages.css';

/**
 * townPages/TownRumoursPage.jsx: THE TOWN'S RUMOURS, EACH AS WRITTEN (RUMOURS EDIT 1; the owner's words of about 21:07 UTC on
 * 2026-12-21: "add the quill to the rumors page as well so DMs can edit content or choose from the pool and which NPCs are
 * included. All of this should be made consistent with the other edit pages and the themes."; the chair's design). Drawn by the
 * adding pages' frame (TownAddingPage.jsx) in the tab's place, as `rumours` (from the quill at the Rumours tab's head,
 * RumoursQuill.jsx) and `rumours:add` (from the bookmark's adding action), on the maker's own page, wider than a phone.
 *
 * EVERY RUMOUR AS WRITTEN, and on each: its words, a field; the die, another line of its own pool; the people it names, chosen
 * from the town's people and found by the adding pages' search; where it is heard, a house the town holds; its truth, open under
 * it (the maker's own field where the maker wrote the words). "Add rumour" picks from the town's pool (the search, the die) or
 * takes the maker's own words; an added rumour can be removed. Nothing is written until Save: ONE step through the working
 * copy's door (`edit-rumours`, the whole overlay under `dmNotes.rumours`), the record saved, then every removed rumour the share
 * lifts taken back in the same save (rumourTakeBack.js). A take-back refused is owed: the page stays, says so, and Save runs what
 * is owed alone, now or when the page is next opened. Cancel throws it all away; with a change waiting, leaving asks once.
 */

const get = () => useStore.getState();
const set = (fn) => useStore.setState(fn);
/** @param {unknown} v @returns {Record<string, any> | null} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Record<string, any>} */ (v) : null);
/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v.trim() : '');
/**
 * The maker's words taken off a rumour of a pool: its people again those its line has a place for, none left empty.
 * @param {Record<string, any>} c @param {string} pool @returns {Record<string, any>}
 */
const unwritten = (c, pool) => {
  const people = Object.fromEntries(namedSlotsOf(pool).map((k) => [k, c.people?.[k]]).filter(([, v]) => v));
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

/** @param {{ kind: string, saveId: string | number, onClose: () => void }} props */
export default function TownRumoursPage({ kind, saveId, onClose }) {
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
  const [adding, setAdding] = useState(kind === 'rumours:add');
  const [query, setQuery] = useState('');
  const [own, setOwn] = useState('');
  const closedRef = useRef(false);

  const base = row && rec(row.settlement) ? row.settlement : null;
  const stored = useMemo(() => rumourEditsOf(base), [base]);
  const [draft, setDraft] = useState(stored);
  const moved = JSON.stringify(draft) !== JSON.stringify(stored);
  const preview = useMemo(() => (base ? { ...base, dmNotes: { ...(rec(base.dmNotes) || {}), rumours: draft } } : null), [base, draft]);
  const words = useMemo(() => {
    const told = preview ? townRumorWordsOf(preview) : [];
    // the maker's own rumour stays on the page while its words are empty
    const bare = draft.added.filter((a) => !a.pool && !str(a.words)).map((a) => ({ id: a.id, telling: '', kind: '', so: a.truth || '' }));
    return [...told, ...bare];
  }, [preview, draft]);
  const made = useMemo(() => new Map((base ? townRumorsOf(base) : []).map((r) => [r.id, r])), [base]);
  const people = useMemo(() => {
    const map = base ? rumorFactsOf(base).people : new Map();
    return orderByName([...map.entries()].map(([id, n]) => ({ id, name: String(n?.name || id) })), (p) => p.name);
  }, [base]);
  const houses = useMemo(() => (base ? orderByName([...new Set(liveInstitutions(base).map((i) => String(rec(i)?.name || '').trim()).filter(Boolean))], (n) => n) : []), [base]);
  const poolLines = useMemo(() => ADDABLE_POOLS.filter((pool) => namedSlotsOf(pool).length <= people.length).flatMap((pool) => (RUMOR_LINES[pool] || []).map((l, line) => ({ pool, line, text: gapped(l.text) }))), [people]);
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

  /** One rumour's choice changed: a made one's under `edits`, an added one's in `added`. @param {string} id @param {(c: Record<string, any>) => Record<string, any>} fn */
  const change = (id, fn) => setDraft((d) => {
    if (id.startsWith(OWN_RUMOUR_PREFIX)) return { ...d, added: d.added.map((a) => (a.id === id ? /** @type {any} */ ({ ...fn(a), id: a.id }) : a)) };
    const next = Object.fromEntries(Object.entries(fn(d.edits[id] || {})).filter(([, v]) => v !== undefined));
    const edits = { ...d.edits };
    if (Object.keys(next).length) edits[id] = next; else delete edits[id];
    return { ...d, edits };
  });
  /** @param {string} pool @param {number} line */
  const addFromPool = (pool, line) => {
    const picked = Object.fromEntries(namedSlotsOf(pool).map((slot, i) => [slot, people[i]?.id]).filter(([, v]) => v));
    setDraft((d) => ({ ...d, added: [...d.added, { id: mintId(), pool, line, people: picked }] }));
    setQuery('');
  };
  const addOwn = () => {
    const text = own.trim();
    if (!text) return;
    setDraft((d) => ({ ...d, added: [...d.added, { id: mintId(), words: text }] }));
    setOwn('');
  };

  const rowNow = () => (Array.isArray(get().savedSettlements) ? get().savedSettlements : []).find((r) => r && String(r.id) === String(saveId)) || row;
  // the maker's own rumour with no words yet is no rumour: Save waits for them
  const saveLive = (moved || recordOwed || !!owed) && !draft.added.some((a) => !a.pool && !str(a.words));
  const onSave = async () => {
    if (working || !saveLive) return;
    setWorking(true); setSaveFault(null); setRefused(null);
    let due = !!owed;
    if (moved) {
      const taken = await applyTownEditChange(get, set, { kind: EDIT_RUMOURS, rumours: draft });
      if (!taken.ok) { setWorking(false); setRefused({ code: taken.code, detail: taken.detail }); return; }
    }
    if (moved || recordOwed) {
      const removed = stored.added.some((a) => !draft.added.some((x) => x.id === a.id));
      const result = await saveTownEdit(get, set);
      // the library's row holds the record once it is written, its durable write refused or not: what was removed is owed from here
      if (removed && (result.ok || result.code === 'save_failed')) { keepOwed(saveId, 'take_back_failed'); setOwed('take_back_failed'); due = true; }
      if (!result.ok) { setRecordOwed(result.code === 'save_failed'); setWorking(false); setSaveFault(result.code); return; }
      setRecordOwed(false);
    }
    // A REMOVED RUMOUR'S SHOWING TAKEN OUT IN THE SAME SAVE (the chair's ruling Q2), or what an earlier save left owed (F2)
    if (due) {
      const back = await takeBackRemoved({ saveId, save: rowNow(), onRow: (overrides) => { get().updateSavedSettlement?.(saveId, { gallery_member_overrides: overrides }); } });
      if (!back.ok) {
        // the record is saved: the page goes on from it, and Save stays live for what is owed
        setDraft(rumourEditsOf(rowNow()?.settlement));
        beginTownEdit(get, set, saveId);
        setOwed(back.code); setSaveFault(back.code); setWorking(false);
        return;
      }
    }
    setWorking(false);
    clearGuard.current();
    closedRef.current = true;
    onClose();
  };
  const onCancel = () => { if (moved) setAsking(() => close); else close(); };

  const blocked = openFault;
  // THE PAGE'S ACTIONS ARE THE BOOKMARK'S: "Save", then "Cancel", as on every town page; "Add rumour" with the adding actions, apart
  const acts = useMemo(() => [
    ...(blocked ? [] : [{ id: 'town-page-save', words: working ? W.saving : W.save, onAction: onSave, disabled: working || !saveLive }]),
    { id: 'town-page-cancel', words: W.cancel, onAction: onCancel, disabled: working },
    ...(blocked ? [] : [{ id: 'town-add-rumour', words: W.actRumour, onAction: () => setAdding(true), apart: true, townAdd: 'rumour' }]),
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the handlers read the state these name
  ], [working, moved, saveLive, owed, recordOwed, blocked, draft, stored]);
  useHandRailActions(acts);

  const townName = base?.name || '';
  return (
    <Surface as="section" className="lk-page ek-page tp-page" aria-label={W.rumoursHeading} data-town-page="rumours">
      <div className="ek-page__top">
        <h2 className="ek-page__heading">{W.rumoursHeading}</h2>
        {saveFault && <p className="tp-line" role="alert" data-town-save-fault={saveFault}>{refusalLine(saveFault, townName)}</p>}
      </div>
      {blocked ? <p className="tp-line" role="status">{refusalLine(blocked, townName)}</p> : (
        <div className="tp-body">
          <div className="tp-list">
            {adding && (
              <section className="tp-class" data-town-rumour-adding="">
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
                    onChange={(e) => setOwn(e.target.value.replace(/\n/g, ''))} />
                  <p className="tp-act"><Button variant="secondary" size="sm" disabled={working || !own.trim()} onClick={addOwn}>{W.add}</Button></p>
                </div>
              </section>
            )}
            {words.map((w) => {
              const r = made.get(w.id);
              const a = w.id.startsWith(OWN_RUMOUR_PREFIX) ? draft.added.find((x) => x.id === w.id) : null;
              const e = a || draft.edits[w.id] || {};
              const pool = r ? rumorFrameOf(base, r)?.pool || '' : a?.pool || '';
              const lines = RUMOR_LINES[pool] || [];
              const named = r ? toldIdsOf(r) : {};
              const written = !!e.words || (!!a && !a.pool);
              // THE PEOPLE IT NAMES, beside the maker's own words too (the chair's order of 2026-12-21): there they change no word, a place may
              // be left empty, and a second stands where the rumour had one or once a first is chosen
              const own = namedSlotsOf(pool);
              const places = namedSlotsOf(pool, written).map((slot) => ({ slot, value: String(e.people?.[slot] ?? (own.includes(slot) ? named[slot] : '') ?? '') }))
                .filter((p, i, all) => !i || own.includes(p.slot) || p.value || all[0].value);
              const place = e.place !== undefined ? e.place : r ? String(r.place?.name || '') : '';
              return (
                <section key={w.id} className="tp-class" data-town-rumour={w.id}>
                  <div className="tp-part tp-namerow">
                    <textarea className="tp-line-edit" rows={1} aria-label={W.rumourWords} maxLength={RUMOUR_WORDS_MAX} disabled={working}
                      value={e.words ?? w.telling}
                      onChange={(ev) => { const v = ev.target.value.replace(/\n/g, ''); if (e.words === undefined && v === w.telling) return; change(w.id, (c) => (v.trim() ? { ...c, words: v } : !a || a.pool ? unwritten(c, pool) : { ...c, words: '' })); }} />
                    {lines.length > 1 && <DieMark label={W.rumourLine} disabled={working}
                      onPress={() => change(w.id, (c) => ({ ...unwritten(c, pool), line: another(lines.length, typeof c.line === 'number' ? c.line : -1) }))} />}
                  </div>
                  {places.map(({ slot, value }, i) => (
                    <PersonPick key={slot} label={i ? W.rumourAlsoNamed : W.rumourNamed} disabled={working} none={written}
                      people={people.filter((p) => !places.some((o) => o.slot !== slot && o.value === p.id))} value={value}
                      onPick={(id) => change(w.id, (c) => ({ ...c, people: { ...(c.people || {}), [slot]: id } }))} />
                  ))}
                  <HeardPick houses={houses} value={place} disabled={working} onPick={(v) => change(w.id, (c) => ({ ...c, place: v }))} />
                  <div className="tp-part" data-town-rumour-truth="">
                    <div className="lk-rumors-truth__label">{W.rumourTruth}</div>
                    {written ? (
                      <textarea className="tp-line-edit" rows={1} aria-label={W.rumourTruth} maxLength={RUMOUR_TRUTH_MAX} disabled={working}
                        value={e.truth ?? ''} onChange={(ev) => change(w.id, (c) => ({ ...c, truth: ev.target.value.replace(/\n/g, '') || undefined }))} />
                    ) : <p className="tp-current">{[w.kind ? `${w.kind}.` : '', w.so].filter(Boolean).join(' ')}</p>}
                  </div>
                  {a && <p className="tp-act"><Button variant="secondary" size="sm" disabled={working}
                    onClick={() => setDraft((d) => ({ ...d, added: d.added.filter((x) => x.id !== w.id) }))}>{W.rumourRemove}</Button></p>}
                </section>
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
 * One person a rumour names: found by the adding pages' search (common words, spelling twins), chosen from the town's people;
 * `none`: it may be left empty (beside the maker's own words).
 * @param {{ label: string, none: boolean, people: Array<{ id: string, name: string }>, value: string, disabled: boolean, onPick: (id: string) => void }} props
 */
function PersonPick({ label, none, people, value, disabled, onPick }) {
  const id = useId();
  const [query, setQuery] = useState('');
  const ranked = rankAddingRows(people, query, (p) => [p.name]);
  const shown = ranked ? [...ranked, ...people.filter((p) => p.id === value && !ranked.includes(p))] : people;
  return (
    <div className="tp-part tp-typed">
      <div className="tp-find__field" id={id}>{label}</div>
      <select className="lk-search" aria-labelledby={id} value={value} disabled={disabled} onChange={(e) => (e.target.value || none) && onPick(e.target.value)}>
        {none ? <option value="">{W.none}</option> : !value && <option value="">{'\u2026'}</option>}
        {shown.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
      <input className="lk-search tp-find__input" type="text" role="searchbox" autoComplete="off" spellCheck={false} value={query} placeholder={W.findPerson} aria-label={`${label}: ${W.findPerson}`} disabled={disabled}
        onChange={(e) => setQuery(e.target.value)} />
    </div>
  );
}

/**
 * Where a rumour is heard: one of the houses the town holds, or none.
 * @param {{ houses: string[], value: string, disabled: boolean, onPick: (name: string) => void }} props
 */
function HeardPick({ houses, value, disabled, onPick }) {
  const id = useId();
  return (
    <div className="tp-part tp-typed">
      <div className="tp-find__field" id={id}>{W.rumourHeard}</div>
      <select className="lk-search" aria-labelledby={id} value={value} disabled={disabled} onChange={(e) => onPick(e.target.value)}>
        <option value="">{W.none}</option>
        {houses.map((h) => <option key={h} value={h}>{h}</option>)}
      </select>
    </div>
  );
}
