/**
 * NPCQuickRef — chapter 03. The "look it up fast" page.
 *
 * Every named NPC in the settlement, A to Z in one register: name and title, their house, their power, race and sex, and the sheet
 * their own entry stands on (RANKS A: no age, and no number of influence). When a player asks "who's the priest at
 * the temple?" the DM can scan one page rather than flipping through detailed
 * sheets. The full-sheet treatment lives in the Notable NPCs chapter.
 *
 * Editable: nothing — this page is a stable index. Edits live on the detailed
 * sheets in chapter 13.
 */
import { View, Link } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx'; import { houseNameShownIn, titleShownIn } from '../../domain/display/churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1
import { PageChrome, Again } from '../primitives/PageChrome.jsx';
import { ChapterBand, ChapterHeadline, RegisterHead } from '../primitives/Dense.jsx';
import { type, palette, SIZE } from '../theme.js';
import { humanize } from '../lib/format.js';
import { EntityRef, anchorTarget } from '../primitives/EntityRef.jsx';
import { orderByName } from '../../design/organic/lookOrder.js';
import { nameMarkPrinted } from '../../domain/display/institutionDisplayName.js';

const ROW = { ...type.small, lineHeight: 1.25 };
const WIDE = { name: { flex: 1, paddingRight: 8 }, house: { width: 118, paddingRight: 8 }, power: { width: 82, paddingRight: 6 }, folk: { width: 82, paddingRight: 4 }, page: { width: 26, textAlign: 'right' } };
/** @type {Array<[string, any]>} */
const HEADS = [['Name', WIDE.name], ['At', WIDE.house], ['Member of', WIDE.power], ['Race, sex', WIDE.folk], ['Page', WIDE.page]];
/** The heads over the rows: where no person has a race the column says what it holds. @param {any[]} people @returns {Array<[string, any]>} */
const headsFor = (people) => (people.some((n) => n.race) ? HEADS : HEADS.map(([name, style]) => [name === 'Race, sex' ? 'Sex' : name, style]));
/** One person's row: who, where, under which power, and the sheet their own entry stands on. The name leads to that entry. */
function NPCRow({ npc, k, index, heads = HEADS, chapter = null }) {
  const page = { fontFamily: 'Lora', fontSize: SIZE.register, color: palette.second }; // told by `render`: no lineHeight, which the renderer would multiply at every relayout
  const anchor = anchorTarget(index, npc.id);
  const name = <Text style={ROW}><Text style={{ fontWeight: 700, fontSize: SIZE.register, color: palette.ink }}>{npc.name || 'Unnamed'}</Text>{npc.title ? `, ${npc.title}` : ''}</Text>;
  return (
    <View wrap={false}>
      <Again stood={chapter?.stood} of="quick" k={k}><RegisterHead cells={heads} /></Again>
      <View style={{ flexDirection: 'row', paddingVertical: 1.35, borderTop: k ? `0.5pt solid ${palette.border}` : 'none' }}>
        <View style={WIDE.name}>{anchor ? <Link src={`#${anchor}`} style={{ textDecoration: 'none' }}>{name}</Link> : name}</View>
        <Text style={{ ...ROW, ...WIDE.house, color: palette.muted }}>{npc.house || ''}</Text>
        <Text style={{ ...ROW, ...WIDE.power, color: palette.muted }}>{npc.factionLabel ? <EntityRef id={npc.factionLink} index={index} type="faction" fallback={npc.factionLabel} style={{ color: palette.muted, fontWeight: 400 }} /> : ''}</Text>
        <Text style={{ ...ROW, ...WIDE.folk, color: palette.muted }}>{[npc.race && humanize(npc.race), npc.gender && humanize(npc.gender)].filter(Boolean).join(' · ')}</Text>
        <Text style={{ ...page, ...WIDE.page }} render={() => `${chapter?.personPage?.get(npc.id) || ''}`} />
      </View>
    </View>
  );
}

export function NPCQuickRef({ settlement, chapter = null, narrativeMode, vm }) {
  const all = (vm?.npcs?.sorted || []).map((n) => { const t = titleShownIn(n?.title, settlement, n?.gender); return { ...n, title: t, house: n?.house ? nameMarkPrinted(houseNameShownIn(n.house, settlement)) : '' }; }); // SOUTH ASIAN BUILD 1, U1: the title in the culture's words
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
        <View><RegisterHead cells={headsFor(all)} />{orderByName(all, (n) => n.name || '').map((npc, i) => <NPCRow key={i} k={i} heads={headsFor(all)} npc={npc} index={index} chapter={chapter} />)}</View>
      )}
    </PageChrome>
  );
}

export default NPCQuickRef;
