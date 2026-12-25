/**
 * GalleryShares.jsx: THE LIST OF THE GALLERY'S MAPS TAB AND OF ITS CAMPAIGNS TAB, in the Settlements list's own form (NEW WORDS 3, the
 * second pass's row 194; GalleryList.jsx, GalleryListCard.jsx): search and sort under their printed labels, the folded filters, the
 * applied line, the count, the listings on the paper with no box, "Show more". A count is printed only where it is the whole.
 * The list's state is the tab's (hooks/useSharedMaps.js); what a listing says beside its name and tags is the tab's too (`facts`).
 */
import { t } from '../../copy/index.js';
import Button from '../primitives/Button.jsx';
import { ActionLine } from '../organic/ActionLine.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import GalleryMapsSidebar, { appliedMapValues } from './GalleryMapsSidebar.jsx';
import { GalleryCountLine, GalleryFindFields } from './GalleryTopbar.jsx';
import { MAP_SORT_OPTIONS } from './galleryMapsFilters.js';
import { shareTagWords } from './listingWords.js';
import { orderByName } from '../../design/organic/lookOrder.js';

/** The plan that holds Import, beside the word in the quiet ink for a reader whose plan does not (as beside "Full editor"). */
export const IMPORT_PLAN = 'Cartographer';

const SEP = ' \u00B7 ';
// a press inside a listing that reads as the listing's own type (GalleryListCard's BARE and the applied line's LINK)
const BARE = { display: 'block', width: '100%', padding: 0, border: 0, minHeight: 0, '--sf-btn-bg': 'transparent', color: 'inherit',
  fontFamily: 'inherit', fontSize: 'inherit', fontWeight: 'inherit', textAlign: 'left', whiteSpace: 'normal' };
const LINK = { padding: 0, border: 0, '--sf-btn-bg': 'transparent', color: 'inherit', fontFamily: 'inherit', fontSize: 'inherit', textDecoration: 'underline' };

/** What a press said, one plain line beside it. @param {{ said: { words: string, failed?: boolean } | null }} props */
export function Said({ said }) {
  if (!said) return null;
  return <p role={said.failed ? 'alert' : 'status'} className={said.failed ? 'gx-fail' : 'gx-told'}>{said.words}</p>;
}

/** One listing: the picture and the name open it; the tab's facts, the description, the tags; View and the tab's Import at the foot. */
function ShareCard({ item, name, facts, marks, onView, importLine, said }) {
  const picture = item.thumb_url || item.image_url;
  // four at most, and none that repeats the line above it
  const tags = orderByName(shareTagWords(item.tags).filter((words) => !(item.at_war === true && words === 'At war')).slice(0, 4), (words) => words); // LISTS 196
  return (
    <li className="gx-card">
      <figure className="sg-plate">
        <div className="sg-plate-ring">
          <Button variant="ghost" className="gx-pic" onClick={onView} aria-label={`Open ${name}`} style={BARE}>
            {picture
              ? <img src={picture} alt={name} loading="lazy" style={{ width: '100%', height: 'var(--gx-pic-h, 120px)', objectFit: 'cover', display: 'block' }} />
              : <span className="gx-nopic">Generated terrain</span>}
          </Button>
        </div>
      </figure>
      <div className="gx-card-body">
        <h3><Button variant="ghost" onClick={onView} style={BARE}>{name}</Button></h3>
        {facts.length > 0 && <p className="sg-card-meta">{facts.join(SEP)}</p>}
        {item.description && <p className="gx-desc">{item.description}</p>}
        {marks}
        {tags.length > 0 && <p className="gx-line">{tags.join(SEP)}</p>}
        <div className="gx-line gx-foot">
          <ActionLine words="View" aria-label={`View ${name}`} onClick={onView} />
          {importLine}
        </div>
        <Said said={said} />
      </div>
    </li>
  );
}

/**
 * @param {{ list: any, noun: 'map' | 'campaign', untitled: string, showHasSettlements?: boolean, facts?: (item: any) => string[],
 *   marks?: (item: any) => any, importLine: (item: any, name: string) => any, saidOf: (item: any) => any, onView: (slug: string) => void,
 *   empty: any }} props  `list` is useSharedMaps' answer; `empty` the lines of a tab nobody has shared to
 */
export default function GalleryShares({ list, noun, untitled, showHasSettlements = false, facts = () => [], marks = () => null, importLine, saidOf, onView, empty }) {
  const folded = useIsMobile(901);
  const { items, hasMore, loading, failed, moreFailed, filters, narrowed } = list;
  const applied = appliedMapValues(filters);
  const side = { filters, tagVocabulary: list.tagVocabulary, onToggleArray: list.toggleArray, onToggleBool: list.toggleBool, showHasSettlements };
  return (
    <>
      <div className="gx-find" role="search">
        <GalleryFindFields search={list.search} setSearch={list.setSearch} sort={list.sort} setSort={list.setSort} sortOptions={MAP_SORT_OPTIONS} noun={noun} />
        {folded && <GalleryMapsSidebar form="phone" {...side} />}
      </div>
      <div className="gx-browse">
        {!folded && <GalleryMapsSidebar form="side" {...side} />}
        <div className="gx-results">
          {applied.length > 0 && (
            <p className="sg-applied">
              <span>{`Filters: ${applied.join(', ')}`}</span>
              <Button variant="ghost" size="sm" onClick={list.clearFilters} style={LINK}>{t('gallery.clearFilters')}</Button>
            </p>
          )}
          {/* a failed read has no count, and a list with more to come has none that is the whole */}
          <GalleryCountLine total={items.length} loading={loading} error={failed || (hasMore && !loading)} noun={noun} countQualifier="shared" />
          {failed && <div className="sg-notice"><p role="alert">{`The shared ${noun}s did not load. Reload the page.`}</p></div>}
          {!loading && !failed && items.length === 0 && (narrowed ? (
            <div className="sg-notice">
              <p>{`No ${noun}s match.`}</p>
              <p className="sg-actions">
                <Button variant="secondary" onClick={() => { list.clearFilters(); list.setSearch(''); }}>{`Show all ${noun}s`}</Button>
              </p>
            </div>
          ) : <div className="sg-notice">{empty}</div>)}
          {items.length > 0 && (
            <ul className="sg-cards">
              {items.map((item) => {
                const name = item.name || untitled;
                return (
                  <ShareCard key={item.slug} item={item} name={name} facts={facts(item)} marks={marks(item)} onView={() => onView(item.slug)}
                    importLine={importLine(item, name)} said={saidOf(item)} />
                );
              })}
            </ul>
          )}
          {hasMore && (
            <div className="gx-more">
              <ActionLine words="Show more" onClick={list.loadMore} disabled={loading} />
              {moreFailed && <p role="alert" className="gx-fail">{`More ${noun}s did not load. Try again.`}</p>}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
