import { useId, useState } from 'react';
import { TIER_LABELS } from '../new/design.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import {
  CULTURE_LABELS,
  galleryFilterWithheld,
  CULTURE_OPTIONS,
  human,
  MAGIC_LABELS,
  MAGIC_OPTIONS,
  PROSPERITY_OPTIONS,
  TERRAIN_LABELS,
  TERRAIN_OPTIONS,
  TIER_OPTIONS,
  wholeListKey,
} from './galleryUtils.js';

/**
 * The Settlements list's filters in the site grammar (device 9, folded filters; `.sg-filters`): each group a native
 * fold under its head, its values as tick boxes. Every fold is closed on opening unless it holds an applied value, so
 * nothing is shown at once that the visitor has not asked for (tests/design/galleryListGuards.test.jsx, the ceiling).
 * The Maps and Campaigns tabs draw their own groups with the same parts (GalleryMapsSidebar.jsx).
 *
 * The groups stand A to Z after "Yours", and so do their values as printed (LISTS 128 to 131), but for the scales (size,
 * magic, prosperity), which keep their steps. The values and their words are today's (the chips' and Create's: galleryUtils' vocabularies, Create's
 * labels for terrain and culture, TIER_LABELS for the size); a value without a label is cased by its class (`gx-cap`),
 * as the chips cased it by style. Each tick box does what its chip did: `onToggleArray(key, value)` or
 * `onToggleBool(key, checked)`.
 */

const SURFACE = [
  ['importable', 'Importable'],
  ['hasDeity', 'With a patron deity'],
  ['hasImage', 'With a cover image'],
  ['hasComments', 'With comments'],
  ['curatedOnly', 'Curated'],
  ['featuredOnly', 'Featured'],
];
const rowsDrawn = rows => orderByName(rows, ([, label]) => label);
const LANDS = orderByName(TERRAIN_OPTIONS, v => TERRAIN_LABELS[v] || human(v));
const CULTURES = orderByName(CULTURE_OPTIONS, v => CULTURE_LABELS[v] || human(v));
/**
 * The Surface rows drawn now: a row whose only road is a closed door is not drawn, and a filter that is not drawn is
 * not applied (the join's DOORS 28, U3: "Has patron deity" while the Realm and custom content are closed;
 * galleryUtils' `galleryFilterWithheld` is the one question). Read at each render, so a door opened is drawn again.
 */
const surfaceRows = () => rowsDrawn(SURFACE.filter(([key]) => !galleryFilterWithheld(key)));
const YOURS = [
  ['mine', 'Only yours'],
  ['unlistedMine', 'Only private links'],
];
const yoursRows = rowsDrawn(YOURS);

/** A fold that opens on load only when it holds an applied value; after that it is the visitor's. */
export function Fold({ title, applied, children }) {
  const [openAtFirst] = useState(() => !!applied);
  return (
    <details open={openAtFirst}>
      <summary>{title}</summary>
      <ul>{children}</ul>
    </details>
  );
}

export function Tick({ checked, onChange, label, cased = false }) {
  const id = useId();
  return (
    <li>
      <label htmlFor={id}>
        <input id={id} type="checkbox" aria-label={label} checked={!!checked} onChange={event => onChange(event.target.checked)} />
        {' '}
        <span className={cased ? 'gx-cap' : undefined}>{label}</span>
      </label>
    </li>
  );
}

function ArrayGroup({ title, field, options, labels = null, filters, onToggleArray }) {
  const selected = new Set(filters[field] || []);
  return (
    <Fold title={title} applied={selected.size > 0}>
      {options.map(option => (
        <Tick
          key={option}
          checked={selected.has(option)}
          onChange={() => onToggleArray(field, option)}
          cased={!labels}
          label={labels?.[option] || human(TIER_LABELS[option] || option)}
        />
      ))}
    </Fold>
  );
}

function BoolGroup({ title, rows, filters, onToggleBool }) {
  return (
    <Fold title={title} applied={rows.some(([key]) => !!filters[key])}>
      {rows.map(([key, label]) => (
        <Tick key={key} checked={filters[key]} onChange={value => onToggleBool(key, value)} label={label} />
      ))}
    </Fold>
  );
}

function FilterGroups({ filters, onToggleArray, onToggleBool, isSignedIn }) {
  const arrays = { filters, onToggleArray };
  return (
    <>
      {isSignedIn && <BoolGroup title="Yours" rows={yoursRows} filters={filters} onToggleBool={onToggleBool} />}
      {!filters.mine && !filters.unlistedMine && (<>
        <ArrayGroup title="Culture" field="culture" options={CULTURES} labels={CULTURE_LABELS} {...arrays} />
        <ArrayGroup title="Magic" field="magicLevel" options={MAGIC_OPTIONS} labels={MAGIC_LABELS} {...arrays} />
        <ArrayGroup title="Prosperity" field="prosperity" options={PROSPERITY_OPTIONS} {...arrays} />
        <BoolGroup title="Show only" rows={surfaceRows()} filters={filters} onToggleBool={onToggleBool} />
        <ArrayGroup title="Size" field="tier" options={TIER_OPTIONS} {...arrays} />
        <ArrayGroup title="Terrain" field="terrain" options={LANDS} labels={TERRAIN_LABELS} {...arrays} />
      </>)}
    </>
  );
}

/** The printed name of the ticked list that comes whole ("Only yours"), or null (galleryUtils' `wholeListKey`). */
export function wholeListName(filters = {}) {
  const whole = wholeListKey(filters);
  return whole ? [...YOURS, ...SURFACE].find(([key]) => key === whole)[1] : null;
}

/**
 * The applied values, in the groups' order, each as its tick box prints it: the applied line's words (RULED-1 G6,
 * "Filters: Town"); a list that comes whole is named alone, since nothing else is applied to it. `cased` marks a value printed in the case its class sets (`gx-cap`), as its tick box is.
 * @returns {{ key: string, label: string, cased: boolean }[]}
 */
export function appliedValues(filters = {}) {
  const whole = wholeListKey(filters);
  if (whole) return [{ key: whole, label: wholeListName(filters), cased: false }];
  const out = [];
  const bools = rows => rows.forEach(([key, label]) => { if (filters[key]) out.push({ key, label, cased: false }); });
  const arr = (field, options, labels = null) => {
    const on = new Set(filters[field] || []);
    options.forEach(v => { if (on.has(v)) out.push({ key: `${field}:${v}`, label: labels?.[v] || human(TIER_LABELS[v] || v), cased: !labels }); });
  };
  bools(yoursRows);
  arr('culture', CULTURES, CULTURE_LABELS);
  arr('magicLevel', MAGIC_OPTIONS, MAGIC_LABELS);
  arr('prosperity', PROSPERITY_OPTIONS);
  bools(surfaceRows());
  arr('tier', TIER_OPTIONS);
  arr('terrain', LANDS, TERRAIN_LABELS);
  return out;
}

/**
 * The filters' one frame: the desk's left column (`aside`, named "Filters") or the phone's one fold.
 * @param {{ form?: 'side' | 'phone', children: any }} props
 */
export function FilterFrame({ form = 'side', children }) {
  const groups = <div className="sg-filters">{children}</div>;
  if (form === 'phone') {
    return (
      <details className="gx-phonefilters">
        <summary className="sg-btn sg-btn--plain">Filters</summary>
        {groups}
      </details>
    );
  }
  return <aside className="gx-side" aria-label="Filters">{groups}</aside>;
}

/**
 * @param {object} props
 * @param {'side'|'phone'} [props.form]  the desk's left column (`aside`, named "Filters") or the phone's one fold
 */
export default function GallerySidebar({ filters, onToggleArray, onToggleBool, isSignedIn, form = 'side' }) {
  return (
    <FilterFrame form={form}>
      <FilterGroups filters={filters} onToggleArray={onToggleArray} onToggleBool={onToggleBool} isSignedIn={isSignedIn} />
    </FilterFrame>
  );
}
