/**
 * CompendiumGlobalSearch.jsx — global type-ahead search.
 *
 * Sits above the Compendium tab bar. Type once, search every built-in
 * section; pick a result and the parent (CompendiumPanel) switches to
 * the owning tab and scrolls to the section. Distinct from the per-tab
 * "Search this section" box, which only filters the page you're already on.
 *
 * Keyboard: ↑/↓ move the highlight, Enter selects, Esc closes. Mouse:
 * hover highlights, click selects, click-outside closes.
 *
 * Matching + ranking live in the pure domain module
 * `domain/compendium/searchIndex.js`; this component is presentational.
 */

import { useState, useRef, useEffect, useMemo } from 'react';
import { foldNameMarks } from '../../domain/display/nameMarks.js';
import UnderDevelopmentMark from '../UnderDevelopmentMark.jsx';
import IconButton from '../primitives/IconButton.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { Funnel, EVENTS } from '../../lib/analytics.js';
// H6: the institutions join the search as targets (not as per-entry pages).
import { compendiumGlobalSearchIndex } from './institutionSearchEntries.js';
import { searchLetters } from '../../lib/searchLetters.js';

// The category names each result in ONE ink (SITE-PAGE COMPENDIUM: the page's drop list is a ruled
// list on the paper under the field, src/styles/compendiumPage.css; the accepted sample is silent on
// the list, so the per-category colours of the old chips are not carried).

/**
 * THE SEARCH FILTERS BY STRING MATCHING (the owner, 2026-11-10: "The search bar acts as a
 * search bar that filters based on string matching"). An entry matches when the text its row
 * shows (its name and its category), or another name it is known by (`also`), CONTAINS the typed string, case-insensitive and
 * with either apostrophe read as one (row 1243); no fuzzy
 * ranking, no prefix-only rule. Every match is listed (the list scrolls), names that match
 * before category-only matches, then the earlier match, the shorter name, the name.
 * Exported for the pin.
 * @param {string} query
 * @param {ReadonlyArray<{ term: string, category: string, also?: ReadonlyArray<string> }>} index
 */
export function matchCompendium(query, index) {
  const q = foldNameMarks(searchLetters(query)).trim();
  if (!q) return [];
  const hits = [];
  for (const e of index) {
    const term = foldNameMarks(searchLetters(e.term));
    const at = term.indexOf(q);
    if (at !== -1) hits.push({ e, rank: 0, at });
    else if ((e.also || []).some((n) => foldNameMarks(searchLetters(n)).includes(q))) hits.push({ e, rank: 1, at: 0 });
    else if (foldNameMarks(searchLetters(e.category)).includes(q)) hits.push({ e, rank: 2, at: 0 });
  }
  hits.sort((a, b) => (a.rank - b.rank) || (a.at - b.at) || (a.e.term.length - b.e.term.length)
    || (a.e.term < b.e.term ? -1 : a.e.term > b.e.term ? 1 : 0));
  return hits.map((h) => h.e);
}

/** The temporary words: an example of what THIS field finds (the owner, 2026-12-20; held by tests/ui/compendiumSearchExamples.test.jsx). */
export const GLOBAL_SEARCH_EXAMPLE = 'Search the Compendium: blacksmith';

export default function CompendiumGlobalSearch({ onSelect }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const ref = useRef(null);
  const isMobile = useIsMobile();
  // On mobile the on-screen keyboard claims roughly the lower half of the
  // viewport, so a fixed 320px result panel can open behind it with its lower
  // rows unreachable. Clamp the panel to a keyboard-safe slice of the viewport
  // (never taller than the original 320px) so the list scrolls within what's
  // visible above the keyboard. Desktop keeps the exact 320px cap.
  const dropdownMaxHeight = isMobile ? 'min(320px, 45vh)' : 320;

  const q = query.trim();
  const results = useMemo(() => (q ? matchCompendium(q, compendiumGlobalSearchIndex()) : []), [q]);

  // Close on click-outside.
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => document.removeEventListener('pointerdown', onPointerDown, true);
  }, [open]);

  const choose = (entry) => {
    if (!entry) return;
    // No raw `query`: free-typed search text is user content, not a coarse
    // enum/band/count, and COMPENDIUM_SEARCH is essential-class (mirrored to the
    // third-party provider). term+tab — the chosen catalog entry — already carry
    // the intent-atlas value as controlled vocabulary (finding
    // components-dossier-library-6).
    Funnel.track(EVENTS.COMPENDIUM_SEARCH, {
      term: entry.term,
      tab: entry.tab,
    });
    setOpen(false);
    setQuery('');
    if (typeof onSelect === 'function') onSelect(entry);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') { setOpen(false); return; }
    if (!results.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive(a => Math.min(a + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(a => Math.max(a - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(results[active]);
    }
  };

  const showDropdown = open && results.length > 0;
  const showEmpty = open && q.length > 0 && results.length === 0;

  // In the site grammar (the accepted sample's rule B): the field under the page's head, its clear
  // control inside it, and the drop list a ruled list on the paper under it. Behaviour as before.
  return (
    <>
    {/* Its label stands above it and stays while the reader types (T-49 point 3 (g)). */}
    <span id="cx-global-search-label" className="sg-label cx-field-label">Search the Compendium</span>
    <div ref={ref} className="cx-hubsearch cx-field">
      <input
        id="cx-global-search"
        aria-labelledby="cx-global-search-label"
        className="cx-search"
        placeholder={GLOBAL_SEARCH_EXAMPLE}
        value={query}
        onChange={(e) => { setQuery(e.target.value); setActive(0); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        role="combobox"
        aria-expanded={showDropdown}
        aria-controls="compendium-search-results"
        aria-activedescendant={showDropdown ? `compendium-opt-${active}` : undefined}
        autoComplete="off"
      />
      {query && (
        <span className="cx-clear">
          <IconButton
            glyph="×"
            label="Clear search"
            tone="ghost"
            size="sm"
            onClick={() => { setQuery(''); setActive(0); setOpen(false); }}
          />
        </span>
      )}

      {showDropdown && (
        <div id="compendium-search-results" role="listbox" className="cx-drop" style={{ maxHeight: dropdownMaxHeight }}>
          {results.map((r, i) => (
            <div key={r.id} id={`compendium-opt-${i}`} role="option" aria-selected={i === active} aria-label={`${r.term} (${r.category})`}>
              <button type="button" className="cx-opt" onMouseEnter={() => setActive(i)} onClick={() => choose(r)}>
                <span className="cx-opt-term">{r.term}{r.doors && <UnderDevelopmentMark doors={r.doors} />}</span>
                <span className="cx-opt-cat">{r.category}</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {showEmpty && (
        <div className="cx-drop cx-drop--none">
          <span>
            No entry matches &ldquo;{q}&rdquo;. Try the name of a size, institution, archetype, trade route, or crisis.
          </span>
          {/* Recovery CTA at the point of failure, not just the X up in the input. */}
          <IconButton glyph="×" label="Clear search" tone="ghost" size="sm" onClick={() => { setQuery(''); setActive(0); setOpen(false); }} />
        </div>
      )}
    </div>
    </>
  );
}
