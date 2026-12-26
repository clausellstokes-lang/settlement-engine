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
import { ChapterBand, ChapterHeadline, RegisterHead } from '../primitives/Dense.jsx';
import { type, palette, SIZE } from '../theme.js';
import { humanize } from '../lib/format.js';
import { anchorTarget } from '../primitives/EntityRef.jsx';
import { orderByName } from '../../design/organic/lookOrder.js';
import { institutionHouseLabel, nameMarkPrinted } from '../../domain/display/institutionDisplayName.js';

const ROW = { ...type.small, lineHeight: 1.25 };
const WIDE = { name: 206, house: 120, power: 86, sex: 40 };
const HEADS = [['Name', { width: WIDE.name }], ['At', { width: WIDE.house }], ['Member of', { width: WIDE.power }], ['Sex', { width: WIDE.sex }], ['Page', { flex: 1, textAlign: 'right' }]];
function NPCRow({ npc, index, first = false, personPage = null }) {
  const house = npc.house ? nameMarkPrinted(institutionHouseLabel(npc.house)) : '';
  return (
    <View id={anchorTarget(index, npc.id)} wrap={false} style={{ flexDirection: 'row', paddingVertical: 1.35, borderTop: first ? 'none' : `0.5pt solid ${palette.border}` }}>
      <Text style={{ ...ROW, width: WIDE.name, paddingRight: 8 }}><Text style={{ fontWeight: 700, fontSize: SIZE.register, color: palette.ink }}>{npc.name || 'Unnamed'}</Text>{npc.title ? `, ${npc.title}` : ''}</Text>
      <Text style={{ ...ROW, width: WIDE.house, paddingRight: 8, color: palette.muted }}>{house}</Text>
      <Text style={{ ...ROW, width: WIDE.power, paddingRight: 6, color: palette.muted }}>{npc.factionLabel || ''}</Text>
      <Text style={{ ...ROW, width: WIDE.sex, color: palette.muted }}>{[npc.race && humanize(npc.race), npc.gender && humanize(npc.gender)].filter(Boolean).join(' · ')}</Text>
      <Text style={{ fontFamily: 'Lora', fontSize: SIZE.register, flex: 1, textAlign: 'right', color: palette.second }} render={() => `${personPage?.get(npc.id) || ''}`} />
    </View>
  );
}

export function NPCQuickRef({ settlement, chapter = null, narrativeMode, vm }) {
  const all = (vm?.npcs?.sorted || []).map((n) => { const t = titleShownIn(n?.title, settlement, n?.gender); return t === n?.title ? n : { ...n, title: t }; }); // SOUTH ASIAN BUILD 1, U1: the title in the culture's words
  const index = vm?.entityIndex; // Phase-D id»card resolver

  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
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

      {/* the page of each person's own entry is told as the document is laid out (chapter.personPage) */}
      {all.length > 0 && (
        <View><RegisterHead cells={HEADS} />{orderByName(all, (n) => n.name || '').map((npc, i) => <NPCRow key={i} first={i === 0} npc={npc} index={index} personPage={chapter?.personPage} />)}</View>
      )}
    </PageChrome>
  );
}

export default NPCQuickRef;
