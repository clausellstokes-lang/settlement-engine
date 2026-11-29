// READER VOICES 2 scratch PLANT wrapper (never in the repository): the tip's own pools, swappable between plans.
import { SAID_LINES as ORIG } from './saidLines.orig.js';
export const SAID_LINES = { ...ORIG };
export const __ORIG_SAID = ORIG;
export function __setSaid(next) { for (const k of Object.keys(SAID_LINES)) delete SAID_LINES[k]; Object.assign(SAID_LINES, next || ORIG); }
