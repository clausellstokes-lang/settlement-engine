/**
 * MakerSharing.jsx: THE COMMUNITY TAB'S "Sharing" ON THE MAKER'S OWN PAGE (EDIT PAGE 1, unit U2; the owner's design, EDIT MODE 1's
 * start file, points (6) and (7); the drawings `b-sharing-2103-desk.jpg`, `b-unshared-*.jpg`, `phone-sharing*.jpg`,
 * `phone-never-shared-*.jpg`).
 *
 * Top to bottom: "Who can see this" over Public and Private (the chosen one the black blot; Public on a town never shared, the
 * current way on a shared one) and the chosen one's hint; once shared, the chosen way's own address with a copy mark; "Hide all
 * secrets", Yes and No, with its line; the title ("Gallery title" on Public, "Title" on Private); under Public only the Summary,
 * the Description and the cover image (folded away on Private, nothing typed lost); once shared, the status line; then the gold
 * press, "Share" until the first share, then "Update shared page" with "Stop sharing" beside it.
 *
 * NOTHING REACHES A READER BEFORE THE PRESS (225; Y-2 point 2, Y-5, Y-7 point 6). What the maker types and the switch are kept on
 * the row as they are set and reach readers only at the press (225 serves the shared copy, which only the press writes). The press
 * writes the typed Sharing fields alone (G-P10: THE PRESS OPENS NOTHING: it writes no eye, no hide and no switch; the frozen
 * page's mode is the server's to write away inside its press), makes the share where the chosen way is not yet the way it is shared
 * (`publish_settlement` or `share_settlement_unlisted`), then presses (`update_shared_page`). "Stop sharing" acts at once
 * (`stop_sharing_settlement`), with no press.
 *
 * THE STATUS (G-P5; the chair's Z-3 point 3): the server's answer alone, "up to date" exactly when a press now would change
 * nothing readers are sent. While the answer is not known, neither sentence shows; the server's read does not stand yet, so
 * none shows. Once it stands, a field typed and not yet kept, or another way chosen, reads as a change whatever it says. NO CANON BEFORE SHARING (point (7)): the check stays in ShareToGallery.jsx, unused here.
 *
 * THE MAKER ALONE (G-P4): drawn only on the maker's own saved town for a signed-in maker (MakerCommunity.jsx :: makerSharingStands).
 * No browser storage is read or written (G-P9).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import Button from '../primitives/Button.jsx';
import GalleryDescriptionEditor from '../GalleryDescriptionEditor.jsx';
import CoverImageField from './CoverImageField.jsx';
import { CopyMark } from './marks/CopyMark.jsx';
import { SHARING as W } from '../../copy/sharing.js';
import { SUMMARY_LIMIT, shareErrorWords, SHARE_SETTINGS } from '../../copy/shareSettings.js';
import { publishSettlement, updateGalleryMetadata, shareSettlementUnlisted, stopSharingSettlement } from '../../lib/gallery.js';
import { updateSharedPage } from '../../lib/sharedPage.js';
import { listingFactsFor } from '../../lib/galleryListingFacts.js';
import { validateDossier } from '../../domain/validation/consistency.js';
import { useStore } from '../../store/index.js';
import { t } from '../../copy/index.js';
import './makerSharing.css';

/** The address a reader opens, for a slug (the share settings' own form). @param {string} slug */
export function addressFor(slug) {
  const path = `/gallery?slug=${encodeURIComponent(slug)}`;
  if (typeof window === 'undefined') return path;
  return `${window.location.origin}${path}`;
}

/**
 * The way a saved row is shared: 'public', 'private' or 'none' (one way at a time, 222).
 * @param {any} save
 */
export function wayOf(save) {
  if (save?.is_public === true && save?.public_slug) return 'public';
  if (save?.unlisted_slug) return 'private';
  return 'none';
}

/**
 * The secrets switch as the row holds it: true for Yes (secrets withheld), false for No, null where the row's value is not
 * known (the form then shows neither choice black and its press is inert; "Yes" is never shown on a guess).
 * The library's list read selects `gallery_share_dm` (lib/saves.js); 026 gives the column `not null default false`.
 * @param {any} save
 * @returns {boolean | null}
 */
export function switchOf(save) {
  return typeof save?.gallery_share_dm === 'boolean' ? !save.gallery_share_dm : null;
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
  const [choice, setChoice] = useState(/** @type {'public'|'private'} */ (way === 'private' ? 'private' : 'public'));
  const [hideAll, setHideAll] = useState(() => switchOf(save));
  // the switch shows what the row holds, whenever the row changes
  const held = switchOf(save);
  const [heldSeen, setHeldSeen] = useState(held);
  if (held !== heldSeen) { setHeldSeen(held); setHideAll(held); }
  const [title, setTitle] = useState(save?.gallery_title || '');
  const [summary, setSummary] = useState(save?.gallery_summary || '');
  const [description, setDescription] = useState(save?.gallery_description || '');
  const [imageUrl, setImageUrl] = useState(save?.gallery_image_url || '');
  const [kept, setKept] = useState(() => ({ title, summary, description, imageUrl }));
  // the server's answer: true (up to date), false (changes), null (not known). No read gives it yet (Z-3 point 3).
  const [answer, setAnswer] = useState(/** @type {boolean | null} */ (null));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(/** @type {string | null} */ (null));
  const [copied, setCopied] = useState(false);
  const live = useRef(true);
  useEffect(() => () => { live.current = false; }, []);

  const refresh = useCallback(async () => {
    // after any write the old answer is stale: not known until the server's read gives it again
    if (live.current) setAnswer(null);
  }, []);

  /** Keep what is typed on the row (it reaches readers only at the press). */
  const keepFields = async (over = {}) => {
    const now = { title, summary, description, imageUrl, ...over };
    if (now.title === kept.title && now.summary === kept.summary && now.description === kept.description && now.imageUrl === kept.imageUrl) return;
    try {
      const patch = await updateGalleryMetadata(saveId, now);
      setKept(now);
      try {
        updateSavedSettlement?.(saveId, {
          gallery_title: patch.gallery_title ?? null, gallery_summary: patch.gallery_summary ?? null,
          gallery_description: patch.gallery_description ?? null, gallery_image_url: patch.gallery_image_url ?? null,
        });
      } catch { /* non-fatal */ }
      await refresh();
    } catch (e) {
      setError(shareErrorWords(e, SHARE_SETTINGS.saveFailed));
    }
  };

  /** "Hide all secrets": kept on the row at once, reaching readers at the press (Y-5). */
  const pickHideAll = async (yes) => {
    if (yes === hideAll) return;
    const before = hideAll;
    setHideAll(yes); setError(null);
    try {
      await updateGalleryMetadata(saveId, { shareDm: !yes });
      try { updateSavedSettlement?.(saveId, { gallery_share_dm: !yes }); } catch { /* non-fatal */ }
      await refresh();
    } catch (e) {
      setHideAll(before);
      setError(shareErrorWords(e, SHARE_SETTINGS.saveFailed));
    }
  };

  const press = async () => {
    setBusy(true); setError(null);
    try {
      if (choice === 'public' && way !== 'public') {
        const { blocking } = validateDossier(settlement);
        if (blocking.length > 0) {
          setError(t('errors.publishBlocked', {
            count: blocking.length, issues: blocking.length === 1 ? 'issue' : 'issues', details: blocking.map((b) => b.description).join(' · '),
          }));
          return;
        }
      }
      // G-P10: THE PRESS OPENS NOTHING. Its row write carries the typed Sharing fields and the listing's facts: no eye, no
      // hide, no switch. E10: the facts are made from the generated record and the realm's public state alone.
      const facts = listingFactsFor({ settlement, saveId, tags: save?.gallery_tags, campaign, saves });
      const patch = await updateGalleryMetadata(saveId, { title, summary, description, imageUrl, ...facts });
      setKept({ title, summary, description, imageUrl });
      try {
        updateSavedSettlement?.(saveId, {
          gallery_title: patch.gallery_title ?? null, gallery_summary: patch.gallery_summary ?? null,
          gallery_description: patch.gallery_description ?? null, gallery_image_url: patch.gallery_image_url ?? null,
        });
      } catch { /* non-fatal */ }
      if (choice === 'public' && way !== 'public') {
        const slug = await publishSettlement(saveId);
        try { updateSavedSettlement?.(saveId, { is_public: true, public_slug: slug, visibility: 'public', unlisted_slug: null }); } catch { /* non-fatal */ }
      } else if (choice === 'private' && way !== 'private') {
        const slug = await shareSettlementUnlisted(saveId);
        try { updateSavedSettlement?.(saveId, { is_public: false, visibility: 'unlisted', unlisted_slug: slug }); } catch { /* non-fatal */ }
      }
      await updateSharedPage(saveId);
      await refresh();
    } catch (e) {
      setError(shareErrorWords(e, way === 'none' ? SHARE_SETTINGS.shareFailed : W.updateFailed));
    } finally {
      if (live.current) setBusy(false);
    }
  };

  const stop = async () => {
    setBusy(true); setError(null);
    try {
      await stopSharingSettlement(saveId);
      try { updateSavedSettlement?.(saveId, { is_public: false, visibility: 'public', unlisted_slug: null }); } catch { /* non-fatal */ }
      await refresh();
    } catch (e) {
      setError(shareErrorWords(e, SHARE_SETTINGS.stopFailed));
    } finally {
      if (live.current) setBusy(false);
    }
  };

  // the Description is kept a moment after the maker stops typing (its editor has no blur of its own to read)
  useEffect(() => {
    if (description === kept.description) return undefined;
    const id = setTimeout(() => { keepFields(); }, 900);
    return () => clearTimeout(id);
  }, [description]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!auth?.user || !saveId) return null;

  const slug = choice === 'public' ? (way === 'public' ? save.public_slug : null) : (way === 'private' ? save.unlisted_slug : null);
  const address = slug ? addressFor(slug) : null;
  const copy = () => {
    if (!address || typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(address).then(() => {
      setCopied(true);
      setTimeout(() => { if (live.current) setCopied(false); }, 2000);
    }).catch(() => { /* clipboard refused */ });
  };

  const typedNotKept = title !== kept.title || summary !== kept.summary || description !== kept.description || imageUrl !== kept.imageUrl;
  const current = way === 'none' || answer === null ? null : ((typedNotKept || choice !== way) ? false : answer);

  return (
    <div className="ms-form" data-sharing-form="">
      <div className="ms-group" role="group" aria-labelledby="ms-who">
        <span id="ms-who" className="ms-label">{W.whoCanSee}</span>
        <div className="ms-picks">
          <Button variant="secondary" size="sm" aria-pressed={choice === 'public'} onClick={() => setChoice('public')}>{W.public}</Button>
          <Button variant="secondary" size="sm" aria-pressed={choice === 'private'} onClick={() => setChoice('private')}>{W.private}</Button>
        </div>
        <p className="ms-hint">{choice === 'public' ? W.publicHint : W.privateHint}</p>
        {/* the chronicle's line (a line of privacy), while Public is chosen; shown always there, as the listed read sends the
            chronicle and the page cannot know without a new read whether it is empty; the private link's read sends none */}
        {choice === 'public' && <p className="ms-hint" data-sharing-chronicle="">{W.chronicleLine}</p>}
        {address && (
          <div className="ms-address">
            <span className="ms-address__text" title={address}>{address}</span>
            <Button variant="ghost" size="sm" className="ms-copy" onClick={copy} aria-label={copied ? W.copied : W.copyLink} title={copied ? W.copied : W.copyLink}>
              <CopyMark />
            </Button>
          </div>
        )}
      </div>

      <div className="ms-group" role="group" aria-labelledby="ms-hide">
        <span id="ms-hide" className="ms-label">{W.hideAll}</span>
        <p className="ms-hint">{W.hideAllLine}</p>
        <div className="ms-picks">
          <Button variant="secondary" size="sm" aria-pressed={hideAll === true} onClick={() => pickHideAll(true)}>{W.yes}</Button>
          <Button variant="secondary" size="sm" aria-pressed={hideAll === false} onClick={() => pickHideAll(false)}>{W.no}</Button>
        </div>
      </div>

      <label className="ms-field" htmlFor="ms-title">
        <span className="ms-label">{choice === 'public' ? W.galleryTitle : W.title}</span>
        <input id="ms-title" className="ms-input" aria-label={choice === 'public' ? W.galleryTitle : W.title} value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} onBlur={() => keepFields()}
          placeholder={settlement?.name || ''} />
      </label>

      <div className="ms-public" hidden={choice !== 'public'}>
        <label className="ms-field" htmlFor="ms-summary">
          <span className="ms-label">{W.summary}</span>
          <textarea id="ms-summary" className="ms-input ms-summary" aria-label={W.summary} rows={2} value={summary} maxLength={SUMMARY_LIMIT}
            onChange={(e) => setSummary(Array.from(e.target.value).slice(0, SUMMARY_LIMIT).join(''))} onBlur={() => keepFields()} />
        </label>
        <div className="ms-field">
          <span className="ms-label">{W.description}</span>
          <GalleryDescriptionEditor value={description} onChange={setDescription} />
        </div>
        <div className="ms-field">
          <span className="ms-label">{W.cover}</span>
          <CoverImageField value={imageUrl} onChange={(v) => { setImageUrl(v); keepFields({ imageUrl: v }); }} ownerId={auth?.user?.id} settlementId={saveId}
            alt={settlement?.name || ''} />
        </div>
      </div>

      {current !== null && <p className="ms-status" role="status">{current ? W.upToDate : W.changes}</p>}
      {error && <p className="ms-error" role="alert">{error}</p>}

      <div className="ms-presses">
        <Button variant="primary" size="sm" onClick={press} busy={busy} disabled={busy || hideAll === null}>{way === 'none' ? W.share : W.update}</Button>
        {way !== 'none' && <Button variant="ghost" size="sm" onClick={stop} disabled={busy}>{W.stop}</Button>}
      </div>
    </div>
  );
}
