import { useMemo, useState } from 'react'; import { usedTool } from '../../lib/usage.js';
import { t } from '../../copy/index.js';
import { TIER_LABELS } from '../new/design.js';
import { REACTION_VOCAB } from '../../data/galleryReactionVocab.js';
import { formatNumber, human, populationLabel, shareGalleryDossier, TERRAIN_LABELS, voteCountLabel } from './galleryUtils.js';
import { listingTags } from './listingWords.js';
import { sanitizeGalleryHtml } from '../../lib/sanitizeGalleryHtml.js';
import Button from '../primitives/Button.jsx';
import InkMark from '../primitives/InkMark.jsx';
import GalleryImage from './GalleryImage.jsx';

/**
 * GalleryListCard: one listing on the Gallery's list (`/gallery`) and on every hub. SINCE SITE-PAGE GALLERY 12 (the
 * owner's order of 21:52 UTC on 2026-12-15) IT HAS NO BOX: it lies on the paper as Create's "Founding Worlds" entries
 * do (`generate/FoundingWorldsCards.jsx`, its columns on the paper), with no border, ground, shadow or padding of its own.
 *
 * Top to bottom: the picture in the kit's plate and ring (`.sg-plate`, `.sg-plate-ring`; it opens the dossier, as
 * today), the name (opens it), the quiet line (size, terrain, population, parted by the Founding Worlds' ' · '), the
 * maker's Summary whole, or with none the description's first three lines, in the body's serif, then the lines a listing prints only when it has them (its
 * marks and living-world figure, its tags, its readers' reactions, each parted by ' · '), and the foot under the kit's
 * hairline: the vote as its mark and its figure, the views, the comments, and Copy link in the links' form at the right
 * end. The date is cut from the card (it stays on the town's own page).
 *
 * Every figure comes from where the card drew it: the tile from the server (src/lib/gallery.js), the counts in words
 * from galleryUtils (`voteCountLabel`, `formatNumber`, `populationLabel`), the reactions' names from
 * data/galleryReactionVocab.js, the living-world figure from lib/galleryAliveness.js.
 */

// A count with its word, as printed: one reads as one ('1 view', '1 comment'), every other count as before.
function counted(value, one, many) {
  const figure = formatNumber(value);
  return `${figure} ${figure === '1' ? one : many}`;
}

// READERS SAY ON THE CARD (GALLERY VISITOR 1, unit (48); the owner's word of 2026-12-16, "the top one gets on that view in the
// gallery"; the chair's message of 06:36 UTC, (d)): ONE line naming the phrase most readers picked, in the site's own quotation
// marks, no count; only once at least READERS_SAY_LEAST readers picked it; a tie goes to the phrase first in the vocabulary.
export const READERS_SAY_LEAST = 3;
function readersSay(counts) {
  const top = REACTION_VOCAB
    .map((r, i) => ({ label: r.label, i, n: Math.max(0, Number(counts?.[r.key]) || 0) }))
    .sort((a, b) => (b.n - a.n) || (a.i - b.i))[0];
  return top && top.n >= READERS_SAY_LEAST ? top.label : null;
}

// A control inside the card that must read as the card's type, not the button's: the primitive as drawn, its face
// taken off by the caller's style (Button's documented override), its type inherited from the grammar.
const BARE = {
  display: 'block',
  width: '100%',
  padding: 0,
  border: 0,
  minHeight: 0,
  '--sf-btn-bg': 'transparent',
  color: 'inherit',
  fontFamily: 'inherit',
  fontSize: 'inherit',
  fontWeight: 'inherit',
  textAlign: 'left',
  whiteSpace: 'normal',
};

// The Founding Worlds' separator (FoundingWorldsCards.jsx, its tier line): the quiet line and the lines under the
// prose are parted by it (SITE-PAGE GALLERY 12).
const SEP = ' · ';

// The foot's 'Copy link' drawn as a link in the links' own form (the grammar's `.sg a`: the body's ink, underlined at
// its offset), the primitive's face taken off by the caller's style (Button's documented override, as GalleryList's
// LINK); its height, target and handler are the primitive's (SITE-PAGE GALLERY 12).
const AS_LINK = {
  padding: 0,
  border: 0,
  '--sf-btn-bg': 'transparent',
  color: 'var(--oc-ink-body)',
  fontFamily: 'inherit',
  fontSize: 'inherit',
  fontWeight: 'inherit',
  textDecoration: 'underline',
  textDecorationThickness: '1px',
  textUnderlineOffset: '0.15em',
};

// The vote with no box (SITE-PAGE GALLERY 12): its mark and its figure alone, in the foot's type; its target 44 px.
const NO_BOX = {
  minHeight: 44,
  // the target's width by its own padding, taken back by its margins, so the gap after the figure is the line's own
  minWidth: 44,
  padding: '0 10px',
  justifyContent: 'flex-start',
  margin: '0 -10px',
  border: 0,
  '--sf-btn-bg': 'transparent',
  color: 'inherit',
  fontFamily: 'inherit',
  fontSize: 'inherit',
};

/**
 * The vote control: VoteButton's behaviour to the letter (its pressed state, its spoken name and title, its
 * handler, its disabled state, its 44 px target), with no box (SITE-PAGE GALLERY 12). It prints the
 * mark and the count as a figure (X-4 point 2 (j), SITE-PAGE GALLERY 11 unit (e)), the mark now the thumbs-up (CURES
 * LOOK B 1, unit (32)); the voted state told by a rule and the mark in the page's own gold
 * (`.gx-vote[aria-pressed="true"]`).
 */
function ListVoteButton({ name, count = 0, voted = false, disabled = false, onClick }) {
  const votes = Math.max(0, Number(count) || 0);
  const label = voted ? 'Remove like' : 'Like';
  // The spoken name names the card's settlement (STRICT D, D82; the unit file's (e)): six read alike without it.
  const spoken = voted ? `Remove like from ${name}` : `Like ${name}`;
  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      className="gx-vote"
      title={label}
      aria-pressed={voted}
      aria-label={`${spoken} (${voteCountLabel(votes)})`}
      disabled={disabled}
      style={NO_BOX}
      onClick={event => {
        event.stopPropagation();
        onClick?.();
      }}
    >
      {/* THE LIKE'S MARK (CURES LOOK B 1, unit (32); the owner's words of 2026-12-16, "Change the likes to thumbs up
          because the up arrow is also used for collapse" and "just an outline of a thumbs up"): the site's own ink mark,
          the outline thumb, at the count's size and in its ink (the voted gold reaches it through currentColor). */}
      <InkMark kind="thumb" className="gx-vote-mark" />
      <span className="gx-vote-n">{votes}</span>
    </Button>
  );
}

export default function GalleryListCard({ item, onOpen, onVote, voting, voteFailed = false }) {
  // What the share did, said as it is (STRICT D, D88): the device's sheet shared it, or the link was copied.
  const [shared, setShared] = useState(null);
  const descriptionHtml = useMemo(
    () => (item.description ? sanitizeGalleryHtml(item.description) : ''),
    [item.description],
  );
  const onShare = async () => {
    const r = await shareGalleryDossier({ slug: item.slug, name: item.name });
    if (r.ok) { usedTool('shared_page', 'link_passed'); setShared(r.method); setTimeout(() => setShared(null), 1600); } else if (!r.cancelled) { usedTool('shared_page', 'failed'); setShared('no'); }
  };
  const name = item.name || t('gallery.untitled');
  // The facts line (RULED-1 G3): "Town · River valley · population 141", parted as the Founding Worlds' line (GALLERY 12), the terrain in the filter's own word
  // (TERRAIN_LABELS, the one source the filter and Create draw from), the population as populationLabel prints it.
  // A tier or a terrain with no label is cased by its class (`gx-cap`), as its tick box is (the chair's CHOICE (1)).
  const meta = [
    { key: 'tier', label: TIER_LABELS[item.tier] || human(item.tier), cased: !TIER_LABELS[item.tier] },
    { key: 'terrain', label: item.terrain ? (TERRAIN_LABELS[item.terrain] || human(item.terrain)) : null, cased: !TERRAIN_LABELS[item.terrain] },
    { key: 'pop', label: item.population ? populationLabel(item.population) : null, cased: false },
  ].filter(m => m.label);
  const tags = listingTags(item);
  const said = readersSay(item.reactions);
  return (
    <li className="gx-card">
      <figure className="sg-plate">
        <div className="sg-plate-ring">
          <Button variant="ghost" className="gx-pic" onClick={() => onOpen(item.slug)} aria-label={`Visit ${name}`} style={BARE}>
            <GalleryImage item={item} height="var(--gx-pic-h, 120px)" />
          </Button>
        </div>
      </figure>
      <div className="gx-card-body">
        <h3>
          <Button variant="ghost" onClick={() => onOpen(item.slug)} style={BARE}>{name}</Button>
        </h3>
        <p className="sg-card-meta">
          {meta.flatMap((m, i) => [i > 0 ? SEP : null, m.cased ? <span key={m.key} className="gx-cap">{m.label}</span> : m.label])}
        </p>
        {/* the Summary, whole and as plain text; with none, the Description's first lines (MEND 1, unit (B)) */}
        {item.summary && <p className="gx-summary">{item.summary}</p>}
        {!item.summary && item.description && (
          <div className="sf-rich gx-desc" dangerouslySetInnerHTML={{ __html: descriptionHtml }} />
        )}
        {/* the marks: "Curated" and "Private link"; the living world's figure is not printed (the owner's word of 2026-12-16, "Also remove the living world # from each gallery view and settlement view"; GALLERY VISITOR 1, (51)) */}
        {(item.curated || item.unlisted) && (
          <p className="gx-line">
            {[
              item.curated ? <span key="c">Curated</span> : null,
              item.unlisted ? <span key="u">Private link</span> : null,
            ].filter(Boolean).map((mark, i) => <span key={i}>{i > 0 ? SEP : ''}{mark}</span>)}
          </p>
        )}
        {tags.length > 0 && <p className="gx-line">{tags.join(SEP)}</p>}
        {said && <p className="gx-line">{`Readers say \u201C${said}\u201D`}</p>}
        <div className="gx-line gx-foot">
          {/* one weight and one gap, parted as the lines above are; a private link keeps no counts and takes no like: Share alone */}
          {!item.unlisted && (
            <span className="gx-figures">
              <ListVoteButton name={name} count={item.netVotes} voted={item.voted} disabled={voting} onClick={() => onVote(item)} />
              <span>{SEP}{counted(item.viewCount, 'view', 'views')}</span>
              <span>{SEP}{counted(item.commentCount, 'comment', 'comments')}</span>
            </span>
          )}
          {/* "Share", the owner's word for a press that shares (STRICT D, D87): the device's share sheet where there is one,
              else the link copied; its spoken name names the card's settlement. */}
          <Button variant="ghost" size="sm" className="gx-copy" onClick={onShare} aria-label={shared && shared !== 'no' ? undefined : `Share ${name}`} style={AS_LINK}>
            {shared === 'copy' ? 'Link copied' : shared && shared !== 'no' ? 'Shared' : 'Share'}
          </Button>
        </div>
        {voteFailed && <p role="alert" className="gx-fail">{t('errors.voteSaveFail')}</p>}
        {shared === 'no' && <p role="alert" className="gx-fail">The link was not copied. Open the settlement and copy its address.</p>}
      </div>
    </li>
  );
}
