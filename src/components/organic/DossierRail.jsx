import { useCallback, useEffect, useRef, useState } from 'react';
import { useStore } from '../../store/index.js';
import { computeItems } from '../settlement/NextActionRail.jsx';
import { resolveExportAccess } from '../BuyThisDossier.jsx';
import { purchasesOpen } from '../../lib/launchGate.js';
import { ConfirmDialog } from '../primitives/Dialog.jsx';
import LaunchGatedExport from '../primitives/LaunchGatedExport.jsx';
import { AVAILABLE_AT_LAUNCH } from '../primitives/AvailableAtLaunchPill.jsx';
import { Verb } from './Devices.jsx';
import SectionList from './SectionList.jsx';
import './dossierRail.css';

/**
 * organic/DossierRail.jsx: THE RAIL AS A LIVE PART OF THE LOOK (LOOK FRAME 7, unit R1, the eighteenth chair, 2026-12-12; the
 * measure of LOOK FRAME 5's STATE, section "UNIT R"; the chair's rulings E-81 point 4 and E-84). MOUNTED BY NOTHING: the
 * hero's mount is a later unit's. Its guard is tests/ui/dossierRailLive.test.jsx, with the rail's arms of
 * tests/ui/sectionListLive.test.jsx.
 *
 * It wraps a tab's page as the section list does, and carries, in one rail at the left of a desk: THE HEAD LINE (a native
 * disclosure: "Jump to", or "Actions" where no list stands, and "Hide"); THE LIST (organic/SectionList.jsx, as it is); one
 * hairline; THE ACTIONS, one line each and no box, by the kit's verb. Narrower than its container's 60rem it is the list's
 * docked row, "Jump to" at its left and one control "Actions" at its right. THE RAIL ASKS ITS OWN CONTAINER, never the window,
 * and holds the pin (dossierRail.css). THE FLOATING PANEL (FIRST SCREEN 1, the owner's word of 2026-12-14): on a desk the rail is
 * ONE PANEL FLOATING over the page from a pin of no height, and the page's column keeps the frame's whole width; it stands open
 * at rest in the ground at the frame's left only where that ground holds it whole (`groundOf`), and is shut at rest elsewhere.
 *
 * THE ACTIONS ARE THE LIVE RUNGS: the live panel's own `computeItems` (settlement/NextActionRail.jsx) over the props the hero
 * hands that panel and over THE SAME FOUR STORE READS BY THE SAME EXPRESSIONS (the phase, the count of events, whether the town
 * is narrated, whether export is a purchase; E-84 point 3); every rung drawn, nothing folds (E-81 point 4 (iv)); the export
 * the live launch teaser (LaunchGatedExport), its state said by the kit's note; Regenerate through THE SAME CONFIRM IN THE SAME
 * WORDS. ON A VISITOR'S PAGE (no save, where the live hero mounts no panel) there is no action and no "Actions": the rail is the
 * list alone. THE PROGRESS (E-81 point 4 (ii)): the running verb busy, its hint line the live progress words, no glyph.
 * EDIT MODE (E-81 point 4 (v)): the list and, under "Actions", edit mode's two paid verbs alone, in edit mode's own words and
 * with the cost edit mode computes (dossier/DossierNarrativeButtons.jsx); they act by the same two handlers the read mode's
 * rungs call.
 *
 * THE RAIL SHUT (unit R2; E-54 point 2, E-57 point 3, E-65, E-81 point 4 (iii) and (vi)): "Hide" in the head line shuts it to ONE
 * RIBBON AND NO WORD where the rail would begin, the owner's own picture (AI-made, entered in the register
 * of such pictures, scripts/ai-media-provenance.json) in its two layers, two files under public/brand/ribbon/ whose pixels are the
 * record's and whose bytes carry the register's credit, named by address from the page's own origin; a press of the ribbon opens it; shut, the dossier takes the
 * rail's room. Its name is spoken and never drawn: "Show sections and actions", "Show actions" with no list, "Show sections" with
 * no action. THE DEVICE'S MEMORY: one key, `sf:dossier:rail`, the word `shut` or absent; absent, any other value and an unreadable
 * store all read open (THE DEFAULT IS OPEN); one guarded read when the rail first stands and one guarded write a press. A
 * VISITOR'S PAGE (no save) shuts the same way and reads and writes no key. ON THE PHONE the rail is the docked row and has no shut
 * form: the part knows it by its own container (its sheet's container query hides the rail there; the part reads that, never
 * the window), and then the key is neither read nor written.
 */

const ACTIONS = 'Actions';
const HIDE = 'Hide';
const JUMP = 'Jump to';
const SHOW_BOTH = 'Show sections and actions';
const SHOW_ACTIONS = 'Show actions';
const SHOW_SECTIONS = 'Show sections';
/** THE DEVICE'S MEMORY: one key, the one word. */
const KEY = 'sf:dossier:rail';
const SHUT = 'shut';
const RIBBON_BODY = '/brand/ribbon/ribbon-body.png';
const RIBBON_SHADOW = '/brand/ribbon/ribbon-shadow.png';
/** The open panel's width in rem (--lk-sl-panel, sectionList.css). */
const PANEL_REM = 13;
/** The rail stands as a rail (a desk), by its own container: the sheet hides it below 60rem. */
const standsAsRail = (el) => !!el && el.isConnected && getComputedStyle(el).display !== 'none';
/**
 * THE ONE RULE OF OPEN OR SHUT AT REST (FIRST SCREEN 1, unit 1, the owner's word of 2026-12-14): does the ground at the left of
 * the frame's own box hold the open panel whole, where it can be seen? The ground runs from the frame's left edge to the left
 * edge of the nearest box round it that clips what stands outside it (else to the page's edge). true, it does; false, it does
 * not; null where the frame is not laid out (it has no width), where the part keeps the default it had.
 */
function groundOf(el) {
  const frame = el?.closest('.lk-dr-frame');
  const b = frame?.getBoundingClientRect();
  if (!b || !(b.width > 0)) return null;
  let edge = 0;
  for (let a = frame.parentElement; a && a !== document.body; a = a.parentElement) {
    const clips = getComputedStyle(a).overflowX;
    if (clips && clips !== 'visible') { edge = a.getBoundingClientRect().left; break; }
  }
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  return b.left - edge >= PANEL_REM * rem;
}

/** THE RIBBON: two layers taken whole, the shade under the band; the lift a second copy of the shade. Never spoken. */
function Ribbon() {
  return (
    <span className="lk-dr__ribbon" aria-hidden="true">
      <img className="lk-dr__shade" src={RIBBON_SHADOW} alt="" width="54" height="24" />
      <img className="lk-dr__shade lk-dr__lift" src={RIBBON_SHADOW} alt="" width="54" height="24" />
      <img className="lk-dr__band" src={RIBBON_BODY} alt="" width="54" height="24" />
    </span>
  );
}

/** The export's verb inside the live launch teaser: the teaser's state said in the kit's note, its popup carried. */
function GatedVerb({ launch = false, 'aria-haspopup': haspopup, ...verb }) {
  return <Verb {...verb} launch={launch} haspopup={haspopup} note={launch ? AVAILABLE_AT_LAUNCH : null} />;
}

/** The actions, one line each: `place` names the copy (the rail's, or the row's menu), so that each description has its own id. */
function Verbs({ acts, place }) {
  return (
    <ul className="lk-dr__verbs">
      {acts.map((a) => {
        const verb = { id: place === 'rail' ? a.id : `${a.id}-${place}`, onAction: a.onAction, main: a.main, hint: a.hint, disabled: a.disabled, busy: a.busy, children: a.words };
        return (
          <li key={a.id} className={a.busy ? 'lk-dr__act lk-dr__act--busy' : 'lk-dr__act'}>
            {a.gate ? <LaunchGatedExport block><GatedVerb {...verb} /></LaunchGatedExport> : <Verb {...verb} />}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The rail round a tab's page.
 * Props: the list's own three (`name`, `names`, `children`); what the hero hands the live panel (`settlement`, `save`,
 * `handlers`, `simulated`, `canEdit`, `galleryPublished`); `editMode`; the narration's three the hero holds (`aiLoading`,
 * `aiRegenerating`, `displayProgress`); in edit mode, what edit mode's paid verbs are handed (`narrativeEnabled`,
 * `isConfigured`, `getCost`).
 */
export default function DossierRail({ name, names = null, children, settlement, save = null, handlers = null, simulated = false, canEdit = false, galleryPublished = false, editMode = false, aiLoading = false, aiRegenerating = false, displayProgress = null, narrativeEnabled = false, isConfigured = false, getCost = null }) {
  // THE FOUR READS, by the live panel's own expressions (NextActionRail.jsx).
  const phase      = useStore(s => s.phase);
  const eventCount = useStore(s => s.eventLog?.length ?? 0);
  const aiSettlement = useStore(s => s.aiSettlement);
  const aiDailyLife  = useStore(s => s.aiDailyLife);
  const narrated = !!(
    aiSettlement || aiDailyLife
    || save?.aiData?.aiSettlement || save?.aiData?.aiDailyLife
  );
  const purchasesAreOpen = purchasesOpen();
  const saveId = save?.id ?? null;
  const authTier = useStore(s => s.auth?.tier);
  const canExportFreely = useStore(s => (typeof s.isElevated === 'function' && s.isElevated())
    || (typeof s.canExport === 'function' && s.canExport()));
  const cachedEntitlement = useStore(s => (saveId ? s.dossierEntitlements?.[saveId] : undefined));
  const exportIsPurchase = !resolveExportAccess({
    tier: authTier, canExportFreely, saveId, entitled: cachedEntitlement === true,
  }).allowed;

  // THE CONFIRM, as the live panel holds it.
  const [confirmRegen, setConfirmRegen] = useState(false);
  const owner = !!save && !!handlers;
  const railHandlers = owner && handlers.onRegenerateAi
    ? { ...handlers, onRegenerateAi: () => setConfirmRegen(true) }
    : handlers;

  /** @type {{ id: string, words: string, hint?: any, onAction?: () => void, main?: boolean, disabled?: boolean, busy?: boolean, gate?: boolean }[]} */
  let acts = [];
  if (owner && editMode) {
    // EDIT MODE's two paid verbs, by its own states and words (DossierNarrativeButtons.jsx): no narrative and none running,
    // "Generate Narrative"; a first narration running, the same verb busy with the progress words; else "Regenerate".
    if (narrativeEnabled) {
      const costLabel = isConfigured ? ` (${getCost('narrative')} credits)` : '';
      const weaving = aiLoading && !aiRegenerating;
      const regenerating = aiLoading && aiRegenerating;
      acts = [(!aiSettlement && !aiLoading) || weaving
        ? { id: 'edit-generate', words: `Generate Narrative${costLabel}`, onAction: handlers.onPolishAi, busy: weaving, hint: weaving ? (displayProgress || 'Weaving…') : null }
        : { id: 'edit-regenerate', words: `Regenerate${costLabel}`, onAction: railHandlers.onRegenerateAi, busy: regenerating, hint: regenerating ? (displayProgress || 'Regenerating…') : null }];
    }
  } else if (owner) {
    const items = computeItems({
      phase, eventCount, narrated, simulated, settlement, save, handlers: railHandlers, canEdit, galleryPublished,
      purchasesAreOpen, exportIsPurchase,
    });
    const first = items.findIndex((it) => it.primary);
    const running = aiLoading ? (aiRegenerating ? 'regenerate' : 'polish') : null;
    acts = items.map((it, i) => {
      const busy = it.id === running;
      return { id: it.id, words: it.label, onAction: it.onClick, main: i === first, disabled: !!it.disabled, busy,
        hint: busy && displayProgress ? displayProgress : (it.hint ?? null), gate: !!it.exportGate };
    });
  }

  const has = acts.length > 0;

  // THE SHUT FORM AND THE DEVICE'S MEMORY: open by default; a visitor's page remembers nothing. THE FLOATING PANEL (FIRST
  // SCREEN 1): where the ground at the frame's left does not hold the open panel (`ground` false) it FLOATS: shut at rest, opened
  // over the page by a press, shut again by a pick of an entry, a press outside it or Escape, and the key neither read nor written.
  const [open, setOpen] = useState(true);
  const [ground, setGround] = useState(null);
  const floats = ground === false;
  const remembers = !!save;
  const railEl = useRef(null);
  const read = useRef(false);
  const said = useRef(null);
  const groundNow = useRef(null);
  /** Where the rail stands as a rail: the ground measured; with no ground it is shut; else the memory read once, as before. */
  const settle = useCallback((el) => {
    if (!el || !standsAsRail(el)) return;
    const g = groundOf(el);
    if (read.current && g === groundNow.current) return;
    const was = groundNow.current;
    groundNow.current = g;
    setGround(g);
    if (g === false) { setOpen(false); return; }
    if (remembers && !read.current) {
      read.current = true;
      said.current = (() => { try { return window.localStorage.getItem(KEY); } catch { return null; } })();
      if (said.current === SHUT) setOpen(false);
    } else if (was === false) setOpen(said.current !== SHUT);
    read.current = true;
  }, [remembers]);
  const railRef = useCallback((el) => { railEl.current = el; settle(el); }, [settle]);
  useEffect(() => {
    const again = () => settle(railEl.current);
    window.addEventListener('resize', again);
    return () => window.removeEventListener('resize', again);
  }, [settle]);
  // THE FLOATING PANEL, OPEN OVER THE PAGE: a pick of an entry, a press outside it and Escape shut it.
  useEffect(() => {
    const el = railEl.current;
    if (!floats || !open || !el) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); el.querySelector(':scope > details > summary')?.focus(); } };
    const onDown = (e) => { if (!el.contains(e.target)) setOpen(false); };
    const onPick = (e) => { if (e.target.closest?.('.lk-sl-list a')) setOpen(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    el.addEventListener('click', onPick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onDown); el.removeEventListener('click', onPick); };
  }, [floats, open]);
  const onPress = (e) => {
    e.preventDefault();
    const next = !open;
    setOpen(next);
    if (floats || !remembers || !standsAsRail(railEl.current)) return;
    said.current = next ? null : SHUT;
    try { if (next) window.localStorage.removeItem(KEY); else window.localStorage.setItem(KEY, SHUT); } catch { /* the store refused: nothing a user sees changes */ }
  };

  const rail = (list) => (
    <div className="lk-dr-pin">
    <aside className={ground ? 'lk-dr lk-dr--ground' : 'lk-dr'} aria-label={name} ref={railRef}>
      <details open={open}>
        <summary onClick={onPress}>
          <span className="lk-dr__label" aria-hidden="true">{list ? JUMP : ACTIONS}</span>
          <span className="lk-dr__hide">{HIDE}</span>
          <span className="lk-dr__spoken">{!list ? SHOW_ACTIONS : has ? SHOW_BOTH : SHOW_SECTIONS}</span>
          <Ribbon />
        </summary>
      </details>
      <div className="lk-dr__body">
        {list}
        {has && (
          <div className="lk-dr__actions" role="group" aria-label={ACTIONS}>
            {list && <span className="lk-dr__label" aria-hidden="true">{ACTIONS}</span>}
            <Verbs acts={acts} place="rail" />
          </div>
        )}
      </div>
    </aside>
    </div>
  );
  const more = has ? (
    <details className="lk-dr-row__more">
      <summary className="lk-dr-row__ctl">{ACTIONS}</summary>
      <div className="lk-dr-row__menu" role="group" aria-label={ACTIONS}><Verbs acts={acts} place="row" /></div>
    </details>
  ) : null;

  return (
    <div className="lk-dr-frame">
      <SectionList name={name} names={names} rail={rail} more={more}>{children}</SectionList>
      {owner && (
        <ConfirmDialog
          open={confirmRegen}
          tone="warning"
          title="Regenerate the narrative?"
          body="The current narrative and daily-life prose will be replaced by a fresh pass, and this spends credits. Chronicle history is preserved."
          confirmLabel="Regenerate"
          onConfirm={() => { setConfirmRegen(false); handlers.onRegenerateAi?.(); }}
          onCancel={() => setConfirmRegen(false)}
        />
      )}
    </div>
  );
}
