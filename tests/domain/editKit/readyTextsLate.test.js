/**
 * THE READY TEXTS RIDE NO FIRST-PAINT BYTE (QUILLS 2): their door reaches the engine, so no eager module holds it, and it asks for
 * each kind's file by a dynamic import alone. The eager graph is vite.config.js's own derivation.
 */
import { expect, test } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { EAGER_FIRST_PAINT_MODULES } from '../../../vite.config.js';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const READY = 'src/domain/editKit/ready';

test('neither the door nor a kind is loaded with the site', () => {
  const eager = [...EAGER_FIRST_PAINT_MODULES].map((abs) => relative(ROOT, abs).replace(/\\/g, '/'));
  for (const file of readdirSync(join(ROOT, READY))) expectAbsentWithAnchor(eager, `${READY}/${file}`, 'src/store/settlementSlice.js', `${file} rides first paint`);
  const door = readFileSync(join(ROOT, READY, 'index.js'), 'utf8');
  expect(door).toMatch(/import\('\.\/event\.js'\)/);
  expect(door).not.toMatch(/^\s*(?:import|export)\s[^(]*from\s/m); // anchored: the same source is found to hold a dynamic import on the line above
});
