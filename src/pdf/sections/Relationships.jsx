/**
 * Relationships — chapter 12. Neighbour
 * network with per-link plot hooks / lastEvent / flavour, inter-settlement
 * shared figures, cross-settlement conflicts, internal alliances, emergent
 * conditions, and cross-faction notes.
 *
 * Editable fields:
 *   - relationships.neighbour.<i>.description
 *   - relationships.neighbour.<i>.lastEvent
 *   - relationships.neighbour.<i>.flavour
 *   - relationships.neighbour.<i>.hook.<j>
 *   - relationships.cross.<i>.description
 *   - relationships.shared.<i>.description
 */
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx'; import { churchLineShown } from '../../domain/display/churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1
import { PageChrome, movedOn } from '../primitives/PageChrome.jsx'; import { GroupHead } from '../primitives/Heading.jsx';
import {
  ChapterBand, ChapterHeadline, HairRule,
} from '../primitives/Dense.jsx';
import { relationshipsHeadline } from '../lib/headlines.js';
import { EditableText } from '../primitives/Editable.jsx';
import { type, palette, space, pt, SIZE } from '../theme.js';
import { relColor } from '../../domain/display/relationshipColors.js';
import { label, hookText, humanize } from '../lib/format.js';
import { tokenCase } from '../../domain/display/labelCase.js';
import { tieKindShown } from '../../domain/relationships/cardTies.js';
import { StateProse } from '../primitives/StateProse.jsx';

// RUNG 3 — the relationship's STATUS VALUE, rendered in a tinted pill where colour and
// weight already carry the meaning. Title case descends to sentence case with the ladder.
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

export function Relationships({ settlement, chapter = null, narrativeMode, vm, stateProse }) {
  const r = vm.relationships;
  if (!relationshipsHold(r)) return null;
  const titles = new Map((vm.npcs?.sorted || []).map((n) => [n.name, titleShownIn(n.title, settlement, n.gender)]));
  const titleOf = (n) => titles.get(n) || '';

  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="Relationships"
        accent={narrativeMode ? palette.ai : palette.gold}
      />

      <ChapterHeadline tone="gold">
        {relationshipsHeadline({ all: r.neighbours || [] })}
      </ChapterHeadline>

      {/* ── The mounted state prose (the screen's ProseBlock positions) ── */}
      <StateProse stateProse={stateProse} tab="relationships" />

      {/* ── Neighbour network ───────────────────────────────── */}
      {r.neighbours?.length > 0 && (
        <View style={{ marginBottom: space.sm }}>
          <GroupHead>
            <Text style={{ ...type.label_plain, color: palette.gold, fontSize: pt['8'], marginBottom: 3 }}>
              {`Neighbours (${r.neighbours.length})`}
            </Text>
          </GroupHead>
          {byKindThenName(r.neighbours, relWord, (n) => humanize(n.name || 'Neighbour')).map((n, i) => (
            <NeighbourCard key={`n-${i}`} n={n} idx={i} />
          ))}
        </View>
      )}

      {/* ── Single live neighbour fallback ──────────────────── */}
      {!r.neighbours?.length && r.neighborSingle && (
        <View style={{ marginBottom: space.sm }}>
          <GroupHead>
            <Text style={{ ...type.label_plain, color: palette.gold, fontSize: pt['8'], marginBottom: 3 }}>
              Neighbours (1)
            </Text>
          </GroupHead>
          <NeighbourCard
            n={{
              name: r.neighborSingle.neighbourName || r.neighborSingle.name,
              type: r.neighborSingle.relationshipType,
              description: r.neighborSingle.description,
              hooks: r.neighborSingle.plotHooks || [],
              lastEvent: r.neighborSingle.lastEvent,
              flavour: r.neighborSingle.flavour || r.neighborSingle.flavor,
            }}
            idx={0}
          />
        </View>
      )}

      {/* ── Emergent conditions ─────────────────────────────── */}
      {r.emergentConditions?.length > 0 && (
        <View style={{ marginBottom: space.sm }}>
          <GroupHead>
            <HairRule />
            <Text style={{ ...type.label_plain, color: palette.second, fontSize: pt['8'], marginBottom: 3 }}>
              Emergent conditions
            </Text>
          </GroupHead>
          {orderByName(r.emergentConditions, (c) => humanize(c.label || c.name || c.type || 'Condition')).map((c, i) => (
            <View
              key={`ec-${i}`}
              style={{
                flexDirection: 'row',
                marginBottom: 2,
              }}
              wrap={false}
            >
              <Text style={{ color: palette.second, marginRight: 4, fontSize: pt['9'] }}>»</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ ...type.body, fontSize: pt['9'] }}>
                  <Text style={{ ...type.body_em, color: palette.second }}>
                    {humanize(c.label || c.name || c.type || 'Condition')}
                  </Text>
                  {c.description ? `  ${c.description}` : ''}
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* ── Inter-settlement (shared figures/stories) ───────── */}
      {r.interSettlement?.length > 0 && (
        <View style={{ marginBottom: space.sm }}>
          <GroupHead>
            <HairRule />
            <Text style={{ ...type.label_plain, color: palette.cool, fontSize: pt['8'], marginBottom: 3 }}>
              {`Cross-settlement contacts (${r.interSettlement.length})`}
            </Text>
          </GroupHead>
          {byKindThenName(r.interSettlement, (rel) => (rel.relationshipType ? relWord({ type: rel.relationshipType }) : ''), (rel) => humanize(rel.npcName || rel.title || rel.label || '')).map((rel, i) => (
            <View
              key={`is-${i}`}
              style={{
                paddingVertical: 3,
                borderBottom: i < r.interSettlement.length - 1 ? `0.3pt solid ${palette.border}` : undefined,
              }}
              wrap={false}
            >
              <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 1 }}>
                <Text style={{ ...type.body_em, color: palette.ink, fontSize: pt['9.5'], flex: 1 }}>
                  {humanize(rel.npcName || rel.title || rel.label || `Relationship ${i + 1}`)}
                </Text>
                {rel.relationshipType && <RelPill type={rel.relationshipType} />}
              </View>
              {rel.otherSettlement && (
                <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['8'] }}>
                  With: {humanize(rel.otherSettlement)}
                </Text>
              )}
              <EditableText
                name={`relationships.shared.${i}.description`}
                defaultValue={rel.description || ''}
                style={{ ...type.body, fontSize: pt['9'] }}
              />
            </View>
          ))}
        </View>
      )}

      {/* ── Cross-settlement conflicts ──────────────────────── */}
      {r.crossConflicts?.length > 0 && (
        <View style={{ marginBottom: space.sm }}>
          <GroupHead>
            <HairRule />
            <Text style={{ ...type.label_plain, color: palette.bad, fontSize: pt['8'], marginBottom: 3 }}>
              Cross-settlement conflicts
            </Text>
          </GroupHead>
          {orderByName(r.crossConflicts, (c) => humanize(c.title || (Array.isArray(c.parties) ? c.parties.join(' against ') : ''))).map((c, i) => (
            <View
              key={`cc-${i}`}
              style={{
                marginBottom: 4,
                paddingBottom: 3,
                borderBottom: `0.3pt solid ${palette.border}`,
              }}
              wrap={false}
            >
              <Text style={{ ...type.body_em, color: palette.bad, fontSize: pt['10'] }}>
                {humanize(c.title || (Array.isArray(c.parties) ? c.parties.join(' against ') : `Conflict ${i + 1}`))}
              </Text>
              {/* The parties print once: when the card's title IS "A against B", the "Sides:" line
                  restated it (chair ruling 2026-10-30, the conflict card's one-fact law). */}
              {Array.isArray(c.parties) && c.title && (
                <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['8'], marginTop: 1 }}>
                  Sides: {c.parties.map(p => label(p) || humanize(String(p))).join(' · ')}
                </Text>
              )}
              <EditableText
                name={`relationships.cross.${i}.description`}
                defaultValue={c.description || ''}
                style={{ ...type.body, fontSize: pt['9'] }}
              />
            </View>
          ))}
        </View>
      )}

      {/* ── NPC relationships ──────────────────────────── */}
      {r.internal?.length > 0 && (
        <View>
          <GroupHead>
            <Text style={{ ...type.sub, marginTop: 4, marginBottom: 3 }}>{`NPC relationships (${r.internal.length})`}</Text>
          </GroupHead>
          {/* VERIFIER F13 (X-2: a tie's tension is a FACT of the tie, not a hook) and N9: every tie
              prints, named by its pair and type rather than the "Link" fallback, with its tension
              line beside it, as the screen's tie card carries it. */}
          {byKindThenName(r.internal, kindOf, tieName).map((rel, i, list) => {
            const kind = kindOf(rel); const first = i === 0 || kindOf(list[i - 1]) !== kind; const at = list.slice(0, i).filter((x) => kindOf(x) === kind).length;
            return (
              <View key={`i-${i}`} wrap={false} style={{ flexDirection: 'row', borderTop: first ? `0.75pt solid ${palette.ink}` : 'none' }}>
                <Text style={{ ...type.label, width: 104, paddingRight: 10, paddingTop: 5, letterSpacing: 0.6 }} render={({ pageNumber }) => (movedOn(chapter?.stood, `ties-${kind}`, at, pageNumber) || first ? kind : '')} />
                <View style={{ flex: 1, paddingTop: 2.8, paddingBottom: 3.4, borderTop: first ? 'none' : `0.5pt solid ${palette.border}` }}>
                  <TieHead rel={rel} titleOf={titleOf} />
                  <Text style={type.small}>{rel.description ? churchLineShown(rel.description, settlement) : ''}{tieTensionLine(rel) ? <Text style={{ fontStyle: 'italic' }}>{`${rel.description ? ' ' : ''}${churchLineShown(tieTensionLine(rel), settlement)}`}</Text> : null}</Text>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </PageChrome>
  );
}

// ── Sub-components ─────────────────────────────────────────────

/** A tie's kind as its pill prints it. */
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
  const name = { ...type.body_em, fontSize: SIZE.lead };
  if (!(rel?.npc1Name && rel?.npc2Name)) return <Text style={name}>{tieName(rel)}</Text>;
  const one = (n) => <>{n}{titleOf(n) ? <Text style={{ fontWeight: 400, fontSize: SIZE.register, color: palette.muted }}>{`, ${titleOf(n)}`}</Text> : null}</>;
  return <Text style={name}>{one(rel.npc1Name)}<Text style={{ fontWeight: 400, color: palette.muted }}>{'  ·  '}</Text>{one(rel.npc2Name)}</Text>;
}

function NeighbourCard({ n, idx }) {
  return (
    <View
      style={{
        marginBottom: 4,
        paddingBottom: 3,
        borderBottom: `0.3pt solid ${palette.border}`,
      }}
      wrap={false}
    >
      <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 2 }}>
        <Text style={{ ...type.body_em, color: palette.ink, fontSize: pt['10'], flex: 1 }}>
          {humanize(n.name || 'Neighbour')}
        </Text>
        <RelPill type={n.type} />
      </View>
      {n.description && (
        <EditableText
          name={`relationships.neighbour.${idx}.description`}
          defaultValue={n.description}
          style={{ ...type.body, fontSize: pt['9'] }}
        />
      )}
      {n.lastEvent && (
        <View style={{ marginTop: 2 }}>
          <Text style={{ ...type.label_plain, fontSize: pt['7'], color: palette.muted, marginBottom: 1 }}>
            Last event
          </Text>
          <EditableText
            name={`relationships.neighbour.${idx}.lastEvent`}
            defaultValue={typeof n.lastEvent === 'string' ? n.lastEvent : (n.lastEvent?.text || n.lastEvent?.description || '')}
            style={{ ...type.body, fontSize: pt['8.5'], color: palette.second }}
          />
        </View>
      )}
      {n.flavour && (
        <View style={{ marginTop: 2 }}>
          <Text style={{ ...type.label_plain, fontSize: pt['7'], color: palette.muted, marginBottom: 1 }}>
            Flavour
          </Text>
          <EditableText
            name={`relationships.neighbour.${idx}.flavour`}
            defaultValue={n.flavour}
            style={{ ...type.italic, fontSize: pt['8.5'], color: palette.second }}
          />
        </View>
      )}
      {n.hooks?.length > 0 && (
        <View style={{ marginTop: 3 }}>
          <Text style={{ ...type.label_plain, fontSize: pt['7'], color: palette.muted, marginBottom: 1 }}>
            Plot hooks
          </Text>
          {n.hooks.map((h, j) => (
            <View key={`nh-${idx}-${j}`} style={{ flexDirection: 'row', marginBottom: 1 }}>
              <Text style={{ color: palette.gold, marginRight: 4, fontSize: pt['8'] }}>•</Text>
              <View style={{ flex: 1 }}>
                <EditableText
                  name={`relationships.neighbour.${idx}.hook.${j}`}
                  defaultValue={hookText(h)}
                  style={{ ...type.body, fontSize: pt['8.5'] }}
                />
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

function RelPill({ type: relType }) {
  if (!relType) return null;
  // tokenCase, not cap(): cap() keeps the underscore, so an unlisted engine type printed
  // 'Vassal_extraction' on the page. The dead `_relLabel` twin of this line is deleted.
  const labelStr = relWord({ type: relType });
  const color = relInk(relType);
  return (
    <View style={{ alignSelf: 'flex-start' }}>
      <Text
        style={{
          fontFamily: 'Nunito',
          fontSize: pt['7.5'],
          fontWeight: 700,
          letterSpacing: 0.15,
          color,
        }}
      >
        {labelStr}
      </Text>
    </View>
  );
}

/** A tie's ink: its kind's colour, but the brown of the words beside it where that colour is green (row 1473). */
function relInk(relType) {
  const color = relColor(relType);
  return color === relColor('trade_partner') ? palette.second : color;
}

export default Relationships;
import { orderByGroup, orderByName } from '../../design/organic/lookOrder.js'; // LISTS 31: the print in the order of its page; at the end of the file, so no cited line moves
import { titleShownIn } from '../../domain/display/churchLinesElsewhere.js';
