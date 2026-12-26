/**
 * seedNeverRendered.walker.test.js — THE PRODUCT SHOWS A SEED TO NO ONE (point 129).
 *
 * The owner, 2026-12-01: the seed is engineering. It is not shown to anyone, the
 * town's owner included, and no person can type or pass one in to generate. The seed
 * stays STORED and unseen: regeneration, the advance, undo, the maps and the crash
 * report read the stored record, never the screen.
 *
 * THE INSTRUMENT. The estate already owns a JSX-aware extractor for "what a component
 * prints" (tests/helpers/jsxLiteralWalk.js, the walk voiceMechanics and proseLeak
 * share), and its SEGMENT surface keeps every interpolation as a hole, which is the
 * surface an adjacency ban needs (proseLeak's §113 arm reads `Tick {tick}` there). A
 * seed is not a word, though: it is a VALUE, so this walker adds the one arm the
 * literal surfaces cannot see, a parse of every rendered expression for a seed-named
 * value. Four arms, each exact-zero over src/components and src/pdf:
 *
 *   VALUE      a JSX child `{…}` whose expression names a seed (`{lastSeed}`,
 *              `{decoded?.seed}`, `{shortSeed(lastSeed)}`);
 *   ATTRIBUTE  a text-bearing attribute (value, placeholder, title, alt, label,
 *              aria-*) whose expression names a seed (an input showing one);
 *   TEMPLATE   a template literal that interpolates a seed into PROSE (a quasi with
 *              a space in it: `seed · ${fixture.seed}`). A key built from a seed
 *              (`${seed}::${id}`, `fld_${hash(seed)}`) has no prose and is not shown;
 *   WORD       the word "seed" set against a hole on the segment surface
 *              (`seed {String(x)}`), whatever the value is called.
 *
 * The files a person downloads were the other place a seed could be "shown"; the two
 * writers that spread a whole row went with the account's file (2026-12-25).
 *
 * WHAT THIS CANNOT CATCH, said plainly: a seed reached through an alias with no seed
 * in its name (`const x = s._seed; … {x}`), a seed composed in a non-component module
 * and handed in as a ready string, and server-rendered HTML.
 *
 * @enforced-by this test
 */
import { describe, expect, it } from 'vitest';
import { parse } from 'espree';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { INTERPOLATION_HOLE, extractJsxProseSegments } from '../helpers/jsxLiteralWalk.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const SCAN_ROOTS = ['src/components', 'src/pdf'];

/** A name that holds a generation seed (identifiers and non-computed properties). */
const SEED_NAME = /^(?:_?seed|lastSeed|seedOverride|rngSeed|_?regenSeed|mapSeed|map_seed|worldSeed|realmSeed|townSeed|campaignSeed|draftSeed|shortSeed)$/;
/** Attributes whose value a person reads or a screen reader speaks. */
const TEXT_ATTRS = new Set(['value', 'defaultValue', 'placeholder', 'title', 'alt', 'label', 'children', 'content']);
/**
 * The word against a hole: `seed {x}`, `Seed: {x}`, `seed · {x}`. A story's "hook seed"
 * (eventComposer: the seed of a plot hook, prose the DM reads) is not a generation seed.
 */
const WORD_HOLE_RE = new RegExp(`(?<!\\bhook[^\\S\\n]+)\\bseed\\b[^\\S\\n]*[:·=\\-]?[^\\S\\n]*${INTERPOLATION_HOLE}`, 'gi');

function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(jsx|js)$/.test(e)) out.push(p);
  }
  return out;
}

/** Seed names an expression reads, NOT descending into nested JSX (visited on its own). */
function seedNamesIn(node, acc = []) {
  if (!node || typeof node !== 'object') return acc;
  if (node.type === 'JSXElement' || node.type === 'JSXFragment') return acc;
  if (node.type === 'Identifier' && SEED_NAME.test(node.name)) acc.push(node.name);
  if (node.type === 'MemberExpression' && !node.computed && node.property?.type === 'Identifier' && SEED_NAME.test(node.property.name)) {
    acc.push(node.property.name);
  }
  for (const k of Object.keys(node)) {
    if (k === 'loc' || k === 'range' || k === 'parent') continue;
    const v = node[k];
    if (Array.isArray(v)) { for (const x of v) if (x && typeof x.type === 'string') seedNamesIn(x, acc); }
    else if (v && typeof v.type === 'string') seedNamesIn(v, acc);
  }
  return acc;
}

/**
 * Every rendered seed in one source file.
 * @param {string} src
 * @returns {{arm:string,line:number,what:string}[] | null} null when the file does not parse
 */
export function renderedSeeds(src) {
  /** @type {any} */
  let ast;
  try {
    ast = parse(src, { ecmaVersion: 2024, sourceType: 'module', ecmaFeatures: { jsx: true }, loc: true });
  } catch {
    return null;
  }
  const hits = [];
  const visit = (n, parent) => {
    if (!n || typeof n !== 'object') return;
    if (n.type === 'JSXExpressionContainer' && n.expression && (parent?.type === 'JSXElement' || parent?.type === 'JSXFragment')) {
      const names = seedNamesIn(n.expression);
      if (names.length) hits.push({ arm: 'VALUE', line: n.loc.start.line, what: names.join(',') });
    }
    if (n.type === 'JSXAttribute' && n.value?.type === 'JSXExpressionContainer') {
      const attr = n.name?.type === 'JSXIdentifier' ? n.name.name : '';
      if (TEXT_ATTRS.has(attr) || attr.startsWith('aria-')) {
        const names = seedNamesIn(n.value.expression);
        if (names.length) hits.push({ arm: 'ATTRIBUTE', line: n.loc.start.line, what: `${attr}=${names.join(',')}` });
      }
    }
    if (n.type === 'TemplateLiteral') {
      const prose = n.quasis.some((q) => /\s/.test(q.value.cooked ?? ''));
      const names = n.expressions.flatMap((e) => seedNamesIn(e));
      if (prose && names.length) hits.push({ arm: 'TEMPLATE', line: n.loc.start.line, what: names.join(',') });
    }
    for (const k of Object.keys(n)) {
      if (k === 'loc' || k === 'range' || k === 'parent') continue;
      const v = n[k];
      if (Array.isArray(v)) { for (const x of v) if (x && typeof x.type === 'string') visit(x, n); }
      else if (v && typeof v.type === 'string') visit(v, n);
    }
  };
  visit(ast, null);
  for (const { text, line } of extractJsxProseSegments(src) || []) {
    for (const m of text.matchAll(WORD_HOLE_RE)) hits.push({ arm: 'WORD', line, what: m[0].replace(INTERPOLATION_HOLE, '{…}') });
  }
  return hits;
}

const FILES = SCAN_ROOTS.flatMap((r) => walk(join(ROOT, r)));
const RESULTS = FILES.map((abs) => ({ rel: relative(ROOT, abs).replace(/\\/g, '/'), hits: renderedSeeds(readFileSync(abs, 'utf8')) }));

/**
 * THE STAFF'S OWN PAGE (2026-12-26, the chair): the list of broken settlements in REPORTS has "Copy seed and settings", which is how a reported
 * settlement is forged again and cured. Only staff open it, and nobody's settlement is read there. Held at its exact count; no other folder may be named.
 */
const STAFFS_OWN = Object.freeze({ 'src/components/admin/usage/BrokenSettlements.jsx': 2 });

describe('no component or PDF section renders a seed (point 129)', () => {
  it('the scan reached the trees it names, and every file parsed', () => {
    for (const r of SCAN_ROOTS) {
      expect(RESULTS.filter((x) => x.rel.startsWith(`${r}/`)).length, `${r} was not scanned`).toBeGreaterThan(r === 'src/pdf' ? 10 : 400);
    }
    expect(RESULTS.filter((x) => x.hits === null).map((x) => x.rel), 'files the parser could not read').toEqual([]);
  });

  it('no file renders a seed: by value, by attribute, in a printed template, or as a labelled hole', () => {
    const found = RESULTS.filter(({ rel }) => !STAFFS_OWN[rel]).flatMap(({ rel, hits }) => (hits || []).map((h) => `${rel}:${h.line} ${h.arm} ${h.what}`));
    expect(found).toEqual([]);
  });

  it("the staff's own page copies a seed at exactly the places named, and is no page of a settlement", () => {
    for (const [rel, n] of Object.entries(STAFFS_OWN)) {
      expect(RESULTS.find((r) => r.rel === rel)?.hits?.length, rel).toBe(n);
      expect(rel.startsWith('src/components/admin/'), rel).toBe(true);
    }
  });

  describe('GUARD-THE-GUARD: each arm convicts a planted render and passes its clean twin', () => {
    const cases = [
      ['VALUE', 'export const A = ({ s }) => <code>{String(s.lastSeed)}</code>;', 'export const A = ({ s }) => <code>{String(s.name)}</code>;'],
      ['VALUE', 'export const A = ({ d }) => <p>It is <b>{d?.seed}</b>.</p>;', 'export const A = ({ d }) => <p>It is <b>{d?.name}</b>.</p>;'],
      ['ATTRIBUTE', 'export const A = ({ seed }) => <input aria-label="x" value={seed} />;', 'export const A = ({ seed, v }) => <Child seed={seed} value={v} />;'],
      ['TEMPLATE', 'const tag = (f) => `seed · ${f.seed}`;', 'const key = (seed, h) => `${seed}::${h.id}`;'],
      ['WORD', 'export const A = ({ v }) => <span> · seed {String(v)}</span>;', 'export const A = ({ v }) => <span> · engine {String(v)}</span>;'],
      ['WORD', 'export const A = ({ v }) => <i>Seed: {v}</i>;', 'export const A = ({ r }) => <i>Hook seed: {r.text}</i>;'],
    ];
    for (const [arm, planted, clean] of cases) {
      it(`${arm}: ${planted}`, () => {
        expect((renderedSeeds(planted) || []).map((h) => h.arm)).toContain(arm);
        expect(renderedSeeds(clean)).toEqual([]);
      });
    }
  });
});
