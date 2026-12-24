/** PlaceTables.jsx - what people change in the settlement itself: its size, land, route, threat, name and people, and its resources. */
import { useReport } from './UsageData.jsx';
import UsageTable from './UsageTable.jsx';
import { FEW_NAME, NONE, isFew } from './usageMath.js';
import { NO_DEVICE } from './notes.js';
import { valueName } from './valueNames.js';
import { RESOURCE_DATA } from '../../../data/goods/identity.js';
import { resourceDisplayName } from '../../../domain/display/resourceDisplayName.js';

/** What can be set, in the order of its page, and the list that names its new values. */
const PARTS = Object.freeze({
  size: ['Size', 'size'], terrain: ['Terrain', 'terrain'], route: ['Trade route', 'trade_route'], threat: ['Regional threat', 'monsters'], name: ['Name', ''], population: ['People', ''],
});
const ORDER = Object.keys(PARTS);
const ACTS = Object.freeze({ added: 'Added', removed: 'Removed', abundant: 'Made abundant', depleted: 'Made depleted' });
/** @param {any} r @returns {readonly string[]} */
const partOf = (r) => PARTS[/** @type {keyof typeof PARTS} */ (r.part)];
const whatOf = (/** @type {any} */ r) => (isFew(r.part) ? FEW_NAME : partOf(r)[0]);
const valueOf = (/** @type {any} */ r) => (isFew(r.part) || r.value == null ? NONE : valueName(partOf(r)[1], r.value));
const resourceOf = (/** @type {any} */ r) => (Object.hasOwn(RESOURCE_DATA, r.value) ? resourceDisplayName(r.value) : 'Other');

/** One row for each resource, a count for each act. @param {Record<string, any>[]} rows */
function byResource(rows) {
  /** @type {Map<string, Record<string, any>>} */
  const by = new Map();
  for (const r of rows.filter((x) => Object.hasOwn(ACTS, x.part))) by.set(r.value, { value: r.value, ...by.get(r.value), [r.part]: r.n });
  return [...by.values()];
}

export default function PlaceTables() {
  const place = useReport('place', { compare: false, device: [], version: null });
  const at = (/** @type {any} */ r) => (isFew(r.part) ? ORDER.length : ORDER.indexOf(r.part));
  const set = place.rows.filter((r) => isFew(r.part) || Object.hasOwn(PARTS, r.part)).sort((a, b) => at(a) - at(b));
  return (
    <>
      <UsageTable id="place" heading="Changed in the settlement itself" {...place} rows={set} rowKey={(r) => `${r.part}/${r.value ?? ''}`} note={NO_DEVICE}
        columns={[{ key: 'part', head: 'What', value: whatOf, show: whatOf }, { key: 'value', head: 'New value', wide: true, value: valueOf, show: valueOf }, { key: 'n', head: 'Times', num: true }]} />
      <UsageTable id="resources" heading="Resources changed" {...place} rows={byResource(place.rows)} sort={{ key: 'value', down: false }} rowKey={(r) => String(r.value)}
        note={`A dash stands where nobody did it, or fewer than three people. ${NO_DEVICE}`}
        columns={[{ key: 'value', head: 'Resource', wide: true, value: resourceOf, show: resourceOf }, ...Object.entries(ACTS).map(([key, head]) => ({ key, head, num: true }))]} />
    </>
  );
}
