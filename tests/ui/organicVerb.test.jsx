/** @vitest-environment jsdom */
/**
 * organicVerb.test.jsx: THE KIT'S VERB CAN CARRY AN ACTION (LOOK LEDGER 3, unit K2; the measure in the look's STATE; E-52
 * point 2 for the rail's needs; E-51 point 3 (d)(i) for the selection of two). The form, as ruled: a verb handed an
 * address draws an anchor, as today, to the byte; handed an action, it draws a button with the same drawing. One arm a
 * behaviour:
 *   (1) handed an address, today's anchor exactly (both drawings: plain and launch);
 *   (2) handed an action, a real button the keyboard reaches, the same classes and words, no mark of its own; a press
 *       calls the action once;
 *   (3) the same drawing: the sheet's rule for the button undoes every mark a button draws of its own;
 *   (4) disabled and busy: inert, the action never called;
 *   (5) the hint is its description under a stable name (`{id}-hint`, the live rail's spelling); shown under the main
 *       verb, shown on hover and focus for the others;
 *   (6) a cost said beside it, and a state said in words ("Available at launch"), each part of its description;
 *   (7) the main verb is drawn heavier than its siblings;
 *   (8) a selection of two: `pressed` said as aria-pressed; what opens a set: `expanded` and `controls`; `haspopup`.
 */
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Verb } from '../../src/components/organic/Devices.jsx';

afterEach(() => cleanup());
const html = (el) => renderToStaticMarkup(el);
const css = readFileSync(resolve(process.cwd(), 'src/styles/organicDevices.css'), 'utf-8');
const rule = (sel) => {
  const at = css.indexOf(`${sel} {`);
  return at < 0 ? '' : css.slice(at + sel.length + 2, css.indexOf('}', at));
};

describe('the kit\'s verb (unit K2)', () => {
  it('(1) handed an address, it draws today\'s anchor to the byte', () => {
    expect(html(<Verb href="#crisis">Open the crisis</Verb>)).toBe('<a class="lk-verb" href="#crisis"><span class="lk-verb__text">Open the crisis</span></a>');
    expect(html(<Verb launch>Export PDF</Verb>)).toBe('<a class="lk-verb lk-verb--launch" href="#"><span class="lk-verb__text">Export PDF</span></a>');
  });

  it('(2) handed an action, a real button the keyboard reaches; a press calls the action once', () => {
    const act = vi.fn();
    const { container } = render(<Verb onAction={act}>Session Mode</Verb>);
    const b = container.querySelector('button');
    expect(b, 'a button').toBeTruthy();
    expect(container.querySelector('a')).toBeNull();
    expect(b.getAttribute('type')).toBe('button');
    expect(b.tabIndex).toBe(0);
    expect(b.classList.contains('lk-verb')).toBe(true);
    expect(b.querySelector('.lk-verb__text')?.textContent).toBe('Session Mode');
    expect(b.hasAttribute('style'), 'no inline mark of its own').toBe(false);
    b.focus();
    expect(document.activeElement).toBe(b);
    fireEvent.click(b);
    expect(act).toHaveBeenCalledTimes(1);
    const launched = html(<Verb onAction={act} launch>Export PDF</Verb>);
    expect(launched).toMatch(/^<button [^>]*class="[^"]*\blk-verb\b[^"]*\blk-verb--launch\b[^"]*"[^>]*><span class="lk-verb__text">Export PDF<\/span><\/button>$/);
    expect(launched, 'no inline mark when typeset').not.toMatch(/style=/); // anchored: the line above proves launched is the whole launch verb
  });

  it('(3) the same drawing: the button\'s own marks are undone by the sheet', () => {
    const r = rule('.lk-verb--act');
    for (const d of ['margin: 0', 'padding: 0', 'border: 0', 'background: none', 'font: inherit', 'cursor: pointer']) expect(r, d).toContain(d);
    const at = (s) => css.indexOf(`${s} {`);
    expect(at('.lk-verb--act'), 'the launch drawing comes after the undoing').toBeLessThan(at('.lk-verb--launch'));
    expect(css).toMatch(/\.lk-verb--act\.sf-btn:hover:not\(:disabled\)[^{]*\{[^}]*background-color: transparent/);
  });

  it('(4) disabled and busy are inert: the action is never called', () => {
    const act = vi.fn();
    const { container } = render(<><Verb onAction={act} disabled>Edit (Cartographer)</Verb><Verb onAction={act} busy>Forging...</Verb></>);
    const [d, b] = container.querySelectorAll('button');
    expect(d.disabled).toBe(true);
    expect(b.disabled).toBe(true);
    fireEvent.click(d); fireEvent.click(b);
    expect(act).not.toHaveBeenCalled();
  });

  it('(5) the hint is its description under a stable name; shown under the main verb, on hover and focus for the rest', () => {
    const { container, rerender } = render(<Verb id="polish" onAction={() => {}} hint="Streams section by section.">Polish with AI</Verb>);
    const b = container.querySelector('button');
    const hint = container.querySelector('#polish-hint');
    expect(hint?.textContent).toBe('Streams section by section.');
    expect(b.getAttribute('aria-describedby')).toBe('polish-hint');
    expect(hint.closest('button'), 'the hint is not part of the name').toBeNull();
    rerender(<Verb id="polish" onAction={() => {}} hint="Streams section by section.">Polish with AI</Verb>);
    expect(container.querySelector('#polish-hint')).toBeTruthy();
    expect(container.querySelector('.lk-verbline').classList.contains('lk-verbline--main')).toBe(false);
    expect(css).toMatch(/\.lk-verbline:not\(\.lk-verbline--main\) > \.lk-verb__hint \{[^}]*display: none/);
    expect(css).toMatch(/\.lk-verbline:hover > \.lk-verb__hint, \.lk-verbline:focus-within > \.lk-verb__hint \{[^}]*display: block/);
    expect(rule('.lk-verbline--main > .lk-verb__hint')).toContain('display: block');
  });

  it('(6) a cost beside it and a state in words, each part of its description', () => {
    const { container } = render(<Verb id="export" onAction={() => {}} cost="12 credits" note="Available at launch" hint="A file to keep.">Export Dossier</Verb>);
    const b = container.querySelector('button');
    expect(b.getAttribute('aria-describedby')).toBe('export-cost export-note export-hint');
    expect(container.querySelector('#export-cost')?.textContent).toBe('12 credits');
    expect(container.querySelector('#export-note')?.textContent).toBe('Available at launch');
    expect(b.textContent, 'the name is the verb\'s words alone').toBe('Export Dossier');
    const note = rule('.lk-verb__note');
    expect(note).toContain('color: var(--lk-launch-edge)');
    expect(note).toContain('font-size: var(--lk-t5)');
    expect(note, 'no box').not.toMatch(/background|border/); // anchored: the two lines above prove note is the note's own rule
  });

  it('(7) the main verb is drawn heavier than its siblings', () => {
    const { container } = render(<Verb id="canonize" main onAction={() => {}} hint="Lock it for play.">Canonize for Campaign</Verb>);
    expect(container.querySelector('button').classList.contains('lk-verb--main')).toBe(true);
    expect(container.querySelector('.lk-verbline').classList.contains('lk-verbline--main')).toBe(true);
    const m = rule('.lk-verb--main');
    expect(m).toContain('font-size: var(--lk-t4)');
    expect(m).toContain('font-weight: 800');
  });

  it('(8) a selection of two says which is pressed; what opens a set says whether it is open', () => {
    const { container } = render(<>
      <Verb onAction={() => {}} pressed>Narrative</Verb>
      <Verb onAction={() => {}} pressed={false}>Raw simulation</Verb>
      <Verb onAction={() => {}} expanded={false} controls="rail-actions">Actions</Verb>
      <Verb onAction={() => {}} haspopup="dialog">Export Dossier</Verb>
    </>);
    const [n, r, a, e] = container.querySelectorAll('button');
    expect(n.getAttribute('aria-pressed')).toBe('true');
    expect(r.getAttribute('aria-pressed')).toBe('false');
    expect(a.getAttribute('aria-expanded')).toBe('false');
    expect(a.getAttribute('aria-controls')).toBe('rail-actions');
    expect(e.getAttribute('aria-haspopup')).toBe('dialog');
    expect(e.hasAttribute('aria-pressed')).toBe(false);
    expect(css).toMatch(/\.lk-verb\[aria-pressed='true'\] \.lk-verb__text \{[^}]*text-decoration-color: var\(--_rubric\)/);
  });

  it('(9) a verb draws one underline, its words\' own, on a page and off one, as an anchor and as a button (unit K4)', () => {
    // The sheets' own cascade for `text-decoration` (the shorthand and its line), read rule by rule: the app's eager sheet
    // (organic.css, with its prose link rule) and then the kit's; the browser's own underline of a link beneath both. Each
    // rule that sets the line and matches the element is weighed by its selector's specificity, then by its order.
    const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');
    const rulesOf = (text) => {
      const out = []; const s = strip(text); let depth = 0; let start = 0; const heads = [];
      for (let i = 0; i < s.length; i += 1) {
        if (s[i] === '{') { heads.push(s.slice(start, i).trim()); depth += 1; start = i + 1; }
        else if (s[i] === '}') {
          const head = heads.pop(); depth -= 1;
          if (head && !head.startsWith('@')) out.push({ selectors: head.split(',').map((x) => x.trim()), body: s.slice(start, i) });
          start = i + 1;
        }
      }
      return out;
    };
    const lineOf = (body) => {
      const m = [...body.matchAll(/(?:^|;)\s*text-decoration(?:-line)?\s*:\s*([^;]+)/g)].at(-1);
      return m ? (/underline/.test(m[1]) ? 'underline' : /none/.test(m[1]) ? 'none' : null) : null;
    };
    const specificity = (sel) => {
      const x = sel.replace(/:where\([^)]*\)/g, '').replace(/:not\(([^)]*)\)/g, ' $1');
      const ids = (x.match(/#[\w-]+/g) || []).length;
      const cls = (x.match(/\.[\w-]+|\[[^\]]*\]|(?<!:):(?!:)[\w-]+/g) || []).length;
      const types = (x.replace(/\[[^\]]*\]/g, '').match(/(?:^|[\s>+~])[a-z][\w-]*|::[\w-]+/gi) || []).length;
      return ids * 1e6 + cls * 1e3 + types;
    };
    // organic.css, then the kit's own sheet that carries the prose link rule since CURES REDS 2, unit 6 (organicKit.css).
    const app = readFileSync(resolve(process.cwd(), 'src/styles/organic.css'), 'utf-8')
      + readFileSync(resolve(process.cwd(), 'src/styles/organicKit.css'), 'utf-8');
    const rules = [...rulesOf(app), ...rulesOf(css)].map((r, order) => ({ ...r, order, line: lineOf(r.body) })).filter((r) => r.line);
    const drawn = (el) => {
      let best = el.tagName === 'A' && el.hasAttribute('href') ? { w: -1, order: -1, line: 'underline' } : { w: -1, order: -1, line: 'none' };
      for (const r of rules) for (const sel of r.selectors) {
        let hit; try { hit = el.matches(sel); } catch { hit = false; }
        const w = hit ? specificity(sel) : -2;
        if (hit && (w > best.w || (w === best.w && r.order > best.order))) best = { w, order: r.order, line: r.line };
      }
      return best.line;
    };
    const forms = (
      <>
        <Verb href="#a">Open the crisis</Verb>
        <Verb onAction={() => {}}>Session Mode</Verb>
        <Verb onAction={() => {}} main hint="Lock it for play.">Canonize for Campaign</Verb>
        <Verb onAction={() => {}} pressed>Enhanced</Verb>
        <Verb launch href="#l">Export PDF</Verb>
        <Verb launch onAction={() => {}}>Export PDF</Verb>
      </>
    );
    const { container } = render(<><article className="lk-page"><div className="oc-prose">{forms}</div>{forms}</article>{forms}</>);
    const verbs = [...container.querySelectorAll('.lk-verb')];
    expect(verbs.length).toBe(18);
    for (const v of verbs) {
      const where = `${v.tagName.toLowerCase()} "${v.textContent}" ${v.closest('.lk-page') ? 'on a page' : 'off a page'}${v.closest('.oc-prose') ? ' in prose' : ''}`;
      const words = v.querySelector('.lk-verb__text');
      expect(drawn(v), `${where}: the verb itself draws no underline`).toBe('none');
      expect(drawn(words), `${where}: its words draw their own`).toBe(v.classList.contains('lk-verb--launch') ? 'none' : 'underline');
    }
  });
});
