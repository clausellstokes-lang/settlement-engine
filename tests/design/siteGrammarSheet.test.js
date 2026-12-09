/**
 * tests/design/siteGrammarSheet.test.js: THE SITE GRAMMAR'S STYLESHEET, held (SITE-GROUND 1, part 1;
 * the seventeenth chair's T-25).
 *
 * `src/styles/siteGrammar.css` brings the thirteen devices of the sixteenth chair's grammar sample
 * (`site-look-research/samples/grammar/site-grammar.css`, GRAMMAR.md) into the product, ONCE, for every
 * rebuilt page. The colour lints and the kill list read only .js/.jsx files (rawColorLiteral walks
 * src/**.{js,jsx,ts,tsx}; forkedColorBaseline and deepCraftKillList walk src/components/**.{js,jsx}),
 * so a stylesheet would be a way round every one of their counts. This file closes that door for the
 * grammar's sheet and the wash's (`src/styles/siteWash.css`, part 2, held here as soon as it exists):
 *
 *   - every selector of the grammar begins with the root class `.sg` (nothing leaks to a page that does
 *     not opt in); the wash's every selector begins with `.page-wash` (the painted wrapper's class);
 *   - no rounded corner (a `border-radius` other than 0), no `box-shadow`, no colour literal (hex,
 *     a colour function, or a named colour): colour comes only from the house's tokens, by var();
 *   - no `!important`;
 *   - no text under 14 px in the desk rules nor under 12 px in the phone rules (the floors, §934.24
 *     and the roadmap's item 5);
 *   - the three widths are the three decided: the working sheet's box 1040 px, the reading sheet's box
 *     666 px, the reading line 552 px (34.5rem at the 16 px root);
 *   - the render-blocking stylesheet of a build never carries the grammar or the wash (they reach the
 *     browser with the first page that imports them, never with the landing's first paint).
 *
 * The checker's own arms run on control strings first, so a broken parser cannot pass vacuously.
 */
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { color } from '../../src/design/tokens.js';

const ROOT = resolve(process.cwd());
const GRAMMAR = join(ROOT, 'src/styles/siteGrammar.css');
const WASH = join(ROOT, 'src/styles/siteWash.css');
const LEGAL = join(ROOT, 'src/styles/legalPages.css');
const LEGAL_FRAME = join(ROOT, 'src/components/legal/LegalPage.jsx');

// ── a small CSS reader: rules with their selectors, declarations and enclosing @media ─────────────
export function readRules(css) {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [];
  let i = 0;
  const stack = []; // enclosing at-rule preludes
  let buf = '';
  while (i < src.length) {
    const ch = src[i];
    if (ch === '{') {
      const prelude = buf.trim(); buf = '';
      if (prelude.startsWith('@')) { stack.push(prelude); i++; continue; }
      const end = src.indexOf('}', i);
      const body = src.slice(i + 1, end);
      rules.push({
        selectors: prelude.split(',').map((s) => s.trim()).filter(Boolean),
        media: stack.filter((p) => p.startsWith('@media')),
        decls: body.split(';').map((d) => d.trim()).filter(Boolean).map((d) => {
          const k = d.indexOf(':');
          return { prop: d.slice(0, k).trim().toLowerCase(), value: d.slice(k + 1).trim() };
        }),
      });
      i = end + 1; continue;
    }
    if (ch === '}') { stack.pop(); buf = ''; i++; continue; }
    buf += ch; i++;
  }
  return rules;
}

// CSS named colours (CSS Color 4), less the keywords that are not a colour of their own.
const NAMED = 'aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen'.split(' ');

/** Every colour literal in one declaration's value (tokens by var() and font names are not colours). */
export function colourLiterals(prop, value) {
  if (prop === 'font-family' || prop.startsWith('--') && /^['"]/.test(value)) return [];
  const v = value.replace(/var\(\s*--[\w-]+/g, 'var(').replace(/url\([^)]*\)/g, 'url()');
  const out = [];
  for (const m of v.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) out.push(m[0]);
  for (const m of v.matchAll(/\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/gi)) out.push(m[0]);
  for (const m of v.matchAll(/(?<![\w-])([a-z]+)(?![\w-(])/gi)) if (NAMED.includes(m[1].toLowerCase())) out.push(m[1]);
  return out;
}

/** A font size in px, from px or rem (16 px root); null for any other unit or a keyword. */
export function pxOf(value) {
  const m = /^(-?[\d.]+)(px|rem)$/.exec(value.trim());
  if (!m) return null;
  return m[2] === 'rem' ? +m[1] * 16 : +m[1];
}

const isPhone = (rule) => rule.media.some((m) => /max-width:\s*(\d+)px/.test(m) && +/max-width:\s*(\d+)px/.exec(m)[1] <= 600);

/** Every breach of the sheet's law in one stylesheet's text. `root` is the selector prefix it must keep. */
export function breaches(css, root) {
  const out = [];
  if (/!important/i.test(css.replace(/\/\*[\s\S]*?\*\//g, ''))) out.push('!important');
  const rootRe = new RegExp(`^\\${root}(?![\\w-])`);
  for (const r of readRules(css)) {
    for (const s of r.selectors) if (!rootRe.test(s)) out.push(`selector outside ${root}: ${s}`);
    for (const { prop, value } of r.decls) {
      if (prop === 'border-radius' && value !== '0') out.push(`rounded: ${prop}: ${value}`);
      if (/^border-.*-radius$/.test(prop) && value !== '0') out.push(`rounded: ${prop}: ${value}`);
      if (prop === 'box-shadow') out.push(`shadow: ${value}`);
      for (const c of colourLiterals(prop, value)) out.push(`colour literal ${c} in ${prop}`);
      if (prop === 'font-size') {
        const px = pxOf(value);
        const floor = isPhone(r) ? 12 : 14;
        if (px === null) out.push(`font-size not in px or rem: ${value}`);
        else if (px < floor) out.push(`text under ${floor} px: ${r.selectors[0]} ${value}`);
      }
    }
  }
  return out;
}

/** A custom property's declared value on the root rule `.sg`. */
function rootVar(css, name) {
  const rule = readRules(css).find((r) => r.selectors.includes('.sg') && r.decls.some((d) => d.prop === name));
  return rule?.decls.find((d) => d.prop === name)?.value ?? null;
}

describe('the checker binds (control strings)', () => {
  it('reads selectors, at-rules and declarations', () => {
    const rules = readRules('.sg a{color:var(--x)} @media (max-width: 600px){.sg h1{font-size:28px}}');
    expect(rules).toHaveLength(2);
    expect(rules[1].media).toEqual(['@media (max-width: 600px)']);
    expect(rules[1].decls).toEqual([{ prop: 'font-size', value: '28px' }]);
  });
  it('names each breach', () => {
    expect(breaches('.sg a{color:#fff}', '.sg')).toEqual(['colour literal #fff in color']);
    expect(breaches('.sg a{color:rgba(0,0,0,.5)}', '.sg')).toEqual(['colour literal rgba( in color']);
    expect(breaches('.sg a{border-color:tan}', '.sg')).toEqual(['colour literal tan in border-color']);
    expect(breaches('.sg a{border-radius:4px}', '.sg')).toEqual(['rounded: border-radius: 4px']);
    expect(breaches('.sg a{box-shadow:none}', '.sg')).toEqual(['shadow: none']);
    expect(breaches('.sg a{color:var(--x)!important}', '.sg')).toEqual(['!important']);
    expect(breaches('.sgx a{color:var(--x)}', '.sg')).toEqual(['selector outside .sg: .sgx a']);
    expect(breaches('main .sg a{color:var(--x)}', '.sg')).toEqual(['selector outside .sg: main .sg a']);
    expect(breaches('.sg p{font-size:13px}', '.sg')).toEqual(['text under 14 px: .sg p 13px']);
    expect(breaches('@media (max-width: 600px){.sg p{font-size:12px}}', '.sg')).toEqual([]);
    expect(breaches('@media (max-width: 600px){.sg p{font-size:11px}}', '.sg')).toEqual(['text under 12 px: .sg p 11px']);
  });
  it('lets a token, a font name and the keywords through', () => {
    expect(breaches(".sg a{color:var(--oc-ink-body);font-family:'Lora', Georgia, serif;background:transparent;border-color:currentColor}", '.sg')).toEqual([]);
    expect(breaches('.sg a{background:var(--color-gold-500)}', '.sg')).toEqual([]);
  });
});

describe('src/styles/siteGrammar.css: the grammar under one root class, at the house tokens', () => {
  it('exists', () => {
    expect(existsSync(GRAMMAR), 'src/styles/siteGrammar.css is missing').toBe(true);
  });

  it('breaks none of the sheet\'s laws', () => {
    const css = readFileSync(GRAMMAR, 'utf8');
    expect(readRules(css).length, 'the reader found no rules: the check would be vacuous').toBeGreaterThan(40);
    expect(breaches(css, '.sg')).toEqual([]);
  });

  it('the three widths are the three decided (1040 px box, 666 px box, 552 px line)', () => {
    const css = readFileSync(GRAMMAR, 'utf8');
    expect(rootVar(css, '--sg-sheet-work')).toBe('1040px');
    expect(rootVar(css, '--sg-sheet-read')).toBe('666px');
    expect(pxOf(rootVar(css, '--sg-read') ?? '')).toBe(552);
    const rules = readRules(css);
    const maxOf = (sel) => rules.filter((r) => r.selectors.includes(sel) && !isPhone(r))
      .flatMap((r) => r.decls).filter((d) => d.prop === 'max-width').map((d) => d.value);
    expect(maxOf('.sg .sg-sheet')).toEqual(['var(--sg-sheet-work)']);
    expect(maxOf('.sg .sg-sheet--reading')).toEqual(['var(--sg-sheet-read)']);
    expect(maxOf('.sg .sg-prose')).toEqual(['var(--sg-read)']);
  });

  it('device 1, the sheet, has no paper and no hairline of its own (the wash is the paper)', () => {
    const rules = readRules(readFileSync(GRAMMAR, 'utf8'));
    for (const r of rules.filter((x) => x.selectors.some((s) => /\.sg-sheet(--reading)?$/.test(s)))) {
      for (const d of r.decls) {
        expect(/^(background|border)/.test(d.prop), `${r.selectors.join(', ')} { ${d.prop} }`).toBe(false);
      }
    }
  });
});

describe('src/styles/foundersHall.css: the Hall\'s rules of its own, under the grammar (SITE-PAGE FOUNDERS 2)', () => {
  const HALL_SHEET = join(ROOT, 'src/styles/foundersHall.css');
  it('breaks none of the sheet\'s laws, every rule under the Hall\'s own root', () => {
    const css = readFileSync(HALL_SHEET, 'utf8');
    expect(readRules(css).length).toBeGreaterThan(5);
    expect(breaches(css, '.sg')).toEqual([]);
    for (const r of readRules(css)) for (const sel of r.selectors) expect(sel.startsWith('.sg.sg-hall'), sel).toBe(true);
  });
  it('its paper is the page tone, flat (the Hall takes no wash)', () => {
    const sheet = readRules(readFileSync(HALL_SHEET, 'utf8')).find((r) => r.selectors.includes('.sg.sg-hall .sg-sheet'));
    expect(sheet?.decls).toEqual([{ prop: 'background', value: 'var(--sem-page-bg)' }]);
  });
});

describe('src/styles/legalPages.css: Terms and Privacy carry type only (the chair\'s ruling (a), 2026-12-08)', () => {
  it('exists and breaks none of the sheet\'s laws', () => {
    expect(existsSync(LEGAL), 'src/styles/legalPages.css is missing').toBe(true);
    const css = readFileSync(LEGAL, 'utf8');
    expect(readRules(css).length).toBeGreaterThan(0);
    expect(breaches(css, '.sg')).toEqual([]);
  });

  it('sections part by 28 px above the heading, as the accepted sample parted them, and by no rule', () => {
    const decls = readRules(readFileSync(LEGAL, 'utf8')).filter((r) => r.selectors.includes('.sg .sg-prose.sg-legal')).flatMap((r) => r.decls);
    expect(decls).toEqual([{ prop: 'margin-top', value: '28px' }]);
    const frame = readFileSync(LEGAL_FRAME, 'utf8');
    expect(frame.includes('sg-rule'), 'the legal frame still draws the grammar\'s rule').toBe(false);
    expect(frame).toMatch(/className="sg-prose sg-legal"/);
  });
});

describe('src/styles/siteWash.css: the wash, keyed on the painted wrapper\'s class', () => {
  it.runIf(existsSync(WASH))('breaks none of the sheet\'s laws', () => {
    const css = readFileSync(WASH, 'utf8');
    expect(readRules(css).length).toBeGreaterThan(5);
    expect(breaches(css, '.page-wash')).toEqual([]);
  });

  it.runIf(existsSync(WASH))('the clearing\'s two widths are the grammar\'s two sheet boxes', () => {
    const rules = readRules(readFileSync(WASH, 'utf8'));
    const frame = (sel) => rules.find((r) => r.selectors.includes(sel))?.decls.find((d) => d.prop === '--frame-max')?.value;
    const g = readFileSync(GRAMMAR, 'utf8');
    expect(frame('.page-wash[data-sheet="reading"]')).toBe(rootVar(g, '--sg-sheet-read'));
    expect(frame('.page-wash[data-sheet="working"]')).toBe(rootVar(g, '--sg-sheet-work'));
  });

  it.runIf(existsSync(WASH))('the veil\'s strength is one named value, 0.62, declared once and read through the page tone\'s token', () => {
    const css = readFileSync(WASH, 'utf8');
    const decls = readRules(css).flatMap((r) => r.decls).filter((d) => d.prop === '--wash-veil');
    expect(decls).toEqual([{ prop: '--wash-veil', value: '0.62' }]);
    const veils = readRules(css).flatMap((r) => r.decls).filter((d) => d.prop === 'background-image');
    expect(veils.length).toBeGreaterThan(0);
    for (const d of veils) expect(d.value).toMatch(/color-mix\(in srgb, var\(--sem-page-bg\) calc\(var\(--wash-veil\) \* 100%\), transparent\)/);
  });

  // THE PAPER'S TONE (PAPER TONE 1, the owner's pick of 2026-12-09, #EADDBA): the paper (main::before) is painted in
  // its own token; the veil keeps the page tone (the arm above, unchanged). Before: the paper was var(--sem-page-bg).
  const paperDecls = (css) => readRules(css).filter((r) => r.selectors.includes('.page-wash main#main-content::before')).flatMap((r) => r.decls).filter((d) => /^background(-color)?$/.test(d.prop));
  it.runIf(existsSync(WASH))('the paper is painted in its own tone, var(--color-parchment-150), #EADDBA in tokens.js', () => {
    expect(paperDecls(readFileSync(WASH, 'utf8'))).toEqual([{ prop: 'background', value: 'var(--color-parchment-150)' }]);
    expect(color['parchment-150']).toBe('#EADDBA');
  });

  it.runIf(existsSync(WASH))('the paper and the veil do NOT share a token', () => {
    const css = readFileSync(WASH, 'utf8');
    const tok = (v) => [...v.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]).filter((t) => t !== '--wash-veil' && t !== '--page-bg');
    const paper = paperDecls(css).flatMap((d) => tok(d.value));
    const veil = readRules(css).flatMap((r) => r.decls).filter((d) => d.prop === 'background-image').flatMap((d) => tok(d.value));
    expect(paper.length).toBeGreaterThan(0);
    expect(veil.length).toBeGreaterThan(0);
    expect(paper.filter((t) => veil.includes(t))).toEqual([]);
  });

  it.runIf(existsSync(WASH))('the three inks are re-set on the washed page\'s content root alone, each to a house token', () => {
    const rules = readRules(readFileSync(WASH, 'utf8'));
    const at = (prop) => rules.filter((r) => r.decls.some((d) => d.prop === prop)).map((r) => [r.selectors.join(', '), r.decls.find((d) => d.prop === prop).value]);
    expect(at('--oc-ink-hairline')).toEqual([['.page-wash .sg', 'var(--color-muted-500)']]);
    expect(at('--oc-btn-border')).toEqual([['.page-wash .sg', 'var(--color-gold-700)']]);
    expect(at('--help-mark-ink')).toEqual([['.page-wash .sg', 'var(--color-gold-800)']]);
  });
});

describe('src/styles/aboutPage.css: the About page\'s own rule (SITE-PAGE ABOUT), under .sg and the same law', () => {
  const css = readFileSync(join(ROOT, 'src', 'styles', 'aboutPage.css'), 'utf8');
  it('carries a rule, and every one is under .sg with no breach', () => {
    expect(css).toMatch(/\.sg \.sg-plate\.sg-plate--sheet\s*\{/);
    expect(breaches(css, '.sg')).toEqual([]);
  });
});

describe('the render-blocking sheet of a build carries neither the grammar nor the wash', () => {
  const dist = join(ROOT, 'dist');
  const html = join(dist, 'index.html');
  it.runIf(existsSync(html))('index.html\'s one stylesheet holds no `.sg-` and no `.page-wash` rule', () => {
    const hrefs = [...readFileSync(html, 'utf8').matchAll(/<link\s[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map((m) => m[1]);
    expect(hrefs.length).toBeGreaterThan(0);
    for (const h of hrefs) {
      const css = readFileSync(join(dist, h.replace(/^\//, '')), 'utf8');
      expect(css.includes('.sg-sheet'), `${h} carries the grammar`).toBe(false);
      expect(css.includes('.page-wash'), `${h} carries the wash`).toBe(false);
    }
  });
  it.runIf(existsSync(join(dist, 'assets')))('the grammar ships in a sheet of its own (a lazy chunk)', () => {
    const sheets = readdirSync(join(dist, 'assets')).filter((f) => f.endsWith('.css'));
    const holders = sheets.filter((f) => readFileSync(join(dist, 'assets', f), 'utf8').includes('.sg-sheet'));
    // Before any page imports the grammar no sheet holds it; once one does, it is never the entry's.
    for (const f of holders) expect(f.startsWith('index-'), f).toBe(false);
  });
});

// THE RECIPE'S STEP 6 (SITE-PAGE GUIDE, the seventeenth chair's rebuild): a page's own rules stand under the same law.
describe('src/styles/guidePage.css: the Guide\'s own rules, under the grammar\'s law', () => {
  it('breaks none of the sheet\'s laws', () => {
    const css = readFileSync(join(ROOT, 'src/styles/guidePage.css'), 'utf8');
    expect(css.length, 'the Guide\'s stylesheet read empty').toBeGreaterThan(500);
    expect(breaches(css, '.sg')).toEqual([]);
  });
});
