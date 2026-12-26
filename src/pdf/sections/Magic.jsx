/**
 * Magic: the page of that name as the maker's own dossier shows it. Its words are composed by the caller
 * (`lib/printedPages.js :: printedMagicOf`, whose `PrintedMagic` says the shape); nothing is read here but `page`. A
 * settlement without magic, or with none on record, has the page's one line and nothing else.
 */
import { Text } from '../primitives/PrintText.jsx';
import { PageChrome } from '../primitives/PageChrome.jsx';
import { ChapterBand, FactColumns } from '../primitives/Dense.jsx';
import { Heading } from '../primitives/Heading.jsx';
import { type, palette } from '../theme.js';

/** One part of the page: its name, a rule above it unless it is the first, and its labels and words in columns. */
function Facts({ title, pairs, first = false }) {
  if (!pairs.length) return null;
  return (
    <>
      <Heading level={3} line={!first}>{title}</Heading>
      <FactColumns rows={pairs.map(([label, value]) => ({ label, value }))} />
    </>
  );
}

/** @param {{ settlement: any, chapter?: any, narrativeMode?: boolean, page: import('../../lib/printedPages.js').PrintedMagic | null }} props */
export function Magic({ settlement, chapter = null, narrativeMode = false, page }) {
  if (!page) return null;
  const { state, line, standing, uses, reliance, deity } = page;
  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand chapter={chapter} title="Magic" />
      {line ? <Text style={{ ...type.body, fontStyle: state === 'none-recorded' ? 'italic' : 'normal' }}>{line}</Text> : null}
      <Facts title="Magic in this settlement" pairs={standing} first />
      <Facts title="Uses of magic" pairs={uses} />
      {reliance && (
        <>
          <Heading level={3}>Reliance on magic</Heading>
          {reliance.row && (
            <Text style={{ ...type.body, marginBottom: 5 }}>
              <Text style={{ fontWeight: 700, color: palette.ink }}>{reliance.row[0]}</Text>
              {reliance.row.slice(1).map((w) => ` · ${w}`).join('')}
            </Text>
          )}
          {reliance.line && <Text style={{ ...type.italic, marginBottom: 5 }}>{reliance.line}</Text>}
          {reliance.notes.map((note, i) => <Text key={i} style={{ ...type.small, fontStyle: 'italic' }}>{note}</Text>)}
        </>
      )}
      {deity.length > 0 && <Heading level={3}>Deity and magic</Heading>}
      {deity.map((said, i) => <Text key={i} style={type.body}>{said}</Text>)}
    </PageChrome>
  );
}

export default Magic;
