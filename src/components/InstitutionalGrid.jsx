import React, { useState, useMemo, useEffect, useRef, useDeferredValue } from 'react';
import {filterCatalogForMagic} from '../domain/magicFilter.js';
import ControlsStrip from './ControlsStrip.jsx';
import Button from './primitives/Button.jsx';
import { GOLD as gold, INK as ink, MUTED as muted, BODY as body, BORDER as border, CARD_HDR, sans, FS, swatch, MUTED } from './theme.js';
import { useStore } from '../store/index.js';
import { selectTierForGrid, selectCurrentCatalog, selectTierInstitutionNames, selectIsManualTier } from '../store/selectors.js';
// Direct catalog imports keep the generator pipeline out of this
// component's synchronous import graph.
import { getInstitutionalCatalog, getFullCatalogWithTierMeta } from '../generators/lookups.js';
import { truncateAtWord } from '../lib/text.js';

// Category accent colours route through the exact-value swatch escape hatch.
// The handful with no exact swatch key map to the nearest existing entry
// (sub-perceptual near-dupes, consistent with the forked-colour burndown).
const CAT_COLORS = {
  Essential:      swatch['#1A4A2A'],
  Economy:        swatch['#A0762A'],
  Crafts:         swatch['#8A5A20'],
  Religious:      swatch['#1A5A28'],
  Government:     swatch['#2A3A7A'],
  Infrastructure: swatch['#2A5A7A'],
  Defense:        swatch['#8B1A1A'],
  Magic:          swatch['#5A2A8A'],
  Adventuring:    swatch['#2A5A8A'],
  Criminal:       swatch['#4A1A4A'],
  Entertainment:  swatch['#5A3A1A'],
};

function getToggleState(toggles, tier, category, name, isOutOfTier = false) {
  const key = `${tier}::${category}::${name}`;
  const explicit = toggles[key];
  if (explicit) return explicit;
  // Out-of-tier institutions default to excluded (not allow)
  return isOutOfTier
    ? { allow: false, require: false, forceExclude: false, _autoExcluded: true }
    : { allow: true,  require: false, forceExclude: false };
}

// eslint-disable-next-line no-unused-vars -- kept for potential reuse; render path bypasses it
function OutOfTierSection({ category, institutions, tier, toggles, onToggle, forcedCount, allCollapsed }) {
  const [open, setOpen] = React.useState(false);
  const instCount = Object.keys(institutions).length;
  if (instCount === 0) return null;

  // Override getToggleState for out-of-tier: default is EXCLUDED (allow:false), not allow:true
  const getOutToggleState = (name) => {
    const key = `${tier}::${category}::${name}`;
    const explicit = toggles[key];
    if (explicit) return explicit;
    return { allow: false, require: false, forceExclude: false }; // excluded by default
  };

  const handleToggle = (name, _instDef) => {
    const cur = getOutToggleState(name);
    const key = `${tier}::${category}::${name}`;
    // Cycle: excluded → forced → excluded (no "allow" for out-of-tier)
    if (cur.require) {
      onToggle(key, { allow: false, require: false, forceExclude: false }); // back to excluded
    } else {
      onToggle(key, { allow: false, require: true, forceExclude: false }); // force in
    }
  };

  return (
    <div style={{ marginBottom: 6 }}>
      <Button
        variant="secondary"
        fullWidth
        onClick={() => setOpen(o => !o)}
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: 8,
          padding: '5px 10px', background: swatch['#F5F0E8'],
          border: `1px dashed ${swatch['#C8B89A']}`, minHeight: 0,
          textAlign: 'left', fontWeight: 400, marginBottom: open ? 4 : 0,
        }}
      >
        <span style={{ fontSize: FS.xxs, color: MUTED }}>▸</span>
        <span style={{ fontSize: FS.xxs, fontWeight: 700, color: MUTED, flex: 1,
          textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Other-tier options ({instCount})
        </span>
        {forcedCount > 0 && (
          <span style={{ fontSize: FS.micro, fontWeight: 800, color: swatch['#8A3010'],
            background: swatch['#FDF0E8'], border: `1px solid ${swatch['#E08040']}`,
            padding: '1px 6px' }}>
            {forcedCount} forced in
          </span>
        )}
        <span style={{ fontSize: FS.micro, color: MUTED, fontStyle: 'italic' }}>
          {open ? '▲ hide' : '▼ show'}
        </span>
      </Button>

      {open && !allCollapsed && (
        <div style={{ paddingLeft: 8, display: 'flex', flexDirection: 'column', gap: 3 }}>
          <div style={{ fontSize: FS.xxs, color: MUTED, fontStyle: 'italic', marginBottom: 4, padding: '2px 6px',
            background: swatch['#FAF8F4'], border: `1px solid ${swatch['#E8DCC8']}` }}>
            These institutions are excluded by default. Click to force-include. Contradictions will appear in the Viability tab.
          </div>
          {Object.entries(institutions).sort(([a],[b])=>a.localeCompare(b)).map(([name, instDef]) => {
            const st = getOutToggleState(name);
            const isForced = st.require;
            return (
              <div key={name}
                role="button"
                tabIndex={0}
                onClick={() => handleToggle(name, instDef)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleToggle(name, instDef); } }}
                onFocus={(e) => { e.currentTarget.style.outline = `2px solid ${gold}`; e.currentTarget.style.outlineOffset = '2px'; }}
                onBlur={(e) => { e.currentTarget.style.outline = 'none'; }}
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: 8,
                  padding: '5px 8px', cursor: 'pointer',
                  background: isForced ? swatch['#FDF0E8'] : swatch['#FAF8F4'],
                  border: `1px ${isForced ? 'solid' : 'dashed'} ${isForced ? swatch['#E08040'] : swatch['#D8C8A8']}`,
                  opacity: isForced ? 1 : 0.65,
                  transition: 'all 0.15s',
                }}
              >
                <div style={{
                  width: 14, height: 14, marginTop: 1, flexShrink: 0,
                  background: isForced ? swatch['#C05010'] : 'transparent',
                  border: `2px solid ${isForced ? swatch['#C05010'] : swatch['#A08060']}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {isForced && <span style={{ fontSize: FS.micro, color: swatch.white, fontWeight: 900 }}>F</span>}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: FS['11.5'], fontWeight: isForced ? 700 : 500,
                    color: isForced ? swatch['#8A3010'] : swatch['#6B5340'] }}>
                    {name}
                    {instDef.nativeTier && (
                      <span style={{ fontSize: FS.micro, fontWeight: 600, marginLeft: 6,
                        color: MUTED, background: swatch['#F0E8D8'],
                        border: `1px solid ${swatch['#D8C8A8']}`, padding: '0 4px' }}>
                        {instDef.nativeTier}
                      </span>
                    )}
                  </div>
                  {instDef.desc && (
                    <div style={{ fontSize: FS.xxs, color: MUTED, marginTop: 1, lineHeight: 1.4 }}>
                      {truncateAtWord(instDef.desc, 80)}
                    </div>
                  )}
                </div>
                {isForced && (
                  <span style={{ fontSize: FS.micro, fontWeight: 800, color: swatch['#8A3010'],
                    background: swatch['#FDF0E8'], border: `1px solid ${swatch['#E08040']}`,
                    padding: '1px 5px', flexShrink: 0 }}>Forced</span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function InstitutionCard({ name, def, tier, category, state, onToggle, isOutOfTier }) {
  const { allow, require: req, forceExclude } = state;
  const catColor = CAT_COLORS[category] || muted;
  const reqOverridden = def.required && forceExclude;
  const isExcluded   = forceExclude || (!allow && !req && !def.required);
  const _isDimmed     = isExcluded || (isOutOfTier && !req);

  const handleClick = () => {
    if (def.required) {
      onToggle(tier, category, name, forceExclude ? 'allow' : 'exclude');
      return;
    }
    if (isOutOfTier) {
      // Out-of-tier: auto-excluded ↔ forced (two-state)
      if (req) onToggle(tier, category, name, 'clear');
      else     onToggle(tier, category, name, 'require');
      return;
    }
    // Normal in-tier cycle: allow → require → exclude → allow
    if (allow && !req && !forceExclude) onToggle(tier, category, name, 'require');
    else if (req)                        onToggle(tier, category, name, 'exclude');
    else                                 onToggle(tier, category, name, 'allow');
  };

  const borderLeft = reqOverridden     ? `3px solid ${swatch['#8B1A1A']}`
    : req && isOutOfTier               ? `3px solid ${swatch['#C05010']}`
    : req                              ? `3px solid ${catColor}`
    : def.required && !reqOverridden   ? `3px solid ${catColor}60`
    : '3px solid transparent';

  const bg = reqOverridden             ? swatch['#FDF0F0']
    : req && isOutOfTier               ? swatch['#FFF0E0']
    : req                              ? swatch['#F0E8D8']
    : swatch['#FAF6EF'];

  const nameColor = reqOverridden ? swatch['#8B1A1A']
    : req && isOutOfTier         ? swatch['#8A3010']
    : req                        ? catColor
    : isExcluded                 ? muted
    : ink;

  // Two channels for every pole of the constraint (P7): excluded carries an
  // uppercase EXCLUDED text label, not strikethrough + opacity alone, mirroring
  // the Forced chip so colour is never the sole carrier of state.
  const labelText = reqOverridden                  ? '✕ Overridden'
    : def.required && !reqOverridden               ? 'Required'
    : req && isOutOfTier                           ? 'Cross-tier'
    : req                                          ? 'Forced'
    : isExcluded                                   ? 'Excluded'
    : null;

  const labelColor = reqOverridden ? swatch['#8B1A1A']
    : req && isOutOfTier         ? swatch['#8A3010']
    : req                        ? catColor
    : muted;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleClick(e); } }}
      onFocus={(e) => { e.currentTarget.style.outline = `2px solid ${gold}`; e.currentTarget.style.outlineOffset = '-2px'; }}
      onBlur={(e) => { e.currentTarget.style.outline = 'none'; }}
      title={
        reqOverridden           ? 'Force-excluded. Click to restore'
        : isOutOfTier && !req   ? `Out-of-tier (${def.nativeTier || 'other'} tier). Click to force include`
        : isOutOfTier && req    ? 'Cross-tier forced. Click to remove'
        : def.required          ? 'Required. Click to force-exclude'
        : def.desc
      }
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 8,
        padding: '6px 12px 6px 10px',
        background: bg, borderLeft,
        borderBottom: `1px solid ${swatch['#F0E8D8']}`,
        cursor: 'pointer', userSelect: 'none',
        WebkitTapHighlightColor: 'transparent',
        transition: 'all 0.12s',
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 600, fontSize: FS.sm, color: nameColor,
                textDecoration: isExcluded ? 'line-through' : 'none',
                opacity: isExcluded ? 0.7 : 1 }}>{name}</span>
          {def.p !== undefined && (
            <span style={{ fontSize: FS.xxs, color: muted, background: swatch['#F0EAD8'], padding: '0 4px' }}>
              {Math.round((def.p || 0) * 100)}%
            </span>
          )}
          {def.exclusiveGroup && !def.required && (
            <span style={{ fontSize: FS.xxs, color: swatch.danger, background: swatch['#FDF0F0'], padding: '0 4px' }}>
              excl.
            </span>
          )}
          {labelText && (
            <span style={{ fontSize: FS.micro, fontWeight: 700, color: labelColor,
              background: `${labelColor}15`, border: `1px solid ${labelColor}40`,
              padding: '1px 4px',
              textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {labelText}
            </span>
          )}
        </div>
        {def.desc && (
          <p style={{ fontSize: FS.xxs, color: body, margin: '2px 0 0',
            lineHeight: 1.35, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            textDecoration: isExcluded ? 'line-through' : 'none',
            opacity: isExcluded ? 0.6 : 1 }}>
            {def.desc}
          </p>
        )}
      </div>
    </div>
  );
}

function CategorySection({ category, institutions, tier, toggles, onToggle, isEnabled, _onCategoryToggle, forceCollapsed, _isManualTier, _tierInstitutionNames, hidden = false, searching = false, handOpen, onHand, openedBy = false }) {
  // SITE-PAGE CREATE Q, cure (a): a category's own state is held by the fold, by its name, so it outlives a shut fold.
  const [collapsed, setCollapsed] = useFoldState(`collapsed:${category}`, true);
  // A header click AFTER "Collapse All" must still be able to open its own
  // section — otherwise every header is a dead control until "Expand All" is
  // pressed. `localOverride` records that the user has manually toggled this
  // section since the last Collapse All, which lets the local `collapsed` state
  // win over the global `forceCollapsed`. A fresh Collapse All clears it.
  const [localOverride, setLocalOverride] = useFoldState(`override:${category}`, false);
  // Sync local state on the "Collapse All" / "Expand All" edges. Expand All
  // (true → false) clears individual manual collapses; a new Collapse All
  // (false → true) drops any per-section override so the bulk action wins. We
  // mirror the previous forceCollapsed in a ref + useEffect rather than doing
  // the comparison during render (react-hooks/refs forbids ref writes during
  // render; React Compiler enforces the same boundary).
  const prevForce = useRef(forceCollapsed);
  useEffect(() => {
    if (prevForce.current && !forceCollapsed) { setCollapsed(false); setLocalOverride(false); }
    else if (!prevForce.current && forceCollapsed) setLocalOverride(false);
    prevForce.current = forceCollapsed;
    // the held setters (cure (a)) change with the fold's map; the effect is of the forceCollapsed edge alone, as before
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forceCollapsed]);
  const handleHeaderToggle = () => { setLocalOverride(true); setCollapsed(c => !c); };
  // Once the user has toggled this section post-Collapse-All, their local
  // choice governs; otherwise the global bulk collapse does. SITE-PAGE CREATE O, commit 4: while a text stands the
  // section holds a match and stands open unless a person's hand shut it while the text stands (the grid keeps those
  // choices); its own state above is left as it stood before the text, and a section the text hides stays mounted,
  // drawing nothing, so it keeps that state for when the text empties. SITE-PAGE CREATE P: the text opens it a render
  // after the key's echo (`openedBy`, the grid's settled text).
  const restCollapsed = localOverride ? collapsed : (forceCollapsed || collapsed); const isCollapsed = searching ? !(handOpen ?? (openedBy || !restCollapsed)) : restCollapsed; // SITE-PAGE CREATE S, cure (d): one that stood open stays open through the key
  const onHeader = searching ? () => onHand(isCollapsed) : handleHeaderToggle;
  if (hidden) return null;
  const catColor = CAT_COLORS[category] || muted;
  const forceCount = Object.entries(toggles).filter(([k, v]) => k.startsWith(`${tier}::${category}::`) && v.require).length;
  const excludeCount = Object.entries(toggles).filter(([k, v]) => k.startsWith(`${tier}::${category}::`) && v.forceExclude).length;
  const overrideCount = Object.entries(toggles).filter(([k, v]) => {
    if (!k.startsWith(`${tier}::${category}::`)) return false;
    const instName = k.split('::')[2];
    const instDef = institutions[instName];
    return v.forceExclude && instDef?.required;
  }).length;

  return (
    <div style={{ borderBottom: `1px solid ${border}` }}>
      {/* Category header */}
      <Button
        variant="secondary"
        fullWidth aria-expanded={!isCollapsed}
        onClick={onHeader}
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: 8,
          padding: '7px 12px', minHeight: 0,
          background: isCollapsed ? CARD_HDR : swatch['#F0EAD8'],
          borderTop: `1px solid ${border}`,
          border: 'none', borderRadius: 0, fontWeight: 400,
          textAlign: 'left', userSelect: 'none', whiteSpace: 'normal',
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 7 }}>
          <span style={{ fontSize: FS.sm, fontWeight: 700, color: ink, fontFamily: "'Crimson Text', Georgia, serif" }}>
            {category}
          </span>
          {forceCount > 0 && (
            <span style={{ fontSize: FS.micro, fontWeight: 700, color: catColor, background: `${catColor}20`, padding: '1px 5px' }}>
              {forceCount} forced
            </span>
          )}
          {excludeCount > 0 && (
            <span style={{ fontSize: FS.micro, fontWeight: 700, color: swatch.danger, background: swatch['#FDF0F0'], padding: '1px 5px' }}>
              {excludeCount} excluded
            </span>
          )}
          {overrideCount > 0 && (
            <span style={{ fontSize: FS.micro, fontWeight: 700, color: swatch.danger, background: swatch['#FDF0F0'], border: `1px solid ${swatch['#C88A8A']}`, padding: '1px 5px' }}>
              {overrideCount} req. overridden
            </span>
          )}
        </div>
        <span style={{ fontSize: FS.micro, color: muted, background: swatch['#EDE3CC'], padding: '1px 5px', marginRight: 4 }}>
          {Object.keys(institutions).length - forceCount - excludeCount} allowed
        </span>
        <span style={{ fontSize: FS.xxs, color: muted, marginRight: 4 }}>{isCollapsed ? '▼' : '▲'}</span>
      </Button>

      {!isCollapsed && (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {Object.entries(institutions).sort(([a],[b])=>a.localeCompare(b)).map(([name, def]) => (
            <InstitutionCard
              key={name}
              name={name}
              def={def}
              tier={tier}
              category={category}
              state={getToggleState(toggles, tier, category, name, !!(def._outOfTier))}
              isOutOfTier={!!(def._outOfTier)}
              onToggle={onToggle}
            />
          ))}
        </div>
      )}

      {!isCollapsed && !isEnabled && (
        <div style={{ padding: '6px 12px', fontSize: FS.xs, color: body, fontStyle: 'italic' }}>
          Category disabled - no institutions from this category will appear.
        </div>
      )}
    </div>
  );
}

/**
 * FORCED-A (3): the one line of help beside the institution picker, where a user forces a house. A NEW WORDING under the
 * owner's veto. Below it, the notes the configuration alone decides for a required house (`forcedHouseNotes.js`).
 */
export const FORCED_HOUSE_HELP = "A house you require is placed as asked, unless the world's rules refuse it. The town's other text may not mention it, a house forced below its usual size keeps its own description, and two houses that normally exclude each other both stay.";

export default function InstitutionalGrid({ query = '' } = {}) {
  const tier = useStore(selectTierForGrid);
  const catalog = useStore(selectCurrentCatalog);
  const toggles = useStore(s => s.institutionToggles);
  const _categoryToggles = useStore(s => s.categoryToggles);
  const onToggle = useStore(s => s.toggleInstitution);
  const onCategoryToggle = useStore(s => s.toggleCategory);
  const config = useStore(s => s.config);
  const _goodsToggles = useStore(s => s.goodsToggles);
  const tierInstitutionNames = useStore(selectTierInstitutionNames);
  // FORCED-A (2), in the configuration (the owner's veto of the dossier lines): what a required house's settings decide
  const forcedNotes = useMemo(() => forcedHouseNotesOf({ toggles, tier, config }), [toggles, tier, config]);
  const isManualTier = useStore(selectIsManualTier);
  const bulkSetInstitutions = useStore(s => s.bulkSetInstitutions);

  const catalogGetter = isManualTier ? getFullCatalogWithTierMeta : getInstitutionalCatalog;
  // The text is the section's one search (SITE-PAGE CREATE M, commit 2b), read in place of a box of the panel's own.
  const search = query;
  // SITE-PAGE CREATE Q, cure (a): the filter and the bulk collapse are held by the fold, so they outlive a shut fold.
  const [filterMode, setFilterMode] = useFoldState('filterMode', 'all'); // all | forced | excluded
  const [allCollapsed, setAllCollapsed] = useFoldState('allCollapsed', false);
  const narrowed = !!search || filterMode !== 'all';
  // SITE-PAGE CREATE O, commit 4: a person's hand while a text stands (a press, Expand All, Collapse All on the
  // categories then shown), by category; forgotten when the text empties.
  const [handOpen, setHandOpen] = useState({});
  const [searching, setSearching] = useState(!!search);
  if (searching !== !!search) { setSearching(!!search); setHandOpen({}); }

  const categories = useMemo(() => Object.keys(catalog || {}), [catalog]);

  const filteredCatalog = useMemo(() => {
    const magicFiltered = filterCatalogForMagic(catalog || {}, config);
    return institutionsMatching(magicFiltered, search, filterMode, toggles, tier);
    // Added `config` — filterCatalogForMagic reads magic-related fields
    // from it, so the memo must invalidate when those change. Slightly
    // over-invalidating (any config field changing busts the cache) but
    // correct. Future: extract just the magic-relevant fields if this
    // becomes a perf concern.
  }, [catalog, search, filterMode, toggles, tier, config]);
  // SITE-PAGE CREATE R, cure (k): while the list is narrowed (a text, a filter, or both) the three act on the houses the
  // grid shows (`filteredCatalog`, a shut category counting as shown; a required house skipped by the action as today);
  // at rest on the whole tier's catalog, as before.
  const bulkOf = (mode) => () => bulkSetInstitutions(narrowed ? () => filteredCatalog : catalogGetter, tier, mode);
  const onBulkForce = bulkOf('force');
  const onBulkExclude = bulkOf('exclude');
  const onBulkAllow = bulkOf('reset');
  // The categories drawn with no text (commit 4): while a text stands those it hides stay mounted, drawing nothing.
  const restCatalog = useMemo(() => (search
    ? institutionsMatching(filterCatalogForMagic(catalog || {}, config), '', filterMode, toggles, tier)
    : filteredCatalog), [catalog, search, filterMode, toggles, tier, config, filteredCatalog]);
  const handAll = (open) => setHandOpen((h) => ({ ...h, ...Object.fromEntries(Object.keys(filteredCatalog).map((k) => [k, open])) }));
  // SITE-PAGE CREATE P (the chair's E-16 point 3): every key's echo comes first. The categories drawn follow the text at
  // once, shut; the text OPENS them a render later, by React's deferred value (an empty text when the grid mounts), and
  // only a category the settled text also matches: a text the field no longer holds opens nothing.
  const settled = useDeferredValue(search, '');
  const openedBy = useMemo(() => new Set(settled
    ? Object.keys(institutionsMatching(filterCatalogForMagic(catalog || {}, config), settled, filterMode, toggles, tier))
    : []), [catalog, config, settled, filterMode, toggles, tier]);

  const forcedTotal = useMemo(() =>
    Object.values(toggles).filter(v => v.require).length,
    [toggles]
  );
  const excludedTotal = useMemo(() =>
    Object.values(toggles).filter(v => v.forceExclude).length,
    [toggles]
  );

  if (!catalog || categories.length === 0) {
    return <div style={{ padding: 16, color: body, fontSize: FS.sm }}>No catalog for this tier.</div>;
  }

  return (
    <div style={{ fontFamily: sans }}>

      <ControlsStrip
        onForceAll={onBulkForce}
        onReset={onBulkAllow}
        onExcludeAll={onBulkExclude}
        narrowed={narrowed}
        onExpandAll={() => (search ? handAll(true) : setAllCollapsed(false))}
        onCollapseAll={() => (search ? handAll(false) : setAllCollapsed(true))}
        forcedCount={forcedTotal}
        excludedCount={excludedTotal}
        filterMode={filterMode}
        setFilterMode={setFilterMode}
        tier={tier}
      />

      {/* FORCED-A (3), the chair's ruling of 2026-12-05: what a force does and does not promise, beside the control that
          forces a house (a NEW WORDING under the owner's veto) */}
      <div data-testid="institutions-force-help" style={{ padding: '4px 12px 8px', fontSize: FS.xs, color: body, lineHeight: 1.45 }}>
        {FORCED_HOUSE_HELP}
      </div>
      {forcedNotes.length > 0 && (
        <div data-testid="institutions-force-notes" style={{ padding: '0 12px 8px', fontSize: FS.xs, color: body, lineHeight: 1.45 }}>
          {forcedNotes.map((n) => <div key={n.name}>{n.line}</div>)}
        </div>
      )}

      {/* Category sections */}
      <div style={{ borderTop: `1px solid ${border}` }}>
      {Object.entries(restCatalog).sort(([a],[b])=>a.localeCompare(b)).map(([category, restInsts]) => {
        const shown = !!filteredCatalog[category];
        const rawInsts = shown ? filteredCatalog[category] : restInsts;
        // Merge in-tier (sorted first) and out-of-tier (sorted after) into one list
        const inTierEntries  = Object.entries(rawInsts)
          .filter(([name]) => !isManualTier || !tierInstitutionNames || tierInstitutionNames.has(name))
          .sort(([a],[b]) => a.localeCompare(b));
        const outTierEntries = Object.entries(rawInsts)
          .filter(([name]) => isManualTier && tierInstitutionNames && !tierInstitutionNames.has(name))
          .sort(([a],[b]) => a.localeCompare(b))
          .map(([name, def]) => [name, { ...def, _outOfTier: true }]);
        const mergedInsts = Object.fromEntries([...inTierEntries, ...outTierEntries]);
        if(Object.keys(mergedInsts).length === 0) return null;
        return (
          <CategorySection
            key={category}
            category={category}
            institutions={mergedInsts}
            tier={tier}
            toggles={toggles}
            onToggle={onToggle}
            isEnabled={true}
            onCategoryToggle={onCategoryToggle}
            forceCollapsed={allCollapsed}
            isManualTier={isManualTier}
            tierInstitutionNames={tierInstitutionNames}
            hidden={!shown}
            searching={!!search}
            handOpen={handOpen[category]}
            onHand={(open) => setHandOpen((h) => ({ ...h, [category]: open }))}
            openedBy={openedBy.has(category)}
          />
        );
      })}
      </div>
      {Object.keys(filteredCatalog).length === 0 && (
        <div style={{ padding: '20px 0', textAlign: 'center', color: body, fontSize: FS.sm }}>
          No institutions match.
        </div>
      )}
    </div>
  );
}
import { useFoldState } from './generate/foldState.js'; // SITE-PAGE CREATE Q, cure (a), at the foot so no line above moves (proseNumerics' exact identity)
import { wordsOf, everyWord } from './generate/searchWords.js'; // SITE-PAGE CREATE R, cures (f) and (j), at the foot so no line above moves (proseNumerics' exact identity)
import { forcedHouseNotesOf } from './forcedHouseNotes.js'; // FORCED-A (2), at the foot so no line above moves (proseNumerics' exact identity): the configuration's notes on a required house

// The grid's filter, its memo's body moved verbatim (SITE-PAGE CREATE L, commit 2a) so the one search of Create's
// section counts a shut fold's matches by the grid's own rule; the grid uses it itself. At the file's foot, with the
// hook below it, so no line above moves (proseNumerics' exact identity).
export function institutionsMatching(magicFiltered, search, filterMode, toggles, tier) {
  if (!search && filterMode === 'all') return magicFiltered;
  const words = wordsOf(search);   // SITE-PAGE CREATE R, cures (f) and (j): every word, in any order
  const result = {};
  Object.entries(magicFiltered).forEach(([cat, insts]) => {
    const filtered = Object.fromEntries(
      Object.entries(insts).filter(([name, def]) => {
        const matchSearch = !search || everyWord(words, [name, def.desc]);
        if (!matchSearch) return false;
        if (filterMode === 'forced') {
          const st = getToggleState(toggles, tier, cat, name);
          return st.require;
        }
        if (filterMode === 'excluded') {
          const st = getToggleState(toggles, tier, cat, name);
          return st.forceExclude;
        }
        return true;
      })
    );
    if (Object.keys(filtered).length > 0) result[cat] = filtered;
  });
  return result;
}

// How many institutions the grid shows for a text and its filter (the fold's count while the section's search stands;
// SITE-PAGE CREATE Q, cure (c): of what the fold then shows, the grid's filter with the text; "All" when none is given).
export function useInstitutionsMatchCount(query, filterMode = 'all') {
  const tier = useStore(selectTierForGrid);
  const catalog = useStore(selectCurrentCatalog);
  const toggles = useStore(s => s.institutionToggles);
  const config = useStore(s => s.config);
  return useMemo(() => Object.values(institutionsMatching(filterCatalogForMagic(catalog || {}, config), query, filterMode, toggles, tier))
    .reduce((n, insts) => n + Object.keys(insts).length, 0), [catalog, config, query, filterMode, toggles, tier]);
}
