import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { orderByName } from '../../design/organic/lookOrder.js';
import { useEditKit } from './EditKitContext.jsx';
import EditingField from './EditingField.jsx';
import { BulletsMark, NumbersMark, LinkMark, ClearMark, ApplyMark, CancelMark } from './toolMarks.jsx';
import { FONTS, SIZES, INKS } from './PartMarks.jsx';
import { takeRiseFrom } from './editKitMotion.js';
import { removalStepOf } from '../../domain/townEdit/removalStep.js';
import { partFrame } from '../../domain/editKit/partFields.js';
import { ownWordsText } from '../../domain/editKit/ownWords.js';
import { printedFields } from './printedWords.js';
import ReadyTexts from './ReadyTexts.jsx';
import NamesToPress, { linkedNames } from './NamesToPress.jsx';
import { visible } from './ownEdit.js';
import DeleteChoice from '../townPages/DeleteChoice.jsx';
import WhatChanges from '../townPages/WhatChanges.jsx';
import { useDeletePart } from '../townPages/useDeletePart.js';
import { calledAt } from './calledBy.js';
import { TOWN_PAGE_WORDS as W, refusalLine } from '../../copy/townPages.js';
import { partWordsShown } from '../../domain/editKit/partWordsShown.js';
import { headIn } from '../../design/organic/deviceChoices.js';
import { sanitizeGalleryHtml } from '../../lib/sanitizeGalleryHtml.js';
import { webAddress } from '../../lib/descriptionWriting.js';
import { exec } from '../GalleryDescriptionEditor.jsx';
import { setLeaveGuard } from '../../hooks/useRoute.js';
import Button from '../primitives/Button.jsx';
import InPlaceQuestion from '../primitives/InPlaceQuestion.jsx';
import { Surface } from '../organic/Manuscript.jsx';
import { useHandRailActions } from '../organic/DossierRail.jsx';
import '../../styles/editKit.css';
import '../../styles/editKitPage.css';

/**
 * editKit/EditingPage.jsx: THE EDITING PAGE (EDIT KIT 2, unit K5), by `drawings/EDITING-PAGE.md` on the chair's record, Z-5 and
 * the chair's rulings of 18:46 UTC on 2026-12-18. Drawn in the dossier's place when the maker presses a quill in Edit mode
 * (OutputContainer.jsx keeps the town's name bar and draws this instead of the rest); a state of the page, never a route.
 *
 * One part, found in the saved record by its address alone: the heading of its section (never editable), then each field under
 * its lead, each on its hairline. One bar of tools acts on the field that holds the writing mark; Font, Size and Color belong
 * to that field. "Save" writes the part's fields through SAVE'S ONE DOOR (the server's function alone, G-P11) and returns to
 * the dossier; "Cancel" returns and stores nothing. With a field changed and not saved, "Cancel", the browser's Back and the
 * site's own navigation ask once. THE PAGE'S ACTIONS ARE THE BOOKMARK'S (EDIT TABS 6, unit (a); the owner's orders of 2026-12-19):
 * "Save" then "Cancel" are handed to the bookmark (organic/DossierRail.jsx :: useHandRailActions), each a line like every other;
 * the refusal line stands at the page's head and the leave question on the page. Nothing of this page is drawn where the kit is inert (G-P1): it reads the kit's owner and
 * open address, which no other page has. No eye stands on it.
 */

/** The page's own words (the drawing's, and the chair's drafts FOR THE OWNER). */
export const PAGE_WORDS = Object.freeze({
  editing: 'Editing',
  save: 'Save',
  saving: 'Saving\u2026',
  cancel: 'Cancel',
  leaveTitle: 'Leave this edit?',
  leaveBody: 'This edit is not saved and will be lost.',
  keep: 'Keep editing',
  discard: 'Discard edit',
  refused: 'This was not saved. Try again.',
  deleteWords: 'Are you sure you want to delete these words?',
  wordsGo: 'These words go when you save.',
});
const FACE_NAMES = Object.freeze({ lora: 'Lora', nunito: 'Nunito' });
/** A heading read in the middle of a sentence ("Editing the settlement"): each word in small letters, an abbreviation (two capitals
 *  or more, "NPCs") kept. Only a part's heading goes through it, never a name. @param {string} heading */
export const headingMidSentence = (heading) => String(heading).split(' ').map((w) => (/[A-Z].*[A-Z]/.test(w) ? w : w.toLowerCase())).join(' ');
const SIZE_NAMES = Object.freeze({ small: 'Small', body: 'Medium', large: 'Large' }); // the stored key stays 'body'
const INK_NAMES = Object.freeze({ ink: 'Ink', sepia: 'Sepia', red: 'Red', slate: 'Slate' });
/** The colours as offered: Ink, the page's own, then the others A to Z. */
const INKS_SHOWN = Object.freeze(['ink', ...orderByName(INKS.filter((v) => v !== 'ink'), (v) => INK_NAMES[v])]);
const DEFAULT_LOOK = Object.freeze({ font: 'lora', size: 'body', ink: 'ink' });

/** The tools that are on or off where the writing mark stands. */
const STATED = Object.freeze([['bold'], ['italic'], ['underline'], ['formatBlock', 'h3'], ['insertUnorderedList'], ['insertOrderedList']]);
/** The browser's word on a tool at the writing mark; off where it has none to give. */
function toolOn([command, value]) {
  try {
    if (value) return String(document.queryCommandValue?.(command) || '').toLowerCase() === value;
    return document.queryCommandState?.(command) === true;
  } catch { return false; }
}
/** A field's spoken name: its lead, else the drafted name of its key (FOR THE OWNER). */
function fieldName(field, lead) {
  const [key, j] = field;
  if (key === 'lastingEffects') return `Lasting effect ${Number(j) + 1}`;
  if (lead) return field.length > 1 ? `${lead} ${Number(j) + 1}` : lead;
  if (key === 'name') return 'Name';
  if (key === 'issue') return 'Issue';
  return 'Description';
}
const escape = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pick = (set, v, d) => (set.includes(v) ? v : d);

/** After the page closes, the writing mark goes back to the quill that opened it. */
function focusQuill(address) {
  setTimeout(() => {
    if (typeof document === 'undefined') return;
    const part = [...document.querySelectorAll('[data-edit-kit-part]')].find((el) => el.getAttribute('data-edit-kit-part') === address);
    const quill = part?.querySelector('.ek-mark--quill');
    if (quill) { quill.scrollIntoView?.({ block: 'center' }); quill.focus(); }
  }, 0);
}

/** @param {{ address: string, saveId?: string|number|null }} props  `saveId`: the row, for the deletion of a whole entry */
export default function EditingPage({ address, saveId = null }) {
  const kit = useEditKit();
  const record = kit.record;
  const frame = useMemo(() => partFrame(record, address), [record, address]);
  const fields = useMemo(() => printedFields(record, address), [record, address]);
  // each field: its generated words (as markup), what it opened with, and what it holds now
  const start = useMemo(() => Object.fromEntries(fields.map((f) => {
    const edit = kit.editOf(address, f.field);
    const generated = escape(partWordsShown(record, address, f.field, f.words)); // the very words the page prints (row 1210)
    const state = edit
      ? { html: sanitizeGalleryHtml(edit.html), font: pick(FONTS, edit.font, 'lora'), size: pick(SIZES, edit.size, 'body'), ink: pick(INKS, edit.ink, 'ink') }
      : { html: generated, ...DEFAULT_LOOK };
    return [f.field.join('.'), { generated, state }];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  })), [fields, address]);
  const [now, setNow] = useState(() => Object.fromEntries(Object.entries(start).map(([k, v]) => [k, v.state])));
  const [seeds, setSeeds] = useState(/** @type {Record<string, number>} */ ({}));
  // the field the page opens at: the one a hook's quill named, else the first
  const first = (fields.find((f) => f.field.join('.') === kit.openField?.join('.')) || fields[0])?.field.join('.') ?? null;
  const [active, setActive] = useState(first);
  const [saving, setSaving] = useState(false);
  const [refused, setRefused] = useState(false);
  const [asking, setAsking] = useState(/** @type {null | (() => void)} */ (null));
  // EACH HELD MOVE ITS OWN KEY (the chair's cure 1 of 21:17 UTC on 2026-12-20): a counter bumped wherever a move is held, carried
  // on the question, so every Back and every site move opens the bookmark's "Actions" again and puts the mark on the question again
  const [askKey, setAskKey] = useState(0);
  const raise = (/** @type {() => void} */ go) => { setAsking(() => go); setAskKey((n) => n + 1); };
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const refs = useRef(/** @type {Record<string, any>} */ ({}));
  // A TOOL THAT IS ON WEARS THE BLACK BLOT, as on Sharing (row 1215): read where the writing mark stands, in a field alone
  const [on, setOn] = useState(/** @type {Record<string, boolean>} */ ({}));
  useEffect(() => {
    const read = () => {
      if (!document.activeElement?.classList?.contains('ek-field__words')) return;
      setOn(Object.fromEntries(STATED.map((t) => [t[0], toolOn(t)])));
    };
    document.addEventListener('selectionchange', read);
    return () => document.removeEventListener('selectionchange', read);
  }, []);
  const pageRef = useRef(/** @type {HTMLDivElement|null} */ (null));

  // "DELETE" OF A WHOLE ENTRY (REMOVING 1): a past event, a tension, a tie, a quarrel leaves the settlement through the town's one door
  const named = frame?.kind === 'event' ? String(fields.find((f) => f.field[0] === 'name')?.words || '') : '';
  const del = useDeletePart({ saveId: saveId ?? '', address, name: named });
  const whole = saveId != null ? del : null;

  const same = (a, b) => a.html === b.html && a.font === b.font && a.size === b.size && a.ink === b.ink;
  const changed = !!whole?.yes || Object.keys(start).some((k) => now[k] && !same(now[k], start[k].state));
  const makerAt = (k) => !!now[k] && !same(now[k], { html: start[k].generated, ...DEFAULT_LOOK });

  // THE RISE: the part rises from where its quill stood to its place, on the house's settle time (editKitPage.css)
  useLayoutEffect(() => {
    const from = takeRiseFrom();
    const el = pageRef.current;
    if (el && from != null) el.style.setProperty('--ek-rise', `${Math.round(from - el.getBoundingClientRect().top)}px`);
  }, []);
  // ON OPENING: the writing mark in the first field
  // eslint-disable-next-line react-hooks/exhaustive-deps -- once, at the field it opened at
  useEffect(() => { if (first) refs.current[first]?.focus(); }, [fields]);

  const leave = useCallback(() => {
    kit.closePart();
    focusQuill(address);
  }, [kit, address]);

  // THE LEAVE GUARD: set while a field is changed and not saved; cleared on Save, on Cancel and when the page leaves
  const clearGuard = useRef(() => {});
  useEffect(() => {
    if (!changed || saving) return undefined;
    const clear = setLeaveGuard((go) => { raise(go); return false; });
    clearGuard.current = clear;
    return clear;
  }, [changed, saving]);

  // THE BROWSER'S BACK: one history entry while the page stands; Back with nothing changed returns, with a change it asks
  const changedRef = useRef(changed);
  useEffect(() => { changedRef.current = changed; }, [changed]);
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    window.history.pushState({ editKitPage: true }, '');
    // A SECTION LINK OF THE BOOKMARK moves the address's hash, which the browser tells as it tells its Back: a move to a part of this page is
    // a place of the page, `depth` places after its first; nothing is asked there and nothing closes
    let depth = 0;
    const aPartHere = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      return !!id && [...(pageRef.current?.querySelectorAll('[id][data-lk-mark]') || [])].some((el) => el.id === id);
    };
    const backToTheDossier = () => { if (window.history.state?.editKitPage) { if (depth) window.history.go(-(depth + 1)); else window.history.back(); } };
    const onPop = () => {
      const place = window.history.state;
      if (place?.editKitPage && (depth || place.depth)) { depth = place.depth || 0; return; }
      if (!place?.editKitPage && aPartHere()) { depth += 1; window.history.replaceState({ editKitPage: true, depth }, ''); return; }
      depth = 0;
      if (changedRef.current) { window.history.pushState({ editKitPage: true }, ''); raise(() => leaveFromHistory()); }
      else { window.removeEventListener('popstate', onPop); leave(); }
    };
    const leaveFromHistory = () => { clearGuard.current(); window.removeEventListener('popstate', onPop); backToTheDossier(); leave(); };
    window.addEventListener('popstate', onPop);
    closeHistory.current = () => { window.removeEventListener('popstate', onPop); backToTheDossier(); };
    return () => window.removeEventListener('popstate', onPop);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const closeHistory = useRef(() => {});
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const kitNow = useRef(kit);
  useLayoutEffect(() => { kitNow.current = kit; });
  const close = () => { clearGuard.current(); closeHistory.current(); leave(); };

  const onCancel = () => { if (changed) raise(close); else close(); };
  const onSave = async () => {
    if (saving) return;
    setAsking(null); // the chair's cure 2: a question standing when Save is pressed is put away, so nothing discards under a save
    setSaving(true);
    setRefused(false);
    if (whole?.yes) {
      const done = await whole.save();
      if (!mounted.current) return;
      setSaving(false);
      if (done.ok && kitNow.current.openAddress === address) close();
      return;
    }
    const entries = Object.keys(start).filter((k) => makerAt(k)).map((k) => {
      const f = fields.find((x) => x.field.join('.') === k);
      const s = now[k];
      return { field: f.field, html: s.html, font: s.font, size: s.size, ink: s.ink };
    });
    try {
      const list = await kit.savePart(address, entries);
      if (!mounted.current) return;
      setSaving(false);
      if (list === null) return; // signed out: the sign-in pop-up stands over the page, every word kept; Save is pressed again
      // the chair's cure 2: the page closes only if it still stands on the part this save wrote
      if (kitNow.current.openAddress !== address) return;
      close();
    } catch {
      setSaving(false);
      setRefused(true);
    }
  };

  const setField = (k, patch) => setNow((n) => ({ ...n, [k]: { ...n[k], ...patch } }));
  // THE LAST PRESS HERE, NOT YET SAVED (UNDO 1): the fields it changed, each as it stood before and, once taken back, after. TYPED
  // WORDS ARE ANSWERED BY THE FIELD'S OWN UNDO, by the writing helper; the state held here is laid only where that undo does not
  // give it (a browser without one). `writing` is the field whose letters are one press, one after another; `quiet` a change of this page's own
  const [last, setLast] = useState(/** @type {null | { was: Record<string, any>, after: Record<string, any> | null, typed: boolean }} */ (null));
  const writing = useRef(/** @type {string | null} */ (null));
  const quiet = useRef(false);
  const mark = (/** @type {string[]} */ ks, typed = false) => {
    if (typed && writing.current === ks[0]) return;
    writing.current = typed ? ks[0] : null;
    setLast({ was: Object.fromEntries(ks.map((k) => [k, now[k]])), after: null, typed });
  };
  /** Words put in whole: by the helper, and where that does not give them letter for letter, laid as the page's own. @param {string} k @param {string} html @param {(field: any) => string} by */
  const layWords = (k, html, by) => {
    quiet.current = true;
    const got = refs.current[k] ? by(refs.current[k]) : null;
    quiet.current = false;
    if (got !== html) refs.current[k]?.set(html);
    setField(k, { html });
    if (got !== html) setSeeds((s) => ({ ...s, [k]: (s[k] || 0) + 1 }));
  };
  const putBack = (k) => {
    mark([k]);
    layWords(k, start[k].generated, (field) => field.lay(start[k].generated));
    setField(k, DEFAULT_LOOK);
  };
  // THE NAMES (QUILLS 1, (c)): a press puts one in where the writing mark stands, in the field that holds it
  const putName = (/** @type {string} */ name) => {
    if (!active || !refs.current[active]) return;
    mark([active]);
    quiet.current = true;
    const html = refs.current[active].put(name);
    quiet.current = false;
    setField(active, { html });
  };
  // THE READY TEXTS for the field that holds the writing mark, asked for only once the page stands; the die asks for the next six
  const [asked, setAsked] = useState(/** @type {{ field: string|null, turn: number }} */ ({ field: null, turn: 0 }));
  const turn = asked.field === active ? asked.turn : 0;
  const [ready, setReady] = useState(/** @type {{ of: string, texts: any[], more: boolean }|null} */ (null));
  const want = `${address}|${active}|${turn}`;
  useEffect(() => {
    const at = fields.find((f) => f.field.join('.') === active);
    if (!at) return undefined;
    let live = true;
    const answer = (/** @type {{ texts: any[], more: boolean }} */ got) => { if (live) setReady({ of: want, ...got }); };
    import('../../domain/editKit/ready/index.js').then((m) => m.readyTexts({ settlement: record, address, field: at.field, turn }))
      .then(answer, () => answer({ texts: [], more: false }));
    return () => { live = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `want` names the part, the field and the turn
  }, [want, record, fields]);
  const texts = ready?.of === want ? ready.texts : null;
  /** The fields a ready text lays that this page has. @param {any} text @returns {Array<{ k: string, words: string }>} */
  const laysOf = (text) => text.lay.map((/** @type {any} */ l) => ({ k: l.field.join('.'), words: l.words })).filter((/** @type {any} */ l) => now[l.k]);
  const inUse = texts ? texts.findIndex((text) => { const lays = laysOf(text); return lays.length > 0 && lays.every((l) => ownWordsText(now[l.k].html) === ownWordsText(escape(l.words))); }) : -1;
  const useText = (/** @type {number} */ n) => {
    const lays = laysOf(texts?.[n]);
    if (!lays.length || !active) return;
    mark(lays.map((l) => l.k));
    for (const l of lays) layWords(l.k, escape(l.words), (field) => field.lay(escape(l.words)));
    // where it names somebody, the first name stands marked, so that a press on another name takes its place
    const field = refs.current[active];
    const words = lays.find((l) => l.k === active)?.words || '';
    const named = linkedNames(record).map((x) => ({ name: x.name, at: words.indexOf(x.name) })).filter((x) => x.at >= 0).sort((a, b) => a.at - b.at || b.name.length - a.name.length)[0];
    setTimeout(() => { if (!named || !field?.choose(named.name)) field?.restore(); }, 0);
  };
  // "DELETE" (QUILLS 1, (d)): the words leave their fields and Save alone does it; the thing they tell of stays. Chosen while no field holds
  // words; "No" lays back what stood there, or the forged words where the page opened empty
  const allGone = fields.length > 0 && fields.every((f) => !visible(now[f.field.join('.')].html));
  const stood = useRef(/** @type {Record<string, any>|null} */ (null));
  const onDelete = (/** @type {boolean} */ yes) => {
    if (yes === allGone) return;
    const ks = Object.keys(now);
    const back = stood.current || Object.fromEntries(ks.map((k) => [k, { html: start[k].generated, ...DEFAULT_LOOK }]));
    stood.current = yes ? now : null;
    mark(ks);
    for (const k of ks) {
      const { html, ...itsLook } = yes ? { ...now[k], html: '' } : back[k];
      layWords(k, html, (field) => field.lay(html));
      setField(k, itsLook);
    }
  };
  const onWritten = (/** @type {string} */ k, /** @type {string} */ html) => {
    if (!quiet.current && html !== now[k].html) mark([k], true);
    setField(k, { html });
  };
  const takeBack = () => {
    if (!last) return;
    const to = last.after ?? last.was;
    const way = last.after ? 'redo' : 'undo';
    const stood = Object.fromEntries(Object.keys(to).map((k) => [k, now[k]]));
    for (const k of Object.keys(to).reverse()) {
      if (to[k].html !== now[k].html) {
        if (last.typed && !last.after) {
          quiet.current = true;
          const got = refs.current[k]?.step(way);
          quiet.current = false;
          if (got == null || got === now[k].html) layWords(k, to[k].html, () => '');
        } else layWords(k, to[k].html, (field) => field.step(way));
      }
      const { html: _words, ...itsLook } = to[k];
      setField(k, itsLook);
    }
    writing.current = null;
    setLast({ ...last, after: last.after ? null : stood });
  };
  // a tool: the pointer keeps the live selection; the keyboard puts it back in the active field first
  const tool = (command, value) => ({
    onMouseDown: (e) => { e.preventDefault(); writing.current = null; exec(command, value); refs.current[active]?.emit(); },
    onClick: (e) => { if (e.detail !== 0) return; refs.current[active]?.restore(); exec(command, value); refs.current[active]?.emit(); },
  });
  const openLink = () => { refs.current[active]?.remember(); setLinkUrl(''); setLinkOpen(true); };
  const applyLink = () => {
    const url = webAddress(linkUrl);
    setLinkOpen(false);
    if (!url) return;
    refs.current[active]?.restore();
    exec('createLink', url);
    refs.current[active]?.emit();
  };
  const look = active && now[active] ? now[active] : DEFAULT_LOOK;
  const choose = (key, v) => { if (active) { mark([active]); setField(active, { [key]: v }); } };
  // THE TOOLS' MARKS (the chair's ruling of 20:48 UTC, point 2): the four letters in their own styles, the rest the kit's own
  // outline marks (toolMarks.jsx), never the icon library; each press keeps its spoken name and its words as its tooltip
  const toolPress = (mark, name, cmd, value) => (
    // a tool with a state takes no class of its own, so that the shared button draws the chosen one as the black blot
    <Button key={name} variant={cmd === 'removeFormat' ? 'ghost' : 'secondary'} aria-pressed={cmd === 'removeFormat' ? undefined : !!on[cmd]}
      className={cmd === 'removeFormat' ? 'ek-tool' : ''} aria-label={name} title={name} {...tool(cmd, value)}><span aria-hidden="true">{mark}</span></Button>
  );
  const choices = (label, set, names, value, k, draw) => (
    <span role="radiogroup" aria-label={label} className="ek-choices">
      {set.map((v) => (
        <Button key={v} variant="secondary" role="radio" aria-checked={value === v} aria-label={names[v]} title={names[v]}
          onMouseDown={(e) => e.preventDefault()} onClick={() => choose(k, v)}>{draw(v)}</Button>
      ))}
    </span>
  );

  // THE PAGE'S ACTIONS, HANDED TO THE BOOKMARK (EDIT TABS 6, unit (a)): "Save", then "Cancel"; their words, states and handlers as
  // they stood on the page's own row, which is gone. The handlers are read when pressed.
  const latest = useRef({ onSave, onCancel, takeBack });
  useLayoutEffect(() => { latest.current = { onSave, onCancel, takeBack }; });
  const stands = !!kit.owner && !!frame;
  // THE LEAVE QUESTION, ASKED IN PLACE (POP-UPS 1, unit (2)): in the Cancel line's place, its words and its two answers as before
  const ask = asking ? {
    key: askKey, tone: 'warning', title: PAGE_WORDS.leaveTitle, body: PAGE_WORDS.leaveBody, cancelLabel: PAGE_WORDS.keep, confirmLabel: PAGE_WORDS.discard,
    onCancel: () => setAsking(null),
    onConfirm: () => { const go = asking; setAsking(null); changedRef.current = false; clearGuard.current(); go?.(); },
  } : null;
  const acts = useMemo(() => (stands ? [
    { id: 'ek-page-save', words: saving ? PAGE_WORDS.saving : PAGE_WORDS.save, onAction: () => latest.current.onSave(), disabled: saving },
    { id: 'ek-page-cancel', words: PAGE_WORDS.cancel, onAction: () => latest.current.onCancel(), disabled: saving, ask },
  ] : null), [stands, saving, asking, askKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const stirred = !!last && (!!last.after || Object.keys(last.was).some((k) => !same(last.was[k], now[k])));
  const undone = !!last?.after;
  const undo = useMemo(() => (stands && stirred ? { undone, working: saving, press: () => latest.current.takeBack() } : null), [stands, stirred, undone, saving]);
  const inRail = useHandRailActions(acts, undo);

  if (!stands) return null;
  // the page of a thing whose name no field holds is headed by that name, as its quill said it; any other by its section's words
  const nameField = fields.find((f) => f.field.join('.') === 'name')?.words;
  const thing = nameField ? null : calledAt(address);
  const partName = nameField || thing || headingMidSentence(frame.heading);
  return (
    <Surface ref={pageRef} as="section" className="lk-page ek-page" aria-label={`${PAGE_WORDS.editing} ${partName}`} data-edit-kit-page={address}>
      <div className="ek-page__top">
        <div className="ek-page__row">
          <span className="ek-page__state">{PAGE_WORDS.editing}</span>
        </div>
        {refused && <p className="ek-page__refused" role="status">{PAGE_WORDS.refused}</p>}
        {whole?.refused && <p className="ek-page__refused" role="status">{refusalLine(whole.refused.code, String(record?.name || ''), whole.refused.detail)}</p>}
        {ask && !inRail && (() => { const { key, ...q } = ask; return <InPlaceQuestion key={key} {...q} />; })()}
        <h2 className="ek-page__heading">{thing || headIn(frame.heading)}</h2>
        <div className="ek-tools" role="toolbar" aria-label="Formatting">
          <span className="ek-tools__set">
            {toolPress(<b>B</b>, 'Bold', 'bold')}
            {toolPress(<i>I</i>, 'Italic', 'italic')}
            {toolPress(<u>U</u>, 'Underline', 'underline')}
            {toolPress('H', 'Heading', 'formatBlock', 'h3')}
            {toolPress(<BulletsMark />, 'Bulleted list', 'insertUnorderedList')}
            {toolPress(<NumbersMark />, 'Numbered list', 'insertOrderedList')}
            <Button variant="ghost" className="ek-tool" aria-label="Add link" title="Add link"
              onMouseDown={(e) => { e.preventDefault(); openLink(); }} onClick={(e) => { if (e.detail === 0) openLink(); }}><span aria-hidden="true"><LinkMark /></span></Button>
            {toolPress(<ClearMark />, 'Clear formatting', 'removeFormat')}
          </span>
          <span className="ek-tools__look">
            {choices('Font', FONTS, FACE_NAMES, look.font, 'font', (v) => <span className={`ek-font-${v}`}>Aa</span>)}
            {choices('Size', SIZES, SIZE_NAMES, look.size, 'size', (v) => <span className={`ek-size-${v}`}>A</span>)}
            {choices('Colour', INKS_SHOWN, INK_NAMES, look.ink, 'ink', (v) => <span className={`ek-dot ek-dot--${v}`} />)}
          </span>
          {linkOpen && (
            <span className="ek-tools__link">
              <input value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} aria-label="Link address" placeholder={'https://\u2026'}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyLink(); } if (e.key === 'Escape') setLinkOpen(false); }}
                // eslint-disable-next-line jsx-a11y/no-autofocus -- the link field opens to be typed in, as the Description editor's does
                autoFocus />
              <Button variant="ghost" className="ek-tool" aria-label="Apply link" title="Apply link" onMouseDown={(e) => { e.preventDefault(); applyLink(); }}
                onClick={(e) => { if (e.detail === 0) applyLink(); }}><span aria-hidden="true"><ApplyMark /></span></Button>
              <Button variant="ghost" className="ek-tool" aria-label="Cancel" title="Cancel" onMouseDown={(e) => { e.preventDefault(); setLinkOpen(false); }}
                onClick={(e) => { if (e.detail === 0) setLinkOpen(false); }}><span aria-hidden="true"><CancelMark /></span></Button>
            </span>
          )}
        </div>
      </div>
      <div className="ek-page__body">
        <div className="ek-page__words">
          <section id="ek-words" data-lk-mark={W.rumourWords} aria-labelledby="ek-words-head">
            <h3 className="ek-page__sub" id="ek-words-head">{W.rumourWords}</h3>
            {frame.fixed.map((f) => <p key={f.key} className="ek-page__fixed">{f.words}</p>)}
            {fields.map((f) => {
              const k = f.field.join('.');
              return (
                <div key={k} className="ek-page__line">
                  {f.lead && <span className="ek-page__lead">{f.lead}</span>}
                  <EditingField ref={(r) => { refs.current[k] = r; }} id={`ek-field-${k}`} name={fieldName(f.field, f.lead)} state={now[k]}
                    seed={seeds[k] || 0} maker={makerAt(k)} onFocus={() => setActive(k)} onPutBack={() => putBack(k)}
                    onChange={(html) => onWritten(k, html)} />
                </div>
              );
            })}
          </section>
          <NamesToPress record={record} onName={putName} disabled={saving} />
          {(whole || !removalStepOf(address)) && (
            <section className="ek-delete" id="ek-delete" data-lk-mark={W.deleteHead} aria-labelledby="ek-delete-head">
              <h3 className="ek-page__sub" id="ek-delete-head">{W.deleteHead}</h3>
              {whole ? <DeleteChoice question={whole.question} yes={whole.yes} disabled={saving || whole.working} onChoose={whole.choose} />
                : <DeleteChoice question={PAGE_WORDS.deleteWords} yes={allGone} disabled={saving} onChoose={onDelete} />}
              {!whole && allGone && <p className="ek-page__note" role="status">{PAGE_WORDS.wordsGo}</p>}
              {whole?.told && <><h4 className="tp-changes__head">{W.changes}</h4><WhatChanges told={whole.told} /></>}
            </section>
          )}
        </div>
        <ReadyTexts texts={texts} inUse={inUse} onUse={useText} disabled={saving}
          onOthers={texts && (ready?.more || turn > 0) ? () => setAsked({ field: active, turn: ready?.more ? turn + 1 : 0 }) : null} />
      </div>
    </Surface>
  );
}
