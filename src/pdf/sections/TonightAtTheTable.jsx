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
import { View, TextInput } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { PageChrome, RuledRest, Again, Continued } from '../primitives/PageChrome.jsx';
import { ChapterBand } from '../primitives/Dense.jsx';
import { type, palette, space, SIZE } from '../theme.js';
import { composeTonightSheet, hookGroupsOf, moreLinesOf, personTagOf, printsAsWant, reasonLineOf, secretLeadOf, urgentOf, TONIGHT_COPY } from '../../domain/summary/tonightSheet.js';
import { CrisisSections } from './CrisisSections.jsx';

/** The name of a part of the sheet. @param {{ children: string }} props */
function Eyebrow({ children }) {
  return <Text minPresenceAhead={60} style={{ ...type.label, marginBottom: 3 }}>{children}</Text>;
}

/** The least room the notes ask for, in points: their head and four lines. */
const NOTES_ROOM = 117;

// The space under a block that may run on is the block's own (padding): the print moves a whole block to the next page where it fits
// and its margin does not, and leaves the page above half empty.

/** The people two by two, for the page's two columns. @template T @param {ReadonlyArray<T>} rows @returns {T[][]} */
const pairsOf = (rows) => rows.flatMap((_, i) => (i % 2 ? [] : [rows.slice(i, i + 2)]));

export function TonightAtTheTable({ settlement, chapter = null, narrativeMode, vm = null, audience = undefined }) {
  const sheet = composeTonightSheet(settlement, { audience });
  const { crisis, urgent } = urgentOf(sheet);
  const lead = { ...type.body_em, lineHeight: 1.4 };
  const small = { ...type.small, lineHeight: 1.3 };

  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title={TONIGHT_COPY.title}
        accent={narrativeMode ? palette.ai : palette.gold}
      />

      {crisis ? (
        <View style={{ marginBottom: space.sm }} wrap={false}>
          <Eyebrow>{crisis.head}</Eyebrow>
          <Text style={lead}>{crisis.line}</Text>
        </View>
      ) : null}

      {urgent ? (
        <View style={{ paddingBottom: space.sm }}>
          <Eyebrow>{urgent.head}</Eyebrow>
          {urgent.tensions.map((t) => (
            // a tension and its sides are never cut; many of them may run on to the next page
            <View key={`${t.name}|${t.text}`} style={{ marginBottom: 4 }} wrap={false}>
              <Text style={{ ...lead, fontSize: SIZE.small }}>{[t.name, t.text].filter(Boolean).join(': ')}</Text>
              {t.sides.length ? <Text style={small}><Text>{`${TONIGHT_COPY.sides}: `}</Text>{t.sides.join(' · ')}</Text> : null}
            </View>
          ))}
          {urgent.line ? <Text style={urgent.tensions.length ? small : lead}>{urgent.line}</Text> : null}
        </View>
      ) : null}

      {sheet.people.length > 0 ? (
        <View style={{ paddingBottom: space.sm }}>
          <Eyebrow>{TONIGHT_COPY.people}</Eyebrow>
          {pairsOf(sheet.people).map((pair, i2) => (
            // two people to a row, read across; a row is never cut, so no person is
            <View key={`pair-${i2}`} style={{ marginBottom: 4, paddingBottom: 3, borderBottom: `0.5pt solid ${palette.border}` }} wrap={false}>
              <Again stood={chapter?.stood} of="tonight-people" k={i2}><View style={{ marginBottom: 3 }}><Continued>{TONIGHT_COPY.people}</Continued></View></Again>
              <View style={{ flexDirection: 'row' }}>{pair.map((p, i) => (
                <View key={i} style={{ width: '50%', paddingRight: i === 0 ? 8 : 0, paddingLeft: i === 0 ? 0 : 8 }}>
                  <Text style={type.body_em}>{p.name}</Text>
                  {personTagOf(p) ? <Text style={{ ...small, fontStyle: 'italic', color: palette.muted }}>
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
              ))}</View>
            </View>
          ))}
        </View>
      ) : null}

      {sheet.facts.length > 0 ? (
        <View style={{ marginBottom: space.sm }} wrap={false}>
          <Eyebrow>{TONIGHT_COPY.facts}</Eyebrow>
          {sheet.facts.map((f) => (
            <View key={f.id} style={{ flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 2, borderTop: `0.5pt solid ${palette.border}` }} wrap={false}>
              <Text style={{ ...small, fontWeight: 700, color: palette.ink, width: 100, paddingRight: 8 }}>{f.label}</Text>
              <Text style={{ ...small, flex: 1 }}>{f.text}</Text>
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
              {i === 0 ? <Eyebrow>{TONIGHT_COPY.hooks}</Eyebrow> : null}
              <Again stood={chapter?.stood} of="tonight-hooks" k={i}><View style={{ marginBottom: 3 }}><Continued>{TONIGHT_COPY.hooks}</Continued></View></Again>
              <View style={{ flexDirection: 'row', paddingTop: 2, borderTop: `0.5pt solid ${palette.border}` }}>
                <Text style={{ ...small, fontWeight: 700, color: palette.ink, width: 100, paddingRight: 8 }}>{g.source}</Text>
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
      <CrisisSections settlement={settlement} narrated={vm?.narrativeMode ? vm.active : null} printedFacts={sheet.facts} stood={chapter?.stood} />

      {/* The room to write in, whole on one sheet: the page's own rule, its word Notes and its lines, and over them the field a reader
          can type in. It takes all the sheet leaves, so the frame draws no second one under it. */}
      <View wrap={false} style={{ flexGrow: 1000, minHeight: NOTES_ROOM }}>
        <RuledRest />
        <TextInput name="tonight.scratch" multiline fontSize={SIZE.body} style={{ position: 'absolute', top: 32, left: 0, right: 0, bottom: 6, fontFamily: 'Lora', color: palette.ink }} />
      </View>
    </PageChrome>
  );
}

export default TonightAtTheTable;
