/**
 * AdminSimTuningParts.jsx - the small drawn parts of AdminSimTuningPanel.jsx: a card, a picker,
 * a list of bars, a plain table and the line for an empty one. No state, no reads.
 */
import { useId, useMemo } from 'react';
import {
  INK, INK_DEEP, MUTED, SECOND, BORDER, CARD, CARD_HDR, PARCH, SLATE, sans, serif_, SP, FS,
} from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';
import { fmtInt } from './usage/usageMath.js';

/** @param {{ msg?: string }} props */
export const Empty = ({ msg = 'Nothing to show.' }) => {
  const mobile = useIsMobile();
  return <p style={{ fontSize: proseFontSize(FS.xs, mobile), color: MUTED, fontFamily: sans, margin: `${SP.sm}px 0`, fontStyle: 'italic' }}>{msg}</p>;
};

/** @param {{ value: string, onChange: (key: string) => void, options: { key: string, label: string }[], label?: string }} props */
export function Select({ value, onChange, options, label }) {
  const mobile = useIsMobile();
  const selectId = useId();
  return (
    <label htmlFor={selectId} style={{ display: 'inline-flex', alignItems: 'center', gap: SP.xs, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), color: SECOND }}>
      {label && <span style={{ color: MUTED }}>{label}</span>}
      <select
        id={selectId}
        value={value} onChange={(e) => onChange(e.target.value)}
        style={{
          fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), color: INK, background: CARD, cursor: 'pointer',
          border: `1px solid ${BORDER}`, padding: `${SP.xs}px ${SP.sm}px`,
        }}
      >
        {options.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
      </select>
    </label>
  );
}

/** @param {{ title: string, children: import('react').ReactNode }} props */
export function Card({ title, children }) {
  return (
    <div style={{ border: `1px solid ${BORDER}`, background: CARD, padding: SP.md }}>
      <h4 style={{ fontFamily: serif_, fontSize: FS.md, fontWeight: 600, color: INK_DEEP, margin: `0 0 ${SP.sm}px` }}>{title}</h4>
      {children}
    </div>
  );
}

/** The longest bar first, each against the longest. @param {{ rows: { dim: string, value: number }[], max?: number }} props */
export function BarList({ rows, max = 12 }) {
  const mobile = useIsMobile();
  const items = useMemo(() => [...rows].sort((a, b) => b.value - a.value).slice(0, max), [rows, max]);
  if (!items.length) return <Empty />;
  const peak = items[0].value || 1;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: SP.xs }}>
      {items.map((r, i) => (
        <div key={`${r.dim}/${i}`} style={{ display: 'grid', gridTemplateColumns: 'minmax(120px, 220px) 1fr 48px', alignItems: 'center', gap: SP.sm, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile) }}>
          <span style={{ color: SECOND, overflowWrap: 'anywhere' }}>{r.dim}</span>
          <span style={{ background: PARCH, height: 14 }}>
            <span style={{ display: 'block', height: '100%', width: `${(r.value / peak) * 100}%`, background: SLATE }} />
          </span>
          <span style={{ color: INK, textAlign: 'right' }}>{fmtInt(r.value)}</span>
        </div>
      ))}
    </div>
  );
}

/** @param {{ rows: Record<string, any>[], columns: string[], max?: number, numeric?: string[] }} props */
export function MiniTable({ rows, columns, max = 60, numeric = [] }) {
  const mobile = useIsMobile();
  if (!rows.length) return <Empty />;
  return (
    <div style={{ overflowX: 'auto', maxHeight: 320, overflowY: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', width: '100%', fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile) }}>
        <thead>
          <tr style={{ background: CARD_HDR }}>
            {columns.map((c) => (
              <th key={c} scope="col" style={{ textAlign: numeric.includes(c) ? 'right' : 'left', padding: `${SP.xs}px ${SP.sm}px`, borderBottom: `1px solid ${BORDER}`, color: INK, fontWeight: 700, whiteSpace: 'nowrap', position: 'sticky', top: 0, background: CARD_HDR }}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, max).map((r, i) => (
            <tr key={i}>
              {columns.map((c) => (
                <td key={c} style={{ padding: `${SP.xs}px ${SP.sm}px`, borderBottom: `1px solid ${BORDER}`, color: SECOND, textAlign: numeric.includes(c) ? 'right' : 'left', whiteSpace: 'nowrap' }}>
                  {r[c] == null ? '–' : (numeric.includes(c) ? fmtInt(r[c]) : String(r[c]))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
