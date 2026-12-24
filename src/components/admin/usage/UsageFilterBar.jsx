/** UsageFilterBar.jsx - the one bar above all tabs: dates, account, device, version, staff, comparison. */
import { useId } from 'react';
import Button from '../../primitives/Button.jsx';
import Segmented from '../../primitives/Segmented.jsx';
import { BORDER, CARD, FS, INK, SECOND, SP, sans } from '../../theme.js';
import { useReport } from './UsageData.jsx';
import { dayAgo, fmtWhen, lastDays } from './usageMath.js';

const ACCOUNTS = [['signed_out', 'Signed out'], ['free', 'Wanderer'], ['cartographer', 'Cartographer'], ['founder', 'Founder']];
const DEVICES = [['phone', 'Phone'], ['tablet', 'Tablet'], ['desktop', 'Desktop']];
const SPANS = [7, 30, 90];
const text = { fontFamily: sans, fontSize: FS.sm, color: INK };
const field = { ...text, border: `1px solid ${BORDER}`, background: CARD, padding: `${SP.xs}px ${SP.sm}px` };
const row = /** @type {const} */ ({ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: SP.md });

/** @param {{ checked: boolean, onChange: () => void, children: string }} props */
export function Tick({ checked, onChange, children }) {
  const id = useId();
  return (
    <label htmlFor={id} style={{ ...text, display: 'inline-flex', alignItems: 'center', gap: SP.xs }}>
      <input id={id} type="checkbox" aria-label={children} checked={checked} onChange={onChange} />{children}
    </label>
  );
}

/** One of a list, or all of it. @param {{ label: string, options: string[][], value: string|null, onChange: (next: string|null) => void, all?: string }} props `all`: what all of it is called */
export function OneOf({ label, options, value, onChange, all = 'All' }) {
  const id = useId();
  return (
    <label htmlFor={id} style={text}>{label}{' '}
      <select id={id} aria-label={label} value={value || ''} style={field} onChange={(e) => onChange(e.target.value || null)}>
        <option value="">{all}</option>
        {options.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
      </select>
    </label>
  );
}

/** @param {{ legend: string, options: string[][], chosen: string[], onChange: (next: string[]) => void }} props */
function Ticks({ legend, options, chosen, onChange }) {
  return (
    <div role="group" aria-label={legend} style={{ ...row, gap: SP.sm }}>
      <span style={{ ...text, fontWeight: 700 }}>{legend}</span>
      {options.map(([code, name]) => (
        <Tick key={code} checked={chosen.includes(code)}
          onChange={() => onChange(chosen.includes(code) ? chosen.filter((c) => c !== code) : [...chosen, code])}>{name}</Tick>
      ))}
    </div>
  );
}

/**
 * @param {{ choice: import('../../../lib/usageReports.js').UsageChoice, onChange: (part: Record<string, any>) => void, onRefresh: () => void }} props
 */
export default function UsageFilterBar({ choice, onChange, onRefresh }) {
  const id = useId();
  const versions = useReport('versions', { version: null, account: [], device: [], compare: false });
  return (
    <div role="group" aria-label="Filters" style={{ display: 'flex', flexDirection: 'column', gap: SP.sm, border: `1px solid ${BORDER}`, padding: SP.sm }}>
      <div style={row}>
        <Segmented size="sm" ariaLabel="Days" options={SPANS.map((d) => ({ id: String(d), label: `${d} days` }))}
          value={String(choice.days ?? '')} onChange={(id) => onChange(lastDays(Number(id)))} />
        <label htmlFor={`${id}-from`} style={text}>From <input id={`${id}-from`} aria-label="From" type="date" value={choice.from} max={choice.to} style={field}
          onChange={(e) => { if (e.target.value && e.target.value <= choice.to) onChange({ days: null, from: e.target.value }); }} /></label>
        <label htmlFor={`${id}-to`} style={text}>To <input id={`${id}-to`} aria-label="To" type="date" value={choice.to} min={choice.from} max={dayAgo(0)} style={field}
          onChange={(e) => { if (e.target.value && e.target.value >= choice.from) onChange({ days: null, to: e.target.value }); }} /></label>
        <label htmlFor={`${id}-version`} style={text}>Version{' '}
          <select id={`${id}-version`} aria-label="Version" value={choice.version || ''} style={field} onChange={(e) => onChange({ version: e.target.value || null })}>
            <option value="">All</option>
            {versions.rows.filter((v) => v.version && v.version !== 'unknown').map((v) => <option key={v.version} value={v.version}>{v.version} ({fmtWhen(v.first_seen).slice(0, 10)})</option>)}
          </select>
        </label>
        {versions.error && <span style={{ ...text, color: SECOND }}>The versions did not load.</span>}
        <span style={{ ...text, color: SECOND }}>Days are in UTC.</span>
        <Button variant="ghost" size="sm" onClick={onRefresh}>Reload</Button>
      </div>
      <div style={row}>
        <Ticks legend="Account" options={ACCOUNTS} chosen={choice.account} onChange={(account) => onChange({ account })} />
        <Ticks legend="Device" options={DEVICES} chosen={choice.device} onChange={(device) => onChange({ device })} />
        <Tick checked={choice.staff} onChange={() => onChange({ staff: !choice.staff })}>Include staff</Tick>
        <Tick checked={choice.compare} onChange={() => onChange({ compare: !choice.compare })}>Compare with the period before</Tick>
      </div>
    </div>
  );
}
