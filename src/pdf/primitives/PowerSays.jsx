/**
 * pdf/primitives/PowerSays.jsx: WHAT A POWER SAYS, THE PRINT TWIN of the page's rows (`components/new/tabs/power/PowerSays.jsx`):
 * a small heading, then one row for each line, whom it is about at the left and the words at the right.
 *
 * THE PDF WORKER CARRIES NO LINES: the CALLER chooses them (`utils/generateSettlementPDF.js`) and hands plain strings, the
 * power's name to its rows. Without the map no row is printed. HOOK-FREE, as the quote's slot.
 * @enforced-by tests/pdf/powerSaysPdf.test.jsx
 */
import { View } from '@react-pdf/renderer'; import { Text } from './PrintText.jsx';
import { palette, type, pt } from '../theme.js';

/** @typedef {{ label: string, text: string }} PrintedRow */

/** @param {Record<string, PrintedRow[]> | null | undefined} says @param {unknown} name @returns {PrintedRow[]} */
export const powerSaysRowsOf = (says, name) => (says && typeof name === 'string' && Object.hasOwn(says, name) ? says[name] : []);

/** @param {{ rows: PrintedRow[] }} props */
export default function PowerSays({ rows }) {
  if (!rows.length) return null;
  return (
    <View style={{ marginTop: 4 }}>
      <Text style={{ ...type.body_em, fontSize: pt['8.5'], color: palette.muted, marginBottom: 2 }} minPresenceAhead={24}>What they say</Text>
      {rows.map(({ label, text }) => (
        <View key={label} style={{ flexDirection: 'row', marginBottom: 1.5 }} wrap={false}>
          <Text style={{ ...type.body_em, width: 104, paddingRight: 8, fontSize: pt['8.5'], lineHeight: 1.35, color: palette.ink }}>{label}</Text>
          <Text style={{ ...type.body, flex: 1, fontSize: pt['8.5'], lineHeight: 1.35, color: palette.second }}>{`“${text}”`}</Text>
        </View>
      ))}
    </View>
  );
}
