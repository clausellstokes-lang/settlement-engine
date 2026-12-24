/**
 * versionsTabPitchHonesty.test.js: THE PAGE "Versions" PROMISES WHAT IS BUILT, AND NOTHING ELSE (first written for the tier page's pitch, atlas queue
 * #18; re-keyed when version history became every owner's; re-aimed on 2026-12-24 to the page's new form).
 *
 * The pin holds both ways: a word the page prints has the mechanism that makes it true, and no mechanism of the old form is left behind it. What is
 * not built stays unpromised: making a settlement canon takes no snapshot.
 */
import { describe, expect, test } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSIONS } from '../../src/copy/versions.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (/** @type {string} */ file) => fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

const TAB = 'src/components/settlement/VersionsTab.jsx';
const PREVIEW = 'src/components/settlement/VersionPreview.jsx';

describe('the page "Versions" sells nothing and promises what is built', () => {
  test('no locked pitch stands on it: it is every owner\'s', () => {
    const src = read(TAB);
    expect(src, 'NOT VACUOUS: the page is the real one').toMatch(/\{W\.lead\}/);
    expect(src).not.toMatch(/LockedDestination|Cartographer/); // anchored: the lead matched in this same source just above
  });

  test('"Take a snapshot" and "Preview" pull their levers', () => {
    const src = read(TAB);
    expect(VERSIONS.take).toBe('Take a snapshot');
    expect(src).toMatch(/words: busy === 'taking' \? W\.taking : W\.take, onAction: take,/);
    expect(src).toMatch(/await takeSnapshot\(saveId\)/);
    expect(src).toMatch(/words: busy === 'opening' \? W\.opening : W\.preview, onAction: preview,/);
    expect(src).toMatch(/enterVersion\(\{ saveId, version, copy, state \}\)/);
  });

  test('"Restore brings back everything you see in the preview": what is drawn and what is written are one function\'s answer', () => {
    expect(VERSIONS.restoreLine).toMatch(/^Restore brings back everything you see in the preview\./);
    expect(read(TAB)).toMatch(/const state = copy && row \? layVersion\(copy, row\) : null;/);
    expect(read(PREVIEW)).toMatch(/layWholeState\(useStore\.getState, set, saveId, \(row\) => layVersion\(copy, row\),/);
    expect(read(PREVIEW)).toMatch(/<PastDossier state=\{past\}/);
  });

  test('a restore can be taken back: it is remembered with both its sides', () => {
    expect(read(PREVIEW)).toMatch(/rememberChange\([^;]*road: 'version', before: done\.before, after: done\.after/);
  });

  test('the page writes nothing of the settlement itself', () => {
    expect(read(TAB)).not.toMatch(/persistSaveUpdate|saves\.update|layWholeState\(/); // anchored: the page's own levers matched in the cases above
  });

  test('the nonexistent-feature claim stays dead: making a settlement canon takes no snapshot', () => {
    expect(Object.values(VERSIONS).join(' ')).not.toMatch(/canon/i); // anchored: the lead and the two verbs were read from the same words above
    // Non-vacuity: prove the feature really is still unbuilt, so this negative is an invariant rather than a stale sentence.
    const slice = read('src/store/settlementSlice.js');
    const canonizeAt = slice.indexOf('\n  canonize: () => {');
    const uncanonizeAt = slice.indexOf('\n  uncanonize: () => {');
    expect(canonizeAt).toBeGreaterThan(-1);
    expect(uncanonizeAt).toBeGreaterThan(canonizeAt);
    const canonizeBody = slice.slice(canonizeAt, uncanonizeAt);
    expect(canonizeBody).toMatch(/canonizedAt/);
    expect(canonizeBody).not.toMatch(/[sS]napshot/); // anchored: canonizedAt matched in this same body just above
  });
});
