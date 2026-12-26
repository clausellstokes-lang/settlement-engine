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
 * A heading never ends a page (row 1471): it asks for room for its first lines after it (`GroupHead`).
 */
import { View } from '@react-pdf/renderer'; import { Text } from './PrintText.jsx';
import { type, palette } from '../theme.js';
import { oneCapital } from '../lib/format.js';

/** The room, in points, a heading keeps under it before the page may end. */
export const HEADING_AHEAD = 64;

/**
 * What opens a group: under it `ahead` points must be free, else it goes to the next page with what follows. The renderer moves a piece only
 * where another stands before it among its siblings, and a heading is mostly the first of its own group: the empty view is that other. The
 * first row under it is never put in one piece with it: such a piece, moved, lost its words off the page.
 * @param {{ children: any, ahead?: number, style?: any }} props `ahead`: about the height of what may not be torn from it
 */
export function GroupHead({ children, ahead = HEADING_AHEAD, style = undefined }) {
  return (<><View /><View minPresenceAhead={ahead} wrap={false} style={style}>{children}</View></>);
}

const LEVELS = {
  1: type.page_head,
  2: type.section,
  3: type.sub,
  4: type.sub_alt,
};

export function Heading({ level = 2, children, color, eyebrow, marginTop = 11, marginBottom = 5, ahead = HEADING_AHEAD, line = true }) {
  const baseStyle = LEVELS[level] || type.section;
  const style = color && level > 3 ? { ...baseStyle, color } : baseStyle;
  return (
    <GroupHead ahead={ahead} style={{ marginTop: Math.max(line ? 11 : 0, marginTop), marginBottom: Math.max(4, marginBottom) }}>
      {level <= 3 && line && <View style={{ height: 0.75, backgroundColor: palette.ink, marginBottom: 7 }} />}
      {eyebrow && <Text style={{ ...type.sub_alt, marginBottom: 2 }}>{eyebrow}</Text>}
      <Text style={style}>{typeof children === 'string' ? oneCapital(children) : children}</Text>
    </GroupHead>
  );
}

export default Heading;
