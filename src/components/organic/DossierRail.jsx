import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'; import { lineCode } from '../../lib/usageReasons.js'; import { usedTool } from '../../lib/usage.js';
import { createPortal } from 'react-dom';
import { useStore } from '../../store/index.js';
import { bookmarksSideOf, marksHiddenOf } from '../../store/displayPrefsSlice.js';
import { computeItems } from '../settlement/NextActionRail.jsx';
import useFreeNarration from '../../hooks/useFreeNarration.js';
import { resolveExportAccess } from '../BuyThisDossier.jsx';
import { purchasesOpen } from '../../lib/launchGate.js';
import { t } from '../../copy/index.js';
import InPlaceQuestion from '../primitives/InPlaceQuestion.jsx';
import LaunchGatedExport from '../primitives/LaunchGatedExport.jsx';
import { exportsOpenFor, selectExportStaff } from '../primitives/exportLaunchGate.js';
import { ActionLine } from './ActionLine.jsx';
import SectionList from './SectionList.jsx';
import { useEditKit } from '../editKit/EditKitContext.jsx';
import { MARKS_LINE } from '../editKit/markedPages.js';
import DraftActions from './DraftActions.jsx';
import { editModeActs } from './editModeVerbs.jsx';
import { FULL_EDITOR_LINE_SHOWN, exportLineShown } from '../../config/bookmarkLines.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { getAiCostForModel } from '../../config/pricing.js';
import { useUndoLine } from '../lastChange/useUndoLine.js';
import useRowActions from './useRowActions.js';
import { useStandsOnCreate } from '../settlementDetail/savedPlace.js';
import '../../styles/organicDevices.css'; // the kit: its section fold draws each part's mark (BOX FOLDS 1, F2)
import './dossierRail.css';

/**
 * organic/DossierRail.jsx: THE RAIL AS A LIVE PART OF THE LOOK (LOOK FRAME 7, unit R1, the eighteenth chair, 2026-12-12; the
 * measure of LOOK FRAME 5's STATE, section "UNIT R"; the chair's rulings E-81 point 4 and E-84). MOUNTED BY NOTHING: the
 * hero's mount is a later unit's. Its guard is tests/ui/dossierRailLive.test.jsx, with the rail's arms of
 * tests/ui/sectionListLive.test.jsx.
 *
 * It wraps a tab's page as the section list does, and carries, in one rail at the left of a desk, TWO PARTS, EACH FOLDING BY
 * ITSELF (BOX FOLDS 1): THE SECTIONS, the head line "Jump to" over THE LIST (organic/SectionList.jsx, as it is); one hairline;
 * THE ACTIONS, the head line "Actions" over the actions, one line each and no box, by the kit's verb. Narrower than its container's 60rem it is the list's
 * docked row, which holds one control, "Actions", at its right. THE RAIL ASKS ITS OWN CONTAINER, never the window,
 * and holds the pin (dossierRail.css). THE BOOKMARKS OF THE DOSSIER (the owner's words of 2026-12-14 and 2026-12-15; FIRST SCREEN
 * 3): on a desk wide enough the rail is A BOX OUTSIDE THE DOSSIER'S SHEET, attached to its side and sticking out, AS SHORT AS WHAT
 * IT HOLDS, pinned under the dark bar's foot to the dossier's foot; the sheet stays whole. The frame says when the box stands
 * (`lk-dr-frame--box`) and hands the pin the foot of the pinned bar that carries `data-dark-bar` (`--lk-bm-top`). The sheet's own
 * place beside it is the window's alone (dossierRail.css).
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
 * THE FOLDS (BOX FOLDS 1, the twenty-first chair's seating message of 2026-12-15, F1 to F7; the owner's words of that day, "make top
 * and action collapsable with and upside down triangle on the right side of the bookmark"; in place of unit R2's shut form and its
 * "Hide", which are removed). Each part's head line is a native disclosure holding that line alone, its name its words, one press
 * target with no other control inside it; its mark is THE KIT'S SECTION FOLD'S OWN (styles/organicDevices.css,
 * `.lk-secfold__summary::after` and its open form: down while the part stands open, up while it is folded), drawn by the kit's two
 * classes, so that one rule turns both of the box's marks and the dossier's section heads alike. Folded, a part is its one line.
 * Where one part stands (a visitor's page has no actions; a tab with no list), that part folds the same way. THE DEVICE'S MEMORY:
 * one key, `sf:dossier:folds`, the word naming the folded parts (`sections`, `actions` or `both`) or absent; absent, any other value
 * and an unreadable store all read both parts open (THE DEFAULT IS OPEN); one guarded read when the box first stands and one
 * guarded write a press, which keeps the remembered fold of a part this tab does not draw; on a saved page and on a made draft's
 * page alike. A VISITOR'S PAGE (no save and no made draft) folds the same way and reads and writes no key. ON THE PHONE the rail is the docked row and draws no fold: the part knows it by its own
 * container (its sheet's container query hides the rail there; the part reads that, never the window), and then the key is
 * neither read nor written.
 * A GALLERY VISITOR'S PAGE (GALLERY VISITOR 1; X-5 point 2 (b), points 5 to 7): its host hands `visit`, the visitor's own lines
 * (`acts`, drawn as every action is, by the same `Verbs`; one may stand a little apart, `apart`; a pressed one carries the line's
 * pressed form), the entry the list ends with (`tail`, organic/SectionList.jsx) and what follows the tab's page in the column the
 * rail stands beside (`after`: the page's lower sheet, unit (50)). The visitor's page still remembers nothing.
 */

/**
 * A PAGE'S OWN ACTIONS (TOWN PAGES 2, (B1) to (B3); the owner's order of about 07:30 UTC on 2026-12-19: "all major actions in edit
 * mode or the dossier should exist in the actions of the bookmark"; the twenty-third chair's rule: THE PAGE HOLDS CHOICES; THE
 * BOOKMARK HOLDS THE PAGE'S ACTIONS). A page drawn inside the rail hands its actions by `useHandRailActions(acts)`; while it stands,
 * the bookmark's "Actions" lists EXACTLY those, in the order handed, and nothing else; when it closes, the actions are as before.
 * One act: `{ id, words, onAction, disabled?, busy? }`, drawn LIKE EVERY OTHER ACTION, one line by the kit's verb, no form of its
 * own ((B3) as changed by the owner through the town chair, 2026-12-19). A made draft's page hands its controls its own way (`draft`).
 * @typedef {{ id: string, words: any, onAction?: () => void, disabled?: boolean, busy?: boolean }} HandedAct
 */
const HandRailActs = createContext(/** @type {null | ((acts: HandedAct[] | null, undo?: PageUndo | null, keepsUndo?: boolean) => void)} */ (null));
/**
 * WORDS NOT YET SAVED ON A PAGE OF THE DOSSIER (UNDO 1): the Notes page hands the words written there and not saved; the bookmark's last
 * line takes those back, never a saved change under them. A page that edits, adds or changes hands its actions alone and lists no "Undo"
 * (the owner's words of 2026-12-22, about 15:33 UTC: "the undo and redo are for the dossier pages after any add, remove, or edit").
 * @typedef {{ undone: boolean, working?: boolean, press: () => void }} PageUndo
 */
/**
 * @param {HandedAct[] | null} acts the page's actions, the one that commits first, the one that leaves last; null keeps the tab's own
 * @param {PageUndo | null} [undo] the words not yet saved on a page of the dossier
 * @param {{ keepsUndo?: boolean }} [also] `keepsUndo`: a page that changes nothing itself and hands its actions keeps the line "Undo" under them (Versions)
 */
export function useHandRailActions(acts, undo = null, { keepsUndo = false } = {}) {
  const hand = useContext(HandRailActs);
  useLayoutEffect(() => { hand?.(acts, undo, keepsUndo); }, [hand, acts, undo, keepsUndo]);
  useLayoutEffect(() => () => hand?.(null), [hand]);
  return !!hand;
}
/** Whether the bookmark stands as the row of "Actions" (a phone, a narrow window), as it says to the page inside it (townPages/SaveLine.jsx). */
const RailAsRow = createContext(false);
export const useRailAsRow = () => useContext(RailAsRow);
/** Where a page that edits, adds or changes has the lines of "Actions" drawn (townPages/SaveLine.jsx, `RowLines`); null where the bookmark is the box. */
const RowLinesPlace = createContext(/** @type {null | ((el: HTMLElement | null) => void)} */ (null));
export const useRowLinesPlace = () => useContext(RowLinesPlace);

/** "Regenerate the narrative?", its words and its two answers as the shared dialog printed them (POP-UPS 1, unit (2)). */
const REGEN_ASK = (price, onConfirm, onCancel) => ({
  tone: 'warning', title: 'Narrate again?',
  // Where the page prints that this narration is free (`price` null), the question names no price.
  body: price === null ? 'The narration is replaced. This cannot be undone.' : `The narration is replaced, and this spends ${price} credits. This cannot be undone.`,
  cancelLabel: 'Cancel', confirmLabel: 'Narrate again', onConfirm, onCancel,
});

/** "Remove narration" and its question (row 463); what it deletes is what its sentence says (store/aiSlice.js :: revertCurrentToRaw). */
const REMOVE_NARRATION = 'Remove narration';
const REMOVE_IDS = new Set(['remove-narration', 'edit-revert']);
const REMOVE_ASK = (onConfirm, onCancel) => ({
  tone: 'danger', title: 'Remove the narration?',
  body: 'The narrated text and the Guidance page are deleted; the simulated text stays. This cannot be undone.',
  cancelLabel: 'Cancel', confirmLabel: REMOVE_NARRATION, onConfirm, onCancel,
});

const ACTIONS = 'Actions';
const JUMP = 'Jump to';
/** THE DEVICE'S MEMORY: one key, the word naming the folded parts. */
const KEY = 'sf:dossier:folds';
const NONE_FOLDED = { sections: false, actions: false };
const WORD_OF = /** @type {Record<string, { sections: boolean, actions: boolean }>} */ ({
  sections: { sections: true, actions: false }, actions: { sections: false, actions: true }, both: { sections: true, actions: true },
});
const wordOf = (f) => (f.sections ? (f.actions ? 'both' : 'sections') : f.actions ? 'actions' : null);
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
/** THE SPOT'S OFFSET, in px (X-2 point 3 (b) (iii)): ONE NAMED VALUE. Since unit C3 (DOSSIER GROUND 8) the spot is read from the
 *  search line (the box's first rule on the search line's rule, below), and this is the offset from that line. */
export const BM_SPOT_OFFSET = 0;
/**
 * THE BOX'S WIDTH (the chair's ruling of 20:17 UTC on 2026-12-15 on S3): the width its lines need, up to this many rem, wherever the
 * margin beside the dossier's sheet holds it, so that it covers nothing of the sheet; where the margin cannot, the box keeps its least
 * width (dossierRail.css `--lk-bm-box`, 12rem). The sheet's own place and width do not change.
 */
export const BM_BOX_MOST_REM = 13.5;
/**
 * THE BOOKMARK OFF THE WINDOW'S EDGE (CURES LOOK 2, unit (30); the owner's word of 2026-12-16: "the bookmark to the left should not
 * be to the edge of the screen (or the right if it's set that way. We want some margins to show a hint of the background behind
 * between its edge and the edge of the screen"): the box's painted edge (its blotched paper past its box, `--wash-box-dl` or
 * `--wash-box-dr`) stands this many rem off the window's edge, the room taken out of the box's own width, never the sheet's.
 */
export const BM_EDGE_GAP_REM = 0.5;
/**
 * THE LIST HOLDS WHOLE LINES (CURES LOOK 3, unit (42); found on the chair's pictures of the fourth merge: on a visitor's page at
 * 1440 by 900 the list's last line stood cut in half under its foot): where the list is longer than the box's room, its height ends
 * under the last line that fits whole, by the room left below that line up to this band, and while more lies below the band fades
 * into the paper (dossierRail.css, `[data-more]`, its length handed as `--lk-sl-fade`); the list still scrolls. Its words, order and
 * folds unchanged; no whole line is given up for the band.
 */
export const BM_LIST_FADE_REM = 1;
const markMore = (list) => list.toggleAttribute('data-more', list.scrollTop + list.clientHeight < list.scrollHeight - 1);
function holdWholeLines(rail, rem) {
  const list = rail?.querySelector('.lk-sl-list');
  if (!list) return;
  list.style.maxHeight = '';
  list.style.removeProperty('--lk-sl-fade');
  const room = list.clientHeight;
  if (list.scrollHeight <= room + 0.5) { list.removeAttribute('data-more'); return; }
  const top = list.getBoundingClientRect().top - list.scrollTop;
  const fade = BM_LIST_FADE_REM * rem;
  const lines = [];
  for (const a of list.querySelectorAll('a')) {
    const range = document.createRange();
    range.selectNodeContents(a);
    if (typeof range.getClientRects !== 'function') return;
    for (const line of range.getClientRects()) lines.push([line.top - top, line.bottom - top]);
  }
  const held = Math.max(0, ...lines.filter(([, foot]) => foot <= room).map(([, foot]) => foot));
  // the next line's head stays wholly out of sight: the band ends above it
  const next = Math.min(Infinity, ...lines.filter(([, foot]) => foot > held).map(([head]) => head));
  if (held > 0) {
    const band = Math.max(0, Math.min(fade, room - held, next - held));
    list.style.maxHeight = `${held + band}px`;
    list.style.setProperty('--lk-sl-fade', `${band}px`);
  }
  markMore(list);
}

/** How far the page's sheet stands pulled down (lib/topPicture.js: `translate` on one of the frame's ancestors). Taken out of every place read below, so that a
 *  size, a window or an animation's end heard in the middle of a pull gives the spot of the page at rest (the owner's word of 2026-12-25: the bookmark's place "should always stay"). */
function pulledBy(frame) {
  for (let el = frame; el; el = el.parentElement) if (el.style?.translate) return parseFloat(el.style.translate.split(' ')[1]) || 0;
  return 0;
}

function placeUnderBar(frame, rail) {
  if (!frame) return;
  const onPage = window.scrollY - pulledBy(frame); // from a place in the window to the same place on the page at rest
  let foot = null;
  for (const bar of barsOver(frame)) {
    const cs = getComputedStyle(bar);
    if (cs.position !== 'sticky' && cs.position !== 'fixed') continue;
    foot = Math.max(foot ?? 0, (parseFloat(cs.top) || 0) + bar.getBoundingClientRect().height);
  }
  if (foot !== null) frame.style.setProperty('--lk-bm-top', `${foot}px`);
  else frame.style.removeProperty('--lk-bm-top');
  // THE ONE SPOT (the twentieth chair's T-51 point 1 (g) (viii)): the box's rest top at scroll 0 (the tab's first line) and its whole
  // height are handed to the sheet, from which the box rises with the page to the place it keeps (dossierRail.css). Where it does not fit
  // and holds no list to scroll, its body scrolls inside it.
  const column = frame.querySelector('.lk-sl-column');
  if (!column || !standsAsRail(rail)) {
    for (const p of ['--lk-bm-rest', '--lk-bm-card', '--lk-bm-h', '--lk-bm-at', '--lk-bm-w', '--lk-bm-clear', '--lk-bm-least']) frame.style.removeProperty(p);
    const list = rail?.querySelector('.lk-sl-list');
    if (list) { list.style.maxHeight = ''; list.style.removeProperty('--lk-sl-fade'); list.removeAttribute('data-more'); }
    return;
  }
  rail.removeAttribute('data-tight'); rail.removeAttribute('data-scrolls'); // every size below is the box's own, not a low window's
  const rest = column.getBoundingClientRect().top + onPage;
  const card = frame.closest('.lk-dossier-card'); // the card clips the box: it never stands above the card's own top
  const cardTop = card ? card.getBoundingClientRect().top + onPage : 0;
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
    const foot = bar.getBoundingClientRect().bottom + onPage;
    bar.style.position = was;
    return foot;
  });
  // THE BOX'S FIRST LINE ON THE SEARCH LINE'S LINE (unit C3, DOSSIER GROUND 8): where the card holds the search line, the spot is
  // the search input's lower rule as it stands at scroll 0, less the box's head line to the middle of its own rule (the open
  // head line's own height, the same open or hidden: its least height and its one pixel of rule); else the bar's foot
  const card0 = frame.closest('.dossier-ground') || frame.closest('.lk-dossier-card');
  const input = card0 && card0.querySelector('[role="search"] input');
  const sum = rail.querySelector(':scope > details > summary');
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const headRule = sum && sum.parentElement.open ? sum.getBoundingClientRect().bottom - rail.getBoundingClientRect().top - (parseFloat(getComputedStyle(sum).borderBottomWidth) || 0) / 2 : 2.75 * rem + 0.5;
  const line = input && input.offsetParent ? input.getBoundingClientRect().bottom + onPage - (parseFloat(getComputedStyle(input).borderBottomWidth) || 0) / 2 - headRule : null;
  // THE DARK'S FOOT BAND IS NEVER UNDER THE BOX (CURES LOOK 1, unit (10); the joint's one red, X-8 point 4 (d)): a box too long for
  // its spot is lifted by the one spot's rule no higher than the end of the dark's foot band (the bar's foot and the band's
  // `--wash-dark-below`), and its list scrolls inside it from there
  if (feet.length) {
    const below = parseFloat(getComputedStyle(frame).getPropertyValue('--wash-dark-below')) || 0;
    frame.style.setProperty('--lk-bm-clear', `${Math.max(...feet) + below}px`);
  } else frame.style.removeProperty('--lk-bm-clear');
  if (line !== null) frame.style.setProperty('--lk-bm-at', `${line + BM_SPOT_OFFSET}px`);
  else if (feet.length) frame.style.setProperty('--lk-bm-at', `${Math.max(...feet) + BM_SPOT_OFFSET}px`);
  else frame.style.removeProperty('--lk-bm-at');
  // THE BOX'S WIDTH, before its height is read: the margin on the box's own side of the sheet, between the least width and the most.
  const sheet = frame.closest('.lk-sheet-place') ?? frame.closest('.lk-dossier-card');
  if (sheet) {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const given = getComputedStyle(rail).getPropertyValue('--lk-bm-box').trim();
    const least = (parseFloat(given) || 12) * (given.endsWith('px') ? 1 : rem);
    const s = sheet.getBoundingClientRect();
    const right = frame.classList.contains('lk-dr-frame--right');
    const margin = right ? document.documentElement.clientWidth - s.right : s.left;
    const spill = parseFloat(getComputedStyle(rail).getPropertyValue(right ? '--wash-box-dr' : '--wash-box-dl')) || 0;
    frame.style.setProperty('--lk-bm-w', `${Math.min(BM_BOX_MOST_REM * rem, Math.max(least, margin) - spill - BM_EDGE_GAP_REM * rem)}px`);
  }
  const listEl = rail.querySelector('.lk-sl-list');
  if (listEl) listEl.style.maxHeight = '';
  rail.style.maxHeight = 'none';
  const whole = rail.offsetHeight;
  const listH = listEl ? listEl.offsetHeight : 0;
  rail.style.maxHeight = '';
  frame.style.setProperty('--lk-bm-h', `${whole}px`);
  // the box's least height under the band (unit (10)): all of it but its list, and three of the list's lines; where even that does
  // not fit under the band (a short window), the one spot's rule lifts it as before
  const least = whole - listH + Math.min(listH, 4.5 * rem);
  frame.style.setProperty('--lk-bm-least', `${least}px`);
  // A LOW WINDOW (LAST CHECKS 1): where that least height does not fit at the box's spot, the box gives up its spare room first
  // (`data-tight`, dossierRail.css), so that the actions stay whole and the list scrolls; where a line of the list still does not
  // fit, the body scrolls whole, list and actions in one scroll, and nothing runs out of the box. The tight form is told by the
  // room at rest, the least the box has, so that it does not change as the box rises.
  const room = () => (parseFloat(getComputedStyle(rail).maxHeight) || Infinity) + 0.5;
  if (listEl) {
    const risen = frame.hasAttribute('data-risen');
    frame.removeAttribute('data-risen');
    rail.toggleAttribute('data-tight', least > room());
    frame.toggleAttribute('data-risen', risen);
  }
  rail.style.maxHeight = 'none';
  const needs = rail.offsetHeight - (listEl ? Math.max(0, listEl.offsetHeight - 2 * rem) : 0);
  rail.style.maxHeight = '';
  rail.toggleAttribute('data-scrolls', needs > room());
  if (listEl && rail.hasAttribute('data-scrolls')) listEl.removeAttribute('data-more');
  else holdWholeLines(rail, rem);
}

/**
 * "ACTIONS" STANDS AT THE END OF THE SEARCH LINE (the owner's words of 2026-12-25: every page "should efficiently and effectively use the
 * space"): where the bookmark is the row (a window under 80rem), the row holds "Actions" alone and takes no line of its own: it is
 * drawn on the line of the search, whose field keeps the room for it (styles/organicChrome.css), or, on a page with no search (a part
 * being edited, added or changed), on the line of that page's heading. The distance is read from the boxes, so a notice or a second row
 * of pages between them moves nothing. It stays a docked row as before: under the site's header while the page scrolls, and then on its
 * own paper (`data-docked`).
 */
function liftRow(frame) {
  const row = frame?.querySelector('.lk-sl-jump');
  if (!row) return;
  const seen = (/** @type {any} */ el) => (el && el.offsetHeight ? el : null);
  // the search, or the place that is kept for it while its code loads (OutputContainer.jsx)
  const card = frame.closest('.dossier-ground') || frame.closest('.lk-dossier-card');
  const line = seen(card?.querySelector('[role="search"] input') ?? card?.querySelector('[data-search-place]'))
    ?? [...frame.querySelectorAll('.lk-sl-column .ek-page__heading')].find(seen);
  const list = frame.querySelector('.lk-sl');
  if (line && list && row.offsetHeight) {
    // the middle of the field, or of a heading's first row
    const first = !line.matches('.ek-page__heading') ? line.offsetHeight : Math.min(line.offsetHeight, parseFloat(getComputedStyle(line).lineHeight) || line.offsetHeight);
    frame.style.setProperty('--lk-row-up', `${placeOf(list) - (placeOf(line) + first / 2 - row.offsetHeight / 2)}px`);
    // the room the field or the heading keeps for the row's presses, as wide as they are drawn
    const wide = [...row.querySelectorAll(':scope > .lk-dr-row__more')].reduce((sum, /** @type {any} */ el) => sum + el.offsetWidth, 0);
    if (wide) card?.style.setProperty('--lk-row-acts', `${wide}px`);
    row.setAttribute('data-lifted', '');
  } else {
    frame.style.removeProperty('--lk-row-up');
    row.removeAttribute('data-lifted');
  }
}
/** An element's place down the document as it is laid out, whatever an arrival's movement shows for the moment. */
function placeOf(/** @type {any} */ el) {
  let y = 0;
  for (let at = el; at; at = at.offsetParent) y += at.offsetTop;
  return y;
}
/** Whether the row stands docked under the site's header: then it lies over the page's words, on its own paper. */
function dockRow(frame) {
  const row = frame?.querySelector('.lk-sl-jump');
  if (row) row.toggleAttribute('data-docked', window.scrollY > 0 && row.offsetHeight > 0 && row.getBoundingClientRect().top <= (parseFloat(getComputedStyle(row).top) || 0) + 0.5);
}

/**
 * A PART'S HEAD LINE (BOX FOLDS 1, F2): a native disclosure holding its line alone, the kit's section fold by its two classes (its
 * mark, its target); the part's body is the disclosure's next sibling, which the sheet folds. ITS NAME IS ITS WORDS: a browser
 * counts the kit's drawn mark into a line's name (measured in Chromium: "Actions ▴" under the mark of that hour), so the line names itself by its words alone;
 * its state is the disclosure's own.
 */
function Head({ part, words, open, onPress }) {
  return (
    <details className="lk-dr__head lk-secfold" data-part={part} open={open}>
      <summary className="lk-secfold__summary" aria-label={words} onClick={onPress}><span className="lk-dr__label">{words}</span></summary>
    </details>
  );
}

/**
 * ONE PRESS OF THE ROW (a phone, a tablet, a narrow window) and what it unfolds beneath the row (organic/useRowActions.js): the kit's section
 * fold by its two classes. Opened or shut by another road than its press (a reader's device, a script), the lines follow it.
 * @param {{ words: string, part: 'sections' | 'actions', its: ReturnType<typeof useRowActions>, show: () => void }} props
 */
function RowPress({ words, part, its, show }) {
  const turn = () => (its.open ? its.fold : show)();
  return (
    <details className="lk-dr-row__more lk-secfold" data-part={part} ref={its.pressRef} open={its.open} onToggle={(e) => { if (e.currentTarget.open !== its.open) turn(); }}>
      <summary className="lk-dr-row__ctl lk-secfold__summary" aria-controls={its.id}
        onClick={(e) => { e.preventDefault(); usedTool('bookmark', its.open ? 'close' : 'open', { part: part === 'sections' ? 'sections' : 'actions' }); turn(); }}>{words}</summary>
    </details>
  );
}
/** @param {{ words: string, its: ReturnType<typeof useRowActions>, children?: import('react').ReactNode }} props */
function RowMenu({ words, its, children }) {
  return <div className="lk-dr-row__menu" id={its.id} ref={its.listRef} role="group" aria-label={words} hidden={!its.open}>{children}</div>;
}

/** The export's line inside the live launch teaser: the teaser's state ("At launch") said on the line, its popup carried. */
function GatedLine({ launch = false, 'aria-haspopup': haspopup, 'data-launch-gated': _gated, ...line }) {
  return <ActionLine {...line} launch={launch} aria-haspopup={haspopup} />;
}

/** A rung the live panel locks for launch (NextActionRail.jsx `lockForLaunch`): inert, its explanation a node carrying the pill. */
const lockedForLaunch = (a) => !!a.disabled && !!a.hint && typeof a.hint === 'object';

/** The narration's first verb, on the read page's list (`polish`) and in edit mode (`edit-generate`). */
const NARRATE_IDS = new Set(['polish', 'edit-generate']);
/** Every line that asks for a narration: the first, and the narration again. */
const NARRATION_IDS = new Set([...NARRATE_IDS, 'regenerate', 'edit-regenerate']);
/** What leaving costs, under the running narration's own line in the quiet ink (MEND 2 (Q); refundPolicy.ts, rule 2). */
const NARRATION_RUNS = 'If you leave this page, or your connection is lost, before it is done, its credits are spent.';

/**
 * WHAT CANNOT BE USED YET IS HIDDEN, NOT SHOWN WITH A HINT (CURES LOOK 4, unit (k); the owner's word of about 17:43 UTC on
 * 2026-12-16, "in the actions of the bookmark, hide narrate with AI (5 Credits) and Export Dossier (at launch) right now its just
 * busy noise"): on a maker's page, a line that would say "At launch" ("Edit dossier" or "Export dossier": locked for launch, a
 * launch mark, or the export's launch teaser while exports are not open to this viewer), and "Narrate with AI" while purchases are
 * not switched on. Each returns by itself, unchanged, when the switch that gates it turns on: `purchasesOpen()`
 * (lib/launchGate.js), which `exportsOpenFor` reads too. No switch of its own; no word changed.
 * @param {object[]} acts
 * @param {{ purchasesAreOpen: boolean, exportsOpen: boolean }} open
 */
export function hideNotYetUsable(acts, { purchasesAreOpen, exportsOpen }) {
  return acts.filter((a) => {
    if (a.node) return true;
    if (lockedForLaunch(a) || a.launch) return false;
    if (a.gate && !exportsOpen) return false;
    if (NARRATE_IDS.has(a.id) && !purchasesAreOpen) return false;
    return true;
  });
}

/** THE ROW'S LIST SHUTS WHEN ONE OF ITS LINES IS PRESSED (NEW WORDS 4, row 231), so that what the press answers is not under it. A
 *  line that answers in its own place leaves it open: a word or a count on the line, a narration's progress, the export's gate.
 *  @param {any} a */
const staysOpen = (a) => !!a.answersHere || !!a.gate || NARRATE_IDS.has(a.id);

/**
 * The actions, one line each (organic/ActionLine.jsx, S3): `place` names the copy (the rail's, or the one under the row), so that each
 * line's own ids differ. A running action prints its progress words on its line where its price stood.
 */
function Verbs({ acts, place, asks = true, onPressed = null }) {
  return (
    <ul className="lk-dr__verbs">
      {acts.map((a) => {
        const launch = !!a.launch || lockedForLaunch(a);
        const line = {
          id: place === 'rail' ? a.id : `${a.id}-${place}`, onClick: counted(a, onPressed && !staysOpen(a) ? () => { onPressed(); a.onAction?.(); } : a.onAction), words: a.words,
          hint: launch || a.busy ? null : a.hint, state: a.busy ? a.hint : (a.state ?? null), running: !!a.busy, launch,
          disabled: !!a.disabled || !!a.busy, 'aria-pressed': a.pressed, quiet: !!a.quiet, 'aria-label': a.label,
          reason: a.busy && NARRATION_IDS.has(a.id) ? NARRATION_RUNS : (a.reason ?? null),
          'data-town-add': a.townAdd, // an adding action's hook (TOWN SECOND 2, R1 (c)); absent on every other line
          ...(a.title ? { title: a.title } : null), ...(a.reason ? { reason: a.reason } : null), ...(a.onMouseDown ? { onMouseDown: a.onMouseDown } : null), // "Undo" (UNDO 1)
        };
        return (
          <li key={a.id} className={['lk-dr__act', a.busy && 'lk-dr__act--busy', a.apart && 'lk-dr__act--apart', a.pressed && 'lk-dr__act--on'].filter(Boolean).join(' ')}>
            {a.ask ? (asks ? (() => { const { key, ...q } = a.ask; return <InPlaceQuestion key={key ?? 'q'} {...q} restoreId={line.id} />; })() : null) : a.node ?? (a.gate ? <LaunchGatedExport block><GatedLine {...line} /></LaunchGatedExport> : <ActionLine {...line} />)}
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
 * `isConfigured`, `getCost`) and what the host handed the head strip's verbs (`editVerbs`, organic/editModeVerbs.jsx); the act
 * that removes a narration (`onRemoveNarration`, row 463); on a made
 * draft's page, what Create hands its draft's controls (`draft`); on the maker's own saved town, the page's adding action
 * (`adding`, TOWN SECOND 2, R1), drawn last; `own`, that a page of the town's editor stands in the tab's place; `marks`, that the
 * page holds eyes or quills, so that the line that hides and shows them stands.
 */
export default function DossierRail({ name, names = null, children, settlement, save = null, handlers = null, simulated = false, canEdit = false, galleryPublished = false, editMode = false, onPages = null, aiLoading = false, aiRegenerating = false, displayProgress = null, narrativeEnabled = false, isConfigured = false, getCost = null, editVerbs = null, onRemoveNarration = null, draft = null, visit = null, adding = null, own = false, marks = false }) {
  // no rows of pages are drawn while a part is edited or a page of the town's editor stands (`own`), so "Jump to" then holds that page's
  // sections without the line "Pages" (NEW WORDS 16, row 1208); `adding` is a page's own line in the Actions, never that a page of the editor stands
  const kit = useEditKit();
  const bare = own || !!(kit.owner && kit.openAddress);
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
  const phone = useIsMobile(601);
  // THE SAVE'S SENTENCE (SAVED ON CREATE): on Create the saved page stands where the save's line stood, and prints what the store says of that save
  const onCreate = useStandsOnCreate();
  const slip = useStore(s => (onCreate && save && handlers ? s.onboardingNudge : null));
  const said = slip ? <p className="lk-dr__slip">{slip}</p> : null;
  const exportsOpen = exportsOpenFor({ staff: useStore(selectExportStaff) });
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
  const [askRemove, setAskRemove] = useState(false); // row 463's question, put away as the money's is
  // THE MONEY'S QUESTION BELONGS TO ITS TOWN (the chair's cure 3 of 21:17 UTC on 2026-12-20): handed another town, it is put away
  const [regenFor, setRegenFor] = useState(save?.id ?? null);
  if ((save?.id ?? null) !== regenFor) { setRegenFor(save?.id ?? null); if (confirmRegen) setConfirmRegen(false); if (askRemove) setAskRemove(false); }
  const owner = !!save && !!handlers;
  const railHandlers = owner && handlers.onRegenerateAi
    ? { ...handlers, onRegenerateAi: () => setConfirmRegen(true) }
    : handlers;

  // THE FREE FIRST NARRATION (MEND 2 (D)): asked only where the press is drawn; its line then stands in the price's place.
  const modelPreference = useStore(s => s.auth?.modelPreference); // the price shown is the price charged (MEND 2 (E))
  const narrationFree = useFreeNarration({ asked: owner && !editMode && !phone && purchasesAreOpen, running: aiLoading });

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
    if (editVerbs) acts = editModeActs({ ...editVerbs, removeWords: REMOVE_NARRATION, onRemoveNarration: onRemoveNarration && (() => setAskRemove(true)), purchasesAreOpen }, acts);
  } else if (owner) {
    const items = computeItems({
      phase, eventCount, narrated, simulated, settlement, save, handlers: railHandlers, canEdit, galleryPublished,
      purchasesAreOpen, exportIsPurchase, narrationFree, modelPreference,
    });
    const first = items.findIndex((it) => it.primary);
    const running = aiLoading ? (aiRegenerating ? 'regenerate' : 'polish') : null;
    acts = items.map((it, i) => {
      const busy = it.id === running;
      // "Full editor" WITHOUT THE RIGHT TO EDIT (the chair's ruling of 2026-12-21): its one word, the plan's name, is the line's
      // quiet word, letter for letter; a line locked for launch (its hint a node) keeps its at-launch word alone.
      // The free narration's sentence is such a quiet word too, in the price's place (MEND 2 (D)).
      const plan = ((it.id === 'edit' && !canEdit) || (narrationFree && !busy && (it.id === 'polish' || it.id === 'regenerate'))) && typeof it.hint === 'string' ? it.hint : null;
      return { id: it.id, words: it.label, onAction: it.onClick, main: i === first, disabled: !!it.disabled, busy,
        hint: plan ? null : busy && displayProgress ? displayProgress : (it.hint ?? null), ...(plan ? { state: plan } : null), gate: !!it.exportGate };
    });
    // EDIT MODE'S LINE "Edit" LEFT THE BOOKMARK (EDIT TABS 6, unit (b); the owner's standard (vii)): on the maker's own saved
    // page Edit mode is always on (editKit/editKitState.js), so no line turns it on or off.
    // THE PAID EDITOR'S LINE, "Full editor", HIDDEN WHILE ITS SWITCH IS CLOSED (config/bookmarkLines.js; EDIT PAGE 6, (A2)): taken
    // out after "Edit" took its place, so that nothing else moves.
    if (!FULL_EDITOR_LINE_SHOWN) acts = acts.filter((a) => a.id !== 'edit');
    // "Remove narration" (row 463): on a narrated settlement, after "Narrate again", on a desk
    if (narrated && onRemoveNarration && !phone) {
      const at = acts.findIndex((a) => a.id === 'regenerate') + 1 || acts.length;
      acts = [...acts.slice(0, at), { id: 'remove-narration', words: REMOVE_NARRATION, onAction: () => setAskRemove(true), hint: null }, ...acts.slice(at)];
    }
  } else if (visit?.acts) {
    acts = visit.acts;
  }
  // AT A PHONE'S WIDTH NO NARRATION IS ASKED FOR (MEND 2 (F)): a phone reads and does not change; what is drawn alone.
  if (phone) acts = acts.filter((a) => !NARRATION_IDS.has(a.id));
  // The maker's own lines alone (a visitor's page is not touched): what cannot be used yet is hidden (unit (k), above).
  if (owner) acts = hideNotYetUsable(acts, { purchasesAreOpen, exportsOpen });
  // NO "Export dossier" BEFORE LAUNCH, for any reader (the owner's order of 2026-12-25; config/bookmarkLines.js), and none at a phone's
  // width (the owner's order of 2026-12-21; PHONE VIEW 1's own check): what is drawn alone
  if (phone || !exportLineShown()) acts = acts.filter((a) => a.id !== 'export' && a.id !== 'edit-export');
  // THE PAGE'S ADDING ACTION (TOWN SECOND 2, R1; townPages/AddMark.jsx `addingActOf`): one more line, last and a little apart, added
  // to the actions that stand (the rungs; in Edit mode its verbs), never in their place; a page's handed actions still replace all.
  if (adding) acts = [...acts, adding];
  // THE MARKS PUT AWAY AND BROUGHT BACK (the owner's order of 2026-12-22, about 15:18 UTC): on the maker's own page that holds them, at a desk and
  // on a phone; the eyes, the quills and the phone's signs go from the maker's own view and come back, and nothing else changes.
  const marksHidden = useStore(s => marksHiddenOf(s.displayPrefs));
  const setMarks = useStore(s => s.setDossierMarks);
  if (marks && owner && kit.owner && !editMode) acts = [...acts, { id: 'marks', words: marksHidden ? MARKS_LINE.show : MARKS_LINE.hide, onAction: () => { usedTool('marks', marksHidden ? 'show' : 'hide'); setMarks(marksHidden ? 'shown' : 'hidden'); } }];
  // THE QUESTION IN THE LINE'S PLACE (POP-UPS 1, unit (2)): "Regenerate the narrative?" stands where its line stood, in its words.
  if (confirmRegen) acts = acts.map((a) => (a.id === 'regenerate' || a.id === 'edit-regenerate' ? { ...a, ask: REGEN_ASK(narrationFree ? null : getAiCostForModel('narrative', modelPreference), () => { setConfirmRegen(false); handlers.onRegenerateAi?.(); }, () => setConfirmRegen(false)) } : a));
  // no narration is removed while one is being written: what arrives would stand again
  if (aiLoading || aiRegenerating) acts = acts.filter((a) => !REMOVE_IDS.has(a.id));
  if (askRemove) acts = acts.map((a) => (REMOVE_IDS.has(a.id) ? { ...a, ask: REMOVE_ASK(() => { setAskRemove(false); onRemoveNarration?.(); }, () => setAskRemove(false)) } : a));
  // A PAGE'S OWN ACTIONS (above): while a page has handed its actions, they are the actions, alone.
  const [handed, setHandedActs] = useState(/** @type {HandedAct[] | null} */ (null));
  const [handedUndo, setHandedUndo] = useState(/** @type {PageUndo | null} */ (null));
  const [undoStays, setUndoStays] = useState(false);
  const setHanded = useCallback((/** @type {HandedAct[] | null} */ given, /** @type {PageUndo | null} */ undo = null, keepsUndo = false) => { setHandedActs(given); setHandedUndo(undo); setUndoStays(keepsUndo); }, []);
  if (handed) acts = handed;
  // "UNDO", LAST OF ALL LINES (UNDO 1; the owner's words of 2026-12-22): on the maker's own saved settlement, wider than a phone. An open
  // page's own last press where the page hands one; on a tab the last saved change; on a page that has handed its actions no other, unless it keeps the line.
  const undoLine = useUndoLine({ saveId: owner && !phone ? saveId : null, page: name, open: !!handed && !undoStays, handed: handedUndo });
  if (undoLine) acts = [...acts, undoLine];
  // THE MONEY'S QUESTION IS PUT AWAY (the chair's cures 9 and 10 of 21:17 UTC on 2026-12-20): when a page's handed actions replace
  // the rail's own (it must not come back unasked when that page closes), and when the narration turns busy (its progress words show)
  if (confirmRegen && (handed || aiLoading || aiRegenerating)) setConfirmRegen(false);
  if (askRemove && (handed || aiLoading || aiRegenerating || !narrated)) setAskRemove(false);

  // A MADE DRAFT'S PAGE: the draft's own three controls are the actions.
  const drafted = !owner && !!draft && !handed;
  const has = acts.length > 0 || drafted;

  // THE FOLDS AND THE DEVICE'S MEMORY: both parts open by default; a visitor's page remembers nothing.
  const [folds, setFolds] = useState(NONE_FOLDED);
  // Whether the box stands: null until first measured, so that the draft's controls mount once, where they stand.
  const [box, setBox] = useState(/** @type {boolean | null} */ (null));
  // THE MAKER'S PAGES REMEMBER: a saved page and a made draft's page (BOX FOLDS 1, F2's third commit); a visitor's page does not.
  const remembers = !!save || drafted;
  const railEl = useRef(null);
  const read = useRef(false);
  const frameEl = useRef(null);
  // THE SIDE (line (j)): the device's display preference, the left unless it says the right.
  const right = useStore(s => bookmarksSideOf(s.displayPrefs)) === 'right';
  const measure = useCallback(() => { setBox(standsAsRail(railEl.current)); placeUnderBar(frameEl.current, railEl.current); liftRow(frameEl.current); dockRow(frameEl.current); }, []);
  const railRef = useCallback((el) => {
    railEl.current = el;
    measure();
    if (!el || read.current || !remembers || !standsAsRail(el)) return;
    read.current = true;
    const word = (() => { try { return window.localStorage.getItem(KEY); } catch { return null; } })();
    if (word && Object.hasOwn(WORD_OF, word)) setFolds(WORD_OF[word]);
  }, [remembers, measure, setFolds]);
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
    // RISEN: once the box stands at the place it keeps (dossierRail.css, `--_bm-stay`), its list has the room that place gives
    let soon = 0;
    const rise = () => {
      soon = 0;
      dockRow(frameEl.current);
      const pin = railEl.current?.parentElement; const f = frameEl.current;
      if (!pin || !f) return;
      const up = window.scrollY > 0 && pin.getBoundingClientRect().top <= (parseFloat(getComputedStyle(pin).top) || 0) + 1;
      if (up !== f.hasAttribute('data-risen')) { f.toggleAttribute('data-risen', up); measure(); }
    };
    const onScroll = () => { if (!soon) soon = requestAnimationFrame(rise); };
    rise();
    window.addEventListener('scroll', onScroll, { passive: true });
    // the list's own scroll says whether more of it lies below (unit (42))
    const scrolled = (e) => { if (e.target instanceof Element && e.target.classList.contains('lk-sl-list')) markMore(e.target); };
    frame?.addEventListener('scroll', scrolled, { capture: true, passive: true });
    return () => { cancelAnimationFrame(soon); window.removeEventListener('scroll', onScroll); frame?.removeEventListener('scroll', scrolled, { capture: true }); watch?.disconnect(); window.removeEventListener('resize', measure); document.removeEventListener('animationend', measure, true); for (const p of ['--lk-bm-top', '--lk-bm-rest', '--lk-bm-card', '--lk-bm-h', '--lk-bm-at', '--lk-bm-w', '--lk-bm-clear', '--lk-bm-least']) frame?.style.removeProperty(p); };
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
  // THE DRAFT'S LEAD opens what holds its controls: the box's actions, or the lines under the row (organic/useRowActions.js).
  // THE ROW'S TWO PRESSES (the owner's words of 2026-12-25: "bring the jump to dropdown (on the same row as action) for each page in the dossier"):
  // "Jump to" unfolds the page's sections, "Actions" its lines, each beneath the row; the one that opens shuts the other.
  const rowActs = useRowActions();
  const jump = useRowActions();
  const { fold: foldRow, holds: rowHolds, show: showActs } = rowActs;
  const { fold: foldJump, drop: dropJump, show: showSections } = jump;
  const pressActs = useCallback(() => { foldJump(); showActs(); }, [foldJump, showActs]);
  const pressJump = useCallback(() => { foldRow(); showSections(); }, [foldRow, showSections]);
  const showRow = useCallback(() => showActs(dropJump()), [dropJump, showActs]);
  const showBox = useCallback(() => setFolds((f) => (f.actions ? { ...f, actions: false } : f)), [setFolds]);
  // A QUESTION ASKED (POP-UPS 1, unit (2)) is shown where it stands: the actions unfolded, in the box or under the row.
  // EACH HELD MOVE BY ITS OWN KEY (the chair's cure 1): a question asked again (another Back, another site move) opens them again.
  const asked = acts.find((a) => a.ask)?.ask;
  const askKey = asked ? (asked.key ?? 'q') : null;
  useLayoutEffect(() => { if (askKey == null) return; showBox(); if (box === false) showRow(); }, [askKey, box, showBox, showRow]);
  // THE LINES UNDER THE ROW FOLD AFTER THE ANSWER (POP-UPS 3, the second read's cure 12): a question asked among them, answered, and
  // the mark gone outside them (to the field, or to the quill when the page closed): they fold. Read after the question has moved
  // the mark (its own move waits a turn; this waits one more).
  const askedWas = useRef(/** @type {any} */ (null));
  useEffect(() => {
    const was = askedWas.current;
    askedWas.current = askKey;
    if (was == null || askKey != null || box !== false) return;
    setTimeout(() => { if (!rowHolds(document.activeElement)) foldRow(); }, 0);
  }, [askKey, box, foldRow, rowHolds]);
  // A PRESS: that part folded or opened, the other as it stands; the sheet does not move (THE EQUAL BANDS).
  const pressOf = (/** @type {'sections' | 'actions'} */ part) => (e) => {
    e.preventDefault();
    const next = { ...folds, [part]: !folds[part] }; usedTool('bookmark', next[part] ? 'close' : 'open', { part: part === 'actions' ? 'actions' : 'sections' });
    setFolds(next);
    if (!remembers || !standsAsRail(railEl.current)) return;
    const word = wordOf(next);
    try { if (word) window.localStorage.setItem(KEY, word); else window.localStorage.removeItem(KEY); } catch { /* the store refused: nothing a user sees changes */ }
  };

  const rail = (list) => (
    <div className="lk-dr-pin">
    <aside className="lk-dr" aria-label={name} ref={railRef}>
      {list && <Head part="sections" words={JUMP} open={!folds.sections} onPress={pressOf('sections')} />}
      <div className="lk-dr__body">
        {list}
        {has && (
          <div className="lk-dr__actions" role="group" aria-label={ACTIONS}>
            <Head part="actions" words={ACTIONS} open={!folds.actions} onPress={pressOf('actions')} />
            {said}
            {drafted ? box === true && <DraftActions draft={draft} reveal={showBox} /> : <Verbs acts={acts} place="rail" asks={box !== false} />}
          </div>
        )}
        {!has && said}
      </div>
    </aside>
    </div>
  );
  const more = has ? <RowPress words={ACTIONS} part="actions" its={rowActs} show={pressActs} /> : null;
  // WHAT EACH OF THE ROW'S PRESSES UNFOLDS stands beneath the row, in the page's flow, or right under the heading where the page keeps a place
  // there (townPages/SaveLine.jsx, `RowLines`); no box, no layer over the words
  const [linesPlace, setLinesPlace] = useState(/** @type {HTMLElement | null} */ (null));
  const placed = (/** @type {import('react').ReactNode} */ lines) => (lines && linesPlace && box === false ? createPortal(lines, linesPlace) : lines);
  const below = placed(has ? (
    <RowMenu words={ACTIONS} its={rowActs}>
      {drafted ? box === false && <DraftActions draft={draft} reveal={showRow} /> : <Verbs acts={acts} place="row" asks={box === false} onPressed={foldRow} />}
    </RowMenu>
  ) : null);
  const row = {
    open: jump.open, fold: foldJump, press: <RowPress words={JUMP} part="sections" its={jump} show={pressJump} />,
    menu: (/** @type {import('react').ReactNode} */ list) => placed(<RowMenu words={JUMP} its={jump}>{list}</RowMenu>),
  };

  return (
    <div className={`lk-dr-frame${box ? ' lk-dr-frame--box' : ''}${right ? ' lk-dr-frame--right' : ''}`} data-page-acts={handed ? '' : undefined} ref={frameEl}>
      <HandRailActs.Provider value={setHanded}>
      <RailAsRow.Provider value={box === false}>
      <RowLinesPlace.Provider value={box === false ? setLinesPlace : null}>
      <SectionList name={name} names={names} rail={rail} more={said ? <>{more}{said}</> : more} below={below} onPages={onPages} tail={visit?.tail ?? null} after={visit?.after ?? null} few={!!visit?.few} dossier pages={!bare} row={row}>{children}</SectionList>
      </RowLinesPlace.Provider>
      </RailAsRow.Provider>
      </HandRailActs.Provider>
    </div>
  );
}

/** A line's press, counted by the line's code and then made. @param {{ id: string }} a @param {((...given: any[]) => any) | undefined} act */
function counted(a, act) {
  return act && ((...given) => { usedTool('bookmark', lineCode(a.id)); return act(...given); });
}
