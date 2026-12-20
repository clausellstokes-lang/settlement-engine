import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useHandRailActions } from '../organic/DossierRail.jsx';
import { ConfirmDialog } from '../primitives/Dialog.jsx';
import { Surface } from '../organic/Manuscript.jsx';
import { useStore } from '../../store/index.js';
import { setLeaveGuard } from '../../hooks/useRoute.js';
import { beginTownEdit, applyTownEditChange, saveTownEdit, cancelTownEdit, TOWN_EDIT_KEY } from '../../store/townEditSession.js';
import { nameOf } from '../../domain/rulingPower.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { TYPED_NAME_MAX } from '../../domain/townEdit/typedWords.js';
import { powerNameHeldBy } from '../../domain/powerNameHeld.js';
import { setDossierEye } from '../../lib/dossierEdits.js';
import { hidesToCarry, hideLeftBehind } from './renameHides.js';
import { applyTownChange } from '../../domain/townEdit/door.js';
import { TOWN_PAGE_WORDS as W, refusalLine } from '../../copy/townPages.js';
import '../../styles/editKit.css';
import '../../styles/editKitPage.css';
import './townPages.css';

/**
 * townPages/TownPowersPage.jsx: THE TOWN'S POWERS BY NAME (TOWN SECOND 7, unit 6; the owner's words of 2026-12-20, about 18:41 UTC: "A
 * user should be able to rename the town's power.", and 18:44 UTC: "one quill placed in the powers tab for a page that lists all of the
 * powers out as they are written with some form to edit them"; the chair's ruling of 19:03 UTC, point 2). Drawn by the adding pages'
 * frame (TownAddingPage.jsx) in the tab's place, as `powers`, from the quill on the Power tab (PowersQuill.jsx), on the maker's own page,
 * at a desk's and a tablet's width.
 *
 * EVERY POWER OF THE ROSTER, A HIDDEN ONE TOO, A TO Z, its name as written in its own field. Nothing is written until Save: each new name
 * asked of the name guard with the row's narrative copy; ONE step through the working copy's door (`rename-powers`, the changed fields
 * together); THEN THE HIDES a rename re-keys, closed again under the new addresses through the eye's one door and awaited
 * (renameHides.js), a failure refusing the Save with the working copy kept; THEN the record. Cancel throws it all away; with a change
 * waiting, leaving asks once.
 */

const get = () => useStore.getState();
const set = (fn) => useStore.setState(fn);
/** A typed name as the door reads it: trimmed, its runs of spaces made one. @param {string} v */
const settled = (v) => v.trim().replace(/ {2,}/g, ' ');

/** @param {{ kind: string, saveId: string | number, onClose: () => void }} props */
export default function TownPowersPage({ saveId, onClose }) {
  const row = useStore((s) => (Array.isArray(s.savedSettlements) ? s.savedSettlements : []).find((r) => r && String(r.id) === String(saveId)) || null);
  const held = useStore((s) => s[TOWN_EDIT_KEY] || null);
  const [openFault, setOpenFault] = useState(/** @type {null | string} */ (null));
  const [refused, setRefused] = useState(/** @type {null | { code: string, detail?: unknown }} */ (null));
  const [saveFault, setSaveFault] = useState(/** @type {null | string} */ (null));
  const [working, setWorking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [asking, setAsking] = useState(/** @type {null | (() => void)} */ (null));
  const [typed, setTyped] = useState(/** @type {Record<string, string>} */ ({}));
  const closedRef = useRef(false);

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
  const moved = renames.length > 0;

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
    if ((!moved && !count) || working) return undefined;
    const clear = setLeaveGuard((go) => { setAsking(() => () => { closedRef.current = true; cancelTownEdit(get, set); go(); }); return false; });
    clearGuard.current = clear;
    return clear;
  }, [moved, working]);

  const onSave = async () => {
    if (working || (!moved && !count)) return;
    setWorking(true);
    setSaving(true);
    setSaveFault(null);
    setRefused(null);
    const stop = (/** @type {{ code: string, detail?: unknown }} */ why) => { setWorking(false); setSaving(false); setRefused(why); };
    if (moved) {
      // THE GUARD BEFORE THE DOOR (the chair's ruling of 19:41 UTC, point 3): each new name asked of the town and of the row's narrative
      // copy, as the library's Edit Names row asks it; a hold is refused in place
      for (const [from, to] of renames) {
        const hold = powerNameHeldBy(town, from, settled(to), row?.aiData);
        if (hold) { stop({ code: `name_held_${String(hold.kind || 'text')}` }); return; }
      }
      // NO HIDE LEFT BEHIND (the chair's ruling of 20:55 UTC): the renames asked of the pure door first, nothing stored; a hide on the row
      // that names a renamed power's old id and that the carry would not close again under its new address refuses the Save in place
      const preview = applyTownChange({ ...row, settlement: town }, { kind: 'rename-powers', renames });
      if (!preview.ok) { stop({ code: preview.code, detail: preview.detail }); return; }
      const nowRow = (get().savedSettlements || []).find((r) => r && String(r.id) === String(saveId)) || null;
      const behind = hideLeftBehind(nowRow?.gallery_member_overrides, town, preview.town.settlement, renames);
      if (behind) { stop({ code: 'hidden_details', detail: behind }); return; }
      const taken = await applyTownEditChange(get, set, { kind: 'rename-powers', renames });
      if (!taken.ok) { stop({ code: taken.code, detail: taken.detail }); return; }
      setTyped({});
    }
    // THE HIDES FIRST (the chair's ruling of 19:24 UTC, point 1, amended at 19:41 UTC): read from the row as it stands now, carried
    // over each rename step, each closed card under its new address written through the eye's one door and awaited; a write that
    // fails refuses the Save, the working copy kept; the record goes only after
    const now = (get().savedSettlements || []).find((r) => r && String(r.id) === String(saveId)) || null;
    const edit = get()[TOWN_EDIT_KEY];
    const carry = hidesToCarry(now?.gallery_member_overrides, edit?.base?.settlement ?? base, edit?.steps);
    try {
      for (const address of carry) {
        const answer = await setDossierEye(String(saveId), address, true);
        if (!answer || typeof answer !== 'object') throw new Error('no row');
        get().updateSavedSettlement?.(saveId, { gallery_member_overrides: answer });
      }
    } catch {
      stop({ code: 'hides_not_carried' });
      return;
    }
    const result = await saveTownEdit(get, set);
    setWorking(false);
    setSaving(false);
    if (!result.ok) { setSaveFault(result.code); return; }
    clearGuard.current();
    closedRef.current = true;
    onClose();
  };
  const onCancel = () => { if (moved || count) setAsking(() => close); else close(); };

  const blocked = openFault;
  // THE PAGE'S ACTIONS ARE THE BOOKMARK'S: "Save", then "Cancel", as on every adding page; a page the door refuses lists Cancel alone
  const saveOff = working || (!moved && !count) || !!blocked;
  const acts = useMemo(() => [
    ...(blocked ? [] : [{ id: 'town-page-save', words: saving ? W.saving : W.save, onAction: onSave, disabled: saveOff }]),
    { id: 'town-page-cancel', words: W.cancel, onAction: onCancel, disabled: working },
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the handlers read the state these name
  ], [saving, saveOff, working, count, held, blocked, moved, typed]);
  useHandRailActions(acts);

  const heading = W.powersHeading;
  return (
    <Surface as="section" className="lk-page ek-page tp-page" aria-label={heading} data-town-page="powers">
      <div className="ek-page__top">
        <h2 className="ek-page__heading">{heading}</h2>
        {saveFault && <p className="tp-line" role="alert" data-town-save-fault={saveFault}>{refusalLine(saveFault, townName)}</p>}
      </div>
      {blocked ? <p className="tp-line" role="status">{refusalLine(blocked, townName)}</p> : (
        <div className="tp-body">
          <div className="tp-list">
            {powers.map((name) => (
              <div key={name} className="tp-part tp-namerow" data-town-power={name}>
                <textarea className="tp-line-edit" rows={1} aria-label={name} maxLength={TYPED_NAME_MAX} disabled={working}
                  value={typed[name] ?? name} onChange={(e) => setTyped({ ...typed, [name]: e.target.value.replace(/\n/g, '') })} />
              </div>
            ))}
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
