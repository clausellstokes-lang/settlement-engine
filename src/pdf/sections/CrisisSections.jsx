/**
 * CrisisSections — the Crisis page in print (docs/DESIGN_CRISIS_TAB.md: "The print chapter and the
 * Foundry journal page print the same sections from the same record"). Rendered inside the
 * Tonight chapter (TonightAtTheTable.jsx), after the sheet, one block per active crisis, worst
 * first, from the one composer the Crisis tab renders (domain/crisis/crisisPage.js ::
 * composeCrisisPage): the event, the cast with each reason, the stakes, the levers, what the
 * players see first, if nothing is done. Nothing prints for a calm town.
 */
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { type, palette, space, pt } from '../theme.js';
import { proseToPlainText } from '../primitives/ProseText.jsx';
import { safe } from '../lib/format.js';
import { andList, composeCrisisPage, CRISIS_PAGE_COPY, stakeRowsOf } from '../../domain/crisis/crisisPage.js';
// One home per sentence on the crisis page (B4): shared with the Foundry journal's crisis page.
import { cap } from '../lib/format.js';
import { castByRole, stakeLines, unprintedFacts } from '../lib/crisisPrint.js';
// ROUND THREE, ruling (a): a house in the cast or the levers is printed by its label, as the page prints it; NAMES BUILD 1,
// unit 2 (CN-4): through the door, handed the print's record.
import { institutionHouseLabelShownIn } from '../../domain/display/institutionDisplayNameShown.js';
// TAIL-CRISIS-7 (K26): a stake row is a sentence; its power takes its name from the one leaf ("The Guard split").

/** @param {{ children: string }} props */
function Label({ children }) {
  return <Text minPresenceAhead={24} style={{ ...type.label, color: palette.bad, fontSize: pt['8.5'], marginTop: 3 }}>{children}</Text>;
}

/** @param {{ children: import('react').ReactNode }} props */
function Line({ children }) {
  return <Text style={{ ...type.body, color: palette.second, fontSize: pt['9'], lineHeight: 1.3 }}>{children}</Text>;
}

/** `narrated`: the narrated record, on a narrated copy: each crisis prints the paragraph written for it, as the page does (row 1457). */
export function CrisisSections({ settlement: record, narrated = null, printedFacts = [] }) {
  const settlement = narrated || record;
  const sections = composeCrisisPage(settlement);
  if (!sections.length) return null;
  // Two crises stand side by side, so the chapter keeps to two pages (TONIGHT T6, 2026-12-25); every line is the same.
  const beside = sections.length === 2;
  return (
    <View style={{ marginBottom: space.sm, ...(beside ? { flexDirection: 'row' } : {}) }}>
      {sections.map((s) => ({ s, stakes: stakeLines(s.stakes), seeFirst: unprintedFacts(s.seeFirst, printedFacts) })).map(({ s, stakes, seeFirst }, i) => (
        <View key={s.id} style={{ marginBottom: space.sm, ...(beside ? { width: '50%', [i === 0 ? 'paddingRight' : 'paddingLeft']: 8 } : {}) }}>
          <Text style={{ ...type.body_em, color: palette.bad, fontSize: pt['10.5'] }}>{s.line}</Text>
          {s.summary ? <Line>{safe(proseToPlainText(s.summary))}</Line> : null}
          <Label>{CRISIS_PAGE_COPY.cast}</Label>
          {s.cast.length ? castByRole(s.cast, (r) => (r.kind === 'institution' ? institutionHouseLabelShownIn(r.name, settlement) : r.name)).map((r) => <Line key={`${r.role}-${r.id}`}>{`${cap(r.roleLabel)}: ${r.kind === 'institution' ? institutionHouseLabelShownIn(r.name, settlement) : r.name} · ${r.reason}`}</Line>) : <Line>{CRISIS_PAGE_COPY.nobody}</Line>}
          {s.stakes.length ? <Label>{CRISIS_PAGE_COPY.stakes}</Label> : null}
          {stakeRowsOf(stakes.rows).map((r) => <Line key={r.names[0]}>{`${andList(r.names)} ${CRISIS_PAGE_COPY.stake[r.stake]} · ${r.reason}`}</Line>)}
          {stakes.untouched ? <Line>{stakes.untouched}</Line> : null}
          {s.castHeld || s.levers.length ? <Label>{CRISIS_PAGE_COPY.levers}</Label> : null}
          {s.levers.length ? orderByName(s.levers, (l) => institutionHouseLabelShownIn(l.institution, settlement)).map((l) => <Line key={l.institution}>{l.holderName ? `${institutionHouseLabelShownIn(l.institution, settlement)}, held by ${l.holderName}.` : `${institutionHouseLabelShownIn(l.institution, settlement)}.`}</Line>) : s.castHeld ? <Line>{CRISIS_PAGE_COPY.noLevers}</Line> : null}
          {seeFirst.length ? <Label>{CRISIS_PAGE_COPY.seeFirst}</Label> : null}
          {seeFirst.map((f) => <Line key={f.id}>{`${f.label}: ${f.text}`}</Line>)}
          {s.ifNothingIsDone ? <Label>{CRISIS_PAGE_COPY.ifNothing}</Label> : null}
          {s.ifNothingIsDone ? <Line>{s.ifNothingIsDone}</Line> : null}
        </View>
      ))}
    </View>
  );
}

export default CrisisSections;
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 31: the print in the order of its page; at the end of the file, so no cited line moves
