import React, { useState, useMemo, useEffect, useRef, useDeferredValue } from 'react'; import { usedTool } from '../lib/usage.js'; import { firstSinceForge } from './generate/formListCount.js';
import {filterCatalogForMagic} from '../domain/magicFilter.js';
import ControlsStrip from './ControlsStrip.jsx';
import Button from './primitives/Button.jsx';
import { GOLD as gold, BODY as body, FS, swatch, MUTED } from './theme.js';
import { useStore } from '../store/index.js';
import { selectTierForGrid, selectCurrentCatalog, selectTierInstitutionNames, selectIsManualTier } from '../store/selectors.js';
// Direct catalog imports keep the generator pipeline out of this
// component's synchronous import graph.
import { getInstitutionalCatalog, getFullCatalogWithTierMeta } from '../generators/lookups.js';
import { truncateAtWord } from '../lib/text.js';

// Category accent colours route through the exact-value swatch escape hatch.
// The handful with no exact swatch key map to the nearest existing entry
// (sub-perceptual near-dupes, consistent with the forked-colour burndown).
const _CAT_COLORS = { // read by nothing since (e3), SITE-PAGE CREATE U: kept so no line above line 249 moves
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
  // the choice that stands, under whichever size it was made (row 323: what the forge will do)
  const explicit = standingChoice(toggles, tier, category, name);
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
        <span style={{ fontSize: FS.xxs, color: MUTED }}>•</span>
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
          {open ? '▾ hide' : '▴ show'}
        </span>
      </Button>

      {open && !allCollapsed && (
        <div style={{ paddingLeft: 8, display: 'flex', flexDirection: 'column', gap: 3 }}>
          <div style={{ fontSize: FS.xxs, color: MUTED, fontStyle: 'italic', marginBottom: 4, padding: '2px 6px',
            background: swatch['#FAF8F4'], border: `1px solid ${swatch['#E8DCC8']}` }}>
            Excluded at this size.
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
                      {truncateAtWord(linePrinted(instDef.desc), 80)}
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
  const reqOverridden = def.required && forceExclude;
  const isExcluded   = forceExclude || (!allow && !req && !def.required);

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

  // Two channels for every pole of the constraint (P7): excluded carries an
  // EXCLUDED word, not strikethrough alone, mirroring the Forced word so colour is
  // never the sole carrier of state. On the sheet (SITE-PAGE CREATE U, (e3)): a house
  // is Available Services' row over a hairline, drawn by the classes `cr-good*`
  // (createForms.css); its state told by its word AND its weight (forced, cross-tier:
  // heavy) or its strike (excluded, overridden), never by a stripe, a hue or a ground.
  // "Required" is told by its word, as a service's "Allow" is.
  const labelText = reqOverridden                  ? '✕ Required, excluded'
    : def.required && !req                         ? 'Required'
    : req && isOutOfTier                           ? '◆ Forced from another size'
    : req                                          ? '◆ Forced'
    : isExcluded                                   ? '✕ Excluded'
    : '○ Allowed';
  const cls = isExcluded ? 'cr-good cr-good--excluded'
    : req                ? 'cr-good cr-good--forced'
    : 'cr-good';

  // (e3), Institutions' insides on the sheet: SITE-PAGE CREATE P's resume plan point 2 (E-133).
  // Before (e3) the card drew its state by four coloured devices beside its word: a left
  // stripe, a ground, its name's hue and a tinted tag, the hue its category's (_CAT_COLORS,
  // which nothing reads now; the head no longer tints either). The classes are Trade's and
  // Available Services' own: a row over a hairline, its name in the strong ink, its
  // description under it in the secondary ink, its word right of its name. A house of another
  // size (a manual size) is a row like any other, and its title says so.
  //
  // Each state, as the row tells it (the word is the state's own, printed as before; old: the
  // card's left stripe, its ground and its name's hue carried the state beside the word):
  //   "✕ Overridden"  a required house force-excluded: its name struck, its word heavy
  //                   (old: a dark red stripe and a pink ground);
  //   "Required"      a required house left as it is: its word, plain (old: a pale stripe in
  //                   the category's hue);
  //   "Cross-tier"    a house of another size forced in: its name and its word heavy (old: an
  //                   orange stripe and ground);
  //   "Forced"        a house required by the person: its name and its word heavy (old: a
  //                   stripe in the category's hue and a tan ground);
  //   "Excluded"      a house excluded, or of another size and left out: its name struck, its
  //                   word heavy (old: the name and description struck and dimmed);
  //   "Allowed"       a house allowed: its name and its word, plain.
  // "NN%" (how often the house appears at this size) and "excl." (one of a group that exclude
  // each other) are the row's meta words, in the secondary ink (old: two tinted tags).
  // The row keeps the card's role, keyboard, focus ring and title; no pressed state is added.
  // The lines above the percentage keep their count: proseNumerics holds that line by its
  // path, line and snippet, so the card is redrawn above it line for line. The row's own rules
  // are createForms.css's, under "INSTITUTIONS (InstitutionalGrid.jsx, SITE-PAGE CREATE U)".
  return (
    <div
      role="button"
      tabIndex={0}
      className={cls}
      onClick={handleClick}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleClick(e); } }}
      onFocus={(e) => { e.currentTarget.style.outline = `2px solid ${gold}`; e.currentTarget.style.outlineOffset = '2px'; }}
      onBlur={(e) => { e.currentTarget.style.outline = 'none'; }}
      title={
        reqOverridden           ? 'Excluded. Press to allow'
        : isOutOfTier && !req   ? 'From another size'
        : isOutOfTier && req    ? 'Forced from another size'
        : def.required          ? 'Required. Press to exclude'
        : linePrinted(def.desc)
      }
    >
      <div className="cr-good-main">
        <div className="cr-good-line">
          <span className="cr-good-name">{houseNamePrinted(name)}</span>
          {def.p !== undefined && (
            <span className="cr-good-meta">
              {Math.round((def.p || 0) * 100)}%
            </span>
          )}
          {def.exclusiveGroup && !def.required && (
            <span className="cr-good-meta">one of a set</span>
          )}
          {/* the word stands on the name's line, at its right, before the description, as the card printed it */}
          {labelText && <span className="cr-good-state">{labelText}</span>}
        </div>
        {def.desc && <p className="cr-good-desc">{linePrinted(def.desc)}</p>}
      </div>
    </div>
  );
}

function CategorySection({ category, institutions, tier, toggles, onToggle, isEnabled, _onCategoryToggle, forceCollapsed, _isManualTier, _tierInstitutionNames, hidden = false, searching = false, handOpen, onHand, openedBy = false, places = null }) {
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
  // The head counts its own rows by the state each row prints: an institution once, never one of another size as allowed
  // (rows 323 to 325).
  const states = Object.entries(institutions).map(([name, def]) => ({ required: !!def.required, ...getToggleState(toggles, tier, category, name, !!def._outOfTier) }));
  const forceCount = states.filter(s => s.require).length;
  const excludeCount = states.filter(s => s.forceExclude).length;
  const allowedCount = states.filter(s => !s.require && !s.forceExclude && (s.allow || s.required)).length;

  return (
    <div>
      {/* On the sheet (SITE-PAGE CREATE U, (e3)): a category's head is Available Services' house head, a line under a
          hairline (the shared Button handed GROUP_HEAD); its counts heavy, no tint; open or shut told by its mark and
          aria-expanded, never by a ground. */}
      <Button variant="ghost" fullWidth aria-expanded={!isCollapsed} onClick={onHeader} style={GROUP_HEAD}>
        <span className="cr-goods-title">
          <span className="cr-group-name">{printedGroupingOf(category)}</span>
        </span>
        {forceCount > 0 && <span className="cr-goods-strong">{forceCount} forced</span>}
        {excludeCount > 0 && <span className="cr-goods-strong">{excludeCount} excluded</span>}
        <span>{allowedCount} allowed</span>
        <span>{isCollapsed ? '▴' : '▾'}</span>
      </Button>

      {!isCollapsed && (
        <div>
          {rowsInOrder(Object.entries(institutions), places).map((run, only) => run.length > 0 && <div key={only ? 'related' : 'found'} data-related={only ? '' : undefined}>
          {only === 1 && <p className="sg-label">{RELATED_WORD}</p>}
          {run.map(([name, def]) => (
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
          </div>)}
        </div>
      )}

      {!isCollapsed && !isEnabled && (
        <p className="sg-help-line">
          Category disabled - no institutions from this category will appear.
        </p>
      )}
    </div>
  );
}

export default function InstitutionalGrid({ query = '' } = {}) {
  const tier = useStore(selectTierForGrid);
  const catalog = useStore(selectCurrentCatalog);
  const toggles = useStore(s => s.institutionToggles);
  const _categoryToggles = useStore(s => s.categoryToggles);
  const toggleInstitution = useStore(s => s.toggleInstitution);
  const setInstitutionToggles = useStore(s => s.setInstitutionToggles);
  // A press answers the row as it stands: a force made at another size is taken back with it, or the forge would keep it.
  const onToggle = (size, category, name, mode) => {
    if (mode === 'allow' || mode === 'clear') for (const k of forcesElsewhere(toggles, size, name)) toggleInstitution(k.size, k.category, k.name, 'clear');
    if (mode === 'allow' && !toggles[`${size}::${category}::${name}`]) toggleInstitution('all', category, name, 'clear');
    else toggleInstitution(size, category, name, mode); if (firstSinceForge('institutions')) usedTool('forge_form', 'change', { part: 'institutions' });
  };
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
  const ideas = useSearchIdeas(!!search); // SEARCH IDEAS: every answer below is asked anew once the table of themes is there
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
  }, [catalog, search, filterMode, toggles, tier, config, ideas]);
  // SEARCH IDEAS (2026-12-25): the rows that only belong to the text, and the order a search found its rows in.
  const relatedCatalog = useMemo(() => institutionsRelated(filterCatalogForMagic(catalog || {}, config), search, filterMode, toggles, tier), [catalog, search, filterMode, toggles, tier, config, ideas]);
  const places = useMemo(() => (search ? housesFound(filterCatalogForMagic(catalog || {}, config), search) : null), [catalog, search, config, ideas]);
  // SITE-PAGE CREATE R, cure (k): while the list is narrowed (a text, a filter, or both) the three act on the houses the
  // grid shows (`filteredCatalog`, a shut category counting as shown; a required house skipped by the action as today);
  // at rest on the whole tier's catalog, as before.
  const bulkOf = (mode) => () => {
    const getter = narrowed ? () => filteredCatalog : catalogGetter;
    if (mode === 'reset') {
      const gone = new Set(Object.entries(getter(tier)).flatMap(([category, insts]) => Object.keys(insts)
        .flatMap((name) => [`all::${category}::${name}`, ...forcesElsewhere(toggles, tier, name).map((k) => `${k.size}::${k.category}::${k.name}`)])));
      if (Object.keys(toggles).some((k) => gone.has(k))) setInstitutionToggles(Object.fromEntries(Object.entries(toggles).filter(([k]) => !gone.has(k))));
    }
    bulkSetInstitutions(getter, tier, mode); if (firstSinceForge('institutions')) usedTool('forge_form', 'change', { part: 'institutions' });
  };
  const onBulkForce = bulkOf('force');
  const onBulkExclude = bulkOf('exclude');
  const onBulkAllow = bulkOf('reset');
  // The categories drawn with no text (commit 4): while a text stands those it hides stay mounted, drawing nothing.
  const restCatalog = useMemo(() => (search
    ? institutionsMatching(filterCatalogForMagic(catalog || {}, config), '', filterMode, toggles, tier)
    : filteredCatalog), [catalog, search, filterMode, toggles, tier, config, filteredCatalog]);
  const handAll = (open) => setHandOpen((h) => ({ ...h, ...Object.fromEntries([...Object.keys(filteredCatalog), ...Object.keys(relatedCatalog)].map((k) => [k, open])) }));
  // SITE-PAGE CREATE P (the chair's E-16 point 3): every key's echo comes first. The categories drawn follow the text at
  // once, shut; the text OPENS them a render later, by React's deferred value (an empty text when the grid mounts), and
  // only a category the settled text also matches: a text the field no longer holds opens nothing.
  const settled = useDeferredValue(search, '');
  const openedBy = useMemo(() => new Set(settled
    ? [institutionsMatching, institutionsRelated].flatMap((of) => Object.keys(of(filterCatalogForMagic(catalog || {}, config), settled, filterMode, toggles, tier)))
    : []), [catalog, config, settled, filterMode, toggles, tier, ideas]);

  const { forced: forcedTotal, excluded: excludedTotal } = useMemo(() => standingCounts(toggles, tier), [toggles, tier]);

  if (!catalog || categories.length === 0) {
    return <div style={{ padding: 16, color: body, fontSize: FS.sm }}>No institutions at this size.</div>;
  }

  return (
    <div>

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

      {/* FORCED-A (3)'s line, what a force does and does not promise, stands in the Guide's institutions section (the
          nineteenth chair's row D13, N-96 point 6 ruling (n)). Below: the notes the configuration alone decides. */}
      {forcedNotes.length > 0 && (
        <div data-testid="institutions-force-notes" className="sg-help-line">
          {orderByName(forcedNotes, (n) => houseNamePrinted(n.name)).map((n) => <div key={n.name}>{n.line}</div>)}
        </div>
      )}

      {/* Category sections (on the sheet, SITE-PAGE CREATE U, (e3): each head draws its own hairline) */}
      <div>
      {Object.entries(restCatalog).sort(([a],[b])=>a.localeCompare(b)).map(([category, restInsts]) => {
        const shown = !!filteredCatalog[category] || !!relatedCatalog[category];
        const rawInsts = shown ? { ...filteredCatalog[category], ...relatedCatalog[category] } : restInsts;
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
            places={places}
          />
        );
      })}
      </div>
      {Object.keys(filteredCatalog).length === 0 && Object.keys(relatedCatalog).length === 0 && (
        <div className="cr-goods-none">
          No institutions match.
        </div>
      )}
    </div>
  );
}
import { useFoldState } from './generate/foldState.js'; // SITE-PAGE CREATE Q, cure (a), at the foot so no line above moves (proseNumerics' exact identity)
import { RELATED_WORD, bestFirst, housesFound } from './generate/searchWords.js'; // SITE-PAGE CREATE R, cures (f) and (j); SEARCH IDEAS, at the foot so no line above moves (proseNumerics' exact identity)
import { forcedHouseNotesOf } from './forcedHouseNotes.js'; // FORCED-A (2), at the foot so no line above moves (proseNumerics' exact identity): the configuration's notes on a required house
import { GROUP_HEAD } from './generate/groupHead.js'; // SITE-PAGE CREATE U, (e3): a category's head is Available Services' house head; at the foot so no line above moves (proseNumerics' exact identity)

// The grid's filter, its memo's body moved verbatim (SITE-PAGE CREATE L, commit 2a) so the one search of Create's
// section counts a shut fold's matches by the grid's own rule; the grid uses it itself. At the file's foot, with the
// hook below it, so no line above moves (proseNumerics' exact identity).
export function institutionsMatching(magicFiltered, search, filterMode, toggles, tier) {
  return institutionsOf(magicFiltered, search ? housesFound(magicFiltered, search).matches : null, filterMode, toggles, tier);
}
// The few that only belong to what was typed, by the same filter (SEARCH IDEAS): drawn after the matches of their category under
// "Related", never counted as a match, never pressed by the bulk buttons.
export function institutionsRelated(magicFiltered, search, filterMode, toggles, tier) {
  return search ? institutionsOf(magicFiltered, housesFound(magicFiltered, search).related, filterMode, toggles, tier) : {};
}
function institutionsOf(magicFiltered, found, filterMode, toggles, tier) {
  if (!found && filterMode === 'all') return magicFiltered;
  const result = {};
  Object.entries(magicFiltered).forEach(([cat, insts]) => {
    const filtered = Object.fromEntries(
      Object.entries(insts).filter(([name]) => {
        if (found && !found.has(name)) return false;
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
  const ideas = useSearchIdeas(!!query);
  const tier = useStore(selectTierForGrid);
  const catalog = useStore(selectCurrentCatalog);
  const toggles = useStore(s => s.institutionToggles);
  const config = useStore(s => s.config);
  return useMemo(() => Object.values(institutionsMatching(filterCatalogForMagic(catalog || {}, config), query, filterMode, toggles, tier))
    .reduce((n, insts) => n + Object.keys(insts).length, 0), [catalog, config, query, filterMode, toggles, tier, ideas]);
}
// Whether the fold holds a related row for a text (its line and its opening while no row matches).
export function useInstitutionsRelatedCount(query, filterMode = 'all') {
  const ideas = useSearchIdeas(!!query);
  const tier = useStore(selectTierForGrid);
  const catalog = useStore(selectCurrentCatalog);
  const toggles = useStore(s => s.institutionToggles);
  const config = useStore(s => s.config);
  return useMemo(() => Object.values(institutionsRelated(filterCatalogForMagic(catalog || {}, config), query, filterMode, toggles, tier))
    .reduce((n, insts) => n + Object.keys(insts).length, 0), [catalog, config, query, filterMode, toggles, tier, ideas]);
}
import { printedGroupingOf } from '../data/categoryVocabulary.js'; // SPELLING 3 (J): the stored category printed through the one map; the stored word, its keys and comparisons stay
import { standingChoice, standingCounts, forcesElsewhere } from './generate/institutionStanding.js'; // second pass, row 323: at the foot so no line above moves (proseNumerics' exact identity)
import { houseNamePrinted, linePrinted } from './generate/formNames.js'; // second pass, rows 320 and 335: the names and lines as the town prints them; at the foot for the same reason
import { orderByName } from '../design/organic/lookOrder.js'; // LISTS 2, Part 3: at the foot so no line above moves
// A category's rows in two runs: the matches (at rest every row, A to Z by the printed name; under a text the best first), then those that
// are only related, over which the word "Related" stands.
function rowsInOrder(entries, places) {
  const az = orderByName(entries, ([n]) => houseNamePrinted(n));
  if (!places) return [az, []];
  const matches = bestFirst(az.filter(([n]) => places.matches.has(n)), places.matches, ([n]) => n);
  const related = bestFirst(az.filter(([n]) => !places.matches.has(n)), places.related, ([n]) => n);
  return [matches, related];
}
import { useSearchIdeas } from '../hooks/useSearchIdeas.js';
