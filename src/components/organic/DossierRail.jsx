import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { useStore } from '../../store/index.js';
import { bookmarksSideOf } from '../../store/displayPrefsSlice.js';
import { computeItems } from '../settlement/NextActionRail.jsx';
import { resolveExportAccess } from '../BuyThisDossier.jsx';
import { purchasesOpen } from '../../lib/launchGate.js';
import { t } from '../../copy/index.js';
import { ConfirmDialog } from '../primitives/Dialog.jsx';
import LaunchGatedExport from '../primitives/LaunchGatedExport.jsx';
import { ActionLine } from './ActionLine.jsx';
import SectionList from './SectionList.jsx';
import DraftActions from './DraftActions.jsx';
import { editModeActs } from './editModeVerbs.jsx';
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
 * and holds the pin (dossierRail.css). THE BOOKMARKS OF THE DOSSIER (the owner's words of 2026-12-14 and 2026-12-15; FIRST SCREEN
 * 3): on a desk wide enough the rail is A BOX OUTSIDE THE DOSSIER'S SHEET, attached to its side and sticking out, AS SHORT AS WHAT
 * IT HOLDS, pinned under the dark bar's foot to the dossier's foot; the sheet stays whole. The frame says when the box stands
 * (`lk-dr-frame--box`) and hands the pin the foot of the pinned bar that carries `data-dark-bar` (`--lk-bm-top`); the box fades at the page's end
 * by its sheet alone. The sheet's own place beside it is the window's alone (dossierRail.css).
 *
 * THE ACTIONS ARE THE LIVE RUNGS: the live panel's own `computeItems` (settlement/NextActionRail.jsx) over the props the hero
 * hands that panel and over THE SAME FOUR STORE READS BY THE SAME EXPRESSIONS (the phase, the count of events, whether the town
 * is narrated, whether export is a purchase; E-84 point 3); every rung drawn, nothing folds (E-81 point 4 (iv)); the export
 * the live launch teaser (LaunchGatedExport), its state said by the kit's note; Regenerate through THE SAME CONFIRM IN THE SAME
 * WORDS. ON A VISITOR'S PAGE (no save, where the live hero mounts no panel) there is no action and no "Actions": the rail is the
 * list alone. THE PROGRESS (E-81 point 4 (ii)): the running verb busy, its hint line the live progress words, no glyph.
 * A MADE DRAFT'S PAGE (Create; DRAFT ACTIONS 1, T-35 point 2 (c)): Create hands its draft (`draft`), and the actions are the
 * draft's three controls, the save first (organic/DraftActions.jsx), mounted ONCE: in the box where it stands, else in the docked
 * row's "Actions"; nothing of the rungs above changes.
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
/** The rail stands as a rail (a desk), by its own container and the window: the sheet hides it, or its pin, where the box cannot stand. */
const standsAsRail = (el) => !!el && el.isConnected && getComputedStyle(el).display !== 'none'
  && !(el.parentElement && getComputedStyle(el.parentElement).display === 'none');
/**
 * THE BOX'S TOP (FIRST SCREEN 3; FIRST SCREEN 4, the chair's T-35 point 4 (c)): pinned under the foot of whatever dark bar is
 * pinned above the card on this face, never beside or under it. Every such bar carries one hook, `data-dark-bar` (the dossier's own
 * bar, organic/DossierBar.jsx; Create's, generate/WizardOutputToolbar.jsx, which stands outside the card): the nearest ancestor of
 * the frame that holds one is searched, and where a bar there is sticky or fixed the pin stands at the lowest such bar's own top
 * plus its height; elsewhere the property is taken away and the pin stands under the site's header. Read from the bars' boxes as
 * they change size, never on the scroll. Since T-51 point 1 (g) (viii) that foot is the highest the box may stand; it keeps its rest spot.
 */
function barsOver(frame) {
  for (let el = frame?.parentElement; el && el !== document.body; el = el.parentElement) {
    const bars = el.querySelectorAll('[data-dark-bar]');
    if (bars.length) return [...bars];
  }
  return [];
}
/** THE SPOT'S OFFSET BELOW THE DARK BAR'S FOOT, in px (X-2 point 3 (b) (iii)): ONE NAMED VALUE, changed by a later order in this line. */
export const BM_SPOT_OFFSET = 0;
/**
 * THE BOX'S WIDTH (the chair's ruling of 20:17 UTC on 2026-12-15 on S3): the width its lines need, up to this many rem, wherever the
 * margin beside the dossier's sheet holds it, so that it covers nothing of the sheet; where the margin cannot, the box keeps its least
 * width (dossierRail.css `--lk-bm-box`, 12rem). The sheet's own place and width do not change.
 */
export const BM_BOX_MOST_REM = 13.5;

function placeUnderBar(frame, rail) {
  if (!frame) return;
  let foot = null;
  for (const bar of barsOver(frame)) {
    const cs = getComputedStyle(bar);
    if (cs.position !== 'sticky' && cs.position !== 'fixed') continue;
    foot = Math.max(foot ?? 0, (parseFloat(cs.top) || 0) + bar.getBoundingClientRect().height);
  }
  if (foot !== null) frame.style.setProperty('--lk-bm-top', `${foot}px`);
  else frame.style.removeProperty('--lk-bm-top');
  // THE ONE SPOT (the twentieth chair's T-51 point 1 (g) (viii)): the box's rest top at scroll 0 (the tab's first line) and its whole
  // height are handed to the sheet, which holds the box there from the first pixel of scroll (dossierRail.css). Where it does not fit
  // and holds no list to scroll, its body scrolls inside it.
  const column = frame.querySelector('.lk-sl-column');
  if (!column || !standsAsRail(rail)) { for (const p of ['--lk-bm-rest', '--lk-bm-card', '--lk-bm-h', '--lk-bm-at', '--lk-bm-w']) frame.style.removeProperty(p); return; }
  const rest = column.getBoundingClientRect().top + window.scrollY;
  const card = frame.closest('.lk-dossier-card'); // the card clips the box: it never stands above the card's own top
  const cardTop = card ? card.getBoundingClientRect().top + window.scrollY : 0;
  // A CARD THAT BEGINS BELOW THE FIRST SCREEN (edit mode's panels above it; DRAFT ACTIONS 6) sets no floor and no rest deeper than the
  // window: no spot under it is on the first screen, so the pin sticks at the window's foot and the box takes the spot where it fits
  // whole, coming into view with its card.
  const deep = cardTop >= window.innerHeight;
  frame.style.setProperty('--lk-bm-rest', `${deep ? Math.min(rest, window.innerHeight) : rest}px`);
  frame.style.setProperty('--lk-bm-card', `${deep ? 0 : cardTop}px`);
  // THE SPOT AT THE BAR'S FOOT (X-2 point 3 (b)): the dark bar's foot as it stands at scroll 0, each face by its own bar
  // (read in its flow place, its own position set aside for the read, so a pinned bar and a bar in flow read alike)
  const feet = barsOver(frame).map((bar) => {
    const was = bar.style.position; bar.style.position = 'static';
    const foot = bar.getBoundingClientRect().bottom + window.scrollY;
    bar.style.position = was;
    return foot;
  });
  if (feet.length) frame.style.setProperty('--lk-bm-at', `${Math.max(...feet) + BM_SPOT_OFFSET}px`);
  else frame.style.removeProperty('--lk-bm-at');
  // THE BOX'S WIDTH, before its height is read: the margin on the box's own side of the sheet, between the least width and the most.
  const sheet = frame.closest('.lk-sheet-place') ?? frame.closest('.lk-dossier-card');
  if (sheet) {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const given = getComputedStyle(rail).getPropertyValue('--lk-bm-box').trim();
    const least = (parseFloat(given) || 12) * (given.endsWith('px') ? 1 : rem);
    const s = sheet.getBoundingClientRect();
    const margin = frame.classList.contains('lk-dr-frame--right') ? document.documentElement.clientWidth - s.right : s.left;
    frame.style.setProperty('--lk-bm-w', `${Math.min(BM_BOX_MOST_REM * rem, Math.max(least, margin))}px`);
  }
  rail.style.maxHeight = 'none';
  const whole = rail.offsetHeight;
  rail.style.maxHeight = '';
  frame.style.setProperty('--lk-bm-h', `${whole}px`);
  rail.toggleAttribute('data-scrolls', !rail.querySelector('.lk-sl-list') && whole > (parseFloat(getComputedStyle(rail).maxHeight) || Infinity) + 0.5);
}

/** THE RIBBON: two layers taken whole, the shade under the band; the lift a second copy of the shade. Never spoken. */
function Ribbon() {
  return (
    <span className="lk-dr__ribbon" aria-hidden="true">
      <img className="lk-dr__shade" src={RIBBON_SHADOW} alt="" width="108" height="48" />
      <img className="lk-dr__shade lk-dr__lift" src={RIBBON_SHADOW} alt="" width="108" height="48" />
      <img className="lk-dr__band" src={RIBBON_BODY} alt="" width="108" height="48" />
    </span>
  );
}

/** The export's line inside the live launch teaser: the teaser's state ("At launch") said on the line, its popup carried. */
function GatedLine({ launch = false, 'aria-haspopup': haspopup, 'data-launch-gated': _gated, ...line }) {
  return <ActionLine {...line} launch={launch} aria-haspopup={haspopup} />;
}

/** A rung the live panel locks for launch (NextActionRail.jsx `lockForLaunch`): inert, its explanation a node carrying the pill. */
const lockedForLaunch = (a) => !!a.disabled && !!a.hint && typeof a.hint === 'object';

/**
 * The actions, one line each (organic/ActionLine.jsx, S3): `place` names the copy (the rail's, or the row's menu), so that each
 * line's own ids differ. A running action prints its progress words on its line where its price stood.
 */
function Verbs({ acts, place }) {
  return (
    <ul className="lk-dr__verbs">
      {acts.map((a) => {
        const launch = !!a.launch || lockedForLaunch(a);
        const line = {
          id: place === 'rail' ? a.id : `${a.id}-${place}`, onClick: a.onAction, words: a.words,
          hint: launch || a.busy ? null : a.hint, state: a.busy ? a.hint : null, running: !!a.busy, launch,
          disabled: !!a.disabled || !!a.busy, 'aria-pressed': a.pressed,
        };
        return (
          <li key={a.id} className={a.busy ? 'lk-dr__act lk-dr__act--busy' : 'lk-dr__act'}>
            {a.node ?? (a.gate ? <LaunchGatedExport block><GatedLine {...line} /></LaunchGatedExport> : <ActionLine {...line} />)}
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
 * `isConfigured`, `getCost`) and what the host handed the head strip's verbs (`editVerbs`, organic/editModeVerbs.jsx); on a made
 * draft's page, what Create hands its draft's controls (`draft`).
 */
export default function DossierRail({ name, names = null, children, settlement, save = null, handlers = null, simulated = false, canEdit = false, galleryPublished = false, editMode = false, aiLoading = false, aiRegenerating = false, displayProgress = null, narrativeEnabled = false, isConfigured = false, getCost = null, editVerbs = null, draft = null }) {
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

  /** @type {{ id: string, words?: string, hint?: any, onAction?: () => void, main?: boolean, disabled?: boolean, busy?: boolean, gate?: boolean, pressed?: boolean, launch?: boolean, node?: any }[]} */
  let acts = [];
  if (owner && editMode) {
    // EDIT MODE's two paid verbs, by its own states (DossierNarrativeButtons.jsx): no narrative and none running, the first
    // narration; a first narration running, the same verb busy with the progress words; else the narration again. THE AI'S ACT
    // HAS ONE NAME (FRAME WORDS 1, W6): their words are the read mode's two rungs' own keys, with edit mode's cost.
    // THE PRICE ON THE LINE (S3 form, DRAFT ACTIONS 7 unit (c)): edit mode's cost, "N credits", stands after the words in the quiet ink.
    if (narrativeEnabled) {
      const price = isConfigured ? `${getCost('narrative')} credits` : null;
      const weaving = aiLoading && !aiRegenerating;
      const regenerating = aiLoading && aiRegenerating;
      acts = [(!aiSettlement && !aiLoading) || weaving
        ? { id: 'edit-generate', words: t('ai.polishCta'), onAction: handlers.onPolishAi, busy: weaving, hint: weaving ? (displayProgress || 'Narrating…') : price }
        : { id: 'edit-regenerate', words: t('ai.regenerateCta'), onAction: railHandlers.onRegenerateAi, busy: regenerating, hint: regenerating ? (displayProgress || 'Narrating…') : price }];
    }
    // THE HEAD STRIP'S VERBS (T-51 point 1 (i)): Stop Editing first, then the narrative's verb above, then the rest in the ruled order.
    if (editVerbs) acts = editModeActs({ ...editVerbs, purchasesAreOpen }, acts);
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

  // A MADE DRAFT'S PAGE: the draft's own three controls are the actions.
  const drafted = !owner && !!draft;
  const has = acts.length > 0 || drafted;

  // THE SHUT FORM AND THE DEVICE'S MEMORY: open by default; a visitor's page remembers nothing.
  const [open, setOpen] = useState(true);
  // Whether the box stands: null until first measured, so that the draft's controls mount once, where they stand.
  const [box, setBox] = useState(/** @type {boolean | null} */ (null));
  const remembers = !!save;
  const railEl = useRef(null);
  const read = useRef(false);
  const frameEl = useRef(null);
  // THE SIDE (line (j)): the device's display preference, the left unless it says the right.
  const right = useStore(s => bookmarksSideOf(s.displayPrefs)) === 'right';
  const measure = useCallback(() => { setBox(standsAsRail(railEl.current)); placeUnderBar(frameEl.current, railEl.current); }, []);
  const railRef = useCallback((el) => {
    railEl.current = el;
    measure();
    if (!el || read.current || !remembers || !standsAsRail(el)) return;
    read.current = true;
    const word = (() => { try { return window.localStorage.getItem(KEY); } catch { return null; } })();
    if (word === SHUT) setOpen(false);
  }, [remembers, measure]);
  // WHETHER THE BOX STANDS, AND ITS TOP UNDER THE BAR: measured as the window and the bar change size, and taken away at the end.
  useLayoutEffect(() => {
    measure();
    const watch = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    // THE REST TOP MOVES WITH WHAT STANDS ABOVE THE TAB: each ancestor of the frame and every earlier sibling of each is watched.
    const above = [];
    for (let el = frameEl.current; el && el !== document.body; el = el.parentElement) for (let p = el; p; p = p.previousElementSibling) above.push(p);
    for (const el of [...barsOver(frameEl.current), railEl.current, ...above]) if (el) watch?.observe(el);
    window.addEventListener('resize', measure);
    document.addEventListener('animationend', measure, true); // an arrival's lay-down moves the tab by transform, which no size shows
    const frame = frameEl.current;
    return () => { watch?.disconnect(); window.removeEventListener('resize', measure); document.removeEventListener('animationend', measure, true); for (const p of ['--lk-bm-top', '--lk-bm-rest', '--lk-bm-card', '--lk-bm-h', '--lk-bm-at', '--lk-bm-w']) frame?.style.removeProperty(p); };
  }, [measure]);
  // THE RIGHT SIDE'S ROOM (line (j)): the panel ends short of the window's lower right corner (the scroll buttons, the card of
  // next steps) wherever its top stands, so the part hands the sheet that top as the page scrolls.
  useLayoutEffect(() => {
    if (!right || !box) return undefined;
    let frame = 0;
    const place = () => { frame = 0; const el = railEl.current; if (el) el.style.setProperty('--lk-dr-top', `${Math.max(0, el.getBoundingClientRect().top)}px`); };
    const soon = () => { if (!frame) frame = requestAnimationFrame(place); };
    place();
    window.addEventListener('scroll', soon, { passive: true });
    window.addEventListener('resize', soon);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', soon); window.removeEventListener('resize', soon); railEl.current?.style.removeProperty('--lk-dr-top'); };
  }, [right, box]);
  // THE DRAFT'S LEAD opens what holds its controls: the box, or the row's menu.
  const moreEl = useRef(/** @type {HTMLDetailsElement | null} */ (null));
  const showBox = useCallback(() => setOpen(true), []);
  const showMenu = useCallback(() => { if (moreEl.current) moreEl.current.open = true; }, []);
  // A PRESS: the head line shut or opened; the sheet does not move (THE EQUAL BANDS).
  const onPress = (e) => {
    e.preventDefault();
    const next = !open;
    setOpen(next);
    if (!remembers || !standsAsRail(railEl.current)) return;
    try { if (next) window.localStorage.removeItem(KEY); else window.localStorage.setItem(KEY, SHUT); } catch { /* the store refused: nothing a user sees changes */ }
  };

  const rail = (list) => (
    <div className="lk-dr-pin">
    <aside className="lk-dr" aria-label={name} ref={railRef}>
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
            {drafted ? box === true && <DraftActions draft={draft} reveal={showBox} /> : <Verbs acts={acts} place="rail" />}
          </div>
        )}
      </div>
    </aside>
    </div>
  );
  const more = has ? (
    <details className="lk-dr-row__more" ref={moreEl}>
      <summary className="lk-dr-row__ctl">{ACTIONS}</summary>
      <div className="lk-dr-row__menu" role="group" aria-label={ACTIONS}>
        {drafted ? box === false && <DraftActions draft={draft} reveal={showMenu} /> : <Verbs acts={acts} place="row" />}
      </div>
    </details>
  ) : null;

  return (
    <div className={`lk-dr-frame${box ? ' lk-dr-frame--box' : ''}${right ? ' lk-dr-frame--right' : ''}`} ref={frameEl}>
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
