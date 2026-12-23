/** ErrorAlert.jsx - one line: the kinds of error in the last hour against the alert's threshold (migration 167). */
import { callAdmin } from '../../../lib/usageReports.js';
import { FS, SECOND, SP, sans, swatch } from '../../theme.js';
import { useAsked, useUsage } from './UsageData.jsx';
import { num } from './usageMath.js';

export default function ErrorAlert() {
  const { stamp } = useUsage();
  const { loading, error, data } = useAsked(`alert ${stamp}`, () => callAdmin({ action: 'get_client_error_dashboard' }));
  const style = { margin: `0 0 ${SP.md}px`, fontFamily: sans, fontSize: FS.sm, color: SECOND };
  if (loading) return <p style={style}>The last hour: loading.</p>;
  if (error) return <p role="alert" style={{ ...style, color: swatch.danger }}>The last hour could not be loaded: {error}.</p>;
  const alert = data?.alert;
  if (!alert) return <p style={style}>The last hour: nothing recorded.</p>;
  const over = alert.over_threshold === true;
  return (
    <p role={over ? 'alert' : undefined} style={{ ...style, color: over ? swatch.danger : SECOND, fontWeight: over ? 700 : 400 }}>
      {over ? 'Alert: ' : ''}{num(alert.distinct_signatures)} {num(alert.distinct_signatures) === 1 ? 'kind' : 'kinds'} of error ({num(alert.total_events)} in all)
      {' '}in the last {alert.window_minutes} minutes, {over ? 'over' : 'under'} the alert threshold of {alert.threshold}.
    </p>
  );
}
