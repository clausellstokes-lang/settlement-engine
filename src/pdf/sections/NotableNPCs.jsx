/**
 * NotableNPCs — chapter 09. Full NPC sheets with motivation and secrets; their plot hooks
 * print in the Plot Hooks chapter (X-2, VERIFIER N6).
 *
 * The groups follow the place each card prints (`influenceGroups`), never a number:
 *   - The most influential: whoever stands first of a power, and at least the first three people → full card, all fields
 *   - Others with influence: the seconds and thirds of a power → compact card
 *   - Everyone else: the members and those in no power → a line of who they are
 *
 * Every content text field is editable so the DM can adjust personalities,
 * and motivations per session.
 */
import CardVoice, { CardRoots } from '../primitives/CardVoice.jsx'; import { houseNameShownIn, titleShownIn } from '../../domain/display/churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1
import { influenceGroups, groupCardsByFirstPower, UNRANKED_GROUP, NO_POWER_GROUP } from '../../domain/people/cardPowers.js';
import { orderByGroup } from '../../design/organic/lookOrder.js';
import { entityIdFor } from '../../domain/dossier/entityLinks.js';
import { personCardId } from '../../domain/voices/cardIds.js';
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { PageChrome, Again } from '../primitives/PageChrome.jsx'; import { GroupHead } from '../primitives/Heading.jsx';
import { ChapterBand, ChapterHeadline } from '../primitives/Dense.jsx';
import { npcsHeadline } from '../lib/headlines.js'; import { BORN_OPENS_LINE } from '../../domain/seat/rulerTitleShown.js';
import { type, palette, SIZE } from '../theme.js';
import { humanize, safe } from '../lib/format.js';
import { anchorTarget } from '../primitives/EntityRef.jsx';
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

/** What a person wants, how they deal with strangers and their secret: a line each, in the order of the page's card. */
function PersonLines({ npc, index = null, record = null }) {
  return (
    <>
      <PersonLine label="Wants" value={resourceKeysInLine(npc.motivation)} index={index} record={record} />
      <PersonLine label="How they deal" value={npc.dealing} />
      {(npc.secrets || []).map((s, i) => <PersonLine key={`sec-${i}`} label="Secret" value={secretPrinted(s)} />)}
    </>
  );
}

export function NotableNPCs({ settlement, chapter = null, narrativeMode, vm, voices = null, lines = null }) {
  const all = vm.npcs.sorted.map((n) => { const t = titleShownIn(n?.title, settlement, n?.gender); const h = n?.house ? nameMarkPrinted(houseNameShownIn(n.house, settlement)) : n?.house; return t === n?.title && h === (n?.house ? institutionHouseLabel(n.house) : n?.house) ? n : { ...n, title: t, house: h }; }); // already sorted by place; SOUTH ASIAN BUILD 1, U1: the title in the culture's words
  const index = vm.entityIndex; // Phase-D: id»card resolver (anchors + links)
  const { rest: other } = influenceGroups(all);

  const byId = new Map(all.map((n) => [n.id, n]));
  const less = new Set(other.map((n) => n.id));
  const groups = orderByGroup(groupCardsByFirstPower(settlement?.npcs || [], settlement).flatMap(({ key, cards }) => cards.map((c) => ({ n: byId.get(c.id || entityIdFor('npc', c)), label: key }))).filter((x) => x.n),
    { nameOf: (k) => k.n.name, groupOf: (k) => k.label, catchAll: [UNRANKED_GROUP, NO_POWER_GROUP] });
  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand chapter={chapter} title="NPCs" />
      <ChapterHeadline tone="gold">{npcsHeadline(vm.npcs)}</ChapterHeadline>
      {all.length === 0 && <Text style={{ ...type.body, fontStyle: 'italic' }}>No NPCs recorded.</Text>}
      {groups.map(({ label: name, members }) => members.map(({ n }, k) => (
        <Person key={n.id} chapter={chapter} npc={n} group={name} at={k} last={k === members.length - 1} opens={k === 0 ? `${name}` : ''} count={members.length} index={index} voices={voices} lines={lines} town={settlement} brief={less.has(n.id)} />
      )))}
    </PageChrome>
  );
}

/** One person, as the page's entry reads: the name and where they stand on one line, then their smaller lines. */
function Person({ chapter = null, npc, group = '', at = 0, last = false, opens = '', count = 0, index, voices, lines, town, brief = false }) {
  const house = npc.born && !npc.powerLine ? npc.born : [npc.born ? BORN_OPENS_LINE : npc.house ? nameMarkPrinted(institutionHouseLabel(npc.house)) : '', npc.powerLine].filter(Boolean).join(' · ');
  const row = (name, value) => (value ? <Field key={name} name={name}>{value}</Field> : null);
  return (
    <>
      {opens ? (
        <GroupHead ahead={96} style={{ marginTop: 12, marginBottom: 2, borderTop: `0.75pt solid ${palette.ink}`, borderBottom: `0.5pt solid ${palette.border}`, paddingVertical: 4 }}>
          <Text style={type.label}>{opens}<Text style={{ color: palette.faint, letterSpacing: 0 }}>{`  (${count})`}</Text></Text>
        </GroupHead>
      ) : null}
      <View id={anchorTarget(index, npc.id)} wrap={false} style={{ paddingTop: 4, paddingBottom: 4.6, borderBottom: last ? 'none' : `0.5pt solid ${palette.border}` }}>
        <View render={({ pageNumber }) => { chapter?.personPage?.set(npc.id, pageNumber); return null; }} />
        <Again stood={chapter?.stood} of={`people-${group}`} k={at}><View style={{ borderBottom: `0.5pt solid ${palette.border}`, paddingBottom: 4, marginBottom: 5 }}><Text style={type.label}>{group}<Text style={{ color: palette.faint, letterSpacing: 0, textTransform: 'none' }}>, continued</Text></Text></View></Again>
        <Text style={{ ...type.body, fontSize: SIZE.body }}><Text style={{ fontWeight: 700, fontSize: SIZE.entry, color: palette.ink }}>{safe(npc.name || 'Unnamed')}</Text>{npc.title ? `, ${safe(npc.title)}` : ''}{house ? <Text style={{ color: palette.muted }}>{` · ${safe(house)}`}</Text> : null}</Text>
        {!brief && <CardRoots lines={lines} id={personCardId(npc)} />}
        {!brief && <CardVoice quotes={voices} kind="person" id={personCardId(npc)} byline={false} />}
        {!brief && npc.houseMark && <Text style={{ ...type.small, fontStyle: 'italic' }}>{safe(npc.houseMark)}</Text>}
        {!brief && npc.blurb && <Text style={type.small}>{safe(npc.blurb)}</Text>}
        {!brief && <EntryFacts pairs={[npc.race ? { label: 'Race', value: humanize(npc.race) } : null, npc.gender ? { label: 'Sex', value: humanize(npc.gender) } : null, npc.temperament ? { label: 'Temperament', value: npc.temperament } : null, npc.flaw ? { label: 'Flaw', value: npc.flaw } : null, npc.standingLine ? { label: 'Standing', value: npc.standingLine } : null].filter(Boolean)} />}
        <PersonLines npc={npc} index={index} record={town} />
        {!brief && npc.relationships?.length > 0 && row('Relationships', npc.relationships.map((r) => safe(r?.words)).filter(Boolean).join(' · '))}
      </View>
    </>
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
