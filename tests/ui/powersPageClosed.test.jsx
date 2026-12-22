/** @vitest-environment jsdom */
/**
 * THE RENAMES' PAGE IS CLOSED UNTIL ITS SAVE IS CURED (the chair's ruling of 2026-12-21 on a second reader's findings): "Change powers"
 * in the Power page's Actions is the one way into that page, and it is not listed while `POWERS_PAGE_OPEN` is false. The page's own
 * cases open it by a module double (tests/ui/townPowersPage.test.jsx), where the same line is drawn and pressed.
 */
import { expect, test } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { addingActOf } from '../../src/components/townPages/AddMark.jsx';
import { POWERS_PAGE_OPEN } from '../../src/components/townPages/powersPageOpen.js';

test('the renames\' page is closed: the switch is false and no line is answered, even where a door stands', () => {
  expect(POWERS_PAGE_OPEN).toBe(false);
  const door = { saveId: 's1', open() {} };
  expect(addingActOf('institutions', door), 'anchored: the door is good for a page that has its line').not.toBeNull();
  expect(addingActOf('power', door)).toBeNull();
});

test('the line is the one way in: no other file under src names the powers page\'s kind for the bookmark or opens it', () => {
  const files = [];
  const walk = (dir) => { for (const name of readdirSync(dir)) { const p = join(dir, name); if (statSync(p).isDirectory()) walk(p); else if (/\.(js|jsx)$/.test(name)) files.push(p); } };
  walk('src');
  const having = (re) => files.filter((p) => re.test(readFileSync(p, 'utf8'))).map((p) => p.split('\\').join('/'));
  expect(having(/\[\s*'powers'\s*,\s*TOWN_PAGE_WORDS\./)).toEqual(['src/components/townPages/AddMark.jsx']);
  expect(having(/open\(\s*['"]powers['"]\s*\)/)).toEqual([]);
});
