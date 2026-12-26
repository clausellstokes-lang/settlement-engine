import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'; import { partCode } from '../../lib/usageReasons.js'; import { usedTool } from '../../lib/usage.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { useEditKit } from './EditKitContext.jsx'; import { useTelling } from '../dossier/useSampleWords.js';
import EditingField from './EditingField.jsx';
import { BulletsMark, NumbersMark, LinkMark, ClearMark, ApplyMark, CancelMark } from './toolMarks.jsx';
import { INKS } from './PartMarks.jsx';
import { takeRiseFrom } from './editKitMotion.js';
import { removalStepOf } from '../../domain/townEdit/removalStep.js';
import { partFrame, partKindOf } from '../../domain/editKit/partFields.js';
import { namesExchangedIn } from '../../domain/editKit/namesExchanged.js';
import { ownWordsText } from '../../domain/editKit/ownWords.js';
import { printedFields } from './printedWords.js';
import ReadyTexts from './ReadyTexts.jsx'; import { useSuggestionTally } from './useSuggestionTally.js'; import { asCode } from '../../lib/suggestionTally.js';
import { withPrintedNames } from '../../domain/editKit/namesPrinted.js'; import { isNameField, isTyped } from '../../domain/editKit/typedByMaker.js'; import { namesOf, wordsCompared } from '../../domain/editKit/wordsCompared.js';
import { buildDossierEntityIndex } from '../../domain/dossier/entityLinks.js';
import { useHashNames, HashHint } from './useHashNames.jsx';
import { visible } from './ownEdit.js';
import DeleteChoice from '../townPages/DeleteChoice.jsx';
import SaveLine, { RowLines } from '../townPages/SaveLine.jsx';
import WhatChanges, { ToldPart } from '../townPages/WhatChanges.jsx';
import { Told } from '../townPages/AddingNames.jsx';
import { useTeller } from '../townPages/useTeller.js';
import { nameTold } from '../townPages/nameTold.js';
import { pagesThatFollow } from '../townPages/partTold.js';
import { useDeletePart } from '../townPages/useDeletePart.js';
import { usePairChoice } from '../townPages/usePairChoice.js';
import PairChoices from '../townPages/PairChoices.jsx';
import { calledAt } from './calledBy.js';
import { TOWN_PAGE_WORDS as W, refusalLine, deletedOnSaveLine } from '../../copy/townPages.js';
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
import '../townPages/townPages.css';
import '../../styles/editKit.css';
import '../../styles/editKitPage.css'; import { nextEntry, walkingBack } from '../../hooks/useScreenSteps.js';

/**
 * editKit/EditingPage.jsx: THE EDITING PAGE (EDIT KIT 2, unit K5), by `drawings/EDITING-PAGE.md` on the chair's record, Z-5 and
 * the chair's rulings of 18:46 UTC on 2026-12-18. Drawn in the dossier's place when the maker presses a quill in Edit mode
 * (OutputContainer.jsx keeps the town's name bar and draws this instead of the rest); a state of the page, never a route.
 *
 * One part, found in the saved record by its address alone: the heading of its section (never editable), then each field under
 * its lead, each on its hairline. ONE ROW OF TOOLS acts on the field that holds the writing mark, its ink that field's own (the owner's
 * yes of about 16:02 UTC on 2026-12-22: the heading, the typeface and the size are gone, so that no text looks foreign to its page): every
 * text stands in the page's own face and size. "Save" writes the part's fields through SAVE'S ONE DOOR (the server's function alone, G-P11) and returns to
 * the dossier; "Cancel" returns and stores nothing. With a field changed and not saved, "Cancel", the browser's Back and the
 * site's own navigation ask once. THE PAGE'S ACTIONS ARE THE BOOKMARK'S (EDIT TABS 6, unit (a); the owner's orders of 2026-12-19):
 * "Save" then "Cancel" are handed to the bookmark (organic/DossierRail.jsx :: useHandRailActions), each a line like every other;
 * the refusal line stands at the page's head and the leave question on the page. Nothing of this page is drawn where the kit is inert (G-P1): it reads the kit's owner and
 * open address, which no other page has. No eye stands on it.
 */

/** The page's own words (the drawing's, and the chair's drafts FOR THE OWNER). */
export const PAGE_WORDS = Object.freeze({
  editing: W.editing,
  save: 'Save',
  saving: 'Saving\u2026',
  cancel: 'Cancel',
  leaveTitle: 'Leave this page?',
  leaveBody: 'Your changes are not saved and will be lost.',
  keep: 'Keep editing',
  discard: 'Discard changes',
  refused: 'This was not saved. Try again.',
  deleteWords: 'Are you sure you want to delete these words?',
  wordsGo: 'These words are deleted when you save.',
});
/** A heading read in the middle of a sentence ("Editing the settlement"): each word in small letters, an abbreviation (two capitals
 *  or more, "NPCs") kept. Only a part's heading goes through it, never a name. @param {string} heading */
export const headingMidSentence = (heading) => String(heading).split(' ').map((w) => (/[A-Z].*[A-Z]/.test(w) ? w : w.toLowerCase())).join(' ');
const INK_NAMES = Object.freeze({ ink: 'Ink', sepia: 'Sepia', red: 'Red', slate: 'Slate' });
/** The colours as offered: Ink, the page's own, then the others A to Z. */
const INKS_SHOWN = Object.freeze(['ink', ...orderByName(INKS.filter((v) => v !== 'ink'), (v) => INK_NAMES[v])]);
/** Every text's own look: the page's face and size (the stored keys the server's guard holds), in its ink. */
const DEFAULT_LOOK = Object.freeze({ font: 'lora', size: 'body', ink: 'ink' });

/** The tools that are on or off where the writing mark stands. */
const STATED = Object.freeze(['bold', 'italic', 'underline', 'insertUnorderedList', 'insertOrderedList']);
/** The browser's word on a tool at the writing mark; off where it has none to give. @param {string} command */
function toolOn(command) {
  try { return document.queryCommandState?.(command) === true; } catch { return false; }
}
/** A field's spoken name: its lead, else the drafted name of its key (FOR THE OWNER). */
function fieldName(field, lead) {
  const [key, j] = field;
  if (key === 'lastingEffects') return `Lasting effect ${Number(j) + 1}`;
  if (lead) return field.length > 1 ? `${lead} ${Number(j) + 1}` : lead;
  if (key === 'name') return 'Name';
  if (key === 'issue') return 'Issue';
  if (key === 'tension') return 'Tension';
  return 'Description';
}
const escape = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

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
  // A TIE'S PEOPLE AND KIND, AND A CONFLICT'S POWERS AND KIND, ARE THE MAKER'S TO CHOOSE (townPages/usePairChoice.js): once one is, the page reads the
  // card as it will stand, in the working copy; the maker's saved words are still those of the card the page was opened on
  const tie = usePairChoice({ saveId, address, record: kit.record });
  const record = useTelling(tie?.town ?? kit.record); // SAMPLE WORDS: the words that stand on the page
  const place = tie?.address ?? address;
  const frame = useMemo(() => partFrame(record, place), [record, place]);
  const fields = useMemo(() => printedFields(record, place), [record, place]);
  // the settlement's names: those a "#" finds (useHashNames.jsx), and those that are links in the words
  const teller = useTeller();
  const hash = useHashNames(record, teller);
  const explain = useCallback((/** @type {string} */ key) => nameTold(record, key), [record]);
  const names = useMemo(() => withPrintedNames(buildDossierEntityIndex(record || {})), [record]);
  // each field: its generated words (as markup), what it opened with, and what it holds now
  const start = useMemo(() => Object.fromEntries(fields.map((f) => {
    const edit = kit.editOf(address, f.field);
    const enhanced = place === address ? kit.enhancedAt(address, f.field) : null;
    const generated = escape(enhanced ?? partWordsShown(record, place, f.field, f.words)); // the very words the page prints (row 1210), in the enhanced view its text
    const state = edit
      ? { ...DEFAULT_LOOK, html: sanitizeGalleryHtml(edit.html), ink: INKS.includes(edit.ink) ? edit.ink : 'ink' }
      : { html: generated, ...DEFAULT_LOOK };
    return [f.field.join('.'), { generated, state, typed: !!edit?.typed }];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  })), [fields, address, place]);
  const [now, setNow] = useState(() => Object.fromEntries(Object.entries(start).map(([k, v]) => [k, v.state])));
  const [seeds, setSeeds] = useState(/** @type {Record<string, number>} */ ({}));
  // the field the page opens at: the one a hook's quill named, else the first
  const first = (fields.find((f) => f.field.join('.') === kit.openField?.join('.')) || fields[0])?.field.join('.') ?? null;
  const [stoodIn, setActive] = useState(first);
  const active = fields.some((f) => f.field.join('.') === stoodIn) ? stoodIn : first; // a conflict with another cause may hold a hook less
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
      setOn(Object.fromEntries(STATED.map((t) => [t, toolOn(t)])));
    };
    document.addEventListener('selectionchange', read);
    return () => document.removeEventListener('selectionchange', read);
  }, []);
  const pageRef = useRef(/** @type {HTMLDivElement|null} */ (null));

  // "DELETE" OF A WHOLE ENTRY (REMOVING 1): a past event, a tension, a tie, a quarrel leaves the settlement through the town's one door
  const named = frame?.kind === 'event' ? String(fields.find((f) => f.field[0] === 'name')?.words || '') : '';
  const del = useDeletePart({ saveId: saveId ?? '', address, name: named });
  const whole = saveId != null ? del : null;

  const plainAt = (/** @type {string} */ k) => ({ was: ownWordsText(start[k]?.state.html ?? ''), now: ownWordsText(now[k]?.html ?? ''), given: ownWordsText(start[k]?.generated ?? '') });
  const tally = useSuggestionTally(partCode(partKindOf(address)), plainAt, record);
  const same = (a, b) => a.html === b.html && a.font === b.font && a.size === b.size && a.ink === b.ink;
  const changed = !!whole?.yes || !!tie?.changed || Object.keys(start).some((k) => now[k] && !same(now[k], start[k].state));
  const makerAt = (k) => !!now[k] && !same(now[k], { html: start[k].generated, ...DEFAULT_LOOK });

  // THE RISE: the part rises from where its quill stood to its place, on the house's settle time (editKitPage.css)
  useLayoutEffect(() => {
    const from = takeRiseFrom();
    const el = pageRef.current;
    if (el && from != null) el.style.setProperty('--ek-rise', `${Math.round(from - el.getBoundingClientRect().top)}px`);
  }, []);
  // ON OPENING: the writing mark in the first field; a tie's page, whose words stand under its two parts, stays at its head
  const opened = useRef(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- once, at the field it opened at
  useEffect(() => { if (first && !opened.current) { opened.current = true; refs.current[first]?.focus(tie ? { preventScroll: true } : undefined); } }, [fields]);

  // THE WORDS FOLLOW SUCH A CHOICE: a field that is not the maker's takes the words of the card as it now is; in the maker's own, the one who
  // went is named by the one who came
  const between = tie?.between ?? null;
  const drawn = useRef({ start, between });
  useLayoutEffect(() => {
    const was = drawn.current;
    drawn.current = { start, between };
    /** @type {Map<string, string>} */
    const came = new Map();
    const [gone, here] = [was.between?.ends, between?.ends];
    if (gone && here && gone[0].id !== here[1].id && gone[1].id !== here[0].id) [0, 1].forEach((i) => { if (gone[i].id !== here[i].id) came.set(gone[i].id, here[i].name); });
    if (was.start === start || (!came.size && Object.keys(start).every((k) => was.start[k]?.generated === start[k].generated))) return;
    const inItsPlace = (/** @type {any} */ n, /** @type {string} */ said) => (n.entityType === tie?.pair.entity && came.has(n.id) ? tie.pair.inItsPlace(said, n.value, came.get(n.id)) : null);
    /** @type {Record<string, any>} */
    const next = {};
    const again = Object.entries(start).filter(([k, { generated }]) => {
      const own = now[k] && was.start[k] && !same(now[k], { html: was.start[k].generated, ...DEFAULT_LOOK });
      next[k] = own ? { ...now[k], html: namesExchangedIn(now[k].html, names, inItsPlace) } : { html: generated, ...DEFAULT_LOOK };
      if (now[k] && same(now[k], next[k])) return false; // as it stands already, the writing mark with it
      refs.current[k]?.set(next[k].html);
      return true;
    }).map(([k]) => k);
    setNow(next);
    if (again.length) setSeeds((s) => ({ ...s, ...Object.fromEntries(again.map((k) => [k, (s[k] || 0) + 1])) }));
  // eslint-disable-next-line react-hooks/exhaustive-deps -- when the forged words change, and only then
  }, [start]);

  const leave = useCallback((/** @type {string} */ at = address) => {
    kit.closePart();
    focusQuill(at);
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
    window.history.pushState(nextEntry({ editKitPage: true }), ''); // with the tab it stands over (hooks/useScreenSteps.js)
    // A SECTION LINK OF THE BOOKMARK moves the address's hash, which the browser tells as it tells its Back: a move to a part of this page is
    // a place of the page, `depth` places after its first; nothing is asked there and nothing closes
    let depth = 0;
    const aPartHere = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      return !!id && [...(pageRef.current?.querySelectorAll('[id][data-lk-mark]') || [])].some((el) => el.id === id);
    };
    const backToTheDossier = () => { if (window.history.state?.editKitPage) { if (depth) window.history.go(-(depth + 1)); else window.history.back(); } };
    const onPop = () => {
      if (walkingBack()) return; // the way back to Forge's form, its question answered
      const place = window.history.state;
      if (place?.editKitPage && (depth || place.depth)) { depth = place.depth || 0; return; }
      if (!place?.editKitPage && aPartHere()) { depth += 1; window.history.replaceState({ ...place, editKitPage: true, depth }, ''); return; }
      depth = 0;
      if (changedRef.current) { window.history.pushState(nextEntry({ editKitPage: true }), ''); raise(() => leaveFromHistory()); }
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
  const close = (/** @type {string} */ at = address) => { clearGuard.current(); closeHistory.current(); leave(at); };

  const onCancel = () => { usedTool('editing_page', 'cancel', { part: partCode(partKindOf(address)) }); if (changed) raise(() => close()); else close(); };
  const onSave = async () => {
    if (saving || (!whole?.yes && hash.unfinished())) return; // a name left half typed is chosen first: the page goes to it
    setAsking(null); // the chair's cure 2: a question standing when Save is pressed is put away, so nothing discards under a save
    setSaving(true);
    setRefused(false); const counted = tally.saving();
    try { // every road of the save: a throw on any of them frees the page and draws its line
      if (whole?.yes) {
        const done = await whole.save(); if (done.ok) usedTool('editing_page', 'delete', { part: partCode(partKindOf(address)) });
        if (!mounted.current) return;
        setSaving(false);
        if (done.ok && kitNow.current.openAddress === address) close();
        return;
      }
      const entries = Object.keys(start).filter((k) => makerAt(k)).map((k) => {
        const f = fields.find((x) => x.field.join('.') === k);
        const s = now[k];
        return { field: f.field, html: s.html, font: s.font, size: s.size, ink: s.ink, ...(typedAt(k, f.field) ? { typed: true } : {}) };
      });
      if (tie?.changed) {
        const done = await tie.save({ entries, closed: kit.cardEye(address).closed, savePart: kit.savePart }); if (done.ok) { usedTool('editing_page', 'save', { part: partCode(partKindOf(address)) }); counted(); }
        if (!mounted.current) return;
        setSaving(false);
        if (done.ok && kitNow.current.openAddress === address) close(done.address);
        return;
      }
      const list = await kit.savePart(address, entries); if (list !== null) { usedTool('editing_page', allGone ? 'delete' : 'save', { part: partCode(partKindOf(address)) }); counted(); }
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

  /**
   * WHETHER A FIELD'S WORDS ARE THE MAKER'S OWN TYPING at this Save (domain/editKit/typedByMaker.js): a name never is; words that say what the field
   * opened with are what they were, whatever colour they have now; others are held against the forged ones and every line suggested here.
   * @param {string} k @param {Array<string|number>} field
   */
  const typedAt = (k, field) => {
    if (isNameField(field)) return false;
    const names = [...new Set([kit.record, record].flatMap(namesOf))];
    const { was, now: words, given } = plainAt(k);
    if (words === null) return visible(now[k].html) !== ''; // words that cannot be read for sure are no line of the site's
    if (wordsCompared(was, names) === wordsCompared(words, names)) return start[k].typed;
    // the forged words as the page prints them, and as the record keeps them
    return isTyped(words, [given, fields.find((f) => f.field.join('.') === k)?.words, ...(offered.current.get(k) ?? [])], names);
  };
  const setField = (k, patch) => setNow((n) => ({ ...n, [k]: { ...n[k], ...patch } }));
  /** Words put in whole: by the writing helper, and where that does not give them letter for letter, laid as the page's own. @param {string} k @param {string} html */
  const layWords = (k, html) => {
    const got = refs.current[k]?.lay(html) ?? null;
    if (got !== html) refs.current[k]?.set(html);
    setField(k, { html });
    if (got !== html) setSeeds((s) => ({ ...s, [k]: (s[k] || 0) + 1 }));
  };
  const putBack = (k) => {
    layWords(k, start[k].generated);
    setField(k, DEFAULT_LOOK);
  };
  // A NAME FOUND BY "#" goes in place of what was written
  const putName = (/** @type {string} */ k, /** @type {string} */ name, /** @type {number} */ length) => {
    if (refs.current[k]) setField(k, { html: refs.current[k].putOver(name, length) });
  };
  // THE READY TEXTS for the field that holds the writing mark, asked for only once the page stands; the die asks for the next five. The list
  // and the field its heading names change together, once the new texts are there
  const [asked, setAsked] = useState(/** @type {{ of: string|null, turn: number }} */ ({ of: null, turn: 0 }));
  const forField = `${address}|${tie?.of ?? ''}|${active}`; // a tie's and a conflict's texts are those of its two and its kind
  const turn = asked.of === forField ? asked.turn : 0;
  const [ready, setReady] = useState(/** @type {{ of: string, lead: string|null, texts: any[], more: boolean }|null} */ (null));
  const want = `${forField}|${turn}`;
  /** The label over a field, numbered where several of its kind stand. @param {{ field: any[], lead?: string }} f */
  const leadOf = (f) => (fields.filter((g) => g.field[0] === f.field[0]).length > 1 ? fieldName(f.field, f.lead) : f.lead);
  // each list once: the field that is come back to has the list it had, and one of a list pressed changes nothing in it
  const lists = useRef({ record: kit.record, by: new Map() });
  // every line a list of this page laid before the maker, by its field, the ones before the die's others among them
  const offered = useRef(/** @type {Map<string, Set<string>>} */ (new Map()));
  useEffect(() => {
    if (lists.current.record !== kit.record) lists.current = { record: kit.record, by: new Map() };
    const at = fields.find((f) => f.field.join('.') === active);
    if (!at) return undefined;
    const { by } = lists.current;
    if (by.has(want)) { setReady(by.get(want)); return undefined; }
    let live = true;
    const answer = (/** @type {{ texts: any[], more: boolean }} */ got) => {
      // a text that fills this one field is headed by the field's name; one that fills several is the page's one choice
      const alone = got.texts.every((text) => laysOf(text).length === 1);
      for (const text of got.texts) for (const l of text.lay) { const k = l.field.join('.'); offered.current.set(k, (offered.current.get(k) ?? new Set()).add(l.words)); }
      by.set(want, { of: want, lead: alone && at.lead ? `${leadOf(at).charAt(0)}${leadOf(at).slice(1).toLowerCase()}` : null, ...got });
      if (live) setReady(by.get(want));
    };
    // what the dossier says already is offered nowhere: the record's words, and the maker's own on its other parts
    const own = fields.map((f) => kit.editOf(address, f.field)).filter(Boolean).map((e) => ownWordsText(e.html));
    import('../../domain/editKit/ready/index.js').then((m) => m.readyTexts({ settlement: record, address: place, field: at.field, turn, said: kit.laid, own }))
      .then(answer, () => answer({ texts: [], more: false }));
    return () => { live = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `want` names the part, what was chosen for it, the field and the turn: one of the list pressed is no other list
  }, [want, kit.record]);
  const texts = ready?.texts ?? null;
  /** The fields a ready text lays that this page has. @param {any} text @returns {Array<{ k: string, words: string }>} */
  const laysOf = (text) => text.lay.map((/** @type {any} */ l) => ({ k: l.field.join('.'), words: l.words })).filter((/** @type {any} */ l) => now[l.k]);
  const inUse = texts ? texts.findIndex((text) => { const lays = laysOf(text); return lays.length > 0 && lays.every((l) => ownWordsText(now[l.k].html) === ownWordsText(escape(l.words))); }) : -1;
  const useText = (/** @type {number} */ n) => {
    if (ready?.of !== want || !texts?.[n] || !active) return; // the list of the field before, about to go
    for (const l of laysOf(texts[n])) layWords(l.k, escape(l.words));
    if (tie && texts[n].choice) tie.choose(texts[n].choice); // the card itself takes it, and what rests on the card follows
    const field = refs.current[active];
    setTimeout(() => field?.restore(), 0); // the writing mark after the words, in the field one was in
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
    for (const k of ks) {
      const { html, ...itsLook } = yes ? { ...now[k], html: '' } : back[k];
      layWords(k, html);
      setField(k, itsLook);
    }
  };
  // WHICH OF THE WORDS CHANGE, told by the name each field has on the page, never by the words; and where another name of a past event goes on being said, once the
  // writing has rested
  const wordsMoved = useMemo(() => {
    const by = { [W.changed]: /** @type {string[]} */ ([]), [W.removed]: /** @type {string[]} */ ([]) };
    for (const f of fields) {
      const k = f.field.join('.');
      if (!now[k] || !start[k] || same(now[k], start[k].state)) continue;
      by[visible(now[k].html) ? W.changed : W.removed].push(String(leadOf(f) || fieldName(f.field, f.lead)));
    }
    return Object.entries(by).filter(([, names]) => names.length);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `same` and `leadOf` read what these name
  }, [fields, now, start]);
  const nameNow = frame?.kind === 'event' && !whole?.yes && now.name && start.name && !same(now.name, start.name.state) ? now.name.html : '';
  const [followed, setFollowed] = useState(/** @type {{ of: string, pages: string[] }} */ ({ of: '', pages: [] })); // `of`: the name that was read
  useEffect(() => {
    const timer = setTimeout(() => setFollowed({ of: nameNow, pages: nameNow ? pagesThatFollow(kit.laid ?? kit.record, address, { field: ['name'], ...now.name }) : [] }), nameNow ? 700 : 0);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the new name, and only that
  }, [nameNow, kit.record, address]);
  const resting = followed.of !== nameNow; // another name is written, and where it is said is not read yet
  // a tool: the pointer keeps the live selection; the keyboard puts it back in the active field first
  const tool = (command) => ({
    onMouseDown: (e) => { e.preventDefault(); exec(command); refs.current[active]?.emit(); },
    onClick: (e) => { if (e.detail !== 0) return; refs.current[active]?.restore(); exec(command); refs.current[active]?.emit(); },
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
  const ink = active && now[active] ? now[active].ink : DEFAULT_LOOK.ink;
  // THE TOOLS' MARKS (the chair's ruling of 20:48 UTC, point 2): the three letters in their own styles, the rest the kit's own
  // outline marks (toolMarks.jsx), never the icon library; each press keeps its spoken name and its words as its tooltip
  const toolPress = (mark, name, cmd) => (
    // a tool with a state takes no class of its own, so that the shared button draws the chosen one as the black blot
    <Button key={name} variant={cmd === 'removeFormat' ? 'ghost' : 'secondary'} aria-pressed={cmd === 'removeFormat' ? undefined : !!on[cmd]}
      className={cmd === 'removeFormat' ? 'ek-tool' : ''} aria-label={name} title={name} {...tool(cmd)}><span aria-hidden="true">{mark}</span></Button>
  );

  // THE PAGE'S ACTIONS, HANDED TO THE BOOKMARK (EDIT TABS 6, unit (a)): "Save", then "Cancel"; their words, states and handlers as
  // they stood on the page's own row, which is gone. The handlers are read when pressed.
  const latest = useRef({ onSave, onCancel });
  useLayoutEffect(() => { latest.current = { onSave, onCancel }; });
  const stands = !!kit.owner && !!frame;
  const working = !!tie?.working;
  // THE LEAVE QUESTION, ASKED IN PLACE (POP-UPS 1, unit (2)): in the Cancel line's place, its words and its two answers as before
  const ask = asking ? {
    key: askKey, tone: 'warning', title: PAGE_WORDS.leaveTitle, body: PAGE_WORDS.leaveBody, cancelLabel: PAGE_WORDS.keep, confirmLabel: PAGE_WORDS.discard,
    onCancel: () => setAsking(null),
    onConfirm: () => { const go = asking; setAsking(null); changedRef.current = false; clearGuard.current(); go?.(); },
  } : null;
  const acts = useMemo(() => (stands ? [
    { id: 'ek-page-save', words: saving ? PAGE_WORDS.saving : PAGE_WORDS.save, onAction: () => latest.current.onSave(), disabled: saving || working },
    { id: 'ek-page-cancel', words: PAGE_WORDS.cancel, onAction: () => latest.current.onCancel(), disabled: saving, ask },
  ] : null), [stands, saving, working, asking, askKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const inRail = useHandRailActions(acts);

  if (!stands) return null;
  // the page of a thing whose name no field holds is headed by that name, as its quill said it; any other by its section's words
  const nameField = fields.find((f) => f.field.join('.') === 'name')?.words;
  const thing = between?.heading ?? (nameField ? null : calledAt(address));
  const partName = nameField || thing || headingMidSentence(frame.heading);
  return (
    <Surface ref={pageRef} as="section" className="lk-page ek-page" aria-label={`${PAGE_WORDS.editing} ${partName}`} data-edit-kit-page={address}>
      <div className="ek-page__top">
        <div className="ek-page__row">
          <span className="ek-page__state">{PAGE_WORDS.editing}</span>
        </div>
        {refused && <p className="ek-page__refused" role="status">{PAGE_WORDS.refused}</p>}
        {[whole?.refused, tie?.refused].map((no, i) => no && <p key={i} className="ek-page__refused" role="status">{refusalLine(no.code, String(record?.name || ''), no.detail)}</p>)}
        {ask && !inRail && (() => { const { key, ...q } = ask; return <InPlaceQuestion key={key} {...q} />; })()}
        <h2 className="ek-page__heading">{thing || headIn(frame.heading)}</h2><RowLines />
        <SaveLine inRail={inRail} acts={acts} />
        <div className="ek-tools" role="toolbar" aria-label="Formatting">
          <span className="ek-tools__set">
            {toolPress(<b>B</b>, 'Bold', 'bold')}
            {toolPress(<i>I</i>, 'Italic', 'italic')}
            {toolPress(<u>U</u>, 'Underline', 'underline')}
            {toolPress(<BulletsMark />, 'Bulleted list', 'insertUnorderedList')}
            {toolPress(<NumbersMark />, 'Numbered list', 'insertOrderedList')}
            <Button variant="ghost" className="ek-tool" aria-label="Add link" title="Add link"
              onMouseDown={(e) => { e.preventDefault(); openLink(); }} onClick={(e) => { if (e.detail === 0) openLink(); }}><span aria-hidden="true"><LinkMark /></span></Button>
            {toolPress(<ClearMark />, 'Clear formatting', 'removeFormat')}
          </span>
          <span role="radiogroup" aria-label="Colour" className="ek-choices">
            {INKS_SHOWN.map((v) => (
              <Button key={v} variant="secondary" role="radio" aria-checked={ink === v} aria-label={INK_NAMES[v]} title={INK_NAMES[v]}
                onMouseDown={(e) => e.preventDefault()} onClick={() => { if (active) setField(active, { ink: v }); }}><span className={`ek-dot ek-dot--${v}`} /></Button>
            ))}
          </span>
          {linkOpen && (
            <span className="ek-tools__link">
              <input value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} aria-label="Link address" placeholder={'https://\u2026'}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyLink(); } if (e.key === 'Escape') setLinkOpen(false); }}
                // eslint-disable-next-line jsx-a11y/no-autofocus -- the link field opens to be typed in, as the Description editor's does
                autoFocus />
              <Button variant="ghost" className="ek-tool" aria-label="Apply link" title="Apply link" onMouseDown={(e) => { e.preventDefault(); applyLink(); }}
                onClick={(e) => { if (e.detail === 0) applyLink(); }}><span aria-hidden="true"><ApplyMark /></span></Button>
              <Button variant="ghost" className="ek-tool" aria-label="Cancel link" title="Cancel link" onMouseDown={(e) => { e.preventDefault(); setLinkOpen(false); }}
                onClick={(e) => { if (e.detail === 0) setLinkOpen(false); }}><span aria-hidden="true"><CancelMark /></span></Button>
            </span>
          )}
        </div>
      </div>
      <div className="ek-page__body">
        <div className="ek-page__words">
          {tie && <PairChoices tie={tie} record={record} hash={hash} disabled={saving || !!whole?.yes} />}
          <section id="ek-words" data-lk-mark={W.wordsHead} aria-labelledby="ek-words-head">
            <h3 className="ek-page__sub" id="ek-words-head">{W.wordsHead}</h3>
            {frame.fixed.map((f) => <p key={f.key} className="ek-page__fixed">{f.words}</p>)}
            {fields.map((f) => {
              const k = f.field.join('.');
              return (
                <div key={k} className="ek-page__line">
                  {f.lead && <span className="ek-page__lead">{leadOf(f)}</span>}
                  <EditingField ref={(r) => { refs.current[k] = r; }} id={`ek-field-${k}`} name={fieldName(f.field, f.lead)} state={now[k] ?? start[k].state}
                    seed={seeds[k] || 0} maker={makerAt(k)} onFocus={() => setActive(k)} onPutBack={() => putBack(k)}
                    onChange={(html) => setField(k, { html })} hash={hash} names={names} onFound={(words, length) => putName(k, words, length)} />
                </div>
              );
            })}
            <HashHint />
          </section>
          <ReadyTexts texts={texts} of={ready?.lead} inUse={inUse} onUse={useText} disabled={saving}
            tally={ready?.of === want && active ? tally.of(active, asCode(`${partCode(partKindOf(address))}_${active.split('.')[0]}`), plainAt(active).was, { puts: (text) => laysOf(text).find((l) => l.k === active)?.words }) : null}
            onOthers={texts && (ready?.more || turn > 0) ? () => setAsked({ of: forField, turn: ready?.more ? turn + 1 : 0 }) : null} />
          {(whole || !removalStepOf(address)) && (
            <section className="ek-delete" id="ek-delete" data-lk-mark={W.deleteHead} aria-labelledby="ek-delete-head">
              <h3 className="ek-page__sub" id="ek-delete-head">{W.deleteHead}</h3>
              {whole ? <DeleteChoice question={whole.question} yes={whole.yes} disabled={saving || whole.working || working}
                onChoose={(yes) => { if (yes) tie?.rest(); void whole.choose(yes); if (!yes) tie?.wake(); }} />
                : <DeleteChoice question={PAGE_WORDS.deleteWords} yes={allGone} disabled={saving} onChoose={onDelete} />}
              {!whole && allGone && <p className="ek-page__note" role="status">{PAGE_WORDS.wordsGo}</p>}
              {whole?.yes && <p className="ek-page__note" role="status">{deletedOnSaveLine(removalStepOf(address)?.kind || '', named)}</p>}
            </section>
          )}
        </div>
        <div className="ek-page__side tp-pick">
          {hash.list}
          <Told teller={teller} explain={explain} />
          {/* WHAT FOLLOWS (the owner's words of 2026-12-25), at the right as on every page: the deletion's own, or a tie's and a conflict's choice, and which of the words change */}
          <div className="tp-follows" aria-live="polite">
            <p className="tp-changes__head">{W.changes}</p>
            {(working || whole?.working || resting) && <p className="tp-changes__run" role="status" data-town-working="">{W.working}</p>}
            {!changed && !working && !resting && <p className="tp-changes__run" data-town-nothing-chosen="">{W.nothingChosen}</p>}
            {whole?.yes ? whole.told && <WhatChanges told={whole.told} alone /> : !resting && (
              <>
                {wordsMoved.map(([label, names]) => <ToldPart key={label} label={label} run={names} data-town-words={label} />)}
                {tie?.told && <WhatChanges told={tie.told} alone={!wordsMoved.length && !tie.working} />}
                <ToldPart label={W.newNameOn} run={followed.pages} data-town-name-on="" />
                {changed && !tie?.told && !followed.pages.length && !working && <p className="tp-changes__run" data-town-nothing-else="">{W.nothingElse}</p>}
              </>
            )}
          </div>
        </div>
      </div>
    </Surface>
  );
}
