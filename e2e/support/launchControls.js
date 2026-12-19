/**
 * e2e/support/launchControls.js: WHETHER THE BUILT SITE SHOWS THE LAUNCH CONTROLS, read in Node from the build's own
 * settings, never guessed from the page (the chair's word of 02:06 UTC on 2026-12-19, (2)).
 *
 * The browser cases run against `vite --mode e2e` (playwright.config.js, every webServer). Vite builds that page from
 * the env files of the `e2e` mode with `process.env` taking precedence; `loadEnv` is Vite's own reader of exactly
 * that. The value read is handed to the site's own switch, `launchControlsShown` (src/lib/launchGate.js), the same
 * function the page calls at build time, so the case and the page cannot read the setting two ways.
 * E2E_VITE_MODE names another mode where a run serves one.
 */
import { loadEnv } from 'vite';
import { fileURLToPath } from 'node:url';
import { launchControlsShown, customContentShown, surveyorButtonShown } from '../../src/lib/launchGate.js';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));

/** @returns {boolean} true when the site under test draws the launch controls */
export function launchControlsShownInBuild() {
  return launchControlsShown(loadEnv(process.env.E2E_VITE_MODE || 'e2e', ROOT, 'VITE_'));
}

/** @returns {boolean} true when the site under test draws the Compendium's custom content tile and page (the same reading) */
export function customContentShownInBuild() {
  return customContentShown(loadEnv(process.env.E2E_VITE_MODE || 'e2e', ROOT, 'VITE_'));
}

/** @returns {boolean} true when the site under test draws the "Ask the Surveyor" tab (the same reading) */
export function surveyorButtonShownInBuild() {
  return surveyorButtonShown(loadEnv(process.env.E2E_VITE_MODE || 'e2e', ROOT, 'VITE_'));
}
