/**
 * LibraryToolbar.jsx — campaign-aware library toolbar.
 *
 * Drops above the saves list in SettlementsPanel. The DEFAULT face stays
 * uncluttered for a new DM: `Search · Sort · Filters▾ · Select`. All filter chips
 * — including the now-wired orphaned `draftOnly`/`hasPendingEdits` and the new
 * living-world filters (At war / Has deity / In crisis / campaign selector) — live
 * behind the `Filters▾` disclosure.
 *
 * Pure controlled component — owns no state EXCEPT the local Filters▾ open/closed
 * toggle. The parent (SettlementsPanel) holds {query, sort, filters} and passes
 * setters in. Output is consumed by `applyLibraryFilters(saves, state, context)`
 * (exported below for shared use + tested in isolation). The living-world filters
 * (atWar / inCrisis) need a per-save `context` the parent supplies (the resolved
 * worldState + a needsAttention predicate) so the toolbar never recomputes the
 * geopolitical/health state a divergent way.
 *
 * Rendered by the parent (SettlementsPanel) above the saves list
 * whenever the user has at least one save.
 */

import { foldNameMarks } from '../../domain/display/nameMarks.js';
import { useState } from 'react';
import { sans, FS, SP, BORDER, PARCH, INK, MUTED, BODY, swatch } from '../theme.js';
import { isCanonSave, savePhase } from '../../domain/campaign/canon.js';
import { isPhantomSave } from '../../domain/edit/phantoms.js';
import { settlementSignals, needsAttention, healthPip } from '../settlements/livingWorldSignals.js';
import { isDestroyedRow } from '../map/heraldRegister.js';
import Button from '../primitives/Button.jsx';
import Segmented from '../primitives/Segmented.jsx';
import Badge from '../primitives/Badge.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';
import { DOOR, doorClosed } from '../../lib/underDevelopment.js';
// The search field draws no clear mark of the browser's own: the word "Clear" alone clears (LOOK SITE 3).
import '../../styles/libraryToolbar.css';
import { compareNames, orderByName } from '../../design/organic/lookOrder.js';

/**
 * THE DOORS (lib/underDevelopment.js; the chair's ruling E-51 point 5 (d)): a filter that can match
 * nothing while its door is closed is not drawn, and A FILTER THAT IS NOT DRAWN IS NOT APPLIED.
 * "At war" needs the Realm; "Has deity" needs the Realm or custom content (no open road gives a
 * town a patron deity while both are closed). Asked at each read, so the doors' opening brings
 * both back with no other change.
 * @returns {Set<string>} the filter keys withheld now
 */
function withheldFilterKeys() {
  const out = new Set();
  if (doorClosed(DOOR.REALM)) out.add('atWar');
  if (doorClosed(DOOR.REALM) && doorClosed(DOOR.CUSTOM_CONTENT)) out.add('hasDeity');
  return out;
}

/** Sort options. Stable keys; renames break callers. */
export const SORT_OPTIONS = Object.freeze({
  recent: { label: 'Recent', compare: (a, b) =>
    Number(b.savedAt || b.campaignState?.editedAt || 0) -
    Number(a.savedAt || a.campaignState?.editedAt || 0) },
  name:   { label: 'Name',   compare: (a, b) =>
    compareNames(String(a.name || ''), String(b.name || '')) },
  tier:   { label: 'Size',   compare: (a, b) => {
    const order = { thorp: 0, hamlet: 1, village: 2, town: 3, city: 4, capital: 5, metropolis: 6 };
    return (order[a.tier] ?? 99) - (order[b.tier] ?? 99);
  } },
  // "Needs attention" — float strained/critical settlements up. The
  // severity is the worst 4-dim health band (deriveSystemState via healthPip);
  // higher severity = needs more attention = sorts first. Ties fall back to
  // recency so the order stays stable.
  attention: { label: 'Needs attention', compare: (a, b) =>
    (attentionSeverity(b) - attentionSeverity(a)) ||
    (Number(b.savedAt || b.campaignState?.editedAt || 0) - Number(a.savedAt || a.campaignState?.editedAt || 0)) },
});

/** The sort box's choices as drawn: Recent (the starting choice), then A to Z by the words printed (LISTS 139). */
const SORTS_DRAWN = [['recent', SORT_OPTIONS.recent], ...orderByName(Object.entries(SORT_OPTIONS).filter(([key]) => key !== 'recent'), ([, opt]) => opt.label)];

/** Worst-band severity (0..3) for the "Needs attention" sort, off the settlement's
 *  own derived health. 0 (Stable) when absent — a healthy/sparse save sinks. */
function attentionSeverity(save) {
  const sett = save?.settlement;
  if (!sett) return 0;
  // A destroyed town has no live health to rank: the derivation still bands the
  // blob it had when it stood, so without this it could out-rank a standing
  // settlement in "Needs attention". Same reason the Library card suppresses its
  // pip; asked of the SAVE ROW, where "destroyed" is canon (isDestroyedRow).
  if (isDestroyedRow(save)) return 0;
  return healthPip(sett)?.severity || 0;
}

/**
 * Pure pipeline: query → filter → sort → result list.
 * Exported so SettlementsPanel can reuse it and tests can pin behavior.
 *
 * @param {Array<any>} saves
 * @param {{ query?: string, sort?: string, filters?: Record<string, any> }} [state]
 * @param {{
 *   liveWorldFor?: (save: any) => ({ worldState: any, regionalGraph: any } | null),
 *   campaignIdFor?: (save: any) => (string | null),
 * }} [context]  Per-save resolvers the living-world filters need (atWar / campaign).
 *   When absent, atWar matches nothing and the campaign filter matches nothing —
 *   so a caller without campaign context degrades to the static filters only.
 */
export function applyLibraryFilters(saves, { query = '', sort = 'recent', filters = {} } = {}, context = {}) {
  if (!Array.isArray(saves)) return [];
  // ⛔ EM-F1 — A PHANTOM IS NEVER ON THE SHELF, BEFORE ANY QUERY, CHIP OR SORT IS READ.
  // A phantom counterparty is a save (design §2.8: it persists as a save blob, so the
  // neighbour back-link resolves it like any other), and it is an OFF-STAGE prop, not a
  // settlement the DM keeps. Hiding it here rather than at one of the chips is what makes
  // "hidden from the shelf" total: a phantom cannot be surfaced by searching its name,
  // by clearing every filter, or by a sort that floats it. The predicate is the domain's
  // one reading of the discriminant, never a second spelling of it.
  let out = saves.filter((save) => !isPhantomSave(save));
  const withheld = withheldFilterKeys();

  if (query && query.trim()) {
    const q = foldNameMarks(query.trim().toLowerCase());
    out = out.filter(s => {
      const fields = [
        s.name,
        s.tier,
        s.settlement?.name,
        s.settlement?.config?.tradeRouteAccess,
        // NPC names — search spans saves + NPCs + factions, so include them here
        ...(Array.isArray(s.settlement?.npcs)
          ? s.settlement.npcs.map(n => n.name).slice(0, 50)
          : []),
        // Faction names — the powers (PEOPLE-5A: the NPC grouping is not read)
        ...(Array.isArray(s.settlement?.powerStructure?.factions)
          ? s.settlement.powerStructure.factions.map(f => f.faction || f.name).slice(0, 20)
          : []),
      ];
      return fields.some(f => typeof f === 'string' && foldNameMarks(f.toLowerCase()).includes(q));
    });
  }

  // ── Phase / structure filters (existing + the now-WIRED orphaned ones) ──────
  if (filters.canonOnly) {
    out = out.filter(isCanonSave);
  }
  if (filters.draftOnly) {
    out = out.filter(s => !isCanonSave(s) && savePhase(s) === 'draft');
  }
  if (filters.hasNeighbours) {
    // The neighbour list lives at settlement.neighbourNetwork (mirrored to the
    // Supabase row's neighbour_links); the old top-level save.neighbourLinks
    // field never exists, so this chip always returned nothing.
    out = out.filter(s =>
      (s.settlement?.neighbourNetwork?.length > 0) ||
      (Array.isArray(s.neighbour_links) && s.neighbour_links.length > 0));
  }
  if (filters.hasPendingEdits) {
    out = out.filter(s => s.campaignState?.editedAt && s.campaignState?.editedAt !== s.campaignState?.canonizedAt);
  }

  // ── Living-world filters ────────────────────────────────────────────────────
  // Has deity is settlement-local (the embedded snapshot), so it needs no context.
  if (filters.hasDeity && !withheld.has('hasDeity')) {
    out = out.filter(s => !!s.settlement?.config?.primaryDeitySnapshot?.name);
  }
  // In crisis floats off the SAME health derivation as the "Needs attention" sort
  // (deriveSystemState) — a strained/critical band. Pure function of the save.
  if (filters.inCrisis) {
    // A town the canon records as destroyed is not in crisis — it is over. Without
    // this the same stale derivation that fed the sort would surface it here too.
    out = out.filter(s => !isDestroyedRow(s) && needsAttention(s.settlement));
  }
  // At war reads the LIVE campaign worldState the parent resolves per save. With
  // no context (e.g. an isolated test without campaign wiring) it matches nothing.
  if (filters.atWar && !withheld.has('atWar')) {
    const liveWorldFor = typeof context.liveWorldFor === 'function' ? context.liveWorldFor : null;
    out = liveWorldFor
      ? out.filter(s => {
          const live = liveWorldFor(s);
          if (!live?.worldState) return false;
          const model = settlementSignals({
            settlement: s.settlement,
            settlementId: s.id,
            worldState: live.worldState,
            regionalGraph: live.regionalGraph,
          });
          return !!model.war;
        })
      : [];
  }
  // Campaign selector — restrict to one campaign's members via the parent resolver.
  if (filters.campaignId) {
    const campaignIdFor = typeof context.campaignIdFor === 'function' ? context.campaignIdFor : null;
    out = campaignIdFor
      ? out.filter(s => String(campaignIdFor(s)) === String(filters.campaignId))
      : [];
  }

  const sortFn = SORT_OPTIONS[sort]?.compare || SORT_OPTIONS.recent.compare;
  out = [...out].sort(sortFn);

  return out;
}

/**
 * The Library search's temporary text (FIXES 8, (L)): "Search your", the count as it is printed, and ONE example, the name of the first
 * row the list prints (the field finds it by its own rule: a row's name). The face that also searches people and powers says so after the
 * count. With none saved the field says only what it searches, and no example.
 * @param {{ totalCount: number, example?: string }} p
 */
export function libraryFieldWords({ totalCount, example = '' }) {
  if (!totalCount) return 'Search this Library';
  return example ? `Search this Library: ${example}` : 'Search this Library';
}

export default function LibraryToolbar({
  query, setQuery,
  sort, setSort,
  filters, setFilters,
  totalCount,
  example = '',
  visibleCount,
  selectMode = false,
  onToggleSelectMode,
  minimal = false,
}) {
  const mobile = useIsMobile();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const isMobile = useIsMobile();
  const toggleFilter = (key) => setFilters({ ...filters, [key]: !filters[key] });

  // Phase segment — a front-line lens over the same canonOnly/draftOnly filter
  // keys the Filters disclosure used to own. 'all' clears both; 'drafts' sets
  // draftOnly (clears canonOnly); 'canon' sets canonOnly (clears draftOnly).
  const phaseValue = filters?.canonOnly ? 'canon' : filters?.draftOnly ? 'drafts' : 'all';
  const setPhase = (id) => setFilters({
    ...filters,
    canonOnly: id === 'canon' || undefined,
    draftOnly: id === 'drafts' || undefined,
  });
  // The campaign selector is a value, not a boolean — count it once if set.
  // canonOnly/draftOnly are surfaced on the front-line All|Drafts|Canon segment,
  // so they no longer count toward the disclosure's hidden-filter badge.
  const withheld = withheldFilterKeys();
  // THE SEARCH'S LABEL (STRICT F 1, rows 34 to 37; T-49 point 3 (g)): a visible label that stays when the field is typed
  // in, in the kit's small capitals; it is the field's spoken name. The placeholder keeps the count, the minimal face's only
  // statement of it (U23, U50), and its face's reach.
  const searchLabelId = mobile ? 'library-search-label-mobile' : 'library-search-label';
  const searchLabel = (
    // THE FLOORS (FIXES 1, row i-25; the census's table, ruled by the chair at 12:59 UTC on 2026-12-19): the label's ink to the house's #6B5340, ink only.
    <span id={searchLabelId} style={{ fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, color: swatch['#6B5340'], textTransform: 'uppercase', letterSpacing: '0.06em', flexBasis: '100%' }}>Search</span>
  );
  const activeFilterCount = Object.entries(filters || {})
    .filter(([k, v]) => k !== 'canonOnly' && k !== 'draftOnly' && !withheld.has(k) && !!v).length;

  // The phase All|Drafts|Canon lens — a front-line control on desktop, folded
  // into the mobile Filters sheet (so the collapsed mobile toolbar stays Search
  // + Sort + Filters only).
  const phaseSegment = (
    <Segmented
      size="sm"
      ariaLabel="Filter by status"
      options={[
        { id: 'all', label: 'All' },
        { id: 'drafts', label: 'Saved' },
        { id: 'canon', label: 'Canon' },
      ]}
      value={phaseValue}
      onChange={setPhase}
    />
  );

  // The secondary filter chips + campaign select + clear-all. Shared verbatim
  // between the desktop inline disclosure and the mobile Filters row, so a
  // chip can never drift between the two surfaces.
  const secondaryFilters = (
    <>
      {/* A to Z by the words printed (LISTS 141) */}
      {!withheld.has('atWar') && <Button size="sm" variant={filters?.atWar ? 'danger' : 'secondary'} aria-pressed={!!filters?.atWar} onClick={() => toggleFilter('atWar')} title="Show settlements under siege or besieging a neighbour.">At war</Button>}
      {!withheld.has('hasDeity') && <Button size="sm" variant={filters?.hasDeity ? 'gold' : 'secondary'} aria-pressed={!!filters?.hasDeity} onClick={() => toggleFilter('hasDeity')} title="Show settlements with a patron deity.">Has deity</Button>}
      <Button size="sm" variant={filters?.hasNeighbours ? 'gold' : 'secondary'} aria-pressed={!!filters?.hasNeighbours} onClick={() => toggleFilter('hasNeighbours')}>Has neighbours</Button>
      <Button size="sm" variant={filters?.inCrisis ? 'danger' : 'secondary'} aria-pressed={!!filters?.inCrisis} onClick={() => toggleFilter('inCrisis')}>In crisis</Button>
      <Button size="sm" variant={filters?.hasPendingEdits ? 'gold' : 'secondary'} aria-pressed={!!filters?.hasPendingEdits} onClick={() => toggleFilter('hasPendingEdits')}>Pending edits</Button>

      {/* The in-Filters Campaign selector was removed (legibility wave, 2026-07-22):
          campaign folders already slice the list, so it was a second door to the
          same slice. The `filters.campaignId` plumbing (applyLibraryFilters) is
          kept intact for deep links. OWNER-VETOABLE control removal. */}
      {activeFilterCount > 0 && (
        <Button size="sm" variant="ghost" onClick={() => setFilters({})}>Clear filters</Button>
      )}
    </>
  );

  // THE SEARCH FIELD STANDS ON THE PAPER'S TOKEN (LOOK SITE 3; the chair's T-43 point 6 (a)), as the sign-in's own
  // fields do, on all three faces below; its hairline is kept. THE SORT BOX BESIDE IT takes the same ground on its two
  // faces (LOOK SITE 4; the chair's T-46 point 6 (b)).

  // ── Minimal face ──────────────────────────────────────────────────────────
  // Below 5 saves the full six-control face is overkill for finding one town, so
  // the parent renders Search alone (minimal). Sort / phase / Filters / Select
  // return the moment the library grows past four. OWNER-VETOABLE threshold
  // (legibility wave, 2026-07-22) — the gate lives at the SettlementsPanel render
  // site (minimal = saves.length < 5).
  if (minimal) {
    return (
      <div style={{
        padding: `${SP.sm}px 0`,
        display: 'flex', alignItems: 'center', gap: SP.xs, flexWrap: 'wrap',
        fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), color: INK,
      }}>
        {searchLabel}
        <div className="lib-search" style={{
          flex: 1, minWidth: 0, minHeight: 44, boxSizing: 'border-box',
          display: 'flex', alignItems: 'center', gap: SP.xs, padding: '8px 2px',
          borderBottom: `1px solid ${BORDER}`,
        }}>
          <input
            type="search"
            className="sf-library-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-labelledby={searchLabelId}
            placeholder={libraryFieldWords({ totalCount, example })}
            style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', fontFamily: sans, fontSize: FS.sm, color: INK }}
          />
          {query && (
            <Button variant="ghost" size="sm" aria-label="Clear search" onClick={() => setQuery('')}>Clear</Button>
          )}
        </div>
      </div>
    );
  }

  // ── Mobile branch ─────────────────────────────────────────────────────────
  // The desktop toolbar packs Search · Sort · phase segment · Filters · Select ·
  // count into one flexWrap row that collapses into a tall ragged stack on a
  // phone, and the inline Filters disclosure wall-wraps. On mobile we keep only
  // Search + Sort + a Filters trigger on the collapsed face, move the phase lens
  // + every secondary filter into a row the Filters press unfolds (K4), and stack the Select toggle +
  // count below. Desktop rendering is untouched (it falls through to the
  // original return below).
  if (isMobile) {
    return (
      <div style={{
        padding: `${SP.sm}px 0`,
        display: 'flex', flexDirection: 'column', gap: SP.sm,
        fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), color: INK,
      }}>
        {/* Search — full width on its own line so the input isn't squeezed. */}
        {searchLabel}
        <div className="lib-search" style={{
          minHeight: 44, boxSizing: 'border-box',
          display: 'flex', alignItems: 'center', gap: SP.xs,
          padding: '8px 2px',
          borderBottom: `1px solid ${BORDER}`,
        }}>
          <input
            type="search"
            className="sf-library-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-labelledby={searchLabelId}
            placeholder={libraryFieldWords({ totalCount, example })}
            style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', fontFamily: sans, fontSize: FS.sm, color: INK }}
          />
          {query && (
            <Button variant="ghost" size="sm" aria-label="Clear search" onClick={() => setQuery('')}>Clear</Button>
          )}
        </div>

        {/* Sort + Filters trigger — one tidy row that wraps gracefully. */}
        <div style={{ display: 'flex', alignItems: 'center', gap: SP.sm, flexWrap: 'wrap' }}>
          <label htmlFor="library-sort-mobile" style={{
            flex: 1, minWidth: 140,
            display: 'inline-flex', alignItems: 'center', gap: SP.xs,
            minHeight: 44, boxSizing: 'border-box',
            padding: '8px',
            background: PARCH,
            border: `1px solid ${BORDER}`,
            cursor: 'pointer',
          }}>
            <span style={{ color: MUTED, fontWeight: 700 }}>Sort:</span>
            <select
              id="library-sort-mobile"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', fontFamily: sans, fontSize: FS.sm, color: INK, fontWeight: 600, cursor: 'pointer' }}
            >
              {SORTS_DRAWN.map(([key, opt]) => (
                <option key={key} value={key}>{opt.label}</option>
              ))}
            </select>
          </label>

          {/* K4 IN PLACE (POP-UPS 7, unit (5); the chair's ruling of 19:43 UTC on 2026-12-20): the Filters press unfolds a row
              under itself in the page's flow, holding the phase lens + every secondary filter; a second press folds it. No sheet,
              no scrim, no layer. The count badge surfaces active secondary filters; the phase lens is shown but not counted
              (matches the desktop badge rule). */}
          <Button
            variant={activeFilterCount > 0 ? 'gold' : 'secondary'}
            aria-expanded={filtersOpen}
            aria-controls="library-filter-panel"
            onClick={() => setFiltersOpen(o => !o)}
          >
            Filters
            {activeFilterCount > 0 && <Badge tone="muted">{activeFilterCount}</Badge>}
          </Button>
          {filtersOpen && (
            <div style={{ flexBasis: '100%', display: 'flex', flexDirection: 'column', gap: SP.md, fontFamily: sans, fontSize: FS.sm, color: INK }}>
              <div>
                <div style={{ fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: SP.xs }}>Status</div>
                {phaseSegment}
              </div>
              <div
                id="library-filter-panel"
                data-testid="library-filter-panel"
                style={{ display: 'flex', alignItems: 'center', gap: SP.xs, flexWrap: 'wrap' }}
              >
                {secondaryFilters}
              </div>
            </div>
          )}
        </div>

        {/* Select toggle + result count — the count is a scan fact (BODY, AA). */}
        <div style={{ display: 'flex', alignItems: 'center', gap: SP.sm, flexWrap: 'wrap' }}>
          {onToggleSelectMode && (
            <Button
              size="sm"
              variant={selectMode ? 'gold' : 'secondary'}
              aria-pressed={selectMode}
              onClick={() => onToggleSelectMode()}
            >
              Select
            </Button>
          )}
          <span style={{ marginLeft: 'auto', fontSize: chromeFontSize(FS.xs, mobile), color: BODY }}>
            {visibleCount === totalCount
              ? `${totalCount} settlement${totalCount === 1 ? '' : 's'}`
              : `${visibleCount} of ${totalCount}`}
            {activeFilterCount > 0 && `, ${activeFilterCount} filter${activeFilterCount === 1 ? '' : 's'}`}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      // Tint-only strip (no perimeter border) — matches the demoted, borderless
      // SaveQuotaMeter so the framing band recedes under blur and the town cards
      // below survive as the focal layer. The inner inputs carry their own borders.
      padding: `${SP.sm}px 0`,
      display: 'flex', alignItems: 'center', gap: SP.sm, flexWrap: 'wrap',
      fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), color: INK,
    }}>
      {/* Search */}
      {searchLabel}
      <div className="lib-search" style={{
        flex: 1, minWidth: 180, minHeight: 44, boxSizing: 'border-box',
        display: 'flex', alignItems: 'center', gap: SP.xs,
        padding: '8px 2px',
        borderBottom: `1px solid ${BORDER}`,
      }}>
        <input
          type="search"
          className="sf-library-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-labelledby={searchLabelId}
          placeholder={libraryFieldWords({ totalCount, example })}
          style={{
            flex: 1, border: 'none', outline: 'none',
            background: 'transparent', fontFamily: sans,
            fontSize: chromeFontSize(FS.xs, mobile), color: INK,
          }}
        />
        {query && (
          <Button variant="ghost" size="sm" aria-label="Clear search" onClick={() => setQuery('')}>Clear</Button>
        )}
      </div>

      {/* Sort */}
      <label htmlFor="library-sort" style={{
        display: 'inline-flex', alignItems: 'center', gap: SP.xs,
        minHeight: 44, boxSizing: 'border-box',
        padding: '8px',
        background: PARCH,
        border: `1px solid ${BORDER}`,
        cursor: 'pointer',
      }}>
        <span style={{ color: MUTED, fontWeight: 700 }}>Sort:</span>
        <select
          id="library-sort"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          style={{
            background: 'transparent', border: 'none', outline: 'none',
            fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), color: INK, fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {SORTS_DRAWN.map(([key, opt]) => (
            <option key={key} value={key}>{opt.label}</option>
          ))}
        </select>
      </label>

      {/* Phase segment — front-line All | Drafts | Canon lens. Mutually exclusive,
          so a Segmented pill group reads the three views at a glance where the old
          Canon/Draft chips were buried behind Filters▾. Wired to the same
          canonOnly/draftOnly filter keys; the secondary filters stay in the
          disclosure below. */}
      <Segmented
        size="sm"
        ariaLabel="Filter by status"
        options={[
          { id: 'all', label: 'All' },
          { id: 'drafts', label: 'Saved' },
          { id: 'canon', label: 'Canon' },
        ]}
        value={phaseValue}
        onChange={setPhase}
      />

      {/* Filters▾ disclosure — keeps the default toolbar uncluttered for a new DM.
          All chips (incl. the now-wired draftOnly / hasPendingEdits + the new
          living-world filters) live behind this. */}
      <Button
        size="sm"
        variant={filtersOpen || activeFilterCount > 0 ? 'gold' : 'secondary'}
        aria-expanded={filtersOpen}
        aria-controls="library-filter-panel"
        onClick={() => setFiltersOpen(o => !o)}
      >
        Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''} {filtersOpen ? '▾' : '▴'}
      </Button>

      {/* Select (bulk multi-select) toggle */}
      {onToggleSelectMode && (
        <Button
          size="sm"
          variant={selectMode ? 'gold' : 'secondary'}
          aria-pressed={selectMode}
          onClick={() => onToggleSelectMode()}
        >
          Select
        </Button>
      )}

      {/* Result count — BODY (ink-600, 9.95:1), not MUTED (3.57:1, fails AA):
          the visible/total count is a scan fact the GM reads, not chrome (P7). */}
      <span style={{
        marginLeft: 'auto',
        fontSize: chromeFontSize(FS.xs, mobile), color: BODY,
      }}>
        {visibleCount === totalCount
          ? `${totalCount} settlement${totalCount === 1 ? '' : 's'}`
          : `${visibleCount} of ${totalCount}`}
        {activeFilterCount > 0 && `, ${activeFilterCount} filter${activeFilterCount === 1 ? '' : 's'}`}
      </span>

      {/* ── Filter panel (collapsible) ────────────────────────────────────── */}
      {filtersOpen && (
        <div
          id="library-filter-panel"
          data-testid="library-filter-panel"
          style={{
            flexBasis: '100%', display: 'flex', alignItems: 'center', gap: SP.xs,
            flexWrap: 'wrap', paddingTop: SP.xs, borderTop: `1px solid ${BORDER}`, marginTop: 2,
          }}
        >
          {/* Phase — All | Drafts | Canon now lives on the front-line Segmented
              control above; the disclosure keeps the secondary filters only, from
              the SAME shared `secondaryFilters` node the mobile Filters row renders,
              so a chip can never drift between the two surfaces. */}
          {secondaryFilters}
        </div>
      )}
    </div>
  );
}
