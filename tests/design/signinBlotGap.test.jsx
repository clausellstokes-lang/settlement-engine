/** @vitest-environment jsdom */
/**
 * tests/design/signinBlotGap.test.jsx: NEIGHBOURING BLOTS NEVER OVERLAP ON THE SIGN-IN FORM (FIXES 1, the twenty-third
 * chair's word of 14:49 UTC on 2026-12-19, after rows v-4 and v-6 of the census's table).
 *
 * The sign-in sheet's actions are drawn as the site's blot (the shared Button's `sf-blot`), and two of them stacked one
 * under the other stand 12 px further apart than the column's own gap: measured in the browser on the dialog over Forge,
 * /signin, /register and /reset-password at 1440 and 390 (FIXES 1's STATE), 12 px is the smallest at which no two of their
 * patches' rectangles meet, so no outline dealt to either can touch its neighbour. Held here: (1) the actions the rule
 * reaches are blots; (2) the rule stands at every width, for both columns the actions stack in, at 12 px or more.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SheetButton, SheetPlainButton, SheetOAuthButton } from '../../src/components/auth/sheetControls.jsx';

afterEach(cleanup);

/** The top-level rules of a sheet (outside any at-rule), each as its selectors and its declarations. */
function topRules(css) {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [];
  let depth = 0; let buf = '';
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (ch === '{') {
      if (depth === 0 && !buf.trim().startsWith('@')) {
        const end = src.indexOf('}', i);
        rules.push({ selectors: buf.split(',').map((s) => s.trim()), body: src.slice(i + 1, end) });
        buf = ''; i = end; continue;
      }
      depth += 1; buf = ''; continue;
    }
    if (ch === '}') { depth = Math.max(0, depth - 1); buf = ''; continue; }
    if (ch === ';' && depth === 0) { buf = ''; continue; }
    buf += ch;
  }
  return rules;
}

const css = readFileSync(join(__dirname, '../../src/styles/signinSheet.css'), 'utf8');
const marginFor = (selector) => {
  const rule = topRules(css).find((r) => r.selectors.includes(selector));
  const m = rule && /(?:^|;)\s*margin-top\s*:\s*(\d+(?:\.\d+)?)px/.exec(rule.body);
  return m ? Number(m[1]) : null;
};

describe('the sign-in form: stacked blots stand apart', () => {
  it('the actions the rule reaches are drawn as blots', () => {
    const { container } = render(
      <div>
        <SheetButton onClick={() => {}}>Sign in</SheetButton>
        <SheetPlainButton full onClick={() => {}}>Reset password</SheetPlainButton>
        <SheetOAuthButton label="Google" onClick={() => {}} />
      </div>,
    );
    const buttons = [...container.querySelectorAll('button')];
    expect(buttons).toHaveLength(3);
    for (const b of buttons) expect(b.className, b.textContent).toContain('sf-blot');
  });

  it('two stacked actions stand 12 px or more further apart, in the form and in the other ways in, at every width', () => {
    expect(marginFor('.sg .sg-signin-form > .sf-blot + .sf-blot'), 'the form').toBeGreaterThanOrEqual(12);
    expect(marginFor('.sg .sg-signin-ways > .sf-blot + .sf-blot'), 'the other ways in').toBeGreaterThanOrEqual(12);
  });
});
