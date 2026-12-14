/**
 * ControlsStrip — Shared sticky controls header for Institutions, Services, and Trade Dynamics.
 * Renders: search input, action buttons (Force All / Reset / Exclude All / Expand / Collapse),
 * stats row (No overrides active | X forced · Y excluded), and filter pills (All / Forced / Excluded).
 *
 * ON THE SHEET (SITE-PAGE CREATE I, 2026-12-09, section (e)): its three callers are the panels inside Create Advanced's
 * constraint folds, so the strip is drawn as the sheet's line by Create's own stylesheet (src/styles/createForms.css,
 * `cr-strip*` under `.sg`): no band (the CARD_HDR fill and its edge), not sticky over the list, the search field
 * square at 14 px, the buttons the page's square chips (crChip.js; a filter's chosen chip dark and heavier, told by
 * the aria-pressed it carried), the counts, the "All sizes" word and the legend at 14 px in ink, the bar between the
 * two button groups gone. Every word, name, state and act as before.
 *
 * SITE-PAGE CREATE R, cure (k) (the owner's word of 2026-12-11, E-48 point 3): while the caller's list is narrowed (a
 * text, a filter other than "All", or both) the three bulk buttons act on the rows it shows and read "Force Shown",
 * "Reset Shown" and "Exclude Shown"; at rest they act on the whole list and read as before.
 * @enforced-by tests/components/sectionSearch.test.jsx
 */
import {X} from 'lucide-react';
import { useRef } from 'react';
import Button from './primitives/Button.jsx';
import { crChipStyle } from './generate/crChip.js';
import IconButton from './primitives/IconButton.jsx';

// The strip's search box as its own part (SITE-PAGE CREATE L, commit 2a): today's markup moved unchanged, so the one
// search of Create's "Institutions, services and trade" section can stand on the section's line with the same field.
// The strip draws it only when its caller gives `setSearch`. SITE-PAGE CREATE R, cures (g) and (l) (the owner's word,
// E-48 point 4): after "Clear search" the focus stands in the field; with a text standing, Escape in the field empties it
// the same way, the focus staying, and the key goes no further; with the field empty Escape is left alone.
export function StripSearch({ search, setSearch, placeholder = 'Search…' }) {
  const field = useRef(null);
  const clear = () => { setSearch(''); field.current?.focus(); };
  return (
    <div className="cr-strip-search">
      <input
        ref={field}
        value={search}
        onChange={e => setSearch(e.target.value)}
        onKeyDown={e => { if (e.key === 'Escape' && search) { e.preventDefault(); e.stopPropagation(); clear(); } }}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      {search && (
        <span className="cr-strip-clear">
          <IconButton Icon={X} glyph="×" label="Clear search" tone="ghost" size="sm" onClick={clear} />
        </span>
      )}
    </div>
  );
}

export default function ControlsStrip({
  // Search
  search, setSearch, placeholder = 'Search…',
  // Action buttons; `narrowed` (SITE-PAGE CREATE R, cure (k)): the caller's list is narrowed by a text or a filter, so the
  // three act on the rows it shows and say so
  onForceAll, onReset, onExcludeAll, narrowed = false,
  onExpandAll, onCollapseAll,
  // Counts for stats row
  forcedCount = 0, excludedCount = 0,
  // Filter pills
  filterMode = 'all', setFilterMode,
  // Optional extras
  tier,               // shows ALL TIERS badge if tier==='all'
  showLegend = true,  // shows "Click: Allow → Force → Exclude" legend
  extraStats = null,  // any extra JSX to render in stats row
}) {
  const ForcedPill = forcedCount > 0
    ? <span className="cr-strip-strong">{forcedCount} forced</span>
    : null;
  const ExcludedPill = excludedCount > 0
    ? <span>{excludedCount} excluded</span>
    : null;

  return (
    <div className="cr-strip">
      {/* Search + action buttons */}
      <div className="cr-strip-row">
        {setSearch && <StripSearch search={search} setSearch={setSearch} placeholder={placeholder} />}
        <Button onClick={onForceAll} variant="secondary" style={crChipStyle(false)}>{narrowed ? 'Force Shown' : 'Force All'}</Button>
        <Button onClick={onReset} variant="secondary" style={crChipStyle(false)}>{narrowed ? 'Reset Shown' : 'Reset'}</Button>
        <Button onClick={onExcludeAll} variant="secondary" style={crChipStyle(false)}>{narrowed ? 'Exclude Shown' : 'Exclude All'}</Button>
        {onExpandAll  && <Button onClick={onExpandAll}  variant="secondary" style={crChipStyle(false)}>Expand All</Button>}
        {onCollapseAll && <Button onClick={onCollapseAll} variant="secondary" style={crChipStyle(false)}>Collapse All</Button>}
      </div>

      {/* Stats + filter pills */}
      <div className="cr-strip-row">
        <span className="cr-strip-note">
          {forcedCount === 0 && excludedCount === 0
            ? 'No overrides active'
            : <>{ForcedPill}{forcedCount > 0 && excludedCount > 0 && ' · '}{ExcludedPill}</>
          }
        </span>
        {setFilterMode && ['all', 'forced', 'excluded'].map(m => (
          <Button
            key={m}
            onClick={() => setFilterMode(m)}
            variant="secondary"
            style={crChipStyle(filterMode === m)}
            aria-pressed={filterMode === m}
          >
            {m === 'all' ? 'All' : m === 'forced' ? `Forced (${forcedCount})` : `Excluded (${excludedCount})`}
          </Button>
        ))}
        {extraStats}
        {tier === 'all' && (
          <span className="cr-strip-strong">
            All sizes
          </span>
        )}
        {showLegend && (
          <span className="cr-strip-note cr-strip-legend">
            Click: <strong>○ Allow</strong> → <strong>◆ Force</strong> → <strong>✕ Exclude</strong>
          </span>
        )}
      </div>
    </div>
  );
}
