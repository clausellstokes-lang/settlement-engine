/**
 * GalleryMapsSidebar.jsx: THE MAPS TAB'S AND THE CAMPAIGNS TAB'S FILTERS, folded as the Settlements list's are (GallerySidebar.jsx; NEW
 * WORDS 3, the second pass's rows 178, 179 and 194): each group a native fold of tick boxes, a left column at a desk and one fold on a
 * phone. The groups are the ones the server's list honours for these shares: the backdrop, "Show only", the tags (as the makers wrote
 * them). `showHasSettlements` stands on the Campaigns tab alone: a map shared without its campaign holds none.
 */
import { BACKDROP_OPTIONS } from './galleryMapsFilters.js';
import { Fold, FilterFrame, Tick } from './GallerySidebar.jsx';
import { shareTagWord } from './listingWords.js';

const ONLY = [
  ['hasSettlements', 'With settlements'],
  ['importable', 'Importable'],
];

/** The applied values as their tick boxes print them, in the groups' order (the applied line's words). */
export function appliedMapValues(filters = {}) {
  return [
    ...BACKDROP_OPTIONS.filter(([id]) => filters.backdrop?.includes(id)).map(([, label]) => label),
    ...ONLY.filter(([key]) => !!filters[key]).map(([, label]) => label),
    ...(filters.tags || []).map(shareTagWord),
  ];
}

/**
 * @param {{ filters: any, tagVocabulary?: string[], onToggleArray: (key: string, value: string) => void,
 *   onToggleBool: (key: string, value: boolean) => void, showHasSettlements?: boolean, form?: 'side' | 'phone' }} props
 */
export default function GalleryMapsSidebar({ filters, tagVocabulary = [], onToggleArray, onToggleBool, showHasSettlements = false, form = 'side' }) {
  const only = ONLY.filter(([key]) => showHasSettlements || key !== 'hasSettlements');
  return (
    <FilterFrame form={form}>
      <Fold title="Backdrop" applied={filters.backdrop?.length > 0}>
        {BACKDROP_OPTIONS.map(([id, label]) => (
          <Tick key={id} checked={filters.backdrop?.includes(id)} label={label} onChange={() => onToggleArray('backdrop', id)} />
        ))}
      </Fold>
      <Fold title="Show only" applied={only.some(([key]) => !!filters[key])}>
        {only.map(([key, label]) => <Tick key={key} checked={filters[key]} label={label} onChange={(value) => onToggleBool(key, value)} />)}
      </Fold>
      {tagVocabulary.length > 0 && (
        <Fold title="Tags" applied={filters.tags?.length > 0}>
          {tagVocabulary.map((tag) => (
            <Tick key={tag} checked={filters.tags?.includes(tag)} label={shareTagWord(tag)} onChange={() => onToggleArray('tags', tag)} />
          ))}
        </Fold>
      )}
    </FilterFrame>
  );
}
