/** Contents: the four tabs and the pages under each, every row a link with the number of its first sheet (row 1477). */
import { Page, View, Link } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { Foot, Leaf } from '../primitives/PageChrome.jsx';
import { sheetStyle, pageOf, type, palette, SIZE } from '../theme.js';
import { safe } from '../lib/format.js';

// no lineHeight on a text that is resolved again
const NUMBER = { fontFamily: 'Lora', fontSize: SIZE.body, color: palette.second, width: 40, textAlign: 'right', paddingTop: 1.2 };

/** The air over and under a row: 5.5 points, or as much as lets every row stand on this one sheet. */
function airOf(parts, size) {
  const p = pageOf(size); const rows = parts.reduce((n, part) => n + part.chapters.length, 0) || 1;
  const room = p.height - p.marginTop - p.marginBottom - 38 - parts.length * 36;
  return Math.max(2, Math.min(5.5, (room / rows - 15.6) / 2));
}

/** @param {{ parts?: Array<{ title: string, chapters: Array<{ key: string, title: string }> }>, pageNoOf?: (key: string) => number|null, size?: string, paper?: string, leaves?: any, settlement?: any, narrativeMode?: boolean }} props */
export function TableOfContents({ parts = [], pageNoOf = () => null, size = 'A4', paper = 'vellum', leaves = null }) {
  const air = airOf(parts, size);
  return (
    <Page size={size} style={sheetStyle(size, paper)}>
      <Leaf leaves={leaves} />
      <Text style={type.page_head}>Contents</Text>
      <View style={{ height: 1.1, backgroundColor: palette.second, marginTop: 5 }} /><View style={{ height: 0.5, backgroundColor: palette.second, marginTop: 1.4 }} />
      {parts.map((p) => (
        <View key={p.title} wrap={false} style={{ marginTop: 20 }}>
          <Text style={{ ...type.label, marginBottom: 3 }}>{p.title}</Text>
          {p.chapters.map((c) => (
            <Link key={c.key} src={`#chapter-${c.key}`} style={{ textDecoration: 'none' }}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', paddingVertical: air, borderBottom: `0.5pt solid ${palette.border}` }}>
                <Text style={{ ...type.body_em, flex: 1 }}>{safe(c.title)}</Text>
                <Text style={NUMBER} render={() => `${pageNoOf(c.key) || ''}`} />
              </View>
            </Link>
          ))}
        </View>
      ))}
      <Foot size={size} />
    </Page>
  );
}

export default TableOfContents;
