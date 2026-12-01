import { AlertTriangle, CheckCircle2, Clock3, Megaphone, Newspaper, RadioTower, ShieldAlert, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { newsCardFace } from '../../domain/display/newsBody.js';
import { tickCalendarDetailLabel } from '../../domain/display/humanizeEngineTokens.js';
import { newsVoiceLine } from '../../domain/display/newsVoice.js';
import { summarizeWizardNews, WIZARD_NEWS_SIGNIFICANCE } from '../../domain/region/index.js';
import { requestCampaignChronicle } from '../../lib/campaignChronicle.js';
import { EVENTS, track } from '../../lib/analytics.js';
import { useStore } from '../../store/index.js';
import { t } from '../../copy/index.js';
import Button from '../primitives/Button.jsx';
import EmptyState from '../primitives/EmptyState.jsx';
import { AddressChain, AffectedSettlements } from './AddressChain.jsx';
// Wave R-2 (atlas queue #19 / gap 13): the FULL chronicle reader. This panel is
// only ever loaded through lazy() (HeraldBody + WorldMapStage), so the static
// import rides the same already-lazy chunk — zero first-paint bytes.
import ChronicleScrollback from './ChronicleScrollback.jsx';
import { severityBand } from './heraldFilter.js';
import { BORDER, BORDER2, BODY, CARD, CARD_ALT, FS, GOLD, GOLD_BG, GREEN, INK, MUTED, RED, SECOND, sans, swatch } from '../theme.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';
import { realmNameOf } from '../../domain/display/realmName.js';

function scopeLabel(scope) {
  if (scope === 'realm') return 'Realm';
  if (scope === 'settlement') return 'Settlement';
  return 'Regional';
}

function statusColor(kind, major) {
  if (kind === 'applied' || kind === 'resolved') return GREEN;
  if (kind === 'ignored' || kind === 'expired') return MUTED;
  if (major) return RED;
  return GOLD;
}

function StatusIcon({ kind, major, color }) {
  if (kind === 'applied' || kind === 'resolved') return <CheckCircle2 size={15} color={color} />;
  if (kind === 'expired') return <Clock3 size={15} color={color} />;
  if (major) return <ShieldAlert size={15} color={color} />;
  return <RadioTower size={15} color={color} />;
}

// Partition threads into the DM's own settlements vs the rest of the realm.
// Membership is by save id: a thread is "mine" when any settlement it touches
// is in the campaign's settlementIds.
function partitionThreads(threads = [], mineIds = new Set()) {
  const mine = [];
  const elsewhere = [];
  for (const thread of threads) {
    const touchesMine = (thread.settlementIds || []).some(id => mineIds.has(String(id)));
    (touchesMine ? mine : elsewhere).push(thread);
  }
  return { mine, elsewhere };
}

function MetaPill({ children, tone = 'neutral', wrap = false }) {
  const mobile = useIsMobile();
  const bg = tone === 'major' ? GOLD_BG : tone === 'good' ? swatch.successBg : CARD_ALT;
  const color = tone === 'major' ? GOLD : tone === 'good' ? GREEN : SECOND;
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      minHeight: 22,
      padding: '2px 7px',
      border: `1px solid ${BORDER2}`,
      background: bg,
      color,
      fontFamily: sans,
      fontSize: chromeFontSize(FS.xxs, mobile),
      fontWeight: 800,
      // `wrap` exists for the REASONS pills: the late-lane authors (momentum, webwar,
      // infowar) write full multi-clause sentences into `reasons` — the recorded-reason
      // half of the NEWS ADDRESS LAW — and a nowrap pill turns a sentence into an
      // overflow scar. Short authored pills (calendar, kind, severity) keep the
      // nowrap default.
      whiteSpace: wrap ? 'normal' : 'nowrap',
      ...(wrap ? { textAlign: 'left', overflowWrap: 'anywhere' } : {}),
    }}>
      {children}
    </span>
  );
}

function NewsEntry({ entry, compact = false, nameById = null }) {
  const mobile = useIsMobile();
  const major = entry.significance === WIZARD_NEWS_SIGNIFICANCE.MAJOR;
  const color = statusColor(entry.kind, major);
  // The settlements this update touches — LINKED (THE NEWS ADDRESS LAW's
  // affected-settlements part): each name opens its dossier.
  const hasSettlements = (entry.settlementIds || []).length > 0;
  // THE SUBJECT — the law's actor part, and the record-gap this used to
  // document. The entry now carries TYPED `npcIds` / `factionIds` (T4 ONE-REGEN
  // batch), minted only where a composer held real identity, so the chain
  // resolves `settlement › power › faction › npc` through the realm web. Still
  // NEVER a prose scan: an entry without ids yields an undefined descriptor,
  // AddressChain renders null, and the card looks exactly as it does today — so
  // the older half of the feed grows no dead chrome.
  const subject = (entry.npcIds || [])[0] || (entry.factionIds || [])[0]
    ? {
      npcId: (entry.npcIds || [])[0] || null,
      factionId: (entry.factionIds || [])[0] || null,
      settlementId: (entry.settlementIds || [])[0] ?? null,
    }
    : null;
  // The crier's voice: a short, in-world line a herald would proclaim about a
  // war/faith/trade beat. Pure display sidecar (domain/display/newsVoice.js);
  // null for out-of-scope news, so the quote only shows when it has something
  // to say.
  const voiceLine = newsVoiceLine(entry);
  // The card body STATES THE EVENT (STYLE-RULINGS-2 C1): the filed reader summary —
  // the event, the people, the consequence — in at most two sentences; the title
  // holds the rest only when the body was cut, and the reason pills drop what the
  // body already says. A legacy entry with no summary falls back to its lifecycle line.
  // The status pill says where a travelling effect stands in a plain word, or nothing
  // where the body says it; never the pipeline's state token.
  const { headline, body: bodyText, tooltip: summaryTooltip, status: statusWord, reasons: reasonPhrases } = newsCardFace(entry, { nameById });

  return (
    <article style={{
      display: 'grid',
      gridTemplateColumns: '28px minmax(0, 1fr)',
      gap: 9,
      padding: compact ? '9px 10px' : '12px 13px',
      border: `1px solid ${major ? GOLD : BORDER}`,
      background: major ? GOLD_BG : CARD,
      boxShadow: major ? '0 8px 22px rgba(108, 75, 24, 0.08)' : 'none',
    }}>
      <div style={{
        width: 28,
        height: 28,
        background: CARD,
        border: `1px solid ${BORDER2}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <StatusIcon kind={entry.kind} major={major} color={color} />
      </div>

      <div style={{ minWidth: 0 }}>
        <div style={{
          display: 'flex',
          gap: 7,
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
        }}>
          <h4 style={{
            margin: 0,
            color: INK,
            fontFamily: sans,
            fontSize: compact ? FS.xs : FS.sm,
            lineHeight: 1.25,
            fontWeight: 900,
            overflowWrap: 'anywhere',
          }}>
            {headline}
          </h4>
          <MetaPill tone={major ? 'major' : 'neutral'}>{scopeLabel(entry.scope)}</MetaPill>
        </div>

        {/* The subject's address, as deep as the record identifies it. The
            settlement level is omitted because the meta row below already links
            the affected settlements — presence over repetition. */}
        {subject && <AddressChain descriptor={subject} omitSettlement style={{ marginTop: 5 }} />}

        {bodyText && (
          <p title={summaryTooltip || undefined} style={{
            margin: '5px 0 0',
            color: BODY,
            fontFamily: sans,
            fontSize: proseFontSize(FS.xs, mobile),
            lineHeight: 1.45,
            overflowWrap: 'anywhere',
          }}>
            {bodyText}
          </p>
        )}

        {voiceLine && (
          <p style={{
            display: 'flex',
            gap: 6,
            alignItems: 'flex-start',
            margin: '6px 0 0',
            color: MUTED,
            fontFamily: sans,
            fontSize: proseFontSize(FS.xs, mobile),
            fontStyle: 'italic',
            lineHeight: 1.45,
            overflowWrap: 'anywhere',
          }}>
            <Megaphone size={13} color={MUTED} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>&#8220;{voiceLine}&#8221;</span>
          </p>
        )}

        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 5,
          marginTop: 8,
          alignItems: 'center',
        }}>
          {hasSettlements && (
            <span style={{
              display: 'inline-flex', alignItems: 'center', minHeight: 22, maxWidth: '100%',
              padding: '2px 7px', border: `1px solid ${BORDER2}`,
            }}>
              <AffectedSettlements
                ids={entry.settlementIds}
                label={(entry.settlementIds || []).length > 1 ? 'Settlements' : 'Settlement'}
                max={3}
              />
            </span>
          )}
          <MetaPill>{tickCalendarDetailLabel(entry.tick)}</MetaPill>
          {statusWord && <MetaPill>{statusWord}</MetaPill>}
          <MetaPill>Severity {severityBand(entry)}</MetaPill>
          {reasonPhrases.map(reason => (
            <MetaPill key={reason} tone={major ? 'major' : 'neutral'} wrap>{reason}</MetaPill>
          ))}
        </div>
      </div>
    </article>
  );
}

// A threaded arc, rendered collapsed-with-progression: the latest stage is
// always shown; a multi-stage arc gets a disclosure that reveals the earlier
// stages (oldest → newest) so a slow-burning story reads as ONE entry instead
// of a wall of near-duplicates.
function ThreadCard({ thread, compact = false, nameById }) {
  const mobile = useIsMobile();
  const head = thread.head;
  if (!head) return null;
  if (thread.size <= 1) {
    return <NewsEntry entry={head} compact={compact} nameById={nameById} />;
  }
  const priorStages = thread.entries.slice(0, -1); // everything before the head, oldest → newest
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <NewsEntry entry={head} compact={compact} nameById={nameById} />
      <details style={{
        border: `1px solid ${BORDER2}`,
        background: CARD_ALT,
        overflow: 'hidden',
      }}>
        <summary style={{
          cursor: 'pointer',
          padding: '6px 10px',
          color: SECOND,
          fontFamily: sans,
          fontSize: chromeFontSize(FS.xxs, mobile),
          fontWeight: 900,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}>
          <RadioTower size={12} color={GOLD} />
          {thread.size}-stage arc · show earlier {priorStages.length === 1 ? 'update' : 'updates'}
        </summary>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 8 }}>
          {priorStages.map(entry => (
            <NewsEntry key={entry.id} entry={entry} compact nameById={nameById} />
          ))}
        </div>
      </details>
    </div>
  );
}

function SectionHeader({ icon: Icon, title, count }) {
  const mobile = useIsMobile();
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      marginBottom: 10,
    }}>
      <Icon size={15} color={GOLD} />
      <h3 style={{
        margin: 0,
        color: INK,
        fontFamily: sans,
        fontSize: FS.sm,
        fontWeight: 900,
      }}>
        {title}
      </h3>
      <span style={{
        marginLeft: 'auto',
        color: MUTED,
        fontFamily: sans,
        fontSize: chromeFontSize(FS.xs, mobile),
        fontWeight: 800,
      }}>
        {count}
      </span>
    </div>
  );
}

// One partition column ("Your settlements" / "Elsewhere in the realm"). Threads
// arrive pre-ordered (major-first, then recency); each renders collapsed-with-
// progression via ThreadCard.
function ThreadColumn({ icon, title, threads, majorCount, emptyText, nameById }) {
  const mobile = useIsMobile();
  return (
    <div style={{ minWidth: 0 }}>
      <SectionHeader icon={icon} title={title} count={threads.length} />
      {majorCount > 0 && (
        <div style={{ marginTop: -4, marginBottom: 10, color: RED, fontFamily: sans, fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 800 }}>
          {majorCount} significant {majorCount === 1 ? 'arc' : 'arcs'}
        </div>
      )}
      {threads.length === 0 ? (
        <EmptyState heading={emptyText} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {threads.map(thread => (
            <ThreadCard key={thread.arcId} thread={thread} nameById={nameById} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function WizardNewsPanel({ campaign }) {
  const mobile = useIsMobile();
  const summary = useMemo(() => summarizeWizardNews(campaign?.wizardNews), [campaign?.wizardNews]);
  // Arc-threaded, then partitioned into the DM's own settlements vs the wider
  // realm. deriveNewsThreads already orders threads major-first then by recency
  // (deterministic codepoint tiebreak), so both columns lead with what matters.
  const mineIds = useMemo(() => new Set((campaign?.settlementIds || []).map(String)), [campaign?.settlementIds]);
  const { mine: mineThreads, elsewhere: elsewhereThreads } = useMemo(
    () => partitionThreads(summary.threads, mineIds),
    [summary.threads, mineIds],
  );
  const mineMajorCount = useMemo(
    () => mineThreads.filter(t => t.significance === WIZARD_NEWS_SIGNIFICANCE.MAJOR).length,
    [mineThreads],
  );
  const elsewhereMajorCount = useMemo(
    () => elsewhereThreads.filter(t => t.significance === WIZARD_NEWS_SIGNIFICANCE.MAJOR).length,
    [elsewhereThreads],
  );
  const total = summary.feed.entries.length;

  useEffect(() => {
    if (!campaign?.id) return;
    track(EVENTS.WIZARD_NEWS_PANEL_OPENED, {
      unread_count: summary.feed.unreadCount ?? 0,
      current_tick: summary.feed.currentTick ?? 0,
    }, { subjectId: campaign.id });
  }, [campaign?.id, summary.feed.currentTick, summary.feed.unreadCount]);

  const saves = useStore(state => state.savedSettlements);
  const appendCampaignChronicle = useStore(state => state.appendCampaignChronicle);
  const setCreditBalance = useStore(state => state.setCreditBalance);
  const [chronicleBusy, setChronicleBusy] = useState(false);
  const [chronicleError, setChronicleError] = useState('');
  // Ground the chronicle on the latest tick that HAS entries: the feed clock
  // (currentTick) can sit ahead of the newest entry after manual impact
  // advances, and a paid generation must never run on an empty window.
  const latestEntryTick = useMemo(
    () => summary.feed.entries.reduce((max, entry) => Math.max(max, entry.tick || 0), 0),
    [summary.feed.entries],
  );
  // Resolve the feed's settlement save ids to names so each item can say which
  // settlement it concerns.
  const nameById = useMemo(() => {
    const map = new Map();
    for (const save of saves || []) {
      const id = save?.id || save?.settlement?.id;
      const nm = save?.name || save?.settlement?.name;
      if (id && nm) map.set(String(id), nm);
    }
    return map;
  }, [saves]);
  // Stable resolver for the Chronicle region (memoized so the scrollback's
  // interval-summary memo doesn't recompute every render).
  const nameFor = useMemo(() => ((id) => nameById.get(String(id)) || String(id)), [nameById]);

  async function generateChronicle() {
    if (chronicleBusy || total === 0) return;
    setChronicleBusy(true);
    setChronicleError(null);
    // try/catch/finally so the busy flag ALWAYS clears — a throw (from the
    // request helper, appendCampaignChronicle, or setCreditBalance) must never
    // leave the paid Chronicle button stuck spinning forever (correctness-2).
    try {
      const ids = new Set((campaign?.settlementIds || []).map(String));
      const snapshot = {
        settlements: saves
          .filter(save => ids.has(String(save.id)))
          .map(save => ({ id: save.id, name: save.name, settlement: save.settlement })),
      };
      const result = await requestCampaignChronicle({
        campaign,
        snapshot,
        tick: latestEntryTick,
      });
      if (result.error || !result.chronicle) {
        setChronicleError(result.error || t('errors.chronicleFail'));
      } else {
        appendCampaignChronicle(campaign.id, {
          tick: latestEntryTick,
          prose: result.chronicle,
        });
        if (Number.isFinite(result.creditsRemaining)) setCreditBalance(result.creditsRemaining);
      }
    } catch (e) {
      setChronicleError(t('errors.chronicleFail'));
    } finally {
      setChronicleBusy(false);
    }
  }

  if (!campaign) return null;

  return (
    <section style={{
      flex: 1,
      minHeight: 0,
      display: 'flex',
      flexDirection: 'column',
      background: CARD,
      border: `1px solid ${BORDER}`,
      overflow: 'hidden',
    }}>
      <header style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '13px 16px',
        borderBottom: `1px solid ${BORDER}`,
        background: CARD_ALT,
      }}>
        <div style={{
          width: 34,
          height: 34,
          border: `1px solid ${BORDER2}`,
          background: CARD,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Newspaper size={18} color={GOLD} />
        </div>
        <div style={{ minWidth: 0 }}>
          <h2 style={{
            margin: 0,
            color: INK,
            fontFamily: sans,
            fontSize: FS.lg,
            lineHeight: 1.2,
            fontWeight: 900,
            overflowWrap: 'anywhere',
          }}>
            Wizard News
          </h2>
          <div style={{
            display: 'flex',
            gap: 7,
            flexWrap: 'wrap',
            marginTop: 4,
            color: SECOND,
            fontFamily: sans,
            fontSize: chromeFontSize(FS.xs, mobile),
            fontWeight: 700,
          }}>
            <span>{realmNameOf(campaign)}</span>
            <span>{tickCalendarDetailLabel(summary.feed.currentTick)}</span>
            <span>{total} update{total === 1 ? '' : 's'}</span>
          </div>
        </div>
        <Button
          variant="gold"
          size="sm"
          icon={<Sparkles size={13} />}
          busy={chronicleBusy}
          onClick={generateChronicle}
          disabled={chronicleBusy || total === 0}
          title="Write this advance's news up as a campaign chronicle (two credits)"
          style={{ marginLeft: 'auto' }}
        >
          {chronicleBusy ? 'Writing' : 'Chronicle'}
        </Button>
      </header>

      {/* ── The Chronicle region (Wave R-2, atlas queue #19 / gap 13) ────────
          ChronicleScrollback REPLACES the chronicles[0]-only article that stood
          here: every retained chronicle entry (the record caps at 24) and the
          pulse history are now scrubbable, not just the newest. Gating parity:
          the read is gated exactly as the records are — writes require sign-in
          + server-side credits, and the records exist only on this campaign —
          so the reader adds NO tier wall of its own and self-gates to an honest
          empty state on a fresh campaign. */}
      <div style={{ padding: '12px 16px 0' }}>
        {chronicleError && (
          <div role="alert" style={{ color:RED, fontFamily:sans, fontSize:chromeFontSize(FS.xs, mobile), marginBottom:8 }}>
            {chronicleError}
          </div>
        )}
        <ChronicleScrollback campaign={campaign} nameFor={nameFor} />
      </div>

      <div style={{
        flex: 1,
        minHeight: 0,
        overflowY: 'auto',
        padding: 16,
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
        gap: 16,
        alignItems: 'start',
      }}>
        <ThreadColumn
          icon={AlertTriangle}
          title="Your Settlements"
          threads={mineThreads}
          majorCount={mineMajorCount}
          emptyText="No news about your settlements yet."
          nameById={nameById}
        />

        <ThreadColumn
          icon={RadioTower}
          title="Elsewhere in the Realm"
          threads={elsewhereThreads}
          majorCount={elsewhereMajorCount}
          emptyText="No news elsewhere in the realm yet."
          nameById={nameById}
        />
      </div>
    </section>
  );
}
