import { useMemo, useState } from 'react';
import { t } from '../../copy/index.js';
import { TIER_LABELS } from '../new/design.js';
import { clampAliveness } from '../../lib/galleryAliveness.js';
import { REACTION_LABELS, REACTION_VOCAB } from '../../data/galleryReactionVocab.js';
import { formatNumber, human, populationLabel, shareGalleryDossier, TERRAIN_LABELS, voteCountLabel } from './galleryUtils.js';
import { sanitizeGalleryHtml } from '../../lib/sanitizeGalleryHtml.js';
import Button from '../primitives/Button.jsx';
import GalleryImage from './GalleryImage.jsx';

/**
 * GalleryListCard: one listing on the Gallery's list (`/gallery`), a card at +1 of the site grammar (device 11,
 * `.sg-card`; the page's own `galleryPage.css`). The list's own card: the hubs keep GalleryCard unchanged.
 *
 * Top to bottom: the picture (it opens the dossier, as today), the name (opens it), the facts line, the lines a
 * listing prints only when it has them (the curated and unlisted marks, laid over the picture before, now here) (its marks, its description, its tags as one plain line, its readers'
 * reactions), and the foot: the vote control (the count's one printing: the gold badge over the picture is cut),
 * the views, the comments, Copy link, in one row at every card width. The date is cut from the card (it stays on the town's own page).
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

// The card's digest of reactions: the same top three the card printed (GalleryReactionChips' summary).
const SUMMARY_LIMIT = 3;
function topReactions(counts) {
  return Object.entries(counts || {})
    .filter(([key, n]) => REACTION_LABELS[key] && Number(n) > 0)
    .sort((a, b) => (b[1] - a[1]) || (
      REACTION_VOCAB.findIndex(r => r.key === a[0]) - REACTION_VOCAB.findIndex(r => r.key === b[0])
    ))
    .slice(0, SUMMARY_LIMIT);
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

// The foot's 'Copy link' drawn as a word, without the small button's inline padding, so the foot holds one row at
// every card width (SITE-PAGE GALLERY 11, unit (d)); its height, target and handler are the primitive's.
const AS_WORD = { paddingInline: 0 };

/**
 * The vote control: VoteButton's behaviour to the letter (its pressed state, its spoken name and title, its
 * handler, its disabled state, its 44 px target), on the product's plain face. It prints the small up-pointing
 * triangle and the count as a figure (X-4 point 2 (j), SITE-PAGE GALLERY 11 unit (e)); the voted state told by weight,
 * a rule and the triangle in the page's own gold (`.gx-vote[aria-pressed="true"]`).
 */
function ListVoteButton({ count = 0, voted = false, disabled = false, onClick }) {
  const votes = Math.max(0, Number(count) || 0);
  const label = voted ? 'Remove upvote' : 'Upvote';
  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      className="gx-vote"
      title={label}
      aria-pressed={voted}
      aria-label={`${label} (${voteCountLabel(votes)})`}
      disabled={disabled}
      style={{ minHeight: 44 }}
      onClick={event => {
        event.stopPropagation();
        onClick?.();
      }}
    >
      <span className="gx-vote-mark" aria-hidden="true">▴</span>
      <span className="gx-vote-n">{votes}</span>
    </Button>
  );
}

export default function GalleryListCard({ item, onOpen, onVote, voting }) {
  const [shared, setShared] = useState(false);
  const descriptionHtml = useMemo(
    () => (item.description ? sanitizeGalleryHtml(item.description) : ''),
    [item.description],
  );
  const onShare = async () => {
    const r = await shareGalleryDossier({ slug: item.slug, name: item.name });
    if (r.ok) { setShared(true); setTimeout(() => setShared(false), 1600); }
  };
  const name = item.name || t('gallery.untitled');
  // The facts line (RULED-1 G3): "Town, River Valley, 141 pop.", commas, the terrain in the filter's own word
  // (TERRAIN_LABELS, the one source the filter and Create draw from), the population as populationLabel prints it.
  // A tier or a terrain with no label is cased by its class (`gx-cap`), as its tick box is (the chair's CHOICE (1)).
  const meta = [
    { key: 'tier', label: TIER_LABELS[item.tier] || human(item.tier), cased: !TIER_LABELS[item.tier] },
    { key: 'terrain', label: item.terrain ? (TERRAIN_LABELS[item.terrain] || human(item.terrain)) : null, cased: !TERRAIN_LABELS[item.terrain] },
    { key: 'pop', label: item.population ? populationLabel(item.population) : null, cased: false },
  ].filter(m => m.label);
  const tags = [
    item.governmentType,
    item.magicLevel && `${human(item.magicLevel)} magic`,
    item.stability,
    item.primaryResource,
    ...(item.tags || []),
  ].filter(Boolean).slice(0, 5);
  const aliveness = clampAliveness(item.aliveness);
  const reactions = topReactions(item.reactions);
  return (
    <li className="sg-card gx-card">
      <Button variant="ghost" className="gx-pic" onClick={() => onOpen(item.slug)} aria-label={`Open ${name}`} style={BARE}>
        <GalleryImage item={item} height={132} />
      </Button>
      <div className="gx-card-body">
        <h3>
          <Button variant="ghost" onClick={() => onOpen(item.slug)} style={BARE}>{name}</Button>
        </h3>
        <p className="sg-card-meta">
          {meta.flatMap((m, i) => [i > 0 ? ', ' : null, m.cased ? <span key={m.key} className="gx-cap">{m.label}</span> : m.label])}
        </p>
        {(item.curated || item.unlisted || aliveness !== null) && (
          <p className="gx-line">
            {[
              item.curated ? <span key="c">Curated</span> : null,
              item.unlisted ? <span key="u">Unlisted</span> : null,
              aliveness !== null ? <span key="a" aria-label={`Aliveness ${aliveness} out of 100`}>Living world {aliveness}</span> : null,
            ].filter(Boolean).map((mark, i) => <span key={i}>{i > 0 ? ', ' : ''}{mark}</span>)}
          </p>
        )}
        {item.description && (
          <div className="sf-rich gx-line gx-desc" dangerouslySetInnerHTML={{ __html: descriptionHtml }} />
        )}
        {tags.length > 0 && <p className="gx-line gx-cap">{tags.map(tag => human(tag)).join(', ')}</p>}
        {reactions.length > 0 && (
          <p className="gx-line" aria-label="Reader reactions">
            {reactions.map(([key, n], i) => <span key={key}>{i > 0 ? ', ' : ''}{REACTION_LABELS[key]} {n}</span>)}
          </p>
        )}
        <div className="gx-line gx-foot">
          <ListVoteButton count={item.netVotes} voted={item.voted} disabled={voting} onClick={() => onVote(item)} />
          <span>{counted(item.viewCount, 'view', 'views')}</span>
          <span>{counted(item.commentCount, 'comment', 'comments')}</span>
          <Button variant="ghost" size="sm" onClick={onShare} title="Share this dossier" style={AS_WORD}>
            {shared ? 'Copied' : 'Copy link'}
          </Button>
        </div>
      </div>
    </li>
  );
}
