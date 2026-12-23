/**
 * AdminPanel.jsx — Developer admin panel for managing users,
 * credits, roles, and system configuration.
 *
 * Accessible to the 'developer' and 'admin' roles (everything), and to the
 * 'support' desk (T9), which sees exactly what admin-actions grants that role
 * (every switch case without an `isHighest` gate): the KPI strip (get_stats),
 * the user console's support set (search, the redacted summary, warnings,
 * internal notes, billing review, the redacted diagnostic bundle), the Support
 * Queue, and the usage reports (admin/usage/UsagePage.jsx).
 * Nothing the server denies support renders: no broadcasts, gallery reports
 * (privileged RPCs), operational obligations, AI pricing, full-PII or account
 * writes. Sim Tuning makes no server call and is not a server grant, so it
 * stays with the staff roles.
 * Protected reads AND writes go through the admin-actions edge function so
 * everything is role-gated and audited server-side. In particular the user
 * console is the audited, redacted AdminUsersPanel (list_users / get_user_*),
 * never a raw client-side `profiles.select('*')` — that raw read shipped every
 * user's email + columns to the browser, unaudited, and has been removed.
 */
import { useState, useEffect, useCallback } from 'react';
import { useStore } from '../store/index.js';
import { isSupportRole } from '../lib/staffEntitlements.js';
import { supabase } from '../lib/supabase.js';
import useIsMobile from '../hooks/useIsMobile.js';
import GalleryModerationPanel from './gallery/GalleryModerationPanel.jsx';
import UsagePage from './admin/usage/UsagePage.jsx';
import AdminUsersPanel from './admin/AdminUsersPanel.jsx';
import AdminBroadcastPanel from './admin/AdminBroadcastPanel.jsx';
import SupportQueuePanel from './admin/SupportQueuePanel.jsx';
import AiPricingResyncPanel from './admin/AiPricingResyncPanel.jsx';
import AdminSimTuningPanel from './admin/AdminSimTuningPanel.jsx';
import AdminOperationalHealthPanel from './admin/AdminOperationalHealthPanel.jsx';
import Button from './primitives/Button.jsx';
import DesktopOnlyGate from './primitives/DesktopOnlyGate.jsx';
import Page from './primitives/Page.jsx';
import PageHeader from './primitives/PageHeader.jsx';
import Stat from './primitives/Stat.jsx';
import { GOLD_TXT, INK, BODY, BORDER, BORDER2, CARD, CARD_HDR, RED, sans, serif_, SP, FS } from './theme.js';

// Icons-off surface: the section header is text-only.
function Section({ heading, children, actions }) {
  return (
    <div style={{
      border: `1px solid ${BORDER}`, overflow: 'hidden',
      background: CARD,
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: SP.sm,
        padding: `${SP.md}px ${SP.lg}px`,
        background: CARD_HDR, borderBottom: `1px solid ${BORDER2}`,
      }}>
        <h2 style={{ margin: 0, fontFamily: serif_, fontSize: FS.lg, fontWeight: 600, color: INK, flex: 1 }}>
          {heading}
        </h2>
        {actions}
      </div>
      <div style={{ padding: `${SP.lg}px` }}>
        {children}
      </div>
    </div>
  );
}

const STACK = /** @type {const} */ ({ display: 'flex', flexDirection: 'column', gap: SP.xl });

/**
 * "Accounts and support": the user console and the queue; the staff roles also get the
 * broadcasts and the gallery reports, which the server does not grant the support desk.
 * No raw profiles read: the only user source is the audited list_users / get_user_* actions.
 * @param {{ supportOnly: boolean }} props
 */
function AccountPanels({ supportOnly }) {
  return (
    <div style={STACK}>
      <Section heading="User Management"><AdminUsersPanel supportDesk={supportOnly} /></Section>
      {!supportOnly && <Section heading="Broadcast Messages"><AdminBroadcastPanel /></Section>}
      {!supportOnly && <Section heading="Gallery Reports"><GalleryModerationPanel /></Section>}
      <Section heading="Support Queue"><SupportQueuePanel /></Section>
    </div>
  );
}

/**
 * "Server", beneath the jobs, for the staff roles alone. Obligations stay in sight after an
 * acknowledgement until their own worker completes them; the AI pricing resync starts as a dry
 * run; Sim Tuning only reads the live campaigns.
 */
function ServerPanels() {
  return (
    <div style={STACK}>
      <Section heading="Operational Obligations"><AdminOperationalHealthPanel /></Section>
      <Section heading="AI Pricing"><AiPricingResyncPanel /></Section>
      <Section heading="Sim Tuning"><AdminSimTuningPanel /></Section>
    </div>
  );
}

export default function AdminPanel({ onBack }) {
  const isElevated = useStore(s => s.isElevated());
  // The support desk (T9): admitted, but only to the panels the server grants
  // it. Staff wins if both ever read true.
  const supportOnly = useStore(s => isSupportRole(s.auth?.role)) && !isElevated;
  // Admin is a dense, multi-column operator console whose every action is a
  // consequential server-audited mutation; it cannot meaningfully reflow to a
  // phone. On mobile we keep the read-only KPI orientation strip and gate the
  // whole toolset behind an honest "best on desktop" panel. Reactive so a
  // rotate/resize from a tablet width settles to the right surface.
  const isMobile = useIsMobile();

  const [stats, setStats] = useState(null);
  // A refused or failed KPI read is SHOWN (on mobile the strip is the whole
  // read surface), never swallowed into an absent strip with a console line.
  const [statsError, setStatsError] = useState(null);

  // KPI figures via the audited admin-actions `get_stats` action. It returns
  // aggregate counts ONLY (total / premium / credits pool) — no raw PII crosses
  // into the browser. This replaces the former raw `profiles.select('*')` client
  // read, which returned every user's email + columns to any elevated role,
  // unaudited. The full user console below is the redacted AdminUsersPanel.
  const fetchStats = useCallback(async () => {
    if (!supabase) return;
    try {
      const { data, error } = await supabase.functions.invoke('admin-actions', {
        body: { action: 'get_stats' },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setStats({
        total: data?.total ?? 0,
        premiumCount: data?.premiumCount ?? 0,
        totalCredits: data?.totalCredits ?? 0,
      });
      setStatsError(null);
    } catch (e) {
      setStatsError(e?.message || 'Request failed');
    }
  }, []);

  // Mount-fetch pattern: fetchStats setStates internally, which trips
  // react-hooks/set-state-in-effect under React Compiler. Migrating away
  // requires a query library (TanStack Query, SWR) or Suspense — outside the
  // scope of this panel's one-time admin load.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    fetchStats();
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [fetchStats]);

  if (!isElevated && !supportOnly) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', color: BODY, fontFamily: sans }}>
        <p style={{ fontSize: FS.lg }}>Access denied. Developer or Admin role required.</p>
      </div>
    );
  }

  return (
    // Differential spacing (P5): the page-identity header + KPI stats form one
    // tight orientation cluster (SP.md) above the filter bar and the tabs. Width/rhythm come from the shared
    // Page primitive (default cap === PAGE_MAX), not a bespoke literal.
    <Page pad={`${SP.lg}px 0`} style={{ display: 'flex', flexDirection: 'column', gap: SP.md }}>
      {/* Page identity — the canonical PageHeader idiom: small-caps gold
          eyebrow over a serif title with the Back / Refresh actions in the
          corner slot. Refresh re-reads the audited get_stats KPI snapshot. */}
      <PageHeader
        eyebrow="Operator console"
        title="Admin panel"
        subtitle={supportOnly
          ? 'Work the support queue, look up accounts, and read the usage dashboards.'
          : 'Manage users, credits, and system settings.'}
        actions={(
          <>
            {onBack && (
              <Button variant="gold" size="md" onClick={onBack}>
                Back
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={fetchStats}>
              Refresh
            </Button>
          </>
        )}
      />

      {/* Stats — the three KPI figures as text-only ledger Stats (muted
          uppercase label over a serif value). Category is carried by the label
          text; Total Users keeps the saturated GOLD_TXT value as the operator's
          first-scan figure (P4 one focal value). */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: SP.md }}>
          <Stat label="Total Users" value={stats.total} tone={GOLD_TXT} />
          <Stat label="Premium" value={stats.premiumCount} />
          <Stat label="Credits Pool" value={stats.totalCredits} />
        </div>
      )}
      {statsError && (
        <p role="alert" style={{ margin: 0, fontFamily: sans, fontSize: FS.sm, color: RED }}>
          The figures could not be loaded: {statsError}
        </p>
      )}

      {/* Mobile: the read-only KPI strip above is the whole admin read surface;
          the management toolset is gated to desktop. The plain "gate" variant
          (no teaser) is correct here — the deferred content is raw operator
          editors and dashboards, not readable prose. Copy is literal props
          (house voice, no em dashes) per the RealmMobileGate precedent. */}
      {isMobile ? (
        <div style={{ marginTop: SP.sm }}>
          <DesktopOnlyGate
            title="Admin works best on desktop"
            message={supportOnly
              ? 'The support console covers the support queue, account lookup, and the usage dashboards. It is dense and needs the room a larger screen gives it. The figures above are a read-only snapshot. Open Admin on desktop to work the queue.'
              : 'The operator console covers user management, gallery reports, the support queue, AI pricing, and the usage and simulation dashboards. It is dense and needs the room a larger screen gives it. The figures above are a read-only snapshot. Open Admin on desktop to manage users or work the queue.'}
          />
        </div>
      ) : (
        <div style={{ marginTop: SP.sm }}>
          <UsagePage accounts={<AccountPanels supportOnly={supportOnly} />} server={supportOnly ? null : <ServerPanels />} />
        </div>
      )}
    </Page>
  );
}
