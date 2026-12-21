import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Button from '../primitives/Button.jsx';
import { useHandRailActions } from '../organic/DossierRail.jsx';
import { ConfirmDialog } from '../primitives/Dialog.jsx';
import { Surface } from '../organic/Manuscript.jsx';
import { useStore } from '../../store/index.js';
import { setLeaveGuard } from '../../hooks/useRoute.js';
import { beginTownEdit, applyTownEditChange, saveTownEdit, cancelTownEdit, TOWN_EDIT_KEY } from '../../store/townEditSession.js';
import { houseBacksShownOf } from '../../domain/dossier/powerSupport.js';
import { getEditRecord } from '../../domain/userEdits.js';
import { nameOf } from '../../domain/rulingPower.js';
import { liveInstitutions } from '../../domain/institutions/institutionRoster.js';
import { houseNameShownIn } from '../../domain/display/churchLinesElsewhere.js';
import { shownPowersOf } from '../new/tabs/institutionsView.js';
import { TOWN_PAGE_WORDS as W, refusalLine } from '../../copy/townPages.js';
import '../../styles/editKit.css';
import '../../styles/editKitPage.css';
import './townPages.css';

/**
 * townPages/TownBacksPage.jsx: WHO A HOUSE BACKS, ITS PAGE (TOWN SECOND 4, STEP 6; the owner's word of about 03:41 UTC on
 * 2026-12-20; the chair's ruling of 11:01 UTC on 2026-12-20, point 2). Drawn by the adding pages' frame (TownAddingPage.jsx) in
 * the tab's place, as `backs:<house>`, from the quill on the house's Backs line (BacksQuill.jsx), on the maker's own page, at a
 * desk's and a tablet's width.
 *
 * THE ROSTER'S POWERS AS TOGGLES, A TO Z (X-45: a house may back several; none chosen prints "nobody" on the line), a power
 * stamped hidden never offered (guard (a), the page's half; the door refuses one too). Each press is a step through the working
 * copy's door (`set-backs`); "As recorded" lets the maker's word go, back to the derived list, where the house holds one. Save
 * writes the steps; Cancel throws them away; with a step waiting, leaving asks once. Nothing is typed; no word is added.
 */

const get = () => useStore.getState();
const set = (fn) => useStore.setState(fn);
/** An option is the house's own pick (no class of its own: the shared Button draws the chosen blot), as on a person's page. */
const AS_ROW = Object.freeze({ whiteSpace: 'normal', textAlign: 'left', justifyContent: 'flex-start', height: 'auto', lineHeight: 1.4 });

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
  const closedRef = useRef(false);

  const base = row && row.settlement && typeof row.settlement === 'object' ? row.settlement : null;
  const steps = useMemo(() => (held && Array.isArray(held.steps) ? held.steps : []), [held]);
  const count = steps.length;
  // THE TOWN AS THE STEPS LEAVE IT: the last step's, else the saved town
  const town = count ? steps[count - 1].town?.settlement || base : base;
  const townName = town?.name || '';
  const house = (town ? liveInstitutions(town) : []).find((i) => i.name === name) || null; // the live roster, as the door reads it
  // THE POWERS OFFERED: the roster's, a power stamped hidden left out, A to Z on the page
  const offered = useMemo(() => shownPowersOf([...new Set((Array.isArray(town?.powerStructure?.factions) ? town.powerStructure.factions : [])
    .filter((f) => f && f.hidden !== true && nameOf(f)).map((f) => nameOf(f)))]), [town]);
  const chosen = useMemo(() => new Set((house ? houseBacksShownOf(town).get(name) || [] : []).map((b) => b.faction).filter((f) => offered.includes(f))),
    [town, house, name, offered]);
  const authored = !!(house && getEditRecord(house, 'backs'));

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
    if (!count || working) return undefined;
    const clear = setLeaveGuard((go) => { setAsking(() => () => { closedRef.current = true; cancelTownEdit(get, set); go(); }); return false; });
    clearGuard.current = clear;
    return clear;
  }, [count, working]);

  /** ONE STEP through the working copy; every step stands until Save or Cancel. */
  const step = async (change) => {
    if (working) return;
    setWorking(true);
    setRefused(null);
    const result = await applyTownEditChange(get, set, change);
    setWorking(false);
    if (!result.ok) setRefused(result.code);
  };
  const toggle = (power) => {
    const next = chosen.has(power) ? [...chosen].filter((p) => p !== power) : [...chosen, power];
    return step({ kind: 'set-backs', house: name, powers: next, at: new Date().toISOString() });
  };
  const asRecorded = () => step({ kind: 'set-backs', house: name, recorded: true });

  const onSave = async () => {
    if (working || !count) return;
    setWorking(true);
    setSaving(true);
    setSaveFault(null);
    const result = await saveTownEdit(get, set);
    setWorking(false);
    setSaving(false);
    if (!result.ok) { setSaveFault(result.code); return; }
    clearGuard.current();
    closedRef.current = true;
    onClose();
  };
  const onCancel = () => { if (count) setAsking(() => close); else close(); };

  const blocked = openFault || (base && !house ? 'unknown_house' : null);
  // THE PAGE'S ACTIONS ARE THE BOOKMARK'S: "Save", then "Cancel", as on every adding page; a page the door refuses lists Cancel alone
  const saveOff = working || !count || !!blocked;
  const acts = useMemo(() => [
    ...(blocked ? [] : [{ id: 'town-page-save', words: saving ? W.saving : W.save, onAction: onSave, disabled: saveOff }]),
    { id: 'town-page-cancel', words: W.cancel, onAction: onCancel, disabled: working },
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the handlers read the state these name
  ], [saving, saveOff, working, count, held, blocked]);
  useHandRailActions(acts);

  const heading = house ? houseNameShownIn(house, town) : name;
  return (
    <Surface as="section" className="lk-page ek-page tp-page" aria-label={heading} data-town-page="backs">
      <div className="ek-page__top">
        <h2 className="ek-page__heading">{heading}</h2>
        {saveFault && <p className="tp-line" role="alert" data-town-save-fault={saveFault}>{refusalLine(saveFault, townName)}</p>}
      </div>
      {blocked ? <p className="tp-line" role="status">{refusalLine(blocked, townName)}</p> : (
        <div className="tp-body">
          <div className="tp-list">
            <section id="tp-backs-powers" data-lk-mark="Backs" className="tp-class">
              <h3 className="tp-class__head" id="tp-backs-head">Backs</h3>
              <ul className="tp-roll" data-blot-set="" aria-labelledby="tp-backs-head">
                {offered.map((power) => (
                  <li key={power} className="tp-item" data-town-choice={power}>
                    <Button variant="secondary" size="sm" style={AS_ROW} aria-pressed={chosen.has(power)} disabled={working} onClick={() => toggle(power)}>{power}</Button>
                  </li>
                ))}
              </ul>
              {authored && <p className="tp-act"><Button variant="secondary" size="sm" data-town-backs-recorded="" disabled={working} onClick={asRecorded}>Put back the original</Button></p>}
            </section>
          </div>
          <aside className="tp-pick" aria-live="polite">
            {refused && <p className="tp-line" role="status" data-town-refusal={refused}>{refusalLine(refused, townName)}</p>}
          </aside>
        </div>
      )}
      <ConfirmDialog open={!!asking} tone="warning" title={W.leaveTitle} body={W.leaveBody} cancelLabel={W.keep} confirmLabel={W.discard}
        onCancel={() => setAsking(null)}
        onConfirm={() => { const go = asking; setAsking(null); clearGuard.current(); go?.(); }} />
    </Surface>
  );
}
