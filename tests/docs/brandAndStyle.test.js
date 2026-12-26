/**
 * brandAndStyle.test.js: docs/BRAND_AND_STYLE.md against the code.
 *
 * The guide names colours, sizes, times, contrasts, files and the measures of pictures. Each stands in a table, and
 * this test reads the tables and looks every value up where the code holds it. A value that moves in the code turns
 * this red until the guide says the same, and the other way round. A token that the guide does not name turns it red too.
 *
 * Six kinds of table are read, by the words at their heads:
 *   "Name in the code | Value"      a custom property or a constant, and its value; "Between" beside it, in px
 *   "Name in the code | By night"   a custom property, and the value the dark look gives it (src/styles/night.css)
 *   "Text | On | Contrast"          two names, and the WCAG ratio, rounded down to two places; "By night" in place of
 *                                   "Contrast": the same in the dark look
 *   "What | Value | Rule | File"    a selector with its declarations (a style sheet), or the words as the file holds them;
 *                                   a size that grows with the window names both its ends, and may name what it is "at" a width
 *   "File | Size"                   a picture, and its pixels
 *   "The site says | File"          a line that a reader meets, letter for letter as the file holds it
 * Beside them, every path the guide names has to exist.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import * as tokens from '../../src/design/tokens.js';
import { CHROME, SP } from '../../src/components/theme.js';
import { MODE_BACKGROUNDS, PAGE_BACKGROUNDS } from '../../src/config/pageBackgrounds.js';
import { TIER_STOCK_IMAGES } from '../../src/domain/display/tierStockImage.js';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const read = (rel) => readFileSync(resolve(REPO, rel), 'utf8');
/** A file that is not there holds nothing: its rows are named one by one, and no other row is hidden by it. */
const readIfThere = (rel) => (existsSync(resolve(REPO, rel)) ? read(rel) : '');
const oneLine = (s) => s.replace(/\s+/g, ' ').trim();
const guide = read('docs/BRAND_AND_STYLE.md');

// ── The tables of the guide ──────────────────────────────────────────────────
const cellsOf = (line) => line.trim().slice(1, -1).split('|').map((c) => c.trim());

/** @returns {Array<{ heads: string[], rows: Array<Record<string, string>> }>} */
function tablesOf(text) {
  const lines = text.split('\n');
  const tables = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (!lines[i].startsWith('|') || !/^\|[-\s|:]+\|$/.test(lines[i + 1] || '')) continue;
    const heads = cellsOf(lines[i]);
    const rows = [];
    for (i += 2; (lines[i] || '').startsWith('|'); i += 1) {
      const cells = cellsOf(lines[i]);
      rows.push(Object.fromEntries(heads.map((h, at) => [h, cells[at] ?? ''])));
    }
    tables.push({ heads, rows });
  }
  return tables;
}
const TABLES = tablesOf(guide);
const rowsWith = (...heads) => TABLES.filter((t) => heads.every((h) => t.heads.includes(h))).flatMap((t) => t.rows);
const ticked = (cell) => [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
const numbersOf = (s) => (s.replace(/#[0-9a-f]{3,8}\b/gi, '').match(/\d+(?:\.\d+)?/g) || []).map(Number);

// ── What the code holds ──────────────────────────────────────────────────────
const withoutComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, ' ');
const dashed = (k) => k.replace(/([A-Z])/g, '-$1').toLowerCase();

/** Every name the guide may use, with its value as a string. */
const HELD = new Map();
for (const [k, v] of Object.entries(tokens.color)) HELD.set(`--color-${k}`, v);
for (const [k, v] of Object.entries(tokens.semantic)) HELD.set(`--sem-${dashed(k)}`, v);
for (const [k, v] of Object.entries(tokens.space)) HELD.set(`--${k}`, `${v}px`);
for (const [k, v] of Object.entries(tokens.radius)) HELD.set(`--radius-${k}`, `${v}px`);
for (const [k, v] of Object.entries(tokens.elevation)) HELD.set(`--elevation-${k}`, v);
for (const [k, v] of Object.entries(tokens.PARCHMENT_STEPS)) HELD.set(`--parchment-step-${k}`, v);
for (const [k, v] of Object.entries(tokens.type)) HELD.set(`type.${k}.size`, String(v.size));
for (const [k, v] of Object.entries(tokens.layout)) HELD.set(`layout.${k}`, String(v));
for (const [k, v] of Object.entries(CHROME)) HELD.set(`CHROME.${k}`, String(v));
for (const [k, v] of Object.entries(tokens.MOTION)) {
  if (v.durationMs !== null) HELD.set(`MOTION.${k}.durationMs`, String(v.durationMs));
  if ('translateYPx' in v) HELD.set(`MOTION.${k}.translateYPx`, String(v.translateYPx));
}
const TOKEN_NAMES = [...HELD.keys()].filter((k) => !k.startsWith('CHROME.'));
/** The sheets whose own properties the guide names. The first declaration of a name is the one that counts. */
const PROPERTY_SHEETS = [
  'src/styles/organicVars.css', 'src/styles/blot-inks.css', 'src/styles/a11y.css',
  'src/components/organic/dossierBar.css', 'src/styles/organicDevices.css',
];
const INK_NAMES = [];
/** A property that is read through another name holds, by day, the value that stands behind that name. */
const byDay = (value) => /^var\(--[\w-]+,\s*(#[0-9a-f]{3,8})\)$/i.exec(value)?.[1] ?? value;
for (const sheet of PROPERTY_SHEETS) {
  for (const [, name, value] of withoutComments(read(sheet)).matchAll(/(--[\w-]+)\s*:\s*([^;{}]+);/g)) {
    if (HELD.has(name)) continue;
    HELD.set(name, byDay(oneLine(value)));
    if (name.startsWith('--oc-')) INK_NAMES.push(name);
  }
}

/** What a name stands for by night, where the dark look gives it a value of its own. */
const NIGHT_SHEET = withoutComments(read('src/styles/night.css'));
const NIGHT = new Map([...NIGHT_SHEET.slice(NIGHT_SHEET.indexOf(':root[data-night]')).matchAll(/(--[\w-]+)\s*:\s*([^;{}]+?)(?:\s*!important)?;/g)].map(([, name, value]) => [name, oneLine(value)]));

const same = (a, b) => oneLine(a).toLowerCase() === oneLine(b).toLowerCase();

// ── Rules of a style sheet ───────────────────────────────────────────────────
const sheetRules = new Map();
function rulesOf(rel) {
  if (!sheetRules.has(rel)) {
    sheetRules.set(rel, [...withoutComments(readIfThere(rel)).matchAll(/([^{};]+)\{([^{}]*)\}/g)].map(([, heads, body]) => ({
      heads: heads.split(/,(?![^(]*\))/).map(oneLine),
      body: body.split(';').map(oneLine).filter(Boolean),
    })));
  }
  return sheetRules.get(rel);
}

/** What of a "Rule" cell the file does not hold. */
function missingFrom(rel, bits) {
  const [first, ...rest] = bits;
  if (rel.endsWith('.css')) {
    const rules = rulesOf(rel).filter((r) => r.heads.includes(oneLine(first)));
    if (rules.length && rest.length) {
      return rest.filter((bit) => {
        const wanted = bit.split(';').map(oneLine).filter(Boolean);
        return !rules.some((r) => wanted.every((d) => r.body.includes(d)));
      });
    }
  }
  const text = oneLine(readIfThere(rel));
  return bits.filter((bit) => !text.includes(oneLine(bit)));
}

// ── A size that grows with the window ────────────────────────────────────────
/** The two letters that grow, each read from the sheet that holds it, so a row worked out from one moves with it. */
const LETTERS = Object.freeze({
  '--sg-text': (withoutComments(read('src/styles/siteGrammar.css')).match(/--sg-text:\s*([^;]+);/) || [])[1],
  '--dossier-size': (withoutComments(readIfThere('src/styles/dossierFrame.css')).match(/--dossier-size:\s*([^;]+);/) || [])[1],
});
/** The windows a size is read at: the narrowest and one wider than any; for a row of a phone, the widest phone. */
const NARROWEST = 320;
const WIDEST = 10000;
const PHONE = 600;
const tenth = (n) => Math.round(n * 10) / 10;

/** The calls of `clamp`, `max` and `calc` in a rule that hang on the window, each whole and outermost. */
function growing(text) {
  const found = [];
  for (const start of text.matchAll(/\b(?:clamp|max|calc)\(/g)) {
    if (found.some(({ at, whole }) => start.index < at + whole.length)) continue;
    let depth = 0;
    let end = start.index;
    do { depth += { '(': 1, ')': -1 }[text[end]] || 0; end += 1; } while (end < text.length && (depth > 0 || !text.slice(start.index, end).includes('(')));
    const whole = text.slice(start.index, end);
    if (/\dvw\b|var\(--(?:sg-text|dossier-size)\)/.test(whole)) found.push({ at: start.index, whole });
  }
  return found.map(({ whole }) => whole);
}

/** What a length comes to in px in a window `w` px wide: rem, px and vw, the two letters, + - *, clamp, max and calc. */
function lengthAt(text, w) {
  const marks = text.replace(/var\((--(?:sg-text|dossier-size))\)/g, (_, name) => `(${LETTERS[name] || 'missing'})`)
    .match(/\d*\.?\d+(?:rem|px|vw)?|clamp|max|calc|[()+*,-]|[^\s]/g) || [];
  let at = 0;
  const take = (mark) => { if (marks[at] !== mark) throw new Error(`${text}: ${mark} was awaited, ${marks[at]} stands there`); at += 1; };
  const list = () => {
    take('(');
    const all = [sum()];
    while (marks[at] === ',') { at += 1; all.push(sum()); }
    take(')');
    return all;
  };
  const one = () => {
    const mark = marks[at];
    if (mark === '(') return list()[0];
    if (mark === 'calc') { at += 1; return list()[0]; }
    if (mark === 'max') { at += 1; return Math.max(...list()); }
    if (mark === 'clamp') { at += 1; const [low, mid, high] = list(); return Math.min(Math.max(low, mid), high); }
    const [, n, unit] = /^(\d*\.?\d+)(rem|px|vw)?$/.exec(mark || '') || [];
    if (n === undefined) throw new Error(`${text}: "${mark}" is no length`);
    at += 1;
    return Number(n) * ({ rem: 16, vw: w / 100 }[unit] ?? 1);
  };
  function times() { let n = one(); while (marks[at] === '*') { at += 1; n *= one(); } return n; }
  function sum() { let n = times(); while (marks[at] === '+' || marks[at] === '-') { const sign = marks[at] === '+' ? 1 : -1; at += 1; n += sign * times(); } return n; }
  const n = sum();
  if (at !== marks.length) throw new Error(`${text}: ${marks.slice(at).join(' ')} is left over`);
  return n;
}

/**
 * What a row of a growing size says wrongly. Both ends stand in its value, and "17 px at 1440" is what the size comes to in that window.
 * @returns {{ wrong: string[], value: string, bits: string[] }} the value and the rule without what was read here, for the plain check
 */
function growthOf(row, bits) {
  const calls = bits.flatMap(growing);
  let value = row.Value;
  const wrong = [];
  for (const call of calls) {
    const ends = [NARROWEST, /\bphone\b/.test(row.What) ? PHONE : WIDEST].map((w) => tenth(lengthAt(call, w)));
    const said = [...new Set(ends)].join(' to ');
    if (!new RegExp(`(?<![\\d.])${said.replace(/\./g, '\\.')} px`).test(value)) wrong.push(`${row.What}: runs ${said} px`);
    else value = value.replace(`${said} px`, ' ');
    for (const [whole, n, w] of value.matchAll(/(\d+(?:\.\d+)?) px at (\d+)\b/g)) {
      const real = tenth(lengthAt(call, Number(w)));
      if (Number(n) !== real) wrong.push(`${row.What}: ${real} px at ${w}, the guide says ${n}`);
      value = value.replace(whole, ' ');
    }
  }
  return { wrong, value, bits: bits.map((bit) => calls.reduce((text, call) => text.replace(call, ' '), bit)) };
}

/** Every number a "Rule" cell can stand for: as written, a rem in px, a space by its name in px, a share in per cent. */
function saidBy(bits) {
  const text = bits.join(' ');
  const said = new Set(numbersOf(text.replace(/--[\w-]+/g, ' ')));
  for (const [, n] of text.matchAll(/(\d*\.?\d+)rem\b/g)) said.add(Number(n) * 16);
  for (const [, name] of text.matchAll(/var\((--space-\d+)\)/g)) said.add(parseFloat(HELD.get(name)));
  for (const [, name] of text.matchAll(/\bSP\.(\w+)/g)) if (name in SP) said.add(SP[name]);
  for (const n of [...said]) if (n < 1) said.add(Math.round(n * 100));
  return said;
}

// ── Contrast ─────────────────────────────────────────────────────────────────
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return Math.floor(((x + 0.05) / (y + 0.05)) * 100) / 100;
}

/** The pictures inside an .ico, as "16 × 16". */
function icoSizes(rel) {
  const buf = readFileSync(resolve(REPO, rel));
  return Array.from({ length: buf.readUInt16LE(4) }, (_, i) => `${buf[6 + i * 16] || 256} × ${buf[7 + i * 16] || 256}`);
}

describe('docs/BRAND_AND_STYLE.md says what the code holds', () => {
  it('has the tables this test reads', () => {
    expect(rowsWith('Name in the code', 'Value').length).toBeGreaterThan(100);
    expect(rowsWith('Text', 'On', 'Contrast').length).toBeGreaterThan(30);
    expect(rowsWith('Name in the code', 'By night').length).toBeGreaterThan(25);
    expect(rowsWith('Text', 'On', 'By night').length).toBeGreaterThan(15);
    expect(rowsWith('What', 'Value', 'Rule', 'File').length).toBeGreaterThan(60);
    expect(rowsWith('File', 'Size').length).toBeGreaterThan(25);
  });

  it('gives every named token its value', () => {
    const wrong = [];
    for (const row of rowsWith('Name in the code', 'Value')) {
      const [name] = ticked(row['Name in the code']);
      const value = row.Value.replace(/`/g, '');
      if (!HELD.has(name)) wrong.push(`${name}: no such name in the code`);
      else if (!same(HELD.get(name), value)) wrong.push(`${name}: the guide says ${value}, the code ${HELD.get(name)}`);
    }
    for (const row of rowsWith('Name in the code', 'Value')) {
      if (!row.Between) continue;
      const rems = [...row.Value.matchAll(/(\d*\.?\d+)rem(?=[,)])/g)].map((m) => Number(m[1]) * 16);
      const ends = [rems[0], rems[rems.length - 1]].map((n) => Math.round(n * 10) / 10);
      if (String(numbersOf(row.Between)) !== String(ends)) wrong.push(`${row['Name in the code']}: runs ${ends.join(' to ')} px, the guide says ${row.Between}`);
    }
    expect(wrong).toEqual([]);
  });

  it('names every token and every ink the code holds', () => {
    const missing = [...TOKEN_NAMES, ...INK_NAMES].filter((name) => !guide.includes(`\`${name}\``));
    expect(missing).toEqual([]);
  });

  it('gives every name its value by night', () => {
    const wrong = rowsWith('Name in the code', 'By night').map((row) => [ticked(row['Name in the code'])[0], row['By night'].replace(/`/g, '')])
      .filter(([name, value]) => !same(NIGHT.get(name) || 'no value by night', value));
    expect(wrong.map(([name, value]) => `${name}: the guide says ${value}, the sheet ${NIGHT.get(name)}`)).toEqual([]);
  });

  it('gives every pair its contrast, and allows words only where they can be read, by day and by night', () => {
    const wrong = [];
    for (const row of [...rowsWith('Text', 'On', 'Contrast'), ...rowsWith('Text', 'On', 'By night')]) {
      const night = 'By night' in row;
      const said = night ? row['By night'] : row.Contrast;
      const [text, on] = [row.Text, row.On].map((c) => (night && NIGHT.get(ticked(c)[0])) || HELD.get(ticked(c)[0]));
      const ratio = contrast(text, on);
      if (ratio.toFixed(2) !== said) wrong.push(`${row.Text} on ${row.On}${night ? ' by night' : ''}: ${ratio.toFixed(2)}, the guide says ${said}`);
      if (row['Good for'] === 'all words' && ratio < 4.5) wrong.push(`${row.Text} on ${row.On}: too pale for words`);
      if (/^(large words|the )/.test(row['Good for']) && ratio < 3) wrong.push(`${row.Text} on ${row.On}: under 3 to 1`);
    }
    expect(wrong).toEqual([]);
  });

  it('quotes rules that stand in the files it names, with the numbers they hold', () => {
    const wrong = [];
    for (const row of rowsWith('What', 'Value', 'Rule', 'File')) {
      const bits = ticked(row.Rule);
      const [file] = ticked(row.File);
      const missing = missingFrom(file, bits);
      if (!bits.length || missing.length) wrong.push(`${row.What}: ${file} does not hold ${missing.join(' / ')}`);
      const grown = growthOf(row, bits);
      wrong.push(...grown.wrong);
      const said = saidBy(grown.bits);
      const loose = numbersOf(grown.value).filter((n) => ![...said].some((m) => Math.abs(m - n) < 0.001));
      if (loose.length) wrong.push(`${row.What}: ${loose.join(', ')} is not in the rule it quotes`);
      for (const hex of row.Value.match(/#[0-9a-f]{6}/gi) || []) {
        if (!row.Rule.toLowerCase().includes(hex.toLowerCase())) wrong.push(`${row.What}: ${hex} is not in the rule it quotes`);
      }
    }
    expect(wrong).toEqual([]);
  });

  it('reads a size that grows as exactly as a plain one', () => {
    expect([320, 1440, 2560].map((w) => tenth(lengthAt('var(--sg-text)', w)))).toEqual([16, 17, 21]);
    expect([320, 1440, 2560].map((w) => lengthAt('clamp(1040px, 64vw, 1480px)', w))).toEqual([1040, 1040, 1480]);
    const row = (Value, What = 'A title') => growthOf({ What, Value }, ['font-size: calc(2 * var(--sg-text)); line-height: 1.2']);
    expect(row('32 to 42 px, 34 px at 1440, line 1.2')).toMatchObject({ wrong: [] });
    expect(row('32 px, line 1.2').wrong, 'one end alone').toEqual(['A title: runs 32 to 42 px']);
    expect(row('32 to 40 px').wrong, 'a wrong end').toEqual(['A title: runs 32 to 42 px']);
    expect(row('32 to 42 px, 33 px at 1440').wrong).toEqual(['A title: 34 px at 1440, the guide says 33']);
    expect(row('32 px', 'A title on a phone').wrong, 'a phone has one size').toEqual([]);
    // no number of the rule's own sum counts as said
    expect([...saidBy(row('32 to 42 px').bits)]).toEqual([1.2]);
    expect(() => lengthAt('calc(2 * var(--no-such))', 1440)).toThrow();
  });

  it('gives every picture its size', async () => {
    const wrong = [];
    for (const row of rowsWith('File', 'Size')) {
      const [file] = ticked(row.File);
      const said = row.Size.match(/\d+ × \d+/g) || [];
      let real;
      if (file.endsWith('.ico')) real = icoSizes(file);
      else {
        const { width, height } = await sharp(resolve(REPO, file)).metadata();
        real = [`${width} × ${height}`];
      }
      if (String(said) !== String(real)) wrong.push(`${file}: ${real.join(', ')}, the guide says ${row.Size}`);
    }
    expect(wrong).toEqual([]);
  });

  it('names every painting that lies under a page or stands for a size, within the weight it gives', () => {
    const under = [...new Set([...Object.values(PAGE_BACKGROUNDS), ...Object.values(MODE_BACKGROUNDS)])].map((n) => `public/backgrounds/${n}.webp`);
    const sizes = Object.values(TIER_STOCK_IMAGES).map((p) => `public${p}`);
    expect([...under, ...sizes].filter((p) => !guide.includes(`\`${p}\``))).toEqual([]);
    const [, page, size] = guide.match(/at most (\d+) KB as WebP\. The three of the sizes are at most (\d+) KB/);
    const heavier = (list, kb) => list.filter((p) => statSync(resolve(REPO, p)).size > Number(kb) * 1000);
    expect(heavier(under, page)).toEqual([]);
    expect(heavier(sizes, size)).toEqual([]);
  });

  it('names only files that exist', () => {
    const paths = ticked(guide.replace(/\n/g, ' ')).filter((bit) => /^(src|public|scripts|supabase|api|tests|docs|\.github)\/\S*$/.test(bit));
    expect(paths.length).toBeGreaterThan(100);
    expect([...new Set(paths)].filter((p) => !existsSync(resolve(REPO, p)))).toEqual([]);
  });

  it('names no colour that its tables do not hold', () => {
    const held = new Set([...HELD.values(), ...NIGHT.values()].map((v) => v.toLowerCase()));
    for (const row of rowsWith('What', 'Value', 'Rule', 'File')) for (const h of row.Rule.match(/#[0-9a-f]{6}/gi) || []) held.add(h.toLowerCase());
    const loose = (guide.match(/#[0-9a-f]{6}\b/gi) || []).filter((h) => !held.has(h.toLowerCase()));
    expect(loose).toEqual([]);
  });

  it('gives as an example only what the site says, in the file it names', () => {
    const rows = rowsWith('The site says', 'File');
    expect(rows.length).toBeGreaterThan(25);
    const plain = (s) => oneLine(s
      .replace(/\\u([0-9a-f]{4})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
      .replace(/\\(['"])/g, '$1')
      .replace(/&(rsquo|ldquo|rdquo|hellip);/g, (_, name) => ({ rsquo: '\u2019', ldquo: '\u201c', rdquo: '\u201d', hellip: '\u2026' })[name]));
    const wrong = rows.filter((row) => !plain(read(ticked(row.File)[0])).includes(plain(row['The site says'].replace(/^"|"$/g, ''))));
    expect(wrong.map((row) => `${row['The site says']} | ${row.File}`)).toEqual([]);
  });

  it('is written as the site is: no long dash, British spelling', () => {
    expect(guide).toContain('\n# Part two');
    expect(guide.match(/\u2014/g)).toBeNull();
    // A short dash stands between two figures and nowhere else.
    expect(guide.replace(/\d\u2013\d/g, ' ').match(/\u2013/g)).toBeNull();
    const words = guide.replace(/```[\s\S]*?```/g, ' ').replace(/`[^`]*`/g, ' ');
    expect(words.match(/\b(colors?|colored|gray|center(ed)?|organis\w+|recognis\w+)\b/gi)).toBeNull();
  });
});
