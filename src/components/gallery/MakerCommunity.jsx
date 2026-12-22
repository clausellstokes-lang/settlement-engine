/**
 * MakerCommunity.jsx: THE MAKER'S OWN COMMUNITY TAB IN THE LIBRARY (GALLERY VISITOR 1, unit (55); EDIT PAGE 1, unit U2: the owner's
 * design, EDIT MODE 1's start file, point (6)).
 *
 * On the maker's own page of a saved settlement, from its first save, "Community" is the dossier's last main tab with two pages:
 *   • "Sharing": who can see it, the secrets switch, the Gallery's fields and the press (MakerSharing.jsx). Readers see
 *     "Description" where the maker sees "Sharing" (the Gallery's own page, GalleryDetail.jsx).
 *   • "Comments": the comments the visitor's page shows, with the actions a signed-in reader has there ("Readers say" above
 *     them, where the maker picks nothing). The maker gains no power over another person's comment.
 * A page that is not the maker's own, a settlement not saved, and a signed-out reader get no pages at all (G-P4).
 */
import React from 'react';
import GalleryComments from './GalleryComments.jsx';
import ReadersSay from './ReadersSay.jsx';
import MakerSharing from './MakerSharing.jsx';
import { wayOf } from './shareWay.js';
import { SHARING } from '../../copy/sharing.js';
import { Surface } from '../organic/Manuscript.jsx';
import { fetchGalleryReactionState } from '../../lib/gallery.js';
import './galleryVisit.css';

/** Until the settlement is in the Gallery nobody can comment, its maker included: one line, and nothing to write on (row 234). */
const NOT_IN_GALLERY = 'Once this settlement is in the Gallery, readers can comment here.';
/** The comments' address on the maker's page (the visitor's page uses its own). */
const MAKER_COMMENTS_ID = 'maker-gallery-comments';

/**
 * Whether the maker's Community stands: a signed-in reader, on a saved settlement of theirs (from its first save).
 * @param {{ save?: any, saveId?: string | null, auth?: any }} p
 */
export function makerCommunityStands({ save, saveId, auth }) {
  const user = auth?.user?.id || null;
  if (!user || !saveId || !save) return false;
  // the maker's own: a save that names an owner names this reader
  return save.user_id == null || save.user_id === user;
}

/** "Sharing": the form, in the page's own sheet. */
function MakerSharingPage({ saveId, save, settlement, auth }) {
  return (
    <Surface as="article" className="lk-page gv-community gv-maker-sharing">
      <MakerSharing saveId={saveId} save={save} settlement={settlement} auth={auth} />
    </Surface>
  );
}

/** "Comments": "Readers say" (the maker picks nothing) and the comments, as a signed-in reader has them. */
function MakerComments({ saveId, auth, save }) {
  return wayOf(save) === 'public' ? <ListedComments saveId={saveId} auth={auth} /> : (
    <Surface as="article" className="lk-page gv-community">
      <p className="gv-comments__empty" data-comments-wait="">{NOT_IN_GALLERY}</p>
    </Surface>
  );
}
function ListedComments({ saveId, auth }) {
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
 * @param {{ save?: any, saveId?: string | null, auth?: any, settlement?: any }} p
 */
export function makerCommunityPages({ save, saveId, auth, settlement = null }) {
  if (!makerCommunityStands({ save, saveId, auth })) return null;
  return [
    { id: 'community_sharing', label: SHARING.tab, node: <MakerSharingPage key={`s-${saveId}`} saveId={saveId} save={save} settlement={settlement} auth={auth} /> },
    { id: 'community_comments', label: 'Comments', node: <MakerComments key={`c-${saveId}`} saveId={saveId} save={save} auth={auth} /> },
  ];
}
