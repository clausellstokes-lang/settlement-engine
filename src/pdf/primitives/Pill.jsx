/**
 * Pill — a mark's own word in the ink of its tone (status, faction, severity), on the
 * bare page: no ground and no rounded corner (row 1472).
 */
import { View } from '@react-pdf/renderer'; import { Text } from './PrintText.jsx';
import { type, palette } from '../theme.js';
import { stripZwnj } from '../lib/format.js';

/** @param {{ tone?: string, children?: any, large?: boolean }} props `large` is still handed by some pages and draws the same word */
export function Pill({ tone = 'muted', children }) {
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
      <Text style={{ ...type.pill, color: fg }}>{text}</Text>
    </View>
  );
}

export default Pill;
