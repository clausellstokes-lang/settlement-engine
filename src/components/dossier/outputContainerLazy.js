/**
 * dossier/outputContainerLazy.js: THE DOSSIER'S ONE LAZY DOOR. A made draft on Create (GenerateWizard.jsx) and a saved settlement's own page
 * (settlementDetail/SettlementDossierHero.jsx) open the dossier's chunk by this same object, so that the page that takes a draft's place (SAVED ON
 * CREATE) finds it already open and draws at once, with no "Opening the settlement…" between the two. The chunk stays out of first paint
 * (tests/build/vendorPdfLazy.test.js).
 */
import { lazyAgain as lazy } from '../../lib/lazyAgain.js';

export const OutputContainer = lazy(() => import('../OutputContainer.jsx'));
