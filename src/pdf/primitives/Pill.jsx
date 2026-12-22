/**
 * Pill — a mark's own word in the ink of its tone (status, faction, severity), on the
 * bare page: no ground and no rounded corner (row 1472). `large` prints it a size up.
 */
import { View } from '@react-pdf/renderer'; import { Text } from './PrintText.jsx';
import { type, palette } from '../theme.js';
import { stripZwnj } from '../lib/format.js';

export function Pill({ tone = 'muted', children, large = false }) {
  const fg = palette[tone] || palette.muted;
  // Pill text isn't uppercase-transformed by the type style here, but consumers
  // often pass humanize()'d strings that contain ZWNJ. ZWNJ between letters
  // creates a soft line-break in some readers — strip it.
  const text = typeof children === 'string' ? stripZwnj(children) : children;
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        marginRight: 8,
        marginBottom: 2,
      }}
    >
      <Text style={{ ...type.pill, fontSize: large ? 9.5 : 8.5, color: fg }}>{text}</Text>
    </View>
  );
}

export default Pill;
