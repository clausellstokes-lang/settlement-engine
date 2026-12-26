/**
 * TownRumors: THE CHAPTER OF THE TOWN'S OWN RUMORS (the owner's order of 2026-12-14, N-145 point 5 (a) and (c); PRINTED
 * MEASURE 1, the plan the chair signed, row P1 (b)).
 *
 * THE PRINT FOLLOWS THE PAGE IT PRINTS: the maker's Rumors & News tab (`components/new/tabs/RumorsTab.jsx :: TownRumors`)
 * heads its section "Rumors in <town>" and gives one card a rumor: the telling, where it is heard, and "Off the record"
 * holding its kind, what is so and the card (a kind or a card it has not, as a rumour in the maker's own words, is left out). This chapter prints the same, letter for letter, in the tab's order: the
 * head is the page's own label and no sentence of the app's stands in it (N-90). The rumors are handed by the CALLER
 * (`utils/generateSettlementPDF.js`) as plain strings, so the render worker carries no table of rumors. The maker's own
 * document alone: every variant that carries it declares `audience: 'owner'`.
 * @enforced-by tests/pdf/printedCardLinesAndRumors.test.jsx
 */
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import { PageChrome } from '../primitives/PageChrome.jsx';
import { ChapterBand } from '../primitives/Dense.jsx';
import { type, palette, SIZE } from '../theme.js';
import { safe } from '../lib/format.js';
import { OFF_THE_RECORD } from '../../copy/offTheRecord.js';

/**
 * @typedef {{ telling: string, heard: string, kind?: string, so?: string, card?: { tab: string, name: string } }} PrintedRumor what is so and the card
 *   stand in the maker's own document alone: a rumour of the players' PDF is its telling and where it is heard, and no more is handed
 * @param {{ settlement: any, narrativeMode?: boolean, rumors: ReadonlyArray<PrintedRumor> | null, head: string }} props
 */
export function TownRumors({ settlement, chapter = null, narrativeMode = false, rumors, head }) {
  const list = Array.isArray(rumors) ? rumors : [];
  if (!list.length) return null;
  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand chapter={chapter} title={head} accent={narrativeMode ? palette.ai : palette.gold} />
      {list.map((r, i) => <Rumor key={`rumor-${i}`} rumor={r} last={i === list.length - 1} />)}
    </PageChrome>
  );
}

/** On paper a person has no card but an entry: the page's one sentence that sends the reader there names it so. The maker's own rumours carry no kind and are never reworded. @param {string} so */
const onPaper = (so) => String(so || '').replace(/^(What .+ has to hide is) on their card\.$/, '$1 in their entry under NPCs.');

/** One rumor, as the tab's card holds it. HOOK-FREE. @param {{ rumor: PrintedRumor, last?: boolean }} props */
function Rumor({ rumor, last = false }) {
  return (
    <View wrap={false} style={{ paddingTop: 5, paddingBottom: 7, borderBottom: last ? 'none' : `0.5pt solid ${palette.border}` }}>
      <Text style={{ ...type.body_em, fontSize: SIZE.entry }}>{safe(rumor.telling)}</Text>
      <Text style={type.small}>{safe(rumor.heard)}</Text>
      {rumor.so ? <Text style={{ ...type.label_plain, fontSize: SIZE.small, marginTop: 4 }}>{OFF_THE_RECORD}</Text> : null}
      {rumor.so ? <Text style={type.small}>
        {rumor.kind ? <Text style={{ fontWeight: 700, color: palette.ink }}>{`${safe(rumor.kind)}.`}</Text> : null}
        {rumor.kind ? ` ${safe(onPaper(rumor.so))}` : safe(rumor.so)}
      </Text> : null}
      {rumor.card?.tab ? <Text style={{ ...type.small, color: palette.muted }}>{`${safe(rumor.card.tab)}: ${safe(rumor.card.name)}`}</Text> : null}
    </View>
  );
}

export default TownRumors;
