/**
 * surveyorDoorPress.test.js — THE SURVEYOR DOOR TAKES THE POINTER AT DESK WIDTH (P16b).
 *
 * ⛔ MEASURED 2026-12-06 (SITE-DEFECTS B, the sixteenth chair's ruling P16b) in Chromium on a production
 * build, a paid account, /create at 1440 and 1024: at rest the element at the door's centre IS the door
 * (twelve routes, both widths), but a click never opened it. On mouse-down the door's transform went from
 * `translateY(-16px)` to `scale(0.985) translateY(1px)`: the shared press give (`.oc-m-press:active`,
 * src/styles/organic.css) REPLACED the door's centring transform, the door dropped ~17 px under the
 * pointer, the press landed on the door and the release on <main>, and no click fired. It opened by
 * keyboard only.
 *
 * What is held, by the rule that caused it: the press give sets `transform` on :active (the anchor), and
 * the door centres itself by a property that composes with that, never by `transform`.
 */
import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const read = (rel) => readFileSync(join(process.cwd(), rel), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const rule = (css, selector) => {
  const esc = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = new RegExp(`(?:^|\\})\\s*${esc}\\s*\\{([^}]*)\\}`).exec(css);
  return m ? m[1] : null;
};

describe('the Surveyor door and the press give (P16b)', () => {
  test('anchor: the press give moves an element by `transform` while pressed', () => {
    expect(rule(read('src/styles/organic.css'), '.oc-m-press:active')).toMatch(/transform\s*:/);
  });

  test('the door centres itself by a property the press cannot replace', () => {
    // the door's rules left the render-blocking sheet with the lazy door (CURES REDS 2: src/styles/siteLate.css)
    const door = rule(read('src/styles/siteLate.css'), '.sf-door-tab');
    expect(door, 'anchor: the door has its rule').toBeTruthy();
    expect(door, 'the door is centred by `transform`, which the press replaces (P16b)').not.toMatch(/(^|[;\s])transform\s*:/); // anchored: door is the live .sf-door-tab rule body, proven present on the line above and matched for `translate` below
    expect(door).toMatch(/(^|[;\s])translate\s*:\s*0\s+-50%/);
  });
});
