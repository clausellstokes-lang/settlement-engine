/**
 * Timeline — PDF chapter rendering the canon-mode event log.
 *
 * Only meaningful for canon settlements with at least one applied
 * event. For draft settlements the chapter is skipped entirely (the
 * SettlementPDF top-level decides). When present, each entry shows the
 * narrative summary, applied date, deltas, and faction responses —
 * the same data the on-screen Timeline UI shows, in print form.
 */
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { PageChrome } from '../primitives/PageChrome.jsx';
import { ChapterBand, ChapterHeadline } from '../primitives/Dense.jsx';
import { type, palette } from '../theme.js';
import { NamedLine } from './Register.jsx';
import { safe } from '../lib/format.js';

export function Timeline({ settlement, chapter = null, narrativeMode, vm }) {
  const log = vm?.eventLog || [];

  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="Timeline"
        accent={narrativeMode ? palette.ai : palette.gold}
      />
      <ChapterHeadline>
        What has happened here since the campaign began.
      </ChapterHeadline>

      {log.length === 0 && (
        <Text style={type.italic}>No events recorded.</Text>
      )}

      {log.map((entry, i) => (
        <Entry key={`${entry.appliedAt}-${i}`} entry={entry} first={i === 0} />
      ))}
    </PageChrome>
  );
}

function Entry({ entry, first = false }) {
  const ts = new Date(entry.appliedAt);
  // timeZone is PINNED, like the locale beside it: appliedAt is a real-world
  // instant, and an unpinned toLocaleString renders it through the EXPORTING
  // MACHINE's zone — the same event log then prints a different stamp (and
  // sometimes a different calendar day) depending on who ran the export.
  const tsLabel = Number.isNaN(ts.getTime()) ? '' : ts.toLocaleString('en-GB', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit', timeZone: 'UTC',
  });
  const when = entry.event?.inWorldDate ? entry.event.inWorldDate : tsLabel;
  const changes = (entry.deltas || []).slice(0, 4).filter((d) => d && d.explanation);
  const answers = (entry.factionResponses || []).filter((r) => r && (r.response || r.hookSeed));
  return (
    <View wrap={false} style={{ flexDirection: 'row', paddingVertical: 5, borderTop: first ? 'none' : `0.5pt solid ${palette.border}` }}>
      <Text style={{ ...type.label_plain, color: palette.ink, width: 104, paddingRight: 14, paddingTop: 2.6 }}>{safe(when)}</Text>
      <View style={{ flex: 1 }}>
        <Text style={type.body_em}>{safe(entry.narrativeSummary || entry.event?.type || 'Event')}</Text>
        {entry.event?.description && <Text style={{ ...type.small, fontStyle: 'italic' }}>{safe(entry.event.description)}</Text>}
        {changes.map((d, i) => (
          <Text key={i} style={type.small}>{safe(d.explanation)}{d.before != null && d.after != null ? ` (${safe(d.before)} » ${safe(d.after)})` : ''}</Text>
        ))}
        {answers.map((r, i) => (
          <View key={i} style={{ marginTop: 3 }}>
            <Text style={type.small}><Text style={{ fontWeight: 700, color: palette.ink }}>{`${safe(r.factionName || 'A power')}: `}</Text>{safe(r.response)}</Text>
            {r.hookSeed && <NamedLine name="Hook"><Text style={{ fontStyle: 'italic' }}>{safe(r.hookSeed)}</Text></NamedLine>}
          </View>
        ))}
      </View>
    </View>
  );
}

export default Timeline;
