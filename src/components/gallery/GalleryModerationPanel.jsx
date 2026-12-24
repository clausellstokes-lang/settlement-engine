import { useCallback, useEffect, useState } from 'react';

import { fetchGalleryReports, resolveGalleryReport } from '../../lib/gallery.js';
import { supabase } from '../../lib/supabase.js';
import { navigate } from '../../hooks/useRoute.js';
import Button from '../primitives/Button.jsx';
import {
  BODY, BORDER, BORDER2, CARD, CARD_ALT, FS, INK, MUTED, RED, RED_BG, SECOND, SP, sans } from '../theme.js';
import { REPORT_REASON_OPTIONS, formatDate, human } from './galleryUtils.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';

const LOAD_FAILED = 'The reports did not load. Press “Reload”.';
const UPDATE_FAILED = 'The report was not updated. Try again.';
const READ_FAILED = 'The message did not load. Try again.';

// "All" first, then A to Z (LISTS 138); the switch opens on Open by its key.
const STATUS_OPTIONS = [
  ['all', 'All'],
  ['dismissed', 'Dismissed'],
  ['open', 'Open'],
  ['resolved', 'Resolved'],
];

/** The reason as the reporter pressed it. @param {string} code */
const reasonName = (code) => REPORT_REASON_OPTIONS.find(([id]) => id === code)?.[1] || human(code);

function StatusPill({ status }) {
  const mobile = useIsMobile();
  const active = status === 'open';
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      minHeight: 22,
      padding: '2px 7px',
      border: `1px solid ${active ? RED : BORDER2}`,
      background: active ? RED_BG : CARD_ALT,
      color: active ? RED : SECOND,
      fontFamily: sans,
      fontSize: chromeFontSize(FS.xxs, mobile),
      fontWeight: 900,
      textTransform: 'uppercase',
    }}>
      {status}
    </span>
  );
}

function ActionButton({ children, tone = 'secondary', busy, icon, onClick }) {
  return (
    <Button
      variant={tone}
      size="sm"
      busy={busy}
      icon={icon}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

// Dormant-safe means ONE refusal is absorbed: the queue RPC is not deployed
// (PostgREST PGRST202 / Postgres 42883 / "function ... does not exist"). Any
// other failure, a permission refusal or a dropped connection, is shown; an
// empty "No open reports" in its place would tell the moderator the queue is
// clear when it was never read.
function isUndeployedRpc(e) {
  const code = String(e?.code || '');
  if (code === 'PGRST202' || code === '42883') return true;
  return /could not find the function|function\b.*\bdoes not exist/i.test(String(e?.message || ''));
}

/**
 * A reported private message (263): its words, its subject (an answer has none: the subject is its opener's), who wrote it and who reported it. The words are read by one call that
 * leaves its line in the audit log, so they are asked for by a press and never with the list. The server gives them without a tag.
 */
function ReportedMessage({ message, mobile }) {
  const small = { color: MUTED, fontFamily: sans, fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 800 };
  const words = { margin: 0, color: BODY, fontFamily: sans, fontSize: FS.sm, lineHeight: 1.45, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' };
  const who = (person) => `${person?.name || ''} (${person?.account_id || ''})`;
  const copy = message.forwarded;
  return (
    <div style={{ display: 'grid', gap: 4 }}>
      {message.subject && <strong style={{ color: INK, fontFamily: sans, fontSize: FS.sm, overflowWrap: 'anywhere' }}>{message.subject}</strong>}
      <div style={small}>From {who(message.writer)}, {formatDate(message.at)}</div>
      <p style={words}>{message.words}</p>
      {copy && !copy.gone && (
        <>
          <div style={small}>Forwarded message, from {copy.from}, {formatDate(copy.at)}</div>
          <p style={words}>{copy.body}</p>
        </>
      )}
      {(Array.isArray(message.reports) ? message.reports : []).map((report) => (
        <div key={`${report.account_id}:${report.at}`} style={small}>
          Reported by {who(report)}, {formatDate(report.at)}: {reasonName(report.reason)}{report.note ? `. ${report.note}` : ''}
        </div>
      ))}
    </div>
  );
}

// The unified cross-kind queue (173): one row per reported TARGET across
// settlements, maps, campaigns, and comments. Dormant-safe (an undeployed RPC
// yields an empty queue). Destructive takedown (ban/delete/set-private/remove
// comment) lives in the by-id admin tools; here a target is resolved or dismissed
// (all its open reports move together). Rides the lazy AdminPanel chunk.
function UnifiedReportQueue() {
  const mobile = useIsMobile();
  const [targets, setTargets] = useState([]);
  const [busyKey, setBusyKey] = useState(null);
  const [error, setError] = useState(null);
  const [read, setRead] = useState(/** @type {Record<string, any>} */ ({})); // the reported messages opened here, by message

  const readMessage = async (messageId) => {
    const key = `message:${messageId}`;
    setBusyKey(key); setError(null);
    try {
      const { data, error: e } = await supabase.rpc('read_reported_message', { p_message: messageId });
      if (e || !data) throw new Error(e?.message || READ_FAILED);
      setRead((r) => ({ ...r, [messageId]: data }));
    } catch (err) {
      console.error('[gallery] reported message read failed', err); setError(READ_FAILED);
    } finally {
      setBusyKey(null);
    }
  };

  const load = useCallback(async () => {
    setError(null);
    try {
      const { data, error: e } = await supabase.rpc('list_open_report_targets');
      if (e && !isUndeployedRpc(e)) throw new Error(e.message || LOAD_FAILED);
      setTargets(!e && Array.isArray(data) ? data : []);
    } catch (err) {
      setTargets([]);
      console.error('[gallery] reports read failed', err); setError(LOAD_FAILED);
    }
  }, []);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    load();
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [load]);

  const resolve = async (kind, targetId, nextStatus) => {
    const key = `${kind}:${targetId}`;
    setBusyKey(key); setError(null);
    try {
      const { error: e } = await supabase.rpc('resolve_report_target', {
        p_kind: kind, p_target_id: targetId, p_status: nextStatus, p_note: '',
      });
      if (e) throw new Error(e.message || UPDATE_FAILED);
      await load();
    } catch (err) {
      console.error('[gallery] report update failed', err); setError(UPDATE_FAILED);
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <section aria-label="Open reports" style={{ display: 'grid', gap: SP.sm }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: SP.sm }}>
        <h3 style={{ margin: 0, color: INK, fontFamily: sans, fontSize: FS.sm, fontWeight: 900 }}>
          Open reports
        </h3>
        <Button variant="secondary" size="sm" onClick={load}>Reload</Button>
      </div>
      <p style={{ margin: 0, color: BODY, fontFamily: sans, fontSize: proseFontSize(FS.xxs, mobile) }}>
        “Resolve” and “Dismiss” only clear the reports. Nothing is taken down and nobody is told. To take a thing down, use the tools under “Accounts”, by its ID.
      </p>
      {error && (
        <div role="alert" style={{ paddingLeft: SP.md + 2, color: RED, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 850, lineHeight: 1.5 }}>{error}</div>
      )}
      {targets.length === 0 ? (!error && (
        <div style={{ padding: SP.md, color: MUTED, fontFamily: sans, fontSize: FS.sm, border: `1px dashed ${BORDER}`, background: CARD_ALT }}>
          No open reports.
        </div>
      )) : (
        <div style={{ display: 'grid', gap: SP.sm, maxHeight: 320, overflowY: 'auto' }}>
          {targets.map(t => {
            const key = `${t.kind}:${t.target_id}`;
            return (
              <article key={key} style={{ display: 'grid', gap: 4, padding: SP.sm, border: `1px solid ${RED}`, background: CARD_ALT }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ color: RED, fontFamily: sans, fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 900, textTransform: 'uppercase' }}>{t.kind}</span>
                  <strong style={{ color: INK, fontFamily: sans, fontSize: FS.sm, overflowWrap: 'anywhere' }}>{t.label || t.target_id}</strong>
                  {t.label && t.target_id && <span style={{ color: MUTED, fontFamily: sans, fontSize: chromeFontSize(FS.xxs, mobile), overflowWrap: 'anywhere' }}>{t.target_id}</span>}
                  <span style={{ color: RED, fontFamily: sans, fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 900 }}>{t.report_count} report{Number(t.report_count) === 1 ? '' : 's'}</span>
                  {!t.is_public && t.kind !== 'message' && <span style={{ color: MUTED, fontFamily: sans, fontSize: chromeFontSize(FS.xxs, mobile), fontStyle: 'italic' }}>not public</span>}
                </div>
                <div style={{ color: MUTED, fontFamily: sans, fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 800 }}>
                  {(Array.isArray(t.reasons) ? t.reasons : []).map(r => reasonName(r)).join(', ')}
                </div>
                {t.kind === 'message' && read[t.target_id] && <ReportedMessage message={read[t.target_id]} mobile={mobile} />}
                <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: SP.sm }}>
                  {t.kind === 'message' && !read[t.target_id] && (
                    <span style={{ color: MUTED, fontFamily: sans, fontSize: chromeFontSize(FS.xxs, mobile) }}>Each reading is recorded.</span>
                  )}
                  {t.kind === 'message' && !read[t.target_id] && (
                    <Button variant="secondary" size="sm" busy={busyKey === key} onClick={() => readMessage(t.target_id)}>Read message</Button>
                  )}
                  <Button variant="success" size="sm" busy={busyKey === key} onClick={() => resolve(t.kind, t.target_id, 'resolved')}>Resolve</Button>
                  <Button variant="danger" size="sm" busy={busyKey === key} onClick={() => resolve(t.kind, t.target_id, 'dismissed')}>Dismiss</Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default function GalleryModerationPanel() {
  const mobile = useIsMobile();
  const [status, setStatus] = useState('open');
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setReports(await fetchGalleryReports({ status, limit: 50 }));
    } catch (err) {
      console.error('[gallery] reports read failed', err); setError(LOAD_FAILED);
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    loadReports();
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [loadReports]);

  const updateReport = async (reportId, nextStatus) => {
    setBusyId(reportId);
    setError(null);
    try {
      await resolveGalleryReport(reportId, nextStatus);
      await loadReports();
    } catch (err) {
      console.error('[gallery] report update failed', err); setError(UPDATE_FAILED);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div style={{ display: 'grid', gap: SP.md }}>
      {/* Unified cross-kind queue (173): settlements, maps, campaigns, comments. */}
      <UnifiedReportQueue />
      <div style={{ borderTop: `1px solid ${BORDER}`, paddingTop: SP.md }}>
        <h3 style={{ margin: `0 0 ${SP.sm}px`, color: INK, fontFamily: sans, fontSize: FS.sm, fontWeight: 900 }}>
          Reports on settlements
        </h3>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: SP.sm, flexWrap: 'wrap' }}>
        <div data-blot-set style={{ display: 'inline-flex', border: `1px solid ${BORDER}`, overflow: 'hidden' }}>
          {STATUS_OPTIONS.map(([id, label]) => {
            const active = status === id;
            return (
              <Button
                key={id}
                variant={active ? 'gold' : 'ghost'}
                size="sm"
                aria-pressed={active}
                onClick={() => setStatus(id)}
                style={{ borderRadius: 0, border: 'none', borderRight: id === 'all' ? 'none' : `1px solid ${BORDER}` }}
              >
                {label}
              </Button>
            );
          })}
        </div>
        <Button
          variant="secondary"
          size="sm"
          busy={loading}
          onClick={loadReports}
        >
          Reload
        </Button>
      </div>

      {error && (
        <div style={{ border: `1px solid ${RED}`, background: RED_BG, color: RED, padding: SP.sm, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 850 }}>
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: SP.xl, color: MUTED, fontFamily: sans, fontSize: FS.sm }}>
          Loading reports…
        </div>
      ) : reports.length === 0 ? (
        <div style={{ textAlign: 'center', padding: SP.xl, color: MUTED, fontFamily: sans, fontSize: FS.sm, border: `1px dashed ${BORDER}`, background: CARD_ALT }}>
          No reports.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: SP.sm, maxHeight: 460, overflowY: 'auto' }}>
          {reports.map(report => (
            <article
              key={report.id}
              style={{
                display: 'grid',
                gap: SP.sm,
                padding: SP.md,
                border: `1px solid ${report.status === 'open' ? RED : BORDER}`,
                background: report.status === 'open' ? CARD_ALT : CARD,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: SP.sm }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong style={{ color: INK, fontFamily: sans, fontSize: FS.sm, overflowWrap: 'anywhere' }}>
                      {report.name || 'Untitled settlement'}
                    </strong>
                    <StatusPill status={report.status} />
                    {report.reportCount > 1 && (
                      <span style={{ color: RED, fontFamily: sans, fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 900 }}>
                        {report.reportCount} reports
                      </span>
                    )}
                  </div>
                  <div style={{ marginTop: 3, color: MUTED, fontFamily: sans, fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 800 }}>
                    {human(report.tier)} / {reasonName(report.reason)} / {report.reporterLabel} / {formatDate(report.createdAt)}
                  </div>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={!report.slug}
                  title="Open public dossier"
                  onClick={() => report.slug && navigate('gallery', { params: { slug: report.slug } })}
                >
                  Open
                </Button>
              </div>
              {report.body && (
                <p style={{ margin: 0, color: BODY, fontFamily: sans, fontSize: FS.sm, lineHeight: 1.45, whiteSpace: 'pre-wrap' }}>
                  {report.body}
                </p>
              )}
              {!report.isPublic && (
                <div style={{ color: MUTED, fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontStyle: 'italic' }}>
                  This settlement is no longer public.
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: SP.sm, flexWrap: 'wrap' }}>
                {report.status !== 'resolved' && (
                  <ActionButton
                    tone="success"
                    busy={busyId === report.id}
                    onClick={() => updateReport(report.id, 'resolved')}
                  >
                    Resolve
                  </ActionButton>
                )}
                {report.status !== 'dismissed' && (
                  <ActionButton
                    tone="danger"
                    busy={busyId === report.id}
                    onClick={() => updateReport(report.id, 'dismissed')}
                  >
                    Dismiss
                  </ActionButton>
                )}
                {report.status !== 'open' && (
                  <ActionButton
                    busy={busyId === report.id}
                    onClick={() => updateReport(report.id, 'open')}
                  >
                    Reopen
                  </ActionButton>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
