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
import { useCallback, useEffect, useRef, useState } from 'react';

import ImageCropper from '../gallery/ImageCropper.jsx';
import Button from '../primitives/Button.jsx';
import PublicAvatar from '../primitives/PublicAvatar.jsx';
import { supabase } from '../../lib/supabase.js';
import { useStore } from '../../store/index.js';
// Every user-facing failure below speaks through the copy register, not through a
// literal, so the app keeps one voice and the i18n door stays open.
import { t } from '../../copy/index.js';
import {
  buildAvatarLadder, decodeImageSource, sweepAvatarLadder, uploadAvatarLadder,
  validateAvatarDimensions, validateAvatarFile,
} from '../../lib/avatarUpload.js';
import { AVATAR_RUNGS } from '../../lib/publicIdentity.js';
import { BORDER, CARD_ALT, MUTED, RED, SECOND, SP, FS, sans } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

/**
 * The crop hands back a LOSSLESS PNG square; the rungs are then encoded to WebP
 * from that one decode. Cropping straight to WebP would put two generations of
 * lossy compression into the master for no benefit. The PNG never leaves memory.
 */
const CROP_INTERMEDIATE_TYPE = 'image/png';

export default function AccountIdentitySection() {
  const mobile = useIsMobile();
  const avatarUrl = useStore((s) => s.auth?.avatarUrl || '');
  const displayName = useStore((s) => s.auth?.displayName || '');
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
  const onCommit = useCallback(async (squarePngBlob) => {
    setBusy(true); setError(null);
    const previous = avatarUrl;
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error(t('errors.avatarUploadSignIn'));

      // No dimension check here: this blob is our own 512 square crop, so
      // measuring it would measure our canvas rather than the user's photo. The
      // floor is enforced on the SOURCE in acceptFile, before cropping.
      const source = await decodeImageSource(squarePngBlob);
      const ladder = await buildAvatarLadder(source);
      const { url } = await uploadAvatarLadder(ladder, { userId: user.id });

      const { error: writeError } = await supabase
        .from('profiles').update({ avatar_url: url }).eq('id', user.id);
      if (writeError) throw new Error(writeError.message || t('errors.avatarSaveFail'));

      setAvatarUrl(url);
      closeCropper();

      // Persisted — now, and only now, the old ladder is genuinely superseded.
      if (previous && previous !== url) await sweepAvatarLadder(previous);
    } catch (e) {
      setError(e?.message || t('errors.avatarUploadFail'));
    } finally {
      setBusy(false);
    }
  }, [avatarUrl, closeCropper, setAvatarUrl]);

  /**
   * Remove → back to the letter-circle immediately, everywhere (§4).
   * The letter-circle is the PERMANENT fallback, so this is a complete, ordinary
   * end state and not a degraded one.
   */
  const onRemove = useCallback(async () => {
    setBusy(true); setError(null);
    const previous = avatarUrl;
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error(t('errors.avatarRemoveSignIn'));
      const { error: writeError } = await supabase
        .from('profiles').update({ avatar_url: null }).eq('id', user.id);
      if (writeError) throw new Error(writeError.message || t('errors.avatarRemoveFail'));
      setAvatarUrl(null);
      if (previous) await sweepAvatarLadder(previous);
    } catch (e) {
      setError(e?.message || t('errors.avatarRemoveFail'));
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
  const previewIdentity = { displayName, imageUrl: avatarUrl, optedIn: true };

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
        <div style={{ display: 'flex', alignItems: 'center', gap: SP.md }}>
          <PublicAvatar identity={previewIdentity} rung="standard" size={72} ring="plain" eager />
          <PublicAvatar identity={previewIdentity} rung="micro" ring="plain" eager />
        </div>
        <div style={{ display: 'flex', gap: SP.sm, flexWrap: 'wrap' }}>
          <Button
            variant="ghost" size="sm"
            disabled={busy} onClick={() => inputRef.current?.click()}
          >
            {avatarUrl ? 'Replace' : 'Upload an image'}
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

      <span style={{ fontSize: chromeFontSize(FS.xs, mobile), color: MUTED, fontFamily: sans }}>
        {/* "512 pixels square" rather than "512×512": the × form reads as a MULTIPLIER
            in prose, which is the exact shape the prose-numerics ratchet refuses, and
            the humanized sentence carries the same requirement in plainer words. The
            number still comes off AVATAR_RUNGS so it cannot drift from the ladder. */}
        PNG, JPEG, or WebP, at least {AVATAR_RUNGS.standard} pixels square.
        You’ll crop it to a circle. Cropping happens on your device. The original
        file, and anything your camera recorded in it, stays in this browser.
      </span>

      {!avatarUrl && (
        <span style={{ fontSize: chromeFontSize(FS.xs, mobile), color: MUTED, fontFamily: sans }}>
          Without an image you keep your initial.
        </span>
      )}

      {error && <ErrorLine text={error} />}

      <input
        ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp"
        onChange={onPick} aria-label="Choose a profile image file"
        style={{ display: 'none' }}
      />

      {/* ID7 (ruled by message): the switch and its sentence are cut; the column and every stored value stay. */}
      <span style={{ fontSize: chromeFontSize(FS.xs, mobile), color: MUTED, fontFamily: sans, marginTop: SP.xs }}>
        Your public name appears on what you publish to the Gallery. Your image is shown only on this page.
      </span>
    </div>
  );
}

function FieldLabel({ children }) {
  const mobile = useIsMobile();
  return (
    <span style={{ fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, color: SECOND, fontFamily: sans }}>
      {children}
    </span>
  );
}

function ErrorLine({ text }) {
  const mobile = useIsMobile();
  return (
    <span role="alert" style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      color: RED, fontFamily: sans, fontSize: chromeFontSize(FS.xxs, mobile),
      border: `1px solid ${BORDER}`, background: CARD_ALT, padding: `4px ${SP.sm}px`,
    }}>
      {text}
    </span>
  );
}
