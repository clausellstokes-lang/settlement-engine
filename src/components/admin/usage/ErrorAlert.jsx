/**
 * ErrorAlert.jsx - the one line above the tabs: the settlements that broke in the last hour, and the kinds of error against the
 * alert's threshold (migration 167). It turns red at one broken settlement: one fault that meets everybody is one kind of error.
 */
import { FS, SECOND, SP, sans, swatch } from '../../theme.js';
import { useErrorAnswer } from './UsageData.jsx';
import { num } from './usageMath.js';

export default function ErrorAlert() {
  const { loading, error, data } = useErrorAnswer();
  const style = { margin: `0 0 ${SP.md}px`, fontFamily: sans, fontSize: FS.sm, color: SECOND };
  if (loading) return <p style={style}>Reading the errors of the last hour…</p>;
  if (error || !data?.alert) return <p role="alert" style={{ ...style, color: swatch.danger }}>The errors of the last hour did not load. Press “Reload”.</p>;
  const alert = data.alert;
  const broken = data.brokenLastHour;
  const over = alert.over_threshold === true || num(broken) > 0;
  return (
    <p role={over ? 'alert' : undefined} style={{ ...style, color: over ? swatch.danger : SECOND, fontWeight: over ? 700 : 400 }}>
      {over ? 'Alert: ' : ''}{broken == null ? '' : `${num(broken)} broken ${num(broken) === 1 ? 'settlement' : 'settlements'} and `}
      {num(alert.distinct_signatures)} {num(alert.distinct_signatures) === 1 ? 'kind' : 'kinds'} of error ({num(alert.total_events)} in all)
      {' '}in the last hour. The alert goes off {broken == null ? '' : 'at one broken settlement, or '}above {alert.threshold} kinds.
    </p>
  );
}
