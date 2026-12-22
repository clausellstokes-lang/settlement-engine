/**
 * Section — chapter opener with eyebrow, big head, and accent rule.
 *
 * Every major chapter in the dossier opens with this primitive so the reader's
 * eye finds the section break without scanning. The accent prop lets a
 * narrative-only page swap the gold rule for the narrated slate, signalling the
 * tonal shift without an explicit label.
 */
import { View } from '@react-pdf/renderer'; import { Text } from './PrintText.jsx';
import { type, palette, space } from '../theme.js';

export function Section({ eyebrow, chapter, title, accent, children, marginTop = 0 }) {
  const no = chapter?.no || eyebrow; // the chapter's own number (Dense.jsx :: ChapterBand)
  return (
    <View style={{ marginTop, marginBottom: space.lg }}>
      {chapter?.onPage && <View render={({ pageNumber }) => { chapter.onPage(pageNumber); return null; }} />}
      {no && (
        <Text style={{ ...type.sub_alt, color: palette.muted, marginBottom: 4 }}>{no}</Text>
      )}
      <Text style={type.page_head}>{title}</Text>
      <View
        style={{
          height: 1.5,
          width: 60,
          backgroundColor: accent || palette.gold,
          marginTop: space.sm,
          marginBottom: space.md,
        }}
      />
      {children}
    </View>
  );
}

export default Section;
