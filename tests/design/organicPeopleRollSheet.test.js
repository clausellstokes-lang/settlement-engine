/**
 * organicPeopleRollSheet.test.js: THE PEOPLE ROW'S POINT STANDS BETWEEN TWO SPACES (LOOK PEOPLE 3, 2026-12-12; the chair's
 * cure to unit 4). The proving People tab's sheet (src/styles/organicPeopleRoll.css) draws the point before a person's line
 * ("Name, role · house · standing") as generated content. A CSS hex escape takes the one white space after it as its own end,
 * so ' \00B7 ' reads as a space and a point with no space after it. This arm reads the rule's content as CSS reads it (the
 * escapes decoded by the syntax's own rule) and holds it to a space, the point, a space.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, test } from 'vitest';

const SHEET = readFileSync(resolve(process.cwd(), 'src', 'styles', 'organicPeopleRoll.css'), 'utf8');

/** A CSS string's value as CSS reads it: `\` and one to six hex digits, then one optional white space, is that character. */
function cssStringValue(literal) {
  const body = literal.slice(1, -1);
  return body.replace(/\\([0-9a-fA-F]{1,6})(\r\n|[ \t\r\n\f])?|\\(.)/g, (_, hex, _ws, ch) => (hex ? String.fromCodePoint(parseInt(hex, 16)) : ch));
}

/** The content of the one rule whose selector ends with `selector`. */
function contentOf(selector) {
  const rules = [...SHEET.matchAll(/([^{}]+)\{([^}]*)\}/g)].filter(([, sel]) => sel.trim().endsWith(selector));
  expect(rules, `one rule for ${selector}`).toHaveLength(1);
  const m = /content:\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")/.exec(rules[0][2]);
  expect(m, `${selector} draws a content string`).not.toBeNull();
  return cssStringValue(m[1]);
}

describe('the People row\'s generated point', () => {
  test('the reader of escapes reads as CSS reads: an escape takes one white space after it', () => {
    expect(cssStringValue("' \\00B7 '")).toBe(' ·');
    expect(cssStringValue("' \\00B7\\0020'")).toBe(' · ');
    expect(cssStringValue("' · '")).toBe(' · ');
  });
  // RE-AIMED BY FIXES 6, (T7b) (the owner's word of 2026-12-19, "Do fix 7", and the twenty-fourth chair's order of 01:36 UTC on
  // 2026-12-20: no line begins with the separating dot): the space before the point is a no-break space, so the point is held to the
  // word before it and a line folds only after the plain space that follows it; it still reads as a space, the point, a space
  test('the point before a person\'s line stands between a no-break space and a space', () => {
    expect(contentOf('.lk-people-parts::before')).toBe('\u00A0· ');
  });
});
