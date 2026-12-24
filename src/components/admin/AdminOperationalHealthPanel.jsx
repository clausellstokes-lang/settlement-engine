/**
 * AdminOperationalHealthPanel.jsx — the operator view over durable external
 * obligations (migration 182).
 *
 * Account erasure, payment refunds, and Stripe webhook deliveries each have a
 * different worker and lifecycle. This panel intentionally does not flatten
 * those domains into one mutation API: it reads the shared aggregate/attention
 * projection and can add or clear an acknowledgement overlay. Acknowledging an
 * item never retries, cancels, resolves, or hides it; only its authoritative
 * worker can make the row leave this surface.
 */
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase.js';
import Button from '../primitives/Button.jsx';
import {
  BODY,
  BORDER,
  CARD_HDR,
  FS,
  GOLD_TXT,
  INK,
  MUTED,
  RED,
  SP,
  sans,
} from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js'; import { accountDate } from '../../lib/accountDates.js';

const SOURCE_LABEL = Object.freeze({
  account_deletion: 'Account deletion',
  payment_refund: 'Payment refund',
  stripe_webhook: 'Messages from Stripe',
});

const SEVERITY_COLOR = Object.freeze({
  healthy: INK,
  warning: GOLD_TXT,
  critical: RED,
});

const TABLE_CELL_STYLE = Object.freeze({
  padding: `${SP.xs}px ${SP.sm}px`,
  borderBottom: `1px solid ${BORDER}`,
  color: BODY,
});

const ACKNOWLEDGEMENT_CELL_STYLE = Object.freeze({
  ...TABLE_CELL_STYLE,
  minWidth: 260,
});

/** @param {unknown} value @returns {number} */
function finiteCount(value) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? Math.floor(number) : 0;
}

/** @param {unknown} seconds @returns {string} */
function ageLabel(seconds) {
  const value = finiteCount(seconds);
  if (value < 60) return counted(value, 'second');
  if (value < 3600) return counted(Math.floor(value / 60), 'minute');
  if (value < 86400) return counted(Math.floor(value / 3600), 'hour');
  return counted(Math.floor(value / 86400), 'day');
}

/** @param {number} n @param {string} unit */
function counted(n, unit) { return `${n} ${unit}${n === 1 ? '' : 's'}`; }

/** The figures of a queue, by the names the server gives them (migration 182). */
const FIGURE_NAMES = Object.freeze({
  open: 'Open', due: 'Due now', retrying: 'Being tried again', processing: 'In progress', leased: 'In progress',
  staleLeases: 'Stuck', highAttempt: 'Tried many times', warningAgeBreaches: 'Late', criticalAgeBreaches: 'Very late',
  maxAttempts: 'Most tries', oldestOpenSeconds: 'Oldest', oldestProcessingSeconds: 'Oldest in progress',
  requiresAction: 'Needs action in Stripe', terminalFailed: 'Failed or cancelled',
});
const SEVERITY_NAMES = Object.freeze({ healthy: 'All well', warning: 'Something is waiting', critical: 'Something needs you' });
const STATUS_NAMES = Object.freeze({
  pending: 'Waiting', retry: 'Being tried again', processing: 'In progress',
  requires_action: 'Needs action in Stripe', failed: 'Failed', canceled: 'Cancelled',
});
const REASON_NAMES = Object.freeze({
  due: 'Due now', retrying: 'Being tried again', stale_lease: 'Stuck', high_attempt: 'Tried many times',
  warning_age: 'Late', critical_age: 'Very late', requires_action: 'Needs action in Stripe', terminal_failed: 'Failed or cancelled',
});
/** A code the server adds before it has a name here. @param {string} code */
const asWords = (code) => { const said = String(code || '').replace(/([A-Z])/g, ' $1').replaceAll('_', ' ').toLowerCase().trim(); return said ? said[0].toUpperCase() + said.slice(1) : ''; };

function QueueSummary({ label, facts }) {
  const mobile = useIsMobile();
  const visibleFacts = Object.entries(facts || {})
    .filter(([, value]) => typeof value === 'number' && value > 0);
  return (
    <div style={{
      padding: `${SP.sm}px 0`,
      borderBottom: `1px solid ${BORDER}`,
    }}>
      <div style={{
        fontFamily: sans,
        fontSize: FS.sm,
        fontWeight: 700,
        color: INK,
      }}>
        {label}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: SP.sm, marginTop: 4 }}>
        {visibleFacts.length === 0 ? (
          <span style={{ fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), color: MUTED }}>
            Nothing open.
          </span>
        ) : visibleFacts.map(([key, value]) => (
          <span key={key} style={{ fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), color: BODY }}>
            {FIGURE_NAMES[key] || asWords(key)} {key.endsWith('Seconds') ? ageLabel(value) : finiteCount(value)}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function AdminOperationalHealthPanel() {
  const mobile = useIsMobile();
  const [health, setHealth] = useState(null);
  const [attention, setAttention] = useState([]);
  const [notes, setNotes] = useState({});
  const [loading, setLoading] = useState(false);
  const [busyKey, setBusyKey] = useState(null);
  const [error, setError] = useState(null);
  const [refreshedAt, setRefreshedAt] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: invokeError } = await supabase.functions.invoke(
        'admin-actions',
        { body: { action: 'get_operational_health' } },
      );
      if (invokeError) throw invokeError;
      if (data?.error) throw new Error(data.error);
      setHealth(data?.health && typeof data.health === 'object'
        ? data.health
        : null);
      setAttention(Array.isArray(data?.attention) ? data.attention : []);
      setRefreshedAt(data?.refreshedAt || null);
    } catch (loadError) {
      setHealth(null);
      setAttention([]);
      setError(loadError?.message || 'This did not load. Press “Reload”.');
    } finally {
      setLoading(false);
    }
  }, []);

  // One operator read on mount; refresh remains explicit and repeatable.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const acknowledge = useCallback(async (item, clear) => {
    const key = `${item.source}:${item.obligation_key}`;
    setBusyKey(key);
    setError(null);
    try {
      const { data, error: invokeError } = await supabase.functions.invoke(
        'admin-actions',
        {
          body: {
            action: 'acknowledge_operational_obligation',
            obligationSource: item.source,
            obligationKey: item.obligation_key,
            note: clear ? null : (notes[key] || '').trim() || null,
            clear,
          },
        },
      );
      if (invokeError) throw invokeError;
      if (data?.error) throw new Error(data.error);
      await load();
    } catch (ackError) {
      setError(ackError?.message || 'The mark was not saved. Try again.');
    } finally {
      setBusyKey(null);
    }
  }, [load, notes]);

  const severity = health?.severity || '';

  return (
    <section aria-label="Deletions, refunds and payments">
      <div style={{
        display: 'flex',
        alignItems: 'baseline',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: SP.sm,
      }}>
        <div>
          <span style={{
            color: SEVERITY_COLOR[severity] || MUTED,
            fontFamily: sans,
            fontSize: FS.sm,
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
          }}>
            {severity && (SEVERITY_NAMES[severity] || asWords(severity))}
          </span>
          <span style={{
            marginLeft: severity ? SP.sm : 0,
            color: MUTED,
            fontFamily: sans,
            fontSize: chromeFontSize(FS.xs, mobile),
          }}>
            Marking a line as seen changes nothing else. It leaves when its work is done.
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: SP.sm }}>
          {refreshedAt && (
            <span style={{ color: MUTED, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile) }}>
              Read on {accountDate(refreshedAt)}
            </span>
          )}
          <Button variant="ghost" size="sm" busy={loading} onClick={load}>
            Reload
          </Button>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          style={{
            margin: `${SP.sm}px 0`,
            color: RED,
            fontFamily: sans,
            fontSize: FS.sm,
          }}
        >
          {error}
        </p>
      )}

      {health && (
        <div style={{ marginTop: SP.sm }}>
          <QueueSummary
            label="Account deletion"
            facts={health.accountDeletion}
          />
          <QueueSummary
            label="Payment refund"
            facts={health.paymentRefund}
          />
          <QueueSummary
            label="Messages from Stripe"
            facts={health.stripeWebhook}
          />
        </div>
      )}

      {attention.length > 0 && (
        <div style={{ overflowX: 'auto', marginTop: SP.md }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontFamily: sans,
            fontSize: chromeFontSize(FS.xs, mobile),
          }}>
            <caption style={{
              position: 'absolute',
              width: 1,
              height: 1,
              overflow: 'hidden',
              clip: 'rect(0 0 0 0)',
            }}>
              What needs you
            </caption>
            <thead>
              <tr style={{ background: CARD_HDR }}>
                {['Kind', 'State', 'Reason', 'Age', 'Tries', 'Seen'].map((column) => (
                  <th
                    key={column}
                    scope="col"
                    style={{
                      textAlign: 'left',
                      padding: `${SP.xs}px ${SP.sm}px`,
                      borderBottom: `1px solid ${BORDER}`,
                      color: INK,
                    }}
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {attention.map((item) => {
                const key = `${item.source}:${item.obligation_key}`;
                const acknowledged = Boolean(item.acknowledged_at);
                return (
                  <tr key={key}>
                    <td style={TABLE_CELL_STYLE}>
                      {SOURCE_LABEL[item.source] || item.source}
                    </td>
                    <td style={TABLE_CELL_STYLE}>
                      {STATUS_NAMES[item.status] || asWords(item.status)}
                    </td>
                    <td style={TABLE_CELL_STYLE}>
                      {REASON_NAMES[item.reason] || asWords(item.reason)}
                    </td>
                    <td style={TABLE_CELL_STYLE}>
                      {ageLabel(item.age_seconds)}
                    </td>
                    <td style={TABLE_CELL_STYLE}>
                      {finiteCount(item.attempts)}
                    </td>
                    <td style={ACKNOWLEDGEMENT_CELL_STYLE}>
                      {acknowledged ? (
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: SP.sm,
                          flexWrap: 'wrap',
                        }}>
                          <span style={{ color: BODY }}>
                            Seen{item.acknowledgement_note ? `: ${item.acknowledgement_note}` : ''}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            busy={busyKey === key}
                            onClick={() => acknowledge(item, true)}
                          >
                            Mark as not seen
                          </Button>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: SP.xs }}>
                          <input
                            aria-label={
                              `Note on ${SOURCE_LABEL[item.source] || item.source}`
                            }
                            value={notes[key] || ''}
                            maxLength={1000}
                            onChange={(event) => setNotes((current) => ({
                              ...current,
                              [key]: event.target.value,
                            }))}
                            placeholder="Optional note"
                            style={{
                              flex: 1,
                              minWidth: 120,
                              border: `1px solid ${BORDER}`,
                              padding: `${SP.xs}px`,
                              color: INK,
                              fontFamily: sans,
                              fontSize: chromeFontSize(FS.xs, mobile),
                            }}
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            busy={busyKey === key}
                            onClick={() => acknowledge(item, false)}
                          >
                            Mark as seen
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
