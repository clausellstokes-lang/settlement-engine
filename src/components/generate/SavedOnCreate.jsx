/**
 * generate/SavedOnCreate.jsx: THE SAVED SETTLEMENT'S OWN PAGE, STANDING ON CREATE (SAVED ON CREATE, 2026-12-25). It is the component the Library
 * opens with "Visit" (SettlementDetail.jsx), handed the same row in the same form, and nothing of it is written a second time: Edit mode and every
 * page that changes, the eyes, the notes, "Versions", "Community", the bookmark's lines and the name are that page's own, by the same writers. What
 * differs is the place alone, which it says to the parts that ask (settlementDetail/savedPlace.js).
 */
import { useEffect, useState } from 'react';
import { useStore } from '../../store/index.js';
import SettlementDetail from '../SettlementDetail.jsx';
import { OnCreateProvider } from '../settlementDetail/savedPlace.js';
import { edgeStyle, savedAt } from '../../lib/edgeTurn.js';
import { SR_ONLY } from '../settlements/LedgerHeads.jsx';

/** The made draft's own bar (generate/WizardOutputToolbar.jsx): its seal's 38 px between two paddings of 12 px. */
const AS_THE_DRAFTS_BAR = /** @type {import('react').CSSProperties} */ ({ '--lk-db-least': '62px' });

/** @param {{ row: any, switched: boolean }} props switched: the page took a draft's place just now, and is not one come back to */
export default function SavedOnCreate({ row, switched }) {
  const [detail, setDetail] = useState(() => ({ ...row, saveData: row }));
  // the save's own words, which stood on the draft's line, for a reader who hears the page; its sentence is printed too (organic/DossierRail.jsx)
  const slip = useStore((s) => s.onboardingNudge);
  const [said, setSaid] = useState('');
  useEffect(() => { if (slip) setSaid(slip); else if (switched) setSaid((now) => now || 'Saved to Library'); }, [slip, switched]);
  return (
    <OnCreateProvider value={String(row.id)}>
      {/* THE SETTLEMENT'S OWN EDGE under Forge's address (EDGES 1): the draft's where it was saved from one in this visit, else its own, as in the Library */}
      <div data-saved-on-create="" style={{ ...AS_THE_DRAFTS_BAR, ...edgeStyle(savedAt(row.id), true, true) }}>
        <p role="status" style={SR_ONLY}>{said}</p>
        <SettlementDetail detail={detail} setDetail={setDetail} />
      </div>
    </OnCreateProvider>
  );
}
