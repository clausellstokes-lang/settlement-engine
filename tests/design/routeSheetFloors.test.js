/**
 * routeSheetFloors.test.js: THE OWNER'S FLOORS IN THE STYLE SHEETS (Z-6 point 4; Z-7 point 5 (a) and (d)).
 *
 * The owner's floors: nothing under 14 px on a desk, nothing under 12 px on a phone. The inline census
 * (tests/components/phoneChromeFloor.census.test.js) reads JSX `fontSize` sites only, and the sizes moved into
 * style sheets, one of which set text under the floors. So this arm reads every font-size of every style sheet a
 * route (or the shell) reaches, resolved at a phone's width (390) and a desk's (1440), against those floors.
 *
 * THE SHEETS COME FROM THE ROUTER, as the census's tree does (tests/helpers/routeClosure.js, FOLLOW_ALL): every
 * `.css` that a route's import closure, or the shell's (main.jsx, App.jsx), imports.
 *
 * HOW A SIZE IS RESOLVED: px; rem (x16); vw at the width; var() through every sheet's custom properties under
 * `src/`, at the width (a definition inside a media block counts only where its media holds; within one sheet and
 * one selector the last that holds wins, as the cascade has it; across sheets and selectors the smallest wins);
 * clamp(), min(), max(), calc(). A declaration inside a media block is judged only at the widths where it holds.
 * A size relative to its parent (em, %, inherit, a container unit) is not judged here: its parent is.
 *
 * A LAYOUT DEVICE (font-size 0, to close the gaps between inline blocks) draws no text. It is never excused by a
 * size: each is named below with its file, and checked to draw no text (every child it holds is given a size
 * that clears both floors, and the markup that carries its class holds no words of its own).
 */
import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from '@babel/parser';

import { rulesOf, mediaHolds, holdsAt, customPropertiesOf, resolveLength, reachedSheets, everySheetUnderSrc } from '../helpers/sheetReader.js';
import { PHONE_CHROME_FLOOR } from '../../src/design/proseScale.js';

const ROOT = process.cwd();
/** The owner's floors (Z-7 point 5): a phone's 12 px is the chrome floor of proseScale.js; a desk's is 14 px. */
const WIDTHS = Object.freeze([
  Object.freeze({ W: 390, floor: PHONE_CHROME_FLOOR }),
  Object.freeze({ W: 1440, floor: 14 }),
]);

/** The layout devices, each by its sheet, its selector and the markup that carries its class. */
// RE-AIMED 2026-12-22 (RUN 2, rows 532 and 543): the one device, `.lk-houses-links`, prints its commas in the markup now and takes a real
// size, so no size of nought stands in any sheet. A new one is named here with its sheet, selector, class and markup.
/** @type {ReadonlyArray<{ sheet: string, selector: string, className: string, markup: string }>} */
const LAYOUT_DEVICES = Object.freeze([]);

/** The forms a size may take and go unjudged: relative to its parent. */
const RELATIVE = /^(inherit|initial|unset|smaller|larger|-?[\d.]+(em|%)|.*\dcq(i|w|h|b|min|max)\b.*)$/;

/**
 * Every font-size of a set of sheets, judged at each width: { judged, reds, unjudged, zeros }. Within one sheet and
 * one selector, the last declaration whose media holds at a width is the one judged there, as the cascade has it.
 */
function judgeSheets(reached, defs) {
  const reds = []; const unjudged = []; const zeros = []; let judged = 0;
  for (const [file, css] of reached) {
    const rules = rulesOf(css);
    for (const { W, floor } of WIDTHS) {
      const lastOf = new Map();
      for (const r of rules) {
        if (!holdsAt(r.conds, W)) continue;
        for (const d of r.body.matchAll(/(?:^|;|\s)font-size\s*:\s*([^;]+)/g)) lastOf.set(r.selector, d[1].trim());
      }
      for (const [selector, value] of lastOf) {
        const px = resolveLength(value, W, defs);
        if (px == null) { unjudged.push({ file, selector, value }); continue; }
        judged++;
        if (px === 0) { zeros.push({ file, selector, W }); continue; }
        if (px < floor - 1e-6) reds.push({ file, selector, value, W, px: Math.round(px * 100) / 100, floor });
      }
    }
  }
  return { judged, reds, unjudged, zeros };
}

/** The words a JSX element of a class holds of its own: its text children, and the strings its expressions write. */
function ownWordsOf(source, className) {
  const ast = parse(source, { sourceType: 'module', plugins: ['jsx'] });
  const found = [];
  const stringsOf = (node) => {
    if (!node || typeof node !== 'object') return [];
    if (node.type === 'JSXElement' || node.type === 'JSXFragment') return [];
    if (node.type === 'StringLiteral') return [node.value];
    if (node.type === 'TemplateLiteral') return node.quasis.map((q) => q.value.cooked);
    return Object.entries(node).filter(([k]) => !['loc', 'start', 'end'].includes(k)).flatMap(([, v]) => (Array.isArray(v) ? v.flatMap(stringsOf) : stringsOf(v)));
  };
  (function visit(node) {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'JSXElement') {
      const cls = node.openingElement.attributes.find((a) => a.type === 'JSXAttribute' && a.name.name === 'className');
      if (cls && cls.value && cls.value.type === 'StringLiteral' && cls.value.value.split(/\s+/).includes(className)) {
        const words = [];
        for (const c of node.children) {
          if (c.type === 'JSXText') words.push(c.value);
          else if (c.type === 'JSXExpressionContainer') words.push(...stringsOf(c.expression));
        }
        found.push(words);
      }
    }
    for (const [k, v] of Object.entries(node)) {
      if (k === 'loc') continue;
      if (Array.isArray(v)) v.forEach(visit); else if (v && typeof v === 'object') visit(v);
    }
  })(ast);
  return found;
}

// ── the cases ───────────────────────────────────────────────────────────────────────────────────────────────
describe('THE OWNER\'S FLOORS IN THE STYLE SHEETS (Z-7 point 5)', () => {
  test('controls: the reading finds a size under each floor, honours media, the cascade within a sheet, and a device', () => {
    const sheets = new Map([
      ['a.css', ':root { --a: 12px; } @media (min-width: 640px) { :root { --a: 14px; } } .x { font-size: var(--a); }'],
      ['b.css', '.under { font-size: 0.68rem; } @media (max-width: 600px) { .phone { font-size: 11px; } } @media print { .p { font-size: 8px; } }'],
      ['c.css', '.fluid { font-size: clamp(0.75rem, 0.7372rem + 0.0568vw, 0.7813rem); } .rel { font-size: 0.85em; } .dev { font-size: 0; }'],
      ['d.css', '@media (max-width: 40rem) { .rem { font-size: 11.5px; } } .imp { font-size: 16px !important; }'],
      ['e.css', '.desk { font-size: 0.8rem; } @media (min-width: 640px) { .desk { font-size: 0.875rem; } }'],
    ]);
    const defs = customPropertiesOf(sheets);
    const { reds, unjudged, zeros } = judgeSheets(sheets, defs);
    const key = (r) => `${r.selector}@${r.W}`;
    expect(reds.map(key).sort()).toEqual(['.fluid@1440', '.phone@390', '.rem@390', '.under@1440', '.under@390']);
    expect(resolveLength('var(--a)', 390, defs)).toBe(12);
    expect(resolveLength('var(--a)', 1440, defs)).toBe(14);
    expect(unjudged.map((u) => u.value)).toEqual(['0.85em', '0.85em']);
    expect(reds.filter((r) => r.selector === '.desk')).toEqual([]); // the later declaration at the desk wins there
    expect(zeros.map(key)).toEqual(['.dev@390', '.dev@1440']);
    expect(mediaHolds('(max-width: 600px)', 390)).toBe(true);
    expect(mediaHolds('(max-width: 600px)', 1440)).toBe(false);
    expect(mediaHolds('print', 390)).toBe(false);
    expect(mediaHolds('(prefers-reduced-motion: reduce)', 1440)).toBe(true);
  });

  test('every font-size of every sheet a route reaches clears the owner\'s floors at 390 and 1440', async () => {
    const reached = await reachedSheets();
    const defs = customPropertiesOf(everySheetUnderSrc());
    const { judged, reds } = judgeSheets(reached, defs);
    // Anti-vacuity: the reach measured on 2026-12-18 (70 sheets; 646 sizes judged at the two widths, one per selector and width).
    expect(reached.size).toBeGreaterThanOrEqual(70);
    expect(judged).toBeGreaterThanOrEqual(640);
    expect(reds.map((r) => `${r.file} ${r.selector} ${r.value} at ${r.W}: ${r.px} px under ${r.floor}`)).toEqual([]);
  });

  test('a size this arm cannot resolve is one relative to its parent, never a form it was not taught', async () => {
    const reached = await reachedSheets();
    const { unjudged } = judgeSheets(reached, customPropertiesOf(everySheetUnderSrc()));
    expect(unjudged.filter((u) => !RELATIVE.test(u.value.replace(/!important/i, '').trim()))).toEqual([]);
  });

  test('a size of nought is a named layout device, and each one draws no text', async () => {
    const reached = await reachedSheets();
    const defs = customPropertiesOf(everySheetUnderSrc());
    const { zeros } = judgeSheets(reached, defs);
    const named = new Set(LAYOUT_DEVICES.map((d) => `${d.sheet} ${d.selector}`));
    expect([...new Set(zeros.map((z) => `${z.file} ${z.selector}`))].sort()).toEqual([...named].sort());
    for (const dev of LAYOUT_DEVICES) {
      // every child it holds is given a size that clears both floors
      const childRules = rulesOf(readFileSync(join(ROOT, dev.sheet), 'utf8'))
        .filter((r) => r.selector === `${dev.selector} > *` && /font-size\s*:/.test(r.body));
      expect(childRules.length, `${dev.selector} > * sets a size`).toBeGreaterThan(0);
      for (const r of childRules) {
        const value = r.body.match(/font-size\s*:\s*([^;]+)/)[1];
        for (const { W, floor } of WIDTHS) expect(resolveLength(value, W, defs), `${value} at ${W}`).toBeGreaterThanOrEqual(floor);
      }
      // the markup that carries its class writes no words of its own: only the spaces between its children
      const elements = ownWordsOf(readFileSync(join(ROOT, dev.markup), 'utf8'), dev.className);
      expect(elements.length, `${dev.className} in ${dev.markup}`).toBeGreaterThan(0);
      for (const words of elements) expect(words.filter((w) => w.trim() !== '')).toEqual([]);
    }
  });
});
