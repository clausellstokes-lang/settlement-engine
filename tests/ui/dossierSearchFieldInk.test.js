/**
 * THE SEARCH FIELD'S TEMPORARY TEXT IS READABLE ON THE PAPER (the twenty-fourth chair's ruling of 07:40 UTC on 2026-12-20,
 * after the example words of AA-9 point 3): a settlement's search field (`.lk-search`) gives its temporary text the second ink
 * at full strength, never the browser's own grey, and a temporary text that does not fit ends in an ellipsis. By the
 * contrast pin's own formula (WCAG relative luminance, as `tests/design/contrast.test.js` reads it) the second ink on the
 * darkest paper token passes the floor of 4.5 to 1.
 */
import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { INK } from '../../src/design/organic/ink.js';
import { PARCH_100 } from '../../src/components/theme.js';

const SHEET = readFileSync(join(process.cwd(), 'src/styles/organicDevices.css'), 'utf8');
const ruleOf = (selector) => (SHEET.match(new RegExp(`${selector.replace(/[.:]/g, (c) => `\\${c}`)}\\s*\\{([^}]*)\\}`)) || [])[1] || null;

function channel(c) { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }
function luminance(hex) { const n = parseInt(/^#([0-9a-f]{6})$/i.exec(hex.trim())[1], 16); return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255); }
const ratio = (a, b) => { const [x, y] = [luminance(a), luminance(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

describe("a settlement's search field: its temporary text in the second ink", () => {
  test('the sheet gives the temporary text the second ink at full strength', () => {
    const rule = ruleOf('.lk-search::placeholder');
    expect(rule, 'a rule for the temporary text of .lk-search').not.toBeNull();
    expect(rule).toMatch(/color:\s*var\(--_ink-secondary\)/);
    expect(rule).toMatch(/opacity:\s*1\b/);
  });
  test('a temporary text that does not fit ends in an ellipsis', () => {
    expect(ruleOf('.lk-search:placeholder-shown') || '').toMatch(/text-overflow:\s*ellipsis/);
  });
  test('TRUTH: the second ink on the darkest paper token passes 4.5 to 1', () => {
    expect(ratio(INK.secondary, PARCH_100)).toBeGreaterThanOrEqual(4.5);
  });
});
