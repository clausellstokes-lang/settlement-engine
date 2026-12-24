import { useEffect } from 'react';
import { useStore } from '../../store/index.js';
import { viewerOf } from '../../store/lastChangeReads.js';
import { waitingIn } from '../../lib/changesWaiting.js';
import { loadCampaignRuntimeView } from '../../store/campaignRuntimeView.js';
import { resumeLines } from '../../store/lineAfter.js';
import { writer } from '../../store/pressKept.js';
import { handReader } from './pagesReader.js';

/**
 * changeLog/ChronicleKeeper.jsx: WHAT THE SITE'S OWN FRAME DOES FOR THE CHRONICLE (CHRONICLE 2): it hands the writer the reader of the pages, and
 * once the account is known, and again when the connection comes back, whatever an earlier visit left in this browser is taken up: an entry not sent,
 * a change whose pages were not read, a minute's quick presses. Where nothing waits nothing is asked for. It draws nothing.
 */
/** The dossier is drawn only where the campaigns' own code stands, as every page of a settlement is (store/campaignRuntimeView.js). @template T @param {() => Promise<T>} importer @returns {() => Promise<T>} */
const campaignLazy = (importer) => () => loadCampaignRuntimeView(useStore, importer);
const readPages = campaignLazy(() => import('./readPages.jsx'));
handReader(readPages);

const waits = (/** @type {string | null} */ ownerId) => /** @type {const} */ (['pressed', 'sending', 'reading', 'gathering']).some((box) => waitingIn(box, ownerId).length > 0);

export default function ChronicleKeeper() {
  const ownerId = useStore((/** @type {any} */ s) => viewerOf(s));
  const known = useStore((/** @type {any} */ s) => s.auth?.loading !== true);
  useEffect(() => {
    if (!known) return undefined;
    const take = () => { if (waits(ownerId)) resumeLines(useStore.getState); };
    take();
    window.addEventListener('online', take);
    return () => window.removeEventListener('online', take);
  }, [ownerId, known]);
  // a settlement stands open: its maker may change it, so what tells a change is here before the first press
  const open = useStore((/** @type {any} */ s) => s.settlement != null || s.activeSaveId != null);
  useEffect(() => {
    if (!open) return undefined;
    const t = setTimeout(() => { Promise.all([writer(), import('./readerActs.js'), import('./createdLines.js')]).catch(() => {}); }, 1500);
    return () => clearTimeout(t);
  }, [open]);
  return null;
}
