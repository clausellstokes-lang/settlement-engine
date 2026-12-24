/**
 * AccountIdentitySection.jsx — Account ▸ Profile ▸ the public display identity
 * (DESIGN_PROFILE_IMAGE.md §3 the pipeline, §4 the settings).
 *
 * THE ORDER: "people should be able to upload an image in place of their profile
 * letter; it shows in their settlements, maps, and campaigns in the galleries
 * along with their display name; also the founders page; circular frame."
 *
 * ── WHAT THIS COMPONENT IS THE SINGLE WRITER OF
 * profiles.avatar_url. Before this lane the Account page wrote that column from a
 * free-text "Avatar URL" box on the Save-profile button; that box is GONE (see
 * AccountProfileSection) and this is now the only writer. Two writers to one
 * column was not a style problem: a stale draft string in the old input would
 * have clobbered a freshly uploaded image the next time anyone pressed Save.
 *
 * The pasted-URL box also had to go on its own merits — it hotlinked arbitrary
 * remote images, carried whatever EXIF the origin served, and could not be
 * moderated or swept. §3's pipeline replaces it.
 *
 * ── DORMANT-SAFE, THE FounderCreditToggle PATTERN
 * The consent column and the avatars bucket ship with migration 195, which is
 * DARK and undeployed. So each half feature-detects independently and hides
 * rather than spewing errors at a user for a migration that is not their fault:
 * the uploader reports a plain sentence when the bucket is absent. avatar_url itself is long deployed,
 * so uploading works the moment the bucket exists.
 *
 * ── THE CONSENT SWITCH (ID7, ruled by message)
 * The public-identity switch and its sentence are cut from this section; one
 * line says where the public name appears and that the image is shown only on
 * this page. The column and every stored value stay.
 *
 * ── PRIVACY POSTURE OF THE PIPELINE ITSELF
 * Cropping and scaling happen ENTIRELY in this browser. The bytes that leave the
 * device are the re-encoded 512/128/32 WebP rungs — never the original file — so
 * the GPS coordinates in a phone photo never reach the server at all, rather than
 * reaching it and being deleted. That is §3.4 as a property of where the work
 * happens.
 */
import { useCallback, useEffect, useRef, useState } from 'react'; import { usedTool } from '../../lib/usage.js';

import ImageCropper from '../gallery/ImageCropper.jsx';
import Button from '../primitives/Button.jsx';
import AccountPublicName from './AccountPublicName.jsx';
import { supabase } from '../../lib/supabase.js';
import { useStore } from '../../store/index.js';
// Every user-facing failure below speaks through the copy register, not through a
// literal, so the app keeps one voice and the i18n door stays open.
import { t } from '../../copy/index.js';
import {
  MAX_AVATAR_MB, buildAvatarLadder, decodeImageSource, sweepAvatarLadder, uploadAvatarLadder,
  validateAvatarDimensions, validateAvatarFile,
} from '../../lib/avatarUpload.js';
import { AVATAR_RUNGS } from '../../lib/publicIdentity.js';
import { MUTED, RED, SP, FS, swatch } from '../theme.js';
import { GHOST_LINE, PART_NAME } from './accountTheme.js';

/**
 * The crop hands back a LOSSLESS PNG square; the rungs are then encoded to WebP
 * from that one decode. Cropping straight to WebP would put two generations of
 * lossy compression into the master for no benefit. The PNG never leaves memory.
 */
const CROP_INTERMEDIATE_TYPE = 'image/png';

/** A failure in the page's own words; what the program said is its cause, for the log. */
const told = (line, cause) => Object.assign(new Error(line, { cause }), { userMessage: line });

export default function AccountIdentitySection() {
  const avatarUrl = useStore((s) => s.auth?.avatarUrl || '');
  const setAvatarUrl = useStore((s) => s.setAvatarUrl);

  const inputRef = useRef(null);
  const objectUrlRef = useRef(null);
  const [editUrl, setEditUrl] = useState(null);   // object URL while cropping
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => () => {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
  }, []);

  const closeCropper = useCallback(() => {
    if (objectUrlRef.current) { URL.revokeObjectURL(objectUrlRef.current); objectUrlRef.current = null; }
    setEditUrl(null);
  }, []);

  const acceptFile = useCallback(async (file) => {
    setError(null);
    const check = validateAvatarFile(file);
    if (!check.ok) { setError(check.error); return; }

    // ⚠️ THE DIMENSION FLOOR IS CHECKED ON THE *SOURCE*, BEFORE CROPPING, and it
    // has to be. The cropper's output is always 512x512 by construction, so
    // measuring it would be measuring our own canvas — a 64x64 photo would sail
    // through, get upscaled into a blurry face, and the §3.1 floor would be a
    // comment rather than a rule. Decoding here costs one image decode and is the
    // only moment the user's real pixel dimensions exist.
    let decoded;
    try {
      decoded = await decodeImageSource(file);
    } catch {
      setError(t('errors.avatarReadFail'));
      return;
    }
    const dims = validateAvatarDimensions({ width: decoded.width, height: decoded.height });
    if (!dims.ok) { setError(dims.error); return; }

    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setEditUrl(url);
  }, []);

  const onPick = (e) => {
    const file = e.target.files?.[0];
    // acceptFile is async (it decodes to measure the source); catch so a decode
    // failure becomes a sentence rather than an unhandled rejection.
    if (file) acceptFile(file).catch(() => setError(t('errors.avatarReadFail')));
    e.target.value = ''; // allow re-picking the same file
  };

  /**
   * The crop is committed: derive the ladder, upload it, repoint the profile,
   * and only THEN sweep the superseded objects.
   *
   * The order is the whole correctness story. Sweeping first (or in parallel)
   * would leave a live public avatar on a dead URL for every failure between the
   * two — and a failure here is a network blip, not an exotic case.
   */
  const onCommit = useCallback(async (squarePngBlob) => { let kept = false;
    setBusy(true); setError(null);
    const previous = avatarUrl;
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw told(t('errors.avatarUploadSignIn'));

      // No dimension check here: this blob is our own 512 square crop, so
      // measuring it would measure our canvas rather than the user's photo. The
      // floor is enforced on the SOURCE in acceptFile, before cropping.
      const source = await decodeImageSource(squarePngBlob);
      const ladder = await buildAvatarLadder(source);
      const { url } = await uploadAvatarLadder(ladder, { userId: user.id });

      const { error: writeError } = await supabase
        .from('profiles').update({ avatar_url: url }).eq('id', user.id);
      if (writeError) throw told(t('errors.avatarSaveFail'), writeError);

      setAvatarUrl(url); usedTool('account', 'picture_saved'); kept = true;
      closeCropper();

      // Persisted — now, and only now, the old ladder is genuinely superseded.
      if (previous && previous !== url) await sweepAvatarLadder(previous);
    } catch (e) {
      console.error('Profile image:', e?.cause || e);
      setError(e?.userMessage || t('errors.avatarUploadFail')); if (!kept) usedTool('account', 'failed');
    } finally {
      setBusy(false);
    }
  }, [avatarUrl, closeCropper, setAvatarUrl]);

  /**
   * Remove → back to the letter-circle immediately, everywhere (§4).
   * The letter-circle is the PERMANENT fallback, so this is a complete, ordinary
   * end state and not a degraded one.
   */
  const onRemove = useCallback(async () => { let gone = false;
    setBusy(true); setError(null);
    const previous = avatarUrl;
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw told(t('errors.avatarRemoveSignIn'));
      const { error: writeError } = await supabase
        .from('profiles').update({ avatar_url: null }).eq('id', user.id);
      if (writeError) throw told(t('errors.avatarRemoveFail'), writeError);
      setAvatarUrl(null); usedTool('account', 'picture_removed'); gone = true;
      if (previous) await sweepAvatarLadder(previous);
    } catch (e) {
      console.error('Profile image:', e?.cause || e);
      setError(e?.userMessage || t('errors.avatarRemoveFail')); if (!gone) usedTool('account', 'failed');
    } finally {
      setBusy(false);
    }
  }, [avatarUrl, setAvatarUrl]);

  // The previews render through the SAME component every public surface uses, at
  // BOTH shipped rungs (§4: "the current image always previewed in the circular
  // frame at 128 and 32 so the user sees every size they ship"). Because
  // PublicAvatar renders nothing without consent, the preview passes optedIn:true
  // explicitly — this is the user looking at their own identity, not a public
  // surface publishing it.

  if (editUrl) {
    return (
      <div style={{ display: 'grid', gap: SP.sm }}>
        <FieldLabel>Profile image</FieldLabel>
        <div style={{ maxWidth: 320 }}>
          <ImageCropper
            src={editUrl}
            aspect={1}
            circular
            outputMaxWidth={AVATAR_RUNGS.master}
            outputType={CROP_INTERMEDIATE_TYPE}
            applyLabel="Use this image"
            busy={busy}
            onCancel={closeCropper}
            onCommit={onCommit}
          />
        </div>
        {error && <ErrorLine text={error} />}
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: SP.sm }}>
      <FieldLabel>Profile image</FieldLabel>

      <div style={{ display: 'flex', alignItems: 'center', gap: SP.lg, flexWrap: 'wrap' }}>
        {/* one initial circle on the Account, the profile's own (AccountProfileSection.jsx). */}
        <div style={{ display: 'flex', gap: SP.sm, flexWrap: 'wrap', ...GHOST_LINE.sm }}>
          <Button
            variant="ghost" size="sm"
            disabled={busy} onClick={() => inputRef.current?.click()}
          >
            {avatarUrl ? 'Replace' : 'Upload image'}
          </Button>
          {avatarUrl && (
            <Button
              variant="ghost" size="sm"
              disabled={busy} onClick={onRemove} style={{ color: MUTED }}
            >
              Remove
            </Button>
          )}
        </div>
      </div>

      {/* THE FLOORS (FIXES 1, row i-15; the census's table, ruled by the chair at 12:59 UTC on 2026-12-19): the three quiet lines below to the house's #6B5340, ink only. */}
      <span style={{ fontSize: FS['14'], color: swatch['#6B5340'] }}>
        {/* "512 pixels square" rather than "512×512": the × form reads as a MULTIPLIER
            in prose, which is the exact shape the prose-numerics ratchet refuses, and
            the humanized sentence carries the same requirement in plainer words. The
            number still comes off AVATAR_RUNGS so it cannot drift from the ladder. */}
        PNG, JPEG, or WebP, up to {MAX_AVATAR_MB} MB and at least {AVATAR_RUNGS.standard} pixels square. It is cropped on
        your device: the original file, and anything your camera recorded in it, is not sent.
      </span>

      {error && <ErrorLine text={error} />}

      <input
        ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp"
        onChange={onPick} aria-label="Choose profile image"
        style={{ display: 'none' }}
      />

      {/* The public name, with its own press (MEND 2 (M)); the sentence about it stands under it. */}
      <AccountPublicName />
      {/* ID7 (ruled by message): the switch and its sentence are cut; the column and every stored value stay. */}
      <span style={{ fontSize: FS['14'], color: swatch['#6B5340'], marginTop: SP.xs }}>
        Anyone can see your public name: on your page in the Gallery, on what you share and on your comments. Your
        image stands beside it on the settlements you share in the Gallery. If yours is one of the first
        hundred accounts, both also stand on the page “The First Hundred”.
      </span>
    </div>
  );
}

function FieldLabel({ children }) {
  return (
    <span style={PART_NAME}>
      {children}
    </span>
  );
}

function ErrorLine({ text }) {
  return (
    <span role="alert" style={{ color: RED, fontSize: FS['14'] }}>
      {text}
    </span>
  );
}
