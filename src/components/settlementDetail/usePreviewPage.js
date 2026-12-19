/**
 * usePreviewPage.js: THE SETTLEMENT'S OWN PAGE AND ITS PREVIEW ADDRESS (EDIT PAGE 6, unit (V), (V4) and (V7)). While the maker's
 * preview stands (gallery/readerPreview.js) and the address is the settlement's own with `/preview` after it, the page is the
 * preview. "Exit preview" leaves it in one press and puts the settlement's own address in place; Back is the browser's own. The
 * answer goes when the page is left. A load of the
 * preview address with no preview asked in this visit opens the page on the Sharing form and replaces the address with the
 * settlement's own.
 */
import { useEffect, useRef, useState } from 'react';
import { useRoute, replacePath } from '../../hooks/useRoute.js';
import { viewToPath } from '../../lib/routes.js';
import { usePreviewShown, leavePreview, formWaits } from '../gallery/readerPreview.js';

/** @param {string | null} saveId */
export function usePreviewPage(saveId) {
  const route = useRoute();
  const asked = route?.view === 'settlements' && route?.params?.preview === true;
  const shown = usePreviewShown(saveId);
  // a load of the preview address with no preview standing: the page opens on the Sharing form
  const [loadedAsked] = useState(() => asked && !shown);
  const seen = useRef(false);
  if (shown && asked) seen.current = true;
  useEffect(() => {
    if (saveId && asked && !shown) replacePath(viewToPath('settlements', { id: saveId }));
  }, [saveId, asked, shown]);
  // (V9) 2: THE PREVIEW NEVER STANDS FROM AN OLDER ANSWER: when this page is left, or another town's page stands, the answer goes
  useEffect(() => () => { leavePreview(); }, [saveId]);
  useEffect(() => {
    // the address left the preview (Back, or "Exit preview"): the preview goes
    if (shown && !asked && seen.current) { seen.current = false; leavePreview(); }
  }, [shown, asked]);
  return {
    preview: shown && asked ? shown : null,
    toSharing: loadedAsked || formWaits(saveId),
    // (V9) 1: "Exit preview" leaves in one press, whatever was pressed inside: the answer goes, the settlement's own address in place
    exit: () => { seen.current = false; leavePreview(); if (saveId) replacePath(viewToPath('settlements', { id: saveId })); },
  };
}
