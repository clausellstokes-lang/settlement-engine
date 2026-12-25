import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'; import { usedTool } from '../../lib/usage.js';
import Button from '../primitives/Button.jsx';
import { useHandRailActions } from '../organic/DossierRail.jsx';
import InPlaceQuestion from '../primitives/InPlaceQuestion.jsx';
import { Surface } from '../organic/Manuscript.jsx';
import { useStore } from '../../store/index.js';
import { setLeaveGuard } from '../../hooks/useRoute.js';
import { beginTownEdit, applyTownEditChange, saveTownEdit, cancelTownEdit, TOWN_EDIT_KEY } from '../../store/townEditSession.js';
import { tellBroken } from '../../lib/brokenDossier.js';
import { offeredPointsOf, withPowersNamed } from '../../domain/townEdit/pushedPowers.js';
import SaveLine, { RowLines } from './SaveLine.jsx';
import { moveShare } from './backsSliders.js';
import { toldWhole } from './toldWhole.js'; import { summary } from './changeSummary.js'; import { tellTogether } from './tellTogether.js';
import WhatChanges from './WhatChanges.jsx';
import { Told } from './AddingNames.jsx';
import { useTeller } from './useTeller.js';
import { foundKey, nameTold } from './nameTold.js';
import { measureSaved } from './pickedNames.js';
import { applyTownChange } from '../../domain/townEdit/door.js';
import { getEditRecord } from '../../domain/userEdits.js';
import { powerNameListed } from '../../domain/display/powerOwnName.js';
import { liveInstitutions } from '../../domain/institutions/institutionRoster.js';
import { houseNameShownIn } from '../../domain/display/churchLinesElsewhere.js';
import { nameMarkPrinted } from '../../domain/display/institutionDisplayName.js';
import { TOWN_PAGE_WORDS as W, refusalLine } from '../../copy/townPages.js';
import '../../styles/editKit.css';
import '../../styles/editKitPage.css';
import '../../styles/inkSlider.css';
import './townPages.css';

/**
 * townPages/TownBacksPage.jsx: WHO A HOUSE BACKS, ITS PAGE (TOWN SECOND 4, STEP 6; the owner's word of about 03:41 UTC on
 * 2026-12-20; the chair's ruling of 11:01 UTC on 2026-12-20, point 2). Drawn by the adding pages' frame (TownAddingPage.jsx) in
 * the tab's place, as `backs:<house>`, from the quill on the house's Backs line (BacksQuill.jsx), on the maker's own page, at a
 * desk's and a tablet's width.
 *
 * THE ROSTER'S POWERS, A TO Z, EACH ON ONE LINE WITH ONE SLIDER AND ITS SHARE (TOWN SECOND 5, unit 3; the owner's words of 13:14 UTC
 * on 2026-12-20: sliders that add up to one hundred, every power listed, above nought backs and nought does not), and every major power
 * beside them, standing or not (the owner, 2026-12-23: a slider above nought raises it), a power stamped
 * hidden never offered (guard (a), the page's half; the door refuses one too). The page opens with the split as it is read now
 * (`offeredPointsOf`); a move follows the sliders' rule (backsSliders.js); nothing is written until Save, which is one step through
 * the working copy's door (`set-backs` with the split, stored as the maker's push) and the save. "As recorded" lets the maker's word
 * go, back to the town's own reckoning, where the house holds one. Cancel throws it all away; with a change waiting, leaving asks
 * once. The slider is the Create page's own (`PrioritySliders.jsx`; both are drawn by styles/inkSlider.css). Nothing is typed.
 */

const get = () => useStore.getState();
const set = (fn) => useStore.setState(fn);

/** @param {{ kind: string, saveId: string | number, onClose: () => void }} props */
export default function TownBacksPage({ kind, saveId, onClose }) {
  const name = String(kind).slice('backs:'.length);
  const row = useStore((s) => (Array.isArray(s.savedSettlements) ? s.savedSettlements : []).find((r) => r && String(r.id) === String(saveId)) || null);
  const held = useStore((s) => s[TOWN_EDIT_KEY] || null);
  const [openFault, setOpenFault] = useState(/** @type {null | string} */ (null));
  const [refused, setRefused] = useState(/** @type {null | string} */ (null));
  const [saveFault, setSaveFault] = useState(/** @type {null | string} */ (null));
  const [working, setWorking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [asking, setAsking] = useState(/** @type {null | (() => void)} */ (null));
  const [draft, setDraft] = useState(/** @type {null | { at: unknown, points: readonly number[] }} */ (null));
  const closedRef = useRef(false);

  const base = row && row.settlement && typeof row.settlement === 'object' ? row.settlement : null;
  const steps = useMemo(() => (held && Array.isArray(held.steps) ? held.steps : []), [held]);
  const count = steps.length;
  // THE TOWN AS THE STEPS LEAVE IT: the last step's, else the saved town
  const town = count ? steps[count - 1].town?.settlement || base : base;
  const townName = town?.name || '';
  const house = (town ? liveInstitutions(town) : []).find((i) => i.name === name) || null; // the live roster, as the door reads it
  // THE POWERS OFFERED (the roster's, a power stamped hidden left out, and every major power beside them, A to Z) AND THE SPLIT AS IT IS READ NOW
  const read = useMemo(() => (house && town ? offeredPointsOf(town, name) : null), [town, house, name]);
  const offered = read ? read.listed : [];
  // the maker's moves, held on the page until Save; a step through the door (As recorded) reads the town afresh
  const shown = draft && draft.at === town ? draft.points : read ? read.split : [];
  const moved = !!read && shown.some((v, i) => v !== read.split[i]);
  const authored = !!(house && getEditRecord(house, 'backs'));
  // THE PROJECTION (TOWN SECOND 6, unit 5): what Save would change among the town's powers. While a slider has moved, from the working
  // town to the pure door's answer for the held split (nothing stored, nothing sent); after a step (As recorded), from the saved town to
  // the working town. Nothing before a change.
  // WHAT FOLLOWS FROM IT (the owner's words of 2026-12-25): the same two settlements read as every page's column reads them (followsTold.js), the projection among
  // the rest. It comes after the slider's own move is drawn, so that a drag is never kept waiting
  const at = useDeferredValue(moved ? draft : null);
  const waits = moved && at !== draft;
  const projected = useMemo(() => {
    if (!town || !row || !base) return null;
    const moves = at && at.at === town && read ? at.points : null;
    const answer = moves ? applyTownChange({ ...row, settlement: town }, { kind: 'set-backs', house: name, split: read.listed.map((n, i) => [n, moves[i]]) }) : null;
    if (answer ? !answer.ok : !count) return null;
    const after = answer?.ok ? answer.town.settlement : town;
    const laid = [...steps, ...(answer?.ok ? [answer] : [])];
    return toldWhole(tellTogether(/** @type {any} */ (laid)), () => false, base, after, summary, { ofPowers: true });
  }, [town, row, read, name, at, count, steps, base]);
  const teller = useTeller();
  const told = useTelling(town); // SAMPLE WORDS: a power is told in the words its own page prints
  const explain = useCallback((/** @type {string} */ who) => nameTold(told && withPowersNamed(told, new Set([who.toLowerCase()])), foundKey({ group: 'Powers', name: who })), [told]);

  // THE WORKING COPY: begun when the page opens, thrown away when it closes unless Save wrote it
  useEffect(() => {
    const begun = beginTownEdit(get, set, saveId);
    if (!begun.ok) Promise.resolve().then(() => setOpenFault(begun.code));
    return () => { if (!closedRef.current) cancelTownEdit(get, set); };
  }, [saveId]);

  const close = useCallback(() => { closedRef.current = true; cancelTownEdit(get, set); onClose(); }, [onClose]);
  // THE LEAVE GUARD: while a step is taken and not saved, the site's own navigation asks once
  const clearGuard = useRef(() => {});
  useEffect(() => {
    if ((!count && !moved) || working) return undefined;
    const clear = setLeaveGuard((go) => { setAsking(() => () => { closedRef.current = true; cancelTownEdit(get, set); go(); }); return false; });
    clearGuard.current = clear;
    return clear;
  }, [count, moved, working]);

  /** ONE STEP through the working copy; every step stands until Save or Cancel. */
  const step = async (change) => {
    if (working) return;
    setWorking(true);
    setRefused(null);
    try {
      const result = await applyTownEditChange(get, set, change);
      if (!result.ok) setRefused(result.code);
    } catch (error) {
      setRefused('refused'); tellBroken('edit.page', error, base?._seed);
    } finally { setWorking(false); }
  };
  const move = (/** @type {number} */ at, /** @type {number} */ value) => { if (!moved) usedTool('backing', 'moved'); setDraft({ at: town, points: moveShare(shown, at, value) }); };
  const asRecorded = () => step({ kind: 'set-backs', house: name, recorded: true });

  const onSave = async () => {
    if (working || (!count && !moved)) return;
    setWorking(true);
    setSaving(true);
    setSaveFault(null);
    setRefused(null);
    try {
      if (moved) {
        const taken = await applyTownEditChange(get, set, { kind: 'set-backs', house: name, split: offered.map((n, i) => [n, shown[i]]), at: new Date().toISOString() });
        if (!taken.ok) { setRefused(taken.code); return; }
        setDraft(null);
      }
      const result = await saveTownEdit(get, set);
      if (!result.ok) { setSaveFault(result.code); return; }
      clearGuard.current();
      closedRef.current = true;
      onClose();
      usedTool('town_page', 'save', { part: 'backs' }); usedTool('backing', 'saved'); measureSaved(get(), saveId);
    } catch (error) {
      setSaveFault('save_failed'); tellBroken('edit.page', error, base?._seed);
    } finally { setWorking(false); setSaving(false); }
  };
  const onCancel = () => { usedTool('town_page', 'cancel', { part: 'backs' }); if (count || moved) setAsking(() => close); else close(); };

  const blocked = openFault || (base && !house ? 'unknown_house' : null);
  // THE PAGE'S ACTIONS ARE THE BOOKMARK'S: "Save", then "Cancel", as on every adding page; a page the door refuses lists Cancel alone
  const saveOff = working || (!count && !moved) || !!blocked;
  // "LEAVE THIS EDIT?" ASKED IN PLACE (POP-UPS 9, unit (d); as the editing page asks it, Q15): the bookmark's Cancel line becomes
  // the question, its words and both answers letter for letter; where no bookmark stands, the page asks it at its foot.
  const ask = asking ? {
    key: 'town-leave', tone: 'warning', title: W.leaveTitle, body: W.leaveBody, cancelLabel: W.keep, confirmLabel: W.discard,
    onCancel: () => setAsking(null),
    onConfirm: () => { const go = asking; setAsking(null); clearGuard.current(); go?.(); },
  } : null;
  const acts = useMemo(() => [
    ...(blocked ? [] : [{ id: 'town-page-save', words: saving ? W.saving : W.save, onAction: onSave, disabled: saveOff }]),
    { id: 'town-page-cancel', words: W.cancel, onAction: onCancel, disabled: working, ask },
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the handlers read the state these name
  ], [asking, saving, saveOff, working, count, held, blocked, moved, shown]);
  const inRail = useHandRailActions(acts);

  /** What a slider's row tells of its power: the mouse on it, the keyboard on its slider, a tap. @param {string} who */
  const tellsOf = (who) => {
    const { says } = teller;
    return { onPointerEnter: (/** @type {any} */ e) => says.enter(e, who), onPointerLeave: (/** @type {any} */ e) => says.leave(e, who), onFocus: () => says.focus(who), onBlur: () => says.blur(who), onClick: () => says.press(who) };
  };
  const heading = house ? nameMarkPrinted(houseNameShownIn(house, town)) : name;
  return (
    <Surface as="section" className="lk-page ek-page tp-page" aria-label={`${W.editing} ${heading}`} data-town-page="backs">
      <div className="ek-page__top">
        {!blocked && <div className="ek-page__row"><span className="ek-page__state">{W.editing}</span></div>}
        <h2 className="ek-page__heading">{heading}</h2><RowLines />
        <SaveLine inRail={inRail} acts={acts} lead={W.savePlaceSliders} />
        {saveFault && <p className="tp-line" role="alert" data-town-save-fault={saveFault}>{refusalLine(saveFault, townName)}</p>}
      </div>
      {blocked ? <p className="tp-line" role="status">{refusalLine(blocked, townName)}</p> : (
        <div className="tp-body tp-body--names">
          <div className="tp-list">
            <section id="tp-backs-powers" data-lk-mark="Backs" className="tp-class">
              <h3 className="tp-class__head" id="tp-backs-head">Backs</h3>
              <div className="cr-sliders tp-sliders" role="group" aria-labelledby="tp-backs-head">
                {offered.map((who, i) => (
                  <div key={who} className="cr-slider" data-town-choice={who} {...tellsOf(who)}>
                    <span>{powerNameListed(town, who)}</span>
                    <input type="range" className="ink-slider" style={{ '--at': shown[i] / 100 }} aria-label={powerNameListed(town, who)} aria-valuetext={`${shown[i]}%`} min={0} max={100} step={1} value={shown[i]}
                      disabled={working} onChange={(e) => move(i, Number(e.target.value))} />
                    <span className="cr-val">{shown[i]}%</span>
                  </div>
                ))}
              </div>
              {authored && <p className="tp-act"><Button variant="secondary" size="sm" data-town-backs-recorded="" disabled={working} onClick={asRecorded}>Put back the original</Button></p>}
            </section>
          </div>
          <aside className="tp-pick">
            <Told teller={teller} explain={explain} />
            <div className="tp-follows" aria-live="polite">
              <p className="tp-changes__head">{W.changes}</p>
              {refused && <p className="tp-line" role="status" data-town-refusal={refused}>{refusalLine(refused, townName)}</p>}
              {waits && !projected && <p className="tp-changes__run" role="status" data-town-working="">{W.working}</p>}
              {!projected && !refused && !waits && <p className="tp-changes__run" data-town-nothing-chosen="">{W.nothingChosen}</p>}
              {projected && <div data-town-projection=""><WhatChanges told={projected} /></div>}
            </div>
          </aside>
        </div>
      )}
      {ask && !inRail && (() => { const { key, ...q } = ask; return <InPlaceQuestion key={key} {...q} />; })()}
    </Surface>
  );
}
import { useTelling } from '../dossier/useSampleWords.js';
