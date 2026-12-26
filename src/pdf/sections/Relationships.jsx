/**
 * Relationships — chapter 12. Neighbour
 * network with per-link plot hooks / lastEvent / flavour, inter-settlement
 * shared figures, cross-settlement conflicts, internal alliances, emergent
 * conditions, and cross-faction notes.
 */
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx'; import { churchLineShown } from '../../domain/display/churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1
import { PageChrome } from '../primitives/PageChrome.jsx'; import { Heading } from '../primitives/Heading.jsx';
import { ChapterBand, ChapterHeadline } from '../primitives/Dense.jsx';
import { KindRow, NamedLine } from './Register.jsx';
import { relationshipsHeadline } from '../lib/headlines.js';
import { type, palette, SIZE } from '../theme.js';
import { label, hookText, humanize } from '../lib/format.js';
import { tokenCase } from '../../domain/display/labelCase.js';
import { tieKindShown } from '../../domain/relationships/cardTies.js';
import { StateProse, statePositions } from '../primitives/StateProse.jsx';

// RUNG 3 — the relationship's STATUS VALUE, in the left margin as the kind its rows are sorted by. Title case descends to sentence case with the ladder.
const REL_LABELS = {
  rival:            'Rival',
  cold_war:         'Cold war',
  hostile:          'Hostile',
  allied:           'Allied',
  secret_alliance:  'Secret alliance',
  trade_partner:    'Trade partner',
  patron:           'Patron',
  client:           'Client',
  criminal_network: 'Criminal network',
};

/**
 * Whether the chapter has anything in it (row 1553): with no neighbour, contact, conflict or tie it is left out of the book,
 * its line in the contents with it. @param {any} r the view model's `relationships` @returns {boolean}
 */
export const relationshipsHold = (r) => !!r && (
  r.neighbours?.length > 0 || r.interSettlement?.length > 0 || r.crossConflicts?.length > 0
  || r.internal?.length > 0 || r.emergentConditions?.length > 0 || !!r.neighborSingle);

export function Relationships({ settlement, chapter = null, narrativeMode, vm, stateProse, callings = true }) { // `callings`: a variant without the page NPCs names people alone, as it always has
  const r = vm.relationships;
  if (!relationshipsHold(r)) return null;
  const titles = new Map((vm.npcs?.sorted || []).map((n) => [n.name, titleShownIn(n.title, settlement, n.gender)]));
  const titleOf = (n) => (callings && titles.get(n)) || '';
  const one = r.neighborSingle;
  const neighbours = r.neighbours?.length > 0 ? r.neighbours : one ? [{
    name: one.neighbourName || one.name, type: one.relationshipType, description: one.description, hooks: one.plotHooks || [], lastEvent: one.lastEvent, flavour: one.flavour || one.flavor,
  }] : [];

  const headline = relationshipsHeadline({ all: r.neighbours || [] });
  // the first part draws no rule of its own where nothing stands between it and the page's double rule
  const opens = headline || statePositions(stateProse, 'relationships').length > 0 ? '' : neighbours.length > 0 ? 'neighbours' : r.emergentConditions?.length > 0 ? 'conditions' : r.interSettlement?.length > 0 ? 'contacts' : r.crossConflicts?.length > 0 ? 'conflicts' : 'ties';

  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="Relationships"
        accent={narrativeMode ? palette.ai : palette.gold}
      />

      <ChapterHeadline tone="gold">
        {headline}
      </ChapterHeadline>

      {/* ── The mounted state prose (the screen's ProseBlock positions) ── */}
      <StateProse stateProse={stateProse} tab="relationships" />

      {/* ── Neighbour network, or the one live neighbour where the record holds no list ── */}
      {neighbours.length > 0 && (
        <>
          <PartHead line={opens !== 'neighbours'}>{`Neighbours (${neighbours.length})`}</PartHead>
          {inKinds(byKindThenName(neighbours, relWord, neighbourName), relWord).map(({ row: n, kind, k }, i) => (
            <KindRow stood={chapter?.stood} key={`n-${i}`} of={`neighbours-${kind}`} k={k} kind={kind} wrap={(n.hooks || []).length > 6}>
              <Text style={NAME}>{neighbourName(n)}</Text>
              {n.description && <Text style={type.small}>{n.description}</Text>}
              {wordsOf(n.lastEvent) && <NamedLine name="Last event">{wordsOf(n.lastEvent)}</NamedLine>}
              {wordsOf(n.flavour) && <NamedLine name="Flavour"><Text style={{ fontStyle: 'italic' }}>{wordsOf(n.flavour)}</Text></NamedLine>}
              {(n.hooks || []).map(hookText).filter(Boolean).map((h, j) => <NamedLine key={`nh-${j}`} name="Plot hook">{h}</NamedLine>)}
            </KindRow>
          ))}
        </>
      )}

      {/* ── Emergent conditions ─────────────────────────────── */}
      {r.emergentConditions?.length > 0 && (
        <>
          <PartHead line={opens !== 'conditions'}>Emergent conditions</PartHead>
          {orderByName(r.emergentConditions, conditionName).map((c, i) => (
            <Row key={`ec-${i}`} first={i === 0} name={conditionName(c)}>{wordsOf(c.description)}</Row>
          ))}
        </>
      )}

      {/* ── Inter-settlement (shared figures/stories) ───────── */}
      {r.interSettlement?.length > 0 && (
        <>
          <PartHead line={opens !== 'contacts'}>{`Cross-settlement contacts (${r.interSettlement.length})`}</PartHead>
          {inKinds(byKindThenName(r.interSettlement, contactKind, contactName), contactKind).map(({ row: rel, kind, k }, i) => (
            <KindRow stood={chapter?.stood} key={`is-${i}`} of={`contacts-${kind}`} k={k} kind={kind}>
              <Text style={NAME}>{contactName(rel) || `Relationship ${i + 1}`}</Text>
              {rel.otherSettlement && <Text style={{ ...type.small, color: palette.muted }}>{`With: ${humanize(rel.otherSettlement)}`}</Text>}
              {wordsOf(rel.description) && <Text style={type.small}>{wordsOf(rel.description)}</Text>}
            </KindRow>
          ))}
        </>
      )}

      {/* ── Cross-settlement conflicts ──────────────────────── */}
      {r.crossConflicts?.length > 0 && (
        <>
          <PartHead line={opens !== 'conflicts'}>Cross-settlement conflicts</PartHead>
          {/* The parties print once: when the card's title IS "A against B", no "Sides:" line restates it (chair ruling 2026-10-30,
              the conflict card's one-fact law). */}
          {orderByName(r.crossConflicts, conflictName).map((c, i) => (
            <View key={`cc-${i}`} wrap={false} style={{ paddingVertical: 3, borderTop: i ? `0.5pt solid ${palette.border}` : 'none' }}>
              <Text style={NAME}>{conflictName(c) || `Conflict ${i + 1}`}</Text>
              {Array.isArray(c.parties) && c.title && <Text style={{ ...type.small, color: palette.muted }}><Text>Sides: </Text>{c.parties.map((p) => label(p) || humanize(String(p))).join(' · ')}</Text>}
              {wordsOf(c.description) && <Text style={type.small}>{wordsOf(c.description)}</Text>}
            </View>
          ))}
        </>
      )}

      {/* ── NPC relationships ──────────────────────────── */}
      {r.internal?.length > 0 && (
        <>
          <PartHead line={opens !== 'ties'}>{`NPC relationships (${r.internal.length})`}</PartHead>
          {/* VERIFIER F13 (X-2: a tie's tension is a FACT of the tie, not a hook) and N9: every tie
              prints, named by its pair and type rather than the "Link" fallback, with its tension
              line beside it, as the screen's tie card carries it. */}
          {inKinds(byKindThenName(r.internal, kindOf, tieName), kindOf).map(({ row: rel, kind, k }, i) => (
            <KindRow stood={chapter?.stood} key={`i-${i}`} of={`ties-${kind}`} k={k} kind={kind}>
              <TieHead rel={rel} titleOf={titleOf} />
              {(rel.description || tieTensionLine(rel)) && <Text style={type.small}>{rel.description ? churchLineShown(rel.description, settlement) : ''}{tieTensionLine(rel) ? <Text style={{ fontStyle: 'italic' }}>{`${rel.description ? ' ' : ''}${churchLineShown(tieTensionLine(rel), settlement)}`}</Text> : null}</Text>}
            </KindRow>
          ))}
        </>
      )}
    </PageChrome>
  );
}

// ── Sub-components ─────────────────────────────────────────────

/** The heading of one part of the chapter. */
const PartHead = ({ children, line = true }) => <Heading level={3} line={line}>{children}</Heading>;

const NAME = { ...type.body_em, fontSize: SIZE.lead };

/** A name in the left column, its words beside it. */
function Row({ name, first = false, children }) {
  return (
    <View wrap={false} style={{ flexDirection: 'row', paddingVertical: 2.6, borderTop: first ? 'none' : `0.5pt solid ${palette.border}` }}>
      <Text style={{ ...NAME, width: 150, paddingRight: 10 }}>{name}</Text>
      <Text style={{ ...type.body, flex: 1 }}>{children}</Text>
    </View>
  );
}

/** The words of a record's line, kept as words or in an entry of its own. @param {any} v @returns {string} */
const wordsOf = (v) => String((typeof v === 'string' ? v : v?.text || v?.description) || '');
const neighbourName = (n) => humanize(n.name || 'Neighbour');
const conditionName = (c) => humanize(c.label || c.name || c.type || 'Condition');
const contactKind = (rel) => (rel.relationshipType ? relWord({ type: rel.relationshipType }) : '');
const contactName = (rel) => humanize(rel.npcName || rel.title || rel.label || '');
const conflictName = (c) => humanize(c.title || (Array.isArray(c.parties) ? c.parties.join(' against ') : ''));

/** The rows of a list sorted by kind, each with its kind's word and its place in that kind. */
const inKinds = (list, kindWord) => list.map((row, i) => { const kind = kindWord(row); let k = 0; while (i - k > 0 && kindWord(list[i - k - 1]) === kind) k += 1; return { row, kind, k }; });

/** What binds a neighbour to this place, as it is printed. */
const relWord = ({ type: relType }) => (relType ? REL_LABELS[relType] || tokenCase(relType) : '');

/** As the page: by the kind printed, A to Z, then by name (LISTS 171). */
const byKindThenName = (list, groupOf, nameOf) => orderByGroup(list, { groupOf, nameOf }).flatMap((g) => g.members);

/** A tie's tension: the generator's sentence about what strains it (prose, never a scalar). */
function tieTensionLine(rel) {
  return typeof rel?.tension === 'string' ? rel.tension.trim() : '';
}

/** An internal tie's printed name: its two people and its type, else the record's own label. */
function tieName(rel) {
  if (rel?.npc1Name && rel?.npc2Name) {
    const kind = tieKindShown(rel.typeName || (rel.type ? humanize(rel.type) : ''));
    return `${rel.npc1Name} and ${rel.npc2Name}${kind ? ` · ${kind}` : ''}`;
  }
  return humanize(rel?.label || rel?.title || (rel?.from && rel?.to ? `${rel.from} and ${rel.to}` : 'Tie'));
}

/** What binds two people, as it is printed. */
const kindOf = (rel) => tieKindShown(rel.typeName || (rel.type ? humanize(rel.type) : ''));

/** A tie's head: the two people and who they are; what binds them stands in the margin. */
function TieHead({ rel, titleOf }) {
  const name = NAME;
  if (!(rel?.npc1Name && rel?.npc2Name)) return <Text style={name}>{tieName(rel)}</Text>;
  const one = (n) => <>{titleOf(n) ? `${n},` : n}{titleOf(n) ? <Text style={{ fontWeight: 400, fontSize: SIZE.register, color: palette.muted }}>{` ${titleOf(n)}`}</Text> : null}</>;
  return <Text style={name}>{one(rel.npc1Name)}<Text style={{ fontWeight: 400, color: palette.muted }}>{'  ·  '}</Text>{one(rel.npc2Name)}</Text>;
}

export default Relationships;
import { orderByGroup, orderByName } from '../../design/organic/lookOrder.js'; // LISTS 31: the print in the order of its page; at the end of the file, so no cited line moves
import { titleShownIn } from '../../domain/display/churchLinesElsewhere.js';
