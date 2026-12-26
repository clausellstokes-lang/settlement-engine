/**
 * SystemStateSnapshot: the printed chapter Foundations (row 1501), the settlement's page of the
 * same name (`components/new/tabs/SubstrateTab.jsx`) on paper: each foundation with its word, in
 * the page's order, then the page's two notes. One reading for both surfaces
 * (`domain/display/foundationRowsShown.js`), so the two cannot part.
 *
 * The rows are read from the settlement itself. A draft and a canon settlement print alike, and a
 * save that holds no stored system state prints its foundations too.
 */
import { Text } from '../primitives/PrintText.jsx';
import { PageChrome } from '../primitives/PageChrome.jsx';
import { ChapterBand, ChapterHeadline, FactColumns } from '../primitives/Dense.jsx';
import { type, palette, space } from '../theme.js';
import { activeConditionWords, conditionsSentence } from '../../domain/display/conditionWords.js';
import { deriveMagicRelianceView } from '../../domain/display/dossierViewModel.js';
import { foundationRowsShown } from '../../domain/display/foundationRowsShown.js';
import { safe } from '../lib/format.js';

export function SystemStateSnapshot({ settlement, chapter = null, narrativeMode, vm }) {
  const town = vm?.active || settlement;
  const rows = foundationRowsShown(town, !!vm?.reader);
  const magicReliance = deriveMagicRelianceView(town);
  const conditionWords = activeConditionWords(town);
  return (
    <PageChrome settlement={settlement} chapter={chapter} narrativeMode={narrativeMode}>
      <ChapterBand
        chapter={chapter}
        title="Foundations"
        accent={narrativeMode ? palette.ai : palette.gold}
      />
      {!vm?.reader && <ChapterHeadline>What is holding, what is strained</ChapterHeadline>}
      {rows.length === 0 && (
        <Text style={type.body}>The settlement’s underlying conditions have not been assessed.</Text>
      )}
      <FactColumns rows={[...rows.map((row) => ({ label: safe(row.label), value: safe(row.word) })), ...(rows.length > 0 && magicReliance.shown ? [{ label: 'Reliance on magic', value: safe(magicReliance.word) }] : [])]} />
      {rows.length > 0 && conditionWords.length > 0 && (
        <Text style={{ ...type.body, marginTop: space.sm }}>{safe(conditionsSentence(conditionWords))}</Text>
      )}
    </PageChrome>
  );
}

export default SystemStateSnapshot;
