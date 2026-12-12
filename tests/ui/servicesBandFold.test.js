/**
 * @vitest-environment jsdom
 *
 * servicesBandFold.test.js: THE BAND'S ONE EXCEPTION (LOOK HOUSES 9; ruled by the eighteenth chair at 09:17 UTC on
 * 2026-12-12). With the section fold's form the kit's (unit K5: its rule above and its room, unscoped), a fold inside the
 * Services page's band would draw a rule of its own under the band's top edge, and the band's top would be doubled. The band
 * is the houses' own class, so the exception is the houses' own: A FOLD'S HEAD INSIDE THE BAND DRAWS NO RULE AND TAKES NO
 * ROOM OF ITS OWN, said in the bill's sheet (src/styles/organicServicesBill.css) alone, the kit untouched.
 *
 * Read on the laid sheets: the kit's sheet and then the bill's, as a houses page lays them, over the markup the bill draws
 * for a category (ServicesBill.jsx: the category's element, then the kit's SectionFold). For each property, the declaration
 * that wins is found as the browser finds it (the rules whose selector the element matches, the highest specificity, then
 * the later rule), and its value is read. A plant reds it (STATE, LOOK HOUSES 9).
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, test } from 'vitest';

const KIT = readFileSync(resolve(process.cwd(), 'src/styles/organicDevices.css'), 'utf8');
const BILL = readFileSync(resolve(process.cwd(), 'src/styles/organicServicesBill.css'), 'utf8');

/** The page: the kit's sheet, the bill's after it, and one category drawn as the bill draws it, in or out of the band. */
function laid() {
  document.head.innerHTML = '';
  for (const css of [KIT, BILL]) { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }
  document.body.innerHTML = `<article class="lk-page lk-services-page">
    <div class="lk-services-cat" data-cat="plain"><details class="lk-secfold" open><summary class="lk-sechead lk-secfold__summary"><h2 class="lk-sechead__text">Food &amp; drink</h2></summary><div class="lk-secfold__body"></div></details></div>
    <div class="lk-services-cat lk-services-cat--criminal" data-cat="criminal"><details class="lk-secfold" open><summary class="lk-sechead lk-secfold__summary"><h2 class="lk-sechead__text">Criminal</h2></summary><div class="lk-secfold__body"></div></details></div>
  </article>`;
  return (cat, sel) => document.querySelector(`[data-cat="${cat}"] ${sel}`);
}
/** Specificity of one simple selector chain, as [ids, classes and the rest, types]. */
function specificity(sel) {
  const s = sel.replace(/::[\w-]+/g, ' ').replace(/:not\(([^)]*)\)/g, ' $1 ');
  const ids = (s.match(/#[\w-]+/g) || []).length;
  const cls = (s.match(/\.[\w-]+|\[[^\]]*\]|:[\w-]+/g) || []).length;
  const types = (s.replace(/\[[^\]]*\]/g, ' ').match(/(^|[\s>+~])[a-zA-Z][\w-]*/g) || []).length;
  return ids * 1e6 + cls * 1e3 + types;
}
/** The longhands each property name is set by, the property itself last. */
const SETTERS = {
  'border-top-width': ['border', 'border-top', 'border-width', 'border-top-width'],
  'border-top-style': ['border', 'border-top', 'border-style', 'border-top-style'],
  'padding-top': ['padding', 'padding-top'],
  'margin-top': ['margin', 'margin-top'],
};
/** The value that wins for `prop` on element `el`, read off the laid sheets ('' where no rule sets it). */
function won(el, prop) {
  let best = null; let order = 0;
  for (const sheet of document.styleSheets) for (const rule of sheet.cssRules) {
    order += 1;
    if (!rule.selectorText) continue;
    for (const sel of rule.selectorText.split(',').map((x) => x.trim())) {
      if (/::/.test(sel)) continue;
      let hit; try { hit = el.matches(sel); } catch { hit = false; }
      if (!hit) continue;
      for (const name of SETTERS[prop]) {
        const v = rule.style.getPropertyValue(name);
        if (!v) continue;
        const key = [specificity(sel), order];
        if (!best || key[0] > best.key[0] || (key[0] === best.key[0] && key[1] >= best.key[1])) best = { key, name, v };
      }
    }
  }
  if (!best) return '';
  if (best.name === prop) return best.v.trim();
  const parts = best.v.trim().split(/\s+/);
  if (prop === 'border-top-width') return parts.find((p) => /^(\d|thin|medium|thick)/.test(p)) || (parts.includes('none') || parts[0] === '0' ? '0' : 'medium');
  if (prop === 'border-top-style') return parts.find((p) => /^(none|hidden|solid|dashed|dotted|double|groove|ridge|inset|outset)$/.test(p)) || (parts[0] === '0' ? 'none' : 'none');
  return parts[0]; // padding / margin: the first value is the top
}
const nil = (v) => v === '' || /^0(px|rem|em)?$/.test(v);
const drawsRule = (el) => !nil(won(el, 'border-top-width')) && !['', 'none', 'hidden'].includes(won(el, 'border-top-style'));

describe('a section fold\'s head inside the band draws no rule and takes no room of its own', () => {
  test('ANCHOR: outside the band the fold is the kit\'s, its rule above and its room (so the reading reads)', () => {
    const at = laid();
    expect(drawsRule(at('plain', '.lk-secfold'))).toBe(true);
    expect(nil(won(at('plain', '.lk-secfold'), 'padding-top'))).toBe(false);
  });
  test('inside the band: no rule above the fold\'s head, on the fold, its head or the head\'s words', () => {
    const at = laid();
    for (const sel of ['.lk-secfold', '.lk-secfold__summary', '.lk-sechead__text']) expect(drawsRule(at('criminal', sel)), sel).toBe(false);
  });
  test('inside the band: no room above the fold\'s head of its own, on the fold, its head or the head\'s words', () => {
    const at = laid();
    for (const sel of ['.lk-secfold', '.lk-secfold__summary', '.lk-sechead__text']) {
      expect(nil(won(at('criminal', sel), 'padding-top')), `${sel} padding-top`).toBe(true);
      expect(nil(won(at('criminal', sel), 'margin-top')), `${sel} margin-top`).toBe(true);
    }
  });
  test('the band keeps its own top edge, the one edge', () => {
    const at = laid();
    const band = document.querySelector('[data-cat="criminal"]');
    expect(drawsRule(band)).toBe(true);
    expect(at('criminal', '.lk-secfold').closest('.lk-services-cat--criminal')).toBe(band);
  });
  test('said without !important, in the bill\'s sheet', () => {
    expect(BILL).not.toMatch(/!important/);
    expect(KIT).not.toMatch(/lk-services-/);
  });
});
