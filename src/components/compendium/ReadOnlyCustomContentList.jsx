/**
 * ReadOnlyCustomContentList.jsx
 *
 * The free-tier view for authored content that predates the premium gate.
 * Keeping this browser separate from the authoring manager makes the access
 * boundary explicit: it can select and inspect local definitions, but it has
 * no command writer and therefore cannot mutate their revision history.
 */
import { useState } from 'react';
import {
  FS,
  INK,
  MUTED as MUT,
  SECOND as SEC,
  serif_,
} from '../theme.js';
import { useStore } from '../../store/index.js';
import Button from '../primitives/Button.jsx';
import { ENTRY, PART_HEAD } from './customContentLook.js';
import { categoryPrinted } from './customContentPrinted.js';
import { CUSTOM_CATEGORIES } from './customCategoryDefs.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';
import { searchLetters } from '../../lib/searchLetters.js';

export default function ReadOnlyCustomContentList({ search, initialCat }) {
  const mobile = useIsMobile();
  const customContent = useStore(state => state.customContent);
  // The kind shown: the one pressed, else a validated ?cat= deep-link, else the first kind, A to Z, that holds something
  // (row 1422). It is read at each draw, for the items arrive after the page does.
  const [chosen, setActiveCat] = useState(() => (
    initialCat && CUSTOM_CATEGORIES.some(category => category.key === initialCat) ? initialCat : null
  ));
  const activeCat = chosen || orderByName(CUSTOM_CATEGORIES, kind => kind.label)
    .find(kind => (customContent[kind.key] || []).length > 0)?.key || 'institutions';
  const category = CUSTOM_CATEGORIES.find(candidate => candidate.key === activeCat);
  const items = customContent[activeCat] || [];
  const filtered = search
    ? items.filter(item => (
        searchLetters(item.name || '').includes(search)
        || searchLetters(item.description || '').includes(search)
      ))
    : items;
  const totalLocal = Object.values(customContent).reduce(
    (sum, entries) => sum + (entries?.length || 0),
    0,
  );

  if (totalLocal === 0) return null;

  return (
    <div style={{ marginTop: 16 }}>
      <div style={PART_HEAD}>
        Your items
      </div>
      <div data-blot-set style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 10 }}>
        {orderByName(CUSTOM_CATEGORIES, candidate => candidate.label).map(candidate => {
          const count = (customContent[candidate.key] || []).length;
          if (count === 0) return null;
          return (
            <Button
              key={candidate.key}
              variant="secondary"
              size="sm"
              aria-pressed={activeCat === candidate.key}
              onClick={() => setActiveCat(candidate.key)}
              style={{ minHeight: 44 }}
            >
              {`${candidate.label} ${count}`}
            </Button>
          );
        })}
      </div>
      {filtered.length === 0 ? (
        <div style={{ padding: '10px 0', fontSize: FS.sm, color: MUT }}>
          {items.length > 0 ? 'No item matches this search. Clear it to see the list.' : `No custom ${category.label.toLowerCase()}.`}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {filtered.map(item => (
            <div
              key={item.id}
              style={ENTRY}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{
                  fontFamily: serif_,
                  fontSize: FS.md,
                  fontWeight: 700,
                  color: INK,
                  flex: 1,
                }}>
                  {item.name}
                </span>
                {item.category && <span style={{ fontSize: chromeFontSize(FS.xs, mobile), color: SEC }}>{categoryPrinted(activeCat, item.category)}</span>}
              </div>
              {item.description && (
                <div style={{ fontSize: proseFontSize(FS.xs, mobile), color: SEC, lineHeight: 1.4, marginTop: 4 }}>
                  {item.description}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 202; at the end of the file, so no cited line moves
