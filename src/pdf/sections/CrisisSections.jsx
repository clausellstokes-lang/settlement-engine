/**
 * CrisisSections — the Crisis page in print (docs/DESIGN_CRISIS_TAB.md: "The print chapter and the
 * Foundry journal page print the same sections from the same record"). Rendered inside the
 * Tonight chapter (TonightAtTheTable.jsx), after the sheet, one block per active crisis, worst
 * first, from the one composer the Crisis tab renders (domain/crisis/crisisPage.js ::
 * composeCrisisPage): the event, the cast with each reason, the stakes, the levers, what the
 * players see first, if nothing is done. Nothing prints for a calm town.
 */
import { Fragment } from 'react';
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { type, palette } from '../theme.js';
import { Heading } from '../primitives/Heading.jsx'; import { Again, Continued } from '../primitives/PageChrome.jsx';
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

const LINE = { ...type.small, lineHeight: 1.35 };

/**
 * One heading of the crisis page and its lines: the heading in the left column, the lines beside it. `again`: the crisis named again where the part opens a sheet.
 * @param {{ label: string, lines: Array<string>, again?: any }} props
 */
function Part({ label, lines, again = null }) {
  if (!lines.length) return null;
  return (
    <View wrap={false}>
    {again}
    <View style={{ flexDirection: 'row', paddingVertical: 2.6, borderTop: `0.5pt solid ${palette.border}` }}>
      <Text style={{ ...type.label, letterSpacing: 0.6, width: 104, paddingRight: 10, paddingTop: 1.4 }}>{label}</Text>
      <View style={{ flex: 1 }}>{lines.map((line, i) => <Text key={i} style={LINE}>{line}</Text>)}</View>
    </View>
    </View>
  );
}

/** `narrated`: the narrated record, on a narrated copy: each crisis prints the paragraph written for it, as the page does (row 1457). */
export function CrisisSections({ settlement: record, narrated = null, printedFacts = [], stood = null }) {
  const settlement = narrated || record;
  const sections = composeCrisisPage(settlement);
  if (!sections.length) return null;
  const house = (/** @type {any} */ h) => institutionHouseLabelShownIn(h, settlement);
  const castName = (/** @type {any} */ r) => (r.kind === 'institution' ? house(r.name) : r.name);
  return (
    <>
      {sections.map((s) => {
        const stakes = stakeLines(s.stakes);
        const seeFirst = unprintedFacts(s.seeFirst, printedFacts);
        const levers = orderByName(s.levers, (l) => house(l.institution)).map((l) => (l.holderName ? `${house(l.institution)}, held by ${l.holderName}.` : `${house(l.institution)}.`));
        const parts = [
          { label: CRISIS_PAGE_COPY.cast, lines: s.cast.length ? castByRole(s.cast, castName).map((r) => `${cap(r.roleLabel)}: ${castName(r)} · ${r.reason}`) : [CRISIS_PAGE_COPY.nobody] },
          { label: CRISIS_PAGE_COPY.stakes, lines: s.stakes.length ? [...stakeRowsOf(stakes.rows).map((r) => `${andList(r.names)} ${CRISIS_PAGE_COPY.stake[r.stake]} · ${r.reason}`), stakes.untouched].filter(Boolean) : [] },
          { label: CRISIS_PAGE_COPY.levers, lines: levers.length ? levers : s.castHeld ? [CRISIS_PAGE_COPY.noLevers] : [] },
          { label: CRISIS_PAGE_COPY.seeFirst, lines: seeFirst.map((f) => `${f.label}: ${f.text}`) },
          { label: CRISIS_PAGE_COPY.ifNothing, lines: s.ifNothingIsDone ? [s.ifNothingIsDone] : [] },
        ].filter((part) => part.lines.length);
        return (
          <Fragment key={s.id}>{/* the head stands among the page's own children, so it can move with what follows it */}
            <Heading level={3} ahead={96}>{s.line}</Heading>
            {s.summary ? <Text style={{ ...type.small, marginBottom: 4 }}>{safe(proseToPlainText(s.summary))}</Text> : null}
            {parts.map(({ label, lines }, k) => <Part key={label} label={label} lines={lines} again={<Again stood={stood} of={`crisis-${s.id}`} k={k}><View style={{ marginBottom: 4 }}><Continued>{s.line}</Continued></View></Again>} />)}
          </Fragment>
        );
      })}
    </>
  );
}

export default CrisisSections;
import { orderByName } from '../../design/organic/lookOrder.js'; // LISTS 31: the print in the order of its page; at the end of the file, so no cited line moves
