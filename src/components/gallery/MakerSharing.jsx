/**
 * MakerSharing.jsx: THE COMMUNITY TAB'S "Sharing" ON THE MAKER'S OWN PAGE (EDIT PAGE 1, unit U2; the owner's design, EDIT MODE 1's
 * start file, points (6) and (7); the drawings `b-sharing-2103-desk.jpg`, `b-unshared-*.jpg`, `phone-sharing*.jpg`,
 * `phone-never-shared-*.jpg`).
 *
 * Top to bottom: "Who can see this" over Public and Private (the chosen one the black blot; Public on a town never shared, the
 * current way on a shared one) and the chosen one's hint; once shared, the chosen way's own address with a copy mark; "Hide all
 * secrets", Yes and No, with its line; the title ("Gallery title" on Public, "Title" on Private); under Public only the Summary
 * (with its count), the Description and the cover image (folded away on Private, nothing typed lost); under the title, the
 * Summary and the Description each its note (U2h). THE PAGE'S ACTIONS ARE THE BOOKMARK'S (EDIT TABS 6, unit (a); the owner's orders
 * of 2026-12-19): "Share" until the first share, then "Update shared page" and "Stop sharing", then "Preview as reader", handed to
 * the bookmark (organic/DossierRail.jsx :: useHandRailActions), each a line like every other; the status line, the failure line
 * and the stop question stand at the form's head.
 *
 * NOTHING REACHES A READER BEFORE THE PRESS (225; Y-2 point 2, Y-5, Y-7 point 6). What the maker types and the switch are kept on
 * the row as they are set and reach readers only at the press (225 serves the shared copy, which only the press writes). The press
 * writes the typed Sharing fields alone (G-P10: THE PRESS OPENS NOTHING: it writes no eye, no hide and no switch; the frozen
 * page's mode is the server's to write away inside its press), makes the share where the chosen way is not yet the way it is shared
 * (`publish_settlement` or `share_settlement_unlisted`), then presses (`update_shared_page`). "Stop sharing" and "New link" each
 * ask their own question first, on the page (U2i, the chair's ruling: a page ends a share no more lightly than the pages it
 * replaces): pressed, the question stands at the form's head ("Stop sharing") or where the press stood ("New link"), after the Account page's take-down
 * (account/AccountShareTakeDown.jsx): the question, its line, the act's press in the danger kind and "Cancel". No call is made
 * before the act's press (`stop_sharing_settlement`, `rotate_settlement_unlisted_slug`); Cancel and Escape make none.
 *
 * THE STATUS (G-P5; the chair's Z-3 point 3; U2f): the server's answer alone (`shared_page_status`), "up to date" exactly
 * when a press now would change nothing readers are sent. While the answer is not known, or the read fails, neither sentence
 * shows. Once it stands, a field typed and not yet kept, or another way chosen, reads as a change whatever it says. NO CANON BEFORE SHARING (point (7)): the check stays in ShareToGallery.jsx, unused here.
 *
 * THE MAKER ALONE (G-P4): drawn only on the maker's own saved town for a signed-in maker (MakerCommunity.jsx :: makerSharingStands).
 * No browser storage is read or written (G-P9).
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'; import { sendReason } from '../../lib/usageReasons.js'; import { usedTool, endedAction } from '../../lib/usage.js';
import Button from '../primitives/Button.jsx';
import DescriptionOnPaper from './DescriptionOnPaper.jsx';
import CoverImageField from './CoverImageField.jsx';
import { CopyMark } from './marks/CopyMark.jsx';
import { SHARING as W, COVER_LEFT } from '../../copy/sharing.js'; import { gatherAfter, shareAfter } from '../../store/lineAfter.js';
import { SUMMARY_LIMIT, shareErrorWords, SHARE_SETTINGS } from '../../copy/shareSettings.js';
import { publishSettlement, updateGalleryMetadata, shareSettlementUnlisted, stopSharingSettlement } from '../../lib/gallery.js';
import { rotateSettlementUnlistedSlug } from '../../lib/galleryUnlisted.js';
import { updateSharedPage, fetchSharedPageStatus, fetchSharedPagePreview } from '../../lib/sharedPage.js';
import { enterPreview, peekForm, takeForm } from './readerPreview.js';
import { useOpenPreview } from '../settlementDetail/savedPlace.js';
import Ask from './ShareAsk.jsx';
import { wayOf } from './shareWay.js';
import { useHandRailActions } from '../organic/DossierRail.jsx';

export { wayOf };
import { listingFactsFor } from '../../lib/galleryListingFacts.js';
import { validateDossier } from '../../domain/validation/consistency.js';
import { useStore } from '../../store/index.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { switchDrawn, overridesAfterSwitch, secretsSwitchOf } from '../editKit/editKitState.js';
import { t } from '../../copy/index.js'; import { purchasesOpen } from '../../lib/launchGate.js'; import { isOwnGalleryUpload } from '../../lib/imageUpload.js';
import { sharedAddress } from '../../lib/publicAddress.js';
import { sanitizeGalleryHtml } from '../../lib/sanitizeGalleryHtml.js';
import './makerSharing.css';
import { liftedRumorIdsOf, keepRowHides } from '../../domain/display/rumorLift.js';
import { saves as savesService, readRowOverrides } from '../../lib/saves.js';

/** The address a reader opens, for a slug (the share settings' own form), as the page shows it; the copy mark's is `sharedAddress`. @param {string} slug */
export function addressFor(slug) {
  const path = `/gallery?slug=${encodeURIComponent(slug)}`;
  if (typeof window === 'undefined') return path;
  return `${window.location.origin}${path}`;
}

/** The bookmark's lines this page hands (EDIT TABS 6, unit (a)); the bookmark draws each in its box and in its row's menu. */
const SHARE_LINE = 'ms-share';
const STOP_LINE = 'ms-stop';
const PREVIEW_LINE = 'ms-preview';
/** The fields the form keeps as they are typed. */
const FIELDS = ['title', 'summary', 'description', 'imageUrl'];
/** THE FOCUS GOES BACK TO THE BOOKMARK'S LINE that stands in place of the form's old press: the one drawn (the box's, else the
 *  row's menu's), once the bookmark has its lines again (after this render's handing, hence the microtask). @param {string} id */
function focusLine(id) {
  queueMicrotask(() => {
    if (typeof document === 'undefined') return;
    const lines = [document.getElementById(id), document.getElementById(`${id}-row`)].filter(Boolean);
    const shown = lines.find((el) => el.getClientRects().length > 0);
    // the row's list shuts when a line of it is pressed (row 231): the mark goes to what opens it
    const opener = lines[1]?.closest('details')?.querySelector('summary');
    (shown || (opener?.getClientRects().length ? opener : null) || lines[0])?.focus();
  });
}

/**
 * @param {{ saveId: string, save: any, settlement?: any, auth?: any }} props
 */
export default function MakerSharing({ saveId, save, settlement = null, auth = null }) {
  const updateSavedSettlement = useStore((s) => s.updateSavedSettlement);
  // the listing's facts are made from the same inputs the old panel read: the campaign that holds the town, and the saves
  const campaign = useStore((s) => (s.campaigns || []).find((c) => (c.settlementIds || []).map(String).includes(String(saveId))) || null);
  const saves = useStore((s) => s.savedSettlements);
  const way = wayOf(save);
  // AFTER "EXIT PREVIEW" (EDIT PAGE 6, (V4)): the form as the maker left it, every field typed or chosen, letter for letter
  const [back] = useState(() => peekForm(saveId));
  const [choice, setChoice] = useState(/** @type {'public'|'private'} */ (back ? back.choice : (way === 'private' ? 'private' : 'public')));
  // "Hide all secrets" BY THE KIT'S ONE READING (U4-P): the form reads the stored switch, an eye or an entry's old true only
  // through the kit's functions, over the store's row as it stands at this render (an eye pressed in Edit mode, or the kit's
  // last close, shows here with no reload), for the way chosen on the form. Not known: neither drawn, both inert.
  const overrides = save?.gallery_member_overrides;
  const drawn = switchDrawn({ save, overrides, record: settlement, way: choice });
  // while the switch's one update runs, the pressed option is drawn chosen and both options are inert
  const [pending, setPending] = useState(/** @type {boolean | null} */ (null));
  const hideAll = pending !== null ? pending : drawn;
  const [title, setTitle] = useState(back ? back.title : (save?.gallery_title || ''));
  const [summary, setSummary] = useState(back ? back.summary : (save?.gallery_summary || ''));
  const [description, setDescription] = useState(back ? back.description : (save?.gallery_description || ''));
  const [imageUrl, setImageUrl] = useState(back ? back.imageUrl : (save?.gallery_image_url || ''));
  const [kept, setKept] = useState(() => (back ? back.kept : { title, summary, description, imageUrl }));
  // "Let others import a copy" (MEND 2 (I)): the server reads this column as it stands, not from the copy a press takes, so On is
  // held on the form and written by the press alone; a reader is never let in, nor told, before it. Off protects, so it acts at once
  // where the row allows (F2), as every hide does; and a Public press with Off drawn writes it whatever this page last knew (F1).
  const importStands = save?.gallery_importable === true;
  // asked once readers can take a copy; where the row allowed it when this page opened, always, so that its maker can take it back
  const [allowedAtOpen] = useState(importStands);
  const importAsked = purchasesOpen() || allowedAtOpen || importStands;
  const [importable, setImportable] = useState(back && typeof back.importable === 'boolean' ? back.importable : importStands);
  const [importPending, setImportPending] = useState(false);
  // the narrated switch: as the row holds it (kept on the row by its own press; readers see it at the press)
  const [narrated, setNarrated] = useState(save?.gallery_share_narrated === true);
  // a new private link made on this page (the address shown changes to it at once)
  const [newSlug, setNewSlug] = useState(/** @type {string | null} */ (back ? back.newSlug : null));
  // the server's answer: true (up to date), false (changes), null (not known): `shared_page_status`, asked when Sharing opens
  // and once after each write the maker makes on the form; never on a timer, never while typing (U2f)
  const [answer, setAnswer] = useState(/** @type {boolean | null} */ (null));
  // U5-C: the town is shared and the server answers its served copy was taken before the new rules (`pressed` exactly false)
  const [fromBefore, setFromBefore] = useState(false);
  // whether and how the SERVER says it is shared; null while not known. What this device holds may be older (another device's share)
  const [atServer, setAtServer] = useState(/** @type {{ shared: boolean, way: string | null } | null} */ (null));
  const [busy, setBusy] = useState(false);
  const [pressing, setPressing] = useState(false); // the page's own press runs ("Share", "Update shared page")
  const [error, setError] = useState(/** @type {string | null} */ (null));
  // a part that was not saved says so under itself (NEW WORDS 4, row 229): the part's key and the words
  const [unsaved, setUnsaved] = useState(/** @type {Record<string, string>} */ ({}));
  const saved = (/** @type {string[]} */ parts) => setUnsaved((u) => Object.fromEntries(Object.entries(u).filter(([k]) => !parts.includes(k))));
  const formRef = useRef(/** @type {HTMLDivElement | null} */ (null));
  // what the copy mark's press came to, printed beside it for a moment (NEW WORDS 4, rows 201 and 208)
  const [copied, setCopied] = useState(/** @type {'yes'|'no'|null} */ (null));
  // "Preview as reader" (EDIT PAGE 6, (V1)): busy while the server is asked; its answer makes the settlement's page the preview
  const [previewBusy, setPreviewBusy] = useState(false);
  // the question "Stop sharing" or "New link" asks (one at a time), its failure line, and where the focus goes back (U2i)
  const [asking, setAsking] = useState(/** @type {'stop'|'newLink'|null} */ (null));
  const [askFailed, setAskFailed] = useState(/** @type {string | null} */ (null));
  const cancelRef = useRef(/** @type {HTMLButtonElement | null} */ (null));
  const newLinkRef = useRef(/** @type {HTMLButtonElement | null} */ (null));
  const backTo = useRef(/** @type {'stop'|'newLink'|null} */ (null));
  const live = useRef(true);
  useEffect(() => () => { live.current = false; }, []);
  // the form left by "Exit preview" is taken once it stands again, and the focus goes to "Preview as reader"
  useEffect(() => { if (back) { takeForm(saveId); focusLine(PREVIEW_LINE); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // opened, the focus goes to the question's safe press (the Account page's pattern); closed by Cancel or Escape, back to the
  // press it stood in place of
  useEffect(() => {
    if (asking) { cancelRef.current?.focus(); return; }
    const back = backTo.current;
    backTo.current = null;
    if (back === 'stop') focusLine(STOP_LINE);
    else if (back === 'newLink') newLinkRef.current?.focus();
  }, [asking]);
  const openAsk = (/** @type {'stop'|'newLink'} */ kind) => { setAsking(kind); setAskFailed(null); setError(null); };
  const closeAsk = () => {
    if (busy) return; // while a call runs both presses of the question are inert, and Escape with them
    backTo.current = asking;
    setAsking(null); setAskFailed(null);
  };

  const ask = useCallback(async () => {
    const a = await fetchSharedPageStatus(saveId);
    if (!live.current) return;
    setAtServer(a ? { shared: a.shared === true, way: a.way ?? null } : null);
    setAnswer(a && a.shared && typeof a.up_to_date === 'boolean' ? a.up_to_date : null);
    setFromBefore(!!a && a.shared === true && a.pressed === false);
  }, [saveId]);
  useEffect(() => { ask(); }, [ask]);
  const refresh = useCallback(async () => {
    // after any write the old answer is stale: not known until the server answers again
    if (live.current) { setAnswer(null); setFromBefore(false); setAtServer(null); }
    await ask();
  }, [ask]);
  // THE CHRONICLE (CHRONICLE 2): each press told once it has landed
  const gathers = (/** @type {Parameters<typeof gatherAfter>[2]} */ pieces) => gatherAfter(useStore.getState, saveId, pieces);
  const tells = (/** @type {Parameters<typeof shareAfter>[2]} */ act, own = []) => shareAfter(useStore.getState, saveId, act, own);
  const pickImport = async (/** @type {boolean} */ on) => {
    if (importPending) return;
    setImportable(on);
    if (on || !importStands) return;
    setImportPending(true); setError(null);
    try {
      await updateGalleryMetadata(saveId, { importable: false });
      try { updateSavedSettlement?.(saveId, { gallery_importable: false }); } catch { /* non-fatal */ }
      gathers((m) => m.switchPiece('import', true, false));
      if (live.current) setImportPending(false);
      await refresh();
    } catch (e) {
      if (live.current) { setImportPending(false); setImportable(true); }
      setError(shareErrorWords(e, SHARE_SETTINGS.saveFailed, settlement?._seed));
    }
  };

  /** Keep what is typed on the row (it reaches readers only at the press). */
  const keepFields = async (over = {}) => {
    const now = { title, summary, description, imageUrl, ...over };
    if (now.title === kept.title && now.summary === kept.summary && now.description === kept.description && now.imageUrl === kept.imageUrl) return;
    try {
      const patch = await updateGalleryMetadata(saveId, now);
      gathers((m) => m.fieldPieces(kept, now));
      setKept(now);
      saved(FIELDS);
      try {
        updateSavedSettlement?.(saveId, {
          gallery_title: patch.gallery_title ?? null, gallery_summary: patch.gallery_summary ?? null,
          gallery_description: patch.gallery_description ?? null, gallery_image_url: patch.gallery_image_url ?? null,
        });
      } catch { /* non-fatal */ }
      await refresh();
    } catch (e) {
      const words = shareErrorWords(e, SHARE_SETTINGS.saveFailed, settlement?._seed);
      // a limit is its own part's; anything else is said under each part that holds words the row does not
      const parts = words === SHARE_SETTINGS.summaryTooLong ? ['summary'] : words === SHARE_SETTINGS.descriptionTooLong ? ['description']
        : FIELDS.filter((k) => now[k] !== kept[k]);
      setUnsaved((u) => ({ ...u, ...Object.fromEntries(parts.map((k) => [k, words])) }));
    }
  };

  /** "Hide all secrets": a press of either option is ONE update of the row (the switch, and the overrides the kit gives after
   *  it where they change), kept at once and reaching readers at the press (Y-5). Nothing is laid in the store before the call
   *  resolves; a refusal lays nothing and the drawing is the kit's reading again. */
  const pickHideAll = async (/** @type {boolean} */ yes) => {
    if (pending !== null || drawn === null) return;
    const next = overridesAfterSwitch(overrides, yes);
    const overridesGo = next !== overrides;
    if (secretsSwitchOf(save) === yes && !overridesGo) return;
    setPending(yes); setError(null); saved(['hide']);
    // R in L1c's order (the chair's ruling, R1): Yes that takes shown rumours back SAVES FIRST, its stamp composed from the next
    // overrides; then the switch's one update of the row; then the press where the town is shared. A save refused writes
    // nothing: the switch still draws No, and its error line stands.
    const takesBack = yes && overridesGo && liftedRumorIdsOf(overrides).size > 0;
    try {
      // READER 2 (b): with no record to save, the rumours are never taken back in the overrides alone; nothing is written
      if (takesBack && !settlement) throw new Error('no record to save');
      // L1e: where the overrides are written, the row is read as it stands and the hides this page did not open are kept
      const row = overridesGo ? await readRowOverrides(saveId) : undefined;
      const kept = row === undefined ? next : keepRowHides(row, overrides, next);
      if (takesBack) await savesService.update(saveId, { settlement, memberOverrides: kept });
      const patch = await updateGalleryMetadata(saveId, overridesGo ? { shareDm: !yes, memberOverrides: kept } : { shareDm: !yes });
      try {
        updateSavedSettlement?.(saveId, overridesGo
          ? { gallery_share_dm: patch.gallery_share_dm, gallery_member_overrides: patch.gallery_member_overrides }
          : { gallery_share_dm: patch.gallery_share_dm });
      } catch { /* non-fatal */ }
      gathers((m) => m.hideAllPressed(settlement, drawn, yes, { overrides, hideAll: secretsSwitchOf(save) }, { overrides: overridesGo ? patch.gallery_member_overrides : overrides, hideAll: yes }, choice));
      if (takesBack && way !== 'none') await updateSharedPage(saveId);
      if (live.current) setPending(null);
      await refresh();
    } catch (e) {
      if (live.current) setPending(null);
      setUnsaved((u) => ({ ...u, hide: shareErrorWords(e, SHARE_SETTINGS.saveFailed, settlement?._seed) }));
    }
  };

  /** The narrated switch's own press: writes `shareNarrated` alone (the press never writes it: G-P10). */
  const pickNarrated = async (on) => {
    if (on === narrated) return;
    setNarrated(on); setError(null); saved(['narrated']);
    try {
      await updateGalleryMetadata(saveId, { shareNarrated: on });
      try { updateSavedSettlement?.(saveId, { gallery_share_narrated: on }); } catch { /* non-fatal */ }
      gathers((m) => m.switchPiece('narration', narrated, on));
      await refresh();
    } catch (e) {
      setNarrated(!on);
      setUnsaved((u) => ({ ...u, narrated: shareErrorWords(e, SHARE_SETTINGS.saveFailed, settlement?._seed) }));
    }
  };

  /** "New link", its question's act: a new private address; every old copy stops working. It does not press and writes
   *  nothing else. A failure keeps the question open with its own line. */
  const rotate = async () => {
    setBusy(true); setError(null); setAskFailed(null);
    try {
      const fresh = await rotateSettlementUnlistedSlug(saveId);
      setNewSlug(fresh); usedTool('sharing', 'new_link');
      try { updateSavedSettlement?.(saveId, { unlisted_slug: fresh }); } catch { /* non-fatal */ }
      tells({ act: 'again', of: 'share' });
      backTo.current = 'newLink';
      setAsking(null);
      await refresh();
    } catch (e) {
      setAskFailed(shareErrorWords(e, W.newLinkFailed, settlement?._seed)); usedTool('shared_page', 'failed');
    } finally {
      if (live.current) setBusy(false);
    }
  };

  /** After the press the page goes back to its head, where the answer and the address stand (row 229). */
  const toHead = () => queueMicrotask(() => formRef.current?.scrollIntoView?.({ block: 'start' }));
  const press = async () => {
    setPressing(true);
    const began = Date.now(); setAtServer(null); // what the server said is stale from here on
    setBusy(true); setError(null);
    try {
      // FAIL CLOSED (the chair's ruling of 19:09 UTC, 10 (a)): a first public share with no record handed to the form
      // writes nothing, shares nothing and presses nothing
      if (choice === 'public' && way !== 'public' && !settlement) {
        setError(way === 'none' ? SHARE_SETTINGS.shareFailed : W.notPublic); endedAction('share', 'refused', { reason: 'other' });
        return;
      }
      if (choice === 'public' && way !== 'public') {
        const { blocking } = validateDossier(settlement);
        if (blocking.length > 0) {
          setError(t(way === 'none' ? 'errors.publishBlocked' : 'errors.publicBlocked')); endedAction('share', 'refused', { reason: 'faults_found' });
          return;
        }
      }
      // G-P10: THE PRESS OPENS NOTHING. Its row write carries the typed Sharing fields and the listing's facts: no eye, no
      // hide, no switch. E10: the facts are made from the generated record and the realm's public state alone.
      const facts = listingFactsFor({ settlement, saveId, tags: save?.gallery_tags, campaign, saves });
      const importOff = choice === 'public' && !importable; // what closes goes first, what opens after the press
      const patch = await updateGalleryMetadata(saveId, { title, summary, description, imageUrl, ...facts, ...(importOff ? { importable: false } : null) });
      if (importOff) try { updateSavedSettlement?.(saveId, { gallery_importable: false }); } catch { /* non-fatal */ }
      const typed = title !== kept.title || summary !== kept.summary || description !== kept.description || imageUrl !== kept.imageUrl;
      gathers((m) => ({ ...m.fieldPieces(kept, { title, summary, description, imageUrl }), ...(importOff && importStands ? m.switchPiece('import', true, false) : {}) }));
      setKept({ title, summary, description, imageUrl });
      saved(FIELDS);
      try {
        updateSavedSettlement?.(saveId, {
          gallery_title: patch.gallery_title ?? null, gallery_summary: patch.gallery_summary ?? null,
          gallery_description: patch.gallery_description ?? null, gallery_image_url: patch.gallery_image_url ?? null,
        });
      } catch { /* non-fatal */ }
      // R5: the press to the private way saves first with no rumour stamped (lib/saves.js reads `privateLink`), then moves the
      // row; a refused save refuses the press, and the page says its shared page is out of date (its existing words)
      if (choice === 'private' && way !== 'private' && settlement && liftedRumorIdsOf(overrides).size) {
        try { await savesService.update(saveId, { settlement, privateLink: true }); } catch (e) { endedAction('share', 'failed', { reason: sendReason(e) });
          if (way === 'none') setError(shareErrorWords(e, SHARE_SETTINGS.shareFailed, settlement?._seed));
          else if (live.current) { setAnswer(false); setFromBefore(false); }
          return;
        }
      }
      if (choice === 'public' && way !== 'public') {
        const slug = await publishSettlement(saveId);
        try { updateSavedSettlement?.(saveId, { is_public: true, public_slug: slug, visibility: 'public', unlisted_slug: null }); } catch { /* non-fatal */ }
      } else if (choice === 'private' && way !== 'private') {
        const slug = await shareSettlementUnlisted(saveId);
        try { updateSavedSettlement?.(saveId, { is_public: false, visibility: 'unlisted', unlisted_slug: slug }); } catch { /* non-fatal */ }
      }
      if (choice !== way) tells(way === 'none' ? { act: 'add', of: 'share', how: choice } : { act: 'change', of: 'way', was: W[way], name: W[choice] });
      await updateSharedPage(saveId);
      // a press that changes nothing readers are sent is no change
      if (choice === way && (answer !== true || typed)) tells({ act: 'change', of: 'share' });
      if (choice === 'public' && importable && !importStands) {
        await updateGalleryMetadata(saveId, { importable: true });
        try { updateSavedSettlement?.(saveId, { gallery_importable: true }); } catch { /* non-fatal */ }
        gathers((m) => m.switchPiece('import', false, true));
      }
      endedAction('share', 'done', { ms: Date.now() - began }); usedTool('sharing', choice === way ? 'updated' : choice === 'public' ? 'public_link' : 'private_link'); await refresh();
    } catch (e) {
      endedAction('share', 'failed', { reason: sendReason(e), ms: Date.now() - began }); setError(shareErrorWords(e, way === 'none' ? SHARE_SETTINGS.shareFailed : W.updateFailed, settlement?._seed));
    } finally {
      if (live.current) { setBusy(false); setPressing(false); toHead(); }
    }
  };

  /** "Stop sharing", its question's act. A failure keeps the question open with its own line. */
  const stop = async () => {
    setBusy(true); setError(null); setAskFailed(null);
    try {
      const coverLeft = await stopSharingSettlement(saveId);
      if (coverLeft === true) { // its cover left with it (MEND 1 (I))
        if (live.current) { setImageUrl(''); setKept((k) => ({ ...k, imageUrl: '' })); }
        try { updateSavedSettlement?.(saveId, { gallery_image_url: null }); } catch { /* non-fatal */ }
      }
      try { updateSavedSettlement?.(saveId, { is_public: false, visibility: 'public', unlisted_slug: null }); } catch { /* non-fatal */ }
      tells({ act: 'remove', of: 'share' }, coverLeft === true ? COVER_LEFT : []);
      setAsking(null); usedTool('sharing', 'stopped');
      await refresh();
    } catch (e) {
      setAskFailed(shareErrorWords(e, SHARE_SETTINGS.stopFailed, settlement?._seed)); usedTool('shared_page', 'failed');
    } finally {
      if (live.current) setBusy(false);
    }
  };

  /** Asks the server what a reader on the way chosen would be sent if the maker pressed now (EDIT PAGE 6, (V1)). Its answer
   *  becomes the settlement's own page, at the preview address (pushed, so Back leaves it); no answer, the form stays. */
  const showPreview = useOpenPreview();
  const openPreview = async () => {
    if (previewBusy) return;
    setPreviewBusy(true); setError(null);
    const pw = choice === 'private' ? 'link' : 'gallery';
    const dossier = await fetchSharedPagePreview(saveId, pw);
    if (!live.current) return;
    setPreviewBusy(false);
    if (!dossier) { setError(W.previewFailed); return; } // (V9) 3: the press's own error, cleared at the next press
    enterPreview({ saveId, way: pw, dossier, form: { choice, title, summary, description, imageUrl, kept, newSlug, importable } });
    showPreview(saveId, 'preview');
  };

  // the Description is kept a moment after the maker stops typing (its editor has no blur of its own to read)
  useEffect(() => {
    if (description === kept.description) return undefined;
    const id = setTimeout(() => { keepFields(); }, 900);
    return () => clearTimeout(id);
  }, [description]); // eslint-disable-line react-hooks/exhaustive-deps

  // THE PAGE'S ACTIONS, HANDED TO THE BOOKMARK (EDIT TABS 6, unit (a)): the one that commits first, the one that leaves last; their
  // words, states and handlers as they stood on the form's own row of presses, which is gone. The handlers are read when pressed.
  const stands = !!auth?.user && !!saveId;
  const phone = useIsMobile(601); // PHONE VIEW 1: at a phone's width (`max-width: 600px`) the page is read: what is chosen, as words
  // S (the owner's words of 2026-12-21, "So remove the rumors and news section from share"): the lift's rows and their press
  // stand on the maker's own Rumours tab in Edit (RumorsTab.jsx :: LiftEyes; hooks/useRumorLiftPress.js), not here.
  const onPrivateNow = choice === 'private';
  const latest = useRef({ press, openAsk, openPreview });
  useLayoutEffect(() => { latest.current = { press, openAsk, openPreview }; });
  const acts = useMemo(() => (stands ? [
    // a share is ended at every width (the chair's ruling of 07:51 UTC: what takes back what others see stays); it is begun and updated above a phone's width
    ...(phone ? [] : [{ id: SHARE_LINE, words: pressing ? (way === 'none' ? W.sharing : W.updating) : (way === 'none' ? W.share : W.update), onAction: () => latest.current.press(), busy, disabled: !onPrivateNow && hideAll === null }]),
    ...(way !== 'none' && asking !== 'stop' ? [{ id: STOP_LINE, words: W.stop, onAction: () => latest.current.openAsk('stop'), disabled: busy }] : []),
    { id: PREVIEW_LINE, words: previewBusy ? W.opening : W.preview, onAction: () => latest.current.openPreview(), busy: previewBusy },
  ] : null), [stands, phone, way, busy, pressing, onPrivateNow, hideAll, asking, previewBusy]);
  useHandRailActions(acts);

  if (!stands) return null;

  const linkSlug = newSlug || save?.unlisted_slug || null;
  const slug = choice === 'public' ? (way === 'public' ? save.public_slug : null) : (way === 'private' ? linkSlug : null);
  const onPrivate = choice === 'private';
  // the narration, by the old panel's own test (ShareToGallery.jsx :: hasNarrative); `eyesOnly`: Off stands only because an eye is open
  const aiData = (saves || []).find((x) => x.id === saveId)?.aiData || null;
  const hasNarrative = !!aiData?.aiSettlement || aiData?.narrativeMode === 'narrated';
  const eyesOnly = pending === null && secretsSwitchOf(save) === true;
  // each line only where true: with the switch's value not known on Public, no narrated-on line is drawn
  const narratedLine = !narrated ? W.narratedOff
    : onPrivate || hideAll === true ? W.narratedOnWithheld
      : hideAll === false ? (eyesOnly ? W.narratedOnEyes : W.narratedOnOpen) : null;
  const address = slug ? addressFor(slug) : null;
  const copy = () => {
    if (!address) return;
    const say = (/** @type {'yes'|'no'} */ how) => { usedTool('shared_page', how === 'yes' ? 'maker_copied' : 'failed');
      if (!live.current) return;
      setCopied(how);
      if (how === 'yes') setTimeout(() => { if (live.current) setCopied((c) => (c === 'yes' ? null : c)); }, 2000);
    };
    if (typeof navigator === 'undefined' || !navigator.clipboard) { say('no'); return; }
    navigator.clipboard.writeText(sharedAddress(/** @type {string} */ (slug))).then(() => say('yes')).catch(() => say('no'));
  };
  const copyWord = copied === 'yes' ? <span className="ms-hint" role="status" data-sharing-copied="">{W.copied}</span>
    : copied === 'no' ? <span className="ms-error" role="alert" data-sharing-copied="">{W.copyFailed}</span> : null;

  const typedNotKept = title !== kept.title || summary !== kept.summary || description !== kept.description || imageUrl !== kept.imageUrl
    || (choice === 'public' && importable !== importStands);
  const current = way === 'none' || answer === null ? null : ((typedNotKept || choice !== way) ? false : answer);
  // another way chosen closes an open question (its press may no longer stand); nothing is called
  const pickWay = (/** @type {'public'|'private'} */ c) => {
    if (c !== choice && !busy) { setAsking(null); setAskFailed(null); }
    setChoice(c);
  };
  const notSaved = (/** @type {string} */ key) => (unsaved[key] ? <span className="ms-error" role="alert" data-sharing-unsaved={key}>{unsaved[key]}</span> : null);
  const askProps = { busy, failed: askFailed, onCancel: closeAsk, cancelRef };
  // U4-B: each part the form draws under a label of its own names itself to the bookmark's "Jump to" list (the list reads the
  // parts the page prints: organic/SectionList.jsx :: partsIn); a part folded away on Private carries no address. THE LABEL
  // CARRIES IT (EDIT PAGE 5): a pick takes the focus to the part's label as a tab's pick takes it to the section's head.
  const part = (/** @type {string} */ key, /** @type {string} */ words, drawn = true) => (drawn ? { id: `ms-part-${key}`, 'data-lk-mark': words } : {});
  // a group's label keeps the id its group is named by, and carries the group's mark beside it
  const head = (/** @type {string} */ id, /** @type {string} */ words) => ({ id, 'data-lk-mark': words });
  const wayNote = way === 'private' && choice === 'public' ? W.toPublicNote : (way === 'public' && choice === 'private' ? W.toLinkNote : null);

  // THE SWITCH'S LINE, each where it is true (NEW WORDS 4, rows 199, 200, 217, 227): a private link's own; Off pressed; Off standing
  // only because the eye of a secret or a rumour is open (the stored switch still On); else On's
  const switchLine = onPrivate ? W.privateWithholds
    : hideAll === false ? (eyesOnly ? W.hideAllEyesLine : phone ? W.hideAllOffLinePhone : W.hideAllOffLine)
      : phone && hideAll === true ? W.hideAllLinePhone : W.hideAllLine;
  // "NOT SHARED" (rows 196 and 207; the chair's condition (a)): where this settlement's own record holds no share and the server has
  // not answered that there is one, and wherever the server answers that it is not shared; a read that failed changes nothing
  const notShared = atServer ? !atServer.shared : way === 'none';

  // what ending the share takes: a private link for good, and the file of an uploaded cover
  const coverGoes = isOwnGalleryUpload(kept.imageUrl);
  const stopNote = way === 'private' ? (coverGoes ? W.stopLinkCoverNote : W.stopLinkNote) : (coverGoes ? W.stopCoverNote : W.stopNote);

  // PHONE VIEW 1, AT A PHONE'S WIDTH: the page as it reads, each label with what is chosen under it in the values' own words and
  // every line the form prints beside it; no switch and no field
  if (phone) {
    // the Description's own paragraphs, cleaned as a reader's page cleans them (NEW WORDS 4, row 205)
    const words = sanitizeGalleryHtml(description);
    // a settlement nobody can see says so and no more (NEW WORDS 4, row 196): what the form would begin with is not what stands
    if (notShared || way === 'none') {
      return (
        <div className="ms-form" data-sharing-form="" data-sharing-read="">
          {notShared && <p className="ms-status" role="status">{W.notSharedPhone}</p>}
          {atServer?.shared && atServer.way && (
            <div className="ms-group">
              <span className="ms-label" {...head('ms-who', W.whoCanSee)}>{W.whoCanSee}</span>
              <div className="ms-value">{atServer.way === 'gallery' ? W.public : W.private}</div>
              <p className="ms-hint">{atServer.way === 'gallery' ? W.publicHint : W.privateHint}</p>
            </div>
          )}
          {error && <p className="ms-error" role="alert">{error}</p>}
          {way !== 'none' && asking === 'stop' && (
            <Ask kind="stop" question={W.stopQuestion} note={stopNote} actWords={W.stop} onAct={stop} {...askProps} />
          )}
        </div>
      );
    }
    const value = (/** @type {string|null} */ v) => (v ? <div className="ms-value">{v}</div> : null);
    return (
      <div className="ms-form" data-sharing-form="" data-sharing-read="">
        {current !== null && <p className="ms-status" role="status">{current ? W.upToDate : (fromBefore ? W.fromBeforePrivate : W.changesPhone)}</p>}
        {error && <p className="ms-error" role="alert">{error}</p>}
        {way !== 'none' && asking === 'stop' && (
          <Ask kind="stop" question={W.stopQuestion} note={stopNote} actWords={W.stop} onAct={stop} {...askProps} />
        )}
        <div className="ms-group">
          <span className="ms-label" {...head('ms-who', W.whoCanSee)}>{W.whoCanSee}</span>
          {value(onPrivate ? W.private : W.public)}
          <p className="ms-hint">{choice === 'public' ? W.publicHint : W.privateHint}</p>
          {wayNote && <p className="ms-hint ms-note" data-sharing-way-note="">{wayNote}</p>}
          <p className="ms-hint" data-sharing-chronicle="">{choice === 'public' ? W.publicYouLine : W.privateYouLine}</p>
          {address && (
            <div className="ms-address">
              <span className="ms-address__text" title={address}>{address}</span>
              <Button variant="ghost" size="sm" className="ms-copy" onClick={copy} aria-label={W.copyLink} title={W.copyLink}>
                <CopyMark />
              </Button>
              {copyWord}
            </div>
          )}
          {address && onPrivate && <p className="ms-hint" data-sharing-link-caption="">{W.linkCaption}</p>}
        </div>
        <div className="ms-group">
          <span className="ms-label" {...head('ms-hide', W.hideAll)}>{W.hideAll}</span>
          {value(onPrivate || hideAll === true ? W.yes : (hideAll === false ? W.no : null))}
          <p className="ms-hint" data-sharing-switch-line="">{switchLine}</p>
          <p className="ms-hint" data-sharing-hiding="">{t('gallery.hidingIsNotProtection')}</p>
        </div>
        {choice === 'public' && importAsked && (
          <div className="ms-group">
            <span className="ms-label" {...head('ms-import', W.allowImport)}>{W.allowImport}</span>
            {value(importable ? W.yes : W.no)}
            <p className="ms-hint" data-sharing-import-line="">{W.allowImportLine}</p>
          </div>
        )}
        {hasNarrative && (
          <div className="ms-group">
            <span className="ms-label" {...head('ms-narrated', W.narrated)}>{W.narrated}</span>
            {value(narrated ? W.yes : W.no)}
            {narratedLine && <p className="ms-hint" data-sharing-narrated-line="">{narratedLine}</p>}
          </div>
        )}
        {choice === 'public' && (
          <>
            <div className="ms-field"><span className="ms-label" {...part('title', W.galleryTitle)}>{W.galleryTitle}</span>{value(title || settlement?.name || null)}</div>
            {summary && <div className="ms-field"><span className="ms-label" {...part('summary', W.summary)}>{W.summary}</span>{value(summary)}</div>}
            {words.replace(/<[^>]*>|&nbsp;|\s/g, '') && <div className="ms-field"><span className="ms-label" {...part('description', W.description)}>{W.description}</span><div className="ms-value" dangerouslySetInnerHTML={{ __html: words }} /></div>}
          </>
        )}
      </div>
    );
  }

  return (
    <div className="ms-form" data-sharing-form="" ref={formRef}>
      {notShared && <p className="ms-status" role="status">{W.notShared}</p>}
      {current !== null && <p className="ms-status" role="status">{current ? W.upToDate : (fromBefore ? (onPrivate ? W.fromBeforePrivate : W.fromBeforePublic) : W.changes)}</p>}
      {error && <p className="ms-error" role="alert">{error}</p>}
      {way !== 'none' && asking === 'stop' && (
        <Ask kind="stop" question={W.stopQuestion} note={stopNote} actWords={W.stop} onAct={stop} {...askProps} />
      )}
      <div className="ms-group" role="group" aria-labelledby="ms-who">
        <span className="ms-label" {...head('ms-who', W.whoCanSee)}>{W.whoCanSee}</span>
        <div data-blot-set className="ms-picks">
          <Button variant="secondary" size="sm" aria-pressed={choice === 'public'} onClick={() => pickWay('public')}>{W.public}</Button>
          <Button variant="secondary" size="sm" aria-pressed={choice === 'private'} onClick={() => pickWay('private')}>{W.private}</Button>
        </div>
        <p className="ms-hint">{choice === 'public' ? W.publicHint : W.privateHint}</p>
        {wayNote && <p className="ms-hint ms-note" data-sharing-way-note="">{wayNote}</p>}
        {/* the line of privacy, each way's own */}
        <p className="ms-hint" data-sharing-chronicle="">{choice === 'public' ? W.publicYouLine : W.privateYouLine}</p>
        {address && (
          <div className="ms-address">
            <span className="ms-address__text" title={address}>{address}</span>
            <Button variant="ghost" size="sm" className="ms-copy" onClick={copy} aria-label={W.copyLink} title={W.copyLink}>
              <CopyMark />
            </Button>
            {copyWord}
            {onPrivate && asking !== 'newLink' && (
              <Button ref={newLinkRef} variant="ghost" size="sm" onClick={() => openAsk('newLink')} disabled={busy}>{W.newLink}</Button>
            )}
            {onPrivate && asking === 'newLink' && (
              <Ask kind="newLink" question={W.newLinkQuestion} note={W.newLinkNote} actWords={W.newLink} onAct={rotate} {...askProps} />
            )}
          </div>
        )}
        {address && onPrivate && <p className="ms-hint" data-sharing-link-caption="">{W.linkCaption}</p>}
      </div>

      <div className="ms-group" role="group" aria-labelledby="ms-hide">
        <span className="ms-label" {...head('ms-hide', W.hideAll)}>{W.hideAll}</span>
        <div data-blot-set className="ms-picks">
          <Button variant="secondary" size="sm" aria-pressed={onPrivate || hideAll === true} disabled={!onPrivate && (hideAll === null || pending !== null)} onClick={() => { if (!onPrivate) pickHideAll(true); }}>{W.yes}</Button>
          <Button variant="secondary" size="sm" aria-pressed={!onPrivate && hideAll === false} disabled={onPrivate || hideAll === null || pending !== null} onClick={() => { if (!onPrivate) pickHideAll(false); }}>{W.no}</Button>
        </div>
        {/* P1: on Private the players' page is made from the town's public form alone, so the pair is fixed on Yes and says
            what the link withholds; choosing Private writes nothing, and the row's switch shows again on Public */}
        <p className="ms-hint" data-sharing-switch-line="">{switchLine}</p>
        <p className="ms-hint" data-sharing-hiding="">{t('gallery.hidingIsNotProtection')}</p>
        {notSaved('hide')}
      </div>

      {/* whether a reader may take a copy: asked once readers can take one */}
      {choice === 'public' && importAsked && (
        <div className="ms-group" role="group" aria-labelledby="ms-import">
          <span className="ms-label" {...head('ms-import', W.allowImport)}>{W.allowImport}</span>
          <p className="ms-hint" data-sharing-import-line="">{W.allowImportLine}</p>
          <div data-blot-set className="ms-picks">
            <Button variant="secondary" size="sm" aria-label={`${W.allowImport}: ${W.yes}`} aria-pressed={importable} disabled={importPending || busy} onClick={() => pickImport(true)}>{W.yes}</Button>
            <Button variant="secondary" size="sm" aria-label={`${W.allowImport}: ${W.no}`} aria-pressed={!importable} disabled={importPending || busy} onClick={() => pickImport(false)}>{W.no}</Button>
          </div>
        </div>
      )}

      {hasNarrative && (
        <div className="ms-group" role="group" aria-labelledby="ms-narrated">
          <span className="ms-label" {...head('ms-narrated', W.narrated)}>{W.narrated}</span>
          <div data-blot-set className="ms-picks">
            <Button variant="secondary" size="sm" aria-pressed={narrated} onClick={() => pickNarrated(true)}>{W.yes}</Button>
            <Button variant="secondary" size="sm" aria-pressed={!narrated} onClick={() => pickNarrated(false)}>{W.no}</Button>
          </div>
          {narratedLine && <p className="ms-hint" data-sharing-narrated-line="">{narratedLine}</p>}
          {notSaved('narrated')}
        </div>
      )}

      <div className="ms-public" hidden={choice !== 'public'}>
        {/* the title of its Gallery page alone: a private link's page prints the settlement's own name */}
        <label className="ms-field" htmlFor="ms-title">
          <span className="ms-label" {...part('title', W.galleryTitle, choice === 'public')}>{W.galleryTitle}</span>
          <span className="ms-hint" data-sharing-note="title">{SHARE_SETTINGS.galleryTitleNote}</span>
          <input id="ms-title" className="ms-input" aria-label={W.galleryTitle} value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} onBlur={() => keepFields()}
            placeholder={settlement?.name || ''} />
          {notSaved('title')}
        </label>
        <label className="ms-field" htmlFor="ms-summary">
          <span className="ms-label" {...part('summary', W.summary, choice === 'public')}>{W.summary}</span>
          <span className="ms-hint" data-sharing-note="summary">{SHARE_SETTINGS.summaryNote}</span>
          <textarea id="ms-summary" className="ms-input ms-summary" aria-label={W.summary} rows={2} value={summary} maxLength={SUMMARY_LIMIT}
            onChange={(e) => setSummary(Array.from(e.target.value).slice(0, SUMMARY_LIMIT).join(''))} onBlur={() => keepFields()} />
          <span className="ms-count" data-sharing-summary-count="">{Array.from(summary).length} / {SUMMARY_LIMIT}</span>
          {notSaved('summary')}
        </label>
        <div className="ms-field">
          <span className="ms-label" {...part('description', W.description, choice === 'public')}>{W.description}</span>
          <DescriptionOnPaper value={description} onChange={setDescription} />
          {notSaved('description')}
        </div>
        <div className="ms-field">
          <span className="ms-label" {...part('cover', W.cover, choice === 'public')}>{W.cover}</span>
          <CoverImageField value={imageUrl} onChange={(v) => { setImageUrl(v); keepFields({ imageUrl: v }); }} ownerId={auth?.user?.id} settlementId={saveId}
            alt={settlement?.name || ''} />
          {notSaved('imageUrl')}
        </div>
      </div>

    </div>
  );
}

