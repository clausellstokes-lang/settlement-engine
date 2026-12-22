/**
 * WhoRunsThisTown — THE DM VIEW in the PDF's Power Structure chapter (the allegiance train, car 3,
 * ALLEGIANCE-CAR3, 2026-11-08; docs/allegiance/ALLEGIANCE_DESIGN_2026-11-08.md §9): the same blocks as
 * the Power tab's DM panel (`components/new/tabs/WhoRunsThisTownPanel.jsx`), read from the view
 * model's `dm` rows (`pdf/lib/viewModel.js`, built only when the caller asks for the DM layer:
 * SettlementPDF, the DM's own dossier — never the Foundry journal). Renders NOTHING when `dm` is absent,
 * so every other export is byte-identical. "Who hunts whom" is car 4's: no block yet.
 */
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { Callout } from '../primitives/Callout.jsx';
import { type, palette, pt, space } from '../theme.js';
import { boostWords, rulingHeadOf } from '../../data/people/dmPowerLines.js';
import { powerNameWithArticle } from '../../data/people/powerSentenceName.js';
// ROUND THREE, ruling (a): a person's house is printed by its label, the one display leaf the page reads; NAMES BUILD 1,
// unit 2 (CN-4): through the door, handed the print's record.
import { institutionHouseLabelShownIn } from '../../domain/display/institutionDisplayNameShown.js';

const PLACE = Object.freeze({ 1: 'Head', 2: 'Second', 3: 'Third', steward: 'Steward' });
const RANK_WORD = Object.freeze({ 1: 'first', 2: 'second', 3: 'third' });
/**
 * R2-CODE-B-5 (the chair's ruling): a row adds a person's title only where the person's name, as the record holds it,
 * does not already carry it ("Tserenpuntsag Jalayir (the workhouse master), the workhouse master"). The page's twin
 * (components/new/tabs/WhoRunsThisTownPanel.jsx) reads the same.
 * @param {{ name?: string, title?: string } | null | undefined} face
 */
const carriesTitle = (/** @type {unknown} */ name, /** @type {string} */ title) => new RegExp(`(^|[^\\p{L}])${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}])`, 'iu').test(String(name || ''));
const titleAfter = (face) => (face?.title && !carriesTitle(face.name, String(face.title)) ? `, ${face.title}` : '');

const headStyle = { ...type.label, color: palette.gold, fontSize: pt['8'], marginTop: space.sm, marginBottom: 2 };
const rowStyle = { ...type.body, fontSize: pt['9'] };
const lineStyle = { ...type.body, fontSize: pt['9'], fontStyle: 'italic', marginLeft: 8, marginBottom: 2 };

/** @param {{ dm?: ReturnType<typeof import('../../domain/people/patronage.js').dmPowerViewOf>, settlement?: unknown }} props */
export function WhoRunsThisTown({ dm, settlement }) {
  if (!dm) return null;
  // ⛔ NO WRAPPER AROUND THE CALLOUT (PDF-FOOT, the fifteenth chair's ruling, 2026-12-05). A View holding only this
  // breakable Callout, begun so near the page foot that none of the Callout's children fit, made react-pdf
  // (@react-pdf/layout :: splitNodes, "the current page is empty, include the parent") keep the WHOLE Callout on the
  // page inside a View cut to the space left: the rows below were laid out at no height and printed over each other,
  // past the page's edge. Set directly in the chapter's page, the Callout breaks across pages or moves on whole.
  // The wrapper's 6pt above the callout goes with it (Callout takes no style; its own margin stays).
  return (
    <>
      <Callout tone="bad" kicker="FOR THE DM ONLY" title={`Who really runs this ${dm.tierNoun}`}>
        <Text style={headStyle}>{rulingHeadOf(dm.rulingThree.length, dm.ruler).toUpperCase()}</Text>
        {dm.rulingThree.map((f) => (
          <View key={f.id} wrap={false}>
            <Text style={rowStyle}>
              {`${f.place || PLACE[f.rank]} · ${f.name}${titleAfter(f)}`}
              {f.openPowers.length ? ` · also ${f.openPowers.map((m) => (m.rank ? `${RANK_WORD[m.rank]} in ${powerNameWithArticle(m.powerName)}` : `in ${powerNameWithArticle(m.powerName)}`)).join(', ')}` : ''}
              {f.answersTo ? ` · answers to ${powerNameWithArticle(f.answersTo.guild)}${f.answersTo.handler ? ` through ${f.answersTo.handler}` : ''}` : ''}
            </Text>
            {f.lends.map((l) => <Text key={l.powerName} style={lineStyle}>{l.line}</Text>)}
          </View>
        ))}

        {dm.answers.length > 0 && <Text style={headStyle}>WHO ANSWERS TO WHOM</Text>}
        {dm.answers.map((g) => (
          <View key={g.guild}>
            <Text style={rowStyle}>{`${g.guild}${g.boss ? ` · led by ${g.boss.name}${titleAfter(g.boss)}` : ''}`}</Text>
            {g.handlers.map((h) => (
              <View key={h.id} style={{ marginLeft: 8 }}>
                <Text style={rowStyle}>{`handled by ${h.name}${titleAfter(h)}${h.house ? ` (${institutionHouseLabelShownIn(h.house, /** @type {never} */ (settlement))})` : ''}`}</Text>
                {h.agents.map((a) => (
                  <Text key={a.id} style={{ ...rowStyle, marginLeft: 8 }}>
                    {`${a.name}${titleAfter(a)}${a.house ? ` (${institutionHouseLabelShownIn(a.house, /** @type {never} */ (settlement))})` : ''} · brings ${a.brings}${a.tie ? ` · ${a.tie}` : ''}`}
                  </Text>
                ))}
              </View>
            ))}
          </View>
        ))}

        {dm.fronts.length > 0 && <Text style={headStyle}>THE FRONTS</Text>}
        {dm.fronts.map((f) => (
          <Text key={f.id} style={rowStyle}>{`${institutionHouseLabelShownIn(f.house, /** @type {never} */ (settlement))} · ${f.name} · fronts for ${powerNameWithArticle(f.guild)}${f.handler ? ` · handled by ${f.handler}` : ''}`}</Text>
        ))}

        <Text style={headStyle}>THE HALL AND THE CRIMINALS</Text>
        <Text style={rowStyle}>{`${dm.hall.label}. ${dm.hall.line}`}</Text>

        {dm.boosts.length > 0 && <Text style={headStyle}>BORROWED STRENGTH</Text>}
        {dm.boosts.map((b) => (
          <View key={b.powerName} wrap={false}>
            <Text style={rowStyle}>{`${b.powerName} · ${boostWords(b.base, b.boost, b.powerName)}`}</Text>
            <Text style={lineStyle}>{b.line}</Text>
          </View>
        ))}
      </Callout>
    </>
  );
}

export default WhoRunsThisTown;
