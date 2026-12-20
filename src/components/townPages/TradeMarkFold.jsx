import { SectionFold } from '../organic/Devices.jsx';
import AddMark, { useAddMarkShown } from './AddMark.jsx';
import { useTownPagesOpen } from './townPagesOpen.js';
import { TOWN_PAGE_WORDS } from '../../copy/townPages.js';

/**
 * townPages/TradeMarkFold.jsx: THE TRADE PROFILE FOR THE MAKER WHERE A TOWN HAS NONE (TOWN PAGES 3; the twenty-third chair's
 * word of 09:27 UTC on 2026-12-19). Where the Economics page draws no Trade Profile (no export, import, unmet need or local
 * production), the maker's own saved page draws that section holding the trade goods' plus alone, by the plus mark's one
 * reading; every other viewer gets nothing, as before.
 * @param {{ head: string, id: string }} props the Trade Profile's own head and address, as the Economics page gives them
 */
export default function TradeMarkFold({ head, id }) {
  if (!useAddMarkShown(useTownPagesOpen())) return null;
  return (
    <SectionFold head={head} id={id}>
      <AddMark kind="trade" label={TOWN_PAGE_WORDS.addTrade} />
    </SectionFold>
  );
}
