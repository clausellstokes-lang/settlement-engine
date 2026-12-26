/**
 * NotableNPCs — chapter 09. Full NPC sheets with motivation and secrets; their plot hooks
 * print in the Plot Hooks chapter (X-2, VERIFIER N6).
 *
 * The people stand under the power each is first of or belongs to, as the tab groups them; inside a power A to Z. How much an entry says
 * follows the place each card prints (`influenceGroups`), never a number: the members and those in no power get a line of who they are,
 * what they want, how they deal and their secret; everyone above them all their fields.
 */
import CardVoice, { CardRoots } from '../primitives/CardVoice.jsx'; import { houseNameShownIn, titleShownIn } from '../../domain/display/churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1
import { influenceGroups, groupCardsByFirstPower, UNRANKED_GROUP, NO_POWER_GROUP } from '../../domain/people/cardPowers.js';
import { orderByGroup } from '../../design/organic/lookOrder.js';
import { entityIdFor } from '../../domain/dossier/entityLinks.js';
import { personCardId } from '../../domain/voices/cardIds.js';
import { Fragment } from 'react'; import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { PageChrome, Again, Continued } from '../primitives/PageChrome.jsx'; import { GroupHead } from '../primitives/Heading.jsx';
import { ChapterBand, ChapterHeadline } from '../primitives/Dense.jsx';
import { npcsHeadline } from '../lib/headlines.js'; import { BORN_OPENS_LINE } from '../../domain/seat/rulerTitleShown.js';
import { type, palette, SIZE } from '../theme.js'; import { typedByMaker } from './Register.jsx';
import { humanize, safe } from '../lib/format.js';
import { EntityRef, anchorTarget } from '../primitives/EntityRef.jsx';
import { ProseText, proseToPlainText } from '../primitives/ProseText.jsx';
import { secretPrinted } from '../../domain/people/secretSentence.js';
import { institutionHouseLabel, nameMarkPrinted } from '../../domain/display/institutionDisplayName.js';
// PDF-CURE AR-25a: a stored goal's raw resource key prints as its label (the read, not the birth)
import { resourceKeysInLine } from '../../domain/display/resourceKeysInLine.js';

/**
 * One of a person's lines, its label run in with one colon as on the page. Plain Text, so that a reader of the file's own
 * words finds it. With an entity index the value may carry entity tokens (a goal's prose), which ProseText makes links.
 */
function PersonLine({ label: l, value, index = null, record = null }) {
  if (value == null || value === '') return null;
  return (
    <Field name={l}>{index ? <ProseText text={String(value)} index={index} record={record} /> : safe(proseToPlainText(value))}</Field>
  );
}

/** What a person wants, near and far: a sentence each, with its full stop. Between two that end on one no dot is needed; words the maker typed stand as typed. @param {any} motivation @param {any} town */
function wantsSaid(motivation, town) {
  const said = resourceKeysInLine(motivation);
  if (typeof said !== 'string' || typedByMaker(town, said)) return said;
  const parts = said.split(' · ');
  return parts.some((part) => typedByMaker(town, part)) ? said : parts.map((part) => (/[.!?…”’]$/.test(part) ? part : `${part}.`)).join(' ');
}

/** What holds a person back, what they want, how they deal with strangers and their secret: a line each, in the order of the page's card. */
function PersonLines({ npc, index = null, record = null }) {
  return (
    <>
      <PersonLine label="Constraint" value={npc.constraint} />
      <PersonLine label="Wants" value={wantsSaid(npc.motivation, record)} index={index} record={record} />
      <PersonLine label="How they deal" value={npc.dealing} />
      {(npc.secrets || []).map((s, i) => <PersonLine key={`sec-${i}`} label="Secret" value={secretPrinted(s)} />)}
    </>
  );
}

export function NotableNPCs({ settlement, chapter = null, narrativeMode, vm, voices = null, lines = null, people = null }) {
  if (vm.reader) return <ReadersPeople settlement={settlement} chapter={chapter} narrativeMode={narrativeMode} index={vm.entityIndex} people={people || { groups: [], named: [] }} />;
  const all = vm.npcs.sorted.map((n) => { const t = titleShownIn(n?.title, settlement, n?.gender); const h = n?.house ? nameMarkPrinted(houseNameShownIn(n.house, settlement)) : n?.house; return t === n?.title && h === (n?.house ? institutionHouseLabel(n.house) : n?.house) ? n : { ...n, title: t, house: h }; }); // already sorted by place; SOUTH ASIAN BUILD 1, U1: the title in the culture's words
  const index = vm.entityIndex; // Phase-D: id»card resolver (anchors + links)
  const { rest: other } = influenceGroups(all);

  const less = new Set(other);
  const groups = orderByGroup(peopleWithTheirPower(settlement, all),
    { nameOf: (k) => k.n.name, groupOf: (k) => k.label, catchAll: [UNRANKED_GROUP, NO_POWER_GROUP] });
  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand chapter={chapter} title="NPCs" />
      {!vm.reader && <ChapterHeadline tone="gold">{npcsHeadline(vm.npcs)}</ChapterHeadline>}
      {all.length === 0 && <Text style={{ ...type.body, fontStyle: 'italic' }}>No NPCs recorded.</Text>}
      {groups.map(({ label: name, members }) => members.map(({ n }, k) => (
        <Person key={`${n.id}-${k}`} chapter={chapter} npc={n} group={name} at={k} last={k === members.length - 1} opens={k === 0 ? `${name}` : ''} count={members.length} index={index} voices={voices} lines={lines} town={settlement} brief={less.has(n)} />
      )))}
    </PageChrome>
  );
}

/**
 * Every person of the view with the power they are listed under: grouped by the record's own cards, in the record's order, and one the
 * record does not hold (or a second under the same id) by the memberships the view carries. Nobody is left out in silence.
 * @param {any} settlement @param {any[]} people the view's rows @returns {Array<{ n: any, label: string }>}
 */
function peopleWithTheirPower(settlement, people) {
  /** @type {Map<string, any[]>} */
  const waiting = new Map();
  for (const n of people) waiting.set(n.id, [...(waiting.get(n.id) || []), n]);
  const listed = groupCardsByFirstPower(settlement?.npcs || [], settlement)
    .flatMap(({ key, cards }) => cards.map((c) => ({ n: waiting.get(/** @type {any} */ (c).id || entityIdFor('npc', c))?.shift(), label: key }))).filter((x) => x.n);
  const rest = [...waiting.values()].flat();
  return [...listed, ...groupCardsByFirstPower(rest.map((n) => ({ ...n, memberships: n.powers || [], of: n })), settlement)
    .flatMap(({ key, cards }) => cards.map((c) => ({ n: /** @type {any} */ (c).of, label: key })))];
}

/** An entry with more letters than this may run over a sheet's foot; every shorter one stands whole. Half a sheet holds about so many. */
const LONGEST_WHOLE = 2200;
const lettersOf = (npc) => [npc.blurb, npc.personality, npc.motivation, npc.dealing, ...(npc.secrets || []).map(secretPrinted), ...(npc.relationships || []).map((r) => r?.words)].filter((v) => typeof v === 'string').join('').length;

/** How many lines a field's words take beside its label. */
const linesOf = (words) => (typeof words === 'string' && words ? Math.ceil(words.length / 90) : 0);
/** About the height of an entry, so that a power's name never stands alone at a sheet's foot; one that may run over asks for its first lines. */
function roomOf(npc, brief) {
  if (lettersOf(npc) > LONGEST_WHOLE) return 96;
  const facts = [npc.race, npc.gender, npc.temperament, npc.flaw, npc.standingLine].filter((v) => typeof v === 'string' && v).join('');
  const fields = [npc.motivation, npc.dealing, ...(npc.secrets || []).map(secretPrinted), ...(brief ? [] : [npc.blurb, npc.temperament || npc.flaw ? '' : npc.personality, facts && `${facts}${' '.repeat(40)}`, (npc.relationships || []).map((r) => r?.words).join(' · ')])];
  return Math.ceil(44 + fields.reduce((sum, words) => sum + linesOf(words), 0) * (SIZE.small * 1.46));
}

/** One person, as the page's entry reads: the name and where they stand on one line, then their smaller lines. */
function Person({ chapter = null, npc, group = '', at = 0, last = false, opens = '', count = 0, index, voices, lines, town, brief = false }) {
  const house = npc.born && !npc.powerLine ? npc.born : [npc.born ? BORN_OPENS_LINE : npc.house ? nameMarkPrinted(institutionHouseLabel(npc.house)) : '', npc.powerLine].filter(Boolean).join(' · ');
  // the power beside the name: the line of standing names every one, and where the record holds no such line the power itself stands there
  const power = npc.powerLine ? '' : npc.factionLabel || '';
  const grouped = group !== UNRANKED_GROUP && group !== NO_POWER_GROUP;
  const row = (name, value) => (value ? <Field key={name} name={name}>{value}</Field> : null);
  return (
    <>
      {opens ? (
        <GroupHead ahead={roomOf(npc, brief)} style={{ marginTop: 12, marginBottom: 2, borderTop: `0.75pt solid ${palette.ink}`, borderBottom: `0.5pt solid ${palette.border}`, paddingVertical: 4 }}>
          <Text style={type.label}>{grouped && npc.factionLink ? <EntityRef id={npc.factionLink} index={index} type="faction" fallback={opens} verbatim style={{ fontWeight: 700 }} /> : opens}<Text style={{ color: palette.faint, letterSpacing: 0 }}>{`  (${count})`}</Text></Text>
        </GroupHead>
      ) : null}
      <View id={anchorTarget(index, npc.id)} wrap={lettersOf(npc) > LONGEST_WHOLE} style={{ paddingTop: 4, paddingBottom: 4.6, borderBottom: last ? 'none' : `0.5pt solid ${palette.border}` }}>
        <View wrap={false}>{/* whole, or what tells the person's sheet stays behind when the name moves on */}
        <View render={({ pageNumber }) => { chapter?.personPage?.set(npc.id, pageNumber); return null; }} />
        <Again stood={chapter?.stood} of={`people-${group}`} k={at}><View style={{ borderBottom: `0.5pt solid ${palette.border}`, paddingBottom: 4, marginBottom: 5 }}><Continued>{group}</Continued></View></Again>
        <Text style={{ ...type.body, fontSize: SIZE.body }}><Text style={{ fontWeight: 700, fontSize: SIZE.entry, color: palette.ink }}>{safe(npc.name || 'Unnamed')}</Text>{npc.title ? `, ${safe(npc.title)}` : ''}{house ? <Text style={{ color: palette.muted }}>{` · ${safe(house)}`}</Text> : null}{power ? <Text style={{ color: palette.muted }}>{' · '}<EntityRef id={npc.factionLink} index={index} type="faction" fallback={power} style={{ color: palette.muted, fontWeight: 400 }} /></Text> : null}</Text>
        </View>
        {!brief && <CardRoots lines={lines} id={personCardId(npc)} />}
        {!brief && <CardVoice quotes={voices} kind="person" id={personCardId(npc)} byline={false} />}
        {npc.houseMark && <Text style={{ ...type.small, fontStyle: 'italic' }}>{safe(npc.houseMark)}</Text>}
        {!brief && npc.blurb && <Text style={type.small}>{safe(npc.blurb)}</Text>}
        {!brief && <EntryFacts pairs={[npc.race ? { label: 'Race', value: humanize(npc.race) } : null, npc.gender ? { label: 'Sex', value: humanize(npc.gender) } : null, npc.temperament ? { label: 'Temperament', value: npc.temperament } : null, npc.flaw ? { label: 'Flaw', value: npc.flaw } : null, npc.standingLine ? { label: 'Standing', value: npc.standingLine } : null].filter(Boolean)} />}
        {!brief && !npc.temperament && !npc.flaw && <PersonLine label="Personality" value={npc.personality} />}
        <PersonLines npc={npc} index={index} record={town} />
        {!brief && npc.relationships?.length > 0 && row('Relationships', npc.relationships.map((r) => safe(r?.words)).filter(Boolean).join(' · '))}
      </View>
    </>
  );
}

/**
 * THE PEOPLE OF THE PLAYERS' PDF: each card as the reader's page words it, handed whole (utils/playersPages.js :: readersPeopleOf). Nothing is worked out
 * here, so nothing can stand here that the page has not; a person their maker closed is a name at the end.
 */
function ReadersPeople({ settlement, chapter, narrativeMode, index, people }) {
  const { groups, named } = people;
  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand chapter={chapter} title="NPCs" />
      {!groups.length && !named.length && <Text style={{ ...type.body, fontStyle: 'italic' }}>No NPCs recorded.</Text>}
      {groups.map(({ label: group, people: list }) => list.map((p, k) => {
        const beside = [p.title, p.parts.join(' · ')].filter(Boolean);
        const facts = p.lines.filter((l) => l.label && l.words.length < 40); const rest = p.lines.filter((l) => !facts.includes(l));
        return (
          <Fragment key={`${group}-${k}`}>
            {k === 0 ? (
              <GroupHead ahead={60} style={{ marginTop: 12, marginBottom: 2, borderTop: `0.75pt solid ${palette.ink}`, borderBottom: `0.5pt solid ${palette.border}`, paddingVertical: 4 }}>
                <Text style={type.label}>{group}<Text style={{ color: palette.faint, letterSpacing: 0 }}>{`  (${list.length})`}</Text></Text>
              </GroupHead>
            ) : null}
            <View id={anchorTarget(index, p.id)} wrap={p.lines.reduce((n, l) => n + l.words.length, 0) > LONGEST_WHOLE} style={{ paddingTop: 4, paddingBottom: 4.6, borderBottom: k === list.length - 1 ? 'none' : `0.5pt solid ${palette.border}` }}>
              <View wrap={false}>
                <Again stood={chapter?.stood} of={`people-${group}`} k={k}><View style={{ borderBottom: `0.5pt solid ${palette.border}`, paddingBottom: 4, marginBottom: 5 }}><Continued>{group}</Continued></View></Again>
                <Text style={type.body}><Text style={{ fontWeight: 700, fontSize: SIZE.entry, color: palette.ink }}>{safe(p.name || 'Unnamed')}</Text>{beside.length ? <Text style={{ color: palette.muted }}>{` · ${safe(beside.join(' · '))}`}</Text> : null}</Text>
              </View>
              {p.mark ? <Text style={{ ...type.small, fontStyle: 'italic' }}>{safe(p.mark)}</Text> : null}
              <EntryFacts pairs={facts.map((l) => ({ label: l.label, value: safe(l.words) }))} />
              {rest.map((l, i) => (l.label ? <Field key={i} name={l.label}>{safe(l.words)}</Field> : <Text key={i} style={type.small}>{safe(l.words)}</Text>))}
            </View>
          </Fragment>
        );
      }))}
      {named.map((name, i) => <Text key={name} style={{ ...type.body_em, fontSize: SIZE.entry, paddingVertical: 4, borderTop: i ? `0.5pt solid ${palette.border}` : `0.75pt solid ${palette.ink}`, marginTop: i ? 0 : 12 }}>{safe(name)}</Text>)}
    </PageChrome>
  );
}

/** The width of the column the labels of an entry stand in. */
const FIELD = 88;
/** A line of an entry as a form sets it: the label in its own column, the words beside it and never under it. */
function Field({ name, children }) {
  return (
    <View style={{ flexDirection: 'row', marginTop: 0.5 }}>
      <Text style={{ ...type.label, color: palette.muted, width: FIELD, paddingTop: 0.76 }}>{`${name}:`}</Text>
      <Text style={{ ...type.small, flex: 1 }}>{children}</Text>
    </View>
  );
}
/** The short facts of an entry on one line, each with its label in the page's brown capitals. */
function EntryFacts({ pairs }) {
  const [one, ...more] = pairs.filter((p) => p && p.value);
  return one ? <Field name={one.label}>{one.value}{more.map((p) => <Text key={p.label}>{'     '}<Text style={{ ...type.label, color: palette.muted }}>{`${p.label}: `}</Text>{p.value}</Text>)}</Field> : null;
}

export default NotableNPCs;
