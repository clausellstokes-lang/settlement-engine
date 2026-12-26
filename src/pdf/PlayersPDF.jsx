/**
 * PlayersPDF: THE DOCUMENT FOR THE PLAYERS (2026-12-26). It is handed the lines it prints and nothing else (utils/playersPages.js :: playersPagesOf): no
 * record, no campaign, no quote. So it works nothing out, and what it is not handed it cannot say; whatever stands beside those props is not looked at.
 *
 * THE LOOK IS THE PRINTED DOSSIER'S OWN (its cover, its Contents, its frame and its forms), and its sheets are fuller: a chapter begins on the sheet
 * where the one before it ended, unless less than a third of that sheet is left; the ruled lines fill what is left behind the last chapter of a tab and
 * are never a sheet of their own; a tab of one chapter has no title sheet, its anchor stands on that chapter's sheet.
 *
 * HOOK-FREE and without a map in the module, as everything under src/pdf: one worker draws one document after another.
 * @enforced-by tests/pdf/playersPdf.shared.jsx, tests/pdf/playersPdfEntry.test.jsx, tests/pdf/playersSheets.test.jsx
 */
import { Fragment } from 'react';
import { Document, View } from '@react-pdf/renderer'; import { Text } from './primitives/PrintText.jsx';
import { PageChrome, PartTitle, Again, Continued } from './primitives/PageChrome.jsx';
import { ChapterBand, LabelBlock, Ledger, WordColumns } from './primitives/Dense.jsx';
import { EditableText } from './primitives/Editable.jsx';
import { GroupHead, Heading } from './primitives/Heading.jsx';
import { CoverSheet } from './sections/Cover.jsx';
import { TableOfContents } from './sections/TableOfContents.jsx';
import { FactGrid, Opened } from './sections/Overview.jsx';
import { Timeline } from './sections/HistoryFounding.jsx';
import { Rite } from './sections/Traditions.jsx';
import { KindRow } from './sections/Register.jsx';
import { type, palette, SIZE, bodyWidth, pageOf } from './theme.js';
import { safe } from './lib/format.js';
import { keepAsTyped } from '../domain/display/townPrinted.js';
import { printedDay } from '../domain/display/printedDay.js';
import { UNTITLED_SETTLEMENT } from '../domain/display/untitledSettlement.js';

/** Between the end of a chapter and the name of the next. */
const AIR = 22;
const HAIR = `0.5pt solid ${palette.border}`;
const NAME = { ...type.body_em, fontSize: SIZE.entry };
const SMALL = { ...type.small, marginTop: 1 };

/** What the last step of the print asks of a record (display/townPrinted.js), said without one: the words the maker typed and the daily food. */
const askedOf = (typed, staple) => ({
  _userEdits: Object.fromEntries((typed || []).map((value, i) => [i, { value }])),
  economicState: { foodSecurity: { foodRecord: { staple: staple === 'food' ? { need: 'substitute' } : { mix: staple ? { [staple]: 1 } : {} } } } },
});

/** Rows of a name and its words, a hairline between two. The small line under the name is `label` and `said`, or `label` before the words where there is none. */
function Entries({ rows, of, stood, head }) {
  return rows.map((row, i) => (
    <View key={i} wrap={false} style={{ paddingVertical: 3, borderTop: i ? HAIR : 'none' }}>
      {head ? <Again stood={stood} of={of} k={i}><View style={{ marginBottom: 3 }}><Continued>{head}</Continued></View></Again> : null}
      {row.name ? <Text style={NAME}>{safe(row.name)}{row.mark ? <Text style={type.label}>{`   ${row.mark}`}</Text> : null}</Text> : null}
      {row.said ? <Text style={type.small}><Text style={{ ...type.label, color: palette.muted }}>{`${row.label}: `}</Text>{safe(row.said)}</Text> : null}
      {row.words ? <Text style={type.body}>{row.label && !row.said ? <Text style={{ color: palette.muted }}>{`${row.label}: `}</Text> : null}{safe(row.words)}</Text> : null}
    </View>
  ));
}

function Houses({ groups, stood }) {
  return groups.map(({ label, rows }) => rows.map((house, k) => (
    <KindRow key={`${label}-${k}`} stood={stood} of={`houses-${label}`} k={k} kind={label} width={96}>
      <Text style={NAME}>{safe(house.name)}</Text>
      {house.words ? <Text style={{ ...type.body, lineHeight: 1.36 }}>{safe(house.words)}</Text> : null}
      {house.see ? <Text style={SMALL}>{house.see[0] ? <Text style={type.label_plain}>{`${house.see[0]}: `}</Text> : null}{safe(house.see[1])}</Text> : null}
      {house.offers.length > 0 ? (
        <Text style={SMALL}>
          <Text style={type.label_plain}>{'Services: '}</Text>
          {house.offers.map((one, i) => <Text key={i}>{i ? ' ' : ''}<Text style={{ fontWeight: 700 }}>{one.name}</Text>{one.words ? `: ${one.words}` : '.'}</Text>)}
        </Text>
      ) : null}
    </KindRow>
  )));
}

function ServiceKinds({ kinds }) {
  return (
    <View style={{ borderTop: `0.75pt solid ${palette.ink}`, marginTop: 8 }}>
      {kinds.map(({ label, items }, k) => (
        <LabelBlock key={label} first={k === 0} labelWidth={88} labelTop={1.4} label={label}>
          <View style={{ flexDirection: 'row' }}>
            {[items.slice(0, Math.ceil(items.length / 2)), items.slice(Math.ceil(items.length / 2))].map((half, c) => (
              <View key={c} style={{ flex: 1, paddingRight: c ? 0 : 14 }}>
                {half.map((one, i) => <Text key={i} style={{ ...type.body, fontSize: SIZE.register, lineHeight: 1.29 }}>{safe(one.name)}{one.price ? <Text style={{ ...type.small, color: palette.muted }}>{`  ${one.price}`}</Text> : null}</Text>)}
              </View>
            ))}
          </View>
        </LabelBlock>
      ))}
    </View>
  );
}

/** The width of the column the labels of a person's lines stand in. */
const FIELD = 88;
function People({ groups, named, stood }) {
  return (
    <>
      {groups.map(({ label, people }) => people.map((p, k) => (
        <Fragment key={`${label}-${k}`}>
          {k === 0 ? (
            <GroupHead ahead={60} style={{ marginTop: 12, marginBottom: 2, borderTop: `0.75pt solid ${palette.ink}`, borderBottom: HAIR, paddingVertical: 4 }}>
              <Text style={type.label}>{label}</Text>
            </GroupHead>
          ) : null}
          <View wrap={false} style={{ paddingTop: 4, paddingBottom: 4.6, borderBottom: k === people.length - 1 ? 'none' : HAIR }}>
            <Again stood={stood} of={`people-${label}`} k={k}><View style={{ borderBottom: HAIR, paddingBottom: 4, marginBottom: 5 }}><Continued>{label}</Continued></View></Again>
            <Text style={type.body}><Text style={{ fontWeight: 700, fontSize: SIZE.entry, color: palette.ink }}>{safe(p.name || 'Unnamed')}</Text>{p.beside.length ? <Text style={{ color: palette.muted }}>{` · ${safe(p.beside.join(' · '))}`}</Text> : null}</Text>
            {p.lines.map((line, i) => (line.label ? (
              <View key={i} style={{ flexDirection: 'row', marginTop: 0.5 }}>
                <Text style={{ ...type.label, color: palette.muted, width: FIELD, paddingTop: 0.76 }}>{`${line.label}:`}</Text>
                <Text style={{ ...type.small, flex: 1 }}>{safe(line.words)}</Text>
              </View>
            ) : <Text key={i} style={type.small}>{safe(line.words)}</Text>))}
          </View>
        </Fragment>
      )))}
      {named.map((name, i) => <Text key={name} style={{ ...NAME, paddingVertical: 4, borderTop: i ? HAIR : `0.75pt solid ${palette.ink}`, marginTop: i ? 0 : 12 }}>{safe(name)}</Text>)}
    </>
  );
}

function PastEvents({ age, rows, size, stood }) {
  return (
    <>
      <Timeline size={size} age={age} events={rows.map((ev) => ({ yearsAgo: ev.ago }))} />
      {rows.map((ev, i) => (
        <View key={i} wrap={false}>
          <Again stood={stood} of="events" k={i}><View style={{ marginBottom: 4 }}><Continued>Past events</Continued></View></Again>
          <View style={{ flexDirection: 'row', paddingVertical: 1.3, borderTop: i ? HAIR : 'none' }}>
            <View style={{ width: 104, paddingRight: 14, alignItems: 'flex-end' }}><Text style={{ ...type.label_plain, fontSize: SIZE.small, color: palette.ink }}>{ev.when}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={{ ...type.body_em, fontSize: SIZE.lead }}>{safe(ev.name)}{ev.kind ? <Text style={type.label}>{`   ${ev.kind}`}</Text> : null}</Text>
              {ev.words ? <Text style={type.small}>{safe(ev.words)}</Text> : null}
              {ev.cause ? <Text style={type.small}><Text style={{ ...type.label, color: palette.muted }}>{'Cause: '}</Text>{safe(ev.cause)}</Text> : null}
            </View>
          </View>
        </View>
      ))}
    </>
  );
}

/** One part of a chapter, by its kind. */
function drawPart(part, { key, size, stood }, i) {
  const head = part.head && part.kind !== 'scene' ? <Heading level={3} line={i > 0}>{part.head}</Heading> : null;
  const of = `${key}-${i}`;
  const body = {
    text: () => <Text style={part.slanted ? { ...type.italic, color: palette.ink, marginBottom: 6 } : { ...type.prose, marginBottom: 5 }}>{safe(part.words)}</Text>,
    scene: () => <View style={{ marginBottom: 6 }}><Heading level={3} line={false}>{part.head}</Heading><Opened width={bodyWidth(size)} text={safe(part.words)} /></View>,
    facts: () => <FactGrid facts={part.rows.map(([label, value]) => ({ label, value }))} />,
    ledger: () => <>{part.lead ? <Text style={{ ...type.italic, marginBottom: 3 }}>{safe(part.lead)}</Text> : null}<Ledger rows={part.rows.map(([label, words]) => (part.plain ? { label, after: words } : { label, value: words }))} /></>,
    named: () => part.rows.map((row, k) => (
      <View key={k} wrap={false} style={{ flexDirection: 'row', paddingVertical: 3, borderTop: k ? HAIR : 'none' }}>
        <Text style={{ ...type.body_em, width: 118, paddingRight: 8 }}>{safe(row.name)}</Text><Text style={{ ...type.body, flex: 1 }}>{safe(row.words)}</Text>
      </View>
    )),
    entries: () => <Entries rows={part.rows} head={part.head} of={of} stood={stood} />,
    houses: () => <Houses groups={part.groups} stood={stood} />,
    services: () => <ServiceKinds kinds={part.kinds} />,
    lists: () => part.rows.map(([label, items], k) => <LabelBlock key={label} label={label} first={k === 0}><WordColumns items={items} /></LabelBlock>),
    people: () => <People groups={part.groups} named={part.named} stood={stood} />,
    rites: () => part.rows.map((rite, k) => <Rite key={k} rite={{ name: rite.name, word: '', when: rite.when, text: rite.words, card: null, keptBy: null, lastHeld: null, provenance: null, own: false }} voices={null} first={k === 0} last={k === part.rows.length - 1} />),
    events: () => <PastEvents age={part.age} rows={part.rows} size={size} stood={stood} />,
  }[part.kind];
  return body ? <Fragment key={i}>{head}{body()}</Fragment> : null;
}

/**
 * @param {{ name?: string, cover?: { line: string, rows: any[] } | null, groups?: Array<{ title: string, chapters: Array<{ key: string, title: string, sub?: string, parts: any[] }> }>, typed?: string[],
 *   staple?: string | null, now?: string | null, creationDate?: Date | string | null, sheetSize?: string, paper?: string, art?: any }} props
 */
export function PlayersPDF({ name = '', cover = null, groups = [], typed = [], staple = null, now = null, creationDate = null, sheetSize = 'A4', paper = 'vellum', art = null }) {
  keepAsTyped(askedOf(typed, staple));
  const called = name || UNTITLED_SETTLEMENT;
  /** @type {Map<string, number>} */ const firstSheet = new Map();
  const pageNoOf = (key) => firstSheet.get(key) || null;
  const leaves = paper === 'plain' ? null : art?.leaves || null;
  const tabs = groups.map((g) => g.title);
  const frame = { tabs, size: sheetSize, paper, leaves, stood: new Map() };
  const parts = groups.map(({ title, chapters }) => ({ title, chapters: chapters.map((c) => ({ key: c.key, title: c.title })) }));
  const { height, marginTop, marginBottom } = pageOf(sheetSize);
  // a chapter that goes on behind another asks for a third of a sheet from where that one ended: the air between them and its own name counted
  const third = Math.round((height - marginTop - marginBottom) / 3) - AIR - 45;
  const rows = [...(cover?.rows || []), { label: 'Printed', after: printedDay(now) },
    { label: 'Campaign', field: <EditableText name="cover.campaign" defaultValue="" showField hideIfEmpty={false} style={{ ...type.body, color: palette.ink }} /> }];
  return (
    <Document title={`${name || 'Settlement'}: Dossier`} author="SettlementForge" creator="SettlementForge" producer="SettlementForge (react-pdf)"
      creationDate={creationDate ? new Date(creationDate) : undefined} language="en-GB" subject="Settlement dossier for the players">
      <CoverSheet heading="For the players" name={called} line={cover?.line || ''} rows={rows} emblem={name} size={sheetSize} paper={paper} art={art?.cover || null} />
      <TableOfContents parts={parts} pageNoOf={pageNoOf} size={sheetSize} paper={paper} leaves={leaves} />
      {groups.map((group, g) => {
        const alone = group.chapters.length === 1;
        return (
          <Fragment key={group.title}>
            {alone ? null : <PartTitle part={parts[g]} name={called} pageNoOf={pageNoOf} size={sheetSize} paper={paper} art={art?.titles?.[group.title] || null} />}
            <PageChrome settlement={{ name: called }} chapter={{ ...frame, tab: group.title, title: '' }}
              {...(alone ? { id: `part-${group.title}`, bookmark: /** @type {any} */ ({ title: group.title, ref: `tab-${group.title}`, expanded: true }) } : {})}>
              {group.chapters.map((chapter, n) => (
                <Fragment key={chapter.key}>
                  {n ? <View style={{ height: AIR }} /> : null}
                  <ChapterBand chapter={{ ...frame, key: chapter.key, tab: group.title, title: chapter.title, onPage: (sheet) => { firstSheet.set(chapter.key, sheet); } }} title={chapter.title} sub={chapter.sub || null} ahead={n ? third : 150} />
                  {chapter.parts.map((part, i) => drawPart(part, { key: chapter.key, size: sheetSize, stood: frame.stood }, i))}
                </Fragment>
              ))}
            </PageChrome>
          </Fragment>
        );
      })}
    </Document>
  );
}

export default PlayersPDF;
