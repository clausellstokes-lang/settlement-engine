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
 *   - there is ONE sheet, as wide as the page's paper (`--frame-max`, siteWash.css), its text grows with it, and no line of text, no
 *     field and no filter is capped (THE LAW OF SPACE; the owner, 2026-12-25; it was three widths: 1040, 666 and a line of 552);
 *   - the render-blocking stylesheet of a build never carries the grammar or the wash (they reach the
 *     browser with the first page that imports them, never with the landing's first paint).
 *
 * The checker's own arms run on control strings first, so a broken parser cannot pass vacuously.
 */
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { customPropertiesOf, everySheetUnderSrc, resolveLength } from '../helpers/sheetReader.js';

const ROOT = resolve(process.cwd());
const GRAMMAR = join(ROOT, 'src/styles/siteGrammar.css');
const WASH = join(ROOT, 'src/styles/siteWash.css');
const LEGAL = join(ROOT, 'src/styles/legalPages.css');
const LEGAL_FRAME = join(ROOT, 'src/components/legal/LegalPage.jsx');
const CREATE = join(ROOT, 'src/styles/createForms.css');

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
        selectors: prelude.split(/,(?![^()]*\))/).map((s) => s.trim()).filter(Boolean), // a comma inside :is() or :not() parts no selector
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

/**
 * A font size in px, from px or rem (16 px root); null for any other unit or a keyword. A size that grows with the paper (2026-12-25: a share of
 * `--sg-text`, or the larger of that and a floor) is read at its LEAST, `--sg-text`'s own floor of 16 px.
 */
export function pxOf(value) {
  const v = value.trim();
  if (v === 'var(--sg-text)' || v === '1em') return 16; // `1em`: its parent's own size, the running text's
  const share = /^calc\(([\d.]+) \* var\(--sg-text\)\)$/.exec(v);
  if (share) return +share[1] * 16;
  const larger = /^max\(([\d.]+px), (.+)\)$/.exec(v);
  if (larger) { const grown = pxOf(larger[2]); return grown === null ? null : Math.max(parseFloat(larger[1]), grown); }
  const m = /^(-?[\d.]+)(px|rem)$/.exec(v);
  if (!m) return null;
  return m[2] === 'rem' ? +m[1] * 16 : +m[1];
}

const isPhone = (rule) => rule.media.some((m) => /max-width:\s*(\d+)px/.test(m) && +/max-width:\s*(\d+)px/.exec(m)[1] <= 600);

// The letters grow with the paper (`--sg-text`; the owner, 2026-12-25), so a size is judged where it is smallest: the narrowest phone, the
// narrowest desk.
const PROPERTIES = customPropertiesOf(everySheetUnderSrc());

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
        if (value === '1em') continue; // its parent's own size, judged where the parent's is
        const px = pxOf(value) ?? resolveLength(value, isPhone(r) ? 320 : 601, PROPERTIES);
        const floor = isPhone(r) ? 12 : 14;
        if (px === null) out.push(`font-size that cannot be read: ${value}`);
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
    expect(readRules('.sg :is(.a, .b) p:not(li, dd), .c{margin:0}')[0].selectors, 'a comma inside a bracket parts no selector; one outside does').toEqual(['.sg :is(.a, .b) p:not(li, dd)', '.c']);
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
  it('reads a size that grows with the paper at its least, and names one that could fall under the floor', () => {
    expect(['var(--sg-text)', 'calc(0.875 * var(--sg-text))', 'max(15px, calc(0.9 * var(--sg-text)))', '1em', '2em', 'calc(2vw)'].map(pxOf)).toEqual([16, 14, 15, 16, null, null]);
    expect(breaches('.sg p{font-size:calc(0.9 * var(--sg-text))}', '.sg')).toEqual([]);
    expect(breaches('.sg p{font-size:calc(0.8 * var(--sg-text))}', '.sg')).toEqual(['text under 14 px: .sg p calc(0.8 * var(--sg-text))']);
    expect(breaches('.sg p{font-size:0.9em}', '.sg')).toEqual(['font-size that cannot be read: 0.9em']);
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

  // RE-AIMED to the owner's order of 2026-12-25 (one wider paper, every line its whole length): it held three widths, a working sheet of
  // 1040 px, a reading sheet of 666 and a line of 552.
  it('one sheet as wide as the paper, its text growing with it from 16 px; no text, no field and no filter is capped or set in columns', () => {
    const css = readFileSync(GRAMMAR, 'utf8');
    for (const gone of ['--sg-sheet-work', '--sg-sheet-read', '--sg-read']) expect(css, gone).not.toContain(`${gone}:`);
    expect(rootVar(css, '--sg-text')).toBe('clamp(1rem, 0.741rem + 0.357vw, 1.3125rem)');
    const rules = readRules(css);
    const maxOf = (sel) => rules.filter((r) => r.selectors.includes(sel) && !isPhone(r))
      .flatMap((r) => r.decls).filter((d) => d.prop === 'max-width').map((d) => d.value);
    expect(maxOf('.sg .sg-sheet')).toEqual(['var(--frame-max)']);
    const capped = rules.filter((r) => !r.selectors.includes('.sg .sg-sheet')).flatMap((r) => r.decls
      .filter((d) => d.prop === 'max-width' && !['none', '100%'].includes(d.value)).map((d) => `${r.selectors[0]} ${d.value}`));
    expect(capped).toEqual([]);
    const text = rules.filter((r) => r.selectors.some((s) => /\.sg-(prose|head|deck|notice|roll|fields|table)\b|\bh[1-3]\b/.test(s)));
    expect(text.length, 'the rules of the text were read').toBeGreaterThan(20);
    expect(text.filter((r) => r.decls.some((d) => /^(max-width|columns|column-count)$/.test(d.prop))).map((r) => r.selectors.join(', '))).toEqual([]);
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

// A PAGE'S OWN RULES (the recipe's step 6): the sign-in family's stylesheet (SITE-PAGE SIGNIN 2, 2026-12-08).
describe('src/styles/signinSheet.css: the sign-in family\'s own rules, under `.sg` and the same law', () => {
  it('exists, holds rules, and breaks none of the sheet\'s laws', () => {
    const css = readFileSync(join(ROOT, 'src/styles/signinSheet.css'), 'utf8');
    expect(readRules(css).length).toBeGreaterThan(5);
    expect(breaches(css, '.sg')).toEqual([]);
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
  // RE-AIMED (CURES LOOK B 3, unit (60)): the Hall stands on the wash (VIEW_GROUNDS `founders`), which is its paper; the
  // square sheet of its own goes.
  it('its paper is the wash: no sheet of its own', () => {
    const sheet = readRules(readFileSync(HALL_SHEET, 'utf8')).find((r) => r.selectors.includes('.sg.sg-hall .sg-sheet'));
    expect(sheet).toBeUndefined();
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

describe('src/styles/createForms.css: Create\'s two forms on the working sheet (SITE-PAGE CREATE C, 2026-12-08)', () => {
  it('exists and breaks none of the sheet\'s laws', () => {
    expect(existsSync(CREATE), 'src/styles/createForms.css is missing').toBe(true);
    const css = readFileSync(CREATE, 'utf8');
    expect(readRules(css).length).toBeGreaterThan(0);
    expect(breaches(css, '.sg')).toEqual([]);
  });
});

describe('src/styles/siteWash.css: the wash, keyed on the painted wrapper\'s class', () => {
  it.runIf(existsSync(WASH))('breaks none of the sheet\'s laws', () => {
    const css = readFileSync(WASH, 'utf8');
    expect(readRules(css).length).toBeGreaterThan(5);
    expect(breaches(css, '.page-wash')).toEqual([]);
  });

  // RE-AIMED to the owner's order of 2026-12-25: it held two widths, one for a page that is read and one for a page worked on.
  it.runIf(existsSync(WASH))('the clearing has one width, the paper\'s, and the home page\'s sheets have the same', () => {
    const rules = readRules(readFileSync(WASH, 'utf8'));
    const frame = (sel) => rules.filter((r) => r.selectors.includes(sel)).flatMap((r) => r.decls).find((d) => d.prop === '--frame-max')?.value;
    expect(frame('.page-wash')).toBe('clamp(1040px, 64vw, 1480px)');
    expect(rules.filter((r) => r.decls.some((d) => d.prop === '--frame-max'))).toHaveLength(1);
    // the home page loads neither this sheet nor the grammar, so its own holds the two lengths again
    const home = readRules(readFileSync(join(ROOT, 'src/styles/siteLate.css'), 'utf8')).find((r) => r.decls.some((d) => d.prop === '--frame-max'));
    const said = (name) => home?.decls.find((d) => d.prop === name)?.value;
    expect(said('--frame-max')).toBe(frame('.page-wash'));
    expect(said('--sg-text')).toBe(rootVar(readFileSync(GRAMMAR, 'utf8'), '--sg-text'));
  });

  it.runIf(existsSync(WASH))('the veil\'s strength is one named value, 0.62, declared once and read through the page tone\'s token', () => {
    const css = readFileSync(WASH, 'utf8');
    const decls = readRules(css).flatMap((r) => r.decls).filter((d) => d.prop === '--wash-veil');
    expect(decls).toEqual([{ prop: '--wash-veil', value: '0.62' }]);
    const veils = readRules(css).flatMap((r) => r.decls).filter((d) => d.prop === 'background-image');
    expect(veils.length).toBeGreaterThan(0);
    for (const d of veils) expect(d.value).toMatch(/color-mix\(in srgb, var\(--sem-page-bg\) calc\(var\(--wash-veil\) \* 100%\), transparent\)/);
  });
});

describe('src/styles/aboutPage.css: the About page\'s own rule (SITE-PAGE ABOUT), under .sg and the same law', () => {
  const css = readFileSync(join(ROOT, 'src', 'styles', 'aboutPage.css'), 'utf8');
  it('carries a rule, and every one is under .sg with no breach', () => {
    expect(css).toMatch(/\.sg \.sg-plate\.sg-plate--sheet\s*\{/);
    expect(breaches(css, '.sg')).toEqual([]);
  });
});

describe('src/styles/foundingWorldsCards.css: the sample towns\' cards\' own rules (SITE-PAGE CREATE FIRST), under .sg and the same law', () => {
  const css = readFileSync(join(ROOT, 'src', 'styles', 'foundingWorldsCards.css'), 'utf8');
  it('carries its rules, and every one is under .sg with no breach', () => {
    expect(css).toMatch(/\.sg\.sg-fw\s*\{/);
    expect(css).toMatch(/\.sg \.sg-fw-card \.sg-plate\s*\{/);
    expect(breaches(css, '.sg')).toEqual([]);
  });
});

describe('src/styles/interruptedSaveNote.css: the note of an interrupted save\'s own rules (SITE-PAGE CREATE FIRST), under .sg and the same law', () => {
  const css = readFileSync(join(ROOT, 'src', 'styles', 'interruptedSaveNote.css'), 'utf8');
  it('carries its rules, and every one is under .sg with no breach', () => {
    expect(css).toMatch(/\.sg \.sg-save-rubric\s*\{/);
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

// ================================================================== COMPENDIUM (SITE-PAGE COMPENDIUM) ====
describe('src/styles/compendiumPage.css: the Compendium\'s own rules, under the grammar\'s law', () => {
  const file = join(ROOT, 'src/styles/compendiumPage.css');
  it('exists and breaks none of the sheet\'s laws', () => {
    expect(existsSync(file)).toBe(true);
    expect(breaches(readFileSync(file, 'utf8'), '.sg')).toEqual([]);
  });
});

// gallery
// The Gallery list's own stylesheet (SITE-PAGE GALLERY 2; the recipe's step 6): every selector under `.sg`, under
// the grammar's law (no corner, no shadow, no colour literal, no !important, type 14 px and over at a desk, 12 on a
// phone). Plant: a `border-radius: 4px` added to one of its rules reds this arm.
describe('the Gallery list\'s own sheet (src/styles/galleryPage.css) keeps the grammar\'s law', () => {
  const GALLERY = join(ROOT, 'src/styles/galleryPage.css');
  it('every rule is under .sg and breaks nothing', () => {
    const css = readFileSync(GALLERY, 'utf8');
    expect(readRules(css).length).toBeGreaterThan(20);
    expect(breaches(css, '.sg')).toEqual([]);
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

// ── pricing (SITE-PAGE PRICING, seventeenth chair): the Pricing page's own stylesheet, carried from sample 2's
// extra.css under the recipe's step 6, is under `.sg` and under the same law.
describe('pricing: the page\'s own stylesheet (src/styles/pricingPage.css)', () => {
  const PRICING_CSS = join(ROOT, 'src/styles/pricingPage.css');
  it.runIf(existsSync(PRICING_CSS))('every rule is under .sg and breaks none of the grammar\'s laws', () => {
    expect(breaches(readFileSync(PRICING_CSS, 'utf8'), '.sg')).toEqual([]);
  });
  // SITE-PAGE PRICING 5 (the chair's 22:52 ruling): at 390 every door mark in the plan table stands whole inside its
  // column. RE-AIMED (sheet 7, row 755): the mark follows a space it can break at (styles/notYetMark.css), so it takes the
  // next line whole, at the column's own edge, and an inline box is no longer needed: the phone block holds it unbroken wherever the plan table prints one (a tagline, a row's label). jsdom lays nothing out, so
  // this reads the sheet; the page itself is measured by site-pages/pricing/tools/markclip.mjs (0 marks past a cell).
  it.runIf(existsSync(PRICING_CSS))('at 390 every door mark in the plan table stands whole inside its column', () => {
    const css = readFileSync(PRICING_CSS, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const phone = css.slice(css.indexOf('@media (max-width: 600px)'));
    expect(phone.length, 'the phone block is present').toBeGreaterThan(30);
    const whole = [...phone.matchAll(/([^{}]+)\{([^}]*)\}/g)]
      .filter(([, , body]) => /white-space\s*:\s*nowrap/.test(body))
      .flatMap(([, sel]) => sel.split(',').map((x) => x.trim().replace(/\s+/g, ' ')));
    for (const host of ['.pr-standing', 'tbody th']) {
      expect(whole, `a mark in the plan table's ${host} is not set whole`).toContain(`.sg .pr-plans ${host} [data-under-development-mark]`);
    }
  });
});
