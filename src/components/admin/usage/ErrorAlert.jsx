/** ErrorAlert.jsx - one line: the kinds of error in the last hour against the alert's threshold (migration 167). */
import { callAdmin } from '../../../lib/usageReports.js';
import { FS, SECOND, SP, sans, swatch } from '../../theme.js';
import { useAsked, useUsage } from './UsageData.jsx';
import { num } from './usageMath.js';

export default function ErrorAlert() {
  const { stamp } = useUsage();
  const { loading, error, data } = useAsked(`alert ${stamp}`, () => callAdmin({ action: 'get_client_error_dashboard' }));
  const style = { margin: `0 0 ${SP.md}px`, fontFamily: sans, fontSize: FS.sm, color: SECOND };
  if (loading) return <p style={style}>Loading the errors of the last hour…</p>;
  if (error || !data?.alert) return <p role="alert" style={{ ...style, color: swatch.danger }}>The errors of the last hour did not load. Press “Reload”.</p>;
  const alert = data.alert;
  const over = alert.over_threshold === true;
  return (
    <p role={over ? 'alert' : undefined} style={{ ...style, color: over ? swatch.danger : SECOND, fontWeight: over ? 700 : 400 }}>
      {over ? 'Alert: ' : ''}{num(alert.distinct_signatures)} {num(alert.distinct_signatures) === 1 ? 'kind' : 'kinds'} of error ({num(alert.total_events)} in all)
      {' '}in the last hour. The alert goes off above {alert.threshold} kinds.
    </p>
  );
}
