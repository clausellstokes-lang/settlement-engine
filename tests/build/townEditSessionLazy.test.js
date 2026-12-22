/**
 * tests/build/townEditSessionLazy.test.js: THE TOWN EDIT RIDES NO FIRST-PAINT BYTE (TOWN PEOPLE, unit P2; the
 * chair's word of 23:58 UTC on 2026-12-18, point (3)(b)).
 *
 * The door brings the simulator with it, so it is loaded only when a town edit begins: the working copy
 * (`src/store/townEditSession.js`) is composed by no eager module, and it asks for the door by a dynamic import at
 * the first change, never by a static edge. The eager graph is read from vite.config.js's OWN derivation
 * (EAGER_FIRST_PAINT_MODULES), never a replica; the byte guard is the first-paint closure ratchet
 * (`tests/build/vendorPdfLazy.test.js`).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { EAGER_FIRST_PAINT_MODULES } from '../../vite.config.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const SESSION = 'src/store/townEditSession.js';
const DOOR = 'src/domain/townEdit/door.js';
const eager = [...EAGER_FIRST_PAINT_MODULES].map((abs) => relative(ROOT, abs).replace(/\\/g, '/'));

describe('the town edit rides the lazy side', () => {
  it('neither the working copy nor the door is an eager module (anchor: the store\'s own settlement slice is)', () => {
    expectAbsentWithAnchor(eager, SESSION, 'src/store/settlementSlice.js', 'the working copy rides first paint');
    expectAbsentWithAnchor(eager, DOOR, 'src/store/settlementSlice.js', 'the door rides first paint');
  });
  it('the working copy asks for the door by a dynamic import alone', () => {
    const src = readFileSync(resolve(ROOT, SESSION), 'utf8');
    expect(src).toMatch(/import\(\s*'\.\.\/domain\/townEdit\/door\.js'\s*\)/);
    // anchored: the same source is found to import the door dynamically on the line above
    expect(src).not.toMatch(/^\s*import\s[^(]*from\s+'[^']*townEdit\//m);
  });
});

describe('"Undo" is loaded with its first press (UNDO 1)', () => {
  it('neither the key\'s module nor the writers ride first paint, and the press asks for the writers by a dynamic import alone', () => {
    for (const path of ['src/store/lastChange.js', 'src/components/lastChange/takeBack.js']) {
      expectAbsentWithAnchor(eager, path, 'src/store/settlementSlice.js', `${path} rides first paint`);
    }
    const src = readFileSync(resolve(ROOT, 'src/components/lastChange/pressLastChange.js'), 'utf8');
    expect(src).toMatch(/import\(\s*'\.\/takeBack\.js'\s*\)/);
    expect(src).not.toMatch(/^\s*import\s[^(]*from\s+'[^']*(?:takeBack|townEditSession)/m); // anchored: the same source is found to import takeBack dynamically on the line above
  });
});
