/** SuggestionsTab.jsx - "Suggestions": how each field's suggestions end, its lines in words, and what is added and removed by name. */
import { useState } from 'react';
import { FORGED_VALUES } from '../../../lib/forgedValues.js';
import { SP } from '../../theme.js';
import { useAsked, useReport, useUsage } from './UsageData.jsx';
import UsageTable from './UsageTable.jsx';
import { OneOf } from './UsageFilterBar.jsx';
import { FEW_NAME, fmtInt, fmtShare, isFew, share, underOneName } from './usageMath.js';
import { NO_DEVICE, span } from './notes.js';
import { valueName } from './valueNames.js';

/** @typedef {{ size: string|null, culture: string|null }} Place */
/** What these reports leave aside of the bar, beside the settlement asked for. @param {Place} place */
const asked = (place) => ({ compare: false, device: [], version: null, ...place });
/** @param {string} field @param {readonly string[]} values */
const named = (field, values) => values.map((v) => [v, valueName(field, v)]);
const SIZES = named('size', FORGED_VALUES.tier);
const CULTURES = named('culture', FORGED_VALUES.culture);

/** A count with its share of the visits to the field. @param {string} key @param {string} head */
const part = (key, head) => ({
  key, head, num: true, show: (/** @type {any} */ r) => (r[key] == null ? '–' : `${fmtInt(r[key])} (${fmtShare(share(r[key], r.offered))})`),
});
/** @param {any} r */
const fieldName = (r) => (isFew(r.field) ? FEW_NAME : valueName('suggestion', r.field));

export default function SuggestionsTab() {
  const { choice } = useUsage();
  const [place, setPlace] = useState(/** @type {Place} */ ({ size: null, culture: null }));
  const fields = useReport('suggestions', asked(place));
  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: SP.md, margin: `0 0 ${SP.sm}px` }}>
        <OneOf label="Size" options={SIZES} value={place.size} onChange={(size) => setPlace({ ...place, size })} />
        <OneOf label="Culture" options={CULTURES} value={place.culture} onChange={(culture) => setPlace({ ...place, culture })} />
      </div>
      <UsageTable id="suggestions" heading="Suggestions" {...fields} sort={{ key: 'offered', down: true }} rowKey={(r) => String(r.field)}
        detail={(r) => (isFew(r.field) ? null : <Lines field={String(r.field)} name={fieldName(r)} place={place} />)} note={`${NO_DEVICE} ${span(choice)}`}
        columns={[
          { key: 'field', head: 'Field', value: fieldName, show: fieldName }, { key: 'offered', head: 'Offered', num: true },
          part('kept', 'Kept'), part('own', 'Own words'), part('unchanged', 'Unchanged'), part('cancelled', 'Cancelled'),
        ]} />
      <Picks place={place} />
    </div>
  );
}

/** The lines of one field. @param {{ field: string, name: string, place: Place }} props */
function Lines({ field, name, place }) {
  const { choice } = useUsage();
  const lines = useReport('suggestions', { ...asked(place), field });
  const words = useAsked('suggestionWords', () => import('../../../lib/suggestionWords.js').then((m) => m.suggestionWords()));
  const nameOf = (/** @type {any} */ r) => (isFew(r.line) ? FEW_NAME : words.data?.get(r.line)?.words || 'Composed by the forge');
  return (
    <UsageTable id={`suggestions-${field}`} heading={name} loading={lines.loading || words.loading} error={lines.error || words.error}
      rows={underOneName(lines.rows, nameOf, ['shown', 'tried', 'kept'])} sort={{ key: 'shown', down: true }} rowKey={(r) => r.name} note={span(choice)}
      columns={[
        { key: 'name', head: 'Suggestion', wide: true }, { key: 'shown', head: 'Shown', num: true }, { key: 'tried', head: 'Tried', num: true }, { key: 'kept', head: 'Kept', num: true },
      ]} />
  );
}

/** @param {{ place: Place }} props */
function Picks({ place }) {
  const { choice } = useUsage();
  const picks = useReport('picks', asked(place));
  const names = useAsked('pickedNames', () => import('./pickedNames.js').then((m) => { const held = m.pickedNames(); return (/** @type {any} */ r) => held.get(`${r.kind}:${m.codeOf(r.name)}`); }));
  const kindOf = (/** @type {any} */ r) => (isFew(r.kind) ? FEW_NAME : valueName('kind', r.kind));
  const nameOf = (/** @type {any} */ r) => (isFew(r.kind) ? '–' : names.data?.(r) || 'Other');
  const rows = underOneName(picks.rows, (r) => `${kindOf(r)}\n${nameOf(r)}`, ['added', 'removed']);
  return (
    <UsageTable id="picks" heading="Added and removed" loading={picks.loading || names.loading} error={picks.error || names.error} rows={rows}
      sort={{ key: 'kind', down: false }} rowKey={(r) => r.name} note={span(choice)}
      columns={[
        { key: 'kind', head: 'Kind', value: kindOf, show: kindOf }, { key: 'name', head: 'Name', wide: true, value: (r) => r.name.split('\n')[1], show: (r) => r.name.split('\n')[1] },
        { key: 'added', head: 'Added', num: true }, { key: 'removed', head: 'Removed', num: true },
      ]} />
  );
}
