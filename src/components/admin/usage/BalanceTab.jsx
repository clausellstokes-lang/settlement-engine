/** BalanceTab.jsx - "Balance": how the settlements people forge and change stand, a table for each field, its values from low to high. */
import { useState } from 'react';
import { CRISIS_KINDS } from '../../../domain/facts/crisisKind.js';
import { BALANCE_MOMENTS, BALANCE_VALUES, FORGED_VALUES } from '../../../lib/forgedValues.js';
import { FS, SECOND, SP, sans } from '../../theme.js';
import { useReport } from './UsageData.jsx';
import UsageTable, { StateLine } from './UsageTable.jsx';
import { OneOf } from './UsageFilterBar.jsx';
import { FEW_NAME, fmtShare, isFew, num, share } from './usageMath.js';
import { BALANCE_NAMES, valueName } from './valueNames.js';

/** @param {string} field @param {readonly string[]} values */
const named = (field, values) => values.map((v) => [v, valueName(field, v)]);
const SIZES = named('size', FORGED_VALUES.tier);
const CRISES = [['none', 'None'], ...named('crisis', CRISIS_KINDS), ['several', 'Several']];
const MOMENTS = named('moment', BALANCE_MOMENTS);
/** Where a value stands among its field's, from low to high; what is outside the list stands last. @param {string} field @param {unknown} value */
const rank = (field, value) => { const at = BALANCE_VALUES[field].indexOf(String(value)); return at < 0 ? BALANCE_VALUES[field].length : at; };
const line = { margin: `0 0 ${SP.sm}px`, fontFamily: sans, fontSize: FS.sm, color: SECOND };

export default function BalanceTab() {
  const [asked, setAsked] = useState(/** @type {{ size: string|null, crisis: string|null, moment: string|null }} */ ({ size: null, crisis: null, moment: null }));
  const stands = useReport('balance', { compare: false, device: [], version: null, ...asked });
  const under = stands.rows.some((r) => isFew(r.field)) ? ` Answers with ${FEW_NAME.toLowerCase()} behind them are left out of these tables.` : '';
  const tables = Object.keys(BALANCE_NAMES).map((field) => ({ field, rows: stands.rows.filter((r) => r.field === field) })).filter((t) => t.rows.length);
  return (
    <div>
      <p style={line}>How the settlements people forge and change turn out. Each forging and each Save on a “Change” page counts once under every heading. A forging from a sample is counted on Overview, not here.</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: SP.md, margin: `0 0 ${SP.sm}px` }}>
        <OneOf label="Size" all="All sizes" options={SIZES} value={asked.size} onChange={(size) => setAsked({ ...asked, size })} />
        <OneOf label="Crisis" all="Any" options={CRISES} value={asked.crisis} onChange={(crisis) => setAsked({ ...asked, crisis })} />
        <OneOf label="When" all="Forged and changed" options={MOMENTS} value={asked.moment} onChange={(moment) => setAsked({ ...asked, moment })} />
      </div>
      <p style={line}>The device and version filters do not reach these tables.{under}</p>
      <StateLine loading={stands.loading} error={stands.error} empty={!tables.length} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', columnGap: 24 }}>
        {tables.map(({ field, rows }) => {
          const all = rows.reduce((sum, r) => sum + num(r.n), 0);
          return (
            <UsageTable key={field} id={`balance-${field}`} heading={BALANCE_NAMES[field]} rows={[...rows].sort((a, b) => rank(field, a.value) - rank(field, b.value))} rowKey={(r) => String(r.value)}
              columns={[
                { key: 'value', head: 'Value', wide: true, value: (r) => valueName(field, r.value), show: (r) => valueName(field, r.value) }, { key: 'n', head: 'Times', num: true },
                { key: 'share', head: 'Share', num: true, value: (r) => share(r.n, all), show: (r) => fmtShare(share(r.n, all)) },
              ]} />
          );
        })}
      </div>
    </div>
  );
}
