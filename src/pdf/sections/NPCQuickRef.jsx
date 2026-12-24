/**
 * NPCQuickRef — chapter 03. The "look it up fast" page.
 *
 * Every named NPC in the settlement, listed in a compressed two-column table
 * with name / title / power (RANKS A: no age, and no number of influence). When a player asks "who's the priest at
 * the temple?" the DM can scan one page rather than flipping through detailed
 * sheets. The full-sheet treatment lives in the Notable NPCs chapter.
 *
 * Editable: nothing — this page is a stable index. Edits live on the detailed
 * sheets in chapter 13.
 */
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx'; import { titleShownIn } from '../../domain/display/churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1
import { PageChrome } from '../primitives/PageChrome.jsx';
import { ChapterBand, ChapterHeadline } from '../primitives/Dense.jsx';
import { type, palette, pt } from '../theme.js';
import { humanize } from '../lib/format.js';
import { EntityRef, anchorTarget } from '../primitives/EntityRef.jsx';

function NPCRow({ npc, index }) {
  // Phase-D: each row is the anchor TARGET for this NPC; the faction cell links
  // to the faction card when the affiliation resolves in-doc.
  const anchor = anchorTarget(index, npc.id);
  const factionLinks = !!(index && npc.factionLink && index.resolve?.(npc.factionLink));
  return (
    <View
      id={anchor}
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingVertical: 3,
        borderBottom: `0.3pt solid ${palette.border}`,
      }}
      wrap={false}
    >
      <View style={{ flex: 1.4, paddingRight: 4 }}>
        <Text style={{ ...type.body_em, color: palette.ink, fontSize: pt['9.5'] }}>
          {npc.name || 'Unnamed'}
        </Text>
        {npc.title && (
          <Text style={{ ...type.italic, color: palette.muted, fontSize: pt['8'] }}>
            {npc.title}
          </Text>
        )}
      </View>
      <View style={{ flex: 1, paddingRight: 4 }}>
        {npc.factionLabel && (
          <Text style={{ ...type.caption, color: palette.cool, fontSize: pt['7.5'] }}>
            {factionLinks
              ? <EntityRef id={npc.factionLink} index={index} type="faction" fallback={npc.factionLabel} />
              : npc.factionLabel}
          </Text>
        )}
        {(npc.race || npc.gender) && (
          <Text style={{ ...type.caption, color: palette.muted, fontSize: pt['7.5'] }}>
            {[npc.race && humanize(npc.race), npc.gender && humanize(npc.gender)]
              .filter(Boolean).join(' · ')}
          </Text>
        )}
      </View>
    </View>
  );
}

/** The two words over one column of the table (row 1550): each column of the page has its own. */
function ColumnHead() {
  const word = { ...type.label_plain, color: palette.gold, fontSize: pt['7'] };
  return (
    <View style={{ flexDirection: 'row', paddingVertical: 3, borderBottom: `1pt solid ${palette.gold}`, marginBottom: 4 }} wrap={false}>
      <View style={{ flex: 1.4 }}><Text style={word}>Name</Text></View>
      <View style={{ flex: 1 }}><Text style={word}>Member of</Text></View>
    </View>
  );
}

export function NPCQuickRef({ settlement, chapter = null, narrativeMode, vm }) {
  const all = (vm?.npcs?.sorted || []).map((n) => { const t = titleShownIn(n?.title, settlement, n?.gender); return t === n?.title ? n : { ...n, title: t }; }); // SOUTH ASIAN BUILD 1, U1: the title in the culture's words
  const index = vm?.entityIndex; // Phase-D id»card resolver
  // Two columns side-by-side, balanced
  const half = Math.ceil(all.length / 2);
  const left = all.slice(0, half);
  const right = all.slice(half);

  return (
    <PageChrome settlement={settlement} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="NPC quick reference"
        accent={narrativeMode ? palette.ai : palette.gold}
      />

      <ChapterHeadline tone="gold">
        The most influential have a full entry under NPCs.
      </ChapterHeadline>

      {all.length === 0 && (
        <Text style={{ ...type.body, color: palette.muted, fontStyle: 'italic' }}>
          No NPCs recorded.
        </Text>
      )}

      {/* ── Two-column listing ────────────────────────────────── */}
      {all.length > 0 && (
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <ColumnHead />
            {left.map((npc, i) => (
              <NPCRow key={`l-${i}`} npc={npc} index={index} />
            ))}
          </View>
          <View style={{ flex: 1 }}>
            {right.length > 0 && <ColumnHead />}
            {right.map((npc, i) => (
              <NPCRow key={`r-${i}`} npc={npc} index={index} />
            ))}
          </View>
        </View>
      )}
    </PageChrome>
  );
}

export default NPCQuickRef;
