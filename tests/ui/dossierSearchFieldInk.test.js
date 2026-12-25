/**
 * THE SEARCH FIELD'S TEMPORARY TEXT IS READABLE ON THE PAPER (the twenty-fourth chair's ruling of 07:40 UTC on 2026-12-20,
 * after the example words of AA-9 point 3): a settlement's search field (`.lk-search`) gives its temporary text the second ink
 * at full strength, never the browser's own grey, and a temporary text that does not fit ends in an ellipsis. By the
 * contrast pin's own formula (WCAG relative luminance, as `tests/design/contrast.test.js` reads it) the second ink on the
 * darkest paper token passes the floor of 4.5 to 1.
 *
 * THE DOSSIER'S OWN LINE IS SEEN AT A GLANCE (2026-12-24, by the owner's yes to "the dossier's search line is easy to miss"): the
 * kit's slip stays as it is for the pages that use it, and the line at a dossier's head (`.lk-chrome-search .lk-search`,
 * styles/organicChrome.css) is upright, in the site's sans, its waiting words, its magnifying glass and the line beneath them in the
 * body's ink, at 7 to 1 or more on the darkest paper; still no box.
 */
import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { INK } from '../../src/design/organic/ink.js';
import { PARCH_100 } from '../../src/components/theme.js';
import { dayOf } from '../helpers/dayColour.js';

const SHEET = readFileSync(join(process.cwd(), 'src/styles/organicDevices.css'), 'utf8');
const ruleOf = (selector) => (SHEET.match(new RegExp(`${selector.replace(/[.:]/g, (c) => `\\${c}`)}\\s*\\{([^}]*)\\}`)) || [])[1] || null;

function channel(c) { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }
function luminance(hex) { const n = parseInt(/^#([0-9a-f]{6})$/i.exec(dayOf(hex).trim())[1], 16); return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255); }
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

describe("the dossier's own search line", () => {
  const CHROME = readFileSync(join(process.cwd(), 'src/styles/organicChrome.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  /** What a rule of the line declares, each property's value; null where the sheet has no such rule. */
  const declared = (selector) => {
    const m = CHROME.match(new RegExp(`(?:^|\\})\\s*${selector.replace(/[.:]/g, (c) => `\\${c}`)}\\s*\\{([^}]*)\\}`));
    return m && Object.fromEntries(m[1].split(';').map((d) => d.trim()).filter(Boolean).map((d) => { const i = d.indexOf(':'); return [d.slice(0, i).trim(), d.slice(i + 1).trim()]; }));
  };
  const field = declared('.lk-chrome-search .lk-search');
  const waiting = declared('.lk-chrome-search .lk-search::placeholder');
  const glass = declared('.lk-chrome-search .lk-chrome-glass');

  test('upright, in the site\'s sans; its waiting words, its glass and the line beneath them in one ink', () => {
    expect([field['font-style'], field['font-family']]).toEqual(['normal', 'var(--_sans)']);
    expect([waiting.color, glass.color, field['border-bottom-color']]).toEqual(['var(--_ink-body)', 'var(--_ink-body)', 'var(--oc-rule, var(--_ink-body))']); // by day the one ink; by night a strong line has a tone of its own (styles/night.css)
    expect(field.color, 'what is typed stands a step darker').toBe('var(--_ink-strong)');
  });
  test('TRUTH: that ink on the darkest paper token passes 7 to 1', () => {
    expect(ratio(INK.body, PARCH_100)).toBeGreaterThanOrEqual(7);
    expect(ratio(INK.strong, PARCH_100)).toBeGreaterThan(ratio(INK.body, PARCH_100));
  });
  test('no box: neither the line nor its glass brings a ground, a frame or a shadow', () => {
    const boxes = (rule) => Object.keys(rule).filter((p) => /^(background|border(?!-bottom-color)|outline|box-shadow)/.test(p));
    expect([boxes(field), boxes(waiting), boxes(glass)]).toEqual([[], [], []]);
  });
  test('a press on the glass writes in the field, whose words begin after it', () => {
    expect(glass['pointer-events']).toBe('none');
    expect(parseFloat(field['padding-left']), 'the field\'s room holds the glass').toBeGreaterThan(parseFloat(glass.width));
  });
});
