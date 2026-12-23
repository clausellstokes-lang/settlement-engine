/**
 * tests/setup/freshEntry.js: EACH CASE OPENS ITS PAGE NEW (the owner's order of 2026-12-23, "goes back one screen"). A page of
 * several screens writes the screen it stands on into the browser's history entry (src/hooks/useScreenSteps.js), so that a page
 * come back to stands where it was left. The cases of one file share one window: without this, the next case's page would open on
 * the tab the last one left. Within one case the entry is kept, as in a browser.
 */
import { beforeEach } from 'vitest';

beforeEach(() => {
  if (typeof window !== 'undefined' && window.history?.state) window.history.replaceState(null, '');
});
