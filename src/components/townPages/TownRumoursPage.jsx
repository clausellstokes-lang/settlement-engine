import { useCallback, useEffect, useMemo, useRef, useState } from 'react'; import { townPageCode } from '../../lib/usageReasons.js'; import { usedTool } from '../../lib/usage.js';
import { useHandRailActions } from '../organic/DossierRail.jsx';
import InPlaceQuestion from '../primitives/InPlaceQuestion.jsx';
import { Surface } from '../organic/Manuscript.jsx';
import { useStore } from '../../store/index.js';
import { setLeaveGuard } from '../../hooks/useRoute.js';
import { beginTownEdit, applyTownEditChange, saveTownEdit, cancelTownEdit, TOWN_EDIT_KEY } from '../../store/townEditSession.js';
import { tellBroken } from '../../lib/brokenDossier.js';
import { townRumorsOf } from '../../domain/rumors/townRumors.js';
import { townRumorWordsOf, readyRumoursOf } from '../../domain/rumors/rumorWords.js';
import { rumourEditsOf, EDIT_RUMOURS, OWN_RUMOUR_PREFIX, RUMOUR_WORDS_MAX, RUMOUR_TRUTH_MAX } from '../../domain/rumors/rumourEdits.js';
import { liveInstitutions } from '../../domain/institutions/institutionRoster.js';
import { houseNameShownIn } from '../../domain/display/churchLinesElsewhere.js';
import { curly } from '../../domain/display/townText.js';
import SaveLine, { RowLines } from './SaveLine.jsx';
import { ToldPart } from './WhatChanges.jsx';
import { Told } from './AddingNames.jsx';
import { useTeller } from './useTeller.js';
import { nameTold } from './nameTold.js';
import { rumourTold } from './rumourTold.js';
import { useForetold } from './useForetold.js';
import DeleteChoice from './DeleteChoice.jsx';
import NameField from './NameField.jsx';
import ReadyTexts from '../editKit/ReadyTexts.jsx'; import { useSuggestionTally } from '../editKit/useSuggestionTally.js';
import { useHashNames, HashHint } from '../editKit/useHashNames.jsx';
import { handNow, otherHand, keepHand } from './readyHand.js';
import { takeBackRemoved, owedOf, oweTakeBack, noLongerHeld } from './rumourTakeBack.js';
import { liftedRumorIdsOf } from '../../domain/display/rumorLift.js'; import { withRumoursKept } from '../../domain/rumors/rumoursKept.js'; import { carriedAfter } from '../../store/lineAfter.js';
import { TOWN_PAGE_WORDS as W, refusalLine } from '../../copy/townPages.js';
import '../../styles/editKit.css';
import '../../styles/editKitPage.css';
import './townPages.css';
import { withPeopleShown } from '../../domain/people/linesThatFit.js'; // as every page prints the people and their ties

/**
 * townPages/TownRumoursPage.jsx: ONE RUMOUR, OR A NEW ONE (RUMOURS EDIT 1; the owner's words of about 21:07 UTC on 2026-12-21, "so DMs
 * can edit content or choose from the pool and which NPCs are included. All of this should be made consistent with the other edit pages
 * and the themes."). Drawn by the adding pages' frame (TownAddingPage.jsx) in the tab's place, on the maker's own page, wider than a
 * phone: `rumour:<id>` from the quill beside a rumour's eye (RumourEye.jsx), `rumours:add` from the bookmark's adding action.
 *
 * ONE SHEET OF LINES, as an NPC's page is (the twenty-fifth chair, 2026-12-22; the owner's words of about 13:56 and 14:20 UTC: "if you are typing you start a
 * word off with #", "to replace all the long list ... in every edit mode"): the rumour's words, where it is heard, and the DM's truth, in the order its
 * entry prints them. "#" and a letter find a name in the words and in the truth (editKit/useHashNames.jsx), and whom the words name is read from the words
 * (rumorWords.js); where it is heard is found by typing (NameField.jsx), and an empty line is a rumour heard in passing.
 *
 * READY RUMOURS (about 13:58 and 15:35 UTC: "just five below drawn from all available pools", "preselected as qualifying for this (and not duplicated
 * elsewhere in the dossier"): under the sheet up to five whole ones of this settlement, each with its truth under it (rumorWords.js :: readyRumoursOf); the
 * die brings five others. A press lays both. One in the rumour's own pool stays the settlement's own rumour, told in other words; any other is the
 * maker's from then on. THE TRUTH IS NEVER LOST: it stands in its line for every rumour, and a change of the words keeps it.
 *
 * LAST, "Delete" (DeleteChoice.jsx), for a rumour that stands. Nothing is written until Save: ONE step through the working copy's door (`edit-rumours`,
 * the whole overlay under `dmNotes.rumours`), the record saved, then every removed rumour the share lifts taken back in the same save (rumourTakeBack.js).
 * A take-back refused is owed: the page stays, says so, and Save runs what is owed alone, now or when a rumour's page is next opened. Cancel throws it
 * all away; with a change waiting, leaving asks once.
 */

/** The page of one rumour, by its id. */
const ONE = 'rumour:';
const get = () => useStore.getState();
const set = (fn) => useStore.setState(fn);
/** @param {unknown} v @returns {Record<string, any> | null} */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Record<string, any>} */ (v) : null);
/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v.trim() : '');
/** A fresh id for an added rumour: never a made rumour's (another prefix), never one used before (64 random bits; no clock). */
const mintId = () => `${OWN_RUMOUR_PREFIX}${[...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, '0')).join('')}`;

/**
 * @typedef {import('../../domain/rumors/rumourEdits.js').RumourChoice & { pool?: string }} Choice what the maker chose for the rumour; a field that is not there is
 *   the settlement's own
 */
/** A choice as it is stored: nothing of a field that is empty, but for a rumour heard nowhere. @param {Choice} c @returns {Choice} */
const kept = (c) => Object.fromEntries(/** @type {const} */ (['pool', 'line', 'words', 'truth', 'people', 'place'])
  .flatMap((key) => (c[key] === undefined || (key !== 'place' && typeof c[key] === 'string' && !str(c[key])) ? [] : [[key, c[key]]])));
/** What is so, as the rumour's entry prints it: its kind, then the settlement's fact. @param {{ kind: string, so: string } | null | undefined} told */
const truthOf = (told) => [told?.kind ? `${told.kind}.` : '', told?.so].filter(Boolean).join(' ');

/**
 * The page, begun again from the saved record where a Save wrote it and its take-back was refused: nothing pressed before that Save is left to undo.
 * @param {{ kind: string, saveId: string | number, onClose: () => void }} props
 */
export default function TownRumoursPage(props) {
  const [sitting, setSitting] = useState(0);
  const onAgain = useCallback(() => setSitting((n) => n + 1), []);
  return <RumourSitting key={`${props.kind} ${sitting}`} {...props} onAgain={onAgain} />;
}

/** @param {{ kind: string, saveId: string | number, onClose: () => void, onAgain: () => void }} props */
function RumourSitting({ kind, saveId, onClose, onAgain }) {
  const row = useStore((s) => (Array.isArray(s.savedSettlements) ? s.savedSettlements : []).find((r) => r && String(r.id) === String(saveId)) || null);
  const [openFault, setOpenFault] = useState(/** @type {null | string} */ (null));
  const [refused, setRefused] = useState(/** @type {null | { code: string, detail?: unknown, of: string }} */ (null));
  // WHAT IS OWED (READER 4's F2): a removed rumour's showing not yet taken back, or the press alone; and the record itself, where its
  // own save was refused after the library's row took it
  const [owed, setOwed] = useState(() => owedOf(saveId, row));
  const [recordOwed, setRecordOwed] = useState(false);
  const [saveFault, setSaveFault] = useState(/** @type {null | string} */ (owed));
  const [working, setWorking] = useState(false);
  const [asking, setAsking] = useState(/** @type {null | (() => void)} */ (null));
  const closedRef = useRef(false);

  // a rumour the share shows its readers stays the one it was (`rumoursKept.js`)
  const base = row && rec(row.settlement) ? withRumoursKept(withPeopleShown(row.settlement), liftedRumorIdsOf(row.gallery_member_overrides)) : null;
  const stored = useMemo(() => rumourEditsOf(base), [base]);
  const made = useMemo(() => new Map((base ? townRumorsOf(base) : []).map((r) => [r.id, r])), [base]);
  const fresh = !kind.startsWith(ONE);
  const [id] = useState(() => (fresh ? mintId() : kind.slice(ONE.length)));
  const own = id.startsWith(OWN_RUMOUR_PREFIX);
  const saved = useMemo(() => /** @type {Choice} */ ((own ? stored.added.find((a) => a.id === id) : stored.edits[id]) ?? {}), [own, stored, id]);
  const [choice, setChoice] = useState(saved);
  // "DELETE" AT "YES" (REMOVING 1, (m)): the rumour keeps its place on the page until Save, which leaves out an added one and lists a made one
  const [gone, setGone] = useState(false);
  const off = working || gone;

  /** The stored choices as this page leaves them. One about a rumour the town no longer makes goes with the save. @param {Choice} c @param {boolean} out */
  const laid = useCallback((c, out) => {
    const now = kept(c);
    const removed = [...new Set([...(stored.removed || []), ...(out ? [id] : [])])].filter((x) => made.has(x));
    const edits = Object.fromEntries(Object.entries(stored.edits).filter(([x]) => made.has(x) && x !== id));
    if (!own && made.has(id) && !out && Object.keys(now).length) edits[id] = now;
    const added = stored.added.flatMap((a) => (a.id !== id ? [a] : out ? [] : [/** @type {typeof a} */ ({ id, ...now })]));
    if (own && !out && now.words && !added.some((a) => a.id === id)) added.push(/** @type {any} */ ({ id, ...now }));
    return { edits, added, ...(removed.length ? { removed } : {}) };
  }, [stored, made, own, id]);
  /** The rumour as the settlement tells it with a choice laid over, null where it tells none. @param {Choice} c */
  const toldBy = useCallback((c) => (base ? townRumorWordsOf({ ...base, dmNotes: { ...(rec(base.dmNotes) || {}), rumours: { ...laid(c, false), kept: rec(base.dmNotes)?.rumours?.kept } } }).find((w) => w.id === id) ?? null : null), [base, laid, id]);
  // THE SETTLEMENT'S OWN WORDS AND TRUTH of the rumour, with nothing the maker wrote over them: null for a rumour of the maker's own
  const { pool, line, people } = choice;
  const plain = useMemo(() => toldBy({ pool, line, people }), [toldBy, pool, line, people]);
  const firstTold = useMemo(() => toldBy({ pool })?.telling, [toldBy, pool]);
  const plainTruth = truthOf(plain);
  const words = choice.words ?? curly(plain?.telling ?? '');
  const truth = choice.truth ?? (choice.words === undefined ? curly(plainTruth) : '');
  /** What the settlement says itself is no choice of the maker's. @param {Choice} c @returns {Choice} */
  const settled = (c) => {
    const same = c.words === undefined || (!!plain && curly(c.words) === curly(plain.telling));
    return { ...c, words: same ? undefined : c.words, truth: same && c.truth !== undefined && curly(c.truth) === curly(plainTruth) ? undefined : c.truth };
  };
  // the truth that stands goes on standing beside the maker's words; whom they name is read from them
  const layWords = (/** @type {string} */ to) => setChoice((c) => settled({ ...c, words: to, truth: c.truth ?? truth, people: undefined }));
  const layTruth = (/** @type {string} */ to) => setChoice((c) => settled({ ...c, truth: to }));
  /** A line left empty: the settlement's own words, and its truth, come back. */
  const left = () => { if (plain) setChoice((c) => settled({ ...c, words: str(c.words) ? c.words : undefined, truth: str(c.truth) || str(c.words) ? c.truth : undefined })); };

  const next = useMemo(() => laid(choice, gone), [laid, choice, gone]);
  const moved = gone || JSON.stringify(kept(choice)) !== JSON.stringify(kept(saved));

  // WHERE IT IS HEARD: a house the settlement holds, by the name its pages print
  const houses = useMemo(() => {
    const names = (base ? [...new Set(liveInstitutions(base).map((i) => str(rec(i)?.name)).filter(Boolean))] : []).map((name) => ({ key: name, name: String(houseNameShownIn(name, base)), group: 'Institutions' }));
    return names.filter((n, i) => names.findIndex((m) => m.name === n.name) === i);
  }, [base]);
  const ownPlace = str(rec(made.get(id)?.place)?.name);
  const place = choice.place ?? ownPlace;
  const placed = (/** @type {string} */ to) => setChoice((c) => ({ ...c, place: to === ownPlace ? undefined : to }));

  // THE READY RUMOURS, five at a time (readyHand.js)
  const ready = useMemo(() => (base ? readyRumoursOf(base, id) : []), [base, id]);
  const [dealt, setDealt] = useState(/** @type {import('./readyHand.js').Dealt | undefined} */ (undefined));
  const all = useMemo(() => ready.map((r) => r.words), [ready]);
  const inUse = all.find((w) => curly(w) === curly(words)) ?? null;
  const five = handNow(all, inUse, dealt);
  const others = otherHand(all, inUse, dealt);
  const texts = five.map((w) => ({ words: curly(w), note: curly(ready.find((r) => r.words === w)?.truth ?? '') }));
  const tally = useSuggestionTally(townPageCode(kind), () => ({ was: words, now: words, given: plain?.telling }), base);
  const use = (/** @type {number} */ at) => {
    const r = ready.find((x) => x.words === five[at]);
    if (!r) return;
    setDealt(keepHand(five, dealt)); // the five go on standing when one of them goes in
    setChoice((c) => (r.line !== undefined ? { ...c, line: r.words === firstTold ? undefined : r.line, words: undefined, truth: undefined }
      : { ...c, line: c.pool ? c.line : undefined, words: curly(r.words), truth: curly(r.truth), people: undefined }));
  };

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

  const teller = useTeller();
  const hash = useHashNames(base, teller);
  const telling = useTelling(base); // SAMPLE WORDS: a name is told in the words its own page prints
  const explain = useCallback((/** @type {string} */ key) => nameTold(telling, key), [telling]);
  const rowNow = () => (Array.isArray(get().savedSettlements) ? get().savedSettlements : []).find((r) => r && String(r.id) === String(saveId)) || row;
  // a rumour with no words is no rumour: Save waits for them
  const saveLive = (moved || recordOwed || !!owed) && (gone || !moved || !!str(words));
  // "WHAT CHANGES" (the owner's words of 2026-12-25): the settlement held against the one Save would leave, asked of the one door once the lines have rested
  const from = useStore((s) => s[TOWN_EDIT_KEY]?.base ?? null);
  const { answer, waits, refused: foretoldNo } = useForetold(get, from, moved && (gone || str(words)) ? { kind: EDIT_RUMOURS, rumours: next } : null, working);
  const told = useMemo(() => (answer && from ? rumourTold(from.settlement, answer.town.settlement, id) : null), [answer, from, id]);
  const no = (refused?.of === JSON.stringify(next) ? refused : null) ?? foretoldNo; // a refusal stands while the rumour is the one that was refused
  const onSave = async () => {
    if (working || !saveLive || hash.unfinished()) return;
    setWorking(true); setSaveFault(null); setRefused(null); const counted = tally.saving();
    let due = !!owed;
    /** The record holds what this page shows: what throws from here on makes nothing unsaved. */
    let stands = false;
    try {
      if (moved || recordOwed) {
        // what is written is always what the page shows now, whatever an earlier refused Save had taken
        const taken = await applyTownEditChange(get, set, { kind: EDIT_RUMOURS, rumours: next });
        if (!taken.ok) { setRefused({ code: taken.code, detail: taken.detail, of: JSON.stringify(next) }); return; }
        const result = await saveTownEdit(get, set);
        // from the moment the library's row holds the rumour no more, its showing is owed; a refused Save laid back leaves the row holding it
        if (gone && noLongerHeld(rowNow()?.settlement, id)) { oweTakeBack(saveId); setOwed('take_back_failed'); due = true; }
        if (!result.ok) { setRecordOwed(result.code === 'save_failed'); setSaveFault(result.code); return; }
        stands = true;
        setRecordOwed(false); counted(!gone);
      }
      stands = true;
      // A REMOVED RUMOUR'S SHOWING TAKEN OUT IN THE SAME SAVE (the chair's ruling Q2), or what an earlier save left owed (F2)
      if (due) {
        const back = await takeBackRemoved({ saveId, save: rowNow(), onRow: (overrides) => {
          const [shown, still] = [rowNow()?.gallery_member_overrides, overrides].map(liftedRumorIdsOf);
          get().updateSavedSettlement?.(saveId, { gallery_member_overrides: overrides });
          const n = [...shown].filter((r) => !still.has(r)).length;
          if (n) carriedAfter(get, saveId, { act: 'hide', of: 'eye', how: 'rumour', n });
        } });
        // the record is saved: the page begins again from it, says what is owed (`owedOf`), and Save is live for it
        if (!back.ok) { onAgain(); return; }
      }
      clearGuard.current(); usedTool('town_page', 'save', { part: townPageCode(kind) });
      close();
    } catch (error) {
      tellBroken('edit.page', error, base?._seed, stands ? ['after'] : []);
      if (!stands) setSaveFault('save_failed');
      else if (due) onAgain(); // as where the take-back is refused: the page begins again from the saved record and says what is owed
      else { clearGuard.current(); close(); }
    } finally { setWorking(false); }
  };
  const onCancel = () => { usedTool('town_page', 'cancel', { part: townPageCode(kind) }); if (moved) setAsking(() => close); else close(); };

  const blocked = openFault;
  // THE PAGE'S ACTIONS ARE THE BOOKMARK'S: "Save", then "Cancel", as on every town page
  // "LEAVE THIS PAGE?" ASKED IN PLACE, as every page of the settlement asks it: in the Cancel line's place, or at the page's foot
  const ask = asking ? {
    key: 'town-leave', tone: 'warning', title: W.leaveTitle, body: W.leaveBody, cancelLabel: W.keep, confirmLabel: W.discard,
    onCancel: () => setAsking(null),
    onConfirm: () => { const go = asking; setAsking(null); clearGuard.current(); go?.(); },
  } : null;
  const acts = useMemo(() => [
    ...(blocked ? [] : [{ id: 'town-page-save', words: working ? W.saving : W.save, onAction: onSave, disabled: working || !saveLive }]),
    { id: 'town-page-cancel', words: W.cancel, onAction: onCancel, disabled: working, ask },
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the handlers read the state these name
  ], [asking, working, moved, saveLive, owed, recordOwed, blocked, next, stored]);
  const inRail = useHandRailActions(acts);

  const townName = base?.name || '';
  const heading = fresh ? W.actRumour : W.rumourHeading;
  /** One line of the sheet: its name at the left, what stands in it at the right. @param {string} part @param {string} head @param {React.ReactNode} body @param {Record<string, string>} [more] */
  const lineOf = (part, head, body, more = {}) => (
    <section key={part} id={`tp-rumour-${part}`} data-lk-mark={head} className="tp-class" {...more}>
      <h3 className="tp-class__head" id={`tp-rumour-${part}-head`}>{head}</h3>
      <div className="tp-sheet__line">{body}</div>
    </section>
  );
  /** A line of words. @param {string} part @param {string} value @param {number} max @param {(to: string) => void} write */
  const writing = (part, value, max, write) => (
    <textarea id={`tp-rumour-${part}-line`} className="tp-line-edit" rows={1} value={value} maxLength={max} aria-labelledby={`tp-rumour-${part}-head`} disabled={off}
      {...hash.line(`tp-rumour-${part}-line`, write)}
      onChange={(e) => write(e.target.value.replace(/[\r\n]+/g, ' '))}
      onKeyDown={(e) => { if (!hash.onKey(e) && e.key === 'Enter') e.preventDefault(); }}
      onBlur={() => { hash.close(); left(); }} />
  );
  // a rumour the settlement neither makes nor holds any more has no page
  const stands = fresh || made.has(id) || stored.added.some((a) => a.id === id);
  return (
    <Surface as="section" className="lk-page ek-page tp-page" aria-label={fresh ? heading : `${W.editing} ${heading.toLowerCase()}`} data-town-page="rumours">
      <div className="ek-page__top">
        {!fresh && stands && !blocked && <div className="ek-page__row"><span className="ek-page__state">{W.editing}</span></div>}
        <h2 className="ek-page__heading">{heading}</h2><RowLines />
        <SaveLine inRail={inRail} acts={acts} />
        {saveFault && <p className="tp-line" role="alert" data-town-save-fault={saveFault}>{refusalLine(saveFault, townName)}</p>}
      </div>
      {blocked ? <p className="tp-line" role="status">{refusalLine(blocked, townName)}</p> : (
        <div className="tp-body tp-body--names">
          <div className="tp-list">
            {!stands && !saveFault && <p className="tp-line" role="status">{refusalLine('unknown_rumour', townName)}</p>}
            {stands && (
              <>
                <div className="tp-sheet" data-town-rumour={id}>
                  {lineOf('words', W.rumourSaid, <>{writing('words', words, RUMOUR_WORDS_MAX, layWords)}<HashHint /></>)}
                  {lineOf('heard', W.rumourHeard, (
                    <>
                      <NameField id="tp-rumour-heard-line" value={houses.find((h) => h.key === place)?.name ?? ''} names={houses} hash={hash} labelledBy="tp-rumour-heard-head" placeholder={W.nowhere} disabled={off}
                        onChoose={placed} onNone={() => placed('')} />
                      <p className="ek-page__note ek-hint">{W.typeInstitution}</p>
                    </>
                  ))}
                  {lineOf('truth', W.rumourTruth, writing('truth', truth, RUMOUR_TRUTH_MAX, layTruth), { 'data-town-rumour-truth': '' })}
                </div>
                <ReadyTexts id="tp-rumour-ready" texts={texts} inUse={five.indexOf(inUse ?? '')} disabled={off} onUse={use} onOthers={others ? () => setDealt(others) : null} tally={tally.of('words', 'rumour_words', words)} />
                {!fresh && (
                  <section id="tp-rumour-delete" data-lk-mark={W.deleteHead} className="tp-class ek-delete">
                    <h3 className="tp-class__head" id="tp-rumour-delete-head">{W.deleteHead}</h3>
                    <DeleteChoice question={W.deleteRumour} yes={gone} disabled={working} onChoose={setGone} />
                    {gone && <p className="ek-page__note" role="status">{W.rumourGoes}</p>}
                  </section>
                )}
              </>
            )}
          </div>
          {stands && ( // a rumour that is not here changes nothing: no column stands beside that one line
            <aside className="tp-pick">
              {hash.list}
              <Told teller={teller} explain={explain} />
              <div className="tp-follows" aria-live="polite">
                <p className="tp-changes__head">{W.changes}</p>
                {no && <p className="tp-line" role="status" data-town-refusal={no.code}>{refusalLine(no.code, townName, no.detail)}</p>}
                {waits && <p className="tp-changes__run" role="status" data-town-working="">{W.working}</p>}
                {!told && !no && !waits && <p className="tp-changes__run" data-town-nothing-chosen="">{W.nothingChosen}</p>}
                {told?.map(([label, line]) => <ToldPart key={label} label={label} lines={[line]} data-town-now={label} />)}
                {told && <p className="tp-changes__run" data-town-nothing-else="">{W.nothingElse}</p>}
              </div>
            </aside>
          )}
        </div>
      )}
      {ask && !inRail && (() => { const { key, ...q } = ask; return <InPlaceQuestion key={key} {...q} />; })()}
    </Surface>
  );
}
import { useTelling } from '../dossier/useSampleWords.js';
