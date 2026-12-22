/**
 * @vitest-environment jsdom
 *
 * servicesBandFold.test.js: THE BAND'S ONE EXCEPTION (since row 558 (2026-12-22) THE CRIMINAL GROUP IS EVERY OTHER GROUP: the band is gone, its exception with it; what follows is its record; LOOK HOUSES 9; ruled by the eighteenth chair at 09:07 UTC on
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
  'border-bottom-width': ['border', 'border-bottom', 'border-width', 'border-bottom-width'],
  'border-bottom-style': ['border', 'border-bottom', 'border-style', 'border-bottom-style'],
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
  if (prop === 'border-top-width' || prop === 'border-bottom-width') return parts.find((p) => /^(\d|thin|medium|thick)/.test(p)) || (parts.includes('none') || parts[0] === '0' ? '0' : 'medium');
  if (prop === 'border-top-style' || prop === 'border-bottom-style') return parts.find((p) => /^(none|hidden|solid|dashed|dotted|double|groove|ridge|inset|outset)$/.test(p)) || (parts[0] === '0' ? 'none' : 'none');
  return parts[0]; // padding / margin: the first value is the top
}
const nil = (v) => v === '' || /^0(px|rem|em)?$/.test(v);
const drawsRule = (el) => !nil(won(el, 'border-top-width')) && !['', 'none', 'hidden'].includes(won(el, 'border-top-style'));

describe('a section fold\'s head in the criminal group is every other group\'s (row 558)', () => {
  test('ANCHOR: outside the band the fold is the kit\'s, its rule above and its room (so the reading reads)', () => {
    const at = laid();
    expect(drawsRule(at('plain', '.lk-secfold'))).toBe(true);
    expect(nil(won(at('plain', '.lk-secfold'), 'padding-top'))).toBe(false);
  });
  // RE-AIMED 2026-12-22 (RUN 2, row 558): the criminal services stand on the same paper, ink and rule as every other group, so the band and its
  // one exception are gone. Every value the kit's fold takes is the same for both groups; was: no rule and no room inside the band.
  test('the criminal group draws what every other group draws, on the group, its fold, its head and the head\'s words', () => {
    const at = laid();
    const group = (cat) => document.querySelector(`[data-cat="${cat}"]`);
    expect(drawsRule(at('criminal', '.lk-secfold')), 'its fold draws the kit\'s rule').toBe(true);
    expect(drawsRule(group('criminal')), 'the group draws no edge of its own').toBe(false);
    for (const prop of Object.keys(SETTERS)) {
      expect(won(group('criminal'), prop), prop).toBe(won(group('plain'), prop));
      for (const sel of ['.lk-secfold', '.lk-secfold__summary', '.lk-sechead__text']) expect(won(at('criminal', sel), prop), `${sel} ${prop}`).toBe(won(at('plain', sel), prop));
    }
  });
  test('said without !important, in the bill\'s sheet', () => {
    expect(BILL).toMatch(/\.lk-services-/);
    expect(BILL).not.toMatch(/!important/); // anchored: the line above proves the subject is there to be searched
    expect(KIT).toMatch(/\.lk-secfold/);
    expect(KIT).not.toMatch(/lk-services-/); // anchored: the line above proves the subject is there to be searched
  });
});

/*
 * UNIT T, THE TOP (LOOK HOUSES 9; ruled by the eighteenth chair at 11:18 UTC on 2026-12-12): on a Services page whose first
 * category is not the band, the search field's underline and the first fold's rule stood 8 px apart, two lines one under the
 * other. THE FIRST FOLD UNDER THE SEARCH FIELD DRAWS NO RULE OF ITS OWN: the field's underline is the one line there. The fold
 * KEEPS its room above (the kit's), so its head does not move up against the field. Said in the bill's sheet alone.
 */
/** The page as the bill draws it at rest: the search field, then its categories, the first `first` ('plain' or the band). */
function laidTop(first) {
  document.head.innerHTML = '';
  for (const css of [KIT, BILL]) { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }
  const cat = (id, band) => `<div class="lk-services-cat${band ? ' lk-services-cat--criminal' : ''}" data-cat="${id}"><details class="lk-secfold" open><summary class="lk-sechead lk-secfold__summary"><h2 class="lk-sechead__text">${id}</h2></summary><div class="lk-secfold__body"></div></details></div>`;
  document.body.innerHTML = `<article class="lk-page lk-services-page"><div><div class="lk-services-search"><input class="lk-search" aria-label="Search services"></div>${first === 'band' ? cat('criminal', true) : cat('first', false)}${cat('second', false)}</div></article>`;
  return (id, sel) => document.querySelector(`[data-cat="${id}"] ${sel}`);
}
const drawsUnderline = (el) => !nil(won(el, 'border-bottom-width')) && !['', 'none', 'hidden'].includes(won(el, 'border-bottom-style'));

describe('UNIT T: the first fold under the search field draws no rule of its own; the field\'s underline is the one line', () => {
  test('ANCHOR: the field draws its underline, and a fold that is not the first keeps the kit\'s rule (so the reading reads)', () => {
    const at = laidTop('plain');
    expect(drawsUnderline(document.querySelector('.lk-search'))).toBe(true);
    expect(drawsRule(at('second', '.lk-secfold'))).toBe(true);
  });
  test('the first fold under the field: no rule on the fold, its head or the head\'s words', () => {
    const at = laidTop('plain');
    for (const sel of ['.lk-secfold', '.lk-secfold__summary', '.lk-sechead__text']) expect(drawsRule(at('first', sel)), sel).toBe(false);
  });
  test('the first fold under the field keeps its room above (the kit\'s), so its head does not move up against the field', () => {
    const at = laidTop('plain');
    expect(won(at('first', '.lk-secfold'), 'padding-top')).toBe(won(at('second', '.lk-secfold'), 'padding-top'));
    expect(nil(won(at('first', '.lk-secfold'), 'padding-top'))).toBe(false);
  });
  test('where the criminal group is first, it is the first fold under the field like any other (row 558)', () => {
    const at = laidTop('band');
    expect(drawsRule(at('criminal', '.lk-secfold'))).toBe(false);
    expect(won(at('criminal', '.lk-secfold'), 'padding-top')).toBe(won(at('second', '.lk-secfold'), 'padding-top'));
    expect(drawsRule(document.querySelector('[data-cat="criminal"]')), 'and it draws no edge of its own').toBe(false);
  });
});
