/**
 * WhoRunsThisTown: WHO REALLY RUNS THIS TOWN in the book's chapter on power (the allegiance train, car 3, 2026-11-08;
 * docs/allegiance/ALLEGIANCE_DESIGN_2026-11-08.md §9): the same blocks as the Power page's (`components/new/tabs/PowerTab.jsx`), each
 * fact once, through the one function the page reads (`domain/display/whoRunsShown.js`) over the view model's `dm` rows
 * (`pdf/lib/viewModel.js`, built only when the caller asks for the owner's layer: SettlementPDF, the owner's own dossier). Renders
 * NOTHING when `dm` is absent, so every other export is byte-identical. "Who hunts whom" is car 4's: no block yet.
 */
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { Heading } from '../primitives/Heading.jsx';
import { KindRow } from './Register.jsx';
import { type } from '../theme.js';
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

const rowStyle = type.body;
const lineStyle = { ...type.small, fontStyle: 'italic' };

/** @param {{ dm?: ReturnType<typeof import('../../domain/people/patronage.js').dmPowerViewOf>, settlement?: unknown, chapter?: any }} props */
export function WhoRunsThisTown({ dm, settlement, chapter = null }) {
  const shown = whoRunsShownOf(dm ?? null, settlement);
  if (!shown) return null;
  const housed = (/** @type {any} */ face, place = '') => `${face.name}${titleAfter(face)}${place ? `, ${place}` : ''}${face.house ? ` (${institutionHouseLabelShownIn(face.house, /** @type {never} */ (settlement))})` : ''}`;
  const headed = (/** @type {string} */ power, /** @type {string} */ strength) => `${power}${strength ? ` · ${strength}` : ''}`;
  const house = (/** @type {any} */ h) => institutionHouseLabelShownIn(h, /** @type {never} */ (settlement));
  // Each head of the page stands once in the left margin, the rows it holds beside it (Register.jsx :: KindRow).
  /** @type {Array<[string, any[]]>} */
  const groups = [
    [WHO_RUNS_HEADS.hall, [<Text key="hall" style={rowStyle}>{`${shown.hall.label}. ${shown.hall.line}`}</Text>]],
    // a handler and those they handle stand together; the guild's own name leads the first of them
    [WHO_RUNS_HEADS.answers, shown.answers.flatMap((g) => (g.handled.length ? g.handled : [null]).map((h, i) => (
      <View key={`${g.guild}-${h?.through?.id || i}`}>
        {i === 0 && <Text style={rowStyle}>{headed(g.guild, g.strength)}</Text>}
        {h && (
          <View style={{ marginLeft: 10 }}>
            {h.through && <Text style={rowStyle}>{`through ${housed(h.through)}`}</Text>}
            {h.agents.map((a) => (
              <Text key={a.id} style={h.through ? { ...rowStyle, marginLeft: 10 } : rowStyle}>{`${housed(a, a.place)}${agentWords(a)}`}</Text>
            ))}
          </View>
        )}
      </View>
    )))],
    [WHO_RUNS_HEADS.fronts, shown.fronts.map((f) => (
      <Text key={f.id} style={rowStyle}>{`${house(f.house)} · ${f.name} · fronts for ${powerNameWithArticle(f.guild)}`}</Text>
    ))],
    [WHO_RUNS_HEADS.serves, shown.serves.map((s) => (
      <View key={s.powerName}>
        <Text style={rowStyle}>{headed(s.powerName, s.strength)}</Text>
        {s.lines.map((line) => <Text key={line} style={lineStyle}>{line}</Text>)}
      </View>
    ))],
  ];
  // The rows stand among the chapter's own children, in no view of their own: one begun near the page's foot was once laid out at
  // no height, its rows printed over each other (PDF-FOOT, the fifteenth chair's ruling, 2026-12-05).
  return (
    <>
      <Heading level={3}>{`Who really runs this ${shown.tierNoun}`}</Heading>
      <Text style={{ ...rowStyle, marginBottom: 6 }}>{CLERKS_INFERENCE}</Text>
      {groups.map(([head, rows]) => rows.map((row, k) => (
        <KindRow stood={chapter?.stood} key={`${head}-${k}`} of={`runs-${head}`} k={k} kind={head}>{row}</KindRow>
      )))}
    </>
  );
}

export default WhoRunsThisTown;
