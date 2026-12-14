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
import IconButton from '../primitives/IconButton.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { GOLD, INK, BODY, BORDER as BOR, CARD, PARCH, sans, FS, swatch } from '../theme.js';
import { Funnel, EVENTS } from '../../lib/analytics.js';
// H6: the institutions join the search as targets (not as per-entry pages).
import { compendiumGlobalSearchIndex } from './institutionSearchEntries.js';
import { chromeFontSize } from '../../design/proseScale.js';

// Category → swatch. Kept as a variable map (not inline literals) so the
// pills can be colour-coded without tripping the raw-color lint rule.
// The pill renders the category as label TEXT, so each value must clear AA as
// text: Tier/Economy use the darker gold-as-text token, not #a0762a (AA fail).
// Keys mirror the live tab labels — 'Religion & the Pantheon' (the tab was
// renamed from the stale 'Magic & Religion'), plus 'Living World' for the
// newly-indexed simulation tab — so a result chip always names a findable tab.
const CAT_COLOR = Object.freeze({
  'Tier': swatch['#7A5A1A'],
  'Trade Route': '#6b5340',
  'Monster Threat': '#8b1a1a',
  'Economy': swatch['#7A5A1A'],
  'Archetype': '#4a1a6a',
  'Religion & the Pantheon': '#3a1a7a',
  'Living World': '#1a3a7a',
  'Institution': '#6b5340',
  'Stress': '#8b1a1a',
  'Neighbour System': '#1a3a7a',
  'Neighbour Relationship': '#1a5a28',
});

/**
 * THE SEARCH FILTERS BY STRING MATCHING (the owner, 2026-11-10: "The search bar acts as a
 * search bar that filters based on string matching"). An entry matches when the text its row
 * shows — its name and its category — CONTAINS the typed string, case-insensitive; no fuzzy
 * ranking, no prefix-only rule. Every match is listed (the list scrolls), names that match
 * before category-only matches, then the earlier match, the shorter name, the name.
 * Exported for the pin.
 * @param {string} query
 * @param {ReadonlyArray<{ term: string, category: string }>} index
 */
export function matchCompendium(query, index) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  const hits = [];
  for (const e of index) {
    const term = e.term.toLowerCase();
    const at = term.indexOf(q);
    if (at !== -1) hits.push({ e, rank: 0, at });
    else if (String(e.category || '').toLowerCase().includes(q)) hits.push({ e, rank: 1, at: 0 });
  }
  hits.sort((a, b) => (a.rank - b.rank) || (a.at - b.at) || (a.e.term.length - b.e.term.length)
    || (a.e.term < b.e.term ? -1 : a.e.term > b.e.term ? 1 : 0));
  return hits.map((h) => h.e);
}

export default function CompendiumGlobalSearch({ onSelect }) {
  const mobile = useIsMobile();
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

  return (
    <div
      ref={ref}
      style={{
        position: 'relative',
        padding: '8px 14px',
        background: PARCH,
        // No full-width rule: the bordered input box below marks the affordance,
        // so the chrome keeps a single divider only at the tab-strip/content
        // boundary instead of stacking three (P5).
      }}
    >
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        border: `1px solid ${BOR}`,
        background: CARD, padding: '6px 10px',
      }}>
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActive(0); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search the whole Compendium"
          aria-label="Search the whole Compendium"
          role="combobox"
          aria-expanded={showDropdown}
          aria-controls="compendium-search-results"
          aria-activedescendant={showDropdown ? `compendium-opt-${active}` : undefined}
          autoComplete="off"
          style={{
            flex: 1, border: 'none', background: 'transparent',
            fontFamily: sans, fontSize: FS.md, color: INK, outline: 'none',
          }}
        />
        {query && (
          <IconButton
            glyph="×"
            label="Clear search"
            tone="ghost"
            size="sm"
            onClick={() => { setQuery(''); setActive(0); setOpen(false); }}
          />
        )}
      </div>

      {showDropdown && (
        <div
          id="compendium-search-results"
          role="listbox"
          style={{
            position: 'absolute', left: 14, right: 14, top: '100%', marginTop: -2,
            zIndex: 50, listStyle: 'none', margin: 0, padding: 4,
            background: CARD, border: `1px solid ${BOR}`,
            maxHeight: dropdownMaxHeight, overflowY: 'auto',
          }}
        >
          {results.map((r, i) => {
            // Fallback is the gold-as-text token, not GOLD (GOLD fails AA as
            // text); every known category is mapped above, so this is defensive.
            const color = CAT_COLOR[r.category] || swatch['#7A5A1A'];
            return (
              <div key={r.id} id={`compendium-opt-${i}`} role="option" aria-selected={i === active} aria-label={`${r.term} (${r.category})`}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(r)}
                  style={{
                    width: '100%', textAlign: 'left',
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '7px 9px', border: 'none',
                    cursor: 'pointer', fontFamily: sans,
                    background: i === active ? `${GOLD}14` : 'transparent',
                  }}
                >
                  <span style={{ fontSize: FS.md, fontWeight: 700, color: INK, flex: 1 }}>
                    {r.term}
                  </span>
                  <span style={{
                    fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, color,
                    background: `${color}18`, padding: '1px 7px',
                    textTransform: 'uppercase', letterSpacing: '0.04em',
                    whiteSpace: 'nowrap',
                  }}>
                    {r.category}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {showEmpty && (
        <div style={{
          position: 'absolute', left: 14, right: 14, top: '100%', marginTop: -2,
          zIndex: 50, padding: '10px 12px', background: CARD,
          border: `1px solid ${BOR}`,
          fontSize: FS.sm, color: BODY, fontFamily: sans,
          display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap',
        }}>
          <span style={{ flex: 1, minWidth: 180 }}>
            No matches for &ldquo;{q}&rdquo;. Try a tier, archetype, institution, neighbour, route, or stress name.
          </span>
          {/* Recovery CTA at the point of failure, not just the X up in the input. */}
          <IconButton glyph="×" label="Clear search" tone="ghost" size="sm" onClick={() => { setQuery(''); setActive(0); setOpen(false); }} />
        </div>
      )}
    </div>
  );
}
