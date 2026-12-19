/**
 * lib/blotLate.js: THE BLOTS' LATE CHUNK (BLOT EACH 1, (B1)). The shared Button asks for this module when the page's script
 * starts (one dynamic import, never on the first paint's path): it brings the late sheet that draws the blots
 * (styles/blot.css) and starts the measuring of each control's hit layer (lib/blotReach.js).
 */
import { start } from './blotReach.js';

start();
// @ts-expect-error a stylesheet carries no types; the bundler resolves it
import('../styles/blot.css').catch(() => {});
