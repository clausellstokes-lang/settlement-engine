// @vitest-environment node
/**
 * usageCodes.walker.test.js - the registry of codes (src/lib/usageCodes.js) held against the calls in the source.
 *
 * Every code written in a call of the five helpers of src/lib/usage.js stands in the registry, and every code of the
 * registry is handed somewhere. A code that is not written out in its call comes from a function of
 * src/lib/usageReasons.js, whose closed list is read here in its place.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import * as espree from 'espree';
import { USAGE_CODES } from '../../src/lib/usageCodes.js';
import { CODES_OF } from '../../src/lib/usageReasons.js';
import { ROUTES, NOT_FOUND_VIEW } from '../../src/lib/routes.js';
import { REFUSAL_REASONS } from '../../src/lib/refusalReasons.js';
import { PART_KINDS } from '../../src/domain/editKit/partFields.js';
import { CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { KINDS } from '../../src/domain/changeLog/changeLog.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const HELPERS = ['usedTool', 'endedAction', 'viewedPage', 'leftPage', 'tookTime'];
/** The helpers' own file and the page counter, whose page is read from the two lists of pages. */
const ELSEWHERE = ['src/lib/usage.js', 'src/lib/usageReasons.js', 'src/lib/usageCodes.js'];

/** @param {string} dir @returns {string[]} */
const filesOf = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const at = join(dir, e.name);
  return e.isDirectory() ? filesOf(at) : /\.jsx?$/.test(e.name) ? [at] : [];
});

/** The codes an expression may give, and what of it could not be read. @param {any} node @returns {{ codes: string[], unread: string[] }} */
function codesOf(node) {
  const none = { codes: [], unread: [] };
  if (!node || (node.type === 'Identifier' && node.name === 'undefined')) return none;
  if (node.type === 'Literal') return { codes: [String(node.value)], unread: [] };
  if (node.type === 'ConditionalExpression') {
    const [a, b] = [codesOf(node.consequent), codesOf(node.alternate)];
    return { codes: [...a.codes, ...b.codes], unread: [...a.unread, ...b.unread] };
  }
  if (node.type === 'CallExpression' && Object.hasOwn(CODES_OF, node.callee.name)) return { codes: [...CODES_OF[node.callee.name]], unread: [] };
  return { codes: [], unread: [node.type === 'Identifier' ? node.name : node.type] };
}

/** @typedef {{ file: string, line: number, helper: string, args: any[], source: any }} Call */
/** @type {Call[]} */
const calls = [];
for (const path of filesOf(join(ROOT, 'src'))) {
  const file = relative(ROOT, path);
  const code = readFileSync(path, 'utf8');
  if (ELSEWHERE.includes(file) || !/lib\/usage\.js|\.\/usage\.js/.test(code)) continue;
  const tree = espree.parse(code, { ecmaVersion: 'latest', sourceType: 'module', loc: true, ecmaFeatures: { jsx: true } });
  /** @type {Map<string, any>} the plain constants of the file, for a part named once and handed twice */
  const consts = new Map();
  /** @param {any} node @param {(n: any) => void} see */
  const walk = (node, see) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach((n) => walk(n, see)); return; }
    if (typeof node.type === 'string') see(node);
    for (const [key, value] of Object.entries(node)) if (key !== 'loc') walk(value, see);
  };
  walk(tree, (n) => { if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier' && n.init) consts.set(n.id.name, n.init); });
  walk(tree, (n) => {
    if (n.type === 'CallExpression' && HELPERS.includes(n.callee.name)) calls.push({ file, line: n.loc.start.line, helper: n.callee.name, args: n.arguments, source: consts });
  });
}

/** @param {Call} call @param {string} key @returns {any} a named value of the last argument */
const named = (call, key) => {
  const prop = call.args.at(-1)?.type === 'ObjectExpression' ? call.args.at(-1).properties.find((/** @type {any} */ p) => p.key?.name === key) : null;
  if (!prop) return null;
  return prop.value.type === 'Identifier' && call.source.has(prop.value.name) ? call.source.get(prop.value.name) : prop.value;
};

/** Everything handed: `tools.bookmark.acts.open`, `pages.home` ... @type {Map<string, string>} */
const handed = new Map();
/** @type {string[]} */
const unread = [];
/** @param {Call} call @param {any} node @param {(code: string) => string} path */
const take = (call, node, path) => {
  const { codes, unread: no } = codesOf(node);
  for (const code of codes) handed.set(path(code), `${call.file}:${call.line}`);
  for (const name of no) unread.push(`${call.file}:${call.line} ${name}`);
};
for (const call of calls) {
  const first = call.args[0];
  if (call.file === 'src/hooks/usePageCount.js' && call.helper !== 'tookTime') continue; // its pages are the two lists below
  if (call.helper === 'usedTool') {
    const tool = String(first.value);
    take(call, call.args[1], (c) => `tools.${tool}.acts.${c}`);
    take(call, named(call, 'part'), (c) => `tools.${tool}.parts.${c}`);
    take(call, named(call, 'surface'), (c) => `surfaces.${c}`);
  } else if (call.helper === 'endedAction') {
    const action = String(first.value);
    handed.set(`actions.${action}`, `${call.file}:${call.line}`);
    take(call, named(call, 'reason'), (c) => `actions.${action}.reasons.${c}`);
  } else if (call.helper === 'tookTime') take(call, first, (c) => `speeds.${c}`);
  else take(call, first, (c) => `pages.${c}`);
}
for (const page of [...CODES_OF.routeCode, ...CODES_OF.dossierCode]) handed.set(`pages.${page}`, 'src/hooks/usePageCount.js');
for (const surface of ['own', 'reader']) handed.set(`surfaces.${surface}`, 'src/hooks/usePageCount.js');

/** The registry in the same words. @type {Map<string, string>} */
const listed = new Map();
/** @param {string} path @param {Record<string, string>} [codes] */
const list = (path, codes = {}) => { for (const [code, words] of Object.entries(codes)) listed.set(`${path}.${code}`, words); };
for (const [tool, entry] of Object.entries(USAGE_CODES.tools)) { list(`tools.${tool}.acts`, entry.acts); list(`tools.${tool}.parts`, entry.parts); }
for (const [action, entry] of Object.entries(USAGE_CODES.actions)) { listed.set(`actions.${action}`, entry.name); list(`actions.${action}.reasons`, entry.reasons); }
list('pages', USAGE_CODES.pages);
list('speeds', USAGE_CODES.speeds);
list('surfaces', USAGE_CODES.surfaces);

const snake = (/** @type {string} */ v) => v.replace(/([a-z0-9])([A-Z])/g, '$1_$2').replace(/[^A-Za-z0-9]+/g, '_').toLowerCase();

describe('the registry of codes', () => {
  test('the calls are found, and every value of theirs can be read', () => {
    expect(calls.length).toBeGreaterThan(80);
    expect(unread).toEqual([]);
  });
  test('every code handed to a helper stands in the registry', () => {
    expect([...handed].filter(([path]) => !listed.has(path)).map(([path, at]) => `${path} (${at})`)).toEqual([]);
  });
  test('every code of the registry is handed somewhere', () => {
    expect([...listed.keys()].filter((path) => !handed.has(path))).toEqual([]);
  });
  test('every code is a lower-case word of at most 40 characters', () => {
    const codes = [...Object.keys(USAGE_CODES.tools), ...[...listed.keys()].map((path) => String(path.split('.').at(-1)))];
    expect(codes.filter((code) => code.length > 40 || !/^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/.test(code))).toEqual([]);
  });
  test('every plain name is short and has no long dash', () => {
    const names = [...listed.values(), ...Object.values(USAGE_CODES.tools).map((tool) => tool.name)];
    expect(names.length).toBeGreaterThan(200);
    expect(names.filter((name) => !name || name.length > 44 || /[\u2013\u2014]/.test(name))).toEqual([]);
  });
  test('what nobody can press today is marked closed', () => {
    expect(USAGE_CODES.tools.bookmark.closedActs).toEqual(expect.arrayContaining(['save', 'canonize', 'polish', 'export', 'gv_import']));
    expect(USAGE_CODES.tools.gallery.closedActs).toEqual(['import']);
  });
  test('a closed act is an act of its tool', () => {
    for (const tool of Object.values(USAGE_CODES.tools)) expect(Object.keys(tool.acts)).toEqual(expect.arrayContaining([...(tool.closedActs ?? [])]));
  });
});

describe('the closed lists follow what they are lists of', () => {
  test('the pages of the site and of a settlement', () => {
    expect(CODES_OF.routeCode).toEqual(expect.arrayContaining([...ROUTES.map((r) => snake(r.view)), snake(NOT_FOUND_VIEW)]));
    const page = readFileSync(join(ROOT, 'src/components/OutputContainer.jsx'), 'utf8');
    const groups = [...page.matchAll(/\btabs: (?:Object\.freeze\()?\[([^\]]*)\]/g)].flatMap((m) => [...m[1].matchAll(/'([a-z_]+)'/g)].map((t) => t[1]));
    expect(groups.length).toBeGreaterThan(20);
    expect(CODES_OF.dossierCode).toEqual(expect.arrayContaining(groups.map((id) => `dossier_${id}`)));
  });
  test('the kinds of part and the reasons of a refused forge', () => {
    expect(CODES_OF.partCode).toEqual(expect.arrayContaining([...Object.keys(PART_KINDS), ...Object.keys(CARD_KINDS)].map(snake)));
    const notOfTheForge = ['reroll_too_large', 'reroll_failed', 'reroll_signed_out', 'staff_only', 'realm_needs_tablet', 'narrate_needs_town', 'account_inactive_reroll'];
    expect(CODES_OF.forgeReason).toEqual(expect.arrayContaining(Object.values(REFUSAL_REASONS).map(snake).filter((r) => !notOfTheForge.includes(r))));
  });
  test('the kinds of the Chronicle', () => {
    expect(CODES_OF.chronicleKindCode).toEqual([...KINDS, 'other']);
  });
  test('the lines of the bookmark', () => {
    const from = ['src/components/settlement/NextActionRail.jsx', 'src/components/organic/editModeVerbs.jsx', 'src/components/organic/DossierRail.jsx',
      'src/components/lastChange/useUndoLine.js', 'src/components/editKit/EditingPage.jsx', 'src/components/townPages/TownAddingPage.jsx'];
    const ids = from.flatMap((file) => [...readFileSync(join(ROOT, file), 'utf8').matchAll(/\bid: '([a-z][a-z_-]*)',? /g)].map((m) => snake(m[1])));
    expect(ids.length).toBeGreaterThan(20);
    expect([...new Set(ids)].filter((id) => !CODES_OF.lineCode.includes(id))).toEqual([]);
  });
});
