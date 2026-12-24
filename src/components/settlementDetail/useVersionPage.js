/**
 * settlementDetail/useVersionPage.js: THE SETTLEMENT'S OWN PAGE AND THE ADDRESS OF A VERSION'S PREVIEW (VERSIONS, 2026-12-24; the reader's preview has
 * the same road, usePreviewPage.js). While a preview stands (settlement/versionPreview.js) and the address is the settlement's own with `/version`
 * after it, the page is the preview. Nothing of the version is in the address. "Exit preview" puts the settlement's own address in place; Back is the
 * browser's own. A load of the address with no preview standing opens the settlement on the page "Versions".
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useDossierPage } from '../../hooks/usePageCount.js';
import { useRoute, replacePath } from '../../hooks/useRoute.js';
import { viewToPath } from '../../lib/routes.js';
import { forgetChosen, leaveVersion, useVersionShown } from '../settlement/versionPreview.js';

/** @param {string | null} saveId */
export function useVersionPage(saveId) {
  const route = useRoute();
  const asked = route?.view === 'settlements' && /** @type {any} */ (route)?.params?.version === true;
  const shown = useVersionShown(saveId);
  const stands = !!shown && asked;
  useDossierPage(stands ? 'versions' : '', false); // the whole preview counts as the page "Versions"; its own pages count nothing (OutputContainer.jsx)
  // the page "Versions" stands after a preview was left, and where the address was opened with none
  const [toVersions, setToVersions] = useState(() => asked && !shown);
  if (stands && !toVersions) setToVersions(true);
  const seen = useRef(false);
  useEffect(() => { if (stands) seen.current = true; }, [stands]);
  useEffect(() => {
    if (saveId && asked && !shown) replacePath(viewToPath('settlements', { id: saveId }));
  }, [saveId, asked, shown]);
  // the address left the preview (Back): the preview goes
  useEffect(() => { if (shown && !asked && seen.current) { seen.current = false; leaveVersion(); } }, [shown, asked]);
  // the page is left, or another settlement's stands: nothing of this one is kept
  useEffect(() => () => { leaveVersion(); forgetChosen(); }, [saveId]);
  const exit = useCallback(() => {
    seen.current = false;
    leaveVersion();
    if (saveId) replacePath(viewToPath('settlements', { id: saveId }));
  }, [saveId]);
  return { shown: stands ? shown : null, toVersions, exit };
}
