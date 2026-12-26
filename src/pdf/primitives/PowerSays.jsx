/**
 * pdf/primitives/PowerSays.jsx: WHAT A POWER SAYS, THE PRINT TWIN of the page's rows (`components/new/tabs/power/PowerSays.jsx`):
 * a small heading, then one row for each line, whom it is about at the left and the words at the right.
 *
 * THE PDF WORKER CARRIES NO LINES: the CALLER chooses them (`utils/generateSettlementPDF.js`) and hands plain strings, the
 * power's name to its rows. Without the map no row is printed. HOOK-FREE, as the quote's slot.
 * @enforced-by tests/pdf/powerSaysPdf.test.jsx
 */
import { View } from '@react-pdf/renderer'; import { Text } from './PrintText.jsx';
import { palette, type } from '../theme.js';

/** @typedef {{ label: string, text: string }} PrintedRow */

/** @param {Record<string, PrintedRow[]> | null | undefined} says @param {unknown} name @returns {PrintedRow[]} */
export const powerSaysRowsOf = (says, name) => (says && typeof name === 'string' && Object.hasOwn(says, name) ? says[name] : []);

/** @param {{ rows: PrintedRow[], foot?: any }} props `foot`: what closes the power, worn by its last row, so that it never goes to the next sheet alone */
export default function PowerSays({ rows, foot = null }) {
  if (!rows.length) return null;
  return (
    <View style={{ marginTop: 5 }}>
      <View />{/* the renderer moves a head with its first row only where something stands before it (GroupHead) */}
      <Text style={{ ...type.label, marginBottom: 2 }} minPresenceAhead={28}>What they say</Text>
      {rows.map(({ label, text }, i) => (
        <View key={label} style={{ flexDirection: 'row', paddingVertical: 1.2, ...(i === rows.length - 1 ? foot : null) }} wrap={false}>
          <Text style={{ ...type.small, fontWeight: 700, color: palette.ink, width: 96, paddingRight: 8 }}>{label}</Text>
          <Text style={{ ...type.small, flex: 1 }}>{`“${text}”`}</Text>
        </View>
      ))}
    </View>
  );
}
