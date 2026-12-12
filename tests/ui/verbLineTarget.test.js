/**
 * verbLineTarget.test.js: A VERB IN A LINE OF WORDS DOES NOT MAKE THE LINE TALLER, AND ITS PRESS TARGET STAYS AS LARGE AS
 * IT IS (LOOK LEDGER 12, unit K7 of the kit; E-105 point 6 (b) (i); built as the narrow variant by the chair's ruling of
 * 17:19 UTC on 2026-12-12, E-123 point 4 (c), the bottom-anchored variant having covered more than today on Power and on
 * People). The kit's sheet (src/styles/organicDevices.css) gives a verb a least height of 44 px, which in a paragraph made
 * the line 44 px tall. In a paragraph the verb's box is now its words' height, and an invisible target 44 px tall, as wide
 * as the verb and centred on it, keeps the press where it was; a verb that stands alone on its line keeps its least height.
 * The rule is the kit's sheet's and nowhere else. A real browser's measure stands beside this arm in STATE (LOOK LEDGER 12,
 * K7): the tests' own DOM draws no height. Each clause has a plant that reds it (STATE, LOOK LEDGER 12, K7).
 */
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, test } from 'vitest';

const KIT = readFileSync(resolve(process.cwd(), 'src/styles/organicDevices.css'), 'utf8');
/** The declarations of the one rule whose selector is exactly `sel` in a sheet ('' where there is none). */
const rule = (css, sel) => {
  const esc = sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = css.match(new RegExp(`(?:^|\\n)${esc} \\{([^}]*)\\}`));
  return m ? m[1] : '';
};
/** Every selector of the sheet that sets a verb's least height, with the height it sets. */
const verbHeights = (css) => [...css.matchAll(/(?:^|\n)([^{}\n]*\.lk-verb[^{}\n]*) \{([^}]*)\}/g)]
  .filter((m) => /min-height:/.test(m[2]))
  .map((m) => [m[1].trim(), (m[2].match(/min-height: ([^;]+);/) || [])[1]]);

describe('(1) in a paragraph the verb is as tall as its words', () => {
  test('its least height is undone, and it stands as the target\'s frame', () => {
    expect(rule(KIT, 'p .lk-verb')).toMatch(/min-height: 0;/);
    expect(rule(KIT, 'p .lk-verb')).toMatch(/position: relative;/);
  });
});

describe('(2) its press target stays 44 px tall, as wide as the verb, centred on it, unseen', () => {
  test('the target', () => {
    const t = rule(KIT, 'p .lk-verb::after');
    expect(t).toMatch(/content: '';/);
    expect(t).toMatch(/position: absolute;/);
    expect(t).toMatch(/height: 2\.75rem;/);
    expect(t).toMatch(/left: 0; width: 100%;/);
    expect(t).toMatch(/top: 50%;/);
    expect(t).toMatch(/transform: translateY\(-50%\);/);
  });
  test('it draws nothing', () => {
    const t = rule(KIT, 'p .lk-verb::after');
    expect(t).toMatch(/content: '';/); // anchored: the target's rule is read and holds its own content
    expect(t).not.toMatch(/background|border|outline|box-shadow|color/);
  });
});

describe('(3) a verb alone on its line keeps its least height; the rule reaches a verb in a paragraph alone', () => {
  test('the verb\'s own rule keeps 44 px, and only the paragraph\'s rule undoes it', () => {
    expect(rule(KIT, '.lk-verb')).toMatch(/min-height: 2\.75rem;/);
    expect(verbHeights(KIT)).toEqual([['.lk-verb', '2.75rem'], ['p .lk-verb', '0']]);
  });
});

describe('(4) the rule is the kit\'s sheet\'s and nowhere else', () => {
  test('no other sheet of the product sets a verb\'s height or target', () => {
    const dirs = ['src/styles', 'src/components/organic'];
    const sheets = dirs.flatMap((d) => readdirSync(resolve(process.cwd(), d), { recursive: true })
      .filter((f) => String(f).endsWith('.css')).map((f) => `${d}/${f}`));
    expect(sheets).toContain('src/styles/organicDevices.css'); // anchored: the walk reaches the kit's own sheet
    for (const f of sheets.filter((s) => s !== 'src/styles/organicDevices.css')) {
      const css = readFileSync(resolve(process.cwd(), f), 'utf8');
      expect(verbHeights(css), f).toEqual([]);
      // anchored: the same sheet is read above, and the kit's own sheet holds the target this line looks for
      expect(css, f).not.toMatch(/\.lk-verb::after/);
    }
  });
});
