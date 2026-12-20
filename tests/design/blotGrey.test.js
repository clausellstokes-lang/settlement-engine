/**
 * tests/design/blotGrey.test.js: THE GREY BLOT's rules as written (BLOT 1; the owner's words of 2026-12-18, "Black means
 * chosen but let's add grey"; the twenty-third chair's six points). The browser case (e2e/blot-grey.spec.js) moves the
 * pointer; this file pins what the late sheet may and may not reach, by its text:
 *   (1) every rule stands where a pointer can hover, where masks are drawn and colours are not forced;
 *   (2) black under the pointer never reaches a press that cannot be pressed, a chosen one, a link inside a sentence, the
 *       painted top bar, the phone's bottom bar, the sign-in sheet or the pop-up;
 *   (3) the grey is found inside a set marked `data-blot-set`, by `:has()`, and painted in the late ink alone;
 *   (4) the fade is the site's ink time on its ink curve, and stands only where more motion is not refused;
 *   (5) the late sheet sets no size, padding, margin or font: nothing moves.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const code = readFileSync(resolve(process.cwd(), 'src', 'styles', 'blot.css'), 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '');
const grey = code.slice(code.indexOf('@media (not (forced-colors: active)) and (hover: hover) {'));

describe('the grey blot, as the late sheet writes it', () => {
  it('(1) stands inside the mask support, outside forced colours, where a pointer can hover', () => {
    expect(grey).not.toBe('');
    expect(code).toMatch(/@supports \(\(mask-image: none\) or \(-webkit-mask-image: none\)\) \{\s*@media \(not \(forced-colors: active\)\) and \(hover: hover\) \{/);
    // nothing of it outside that query
    expect(code.split('@media (not (forced-colors: active)) and (hover: hover)')[0]).not.toContain('--oc-btn-blotgrey');
    expect(code.split('@media (not (forced-colors: active)) and (hover: hover)')[0]).not.toContain('--blot-hover-ink');
  });

  it('(2) black under the pointer: never inert, never chosen, never in a sentence, the painted bars or the sign-in', () => {
    const heads = [...grey.matchAll(/([^{}]+):hover \{\s*--blot-hover-ink: var\(--oc-btn-blotchosen\);/g)].map((m) => m[1]);
    expect(heads).toHaveLength(1);
    // RE-AIMED (CURES AFTER 15, item (9), the chair's word of 09:54 UTC on 2026-12-19): this read ':not([aria-current]:not(
    // [aria-current="false"]))', every current one left out; the bookmark's current section link now takes the black (it can be
    // pressed), every other current one still left out (tests/design/blotCurrentSectionLink.test.js asks the document).
    for (const not of [':not(:disabled)', ':not([aria-disabled="true"])', ':not([aria-pressed="true"])', ':not([aria-checked="true"])',
      ':not([aria-selected="true"])', ':not(:not(.lk-sl-list *)[aria-current]:not([aria-current="false"]))', ':not(p *)', ':not([data-sf-arrow-header] *)',
      ':not([data-sf-bottom-nav] *)', ':not(.sg-signin-sheet *)', ':not([aria-labelledby="auth-modal-title"] *)']) {
      expect(heads[0], `black under the pointer must carry ${not}`).toContain(not);
    }
    // the words on it take the paper's colour, through the link's sign as well
    expect(grey).toContain('--sf-link-ink: var(--oc-btn-blotchosenink);');
    // a coloured blot is not among the presses: its own rule (G6) deepens it a step
    expect(heads[0]).not.toMatch(/\.sf-blot\b/);
  });

  it('(3) the grey: inside a marked set, by :has(), in the late ink', () => {
    expect(grey).toMatch(/\[data-blot-set\]:has\([^{]*:hover\)\s*:is\([^{]*\)[^{]*::before \{\s*background-color: var\(--oc-btn-blotgrey\);/);
    expect(readFileSync(resolve(process.cwd(), 'src', 'styles', 'blot-inks.css'), 'utf-8')).toContain('--oc-btn-blotgrey: #706A5C;');
    expect(grey).not.toMatch(/#[0-9a-fA-F]{3,8}\b/); // no raw colour in these rules: the names' file holds them
  });

  it('(4) the fade: the ink time on the ink curve, only where more motion is not refused', () => {
    const fade = code.slice(code.indexOf('and (prefers-reduced-motion: no-preference) {'));
    expect(fade).toContain('transition: background-color var(--oc-motion-ink) var(--oc-ease-ink);');
    expect(code.split('and (prefers-reduced-motion: no-preference)')[0]).not.toContain('var(--oc-motion-ink)');
  });

  it('(5) nothing of it sets a size, a padding, a margin or a font', () => {
    expect(grey).not.toMatch(/(^|[\s;{])(width|height|min-width|min-height|padding|margin|font-size|font-weight|border-width|line-height)\s*:/);
  });
});
