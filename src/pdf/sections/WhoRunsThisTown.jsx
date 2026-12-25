/**
 * WhoRunsThisTown: WHO REALLY RUNS THIS TOWN in the book's chapter on power (the allegiance train, car 3, 2026-11-08;
 * docs/allegiance/ALLEGIANCE_DESIGN_2026-11-08.md §9): the same blocks as the Power page's (`components/new/tabs/PowerTab.jsx`), each
 * fact once, through the one function the page reads (`domain/display/whoRunsShown.js`) over the view model's `dm` rows
 * (`pdf/lib/viewModel.js`, built only when the caller asks for the owner's layer: SettlementPDF, the owner's own dossier). Renders
 * NOTHING when `dm` is absent, so every other export is byte-identical. "Who hunts whom" is car 4's: no block yet.
 */
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { Callout } from '../primitives/Callout.jsx'; import { GroupHead } from '../primitives/Heading.jsx';
import { type, palette, pt, space } from '../theme.js';
import { powerNameWithArticle } from '../../data/people/powerSentenceName.js';
import { WHO_RUNS_HEADS, agentWords, whoRunsShownOf } from '../../domain/display/whoRunsShown.js';
import { CLERKS_INFERENCE } from '../../copy/offTheRecord.js';
// ROUND THREE, ruling (a): a person's house is printed by its label, the one display leaf the page reads; NAMES BUILD 1,
// unit 2 (CN-4): through the door, handed the print's record.
import { institutionHouseLabelShownIn } from '../../domain/display/institutionDisplayNameShown.js';

/**
 * R2-CODE-B-5 (the chair's ruling): a row adds a person's title only where the person's name, as the record holds it,
 * does not already carry it ("Tserenpuntsag Jalayir (the workhouse master), the workhouse master"). The page's twin
 * (components/new/tabs/powerView.js :: titleAfter) reads the same.
 * @param {{ name?: string, title?: string } | null | undefined} face
 */
const carriesTitle = (/** @type {unknown} */ name, /** @type {string} */ title) => new RegExp(`(^|[^\\p{L}])${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}])`, 'iu').test(String(name || ''));
const titleAfter = (face) => (face?.title && !carriesTitle(face.name, String(face.title)) ? `, ${face.title}` : '');

const headStyle = { ...type.label, color: palette.gold, fontSize: pt['8'], marginTop: space.sm, marginBottom: 2 };
const rowStyle = { ...type.body, fontSize: pt['9'] };
const lineStyle = { ...type.body, fontSize: pt['9'], fontStyle: 'italic', marginLeft: 8, marginBottom: 2 };

/** @param {{ dm?: ReturnType<typeof import('../../domain/people/patronage.js').dmPowerViewOf>, settlement?: unknown }} props */
export function WhoRunsThisTown({ dm, settlement }) {
  const shown = whoRunsShownOf(dm ?? null, settlement);
  if (!shown) return null;
  const housed = (/** @type {any} */ face, place = '') => `${face.name}${titleAfter(face)}${place ? `, ${place}` : ''}${face.house ? ` (${institutionHouseLabelShownIn(face.house, /** @type {never} */ (settlement))})` : ''}`;
  const headed = (/** @type {string} */ power, /** @type {string} */ strength) => `${power}${strength ? ` · ${strength}` : ''}`;
  // ⛔ NO WRAPPER AROUND THE CALLOUT (PDF-FOOT, the fifteenth chair's ruling, 2026-12-05). A View holding only this
  // breakable Callout, begun so near the page foot that none of the Callout's children fit, made react-pdf
  // (@react-pdf/layout :: splitNodes, "the current page is empty, include the parent") keep the WHOLE Callout on the
  // page inside a View cut to the space left: the rows below were laid out at no height and printed over each other,
  // past the page's edge. Set directly in the chapter's page, the Callout breaks across pages or moves on whole.
  // The wrapper's 6pt above the callout goes with it (Callout takes no style; its own margin stays).
  return (
    <>
      <Callout tone="bad" title={`Who really runs this ${shown.tierNoun}`}>
        <Text style={{ ...rowStyle, color: palette.second }}>{CLERKS_INFERENCE}</Text>
        <GroupHead><Text style={headStyle}>{WHO_RUNS_HEADS.hall}</Text></GroupHead>
        <Text style={rowStyle}>{`${shown.hall.label}. ${shown.hall.line}`}</Text>

        {shown.answers.length > 0 && <GroupHead><Text style={headStyle}>{WHO_RUNS_HEADS.answers}</Text></GroupHead>}
        {shown.answers.map((g) => (
          <View key={g.guild}>
            <Text style={rowStyle}>{headed(g.guild, g.strength)}</Text>
            {g.handled.map((h, i) => (
              <View key={h.through?.id || i} style={{ marginLeft: 8 }}>
                {h.through && <Text style={rowStyle}>{`through ${housed(h.through)}`}</Text>}
                {h.agents.map((a) => (
                  <Text key={a.id} style={h.through ? { ...rowStyle, marginLeft: 8 } : rowStyle}>{`${housed(a, a.place)}${agentWords(a)}`}</Text>
                ))}
              </View>
            ))}
          </View>
        ))}

        {shown.fronts.length > 0 && <GroupHead><Text style={headStyle}>{WHO_RUNS_HEADS.fronts}</Text></GroupHead>}
        {shown.fronts.map((f) => (
          <Text key={f.id} style={rowStyle}>{`${institutionHouseLabelShownIn(f.house, /** @type {never} */ (settlement))} · ${f.name} · fronts for ${powerNameWithArticle(f.guild)}`}</Text>
        ))}

        {shown.serves.length > 0 && <GroupHead><Text style={headStyle}>{WHO_RUNS_HEADS.serves}</Text></GroupHead>}
        {shown.serves.map((s) => (
          <View key={s.powerName} wrap={false}>
            <Text style={rowStyle}>{headed(s.powerName, s.strength)}</Text>
            {s.lines.map((line) => <Text key={line} style={lineStyle}>{line}</Text>)}
          </View>
        ))}
      </Callout>
    </>
  );
}

export default WhoRunsThisTown;
