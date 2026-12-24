/**
 * tests/design/blotFaint.test.js: THE FAINT BLOT's rule as written (the owner, 2026-12-23, after two example pictures: behind every
 * choice that is not chosen lies a wash that has dried, found by whoever looks for a button, unnoticed by whoever reads). The
 * browser case (e2e/blot-faint.spec.js) measures the tone; this file pins what the late sheet may and may not do, by its text:
 *   (1) it stands on touch screens too: outside every hover block, on the screen alone, where masks draw, never in forced colours;
 *   (2) it reaches the very presses that turn black under the pointer, by the same head: never one that is chosen, cannot be
 *       pressed, or stands in the bookmark, the painted bars or the sign-in;
 *   (3) it is one still border image: no layer, no transition, nothing that takes room, and nothing where no script dealt it.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const code = readFileSync(resolve(process.cwd(), 'src', 'styles', 'blot.css'), 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '');
const RULE = /@supports \(\(mask-image: none\) or \(-webkit-mask-image: none\)\) \{\s*@media screen and \(not \(forced-colors: active\)\) \{([^{}]+)\{([^{}]+)\}\s*\}\s*\}/;
const [, head = '', body = ''] = RULE.exec(code) || [];
const flat = (s) => s.replace(/\s+/g, ' ').trim();

describe('the faint blot, as the late sheet writes it', () => {
  it('(1) one rule, on the screen, where masks draw, outside forced colours and outside every hover block', () => {
    expect(body).toContain('--blot-own-faint');
    expect(code.split('--blot-own-faint')).toHaveLength(2);
    expect(code.indexOf('--blot-own-faint')).toBeLessThan(code.indexOf('(hover: hover)'));
  });

  it('(2) its head is the black\'s own: whatever turns black under the pointer, and nothing else', () => {
    const black = /([^{}]+):hover \{\s*--blot-hover-ink: var\(--oc-btn-blotchosen\);/.exec(code);
    expect(flat(head)).toBe(flat(black[1]));
    for (const not of [':not(:disabled)', ':not([aria-pressed="true"])', ':not([aria-checked="true"])', ':not([aria-selected="true"])', ':not([data-sf-arrow-header] *)',
      ':not([data-sf-bottom-nav] *)', ':not(.sg-signin-sheet *)', ':not([aria-labelledby="auth-modal-title"] *)', ':not(:is(.lk-dr, .lk-dr-frame :is(.lk-sl-jump, .lk-dr-row__menu)) *)']) { // RE-AIMED (2026-12-24): the lines the row's "Actions" unfolds stand beneath it, a part of the bookmark still
      expect(head, `the faint blot must carry ${not}`).toContain(not);
    }
  });

  it('(3) one still border image, whose room is the measured one; no script, no image', () => {
    expect(flat(body)).toBe('border-image: var(--blot-own-faint, none) 0 fill / 0 / var(--blot-faint-t) var(--blot-faint-r) var(--blot-faint-b) var(--blot-faint-l) !important;');
    expect(flat(head).endsWith('*)'), 'the control itself, no layer of it').toBe(true);
  });
});
