/**
 * TableOfContents — second page, indexes the dossier chapters.
 *
 * Driven by an `entries` array passed from SettlementPDF so that adding /
 * removing chapters in later phases automatically updates the ToC. We render
 * a simple two-column row per entry: zero-padded number, chapter title, and
 * optional muted note (e.g. "narrative + raw" hint).
 *
 * Page numbers (row 1477): react-pdf lays every chapter out, then asks each `render` node
 * once more with the final count, in document order. A chapter's head tells its page the
 * first time (`entry.page()` reads it), so this page, asked again last, can print it.
 */
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { PageChrome } from '../primitives/PageChrome.jsx';
import { Section } from '../primitives/Section.jsx';
import { type, palette } from '../theme.js';

// No lineHeight on a text that is resolved again (PageChrome.jsx says why).
const PAGE_TEXT = { fontFamily: type.caption.fontFamily, fontSize: type.caption.fontSize, color: palette.muted, width: 60, textAlign: 'right' };
import { safe } from '../lib/format.js';

export function TableOfContents({ settlement, narrativeMode = false, entries = [] }) {
  return (
    <PageChrome settlement={settlement} narrativeMode={narrativeMode}>
      <Section title="Contents">
        <View>
          {entries.map((entry, i) => (
            <View
              key={`toc-${i}`}
              style={{
                flexDirection: 'row',
                alignItems: 'flex-end',
                paddingVertical: 6,
                borderBottom: i < entries.length - 1 ? `0.4pt solid ${palette.border}` : 'none',
              }}
            >
              <Text style={{ ...type.label_em, color: palette.gold, width: 30 }}>
                {entry.no || String(i + 1).padStart(2, '0')}
              </Text>
              <Text style={{ ...type.body_em, flex: 1, color: palette.ink }}>{safe(entry.title)}</Text>
              {entry.note && (
                <Text style={{ ...type.caption, color: palette.muted }}>{safe(entry.note)}</Text>
              )}
              {entry.page && (
                <Text style={PAGE_TEXT} render={() => (entry.page() ? `page ${entry.page()}` : '')} />
              )}
            </View>
          ))}
        </View>
      </Section>
    </PageChrome>
  );
}

export default TableOfContents;
