/** @vitest-environment jsdom */
/**
 * THE RENAMES' PAGE IS OPEN SINCE THE OPENING DAY, AND HAS ONE WAY IN. It was closed until its Save was cured (the chair's ruling of
 * 2026-12-21) and opens with file 228: "Change powers" in the Power page's Actions is the one way into that page, listed while
 * `POWERS_PAGE_OPEN` is true. The page's own cases (tests/ui/townPowersPage.test.jsx) draw and press the same line.
 */
import { expect, test } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { addingActOf } from '../../src/components/townPages/AddMark.jsx';
import { POWERS_PAGE_OPEN } from '../../src/components/townPages/powersPageOpen.js';

test('the renames\' page is open: the switch is true, and the line is answered where a door stands and nowhere else', () => {
  expect(POWERS_PAGE_OPEN).toBe(true);
  const door = { saveId: 's1', open() {} };
  expect(addingActOf('institutions', door), 'anchored: the door is good for a page that has its line').not.toBeNull();
  expect(addingActOf('power', door)).not.toBeNull();
  expect(addingActOf('power', null)).toBeNull();
});

test('the line is the one way in: no other file under src names the powers page\'s kind for the bookmark or opens it', () => {
  const files = [];
  const walk = (dir) => { for (const name of readdirSync(dir)) { const p = join(dir, name); if (statSync(p).isDirectory()) walk(p); else if (/\.(js|jsx)$/.test(name)) files.push(p); } };
  walk('src');
  const having = (re) => files.filter((p) => re.test(readFileSync(p, 'utf8'))).map((p) => p.split('\\').join('/'));
  expect(having(/\[\s*'powers'\s*,\s*TOWN_PAGE_WORDS\./)).toEqual(['src/components/townPages/AddMark.jsx']);
  expect(having(/open\(\s*['"]powers['"]\s*\)/)).toEqual([]);
});
