/**
 * Heading — sub-section headings inside a Section.
 *
 * Levels:
 *   1 → page_head (rare; usually the Section primitive owns level 1)
 *   2 → section   (mid-chapter break)
 *   3 → sub       (gold, one capital)
 *   4 → sub_alt   (muted variant for tertiary breaks)
 *
 * Pass `color` to override (e.g. the narrated slate for narrative-only headings).
 *
 * A heading never ends a page (row 1471): it asks for room for its first lines after it.
 */
import { View } from '@react-pdf/renderer'; import { Text } from './PrintText.jsx';
import { type, palette, space } from '../theme.js';
import { oneCapital } from '../lib/format.js';

/** The room, in points, a heading keeps under it before the page may end. */
export const HEADING_AHEAD = 48;

const LEVELS = {
  1: type.page_head,
  2: type.section,
  3: type.sub,
  4: type.sub_alt,
};

export function Heading({ level = 2, children, color, eyebrow, marginTop = space.md, marginBottom = space.sm }) {
  const baseStyle = LEVELS[level] || type.section;
  const style = color ? { ...baseStyle, color } : baseStyle;
  return (
    <View minPresenceAhead={HEADING_AHEAD} wrap={false} style={{ marginTop, marginBottom }}>
      {eyebrow && (
        <Text style={{ ...type.sub_alt, color: palette.muted, marginBottom: 2 }}>{eyebrow}</Text>
      )}
      <Text style={style}>{typeof children === 'string' ? oneCapital(children) : children}</Text>
    </View>
  );
}

export default Heading;
