/**
 * UsageTable.jsx - the one table of the developer page: a press on a head sorts, "CSV"
 * saves what is shown, and the line beneath says what is counted.
 */
import { Fragment, useState } from 'react';
import Button from '../../primitives/Button.jsx';
import { BORDER, CARD_HDR, FS, INK, SECOND, SP, sans, swatch } from '../../theme.js';
import { FEW_NAME, NONE, fmtInt, toCsv } from './usageMath.js';

/**
 * @typedef {Record<string, any>} Row
 * @typedef {{ key: string, head: string, num?: boolean, wide?: boolean, value?: (r: Row) => any, show?: (r: Row) => import('react').ReactNode }} Column
 *   value is what is sorted and saved, show is what is printed
 */
const FIRST_ROWS = 200;
const pad = `${SP.xs}px ${SP.sm}px`;
const line = { margin: `${SP.xs}px 0`, fontFamily: sans, fontSize: FS.sm, color: SECOND };

/** @param {Column} c @param {Row} r */
const valueOf = (c, r) => (c.value ? c.value(r) : r[c.key]);

/** What has no place of its own among the rest: nothing, and the row the few are folded into. @param {any} v */
const apart = (v) => v == null || v === FEW_NAME || v === NONE;
/** Those last, whatever the direction. @param {any} a @param {any} b @param {number} way */
function order(a, b, way) {
  if (apart(a) || apart(b)) return apart(a) ? (apart(b) ? 0 : 1) : -1;
  const [x, y] = typeof a === 'string' && typeof b === 'string' ? [a.toLowerCase(), b.toLowerCase()] : [a, b];
  return x === y ? 0 : (x < y ? -1 : 1) * way;
}

/** @param {string} name @param {string} text */
function saveCsv(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${name}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** The one line a table prints in place of its rows. @param {{ loading?: boolean, error?: string|null, empty?: boolean, nothing?: string }} props `nothing`: said of an empty table */
export function StateLine({ loading, error, empty, nothing = 'Nothing recorded in this time.' }) {
  if (loading) return <p data-loading style={line}>Loading this report…</p>;
  if (error) return <p role="alert" style={{ ...line, color: swatch.danger }}>This report did not load. Press “Reload”.</p>;
  return empty ? <p style={line}>{nothing}</p> : null;
}

/**
 * @param {{ id: string, heading: string, note?: string, rows: Row[], columns: Column[], loading?: boolean, error?: string|null,
 *   sort?: { key: string, down: boolean }, rowKey?: (r: Row, i: number) => string, detail?: (r: Row) => import('react').ReactNode, controls?: import('react').ReactNode, nothing?: string }} props
 *   detail: what opens under a row when its first cell is pressed; a row it has nothing for has no press. controls: what the table is asked by, under its heading
 */
export default function UsageTable({ id, heading, note, rows, columns, loading, error, sort, rowKey, detail, controls, nothing }) {
  const [by, setBy] = useState(sort || null);
  const [open, setOpen] = useState(/** @type {string|null} */ (null));
  const [all, setAll] = useState(false);
  const column = by && columns.find((c) => c.key === by.key);
  const sorted = column ? [...rows].sort((a, b) => order(valueOf(column, a), valueOf(column, b), by.down ? -1 : 1)) : rows;
  const shown = all ? sorted : sorted.slice(0, FIRST_ROWS);
  const ready = !loading && !error && rows.length > 0;
  const keyOf = (/** @type {Row} */ r, /** @type {number} */ i) => (rowKey ? rowKey(r, i) : String(i));

  return (
    <section id={`usage-${id}`} tabIndex={-1} aria-label={heading} style={{ margin: `0 0 ${SP.lg}px`, minWidth: 0, scrollMarginTop: 72 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: SP.sm }}>
        <h3 style={{ margin: 0, fontFamily: sans, fontSize: FS.lg, fontWeight: 700, color: INK, flex: 1 }}>{heading}</h3>
        {ready && (
          <Button variant="ghost" size="sm" aria-label={`Download CSV of ${heading}`}
            onClick={() => saveCsv(`usage-${id}`, toCsv(columns.map((c) => c.head), sorted.map((r) => columns.map((c) => valueOf(c, r)))))}>Download CSV</Button>
        )}
      </div>
      {controls}
      <StateLine loading={loading} error={error} empty={!rows.length} nothing={nothing} />
      {ready && (
        <div style={{ overflowX: 'auto' }}>
          <table aria-label={heading} style={{ borderCollapse: 'collapse', width: '100%', fontFamily: sans, fontSize: FS.md }}>
            <thead>
              <tr style={{ background: CARD_HDR }}>
                {columns.map((c) => (
                  <th key={c.key} scope="col" aria-sort={by?.key === c.key ? (by.down ? 'descending' : 'ascending') : undefined}
                    style={{ textAlign: c.num ? 'right' : 'left', borderBottom: `1px solid ${BORDER}`, whiteSpace: 'nowrap', overflow: 'clip' }}>
                    <Button variant="ghost" size="sm" style={{ padding: `${SP.xs}px 6px` }} onClick={() => setBy({ key: c.key, down: by?.key === c.key ? !by.down : !!c.num })}>
                      {c.head}{by?.key === c.key ? (by.down ? ' ↓' : ' ↑') : ''}
                    </Button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((r, i) => {
                const key = keyOf(r, i);
                const under = detail?.(r);
                return (
                  <Fragment key={key}>
                    <tr>
                      {columns.map((c, at) => {
                        const print = c.show ? c.show(r) : (c.num ? fmtInt(r[c.key]) : String(r[c.key] ?? '–'));
                        return (
                          <td key={c.key} style={{ padding: pad, borderBottom: `1px solid ${BORDER}`, color: SECOND, verticalAlign: 'baseline', textAlign: c.num ? 'right' : 'left', whiteSpace: c.wide ? 'normal' : 'nowrap', overflowWrap: c.wide ? 'anywhere' : undefined, minWidth: c.wide ? 120 : undefined, fontVariantNumeric: c.num ? 'tabular-nums' : undefined }}>
                            {under && at === 0 ? (
                              <Button variant="ghost" size="sm" aria-expanded={open === key} onClick={() => setOpen(open === key ? null : key)}
                                style={{ whiteSpace: 'normal', textAlign: 'left', justifyContent: 'flex-start', padding: 0 }}>{print}</Button>
                            ) : print}
                          </td>
                        );
                      })}
                    </tr>
                    {under && open === key && (
                      <tr><td colSpan={columns.length} style={{ padding: SP.sm, borderBottom: `1px solid ${BORDER}`, color: SECOND }}>{under}</td></tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
          {rows.length > shown.length && (
            <Button variant="ghost" size="sm" onClick={() => setAll(true)}>Show all {fmtInt(rows.length)} rows</Button>
          )}
        </div>
      )}
      {note && <p style={line}>{note}</p>}
    </section>
  );
}
