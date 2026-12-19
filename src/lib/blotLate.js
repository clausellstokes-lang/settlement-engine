/**
 * lib/blotLate.js: THE BLOTS' LATE CHUNK (BLOT EACH 1). The shared Button asks for this module when the page's script starts
 * (one dynamic import, never on the first paint's path). It starts the measuring of each control's hit layer
 * (lib/blotReach.js, (B1)), then asks for the late sheet that draws the blots (styles/blot.css). Once the sheet has arrived,
 * in the same task and before its rules are first painted, every blot is dealt its own outline (lib/blotDeal.js, (B2)).
 */
import { start } from './blotReach.js';
import { startDealing } from './blotDeal.js';

start();
// @ts-expect-error a stylesheet carries no types; the bundler resolves it
import('../styles/blot.css').then(startDealing, () => {});
