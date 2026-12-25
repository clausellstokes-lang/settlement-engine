/**
 * BrokenSettlements.jsx - the last fifty settlements that broke, first on "What's wrong": when, what, which and where. A press on what broke
 * opens the rest, with a way to copy what the settlement is forged from again.
 */
import { kindWords } from '../../../lib/reportKinds.js';
import { FS, SP, sans } from '../../theme.js';
import { useErrorAnswer } from './UsageData.jsx';
import UsageTable from './UsageTable.jsx';
import CopyButton from './CopyButton.jsx';
import { NONE, fmtWhen, list } from './usageMath.js';

/** The settings by their names, as the Forge page has them. */
const SETTING_NAMES = Object.freeze({
  tier: 'Size', culture: 'Culture', terrainType: 'Terrain', tradeRouteAccess: 'Trade route', monsterThreat: 'Regional threat', magicLevel: 'Magic', age: 'Age',
  content: 'Content', neighbour: 'Neighbour', resources: 'Resources', crises: 'Crises', config_archetype: 'Priorities', chosen: 'Chosen by hand',
  last_step: 'Last step that finished', error_kind: 'Reason',
});

/** @param {Record<string, any>|null} settings @returns {[string, string][]} */
const settingLines = (settings) => Object.entries(SETTING_NAMES).filter(([key]) => settings?.[key] != null)
  .map(([key, name]) => [name, (Array.isArray(settings?.[key]) ? settings[key] : [settings?.[key]]).map((v) => String(v).replaceAll('_', ' ')).join(', ')]);

/** What is copied: the seed and the settings, a line each, as codes where a line of the form has one. @param {Record<string, any>} row */
export const copiedOf = (row) => [
  `seed: ${row.seed || 'none'}`, ...Object.entries(row.settings || {}).map(([key, value]) => `${key}: ${list(value).length ? value.join(' ') : value}`),
  `version: ${row.version || 'none'}`, `kind: ${row.kind}`,
].join('\n');

/** @param {{ row: Record<string, any> }} props */
function Detail({ row }) {
  const lines = [['Seed', row.seed || 'none'], ['Version', row.version || 'none recorded'], ['Address', row.address || 'none recorded'], ['Kind', row.kind], ...settingLines(row.settings)];
  return (
    <div style={{ fontFamily: sans, fontSize: FS.sm, whiteSpace: 'normal', overflowWrap: 'anywhere' }}>
      {lines.map(([name, value]) => <div key={name}><strong>{name}:</strong> {value}</div>)}
      <div style={{ marginTop: SP.xs }}><CopyButton text={copiedOf(row)} words="Copy seed and settings" /></div>
    </div>
  );
}

export default function BrokenSettlements() {
  const { loading, error, data } = useErrorAnswer();
  return (
    <UsageTable id="broken" heading="Broken settlements" loading={loading} error={error || (data && !data.broken ? 'not read' : null)} rows={data?.broken || []}
      sort={{ key: 'time', down: true }} rowKey={(r) => String(r.id)} detail={(r) => <Detail row={r} />} nothing="No settlement broke in the last 30 days."
      note="The last fifty settlements that broke, each fault once, whatever the filters say. Press what broke for its seed and settings. A shared settlement and an older one have no seed to give."
      columns={[
        { key: 'kind', head: 'What broke', wide: true, value: (r) => kindWords(String(r.kind)), show: (r) => kindWords(String(r.kind)) },
        { key: 'time', head: 'When', show: (r) => fmtWhen(r.time) },
        { key: 'message', head: 'Message', wide: true }, { key: 'seed', head: 'Seed', wide: true, show: (r) => r.seed || NONE },
        { key: 'version', head: 'Version', show: (r) => r.version || NONE }, { key: 'page', head: 'Page', show: (r) => r.page || NONE },
        { key: 'address', head: 'Address', wide: true, show: (r) => r.address || NONE }, { key: 'browser', head: 'Browser', show: (r) => r.browser || NONE },
      ]} />
  );
}
