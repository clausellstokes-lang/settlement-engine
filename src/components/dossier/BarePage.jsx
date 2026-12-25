import { Suspense } from 'react';
import FeatureErrorBoundary from '../FeatureErrorBoundary.jsx';
import { pageCode } from '../../lib/usageReasons.js';
import { RealmEntityContext } from '../map/RealmEntityContext.jsx';
import { VoicesAudience } from '../primitives/CardVoice.jsx';
import { TownPagesOpen } from '../townPages/townPagesOpen.js';
import { DossierEntityContext } from './DossierEntityContext.jsx';
import { PageDrawn } from './pastPage.js';

/**
 * dossier/BarePage.jsx: ONE PAGE OF A PAST DOSSIER WITH NOTHING ROUND IT (PastDossier.jsx, `bare`): the page as the container draws it, under the
 * same readings of it, and no bar, no tabs, no bookmark and no search. It says that it opens while the page's file is on its way, draws nothing where
 * the state has no such page and nothing where the page fails, and says which (`PageDrawn`).
 *
 * @param {{ links: any, realm: any, voices: any, page: string, pages: string[], seed?: string|null, children: import('react').ReactNode }} props
 */
export default function BarePage({ links, realm, voices, page, pages, seed = null, children }) {
  const none = <PageDrawn page={null} pages={pages} />;
  if (!pages.includes(page)) return none;
  return (
    <DossierEntityContext.Provider value={links}>
      <RealmEntityContext.Provider value={realm}>
        <Suspense key={page} fallback={<div aria-busy="true" aria-label="Opening…" />}>
          <FeatureErrorBoundary label="PastDossier.page" kind={`dossier.past.${pageCode(page)}`} seed={seed} fallback={none} resetKeys={[page, voices]}>
            <VoicesAudience value={voices}>
              <TownPagesOpen.Provider value={null}>
                <div data-past-page={page}>{children}</div>
              </TownPagesOpen.Provider>
            </VoicesAudience>
            <PageDrawn page={page} pages={pages} />
          </FeatureErrorBoundary>
        </Suspense>
      </RealmEntityContext.Provider>
    </DossierEntityContext.Provider>
  );
}
