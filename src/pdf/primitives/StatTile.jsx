/**
 * StatTile — a single figure with label, value, and optional sub-label, on the bare page.
 *
 * Used in headline rows. The tone prop lets the value pick up an accent
 * color for at-a-glance reads (e.g. red for poor prosperity).
 */
import { View } from '@react-pdf/renderer'; import { Text } from './PrintText.jsx';
import { type, palette, pt } from '../theme.js';

export function StatTile({ value, label, sublabel, tone = 'ink', flex = 1 }) {
  const fg = palette[tone] || palette.ink;
  return (
    <View
      style={{
        flex,
        paddingRight: 10,
      }}
    >
      <Text style={{ ...type.label, color: palette.muted, fontSize: pt['7.5'] }}>{label}</Text>
      <Text style={{ ...type.numeric, color: fg, marginTop: 4 }}>{value === 0 || value ? value : '–'}</Text>
      {sublabel && (
        <Text style={{ ...type.caption, color: palette.muted, marginTop: 2 }}>{sublabel}</Text>
      )}
    </View>
  );
}

export default StatTile;
