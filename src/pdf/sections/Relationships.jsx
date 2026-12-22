/**
 * Relationships — chapter 12. Prominent relationship banner, neighbour
 * network with per-link plot hooks / lastEvent / flavour, inter-settlement
 * shared figures, cross-settlement conflicts, internal alliances, emergent
 * conditions, and cross-faction notes.
 *
 * Editable fields:
 *   - relationships.prominent.note
 *   - relationships.neighbour.<i>.description
 *   - relationships.neighbour.<i>.lastEvent
 *   - relationships.neighbour.<i>.flavour
 *   - relationships.neighbour.<i>.hook.<j>
 *   - relationships.cross.<i>.description
 *   - relationships.shared.<i>.description
 */
import { View, Text } from '@react-pdf/renderer'; import { churchLineShown } from '../../domain/display/churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1
import { PageChrome } from '../primitives/PageChrome.jsx';
import {
  ChapterBand, ChapterHeadline, HairRule,
} from '../primitives/Dense.jsx';
import { relationshipsHeadline } from '../lib/headlines.js';
import { Callout } from '../primitives/Callout.jsx';
import { EditableText, EditableProse } from '../primitives/Editable.jsx';
import { type, palette, space, pt, swatch } from '../theme.js';
import { relColor } from '../../domain/display/relationshipColors.js';
import {
  label, hookText, humanize, prominentPair, prominentType, prominentProse,
} from '../lib/format.js';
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

export function Relationships({ settlement, narrativeMode, vm, stateProse }) {
  const r = vm.relationships;
  const hasAny =
    r.neighbours?.length > 0 ||
    r.interSettlement?.length > 0 ||
    r.crossConflicts?.length > 0 ||
    r.internal?.length > 0 ||
    r.emergentConditions?.length > 0 ||
    !!r.prominentRelationship ||
    !!r.neighborSingle;

  return (
    <PageChrome settlement={settlement} narrativeMode={narrativeMode}>
      <ChapterBand
        eyebrow="14"
        title="Relationships"
        accent={narrativeMode ? palette.ai : palette.gold}
        sub={r.neighbours?.length ? `${r.neighbours.length} neighbour${r.neighbours.length === 1 ? '' : 's'}` : null}
      />

      <ChapterHeadline tone="gold">
        {relationshipsHeadline({ all: r.neighbours || [] })}
      </ChapterHeadline>

      {/* ── The mounted state prose (the screen's ProseBlock positions) ── */}
      <StateProse stateProse={stateProse} tab="relationships" />

      {!hasAny && (
        <Text style={{ ...type.body, color: palette.muted, fontStyle: 'italic' }}>
          No relationships recorded.
        </Text>
      )}

      {/* ── Prominent relationship banner ────────────────────── */}
      {r.prominentRelationship && (
        <Callout
          tone="cool"
          kicker="PROMINENT RELATIONSHIP"
          title={`${prominentPair(r.prominentRelationship) || 'Notable pair'} · ${prominentType(r.prominentRelationship) || 'Linked'}`}
        >
          {/* ⛔ THE KEEP-ON RULE (STYLE-0 §3; STYLE-RULINGS-2 B4, 2026-11-09): the tie's line prints once
              in this chapter, on its own row under NPC relationships; the banner keeps the pair
              and the tie's label, and its note field opens empty. tests/pdf/restoredSubsections.test.js (B4) */}
          <EditableProse
            name="relationships.prominent.note"
            defaultValue={prominentLineElsewhere(r) ? '' : prominentProse(r.prominentRelationship)}
            lines={2}
            style={{ ...type.body, fontSize: pt['9.5'] }}
          />
        </Callout>
      )}

      {/* ── Neighbour network ───────────────────────────────── */}
      {r.neighbours?.length > 0 && (
        <View style={{ marginBottom: space.sm }}>
          <Text style={{ ...type.label_plain, color: palette.gold, fontSize: pt['8'], marginBottom: 3 }}>
            Neighbours ({r.neighbours.length})
          </Text>
          {byKindThenName(r.neighbours, relWord, (n) => humanize(n.name || 'Neighbour')).map((n, i) => (
            <NeighbourCard key={`n-${i}`} n={n} idx={i} />
          ))}
        </View>
      )}

      {/* ── Single live neighbour fallback ──────────────────── */}
      {!r.neighbours?.length && r.neighborSingle && (
        <View style={{ marginBottom: space.sm }}>
          <Text style={{ ...type.label_plain, color: palette.gold, fontSize: pt['8'], marginBottom: 3 }}>
            Generated neighbour
          </Text>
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
          <HairRule />
          <Text style={{ ...type.label_plain, color: palette.ai, fontSize: pt['8'], marginBottom: 3 }}>
            Emergent conditions
          </Text>
          {orderByName(r.emergentConditions, (c) => humanize(c.label || c.name || c.type || 'Condition')).map((c, i) => (
            <View
              key={`ec-${i}`}
              style={{
                flexDirection: 'row',
                marginBottom: 2,
                padding: 4,
                backgroundColor: swatch['#F5F0FF'],
                borderLeft: `2pt solid ${palette.ai}`,
                borderRadius: 1,
              }}
              wrap={false}
            >
              <Text style={{ color: palette.ai, marginRight: 4, fontSize: pt['9'] }}>»</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ ...type.body, fontSize: pt['9'] }}>
                  <Text style={{ ...type.body_em, color: palette.ai }}>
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
          <HairRule />
          <Text style={{ ...type.label_plain, color: palette.cool, fontSize: pt['8'], marginBottom: 3 }}>
            Shared figures & stories
          </Text>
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
          <HairRule />
          <Text style={{ ...type.label_plain, color: palette.bad, fontSize: pt['8'], marginBottom: 3 }}>
            Cross-settlement conflicts
          </Text>
          {orderByName(r.crossConflicts, (c) => humanize(c.title || (Array.isArray(c.parties) ? c.parties.join(' vs ') : ''))).map((c, i) => (
            <View
              key={`cc-${i}`}
              style={{
                marginBottom: 4,
                padding: 5,
                border: `0.4pt solid ${palette.border}`,
                borderLeft: `2pt solid ${palette.bad}`,
                borderRadius: 2,
                backgroundColor: palette.card,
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
          <HairRule />
          <Text style={{ ...type.label_plain, color: palette.muted, fontSize: pt['8'], marginBottom: 3 }}>
            NPC relationships
          </Text>
          {/* VERIFIER F13 (X-2: a tie's tension is a FACT of the tie, not a hook) and N9: every tie
              prints, named by its pair and type rather than the "Link" fallback, with its tension
              line beside it, as the screen's tie card carries it. */}
          {byKindThenName(r.internal, (rel) => rel.typeName || (rel.type ? humanize(rel.type) : ''), tieName).map((rel, i) => (
            <View key={`i-${i}`} style={{ flexDirection: 'row', marginBottom: 2 }} wrap={false}>
              <Text style={{ color: palette.cool, marginRight: 4, fontSize: pt['9'] }}>•</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ ...type.body, fontSize: pt['9'] }}>
                  <Text style={{ ...type.body_em, color: palette.ink }}>
                    {tieName(rel)}
                  </Text>
                  {rel.description ? `  ${churchLineShown(rel.description, settlement)}` : ''}
                </Text>
                {tieTensionLine(rel) ? (
                  <Text style={{ ...type.caption, color: palette.warn, fontSize: pt['8.5'], fontStyle: 'italic', marginTop: 1 }}>
                    {churchLineShown(tieTensionLine(rel), settlement)}
                  </Text>
                ) : null}
              </View>
            </View>
          ))}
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

/** True when the prominent tie's line is printed on an NPC relationships row of this chapter. */
function prominentLineElsewhere(r) {
  const line = prominentProse(r?.prominentRelationship);
  return !!line && (r?.internal || []).some((rel) => tieTensionLine(rel) === line || (rel?.description || '').trim() === line);
}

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

function NeighbourCard({ n, idx }) {
  const color = relColor(n.type);
  return (
    <View
      style={{
        marginBottom: 4,
        padding: 5,
        border: `0.4pt solid ${palette.border}`,
        borderLeft: `2pt solid ${color}`,
        borderRadius: 2,
        backgroundColor: palette.card,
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
  const color = relType === 'trade_partner' ? palette.ink : relColor(relType); // no word in green
  return (
    <View
      style={{
        backgroundColor: relType === 'trade_partner' ? 'transparent' : hexWithAlpha(color, 0.12),
        paddingHorizontal: 5,
        paddingVertical: 1.5,
        borderRadius: 2,
        alignSelf: 'flex-start',
      }}
    >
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

function hexWithAlpha(hex, alpha) {
  const a = Math.round(alpha * 255).toString(16).padStart(2, '0');
  return `${hex}${a}`;
}

export default Relationships;
import { orderByGroup, orderByName } from '../../design/organic/lookOrder.js'; // LISTS 31: the print in the order of its page; at the end of the file, so no cited line moves
