/**
 * tests/lint/oneSpelling.scan.mjs: THE ONE SPELLING'S WALK (SPELLING 4, (S4); the owner's word of about 17:00 UTC on
 * 2026-12-19, British spelling everywhere, the -ize ending kept; the chair's rulings Z-31 point 11, Z-32, Z-33).
 *
 * Reads `tests/lint/oneSpelling.table.json` (`forms`: an American form and its British one). Walks the string
 * literals, the templates and the JSX text of `src/` (comments are never read; the parser drops them), outside
 * `src/components/map/` (the map is tabled), the sample pages (`src/components/organic/samples/`) and the tables of what a person types into a search. Out of reach BY
 * RULE: a key-shaped string (one lower-case token with no space), a word joined to code (`a.b`, `a:b`, `a_b`, `a/b`
 * or `a-b` in a string with no space, or a word hyphen-joined to a lower-case word anywhere), a string of CSS or markup. Every other American form is a HIT; a hit stands
 * only with its row in `tests/lint/oneSpelling.register.json` (shrink-only), each row naming its keeper.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createHash } from 'node:crypto';
import ts from 'typescript';

export const TABLE_REL = 'tests/lint/oneSpelling.table.json';
export const REGISTER_REL = 'tests/lint/oneSpelling.register.json';
export const OUT_OF_WALK = [/^src\/components\/map\//, /^src\/components\/organic\/samples\//,
  // 2026-12-25: WHAT A PERSON TYPES INTO A SEARCH (d2c477a0e6, search ideas, and the site's search): an American types "harbor" and must find it. Tables of
  // words to match alone, by their own heads on no page; what a search prints comes from the tables of the walk.
  /^src\/domain\/search\/themes\//, /^src\/domain\/search\/search(?:GalleryWords|Slips|Unread)\.js$/, /^src\/lib\/siteSearch\/siteWords\.js$/];

/** A string's identity in the register: the first sixteen hex of its sha256. @param {string} text */
export const textHash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 16);

/** @param {string} s */
export function outOfReach(s) {
  const t = s.trim();
  if (!t) return true;
  if (/^[a-z][a-z0-9]*$/.test(t)) return true; // a key-shaped string: one lower-case token
  if (!/\s/.test(t) && /[A-Za-z][._:/\-][A-Za-z]/.test(t)) return true; // a word joined to code
  if (/[{};]\s*$|^\s*[.#@]?[a-z-]+\s*\{|:\s*[^\s]+;|<\/?[a-zA-Z][^>]*>|\b(?:var|rgba?|hsla?|url|calc|color-mix)\(/.test(t)) return true; // CSS or markup
  return false;
}

/** Every hit of one source: `{ word, line, hash }`. @param {string} text @param {string} rel @param {Record<string, string>} forms */
export function hitsOf(text, rel, forms) {
  const sf = ts.createSourceFile(rel, text, ts.ScriptTarget.Latest, true, /x$/.test(rel) ? ts.ScriptKind.JSX : ts.ScriptKind.JS);
  /** @type {{ word: string, line: number, hash: string }[]} */ const out = [];
  /** @param {ts.Node} node */
  const visit = (node) => {
    let s = null;
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) s = node.text;
    else if (node.kind === ts.SyntaxKind.JsxText) s = node.getText(sf);
    if (s != null && !outOfReach(s)) {
      const seen = new Set();
      for (const m of s.matchAll(/[A-Za-z]+/g)) {
        const w = m[0].toLowerCase();
        if (!Object.hasOwn(forms, w) || seen.has(w)) continue;
        const end = (m.index ?? 0) + m[0].length;
        if (/[a-z]-$/.test(s.slice(0, m.index)) || /^-[a-z]/.test(s.slice(end))) continue; // joined to code: border-color, lk-defense-page
        seen.add(w);
        out.push({ word: w, line: sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1, hash: textHash(s) });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return out;
}

/** Every file of the walk, relative to ROOT. @param {string} root */
export function walkFiles(root) {
  /** @type {string[]} */ const files = [];
  /** @param {string} d */
  const walk = (d) => {
    for (const n of readdirSync(d)) {
      const p = join(d, n);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(js|jsx|mjs)$/.test(n)) files.push(relative(root, p).split('\\').join('/'));
    }
  };
  walk(join(root, 'src'));
  return files.filter((f) => !OUT_OF_WALK.some((re) => re.test(f))).sort();
}

/** The walk's keys, `file<TAB>word<TAB>hash`, as a multiset count. @param {string} root */
export function walkKeys(root) {
  const forms = JSON.parse(readFileSync(join(root, TABLE_REL), 'utf8')).forms;
  /** @type {Map<string, number>} */ const keys = new Map();
  for (const f of walkFiles(root)) {
    for (const h of hitsOf(readFileSync(join(root, f), 'utf8'), f, forms)) {
      const k = `${f}\t${h.word}\t${h.hash}`;
      keys.set(k, (keys.get(k) || 0) + 1);
    }
  }
  return keys;
}
