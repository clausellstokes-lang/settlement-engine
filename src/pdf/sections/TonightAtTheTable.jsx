/**
 * TonightAtTheTable — chapter 02, "Tonight": THE ONE TONIGHT SHEET in print (X-51, the owner
 * 2026-11-03: "There should be one consolidated dub it tonight sheet").
 *
 * The same sheet the Table View and Session Mode render (domain/summary/tonightSheet.js ::
 * composeTonightSheet): what is urgent (the crises, the tensions with their sides, the pressure), the people
 * to voice and why each stands here, two to a row, the facts the players test first (food, from
 * economicState.foodSecurity.foodRecord, defence and safety), and the hooks under their sources. `audience` is the variant's own (pdf/variants.js): any but
 * 'owner', or none, prints a reader's sheet. The old quick guide's identity sentence and three truths
 * live on the Overview chapter; they are not printed twice.
 *
 * Editable fields:
 *   - tonight.scratch
 */
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { PageChrome } from '../primitives/PageChrome.jsx';
import { ChapterBand, GoldRule } from '../primitives/Dense.jsx';
import { NotesField } from '../primitives/Editable.jsx';
import { type, palette, space, pt } from '../theme.js';
import { composeTonightSheet, hookGroupsOf, moreLinesOf, personTagOf, printsAsWant, reasonLineOf, secretLeadOf, urgentOf, TONIGHT_COPY } from '../../domain/summary/tonightSheet.js';
import { CrisisSections } from './CrisisSections.jsx';

/** @param {{ children: string, color: string }} props */
function Eyebrow({ children, color }) {
  return (
    <Text minPresenceAhead={60} style={{ ...type.label, color, fontSize: pt['9'], marginBottom: 4 }}>
      {children}
    </Text>
  );
}

// The space under a block that may run on is the block's own (padding): the print moves a whole block to the next page where it fits
// and its margin does not, and leaves the page above half empty.

/** The people two by two, for the page's two columns. @template T @param {ReadonlyArray<T>} rows @returns {T[][]} */
const pairsOf = (rows) => rows.flatMap((_, i) => (i % 2 ? [] : [rows.slice(i, i + 2)]));

export function TonightAtTheTable({ settlement, chapter = null, narrativeMode, vm = null, audience = undefined }) {
  const sheet = composeTonightSheet(settlement, { audience });
  const { crisis, urgent } = urgentOf(sheet);
  const lead = { ...type.body_em, color: palette.ink, fontSize: pt['10.5'], lineHeight: 1.35 };
  const small = { ...type.body, color: palette.second, fontSize: pt['9'], lineHeight: 1.25 };

  return (
    <PageChrome settlement={settlement} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title={TONIGHT_COPY.title}
        accent={narrativeMode ? palette.ai : palette.gold}
      />

      {crisis ? (
        <View style={{ marginBottom: space.sm }} wrap={false}>
          <Eyebrow color={palette.bad}>{crisis.head}</Eyebrow>
          <Text style={lead}>{crisis.line}</Text>
        </View>
      ) : null}

      {urgent ? (
        <View style={{ paddingBottom: space.sm }}>
          <Eyebrow color={palette.bad}>{urgent.head}</Eyebrow>
          {urgent.tensions.map((t) => (
            // a tension and its sides are never cut; many of them may run on to the next page
            <View key={`${t.name}|${t.text}`} style={{ marginBottom: 4 }} wrap={false}>
              <Text style={{ ...lead, fontSize: pt['9'] }}>{[t.name, t.text].filter(Boolean).join(': ')}</Text>
              {t.sides.length ? <Text style={small}>{`${TONIGHT_COPY.sides}: ${t.sides.join(' · ')}`}</Text> : null}
            </View>
          ))}
          {urgent.line ? <Text style={urgent.tensions.length ? small : lead}>{urgent.line}</Text> : null}
        </View>
      ) : null}

      {sheet.people.length > 0 ? (
        <View style={{ paddingBottom: space.sm }}>
          <Eyebrow color={palette.cool}>{TONIGHT_COPY.people}</Eyebrow>
          {pairsOf(sheet.people).map((pair) => (
            // two people to a row, read across; a row is never cut, so no person is
            <View key={pair[0].name} style={{ flexDirection: 'row', marginBottom: 4, paddingBottom: 2, borderBottom: `0.4pt solid ${palette.border}` }} wrap={false}>
              {pair.map((p, i) => (
                <View key={p.name} style={{ width: '50%', paddingRight: i === 0 ? 8 : 0, paddingLeft: i === 0 ? 0 : 8 }}>
                  <Text style={{ ...type.body_em, color: palette.ink, fontSize: pt['10.5'] }}>{p.name}</Text>
                  {personTagOf(p) ? <Text style={{ ...type.italic, color: palette.muted, fontSize: pt['8.5'] }}>
                    {personTagOf(p)}
                  </Text> : null}
                  {reasonLineOf(p) ? <Text style={small}>{reasonLineOf(p)}</Text> : null}
                  {p.line ? (
                    <Text style={small}>
                      {!printsAsWant(p) ? [secretLeadOf(p), p.line].filter(Boolean).join(' ') : p.sameAs ? `${TONIGHT_COPY.wantsSame} ${p.sameAs}.` : `${TONIGHT_COPY.wants} ${p.line}`}
                    </Text>
                  ) : null}
                  {moreLinesOf(p).map((l) => <Text key={l.label} style={small}>{`${l.label} ${l.text}`}</Text>)}
                </View>
              ))}
            </View>
          ))}
        </View>
      ) : null}

      {sheet.facts.length > 0 ? (
        <View style={{ marginBottom: space.sm }} wrap={false}>
          <Eyebrow color={palette.gold}>{TONIGHT_COPY.facts}</Eyebrow>
          {sheet.facts.map((f) => (
            <View key={f.id} style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 3 }} wrap={false}>
              <Text style={{ ...type.label_plain, color: palette.muted, fontSize: pt['8.5'], width: 56, marginRight: 5 }}>
                {f.label}
              </Text>
              <Text style={{ ...small, flex: 1 }}>
                {f.text}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      {sheet.hooks.length > 0 ? (
        <View style={{ paddingBottom: space.sm }}>
          {/* THE OWNER'S VETO 3 (2026-11-09, "No." to the connective lines): the pointer into Plot Hooks is struck;
              each hook prints its own text here, the prior state. */}
          {hookGroupsOf(sheet.hooks).map((g, i) => (
            // a source and its hooks stay together, and the heading with the first of them
            <View key={g.texts[0]} wrap={false}>
              {i === 0 ? <Eyebrow color={palette.gold}>{TONIGHT_COPY.hooks}</Eyebrow> : null}
              <View style={{ flexDirection: 'row', paddingTop: 2, borderTop: `0.4pt solid ${palette.border}` }}>
                <Text style={{ ...type.body_em, color: palette.ink, fontSize: pt['9'], lineHeight: 1.25, width: 100, paddingRight: 8 }}>{g.source}</Text>
                <View style={{ flex: 1 }}>
                  {g.texts.map((text) => <Text key={text} style={{ ...small, marginBottom: 2 }}>{text}</Text>)}
                </View>
              </View>
            </View>
          ))}
        </View>
      ) : null}

      {/* THE CRISIS PAGE IN PRINT (docs/DESIGN_CRISIS_TAB.md): the Crisis tab's sections, one per crisis. */}
      {/* The two facts print once, on this sheet: the crisis page drops its copy (B4). */}
      <CrisisSections settlement={settlement} narrated={vm?.narrativeMode ? vm.active : null} printedFacts={sheet.facts} />

      {/* the rule and the notes field stand whole on one page; more crises, fewer lines of notes */}
      <View wrap={false}>
        <GoldRule />
        <NotesField name="tonight.scratch" lines={[6, 6, 4][sheet.crisis?.count ?? 0] ?? 2} label="Notes for tonight" />
      </View>
    </PageChrome>
  );
}

export default TonightAtTheTable;
