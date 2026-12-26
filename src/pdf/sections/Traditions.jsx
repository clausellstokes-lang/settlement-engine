/**
 * Traditions: the page of that name as the maker's own dossier shows it, ONE PAGE FOR EVERY CASE (2026-12-26): a town of
 * the live world, a founding preview, a maker's own rites. Its rows are composed by the caller
 * (`lib/printedPages.js :: printedTraditionsOf`, whose `PrintedTradition` says their shape); nothing is read here but
 * `page` and the quotes. This chapter used to read the record itself and left a founding preview out.
 *
 * A row is a rite: its name; what it is kept with and when; its description; its card's one quote; who keeps it and how it
 * was last held; what has changed in it. What a rite does not have leaves its line out, never a dash: a maker's own rite
 * has no week, no keeper and no outcome.
 *
 * The motif is printed in WORDS, never as the site's sign: no embedded face holds those signs.
 */
import { View } from '@react-pdf/renderer'; import { Text } from '../primitives/PrintText.jsx';
import CardVoice from '../primitives/CardVoice.jsx';
import { PageChrome } from '../primitives/PageChrome.jsx';
import { ChapterBand, ChapterHeadline } from '../primitives/Dense.jsx';
import { type, palette } from '../theme.js';

/** One rite, a hairline under it but for the last. @param {{ rite: import('../../lib/printedPages.js').PrintedTradition, voices: any, first: boolean, last: boolean }} props */
export function Rite({ rite, voices, first, last }) {
  const kept = [rite.keptBy && `Kept by: ${rite.keptBy}`, rite.lastHeld && `Last held: ${rite.lastHeld}`].filter(Boolean).join(' · ');
  const when = [rite.word, rite.when].filter(Boolean).join(' · ');
  return (
    <View wrap={false} style={{ paddingTop: first ? 2 : 9, paddingBottom: 10, borderBottom: last ? 'none' : `0.5pt solid ${palette.border}` }}>
      <Text style={{ ...type.sub, marginBottom: 2 }}>{rite.name}</Text>
      {when ? <Text style={{ ...type.small, color: palette.muted, marginBottom: 3 }}>{when}</Text> : null}
      {rite.text ? <Text style={type.body}>{rite.text}</Text> : null}
      <CardVoice quotes={voices} kind="tradition" id={rite.card} />
      {kept ? <Text style={{ ...type.small, marginTop: 3 }}>{kept}</Text> : null}
      {rite.provenance ? <Text style={{ ...type.small, fontStyle: 'italic', color: palette.muted, marginTop: 1 }}>{rite.provenance}</Text> : null}
    </View>
  );
}

/**
 * @param {{ settlement?: any, chapter?: any, narrativeMode?: boolean, page?: Array<import('../../lib/printedPages.js').PrintedTradition> | null, voices?: any }} props
 */
export function Traditions({ settlement, chapter = null, narrativeMode, page = null, voices = null }) {
  if (!Array.isArray(page)) return null;
  const lit = Array.isArray(settlement?.traditions) && settlement.traditions.length > 0;
  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand chapter={chapter} title="Traditions" />
      {lit && page.length > 0 && <ChapterHeadline>The traditions this settlement keeps, its founding rite included.</ChapterHeadline>}
      {page.length === 0 && <Text style={{ ...type.body, fontStyle: 'italic' }}>No traditions recorded.</Text>}
      {page.map((rite, i) => <Rite key={i} rite={rite} voices={voices} first={i === 0} last={i === page.length - 1} />)}
    </PageChrome>
  );
}

export default Traditions;
