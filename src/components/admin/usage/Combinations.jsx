/** Combinations.jsx - "Most common combinations" of the settings: which to put together, and as they came out or as people chose them. */
import Segmented from '../../primitives/Segmented.jsx';
import { SP } from '../../theme.js';
import { useUsage } from './UsageData.jsx';
import UsageTable from './UsageTable.jsx';
import { Tick } from './UsageFilterBar.jsx';
import { FEW_NAME, FIELD_NAMES, TOGETHER, isFew, plain } from './usageMath.js';
import { NO_DEVICE, span } from './notes.js';
import { valueName } from './valueNames.js';

const WAYS = [{ id: 'out', label: 'As they came out' }, { id: 'chosen', label: 'What people chose' }];

/** One value of a combination; several crises stand in one, joined by a plus. @param {string} field @param {unknown} value */
const printed = (field, value) => (value == null ? 'Left to the forge' : String(value).split('+').map((v) => valueName(field, v)).join(', '));

/** @param {{ combos: import('./UsageData.jsx').ReportState, together: { fields: string[], way: 'out'|'chosen' }, onChange: (next: { fields: string[], way: 'out'|'chosen' }) => void }} props held by the tab, so that a change of the bar leaves the ticks */
export default function Combinations({ combos, together, onChange }) {
  const { choice } = useUsage();
  const { fields, way } = together;
  const turn = (/** @type {string} */ f) => {
    const next = TOGETHER.filter((k) => (k === f ? !fields.includes(k) : fields.includes(k)));
    if (next.length) onChange({ fields: next, way }); // a combination has one setting at least
  };
  const cell = (/** @type {string} */ field, /** @type {any} */ r) => (isFew(r.code) ? (field === fields[0] ? FEW_NAME : '–') : printed(field, r[field]));
  return (
    <UsageTable id="combinations" heading="Most common combinations" {...combos} sort={{ key: 'n', down: true }} rowKey={(r) => (isFew(r.code) ? 'few' : JSON.stringify(fields.map((f) => r[f])))}
      note={`${NO_DEVICE} ${span(choice)}`}
      controls={(
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: SP.sm, margin: `${SP.xs}px 0` }}>
          <Segmented size="sm" ariaLabel="Combinations" options={WAYS} value={way} onChange={(id) => onChange({ fields, way: id === 'chosen' ? 'chosen' : 'out' })} />
          <div role="group" aria-label="Settings put together" style={{ display: 'flex', flexWrap: 'wrap', gap: SP.sm }}>
            {TOGETHER.map((f) => <Tick key={f} checked={fields.includes(f)} onChange={() => turn(f)}>{plain(FIELD_NAMES, f)}</Tick>)}
          </div>
        </div>
      )}
      columns={[
        ...fields.map((f) => ({ key: f, head: plain(FIELD_NAMES, f), value: (/** @type {any} */ r) => cell(f, r), show: (/** @type {any} */ r) => cell(f, r) })),
        { key: 'n', head: 'Forged', num: true },
      ]} />
  );
}
