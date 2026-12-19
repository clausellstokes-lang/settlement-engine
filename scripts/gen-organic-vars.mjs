#!/usr/bin/env node
/**
 * scripts/gen-organic-vars.mjs — regenerate src/styles/organicVars.css from the
 * one JS token source (src/design/organic/index.js#organicCssVars). JS is
 * canonical; the CSS file is a projection so the eager stylesheet carries the
 * vars with ZERO eager JS. Drift-guarded by tests/design/organicVars.test.js.
 */
import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { organicCssRootBlock, organicLateCssRootBlock, organicCssFloorsBlock } from '../src/design/organic/index.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const VARS_FILE = resolve(ROOT, 'src', 'styles', 'organicVars.css');

export const HEADER = `/* GENERATED — do not hand-edit. The organic token vars, projected from
   src/design/organic/index.js#organicCssVars (the ONE source; JS is canonical).
   Regenerate: node scripts/gen-organic-vars.mjs
   Drift-guarded by tests/design/organicVars.test.js — a token edit without a
   regen fails CI. Eager CSS (imported by main.jsx) so every .oc-* class resolves
   app-wide; zero eager JS. */
`;

export function varsFileContent() {
  return `${HEADER}${organicCssRootBlock()}\n${organicCssFloorsBlock()}\n`;
}

// THE LATE INKS (BLOT 1): the names only the late blot sheet reads (styles/blot.css imports this file), so the first
// paint carries none of them. Same source, same drift guard.
export const LATE_VARS_FILE = resolve(ROOT, 'src', 'styles', 'blot', 'blot-inks.css');
export const LATE_HEADER = `/* GENERATED, do not hand-edit. The late inks, projected from
   src/design/organic/index.js#organicLateCssRootBlock (LATE_INSTRUMENT in instruments.js).
   Regenerate: node scripts/gen-organic-vars.mjs
   Drift-guarded by tests/design/organicVars.test.js. Read by the LATE sheet alone
   (styles/blot.css imports it), never by the first paint. */
`;

export function lateVarsFileContent() {
  return `${LATE_HEADER}${organicLateCssRootBlock()}\n`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  writeFileSync(VARS_FILE, varsFileContent());
  console.log(`[gen-organic-vars] wrote ${VARS_FILE}`);
  writeFileSync(LATE_VARS_FILE, lateVarsFileContent());
  console.log(`[gen-organic-vars] wrote ${LATE_VARS_FILE}`);
}
