/**
 * Magic: the site's page of that name, printed. Its words are composed by the caller as the page shows them; nothing is read here but `page`:
 *   { state: 'none-recorded' | 'no-magic' | 'magic', line: string,        the one line of a town with no magic, or none recorded
 *     standing: [[label, value]], uses: [[label, value]],                 "Magic in this settlement", "Uses of magic"
 *     reliance: { row: string[] | null, line: string | null, notes: string[] } | null,
 *     deity: string[] }
 */
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { PageChrome } from '../primitives/PageChrome.jsx';
import { ChapterBand, FactColumns } from '../primitives/Dense.jsx';
import { Heading } from '../primitives/Heading.jsx';
import { type, palette } from '../theme.js';

const rowsOf = (pairs) => (pairs || []).map(([label, value]) => ({ label, value }));

export function Magic({ settlement, chapter = null, narrativeMode = false, page }) {
  if (!page) return null;
  const { line = '', standing = [], uses = [], reliance = null, deity = [] } = page;
  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand chapter={chapter} title="Magic" />
      {line ? <Text style={{ ...type.body, marginBottom: 5 }}>{line}</Text> : null}
      {standing.length > 0 && <Heading level={3} line={false}>Magic in this settlement</Heading>}
      {standing.length > 0 && <FactColumns rows={rowsOf(standing)} />}
      {uses.length > 0 && <Heading level={3}>Uses of magic</Heading>}
      {uses.length > 0 && <FactColumns rows={rowsOf(uses)} />}
      {reliance && (
        <View>
          <Heading level={3}>Reliance on magic</Heading>
          {reliance.row?.length ? <Text style={{ ...type.body, marginBottom: 5 }}><Text style={{ fontWeight: 700, color: palette.ink }}>{reliance.row[0]}</Text>{reliance.row.slice(1).map((w) => ` · ${w}`).join('')}</Text> : null}
          {reliance.line ? <Text style={{ ...type.italic, marginBottom: 5 }}>{reliance.line}</Text> : null}
          {(reliance.notes || []).map((l) => <Text key={l} style={{ ...type.small, fontStyle: 'italic' }}>{l}</Text>)}
        </View>
      )}
      {deity.length > 0 && <Heading level={3}>Deity and magic</Heading>}
      {deity.map((l) => <Text key={l} style={type.body}>{l}</Text>)}
    </PageChrome>
  );
}

export default Magic;
