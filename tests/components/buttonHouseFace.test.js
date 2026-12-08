/**
 * buttonHouseFace.test.js — A BUTTON WITH NO FACE OF ITS OWN TAKES THE HOUSE'S (P22).
 *
 * ⛔ MEASURED 2026-12-06 (SITE-DEFECTS B, the sixteenth chair; COMMON-SITE-DEFECTS.md
 * section B, P22) in Chromium on /create, a paid account, 1440 and 390: the two mode cards
 * ("Basic Generate", "Advanced Generate") are buttons and drew in Arial, and so did the
 * Surveyor composer's send button. A <button> does not inherit the page's face: the
 * browser's own sheet gives it the system's, so every button no rule names falls to it.
 *
 * What is held: the global sheet names, for every button, the same face the body names.
 * A button that sets its own face (inline or by a class) still wins over a type selector,
 * so this moves only the buttons that had none.
 */
import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const CSS = readFileSync(join(process.cwd(), 'src/index.css'), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '');

/** The declarations of every top-level rule whose selector list is exactly `sel`. */
function rulesFor(sel) {
  return [...CSS.matchAll(/(?<=^|\})\s*([^{}@]+?)\s*\{([^{}]*)\}/g)]
    .filter(m => m[1].trim() === sel)
    .map(m => m[2]);
}
const faceIn = (decls) => (/font-family\s*:\s*([^;]+);?/.exec(decls) || [])[1]?.trim();

describe('the house face on buttons (P22)', () => {
  test('the body names the house face (anchor)', () => {
    const body = rulesFor('body').map(faceIn).find(Boolean);
    expect(body).toMatch(/Nunito/);
  });

  test('every button with no face of its own takes the body\'s face', () => {
    const body = rulesFor('body').map(faceIn).find(Boolean);
    const button = rulesFor('button').map(faceIn).find(Boolean);
    expect(button, 'a <button> no rule names falls to the browser\'s Arial (P22)').toBeTruthy();
    expect(button).toBe(body);
  });
});
