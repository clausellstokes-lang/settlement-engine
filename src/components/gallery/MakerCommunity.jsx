/**
 * MakerCommunity.jsx: THE MAKER'S OWN COMMUNITY TAB IN THE LIBRARY (GALLERY VISITOR 1, unit (55); the owner's words of about
 * 08:21 UTC on 2026-12-16, the twenty-first chair's ruling of 08:35 UTC).
 *
 * On the maker's own page of a settlement in the Library, once that settlement is LISTED in the Gallery, "Community" is the
 * dossier's last main tab with two pages:
 *   • "Description": the description the Gallery shows, edited in place by the share panel's own editor
 *     (GalleryDescriptionEditor, mounted unchanged); its Save is the share panel's own save (lib/gallery.js ::
 *     updateGalleryMetadata, through the same sanitizer), with the description alone, and publishes at once.
 *   • "Comments": the comments the visitor's page shows, with the actions a signed-in reader has there ("Readers say" above
 *     them, where the maker picks nothing). The maker gains no power over another person's comment.
 * A settlement that is not listed, a page that is not the maker's own, and a signed-out reader get no pages at all.
 */
import React from 'react';
import GalleryDescriptionEditor from '../GalleryDescriptionEditor.jsx';
import GalleryComments from './GalleryComments.jsx';
import ReadersSay from './ReadersSay.jsx';
import { ActionLine } from '../organic/ActionLine.jsx';
import { SectionHead } from '../organic/Devices.jsx';
import { Surface } from '../organic/Manuscript.jsx';
import { updateGalleryMetadata, fetchGalleryReactionState } from '../../lib/gallery.js';
import { useStore } from '../../store/index.js';
import './galleryVisit.css';

/** The comments' address on the maker's page (the visitor's page uses its own). */
const MAKER_COMMENTS_ID = 'maker-gallery-comments';

/**
 * Whether the maker's Community stands: a signed-in reader, on a saved settlement of theirs that is listed in the Gallery.
 * @param {{ save?: any, saveId?: string | null, auth?: any }} p
 */
export function makerCommunityStands({ save, saveId, auth }) {
  const user = auth?.user?.id || null;
  if (!user || !saveId || !save) return false;
  if (save.is_public !== true || typeof save.public_slug !== 'string' || !save.public_slug) return false;
  // the maker's own: a save that names an owner names this reader
  return save.user_id == null || save.user_id === user;
}

/** "Description": the share panel's own editor and its own save, the description alone. */
function MakerDescription({ saveId, initial }) {
  const updateSavedSettlement = useStore((s) => s.updateSavedSettlement);
  const [value, setValue] = React.useState(initial || '');
  const [state, setState] = React.useState(/** @type {'idle'|'busy'|'saved'} */ ('idle'));
  const [error, setError] = React.useState(/** @type {string | null} */ (null));
  const save = async () => {
    setState('busy'); setError(null);
    try {
      const patch = await updateGalleryMetadata(saveId, { description: value });
      try { updateSavedSettlement?.(saveId, { gallery_description: patch.gallery_description ?? null }); } catch { /* non-fatal */ }
      setState('saved');
      setTimeout(() => setState((s) => (s === 'saved' ? 'idle' : s)), 1600);
    } catch (e) {
      setError(e?.message || 'The description could not be saved.');
      setState('idle');
    }
  };
  return (
    <Surface as="article" className="lk-page gv-community gv-maker-desc">
      <SectionHead id="maker-description">Description</SectionHead>
      <GalleryDescriptionEditor value={value} onChange={setValue} />
      <div className="gv-maker-desc__save">
        <ActionLine words={state === 'saved' ? 'Saved' : 'Save'} onClick={save} disabled={state === 'busy'} />
      </div>
      {error && <p role="alert" className="gv-community__quiet">{error}</p>}
    </Surface>
  );
}

/** "Comments": "Readers say" (the maker picks nothing) and the comments, as a signed-in reader has them. */
function MakerComments({ saveId, auth }) {
  const [reactionState, setReactionState] = React.useState(null);
  React.useEffect(() => {
    let live = true;
    fetchGalleryReactionState(saveId).then((s) => { if (live) setReactionState(s); }).catch(() => {});
    return () => { live = false; };
  }, [saveId]);
  return (
    <Surface as="article" className="lk-page gv-community">
      <div id="maker-readers-part" data-lk-mark="Readers say">
        <ReadersSay state={reactionState} signedIn isMaker itemId={saveId} onPick={() => {}} onSignIn={() => {}} />
      </div>
      <div id="maker-comments-part" data-lk-mark="Comments">
        <GalleryComments id={MAKER_COMMENTS_ID} dossier={{ id: saveId }} auth={auth} />
      </div>
    </Surface>
  );
}

/**
 * The maker's Community pages, for the dossier's rail (`rail.visit.community`), or null where they do not stand.
 * @param {{ save?: any, saveId?: string | null, auth?: any }} p
 */
export function makerCommunityPages({ save, saveId, auth }) {
  if (!makerCommunityStands({ save, saveId, auth })) return null;
  return [
    { id: 'community_description', label: 'Description', node: <MakerDescription key={`d-${saveId}`} saveId={saveId} initial={save.gallery_description} /> },
    { id: 'community_comments', label: 'Comments', node: <MakerComments key={`c-${saveId}`} saveId={saveId} auth={auth} /> },
  ];
}
