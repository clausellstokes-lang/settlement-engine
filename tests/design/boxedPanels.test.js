/**
 * tests/design/boxedPanels.test.js: THE PIN THAT KEEPS THE BOXED CARDS OUT (CARDS 1; the owner's word of 2026-12-20, AA-9
 * point 4: "I refuse any of those cards and they must be integrate in theme and brand"; the chair's ruling of 06:56 UTC,
 * point 5). In the house way of the kill lists (`deepCraftKillList.test.js`): a stored list, `boxedPanels.base.json`, of every
 * file under `src/` that still draws a side bar (a coloured left border of 2 to 4 px, the census's own pattern), with the count
 * of such lines and the reason each stands: the sign-in's; behind a closed door, by the door's name; dead; another lane's; or
 * live and still to build. The case fails on a file the list does not name, on a count that grew, and on a count that shrank
 * (the list is then lowered, so it only shrinks). The day a door opens, its lines are on this list by name.
 *
 * WHAT IT DOES NOT SEE: a panel drawn by a ground or a full border alone (no side bar). Those are listed by name in the lane's
 * STATE (`docs/chair/2026-12-19/twenty-fourth/cards/STATE.md`) as each page is touched.
 */
import { describe, expect, test } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = join(process.cwd(), 'src');
const BASE = JSON.parse(readFileSync(join(process.cwd(), 'tests/design/boxedPanels.base.json'), 'utf8'));
const SIDE_BAR = /borderLeft:\s*['`][234](\.[0-9])?px solid|border-left:\s*[234]px solid|borderLeft:\s*`[234]px/;
const REASON = /^(the sign-in's|behind a closed door: [A-Z_]+|dead|another lane's|live, to build|to build last|two dead)/;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(js|jsx|css)$/.test(name)) out.push(p);
  }
  return out;
}

function census() {
  const found = {};
  for (const p of walk(ROOT)) {
    const n = readFileSync(p, 'utf8').split('\n').filter((line) => SIDE_BAR.test(line)).length;
    if (n) found[relative(ROOT, p).split('\\').join('/')] = n;
  }
  return found;
}

describe('THE BOXED CARDS: every side bar still drawn stands on the list, under its reason, and the list only shrinks', () => {
  const found = census();

  test('the census finds side bars (anti-vacuity)', () => {
    expect(Object.keys(found).length).toBeGreaterThan(0);
  });

  test('every entry of the list gives a reason of the five', () => {
    const bad = Object.entries(BASE).filter(([, v]) => !REASON.test(v.reason || '')).map(([k]) => k);
    expect(bad).toEqual([]);
  });

  test('no file draws a side bar the list does not name, and no count grew', () => {
    const grew = Object.entries(found)
      .filter(([file, n]) => !BASE[file] || n > BASE[file].count)
      .map(([file, n]) => `${file}: ${n} (listed ${BASE[file] ? BASE[file].count : 'nowhere'})`);
    expect(grew, 'a new side bar: write it on the paper instead (the kit\'s devices), or name its reason on the list').toEqual([]);
  });

  test('no count shrank without the list lowered (the list only shrinks)', () => {
    const shrank = Object.entries(BASE)
      .filter(([file, v]) => (found[file] || 0) < v.count)
      .map(([file, v]) => `${file}: ${found[file] || 0} (listed ${v.count})`);
    expect(shrank, 'LOWER the list to lock the win').toEqual([]);
  });
});
