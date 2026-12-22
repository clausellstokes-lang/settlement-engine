import { useMemo } from 'react';
import { BODY, MUTED as MUT, FS, swatch } from '../theme.js';
import { PART, SMALL_HEAD } from './customContentLook.js';
import { entryNamePrinted } from './customContentPrinted.js';
import { useStore } from '../../store/index.js';
import EntityPicker, { missingReferenceLabel } from '../EntityPicker.jsx';
import { buildRegistry, customRefIdFromItem } from '../../lib/customRegistry.js';
import { CUSTOM_CATEGORIES } from './customCategories.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';

// Maps a dependency field (as stored on ANOTHER custom item) to the relationship
// verb from THIS item's perspective. Powers the derived reverse-links below:
// dependencies are stored one-directionally (a service names its `providedBy`
// institution; a good names its `requiredInstitution`), but we surface the
// inverse so the institution's own card reflects the services/goods that later
// pointed at it. This is a derived view — no fragile stored back-writes, so it
// survives deletes/edits/reorders of either side.
const REVERSE_VERB = {
  providedBy:           'Provides',
  requiredInstitution:  'Produces',
  produces:             'Produced by',
  requires:             'Used by',
  requiredResources:    'Used by',
  subsumes:             'Included in',
  enables:              'Enabled by',
  yields:               'Yielded by',
  controls:             'Controlled by',
  rivals:               'Rival of',
  disablesInstitutions: 'Closed by',
  disablesGoods:        'Stopped by',
};

/** One line of links: what the link is, then the names, in plain words. */
function LinkLine({ label, names }) {
  const mobile = useIsMobile();
  return (
    <div style={{ marginTop:3, fontSize:proseFontSize(FS.xs, mobile), color:BODY, lineHeight:1.45 }}>
      <span style={{ fontWeight:700, marginRight:6 }}>{label}</span>
      <span>{names.join(', ')}</span>
    </div>
  );
}

/**
 * DependencySummary — read-only inline display of dependency refs on a saved
 * custom item card. Resolves refIds via the registry and surfaces missing
 * targets so the user knows when a delete elsewhere created a dangling link.
 * Also derives reverse-links (other custom items that point AT this one) so the
 * relationship reads bidirectionally without storing back-references.
 */
export function DependencySummary({ deps, item }) {
  const mobile = useIsMobile();
  const customContent = useStore(s => s.customContent);
  const registry = useMemo(() => buildRegistry(customContent), [customContent]);

  // Reverse-links: scan all custom content for items whose dependency refs point
  // at THIS item, grouped by the inverse verb (e.g. a service with providedBy=X
  // shows up under "Provides" on institution X's card).
  const reverseLinks = useMemo(() => {
    const selfRefId = item ? customRefIdFromItem(item) : null;
    if (!selfRefId) return [];
    const groups = new Map(); // verb -> Set<name>
    for (const cat of CUSTOM_CATEGORIES) {
      if (!Array.isArray(cat.dependencies)) continue;
      const list = Array.isArray(customContent?.[cat.key]) ? customContent[cat.key] : [];
      for (const other of list) {
        if (!other || customRefIdFromItem(other) === selfRefId) continue;
        for (const dep of cat.dependencies) {
          const verb = REVERSE_VERB[dep.key];
          if (!verb) continue;
          const raw = other[dep.key];
          const refs = dep.single ? (raw ? [raw] : []) : (Array.isArray(raw) ? raw : []);
          if (!refs.includes(selfRefId)) continue;
          if (!groups.has(verb)) groups.set(verb, new Set());
          groups.get(verb).add(other.name || '(unnamed)');
        }
      }
    }
    return orderByName([...groups.entries()], ([verb]) => verb).map(([verb, names]) => ({ verb, names: orderByName([...names], n => n) }));
  }, [item, customContent]);

  if (!item || !Array.isArray(deps)) return null;

  // Build per-field { label, entries: [{name, missing, source}] }
  const fields = deps.map(dep => {
    if (!dep || !dep.key) return null;
    const raw = item[dep.key];
    const refIds = dep.single
      ? (raw ? [raw] : [])
      : (Array.isArray(raw) ? raw : []);
    if (refIds.length === 0) return null;
    const entries = refIds.map(r => {
      const e = registry.resolve(r);
      return {
        refId: r,
        name: entryNamePrinted(e) || missingReferenceLabel(r),
        missing: !e,
      };
    });
    return { dep, entries };
  }).filter(Boolean);

  if (fields.length === 0 && reverseLinks.length === 0) return null;

  const totalMissing = fields.reduce(
    (sum, f) => sum + f.entries.filter(e => e.missing).length, 0
  );

  return (
    <div style={{ marginTop:6 }}>
      {fields.map(({ dep, entries }) => (
        <LinkLine key={dep.key} label={dep.label.replace(/\s*\(.*\)$/, '')} names={orderByName(entries, e => e.name).map(e => e.name)} />
      ))}
      {totalMissing > 0 && (
        <div style={{ marginTop:4, fontSize:chromeFontSize(FS.xs, mobile), color:swatch.danger }}>
          Some linked items are archived or missing. Edit this item to remove or replace them.
        </div>
      )}
      {reverseLinks.length > 0 && (
        <div style={{ marginTop:5 }}>
          <div style={{ fontSize:chromeFontSize(FS.xs, mobile), color:MUT }}>Links from your other items</div>
          {reverseLinks.map(({ verb, names }) => <LinkLine key={verb} label={verb} names={names} />)}
        </div>
      )}
    </div>
  );
}

// Human labels for registry category keys, used to build friendly picker
// placeholders ("Search goods and services" rather than "Add tradeGoods").
// ONE EXAMPLE, in lower case as a common noun reads, that a picker's own (case-blind) filter finds, by the registry bucket its field searches (the first bucket when it searches several);
// a bucket whose catalogue holds nothing of its own (factions) has none, and says only what it searches (FIXES 8).
export const PICKER_EXAMPLE_BY_BUCKET = {
  tradeGoods: 'eggs', services: 'hospitality', resources: 'fishing grounds', institutions: 'blacksmith',
};
const CAT_LABEL = {
  tradeGoods: 'goods', services: 'services', resources: 'resources',
  institutions: 'institutions', factions: 'powers', stressors: 'stressors',
  resourceChains: 'chains',
};

/**
 * DependenciesSection — always-visible group of EntityPicker rows for the
 * dependency fields of a custom-content category. Each picker stores
 * refId arrays (or a single refId for `single:true`) on the draft. Never
 * collapses — this is what wires custom content into generation + discovery.
 */
export function DependenciesSection({ deps, draft, setDraft }) {
  // Always-visible (not collapsible): dependencies are what wire custom content
  // into generation + supply-chain discovery, so they shouldn't be hidden.
  const mobile = useIsMobile();
  return (
    <div style={{ ...PART, marginTop:10, marginBottom:0 }}>
      <div style={SMALL_HEAD}>Links to other items</div>
      <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
        {deps.map(dep => (
          <div key={dep.key}>
            {/* eslint-disable-next-line jsx-a11y/label-has-for -- deprecated rule; label nests the EntityPicker control + has htmlFor, but the static nesting check can't see through the component. label-has-associated-control passes. */}
            <label htmlFor={`ccm-dep-${dep.key}`} style={{
              fontSize:chromeFontSize(FS.xxs, mobile), fontWeight:700, color:BODY,
              display:'block', marginBottom:3,
            }}>
              {dep.label}
              <EntityPicker
                category={dep.category}
                categories={dep.categories}
                single={!!dep.single}
                value={draft[dep.key] ?? (dep.single ? '' : [])}
                onChange={(next) => setDraft(d => ({ ...d, [dep.key]: next }))}
                placeholder={`Search ${(dep.categories || [dep.category]).filter(Boolean).map(c => CAT_LABEL[c] || c).join(', ').replace(/, ([^,]*)$/, ' and $1') || 'catalog'}`}
                example={PICKER_EXAMPLE_BY_BUCKET[(dep.categories || [dep.category]).filter(Boolean)[0]] || ''}
              />
            </label>
            {dep.hint && (
              <div style={{
                fontSize:chromeFontSize(FS.xxs, mobile), color:MUT, fontStyle:'italic', marginTop:2,
              }}>{dep.hint}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 207; at the end of the file, so no cited line moves
