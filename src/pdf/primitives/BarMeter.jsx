/**
 * BarMeter — horizontal progress bar with label and value subtext.
 *
 * Used for percentage-style stats (faction power, defense scores, income
 * source split). Container is muted cream, fill is tone-coded.
 */
import { View } from '@react-pdf/renderer'; import { Text } from './PrintText.jsx';
import { type, palette, pt, swatch } from '../theme.js';
import { finite, safePct } from '../lib/format.js';

export function BarMeter({
  value = 0,
  max = 100,
  label,
  sublabel,
  tone = 'gold',
  height = 6,
}) {
  const v = finite(value, 0);
  const m = finite(max, 100) || 100;
  const pct = safePct((v / m) * 100);
  const fg = palette[tone] || palette.gold;
  return (
    <View style={{ marginBottom: 6 }}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginBottom: 2,
        }}
      >
        {/* RUNG 2. Every caller already passes a cap()-cased word; `type.label` shouted it
            back over the top. */}
        <Text style={{ ...type.label_plain, fontSize: pt['8.5'], color: palette.ink }}>{label}</Text>
        {sublabel && (
          <Text style={{ ...type.caption, color: palette.muted }}>{sublabel}</Text>
        )}
      </View>
      <View
        style={{
          height,
          backgroundColor: swatch['#F0E8D8'],
          borderRadius: 1,
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            width: `${pct}%`,
            height: '100%',
            backgroundColor: fg,
          }}
        />
      </View>
    </View>
  );
}

export default BarMeter;
