// READER VOICES 2 scratch PLANT wrapper (never in the repository).
import { LIAR_LINES as ORIG } from './liarLines.orig.js';
export const LIAR_LINES = { ...ORIG };
export const __ORIG_LIAR = ORIG;
export function __setLiar(next) { for (const k of Object.keys(LIAR_LINES)) delete LIAR_LINES[k]; Object.assign(LIAR_LINES, next || ORIG); }
