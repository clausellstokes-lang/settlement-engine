/**
 * editKitInks.test.js: EVERY COLOUR OF THE EDIT KIT BY THE HOUSE'S NAME (EDIT KIT 2, K4b; Z-7 point 10 (b)). The kit's sheet
 * carries no colour literal and no fallback literal of its own; the four inks a maker may choose are the dossier's own, each
 * read by the name the dossier's sheets give it (body ink, secondary ink, the rubric, the slate), and the gold quill reads the
 * house's named gold for a mark on paper.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const sheet = readFileSync(resolve(process.cwd(), 'src/styles/editKit.css'), 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '');
const colorOf = (selector) => {
  const m = sheet.match(new RegExp(`\\${selector}\\s*\\{([^}]*)\\}`));
  return m && (m[1].match(/(?:^|;)\s*color:\s*([^;]+)/) || [])[1]?.trim();
};

describe('the kit\'s colours', () => {
  it('no colour literal and no fallback in any colour of the sheet', () => {
    expect(sheet).toMatch(/var\(--/);
    expect(sheet).not.toMatch(/#[0-9a-f]{3,8}\b/i); // anchored: the same sheet is found to hold variable colours on the line above
    expect(sheet).not.toMatch(/\b(?:rgb|rgba|hsl|hsla)\(/i); // anchored: the same sheet is found to hold variable colours above
    for (const [, value] of sheet.matchAll(/(?:^|[;{\s])(?:color|background(?:-color)?|border-color|fill|stroke)\s*:\s*([^;}]+)/g)) {
      expect(value.trim()).toMatch(/^(?:var\(--[\w-]+\)|none|transparent|currentColor|inherit)$/);
    }
  });
  it('the four inks are the dossier\'s own names, the gold quill the house\'s named gold', () => {
    expect(colorOf('.ek-ink-ink')).toBe('var(--_ink-body)');
    expect(colorOf('.ek-ink-sepia')).toBe('var(--_ink-secondary)');
    expect(colorOf('.ek-ink-red')).toBe('var(--_rubric)');
    expect(colorOf('.ek-ink-slate')).toBe('var(--lk-slate)');
    expect(colorOf('.ek-mark--gold')).toBe('var(--_entry)');
  });
});
