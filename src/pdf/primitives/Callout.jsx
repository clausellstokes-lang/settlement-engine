/**
 * Callout — a passage with its own small heading, on the bare page.
 *
 * No box, no ground, no bar at the left (row 1472: the settlement's page draws none).
 * A heading written in capitals prints with one (row 1468). `tone` colours the heading
 * alone; the Surveyor's (`ai`) keeps its violet.
 */
import { View } from '@react-pdf/renderer'; import { Text } from './PrintText.jsx';
import { type, palette, space, pt } from '../theme.js';
import { oneCapital } from '../lib/format.js';

export function Callout({ tone = 'gold', title, kicker, children }) {
  const accent = palette[tone] || palette.gold;
  return (
    <View
      style={{ marginVertical: space.sm }}
    >
      {kicker && (
        <Text minPresenceAhead={24} style={{ ...type.label, color: accent, fontSize: pt['10'], marginBottom: 3 }}>
          {typeof kicker === 'string' ? oneCapital(kicker) : kicker}
        </Text>
      )}
      {title && (
        <Text minPresenceAhead={24} style={{ ...type.section, color: accent, fontSize: pt['13'], marginBottom: 4 }}>
          {title}
        </Text>
      )}
      {children}
    </View>
  );
}

export default Callout;
