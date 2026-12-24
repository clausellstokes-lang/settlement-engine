import { Suspense, lazy, useMemo } from 'react';
import { withOwnWords } from '../../domain/editKit/ownWords.js';
import { readEdits, sameField } from '../../domain/editKit/editEntry.js';
import { partAt } from '../../domain/editKit/partFields.js';
import { withHistoryShown } from '../../domain/display/historyShown.js';
import { servicesShownOf } from '../../domain/display/townOffers.js';
import { buildDossierEntityIndex } from '../../domain/dossier/entityLinks.js';
import { mentionScopeFor } from '../../domain/dossier/linkMentions.js';
import { DossierEntityContext } from '../dossier/DossierEntityContext.jsx';
import { EditKitContext, INERT_KIT } from '../editKit/EditKitContext.jsx';
import { VoicesAudience } from '../primitives/CardVoice.jsx';
import { MentionText } from '../ProseParagraph.jsx';

// the pages it reads and no other: the dossier's own list (dossierLazyTabs.js) leads on to the Notes, whose rail writes
const OverviewTab = lazy(() => import('../new/tabs/OverviewTab'));
const CrisisTab = lazy(() => import('../new/tabs/CrisisTab.jsx'));
const SubstrateTab = lazy(() => import('../new/tabs/SubstrateTab.jsx'));
const PlotHooksTab = lazy(() => import('../new/tabs/PlotHooksTab.jsx'));
const DMCompassTab = lazy(() => import('../new/tabs/DMCompassTab'));
const InstitutionsTab = lazy(() => import('../new/tabs/InstitutionsTab.jsx'));
const ServicesTab = lazy(() => import('../new/tabs/ServicesTab'));
const EconomicsTab = lazy(() => import('../new/tabs/EconomicsTab'));
const ResourcesTab = lazy(() => import('../new/tabs/ResourcesTab'));
const PowerTab = lazy(() => import('../new/tabs/PowerTab'));
const DefenseTab = lazy(() => import('../new/tabs/DefenseTab'));
const MagicTab = lazy(() => import('../new/tabs/MagicTab.jsx'));
const ViabilityTab = lazy(() => import('../new/tabs/ViabilityTab'));
const NPCsTab = lazy(() => import('../new/tabs/NPCsTab'));
const RelationshipsTab = lazy(() => import('../new/tabs/RelationshipsTab'));
const DailyLifeTab = lazy(() => import('../new/tabs/DailyLifeTab'));
const TraditionsTab = lazy(() => import('../new/tabs/TraditionsTab.jsx'));
const HistoryTab = lazy(() => import('../new/tabs/HistoryTab'));
const RumorsTab = lazy(() => import('../new/tabs/RumorsTab.jsx'));

/**
 * changeLog/drawnDossier.jsx: ONE PAGE OF THE MAKER'S DOSSIER FROM A STATE HANDED TO IT (CHRONICLE 2), for the reading of what a change changed
 * (readPages.jsx) and for nothing a person looks at: the page's own tab, the maker's words laid, the narration where the settlement has one. No mark
 * stands, no link leads anywhere, nothing writes and nothing is counted.
 *
 * @param {{ state: import('./readPages.jsx').State, page: string }} props
 */
export default function DrawnDossier({ state, page }) {
  const { settlement, dossierEdits, aiData } = state;
  const ai = aiData?.aiSettlement || null;
  const raw = ai && (ai.name || ai.npcs || ai.institutions) ? ai : settlement;
  const v = useMemo(() => {
    const s = withHistoryShown(raw);
    const edits = readEdits(dossierEdits);
    const shown = { ...s, availableServices: servicesShownOf(s, { audience: 'owner' }) };
    return {
      s,
      entities: { index: buildDossierEntityIndex(shown), navigateToEntity: () => {}, scope: mentionScopeFor(shown, { playerView: false, publicDossier: false, tabs: [] }), focusHeld: { target: null }, Mention: MentionText },
      kit: { ...INERT_KIT, owner: true, marksHidden: true, record: s, laid: edits.length ? withOwnWords(s, edits) : null, hasPart: (/** @type {string} */ part) => !!partAt(s, part),
        isEdited: (/** @type {string} */ part) => edits.some((e) => e.part === part), editOf: (/** @type {string} */ part, /** @type {any} */ field) => edits.find((e) => e.part === part && sameField(e.field, field)) || null },
      voices: { audience: 'owner', settlement: s, customTraditions: [] },
    };
  }, [raw, dossierEdits]);
  return (
    <DossierEntityContext.Provider value={/** @type {any} */ (v.entities)}>
      <EditKitContext.Provider value={/** @type {any} */ (v.kit)}>
        <VoicesAudience value={/** @type {any} */ (v.voices)}><Suspense fallback={<i data-reading-waits />}><Page s={v.s} ai={ai} page={page} /></Suspense></VoicesAudience>
      </EditKitContext.Provider>
    </DossierEntityContext.Provider>
  );
}

/** @param {{ s: any, ai: any, page: string }} props */
function Page({ s, ai, page }) {
  switch (page) {
    case 'overview': return <OverviewTab settlement={s} />;
    case 'crisis': return <CrisisTab settlement={s} />;
    case 'substrate': return <SubstrateTab settlement={s} reader={false} />;
    case 'plot_hooks': return <PlotHooksTab settlement={s} />;
    case 'dm_compass': return <DMCompassTab settlement={ai} />;
    case 'institutions': return <InstitutionsTab settlement={s} />;
    case 'services': return <ServicesTab services={s.availableServices} settlement={s} />;
    case 'economics': return <EconomicsTab settlement={s} />;
    case 'resources': return <ResourcesTab settlement={s} />;
    case 'power': return <PowerTab powerStructure={s.powerStructure} settlement={s} />;
    case 'defense': return <DefenseTab settlement={s} />;
    case 'magic': return <MagicTab settlement={s} />;
    case 'viability': return <ViabilityTab settlement={s} />;
    case 'npcs': return <NPCsTab npcs={s.npcs} settlement={s} />;
    case 'relationships': return <RelationshipsTab settlement={s} />;
    case 'daily_life': return <DailyLifeTab settlement={s} aiSettlement={ai} />;
    case 'traditions': return <TraditionsTab settlement={s} />;
    case 'history': return <HistoryTab settlement={s} />;
    default: return <RumorsTab settlement={s} />;
  }
}
