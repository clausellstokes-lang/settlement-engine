/** @vitest-environment jsdom */
/**
 * THE RENAMES' PAGE IS CLOSED UNTIL ITS SAVE IS CURED (the chair's ruling of 2026-12-21 on a second reader's findings): the quill on
 * the Power tab is the one way into that page, and it is not drawn while `POWERS_PAGE_OPEN` is false. The page's own cases open it by
 * a module double (tests/ui/townPowersPage.test.jsx), where the same quill is drawn and pressed.
 */
import React from 'react';
import { afterEach, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import PowersQuill from '../../src/components/townPages/PowersQuill.jsx';
import { POWERS_PAGE_OPEN } from '../../src/components/townPages/powersPageOpen.js';
import { TownPagesOpen } from '../../src/components/townPages/townPagesOpen.js';

afterEach(cleanup);

test('the renames\' page is closed: the switch is false and the quill draws nothing, even where a door stands', () => {
  expect(POWERS_PAGE_OPEN).toBe(false);
  const { container } = render(<TownPagesOpen.Provider value={{ open() {} }}><PowersQuill /></TownPagesOpen.Provider>);
  expect(container.querySelector('[data-town-powers-quill]')).toBeNull();
  expect(container.innerHTML).toBe('');
});

test('the quill is the one way in: no other file under src opens the powers page', () => {
  const files = [];
  const walk = (dir) => { for (const name of readdirSync(dir)) { const p = join(dir, name); if (statSync(p).isDirectory()) walk(p); else if (/\.(js|jsx)$/.test(name)) files.push(p); } };
  walk('src');
  const openers = files.filter((p) => /open\(\s*['"]powers['"]\s*\)/.test(readFileSync(p, 'utf8'))).map((p) => p.split('\\').join('/'));
  expect(openers).toEqual(['src/components/townPages/PowersQuill.jsx']);
});
