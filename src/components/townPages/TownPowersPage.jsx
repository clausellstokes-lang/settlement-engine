import { useCallback, useEffect, useMemo, useRef, useState } from 'react'; import { usedTool } from '../../lib/usage.js';
import { useHandRailActions } from '../organic/DossierRail.jsx';
import InPlaceQuestion from '../primitives/InPlaceQuestion.jsx';
import { Surface } from '../organic/Manuscript.jsx';
import { useStore } from '../../store/index.js';
import { setLeaveGuard } from '../../hooks/useRoute.js';
import { applyTownChange } from '../../domain/townEdit/door.js';
import { beginTownEdit, applyTownEditChange, saveTownEdit, cancelTownEdit, selectTownEdit, TOWN_EDIT_KEY } from '../../store/townEditSession.js';
import { tellBroken } from '../../lib/brokenDossier.js';
import { nameOf } from '../../domain/rulingPower.js';
import { governmentNameOf } from '../../domain/seat/governmentRecord.js';
import { printedGovernmentName } from '../../data/governmentGrid.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { TYPED_NAME_MAX } from '../../domain/townEdit/typedWords.js';
import { powerNameHeldBy } from '../../domain/powerNameHeld.js';
import { saves } from '../../lib/saves.js';
import { isCanonSave } from '../../domain/campaign/canon.js';
import { retryOutboxPersist, saveWriteWaiting } from '../../store/campaignSliceShared.js';
import SaveLine, { RowLines } from './SaveLine.jsx';
import { renameSaveCheck } from './renameHides.js';
import { carryHides } from './carryHides.js';
import { CHOOSE_GOVERNMENT, chosenGovernmentOf, governmentChoicesOf } from '../../domain/townEdit/governmentChoose.js';
import { CHOOSE_RULER, occupiersRule, rulerChoicesOf, withRulerSeated } from '../../domain/townEdit/rulerChoose.js';
import { seatHeadOf } from '../../domain/dossier/seatHead.js';
import { governmentOwnLabel, ownNameLabel, powerNameListed } from '../../domain/display/powerOwnName.js';
import { InkKey, Names, Told } from './AddingNames.jsx';
import { useTeller } from './useTeller.js'; import { countPicked, measureSaved } from './pickedNames.js';
import { useAsked } from './useAsked.js';
import { followsTold } from './followsTold.js';
import WhatChanges, { ToldPart } from './WhatChanges.jsx';
import { throughRenames } from '../../domain/townEdit/backsFeed.js';
import { TOWN_PAGE_WORDS as W, PROJECTION_WORDS, refusalLine, comesBackLine, nowReads } from '../../copy/townPages.js';
import '../../styles/editKit.css';
import '../../styles/editKitPage.css';
import './townPages.css';

/**
 * townPages/TownPowersPage.jsx: THE TOWN'S POWERS BY NAME (TOWN SECOND 7, unit 6; the owner's words of 2026-12-20, about 18:41 UTC: "A
 * user should be able to rename the town's power.", and 18:44 UTC: "one quill placed in the powers tab for a page that lists all of the
 * powers out as they are written with some form to edit them"; the chair's ruling of 19:03 UTC, point 2). Drawn by the adding pages'
 * frame (TownAddingPage.jsx) in the tab's place, as `powers`, from "Change powers" in the Power page's Actions (AddMark.jsx), on the maker's own page,
 * at a desk's and a tablet's width.
 *
 * THE GOVERNMENT HAS A FIELD OF ITS OWN, first (GOVERNMENT ONE 8; the owner's word of 2026-12-22: "The power should be different than the
 * government"): its name moves by a step of its own (`rename-government`), and no card's address with it.
 *
 * EVERY POWER OF THE ROSTER, A HIDDEN ONE TOO, A TO Z, its name as written in its own field. Nothing is written until Save: each new name
 * asked of the name guard with the row's narrative copy; ONE step through the working copy's door (`rename-powers`, the changed fields
 * together, kept in the unsaved working copy); THEN, ON EVERY PRESS, the saved row read fresh (a failed read refuses; a saved town that
 * has moved since this page opened refuses) and the check of
 * every rename step against that row's writings
 * (renameHides.js: a writing it cannot move whole refuses in place); THEN the record; THEN THE SAVED ROW READ AGAIN, and every card
 * hide closed again under its new address through the eye's one door, a hide written at a card's old address since the first read
 * too, before the page closes (where that cannot be done the page stays, says it could not save, and the next press does it alone). Cancel throws
 * the working copy away; with a change waiting, leaving asks once.
 */

const get = () => useStore.getState();
const set = (fn) => useStore.setState(fn);
/** A typed name as the door reads it: trimmed, its runs of spaces made one. @param {string} v */
const settled = (v) => v.trim().replace(/ {2,}/g, ' ');
/** A record with every object's keys in one order, so two copies of one record read alike however each was stored. @param {unknown} v */
const ordered = (v) => (Array.isArray(v) ? v.map(ordered)
  : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, ordered(/** @type {any} */ (v)[k])])) : v);
/** Whether two records are the same record. @param {unknown} a @param {unknown} b */
const sameRecord = (a, b) => a === b || JSON.stringify(ordered(a)) === JSON.stringify(ordered(b));
/** A record without the public prose stamp the server writes beside each record it takes. @param {any} v */
const unstamped = (v) => {
  if (!v || typeof v !== 'object' || Array.isArray(v) || !Object.hasOwn(v, 'publicProse')) return v;
  const { publicProse: _stamp, ...rest } = v;
  return rest;
};

/** The fixed label at a line's end: which power it names, whatever is typed over the line. @param {{ own: string }} props */
const OwnLabel = ({ own }) => <span className="tp-own" data-town-own="">{own}</span>;
/** The old and the new of each thing a choice moves, as "What changes" prints them. @param {any} was @param {any} next @param {string | null} from @param {string | null} to @returns {Array<[string, string]>} */
function whatMoves(was, next, from, to) {
  const [old, now] = [was, next].map((s) => { const g = chosenGovernmentOf(s); return { government: String(printedGovernmentName(g.name) || ''), title: String(printedGovernmentName(g.title || '') || ''), person: seatHeadOf(s)?.ruler?.name || '', leg: s.powerStructure.publicLegitimacy }; });
  const samePerson = old.person === now.person;
  const ruler = (/** @type {typeof old} */ x) => (samePerson ? x.title : [x.person, x.title].filter(Boolean).join(', '));
  const word = old.leg?.label !== now.leg?.label;
  return /** @type {Array<[string, string]>} */ ([
    [W.whoRules, from && powerNameListed(was, from), to && powerNameListed(next, to)], [W.governmentLabel, old.government, now.government], [W.rulerLabel, ruler(old), ruler(now)],
    [W.legitimacyLabel, word ? old.leg?.label : old.leg?.score, word ? now.leg?.label : now.leg?.score],
  ].filter(([, a, b]) => b !== undefined && b !== null && b !== '' && a !== b).map(([label, a, b]) => [label, nowReads(String(a ?? ''), String(b))]));
}

/** The power in the seat of a settlement, as the choice has it. @param {any} s */
const seatedIn = (s) => (s?.powerStructure?.seat ? rulerChoicesOf(s).find((c) => c.on)?.id ?? null : null);
const LEGITIMACY = Object.freeze([PROJECTION_WORDS.legitimacyRises, PROJECTION_WORDS.legitimacyFalls]);
/** What follows from a choice among the people and the powers (followsTold.js), but for the legitimacy, which the page tells by its figures. @param {any} was @param {any} now @returns {import('./WhatChanges.jsx').Told} */
function followsChoice(was, now) {
  const follows = followsTold(was, now);
  const parts = follows.parts.map((p) => (p.id === 'powers' ? { ...p, lines: p.lines.filter((l) => !LEGITIMACY.some((word) => l.startsWith(word))) } : p)).filter((p) => p.lines.length);
  return { added: [], changed: [], removed: [], left: [], warn: [], rulers: [], prices: [], follows: { ...follows, parts } };
}

/** @param {{ kind: string, saveId: string | number, onClose: () => void }} props */
export default function TownPowersPage({ saveId, onClose }) {
  const row = useStore((s) => (Array.isArray(s.savedSettlements) ? s.savedSettlements : []).find((r) => r && String(r.id) === String(saveId)) || null);
  const held = useStore((s) => s[TOWN_EDIT_KEY] || null);
  const [openFault, setOpenFault] = useState(/** @type {null | string} */ (null));
  const [refused, setRefused] = useState(/** @type {null | { code: string, detail?: unknown, at?: string }} */ (null));
  const [saveFault, setSaveFault] = useState(/** @type {null | string} */ (null));
  const [working, setWorking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [asking, setAsking] = useState(/** @type {null | (() => void)} */ (null));
  const [typed, setTyped] = useState(/** @type {Record<string, string>} */ ({}));
  const [typedRule, setTypedRule] = useState(/** @type {null | string} */ (null));
  const [pick, setPick] = useState(/** @type {null | string} */ (null));
  const [pickRuler, setPickRuler] = useState(/** @type {null | string} */ (null));
  const teller = useTeller();
  const closedRef = useRef(false);
  // THE CARRY STILL OWED AFTER A RECORD THAT LANDED (the town the check began from, and its steps): while it is set, Save does it alone
  const owedRef = useRef(/** @type {null | { baseTown: unknown, steps: any[] }} */ (null));
  const [owed, setOwed] = useState(false);

  const base = row && row.settlement && typeof row.settlement === 'object' ? row.settlement : null;
  const steps = useMemo(() => (held && Array.isArray(held.steps) ? held.steps : []), [held]);
  const count = steps.length;
  const town = count ? steps[count - 1].town?.settlement || base : base;
  const townName = town?.name || '';
  // EVERY POWER, A HIDDEN ONE TOO, A TO Z
  const powers = useMemo(() => {
    const rows = Array.isArray(town?.powerStructure?.factions) ? town.powerStructure.factions : [];
    return orderByName([...new Set(rows.map((f) => nameOf(f)).filter((n) => typeof n === 'string' && n))], (n) => n);
  }, [town]);
  const renames = powers.filter((n) => typeof typed[n] === 'string' && settled(typed[n]) !== n).map((n) => [n, typed[n]]);
  const ruleStored = town?.powerStructure?.seat ? governmentNameOf(town) : '';
  // THE GOVERNMENT CHOSEN (R82): the names the power in the seat can have here, A to Z, one of them black; what the choice changes is asked of
  // the door (useAsked.js), and the answer is one step of the working copy at Save, before the names typed
  // WHO RULES (R82), chosen first: the powers a maker may seat, A to Z; the governments offered are then those of the power chosen
  const rulers = useMemo(() => orderByName(ruleStored ? rulerChoicesOf(town) : [], (c) => c.name), [town, ruleStored]);
  const seated = rulers.find((c) => c.on)?.id ?? null;
  const pickedRuler = pickRuler !== null && pickRuler !== seated && rulers.some((c) => c.id === pickRuler) ? pickRuler : null;
  const seatedTown = useMemo(() => (pickedRuler ? withRulerSeated(town, pickedRuler) : town), [town, pickedRuler]);
  const choices = useMemo(() => orderByName(ruleStored ? governmentChoicesOf(seatedTown) : [], (c) => c.name), [seatedTown, ruleStored]);
  const entries = useMemo(() => choices.map((c) => ({ key: `government:${c.id}`, name: c.name, fits: true })), [choices]);
  const rulerEntries = useMemo(() => rulers.map((c) => ({ key: `ruler:${c.id}`, name: powerNameListed(town, c.name), fits: true })), [rulers, town]);
  const stands = choices.find((c) => c.on)?.id ?? null;
  const picked = pick !== null && pick !== stands && choices.some((c) => c.id === pick) ? pick : null;
  const chosen = [...(pickedRuler ? [{ kind: CHOOSE_RULER, power: pickedRuler }] : []), ...(picked ? [{ kind: CHOOSE_GOVERNMENT, name: picked }] : [])];
  /** The choices that every answer stood for: where one is refused or not answered, the page goes back to them. */
  const stood = useRef({ pick, pickRuler });
  const { laid, waits } = useAsked(get, count ? steps[count - 1].town ?? null : held?.base ?? null, chosen, (why) => { setPickRuler(stood.current.pickRuler); setPick(stood.current.pick); setRefused(why); }, working);
  useEffect(() => { if (!waits) stood.current = { pick, pickRuler }; }, [waits, pick, pickRuler]);
  const after = chosen.length && !waits ? laid[chosen.length - 1].town.settlement : null;
  const chosenKeys = useMemo(() => new Set([...[picked ?? stands].filter((id) => id !== null).map((id) => `government:${id}`), ...[pickedRuler ?? seated].filter((id) => id !== null).map((id) => `ruler:${id}`)]), [picked, stands, pickedRuler, seated]);
  /** What the saved settlement has, one of each: grey while another stands in its place. */
  const hadKeys = useMemo(() => {
    if (!base?.powerStructure?.seat) return new Set(/** @type {string[]} */ ([]));
    const own = (/** @type {any[]} */ of) => of.find((c) => c.on)?.id ?? null;
    return new Set([['ruler', own(rulerChoicesOf(base))], ['government', own(governmentChoicesOf(base))]].filter(([, id]) => id !== null).map(([part, id]) => `${part}:${id}`));
  }, [base]);
  const explain = useCallback((/** @type {string} */ key) => {
    const c = choices.find((x) => `government:${x.id}` === key) ?? rulers.find((x) => `ruler:${x.id}` === key);
    return c ? { name: key.startsWith('ruler:') ? powerNameListed(town, c.name) : c.name, desc: c.line, needs: [], notes: [], facts: /** @type {Array<[string, string]>} */ ([]) } : null;
  }, [choices, rulers, town]);
  const crisisName = (after ?? town)?.powerStructure?.seat?.crisis?.government?.name || '';
  const ruleNow = String(printedGovernmentName(after ? governmentNameOf(after) : ruleStored) || '');
  const rule = String(printedGovernmentName(ruleStored) || '');
  const ruleMoved = !!rule && typedRule !== null && settled(typedRule) !== ruleNow;
  const moved = renames.length > 0 || ruleMoved || picked !== null || pickedRuler !== null;

  const onPick = useCallback((/** @type {{ key: string }} */ entry, /** @type {boolean} */ yes) => { setRefused(null); setPick(yes ? entry.key.slice('government:'.length) : null); }, []);
  const onPickRuler = useCallback((/** @type {{ key: string }} */ entry, /** @type {boolean} */ yes) => { setRefused(null); setPick(null); setPickRuler(yes ? entry.key.slice('ruler:'.length) : null); }, []);

  // THE WORKING COPY: begun when the page opens, thrown away when it closes unless Save wrote it
  useEffect(() => {
    const begun = beginTownEdit(get, set, saveId);
    if (!begun.ok) Promise.resolve().then(() => setOpenFault(begun.code));
    return () => { if (!closedRef.current) cancelTownEdit(get, set); };
  }, [saveId]);

  const close = useCallback(() => { closedRef.current = true; cancelTownEdit(get, set); onClose(); }, [onClose]);
  // THE LEAVE GUARD: while a name is changed and not saved, the site's own navigation asks once
  const clearGuard = useRef(() => {});
  useEffect(() => {
    if ((!moved && !count && !owed) || working) return undefined;
    const clear = setLeaveGuard((go) => { setAsking(() => () => { closedRef.current = true; cancelTownEdit(get, set); go(); }); return false; });
    clearGuard.current = clear;
    return clear;
  }, [moved, working, owed]);

  // THE SAVED ROW READ AGAIN ONCE THE RECORD HAS LANDED: a hide written at a card's old address since the press's first read is carried
  // to the card's address in the town just written, through the eye's one door; true where nothing is left to carry, 'gone' where the
  // read finds no row
  const carryLate = async () => {
    const due = owedRef.current;
    if (!due) return true;
    const done = await carryHides(get, saveId, due);
    if (done !== true) return done;
    owedRef.current = null;
    return true;
  };
  const finish = () => { clearGuard.current(); closedRef.current = true; onClose(); };

  const onSave = async () => {
    if (working || waits || (!moved && !count && !owedRef.current)) return;
    setWorking(true);
    setSaving(true);
    setSaveFault(null);
    setRefused(null);
    try {
      // THE RECORD HAS LANDED AND A CARRY IS STILL OWED: this press does that alone
      if (owedRef.current) {
        const done = await carryLate();
        if (done !== true) { setSaveFault(done === 'gone' ? 'save_failed' : 'hides_owed'); return; }
        setOwed(false);
        finish();
        return;
      }
      const stop = (/** @type {{ code: string, detail?: unknown, at?: string }} */ why) => { setRefused(why); };
      if (moved) {
        // THE GUARD BEFORE THE DOOR (the chair's ruling of 19:41 UTC, point 3): each new name asked of the town and of the row's narrative
        // copy, as the library's Edit Names row asks it; a hold is refused in place
        for (const [from, to] of renames) {
          const hold = powerNameHeldBy(town, from, settled(to), row?.aiData);
          if (hold) { stop({ code: `name_held_${String(hold.kind || 'text')}`, at: from }); return; }
        }
        if (ruleMoved) {
          const hold = powerNameHeldBy(after ?? town, after ? governmentNameOf(after) : ruleStored, settled(String(typedRule)), row?.aiData);
          if (hold) { stop({ code: `name_held_${String(hold.kind || 'text')}` }); return; }
        }
        // the answers that were told are the ones taken: nothing is worked again
        for (const [i, change] of chosen.entries()) {
          const taken = await applyTownEditChange(get, set, change, { door: () => ({ ok: true, ...laid[i] }) });
          if (!taken.ok) { stop({ code: taken.code, detail: taken.detail }); return; }
          const ruler = change.kind === CHOOSE_RULER;
          (ruler ? setPickRuler : setPick)(null); usedTool('powers', ruler ? 'ruler_chosen' : 'government_chosen');
        }
        if (renames.length) {
          const taken = await applyTownEditChange(get, set, { kind: 'rename-powers', renames });
          if (!taken.ok) {
            // which name was refused: the door asked of each change alone, of the town as the steps before it left it, and the first that it refuses alike (row 451)
            const stand = selectTownEdit(get())?.town?.settlement ?? town;
            const at = renames.find((pair) => { const one = applyTownChange({ ...row, settlement: stand }, { kind: 'rename-powers', renames: [pair] }); return !one.ok && one.code === taken.code; })?.[0];
            stop({ code: taken.code, detail: taken.detail, at }); return;
          }
          setTyped({}); usedTool('powers', 'names_changed');
        }
        if (ruleMoved) {
          const taken = await applyTownEditChange(get, set, { kind: 'rename-government', to: settled(String(typedRule)) });
          if (!taken.ok) { stop({ code: taken.code, detail: taken.detail }); return; }
          setTypedRule(null); usedTool('powers', 'government_renamed');
        }
      }
      // THE SAVED ROW, READ FRESH AT EVERY PRESS (TOWN SECOND 8, unit 7 (c)): the one row as it stands now, before the check and before
      // any eye is written; a read that fails or finds no row refuses the Save in place, the working copy kept. Its hides are the
      // ones judged and carried, never the ones this page was opened with, and are laid on the store's row once the check has passed.
      let fresh = await saves.read(saveId).catch(() => null);
      if (!fresh || typeof fresh !== 'object') { stop({ code: 'save_failed' }); return; }
      // A TOWN THE SAVED ROW SHOWS CANON IS NOT CHANGED HERE, though this device's copy of the row does not show it yet: refused in
      // place, before the check, with nothing written and the working copy kept
      if (isCanonSave(fresh)) { stop({ code: 'canon_locked' }); return; }
      // THE SAVED TOWN MUST STILL BE THE ONE THIS WORKING COPY WAS OPENED ON: the fresh row's record against the working copy's base (the
      // record alone, its keys in any order; the two clocks of a row are not compared); a town that has moved refuses the Save in
      // place, before the check, with nothing written and the working copy kept
      // THE SAVED ROW MAY ALSO HOLD THE VERY RECORD THIS WORKING COPY WRITES (a write the server took, its answer lost; the stamp the
      // server writes beside it aside): no town has moved.
      // A ROW THAT DIFFERS WHILE A WRITE OF THIS TOWN FROM THIS DEVICE HAS NOT LANDED is not a change made somewhere else: could not save
      const edit = get()[TOWN_EDIT_KEY];
      const wanted = edit?.steps?.length ? edit.steps[edit.steps.length - 1].town?.settlement ?? null : null;
      const holds = (/** @type {any} */ r) => sameRecord(unstamped(r.settlement ?? null), unstamped(edit?.base?.settlement ?? base))
        || !!(wanted && sameRecord(unstamped(r.settlement ?? null), unstamped(wanted)));
      // A WRITE OF THIS TOWN FROM THIS DEVICE THAT WAITS IS TRIED AGAIN FIRST (the chair's ruling, M2): where nothing of it waits after
      // the try, the row is read again and the press judged on it as it stands
      if (!holds(fresh) && saveWriteWaiting(saveId)) {
        await retryOutboxPersist();
        if (!saveWriteWaiting(saveId)) {
          fresh = await saves.read(saveId).catch(() => null);
          if (!fresh || typeof fresh !== 'object') { stop({ code: 'save_failed' }); return; }
          if (isCanonSave(fresh)) { stop({ code: 'canon_locked' }); return; }
        }
      }
      if (!holds(fresh)) {
        stop({ code: saveWriteWaiting(saveId) ? 'save_failed' : 'saved_town_moved' });
        return;
      }
      // THE GUARD ASKED AGAIN WITH THE SAVED ROW'S OWN NARRATIVE COPY, as read now (the copy this device holds may be an older one): every
      // rename step of the working copy, each with the town before it; a hold is refused in place, nothing written
      let was = edit?.base?.settlement ?? base;
      for (const step of Array.isArray(edit?.steps) ? edit.steps : []) {
        for (const [from, to] of step?.change?.kind === 'rename-powers' && Array.isArray(step.change.renames) ? step.change.renames : []) {
          const hold = powerNameHeldBy(was, from, settled(String(to ?? '')), fresh.aiData);
          if (hold) { stop({ code: `name_held_${String(hold.kind || 'text')}` }); return; }
        }
        was = step?.town?.settlement ?? was;
      }
      const writings = fresh.gallery_member_overrides ?? null;
      // THE CHECK, ON EVERY PRESS (the chair's rulings of 21:02 and 21:13 UTC): over every rename step the working copy holds, the step kept
      // in the unsaved working copy, before any eye is written and before the record; the row's writings as just read
      const check = renameSaveCheck(writings, edit?.base?.settlement ?? base, edit?.steps);
      if (check.refuse !== null) { stop({ code: 'shared_details', detail: check.refuse }); return; }
      // the row's hides as just read are laid on the store's row only once the check has passed: a refused Save changes nothing
      get().updateSavedSettlement?.(saveId, { gallery_member_overrides: writings });
      // THE RECORD FIRST (the chair's order on the database half's eye door, which refuses an address the saved town does not yet hold):
      // no hide is closed before the record's write; each card hide's new address is closed by the carry after it
      const due = { baseTown: edit?.base?.settlement ?? base, steps: Array.isArray(edit?.steps) ? edit.steps : [] };
      const result = await saveTownEdit(get, set);
      if (!result.ok) { setSaveFault(result.code); return; }
      // THE RECORD HAS LANDED: the row read again, and a hide that appeared since the first read carried, before success is told
      owedRef.current = due; countPicked(due.baseTown, due.steps.map((s) => s?.change)); measureSaved(get(), saveId);
      const done = await carryLate();
      // THE RECORD HAS LANDED: told as saved with the hide still owed, unless the read found no row
      if (done !== true) { setOwed(true); setSaveFault(done === 'gone' ? 'save_failed' : 'hides_owed'); return; }
      usedTool('town_page', 'save', { part: 'powers' }); finish();
    } catch (error) {
      // once the record has landed what is owed is the carry of its hides, and the next press does that alone
      setSaveFault(owedRef.current ? 'hides_owed' : 'save_failed'); if (owedRef.current) setOwed(true);
      tellBroken('edit.page', error, base?._seed);
    } finally { setWorking(false); setSaving(false); }
  };
  const onCancel = () => { usedTool('town_page', 'cancel', { part: 'powers' }); if (moved || count || owed) setAsking(() => close); else close(); };

  const blocked = openFault;
  // THE PAGE'S ACTIONS ARE THE BOOKMARK'S: "Save", then "Cancel", as on every adding page; a page the door refuses lists Cancel alone
  const saveOff = working || waits || (!moved && !count && !owed) || !!blocked;
  // THE QUESTION ASKED IN PLACE, as every page of this family asks it (row 450); where no bookmark stands, at the page's foot
  const ask = asking ? {
    key: 'town-leave', tone: 'warning', title: owed ? W.owedLeaveTitle : W.leaveTitle, body: owed ? W.owedLeaveBody : W.leaveBody,
    cancelLabel: owed ? W.owedStay : W.keep, confirmLabel: owed ? W.owedLeave : W.discard,
    onCancel: () => setAsking(null),
    onConfirm: () => { const go = asking; setAsking(null); clearGuard.current(); go?.(); },
  } : null;
  const acts = useMemo(() => [
    ...(blocked ? [] : [{ id: 'town-page-save', words: saving ? W.saving : W.save, onAction: onSave, disabled: saveOff }]),
    { id: 'town-page-cancel', words: W.cancel, onAction: onCancel, disabled: working, ask },
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the handlers read the state these name
  ], [asking, saving, saveOff, working, count, held, blocked, moved, typed, typedRule, pick, pickRuler, owed, after]);
  const inRail = useHandRailActions(acts);

  const heading = W.actPowers;
  // "WHAT CHANGES" (the owner's words of 2026-12-25): the saved settlement, its powers under the names typed and taken since, held against the one the choices leave; and the names
  const taken = useMemo(() => steps.flatMap((s) => (s.change?.kind === 'rename-powers' && Array.isArray(s.change.renames) ? s.change.renames.map((/** @type {[string, string]} */ [from, to]) => /** @type {[string, string]} */ ([from, settled(to)])) : [])), [steps]);
  const standing = after ?? (count ? town : null);
  const told = useMemo(() => {
    if (!standing || !base) return null;
    const was = taken.length ? throughRenames(base, taken) : base;
    return { rows: was.powerStructure?.seat && standing.powerStructure?.seat ? whatMoves(was, standing, seatedIn(was), seatedIn(standing)) : [], follows: followsChoice(was, standing) };
  }, [standing, base, taken]);
  const renamed = [...taken, ...renames.map(([from, to]) => [from, settled(to)]), ...(ruleMoved ? [[ruleNow, settled(String(typedRule))]] : [])].filter(([, to]) => to).map(([from, to]) => nowReads(from, to));
  return (
    <Surface as="section" className="lk-page ek-page tp-page" aria-label={heading} data-town-page="powers">
      <div className="ek-page__top">
        <h2 className="ek-page__heading">{heading}</h2><RowLines />
        <SaveLine inRail={inRail} acts={acts} />
        {saveFault && <p className="tp-line" role="alert" data-town-save-fault={saveFault}>{refusalLine(saveFault, townName)}</p>}
      </div>
      {blocked ? <p className="tp-line" role="status">{refusalLine(blocked, townName)}</p> : (
        <div className={rule ? 'tp-body tp-body--names' : 'tp-body'}>
          <div className="tp-list">
            {rule && <InkKey town={townName} />}
            {rule && <section id="tp-who-rules" data-lk-mark={W.whoRules} className="tp-class" data-town-ruler="">
              <h3 className="tp-class__head">{W.whoRules}</h3>
              {occupiersRule(town) ? <p className="tp-key" data-town-occupied="">{W.occupiersRule}</p>
                : <div data-blot-set=""><Names entries={rulerEntries} chosen={chosenKeys} had={hadKeys} onPress={onPickRuler} says={teller.says} /></div>}
            </section>}
            {rule && <section id="tp-government" data-lk-mark={W.governmentLabel} className="tp-class" data-town-government="">
              <h3 className="tp-class__head">{W.governmentLabel}</h3>
              {crisisName && <p className="tp-key" data-town-comes-back="">{comesBackLine(String(printedGovernmentName(crisisName)))}</p>}
              <div data-blot-set=""><Names entries={entries} chosen={chosenKeys} had={hadKeys} onPress={onPick} says={teller.says} /></div>
            </section>}
            <section id="tp-names" data-lk-mark={rule ? W.namesHeading : W.powersHeading} className="tp-class">
            {rule && <h3 className="tp-class__head">{W.namesHeading}</h3>}
            {rule && <p className="tp-changes__label">{W.governmentLabel}</p>}
            {rule && <div className="tp-part tp-namerow" data-town-government-name="">
              <textarea className="tp-line-edit" rows={1} aria-label={W.governmentLabel} maxLength={TYPED_NAME_MAX} disabled={working || owed}
                value={typedRule ?? ruleNow} onChange={(e) => setTypedRule(e.target.value.replace(/\n/g, ''))} />
              <OwnLabel own={governmentOwnLabel(after ?? town)} />
            </div>}
            {rule && <p className="tp-changes__label tp-part">{W.powersLabel}</p>}
            {powers.map((name) => (
              <div key={name} className="tp-part tp-namerow" data-town-power={name}>
                <textarea className="tp-line-edit" rows={1} aria-label={name} maxLength={TYPED_NAME_MAX} disabled={working || owed}
                  value={typed[name] ?? name} onChange={(e) => setTyped({ ...typed, [name]: e.target.value.replace(/\n/g, '') })} />
                <OwnLabel own={ownNameLabel(town, name)} />
                {refused?.at === name && <p className="tp-line tp-line--under" role="status" data-town-refusal={refused.code}>{refusalLine(refused.code, townName, refused.detail)}</p>}
              </div>
            ))}
            </section>
          </div>
          <aside className="tp-pick" aria-live="polite">
            {rule && <Told teller={teller} explain={explain} />}
            <div className="tp-changes" data-town-changes="">
              <p className="tp-changes__head">{W.changes}</p>
              {waits && <p className="tp-changes__run" role="status" data-town-working="">{W.working}</p>}
              {!waits && !told && !renamed.length && <p className="tp-changes__run" data-town-nothing-chosen="">{W.nothingChosen}</p>}
              {!waits && told?.rows.map(([label, line]) => <ToldPart key={label} label={label} lines={[line]} data-town-now={label} />)}
              {!waits && <ToldPart label={W.namesHeading} lines={renamed} data-town-now={W.namesHeading} />}
              {!waits && told && <WhatChanges told={told.follows} />}
            </div>
            {refused && !refused.at && <p className="tp-line" role="status" data-town-refusal={refused.code}>{refusalLine(refused.code, townName, refused.code === 'server_version' ? moved || count > 0 : refused.detail)}</p>}
          </aside>
        </div>
      )}
      {ask && !inRail && (() => { const { key, ...q } = ask; return <InPlaceQuestion key={key} {...q} />; })()}
    </Surface>
  );
}
